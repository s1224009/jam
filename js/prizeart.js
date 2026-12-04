// 獎品插畫：C-1 死線戰士證（雷達圖、雷射貼紙、條碼）、C-2 明信片（郵票、郵戳、無照片時的插畫面）、C-3／D-3 主題相框裝飾
import { dustSVG, penguinSVG, starPath, sparklePath, heartPath, seeded, kujiLogoSVG } from './art.js';

const f = (n) => Math.round(n * 10) / 10;
const FONT = `font-family="Huninn, 'PingFang TC', sans-serif"`;
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function inl(svg, x, y, w, h) { return svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" `); }
let uid = 0;
const nid = (p) => `${p}p${++uid}`;

// ---------- C-1 ----------
export function radarSVG(stats) {
  const n = stats.length || 6;
  const cx = 120, cy = 112, R = 78;
  const pt = (i, r) => { const a = -Math.PI / 2 + (i / n) * Math.PI * 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
  const ring = (k) => stats.map((_, i) => pt(i, R * k).map(f).join(',')).join(' ');
  const val = stats.map((s, i) => pt(i, R * Math.max(0.08, Math.min(1, s.v / 100))).map(f).join(',')).join(' ');
  const g = nid('rd');
  return `<svg viewBox="0 0 240 230" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0abfc" stop-opacity=".85"/><stop offset="1" stop-color="#38bdf8" stop-opacity=".75"/></linearGradient></defs>
  ${[1, 0.75, 0.5, 0.25].map((k) => `<polygon points="${ring(k)}" fill="none" stroke="#c7d2fe" stroke-opacity="${k === 1 ? 0.7 : 0.3}" stroke-width="1.2"/>`).join('')}
  ${stats.map((_, i) => { const [x, y] = pt(i, R); return `<line x1="${cx}" y1="${cy}" x2="${f(x)}" y2="${f(y)}" stroke="#c7d2fe" stroke-opacity=".3"/>`; }).join('')}
  <polygon points="${val}" fill="url(#${g})" stroke="#fde047" stroke-width="2" stroke-linejoin="round" class="radar-val"/>
  ${stats.map((s, i) => { const [x, y] = pt(i, R + 18); return `<text x="${f(x)}" y="${f(y + 4)}" text-anchor="middle" ${FONT} font-size="11" fill="#e0e7ff">${esc(s.k)}</text><text x="${f(x)}" y="${f(y + 16)}" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="9" fill="#fde047">${s.v}</text>`; }).join('')}
  </svg>`;
}
export function holoStickerSVG(label = 'GENUINE') {
  const g = nid('hs');
  return `<svg viewBox="0 0 60 60" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbcfe8"/><stop offset=".25" stop-color="#c4b5fd"/><stop offset=".5" stop-color="#a5f3fc"/><stop offset=".75" stop-color="#bbf7d0"/><stop offset="1" stop-color="#fde68a"/></linearGradient></defs>
  <circle cx="30" cy="30" r="27" fill="url(#${g})" stroke="#fff" stroke-width="2"/>
  <path d="${starPath(30, 27, 13, 5.5)}" fill="#fff" opacity=".85"/>
  <path id="${g}t" d="M10 30 A20 20 0 0 0 50 30" fill="none"/>
  <text ${FONT} font-size="7" fill="#4c1d95" letter-spacing="1.5"><textPath href="#${g}t" startOffset="50%" text-anchor="middle">${esc(label)}</textPath></text></svg>`;
}
export function barcodeSVG(seed = 9, text = '') {
  const r = seeded(seed); let x = 2, o = '';
  while (x < 118) { const w = r() < 0.4 ? 2.4 : r() < 0.7 ? 1.2 : 1.8; o += `<rect x="${f(x)}" y="2" width="${w}" height="26" fill="#0f172a"/>`; x += w + (r() < 0.5 ? 1.3 : 2.2); }
  return `<svg viewBox="0 0 120 40" aria-hidden="true"><rect width="120" height="40" rx="3" fill="#fff"/>${o}<text x="60" y="37.5" text-anchor="middle" font-family="monospace" font-size="7.5" fill="#0f172a" letter-spacing="1.5">${esc(text)}</text></svg>`;
}
export function warriorArtSVG() {
  return `<svg viewBox="0 0 120 150" aria-hidden="true"><defs><linearGradient id="wa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#312e81"/><stop offset="1" stop-color="#0f172a"/></linearGradient></defs>
  <rect width="120" height="150" fill="url(#wa)"/>
  ${[...Array(18)].map((_, i) => { const r = seeded(i + 2); return `<circle cx="${f(r() * 120)}" cy="${f(r() * 150)}" r="${f(0.6 + r())}" fill="#fff" opacity="${f(0.4 + r() * 0.5)}"/>`; }).join('')}
  <path d="M60 130 L22 150 H98Z" fill="#1e1b4b"/>
  ${inl(dustSVG({ mood: 'proud', helm: true, shadow: false }), 14, 34, 92, 92)}
  <path d="M84 30 L98 6 M90 36 L110 18" stroke="#fde047" stroke-width="3" stroke-linecap="round"/>
  <path d="${starPath(100, 12, 6, 2.5)}" fill="#fde047"/>
  <text x="60" y="144" text-anchor="middle" ${FONT} font-size="9" fill="#c7d2fe" letter-spacing="2">照片待補</text></svg>`;
}

// ---------- C-2 ----------
export function stampSVG(i = 0) {
  const cols = [['#fbcfe8', '#be185d'], ['#bae6fd', '#0369a1']][i % 2];
  const r = 3.2; let edge = '';
  for (let k = 0; k <= 10; k++) { const x = 4 + k * 7.2; edge += `<circle cx="${f(x)}" cy="2" r="${r}" fill="#fbf6ea"/><circle cx="${f(x)}" cy="94" r="${r}" fill="#fbf6ea"/>`; }
  for (let k = 0; k <= 12; k++) { const y = 4 + k * 7.5; edge += `<circle cx="2" cy="${f(y)}" r="${r}" fill="#fbf6ea"/><circle cx="78" cy="${f(y)}" r="${r}" fill="#fbf6ea"/>`; }
  const m = i % 2 ? penguinSVG({ mood: 'happy', shadow: false }) : dustSVG({ mood: 'happy', shadow: false });
  return `<svg viewBox="0 0 80 96" aria-hidden="true"><rect width="80" height="96" fill="#fff"/>${edge}
  <rect x="8" y="8" width="64" height="80" fill="${cols[0]}"/>
  <path d="M8 66 Q26 56 40 64 T72 60 V88 H8Z" fill="${cols[1]}" opacity=".25"/>
  <circle cx="58" cy="22" r="7" fill="#fde047"/>
  ${inl(m, 14, 22, 52, 52)}
  <text x="40" y="84" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="9" fill="${cols[1]}">4.04</text>
  <text x="13" y="18" ${FONT} font-size="7.5" fill="${cols[1]}">灰辰郵政</text></svg>`;
}
export function postmarkSVG(date = '') {
  return `<svg viewBox="0 0 120 70" aria-hidden="true"><g fill="none" stroke="#1e293b" stroke-opacity=".7" stroke-width="2">
  <circle cx="35" cy="35" r="28"/><circle cx="35" cy="35" r="21"/>
  ${[0, 1, 2, 3].map((k) => `<path d="M66 ${20 + k * 10} q9 -6 18 0 t18 0 t18 0"/>`).join('')}</g>
  <text x="35" y="31" text-anchor="middle" ${FONT} font-size="8" fill="#1e293b" fill-opacity=".75">灰辰星</text>
  <text x="35" y="44" text-anchor="middle" font-family="monospace" font-size="7.5" fill="#1e293b" fill-opacity=".75">${esc(date)}</text></svg>`;
}
export function postcardArtSVG(i = 0) {
  const night = i % 2 === 1;
  const g = nid('pa');
  const sky = night ? ['#1e1b4b', '#4c1d95', '#be185d'] : ['#fda4af', '#fbcfe8', '#fde68a'];
  return `<svg viewBox="0 0 300 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">${sky.map((c, k) => `<stop offset="${k / 2}" stop-color="${c}"/>`).join('')}</linearGradient></defs>
  <rect width="300" height="190" fill="url(#${g})"/>
  ${night ? [...Array(30)].map((_, k) => { const r = seeded(k + 9); return `<circle cx="${f(r() * 300)}" cy="${f(r() * 110)}" r="${f(0.5 + r() * 1.3)}" fill="#fff" opacity="${f(0.4 + r() * 0.6)}"/>`; }).join('') : `<circle cx="226" cy="58" r="26" fill="#fff7d6" opacity=".9"/>`}
  <circle cx="${night ? 70 : 64}" cy="${night ? 50 : 48}" r="${night ? 22 : 16}" fill="${night ? '#fde68a' : '#a78bfa'}"/>
  ${night ? '' : `<ellipse cx="64" cy="50" rx="30" ry="7" fill="none" stroke="#fde047" stroke-width="3" transform="rotate(-14 64 50)"/>`}
  <path d="M0 150 Q60 118 120 140 T240 132 T300 128 V190 H0Z" fill="${night ? '#312e81' : '#f9a8d4'}"/>
  <path d="M0 166 Q80 146 150 162 T300 156 V190 H0Z" fill="${night ? '#1e1b4b' : '#f472b6'}"/>
  ${inl(dustSVG({ mood: 'happy', shadow: false }), 112, 104, 58, 58)}${inl(penguinSVG({ mood: 'wink', shadow: false }), 160, 106, 56, 56)}
  <text x="150" y="36" text-anchor="middle" font-family="'Brush Script MT', 'Snell Roundhand', cursive" font-size="26" fill="#fff" stroke="${night ? '#4c1d95' : '#be185d'}" stroke-width="3" paint-order="stroke">Greetings from</text>
  <text x="150" y="72" text-anchor="middle" ${FONT} font-size="30" font-weight="900" fill="#fff" stroke="${night ? '#be185d' : '#7c3aed'}" stroke-width="5" paint-order="stroke" letter-spacing="4">灰辰星</text>
  <path d="${sparklePath(262, 110, 8)}" fill="#fff"/><path d="${sparklePath(30, 100, 6)}" fill="#fff"/>
  <text x="12" y="183" ${FONT} font-size="8" fill="#fff" opacity=".9" letter-spacing="1.5">照片待補（試算表 image_url）</text></svg>`;
}

// ---------- C-3／D-3 相框 ----------
export const FRAME_THEME = { 'C-3': 'lab', 'D-3': 'duck' };
export function frameDecoSVG(theme) {
  if (theme === 'lab') {
    return `<svg viewBox="0 0 320 60" aria-hidden="true">
    <rect x="4" y="10" width="312" height="40" rx="6" fill="#ecfeff" stroke="#0e7490" stroke-width="2"/>
    ${[...Array(14)].map((_, k) => `<rect x="${12 + k * 7}" y="16" width="3.2" height="28" rx="1.5" fill="#f472b6" opacity="${k % 2 ? 0.45 : 0.85}"/>`).join('')}
    ${[...Array(6)].map((_, k) => `<path d="M${118 + k * 18} 30 q9 -10 18 0 q-9 10 -18 0Z" fill="#c4b5fd" stroke="#7c3aed" stroke-width="1"/>`).join('')}
    ${[0, 1, 2].map((k) => `<path d="M${236 + k * 24} 18 l10 12 l-10 12 M${246 + k * 24} 30 h10" stroke="#ef4444" stroke-width="2.4" fill="none" stroke-linecap="round"/>`).join('')}
    <text x="58" y="58" text-anchor="middle" ${FONT} font-size="8" fill="#0e7490">骨骼肌</text><text x="165" y="58" text-anchor="middle" ${FONT} font-size="8" fill="#0e7490">平滑肌</text><text x="272" y="58" text-anchor="middle" ${FONT} font-size="8" fill="#0e7490">心肌</text></svg>`;
  }
  if (theme === 'duck') {
    const duck = (x, y, s = 1, flip = false) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><ellipse cx="0" cy="0" rx="14" ry="9" fill="#fde047" stroke="#a16207" stroke-width="2"/><circle cx="10" cy="-9" r="7" fill="#fde047" stroke="#a16207" stroke-width="2"/><path d="M16 -9 l8 2 l-8 3Z" fill="#fb923c"/><circle cx="12" cy="-11" r="1.4" fill="#1f2937"/></g>`;
    return `<svg viewBox="0 0 320 60" aria-hidden="true">
    <path d="M0 40 Q40 30 80 40 T160 40 T240 40 T320 40 V60 H0Z" fill="#7dd3fc" opacity=".8"/>
    ${duck(40, 36)}${duck(100, 40, 0.8)}${duck(150, 38, 0.7)}${duck(288, 34, 1.1, true)}
    <g transform="translate(212 24)"><circle r="16" fill="#fff" stroke="#1e293b" stroke-width="2.5"/><path d="M0 -10 V0 L7 5" stroke="#1e293b" stroke-width="2.5" fill="none" stroke-linecap="round"/><text y="28" text-anchor="middle" font-family="monospace" font-size="8" fill="#0c4a6e">09:20</text></g></svg>`;
  }
  return '';
}
export function framePlaceholderSVG(theme) {
  const bg = theme === 'lab' ? ['#cffafe', '#e9d5ff'] : theme === 'duck' ? ['#bae6fd', '#fef9c3'] : ['#e2e8f0', '#f8fafc'];
  const g = nid('fp');
  return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></linearGradient></defs>
  <rect width="400" height="300" fill="url(#${g})"/>
  ${inl(dustSVG({ mood: theme === 'duck' ? 'shock' : 'happy', shadow: false }), 104, 74, 110, 110)}${inl(penguinSVG({ mood: theme === 'duck' ? 'normal' : 'wink', shadow: false }), 196, 76, 106, 106)}
  ${theme === 'duck' ? `<g transform="translate(300 70)"><path d="M0 0 H86 Q94 0 94 8 V30 Q94 38 86 38 H22 L10 50 L12 38 H0 Q-8 38 -8 30 V8 Q-8 0 0 0Z" fill="#fff" stroke="#1e293b" stroke-width="2.5" transform="translate(-60 0)"/><text x="-17" y="25" text-anchor="middle" ${FONT} font-size="15" fill="#1e293b">給我解釋</text></g>` : ''}
  ${theme === 'lab' ? `<g transform="translate(64 60)"><rect x="-22" y="0" width="12" height="60" rx="3" fill="#94a3b8"/><rect x="-30" y="56" width="28" height="8" rx="3" fill="#64748b"/><circle cx="-16" cy="-4" r="7" fill="#64748b"/></g>` : ''}
  <text x="200" y="${theme === 'lab' ? 36 : 240}" text-anchor="middle" ${FONT} font-size="15" fill="#475569" letter-spacing="2">照片待補（試算表 image_url）</text></svg>`;
}
export { kujiLogoSVG, heartPath };
