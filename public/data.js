// Everything SIFT This reads from or writes to Firebase goes through this file.
// The page code in app.js never imports Firebase directly.

const V = '13.5.1';
const CDN = `https://www.gstatic.com/firebasejs/${V}/`;

let fb, auth, db, A, F;

// Load the project settings and the Firebase SDK. Returns false if
// public/config.js is missing (see SETUP.md).
// The site uses Firestore Lite: plain web requests, about a third the size of the
// full library, with no live connection to set up. The site never needs live updates.
// Storage and Cloud Functions load only when someone uploads or calls a function.
export async function init() {
  let config;
  try { config = (await import('./config.js')).firebaseConfig; } catch { return false; }
  if (!config || !config.apiKey || config.apiKey.startsWith('YOUR_')) return false;
  const [app, a, f] = await Promise.all(['app', 'auth', 'firestore-lite'].map(m => import(`${CDN}firebase-${m}.js`)));
  A = a; F = f;
  fb = app.initializeApp(config);
  auth = A.getAuth(fb);
  db = F.getFirestore(fb);
  return true;
}

let storageP, fnsP;
const storage = () => (storageP = storageP || import(`${CDN}firebase-storage.js`).then(S => ({ S, st: S.getStorage(fb) })));
const functions = () => (fnsP = fnsP || import(`${CDN}firebase-functions.js`).then(FN => ({ FN, fns: FN.getFunctions(fb, 'us-central1') })));

// ---------- helpers ----------

const TIMES = ['createdAt', 'updatedAt', 'publishedAt', 'lastChecked', 'at', 'requestedAt', 'joined'];
const ms = t => (t && typeof t.toMillis === 'function' ? t.toMillis() : typeof t === 'number' ? t : 0);
function plain(snap) {
  const d = { id: snap.id, path: snap.ref.path, ...snap.data() };
  for (const k of TIMES) if (k in d) d[k] = ms(d[k]);
  return d;
}
const all = async q => (await F.getDocs(q)).docs.map(plain);
const col = p => F.collection(db, p);
const ref = p => F.doc(db, p);
const now = () => F.serverTimestamp();
const call = async (name, data, opts) => { const { FN, fns } = await functions(); return (await FN.httpsCallable(fns, name, opts)(data)).data; };

// Turn Firebase errors into plain sentences for the page.
export function explain(e) {
  const code = (e && e.code) || '';
  if (code.endsWith('permission-denied')) return 'You do not have permission to do that. Try signing in again.';
  if (code.endsWith('unavailable')) return (e.message && !e.message.includes('unavailable')) ? e.message : 'The service is not reachable right now. Try again in a minute.';
  if (code.startsWith('functions/')) return e.message;
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return 'Sign-in was cancelled.';
  if (code === 'auth/popup-blocked') return 'Your browser blocked the sign-in window. Allow pop-ups for this site and try again.';
  return 'Something went wrong. ' + (e && e.message ? e.message : '');
}

// ---------- accounts ----------

export function onAuth(cb) { A.onAuthStateChanged(auth, cb); }
export function signIn() { return A.signInWithPopup(auth, new A.GoogleAuthProvider()); }
export function signOut() { return A.signOut(auth); }

export async function getAccount(uid) {
  const s = await F.getDoc(ref(`users/${uid}`));
  return s.exists() ? plain(s) : null;
}

// A new person asks to contribute: a private account record with role 'pending'
// and a public profile with the name they chose.
export async function requestAccess(user, { name, why, intent = '', org = '' }) {
  const b = F.writeBatch(db);
  b.set(ref(`users/${user.uid}`), { role: 'pending', name, why, intent, org, over18: true, email: user.email, requestedAt: now() });
  b.set(ref(`profiles/${user.uid}`), { name, bio: '', link: '', joined: now() });
  await b.commit();
}

export async function getProfile(uid) {
  const s = await F.getDoc(ref(`profiles/${uid}`));
  return s.exists() ? plain(s) : null;
}
export function saveProfile(uid, { name, bio, link, gravatar = '' }) {
  return F.updateDoc(ref(`profiles/${uid}`), { name, bio, link, gravatar });
}

// Gravatar identifies a picture by the SHA-256 hash of the trimmed, lowercased email.
export async function gravatarHash(email) {
  const bytes = new TextEncoder().encode(String(email || '').trim().toLowerCase());
  return [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function getConfig() {
  const s = await F.getDoc(ref('config/site'));
  return s.exists() ? s.data() : {};
}
export function setConfig(patch) { return F.setDoc(ref('config/site'), patch, { merge: true }); }

// ---------- library ----------

export function listPublished() { return all(F.query(col('entries'), F.where('status', '==', 'published'))); }

export async function getEntry(id) {
  const s = await F.getDoc(ref(`entries/${id}`));
  return s.exists() ? plain(s) : null;
}

// Published checks of an entry, plus the signed-in person's own pending ones.
export async function listChecks(entryId, uid) {
  const pub = await all(F.query(col(`entries/${entryId}/checks`), F.where('status', '==', 'published')));
  const mine = uid ? await all(F.query(col(`entries/${entryId}/checks`), F.where('byUid', '==', uid))) : [];
  const seen = new Set(pub.map(c => c.id));
  return pub.concat(mine.filter(c => !seen.has(c.id))).sort((a, b) => a.createdAt - b.createdAt);
}

export function listComments(entryId) {
  return all(F.query(col(`entries/${entryId}/comments`), F.where('status', '==', 'approved')));
}
export function addComment(entryId, uid, { name, text }) {
  return F.addDoc(col(`entries/${entryId}/comments`), { uid, name, text, status: 'pending', at: now() });
}

export async function myVote(entryId, uid) {
  const s = await F.getDoc(ref(`entries/${entryId}/votes/${uid}`));
  return s.exists() ? s.data().v : 0;
}
export function vote(entryId, uid, v) {
  const r = ref(`entries/${entryId}/votes/${uid}`);
  return v ? F.setDoc(r, { v }) : F.deleteDoc(r);
}

export function report(entryId, kind, text, uid) {
  return F.addDoc(col('reports'), { entryId, kind, text, at: now(), ...(uid ? { uid } : {}) });
}

// Feedback about the site from a signed-in person.
export function sendFeedback(uid, { name, kind, text, page }) {
  return F.addDoc(col('feedback'), { uid, name, kind, text, page: page || '', at: now() });
}

// Everything published that a person added: their ads and their checks of other ads.
export async function profileWork(uid) {
  const [entries, checks] = await Promise.all([
    all(F.query(col('entries'), F.where('byUid', '==', uid), F.where('status', '==', 'published'))),
    all(F.query(F.collectionGroup(db, 'checks'), F.where('byUid', '==', uid), F.where('status', '==', 'published')))
  ]);
  return { entries, checks };
}

// The signed-in person's own entries, whatever their status.
export function myEntries(uid) { return all(F.query(col('entries'), F.where('byUid', '==', uid))); }

// ---------- contributing ----------

export function newEntryId() { return F.doc(col('entries')).id; }

// Upload a shrunk JPEG (a data: URL) and return its public URL and storage path.
export async function uploadImage(uid, entryId, dataUrl) {
  const blob = await (await fetch(dataUrl)).blob();
  const name = 'img-' + Math.random().toString(36).slice(2, 12) + '.jpg';
  const { S, st } = await storage();
  const r = S.ref(st, `uploads/${uid}/${entryId}/${name}`);
  await S.uploadBytes(r, blob, { contentType: 'image/jpeg' });
  return { url: await S.getDownloadURL(r), path: r.fullPath };
}
export async function deleteImage(path) {
  try { const { S, st } = await storage(); await S.deleteObject(S.ref(st, path)); } catch { /* already gone */ }
}

// Moderators: delete an entry with its fact checks, comments, votes and screenshots,
// so nothing is left behind to show up on profile pages.
export async function deleteEntry(id) {
  const e = await F.getDoc(ref(`entries/${id}`));
  const subs = await Promise.all(['checks', 'comments', 'votes'].map(n => F.getDocs(col(`entries/${id}/${n}`))));
  const b = F.writeBatch(db);
  subs.forEach(q => q.docs.forEach(d => b.delete(d.ref)));
  b.delete(ref(`entries/${id}`));
  await b.commit();
  for (const i of (e.exists() && e.data().images) || []) if (i.path) await deleteImage(i.path);
}

// Create an entry with its checks in one batch, or update a returned one.
export async function saveEntry(id, entry, checks, editing) {
  const b = F.writeBatch(db);
  const r = ref(`entries/${id}`);
  if (editing) b.update(r, { ...entry, status: 'pending', note: F.deleteField(), updatedAt: now() });
  else b.set(r, { ...entry, status: 'pending', createdAt: now(), updatedAt: now() });
  for (const c of checks) {
    const { id: cid, ...rest } = c;
    if (cid) b.update(ref(`entries/${id}/checks/${cid}`), rest);
    else b.set(F.doc(col(`entries/${id}/checks`)), { ...rest, status: 'pending', createdAt: now() });
  }
  for (const cid of (editing && editing.removedChecks) || []) b.delete(ref(`entries/${id}/checks/${cid}`));
  await b.commit();
}

export function addCheck(entryId, check) {
  return F.addDoc(col(`entries/${entryId}/checks`), { ...check, status: 'pending', createdAt: now() });
}

// Drafts can take a while, and the server tries twice, so wait up to 2.5 minutes.
export function draftEntry(payload) { return call('draftEntry', payload, { timeout: 150000 }); }

// ---------- moderating ----------

export async function reviewQueue() {
  const [entries, checks, comments, reports, requests, feedback] = await Promise.all([
    all(F.query(col('entries'), F.where('status', '==', 'pending'))),
    all(F.query(F.collectionGroup(db, 'checks'), F.where('status', '==', 'pending'))),
    all(F.query(F.collectionGroup(db, 'comments'), F.where('status', '==', 'pending'))),
    all(col('reports')),
    all(F.query(col('users'), F.where('role', '==', 'pending'))),
    all(col('feedback'))
  ]);
  // A new entry's own checks are reviewed with the entry, not on their own.
  const fresh = new Set(entries.map(e => e.id));
  const forEntry = {};
  const added = [];
  for (const c of checks) {
    const eid = c.path.split('/')[1];
    if (fresh.has(eid)) (forEntry[eid] = forEntry[eid] || []).push(c); else added.push(c);
  }
  for (const e of entries) e.checks = (forEntry[e.id] || []).sort((a, b) => a.createdAt - b.createdAt);
  return { entries, checks: added, comments, reports, requests, feedback: feedback.sort((a, b) => b.at - a.at) };
}

export async function publishEntry(e, verdict) {
  const b = F.writeBatch(db);
  b.update(ref(e.path), { status: 'published', verdict, publishedAt: now(), lastChecked: now(), note: F.deleteField() });
  for (const c of e.checks || []) b.update(ref(c.path), { status: 'published' });
  await b.commit();
}
export function returnEntry(e, note) { return F.updateDoc(ref(e.path), { status: 'returned', note }); }
export function approve(path) { return F.updateDoc(ref(path), { status: path.includes('/comments/') ? 'approved' : 'published' }); }
export function remove(path) { return F.deleteDoc(ref(path)); }
export function markChecked(entryId) { return F.updateDoc(ref(`entries/${entryId}`), { lastChecked: now() }); }
export function setRole(uid, role) { return F.updateDoc(ref(`users/${uid}`), { role }); }

// Write the invented sample entries, people and class activity (see samples.js).
export async function seedSamples(uid, samples) {
  const t = ms => F.Timestamp.fromMillis(ms);
  const b = F.writeBatch(db);
  for (const p of samples.profiles) b.set(ref(`profiles/${p.id}`), { name: p.name, bio: p.bio, link: p.link, joined: t(p.joined), sample: true });
  for (const e of samples.entries) {
    const { id, checks, comments, publishedAt, lastChecked, ...rest } = e;
    b.set(ref(`entries/${id}`), { ...rest, status: 'published', sample: true, helpful: e.helpful || 0, createdAt: t(publishedAt), updatedAt: t(publishedAt), publishedAt: t(publishedAt), lastChecked: t(lastChecked) });
    checks.forEach((c, i) => b.set(ref(`entries/${id}/checks/c${i + 1}`), { ...c, status: 'published', createdAt: t(publishedAt + i * 864e5) }));
    (comments || []).forEach((c, i) => b.set(ref(`entries/${id}/comments/k${i + 1}`), { ...c, uid: 'sample', status: 'approved', at: t(c.at) }));
  }
  await b.commit();
  const a = samples.activity;
  const b2 = F.writeBatch(db);
  b2.set(ref(`activities/${a.code}`), { title: a.title, ask: a.ask, entryId: a.entryId, byUid: uid, open: true, share: true, sample: true, createdAt: now() });
  a.responses.forEach((r, i) => b2.set(ref(`activities/${a.code}/responses/s${String(i + 1).padStart(2, '0')}`), { ...r, createdAt: t(Date.UTC(2026, 11, 16, 15, i)) }));
  await b2.commit();
}

// ---------- class activities ----------

export async function myActivities(uid) {
  const list = await all(F.query(col('activities'), F.where('byUid', '==', uid)));
  await Promise.all(list.map(async a => {
    a.count = (await F.getCount(col(`activities/${a.id}/responses`))).data().count;
  }));
  return list.sort((x, y) => y.createdAt - x.createdAt);
}

// Make a code that is not in use yet. The code is the document ID.
export async function createActivity(uid, { entryId, title, ask, share, className = '', code: wanted = '' }) {
  const doc = { title, ask, className, entryId, byUid: uid, open: true, share, createdAt: now() };
  if (wanted) {
    // A chosen code: check with the server first that no activity uses it,
    // so nobody's activity can be replaced.
    try { await openActivity(wanted); throw new Error('taken'); } catch (e) {
      if (e.message === 'taken' || !(e.code || '').endsWith('not-found')) throw new Error(`The code ${wanted} is already in use. Try another, or leave it blank for a random one.`);
    }
    try { await F.setDoc(ref(`activities/${wanted}`), doc); return wanted; } catch (e) {
      if ((e.code || '').endsWith('permission-denied')) throw new Error(`The code ${wanted} is already in use. Try another, or leave it blank for a random one.`);
      throw e;
    }
  }
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let tries = 0; tries < 6; tries++) {
    const code = Array.from(crypto.getRandomValues(new Uint8Array(6)), n => letters[n % letters.length]).join('');
    try {
      // If the code is taken, this write counts as an edit of someone else's
      // activity, which the rules refuse, so try another code.
      await F.setDoc(ref(`activities/${code}`), doc);
      return code;
    } catch (e) {
      if (!(e.code || '').endsWith('permission-denied')) throw e;
    }
  }
  throw new Error('Could not make a new class code. Try again.');
}

export async function getActivityDoc(code) {
  const s = await F.getDoc(ref(`activities/${code}`));
  return s.exists() ? plain(s) : null;
}
export function setActivity(code, patch) { return F.updateDoc(ref(`activities/${code}`), patch); }
export async function deleteActivity(code) {
  const rs = await F.getDocs(col(`activities/${code}/responses`));
  const b = F.writeBatch(db);
  rs.docs.slice(0, 450).forEach(d => b.delete(d.ref));
  b.delete(ref(`activities/${code}`));
  await b.commit();
}
export async function responses(code) {
  return (await all(col(`activities/${code}/responses`))).sort((a, b) => a.createdAt - b.createdAt);
}

// Students have no account, so these go through Cloud Functions.
export function openActivity(code) { return call('getActivity', { code }); }
export function submitResponse(code, response) { return call('submitResponse', { code, response }); }
export function classResults(code, id) { return call('getClassResults', { code, id }); }
