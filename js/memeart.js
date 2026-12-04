// 故事館迷因卡：全部是原創吉祥物插畫（灰灰、企企、調查員 404），不使用網路梗圖或真人照片
// Memes 分頁的 art 欄位填下面 ARTS 的名稱；image_url 有填時改用自己的照片
import { dustSVG, penguinSVG, starPath, sparklePath, seeded } from './art.js';

let uid = 0;
const nid = (p) => `${p}${++uid}`;
const f = (n) => Math.round(n * 10) / 10;
const inl = (svg, x, y, w, h) => svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);
const FONT = 'font-family="Huninn, \'PingFang TC\', \'Microsoft JhengHei\', sans-serif"';

// ---------- 調查員 404（聊天室頭像也用這個） ----------
export function agentSVG(mood = 'deadpan', screen = '') {
  const eyes = {
    deadpan: '<rect x="27" y="40" width="12" height="5" rx="2.5" fill="#38bdf8"/><rect x="51" y="40" width="12" height="5" rx="2.5" fill="#38bdf8"/>',
    tease: '<rect x="27" y="40" width="12" height="5" rx="2.5" fill="#38bdf8"/><path d="M51 44 Q57 36 63 44" stroke="#38bdf8" stroke-width="4" fill="none" stroke-linecap="round"/>',
    shock: '<circle cx="33" cy="42" r="6" fill="#38bdf8"/><circle cx="57" cy="42" r="6" fill="#38bdf8"/>',
    proud: '<path d="M27 44 Q33 36 39 44 M51 44 Q57 36 63 44" stroke="#fde047" stroke-width="4" fill="none" stroke-linecap="round"/>',
    care: '<path d="M27 40 Q33 46 39 40 M51 40 Q57 46 63 40" stroke="#f9a8d4" stroke-width="4" fill="none" stroke-linecap="round"/>',
  }[mood] || '';
  const face = screen
    ? `<text x="45" y="48" text-anchor="middle" font-family="monospace" font-size="${screen.length > 3 ? 11 : 15}" font-weight="700" fill="${screen === 'OK' ? '#4ade80' : '#f87171'}">${screen}</text>`
    : eyes;
  return `<svg viewBox="0 0 90 90" aria-hidden="true"><line x1="45" y1="6" x2="45" y2="18" stroke="#94a3b8" stroke-width="4"/><circle cx="45" cy="7" r="6" fill="#ef4444"/>
  <rect x="10" y="16" width="70" height="62" rx="20" fill="#1e293b" stroke="#38bdf8" stroke-width="3"/>
  <rect x="18" y="30" width="54" height="26" rx="13" fill="#0b1222"/>${face}
  <rect x="30" y="62" width="30" height="10" rx="5" fill="#e11d48"/><text x="45" y="70.5" text-anchor="middle" font-family="Huninn, monospace" font-size="8" fill="#fff">404</text>
  <rect x="4" y="38" width="8" height="18" rx="4" fill="#38bdf8"/><rect x="78" y="38" width="8" height="18" rx="4" fill="#38bdf8"/></svg>`;
}

// ---------- 背景 ----------
function burst(c1, c2, cx = 150, cy = 96) {
  const rays = [...Array(18)].map((_, k) => {
    const a0 = (k / 18) * Math.PI * 2, a1 = a0 + Math.PI / 18;
    return `<path d="M${cx} ${cy} L${f(cx + Math.cos(a0) * 320)} ${f(cy + Math.sin(a0) * 320)} L${f(cx + Math.cos(a1) * 320)} ${f(cy + Math.sin(a1) * 320)}Z" fill="${c2}"/>`;
  }).join('');
  return `<rect width="300" height="200" fill="${c1}"/>${rays}`;
}
function grad(c1, c2) {
  const g = nid('mg');
  return `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="300" height="200" fill="url(#${g})"/>`;
}
function stars(seed, n = 26, h = 200) {
  const r = seeded(seed);
  return [...Array(n)].map(() => `<circle cx="${f(r() * 300)}" cy="${f(r() * h)}" r="${f(0.6 + r() * 1.4)}" fill="#fff" opacity="${f(0.35 + r() * 0.6)}"/>`).join('');
}
function confettiBits(seed) {
  const r = seeded(seed);
  const cs = ['#f472b6', '#38bdf8', '#fde047', '#a78bfa', '#4ade80'];
  return [...Array(22)].map((_, k) => `<rect x="${f(r() * 290)}" y="${f(r() * 120)}" width="6" height="10" rx="2" fill="${cs[k % cs.length]}" transform="rotate(${f(r() * 180)} ${f(r() * 300)} ${f(r() * 120)})"/>`).join('');
}
const bolt = (x, y, s = 1, c = '#fde047') => `<path transform="translate(${x} ${y}) scale(${s})" d="M10 0 L0 22 L9 22 L4 40 L22 14 L12 14 L18 0Z" fill="${c}" stroke="#92400e" stroke-width="2" stroke-linejoin="round"/>`;
const drop = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M6 0 Q12 10 12 14 A6 6 0 0 1 0 14 Q0 10 6 0Z" fill="#7dd3fc" stroke="#0369a1" stroke-width="1.6"/>`;
const word = (x, y, t, size = 26, fill = '#fff', stroke = '#111827', rot = 0) => `<text x="${x}" y="${y}" text-anchor="middle" ${FONT} font-size="${size}" font-weight="900" fill="${fill}" stroke="${stroke}" stroke-width="4" paint-order="stroke" stroke-linejoin="round" transform="rotate(${rot} ${x} ${y})">${t}</text>`;
const spark = (x, y, r, c = '#fff') => `<path d="${sparklePath(x, y, r)}" fill="${c}"/>`;

// ---------- 15 款原創迷因插畫 ----------
const ARTS = {
  'dust-shock': () => burst('#fde68a', '#fcd34d') + inl(dustSVG({ mood: 'shock', shadow: false }), 92, 34, 120, 120) + bolt(40, 40, 1.3) + bolt(238, 52, 1.1) + word(244, 44, '!?', 34, '#ef4444', '#fff', 12),
  'penguin-shock': () => burst('#bae6fd', '#7dd3fc') + inl(penguinSVG({ mood: 'shock', shadow: false }), 94, 36, 116, 116) + drop(78, 50, 1.4) + drop(214, 40, 1.1) + drop(226, 78, .9) + word(64, 44, '!!', 30, '#2563eb', '#fff', -12),
  'duo-shock': () => burst('#fbcfe8', '#f9a8d4') + inl(dustSVG({ mood: 'shock', shadow: false }), 40, 50, 110, 110) + inl(penguinSVG({ mood: 'shock', shadow: false }), 152, 48, 108, 108) + word(150, 46, '?!', 34, '#be185d', '#fff'),
  'dust-proud': () => grad('#7c3aed', '#c026d3') + stars(5, 18) + inl(dustSVG({ mood: 'proud', shadow: false, tint: 'lilac' }), 90, 36, 120, 120) + spark(66, 52, 14, '#fde047') + spark(236, 64, 11, '#fff') + spark(222, 140, 8, '#fde047') + spark(78, 140, 9, '#fff'),
  'penguin-sideeye': () => grad('#cbd5e1', '#94a3b8') + inl(penguinSVG({ mood: 'proud', shadow: false }), 70, 40, 116, 116)
    + '<g transform="translate(176 40)"><path d="M0 0 H92 Q102 0 102 10 V40 Q102 50 92 50 H24 L8 64 L12 50 H0 Q-10 50 -10 40 V10 Q-10 0 0 0Z" fill="#fff" stroke="#111827" stroke-width="3"/></g>' + word(222, 74, '……', 26, '#111827', '#fff'),
  'robot-error': () => '<rect width="300" height="200" fill="#111827"/>' + [...Array(9)].map((_, k) => `<rect x="0" y="${k * 23 + 4}" width="300" height="${k % 3 ? 3 : 7}" fill="${k % 2 ? '#ef4444' : '#38bdf8'}" opacity=".22"/>`).join('')
    + inl(agentSVG('deadpan', 'ERROR'), 88, 38, 124, 124) + '<g fill="#94a3b8" opacity=".85"><circle cx="96" cy="40" r="12"/><circle cx="84" cy="26" r="9"/><circle cx="204" cy="36" r="11"/><circle cx="218" cy="22" r="8"/></g>',
  'robot-ok': () => grad('#bbf7d0', '#4ade80') + inl(agentSVG('proud', 'OK'), 92, 34, 120, 120) + '<g transform="translate(222 44)"><circle r="22" fill="#fff" stroke="#15803d" stroke-width="4"/><path d="M-10 0 L-2 9 L12 -9" stroke="#15803d" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>' + spark(62, 60, 10),
  'dust-cry': () => grad('#93c5fd', '#3b82f6') + [...Array(22)].map((_, k) => { const r = seeded(k + 3); const x = f(r() * 300), y = f(r() * 170); return `<line x1="${x}" y1="${y}" x2="${f(x - 5)}" y2="${f(y + 16)}" stroke="#e0f2fe" stroke-width="2" stroke-linecap="round" opacity=".55"/>`; }).join('')
    + inl(dustSVG({ mood: 'sleep', shadow: false }), 90, 30, 120, 120) + '<path d="M137 99 Q133 132 124 170 M163 99 Q167 132 176 170" stroke="#e0f2fe" stroke-width="6" fill="none" stroke-linecap="round" opacity=".92"/><ellipse cx="150" cy="178" rx="70" ry="9" fill="#bfdbfe" opacity=".85"/>',
  'penguin-mic': () => '<rect width="300" height="200" fill="#1e1b4b"/><path d="M150 -10 L60 200 H240Z" fill="#fde68a" opacity=".28"/>' + inl(penguinSVG({ mood: 'happy', shadow: false }), 92, 46, 116, 116)
    + '<g transform="translate(196 92) rotate(28)"><rect x="-4" y="0" width="8" height="40" rx="4" fill="#475569"/><circle cx="0" cy="-6" r="12" fill="#94a3b8" stroke="#1f2937" stroke-width="2.5"/></g>' + word(56, 70, 'XD', 30, '#fde047', '#1e1b4b', -10) + word(246, 52, '哈', 26, '#f472b6', '#1e1b4b', 12),
  'dust-shrug': () => grad('#fef3c7', '#fbcfe8') + inl(dustSVG({ mood: 'normal', shadow: false, tint: 'pink' }), 92, 44, 116, 116)
    + '<path d="M96 108 L70 96 L60 78 M204 108 L230 96 L240 78" stroke="#9d174d" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' + word(150, 40, '～', 30, '#be185d', '#fff'),
  'duo-chick': () => grad('#fef9c3', '#fde68a')
    + inl(dustSVG({ mood: 'happy', shadow: false }), 46, 52, 92, 92) + inl(penguinSVG({ mood: 'wink', shadow: false }), 164, 52, 90, 90)
    + '<path d="M38 128 l14 -12 l12 12 l14 -12 l12 12 l14 -12 l12 12 l14 -12 l6 6 V176 Q92 196 38 176Z" fill="#fff" stroke="#a16207" stroke-width="3" stroke-linejoin="round"/>'
    + '<path d="M156 128 l14 -12 l12 12 l14 -12 l12 12 l14 -12 l12 12 l14 -12 l6 6 V176 Q210 196 156 176Z" fill="#fff" stroke="#a16207" stroke-width="3" stroke-linejoin="round"/>' + word(150, 40, '啾', 24, '#f59e0b', '#fff'),
  'dust-reach': () => grad('#0f172a', '#4c1d95') + stars(11, 30) + `<path d="${starPath(236, 40, 22, 10)}" fill="#fde047" stroke="#a16207" stroke-width="2.5"/>`
    + inl(dustSVG({ mood: 'normal', shadow: false }), 70, 74, 112, 112) + '<path d="M160 108 Q190 80 212 58" stroke="#cbd5e1" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M216 54 l3 -3 M220 58 l3 -3" stroke="#fde047" stroke-width="3" stroke-linecap="round"/>' + word(204, 104, '差一點', 16, '#fde047', '#1e1b4b', -18),
  'penguin-whisper': () => grad('#fce7f3', '#f9a8d4') + inl(penguinSVG({ mood: 'wink', shadow: false }), 78, 40, 116, 116)
    + '<path d="M168 92 Q186 80 192 96" stroke="#111827" stroke-width="7" fill="none" stroke-linecap="round"/>' + word(236, 62, 'psst', 22, '#be185d', '#fff', 8)
    + '<g transform="translate(214 104) rotate(-12)"><rect width="46" height="30" rx="4" fill="#fff" stroke="#be185d" stroke-width="2.5"/><path d="M0 2 L23 18 L46 2" stroke="#be185d" stroke-width="2.5" fill="none"/></g>',
  'score-100': () => grad('#fff7ed', '#fed7aa') + confettiBits(7) + inl(dustSVG({ mood: 'happy', shadow: false }), 40, 56, 116, 116)
    + '<g transform="translate(150 46) rotate(6)"><rect x="0" y="0" width="112" height="74" rx="10" fill="#fff" stroke="#dc2626" stroke-width="4"/><text x="56" y="56" text-anchor="middle" font-family="\'Arial Black\', sans-serif" font-size="46" fill="#dc2626">100</text><rect x="52" y="74" width="8" height="58" fill="#a16207"/></g>',
  'duo-highfive': () => burst('#fef08a', '#fde047') + inl(dustSVG({ mood: 'happy', shadow: false }), 34, 56, 112, 112) + inl(penguinSVG({ mood: 'happy', shadow: false }), 156, 56, 110, 110)
    + spark(150, 62, 22, '#fff') + spark(150, 62, 12, '#f472b6') + spark(70, 40, 9, '#fff') + spark(236, 36, 10, '#fff'),
  'dust-sleep': () => grad('#312e81', '#6d28d9') + stars(21, 22) + '<circle cx="246" cy="42" r="20" fill="#fde68a"/><circle cx="256" cy="36" r="18" fill="#4c1d95" opacity=".9"/>'
    + '<rect x="70" y="130" width="160" height="44" rx="22" fill="#e0e7ff" stroke="#6366f1" stroke-width="3"/>' + inl(dustSVG({ mood: 'sleep', shadow: false, tint: 'lilac' }), 92, 38, 116, 116)
    + word(206, 72, 'Z', 22, '#fff', '#4c1d95') + word(224, 54, 'z', 16, '#fff', '#4c1d95') + word(236, 40, 'z', 12, '#fff', '#4c1d95'),
};
export const MEME_ARTS = Object.keys(ARTS);

// 台詞沒填 art 時，依台詞挑一款固定的圖
export function memeArtSVG(art, caption = '') {
  let key = ARTS[art] ? art : '';
  if (!key) {
    let hsh = 0; for (const ch of String(caption)) hsh = (hsh * 31 + ch.charCodeAt(0)) >>> 0;
    key = MEME_ARTS[hsh % MEME_ARTS.length];
  }
  return `<svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ARTS[key]()}</svg>`;
}
