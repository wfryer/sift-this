const M = globalThis.__mock || (globalThis.__mock = {});
M.files = M.files || new Map();
export function getStorage() { return {}; }
export function ref(storage, path) { return { fullPath: path }; }
export async function uploadBytes(r, blob, meta) {
  if (!meta || meta.contentType !== 'image/jpeg') { const e = new Error('not a jpeg'); e.code = 'storage/unauthorized'; throw e; }
  if (blob.size > 700 * 1024) { const e = new Error('too large'); e.code = 'storage/unauthorized'; throw e; }
  const url = await new Promise(ok => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.readAsDataURL(blob); });
  M.files.set(r.fullPath, { url, size: blob.size, type: meta.contentType });
}
export async function getDownloadURL(r) { return M.files.get(r.fullPath).url; }
export async function deleteObject(r) { M.files.delete(r.fullPath); }
