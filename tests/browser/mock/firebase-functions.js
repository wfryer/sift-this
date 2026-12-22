// Stand-ins for the Cloud Functions, mirroring functions/index.js.
const M = globalThis.__mock || (globalThis.__mock = {});
export function getFunctions() { return {}; }
const fail = (code, message) => { const e = new Error(message); e.code = 'functions/' + code; throw e; };
const H = {
  async draftEntry(d) {
    if (!M.user) fail('unauthenticated', 'Sign in first.');
    if ((d.text || '').length < 60) fail('invalid-argument', 'Paste the full fact check first.');
    M.lastDraft = d;
    if (M.draftFails) fail('unavailable', 'Gemini is busy right now, so the AI draft did not work.');
    return { adv: 'Drafted Advertiser Inc', title: 'Test Ad Claim Check', sub: 'The ad shows no evidence for its main claim', sum: 'The ad makes a claim with no evidence. The seller is not named.\n\nThe timer resets on every visit.', v: 'misleading', cat: 'Shopping and sales', tags: ['countdown timer', 'unclear seller'], suit: 'College', alts: (d.images || []).map((_, i) => M.draftNoAlt ? '' : 'Drafted ALT text for screenshot ' + (i + 1)) };
  },
  async getActivity({ code }) {
    const a = M.db.get('activities/' + code); if (!a) fail('not-found', 'No activity has that code. Check it with your instructor.');
    const e = M.db.get('entries/' + a.entryId); const img = (e.images || [])[0] || {};
    return { code, title: a.title, className: a.className || '', ask: a.ask, open: a.open !== false, share: !!a.share, sample: !!a.sample, ad: { url: img.url, alt: img.alt, advertiser: e.adv, platform: e.plat } };
  },
  async submitResponse({ code, response }) {
    const a = M.db.get('activities/' + code); if (!a) fail('not-found', 'No activity');
    if (a.open === false) fail('failed-precondition', 'This activity is closed.');
    for (const k of ['name', 'first', 'final', 'conf', 'stop', 'inv', 'find', 'trace', 'plat']) if (!response[k]) fail('invalid-argument', 'Still needed: ' + k);
    const id = 'r' + Math.random().toString(36).slice(2, 14);
    const { Timestamp } = await import('./firebase-firestore.js');
    M.db.set(`activities/${code}/responses/${id}`, { ...response, conf: Number(response.conf), createdAt: Timestamp.now() });
    return { id, code, share: !!a.share };
  },
  async getClassResults({ code, id }) {
    const a = M.db.get('activities/' + code);
    if (!a.share) fail('permission-denied', 'Your instructor will share the class results.');
    if (!M.db.get(`activities/${code}/responses/${id}`)) fail('permission-denied', 'Submit your own fact check to see the class results.');
    const rs = [...M.db].filter(([p]) => p.startsWith(`activities/${code}/responses/`)).map(([, d]) => { const { name, ...rest } = d; return rest; });
    const e = M.db.get('entries/' + a.entryId);
    return { title: a.title, sample: !!a.sample, verdict: e.verdict, entryId: a.entryId, total: rs.length, responses: rs };
  }
};
export function httpsCallable(fns, name) { return async data => { M.calls = (M.calls || []).concat(name); return { data: await H[name](JSON.parse(JSON.stringify(data))) }; }; }
