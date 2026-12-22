// A small in-memory Firestore. It checks a few rules that the real rules enforce,
// so mistakes in data.js show up in tests.
const M = globalThis.__mock || (globalThis.__mock = {});
M.db = M.db || new Map();
const SERVER = { __server: true }, DELETE = { __delete: true };
export class Timestamp { constructor(ms) { this.ms = ms; } toMillis() { return this.ms; } static fromMillis(ms) { return new Timestamp(ms); } static now() { return new Timestamp(Date.now()); } }
export function getFirestore() { return { __db: true }; }
export function serverTimestamp() { return SERVER; }
export function deleteField() { return DELETE; }
let n = 0;
const autoId = () => 'id' + Date.now().toString(36) + (n++).toString(36) + Math.random().toString(36).slice(2, 8);
export function collection(db, path) { return { type: 'col', path }; }
export function collectionGroup(db, id) { return { type: 'group', id }; }
export function doc(a, path) {
  if (a.type === 'col') return { type: 'doc', path: a.path + '/' + autoId(), get id() { return this.path.split('/').pop(); } };
  return { type: 'doc', path, get id() { return path.split('/').pop(); } };
}
export function where(field, op, value) { return { field, op, value }; }
export function query(base, ...cons) { return { ...base, cons: (base.cons || []).concat(cons) }; }
const stamp = (d) => { const o = {}; for (const [k, v] of Object.entries(d)) { if (v === DELETE) continue; o[k] = v === SERVER ? new Timestamp(Date.now()) : v; } return o; };
const snap = (path, data) => ({ id: path.split('/').pop(), ref: { path }, exists: () => !!data, data: () => (data ? clone(data) : undefined) });
const clone = d => { const o = {}; for (const [k, v] of Object.entries(d)) o[k] = v instanceof Timestamp ? v : (v && typeof v === 'object') ? JSON.parse(JSON.stringify(v)) : v; return o; };
const isModUser = () => !!(M.user && (M.db.get('users/' + M.user.uid) || {}).role === 'moderator');
function deny(msg) { const e = new Error('Missing or insufficient permissions. ' + msg); e.code = 'permission-denied'; throw e; }
function checkRules(path, data, prev) {
  // A few of the real rules, enough to catch wrong field names.
  const parts = path.split('/');
  if (parts[0] === 'entries' && parts.length === 2 && data && !isModUser()) {
    const allowed = ['title', 'sub', 'sum', 'v', 'cat', 'tags', 'suit', 'adv', 'plat', 'seen', 'where', 'adUrl', 'images', 'refl', 'text', 'byUid', 'byName', 'status', 'createdAt', 'updatedAt'].concat(prev ? ['note'] : []);
    const extra = Object.keys(data).filter(k => !allowed.includes(k));
    if (extra.length) deny('entry has extra fields ' + extra.join());
    if (data.status !== 'pending') deny('contributors can only save pending entries');
    for (const k of ['title', 'sum', 'adv', 'plat', 'seen', 'refl', 'byName', 'suit', 'cat']) if (!data[k]) deny('entry missing ' + k);
    if (!Array.isArray(data.images) || !data.images.length || data.images.length > 3) deny('entry images');
  }
  if (parts[2] === 'checks' && data && !isModUser()) {
    for (const k of ['plat', 'model', 'eff', 'acct', 'web', 'prompt', 'ran', 'av', 'gist', 'byUid', 'byName']) if (!data[k]) deny('check missing ' + k);
    if (data.status !== 'pending') deny('checks start as pending');
  }
}
async function write(path, data, { merge = false, update = false } = {}) {
  const prev = M.db.get(path);
  if (update && !prev) { const e = new Error('No document to update: ' + path); e.code = 'not-found'; throw e; }
  let next = merge || update ? { ...(prev || {}), ...data } : { ...data };
  for (const k of Object.keys(next)) if (next[k] === DELETE) delete next[k];
  next = stamp(next);
  if (update) for (const k of ['createdAt']) if (prev && prev[k]) next[k] = prev[k];
  checkRules(path, next, prev);
  if (path.startsWith('activities/') && path.split('/').length === 2 && prev && !update && prev.byUid !== next.byUid && !isModUser()) deny('activity code taken');
  M.db.set(path, next);
  M.writes = (M.writes || 0) + 1;
}
export async function getDoc(ref) { return snap(ref.path, M.db.get(ref.path)); }
export async function setDoc(ref, data, opt = {}) { await write(ref.path, data, { merge: !!opt.merge }); }
export async function addDoc(col, data) { const r = doc(col); await write(r.path, data); return r; }
export async function updateDoc(ref, data) { await write(ref.path, data, { update: true }); }
export async function deleteDoc(ref) { M.db.delete(ref.path); }
function match(q) {
  const out = [];
  for (const [path, data] of M.db) {
    const parts = path.split('/');
    if (q.type === 'col') { if (parts.slice(0, -1).join('/') !== q.path) continue; }
    else if (q.type === 'group') { if (parts.length < 2 || parts[parts.length - 2] !== q.id) continue; }
    let ok = true;
    for (const c of q.cons || []) {
      const v = data[c.field];
      if (c.op === '==' && v !== c.value) ok = false;
      if (c.op === 'in' && !c.value.includes(v)) ok = false;
      if (c.op === 'array-contains' && !(v || []).includes(c.value)) ok = false;
    }
    if (ok) out.push(snap(path, data));
  }
  return out;
}
export async function getDocs(q) { const docs = match(q); return { docs, size: docs.length }; }
export async function getCountFromServer(q) { const c = match(q).length; return { data: () => ({ count: c }) }; }
export function writeBatch() {
  const ops = [];
  return {
    set: (r, d, o) => ops.push(() => setDoc(r, d, o)),
    update: (r, d) => ops.push(() => updateDoc(r, d)),
    delete: r => ops.push(() => deleteDoc(r)),
    commit: async () => { for (const op of ops) await op(); }
  };
}
