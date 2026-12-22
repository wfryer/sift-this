// Remove APP1 blocks (EXIF and XMP) from a JPEG without re-encoding it.
// Phone browsers add a small EXIF block when they save a canvas as JPEG.
// It holds no location, but the server treats any EXIF as a reason to clean
// the file, so the site removes it before uploading.
// functions/lib.js has the same logic for the server; the tests compare them.

export function stripApp1(b) {
  if (!b || b.length < 4 || b[0] !== 0xFF || b[1] !== 0xD8) return b;
  const keep = [b.subarray(0, 2)];
  let i = 2;
  for (;;) {
    if (i + 4 > b.length || b[i] !== 0xFF) return b; // not the layout we expect: leave it alone
    const m = b[i + 1];
    if (m === 0xDA || m === 0xD9) { keep.push(b.subarray(i)); break; } // image data starts
    const len = (b[i + 2] << 8) | b[i + 3];
    if (len < 2 || i + 2 + len > b.length) return b;
    if (m !== 0xE1) keep.push(b.subarray(i, i + 2 + len));
    i += 2 + len;
  }
  const out = new Uint8Array(keep.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of keep) { out.set(p, at); at += p.length; }
  return out;
}

export function cleanJpegDataUrl(url) {
  const [head, b64] = String(url).split(',');
  if (!head.startsWith('data:image/jpeg') || !b64) return url;
  const bin = atob(b64), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const out = stripApp1(bytes);
  if (out === bytes) return url;
  let s = '';
  for (let i = 0; i < out.length; i += 0x8000) s += String.fromCharCode.apply(null, out.subarray(i, i + 0x8000));
  return head + ',' + btoa(s);
}
