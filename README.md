# SIFT This

A public, searchable library of fact-checked **online ads**: the targeted ads that appear once in a feed and then vanish. Contributors save a screenshot, fact check the ad with the AI tool of their choice and their own judgment, and send it in. A moderator confirms the verdict before anyone else sees it.

**Live site:** [siftthis.wesfryer.com](https://siftthis.wesfryer.com)

SIFT This was created by [Wes Fryer](https://medialiteracy.wesfryer.com) as an outgrowth of his [Conspiracies and Culture Wars (#ConCW)](https://medialiteracy.wesfryer.com/concw) inquiry project. More at [Media Literacy Resources](https://medialiteracy.wesfryer.com) and [Learning AI with Wes Fryer](https://ai.wesfryer.com). The SIFT method (Stop, Investigate the source, Find better coverage, Trace claims) was created by Mike Caulfield.

## Who it is for

College students and adult learners. Contributors are 18 or older and approved by a moderator. Anyone can read the library without an account.

## What it does

* **Library.** Search and filter fact-checked ads by verdict (Supported, Misleading, False, Unproven), platform and tag. Readers can hide verdicts and judge each ad first.
* **Entries.** Each ad has 1 to 3 screenshots with ALT text, a title, subtitle and summary, the contributor's reflection, reading level, topic suitability, a "last checked" date, and every AI fact check on file.
* **Many fact checks per ad.** Each check records the AI platform, model, effort level, account type (personal or school managed), web search, prompt and date, so readers can compare how different setups answered. Checks stay hidden until a reader chooses to reveal them.
* **Classroom activities.** An instructor gives a class one ad with a class code (random, or one they choose) and an optional class name, and can copy the activity for another section. Each activity has ready-to-paste text for Canvas or any course site. Students need no account. They record a first impression, work through the four SIFT steps, record their AI setup and a final verdict. The instructor sees results side by side, can present them to the class, and can download a spreadsheet or a file ready to paste into an AI chat for analysis. Names are left out of downloads.
* **Contributor profiles** with titles, dates and tags of everything a person has added.
* **Moderation.** Access requests, new ads (publish, return with a note, delete), added fact checks, comments, feedback on entries and feedback about the site all go through a review queue.
* **A short form.** Contributors give six things (screenshot, where they saw it, which AI, share link, the pasted fact check, a reflection). AI drafts the rest for them to check, and AI setup details are optional and remembered.
* **Rosie.** The site's mascot is an original cartoon of Wes Fryer's golden retriever, drawn in code (`public/rosie.js`), sniffing out the facts.
* **Privacy.** Screenshots are shrunk on the contributor's device to about 300 KB, which also removes hidden location data, and contributors can black out names and faces before sending. Email addresses are never shown.
* **Sample entries.** Six invented ads, labeled Sample everywhere they appear, show how the site works until real entries fill the library. Moderators can hide them all at once.

## How it is built

| Part | What it uses |
|------|--------------|
| Pages | Plain HTML, CSS and JavaScript modules in `public/`. No build step. Works on phones and classroom screens. |
| Sign in | Firebase Authentication with Google |
| Data | Cloud Firestore, protected by `firestore.rules` |
| Screenshots | Cloud Storage for Firebase, protected by `storage.rules` |
| Server code | Cloud Functions in `functions/`: AI drafting with Gemini, class activities for students without accounts, vote counts, and an upload check |

`public/data.js` is the only file that talks to Firebase. `public/app.js` draws the pages. `public/lists.js` holds the verdicts, platforms, tags and AI setup choices, and `functions/lists.js` is a copy the tests keep in step.

## Setting it up

See [SETUP.md](SETUP.md) for step-by-step instructions.

## Tests

* `npm test --prefix functions` checks the server helpers.
* `tests/rules.test.mjs` checks the security rules in the Firebase emulator. GitHub Actions runs both on every push (`.github/workflows/test.yml`).
* `tests/browser/run.py` clicks through every flow in Chrome at phone and laptop sizes, using stand-in Firebase modules from `tests/browser/mock/`.

## Related projects

* [Digital Polarization Initiative (DigiPo)](https://checkplease.neocities.org/older-projects/digital-polarization-initiative/index.html): Mike Caulfield's 2016 to 2018 project in which college students on many campuses fact-checked viral claims and published them on a shared wiki. Its lessons led to SIFT.
* [RumorGuard](https://www.rumorguard.org): the News Literacy Project's collection of viral misinformation, explained with published fact checks.
* [Who Targets Me](https://whotargets.me): a browser extension that builds a crowdsourced library of political ads.
* [Ad Observer](https://addons.mozilla.org/en-US/firefox/addon/ad-observer/): NYU's browser extension that shares the ads people see on Facebook and YouTube with researchers and journalists.
* [Meta Ad Library](https://www.facebook.com/ads/library) and [Google Ads Transparency Center](https://adstransparency.google.com): search the ads running on those platforms and who paid for them.
* [Comparing AI models](https://writing.dartmouth.edu/teaching/ai-literacy/activities-and-assignments/model-comparison): a Dartmouth classroom activity comparing several AI tools on the same prompt.

## Version 1

The first version of SIFT This, for middle and high school classes, is kept in `legacy-v1/` for reference.

## License

[MIT](LICENSE)
