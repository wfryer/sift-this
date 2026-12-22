// Give the site's code files a new version number, so browsers fetch fresh copies.
// The web server tells browsers to keep .js files for a year, so every update
// needs this before uploading. Run from the repository folder:
//   node tools/stamp.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const file = new URL('../public/index.html', import.meta.url);
const v = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 12); // like 202612221530
const html = readFileSync(file, 'utf8');
const out = html.replace(/\?v=[0-9a-z]+/g, '?v=' + v);
const n = (html.match(/\?v=[0-9a-z]+/g) || []).length;
if (!n) { console.error('No ?v= version marks found in public/index.html'); process.exit(1); }
const iso = new Date().toISOString().slice(0, 16) + ':00Z';
const stamped = out.replace(/<meta name="sift-updated" content="[^"]*">/, `<meta name="sift-updated" content="${iso}">`);
writeFileSync(file, stamped);
console.log(`Version ${v} set in ${n} places, and the last-updated date, in public/index.html`);
