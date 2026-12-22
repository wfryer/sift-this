// SIFT This Cloud Functions (Firebase Functions v2, Node 22).
//
// draftEntry        AI drafts an entry's title, summary, tags and ALT text
// getActivity       a student opens a class activity by its code
// submitResponse    a student sends a fact check to a class activity
// getClassResults   a student sees the class results, if the instructor allows it
// tallyVotes        keeps each entry's helpful count current
// checkUpload       removes EXIF and XMP data from uploads, and deletes files that are not small JPEGs

const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { onDocumentWritten } = require('firebase-functions/v2/firestore');
const { onObjectFinalized } = require('firebase-functions/v2/storage');
const { setGlobalOptions } = require('firebase-functions/v2');
const { defineSecret } = require('firebase-functions/params');
const logger = require('firebase-functions/logger');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const { getStorage } = require('firebase-admin/storage');
const lib = require('./lib');

initializeApp();
const db = getFirestore();
setGlobalOptions({ region: 'us-central1', maxInstances: 5 });

// The same secret name the first version of SIFT This used.
const GEMINI_API_KEY = defineSecret('GEMINI_API_KEY');
// Change the model without editing code by setting GEMINI_MODEL in functions/.env
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
const MAX_RESPONSES = 300;

async function roleOf(uid) {
  const snap = await db.doc(`users/${uid}`).get();
  return snap.exists ? snap.get('role') : null;
}

exports.draftEntry = onCall({ secrets: [GEMINI_API_KEY], timeoutSeconds: 150, memory: '512MiB' }, async (req) => {
  if (!req.auth) throw new HttpsError('unauthenticated', 'Sign in first.');
  const role = await roleOf(req.auth.uid);
  if (!['contributor', 'moderator'].includes(role)) throw new HttpsError('permission-denied', 'Only approved contributors can use AI drafts.');
  const d = req.data || {};
  const text = lib.clean(d.text, 60000);
  if (text.length < 60) throw new HttpsError('invalid-argument', 'Paste the full fact check first.');
  const images = lib.cleanImages(d.images);
  const sizes = { chars: text.length, images: images.length, imageKb: images.map(s => Math.round(s.length * 0.75 / 1024)) };
  const { GoogleGenAI } = require('@google/genai');
  const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY.value() });
  const attempt = async imgs => {
    const prompt = lib.buildPrompt({ text, advertiser: d.advertiser, platform: d.platform, imageCount: imgs.length });
    const res = await ai.models.generateContent({
      model: MODEL,
      contents: [{ role: 'user', parts: [{ text: prompt.user }, ...imgs.map(data => ({ inlineData: { mimeType: 'image/jpeg', data } }))] }],
      config: { systemInstruction: prompt.system, responseMimeType: 'application/json', responseJsonSchema: lib.DRAFT_SCHEMA, temperature: 0.3 }
    });
    return lib.sanitizeDraft(JSON.parse(res.text || '{}'), imgs.length);
  };
  // Logs hold counts, sizes and error text only, never the ad or the fact check.
  let used = images, draft, info;
  try {
    draft = await attempt(used);
  } catch (e) {
    info = lib.draftErrorInfo(e);
    logger.warn('draftEntry retrying', { model: MODEL, kind: info.kind, status: info.status, error: info.text, ...sizes });
    if (info.kind === 'image') used = [];
    else await new Promise(ok => setTimeout(ok, 2000));
    try {
      draft = await attempt(used);
    } catch (e2) {
      info = lib.draftErrorInfo(e2);
      logger.error('draftEntry failed', { model: MODEL, kind: info.kind, status: info.status, error: info.text, ...sizes });
      throw new HttpsError('unavailable', info.say);
    }
  }
  logger.info('Draft made', { model: MODEL, retried: !!info, withImages: used.length, alts: draft.alts.filter(Boolean).length, ...sizes,
    filled: Object.keys(draft).filter(k => draft[k] && draft[k].length !== 0 && k !== 'alts') });
  // If the screenshots had to be left out, send back blank ALT text for each one.
  if (used.length < images.length) draft.alts = images.map(() => '');
  return draft;
});

async function activityOr404(code) {
  const c = lib.normalizeCode(code);
  if (!c) throw new HttpsError('invalid-argument', 'That is not a valid class code.');
  const snap = await db.doc(`activities/${c}`).get();
  if (!snap.exists) throw new HttpsError('not-found', 'No activity has that code. Check it with your instructor.');
  return { code: c, ref: snap.ref, a: snap.data() };
}

exports.getActivity = onCall(async (req) => {
  const { code, a } = await activityOr404((req.data || {}).code);
  const e = await db.doc(`entries/${a.entryId}`).get();
  if (!e.exists || e.get('status') !== 'published') throw new HttpsError('not-found', 'The ad for this activity is not available.');
  const img = (e.get('images') || [])[0] || {};
  return {
    code, title: a.title, className: a.className || '', ask: a.ask || '', open: a.open !== false, share: !!a.share, sample: !!a.sample,
    ad: { url: img.url || '', alt: img.alt || '', advertiser: e.get('adv') || '', platform: e.get('plat') || '' }
  };
});

exports.submitResponse = onCall(async (req) => {
  const d = req.data || {};
  const { code, ref, a } = await activityOr404(d.code);
  if (a.open === false) throw new HttpsError('failed-precondition', 'This activity is closed.');
  const checked = lib.cleanResponse(d.response);
  if (!checked.ok) throw new HttpsError('invalid-argument', 'Still needed: ' + checked.missing.join(', ') + '.');
  const n = (await ref.collection('responses').count().get()).data().count;
  if (n >= MAX_RESPONSES) throw new HttpsError('resource-exhausted', 'This activity already has the most responses it can take.');
  const doc = await ref.collection('responses').add({ ...checked.value, createdAt: FieldValue.serverTimestamp() });
  return { id: doc.id, code, share: !!a.share };
});

exports.getClassResults = onCall(async (req) => {
  const d = req.data || {};
  const { ref, a } = await activityOr404(d.code);
  if (!a.share) throw new HttpsError('permission-denied', 'Your instructor will share the class results.');
  if (typeof d.id !== 'string' || !/^[A-Za-z0-9]{10,40}$/.test(d.id) || !(await ref.collection('responses').doc(d.id).get()).exists) {
    throw new HttpsError('permission-denied', 'Submit your own fact check to see the class results.');
  }
  const all = (await ref.collection('responses').orderBy('createdAt').get()).docs.map(s => s.data());
  const e = await db.doc(`entries/${a.entryId}`).get();
  return { title: a.title, className: a.className || '', sample: !!a.sample, verdict: e.get('verdict') || '', entryId: a.entryId, ...lib.classResults(all) };
});

exports.tallyVotes = onDocumentWritten('entries/{entryId}/votes/{uid}', async (event) => {
  const entry = db.doc(`entries/${event.params.entryId}`);
  const n = (await entry.collection('votes').where('v', '==', 1).count().get()).data().count;
  // update() fails if the entry is gone, so a stray vote never creates one.
  await entry.update({ helpful: n }).catch(e => logger.warn('tallyVotes skipped', { entry: event.params.entryId, message: e.message }));
});

exports.checkUpload = onObjectFinalized({ memory: '256MiB' }, async (event) => {
  const o = event.data;
  if (!o.name || !o.name.startsWith('uploads/')) return;
  const file = getStorage().bucket(o.bucket).file(o.name);
  let reason = '';
  if (o.contentType !== 'image/jpeg') reason = 'not a JPEG';
  else if (Number(o.size) > 700 * 1024) reason = 'too large';
  if (!reason) {
    const [buf] = await file.download();
    if (!lib.isJpeg(buf)) reason = 'not a JPEG';
    else if (lib.jpegHasApp1(buf)) {
      // Remove the EXIF or XMP block and save the file again under the same name,
      // keeping its download token so the link stored with the entry still works.
      // Saving starts this function once more, and that run finds nothing to do.
      const clean = lib.stripApp1(buf);
      if (!lib.isJpeg(clean) || lib.jpegHasApp1(clean)) reason = 'could not remove EXIF or XMP data';
      else {
        const metadata = { contentType: 'image/jpeg', metadata: o.metadata || {} };
        if (o.cacheControl) metadata.cacheControl = o.cacheControl;
        await file.save(clean, { resumable: false, metadata });
        logger.info('Removed EXIF or XMP data', { name: o.name, before: buf.length, after: clean.length });
      }
    }
  }
  if (reason) {
    logger.warn('Deleted upload', { name: o.name, reason });
    await file.delete({ ignoreNotFound: true });
  }
});
