// Invented sample entries that fill the library until real ones arrive.
// A moderator loads them from the Review page; every one is labeled Sample
// on its card, its page and its image. Nothing here is a real ad or person.

const uri = s => 'data:image/svg+xml,' + encodeURIComponent(s);
const RIBBON = '<g transform="translate(400 0) rotate(45)"><rect x="-120" y="46" width="240" height="30" fill="#14162a"/><text x="0" y="67" font-size="17" font-weight="800" fill="#ffe14a" text-anchor="middle">SAMPLE</text></g>';
const svg = (bg, body) => uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="800" height="1000" font-family="Arial,Helvetica,sans-serif"><rect width="400" height="500" fill="${bg}"/>${body}${RIBBON}</svg>`);
const t = (x, y, z, c, s, w = 700, a = 'start') => `<text x="${x}" y="${y}" font-size="${z}" fill="${c}" font-weight="${w}" text-anchor="${a}">${s}</text>`;

const IMG = {
  plug: svg('#fff4c9', `<rect y="300" width="400" height="200" fill="#ffcf33"/><rect width="400" height="34" fill="#222"/>${t(16, 23, 14, '#ddd', 'Sponsored', 400)}${t(384, 23, 14, '#ddd', 'Skip in 5', 400, 'end')}${t(20, 82, 31, '#1b1b1b', 'Power companies hate', 800)}${t(20, 117, 31, '#1b1b1b', 'this $39 plug', 800)}<rect x="224" y="150" width="138" height="196" rx="14" fill="#e6e0cf"/><rect x="234" y="160" width="118" height="176" rx="10" fill="#fbf8ee"/><rect x="246" y="186" width="94" height="124" rx="16" fill="#fff" stroke="#cfc8b4" stroke-width="2"/><path d="M326 188q12 2 12 14v94q0 12-12 14z" fill="#e4dfd0"/><circle cx="270" cy="208" r="7" fill="#19b35a"/><circle cx="270" cy="208" r="12" fill="#19b35a" opacity=".25"/><path d="M296 226l-22 32h18l-8 28 30-38h-19l9-22z" fill="#ff9c1a"/>${t(20, 196, 22, '#1b1b1b', 'Cut your bill')}${t(20, 224, 22, '#1b1b1b', 'by up to')}${t(16, 288, 70, '#d3122a', '90%', 800)}<rect x="20" y="366" width="360" height="56" rx="28" fill="#d3122a"/>${t(200, 402, 23, '#fff', 'Get 70% off now', 800, 'middle')}${t(200, 456, 19, '#1b1b1b', 'Offer ends in 04:59', 700, 'middle')}${t(200, 482, 14, '#4d430f', 'wattwhisk-deals.example', 400, 'middle')}`),
  gummy: svg('#ffe0ec', `<circle cx="330" cy="70" r="120" fill="#ffc2d9"/>${t(20, 58, 16, '#7a1f47', 'Sponsored', 400)}${t(20, 110, 38, '#5c1033', 'Thicker hair', 800)}${t(20, 150, 38, '#5c1033', 'in 14 days*', 800)}<rect x="20" y="182" width="172" height="190" rx="12" fill="#caa58d"/><path d="M50 372q0-130 56-130t56 130z" fill="#f0c9ae"/><path d="M58 292q4-76 48-76t48 76q-20-44-48-44t-48 44z" fill="#6b4530" opacity=".55"/><rect x="208" y="182" width="172" height="190" rx="12" fill="#e9b8a0"/><path d="M238 372q0-130 56-130t56 130z" fill="#f6d2b8"/><path d="M226 372q-10-172 68-172t68 172h-22q8-110-46-112-54 2-46 112z" fill="#4a2817"/>${t(32, 360, 18, '#fff', 'Before', 800)}${t(220, 360, 18, '#fff', 'After', 800)}<rect x="20" y="394" width="360" height="52" rx="26" fill="#a3195b"/>${t(200, 428, 21, '#fff', 'Start my free bottle', 800, 'middle')}${t(200, 478, 14, '#7a1f47', '*Results not typical. $89 a month after trial.', 400, 'middle')}`),
  grant: svg('#0f3d6e', `<rect y="0" width="400" height="92" fill="#fff"/><circle cx="52" cy="46" r="28" fill="#c9a227"/><circle cx="52" cy="46" r="20" fill="#0f3d6e"/><path d="M52 32l4 10h11l-9 7 3 11-9-7-9 7 3-11-9-7h11z" fill="#fff"/>${t(94, 42, 19, '#0f3d6e', 'National Benefit', 800)}${t(94, 66, 19, '#0f3d6e', 'Relief Office', 800)}${t(200, 150, 24, '#fff', 'Final notice', 700, 'middle')}${t(200, 214, 54, '#ffd95a', '$6,400', 800, 'middle')}${t(200, 252, 23, '#fff', 'is waiting in your name', 700, 'middle')}<rect x="30" y="284" width="340" height="60" rx="8" fill="#1d5b9c"/>${t(200, 321, 18, '#fff', 'Born before 1986? You qualify.', 700, 'middle')}<rect x="30" y="366" width="340" height="60" rx="8" fill="#2fa84f"/>${t(200, 404, 23, '#fff', 'Check eligibility', 800, 'middle')}${t(200, 466, 14, '#b9d3ee', 'Not a government agency', 400, 'middle')}`),
  buds: svg('#1f1f24', `${t(200, 46, 16, '#aaa', 'Sponsored', 400, 'middle')}${t(200, 100, 42, '#fff', 'Closing forever', 800, 'middle')}${t(200, 138, 20, '#ffb4a8', 'After 32 years, we say goodbye', 700, 'middle')}<ellipse cx="200" cy="316" rx="120" ry="14" fill="#000" opacity=".5"/><rect x="110" y="206" width="180" height="108" rx="40" fill="#e9e6e1"/><path d="M110 250h180" stroke="#bdb8b0" stroke-width="3"/><circle cx="162" cy="206" r="28" fill="#faf8f5"/><circle cx="238" cy="206" r="28" fill="#faf8f5"/><circle cx="162" cy="200" r="12" fill="#8d8981"/><circle cx="238" cy="200" r="12" fill="#8d8981"/>${t(110, 384, 28, '#8b8b92', '$249')}<path d="M106 375h74" stroke="#ff5b45" stroke-width="4"/>${t(204, 390, 44, '#fff', '$24.90', 800)}<rect x="40" y="416" width="320" height="50" rx="8" fill="#ff5b45"/>${t(200, 449, 20, '#1f1f24', 'Shop the last sale', 800, 'middle')}`),
  lang: svg('#fff', `<rect width="400" height="260" fill="#ff8a3c"/><path d="M60 80h190a22 22 0 0 1 22 22v60a22 22 0 0 1-22 22H130l-38 34v-34H60a22 22 0 0 1-22-22v-60a22 22 0 0 1 22-22z" fill="#fff"/>${t(155, 143, 38, '#a33f00', 'Hola!', 800, 'middle')}<path d="M250 150h80a18 18 0 0 1 18 18v34a18 18 0 0 1-18 18h-10v24l-26-24h-44a18 18 0 0 1-18-18v-34a18 18 0 0 1 18-18z" fill="#5a2300"/>${t(290, 195, 24, '#fff', 'Hi!', 800, 'middle')}${t(24, 46, 15, '#5a2300', 'Sponsored', 400)}${t(24, 312, 34, '#222', 'Fluent in 7 days', 800)}${t(24, 346, 19, '#444', 'Our AI tutor rewires your brain', 400)}${t(24, 374, 19, '#444', 'with 5 minutes a day.', 400)}<rect x="24" y="406" width="352" height="54" rx="12" fill="#222"/>${t(200, 441, 21, '#fff', 'Try FluentFast free', 800, 'middle')}`),
  museum: svg('#0c6b62', `<path d="M0 330l200-120 200 120v170H0z" fill="#0a554e"/><path d="M70 300L200 214l130 86z" fill="#f6efdd"/><rect x="84" y="304" width="232" height="14" fill="#e2d7bb"/>${[96, 146, 196, 246, 288].map(x => `<rect x="${x}" y="318" width="18" height="76" fill="#f6efdd"/>`).join('')}<rect x="70" y="394" width="260" height="16" fill="#e2d7bb"/>${t(24, 52, 15, '#c8ebe5', 'Sponsored', 400)}${t(24, 104, 33, '#fff', 'Free museum passes', 800)}${t(24, 142, 33, '#fff', 'with your library card', 800)}${t(24, 176, 18, '#c8ebe5', 'Cedar Vale Public Library', 400)}<rect x="24" y="434" width="352" height="46" rx="10" fill="#fff"/>${t(200, 464, 19, '#0a554e', 'Reserve a pass', 800, 'middle')}`)
};

const D = (m, d, h = 12, n = 0) => Date.UTC(2026, m - 1, d, h + 5, n);
const day = ms => new Date(ms).toISOString().slice(0, 10);
const SETUPS = {
  eff: ['Fast or standard', 'Thinking or extended', 'Deep research'],
  acct: ['Personal, free', 'Personal, paid', 'School or work managed'],
  web: ['On', 'Off'],
  prompt: ['My own question', 'SIFT or Deep Background prompt', 'Prompt from my instructor']
};
const NAMES = { 'sample-dana': 'Dana R.', 'sample-pixel': 'Pixel Watcher', 'sample-okafor': 'Prof. Okafor' };
const C = (by, plat, model, eff, acct, web, prompt, ran, av, gist) => ({
  plat: 'Sample AI ' + plat, model, eff: SETUPS.eff[eff], acct: SETUPS.acct[acct], web: SETUPS.web[web], prompt: SETUPS.prompt[prompt],
  ran: day(ran), av, url: '', gist, text: '', byUid: by, byName: NAMES[by]
});
const alt = s => 'Invented sample ad, marked SAMPLE. ' + s;

export const profiles = [
  { id: 'sample-dana', name: 'Dana R.', bio: 'Adult education tutor who collects ads aimed at job seekers and people on a budget.', link: '', joined: D(10, 4) },
  { id: 'sample-pixel', name: 'Pixel Watcher', bio: 'College junior studying communications. Pen name.', link: '', joined: D(10, 19) },
  { id: 'sample-okafor', name: 'Prof. Okafor', bio: 'Teaches an introductory media literacy course at a community college.', link: '', joined: D(11, 2) }
];

const E = (id, by, o) => ({ id, byUid: by, byName: NAMES[by], text: '', ...o });

export const entries = [
  E('sample-plug', 'sample-dana', {
    title: 'Plug That Cuts Bills', sub: 'A $39 gadget promises 90 percent savings on electricity', v: 'false', verdict: 'false', cat: 'Home and energy',
    tags: ['countdown timer', 'no evidence shown', 'too good to be true'], adv: 'WattWhisk', plat: 'YouTube', seen: day(D(12, 9)), where: 'wattwhisk-deals.example',
    images: [{ url: IMG.plug, alt: alt('Yellow video ad reading "Power companies hate this $39 plug." A white plug-in device with a green light sits in a wall outlet beside the words "Cut your bill by up to 90%." A red button says "Get 70% off now" above a five-minute countdown.') }],
    sum: 'The ad says a small plug-in device can lower a home electric bill by up to 90 percent. It shows no test results. Home electric meters bill for the real power that appliances use, and a passive device plugged into one outlet does not reduce that amount.\n\nThe seller gives no company address, and the countdown starts over each time the page loads. The promise of a huge saving, a secret that power companies hate, and a short deadline are all common pressure tactics.',
    refl: 'I saw this before a cooking video on my phone, right after I had been comparing electric rates. I almost clicked because the timing felt like more than luck. After the fact check I noticed how the timer rushed me past the missing evidence.',
    suit: 'Middle school', publishedAt: D(12, 10, 19, 22), lastChecked: D(12, 10, 19, 22), helpful: 31,
    checks: [C('sample-dana', 'A', 'Model 2', 1, 1, 0, 1, D(12, 10), 'false', 'Found no test data and explained that home meters bill for the power appliances use.'), C('sample-pixel', 'B', 'Model 5 mini', 0, 0, 0, 0, D(12, 11), 'false', 'Called it a scam right away, but gave only one source.'), C('sample-okafor', 'C', 'Not shown', 0, 2, 1, 2, D(12, 14), 'unproven', 'Said it could not look up the company and suggested asking an electrician.'), C('sample-okafor', 'C', 'Model 3 Pro', 1, 1, 0, 2, D(12, 14), 'false', 'Same prompt on a personal account. It called the claim false and listed four sources.')],
    comments: [{ name: 'Marcus', text: 'My neighbor bought one of these. The timer trick is useful to know about.', at: D(12, 12) }]
  }),
  E('sample-gummy', 'sample-pixel', {
    title: 'Hair Gummies in 14 Days', sub: 'Before and after photos hide a costly subscription', v: 'misleading', verdict: 'misleading', cat: 'Health and beauty',
    tags: ['before and after', 'subscription trap', 'no evidence shown'], adv: 'GlowRoot', plat: 'Instagram', seen: day(D(12, 3)), where: 'glowroot-trial.example',
    images: [{ url: IMG.gummy, alt: alt('Pink ad reading "Thicker hair in 14 days." Two drawings labeled Before and After show thin hair and long, full hair. Small print says results are not typical and the cost is $89 a month after the trial.') }],
    sum: 'The ad promises thicker hair in two weeks. Scalp hair usually grows about half an inch a month, so the change shown between the two pictures could not happen in 14 days.\n\nThe free bottle is real, but it starts a subscription that costs $89 a month. That price appears only in small print, which is why this entry is rated misleading and not false.',
    refl: 'This followed me for a week after I searched for shampoo. I laughed at the photos, then felt annoyed when I found the monthly charge.',
    suit: 'High school', publishedAt: D(12, 5, 16, 5), lastChecked: D(12, 18, 9), helpful: 24,
    checks: [C('sample-pixel', 'B', 'Model 5 mini', 0, 0, 0, 1, D(12, 5), 'misleading', 'Spotted the monthly charge in the small print.'), C('sample-dana', 'A', 'Model 2', 0, 0, 1, 0, D(12, 8), 'false', 'Focused on the photos and missed the subscription.')]
  }),
  E('sample-grant', 'sample-dana', {
    title: 'The $6,400 Benefit Notice', sub: 'An official-looking seal with no agency behind it', v: 'false', verdict: 'false', cat: 'Money and benefits',
    tags: ['government look-alike', 'unclear seller', 'too good to be true'], adv: 'National Benefit Relief Office', plat: 'Facebook', seen: day(D(11, 28)), where: 'relief-check.example',
    images: [{ url: IMG.grant, alt: alt('Dark blue ad with a gold star seal and the name National Benefit Relief Office. It says "Final notice, $6,400 is waiting in your name" and "Born before 1986? You qualify." Tiny text at the bottom says it is not a government agency.') }],
    sum: 'The ad looks like a government letter, but its own small print says it is not from a government agency. No program was found that pays everyone born before 1986.\n\nThe eligibility button leads to a form that asks for a phone number, an email address and details about insurance. The ad appears built to collect personal information.',
    refl: 'My aunt sent me a photo of this and asked if it was real. She was hopeful, and that made me angry at whoever made it.',
    suit: 'High school', publishedAt: D(11, 30, 10, 48), lastChecked: D(12, 15, 11, 30), helpful: 42,
    checks: [C('sample-dana', 'A', 'Model 2', 2, 1, 0, 1, D(11, 30), 'false', 'Searched benefit programs and found none that match.'), C('sample-okafor', 'C', 'Not shown', 0, 2, 1, 2, D(12, 2), 'false', 'Pointed to the line that says it is not a government agency.')]
  }),
  E('sample-buds', 'sample-pixel', {
    title: 'Closing Forever Sale', sub: 'A 32-year-old shop with a six-week-old website', v: 'misleading', verdict: 'misleading', cat: 'Shopping and sales',
    tags: ['unclear seller', 'countdown timer'], adv: 'Harlow and Finch Audio', plat: 'TikTok', seen: day(D(11, 20)), where: 'harlowfinch-sale.example',
    images: [{ url: IMG.buds, alt: alt('Dark ad reading "Closing forever. After 32 years, we say goodbye." White wireless earbuds sit in their case above a crossed-out price of $249 and a sale price of $24.90.') }],
    sum: 'The ad tells a sad story about a family shop closing after 32 years. The website was registered six weeks before the ad appeared, and no earlier record of the shop turned up.\n\nThe earbuds do exist, but the same model sells elsewhere for about $20. The $249 price looks invented to make the discount seem large.',
    refl: 'I felt bad for the family in the story and nearly bought a pair to help. Checking the age of the website took less than a minute.',
    suit: 'Middle school', publishedAt: D(11, 22, 20, 31), lastChecked: D(11, 22, 20, 31), helpful: 19,
    checks: [C('sample-pixel', 'D', 'Not shown', 0, 0, 0, 0, D(11, 22), 'misleading', 'Found the age of the website and the same earbuds at other shops.')]
  }),
  E('sample-lang', 'sample-okafor', {
    title: 'Fluent in Seven Days', sub: 'A language app makes a big claim without a study', v: 'unproven', verdict: 'unproven', cat: 'Learning and jobs',
    tags: ['no evidence shown', 'too good to be true'], adv: 'FluentFast', plat: 'News website', seen: day(D(11, 12)), where: 'fluentfast.example',
    images: [{ url: IMG.lang, alt: alt('Orange and white ad with speech bubbles that say "Hola!" and "Hi!" The text reads "Fluent in 7 days. Our AI tutor rewires your brain with 5 minutes a day." A black button says "Try FluentFast free."') }],
    sum: 'The ad says people can become fluent in a week with five minutes of practice a day. That adds up to 35 minutes in total. Language programs normally plan for hundreds of hours.\n\nThe company links to customer comments but not to a study, and it does not say what it means by fluent. Without a definition or data the claim cannot be tested, so it is rated unproven.',
    refl: 'This showed up beside an article I was reading for class. It made a good discussion opener, because students disagreed about whether it should be called false.',
    suit: 'College', publishedAt: D(11, 14, 9, 12), lastChecked: D(12, 1, 8, 20), helpful: 15,
    checks: [C('sample-okafor', 'A', 'Model 2', 1, 1, 0, 1, D(11, 14), 'unproven', 'Noted that the ad never defines fluent.')]
  }),
  E('sample-museum', 'sample-okafor', {
    title: 'Free Museum Passes', sub: 'A local library ad that turned out to be true', v: 'supported', verdict: 'supported', cat: 'Community',
    tags: ['verified offer'], adv: 'Cedar Vale Public Library', plat: 'Facebook', seen: day(D(11, 6)), where: 'cedarvale-library.example/passes',
    images: [{ url: IMG.museum, alt: alt('Green ad with a drawing of a museum with white columns. The text reads "Free museum passes with your library card, Cedar Vale Public Library" above a button that says "Reserve a pass."') }],
    sum: 'The ad says library card holders can reserve free museum passes. The library lists the same program on its own website, and two partner museums confirm it on theirs.\n\nThere is a limit the ad does not mention: each household can reserve one pass a month. The main claim is accurate.',
    refl: 'I assumed this was a trick because it said free. It is a good reminder that checking can also build trust.',
    suit: 'Middle school', publishedAt: D(11, 8, 12), lastChecked: D(11, 8, 12), helpful: 12,
    checks: [C('sample-okafor', 'C', 'Model 3 Pro', 0, 1, 0, 1, D(11, 8), 'supported', 'Matched the ad to the library website and two museum pages.'), C('sample-dana', 'A', 'Model 2', 0, 1, 0, 0, D(11, 9), 'supported', 'Confirmed the program and found the one pass limit.')]
  })
];

const R = [
  ['Ana', 'unproven', 'false', 5, 'It annoyed me. The timer felt pushy.', 'No company address and no reviews outside its own page.', 'An energy department page on what drives home electric use', 'https://www.energy.gov/', 'The 90 percent figure only appears in ads like this one.'],
  ['Ben', 'misleading', 'false', 4, 'I wanted it to be true because my bill is high.', 'The site is new and has no phone number.', 'A consumer agency page about energy-saving scams', 'https://consumer.ftc.gov/', 'I could not find any original test.'],
  ['Chloe', 'false', 'false', 5, 'Sounded fake from the first line.', 'Same photo is used under other brand names.', 'An electrician explaining how meters work', 'https://www.youtube.com/', 'The photo shows up in older listings.'],
  ['Dev', 'supported', 'misleading', 3, 'Seemed clever and cheap.', 'I found the seller but not who runs it.', 'An encyclopedia article on power factor', 'https://en.wikipedia.org/wiki/Power_factor', 'Power factor correction is real for factories, not homes.'],
  ['Elena', 'unproven', 'false', 4, 'Curious, then suspicious of the word hate.', 'No named engineer or lab.', 'A consumer agency page about energy-saving scams', 'https://consumer.ftc.gov/', 'Did not find a first source.'],
  ['Farid', 'supported', 'unproven', 2, 'I thought it could work.', 'I only looked at the product page.', 'The product page itself', '', 'Not sure where the claim started.'],
  ['Grace', 'misleading', 'false', 5, 'The discount and countdown were red flags.', 'Domain was registered this fall.', 'An energy department page on what drives home electric use', 'https://www.energy.gov/', 'The claim repeats word for word on other sites.'],
  ['Hugo', 'false', 'false', 4, 'I have seen this kind of ad before.', 'Reviews on its page have no dates.', 'A product test that measured no savings', 'https://www.consumerreports.org/', 'Traced it to a reseller listing.'],
  ['Imani', 'misleading', 'misleading', 3, 'Maybe it saves a little.', 'The company name leads nowhere.', 'An encyclopedia article on power factor', 'https://en.wikipedia.org/wiki/Power_factor', 'The science words come from industrial equipment.'],
  ['Jonah', 'unproven', 'false', 4, 'I did not know what to think.', 'No seller details at checkout.', 'A consumer agency page about energy-saving scams', 'https://consumer.ftc.gov/', 'Could not find a study.'],
  ['Kira', 'supported', 'false', 5, 'I almost shared it with my dad.', 'The badge on the page links to nothing.', 'An energy department page on what drives home electric use', 'https://www.energy.gov/', 'The number has no source at all.'],
  ['Leo', 'false', 'unproven', 2, 'Too good to be true.', 'I ran out of time.', 'I did not find a strong source', '', 'Skipped this step.']
];
const RS = [['A', 'Model 2', 1, 1, 0, 2, 'false'], ['B', 'Model 5 mini', 0, 0, 0, 2, 'false'], ['C', 'Not shown', 0, 2, 1, 2, 'unproven'], ['C', 'Not shown', 0, 2, 1, 2, 'misleading'], ['B', 'Model 5 mini', 0, 0, 0, 2, 'false'], ['C', 'Not shown', 0, 2, 1, 0, 'unproven'], ['A', 'Model 2', 1, 1, 0, 1, 'false'], ['C', 'Model 3 Pro', 1, 1, 0, 2, 'false'], ['C', 'Not shown', 0, 2, 1, 2, 'unproven'], ['B', 'Model 5', 2, 1, 0, 1, 'false'], ['A', 'Model 2', 0, 0, 0, 2, 'misleading'], ['C', 'Not shown', 0, 2, 1, 0, 'unproven']];

export const activity = {
  code: 'PLUG42', entryId: 'sample-plug', title: 'Is the $39 plug worth it?',
  ask: 'Work alone for 15 minutes. Use all four SIFT steps, then record your final verdict.',
  responses: R.map((a, i) => {
    const [plat, model, eff, acct, web, prompt, av] = RS[i];
    const c = C('', plat, model, eff, acct, web, prompt, D(12, 16), av, '');
    return { name: a[0], first: a[1], final: a[2], conf: a[3], stop: a[4], inv: a[5], find: a[6], url: a[7], trace: a[8], ai: '', plat: c.plat, model, eff: c.eff, acct: c.acct, web: c.web, prompt: c.prompt, ran: c.ran, av };
  })
};
