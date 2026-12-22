// Shared choice lists. functions/lists.js holds a copy for the server;
// functions/test/lib.test.js checks that the two stay identical.

export const VERDICTS = {
  supported: ['Supported', 'The main claims hold up against good evidence.'],
  misleading: ['Misleading', 'Some truth, but key facts are missing or bent.'],
  false: ['False', 'Good evidence contradicts the main claim.'],
  unproven: ['Unproven', 'Not enough evidence either way.']
};
export const VK = Object.keys(VERDICTS);

export const PLATFORMS = ['YouTube', 'Facebook', 'Instagram', 'TikTok', 'News website', 'Search results', 'Other'];
export const CATEGORIES = ['Home and energy', 'Health and beauty', 'Money and benefits', 'Shopping and sales', 'Learning and jobs', 'Community', 'Government and public agencies', 'Politics and social issues', 'Other'];
export const SUITS = ['Middle school', 'High school', 'College', 'Adult'];
export const TAGS = ['countdown timer', 'no evidence shown', 'before and after', 'unclear seller', 'too good to be true', 'government look-alike', 'subscription trap', 'fake reviews', 'celebrity endorsement', 'verified offer'];

export const NOAI = 'I did not use AI';

// Each AI fact check records the setup that produced it.
// [field, label, choices]; a field without choices is typed in.
export const SETUP = [
  ['plat', 'AI platform', ['Claude', 'ChatGPT', 'Gemini', 'Copilot', 'Perplexity', 'Flint', 'Other']],
  ['model', 'Model name'],
  ['eff', 'Effort or thinking level', ['Fast or standard', 'Thinking or extended', 'Deep research', 'Not sure']],
  ['acct', 'Account type', ['Personal, free', 'Personal, paid', 'School or work managed', 'No sign-in']],
  ['web', 'Web search', ['On', 'Off', 'Not sure']],
  ['prompt', 'Prompt used', ['My own question', 'SIFT or Deep Background prompt', 'Prompt from my instructor']]
];

export const REPORT_KINDS = ['Something is wrong or out of date', 'New evidence', 'Useful for teaching', 'Private information is showing', 'I represent this company', 'Spam or abuse', 'Other'];
export const FEEDBACK_KINDS = ['Idea or suggestion', 'Something is not working', 'Praise', 'Other'];

// Stored when a contributor skips an optional AI setup detail.
export const NOTREC = 'Not recorded';
