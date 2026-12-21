const M = globalThis.__mock || (globalThis.__mock = {});
M.listeners = M.listeners || [];
M.user = M.user || null;
const fire = () => M.listeners.forEach(cb => cb(M.user));
export function getAuth() { return {}; }
export class GoogleAuthProvider {}
export async function signInWithPopup() {
  M.user = M.nextUser || { uid: 'u-visitor', email: 'visitor@example.com', displayName: 'Visitor' };
  setTimeout(fire, 0);
  return { user: M.user };
}
export async function signOut() { M.user = null; setTimeout(fire, 0); }
export function onAuthStateChanged(auth, cb) { M.listeners.push(cb); setTimeout(() => cb(M.user), 0); return () => {}; }
