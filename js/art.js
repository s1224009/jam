// 原創 SVG 插畫：吉祥物、徽章、圖示、大廳建築、貼紙。全部用程式畫，不需要外部圖檔。
let uid = 0;
const nid = (p) => `${p}${++uid}`;
const f = (n) => Math.round(n * 10) / 10;
export function seeded(seed) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

// 毛茸茸的圓：圓周上一段一段向外鼓
export function scallop(cx, cy, r, n = 20, amp = 0.12, seed = 7, ry = null) {
  const rnd = seeded(seed);
  const rY = ry || r;
  let d = '';
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * rY;
    if (i === 0) { d += `M${f(x)} ${f(y)}`; continue; }
    const am = ((i - 0.5) / n) * Math.PI * 2 - Math.PI / 2;
    const k = 1 + amp * (0.7 + rnd() * 0.6);
    d += `Q${f(cx + Math.cos(am) * r * k)} ${f(cy + Math.sin(am) * rY * k)} ${f(x)} ${f(y)}`;
  }
  return d + 'Z';
}

// 星形
export function starPath(cx, cy, R, r, n = 5, rot = -90) {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const rr = i % 2 ? r : R;
    const a = ((rot + (i * 180) / n) * Math.PI) / 180;
    d += (i ? 'L' : 'M') + f(cx + Math.cos(a) * rr) + ' ' + f(cy + Math.sin(a) * rr);
  }
  return d + 'Z';
}
export function heartPath(cx, cy, s) {
  // s = 半寬
  return `M${f(cx)} ${f(cy + s * 0.9)} C${f(cx - s * 1.5)} ${f(cy - s * 0.1)} ${f(cx - s * 0.75)} ${f(cy - s * 1.15)} ${f(cx)} ${f(cy - s * 0.45)} C${f(cx + s * 0.75)} ${f(cy - s * 1.15)} ${f(cx + s * 1.5)} ${f(cy - s * 0.1)} ${f(cx)} ${f(cy + s * 0.9)}Z`;
}
export function sparklePath(cx, cy, R) {
  const r = R * 0.22;
  return `M${f(cx)} ${f(cy - R)} Q${f(cx + r)} ${f(cy - r)} ${f(cx + R)} ${f(cy)} Q${f(cx + r)} ${f(cy + r)} ${f(cx)} ${f(cy + R)} Q${f(cx - r)} ${f(cy + r)} ${f(cx - R)} ${f(cy)} Q${f(cx - r)} ${f(cy - r)} ${f(cx)} ${f(cy - R)}Z`;
}

function wrap(vb, inner, cls = '', extra = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" class="${cls}" ${extra} aria-hidden="true">${inner}</svg>`;
}

// ---------------- 表情 ----------------
function face(mood, cx, cy, gap, ink = '#1f2937', scale = 1, mouth = true) {
  const L = cx - gap, R = cx + gap, s = scale;
  const eye = (x) => `<ellipse cx="${x}" cy="${cy}" rx="${4.6 * s}" ry="${5.8 * s}" fill="${ink}"/><circle cx="${f(x + 1.6 * s)}" cy="${f(cy - 2 * s)}" r="${1.7 * s}" fill="#fff"/>`;
  const arc = (x) => `<path d="M${f(x - 5 * s)} ${f(cy + 1)} Q${x} ${f(cy - 6 * s)} ${f(x + 5 * s)} ${f(cy + 1)}" stroke="${ink}" stroke-width="${2.8 * s}" fill="none" stroke-linecap="round"/>`;
  const shut = (x) => `<path d="M${f(x - 5 * s)} ${cy} Q${x} ${f(cy + 4.5 * s)} ${f(x + 5 * s)} ${cy}" stroke="${ink}" stroke-width="${2.6 * s}" fill="none" stroke-linecap="round"/>`;
  const my = cy + 10 * s;
  const omega = `<path d="M${f(cx - 5 * s)} ${f(my)} q${f(2.5 * s)} ${f(3.2 * s)} ${f(5 * s)} 0 q${f(2.5 * s)} ${f(3.2 * s)} ${f(5 * s)} 0" stroke="${ink}" stroke-width="${2.2 * s}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const M = (str) => (mouth ? str : '');
  switch (mood) {
    case 'happy': return arc(L) + arc(R) + M(`<path d="M${f(cx - 5 * s)} ${f(my - 1)} Q${cx} ${f(my + 6 * s)} ${f(cx + 5 * s)} ${f(my - 1)}Z" fill="#be123c"/>`);
    case 'shock': return `<ellipse cx="${L}" cy="${cy}" rx="${5.6 * s}" ry="${7.2 * s}" fill="${ink}"/><ellipse cx="${R}" cy="${cy}" rx="${5.6 * s}" ry="${7.2 * s}" fill="${ink}"/><circle cx="${f(L + 2 * s)}" cy="${f(cy - 2.6 * s)}" r="${2.2 * s}" fill="#fff"/><circle cx="${f(R + 2 * s)}" cy="${f(cy - 2.6 * s)}" r="${2.2 * s}" fill="#fff"/>` + M(`<ellipse cx="${cx}" cy="${f(my + 1.5 * s)}" rx="${3.4 * s}" ry="${4.4 * s}" fill="#be123c"/>`);
    case 'sleep': return shut(L) + shut(R) + M(`<ellipse cx="${cx}" cy="${f(my + 1)}" rx="${2.2 * s}" ry="${1.6 * s}" fill="${ink}"/>`);
    case 'proud': return `<path d="M${f(L - 5 * s)} ${f(cy - 1)} L${f(L + 5 * s)} ${f(cy - 1)}" stroke="${ink}" stroke-width="${2.6 * s}" stroke-linecap="round"/><path d="M${f(R - 5 * s)} ${f(cy - 1)} L${f(R + 5 * s)} ${f(cy - 1)}" stroke="${ink}" stroke-width="${2.6 * s}" stroke-linecap="round"/><ellipse cx="${L}" cy="${f(cy + 1.8 * s)}" rx="${3.6 * s}" ry="${2.6 * s}" fill="${ink}"/><ellipse cx="${R}" cy="${f(cy + 1.8 * s)}" rx="${3.6 * s}" ry="${2.6 * s}" fill="${ink}"/>` + M(`<path d="M${f(cx - 4 * s)} ${f(my)} Q${f(cx + 1 * s)} ${f(my + 4 * s)} ${f(cx + 6 * s)} ${f(my - 2 * s)}" stroke="${ink}" stroke-width="${2.2 * s}" fill="none" stroke-linecap="round"/>`);
    case 'wink': return eye(L) + arc(R) + M(omega);
    default: return eye(L) + eye(R) + M(omega);
  }
}

function santaHat(cx, top, w) {
  const h = w * 0.85;
  return `<g><path d="M${f(cx - w / 2)} ${f(top + h)} Q${f(cx - w * 0.2)} ${f(top - h * 0.1)} ${f(cx + w * 0.55)} ${f(top + h * 0.15)} Q${f(cx + w * 0.25)} ${f(top + h * 0.5)} ${f(cx + w / 2)} ${f(top + h)}Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2"/><rect x="${f(cx - w * 0.58)}" y="${f(top + h - 4)}" width="${f(w * 1.16)}" height="12" rx="6" fill="#fff" stroke="#cbd5e1" stroke-width="1.5"/><circle cx="${f(cx + w * 0.56)}" cy="${f(top + h * 0.16)}" r="7" fill="#fff" stroke="#cbd5e1" stroke-width="1.5"/></g>`;
}

function helmet(cx, cy, r) {
  const id = nid('hel');
  return `<defs><radialGradient id="${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#e0f2fe" stop-opacity=".55"/><stop offset=".55" stop-color="#bae6fd" stop-opacity=".12"/><stop offset="1" stop-color="#7dd3fc" stop-opacity=".35"/></radialGradient></defs>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id})" stroke="#e0f2fe" stroke-width="3"/>
  <path d="M${f(cx - r * 0.62)} ${f(cy - r * 0.42)} Q${f(cx - r * 0.35)} ${f(cy - r * 0.78)} ${f(cx + r * 0.05)} ${f(cy - r * 0.8)}" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"/>
  <rect x="${f(cx - r * 0.72)}" y="${f(cy + r * 0.78)}" width="${f(r * 1.44)}" height="${f(r * 0.24)}" rx="${f(r * 0.12)}" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/>`;
}

// ---------------- 吉祥物：灰灰（灰塵球） ----------------
export function dustSVG({ mood = 'normal', hat = false, helm = false, shadow = true, tint = 'gray', cls = '' } = {}) {
  const g = nid('dg');
  const pal = tint === 'pink' ? ['#fff1f2', '#fbcfe8', '#f472b6', '#9d174d'] : tint === 'lilac' ? ['#f5f3ff', '#ddd6fe', '#a78bfa', '#5b21b6'] : ['#f3f4f6', '#cbd5e1', '#94a3b8', '#475569'];
  const body = scallop(60, 66, 38, 22, 0.15, 11);
  const fluff = [[38, 52, 46, 46], [66, 40, 76, 38], [80, 82, 88, 76], [34, 82, 30, 74]].map(([a, b, c, d]) => `<path d="M${a} ${b} Q${(a + c) / 2 + 3} ${(b + d) / 2 - 3} ${c} ${d}" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".7"/>`).join('');
  return wrap('0 0 120 120', `
  <defs><radialGradient id="${g}" cx=".42" cy=".36" r=".72"><stop offset="0" stop-color="${pal[0]}"/><stop offset=".55" stop-color="${pal[1]}"/><stop offset="1" stop-color="${pal[2]}"/></radialGradient></defs>
  ${shadow ? '<ellipse cx="60" cy="112" rx="28" ry="5" fill="#000" opacity=".18"/>' : ''}
  <ellipse cx="46" cy="104" rx="9" ry="6.5" fill="${pal[2]}" stroke="${pal[3]}" stroke-width="2.2"/>
  <ellipse cx="74" cy="104" rx="9" ry="6.5" fill="${pal[2]}" stroke="${pal[3]}" stroke-width="2.2"/>
  <path d="${body}" fill="url(#${g})" stroke="${pal[3]}" stroke-width="2.6" stroke-linejoin="round"/>
  ${fluff}
  <path d="M56 30 q-4 -10 2 -14 M61 29 q2 -12 9 -12 M65 31 q8 -6 12 0" stroke="${pal[3]}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <ellipse cx="39" cy="74" rx="7.5" ry="4.5" fill="#fb7185" opacity=".55"/><ellipse cx="81" cy="74" rx="7.5" ry="4.5" fill="#fb7185" opacity=".55"/>
  ${face(mood, 60, 63, 13)}
  ${hat ? santaHat(60, 8, 46) : ''}
  ${helm ? helmet(60, 64, 54) : ''}`, cls);
}

// ---------------- 吉祥物：企企（小企鵝） ----------------
export function penguinSVG({ mood = 'normal', hat = false, helm = false, shadow = true, scarf = true, cls = '' } = {}) {
  const g = nid('pg');
  return wrap('0 0 120 120', `
  <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b4a63"/><stop offset="1" stop-color="#111827"/></linearGradient></defs>
  ${shadow ? '<ellipse cx="60" cy="113" rx="26" ry="5" fill="#000" opacity=".18"/>' : ''}
  <ellipse cx="47" cy="108" rx="9" ry="5" fill="#f59e0b" stroke="#b45309" stroke-width="2"/>
  <ellipse cx="73" cy="108" rx="9" ry="5" fill="#f59e0b" stroke="#b45309" stroke-width="2"/>
  <path d="M30 70 Q16 82 22 92 Q30 88 34 82Z" fill="#1f2937" stroke="#0b1222" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M90 70 Q104 82 98 92 Q90 88 86 82Z" fill="#1f2937" stroke="#0b1222" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M60 18 C86 18 94 44 94 70 C94 96 80 108 60 108 C40 108 26 96 26 70 C26 44 34 18 60 18Z" fill="url(#${g})" stroke="#0b1222" stroke-width="2.6"/>
  <path d="M60 40 C70 34 82 40 82 54 C82 60 80 64 78 68 C84 78 82 100 60 102 C38 100 36 78 42 68 C40 64 38 60 38 54 C38 40 50 34 60 40Z" fill="#f8fafc"/>
  <ellipse cx="41" cy="64" rx="7" ry="4.2" fill="#fb7185" opacity=".6"/><ellipse cx="79" cy="64" rx="7" ry="4.2" fill="#fb7185" opacity=".6"/>
  ${face(mood, 60, 54, 10.5, '#111827', 0.9, false)}
  <path d="M55 61 Q60 57 65 61 Q60 68 55 61Z" fill="#f59e0b" stroke="#b45309" stroke-width="1.6" stroke-linejoin="round"/>
  ${scarf ? '<path d="M34 76 Q60 86 86 76 L86 83 Q60 93 34 83Z" fill="#eab308" stroke="#a16207" stroke-width="2"/><path d="M74 82 l6 16 l7 -3 l-5 -14Z" fill="#eab308" stroke="#a16207" stroke-width="2" stroke-linejoin="round"/>' : ''}
  ${hat ? santaHat(60, 2, 44) : ''}
  ${helm ? helmet(60, 64, 54) : ''}`, cls);
}

// ---------------- 灰辰賞標誌（原創：星球＋緞帶＋光環） ----------------
function kujiMarkInner(ids) {
  const [pl, rb, rg, gd] = ids;
  const ring = (front) => `<path d="${front ? 'M6 124 A114 26 0 0 0 234 124' : 'M6 124 A114 26 0 0 1 234 124'}" transform="rotate(-9 120 124)" fill="none" stroke="url(#${gd})" stroke-width="${front ? 9 : 7}" stroke-linecap="round"${front ? '' : ' opacity=".9"'}/>`;
  return `
  <defs>
    <radialGradient id="${pl}" cx=".38" cy=".3" r=".78"><stop offset="0" stop-color="#3b5bdb"/><stop offset=".55" stop-color="#1e2f7a"/><stop offset="1" stop-color="#0b1235"/></radialGradient>
    <linearGradient id="${rb}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fb3b5d"/><stop offset="1" stop-color="#c8102e"/></linearGradient>
    <linearGradient id="${rg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9f1239"/><stop offset="1" stop-color="#6b0f24"/></linearGradient>
    <linearGradient id="${gd}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b7791f"/><stop offset=".35" stop-color="#fde68a"/><stop offset=".6" stop-color="#facc15"/><stop offset="1" stop-color="#b7791f"/></linearGradient>
  </defs>
  ${ring(false)}
  <circle cx="120" cy="92" r="74" fill="#0b1222"/>
  <circle cx="120" cy="92" r="70" fill="url(#${pl})" stroke="#fff" stroke-width="5"/>
  <path d="M74 52 Q96 32 126 30" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".35"/>
  ${[[86, 48, 1.8], [150, 44, 1.4], [168, 64, 2.2], [78, 132, 1.5], [160, 136, 1.8], [104, 142, 1.2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".8"/>`).join('')}
  <path d="M2 78 L26 78 L26 124 L2 124 L13 101Z" fill="url(#${rg})"/>
  <path d="M238 78 L214 78 L214 124 L238 124 L227 101Z" fill="url(#${rg})"/>
  <path d="M18 70 H222 V116 H18Z" fill="#0b1222" transform="translate(2 4)" opacity=".35"/>
  <path d="M18 68 H222 V114 H18Z" fill="url(#${rb})" stroke="#fff" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M18 114 L26 124 L26 114Z M222 114 L214 124 L214 114Z" fill="#4c0519"/>
  <text x="120" y="105" text-anchor="middle" font-family="Huninn, 'PingFang TC', sans-serif" font-size="40" font-weight="900" fill="#fff" stroke="#7f1d1d" stroke-width="5" paint-order="stroke" stroke-linejoin="round" textLength="150" lengthAdjust="spacingAndGlyphs">灰辰賞</text>
  ${ring(true)}
  <rect x="62" y="166" width="116" height="24" rx="12" fill="#0b1222" stroke="url(#${gd})" stroke-width="2.5"/>
  <text x="120" y="183" text-anchor="middle" font-family="Huninn, 'Arial Rounded MT Bold', sans-serif" font-size="12.5" font-weight="800" fill="#fde68a" textLength="94" lengthAdjust="spacingAndGlyphs">HUICHEN KUJI</text>
  <path d="${starPath(204, 30, 16, 7)}" fill="#facc15" stroke="#92400e" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="${sparklePath(36, 36, 11)}" fill="#fff"/>
  <path d="${sparklePath(222, 158, 7)}" fill="#fde68a"/>`;
}
export function kujiLogoSVG({ cls = 'kuji-logo' } = {}) {
  return wrap('0 0 240 200', kujiMarkInner([nid('kl'), nid('kr'), nid('kd'), nid('kg')]), cls);
}
export const emblemSVG = ({ cls = 'kuji-logo' } = {}) => kujiLogoSVG({ cls });

// ---------------- 宇宙中的灰辰：App 標誌（灰灰變成有光環的星球） ----------------
function appMarkInner(ids, { stars = true } = {}) {
  const [bg, gd, gl] = ids;
  const body = scallop(60, 62, 34, 22, 0.15, 11);
  const ring = (front) => `<path d="${front ? 'M8 70 A52 15 0 0 0 112 70' : 'M8 70 A52 15 0 0 1 112 70'}" transform="rotate(-14 60 70)" fill="none" stroke="url(#${gd})" stroke-width="${front ? 6.5 : 5}" stroke-linecap="round"/>`;
  return `
  <defs>
    <radialGradient id="${bg}" cx=".42" cy=".34" r=".72"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#e2e8f0"/><stop offset="1" stop-color="#a5b4fc"/></radialGradient>
    <linearGradient id="${gd}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f472b6"/><stop offset=".45" stop-color="#fde68a"/><stop offset="1" stop-color="#facc15"/></linearGradient>
    <radialGradient id="${gl}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#a78bfa" stop-opacity=".55"/><stop offset="1" stop-color="#a78bfa" stop-opacity="0"/></radialGradient>
  </defs>
  <circle cx="60" cy="62" r="56" fill="url(#${gl})"/>
  ${ring(false)}
  <path d="${body}" fill="url(#${bg})" stroke="#475569" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M56 28 q-4 -10 2 -14 M61 27 q2 -12 9 -12 M65 29 q8 -6 12 0" stroke="#475569" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <ellipse cx="41" cy="70" rx="6.5" ry="4" fill="#fb7185" opacity=".6"/><ellipse cx="79" cy="70" rx="6.5" ry="4" fill="#fb7185" opacity=".6"/>
  ${face('happy', 60, 59, 12)}
  ${ring(true)}
  ${stars ? `<path d="${starPath(104, 22, 9, 4)}" fill="#fde047" stroke="#a16207" stroke-width="1.6" stroke-linejoin="round"/><path d="${sparklePath(14, 26, 7)}" fill="#fff"/><path d="${sparklePath(108, 104, 5)}" fill="#c4b5fd"/>` : ''}`;
}
export function appMarkSVG({ cls = 'app-mark' } = {}) {
  return wrap('0 0 120 120', appMarkInner([nid('am'), nid('ag'), nid('al')]), cls);
}
export function appLogoSVG({ cls = 'app-logo' } = {}) {
  const t = nid('at');
  return wrap('0 0 262 64', `
  <defs><linearGradient id="${t}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7d1"/><stop offset=".55" stop-color="#fde047"/><stop offset="1" stop-color="#f59e0b"/></linearGradient></defs>
  <g transform="translate(0 0) scale(.54)">${appMarkInner([nid('am'), nid('ag'), nid('al')])}</g>
  <text x="68" y="35" font-family="Huninn, 'PingFang TC', sans-serif" font-size="25" font-weight="900" fill="url(#${t})" stroke="#1e1b4b" stroke-width="1.2" paint-order="stroke" letter-spacing="2" textLength="186" lengthAdjust="spacingAndGlyphs">宇宙中的灰辰</text>
  <text x="69" y="52" font-family="Huninn, 'Arial Rounded MT Bold', sans-serif" font-size="9" fill="#c4b5fd" letter-spacing="2.6" textLength="184" lengthAdjust="spacing">HUICHEN ・ IN THE COSMOS</text>`, cls);
}
// 主畫面圖示（深藍圓角方塊＋星星）
export function appIconSVG(size = 180) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="${size}" height="${size}">
  <defs><radialGradient id="ib" cx=".3" cy=".2" r="1"><stop offset="0" stop-color="#3b2a8c"/><stop offset=".6" stop-color="#151a3d"/><stop offset="1" stop-color="#0b0f1a"/></radialGradient></defs>
  <rect width="120" height="120" fill="url(#ib)"/>
  ${[[18, 18, 1.4], [96, 12, 1], [104, 92, 1.6], [12, 98, 1.2], [70, 108, 1]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".8"/>`).join('')}
  <g transform="translate(6 8) scale(.9)">${appMarkInner(['ia', 'ig', 'il'])}</g></svg>`;
}

// ---------------- 分頁圖示 ----------------
export const ICONS = {
  lobby: `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="8.5" fill="currentColor" opacity=".9"/><ellipse cx="16" cy="16" rx="14" ry="5" fill="none" stroke="currentColor" stroke-width="2.2" transform="rotate(-18 16 16)"/><circle cx="13" cy="13" r="2" fill="#0b0f1a" opacity=".35"/></svg>`,
  ichiban: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 9h24v5a3 3 0 0 0 0 6v5H4v-5a3 3 0 0 0 0-6Z" fill="currentColor"/><path d="M12 9v16" stroke="#0b0f1a" stroke-width="1.8" stroke-dasharray="2.5 2" opacity=".55"/><path d="${starPath(20, 17, 4.6, 2)}" fill="#0b0f1a" opacity=".55"/></svg>`,
  booth: `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="4" width="22" height="25" rx="3.5" fill="currentColor"/><rect x="8" y="9" width="7" height="16" rx="1.5" fill="#0b0f1a" opacity=".55"/><circle cx="21" cy="12.5" r="3.4" fill="#0b0f1a" opacity=".55"/><rect x="18" y="19" width="6" height="2.6" rx="1" fill="#0b0f1a" opacity=".55"/><rect x="8" y="5.5" width="16" height="2" rx="1" fill="#0b0f1a" opacity=".3"/></svg>`,
  oracle: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 12 Q16 1 29 12 L25 12 L16 7 L7 12Z" fill="currentColor"/><rect x="8" y="13" width="16" height="14" rx="1.5" fill="currentColor"/><path d="M13 27v-6h6v6" fill="#0b0f1a" opacity=".55"/><path d="M12 9.5 V5 M16 8 V3 M20 9.5 V5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  story: `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="15" r="11" fill="currentColor"/>${[0, 72, 144, 216, 288].map((a) => `<circle cx="${f(16 + 6 * Math.cos((a - 90) * Math.PI / 180))}" cy="${f(15 + 6 * Math.sin((a - 90) * Math.PI / 180))}" r="2.6" fill="#0b0f1a" opacity=".6"/>`).join('')}<circle cx="16" cy="15" r="2" fill="#0b0f1a" opacity=".6"/><path d="M16 26 Q24 30 30 27" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`,
  coin: `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="12" fill="#eab308" stroke="#a16207" stroke-width="2"/><circle cx="16" cy="16" r="8" fill="none" stroke="#fde68a" stroke-width="1.6"/><path d="${starPath(16, 16.5, 5.2, 2.3)}" fill="#fde68a"/></svg>`,
  gear: `<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M18.6 3h-5.2l-.8 3.6a10 10 0 0 0-2.4 1.4L6.7 6.9 4.1 11.4l2.7 2.5a10 10 0 0 0 0 2.8l-2.7 2.5 2.6 4.5 3.5-1.1a10 10 0 0 0 2.4 1.4l.8 3.6h5.2l.8-3.6a10 10 0 0 0 2.4-1.4l3.5 1.1 2.6-4.5-2.7-2.5a10 10 0 0 0 0-2.8l2.7-2.5-2.6-4.5-3.5 1.1a10 10 0 0 0-2.4-1.4ZM16 11.2a4.8 4.8 0 1 1 0 9.6 4.8 4.8 0 0 1 0-9.6Z"/></svg>`,
};

// ---------------- 大廳建築 ----------------
export function kujiBuildingSVG() {
  const red = nid('kr'), side = nid('ks'), gold = nid('kg');
  return wrap('0 0 220 200', `
  <defs>
    <linearGradient id="${red}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ef4444"/><stop offset="1" stop-color="#b91c1c"/></linearGradient>
    <linearGradient id="${side}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#991b1b"/><stop offset="1" stop-color="#7f1d1d"/></linearGradient>
    <linearGradient id="${gold}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fde047"/><stop offset="1" stop-color="#ca8a04"/></linearGradient>
  </defs>
  <!-- 右側面 -->
  <path d="M168 74 L190 62 L190 168 L168 182Z" fill="url(#${side})"/>
  <!-- 頂面 -->
  <path d="M32 74 L54 62 L190 62 L168 74Z" fill="#fca5a5"/>
  <ellipse cx="110" cy="68" rx="34" ry="5" fill="#1f2937"/>
  <g class="peek">
    <rect x="94" y="46" width="15" height="24" rx="2" fill="#f9a8d4" stroke="#9d174d" stroke-width="1.5" transform="rotate(-14 101 58)"/>
    <rect x="108" y="42" width="15" height="26" rx="2" fill="#fde68a" stroke="#a16207" stroke-width="1.5" transform="rotate(8 115 55)"/>
    <rect x="120" y="48" width="14" height="22" rx="2" fill="#93c5fd" stroke="#1e40af" stroke-width="1.5" transform="rotate(20 127 59)"/>
  </g>
  <!-- 正面 -->
  <rect x="32" y="74" width="136" height="108" fill="url(#${red})"/>
  <path d="M32 74 H168 V80 H32Z" fill="#fff" opacity=".2"/>
  <!-- 頂部招牌 -->
  <path d="M40 74 Q100 30 160 74Z" fill="url(#${red})" stroke="url(#${gold})" stroke-width="4"/>
  <g transform="translate(80 33) scale(.17)">${emblemInner()}</g>
  <text x="100" y="114" text-anchor="middle" font-family="Huninn, sans-serif" font-size="25" fill="#fff" stroke="#7f1d1d" stroke-width="3" paint-order="stroke" letter-spacing="3">灰辰賞</text>
  <text x="100" y="130" text-anchor="middle" font-family="Huninn, sans-serif" font-size="9.5" fill="#fde047" letter-spacing="2.5">HUICHEN KUJI</text>
  <!-- 白色腰帶 -->
  <rect x="32" y="146" width="136" height="36" fill="#fff"/>
  <rect x="44" y="152" width="112" height="22" rx="11" fill="#0b1222"/>
  <text x="100" y="167" text-anchor="middle" font-family="Huninn, sans-serif" font-size="10.5" fill="#fde047" letter-spacing="1">★ 全 22 抽開箱 ★</text>
  <path d="M168 146 L190 134 L190 168 L168 182Z" fill="#e2e8f0"/>
  <rect x="32" y="74" width="136" height="108" fill="none" stroke="#7f1d1d" stroke-width="2"/>
  <path d="${sparklePath(30, 40, 8)}" class="twinkle" fill="#fde047"/>
  <path d="${sparklePath(196, 40, 6)}" class="twinkle d2" fill="#fff"/>`);
}

// 標誌簡化版（給紙盒、大廳建築內嵌用，240×200 座標）
function emblemInner() { return kujiMarkInner([nid('ki'), nid('kj'), nid('kk'), nid('kq')]); }
export function emblemMini(scale = 1) { return `<g transform="scale(${scale})">${emblemInner()}</g>`; }

export function boothBuildingSVG() {
  const body = nid('bb'), sign = nid('bs'), cur = nid('bc');
  return wrap('0 0 220 200', `
  <defs>
    <linearGradient id="${body}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f8fafc"/><stop offset=".55" stop-color="#cbd5e1"/><stop offset="1" stop-color="#94a3b8"/></linearGradient>
    <linearGradient id="${sign}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f472b6"/><stop offset=".5" stop-color="#a78bfa"/><stop offset="1" stop-color="#38bdf8"/></linearGradient>
    <linearGradient id="${cur}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3b0764"/><stop offset=".5" stop-color="#6d28d9"/><stop offset="1" stop-color="#3b0764"/></linearGradient>
  </defs>
  <rect x="40" y="14" width="140" height="172" rx="14" fill="url(#${body})" stroke="#475569" stroke-width="3"/>
  <rect x="48" y="22" width="124" height="30" rx="8" fill="#0f172a"/>
  <rect x="51" y="25" width="118" height="24" rx="6" fill="url(#${sign})" stroke="#fff" stroke-width="2"/>
  <text x="110" y="42" text-anchor="middle" font-family="Huninn, 'Arial Rounded MT Bold', sans-serif" font-size="14" font-weight="900" fill="#fff" textLength="104" lengthAdjust="spacingAndGlyphs">PHOTO BOOTH</text>
  ${[...Array(9)].map((_, i) => `<circle class="bulb b${i % 2}" cx="${56 + i * 13.5}" cy="19" r="2.4" fill="#fde047"/>`).join('')}
  <!-- 布簾 -->
  <rect x="50" y="60" width="62" height="114" rx="4" fill="url(#${cur})" stroke="#1e1b4b" stroke-width="2"/>
  ${[58, 67, 76, 85, 94, 103].map((x) => `<path d="M${x} 62 Q${x + 3} 118 ${x} 172" stroke="#a78bfa" stroke-width="2" fill="none" opacity=".55"/>`).join('')}
  <path d="M50 110 Q80 122 112 104" stroke="#f472b6" stroke-width="5" fill="none" stroke-linecap="round"/>
  <circle cx="104" cy="106" r="4.5" fill="#f9a8d4" stroke="#9d174d" stroke-width="1.5"/>
  <!-- 控制面板 -->
  <rect x="120" y="60" width="52" height="40" rx="8" fill="#1e293b" stroke="#0f172a" stroke-width="2"/>
  <circle cx="146" cy="80" r="13" fill="#0ea5e9" stroke="#bae6fd" stroke-width="3"/>
  <circle cx="146" cy="80" r="6.5" fill="#ec4899" class="lens"/>
  <circle cx="142" cy="76" r="2.2" fill="#fff" opacity=".9"/>
  <rect x="124" y="108" width="44" height="18" rx="5" fill="#334155"/>
  <rect x="140" y="114" width="12" height="6" rx="2" fill="#fde047"/>
  <text x="146" y="135" text-anchor="middle" font-size="6.5" fill="#475569" font-family="sans-serif">COIN</text>
  <!-- 取件口與拍貼 -->
  <rect x="124" y="146" width="44" height="10" rx="3" fill="#0f172a"/>
  <g class="strip-out">
    <rect x="135" y="150" width="22" height="40" rx="1.5" fill="#fff" stroke="#cbd5e1"/>
    <rect x="138" y="153" width="16" height="9" fill="#f472b6"/><rect x="138" y="164" width="16" height="9" fill="#38bdf8"/><rect x="138" y="175" width="16" height="9" fill="#fde047"/>
  </g>
  <path d="${sparklePath(30, 50, 7)}" class="twinkle" fill="#f9a8d4"/>
  <path d="${sparklePath(194, 120, 6)}" class="twinkle d2" fill="#bae6fd"/>`);
}

export function templeBuildingSVG() {
  const roof = nid('tr'), wall = nid('tw'), glow = nid('tg');
  return wrap('0 0 220 200', `
  <defs>
    <linearGradient id="${roof}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ef4444"/><stop offset="1" stop-color="#991b1b"/></linearGradient>
    <linearGradient id="${wall}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b91c1c"/><stop offset="1" stop-color="#7f1d1d"/></linearGradient>
    <radialGradient id="${glow}" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#fde68a"/><stop offset=".6" stop-color="#f59e0b" stop-opacity=".55"/><stop offset="1" stop-color="#7c2d12" stop-opacity="0"/></radialGradient>
  </defs>
  <circle cx="110" cy="18" r="6" fill="#fde047" stroke="#a16207" stroke-width="2"/>
  <path d="M110 24 V30" stroke="#a16207" stroke-width="3"/>
  <!-- 屋頂 -->
  <path d="M12 74 Q40 66 58 50 Q84 30 110 30 Q136 30 162 50 Q180 66 208 74 Q190 80 172 76 L48 76 Q30 80 12 74Z" fill="url(#${roof})" stroke="#7f1d1d" stroke-width="2.5"/>
  <path d="M20 72 Q44 66 60 54 Q86 36 110 36 Q134 36 160 54 Q176 66 200 72" stroke="#fde047" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  ${[60, 76, 92, 108, 124, 140, 156].map((x) => `<path d="M${x} ${52 - Math.max(0, 16 - Math.abs(x - 110) / 3.5)} L${x} 74" stroke="#7f1d1d" stroke-width="1.5" opacity=".55"/>`).join('')}
  <!-- 牆與柱 -->
  <rect x="44" y="76" width="132" height="94" fill="url(#${wall})"/>
  <rect x="44" y="76" width="12" height="94" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.5"/>
  <rect x="164" y="76" width="12" height="94" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.5"/>
  <rect x="44" y="76" width="132" height="8" fill="#fde047" opacity=".9"/>
  <!-- 匾額 -->
  <rect x="78" y="86" width="64" height="20" rx="3" fill="#7f1d1d" stroke="#fde047" stroke-width="2.5"/>
  <text x="110" y="100.5" text-anchor="middle" font-family="Huninn, serif" font-size="11" fill="#fde047" letter-spacing="2">星際靈籤</text>
  <!-- 門與發光籤筒 -->
  <path d="M84 170 V124 Q110 108 136 124 V170Z" fill="#451a03"/>
  <ellipse cx="110" cy="146" rx="30" ry="26" fill="url(#${glow})" class="glowpulse"/>
  <g>
    ${[96, 101, 106, 111, 116, 121].map((x, i) => `<rect x="${x}" y="${128 - (i % 3) * 3}" width="3.4" height="22" rx="1.5" fill="#fef3c7"/><rect x="${x}" y="${128 - (i % 3) * 3}" width="3.4" height="5" rx="1.5" fill="#dc2626"/>`).join('')}
    <path d="M94 142 H128 L125 166 H97Z" fill="#a16207" stroke="#713f12" stroke-width="1.5"/>
    <rect x="94" y="145" width="34" height="3" fill="#fde047"/><rect x="96" y="160" width="30" height="3" fill="#fde047"/>
  </g>
  <!-- 燈籠 -->
  <g class="lantern l">${lanternG(30, 86)}</g>
  <g class="lantern r">${lanternG(190, 86)}</g>
  <!-- 台階 -->
  <rect x="36" y="170" width="148" height="10" rx="2" fill="#cbd5e1"/>
  <rect x="28" y="180" width="164" height="10" rx="2" fill="#94a3b8"/>`);
}
function lanternG(x, y) {
  return `<line x1="${x}" y1="${y - 12}" x2="${x}" y2="${y}" stroke="#fde047" stroke-width="1.6"/>
  <rect x="${x - 6}" y="${y - 1}" width="12" height="4" rx="1.5" fill="#fde047"/>
  <ellipse cx="${x}" cy="${y + 15}" rx="12" ry="13" fill="#ef4444" stroke="#991b1b" stroke-width="1.5"/>
  <path d="M${x - 6} ${y + 4} Q${x - 9} ${y + 15} ${x - 6} ${y + 26} M${x + 6} ${y + 4} Q${x + 9} ${y + 15} ${x + 6} ${y + 26}" stroke="#991b1b" stroke-width="1.2" fill="none" opacity=".7"/>
  <rect x="${x - 6}" y="${y + 26}" width="12" height="4" rx="1.5" fill="#fde047"/>
  <path d="M${x} ${y + 30} v8 M${x - 3} ${y + 30} v6 M${x + 3} ${y + 30} v6" stroke="#fde047" stroke-width="1.5"/>
  <ellipse cx="${x - 3}" cy="${y + 11}" rx="3" ry="5" fill="#fff" opacity=".35"/>`;
}

export function archiveBuildingSVG() {
  const gold = nid('ag');
  const holes = [0, 72, 144, 216, 288].map((a) => {
    const r = (a - 90) * Math.PI / 180;
    return `<circle cx="${f(110 + 31 * Math.cos(r))}" cy="${f(76 + 31 * Math.sin(r))}" r="12" fill="#0b1222" stroke="#fde047" stroke-width="3"/>`;
  }).join('');
  return wrap('0 0 220 200', `
  <defs><radialGradient id="${gold}" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fef08a"/><stop offset="1" stop-color="#d97706"/></radialGradient></defs>
  <!-- 底片底座 -->
  <path d="M26 150 Q110 128 194 150 L188 182 Q110 162 32 182Z" fill="#0f172a" stroke="#38bdf8" stroke-width="3" stroke-linejoin="round"/>
  ${[0, 1, 2, 3, 4].map((i) => { const x = 44 + i * 28; const y = 150 + Math.abs(i - 2) * 3 - 6; return `<rect x="${x}" y="${y + 6}" width="22" height="14" rx="2" fill="#fef3c7" transform="rotate(${(i - 2) * 4} ${x + 11} ${y + 13})"/>`; }).join('')}
  ${[...Array(10)].map((_, i) => `<rect x="${36 + i * 15}" y="${147 + Math.abs(i - 4.5) * 1.3 - 6}" width="5" height="3" rx="1" fill="#38bdf8" opacity=".8"/>`).join('')}
  <!-- 支架 -->
  <path d="M96 116 L86 148 H134 L124 116Z" fill="#334155" stroke="#0f172a" stroke-width="2"/>
  <!-- 膠卷盤 -->
  <g class="reel">
    <circle cx="110" cy="76" r="56" fill="#e2e8f0" stroke="#0f172a" stroke-width="3"/>
    <circle cx="110" cy="76" r="50" fill="#1e293b" stroke="#38bdf8" stroke-width="3"/>
    <circle cx="110" cy="76" r="44" fill="none" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="4 5" opacity=".7"/>
    ${holes}
  </g>
  <circle cx="110" cy="76" r="15" fill="url(#${gold})" stroke="#92400e" stroke-width="2.5"/>
  <text x="110" y="80.5" text-anchor="middle" font-family="Huninn, sans-serif" font-size="12.5" font-weight="900" fill="#0b1222">404</text>
  <path d="${sparklePath(24, 34, 7)}" class="twinkle" fill="#bae6fd"/>
  <path d="${sparklePath(196, 100, 6)}" class="twinkle d2" fill="#fff"/>`);
}

// 鵪鶉星座彩蛋用的小鳥
export function quailSVG() {
  return wrap('0 0 40 30', `<ellipse cx="20" cy="17" rx="13" ry="9" fill="#a16207"/><circle cx="29" cy="11" r="6" fill="#ca8a04"/><circle cx="31" cy="10" r="1.2" fill="#111"/><path d="M35 11 l4 1 l-4 1Z" fill="#f59e0b"/><path d="M10 15 q4 -3 8 0 q4 -3 8 0" stroke="#fde68a" stroke-width="1.5" fill="none"/><path d="M28 6 q2 -4 5 -3" stroke="#713f12" stroke-width="1.5" fill="none"/>`);
}

// ---------------- 貼紙（拍貼框、海報、籤紙共用） ----------------
export const STICKERS = {
  star: (c = '#fde047', s = '#a16207') => wrap('0 0 100 100', `<path d="${starPath(50, 54, 44, 20)}" fill="${c}" stroke="${s}" stroke-width="5" stroke-linejoin="round"/><path d="M36 40 Q42 32 50 30" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>`),
  heart: (c = '#f472b6', s = '#9d174d') => wrap('0 0 100 100', `<path d="${heartPath(50, 50, 30)}" fill="${c}" stroke="${s}" stroke-width="5" stroke-linejoin="round"/><path d="M33 36 Q37 30 44 30" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".75"/>`),
  sparkle: (c = '#fff') => wrap('0 0 100 100', `<path d="${sparklePath(50, 50, 46)}" fill="${c}"/>`),
  bow: (c = '#f472b6', s = '#9d174d') => wrap('0 0 100 100', `<path d="M50 50 L14 28 Q6 50 14 72Z" fill="${c}" stroke="${s}" stroke-width="5" stroke-linejoin="round"/><path d="M50 50 L86 28 Q94 50 86 72Z" fill="${c}" stroke="${s}" stroke-width="5" stroke-linejoin="round"/><path d="M44 54 L34 88 L44 82 L50 92 L54 56Z" fill="${c}" stroke="${s}" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="50" r="10" fill="${c}" stroke="${s}" stroke-width="5"/>`),
  cloud: (c = '#fff', s = '#94a3b8') => wrap('0 0 120 80', `<path d="M24 66 Q6 66 8 50 Q10 36 26 38 Q28 16 50 16 Q66 16 72 30 Q80 22 92 28 Q104 34 100 46 Q114 48 112 60 Q110 68 98 66Z" fill="${c}" stroke="${s}" stroke-width="4" stroke-linejoin="round"/>`),
  moon: (c = '#fde68a', s = '#a16207') => wrap('0 0 100 100', `<path d="M64 10 A40 40 0 1 0 88 74 A32 32 0 1 1 64 10Z" fill="${c}" stroke="${s}" stroke-width="5" stroke-linejoin="round"/>`),
  planet: () => wrap('0 0 120 100', `<circle cx="60" cy="50" r="30" fill="#a78bfa" stroke="#5b21b6" stroke-width="4"/><ellipse cx="60" cy="52" rx="54" ry="14" fill="none" stroke="#fde047" stroke-width="5" transform="rotate(-14 60 52)"/><circle cx="50" cy="40" r="6" fill="#c4b5fd"/>`),
  ghost: () => wrap('0 0 100 110', `<path d="M18 100 V46 Q18 12 50 12 Q82 12 82 46 V100 L71 90 L60 100 L50 90 L40 100 L29 90Z" fill="#fff" stroke="#334155" stroke-width="5" stroke-linejoin="round"/><ellipse cx="39" cy="48" rx="5" ry="7" fill="#1f2937"/><ellipse cx="61" cy="48" rx="5" ry="7" fill="#1f2937"/><ellipse cx="32" cy="60" rx="6" ry="3.5" fill="#fb7185" opacity=".6"/><ellipse cx="68" cy="60" rx="6" ry="3.5" fill="#fb7185" opacity=".6"/>`),
  strawberry: () => wrap('0 0 100 110', `<path d="M50 104 Q14 78 16 48 Q18 28 50 30 Q82 28 84 48 Q86 78 50 104Z" fill="#ef4444" stroke="#991b1b" stroke-width="5" stroke-linejoin="round"/>${[[34, 52], [50, 48], [66, 52], [40, 68], [60, 68], [50, 84]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="3.6" fill="#fef08a"/>`).join('')}<path d="M50 32 L34 18 L46 24 L50 10 L54 24 L66 18Z" fill="#22c55e" stroke="#15803d" stroke-width="4" stroke-linejoin="round"/>`),
  egg: () => wrap('0 0 90 110', `<path d="M45 8 C72 8 84 52 82 70 C80 92 64 104 45 104 C26 104 10 92 8 70 C6 52 18 8 45 8Z" fill="#fef3c7" stroke="#a16207" stroke-width="5"/>${[[30, 40, 6], [56, 34, 4], [60, 62, 7], [34, 72, 5], [48, 88, 4], [24, 58, 3]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.8}" fill="#78350f" opacity=".75"/>`).join('')}`),
  tissue: () => wrap('0 0 120 90', `<rect x="10" y="26" width="100" height="56" rx="12" fill="#93c5fd" stroke="#1e40af" stroke-width="5"/><path d="M38 28 Q60 8 82 28" fill="#fff" stroke="#94a3b8" stroke-width="4"/><ellipse cx="60" cy="30" rx="24" ry="5" fill="#1e3a8a" opacity=".35"/><path d="M24 50 h18 M24 62 h30" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`),
  drink: () => wrap('0 0 90 120', `<path d="M14 30 H76 L68 112 H22Z" fill="#bbf7d0" stroke="#15803d" stroke-width="5" stroke-linejoin="round"/><path d="M18 62 H72 L68 112 H22Z" fill="#fde047" opacity=".85"/><rect x="10" y="22" width="70" height="12" rx="5" fill="#fff" stroke="#15803d" stroke-width="5"/><path d="M54 22 L64 2" stroke="#ec4899" stroke-width="7" stroke-linecap="round"/>${[[32, 92], [46, 100], [56, 88], [38, 104]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#422006"/>`).join('')}`),
  candy: () => wrap('0 0 70 120', `<path d="M24 112 V44 Q24 14 46 14 Q62 14 62 34" fill="none" stroke="#7f1d1d" stroke-width="20" stroke-linecap="round"/><path d="M24 112 V44 Q24 14 46 14 Q62 14 62 34" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round"/><path d="M24 112 V44 Q24 14 46 14 Q62 14 62 34" fill="none" stroke="#ef4444" stroke-width="14" stroke-linecap="butt" stroke-dasharray="10 10"/>`),
  holly: () => wrap('0 0 120 90', `<path d="M58 44 Q40 20 14 26 Q20 34 16 40 Q26 42 26 50 Q40 46 58 44Z" fill="#16a34a" stroke="#14532d" stroke-width="4" stroke-linejoin="round"/><path d="M62 44 Q80 20 106 26 Q100 34 104 40 Q94 42 94 50 Q80 46 62 44Z" fill="#22c55e" stroke="#14532d" stroke-width="4" stroke-linejoin="round"/><circle cx="52" cy="54" r="10" fill="#dc2626" stroke="#7f1d1d" stroke-width="4"/><circle cx="68" cy="54" r="10" fill="#ef4444" stroke="#7f1d1d" stroke-width="4"/><circle cx="60" cy="68" r="10" fill="#dc2626" stroke="#7f1d1d" stroke-width="4"/>`),
  snowman: () => wrap('0 0 100 130', `<circle cx="50" cy="92" r="32" fill="#fff" stroke="#94a3b8" stroke-width="5"/><circle cx="50" cy="44" r="24" fill="#fff" stroke="#94a3b8" stroke-width="5"/><circle cx="42" cy="40" r="3.4" fill="#1f2937"/><circle cx="58" cy="40" r="3.4" fill="#1f2937"/><path d="M50 46 L64 50 L50 52Z" fill="#f97316"/><path d="M28 62 Q50 72 72 62 L72 70 Q50 80 28 70Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="3"/><rect x="30" y="10" width="40" height="8" rx="3" fill="#1f2937"/><rect x="38" y="-6" width="24" height="18" rx="3" fill="#1f2937"/><circle cx="50" cy="86" r="3.4" fill="#1f2937"/><circle cx="50" cy="100" r="3.4" fill="#1f2937"/>`),
  tree: () => wrap('0 0 100 130', `<rect x="42" y="104" width="16" height="20" fill="#92400e"/><path d="M50 8 L86 60 H68 L94 96 H6 L32 60 H14Z" fill="#16a34a" stroke="#14532d" stroke-width="5" stroke-linejoin="round"/><path d="${starPath(50, 12, 12, 5)}" fill="#fde047" stroke="#a16207" stroke-width="3"/>${[[36, 56, '#ef4444'], [62, 70, '#fde047'], [44, 84, '#60a5fa'], [70, 88, '#ef4444'], [30, 90, '#fde047']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="5" fill="${c}"/>`).join('')}`),
  gift: (c = '#ef4444', r = '#fde047') => wrap('0 0 100 100', `<rect x="12" y="40" width="76" height="52" rx="5" fill="${c}" stroke="#7f1d1d" stroke-width="5"/><rect x="8" y="28" width="84" height="18" rx="5" fill="${c}" stroke="#7f1d1d" stroke-width="5"/><rect x="44" y="28" width="12" height="64" fill="${r}"/><path d="M50 28 Q30 6 24 22 Q22 30 50 28 Q78 30 76 22 Q70 6 50 28Z" fill="${r}" stroke="#a16207" stroke-width="4"/>`),
  snowflake: (c = '#e0f2fe') => wrap('0 0 100 100', `<g stroke="${c}" stroke-width="7" stroke-linecap="round" fill="none">${[0, 60, 120].map((a) => `<g transform="rotate(${a} 50 50)"><path d="M50 8 V92"/><path d="M50 22 l-10 -10 M50 22 l10 -10 M50 78 l-10 10 M50 78 l10 10"/></g>`).join('')}</g>`),
  bell: () => wrap('0 0 100 100', `<path d="M50 14 Q74 14 76 46 Q78 66 88 74 H12 Q22 66 24 46 Q26 14 50 14Z" fill="#fde047" stroke="#a16207" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="82" r="8" fill="#ca8a04"/><path d="M36 30 Q40 22 48 22" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M40 10 Q50 0 60 10" stroke="#dc2626" stroke-width="6" fill="none"/>`),
  ornament: (c = '#38bdf8') => wrap('0 0 100 110', `<rect x="40" y="6" width="20" height="14" rx="3" fill="#fde047" stroke="#a16207" stroke-width="4"/><circle cx="50" cy="62" r="40" fill="${c}" stroke="#0f172a" stroke-width="5"/><path d="M14 56 Q50 74 86 56" stroke="#fff" stroke-width="6" fill="none" opacity=".75"/><circle cx="36" cy="44" r="8" fill="#fff" opacity=".6"/>`),
  mitten: () => wrap('0 0 100 120', `<path d="M30 100 V44 Q30 14 56 14 Q80 14 80 44 V100Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="5"/><path d="M30 60 Q8 52 14 34 Q22 22 32 40" fill="#dc2626" stroke="#7f1d1d" stroke-width="5"/><rect x="24" y="92" width="62" height="20" rx="8" fill="#fff" stroke="#cbd5e1" stroke-width="4"/>`),
  // v7.1 拍貼模板新增（Y2K／文青／可愛／夢幻）
  butterfly: (a = '#f9a8d4', b = '#c4b5fd', st = '#6d28d9') => wrap('0 0 120 100', `<path d="M60 50 C40 4 2 8 10 40 C14 58 40 58 60 50Z" fill="${a}" stroke="${st}" stroke-width="4" stroke-linejoin="round"/><path d="M60 50 C80 4 118 8 110 40 C106 58 80 58 60 50Z" fill="${a}" stroke="${st}" stroke-width="4" stroke-linejoin="round"/><path d="M60 52 C42 60 20 80 32 91 C46 99 56 74 60 52Z" fill="${b}" stroke="${st}" stroke-width="4" stroke-linejoin="round"/><path d="M60 52 C78 60 100 80 88 91 C74 99 64 74 60 52Z" fill="${b}" stroke="${st}" stroke-width="4" stroke-linejoin="round"/><path d="M60 30 V84" stroke="${st}" stroke-width="5" stroke-linecap="round"/><path d="M60 30 Q52 14 44 12 M60 30 Q68 14 76 12" stroke="${st}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="30" cy="32" r="6" fill="#fff" opacity=".75"/><circle cx="90" cy="32" r="6" fill="#fff" opacity=".75"/><circle cx="40" cy="74" r="3.5" fill="#fff" opacity=".7"/><circle cx="80" cy="74" r="3.5" fill="#fff" opacity=".7"/>`),
  smiley: (c = '#fde047') => wrap('0 0 100 100', `<circle cx="50" cy="50" r="42" fill="${c}" stroke="#1f2937" stroke-width="5"/><ellipse cx="36" cy="40" rx="5" ry="8.5" fill="#1f2937"/><ellipse cx="64" cy="40" rx="5" ry="8.5" fill="#1f2937"/><path d="M27 57 Q50 84 73 57" stroke="#1f2937" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M26 30 Q32 20 42 18" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>`),
  cherry: () => wrap('0 0 100 110', `<path d="M36 70 Q44 30 70 12 M66 76 Q62 40 70 12" stroke="#15803d" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M70 12 Q88 6 94 20 Q80 24 70 12Z" fill="#22c55e" stroke="#15803d" stroke-width="3" stroke-linejoin="round"/><circle cx="34" cy="78" r="20" fill="#ef4444" stroke="#991b1b" stroke-width="4"/><circle cx="68" cy="84" r="20" fill="#dc2626" stroke="#991b1b" stroke-width="4"/><circle cx="27" cy="71" r="5" fill="#fff" opacity=".75"/><circle cx="61" cy="77" r="5" fill="#fff" opacity=".75"/>`),
  shell: (c = '#fbcfe8', st = '#be185d') => wrap('0 0 110 100', `<path d="M55 88 L10 46 Q28 6 55 6 Q82 6 100 46Z" fill="${c}" stroke="${st}" stroke-width="5" stroke-linejoin="round"/>${[[22, 40], [36, 22], [55, 12], [74, 22], [88, 40]].map(([x, y]) => `<path d="M55 84 L${x} ${y}" stroke="${st}" stroke-width="3" opacity=".6" stroke-linecap="round"/>`).join('')}<path d="M40 88 H70 L64 97 H46Z" fill="${c}" stroke="${st}" stroke-width="4" stroke-linejoin="round"/>`),
  pixelHeart: (c = '#f472b6') => wrap('0 0 70 70', ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'].map((row, y) => row.split('').map((ch, x) => (ch === 'X' ? `<rect x="${x * 10}" y="${y * 10}" width="10.4" height="10.4" fill="${x === 1 && y === 1 ? '#fff' : c}"/>` : '')).join('')).join('')),
  cursor: () => wrap('0 0 70 100', `<path d="M8 6 L8 80 L26 64 L38 92 L52 86 L40 58 L64 58Z" fill="#fff" stroke="#111827" stroke-width="5" stroke-linejoin="round"/>`),
  folder: (c = '#fde68a') => wrap('0 0 110 90', `<path d="M8 20 Q8 12 16 12 H42 L50 22 H94 Q102 22 102 30 V76 Q102 84 94 84 H16 Q8 84 8 76Z" fill="${c}" stroke="#a16207" stroke-width="5" stroke-linejoin="round"/><path d="M8 36 H102" stroke="#a16207" stroke-width="4"/>`),
  flower: (c = '#fda4af', mid = '#fde047', st = '#9f1239') => wrap('0 0 100 100', `${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="50" cy="26" rx="15" ry="22" fill="${c}" stroke="${st}" stroke-width="3.5" transform="rotate(${a} 50 50)"/>`).join('')}<circle cx="50" cy="50" r="13" fill="${mid}" stroke="${st}" stroke-width="3.5"/>`),
  leaf: (c = '#86efac', st = '#166534') => wrap('0 0 60 110', `<path d="M30 104 Q28 60 30 8" stroke="${st}" stroke-width="3" fill="none" stroke-linecap="round"/>${[22, 40, 58, 76].map((y, i) => `<path d="M30 ${y + 10} Q${i % 2 ? 54 : 6} ${y} ${i % 2 ? 50 : 10} ${y - 10} Q${i % 2 ? 36 : 24} ${y - 2} 30 ${y + 10}Z" fill="${c}" stroke="${st}" stroke-width="2.5" stroke-linejoin="round"/>`).join('')}`),
  pearl: () => wrap('0 0 40 40', `<defs><radialGradient id="pr" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#f5e9ff"/><stop offset="1" stop-color="#c7b9e8"/></radialGradient></defs><circle cx="20" cy="20" r="17" fill="url(#pr)" stroke="#a78bfa" stroke-width="1.5"/>`),
  flame: (c = '#fb7185', c2 = '#fde047') => wrap('0 0 80 110', `<path d="M40 104 C12 104 4 80 12 60 C18 46 26 44 24 26 C40 34 44 46 42 56 C50 46 52 32 50 10 C72 30 78 58 70 80 C64 96 54 104 40 104Z" fill="${c}" stroke="#9f1239" stroke-width="4" stroke-linejoin="round"/><path d="M40 98 C26 98 22 84 28 74 C32 68 36 66 36 58 C46 66 50 74 46 84 C52 80 54 74 54 70 C62 82 56 98 40 98Z" fill="${c2}"/>`),
  phone: (c = '#f9a8d4') => wrap('0 0 70 120', `<rect x="10" y="8" width="50" height="104" rx="12" fill="${c}" stroke="#831843" stroke-width="4"/><rect x="18" y="18" width="34" height="38" rx="4" fill="#bae6fd" stroke="#831843" stroke-width="3"/><path d="M18 64 H52" stroke="#831843" stroke-width="3"/>${[0, 1, 2].map((r) => [0, 1, 2].map((c2) => `<rect x="${20 + c2 * 11}" y="${72 + r * 11}" width="8" height="7" rx="2" fill="#fff" stroke="#831843" stroke-width="1.5"/>`).join('')).join('')}<rect x="50" y="0" width="5" height="16" rx="2" fill="#831843"/><path d="M28 34 h14" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`),
};

// 箭頭、對話框（海報與拍貼用）
export function bubbleSVG(fill = '#fff', stroke = '#1f2937') {
  return wrap('0 0 140 90', `<path d="M20 10 H120 Q132 10 132 22 V58 Q132 70 120 70 H52 L30 86 L36 70 H20 Q8 70 8 58 V22 Q8 10 20 10Z" fill="${fill}" stroke="${stroke}" stroke-width="5" stroke-linejoin="round"/>`);
}
export function badgeSVG(fill = '#fde047', stroke = '#a16207') {
  return wrap('0 0 100 100', `<path d="${scallop(50, 50, 40, 16, 0.12, 3)}" fill="${fill}" stroke="${stroke}" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="50" r="30" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="5 5"/>`);
}

// SVG 字串轉成 Image（給 canvas 用）；同一張只轉一次
const imgCache = new Map();
export function svgImage(key, svg) {
  if (imgCache.has(key)) return imgCache.get(key);
  // Safari／Firefox 要有 width、height 才畫得進 canvas
  const vb = svg.match(/viewBox="([\d.\-]+) ([\d.\-]+) ([\d.]+) ([\d.]+)"/);
  if (vb && !/<svg[^>]*\swidth=/.test(svg.slice(0, 300))) svg = svg.replace('<svg ', `<svg width="${Math.round(vb[3] * 4)}" height="${Math.round(vb[4] * 4)}" `);
  const p = new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
  imgCache.set(key, p);
  return p;
}
