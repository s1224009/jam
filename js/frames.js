// 拍貼模板（v7.1）：一次 3 張照片。版型：直條 600×1800（strip）、4×6 卡片 1200×1800（card）。
// 系列：Y2K、文青、可愛、夢幻、聖誕。全部用 Canvas 畫，貼紙來自 art.js 的 SVG。
import { svgImage, STICKERS, dustSVG, penguinSVG, badgeSVG, bubbleSVG, seeded, appMarkSVG, emblemSVG } from './art.js';
import { ensureFont } from './device.js';
import { dateStamp } from './ui.js';

export const SIZES = { strip: { W: 600, H: 1800 }, card: { W: 1200, H: 1800 } };
export const SERIES = ['Y2K', '文青', '可愛', '夢幻', '聖誕'];
const CUTE = (px) => `${px}px Huninn, "PingFang TC", "Noto Sans TC", "Noto Sans CJK TC", "Microsoft JhengHei", sans-serif`;
const BOLD = (px) => `900 ${px}px Huninn, "Arial Rounded MT Bold", "PingFang TC", "Noto Sans TC", sans-serif`;
const SERIF = (px) => `bold ${px}px "Songti TC", "Noto Serif TC", "Noto Serif CJK TC", "PMingLiU", Georgia, serif`;
const SERIF_I = (px) => `italic ${px}px Georgia, "Times New Roman", "Songti TC", serif`;
const MONO = (px) => `bold ${px}px "Courier New", ui-monospace, monospace`;

// ---------- 貼紙圖片 ----------
let ART = null;
export async function prepareArt() {
  if (ART) return ART;
  const S = STICKERS;
  const defs = {
    dust: dustSVG({ shadow: false }), dustHappy: dustSVG({ mood: 'happy', shadow: false }), dustWink: dustSVG({ mood: 'wink', shadow: false }),
    dustShock: dustSVG({ mood: 'shock', shadow: false }), dustProud: dustSVG({ mood: 'proud', shadow: false }), dustSleep: dustSVG({ mood: 'sleep', shadow: false }),
    dustPink: dustSVG({ tint: 'pink', mood: 'happy', shadow: false }), dustLilac: dustSVG({ tint: 'lilac', mood: 'wink', shadow: false }),
    dustHat: dustSVG({ hat: true, mood: 'happy', shadow: false }), dustHelm: dustSVG({ helm: true, mood: 'happy', shadow: false }),
    penguin: penguinSVG({ shadow: false }), penguinWink: penguinSVG({ mood: 'wink', shadow: false }), penguinHappy: penguinSVG({ mood: 'happy', shadow: false }),
    penguinHat: penguinSVG({ hat: true, mood: 'happy', shadow: false }), penguinHelm: penguinSVG({ helm: true, mood: 'wink', shadow: false }),
    star: S.star(), starPink: S.star('#f9a8d4', '#9d174d'), starWhite: S.star('#fff', '#94a3b8'), starBlue: S.star('#7dd3fc', '#0369a1'), starLime: S.star('#bef264', '#4d7c0f'),
    heart: S.heart(), heartRed: S.heart('#ef4444', '#7f1d1d'), heartLilac: S.heart('#c4b5fd', '#5b21b6'), heartBlue: S.heart('#93c5fd', '#1d4ed8'),
    sparkle: S.sparkle('#fff'), sparkleGold: S.sparkle('#fde047'), sparklePink: S.sparkle('#f9a8d4'), sparkleBlue: S.sparkle('#a5f3fc'), sparkleLilac: S.sparkle('#ddd6fe'),
    bow: S.bow(), bowRed: S.bow('#ef4444', '#7f1d1d'), bowBlue: S.bow('#93c5fd', '#1e40af'), cloud: S.cloud(), cloudPink: S.cloud('#fff1f8', '#f9a8d4'), moon: S.moon(), planet: S.planet(), ghost: S.ghost(),
    strawberry: S.strawberry(), egg: S.egg(), tissue: S.tissue(), drink: S.drink(),
    candy: S.candy(), holly: S.holly(), snowman: S.snowman(), tree: S.tree(),
    gift: S.gift(), giftG: S.gift('#16a34a', '#fde047'), snowflake: S.snowflake(), snowflakeW: S.snowflake('#fff'),
    bell: S.bell(), ornament: S.ornament(), ornamentR: S.ornament('#ef4444'), mitten: S.mitten(),
    badge: badgeSVG(), badgePink: badgeSVG('#f9a8d4', '#9d174d'), bubble: bubbleSVG(), bubblePink: bubbleSVG('#fff', '#be185d'), bubbleBlue: bubbleSVG('#fff', '#1d4ed8'),
    butterfly: S.butterfly(), butterflyBlue: S.butterfly('#a5f3fc', '#f0abfc', '#1e3a8a'), butterflyGold: S.butterfly('#fde68a', '#fdba74', '#92400e'),
    smiley: S.smiley(), smileyPink: S.smiley('#f9a8d4'), cherry: S.cherry(), shell: S.shell(), shellBlue: S.shell('#bae6fd', '#0369a1'),
    pixelHeart: S.pixelHeart(), pixelHeartBlue: S.pixelHeart('#60a5fa'), pixelHeartLime: S.pixelHeart('#a3e635'), cursor: S.cursor(),
    folder: S.folder(), folderPink: S.folder('#fbcfe8'), flower: S.flower(), flowerY: S.flower('#fde68a', '#fb923c', '#9a3412'), flowerW: S.flower('#ffffff', '#fde047', '#94a3b8'),
    leaf: S.leaf(), leafBrown: S.leaf('#d6b88c', '#78350f'), pearl: S.pearl(), flame: S.flame(), phone: S.phone(), phoneBlue: S.phone('#93c5fd'),
    appMark: appMarkSVG(), kujiLogo: emblemSVG(),
  };
  const pairs = await Promise.all(Object.entries(defs).map(async ([k, v]) => [k, await svgImage('fr_' + k, v)]));
  ART = Object.fromEntries(pairs);
  await ensureFont('灰辰賞宇宙中的快報號外本報記者拍到你了哇靠100分企鵝灰塵星塵紫夜草莓牛奶目擊現場黃色野餐墊人魚泡泡月亮夢境那天的我們HUICHENPENGUINMERRYCHRISTMASPURIJELLY0123456789.');
  return ART;
}

// ---------- 形狀 ----------
function rr(g, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
function bumps(g, x, y, w, h, b) {
  g.rect(x + b * 0.7, y + b * 0.7, w - b * 1.4, h - b * 1.4);
  const nx = Math.max(2, Math.round((w - 2 * b) / (b * 1.45))), ny = Math.max(2, Math.round((h - 2 * b) / (b * 1.45)));
  const c = (cx, cy) => { g.moveTo(cx + b, cy); g.arc(cx, cy, b, 0, Math.PI * 2); };
  for (let i = 0; i <= nx; i++) { const cx = x + b + (w - 2 * b) * i / nx; c(cx, y + b); c(cx, y + h - b); }
  for (let j = 1; j < ny; j++) { const cy = y + b + (h - 2 * b) * j / ny; c(x + b, cy); c(x + w - b, cy); }
}
function heartP(g, x, y, w, h) {
  const cx = x + w / 2;
  g.moveTo(cx, y + h * 0.28);
  g.bezierCurveTo(cx - w * 0.06, y + h * 0.02, x - w * 0.02, y - h * 0.02, x, y + h * 0.33);
  g.bezierCurveTo(x + w * 0.02, y + h * 0.62, cx - w * 0.18, y + h * 0.8, cx, y + h);
  g.bezierCurveTo(cx + w * 0.18, y + h * 0.8, x + w * 0.98, y + h * 0.62, x + w, y + h * 0.33);
  g.bezierCurveTo(x + w * 1.02, y - h * 0.02, cx + w * 0.06, y + h * 0.02, cx, y + h * 0.28);
  g.closePath();
}
function archP(g, x, y, w, h) {
  const r = w / 2;
  g.moveTo(x, y + h); g.lineTo(x, y + r); g.arc(x + r, y + r, r, Math.PI, 0); g.lineTo(x + w, y + h); g.closePath();
}
function shapePath(g, s, x, y, w, h) {
  g.beginPath();
  switch (s.shape) {
    case 'cloud': bumps(g, x, y, w, h, s.bump || 34); break;
    case 'scallop': bumps(g, x, y, w, h, s.bump || 16); break;
    case 'heart': heartP(g, x, y, w, h); break;
    case 'oval': g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); break;
    case 'arch': archP(g, x, y, w, h); break;
    default: rr(g, x, y, w, h, s.r != null ? s.r : 18);
  }
}
function withRot(g, s, fn) {
  if (!s.rot) { fn(); return; }
  const cx = s.x + s.w / 2, cy = s.y + s.h / 2;
  g.save(); g.translate(cx, cy); g.rotate(s.rot * Math.PI / 180); g.translate(-cx, -cy); fn(); g.restore();
}
function drawCover(g, img, x, y, w, h) {
  const iw = img.width || img.videoWidth, ih = img.height || img.videoHeight;
  const sc = Math.max(w / iw, h / ih);
  const sw = w / sc, sh = h / sc;
  g.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, w, h);
}
function photoIn(g, s, img, { pad = 0, tint = null } = {}) {
  withRot(g, s, () => {
    const x = s.x + pad, y = s.y + pad, w = s.w - pad * 2, h = s.h - pad * 2;
    g.save(); shapePath(g, s, x, y, w, h); g.clip();
    if (img) drawCover(g, img, x, y, w, h);
    else { g.fillStyle = '#e2e8f0'; g.fill(); }
    if (tint) { g.fillStyle = tint; g.fillRect(x, y, w, h); }
    g.restore();
  });
}
function border(g, s, color, b, shadow = null) {
  withRot(g, s, () => {
    g.save();
    if (shadow) { g.shadowColor = shadow; g.shadowBlur = 14; g.shadowOffsetY = 6; }
    g.fillStyle = color;
    shapePath(g, Object.assign({}, s, { bump: (s.bump || 0) + (s.shape === 'cloud' || s.shape === 'scallop' ? b * 0.5 : 0), r: s.r != null ? s.r + b : undefined }), s.x - b, s.y - b, s.w + b * 2, s.h + b * 2);
    g.fill();
    g.restore();
  });
}
function chromeFill(g, x, y, w, h) {
  const gr = g.createLinearGradient(x, y, x + w * 0.3, y + h);
  [['#ffffff', 0], ['#cbd5e1', 0.2], ['#8a9bb3', 0.38], ['#f1f5f9', 0.55], ['#ffffff', 0.62], ['#94a3b8', 0.82], ['#e2e8f0', 1]].forEach(([c, o]) => gr.addColorStop(o, c));
  return gr;
}
function img(g, im, x, y, w, h = w, rot = 0, alpha = 1) {
  if (!im) return;
  g.save(); if (alpha !== 1) g.globalAlpha = alpha;
  g.translate(x + w / 2, y + h / 2); if (rot) g.rotate(rot * Math.PI / 180); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore();
}
function text(g, t, x, y, { font = CUTE(40), color = '#111', align = 'center', stroke = null, sw = 8, shadow = null, spacing = 0, rot = 0 } = {}) {
  g.save(); g.font = font; g.textAlign = align; g.textBaseline = 'alphabetic';
  if ('letterSpacing' in g && spacing) g.letterSpacing = spacing + 'px';
  if (rot) { g.translate(x, y); g.rotate(rot * Math.PI / 180); x = 0; y = 0; }
  if (shadow) { g.shadowColor = shadow; g.shadowBlur = 10; g.shadowOffsetY = 3; }
  if (stroke) { g.lineJoin = 'round'; g.strokeStyle = stroke; g.lineWidth = sw; g.strokeText(t, x, y); }
  g.shadowColor = 'transparent';
  g.fillStyle = color; g.fillText(t, x, y); g.restore();
}
// 液態鉻字：深色外框＋金屬漸層＋白色高光
function chromeText(g, t, x, y, size, { outline = '#1e1b4b', glow = null, spacing = 2, font = BOLD, rot = 0 } = {}) {
  g.save(); g.font = font(size); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  if ('letterSpacing' in g) g.letterSpacing = spacing + 'px';
  if (rot) { g.translate(x, y); g.rotate(rot * Math.PI / 180); x = 0; y = 0; }
  g.lineJoin = 'round';
  if (glow) { g.shadowColor = glow; g.shadowBlur = size * 0.4; }
  g.strokeStyle = outline; g.lineWidth = size * 0.24; g.strokeText(t, x, y);
  g.shadowColor = 'transparent'; g.shadowBlur = 0;
  const gr = g.createLinearGradient(0, y - size * 0.82, 0, y + size * 0.08);
  [['#ffffff', 0], ['#e9eef5', 0.38], ['#7f8ea6', 0.5], ['#d7dee8', 0.64], ['#ffffff', 0.86], ['#b8c4d4', 1]].forEach(([c, o]) => gr.addColorStop(o, c));
  g.fillStyle = gr; g.fillText(t, x, y);
  g.lineWidth = Math.max(1.5, size * 0.035); g.strokeStyle = 'rgba(255,255,255,.95)'; g.strokeText(t, x, y);
  g.restore();
}
// 泡泡字：粗彩色外框＋白字
function bubbleWord(g, t, x, y, size, fill, outline, { spacing = 3, rot = 0, shadow = 'rgba(0,0,0,.18)' } = {}) {
  g.save(); g.font = BOLD(size); g.textAlign = 'center';
  if ('letterSpacing' in g) g.letterSpacing = spacing + 'px';
  if (rot) { g.translate(x, y); g.rotate(rot * Math.PI / 180); x = 0; y = 0; }
  g.lineJoin = 'round';
  g.shadowColor = shadow; g.shadowOffsetY = size * 0.08; g.shadowBlur = 0;
  g.strokeStyle = outline; g.lineWidth = size * 0.3; g.strokeText(t, x, y);
  g.shadowColor = 'transparent';
  g.strokeStyle = '#fff'; g.lineWidth = size * 0.14; g.strokeText(t, x, y);
  g.fillStyle = fill; g.fillText(t, x, y);
  g.restore();
}
function badgeText(g, A, x, y, size, label, sub = '', color = '#7c2d12', which = 'badge') {
  img(g, A[which], x, y, size, size, -10);
  g.save(); g.translate(x + size / 2, y + size / 2); g.rotate(-10 * Math.PI / 180);
  text(g, label, 0, sub ? size * 0.06 : size * 0.12, { font: CUTE(Math.round(size * 0.3)), color });
  if (sub) text(g, sub, 0, size * 0.3, { font: CUTE(Math.round(size * 0.14)), color });
  g.restore();
}
function bubbleText(g, A, x, y, w, label, which = 'bubble', color = '#111827', rot = 0) {
  const hgt = w * 90 / 140;
  img(g, A[which], x, y, w, hgt, rot);
  g.save(); g.translate(x + w / 2, y + hgt * 0.47); g.rotate(rot * Math.PI / 180);
  text(g, label, 0, w * 0.1, { font: CUTE(Math.round(w * 0.24)), color });
  g.restore();
}
function dots(g, W, H, color, step, r) {
  g.fillStyle = color;
  for (let y = step / 2; y < H; y += step) for (let x = (Math.floor(y / step) % 2 ? step / 2 : 0) + step / 4; x < W; x += step) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
}
function starfield(g, W, H, n, seed = 7) {
  const rnd = seeded(seed);
  for (let i = 0; i < n; i++) { g.fillStyle = `rgba(255,255,255,${(0.25 + rnd() * 0.7).toFixed(2)})`; const s = rnd() < 0.15 ? 4 : 2; g.fillRect(rnd() * W, rnd() * H, s, s); }
}
function holo(g, W, H, cols = ['#ffcdee', '#e4c9ff', '#c4e7ff', '#cdfff0', '#fff1c2', '#ffcdee']) {
  const gr = g.createLinearGradient(0, 0, W, H);
  cols.forEach((c, i) => gr.addColorStop(i / (cols.length - 1), c));
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.save(); g.globalAlpha = 0.32; g.fillStyle = '#fff';
  for (let k = -H; k < W + H; k += 280) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 80, 0); g.lineTo(k + 80 - H * 0.45, H); g.lineTo(k - H * 0.45, H); g.closePath(); g.fill(); }
  g.restore();
}
function sparkles(g, A, W, H, n, seed, keys = ['sparkle', 'sparklePink', 'sparkleBlue'], min = 18, max = 46, alpha = 0.9) {
  const rnd = seeded(seed);
  for (let i = 0; i < n; i++) { const s = min + rnd() * (max - min); img(g, A[keys[i % keys.length]], rnd() * (W - s), rnd() * (H - s), s, s, 0, alpha); }
}
function gingham(g, W, H, base, line, size = 48) {
  g.fillStyle = base; g.fillRect(0, 0, W, H);
  g.fillStyle = line;
  for (let x = 0; x < W; x += size * 2) g.fillRect(x, 0, size, H);
  for (let y = 0; y < H; y += size * 2) g.fillRect(0, y, W, size);
}
function washi(g, x, y, w, h, rot, color, stripe = 'rgba(255,255,255,.55)') {
  g.save(); g.translate(x, y); g.rotate(rot * Math.PI / 180);
  g.globalAlpha = 0.82; g.fillStyle = color;
  g.beginPath(); g.moveTo(-w / 2, -h / 2);
  for (let i = 0; i <= 6; i++) g.lineTo(-w / 2 + (i % 2 ? 4 : 0), -h / 2 + (h * i) / 6);
  g.lineTo(w / 2, h / 2);
  for (let i = 6; i >= 0; i--) g.lineTo(w / 2 - (i % 2 ? 4 : 0), -h / 2 + (h * i) / 6);
  g.closePath(); g.fill();
  g.globalAlpha = 0.9; g.fillStyle = stripe;
  for (let k = -w / 2 + 6; k < w / 2; k += 22) g.fillRect(k, -h / 2, 8, h);
  g.restore();
}
function lcd(g, t, x, y, size, color = '#f472b6', align = 'center') {
  g.save(); g.font = MONO(size); g.textAlign = align;
  if ('letterSpacing' in g) g.letterSpacing = Math.round(size * 0.18) + 'px';
  g.shadowColor = color; g.shadowBlur = size * 0.5; g.fillStyle = color; g.fillText(t, x, y); g.restore();
}

// ---------- 版型（3 格） ----------
const STRIP3 = (shape = 'rect', extra = {}) => [236, 686, 1136].map((y) => Object.assign({ x: 50, y, w: 500, h: 410, shape }, extra));
const CARD_BIG = (extra = {}, sm = {}) => [
  Object.assign({ x: 70, y: 280, w: 1060, h: 660, shape: 'rect', r: 24 }, extra),
  Object.assign({ x: 70, y: 1000, w: 510, h: 560, shape: 'rect', r: 24 }, extra, sm),
  Object.assign({ x: 620, y: 1000, w: 510, h: 560, shape: 'rect', r: 24 }, extra, sm)];
const CARD_ROWS = (extra = {}) => [250, 740, 1230].map((y) => Object.assign({ x: 90, y, w: 1020, h: 440, shape: 'rect', r: 16 }, extra));

export const FRAMES = [
  // ================= Y2K =================
  { id: 'y2k-chrome', name: 'Y2K 液態鉻', series: 'Y2K', layout: 'strip', slots: STRIP3('rect', { r: 34 }),
    draw(g, W, H, A, shots) {
      holo(g, W, H);
      sparkles(g, A, W, H, 26, 41, ['sparkle', 'sparkleLilac', 'sparkleBlue'], 14, 38, 0.85);
      chromeText(g, 'HUICHEN', W / 2, 136, 96, { outline: '#4c1d95', glow: 'rgba(244,114,182,.9)', spacing: 4 });
      text(g, '♡ 宇宙中的灰辰 ♡', W / 2, 196, { font: CUTE(30), color: '#7c3aed', spacing: 6, stroke: '#fff', sw: 8 });
      this.slots.forEach((s, i) => { border(g, s, chromeFill(g, s.x, s.y, s.w, s.h), 16, 'rgba(76,29,149,.35)'); border(g, s, '#ffffff', 4); photoIn(g, s, shots[i]); });
      img(g, A.butterfly, -6, 170, 132, 110, -14); img(g, A.sparkleBlue, 500, 30, 76, 76); img(g, A.pixelHeart, 486, 600, 86, 86, 8);
      img(g, A.butterflyBlue, 458, 1046, 140, 116, 12); img(g, A.starPink, 8, 1080, 70, 70, -10); img(g, A.smiley, 470, 1500, 96, 96, 10);
      chromeText(g, 'Y2K', 150, 1690, 104, { outline: '#be185d', glow: 'rgba(125,211,252,.9)', spacing: 6 });
      lcd(g, dateStamp(), 420, 1660, 34, '#db2777');
      lcd(g, '♡ PURI PURI ♡', 420, 1712, 26, '#7c3aed');
      img(g, A.pixelHeartBlue, 50, 1586, 50, 50, -6); img(g, A.sparkleGold, 520, 1730, 50, 50);
    } },
  { id: 'y2k-window', name: 'Y2K 像素視窗', series: 'Y2K', layout: 'card', slots: CARD_BIG({ r: 4, y: 316, h: 600 }, { y: 1044, h: 500 }),
    draw(g, W, H, A, shots) {
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#c7d2fe'); gr.addColorStop(1, '#fbcfe8');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(255,255,255,.55)';
      const rnd = seeded(8); for (let i = 0; i < 16; i++) { const x = rnd() * W, y = rnd() * H; for (let k = 0; k < 4; k++) g.fillRect(x + k * 24, y + (k % 2) * 12, 24, 24); }
      // 頂部標題視窗
      g.fillStyle = '#fff'; g.beginPath(); rr(g, 60, 50, W - 120, 170, 10); g.fill();
      const tb = g.createLinearGradient(60, 0, W - 60, 0); tb.addColorStop(0, '#ff7ad9'); tb.addColorStop(1, '#7aa2ff');
      g.fillStyle = tb; g.fillRect(60, 50, W - 120, 54);
      text(g, 'PURI_PURI.exe', 86, 88, { font: MONO(30), color: '#fff', align: 'left' });
      ['_', '□', '×'].forEach((c, i) => { const x = W - 220 + i * 52; g.fillStyle = '#e5e7eb'; g.fillRect(x, 60, 40, 34); g.strokeStyle = '#6b7280'; g.lineWidth = 2; g.strokeRect(x, 60, 40, 34); text(g, c, x + 20, 86, { font: MONO(24), color: '#111827' }); });
      text(g, '宇宙中的灰辰 ・ 拍貼紀錄', W / 2, 172, { font: CUTE(50), color: '#4338ca', spacing: 4 });
      g.fillStyle = '#e0e7ff'; g.fillRect(100, 192, W - 200, 14); g.fillStyle = '#ec4899'; g.fillRect(100, 192, (W - 200) * 0.82, 14);
      const titles = ['灰灰.jpg', '企企.png', '我們.bmp'];
      this.slots.forEach((s, i) => {
        g.save(); g.shadowColor = 'rgba(67,56,202,.35)'; g.shadowBlur = 18; g.shadowOffsetY = 8;
        g.fillStyle = '#f1f5f9'; g.fillRect(s.x - 12, s.y - 62, s.w + 24, s.h + 74); g.restore();
        g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(s.x - 12, s.y - 62, s.w + 24, s.h + 74);
        g.strokeStyle = '#64748b'; g.lineWidth = 2; g.strokeRect(s.x - 10, s.y - 60, s.w + 20, s.h + 70);
        const t = g.createLinearGradient(s.x, 0, s.x + s.w, 0); t.addColorStop(0, i === 0 ? '#7aa2ff' : i === 1 ? '#ff7ad9' : '#a78bfa'); t.addColorStop(1, '#c4b5fd');
        g.fillStyle = t; g.fillRect(s.x - 6, s.y - 56, s.w + 12, 46);
        text(g, titles[i], s.x + 10, s.y - 22, { font: MONO(28), color: '#fff', align: 'left' });
        g.fillStyle = '#e5e7eb'; g.fillRect(s.x + s.w - 44, s.y - 50, 36, 32); g.strokeStyle = '#6b7280'; g.strokeRect(s.x + s.w - 44, s.y - 50, 36, 32);
        text(g, '×', s.x + s.w - 26, s.y - 26, { font: MONO(26), color: '#111827' });
        photoIn(g, s, shots[i]);
      });
      img(g, A.cursor, 1030, 860, 70, 100, -8); img(g, A.pixelHeart, 32, 900, 80, 80, -6); img(g, A.butterfly, 1050, 990, 120, 100, 14);
      img(g, A.starLime, 30, 1500, 70, 70, -10); img(g, A.sparkleBlue, 560, 960, 60, 60);
      // 工作列
      g.fillStyle = '#e2e8f0'; g.fillRect(0, 1640, W, 90); g.fillStyle = '#fff'; g.fillRect(0, 1640, W, 4);
      g.fillStyle = '#f9a8d4'; g.beginPath(); rr(g, 20, 1656, 200, 58, 12); g.fill(); g.strokeStyle = '#be185d'; g.lineWidth = 3; g.stroke();
      text(g, '★ 開始', 120, 1698, { font: CUTE(36), color: '#831843' });
      img(g, A.folder, 250, 1650, 70, 58); text(g, '灰辰', 336, 1698, { font: CUTE(28), color: '#334155', align: 'left' });
      img(g, A.folderPink, 430, 1650, 70, 58); text(g, 'LOVE.exe', 516, 1698, { font: MONO(26), color: '#334155', align: 'left' });
      g.fillStyle = '#cbd5e1'; g.fillRect(W - 300, 1656, 280, 58);
      lcd(g, dateStamp(), W - 160, 1698, 30, '#1e3a8a');
      text(g, 'HUICHEN × PENGUIN ・ Y2K EDITION', W / 2, 1782, { font: MONO(26), color: '#6d28d9' });
    } },
  { id: 'y2k-jelly', name: 'Y2K 果凍糖', series: 'Y2K', layout: 'strip', slots: STRIP3('rect', { r: 40 }),
    draw(g, W, H, A, shots) {
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#d9f99d'); gr.addColorStop(0.5, '#bae6fd'); gr.addColorStop(1, '#fbcfe8');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      const rnd = seeded(13); const cols = ['rgba(244,114,182,.35)', 'rgba(56,189,248,.3)', 'rgba(163,230,53,.35)', 'rgba(167,139,250,.3)'];
      for (let i = 0; i < 26; i++) { const x = rnd() * W, y = rnd() * H, r = 18 + rnd() * 52; g.fillStyle = cols[i % 4]; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(x - r * 0.35, y - r * 0.4, r * 0.28, r * 0.16, -0.6, 0, Math.PI * 2); g.fill(); }
      bubbleWord(g, 'JELLY', W / 2, 128, 104, '#f472b6', '#9d174d', { spacing: 6 });
      text(g, '♡ 宇宙中的灰辰 ♡', W / 2, 196, { font: CUTE(30), color: '#0369a1', spacing: 4, stroke: '#fff', sw: 8 });
      const jc = ['#a3e635', '#f472b6', '#38bdf8'];
      this.slots.forEach((s, i) => {
        border(g, s, jc[i], 22, 'rgba(0,0,0,.18)');
        g.save(); g.globalAlpha = 0.55; g.fillStyle = '#fff'; g.beginPath(); rr(g, s.x - 8, s.y - 18, s.w + 16, 14, 7); g.fill(); g.restore();
        photoIn(g, s, shots[i]);
        g.save(); g.globalAlpha = 0.28; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(s.x + 90, s.y + 60, 60, 24, -0.5, 0, Math.PI * 2); g.fill(); g.restore();
      });
      img(g, A.starLime, 470, 150, 110, 110, 14); img(g, A.heartBlue, 6, 600, 84, 84, -12); img(g, A.sparklePink, 510, 1060, 70, 70);
      img(g, A.starPink, 10, 1090, 72, 72, -8); img(g, A.smileyPink, 476, 1490, 100, 100, 12);
      img(g, A.dustPink, 40, 1570, 170, 170, -6); img(g, A.penguinWink, 390, 1588, 160, 160, 6);
      text(g, dateStamp(), W / 2, 1772, { font: BOLD(32), color: '#be185d', stroke: '#fff', sw: 8, spacing: 3 });
    } },
  { id: 'y2k-sticker', name: 'Y2K 貼紙簿', series: 'Y2K', layout: 'card',
    slots: [{ x: 110, y: 260, w: 560, h: 560, rot: -6, shape: 'rect', r: 6 }, { x: 560, y: 650, w: 540, h: 540, rot: 5, shape: 'rect', r: 6 }, { x: 120, y: 1080, w: 580, h: 500, rot: -3, shape: 'rect', r: 6 }],
    draw(g, W, H, A, shots) {
      g.fillStyle = '#ffe8f6'; g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(244,114,182,.28)'; g.lineWidth = 2;
      for (let x = 0; x <= W; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
      for (let y = 0; y <= H; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      chromeText(g, 'STICKER BOOK', W / 2, 150, 96, { outline: '#9d174d', glow: 'rgba(250,204,21,.8)', spacing: 4 });
      text(g, '灰辰 ♡ 企企 ・ 宇宙中的灰辰', W / 2, 214, { font: CUTE(38), color: '#be185d', spacing: 3 });
      const cap = ['100 分 ♡', '哇靠！', 'BFF 4EVER'];
      this.slots.forEach((s, i) => {
        withRot(g, s, () => {
          g.save(); g.shadowColor = 'rgba(0,0,0,.28)'; g.shadowBlur = 20; g.shadowOffsetY = 10;
          g.fillStyle = '#fff'; g.fillRect(s.x - 26, s.y - 26, s.w + 52, s.h + 130); g.restore();
          text(g, cap[i], s.x + s.w / 2, s.y + s.h + 82, { font: CUTE(46), color: '#334155', spacing: 2 });
        });
        photoIn(g, s, shots[i]);
      });
      washi(g, 390, 236, 220, 54, -8, '#f9a8d4'); washi(g, 830, 628, 220, 54, 8, '#a5f3fc'); washi(g, 410, 1062, 220, 54, -3, '#d9f99d');
      img(g, A.butterfly, 900, 250, 200, 166, 12); img(g, A.smiley, 60, 860, 140, 140, -12); img(g, A.pixelHeart, 1010, 1240, 120, 120, 10);
      img(g, A.cursor, 760, 1400, 80, 114, -10); img(g, A.flame, 940, 1430, 110, 150, 8); img(g, A.phone, 1050, 470, 90, 154, 14);
      img(g, A.starLime, 20, 600, 90, 90, -8); img(g, A.sparkleBlue, 760, 1120, 80, 80); img(g, A.dustWink, 40, 1590, 170, 170, -8); img(g, A.penguinHappy, 860, 1600, 170, 170, 8);
      lcd(g, dateStamp(), 620, 1760, 36, '#db2777');
    } },
  // ================= 文青 =================
  { id: 'film', name: '底片 400', series: '文青', layout: 'strip', slots: [244, 690, 1136].map((y) => ({ x: 86, y, w: 428, h: 404, shape: 'rect', r: 4 })),
    draw(g, W, H, A, shots) {
      g.fillStyle = '#151311'; g.fillRect(0, 0, W, H);
      g.fillStyle = '#efe9dc';
      for (let y = 18; y < H; y += 54) { g.beginPath(); rr(g, 20, y, 30, 34, 6); g.fill(); g.beginPath(); rr(g, W - 50, y, 30, 34, 6); g.fill(); }
      text(g, 'HUICHEN 400', W / 2, 120, { font: MONO(46), color: '#f59e0b', spacing: 6 });
      text(g, '宇宙中的灰辰 ・ 灰辰底片', W / 2, 176, { font: SERIF(28), color: '#e7dcc6', spacing: 6 });
      const nos = ['12', '13', '14'];
      this.slots.forEach((s, i) => {
        photoIn(g, s, shots[i], { tint: 'rgba(255,170,90,.10)' });
        g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 2; g.strokeRect(s.x, s.y, s.w, s.h);
        text(g, `▸ ${nos[i]}`, s.x, s.y + s.h + 32, { font: MONO(22), color: '#f59e0b', align: 'left' });
        text(g, `${nos[i]}A`, s.x + s.w, s.y + s.h + 32, { font: MONO(22), color: '#f59e0b', align: 'right' });
        text(g, 'HUICHEN 400 ・ PENGUIN', W - 66, s.y + s.h / 2, { font: MONO(16), color: 'rgba(245,158,11,.8)', rot: 90, spacing: 3 });
      });
      text(g, dateStamp(), W / 2, 1660, { font: MONO(40), color: '#fb923c', spacing: 4 });
      text(g, 'KEEP THIS MOMENT', W / 2, 1716, { font: SERIF_I(30), color: '#e7dcc6', spacing: 4 });
    } },
  { id: 'kraft', name: '牛皮紙手帳', series: '文青', layout: 'card', slots: CARD_ROWS({ x: 140, w: 920, h: 430, r: 2 }).map((s, i) => Object.assign(s, { rot: [-1.6, 1.4, -1][i] })),
    draw(g, W, H, A, shots) {
      g.fillStyle = '#c9a67b'; g.fillRect(0, 0, W, H);
      const rnd = seeded(31);
      for (let i = 0; i < 900; i++) { g.strokeStyle = rnd() < 0.5 ? 'rgba(90,60,25,.13)' : 'rgba(255,240,210,.16)'; g.lineWidth = 1 + rnd() * 1.5; const x = rnd() * W, y = rnd() * H, l = 6 + rnd() * 18, a = rnd() * Math.PI; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
      text(g, 'our little diary', W / 2, 140, { font: SERIF_I(80), color: '#4a3420', spacing: 2 });
      text(g, '宇宙中的灰辰 ・ 那天的我們', W / 2, 206, { font: SERIF(36), color: '#5b4128', spacing: 8 });
      const caps = ['那天的我們', '哇靠時刻', '永遠 100 分'];
      this.slots.forEach((s, i) => {
        withRot(g, s, () => {
          g.save(); g.shadowColor = 'rgba(60,40,15,.35)'; g.shadowBlur = 14; g.shadowOffsetY = 6;
          g.fillStyle = '#fbf8f1'; g.fillRect(s.x - 20, s.y - 20, s.w + 40, s.h + 40); g.restore();
        });
        photoIn(g, s, shots[i], { tint: 'rgba(255,220,170,.08)' });
        if (i < 2) text(g, caps[i], s.x + s.w - 10, s.y + s.h + 60, { font: SERIF_I(34), color: '#4a3420', align: 'right', rot: -2 });
        else text(g, caps[i], s.x + 10, s.y + s.h + 64, { font: SERIF_I(34), color: '#4a3420', align: 'left', rot: -2 });
      });
      washi(g, 230, 252, 200, 50, -14, '#a7f3d0'); washi(g, 980, 244, 200, 50, 12, '#fbcfe8');
      washi(g, 1000, 734, 200, 50, -10, '#fde68a'); washi(g, 220, 1222, 200, 50, 10, '#bfdbfe');
      img(g, A.leafBrown, 30, 660, 70, 128, -18); img(g, A.leaf, 1100, 1060, 66, 120, 16); img(g, A.flowerY, 40, 1150, 90, 90, -8);
      img(g, A.flowerW, 1080, 600, 80, 80, 12);
      // 郵戳
      g.save(); g.translate(1010, 1712); g.rotate(-0.2); g.strokeStyle = 'rgba(155,44,44,.78)'; g.lineWidth = 6;
      g.beginPath(); g.arc(0, 0, 78, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(0, 0, 62, 0, Math.PI * 2); g.stroke();
      text(g, '灰辰', 0, -6, { font: SERIF(38), color: 'rgba(155,44,44,.85)' }); text(g, dateStamp(), 0, 34, { font: MONO(18), color: 'rgba(155,44,44,.85)' });
      g.restore();
      img(g, A.dustSleep, 520, 1650, 130, 130, -4);
    } },
  { id: 'minimal', name: '極簡白', series: '文青', layout: 'strip', slots: [250, 690, 1130].map((y) => ({ x: 70, y, w: 460, h: 390, shape: 'rect', r: 0 })),
    draw(g, W, H, A, shots) {
      g.fillStyle = '#f7f5f0'; g.fillRect(0, 0, W, H);
      text(g, 'HUICHEN', W / 2, 120, { font: SERIF(40), color: '#1f2937', spacing: 18 });
      g.fillStyle = '#1f2937'; g.fillRect(W / 2 - 60, 148, 120, 2);
      text(g, '宇宙中的灰辰', W / 2, 196, { font: SERIF(24), color: '#6b7280', spacing: 10 });
      this.slots.forEach((s, i) => {
        photoIn(g, s, shots[i]);
        g.strokeStyle = '#1f2937'; g.lineWidth = 3; g.strokeRect(s.x - 12, s.y - 12, s.w + 24, s.h + 24);
        text(g, `0${i + 1}`, s.x - 12, s.y + s.h + 46, { font: SERIF(20), color: '#9ca3af', align: 'left', spacing: 4 });
      });
      g.strokeStyle = '#1f2937'; g.lineWidth = 3; g.beginPath(); g.arc(W / 2, 1640, 34, -Math.PI * 0.4, Math.PI * 1.1); g.stroke();
      g.fillStyle = '#f7f5f0'; g.beginPath(); g.arc(W / 2 + 16, 1628, 30, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#1f2937'; g.beginPath(); g.arc(W / 2 + 56, 1610, 4, 0, Math.PI * 2); g.fill();
      text(g, dateStamp(), W / 2, 1730, { font: SERIF(26), color: '#1f2937', spacing: 8 });
      text(g, 'a quiet day with you', W / 2, 1770, { font: SERIF_I(22), color: '#9ca3af', spacing: 2 });
    } },
  { id: 'news', name: '灰辰快報', series: '文青', layout: 'strip', slots: [250, 690, 1130].map((y) => ({ x: 44, y, w: 512, h: 360, shape: 'rect', r: 2 })),
    draw(g, W, H, A, shots) {
      g.fillStyle = '#faf3e0'; g.fillRect(0, 0, W, H);
      const rnd = seeded(5); g.fillStyle = 'rgba(120,90,40,.06)'; for (let i = 0; i < 400; i++) g.fillRect(rnd() * W, rnd() * H, 2, 2);
      text(g, '《灰辰快報》', W / 2, 92, { font: SERIF(64), color: '#111827', spacing: 2 });
      g.fillStyle = '#111827'; g.fillRect(36, 112, W - 72, 6); g.fillRect(36, 124, W - 72, 2);
      text(g, '號外！本報記者拍到你了', W / 2, 180, { font: SERIF(36), color: '#b91c1c' });
      text(g, `第 404 號 ・ ${dateStamp()}`, W / 2, 218, { font: SERIF(20), color: '#4b5563' });
      const caps = ['▲ 目擊現場', '▲ 當事人表示：哇靠', '▲ 本報獨家'];
      this.slots.forEach((s, i) => {
        g.fillStyle = '#111827'; g.fillRect(s.x - 6, s.y - 6, s.w + 12, s.h + 12);
        g.save(); g.filter = 'sepia(.25) contrast(1.05)'; photoIn(g, s, shots[i]); g.restore();
        text(g, caps[i], s.x, s.y + s.h + 36, { font: SERIF(22), color: '#111827', align: 'left' });
      });
      g.strokeStyle = 'rgba(17,24,39,.25)'; g.lineWidth = 2;
      for (let y = 1620; y < 1720; y += 12) { g.beginPath(); g.moveTo(40, y); g.lineTo(W - 40, y); g.stroke(); }
      text(g, '本報記者 邱一節', W / 2, 1770, { font: SERIF(26), color: '#111827' });
    } },
  // ================= 可愛 =================
  { id: 'strawberry', name: '草莓牛奶', series: '可愛', layout: 'strip', slots: STRIP3('rect', { r: 28 }),
    draw(g, W, H, A, shots) {
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#fce7f3'); gr.addColorStop(1, '#fbcfe8');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.globalAlpha = 0.35; for (let y = 40; y < H; y += 120) for (let x = (y / 120) % 2 ? 60 : 0; x < W; x += 120) img(g, A.heart, x, y, 34); g.globalAlpha = 1;
      text(g, 'Strawberry Milk', W / 2, 110, { font: CUTE(50), color: '#db2777', stroke: '#fff', sw: 10, spacing: 2 });
      text(g, '宇宙中的灰辰', W / 2, 172, { font: CUTE(30), color: '#be185d', spacing: 6 });
      this.slots.forEach((s, i) => { border(g, s, '#fff', 12, 'rgba(190,24,93,.25)'); photoIn(g, s, shots[i]); });
      bubbleText(g, A, 410, 150, 170, '哇靠', 'bubblePink', '#be185d', 6);
      img(g, A.strawberry, 6, 612, 84, 92, -14); img(g, A.bow, 494, 1046, 96, 96, 10); img(g, A.strawberry, 504, 600, 70, 77, 12);
      img(g, A.heartRed, 14, 1100, 60);
      img(g, A.dustPink, 330, 1520, 260, 260); img(g, A.penguinHappy, 40, 1610, 140, 140);
      text(g, dateStamp(), 200, 1786, { font: CUTE(24), color: '#be185d', spacing: 2 });
    } },
  { id: 'mascot', name: '灰灰與企企', series: '可愛', layout: 'card', slots: CARD_BIG({ shape: 'scallop', bump: 22 }),
    draw(g, W, H, A, shots) {
      g.fillStyle = '#fff7c2'; g.fillRect(0, 0, W, H); dots(g, W, H, 'rgba(250,204,21,.4)', 70, 12);
      bubbleWord(g, '灰灰 & 企企', W / 2, 160, 104, '#fb923c', '#9a3412', { spacing: 8 });
      text(g, '宇宙中的灰辰 ・ 吉祥物合拍', W / 2, 232, { font: CUTE(36), color: '#a16207', spacing: 4 });
      this.slots.forEach((s, i) => { border(g, s, '#fff', 16, 'rgba(161,98,7,.25)'); photoIn(g, s, shots[i]); });
      img(g, A.dustHappy, -10, 170, 210, 210, -12); img(g, A.penguinWink, 1000, 820, 200, 200, 10);
      bubbleText(g, A, 860, 200, 280, '100分', 'bubble', '#a16207', 6); bubbleText(g, A, 20, 860, 230, '哇靠', 'bubblePink', '#be185d', -8);
      img(g, A.star, 1060, 1500, 100, 100, 12); img(g, A.heart, 590, 1520, 70, 70, -8); img(g, A.sparkleGold, 560, 960, 70, 70);
      img(g, A.egg, 20, 1560, 90, 110, -10);
      img(g, A.dustProud, 380, 1610, 160, 160); img(g, A.penguinHappy, 660, 1610, 160, 160);
      text(g, dateStamp(), W / 2, 1786, { font: BOLD(34), color: '#a16207', spacing: 4 });
    } },
  { id: 'picnic', name: '黃色野餐墊', series: '可愛', layout: 'strip', slots: STRIP3('scallop', { bump: 16 }),
    draw(g, W, H, A, shots) {
      gingham(g, W, H, '#fff9db', 'rgba(250,204,21,.45)', 40);
      g.fillStyle = 'rgba(250,204,21,.25)'; for (let x = 0; x < W; x += 80) for (let y = 0; y < H; y += 80) g.fillRect(x, y, 40, 40);
      bubbleWord(g, 'PICNIC DAY', W / 2, 118, 70, '#facc15', '#a16207', { spacing: 4 });
      text(g, '黃色野餐墊出動！', W / 2, 186, { font: CUTE(34), color: '#92400e', spacing: 4, stroke: '#fff', sw: 8 });
      this.slots.forEach((s, i) => { border(g, s, '#fff', 14, 'rgba(146,64,14,.25)'); photoIn(g, s, shots[i]); });
      img(g, A.cherry, 474, 178, 110, 120, 12); img(g, A.bowRed, 4, 600, 100, 100, -14); img(g, A.strawberry, 500, 1050, 80, 88, 10);
      img(g, A.flowerW, 10, 1090, 80, 80); img(g, A.drink, 480, 600, 80, 106, 8);
      img(g, A.dustHappy, 50, 1560, 180, 180, -6); img(g, A.penguinWink, 370, 1570, 170, 170, 8);
      text(g, dateStamp(), W / 2, 1782, { font: BOLD(28), color: '#92400e', spacing: 3, stroke: '#fff', sw: 6 });
    } },
  { id: 'heart', name: '愛心信紙', series: '可愛', layout: 'strip',
    slots: [{ x: 120, y: 226, w: 360, h: 350, shape: 'heart' }, { x: 44, y: 660, w: 512, h: 400, shape: 'scallop', bump: 16 }, { x: 120, y: 1146, w: 360, h: 350, shape: 'heart' }],
    draw(g, W, H, A, shots) {
      g.fillStyle = '#fff1f2'; g.fillRect(0, 0, W, H); dots(g, W, H, 'rgba(244,114,182,.18)', 36, 5);
      text(g, 'with love', W / 2, 106, { font: CUTE(54), color: '#e11d48', spacing: 3 });
      text(g, '宇宙中的灰辰', W / 2, 162, { font: CUTE(28), color: '#f472b6', spacing: 8 });
      this.slots.forEach((s, i) => { border(g, s, '#fda4af', 10, 'rgba(225,29,72,.2)'); photoIn(g, s, shots[i]); });
      img(g, A.bow, 30, 250, 92); img(g, A.heartRed, 476, 330, 76, 76, 12); img(g, A.sparklePink, 40, 1180, 50);
      img(g, A.bowRed, 474, 1180, 96); img(g, A.heart, 20, 590, 64, 64, -14); img(g, A.dustPink, 440, 1530, 130);
      text(g, dateStamp(), W / 2, 1680, { font: CUTE(30), color: '#e11d48', spacing: 3 });
      text(g, 'HUICHEN × PENGUIN', W / 2, 1730, { font: CUTE(22), color: '#f472b6', spacing: 3 });
    } },
  // ================= 夢幻 =================
  { id: 'stardust', name: '星塵紫夜', series: '夢幻', layout: 'strip', slots: STRIP3('rect', { r: 26 }),
    draw(g, W, H, A, shots) {
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#4c1d95'); gr.addColorStop(0.5, '#3b0764'); gr.addColorStop(1, '#2e1065');
      g.fillStyle = gr; g.fillRect(0, 0, W, H); starfield(g, W, H, 140, 11);
      text(g, '宇宙中的灰辰', W / 2, 118, { font: CUTE(58), color: '#fff', shadow: 'rgba(167,139,250,.9)', spacing: 4 });
      text(g, '★ HUICHEN × PENGUIN ★', W / 2, 172, { font: CUTE(22), color: '#c4b5fd', spacing: 3 });
      this.slots.forEach((s, i) => { border(g, s, '#c4b5fd', 8, 'rgba(0,0,0,.35)'); photoIn(g, s, shots[i]); });
      img(g, A.dustWink, 0, 176, 116); img(g, A.star, 500, 200, 84, 84, 12); img(g, A.penguinHappy, 474, 586, 124);
      img(g, A.moon, 6, 1050, 92, 92, -18); img(g, A.ghost, 490, 1060, 96, 106, 10);
      img(g, A.planet, 20, 1560, 150, 125); img(g, A.dustShock, 420, 1540, 150);
      text(g, dateStamp(), W / 2, 1740, { font: CUTE(28), color: '#e9d5ff', spacing: 3 });
    } },
  { id: 'cloud', name: '棉花糖雲朵', series: '夢幻', layout: 'strip', slots: STRIP3('cloud', { bump: 30, x: 58, w: 484, h: 396 }),
    draw(g, W, H, A, shots) {
      g.fillStyle = '#f5f3ff'; g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(167,139,250,.28)'; g.lineWidth = 2;
      for (let x = 0; x <= W; x += 30) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
      for (let y = 0; y <= H; y += 30) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      text(g, '棉花糖雲朵', W / 2, 116, { font: CUTE(54), color: '#7c3aed', stroke: '#fff', sw: 10, spacing: 4 });
      text(g, 'HUICHEN × PENGUIN', W / 2, 170, { font: CUTE(22), color: '#a78bfa', spacing: 4 });
      this.slots.forEach((s, i) => { border(g, s, '#fff', 14, 'rgba(124,58,237,.22)'); photoIn(g, s, shots[i]); });
      img(g, A.sparkleGold, 22, 196, 54); img(g, A.starPink, 524, 620, 56, 56, 14); img(g, A.cloud, 470, 1060, 120, 80);
      img(g, A.sparkle, 30, 1100, 50);
      const circ = [['dust', '#ddd6fe'], ['penguin', '#bae6fd'], ['dustPink', '#fbcfe8']];
      circ.forEach(([k, c], i) => { const cx = 140 + i * 160; g.fillStyle = c; g.beginPath(); g.arc(cx, 1660, 64, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 8; g.stroke(); img(g, A[k], cx - 52, 1608, 104); });
      text(g, dateStamp(), W / 2, 1782, { font: CUTE(22), color: '#7c3aed', spacing: 2 });
    } },
  { id: 'mermaid', name: '人魚泡泡', series: '夢幻', layout: 'strip', slots: STRIP3('oval', { x: 60, w: 480, h: 400 }),
    draw(g, W, H, A, shots) {
      const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#a7f3d0'); gr.addColorStop(0.35, '#a5f3fc'); gr.addColorStop(0.7, '#c4b5fd'); gr.addColorStop(1, '#fbcfe8');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.save(); g.globalAlpha = 0.25; g.fillStyle = '#fff';
      for (let y = 0; y < H; y += 90) { g.beginPath(); for (let x = 0; x <= W; x += 30) g.lineTo(x, y + Math.sin(x / 40) * 12); g.lineTo(W, y + 26); g.lineTo(0, y + 26); g.closePath(); g.fill(); }
      g.restore();
      const rnd = seeded(77);
      for (let i = 0; i < 30; i++) { const x = rnd() * W, y = rnd() * H, r = 8 + rnd() * 26; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); g.fillStyle = 'rgba(255,255,255,.18)'; g.fill(); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(x - r * 0.35, y - r * 0.35, r * 0.2, 0, Math.PI * 2); g.fill(); }
      text(g, 'mermaid dream', W / 2, 118, { font: SERIF_I(66), color: '#6d28d9', stroke: '#fff', sw: 10 });
      text(g, '人魚泡泡 ・ 宇宙中的灰辰', W / 2, 180, { font: CUTE(28), color: '#0e7490', spacing: 4 });
      this.slots.forEach((s, i) => {
        border(g, s, '#fff', 10, 'rgba(109,40,217,.25)'); photoIn(g, s, shots[i]);
        const n = 34; for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2; const px = s.x + s.w / 2 + Math.cos(a) * (s.w / 2 + 12) - 13, py = s.y + s.h / 2 + Math.sin(a) * (s.h / 2 + 12) - 13; img(g, A.pearl, px, py, 26, 26); }
      });
      img(g, A.shell, 470, 190, 110, 100, 12); img(g, A.starPink, 6, 620, 80, 80, -14); img(g, A.shellBlue, 490, 1060, 100, 92, -10);
      img(g, A.sparkleBlue, 20, 1110, 60, 60); img(g, A.butterflyBlue, 420, 1540, 150, 125, 8); img(g, A.dustLilac, 40, 1560, 170, 170, -8);
      text(g, dateStamp(), W / 2 + 40, 1770, { font: CUTE(28), color: '#6d28d9', spacing: 3, stroke: '#fff', sw: 6 });
    } },
  { id: 'moon', name: '月亮夢境', series: '夢幻', layout: 'card', slots: CARD_BIG({ shape: 'arch', r: 0 }, {}),
    draw(g, W, H, A, shots) {
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#312e81'); gr.addColorStop(0.55, '#7c3aed'); gr.addColorStop(1, '#f9a8d4');
      g.fillStyle = gr; g.fillRect(0, 0, W, H); starfield(g, W, H, 180, 19);
      img(g, A.moon, 930, 20, 230, 230, -10);
      text(g, 'sweet dreams', W / 2 - 60, 150, { font: SERIF_I(100), color: '#fef3c7', shadow: 'rgba(253,230,138,.9)' });
      text(g, '月亮夢境 ・ 宇宙中的灰辰', W / 2 - 60, 228, { font: CUTE(38), color: '#e9d5ff', spacing: 6 });
      this.slots.forEach((s, i) => { border(g, s, '#fde68a', 10, 'rgba(0,0,0,.35)'); border(g, s, '#fff7d6', 4); photoIn(g, s, shots[i]); });
      img(g, A.cloudPink, -30, 880, 260, 174); img(g, A.cloud, 980, 900, 240, 160); img(g, A.sparkleGold, 560, 940, 80, 80);
      img(g, A.starWhite, 40, 300, 70, 70, -10);
      img(g, A.dustSleep, 60, 1590, 170, 170); img(g, A.penguinHelm, 960, 1580, 180, 180, 6);
      text(g, dateStamp(), W / 2, 1720, { font: CUTE(40), color: '#fff', spacing: 6, shadow: 'rgba(124,58,237,.8)' });
      text(g, 'good night, 灰辰', W / 2, 1776, { font: SERIF_I(34), color: '#fdf4ff' });
    } },
  // ================= 聖誕 =================
  { id: 'xmas-night', name: '聖誕夜藍', series: '聖誕', layout: 'strip', slots: STRIP3('cloud', { bump: 30, x: 56, w: 488, h: 400 }),
    draw(g, W, H, A, shots) {
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#172554'); gr.addColorStop(1, '#1e3a8a');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.globalAlpha = 0.22; const rnd = seeded(33); for (let i = 0; i < 26; i++) img(g, A.snowflakeW, rnd() * W - 20, rnd() * H, 30 + rnd() * 30); g.globalAlpha = 1;
      g.strokeStyle = '#fde68a'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 30); g.quadraticCurveTo(W / 2, 90, W, 30); g.stroke();
      const cols = ['#ef4444', '#fde047', '#22c55e', '#38bdf8', '#f472b6'];
      for (let i = 0; i < 11; i++) { const x = 20 + i * 54; const y = 30 + Math.sin(i / 10 * Math.PI) * 30; g.fillStyle = cols[i % 5]; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40, y + 2); g.lineTo(x + 20, y + 42); g.closePath(); g.fill(); }
      text(g, 'Silent Night', W / 2, 158, { font: CUTE(46), color: '#fff', shadow: 'rgba(147,197,253,.9)', spacing: 2 });
      this.slots.forEach((s, i) => { border(g, s, '#fff', 14, 'rgba(0,0,0,.35)'); photoIn(g, s, shots[i]); });
      img(g, A.star, 494, 180, 86, 86, 10); img(g, A.ornament, 6, 640, 76, 84, -10); img(g, A.mitten, 500, 1070, 80, 96, 14);
      img(g, A.bell, 16, 1090, 62, 62, -8);
      g.fillStyle = '#f8fafc'; g.beginPath(); g.moveTo(0, 1640); g.quadraticCurveTo(150, 1600, 300, 1630); g.quadraticCurveTo(450, 1660, W, 1610); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill();
      img(g, A.dustHat, 60, 1570, 130); img(g, A.penguinHat, 410, 1566, 130); img(g, A.giftG, 250, 1650, 86);
      text(g, dateStamp(), W / 2, 1782, { font: CUTE(24), color: '#1e3a8a', spacing: 3 });
    } },
  { id: 'xmas-snowball', name: '聖誕紅雪球', series: '聖誕', layout: 'strip', slots: STRIP3('cloud', { bump: 26, x: 62, w: 476, h: 396 }),
    draw(g, W, H, A, shots) {
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#991b1b'); gr.addColorStop(1, '#7f1d1d');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      const rnd = seeded(21); g.fillStyle = 'rgba(255,255,255,.18)';
      for (let i = 0; i < 70; i++) { g.beginPath(); g.arc(rnd() * W, rnd() * H, 3 + rnd() * 5, 0, Math.PI * 2); g.fill(); }
      text(g, 'Merry Christmas', W / 2, 120, { font: CUTE(52), color: '#fef3c7', stroke: '#450a0a', sw: 8, spacing: 1 });
      text(g, '宇宙中的灰辰', W / 2, 176, { font: CUTE(26), color: '#fde68a', spacing: 8 });
      this.slots.forEach((s, i) => { border(g, s, '#fff7ed', 22, 'rgba(0,0,0,.3)'); photoIn(g, s, shots[i]); });
      img(g, A.holly, 4, 170, 140, 104, -12); img(g, A.candy, 512, 590, 66, 112, 14); img(g, A.snowman, 0, 1040, 110, 143, -6);
      img(g, A.tree, 490, 1450, 104, 135, 6); img(g, A.giftG, 6, 1460, 96);
      img(g, A.dustHat, 140, 1590, 150); img(g, A.penguinHat, 320, 1586, 150);
      text(g, dateStamp(), W / 2, 1786, { font: CUTE(22), color: '#fde68a', spacing: 3 });
    } },
  { id: 'xmas-stripe', name: '聖誕綠斜紋', series: '聖誕', layout: 'strip', slots: STRIP3('rect', { r: 4, x: 56, w: 488 }),
    draw(g, W, H, A, shots) {
      g.fillStyle = '#166534'; g.fillRect(0, 0, W, H);
      g.save(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 12;
      for (let k = -H; k < W + H; k += 46) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k - H * 0.5, H); g.stroke(); }
      g.restore();
      g.fillStyle = '#166534'; g.beginPath(); rr(g, 26, 26, W - 52, H - 52, 10); g.fill();
      text(g, 'MERRY', W / 2, 112, { font: SERIF(54), color: '#fef3c7', spacing: 10 });
      text(g, 'CHRISTMAS', W / 2, 174, { font: SERIF(46), color: '#fde68a', spacing: 6 });
      this.slots.forEach((s, i) => { border(g, s, '#fef9c3', 8); photoIn(g, s, shots[i]); });
      img(g, A.holly, 400, 170, 144, 108, 0); img(g, A.bell, 30, 620, 80, 80, -12); img(g, A.ornamentR, 496, 1070, 70, 77, 8);
      img(g, A.candy, 36, 1090, 50, 86, -10);
      text(g, '宇宙中的灰辰', W / 2, 1660, { font: CUTE(36), color: '#fef3c7', spacing: 6 });
      img(g, A.dustHat, 70, 1600, 110); img(g, A.penguinHat, 420, 1600, 110);
      text(g, dateStamp(), W / 2, 1740, { font: CUTE(24), color: '#bbf7d0', spacing: 3 });
    } },
];

export function frameList(content) {
  const conf = (content && content.boothFrames) || [];
  const list = FRAMES.map((f, i) => {
    const c = conf.find((x) => x.id === f.id);
    return { frame: f, id: f.id, name: (c && c.name) || f.name, series: (c && c.series) || f.series, enabled: c ? c.enabled : true, order: c ? c.order : i + 1 };
  }).filter((x) => x.enabled).sort((a, b) => a.order - b.order);
  return list.length ? list : FRAMES.map((f, i) => ({ frame: f, id: f.id, name: f.name, series: f.series, enabled: true, order: i + 1 }));
}

// 依框繪出整張（scale < 1 用來做預覽縮圖）
export function renderFrame(frame, shots, scale = 1) {
  const { W, H } = SIZES[frame.layout] || SIZES.strip;
  const cv = document.createElement('canvas');
  cv.width = Math.round(W * scale); cv.height = Math.round(H * scale);
  const g = cv.getContext('2d');
  g.scale(scale, scale);
  frame.draw(g, W, H, ART || {}, shots);
  return cv;
}

// 還沒拍照時的示意照片
let placeholders = null;
export function placeholderShots() {
  if (placeholders && placeholders.art === !!ART) return placeholders.list;
  const cols = [['#c4b5fd', '#a78bfa'], ['#bae6fd', '#7dd3fc'], ['#fbcfe8', '#f9a8d4']];
  const list = cols.map(([a, b], i) => {
    const cv = document.createElement('canvas'); cv.width = 600; cv.height = 600;
    const g = cv.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 600, 600); gr.addColorStop(0, a); gr.addColorStop(1, b);
    g.fillStyle = gr; g.fillRect(0, 0, 600, 600);
    const m = ART && (i % 2 ? ART.penguinWink : ART.dustHappy);
    if (m) g.drawImage(m, 170, 150, 260, 260);
    g.fillStyle = 'rgba(255,255,255,.85)'; g.font = CUTE(44); g.textAlign = 'center'; g.fillText(`第 ${i + 1} 張`, 300, 470);
    return cv;
  });
  placeholders = { art: !!ART, list };
  return list;
}
