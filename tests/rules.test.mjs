// Security rules tests. They run against the Firebase emulators:
//   cd tests && npm install
//   npx firebase emulators:exec --project demo-sift --only firestore,storage "node --test rules.test.mjs"
// GitHub runs them on every push (.github/workflows/test.yml).

import test, { before, after, beforeEach } from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import {
  doc, setDoc, getDoc, updateDoc, addDoc, collection, collectionGroup, query, where, getDocs,
  serverTimestamp, writeBatch, deleteField
} from 'firebase/firestore';
import { ref, uploadBytes, getMetadata, listAll } from 'firebase/storage';
import * as samples from '../public/samples.js';

const root = new URL('..', import.meta.url);
let env;

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-sift',
    firestore: { rules: readFileSync(new URL('firestore.rules', root), 'utf8') },
    storage: { rules: readFileSync(new URL('storage.rules', root), 'utf8') }
  });
});
after(async () => { await env.cleanup(); });

const users = { mod: 'moderator', cara: 'contributor', dev: 'contributor', pat: 'pending' };
const db = uid => (uid ? env.authenticatedContext(uid, { email: uid + '@example.com' }) : env.unauthenticatedContext()).firestore();
const st = uid => (uid ? env.authenticatedContext(uid, { email: uid + '@example.com' }) : env.unauthenticatedContext()).storage();

// A screenshot as the website stores it: a download link into the uploader's own folder.
const img = (uid, name = 'img-abc123.jpg') => ({
  url: `https://firebasestorage.googleapis.com/v0/b/demo-sift.appspot.com/o/uploads%2F${uid}%2Fe1%2F${name}?alt=media&token=1b2c3d4e-0000-4a5b-8c9d-123456789abc`,
  path: `uploads/${uid}/e1/${name}`, alt: 'An ad'
});
const entry = (over = {}) => ({
  title: 'Plug That Cuts Bills', sub: 'A gadget claim', sum: 'No test results are shown.', v: 'false',
  cat: 'Home and energy', tags: ['countdown timer'], suit: 'College', adv: 'WattWhisk', plat: 'YouTube',
  seen: '2026-12-09', where: 'example.com', images: [img('cara')],
  refl: 'Saw it on my phone.', text: 'Full fact check text', byUid: 'cara', byName: 'Cara',
  status: 'pending', createdAt: serverTimestamp(), updatedAt: serverTimestamp(), ...over
});
const check = (over = {}) => ({
  plat: 'Gemini', model: 'Not shown', eff: 'Fast or standard', acct: 'School or work managed', web: 'Off',
  prompt: 'My own question', ran: '2026-12-20', av: 'false', url: 'https://g.co/x', gist: 'It said false.',
  text: '', byUid: 'dev', byName: 'Dev', status: 'pending', createdAt: serverTimestamp(), ...over
});

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async ctx => {
    const f = ctx.firestore();
    for (const [uid, role] of Object.entries(users)) await setDoc(doc(f, 'users', uid), { role });
    await setDoc(doc(f, 'entries/pub'), { ...entry(), status: 'published', verdict: 'false', createdAt: new Date(), updatedAt: new Date() });
    await setDoc(doc(f, 'entries/pend'), { ...entry(), createdAt: new Date(), updatedAt: new Date() });
    await setDoc(doc(f, 'entries/pub/checks/c1'), { ...check(), status: 'published', createdAt: new Date() });
    await setDoc(doc(f, 'activities/PLUG42'), { title: 'Q', ask: '', entryId: 'pub', byUid: 'cara', open: true, share: true, createdAt: new Date() });
    await setDoc(doc(f, 'activities/PLUG42/responses/r1'), { name: 'Ana', final: 'false' });
  });
});

test('published entries are public; pending ones are not', async () => {
  await assertSucceeds(getDoc(doc(db(null), 'entries/pub')));
  await assertFails(getDoc(doc(db(null), 'entries/pend')));
  await assertFails(getDoc(doc(db('dev'), 'entries/pend')));
  await assertSucceeds(getDoc(doc(db('cara'), 'entries/pend')));
  await assertSucceeds(getDoc(doc(db('mod'), 'entries/pend')));
  await assertSucceeds(getDocs(query(collection(db(null), 'entries'), where('status', '==', 'published'))));
  await assertFails(getDocs(collection(db(null), 'entries')));
});

test('only contributors create entries, and only as pending', async () => {
  await assertSucceeds(setDoc(doc(db('cara'), 'entries/new1'), entry()));
  await assertFails(setDoc(doc(db('pat'), 'entries/new2'), entry({ byUid: 'pat' })));
  await assertFails(setDoc(doc(db(null), 'entries/new3'), entry()));
  await assertFails(setDoc(doc(db('cara'), 'entries/new4'), entry({ status: 'published' })));
  await assertFails(setDoc(doc(db('cara'), 'entries/new5'), entry({ byUid: 'dev' })));
  await assertFails(setDoc(doc(db('cara'), 'entries/new6'), entry({ verdict: 'supported' })));
  await assertFails(setDoc(doc(db('cara'), 'entries/new7'), entry({ images: [] })));
});

test('contributors cannot publish; moderators can', async () => {
  await assertFails(updateDoc(doc(db('cara'), 'entries/pend'), { status: 'published' }));
  await assertSucceeds(updateDoc(doc(db('mod'), 'entries/pend'), { status: 'published', verdict: 'false', publishedAt: serverTimestamp() }));
});

test('an owner can edit and resend a returned entry', async () => {
  await env.withSecurityRulesDisabled(ctx => updateDoc(doc(ctx.firestore(), 'entries/pend'), { status: 'returned', note: 'Add the advertiser' }));
  await assertSucceeds(updateDoc(doc(db('cara'), 'entries/pend'), { status: 'pending', adv: 'WattWhisk Inc', note: deleteField(), updatedAt: serverTimestamp() }));
  await assertFails(updateDoc(doc(db('dev'), 'entries/pend'), { adv: 'x', updatedAt: serverTimestamp() }));
});

test('roles: people request access but cannot grant it', async () => {
  const req = { role: 'pending', name: 'New', why: 'I teach', over18: true, email: 'newbie@example.com', requestedAt: serverTimestamp() };
  await assertSucceeds(setDoc(doc(db('newbie'), 'users/newbie'), req));
  await assertFails(setDoc(doc(db('other'), 'users/other'), { ...req, email: 'other@example.com', role: 'moderator' }));
  await assertFails(setDoc(doc(db('young'), 'users/young'), { ...req, email: 'young@example.com', over18: false }));
  await assertFails(updateDoc(doc(db('pat'), 'users/pat'), { role: 'contributor' }));
  await assertSucceeds(updateDoc(doc(db('mod'), 'users/pat'), { role: 'contributor' }));
  await assertFails(getDoc(doc(db('dev'), 'users/cara')));
  await assertFails(getDoc(doc(db(null), 'users/cara')));
});

test('profiles are public and only their owner edits them', async () => {
  await assertSucceeds(setDoc(doc(db('cara'), 'profiles/cara'), { name: 'Cara', bio: 'Hi', link: 'https://cara.example', joined: serverTimestamp() }));
  await assertSucceeds(getDoc(doc(db(null), 'profiles/cara')));
  await assertFails(setDoc(doc(db('dev'), 'profiles/cara'), { name: 'Not Cara', joined: serverTimestamp() }));
  await assertFails(setDoc(doc(db('dev'), 'profiles/dev'), { name: 'Dev', email: 'dev@example.com', joined: serverTimestamp() }));
  await assertFails(setDoc(doc(db('dev'), 'profiles/dev'), { name: 'Dev', link: 'javascript:alert(1)', joined: serverTimestamp() }));
});

test('checks go on published ads or with your own new entry', async () => {
  await assertSucceeds(setDoc(doc(db('dev'), 'entries/pub/checks/c2'), check()));
  await assertFails(setDoc(doc(db('dev'), 'entries/pend/checks/c3'), check()));
  await assertFails(setDoc(doc(db('dev'), 'entries/pub/checks/c4'), check({ status: 'published' })));
  await assertFails(setDoc(doc(db('pat'), 'entries/pub/checks/c5'), check({ byUid: 'pat' })));
  const f = db('cara'); const b = writeBatch(f);
  b.set(doc(f, 'entries/new8'), entry());
  b.set(doc(f, 'entries/new8/checks/first'), check({ byUid: 'cara', byName: 'Cara' }));
  await assertSucceeds(b.commit());
});

test('collection group reads need a status or owner filter', async () => {
  await assertSucceeds(getDocs(query(collectionGroup(db(null), 'checks'), where('status', '==', 'published'))));
  await assertFails(getDocs(collectionGroup(db(null), 'checks')));
  await assertSucceeds(getDocs(query(collectionGroup(db('mod'), 'checks'), where('status', '==', 'pending'))));
  await assertFails(getDocs(query(collectionGroup(db('dev'), 'checks'), where('status', '==', 'pending'))));
});

test('comments are held for approval', async () => {
  const c = { uid: 'dev', name: 'Dev', text: 'Saw this too', status: 'pending', at: serverTimestamp() };
  await assertSucceeds(setDoc(doc(db('dev'), 'entries/pub/comments/k1'), c));
  await assertFails(setDoc(doc(db('dev'), 'entries/pub/comments/k2'), { ...c, status: 'approved' }));
  await assertFails(setDoc(doc(db(null), 'entries/pub/comments/k3'), c));
  await assertFails(setDoc(doc(db('dev'), 'entries/pend/comments/k4'), c));
  await assertFails(getDoc(doc(db(null), 'entries/pub/comments/k1')));
  await assertSucceeds(updateDoc(doc(db('mod'), 'entries/pub/comments/k1'), { status: 'approved' }));
  await assertSucceeds(getDoc(doc(db(null), 'entries/pub/comments/k1')));
});

test('votes: one per person, only your own', async () => {
  await assertSucceeds(setDoc(doc(db('dev'), 'entries/pub/votes/dev'), { v: 1 }));
  await assertFails(setDoc(doc(db('dev'), 'entries/pub/votes/cara'), { v: 1 }));
  await assertFails(setDoc(doc(db('dev'), 'entries/pub/votes/dev'), { v: 5 }));
  await assertFails(setDoc(doc(db('dev'), 'entries/pend/votes/dev'), { v: 1 }));
});

test('reports: signed-in people send, only moderators read', async () => {
  const r = { entryId: 'pub', kind: 'Spam or abuse', text: 'Problem', at: serverTimestamp() };
  await assertSucceeds(addDoc(collection(db('pat'), 'reports'), { ...r, uid: 'pat' }));
  await assertFails(addDoc(collection(db(null), 'reports'), r));
  await assertFails(addDoc(collection(db(null), 'reports'), { ...r, uid: 'dev' }));
  await assertFails(addDoc(collection(db('pat'), 'reports'), { ...r, uid: 'dev' }));
  await assertFails(addDoc(collection(db('pat'), 'reports'), r));
  await assertFails(getDocs(collection(db('dev'), 'reports')));
  await assertSucceeds(getDocs(collection(db('mod'), 'reports')));
});

test('activities and responses belong to their instructor', async () => {
  const a = { title: 'Q', ask: '', entryId: 'pub', byUid: 'dev', open: true, share: false, createdAt: serverTimestamp() };
  await assertSucceeds(setDoc(doc(db('dev'), 'activities/AB12CD'), a));
  await assertFails(setDoc(doc(db('dev'), 'activities/ab-12'), a));
  await assertFails(setDoc(doc(db('dev'), 'activities/ZZ99ZZ'), { ...a, entryId: 'pend' }));
  await assertFails(setDoc(doc(db('pat'), 'activities/PP11PP'), { ...a, byUid: 'pat' }));
  await assertFails(getDoc(doc(db('dev'), 'activities/PLUG42')));
  await assertSucceeds(getDoc(doc(db('cara'), 'activities/PLUG42')));
  await assertSucceeds(getDocs(collection(db('cara'), 'activities/PLUG42/responses')));
  await assertFails(getDocs(collection(db('dev'), 'activities/PLUG42/responses')));
  await assertFails(getDocs(collection(db(null), 'activities/PLUG42/responses')));
  await assertFails(addDoc(collection(db('cara'), 'activities/PLUG42/responses'), { name: 'Fake' }));
  await assertSucceeds(updateDoc(doc(db('cara'), 'activities/PLUG42'), { open: false }));
  await assertFails(updateDoc(doc(db('cara'), 'activities/PLUG42'), { byUid: 'dev' }));
});

test('site settings: public read, moderator write', async () => {
  await assertSucceeds(getDoc(doc(db(null), 'config/site')));
  await assertFails(setDoc(doc(db('cara'), 'config/site'), { hideSamples: true }));
  await assertSucceeds(setDoc(doc(db('mod'), 'config/site'), { hideSamples: true }));
});

test('uploads: small JPEGs from contributors only', async () => {
  const jpg = new Uint8Array([0xFF, 0xD8, 0xFF, 0xE0, 0, 4, 0, 0, 0xFF, 0xD9]);
  const meta = { contentType: 'image/jpeg' };
  await assertSucceeds(uploadBytes(ref(st('cara'), 'uploads/cara/e1/img-abc123.jpg'), jpg, meta));
  await assertFails(uploadBytes(ref(st('pat'), 'uploads/pat/e1/img-abc123.jpg'), jpg, meta));
  await assertFails(uploadBytes(ref(st('cara'), 'uploads/dev/e1/img-abc123.jpg'), jpg, meta));
  await assertFails(uploadBytes(ref(st('cara'), 'uploads/cara/e1/img-abc124.png'), jpg, { contentType: 'image/png' }));
  await assertFails(uploadBytes(ref(st('cara'), 'uploads/cara/e1/img-abc125.jpg'), new Uint8Array(720 * 1024), meta));
  await assertFails(uploadBytes(ref(st(null), 'uploads/cara/e1/img-abc126.jpg'), jpg, meta));
});

// Mirrors seedSamples() in public/data.js, which a moderator runs from the Review page.
async function seed(f, uid) {
  const b = writeBatch(f);
  for (const p of samples.profiles) b.set(doc(f, `profiles/${p.id}`), { name: p.name, bio: p.bio, link: p.link, joined: new Date(p.joined), sample: true });
  for (const e of samples.entries) {
    const { id, checks, comments, publishedAt, lastChecked, ...rest } = e;
    const at = new Date(publishedAt);
    b.set(doc(f, `entries/${id}`), { ...rest, status: 'published', sample: true, helpful: e.helpful || 0, createdAt: at, updatedAt: at, publishedAt: at, lastChecked: new Date(lastChecked) });
    checks.forEach((c, i) => b.set(doc(f, `entries/${id}/checks/c${i + 1}`), { ...c, status: 'published', createdAt: at }));
    (comments || []).forEach((c, i) => b.set(doc(f, `entries/${id}/comments/k${i + 1}`), { ...c, uid: 'sample', status: 'approved', at: new Date(c.at) }));
  }
  await b.commit();
  const a = samples.activity, b2 = writeBatch(f);
  b2.set(doc(f, `activities/${a.code}-S`), { title: a.title, ask: a.ask, entryId: a.entryId, byUid: uid, open: true, share: true, sample: true, createdAt: serverTimestamp() });
  a.responses.forEach((r, i) => b2.set(doc(f, `activities/${a.code}-S/responses/s${i + 1}`), { ...r, createdAt: new Date() }));
  await b2.commit();
}

test('moderators can load the sample entries; contributors cannot', async () => {
  await assertFails(seed(db('cara'), 'cara'));
  await assertSucceeds(seed(db('mod'), 'mod'));
});

test('site feedback: signed-in people send it, only moderators read it', async () => {
  const fb = uid => ({ uid, name: 'Dev', kind: 'Idea or suggestion', text: 'Add a dark mode.', page: '#about', at: serverTimestamp() });
  await assertFails(addDoc(collection(db(null), 'feedback'), fb('x')));
  await assertFails(addDoc(collection(db('dev'), 'feedback'), fb('cara')));
  const r = await assertSucceeds(addDoc(collection(db('dev'), 'feedback'), fb('dev')));
  await assertFails(getDoc(doc(db('dev'), r.path)));
  await assertSucceeds(getDoc(doc(db('mod'), r.path)));
});

test('entries: a link to the original ad must be https', async () => {
  const f = db('cara');
  await assertSucceeds(setDoc(doc(f, 'entries/withad'), entry({ adUrl: 'https://x.com/DHSgov/status/1' })));
  await assertFails(setDoc(doc(f, 'entries/badad'), entry({ adUrl: 'javascript:alert(1)' })));
});

test('access requests may include intent and school; activities may include a class name', async () => {
  const u = db('newbie');
  await assertSucceeds(setDoc(doc(u, 'users/newbie'), { role: 'pending', name: 'New', why: 'Teaching', intent: 'Both', org: 'Example College', over18: true, email: 'newbie@example.com', requestedAt: serverTimestamp() }));
  await assertFails(setDoc(doc(db('other'), 'users/other'), { role: 'pending', name: 'O', why: 'x', intent: 'x'.repeat(61), over18: true, email: 'other@example.com', requestedAt: serverTimestamp() }));
  const act = { title: 'What would you call this ad?', ask: '', className: 'COMM 101, Section 1', entryId: 'pub', byUid: 'cara', open: true, share: true, createdAt: serverTimestamp() };
  await assertSucceeds(setDoc(doc(db('cara'), 'activities/COMM1011'), act));
  await assertSucceeds(updateDoc(doc(db('cara'), 'activities/COMM1011'), { className: 'COMM 101, Section 2' }));
  await assertFails(setDoc(doc(db('cara'), 'activities/COMM1012'), { ...act, className: 'x'.repeat(81) }));
});

test('profiles may hold a Gravatar hash, never anything else in that field', async () => {
  const f = db('cara');
  await assertSucceeds(setDoc(doc(f, 'profiles/cara'), { name: 'Cara', bio: '', link: '', joined: serverTimestamp() }));
  await assertSucceeds(updateDoc(doc(f, 'profiles/cara'), { gravatar: 'a'.repeat(64) }));
  await assertFails(updateDoc(doc(f, 'profiles/cara'), { gravatar: 'cara@example.com' }));
});

test('screenshots must be uploads in the contributor\'s own folder', async () => {
  const f = db('cara');
  await assertSucceeds(setDoc(doc(f, 'entries/img1'), entry({ images: [img('cara'), img('cara', 'img-def456.jpg')] })));
  await assertFails(setDoc(doc(f, 'entries/img2'), entry({ images: [{ url: 'https://example.com/a.jpg', alt: 'An ad' }] })));
  await assertFails(setDoc(doc(f, 'entries/img3'), entry({ images: [img('dev')] })));
  await assertFails(setDoc(doc(f, 'entries/img4'), entry({ images: [img('cara'), { url: 'https://evil.example/x.jpg', alt: '' }] })));
  await assertFails(setDoc(doc(f, 'entries/img5'), entry({ images: [{ ...img('cara'), onerror: 'x' }] })));
  await assertFails(setDoc(doc(f, 'entries/img6'), entry({ images: [{ ...img('cara'), url: img('cara').url.replace('https://firebasestorage.googleapis.com', 'https://firebasestorage.googleapis.com.evil.example') }] })));
});

test('a bio and website link wait until a person is approved', async () => {
  const f = db('pat');
  await assertSucceeds(setDoc(doc(f, 'profiles/pat'), { name: 'Pat', bio: '', link: '', joined: serverTimestamp() }));
  await assertFails(updateDoc(doc(f, 'profiles/pat'), { link: 'https://spam.example' }));
  await assertFails(updateDoc(doc(f, 'profiles/pat'), { bio: 'Buy now' }));
  await assertSucceeds(updateDoc(doc(f, 'profiles/pat'), { name: 'Pat R.' }));
});

test('screenshots open by link, but no one can list the folders', async () => {
  const jpg = new Uint8Array([0xFF, 0xD8, 0xFF, 0xE0, 0, 4, 0, 0, 0xFF, 0xD9]);
  await assertSucceeds(uploadBytes(ref(st('cara'), 'uploads/cara/e9/img-list01.jpg'), jpg, { contentType: 'image/jpeg' }));
  await assertSucceeds(getMetadata(ref(st(null), 'uploads/cara/e9/img-list01.jpg')));
  await assertFails(listAll(ref(st(null), 'uploads/cara/e9')));
  await assertFails(listAll(ref(st('dev'), 'uploads')));
});
