// 一番賞專用插畫：紙盒各面、LAST ONE 看板、籤紙（外框、撕開片、開獎面）、海報小籤
import { emblemMini, dustSVG, penguinSVG, STICKERS, starPath, sparklePath, heartPath, seeded } from './art.js';

let uid = 0;
const nid = (p) => `${p}k${++uid}`;
const f = (n) => Math.round(n * 10) / 10;
const FONT = `font-family="Huninn, 'PingFang TC', 'Noto Sans TC', sans-serif"`;
function svg(vb, inner, extra = '') { return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" ${extra} preserveAspectRatio="none" aria-hidden="true">${inner}</svg>`; }
function svgFit(vb, inner, extra = '') { return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" ${extra} aria-hidden="true">${inner}</svg>`; }
function inlineSvg(str, x, y, w, h) { return str.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" `); }
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------------- 紙盒 ----------------
export function boxFrontSVG(storeId = 'HC-404') {
  const g = nid('bf');
  return svg('0 0 260 150', `
  <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ef4444"/><stop offset="1" stop-color="#b91c1c"/></linearGradient></defs>
  <rect width="260" height="150" fill="url(#${g})"/>
  <rect y="0" width="260" height="5" fill="#fca5a5" opacity=".6"/>
  <g transform="translate(10 12) scale(.3)">${emblemMini()}</g>
  <text x="96" y="32" ${FONT} font-size="21" fill="#fff" stroke="#7f1d1d" stroke-width="3" paint-order="stroke" letter-spacing="2">灰辰賞</text>
  <text x="97" y="47" ${FONT} font-size="8.5" fill="#fde047" letter-spacing="2">HUICHEN KUJI</text>
  <path d="${starPath(226, 32, 24, 18, 12)}" fill="#fde047" stroke="#a16207" stroke-width="1.5"/>
  <text x="226" y="29" text-anchor="middle" ${FONT} font-size="8" fill="#7f1d1d">1 回</text>
  <text x="226" y="40" text-anchor="middle" ${FONT} font-size="9.5" fill="#7f1d1d">100分</text>
  <text x="130" y="68" text-anchor="middle" ${FONT} font-size="9" fill="#fff" opacity=".9">撕下的籤請全部帶回宇宙！</text>
  <rect x="0" y="78" width="260" height="72" fill="#fff"/>
  <circle cx="24" cy="102" r="12" fill="#dc2626"/><path d="M18 96 L30 108 M30 96 L18 108" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>
  <text x="42" y="99" ${FONT} font-size="9.6" fill="#dc2626">本宇宙以外的地方</text>
  <text x="42" y="112" ${FONT} font-size="9.6" fill="#dc2626">不能兌換獎品！！</text>
  <text x="14" y="137" ${FONT} font-size="10" fill="#1f2937">本館固有 ID：</text>
  <rect x="84" y="125" width="70" height="17" fill="#fff" stroke="#1f2937" stroke-width="1.2"/>
  <text x="119" y="138" text-anchor="middle" font-family="'Comic Sans MS', 'Marker Felt', 'Huninn', cursive" font-size="12" fill="#1d4ed8" transform="rotate(-3 119 134)">${esc(storeId)}</text>
  <text x="160" y="138" ${FONT} font-size="10" fill="#1f2937">です。</text>
  <rect x="196" y="88" width="52" height="52" rx="6" fill="#fef2f2" stroke="#dc2626" stroke-width="1.5"/>
  <circle cx="222" cy="114" r="20" fill="none" stroke="#dc2626" stroke-width="2"/>
  <text x="222" y="111" text-anchor="middle" ${FONT} font-size="8" fill="#dc2626">宇宙時空</text>
  <text x="222" y="122" text-anchor="middle" ${FONT} font-size="8" fill="#dc2626">管理局</text>`);
}

export function boxSideSVG(flip = false) {
  const g = nid('bs');
  const bars = (() => { const r = seeded(17); let x = 28, out = ''; while (x < 142) { const w = r() < 0.4 ? 3 : r() < 0.7 ? 1.5 : 2.2; out += `<rect x="${f(x)}" y="96" width="${w}" height="30" fill="#111"/>`; x += w + (r() < 0.5 ? 1.6 : 2.6); } return out; })();
  return svg('0 0 170 150', `
  <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b91c1c"/><stop offset="1" stop-color="#991b1b"/></linearGradient></defs>
  <rect width="170" height="150" fill="url(#${g})"/>
  <g transform="translate(${flip ? 100 : 18} 12) scale(.2)">${emblemMini()}</g>
  <text x="${flip ? 20 : 92}" y="30" ${FONT} font-size="11" fill="#fff" letter-spacing="1">灰辰賞</text>
  <text x="${flip ? 20 : 92}" y="44" ${FONT} font-size="7" fill="#fde047">HUICHEN KUJI</text>
  <g transform="rotate(-5 85 64)" opacity=".9"><rect x="30" y="54" width="110" height="20" rx="10" fill="none" stroke="#fde68a" stroke-width="1.6"/><rect x="33" y="57" width="104" height="14" rx="7" fill="none" stroke="#fde68a" stroke-width=".8"/>
  <text x="85" y="67.4" text-anchor="middle" ${FONT} font-size="8.5" fill="#fde68a" letter-spacing="1">宇宙時空管理局・檢定</text></g>
  <rect x="0" y="78" width="170" height="72" fill="#fff"/>
  <rect x="22" y="88" width="126" height="48" rx="3" fill="#fff" stroke="#e5e7eb"/>
  ${bars}
  <text x="85" y="134" text-anchor="middle" font-family="monospace" font-size="7" fill="#111" letter-spacing="2">4 040919 2023 26</text>`);
}

export function boxPlainSVG(color = '#991b1b') { return svg('0 0 10 10', `<rect width="10" height="10" fill="${color}"/>`); }
export function cardboardSVG(dark = false) {
  return svg('0 0 100 100', `<rect width="100" height="100" fill="${dark ? '#a8906c' : '#cdb894'}"/>${[...Array(9)].map((_, i) => `<rect x="0" y="${i * 11 + 3}" width="100" height="1.2" fill="#000" opacity=".05"/>`).join('')}<rect width="100" height="100" fill="none" stroke="#7c6a4c" stroke-width="3" opacity=".35"/>`);
}

// LAST ONE 看板＝蓋子內側（立起後朝向畫面）。有照片時照片當背景（Config：box_lid_image，沒填就用最終賞照片）
export function boardFrontSVG(photoUrl = '') {
  const g = nid('bd'), r = nid('br'), cp = nid('bp'), sh = nid('bs');
  const W = 260, H = 166;
  const outer = `M0 ${H} V22 Q0 6 16 6 H96 Q108 6 112 16 A18 18 0 0 0 148 16 Q152 6 164 6 H244 Q260 6 260 22 V${H}Z`;
  const inner = `M8 ${H} V26 Q8 14 20 14 H94 Q104 14 106 22 A24 24 0 0 0 154 22 Q156 14 166 14 H240 Q252 14 252 26 V${H}Z`;
  const art = `
    <rect width="${W}" height="${H}" fill="url(#${g})"/>
    ${[...Array(14)].map((_, i) => { const rr = seeded(i + 5); return `<path d="${sparklePath(f(20 + rr() * 220), f(30 + rr() * 120), f(2 + rr() * 4))}" fill="#fff" opacity=".8"/>`; }).join('')}
    <g transform="translate(140 40)">
      <rect x="12" y="44" width="88" height="62" rx="6" fill="#ef4444" stroke="#7f1d1d" stroke-width="3"/>
      <rect x="6" y="32" width="100" height="18" rx="5" fill="#f87171" stroke="#7f1d1d" stroke-width="3"/>
      <rect x="50" y="32" width="12" height="74" fill="#fde047"/>
      <path d="M56 32 Q36 8 30 22 Q28 30 56 32 Q84 30 82 22 Q76 8 56 32Z" fill="#fde047" stroke="#a16207" stroke-width="2.5"/>
      ${inlineSvg(dustSVG({ mood: 'happy', shadow: false }), -14, 46, 46, 46)}
      ${inlineSvg(penguinSVG({ mood: 'wink', shadow: false }), 80, 46, 44, 44)}
    </g>
    <text x="70" y="92" text-anchor="middle" ${FONT} font-size="9" fill="#831843">最後一張的人</text>
    <text x="70" y="105" text-anchor="middle" ${FONT} font-size="9" fill="#831843">可以拿到！</text>
    <text x="70" y="128" text-anchor="middle" ${FONT} font-size="8" fill="#6b21a8">LAST ONE ver.</text>
    <text x="70" y="142" text-anchor="middle" ${FONT} font-size="7.5" fill="#6b21a8">實體禮物兌換卡＋無限拍貼幣</text>`;
  const pic = `
    <image href="${esc(photoUrl)}" x="8" y="12" width="${W - 16}" height="${H - 12}" preserveAspectRatio="xMidYMid slice"/>
    <rect x="8" y="${H - 44}" width="${W - 16}" height="44" fill="url(#${sh})"/>
    <rect x="16" y="${H - 30}" width="150" height="20" rx="10" fill="#fff" opacity=".92"/>
    <text x="91" y="${H - 16}" text-anchor="middle" ${FONT} font-size="10" fill="#be185d" letter-spacing="1">最後一張的人可以拿到！</text>
    <path d="${sparklePath(232, 40, 7)}" fill="#fff"/><path d="${sparklePath(222, 128, 5)}" fill="#fde047"/>`;
  return svg(`0 0 ${W} ${H}`, `
  <defs>
    <linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbcfe8"/><stop offset="1" stop-color="#c4b5fd"/></linearGradient>
    <linearGradient id="${r}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fde047"/><stop offset=".5" stop-color="#facc15"/><stop offset="1" stop-color="#eab308"/></linearGradient>
    <linearGradient id="${sh}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient>
    <clipPath id="${cp}"><path d="${inner}"/></clipPath>
  </defs>
  <path d="${outer}" fill="#dc2626"/>
  <g clip-path="url(#${cp})">${photoUrl ? pic : art}</g>
  <path d="${inner}" fill="none" stroke="#fff" stroke-width="1.5" opacity=".6"/>
  <rect x="16" y="30" width="108" height="30" rx="8" fill="#111827" stroke="url(#${r})" stroke-width="3"/>
  <text x="70" y="51" text-anchor="middle" ${FONT} font-size="16" fill="url(#${r})" textLength="90" lengthAdjust="spacingAndGlyphs">LAST ONE 賞</text>`);
}

// 看板背面（封箱時朝上）：牛皮紙＋封條
export function boardBackSVG() {
  return svg('0 0 260 150', `
  <rect width="260" height="150" fill="#cdb894"/>
  ${[...Array(12)].map((_, i) => `<rect x="0" y="${i * 12 + 4}" width="260" height="1.2" fill="#000" opacity=".05"/>`).join('')}
  <text x="130" y="38" text-anchor="middle" ${FONT} font-size="11" fill="#6b5a3e" letter-spacing="2">宇宙時空管理局 出貨專用</text>
  <text x="130" y="132" text-anchor="middle" ${FONT} font-size="9" fill="#6b5a3e">點封條撕開 ・ 看板會自己立起來</text>
  <rect x="210" y="20" width="36" height="22" rx="3" fill="none" stroke="#6b5a3e" stroke-width="1.5"/>
  <text x="228" y="35" text-anchor="middle" ${FONT} font-size="8" fill="#6b5a3e">易碎</text>`);
}
export function tapeSVG() {
  return svg('0 0 260 40', `
  <rect width="260" height="40" fill="#dc2626"/>
  <rect y="3" width="260" height="2" fill="#fff" opacity=".6"/><rect y="35" width="260" height="2" fill="#fff" opacity=".6"/>
  ${[0, 1, 2].map((i) => `<text x="${50 + i * 80}" y="25" text-anchor="middle" ${FONT} font-size="11" fill="#fff" letter-spacing="1">${i % 2 ? '未開封' : 'SEALED'}</text>`).join('')}`);
}

// ---------------- 籤紙（v7.1：切割線與紙張比例照 Fig.1） ----------------
// 整張 384×240：左邊 0–72 是「由此處撕開」的耳朵＋QR 小框；中間齒形框（含左側把手）是會被撕下來的小籤片。
// 小籤片正面＝花色；背面＝「X 賞」（Fig.3 樣式）；底下的大張印「恭喜中獎」。
export const THEMES = [
  { id: 'midnight', name: '午夜藍', paper: ['#1a2547', '#121a36'], border: '#e9b949', tab: '#0f1730', tabInk: '#fde68a', cut: '#f2546b', stub: ['#24346b', '#141d40'], title: '#ffffff', stroke: '#0b1222', pill: '#f2546b', ink: '#fde68a', dot: '#60a5fa', mascot: 'dust' },
  { id: 'sakura', name: '櫻花粉', paper: ['#ffd9e7', '#ffc4da'], border: '#ffffff', tab: '#fff0f5', tabInk: '#be185d', cut: '#db2777', stub: ['#ff9fc6', '#f26aa6'], title: '#ffffff', stroke: '#9d174d', pill: '#9d174d', ink: '#831843', dot: '#ffffff', mascot: 'penguin' },
  { id: 'lemon', name: '檸檬黃', paper: ['#fde75a', '#facc15'], border: '#1f2937', tab: '#fef3a0', tabInk: '#1f2937', cut: '#111827', stub: ['#fff8c9', '#fde68a'], title: '#111827', stroke: '#fde047', pill: '#ef4444', ink: '#713f12', dot: '#f59e0b', mascot: 'dust' },
  { id: 'mint', name: '薄荷綠', paper: ['#c2f3e3', '#9fe7d1'], border: '#0f766e', tab: '#e4fbf3', tabInk: '#0f766e', cut: '#0d9488', stub: ['#5fe3cb', '#14b8a6'], title: '#ffffff', stroke: '#115e59', pill: '#115e59', ink: '#134e4a', dot: '#ffffff', mascot: 'penguin' },
  { id: 'nebula', name: '星雲紫', paper: ['#33126e', '#240b52'], border: '#f0abfc', tab: '#1f0a47', tabInk: '#f5d0fe', cut: '#f472b6', stub: ['#7c3aed', '#43188f'], title: '#ffffff', stroke: '#2e1065', pill: '#db2777', ink: '#f5d0fe', dot: '#f0abfc', mascot: 'dust' },
  { id: 'ruby', name: '經典紅', paper: ['#d42a2a', '#b31b1b'], border: '#fde68a', tab: '#9f1616', tabInk: '#fde68a', cut: '#fde68a', stub: ['#f04444', '#a51b1b'], title: '#fde047', stroke: '#7f1d1d', pill: '#7f1d1d', ink: '#fee2e2', dot: '#fca5a5', mascot: 'penguin' },
];
export const TIER_COLOR = { A: '#eab308', B: '#94a3b8', C: '#ea580c', D: '#2563eb', E: '#db2777', F: '#7c3aed', LAST: '#f59e0b' };
export const TIER_LIGHT = { A: '#fef3c7', B: '#e2e8f0', C: '#ffedd5', D: '#dbeafe', E: '#fce7f3', F: '#ede9fe', LAST: '#fef3c7' };
// 籤片背面（Fig.3）：上帶、下帶、字的光暈
const TIER_BAND = {
  A: ['#9a5b06', '#fde68a', '#facc15'], B: ['#334155', '#cbd5e1', '#e2e8f0'], C: ['#9a3412', '#fed7aa', '#fb923c'],
  D: ['#1e3a8a', '#bfdbfe', '#60a5fa'], E: ['#9d174d', '#fbcfe8', '#f472b6'], F: ['#24365e', '#b8c5dd', '#a78bfa'],
};

// 幾何
export const TK = { W: 384, H: 240, tab: 72, L: 118, R: 350, T: 22, B: 218, x0: 85, x1: 356 };
const NOTCH = [176, 234, 292];
export function stubPoints() {
  const { L, R, T, B, x0, x1 } = TK; const w = 9, d = 9;
  const p = [[L, T]];
  NOTCH.forEach((x) => p.push([x - w, T], [x, T + d], [x + w, T]));
  p.push([R - 12, T], [R, T + 12], [x1, 96], [x1, 144], [R, B - 12], [R - 12, B]);
  [...NOTCH].reverse().forEach((x) => p.push([x + w, B], [x, B - d], [x - w, B]));
  p.push([L, B], [L, 166], [x0, 144], [x0, 96], [L, 74]);
  return p;
}
const ptsPath = (pts) => 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L') + 'Z';
export const stubPath = (mirror = false) => ptsPath(stubPoints().map(([x, y]) => [mirror ? TK.W - x : x, y]));
// 切割線：幾段留一點不切（和 Fig.1 一樣有斷點）
function cutLinePath(bridges = [0, 11, 13, 25], gap = 7) {
  const pts = stubPoints(); const n = pts.length; let d = '';
  for (let i = 0; i < n; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % n];
    if (bridges.includes(i)) {
      const len = Math.hypot(bx - ax, by - ay) || 1; const ux = (bx - ax) / len, uy = (by - ay) / len;
      const mx = (ax + bx) / 2, my = (ay + by) / 2;
      d += `M${f(ax)} ${f(ay)} L${f(mx - ux * gap / 2)} ${f(my - uy * gap / 2)} M${f(mx + ux * gap / 2)} ${f(my + uy * gap / 2)} L${f(bx)} ${f(by)} `;
    } else d += `M${f(ax)} ${f(ay)} L${f(bx)} ${f(by)} `;
  }
  return d;
}
// 紙張外形：圓角，撕開線（x=72）上下各一個半圓缺口
const PAPER = `M16 0 H66 A6 6 0 0 0 78 0 H368 Q384 0 384 16 V224 Q384 240 368 240 H78 A6 6 0 0 0 66 240 H16 Q0 240 0 224 V16 Q0 0 16 0Z`;
export const QR_BOX = { x: 10, y: 166, s: 52 };

function paperPattern(th, id) {
  const pat = {
    midnight: `<circle cx="7" cy="7" r="1.3" fill="#fff" opacity=".35"/><circle cx="21" cy="17" r="1" fill="${th.dot}" opacity=".55"/>`,
    sakura: `<path d="${heartPath(14, 14, 3.4)}" fill="#fff" opacity=".55"/>`,
    lemon: `<circle cx="14" cy="14" r="2.4" fill="${th.dot}" opacity=".45"/>`,
    mint: `<path d="M4 14 h20" stroke="#fff" stroke-width="3" opacity=".45"/>`,
    nebula: `<circle cx="6" cy="8" r="1.2" fill="#fff" opacity=".6"/><path d="${sparklePath(20, 20, 3.2)}" fill="${th.dot}" opacity=".6"/>`,
    ruby: `<path d="${starPath(14, 14, 3.2, 1.4)}" fill="#fde68a" opacity=".4"/>`,
  }[th.id] || '';
  return `<pattern id="${id}" width="28" height="28" patternUnits="userSpaceOnUse">${pat}</pattern>`;
}

function qrPlaceholder({ x, y, s }, ink = '#94a3b8') {
  const fz = (cx, cy) => `<rect x="${f(cx)}" y="${f(cy)}" width="${f(s * 0.24)}" height="${f(s * 0.24)}" rx="1.5" fill="none" stroke="${ink}" stroke-width="2.4"/><rect x="${f(cx + s * 0.07)}" y="${f(cy + s * 0.07)}" width="${f(s * 0.1)}" height="${f(s * 0.1)}" fill="${ink}"/>`;
  return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="5" fill="#fff"/>
    <rect x="${x + 2}" y="${y + 2}" width="${s - 4}" height="${s - 4}" rx="4" fill="none" stroke="${ink}" stroke-width="1.4" stroke-dasharray="3 2.5"/>
    ${fz(x + 6, y + 6)}${fz(x + s - 6 - s * 0.24, y + 6)}${fz(x + 6, y + s - 6 - s * 0.24)}
    <text x="${f(x + s * 0.66)}" y="${f(y + s * 0.8)}" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="${f(s * 0.22)}" fill="${ink}">QR</text>`;
}

// 大張（底層）：紙＋耳朵＋QR＋小籤片底下的「恭喜中獎」
// ---------- 籤紙外側：Y2K 夢幻銀河珍珠金屬（蛋白石虹彩＋玫瑰金漩渦＋鑽石星塵＋鍍鉻高光） ----------
// 只換籤紙外側和耳朵的底色；籤片、字和圖案不變
export const PEARL_INK = '#5b21b6';
function pearlLayer(w, h, seed = 7, { tab = 0, stars = 26 } = {}) {
  const g = nid('pl'), r1 = nid('pr'), r2 = nid('pr'), r3 = nid('pr'), gl = nid('pgl');
  const rnd = seeded(seed * 13 + 5);
  const k = w / 384;
  const dust = [...Array(stars)].map(() => {
    const x = rnd() * w, y = rnd() * h, big = rnd() < 0.28;
    const c = ['#ffffff', '#fff7e0', '#fde2f3', '#e0f2fe'][Math.floor(rnd() * 4)];
    return big ? `<path d="${sparklePath(x, y, (2.6 + rnd() * 3.2) * k * 1.4)}" fill="${c}" opacity="${f(0.75 + rnd() * 0.25)}"/>`
      : `<circle cx="${f(x)}" cy="${f(y)}" r="${f((0.5 + rnd() * 1.1) * Math.max(k * 1.6, 0.45))}" fill="${c}" opacity="${f(0.55 + rnd() * 0.45)}"/>`;
  }).join('');
  const sw = (cx, cy, rr, rot) => `<path d="M${f(cx - rr)} ${f(cy)} C${f(cx - rr)} ${f(cy - rr * 0.9)} ${f(cx + rr * 0.8)} ${f(cy - rr)} ${f(cx + rr * 0.7)} ${f(cy - rr * 0.1)} C${f(cx + rr * 0.6)} ${f(cy + rr * 0.6)} ${f(cx - rr * 0.3)} ${f(cy + rr * 0.55)} ${f(cx - rr * 0.25)} ${f(cy + rr * 0.05)}" transform="rotate(${rot} ${f(cx)} ${f(cy)})" fill="none" stroke="#fff" stroke-width="${f(Math.max(2.6 * k, 0.6))}" stroke-linecap="round" opacity=".6"/>`;
  return {
    defs: `<linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f5d0fe"/><stop offset=".14" stop-color="#c4b5fd"/><stop offset=".28" stop-color="#a5d8ff"/>
      <stop offset=".42" stop-color="#eef2f7"/><stop offset=".55" stop-color="#f9a8d4"/><stop offset=".7" stop-color="#e9a88c"/><stop offset=".84" stop-color="#d8b4fe"/><stop offset="1" stop-color="#9ec5fe"/></linearGradient>
      <radialGradient id="${r1}" cx=".2" cy=".25" r=".45"><stop offset="0" stop-color="#f4a98c" stop-opacity=".85"/><stop offset=".6" stop-color="#f9a8d4" stop-opacity=".35"/><stop offset="1" stop-color="#f9a8d4" stop-opacity="0"/></radialGradient>
      <radialGradient id="${r2}" cx=".85" cy=".8" r=".55"><stop offset="0" stop-color="#8b5cf6" stop-opacity=".65"/><stop offset="1" stop-color="#a78bfa" stop-opacity="0"/></radialGradient>
      <radialGradient id="${r3}" cx=".6" cy=".1" r=".38"><stop offset="0" stop-color="#67e8f9" stop-opacity=".7"/><stop offset="1" stop-color="#67e8f9" stop-opacity="0"/></radialGradient>
      <linearGradient id="${gl}" x1="0" y1="0" x2="1" y2=".55"><stop offset=".26" stop-color="#fff" stop-opacity="0"/><stop offset=".4" stop-color="#fff" stop-opacity=".85"/><stop offset=".45" stop-color="#fff" stop-opacity=".2"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset=".72" stop-color="#fff" stop-opacity=".45"/><stop offset=".75" stop-color="#fff" stop-opacity="0"/></linearGradient>`,
    body: `<rect width="${w}" height="${h}" fill="url(#${g})"/>
      <rect width="${w}" height="${h}" fill="url(#${r1})"/><rect width="${w}" height="${h}" fill="url(#${r2})"/><rect width="${w}" height="${h}" fill="url(#${r3})"/>
      ${sw(w * 0.28, h * 0.62, h * 0.34, 20)}${sw(w * 0.8, h * 0.3, h * 0.28, -35)}${sw(w * 0.55, h * 0.85, h * 0.2, 60)}
      ${tab ? `<rect width="${tab}" height="${h}" fill="#fff" opacity=".2"/>` : ''}
      ${dust}
      <rect width="${w}" height="${h}" fill="url(#${gl})"/>`,
  };
}
// 鍍鉻外框：銀＋玫瑰金＋淡紫
function chromeStroke(id) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".18" stop-color="#94a3b8"/><stop offset=".36" stop-color="#f5c2dc"/><stop offset=".52" stop-color="#c9826a"/><stop offset=".7" stop-color="#ffffff"/><stop offset=".86" stop-color="#8b7cf0"/><stop offset="1" stop-color="#e2e8f0"/></linearGradient>`;
}
const PEARL_HALO = 'stroke="#ffffff" stroke-width="3" paint-order="stroke" stroke-linejoin="round"';

export function ticketBodySVG(th, serial = '', qr = '') {
  const pg = nid('pg'), pp = nid('pp'), cl = nid('cl'), fl = nid('fl'), sun = nid('sn'), sh = nid('sh');
  const vert = '由此處撕開'.split('');
  const { x, y, s: qs } = QR_BOX;
  const rays = [...Array(16)].map((_, i) => { const a = (i / 16) * Math.PI * 2; const a2 = a + Math.PI / 16; const cx = 234, cy = 118, r = 190; return `<path d="M${cx} ${cy} L${f(cx + Math.cos(a) * r)} ${f(cy + Math.sin(a) * r)} L${f(cx + Math.cos(a2) * r)} ${f(cy + Math.sin(a2) * r)}Z" fill="#fde68a" opacity="${i % 2 ? 0 : 0.45}"/>`; }).join('');
  const rnd = seeded(serial ? parseInt(serial, 10) || 7 : 7);
  const confettiDots = [...Array(18)].map(() => { const cx = 125 + rnd() * 222, cy = 30 + rnd() * 180; const c = ['#f472b6', '#38bdf8', '#facc15', '#a78bfa', '#4ade80'][Math.floor(rnd() * 5)]; return `<rect x="${f(cx)}" y="${f(cy)}" width="5" height="3" rx="1" fill="${c}" transform="rotate(${Math.floor(rnd() * 180)} ${f(cx)} ${f(cy)})" opacity=".8"/>`; }).join('');
  const pearl = pearlLayer(TK.W, TK.H, parseInt(serial, 10) || 7, { tab: TK.tab, stars: 34 });
  const ch = nid('ch');
  return svg(`0 0 ${TK.W} ${TK.H}`, `
  <defs>
    ${pearl.defs}${chromeStroke(ch)}
    ${paperPattern(th, pp)}
    <clipPath id="${cl}"><path d="${PAPER}"/></clipPath>
    <clipPath id="${fl}"><path d="${stubPath()}"/></clipPath>
    <radialGradient id="${sun}" cx=".55" cy=".5" r=".6"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#fff3d6"/></radialGradient>
    <filter id="${sh}" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="3.2"/></filter>
  </defs>
  <g clip-path="url(#${cl})">
    ${pearl.body}
    <rect width="${TK.W}" height="${TK.H}" fill="url(#${pp})" opacity=".35"/>
    <path d="${PAPER}" fill="none" stroke="url(#${ch})" stroke-width="10"/>
    <path d="${PAPER}" fill="none" stroke="#fff" stroke-width="1.2" opacity=".8" transform="translate(0 .6)"/>
  </g>
  <line x1="${TK.tab}" y1="9" x2="${TK.tab}" y2="231" stroke="${PEARL_INK}" stroke-width="1.6" stroke-dasharray="4 3.5" opacity=".5"/>
  ${vert.map((c2, i) => `<text x="36" y="${40 + i * 21}" text-anchor="middle" ${FONT} font-size="17" font-weight="900" fill="${PEARL_INK}" ${PEARL_HALO}>${c2}</text>`).join('')}
  <path d="M27 146 h16 m-6 -6 l6 6 l-6 6" stroke="${PEARL_INK}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  ${qr ? `<rect x="${x}" y="${y}" width="${qs}" height="${qs}" rx="5" fill="#fff"/><image href="${esc(qr)}" x="${x + 3}" y="${y + 3}" width="${qs - 6}" height="${qs - 6}" preserveAspectRatio="xMidYMid meet"/>` : qrPlaceholder(QR_BOX)}
  <text x="${(TK.tab + TK.W) / 2}" y="15" text-anchor="middle" ${FONT} font-size="7.5" fill="${PEARL_INK}" letter-spacing="2" opacity=".9">灰辰賞 ・ HUICHEN KUJI ・ No.${esc(serial)}</text>
  <text x="${(TK.tab + TK.W) / 2}" y="233" text-anchor="middle" ${FONT} font-size="7" fill="${PEARL_INK}" letter-spacing="1.5" opacity=".9">※ 撕開後請當場對獎 ・ 本券僅限宇宙內使用</text>
  <g clip-path="url(#${fl})">
    <rect width="${TK.W}" height="${TK.H}" fill="url(#${sun})"/>
    ${rays}${confettiDots}
    <path d="${stubPath()}" fill="none" stroke="#000" stroke-width="10" opacity=".28" filter="url(#${sh})"/>
    <rect x="166" y="38" width="136" height="17" rx="8.5" fill="#e11d48"/>
    <text x="234" y="50.5" text-anchor="middle" font-family="Arial Rounded MT Bold, Huninn, sans-serif" font-size="9.5" font-weight="800" fill="#fff" letter-spacing="2.4">CONGRATULATIONS</text>
    <text x="234" y="113" text-anchor="middle" ${FONT} font-size="44" font-weight="900" fill="#e11d48" stroke="#fff" stroke-width="9" paint-order="stroke" stroke-linejoin="round" letter-spacing="3" textLength="184" lengthAdjust="spacingAndGlyphs">恭喜中獎</text>
    <text x="234" y="113" text-anchor="middle" ${FONT} font-size="44" font-weight="900" fill="none" stroke="#7f1d1d" stroke-width="1.6" letter-spacing="3" textLength="184" lengthAdjust="spacingAndGlyphs" opacity=".55">恭喜中獎</text>
    <text x="234" y="140" text-anchor="middle" ${FONT} font-size="10" fill="#7c2d12" letter-spacing="1">請把撕下來的籤片交給館員，兌換獎品</text>
    <text x="234" y="160" text-anchor="middle" font-family="monospace" font-size="9" fill="#a16207" letter-spacing="2">No.${esc(serial)} ・ ${esc(th.name)}</text>
    <path d="${sparklePath(146, 80, 8)}" fill="#facc15"/><path d="${sparklePath(326, 74, 6)}" fill="#f472b6"/>
    <path d="${starPath(318, 176, 9, 4)}" fill="#facc15" stroke="#a16207" stroke-width="1.5"/>
    <path d="${starPath(150, 182, 6, 2.6)}" fill="#38bdf8"/>
  </g>`);
}

// 小籤片正面（花色）
export function stubFrontSVG(th, serial = '') {
  const g = nid('sg'), cp = nid('sc'), pp = nid('sp');
  const mascot = th.mascot === 'dust' ? dustSVG({ mood: 'wink', shadow: false }) : penguinSVG({ mood: 'happy', shadow: false });
  const bars = (() => { const r = seeded((parseInt(serial, 10) || 9) + 3); let x = 134, o = ''; while (x < 276) { const w = r() < 0.4 ? 2.6 : r() < 0.7 ? 1.3 : 1.9; o += `<rect x="${f(x)}" y="156" width="${w}" height="22" fill="#111827"/>`; x += w + (r() < 0.5 ? 1.5 : 2.6); } return o; })();
  return svg(`0 0 ${TK.W} ${TK.H}`, `
  <defs>
    <linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${th.stub[0]}"/><stop offset="1" stop-color="${th.stub[1]}"/></linearGradient>
    ${paperPattern(th, pp)}
    <clipPath id="${cp}"><path d="${stubPath()}"/></clipPath>
  </defs>
  <g clip-path="url(#${cp})">
    <rect width="${TK.W}" height="${TK.H}" fill="url(#${g})"/>
    <rect width="${TK.W}" height="${TK.H}" fill="url(#${pp})" opacity=".8"/>
    <rect x="${TK.x0}" y="70" width="${TK.L - TK.x0 + 2}" height="100" fill="#fff" opacity=".92"/>
    <path d="M93 112 l7 8 l-7 8 M103 112 l7 8 l-7 8" stroke="${th.cut === '#fde68a' ? '#b91c1c' : th.cut}" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <g transform="translate(124 34) scale(.37)">${emblemMini()}</g>
    <text x="284" y="56" text-anchor="middle" ${FONT} font-size="14" font-weight="700" fill="${th.ink}" letter-spacing="6">宇宙中的</text>
    <text x="284" y="99" text-anchor="middle" ${FONT} font-size="44" font-weight="900" fill="${th.title}" stroke="${th.stroke}" stroke-width="7" paint-order="stroke" stroke-linejoin="round" letter-spacing="4">灰辰</text>
    <rect x="228" y="108" width="112" height="20" rx="10" fill="${th.pill}"/>
    <text x="284" y="122" text-anchor="middle" ${FONT} font-size="10.5" fill="#fff" textLength="92" lengthAdjust="spacingAndGlyphs">一抽入魂 ・ 每抽必中</text>
    <rect x="128" y="150" width="154" height="44" rx="6" fill="#fff"/>
    ${bars}
    <text x="205" y="189" text-anchor="middle" font-family="monospace" font-size="7.5" fill="#111827" letter-spacing="1.5">HC-404 ${esc(serial)}</text>
    ${inlineSvg(mascot, 288, 138, 58, 58)}
    <path d="${sparklePath(340, 42, 8)}" fill="#fff" opacity=".9"/>
    <path d="${starPath(222, 40, 6, 2.6)}" fill="${th.ink}" opacity=".9"/>
  </g>
  <path d="${stubPath()}" fill="none" stroke="${th.cut}" stroke-width="1.2"/>`);
}

// 切割線（疊在最上層，撕掉後就是洞的邊）
export function cutLineSVG(th) {
  return svg(`0 0 ${TK.W} ${TK.H}`, `<path d="${cutLinePath()}" fill="none" stroke="${th.cut}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`);
}

// 小籤片背面＝開獎聯（Fig.3）。座標是鏡像（翻過來看），full=true 時和整張籤同一個座標（撕的時候翻起的那片用）
export function stubBackSVG(prize, { full = false, curlId = '' } = {}) {
  const tier = prize.tier;
  const [band, light, glow] = TIER_BAND[tier] || TIER_BAND.F;
  const cp = nid('bc'), gl = nid('bg'), bl = nid('bb');
  const cx = 150;
  const name = String(prize.name || '');
  const nm = name.length > 13 ? name.slice(0, 12) + '…' : name;
  const vb = full ? `0 0 ${TK.W} ${TK.H}` : '26 19 276 202';
  return svgFit(vb, `
  <defs>
    <clipPath id="${cp}"><path d="${stubPath(true)}"/></clipPath>
    <radialGradient id="${gl}" cx="${cx}" cy="128" r="92" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${glow}" stop-opacity=".42"/><stop offset=".55" stop-color="${glow}" stop-opacity=".1"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>
    <filter id="${bl}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>
    ${curlId ? `<linearGradient id="${curlId}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".34"/><stop offset=".22" stop-color="#fff" stop-opacity=".16"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>` : ''}
  </defs>
  <g clip-path="url(#${cp})">
    <rect x="0" y="0" width="${TK.W}" height="58" fill="${band}"/>
    <rect x="0" y="58" width="${TK.W}" height="20" fill="#f8fafc"/>
    <rect x="0" y="78" width="${TK.W}" height="106" fill="#0a0c12"/>
    <rect x="0" y="78" width="${TK.W}" height="106" fill="url(#${gl})"/>
    <rect x="0" y="184" width="${TK.W}" height="40" fill="${light}"/>
    <rect x="0" y="56" width="${TK.W}" height="2" fill="#000" opacity=".25"/><rect x="0" y="184" width="${TK.W}" height="2" fill="#000" opacity=".25"/>
    <text x="${cx}" y="45" text-anchor="middle" ${FONT} font-size="15" font-weight="900" fill="#fff" letter-spacing="5">此券本館收回</text>
    <text x="${cx}" y="71.5" text-anchor="middle" ${FONT} font-size="9.6" font-weight="700" fill="#1f2937" letter-spacing=".6">如有任何問題請與編號 404 聯繫</text>
    <text x="${cx - 12}" y="160" text-anchor="middle" font-family="'Arial Black', Huninn, sans-serif" font-size="76" font-weight="900" fill="${glow}" filter="url(#${bl})" opacity=".85">${esc(tier)}</text>
    <text x="${cx - 12}" y="160" text-anchor="middle" font-family="'Arial Black', Huninn, sans-serif" font-size="76" font-weight="900" fill="#fff">${esc(tier)}</text>
    <text x="${cx + 34}" y="160" text-anchor="middle" ${FONT} font-size="24" font-weight="900" fill="#fff">賞</text>
    <text x="${cx}" y="177" text-anchor="middle" ${FONT} font-size="10.5" fill="#cbd5e1" letter-spacing="1">${esc(nm)}</text>
    <text x="${cx}" y="207" text-anchor="middle" ${FONT} font-size="14" font-weight="900" fill="#111827" letter-spacing="5">僅限本館內使用</text>
    ${curlId ? `<rect width="${TK.W}" height="${TK.H}" fill="url(#${curlId})"/>` : ''}
  </g>
  <path d="${stubPath(true)}" fill="none" stroke="#000" stroke-width="1" opacity=".35"/>`, full ? 'class="flap-svg" preserveAspectRatio="none"' : 'class="stub-svg"');
}

// 海報上貼的小籤片（Fig.2）
export function stubMiniSVG(prize) {
  const tier = prize.tier;
  const [band, light, glow] = TIER_BAND[tier] || TIER_BAND.F;
  const cp = nid('mc'), gl = nid('mg');
  const cx = 150;
  return svgFit('26 19 276 202', `
  <defs>
    <clipPath id="${cp}"><path d="${stubPath(true)}"/></clipPath>
    <radialGradient id="${gl}" cx="${cx}" cy="130" r="90" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${glow}" stop-opacity=".38"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>
  </defs>
  <g clip-path="url(#${cp})">
    <rect x="0" y="0" width="${TK.W}" height="62" fill="${band}"/>
    <rect x="0" y="62" width="${TK.W}" height="12" fill="#f8fafc"/>
    <rect x="0" y="74" width="${TK.W}" height="104" fill="#0a0c12"/>
    <rect x="0" y="74" width="${TK.W}" height="104" fill="url(#${gl})"/>
    <rect x="0" y="178" width="${TK.W}" height="46" fill="${light}"/>
    <text x="${cx}" y="53" text-anchor="middle" ${FONT} font-size="26" font-weight="900" fill="#fff" letter-spacing="6">灰辰賞</text>
    <text x="${cx - 14}" y="160" text-anchor="middle" font-family="'Arial Black', Huninn, sans-serif" font-size="88" font-weight="900" fill="#fff">${esc(tier)}</text>
    <text x="${cx + 40}" y="160" text-anchor="middle" ${FONT} font-size="30" font-weight="900" fill="#fff">賞</text>
    <text x="${cx}" y="211" text-anchor="middle" font-family="'Arial Black', Huninn, sans-serif" font-size="27" font-weight="900" fill="#1f2937" letter-spacing="2">${esc(prize.id)}</text>
  </g>
  <path d="${stubPath(true)}" fill="none" stroke="#000" stroke-width="2" opacity=".3"/>`, 'class="stub-svg"');
}

// 盒子裡的籤（從上面看的小張籤紙，和撕籤時同一個切割線，花色依主題）
export function ticketMiniFrontSVG(th, serial = '') {
  const pg = nid('mp'), sg = nid('ms'), cp = nid('mc');
  const sc = 0.25; // 384×240 → 96×60
  const r = seeded((parseInt(serial, 10) || 7) + th.id.length * 31);
  const bars = (() => { let x = 41, o = ''; while (x < 69) { const w = r() < 0.5 ? 0.9 : 0.5; o += `<rect x="${f(x)}" y="43.5" width="${w}" height="4.5" fill="#111827"/>`; x += w + (r() < 0.5 ? 0.6 : 1.1); } return o; })();
  const pearl = pearlLayer(96, 60, (parseInt(serial, 10) || 7) + th.id.length, { tab: 18, stars: 14 });
  const ch = nid('mch'), oc = nid('moc');
  return svgFit('0 0 96 60', `
  <defs>
    ${pearl.defs}${chromeStroke(ch)}<clipPath id="${oc}"><rect x=".6" y=".6" width="94.8" height="58.8" rx="4"/></clipPath>
    <linearGradient id="${sg}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${th.stub[0]}"/><stop offset="1" stop-color="${th.stub[1]}"/></linearGradient>
    <clipPath id="${cp}"><path d="${stubPath()}" transform="scale(${sc})"/></clipPath>
  </defs>
  <g clip-path="url(#${oc})">${pearl.body}</g>
  <rect x=".6" y=".6" width="94.8" height="58.8" rx="4" fill="none" stroke="url(#${ch})" stroke-width="1.5"/>
  <line x1="18" y1="2.5" x2="18" y2="57.5" stroke="${PEARL_INK}" stroke-width=".5" stroke-dasharray="1.2 1" opacity=".55"/>
  ${[0, 1, 2, 3, 4].map((i) => `<rect x="7.5" y="${f(9 + i * 5.2)}" width="3.2" height="3.2" rx=".6" fill="${PEARL_INK}" opacity=".8"/>`).join('')}
  <rect x="3.2" y="42" width="11" height="11" rx="1" fill="#fff" opacity=".9"/>
  <g clip-path="url(#${cp})">
    <rect width="96" height="60" fill="url(#${sg})"/>
    <circle cx="40" cy="22" r="8.5" fill="#1e2f7a" stroke="#fff" stroke-width="1"/>
    <rect x="29" y="19.5" width="22" height="5" rx="1" fill="#e11d48"/>
    <rect x="58" y="13" width="26" height="4" rx="2" fill="${th.ink}" opacity=".85"/>
    <rect x="60" y="20" width="22" height="7" rx="2" fill="${th.title}" stroke="${th.stroke}" stroke-width=".8"/>
    <rect x="59" y="29.5" width="24" height="4.5" rx="2.2" fill="${th.pill}"/>
    <rect x="32" y="40" width="40" height="11" rx="1.6" fill="#fff"/>
    ${bars}
    <rect x="21.5" y="17.5" width="8" height="25" fill="#fff" opacity=".9"/>
  </g>
  <path d="${stubPath()}" transform="scale(${sc})" fill="none" stroke="${th.cut}" stroke-width="3.4"/>`, 'class="kt-svg"');
}

// 盒子裡的籤堆（看起來滿滿一箱；抽越多會越低）
export function pileBedSVG(seed = 3) {
  const r = seeded(seed);
  let o = '';
  for (let i = 0; i < 90; i++) {
    const th = THEMES[Math.floor(r() * THEMES.length)];
    const x = r() * 250 - 10, y = r() * 160 - 8, a = Math.floor(r() * 180);
    o += `<g transform="translate(${f(x)} ${f(y)}) rotate(${a} 12 7.5)"><rect width="24" height="15" rx="1.5" fill="${['#f3e8ff', '#fce7f3', '#e0f2fe', '#f8fafc', '#fbe3d6'][Math.floor(r() * 5)]}" stroke="#c3cad8" stroke-width=".8"/><rect x="5" y="2" width="17" height="11" rx="1" fill="${th.stub[0]}" stroke="${th.cut}" stroke-width=".7"/></g>`;
  }
  return svg('0 0 260 170', `<rect width="260" height="170" fill="#b98c5a"/>${o}<rect width="260" height="170" fill="#000" opacity=".12"/>`);
}

// 盒子裡站著的籤（細長卡，上緣露出盒口）
export function ticketTopSVG(th) {
  const p = nid('tt');
  return svg('0 0 40 160', `<defs><linearGradient id="${p}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${th.paper[0]}"/><stop offset="1" stop-color="${th.paper[1]}"/></linearGradient></defs>
  <rect x="1" y="1" width="38" height="158" rx="5" fill="url(#${p})" stroke="${th.border}" stroke-width="2"/>
  <rect x="4" y="6" width="32" height="18" rx="3" fill="${th.tab}"/><text x="20" y="19" text-anchor="middle" ${FONT} font-size="8.6" fill="${th.tabInk}">灰辰賞</text>
  <path d="${starPath(20, 36, 7, 3)}" fill="${th.cut}"/>
  <path d="M6 50 h28 v98 h-28Z" fill="none" stroke="${th.cut}" stroke-width="1.6" stroke-dasharray="4 2.5"/>
  <rect x="9" y="56" width="22" height="86" rx="2" fill="${th.stub[0]}" opacity=".85"/>`);
}

// LAST ONE 金色籤
export function lastTicketSVG() {
  const g = nid('lt');
  return svgFit('0 0 360 240', `<defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fef08a"/><stop offset=".5" stop-color="#eab308"/><stop offset="1" stop-color="#a16207"/></linearGradient></defs>
  <rect x="4" y="4" width="352" height="232" rx="18" fill="url(#${g})" stroke="#713f12" stroke-width="4"/>
  <rect x="22" y="22" width="316" height="196" rx="12" fill="#111827"/>
  ${[...Array(18)].map((_, i) => { const r = seeded(i + 3); return `<path d="${sparklePath(f(40 + r() * 280), f(40 + r() * 160), f(2 + r() * 5))}" fill="#fde047" opacity=".8"/>`; }).join('')}
  <text x="180" y="98" text-anchor="middle" ${FONT} font-size="46" fill="#fde047" letter-spacing="3">LAST ONE</text>
  <text x="180" y="136" text-anchor="middle" ${FONT} font-size="20" fill="#fff" letter-spacing="6">最終賞</text>
  ${inlineSvg(dustSVG({ mood: 'proud', shadow: false }), 40, 140, 70, 70)}
  ${inlineSvg(penguinSVG({ mood: 'happy', shadow: false }), 250, 140, 70, 70)}
  <text x="180" y="196" text-anchor="middle" ${FONT} font-size="11" fill="#fcd34d">整箱清空認證 ・ 宇宙時空管理局</text>`);
}

export function kindIconSVG(kind, tier) {
  switch (kind) {
    case 'tissue': return STICKERS.tissue();
    case 'cake': return STICKERS.strawberry();
    case 'certificate': return svgFit('0 0 100 100', `<rect x="12" y="18" width="76" height="64" rx="4" fill="#fef3c7" stroke="#a16207" stroke-width="5"/><path d="M26 38 H74 M26 52 H74 M26 66 H56" stroke="#a16207" stroke-width="4" stroke-linecap="round"/><circle cx="72" cy="72" r="12" fill="#dc2626" stroke="#7f1d1d" stroke-width="3"/>`);
    case 'stampcard': return svgFit('0 0 100 100', `<rect x="8" y="22" width="84" height="56" rx="8" fill="#fff" stroke="#be185d" stroke-width="5"/>${[0, 1, 2, 3, 4].map((i) => `<circle cx="${22 + i * 14}" cy="50" r="6" fill="${i < 3 ? '#f472b6' : 'none'}" stroke="#be185d" stroke-width="3"/>`).join('')}`);
    case 'rolecard': return svgFit('0 0 100 100', `<rect x="10" y="20" width="80" height="60" rx="8" fill="#1e3a8a" stroke="#0b1222" stroke-width="5"/><rect x="18" y="30" width="26" height="32" rx="4" fill="#bfdbfe"/><path d="M52 36 H80 M52 48 H80 M52 60 H72" stroke="#fde047" stroke-width="4" stroke-linecap="round"/>`);
    case 'postcards': return svgFit('0 0 100 100', `<rect x="10" y="22" width="80" height="56" rx="5" fill="#fff" stroke="#0f766e" stroke-width="5"/><rect x="66" y="30" width="16" height="18" fill="#99f6e4" stroke="#0f766e" stroke-width="2"/><path d="M18 42 H56 M18 54 H56 M18 66 H46" stroke="#0f766e" stroke-width="3.5" stroke-linecap="round"/>`);
    case 'photocard': return svgFit('0 0 100 100', `<rect x="18" y="10" width="64" height="80" rx="4" fill="#fff" stroke="#334155" stroke-width="5"/><rect x="26" y="18" width="48" height="46" fill="#7dd3fc"/><circle cx="40" cy="36" r="6" fill="#fde047"/><path d="M26 64 L44 46 L56 56 L64 50 L74 64Z" fill="#16a34a"/>`);
    case 'notebook': return svgFit('0 0 100 100', `<rect x="20" y="10" width="62" height="80" rx="5" fill="#86efac" stroke="#166534" stroke-width="5"/>${[22, 36, 50, 64, 78].map((y) => `<circle cx="20" cy="${y}" r="4" fill="#fff" stroke="#166534" stroke-width="2.5"/>`).join('')}<rect x="34" y="26" width="36" height="16" rx="3" fill="#fff"/>`);
    case 'manual': return svgFit('0 0 100 100', `<path d="M24 82 L30 36 H70 L76 82Z" fill="#fde68a" stroke="#a16207" stroke-width="5" stroke-linejoin="round"/><ellipse cx="50" cy="36" rx="20" ry="6" fill="#f59e0b" stroke="#a16207" stroke-width="4"/><path d="M40 56 H60" stroke="#a16207" stroke-width="4" stroke-linecap="round"/>`);
    default: return tier === 'F' ? STICKERS.ghost() : svgFit('0 0 100 100', `<path d="M14 20 H86 Q92 20 92 26 V64 Q92 70 86 70 H46 L28 86 L32 70 H14 Q8 70 8 64 V26 Q8 20 14 20Z" fill="#fff" stroke="#be185d" stroke-width="5" stroke-linejoin="round"/><text x="50" y="58" text-anchor="middle" ${FONT} font-size="34" fill="#be185d">!?</text>`);
  }
}
