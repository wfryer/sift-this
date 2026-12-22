// Rosie, the SIFT This mascot: an original cartoon of Wes Fryer's golden retriever.
// rosie(pose, size, label) returns an SVG string.
//   'face'  her head, for the header and small spots
//   'sniff' head and chest with a magnifying glass, for the home page and loading
//   'sit'   head and chest holding a blank sign, for empty pages
//   'happy' head and chest with a check mark, for "sent" messages

const C = {
  coat: '#d9963f', shade: '#b8732e', deep: '#9a5c22', cream: '#f4d6a6', nose: '#3a2b27',
  eye: '#3b2414', mouth: '#5a2e2a', tongue: '#f28fa0', collar: '#6a4fd8', tag: '#8c7cf0', ink: '#14162a'
};

const ears = `
  <path d="M72 50 C52 52 38 78 36 106 C34 124 38 138 48 142 C50 150 60 152 64 145 C68 151 78 148 79 138 C84 114 84 82 82 58 Z" fill="${C.shade}"/>
  <path d="M128 50 C148 52 162 78 164 106 C166 124 162 138 152 142 C150 150 140 152 136 145 C132 151 122 148 121 138 C116 114 116 82 118 58 Z" fill="${C.shade}"/>
  <path d="M50 132 Q46 118 50 102 M62 140 Q58 126 60 112 M150 132 Q154 118 150 102 M138 140 Q142 126 140 112" stroke="${C.deep}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".45"/>`;

const head = `
  <path d="M100 34 C130 34 148 56 147 84 C146 108 134 126 118 134 C110 138 90 138 82 134 C66 126 54 108 53 84 C52 56 70 34 100 34 Z" fill="${C.coat}"/>
  <path d="M86 40 Q92 26 99 36 Q104 24 112 38 Q100 44 86 40 Z" fill="${C.coat}"/>
  <path d="M56 98 Q48 114 62 124 L66 110 Z M144 98 Q152 114 138 124 L134 110 Z" fill="${C.coat}"/>
  <ellipse cx="100" cy="112" rx="28" ry="21" fill="${C.cream}"/>
  <path d="M77 70 Q84 65 91 69 M109 69 Q116 65 123 70" stroke="${C.deep}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".55"/>
  <circle cx="84" cy="81" r="7" fill="${C.eye}"/><circle cx="116" cy="81" r="7" fill="${C.eye}"/>
  <circle cx="86.5" cy="78.5" r="2.4" fill="#fff"/><circle cx="118.5" cy="78.5" r="2.4" fill="#fff"/>
  <path d="M86 116 Q100 122 114 116 Q112 136 100 139 Q88 136 86 116 Z" fill="${C.mouth}"/>
  <path d="M91 126 Q100 122 109 126 Q110 142 100 145 Q90 142 91 126 Z" fill="${C.tongue}"/>
  <path d="M100 126 L100 138" stroke="#d96f82" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M86 97 Q100 89 114 97 Q115 107 100 111 Q85 107 86 97 Z" fill="${C.nose}"/>
  <ellipse cx="95" cy="97" rx="4" ry="2.2" fill="#fff" opacity=".35"/>
  <path d="M100 111 L100 116" stroke="${C.nose}" stroke-width="2" stroke-linecap="round"/>`;

const chest = `
  <path d="M62 126 C50 150 42 178 38 204 L162 204 C158 178 150 150 138 126 C126 138 74 138 62 126 Z" fill="${C.coat}"/>
  <path d="M76 146 C70 164 72 186 78 204 L122 204 C128 186 130 164 124 146 C112 153 88 153 76 146 Z" fill="${C.cream}"/>
  <path d="M86 168 q4 6 8 0 M104 176 q4 6 8 0 M92 188 q4 6 8 0" stroke="#e3b97c" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M70 136 Q100 152 130 136 L131 144 Q100 161 69 144 Z" fill="${C.collar}"/>
  <rect x="93" y="150" width="14" height="18" rx="5" fill="${C.tag}" stroke="${C.collar}" stroke-width="2"/>`;

const glass = `
  <g>
    <circle cx="150" cy="156" r="22" fill="#e6ecff" fill-opacity=".55" stroke="${C.ink}" stroke-width="7"/>
    <path d="M140 146 Q146 140 154 141" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M166 172 L186 194" stroke="${C.ink}" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="139" cy="178" rx="11" ry="8" fill="${C.coat}" stroke="${C.shade}" stroke-width="2"/>
  </g>`;

const sign = `
  <g>
    <rect x="58" y="150" width="84" height="44" rx="6" fill="#fff" stroke="${C.ink}" stroke-width="4"/>
    <path d="M78 166 H122 M84 178 H116" stroke="#c9cdf2" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="62" cy="190" rx="11" ry="8" fill="${C.coat}" stroke="${C.shade}" stroke-width="2"/>
    <ellipse cx="138" cy="190" rx="11" ry="8" fill="${C.coat}" stroke="${C.shade}" stroke-width="2"/>
  </g>`;

const check = `
  <g>
    <circle cx="156" cy="160" r="22" fill="#1f9d6b" stroke="#fff" stroke-width="4"/>
    <path d="M145 160 L153 168 L168 152" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`;

export function rosie(pose = 'face', size = 40, label = '') {
  const a11y = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true" focusable="false"';
  if (pose === 'face') {
    return `<svg class="rosie" viewBox="34 30 132 120" width="${size}" height="${Math.round(size * 120 / 132)}" ${a11y}>${ears}${head}</svg>`;
  }
  const extra = pose === 'sniff' ? glass : pose === 'sit' ? sign : pose === 'happy' ? check : '';
  return `<svg class="rosie rosie-${pose}" viewBox="20 24 176 180" width="${size}" height="${Math.round(size * 180 / 176)}" ${a11y}>${ears}${chest}${head}${extra}</svg>`;
}
