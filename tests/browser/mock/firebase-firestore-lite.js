// The site loads Firestore Lite; the stand-in is the same in-memory database.
export * from './firebase-firestore.js';
export { getCountFromServer as getCount } from './firebase-firestore.js';
