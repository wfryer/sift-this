// Writes public/404.html, the page the server shows for a missing address.
// It has Rosie inline, so it needs no other files. Run: node tools/build404.mjs
import { writeFileSync } from 'node:fs';
import { rosie } from '../public/rosie.js';

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Page not found | SIFT This</title>
<style>
body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#14162a;background:#fff}
header{background:#2b3fe0;color:#fff;padding:14px 20px;font-weight:800;font-size:24px}
header a{color:#fff;text-decoration:none}.sift{color:#ffe14a}
main{max-width:760px;margin:40px auto;padding:0 20px;display:flex;gap:24px;align-items:center;flex-wrap:wrap}
main div{flex:1 1 260px}h1{font-size:34px;margin:0 0 10px}p{font-size:18px;line-height:1.5}
.btn{display:inline-block;background:#2b3fe0;color:#fff;padding:12px 18px;border-radius:12px;font-weight:700;text-decoration:none}
</style></head>
<body><header><a href="/"><span class="sift">SIFT</span> This</a></header>
<main>${rosie('sit', 180, 'Rosie the golden retriever holding a blank sign')}
<div><h1>Rosie sniffed everywhere</h1><p>She could not find this page. It may have moved, or the address may have a typo.</p>
<p><a class="btn" href="/">Go to the library</a></p></div></main>
</body></html>
`;
writeFileSync(new URL('../public/404.html', import.meta.url), html);
console.log('Wrote public/404.html');
