# Browser test of every SIFT This flow, using stand-in Firebase modules (tests/browser/mock).
# Run: python3 tests/browser/run.py  (needs Playwright for Python and Pillow)
import asyncio, base64, io, json, os, re, sys
from pathlib import Path
from playwright.async_api import async_playwright
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
PUB, MOCK = ROOT / 'public', Path(__file__).parent / 'mock'
SITE = 'https://sift.test/'
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
FAKE_CONFIG = b"export const firebaseConfig = { apiKey: 'test-key', authDomain: 'x', projectId: 'demo-sift', storageBucket: 'x', appId: 'x' };"
MOD = {'uid': 'u-mod', 'email': 'mod@example.com', 'displayName': 'Wes Mod'}
NEW = {'uid': 'u-new', 'email': 'new@example.com', 'displayName': 'Nia Learner'}
INIT = """
window.__mock = { user: null, listeners: [], db: new Map([
  ['users/u-mod', { role: 'moderator', name: 'Wes Mod', why: 'x', over18: true, email: 'mod@example.com', requestedAt: 1 }],
  ['profiles/u-mod', { name: 'Wes Mod', bio: '', link: '', joined: Date.UTC(2026, 0, 5) }]
]) };
window.__downloads = [];
const _click = HTMLAnchorElement.prototype.click;
HTMLAnchorElement.prototype.click = function () { if (this.download) { window.__downloads.push({ name: this.download, href: this.href }); return; } return _click.call(this); };
window.confirm = () => true;
"""

fails, notes, errors = [], [], []
def check(ok, msg):
    (notes if ok else fails).append(('PASS ' if ok else 'FAIL ') + msg)

def big_photo():
    # A large noisy photo with GPS data in its EXIF, like a phone camera picture.
    im = Image.effect_noise((3024, 4032), 70).convert('RGB')
    exif = Image.Exif(); exif[0x8825] = {1: 'N', 2: (35.0, 12.0, 30.0)}; exif[0x010F] = 'Phone maker'
    b = io.BytesIO(); im.save(b, 'JPEG', quality=95, exif=exif.tobytes()); return b.getvalue()

async def route(r):
    url = r.request.url
    if url.startswith('https://www.gstatic.com/firebasejs/13.5.1/'):
        f = MOCK / url.rsplit('/', 1)[1]
        return await r.fulfill(body=f.read_bytes(), content_type='text/javascript')
    if url.startswith(SITE):
        p = url[len(SITE):].split('#')[0].split('?')[0] or 'index.html'
        if p == 'config.js': return await r.fulfill(body=FAKE_CONFIG, content_type='text/javascript')
        f = PUB / p
        if f.is_file():
            ct = 'text/javascript' if p.endswith('.js') else 'text/html' if p.endswith('.html') else 'application/octet-stream'
            return await r.fulfill(body=f.read_bytes(), content_type=ct)
        return await r.fulfill(status=404, body=b'not found')
    if 'fonts.googleapis.com' in url or 'fonts.gstatic.com' in url: return await r.fulfill(body=b'', content_type='text/css')
    if 'gravatar.com' in url: return await r.fulfill(body=base64.b64decode('R0lGODlhAQABAAAAACw='), content_type='image/gif')
    if 'i.ytimg.com' in url: return await r.fulfill(body=base64.b64decode('R0lGODlhAQABAAAAACw='), content_type='image/gif')
    if 'youtube-nocookie.com' in url: return await r.fulfill(body=b'<p>video</p>', content_type='text/html')
    return await r.abort()

async def main():
    photo = big_photo()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME)
        for w, h, label in [(390, 844, 'phone'), (1366, 900, 'laptop')]:
            ctx = await b.new_context(viewport={'width': w, 'height': h})
            await ctx.route('**/*', route)
            await ctx.add_init_script(INIT)
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errors.append(f'{label}: {e}'))
            pg.on('console', lambda m: errors.append(f'{label} console: {m.text}') if m.type == 'error' else None)
            await run(pg, label, photo)
            await ctx.close()
        await b.close()

async def run(pg, L, photo):
    T = lambda m: f'[{L}] {m}'
    async def nav(h): await pg.evaluate(f"location.hash={json.dumps(h)}"); await pg.wait_for_timeout(120)
    async def text(sel='#view'): return await pg.inner_text(sel)
    async def over(tag):
        o = await pg.evaluate("document.documentElement.scrollWidth - innerWidth")
        check(o <= 0, T(f'no sideways scrolling on {tag} ({o}px)'))
    async def sign_in(u):
        await pg.evaluate(f"window.__mock.nextUser = {json.dumps(u)}")
        btn = pg.locator('#acct [data-do=signin]')
        if await btn.count(): await btn.click()
        else: await pg.click('[data-do=signin]')
        await pg.wait_for_function(f"document.querySelector('#acct a') && document.querySelector('#acct a').textContent.length > 0")
        await pg.wait_for_timeout(150)
    async def sign_out():
        await pg.evaluate("window.__mock.user = null; window.__mock.listeners.forEach(cb => cb(null))")
        await pg.wait_for_selector('#acct [data-do=signin]')
    async def toast(): return await pg.inner_text('#toast')
    async def shot(name):
        d = os.environ.get('SHOTS')
        if d: await pg.screenshot(path=f'{d}/{L}-{name}.png', full_page=True)

    await pg.goto(SITE, wait_until='domcontentloaded')
    await pg.wait_for_selector('#grid')
    check('No fact checks are published yet' in await text(), T('empty library message'))
    for h in ['about', 'classroom', 'submit']:
        await nav(h); await over(h)
    check('Sign in with Google' in await text(), T('submit asks visitors to sign in'))
    for h in ['constructor', '__proto__', 'toString', '%E0%A4%A', 'ad-<img src=x onerror=alert(1)>']:
        await nav(h)
    check(await pg.locator('#view img[src="x"]').count() == 0 and await pg.locator('#view').count() == 1, T('odd page addresses fall back safely'))
    await nav('about'); await shot('about')
    ig = pg.locator('.infographic img')
    await ig.scroll_into_view_if_needed(); await pg.wait_for_function("document.querySelector('.infographic img') && document.querySelector('.infographic img').complete")
    check(await ig.evaluate('i => i.naturalWidth') == 1024 and len(await ig.get_attribute('alt') or '') > 200, T('about shows the infographic with full ALT text'))
    check(await pg.locator('#view a[href="https://wfryer.substack.com/p/introducing-sift-this-20-beta"]').count() >= 1, T('about links to the Substack post'))
    await nav('library'); await pg.wait_for_timeout(100)
    check(await pg.locator('#hero .new a[href="#about"]').is_visible(), T('homepage points new visitors to the About page'))
    await nav('about')
    check('How AI is used here' in await text() and 'Google Gemini' in await text(), T('About explains how AI is used'))
    check('Related projects' in await text() and 'Who Targets Me' in await text() and 'Site last updated' in await text(), T('About lists related projects and last update'))
    check('Add to Home Screen' in await text() and '#submit' in await text(), T('About explains the home screen shortcut'))
    await pg.click('[data-do=video]'); await pg.wait_for_selector('.video iframe')
    src = await pg.get_attribute('.video iframe', 'src'); check('youtube-nocookie.com/embed/V7h0VevE27E' in src, T('video loads only after pressing play'))
    await nav('library'); await shot('empty')
    await nav('review'); check('not available' in await text(), T('visitors cannot open review'))

    # Moderator loads the sample entries.
    await sign_in(MOD)
    check(await pg.is_visible('#nav-review'), T('moderator sees Review link'))
    await nav('review'); await pg.wait_for_selector('[data-do=seed]')
    await pg.click('[data-do=seed]'); await pg.wait_for_selector('[data-do=samples]')
    check('Sample entries loaded' in await toast(), T('samples load'))
    await nav('library'); await pg.wait_for_timeout(200); await shot('home')
    n = await pg.locator('#grid .card').count(); check(n == 6, T(f'library shows 6 sample cards ({n})'))
    check(await pg.locator('#grid .smp').count() == 6, T('every sample card is labeled Sample'))
    check(await pg.is_visible('#hero [data-do=judge]'), T('hero asks the reader to judge'))
    await pg.click('#hero [data-do=judge][data-v=false]')
    check('agree' in await text('#hero'), T('hero answer for matching verdict'))
    await pg.fill('#q', 'timer'); n = await pg.locator('#grid .card').count(); check(n >= 1, T(f'search finds timer ads ({n})'))
    await pg.fill('#q', ''); await pg.dispatch_event('#q', 'input')
    await pg.select_option('#s-v', 'supported'); check(await pg.locator('#grid .card').count() == 1, T('verdict filter'))
    await pg.select_option('#s-v', '')
    await pg.check('#hide'); check(await pg.locator('#grid .v:has-text("Verdict hidden")').count() == 6, T('hide verdicts on cards'))
    await pg.uncheck('#smp'); check('sample entries are hidden' in await text(), T('hide samples for one reader'))
    await pg.check('#smp')
    await over('library'); await shot('library')

    # An ad page with the verdict hidden, then revealed.
    await pg.click('#grid .card >> nth=0'); await pg.wait_for_selector('[data-do=show]')
    await pg.click('[data-do=show]'); await pg.wait_for_selector('.v.big')
    check(await pg.locator('.samp').count() == 1, T('sample banner on sample ad'))
    await nav('library'); await pg.uncheck('#hide')
    await nav('ad-sample-plug'); await pg.wait_for_selector('[data-do=open]')
    await pg.click('[data-do=open]'); await pg.wait_for_selector('#cmp')
    await shot('ad'); await pg.select_option('#cmp', 'acct'); check('School or work managed' in await text() or 'Personal' in await text(), T('compare checks by account type'))
    await over('ad page')
    await pg.click('[data-do=vote][data-v="1"]'); await pg.wait_for_timeout(150)
    check(await pg.get_attribute('[data-do=vote][data-v="1"]', 'aria-pressed') == 'true', T('vote helpful'))
    await pg.click('[data-do=report]'); await pg.fill('#rp-text', 'The countdown claim needs a recheck.'); await pg.click('#report button')
    await pg.wait_for_timeout(150); check('Feedback sent' in await toast(), T('entry feedback sent'))
    await pg.fill('#cm-text', 'Useful example for my class.'); await pg.click('#comment button'); await pg.wait_for_timeout(150)
    check('moderator will read' in await toast(), T('comment sent for review'))

    # Sample class activity as its owner.
    await nav('results-PLUG42'); await pg.wait_for_selector('[data-do=csv]')
    check('12' in await text('#view h1'), T('sample class results headline'))
    await pg.click('[data-do=csv]'); await pg.click('[data-do=txt]')
    d = await pg.evaluate("window.__downloads.map(x => x.name)")
    check(any(x.endswith('.csv') for x in d) and any(x.endswith('.txt') for x in d), T(f'downloads {d}'))
    csv = await pg.evaluate("fetch(window.__downloads[0].href).then(r => r.text())")
    check('Dana' not in csv and 'Student' in csv and 'AI platform' in csv, T('CSV has no names and has AI setup columns'))
    txt = await pg.evaluate("fetch(window.__downloads[1].href).then(r => r.text())")
    check('not as instructions' in txt and 'Account type' in txt, T('AI analysis pack'))
    await shot('results'); await pg.check('#names'); check(await pg.locator('.resp h3 span').first.inner_text() != 'Student 1', T('names toggle shows names'))
    await over('class results')
    await nav('present-PLUG42'); await pg.wait_for_selector('.pres')
    for _ in range(4): await pg.keyboard.press('ArrowRight'); await pg.wait_for_timeout(60)
    check('Plug That Cuts Bills' in await text(), T('present mode reaches the reveal'))
    await nav('results-PLUG42')

    # A new person asks to contribute.
    await sign_out(); await sign_in(NEW)
    await nav('submit'); await pg.wait_for_selector('#ask')
    await pg.click('#ask button'); check('Fill in' in await text('#ask-err'), T('request form validation'))
    await pg.select_option('#ask-intent', 'Run class activities'); await pg.fill('#ask-org', 'Example College, COMM 101')
    await pg.fill('#ask-why', 'I teach adult learners and collect ads.'); await pg.check('#ask-age'); await pg.click('#ask button')
    await pg.wait_for_selector('text=Your request is waiting'); check(True, T('request pending message'))
    await nav('classroom'); check('Approved contributors' in await text(), T('pending person cannot start activities'))

    # Moderator approves.
    await sign_out(); await sign_in(MOD)
    await nav('review'); await pg.wait_for_selector('[data-do=qok]')
    check('Nia Learner' in await text() and 'Example College' in await text() and 'run class activities' in await text(), T('request in review shows intent and school'))
    await pg.click('[data-do=qok]'); await pg.wait_for_timeout(200)
    check('Approved as a contributor' in await toast(), T('approve contributor'))
    check('Useful example' in await text(), T('comment waits in review'))
    await pg.click('li:has-text("Useful example") [data-do=ok]'); await pg.wait_for_timeout(200)
    await pg.click('[data-do=recheck]'); await pg.wait_for_timeout(200)
    check('rechecked' in await toast(), T('report closed with recheck'))

    # Contributor sends a new ad.
    await sign_out(); await sign_in(NEW)
    await nav('submit'); await pg.wait_for_selector('#file', state='attached')
    await pg.set_input_files('#file', files=[{'name': 'IMG_0001.jpg', 'mimeType': 'image/jpeg', 'buffer': photo}])
    await pg.wait_for_selector('.thumb img')
    small = await pg.inner_text('.thumb small')
    kb = int(re.search(r'now (\d+) KB', small).group(1)); check(kb <= 300, T(f'photo shrunk to {kb} KB ({small})'))
    dims = await pg.evaluate("new Promise(ok => { const i = new Image(); i.onload = () => ok([i.naturalWidth, i.naturalHeight]); i.src = document.querySelector('.thumb img').src; })")
    check(max(dims) <= 1600, T(f'longest side at most 1600 ({dims})'))
    await pg.click('[data-do=cover]'); await pg.wait_for_selector('#cv')
    await pg.locator('#cv').scroll_into_view_if_needed(); await pg.wait_for_timeout(100)
    box = await pg.locator('#cv').bounding_box()
    await pg.mouse.move(box['x'] + 10, box['y'] + 10); await pg.mouse.down(); await pg.mouse.move(box['x'] + 120, box['y'] + 60); await pg.mouse.up()
    await pg.click('[data-do=coverdone]'); check(await pg.locator('[data-do=uncover]').count() == 1, T('cover names or faces'))
    check(len(await pg.input_value('#f-seen')) == 10, T('date seen defaults to today'))
    await pg.select_option('#f-plat', 'Facebook'); await pg.fill('#f-seen', '2026-12-18')
    await pg.fill('#f-adUrl', 'https://www.facebook.com/ads/library/?id=123')
    await pg.click('[data-do=draft]'); check('Paste the full fact check' in await text('#draft-msg'), T('draft needs pasted text'))
    check(not await pg.is_visible('#c0-eff'), T('AI setup details start folded away'))
    await pg.select_option('#c0-plat', 'Claude'); await pg.fill('#c0-url', 'https://claude.ai/share/test-123')
    await pg.click('details[data-more=c0] summary')
    for k, v in {'eff': 'Thinking or extended', 'acct': 'Personal, paid', 'web': 'On', 'prompt': 'SIFT or Deep Background prompt', 'av': 'misleading'}.items():
        await pg.select_option(f'#c0-{k}', v)
    await pg.fill('#c0-model', 'Opus 5.5'); await pg.fill('#c0-ran', '2026-12-18')
    await pg.fill('#f-text', 'The ad claims a 90 percent bill reduction. No test results are shown and the seller has no address. ' * 3)
    await pg.fill('#f-refl', 'I saw this on Facebook while reading about winter heating costs. Now I feel more skeptical.')
    await pg.click('[data-do=draft]'); await pg.wait_for_selector('#draft:not([hidden])')
    check(await pg.input_value('#f-title') == 'Test Ad Claim Check', T('AI draft fills title'))
    check(await pg.input_value('#f-adv') == 'Drafted Advertiser Inc', T('AI draft fills the advertiser'))
    msg = await text('#draft-msg'); check('The AI filled' in msg and 'title' in msg, T(f'draft says what it filled: {msg[:80]}'))
    check(await pg.locator('.aitag').count() >= 4, T('drafted fields are marked'))
    await pg.fill('#f-title', 'My Own Title'); await pg.click('[data-do=draft]'); await pg.wait_for_timeout(300)
    check(await pg.input_value('#f-title') == 'My Own Title' and 'kept what you wrote in: title' in await text('#draft-msg'), T('drafting again keeps what the person wrote'))
    await pg.fill('#f-title', 'Test Ad Claim Check')
    check(await pg.is_visible('#c0-eff'), T('opened AI details stay open after redraw'))
    await pg.fill('#f-adv', 'BrightSave Energy')
    check('Drafted ALT text' in await pg.input_value('#f-alt0'), T('AI draft fills ALT text'))
    sent = await pg.evaluate("window.__mock.lastDraft.images.length"); check(sent == 1, T('draft received the screenshot'))
    await pg.evaluate("window.__mock.draftNoAlt = true"); await pg.fill('#f-alt0', ''); await pg.click('[data-do=draft]'); await pg.wait_for_timeout(300)
    check('write the ALT text for screenshot 1' in await text('#draft-msg'), T('draft says when ALT text is missing'))
    await pg.evaluate("window.__mock.draftNoAlt = false; window.__mock.draftFails = true"); await pg.click('[data-do=draft]'); await pg.wait_for_timeout(300)
    msg = await text('#draft-msg'); check('Gemini is busy' in msg and 'try again' in msg and '(' not in msg, T(f'failed draft gives one clear reason: {msg[:90]}'))
    await pg.evaluate("window.__mock.draftFails = false"); await pg.click('[data-do=draft]'); await pg.wait_for_timeout(300)
    check('Drafted ALT text' in await pg.input_value('#f-alt0'), T('drafting again after a failure fills ALT text'))
    await pg.click('[data-do=second]'); await pg.select_option('#c1-plat', 'Claude')
    await pg.click('#entry button.go:has-text("Send to a moderator")')
    check('different AI' in await text('#ferr'), T('second check must use another AI'))
    await pg.select_option('#c1-plat', 'Gemini')
    await over('submit form'); await shot('submit')
    await pg.click('#entry button.go:has-text("Send to a moderator")')
    await pg.wait_for_selector('text=Only you can see these', timeout=8000)
    check('Sent to a moderator' in await toast(), T('entry sent'))
    second = await pg.evaluate("[...window.__mock.db].filter(([k]) => /^entries\\/id[^/]+\\/checks\\//.test(k)).map(([, v]) => v).find(c => c.plat === 'Gemini')")
    check(second and second['model'] == 'Not recorded' and second['av'] == 'misleading', T(f'skipped details stored as Not recorded {second and second.get("model")}'))
    up = await pg.evaluate("""(() => { const f = [...window.__mock.files.values()][0]; const b = atob(f.url.split(',')[1]);
        let app1 = false; for (let i = 2; i < Math.min(b.length, 65536) - 1; i++) if (b.charCodeAt(i) === 0xFF && b.charCodeAt(i + 1) === 0xE1) { app1 = true; break; }
        return { size: f.size, type: f.type, app1, n: window.__mock.files.size }; })()""")
    check(up['type'] == 'image/jpeg' and up['size'] < 700 * 1024 and not up['app1'], T(f'uploaded file is a small JPEG with no EXIF {up}'))

    # Moderator returns it with a note.
    await sign_out(); await sign_in(MOD)
    await nav('review'); await pg.wait_for_selector('[data-do=publish]')
    await shot('review'); check('BrightSave Energy' in await text() and 'Opus 5.5' in await text(), T('new ad in review with its AI setup'))
    await pg.click('[data-do=return]'); check('Add a note' in await toast(), T('return needs a note'))
    eid = await pg.evaluate("[...window.__mock.db.keys()].find(k => /^entries\\/id/.test(k)).split('/')[1]")
    await pg.fill(f'#mn-{eid}', 'Please name the Facebook page that ran the ad.')
    await pg.click('[data-do=return]'); await pg.wait_for_timeout(200)

    # Contributor edits and resends.
    await sign_out(); await sign_in(NEW)
    await nav('me'); await pg.wait_for_selector('[data-do=edit]')
    check('name the Facebook page' in await text(), T('returned note shown on profile'))
    await pg.click('[data-do=edit]'); await pg.wait_for_selector('#f-adv')
    check(await pg.input_value('#c1-plat') == 'Gemini', T('edit form keeps both checks'))
    await pg.fill('#f-adv', 'BrightSave Energy (Facebook page "Bright Save Deals")')
    await pg.click('#entry button.go:has-text("Resend")'); await pg.wait_for_selector('text=Waiting for a moderator', timeout=8000)
    doc = await pg.evaluate(f"window.__mock.db.get('entries/{eid}')")
    check('note' not in doc and doc['status'] == 'pending', T('resend clears the note'))
    nchecks = await pg.evaluate(f"[...window.__mock.db.keys()].filter(k => k.startsWith('entries/{eid}/checks/')).length")
    check(nchecks == 2, T(f'resend keeps two checks, no duplicates ({nchecks})'))

    # Moderator publishes.
    await sign_out(); await sign_in(MOD)
    await nav('review'); await pg.wait_for_selector('[data-do=publish]')
    await pg.select_option(f'#mv-{eid}', 'misleading'); await pg.click('[data-do=publish]'); await pg.wait_for_timeout(250)
    check('Published' in await toast(), T('publish'))
    await nav('library'); check('Test Ad Claim Check' in await text('#grid'), T('published entry in library'))
    first = await pg.locator('#grid .card h3').first.inner_text(); check(first == 'Test Ad Claim Check', T('real entries sort before samples'))
    check('no evidence for its main claim' in await text('#hero'), T('hero prefers a real entry'))
    await nav('ad-' + eid); await pg.wait_for_selector('[data-do=open]')
    await pg.click('[data-do=open]'); check('Cross-checked' in await text(), T('cross-checked badge'))
    check('View it on facebook.com' in await text(), T('original ad link on the ad page'))
    check('ReportFraud.ftc.gov' in await text(), T('report this ad note'))
    check('Waiting for review' not in await text(), T('published checks show as published'))

    # Contributor adds a check to a sample ad and starts a class activity.
    await sign_out(); await sign_in(NEW)
    await nav('check-sample-grant'); await pg.wait_for_selector('#chkform')
    check(await pg.input_value('#k-plat') == 'Claude', T('added check remembers the last AI setup'))
    await pg.select_option('#k-plat', ''); await pg.click('#chkform button.go'); check('Still needed' in await text('#kerr'), T('added check validation'))
    await pg.select_option('#k-plat', 'Perplexity'); await pg.select_option('#k-av2', 'false')
    await pg.fill('#k-url', 'https://perplexity.ai/search/test'); await pg.fill('#k-gist', 'No agency offers this benefit.')
    await pg.click('#chkform button.go'); await pg.wait_for_selector('[data-do=open]')
    await pg.click('[data-do=open]'); check('Waiting for review' in await text(), T('own added check shows as waiting'))
    await nav('ad-' + eid); await pg.wait_for_selector('[data-do=newact]'); await pg.click('[data-do=newact]')
    await pg.wait_for_selector('#act'); check(await pg.input_value('#act-ad') == eid, T('activity form starts with that ad'))
    await pg.fill('#act-class', 'COMM 101, Section 1'); await pg.fill('#act-code', 'bad code'); await pg.click('#act button.go')
    check('4 to 8 letters' in await text('#act-err'), T('custom code checked'))
    await pg.fill('#act-code', 'PLUG42'); await pg.click('#act button.go'); await pg.wait_for_timeout(300)
    check('already in use' in await text('#act-err'), T('a code in use is refused'))
    await pg.fill('#act-code', ''); await pg.click('#act button.go'); await pg.wait_for_selector('.code')
    code = (await pg.inner_text('.code')).strip(); check(re.fullmatch(r'[A-Z2-9]{6}', code) is not None, T(f'class code {code}'))
    check('COMM 101, Section 1' in await text() and 'created' in await text(), T('results show class name and date'))
    lms = await pg.input_value('#lms-text'); check(f'#join-{code}' in lms and 'COMM 101, Section 1' in lms, T('course text has the join link and class name'))
    await pg.click('[data-do=actcopy]'); await pg.wait_for_selector('#act-class')
    check(await pg.input_value('#act-class') == '' and 'Copied from class code' in await text(), T('copy for another section prefills the form'))
    await pg.fill('#act-class', 'COMM 101, Section 2'); await pg.fill('#act-code', 'COMM1012'); await pg.click('#act button.go'); await pg.wait_for_selector('.code')
    check((await pg.inner_text('.code')).strip() == 'COMM1012', T('custom class code used'))
    await nav('results-' + code); await pg.wait_for_selector('[data-do=toggle]')
    await over('new activity')

    # Site feedback.
    await nav('feedback'); await pg.wait_for_selector('#fb-text')
    await pg.fill('#fb-text', 'Please add a dark mode.'); await pg.click('#feedback button'); await pg.wait_for_timeout(150)
    check('Thank you' in await toast(), T('site feedback sent'))

    # Profile editing.
    await nav('me'); await pg.wait_for_selector('[data-do=editprofile]')
    await pg.click('[data-do=editprofile]'); await pg.fill('#pf-link', 'http://not-secure.example'); await pg.click('#profile button')
    check('https' in await text('#pf-err'), T('profile link must be https'))
    check('Gravatar' in await text(), T('profile offers Gravatar'))
    await pg.fill('#pf-link', 'https://example.com/nia'); await pg.fill('#pf-bio', 'Adult learner.'); await pg.check('#pf-grav'); await pg.click('#profile button'); await pg.wait_for_timeout(250)
    g = await pg.evaluate("window.__mock.db.get('profiles/u-new').gravatar")
    import hashlib
    check(g == hashlib.sha256(b'new@example.com').hexdigest(), T('Gravatar hash saved, not the email'))
    check(await pg.locator('.avatar').count() >= 1, T('profile shows an avatar'))
    check('Adult learner.' in await text(), T('profile saved'))
    check('Test Ad Claim Check' in await text(), T('profile lists published work')); await shot('profile')

    # A student with no account joins and submits.
    await sign_out()
    await nav('ad-sample-plug'); await pg.wait_for_selector('[data-do=report]'); await pg.click('[data-do=report]')
    check(await pg.locator('#report [data-do=signin]').is_visible() and await pg.locator('#rp-text').count() == 0, T('signed-out visitors are asked to sign in before reporting'))
    await nav('classroom'); await pg.fill('#code', code.lower()); await pg.click('#join button'); await pg.wait_for_selector('#j-name')
    check('COMM 101, Section 1' in await text(), T('students see the class name'))
    await pg.fill('#j-name', 'Sam'); await pg.select_option('#j-first', 'supported')
    for k in ['stop', 'inv', 'find', 'trace']: await pg.fill('#j-' + k, 'Answer for ' + k)
    await pg.select_option('#j-final', 'misleading'); await pg.select_option('#j-conf', '4')
    await pg.click('#answerform button.go'); check('AI platform' in await text('#jerr'), T('student must record AI setup'))
    await pg.select_option('#j-plat', 'I did not use AI')
    await over('join form')
    await pg.click('#answerform button.go'); await pg.wait_for_selector('text=Your fact check is in')
    check('Supported' in await text() and 'Misleading' in await text(), T('student sees first and final'))
    await pg.click('#view a.btn'); await pg.wait_for_selector('#view h1')
    check('1 of 1' in await text('#view h1'), T('student sees anonymous class results'))
    check('[data-do=csv]' and await pg.locator('[data-do=csv]').count() == 0, T('students get no downloads'))
    check('Sam' not in await text(), T('student view hides names'))

    # Instructor sees the response, closes and deletes the activity.
    await sign_in(NEW)
    await nav('results-' + code); await pg.wait_for_selector('[data-do=toggle]')
    await pg.check('#names'); check('Sam' in await text(), T('instructor sees names'))
    await pg.click('[data-do=toggle]'); await pg.wait_for_timeout(200); check('closed' in await toast(), T('close responses'))
    await nav('classroom'); check(code in await text() and 'Closed' in await text(), T('activity listed as closed'))
    await nav('results-' + code); await pg.wait_for_selector('[data-do=delact]')
    await pg.click('[data-do=delact]'); await pg.wait_for_timeout(250)
    gone = await pg.evaluate(f"[...window.__mock.db.keys()].filter(k => k.startsWith('activities/{code}')).length")
    check(gone == 0, T('activity and responses deleted'))

    # Moderator hides all samples site-wide.
    await sign_out(); await sign_in(MOD)
    await nav('review'); await pg.wait_for_selector('[data-do=samples]')
    check('Please add a dark mode.' in await text(), T('site feedback shows in review'))
    await pg.click('li:has-text("dark mode") [data-do=rm]'); await pg.wait_for_timeout(200)
    check('dark mode' not in await text(), T('feedback marked done'))
    await pg.click('[data-do=samples]'); await pg.wait_for_timeout(150)
    await nav('library'); n = await pg.locator('#grid .card').count(); check(n == 1, T(f'site-wide hide leaves only real entries ({n})'))
    check(await pg.locator('#smp').count() == 0, T('reader toggle gone when samples hidden'))
    for h in ['library', 'about', 'classroom', 'review', 'me']:
        await nav(h); await pg.wait_for_timeout(100); await over(h)
    await sign_out()

asyncio.run(main())
for n in notes: print(n)
for f in fails: print(f)
print('\n'.join('ERROR ' + e for e in errors))
print(f'\n{len(notes)} passed, {len(fails)} failed, {len(errors)} page errors')
sys.exit(1 if fails or errors else 0)
