// 展區三：星際玄學處（卜卦）：搖籤筒 → 一支籤升起抽出 → 擲筊確認 → 籤卡（＋灰塵大仙 AI 解籤）
import { CONFIG } from './config.js';
import { getContent, roast, cfgBool } from './content.js';
import { getState, update, specialShots } from './store.js';
import { SoundFX } from './sound.js';
import { vibrate, ensureFont } from './device.js';
import { openCamera, closeCamera, grabFrame } from './camera.js';
import { h, openModal, toast, shake, wrapText, loadImage, saveImg, confetti, wait } from './ui.js';
import { post, hasGAS } from './api.js';
import { dustSVG, sparklePath, starPath, seeded } from './art.js';

let root = null;
let busy = false;
const cardCache = new Map();
const N_STICKS = 13;

const DIG = '零壹貳參肆伍陸柒捌玖';
export function cnNo(no) {
  const n = parseInt(no, 10);
  if (n < 10) return '零' + DIG[n];
  if (n === 10) return '壹拾';
  if (n < 20) return '壹拾' + DIG[n - 10];
  return String(n);
}

export function renderOracle(el) { root = el; draw(); }
export function leaveOracle() { busy = false; }

// ---------- 場景插畫 ----------
function templeSVG() {
  const vert = (txt, x, y0) => txt.split('').map((ch, i) => `<text x="${x}" y="${y0 + i * 27}" text-anchor="middle" font-family="Huninn, serif" font-size="20" fill="#fde047">${ch}</text>`).join('');
  const r = seeded(4);
  return `<svg viewBox="0 0 400 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="tw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f1d1d"/><stop offset="1" stop-color="#3f0a0a"/></linearGradient>
    <pattern id="tl" width="34" height="34" patternUnits="userSpaceOnUse"><circle cx="17" cy="17" r="11" fill="none" stroke="#b45309" stroke-width="1.4" opacity=".35"/><path d="M17 6 V28 M6 17 H28" stroke="#b45309" stroke-width="1" opacity=".25"/></pattern>
    <linearGradient id="trf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ef4444"/><stop offset="1" stop-color="#991b1b"/></linearGradient>
    <linearGradient id="tpl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b91c1c"/><stop offset=".5" stop-color="#ef4444"/><stop offset="1" stop-color="#b91c1c"/></linearGradient>
    <radialGradient id="tglow" cx=".5" cy=".62" r=".5"><stop offset="0" stop-color="#fde68a" stop-opacity=".55"/><stop offset="1" stop-color="#fde68a" stop-opacity="0"/></radialGradient>
    <linearGradient id="tcl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dc2626"/><stop offset="1" stop-color="#991b1b"/></linearGradient>
  </defs>
  <rect width="400" height="420" fill="url(#tw)"/>
  <rect width="400" height="420" fill="url(#tl)"/>
  <ellipse cx="200" cy="250" rx="170" ry="150" fill="url(#tglow)"/>
  ${[...Array(18)].map(() => `<path d="${sparklePath(Math.round(70 + r() * 260), Math.round(110 + r() * 150), 1.5 + r() * 3)}" fill="#fde68a" opacity="${(0.3 + r() * 0.5).toFixed(2)}"/>`).join('')}
  <!-- 屋簷 -->
  <path d="M-10 62 Q60 56 110 30 Q160 6 200 6 Q240 6 290 30 Q340 56 410 62 L410 84 L-10 84Z" fill="url(#trf)" stroke="#7f1d1d" stroke-width="3"/>
  ${[...Array(21)].map((_, i) => `<path d="M${i * 20} ${40 + Math.abs(i - 10) * 2.2} V82" stroke="#7f1d1d" stroke-width="2" opacity=".5"/>`).join('')}
  <path d="M-10 60 Q60 54 110 28 Q160 4 200 4 Q240 4 290 28 Q340 54 410 60" stroke="#fde047" stroke-width="5" fill="none"/>
  <circle cx="200" cy="6" r="9" fill="#fde047" stroke="#a16207" stroke-width="2.5"/>
  <rect x="-10" y="82" width="420" height="16" fill="#fde047"/>
  <rect x="-10" y="98" width="420" height="8" fill="#a16207"/>
  <!-- 匾額 -->
  <rect x="122" y="88" width="156" height="42" rx="5" fill="#111827" stroke="#fde047" stroke-width="4"/>
  <text x="200" y="117" text-anchor="middle" font-family="Huninn, serif" font-size="24" fill="#fde047" textLength="128" lengthAdjust="spacingAndGlyphs">星際玄學處</text>
  <!-- 柱子與對聯 -->
  <rect x="14" y="106" width="44" height="234" fill="url(#tpl)" stroke="#7f1d1d" stroke-width="2"/>
  <rect x="342" y="106" width="44" height="234" fill="url(#tpl)" stroke="#7f1d1d" stroke-width="2"/>
  <rect x="20" y="132" width="32" height="150" rx="3" fill="#7f1d1d" stroke="#fde047" stroke-width="1.5"/>
  <rect x="348" y="132" width="32" height="150" rx="3" fill="#7f1d1d" stroke="#fde047" stroke-width="1.5"/>
  ${vert('抽籤問宇宙', 36, 156)}${vert('灰塵保平安', 364, 156)}
  <rect x="8" y="104" width="56" height="10" rx="2" fill="#fde047"/><rect x="336" y="104" width="56" height="10" rx="2" fill="#fde047"/>
  <!-- 供桌 -->
  <rect x="40" y="326" width="320" height="12" rx="3" fill="#78350f"/>
  <path d="M48 338 H352 V420 H48Z" fill="url(#tcl)"/>
  <path d="M48 338 H352 V352 H48Z" fill="#fde047" opacity=".9"/>
  <path d="M48 352 Q100 372 150 352 Q200 372 250 352 Q300 372 352 352" stroke="#fde047" stroke-width="2.5" fill="none"/>
  <circle cx="200" cy="388" r="20" fill="none" stroke="#fde047" stroke-width="2.5"/>
  <path d="${starPath(200, 389, 12, 5)}" fill="#fde047"/>
  <!-- 香爐 -->
  <g transform="translate(92 274)">
    <path d="M6 52 L0 64 M48 52 L54 64 M27 54 V64" stroke="#92400e" stroke-width="4" stroke-linecap="round"/>
    <path d="M2 24 H52 Q54 54 27 56 Q0 54 2 24Z" fill="#b45309" stroke="#78350f" stroke-width="2.5"/>
    <rect x="-2" y="18" width="58" height="9" rx="4" fill="#d97706" stroke="#78350f" stroke-width="2"/>
    <path d="M20 18 L18 -8 M27 18 V-12 M34 18 L36 -8" stroke="#7c2d12" stroke-width="2.4"/>
    <circle cx="18" cy="-8" r="2.4" fill="#f97316"/><circle cx="27" cy="-12" r="2.4" fill="#f97316"/><circle cx="36" cy="-8" r="2.4" fill="#f97316"/>
  </g>
  <!-- 供品：橘子 -->
  <g transform="translate(262 296)">
    <ellipse cx="30" cy="30" rx="34" ry="7" fill="#e5e7eb" stroke="#94a3b8" stroke-width="2"/>
    <circle cx="16" cy="20" r="12" fill="#f97316" stroke="#c2410c" stroke-width="2"/><circle cx="42" cy="20" r="12" fill="#fb923c" stroke="#c2410c" stroke-width="2"/><circle cx="29" cy="8" r="12" fill="#f97316" stroke="#c2410c" stroke-width="2"/>
    <path d="M29 -3 q4 -6 9 -4" stroke="#15803d" stroke-width="3" fill="none"/>
  </g>
</svg>`;
}

// 籤筒（參考圖 9）：背面筒口、籤、前面筒身分三層
function cylBackSVG() {
  return `<svg viewBox="0 0 130 170" aria-hidden="true"><ellipse cx="65" cy="22" rx="56" ry="13" fill="#3b1d0a"/><ellipse cx="65" cy="24" rx="50" ry="9" fill="#1c0f05"/></svg>`;
}
function cylFrontSVG() {
  return `<svg viewBox="0 0 130 170" aria-hidden="true"><defs>
    <linearGradient id="cw" x1="0" x2="1"><stop offset="0" stop-color="#78350f"/><stop offset=".25" stop-color="#b45309"/><stop offset=".55" stop-color="#d97706"/><stop offset=".8" stop-color="#92400e"/><stop offset="1" stop-color="#5c2a0c"/></linearGradient>
    <linearGradient id="cb" x1="0" x2="1"><stop offset="0" stop-color="#a16207"/><stop offset=".45" stop-color="#fde047"/><stop offset="1" stop-color="#a16207"/></linearGradient>
  </defs>
  <path d="M9 22 A56 13 0 0 0 121 22 L114 160 Q65 172 16 160Z" fill="url(#cw)" stroke="#451a03" stroke-width="2.5"/>
  ${[28, 46, 65, 84, 102].map((x) => `<path d="M${x} ${33 + Math.abs(x - 65) * 0.12} L${x + (x - 65) * 0.08} 164" stroke="#5c2a0c" stroke-width="1.6" opacity=".55"/>`).join('')}
  <path d="M9 22 A56 13 0 0 0 121 22 L120 36 A55 13 0 0 1 10 36Z" fill="url(#cb)" stroke="#713f12" stroke-width="1.5"/>
  <path d="M15 140 Q65 152 115 140 L114 154 Q65 166 16 154Z" fill="url(#cb)" stroke="#713f12" stroke-width="1.5"/>
  <rect x="45" y="56" width="40" height="70" rx="6" fill="#991b1b" stroke="#fde047" stroke-width="3"/>
  <text x="65" y="78" text-anchor="middle" font-family="Huninn, serif" font-size="15" fill="#fde047">灰</text>
  <text x="65" y="96" text-anchor="middle" font-family="Huninn, serif" font-size="15" fill="#fde047">辰</text>
  <text x="65" y="114" text-anchor="middle" font-family="Huninn, serif" font-size="15" fill="#fde047">靈籤</text>
  <path d="M20 40 Q22 90 26 150" stroke="#fff" stroke-width="4" opacity=".18" fill="none" stroke-linecap="round"/>
  </svg>`;
}

function draw() {
  if (!root) return;
  const c = getContent(); const s = getState();
  root.innerHTML = '';
  const sticks = h('div', { class: 'cyl-sticks' });
  // 籤的底部插在筒身裡（y=128，被筒身擋住），角度小到從筒口中間穿出來；搖的時候也不會跑到筒子外面
  for (let i = 0; i < N_STICKS; i++) {
    const t = (i / (N_STICKS - 1)) - 0.5;
    const st = h('i', { class: 'stick' });
    const baseX = 65 + t * 58;                                   // 36–94（籤筒座標 130×170）
    const len = 138 + Math.random() * 12 - Math.abs(t) * 10;     // 從筒身內一路伸出筒口
    st.style.left = (baseX / 130 * 100).toFixed(2) + '%';
    st.style.setProperty('--r', (t * 14 + (Math.random() * 3 - 1.5)).toFixed(1) + 'deg');
    st.style.setProperty('--hh', (len / 170 * 100).toFixed(1) + '%');
    st.style.setProperty('--dl', (Math.random() * 0.15).toFixed(2) + 's');
    sticks.append(st);
  }
  const cyl = h('button', { class: 'cyl', 'aria-label': '籤筒，點一下搖籤' },
    h('div', { class: 'cyl-back', html: cylBackSVG() }), sticks, h('div', { class: 'cyl-front', html: cylFrontSVG() }));
  const smoke = h('div', { class: 'smoke' }, h('i'), h('i'), h('i'));
  const lantern = `<svg viewBox="0 0 40 70" aria-hidden="true"><line x1="20" y1="0" x2="20" y2="10" stroke="#fde047" stroke-width="2"/><rect x="12" y="9" width="16" height="5" rx="2" fill="#fde047"/><ellipse cx="20" cy="30" rx="17" ry="17" fill="#ef4444" stroke="#991b1b" stroke-width="2"/><path d="M11 16 Q6 30 11 44 M29 16 Q34 30 29 44 M20 13 V47" stroke="#991b1b" stroke-width="1.4" fill="none" opacity=".6"/><text x="20" y="36" text-anchor="middle" font-family="Huninn, serif" font-size="14" fill="#fde047">福</text><rect x="12" y="45" width="16" height="5" rx="2" fill="#fde047"/><path d="M20 50 v14 M16 50 v11 M24 50 v11" stroke="#fde047" stroke-width="2"/><ellipse cx="14" cy="24" rx="4" ry="7" fill="#fff" opacity=".3"/></svg>`;
  const lanterns = h('div', { class: 'tp-lanterns' }, h('span', { class: 'tp-lantern l', html: lantern }), h('span', { class: 'tp-lantern r', html: lantern }));
  const temple = h('div', { class: 'temple' }, h('div', { class: 'temple-bg', html: templeSVG() }), lanterns, smoke, cyl);
  const q = h('input', { class: 'input oracle-q', placeholder: '心裡想問的事（可以留空）', maxlength: 60, enterkeyhint: 'done', value: s.oracleQuestion || '' });
  q.addEventListener('input', () => update((st) => { st.oracleQuestion = q.value.slice(0, 60); }));
  const btn = h('button', { class: 'btn btn-red btn-lg oracle-btn' }, '🙏 誠心搖籤');
  const go = () => drawLot(cyl, btn, q);
  cyl.addEventListener('click', go); btn.addEventListener('click', go);
  root.append(
    h('div', { class: 'view-head' }, h('h2', { class: 'view-title' }, '星際玄學處'),
      h('button', { class: 'btn btn-ghost btn-sm', onclick: openBook }, `抽籤收集冊 ${s.oracleCollected.length} / ${c.fortunes.length}`)),
    temple,
    h('div', { class: 'oracle-panel' },
      q,
      h('div', { class: 'oracle-actions' }, btn),
      h('p', { class: 'muted center small' }, `已累計抽籤 ${s.oracleCount} 次 ・ 擲出聖筊 ${s.oracleHoly || 0} 次`)));
}

function chooseFortune() {
  const c = getContent(); const s = getState();
  const special = c.fortunes.find((f) => f.special);
  const normal = c.fortunes.filter((f) => !f.special);
  const count = s.oracleCount + 1;
  if (special && (count % CONFIG.ORACLE_PITY === 0 || Math.random() < CONFIG.ORACLE_SPECIAL_RATE)) return special;
  return normal[Math.floor(Math.random() * normal.length)];
}

async function drawLot(cyl, btn, qInput) {
  if (busy) return;
  busy = true; btn.disabled = true; qInput.blur();
  const question = (qInput.value || '').trim().slice(0, 60);
  SoundFX.rattle(); vibrate([20, 60, 20, 60, 20, 60, 20]);
  cyl.classList.add('shaking');
  await wait(1400);
  cyl.classList.remove('shaking');
  if (!root || !document.body.contains(cyl)) { busy = false; return; }
  const all = [...cyl.querySelectorAll('.stick')];
  const pick = all[2 + Math.floor(Math.random() * (all.length - 4))];
  pick.classList.add('rising'); SoundFX.rise();
  await wait(1100);
  pick.classList.add('out'); SoundFX.pop(); vibrate(25);
  await wait(450);
  const f = chooseFortune();
  update((s) => { s.oracleCount += 1; if (f.special) s.oracleSpecialCount += 1; if (!s.oracleCollected.includes(f.no)) s.oracleCollected.push(f.no); });
  // 先送出 AI 解籤，擲筊的同時等結果
  const readingP = question ? getReading(f, question) : Promise.resolve(null);
  if (f.special) { await specialShow(f, readingP, question); }
  else {
    const holy = await mooncast(f);
    if (holy) update((s) => { s.oracleHoly = (s.oracleHoly || 0) + 1; });
    showCard(f, await renderCard(f), false, readingP, question);
  }
  busy = false;
  draw();
}

// ---------- 擲筊 ----------
function blockSVG(face) {
  // flat：平面朝上（顏色淺、木紋）；round：凸面朝上（深紅、亮面）
  return face === 'flat'
    ? `<svg viewBox="0 0 100 60" aria-hidden="true"><path d="M6 44 Q8 8 50 6 Q92 8 94 44 Q72 54 50 54 Q28 54 6 44Z" fill="#fca5a5" stroke="#7f1d1d" stroke-width="4"/><path d="M14 40 Q50 50 86 40" stroke="#b91c1c" stroke-width="3" fill="none" opacity=".6"/><path d="M24 28 Q50 20 76 28" stroke="#ef4444" stroke-width="2" fill="none" opacity=".5"/></svg>`
    : `<svg viewBox="0 0 100 60" aria-hidden="true"><defs><radialGradient id="bd" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#f87171"/><stop offset=".6" stop-color="#b91c1c"/><stop offset="1" stop-color="#7f1d1d"/></radialGradient></defs><path d="M6 44 Q8 8 50 6 Q92 8 94 44 Q72 54 50 54 Q28 54 6 44Z" fill="url(#bd)" stroke="#450a0a" stroke-width="4"/><ellipse cx="36" cy="22" rx="16" ry="6" fill="#fff" opacity=".4"/></svg>`;
}
function mooncast(f) {
  return new Promise((resolve) => {
    let tries = 0; let settled = false;
    const L = h('div', { class: 'block l', html: blockSVG('round') });
    const R = h('div', { class: 'block r', html: blockSVG('flat') });
    const msg = h('p', { class: 'mc-msg' }, `第 ${cnNo(f.no)} 籤，是要給你的嗎？`);
    const sub = h('p', { class: 'muted small center' }, '一平一凸是聖筊，代表神明說「是」。');
    const tossBtn = h('button', { class: 'btn btn-red' }, '擲筊');
    const skip = h('button', { class: 'btn-link' }, '直接看籤');
    const area = h('div', { class: 'mc-area' }, L, R);
    const m = openModal(h('div', { class: 'mooncast' }, h('div', { class: 'mc-lot' }, h('span', {}, '第'), h('b', {}, cnNo(f.no)), h('span', {}, '籤')), msg, area, sub, h('div', { class: 'row gap justify-c center-y' }, tossBtn, skip)),
      { title: '請示神明', onClose: () => { if (!settled) { settled = true; resolve(false); } } });
    const done = (holy) => { if (settled) return; settled = true; setTimeout(() => { m.close(); resolve(holy); }, holy ? 1100 : 300); };
    skip.addEventListener('click', () => done(false));
    tossBtn.addEventListener('click', async () => {
      tossBtn.disabled = true; tries += 1;
      const roll = Math.random();
      const p = tries === 1 ? [0.55, 0.8] : tries === 2 ? [0.75, 0.9] : [1, 1];
      const result = roll < p[0] ? 'holy' : roll < p[1] ? 'laugh' : 'yin';
      const faces = result === 'holy' ? (Math.random() < 0.5 ? ['flat', 'round'] : ['round', 'flat']) : result === 'laugh' ? ['flat', 'flat'] : ['round', 'round'];
      SoundFX.whoosh();
      area.classList.remove('landed'); L.classList.remove('toss'); R.classList.remove('toss'); void area.offsetWidth;
      L.classList.add('toss'); R.classList.add('toss');
      setTimeout(() => { L.innerHTML = blockSVG(faces[0]); R.innerHTML = blockSVG(faces[1]); }, 520);
      await wait(980);
      area.classList.add('landed'); SoundFX.clack(); vibrate([30, 40, 30]);
      if (result === 'holy') {
        msg.textContent = '聖筊！神明說：對，就是這支。'; msg.className = 'mc-msg ok'; SoundFX.sparkle();
        done(true);
      } else {
        msg.textContent = result === 'laugh' ? '笑筊……神明在笑你，再擲一次。' : '陰筊，神明說再想想。再擲一次。';
        msg.className = 'mc-msg';
        tossBtn.disabled = false; tossBtn.textContent = '再擲一次';
      }
    });
  });
}

// ---------- 宇宙特吉 ----------
async function specialShow(f, readingP, question) {
  const camPromise = openCamera();
  const ov = h('div', { class: 'cosmic-show' },
    h('div', { class: 'beams' }),
    h('div', { class: 'cosmic-text' }, '偵測到全宇宙奇蹟降臨！', h('br'), '請直視螢幕中央接收天選之光！'));
  for (let i = 0; i < 95; i++) {
    const p = h('i', { class: 'particle' });
    p.style.setProperty('--x', (Math.random() * 200 - 100).toFixed(0) + 'vw');
    p.style.setProperty('--y', (Math.random() * 200 - 100).toFixed(0) + 'vh');
    p.style.setProperty('--c', `hsl(${Math.floor(Math.random() * 360)},90%,65%)`);
    p.style.animationDelay = (Math.random() * 0.6).toFixed(2) + 's';
    ov.append(p);
  }
  document.body.append(ov);
  SoundFX.rise(); shake(); vibrate([40, 40, 40, 40, 80]);
  await Promise.all([wait(1800), camPromise.catch(() => null)]);
  const fl = document.getElementById('flash-overlay');
  fl.classList.add('on', 'hard');
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  await wait(120);
  SoundFX.shutter();
  const shot = grabFrame(640, 640);
  await wait(80);
  fl.classList.remove('on', 'hard');
  ov.remove();
  closeCamera();
  const shotURL = shot.toDataURL('image/jpeg', 0.9);
  const card = await renderCard(f, shotURL);
  await specialShots.add({ dataURL: card, shot: shotURL, time: Date.now() });
  SoundFX.fanfare(); confetti(['#fde047', '#f472b6', '#38bdf8', '#a78bfa', '#fff'], 120, 30);
  showCard(f, card, true, readingP, question);
}

// ---------- AI 解籤 ----------
async function getReading(f, question) {
  if (cfgBool('oracle_ai', true) && hasGAS()) {
    const r = await post('oracle', { no: f.no, question });
    if (r && r.reading) return { text: r.reading, by: r.by || 'gemini' };
  }
  const vars = { question, title: f.title, level: f.level, good: f.good, bad: f.bad };
  const t = roast('oracle', vars) || `大仙看了看你問的「${question}」，摸摸鬍子說：籤名「${f.title}」就是答案。宜${f.good}，忌${f.bad}，照做就 100 分。`;
  return { text: t, by: 'local' };
}

function showCard(f, dataURL, special = false, readingP = null, question = '') {
  const reading = question ? h('div', { class: 'reading' },
    h('div', { class: 'reading-head' }, h('span', { class: 'reading-ico', html: dustSVG({ mood: 'proud' }) }), h('div', {}, h('b', {}, '灰塵大仙解籤'), h('small', {}, `你問：「${question}」`))),
    h('p', { class: 'reading-text' }, '大仙正在掐指一算……')) : null;
  openModal(h('div', { class: 'col center-x gap' },
    h('img', { class: 'lot-card' + (special ? ' special' : ''), src: dataURL, alt: f.title }),
    reading,
    h('button', { class: 'btn btn-primary', onclick: () => saveImg(dataURL, `灰辰靈籤_${f.no}.png`) }, '存下籤卡')),
  { title: `第 ${cnNo(f.no)} 籤・${f.level}`, wide: true });
  if (reading && readingP) readingP.then((r) => { const p = reading.querySelector('.reading-text'); if (p && r) { p.textContent = r.text; p.classList.add('in'); } });
}

// 籤卡用 canvas 畫，方便直接存下來
export async function renderCard(f, photoURL = null) {
  if (!photoURL && cardCache.has(f.no)) return cardCache.get(f.no);
  await ensureFont('灰辰靈籤第壹貳參肆伍陸柒捌玖拾零籤大吉中吉小吉平微凶大凶宇宙特吉宜忌認證星際玄學處管理局監製' + f.title + f.good + f.bad, 1500);
  const W = 720;
  const CUTE = (px) => `${px}px Huninn, "PingFang TC", "Noto Sans TC", "Noto Sans CJK TC", sans-serif`;
  const BODY = `30px "PingFang TC","Noto Sans TC","Noto Sans CJK TC",sans-serif`;
  // 先量文字高度，籤卡長度跟著內容走
  const mg = document.createElement('canvas').getContext('2d');
  mg.font = BODY; const nText = wrapText(mg, f.text, 0, 0, W - 172, 46);
  mg.font = CUTE(30); const nGood = wrapText(mg, '【宜】' + f.good, 0, 0, W - 172, 42); const nBad = wrapText(mg, '【忌】' + f.bad, 0, 0, W - 172, 42);
  const H = Math.max(900, (photoURL ? 330 + 476 : 330) + 74 + nText * 46 + 34 + nGood * 42 + 14 + nBad * 42 + 190);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const gold = !!f.special;
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, gold ? '#fffbeb' : '#fdf6e3'); bg.addColorStop(1, gold ? '#fde68a' : '#f5e6c4');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const rnd = seeded(f.no.charCodeAt(1) + 3); g.fillStyle = 'rgba(120,80,30,.05)';
  for (let i = 0; i < 500; i++) g.fillRect(rnd() * W, rnd() * H, 2, 2);
  const ink = gold ? '#92400e' : '#7f1d1d', accent = gold ? '#d97706' : '#b91c1c';
  g.strokeStyle = accent; g.lineWidth = 12; g.strokeRect(22, 22, W - 44, H - 44);
  g.lineWidth = 3; g.strokeRect(42, 42, W - 84, H - 84);
  g.lineWidth = 4;
  [[42, 42, 1, 1], [W - 42, 42, -1, 1], [42, H - 42, 1, -1], [W - 42, H - 42, -1, -1]].forEach(([x, y, sx, sy]) => {
    g.beginPath(); g.moveTo(x + sx * 10, y + sy * 50); g.lineTo(x + sx * 10, y + sy * 10); g.lineTo(x + sx * 50, y + sy * 10);
    g.moveTo(x + sx * 22, y + sy * 36); g.lineTo(x + sx * 22, y + sy * 22); g.lineTo(x + sx * 36, y + sy * 22); g.stroke();
  });
  g.textAlign = 'center'; g.fillStyle = ink;
  g.font = CUTE(34); g.fillText('灰 辰 靈 籤', W / 2, 108);
  g.fillStyle = accent; g.fillRect(W / 2 - 150, 126, 300, 3);
  g.fillStyle = ink; g.font = CUTE(60); g.fillText(`第 ${cnNo(f.no)} 籤`, W / 2, 200);
  g.save(); g.fillStyle = accent; const lw = 220; g.beginPath(); if (g.roundRect) g.roundRect(W / 2 - lw / 2, 224, lw, 64, 32); else g.rect(W / 2 - lw / 2, 224, lw, 64); g.fill(); g.restore();
  g.fillStyle = '#fff'; g.font = CUTE(40); g.fillText(f.level, W / 2, 270);
  let y = 330;
  if (photoURL) {
    const img = await loadImage(photoURL);
    const size = 420, x0 = (W - size) / 2;
    g.fillStyle = '#EAB308'; g.fillRect(x0 - 12, y - 12, size + 24, size + 24);
    if (img) g.drawImage(img, x0, y, size, size);
    y += size + 56;
  }
  g.fillStyle = '#111827'; g.font = CUTE(44); g.fillText(`「${f.title}」`, W / 2, y + 10); y += 74;
  g.font = BODY; g.fillStyle = '#374151';
  wrapText(g, f.text, 86, y, W - 172, 46); y += nText * 46 + 34;
  g.textAlign = 'left'; g.font = CUTE(30);
  g.fillStyle = '#15803d'; wrapText(g, '【宜】' + f.good, 86, y, W - 172, 42); y += nGood * 42 + 14;
  g.fillStyle = '#b91c1c'; wrapText(g, '【忌】' + f.bad, 86, y, W - 172, 42);
  g.save(); g.translate(W - 140, H - 120); g.rotate(-0.18);
  g.strokeStyle = '#b91c1c'; g.lineWidth = 6; g.strokeRect(-68, -42, 136, 84);
  g.fillStyle = '#b91c1c'; g.textAlign = 'center'; g.font = CUTE(32); g.fillText('灰辰認證', 0, 12);
  g.restore();
  g.fillStyle = 'rgba(127,29,29,.55)'; g.textAlign = 'left'; g.font = CUTE(20); g.fillText('星際玄學處 ・ 宇宙時空管理局監製', 86, H - 66);
  const url = cv.toDataURL('image/png');
  if (!photoURL) cardCache.set(f.no, url);
  return url;
}

// ---------- 收集冊 ----------
async function openBook() {
  SoundFX.click();
  const c = getContent(); const s = getState();
  const shots = await specialShots.all();
  const latest = shots.sort((a, b) => b.time - a.time)[0];
  const grid = h('div', { class: 'book-grid' }, c.fortunes.map((f) => {
    const got = s.oracleCollected.includes(f.no);
    const tile = h('button', { class: 'book-tile' + (got ? ' got' : '') + (f.special ? ' special' : ''), disabled: !got },
      got && f.special && latest ? h('img', { src: latest.shot, alt: '' }) : null,
      h('small', {}, `第 ${cnNo(f.no)} 籤`), h('b', {}, got ? f.title : '？？？'), got ? h('i', {}, f.level) : null);
    if (got) tile.addEventListener('click', async () => {
      if (f.special && latest) showCard(f, latest.dataURL, true);
      else showCard(f, await renderCard(f));
    });
    return tile;
  }));
  openModal(h('div', {}, h('p', { class: 'muted small' }, `累計抽籤 ${s.oracleCount} 次 ・ 聖筊 ${s.oracleHoly || 0} 次 ・ 宇宙特吉 ${s.oracleSpecialCount} 次`), grid),
    { title: `抽籤收集冊 ${s.oracleCollected.length} / ${c.fortunes.length}`, wide: true });
}

export function unlockAllFortunes() {
  const c = getContent();
  update((s) => { s.oracleCollected = c.fortunes.map((f) => f.no); });
}

