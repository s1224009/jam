// Y2K 拍貼機插畫：外觀（招牌、布簾入口、側邊投幣面板、出口）、簾子上的印花、簾子後的內部、出相片的出口特寫。
// 互動的部分（簾子、液晶字、投幣口、相片）由 booth.js 疊在這些圖上，位置用同一套座標換算成百分比。
import { dustSVG, penguinSVG, starPath, sparklePath, heartPath, seeded } from './art.js';

const f = (n) => Math.round(n * 10) / 10;
const FONT = `font-family="Huninn, 'Arial Rounded MT Bold', 'PingFang TC', sans-serif"`;
function inl(svg, x, y, w, h) { return svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" `); }

// 外觀座標（viewBox 360×560），booth.js 用來擺疊加元件
export const MACHINE = {
  W: 360, H: 560,
  curtain: { x: 34, y: 118, w: 192, h: 342 },
  inside: { x: 34, y: 116, w: 192, h: 352 },
  lcd: { x: 248, y: 122, w: 78, h: 46 },
  coin: { x: 254, y: 204, w: 66, h: 70 },
  slot: { x: 287, y: 232 },
};
export const BAY = { W: 360, H: 480, lcd: { x: 40, y: 36, w: 280, h: 56 }, slotY: 132, trayBottom: 462 };

function chromeDefs(p) {
  return `
  <linearGradient id="${p}ch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".2" stop-color="#e2e8f0"/><stop offset=".46" stop-color="#8b9ab0"/><stop offset=".56" stop-color="#cfd8e3"/><stop offset=".8" stop-color="#ffffff"/><stop offset="1" stop-color="#9aa8bc"/></linearGradient>
  <linearGradient id="${p}cv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8b9ab0"/><stop offset=".18" stop-color="#ffffff"/><stop offset=".42" stop-color="#cbd5e1"/><stop offset=".7" stop-color="#f8fafc"/><stop offset="1" stop-color="#8b9ab0"/></linearGradient>
  <linearGradient id="${p}ho" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc6ec"/><stop offset=".25" stop-color="#e2c6ff"/><stop offset=".5" stop-color="#bfe4ff"/><stop offset=".75" stop-color="#c8ffe8"/><stop offset="1" stop-color="#fff0bd"/></linearGradient>
  <linearGradient id="${p}tx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".42" stop-color="#eef2f7"/><stop offset=".52" stop-color="#8b9ab0"/><stop offset=".66" stop-color="#dfe6ee"/><stop offset="1" stop-color="#ffffff"/></linearGradient>`;
}

export function machineSVG() {
  const p = 'mc';
  const bulbs = (y) => [...Array(16)].map((_, i) => `<circle class="bulb b${i % 2}" cx="${f(34 + i * 19.4)}" cy="${y}" r="3.2" fill="#fef9c3" stroke="#eab308" stroke-width="1"/>`).join('');
  const grille = []; for (let y = 398; y <= 416; y += 6) for (let x = 262; x <= 312; x += 6) grille.push(`<circle cx="${x}" cy="${y}" r="1.7" fill="#7c8aa3"/>`);
  const sample = (x, y, r, cols) => `<g transform="rotate(${r} ${x + 11} ${y + 36})"><rect x="${x}" y="${y}" width="22" height="72" rx="1.5" fill="#fff" stroke="#e5e7eb"/>${cols.map((c, i) => `<rect x="${x + 2.5}" y="${y + 3 + i * 23}" width="17" height="20" fill="${c}"/>`).join('')}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 560" aria-hidden="true">
  <defs>${chromeDefs(p)}
    <linearGradient id="${p}bd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#efe4ff"/><stop offset=".45" stop-color="#fdf8ff"/><stop offset="1" stop-color="#e4d6ff"/></linearGradient>
    <linearGradient id="${p}sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff86cf"/><stop offset=".55" stop-color="#d48bff"/><stop offset="1" stop-color="#9b7bff"/></linearGradient>
    <linearGradient id="${p}pn" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e3dcff"/><stop offset=".5" stop-color="#fbf8ff"/><stop offset="1" stop-color="#d9cffd"/></linearGradient>
    <radialGradient id="${p}sh" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <clipPath id="${p}bc"><rect x="18" y="96" width="324" height="408" rx="16"/></clipPath>
  </defs>
  <ellipse cx="180" cy="546" rx="178" ry="14" fill="url(#${p}sh)"/>
  <!-- 底座 -->
  <rect x="12" y="496" width="336" height="46" rx="10" fill="url(#${p}ch)" stroke="#64748b" stroke-width="2"/>
  <rect x="24" y="511" width="312" height="15" rx="7.5" fill="url(#${p}ho)" stroke="#fff" stroke-width="1.5"/>
  <text x="180" y="522.5" text-anchor="middle" ${FONT} font-size="8.5" fill="#5b21b6" letter-spacing="3">♡ HUICHEN PURI ♡ SINCE 2023 ♡</text>
  <!-- 機身 -->
  <rect x="18" y="96" width="324" height="408" rx="16" fill="url(#${p}bd)" stroke="#a5b4c8" stroke-width="2.5"/>
  <g clip-path="url(#${p}bc)" opacity=".5"><path d="M18 330 L342 150 L342 186 L18 366Z" fill="#fff"/><path d="M18 420 L342 240 L342 252 L18 432Z" fill="#fff"/></g>
  <!-- 頂蓋 -->
  <rect x="8" y="86" width="344" height="18" rx="9" fill="url(#${p}ch)" stroke="#64748b" stroke-width="1.5"/>
  <!-- 招牌 -->
  <rect x="12" y="4" width="336" height="88" rx="28" fill="url(#${p}ch)" stroke="#64748b" stroke-width="2"/>
  <rect x="22" y="14" width="316" height="68" rx="21" fill="url(#${p}sg)"/>
  <rect x="28" y="17" width="304" height="26" rx="13" fill="#fff" opacity=".22"/>
  ${bulbs(10)}${bulbs(86)}
  <text x="180" y="58" text-anchor="middle" ${FONT} font-size="33" font-weight="900" fill="#4c1d95" stroke="#4c1d95" stroke-width="7" stroke-linejoin="round" letter-spacing="5">灰辰拍貼</text>
  <text x="180" y="58" text-anchor="middle" ${FONT} font-size="33" font-weight="900" fill="url(#${p}tx)" letter-spacing="5">灰辰拍貼</text>
  <text x="180" y="75" text-anchor="middle" ${FONT} font-size="9.5" font-weight="800" fill="#fff" letter-spacing="3.5">HUICHEN ♡ PURI ★ Y2K</text>
  <path d="${sparklePath(44, 44, 10)}" fill="#fff"/><path d="${sparklePath(318, 40, 8)}" fill="#fef9c3"/><path d="${starPath(300, 66, 6, 2.6)}" fill="#fde047"/>
  <!-- 入口：門框＋暗色內部（簾子由網頁疊上去） -->
  <rect x="28" y="110" width="204" height="368" rx="12" fill="#120a24" stroke="url(#${p}cv)" stroke-width="7"/>
  <rect x="22" y="107" width="216" height="10" rx="5" fill="url(#${p}ch)" stroke="#64748b" stroke-width="1.2"/>
  <circle cx="22" cy="112" r="6.5" fill="url(#${p}ch)" stroke="#64748b"/><circle cx="238" cy="112" r="6.5" fill="url(#${p}ch)" stroke="#64748b"/>
  <!-- 腳踏 -->
  <rect x="22" y="468" width="216" height="16" rx="5" fill="url(#${p}ch)" stroke="#64748b" stroke-width="1.5"/>
  <text x="130" y="479" text-anchor="middle" ${FONT} font-size="6.5" fill="#475569" letter-spacing="2">✦ WATCH YOUR STEP ✦</text>
  <!-- 右側面板 -->
  <rect x="240" y="112" width="94" height="378" rx="12" fill="url(#${p}pn)" stroke="#a5b4c8" stroke-width="2"/>
  <rect x="244" y="116" width="86" height="370" rx="10" fill="none" stroke="#fff" stroke-width="1.5" opacity=".8"/>
  <!-- 液晶 -->
  <rect x="248" y="122" width="78" height="46" rx="7" fill="#0b1020" stroke="url(#${p}ch)" stroke-width="3.5"/>
  <rect x="252" y="126" width="70" height="11" rx="4" fill="#fff" opacity=".07"/>
  <!-- 價目 -->
  <rect x="248" y="174" width="78" height="23" rx="6" fill="#fde047" stroke="#a16207" stroke-width="1.5"/>
  <text x="287" y="184" text-anchor="middle" ${FONT} font-size="7.4" font-weight="800" fill="#713f12">1 COIN = 3 SHOTS</text>
  <text x="287" y="193.5" text-anchor="middle" ${FONT} font-size="6.6" fill="#92400e">投 1 枚・拍 3 張</text>
  <!-- 投幣口 -->
  <rect x="254" y="204" width="66" height="70" rx="12" fill="url(#${p}ch)" stroke="#64748b" stroke-width="2"/>
  ${[[261, 211], [313, 211], [261, 267], [313, 267]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#94a3b8" stroke="#64748b" stroke-width=".8"/>`).join('')}
  <rect x="281.5" y="213" width="11" height="38" rx="5.5" fill="#05070d" stroke="#f472b6" stroke-width="2.2" class="pk-slotring"/>
  <text x="287" y="266" text-anchor="middle" ${FONT} font-size="7.5" font-weight="800" fill="#475569" letter-spacing="2">COIN</text>
  <!-- 樣張 -->
  <rect x="246" y="282" width="82" height="104" rx="8" fill="#fff" stroke="#f9a8d4" stroke-width="2"/>
  <text x="287" y="295" text-anchor="middle" ${FONT} font-size="8" font-weight="800" fill="#db2777" letter-spacing="1.5">SAMPLE ♡</text>
  ${sample(252, 302, -8, ['#c4b5fd', '#bae6fd', '#fbcfe8'])}${sample(276, 300, 3, ['#fde68a', '#fbcfe8', '#a7f3d0'])}${sample(300, 304, 10, ['#bae6fd', '#ddd6fe', '#fecaca'])}
  ${inl(dustSVG({ mood: 'happy', shadow: false }), 252, 306, 18, 18)}${inl(penguinSVG({ mood: 'wink', shadow: false }), 278, 327, 18, 18)}${inl(dustSVG({ mood: 'wink', shadow: false, tint: 'pink' }), 302, 354, 18, 18)}
  <!-- 喇叭 -->
  ${grille.join('')}
  <!-- 出口（小） -->
  <rect x="250" y="428" width="74" height="52" rx="10" fill="url(#${p}ch)" stroke="#64748b" stroke-width="2"/>
  <text x="287" y="440" text-anchor="middle" ${FONT} font-size="6.8" font-weight="800" fill="#475569" letter-spacing="1.5">PHOTO OUT</text>
  <rect x="258" y="446" width="58" height="8" rx="4" fill="#020617"/>
  <path d="M281 461 l6 7 l6 -7" stroke="#f472b6" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <!-- 貼紙 -->
  <g transform="rotate(-14 330 118)"><path d="${heartPath(330, 120, 11)}" fill="#ff7ac8" stroke="#9d174d" stroke-width="2"/></g>
  <path d="${starPath(338, 470, 12, 5.2)}" fill="#bef264" stroke="#4d7c0f" stroke-width="2" stroke-linejoin="round"/>
  <path d="${sparklePath(244, 300, 9)}" fill="#a5f3fc" stroke="#0e7490" stroke-width="1"/>
  <g transform="translate(18 486) rotate(-8)"><rect x="0" y="0" width="38" height="18" rx="9" fill="#111827"/><text x="19" y="13" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="11" fill="#f9a8d4">Y2K</text></g>
  </svg>`;
}

// 簾子上的印花（簾子本身的布紋皺褶用 CSS 畫）
export function curtainPrintSVG() {
  const r = seeded(12);
  const glasses = (cx, cy, s) => `<g><path d="${heartPath(cx - s * 0.62, cy, s * 0.5)}" fill="#ff3d9a" stroke="#111827" stroke-width="1.6"/><path d="${heartPath(cx + s * 0.62, cy, s * 0.5)}" fill="#ff3d9a" stroke="#111827" stroke-width="1.6"/><path d="M${f(cx - s * 0.18)} ${f(cy - s * 0.1)} Q${cx} ${f(cy - s * 0.3)} ${f(cx + s * 0.18)} ${f(cy - s * 0.1)}" stroke="#111827" stroke-width="1.8" fill="none"/><ellipse cx="${f(cx - s * 0.75)}" cy="${f(cy - s * 0.14)}" rx="${f(s * 0.12)}" ry="${f(s * 0.07)}" fill="#fff" opacity=".8"/><ellipse cx="${f(cx + s * 0.49)}" cy="${f(cy - s * 0.14)}" rx="${f(s * 0.12)}" ry="${f(s * 0.07)}" fill="#fff" opacity=".8"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 342" preserveAspectRatio="none" aria-hidden="true">
  <path d="M0 0 H192 V30 ${[...Array(8)].map((_, i) => `Q${f(192 - i * 24 - 12)} 44 ${f(192 - (i + 1) * 24)} 30`).join(' ')} Z" fill="#c4b5fd" opacity=".95"/>
  ${[...Array(7)].map((_, i) => `<path d="${starPath(14 + i * 27, 16, 5, 2.2)}" fill="#fff"/>`).join('')}
  ${[...Array(16)].map(() => `<path d="${heartPath(f(10 + r() * 172), f(60 + r() * 260), f(3 + r() * 4))}" fill="#fff" opacity=".55"/>`).join('')}
  <circle cx="96" cy="150" r="70" fill="#fff" opacity=".9"/>
  <circle cx="96" cy="150" r="70" fill="none" stroke="#ff7ac8" stroke-width="4" stroke-dasharray="2 8" stroke-linecap="round"/>
  ${inl(dustSVG({ mood: 'happy', shadow: false }), 34, 102, 70, 70)}${glasses(34 + 70 * 0.5, 102 + 70 * 0.52, 15)}
  ${inl(penguinSVG({ mood: 'happy', shadow: false }), 90, 104, 68, 68)}${glasses(90 + 68 * 0.5, 104 + 68 * 0.45, 13)}
  <text x="96" y="204" text-anchor="middle" ${FONT} font-size="19" font-weight="900" fill="#fff" stroke="#db2777" stroke-width="5" paint-order="stroke" stroke-linejoin="round" letter-spacing="2">SMILE ♡</text>
  <text x="96" y="252" text-anchor="middle" ${FONT} font-size="24" font-weight="900" fill="#fff" stroke="#7c3aed" stroke-width="6" paint-order="stroke" stroke-linejoin="round" letter-spacing="3">PURI</text>
  <text x="96" y="280" text-anchor="middle" ${FONT} font-size="24" font-weight="900" fill="#fff" stroke="#7c3aed" stroke-width="6" paint-order="stroke" stroke-linejoin="round" letter-spacing="3">PURI</text>
  <path d="${sparklePath(26, 230, 10)}" fill="#fff"/><path d="${sparklePath(168, 78, 9)}" fill="#fef9c3"/><path d="${starPath(164, 232, 9, 4)}" fill="#fde047" stroke="#a16207" stroke-width="1.2"/>
  <text x="96" y="318" text-anchor="middle" ${FONT} font-size="9" fill="#9d174d" letter-spacing="2.5">♡ 投幣後拉開簾子 ♡</text>
  </svg>`;
}

// 簾子後面看得到的內部（打開簾子時亮起）
export function insideGlimpseSVG() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 352" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="igw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#fde7f7"/><stop offset="1" stop-color="#e9d5ff"/></linearGradient>
    <linearGradient id="igs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a5f3fc"/><stop offset=".5" stop-color="#c4b5fd"/><stop offset="1" stop-color="#f9a8d4"/></linearGradient>
    <radialGradient id="igl" cx=".5" cy=".35" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="192" height="352" fill="url(#igw)"/>
  <rect x="10" y="30" width="16" height="210" rx="8" fill="#fff" stroke="#fbcfe8" stroke-width="2"/>
  <rect x="166" y="30" width="16" height="210" rx="8" fill="#fff" stroke="#fbcfe8" stroke-width="2"/>
  <rect x="40" y="16" width="112" height="14" rx="7" fill="#fff" stroke="#fbcfe8" stroke-width="2"/>
  <circle cx="96" cy="48" r="10" fill="#1e293b" stroke="#cbd5e1" stroke-width="4"/><circle cx="93" cy="45" r="2.5" fill="#fff" opacity=".7"/>
  <rect x="40" y="66" width="112" height="112" rx="14" fill="#cbd5e1" stroke="#94a3b8" stroke-width="2"/>
  <rect x="48" y="74" width="96" height="96" rx="8" fill="url(#igs)"/>
  <text x="96" y="126" text-anchor="middle" ${FONT} font-size="12" font-weight="900" fill="#fff" letter-spacing="2">START ♡</text>
  ${[0, 1, 2].map((i) => `<rect x="${58 + i * 28}" y="186" width="20" height="20" rx="4" fill="#fff" stroke="#c4b5fd" stroke-width="2"/>`).join('')}
  <rect x="0" y="300" width="192" height="52" fill="#e9d5ff"/>
  <rect width="192" height="352" fill="url(#igl)"/>
  </svg>`;
}

// 出口特寫（PRINT 畫面）：上面液晶、中間出口、下面接相片的槽
export function printBaySVG() {
  const p = 'pb';
  const grille = []; for (let x = 76; x <= 284; x += 13) grille.push(`<rect x="${x}" y="${BAY.trayBottom + 2}" width="7" height="3" rx="1.5" fill="#8b9ab0"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 480" aria-hidden="true">
  <defs>${chromeDefs(p)}
    <linearGradient id="${p}pn" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e6dcff"/><stop offset=".5" stop-color="#fcf9ff"/><stop offset="1" stop-color="#dbcffd"/></linearGradient>
    <linearGradient id="${p}tr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1b4d"/><stop offset=".25" stop-color="#3b2a66"/><stop offset="1" stop-color="#1c1236"/></linearGradient>
    <radialGradient id="${p}gl" cx=".5" cy="0" r=".9"><stop offset="0" stop-color="#f9a8d4" stop-opacity=".55"/><stop offset="1" stop-color="#f9a8d4" stop-opacity="0"/></radialGradient>
  </defs>
  <rect x="2" y="2" width="356" height="476" rx="24" fill="url(#${p}pn)" stroke="#a5b4c8" stroke-width="3"/>
  <rect x="10" y="10" width="340" height="460" rx="18" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>
  <rect x="16" y="14" width="328" height="12" rx="6" fill="url(#${p}ho)" stroke="#fff"/>
  <!-- 液晶 -->
  <rect x="40" y="36" width="280" height="56" rx="12" fill="#0b1020" stroke="url(#${p}ch)" stroke-width="5"/>
  <rect x="48" y="42" width="264" height="15" rx="6" fill="#fff" opacity=".07"/>
  <!-- 出口框 -->
  <rect x="26" y="102" width="308" height="56" rx="18" fill="url(#${p}ch)" stroke="#64748b" stroke-width="2.5"/>
  ${[[38, 114], [322, 114], [38, 146], [322, 146]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#94a3b8" stroke="#64748b"/>`).join('')}
  <text x="180" y="119" text-anchor="middle" ${FONT} font-size="10" font-weight="800" fill="#475569" letter-spacing="5">PHOTO OUT</text>
  <rect x="50" y="${BAY.slotY - 6}" width="260" height="12" rx="6" fill="#020617"/>
  <rect x="50" y="${BAY.slotY - 6}" width="260" height="4" rx="2" fill="#fff" opacity=".12"/>
  <!-- 接相片的槽 -->
  <rect x="40" y="166" width="280" height="${BAY.trayBottom - 166}" rx="20" fill="url(#${p}tr)" stroke="#64748b" stroke-width="2"/>
  <rect x="40" y="166" width="280" height="${BAY.trayBottom - 166}" rx="20" fill="url(#${p}gl)"/>
  <rect x="46" y="${BAY.trayBottom - 22}" width="268" height="14" rx="7" fill="#000" opacity=".25"/>
  ${grille.join('')}
  <!-- 貼紙 -->
  <path d="${starPath(20, 300, 13, 5.6)}" fill="#bef264" stroke="#4d7c0f" stroke-width="2" stroke-linejoin="round"/>
  <g transform="rotate(12 342 210)"><path d="${heartPath(342, 212, 11)}" fill="#ff7ac8" stroke="#9d174d" stroke-width="2"/></g>
  <path d="${sparklePath(340, 400, 10)}" fill="#a5f3fc" stroke="#0e7490" stroke-width="1"/>
  <path d="${sparklePath(22, 190, 8)}" fill="#fff" stroke="#c4b5fd"/>
  </svg>`;
}
