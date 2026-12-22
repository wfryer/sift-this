// Server copy of public/lists.js. Keep the two identical;
// test/lib.test.js fails if they drift apart.

const VERDICTS = {
  supported: ['Supported', 'The main claims hold up against good evidence.'],
  misleading: ['Misleading', 'Some truth, but key facts are missing or bent.'],
  false: ['False', 'Good evidence contradicts the main claim.'],
  unproven: ['Unproven', 'Not enough evidence either way.']
};
const VK = Object.keys(VERDICTS);

const PLATFORMS = ['YouTube', 'Facebook', 'Instagram', 'TikTok', 'News website', 'Search results', 'Other'];
const CATEGORIES = ['Home and energy', 'Health and beauty', 'Money and benefits', 'Shopping and sales', 'Learning and jobs', 'Community', 'Government and public agencies', 'Politics and social issues', 'Other'];
const SUITS = ['Middle school', 'High school', 'College', 'Adult'];
const TAGS = ['countdown timer', 'no evidence shown', 'before and after', 'unclear seller', 'too good to be true', 'government look-alike', 'subscription trap', 'fake reviews', 'celebrity endorsement', 'verified offer'];

const NOAI = 'I did not use AI';

const SETUP = [
  ['plat', 'AI platform', ['Claude', 'ChatGPT', 'Gemini', 'Copilot', 'Perplexity', 'Flint', 'Other']],
  ['model', 'Model name'],
  ['eff', 'Effort or thinking level', ['Fast or standard', 'Thinking or extended', 'Deep research', 'Not sure']],
  ['acct', 'Account type', ['Personal, free', 'Personal, paid', 'School or work managed', 'No sign-in']],
  ['web', 'Web search', ['On', 'Off', 'Not sure']],
  ['prompt', 'Prompt used', ['My own question', 'SIFT or Deep Background prompt', 'Prompt from my instructor']]
];

const REPORT_KINDS = ['Something is wrong or out of date', 'New evidence', 'Useful for teaching', 'Private information is showing', 'I represent this company', 'Spam or abuse', 'Other'];
const FEEDBACK_KINDS = ['Idea or suggestion', 'Something is not working', 'Praise', 'Other'];

// Stored when a contributor skips an optional AI setup detail.
const NOTREC = 'Not recorded';

module.exports = { VERDICTS, VK, PLATFORMS, CATEGORIES, SUITS, TAGS, NOAI, SETUP, REPORT_KINDS, FEEDBACK_KINDS, NOTREC };
