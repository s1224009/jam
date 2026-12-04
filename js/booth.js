// 展區二：時光顯影機（Y2K 拍貼機，v7.1）
// 先看到整台機器 → 投幣 → 拉開簾子進去 → 固定拍 3 張 → 裝飾台最後才選模板 → 出口慢慢吐出成品
import { getContent, cfgNum } from './content.js';
import { getState, update, photos } from './store.js';

// 已經投幣、還沒拍完（中途離開或重新整理，回來不用再投）：存在進度裡
const hasCredit = () => !!getState().boothCredit;
const setCredit = (v) => update((st) => { st.boothCredit = !!v; });
import { SoundFX } from './sound.js';
import { openCamera, closeCamera, attach, grabFrame, isSim, drawSim } from './camera.js';
import { h, openModal, confirmDialog, toast, dateStamp, saveImg, wait } from './ui.js';
import { vibrate } from './device.js';
import { ICONS } from './art.js';
import { MACHINE, BAY, machineSVG, curtainPrintSVG, insideGlimpseSVG, printBaySVG } from './boothart.js';
import { prepareArt, frameList, renderFrame, SERIES } from './frames.js';

const SHOTS = 3;
const POSES = ['先比一個 100 分', '做出「哇靠」的表情', '最後一張！灰塵的姿勢'];
const PRINT_MS = 3800;

let root = null;
let stage = 'OUTSIDE';   // OUTSIDE → SHOOT → SELECT → PRINT
let flashOn = true;
let shots = [];
let frames = [];
let series = 'all';
let sel = 0;
let result = null;       // { dataURL, downloaded, name, layout }
let printed = false;
let tipTimer = null;
let busy = false;
let runId = 0;
let armed = false;        // 內部畫面：按了 START 才開始倒數
let prevShots = null;     // 重拍時先留著上一組，可以取消重拍
let justRefunded = false;

const pctX = (v) => (v / MACHINE.W * 100).toFixed(3) + '%';
const pctY = (v) => (v / MACHINE.H * 100).toFixed(3) + '%';
function place(el, r, W = MACHINE.W, H = MACHINE.H) {
  Object.assign(el.style, { left: (r.x / W * 100).toFixed(3) + '%', top: (r.y / H * 100).toFixed(3) + '%', width: (r.w / W * 100).toFixed(3) + '%', height: (r.h / H * 100).toFixed(3) + '%' });
  return el;
}

export function renderBooth(el) {
  root = el;
  if (stage === 'SHOOT') stage = shots.length >= SHOTS ? 'SELECT' : 'OUTSIDE';
  frames = frameList(getContent());
  draw();
  prepareArt().then(() => { if (root && document.body.contains(root) && stage === 'SELECT') draw(); });
}

export function leaveBooth() {
  clearInterval(tipTimer);
  runId++;
  busy = false;
  closeCamera();
  if (result && !result.downloaded) toast('剛剛的拍貼還沒存到手機喔！它先放在拍貼機的相簿裡。', 3600);
  if (stage === 'SHOOT') { armed = false; if (prevShots) { shots = prevShots; prevShots = null; stage = 'SELECT'; } else { stage = 'OUTSIDE'; shots = []; } }
  if (stage === 'PRINT') printed = true;
}

function coinsText() { const s = getState(); return s.infiniteCoins ? '∞' : String(s.coins); }

function draw() {
  if (!root) return;
  clearInterval(tipTimer);
  root.innerHTML = '';
  root.append(h('div', { class: 'view-head' }, h('h2', { class: 'view-title' }, '時光顯影機'),
    h('button', { class: 'btn btn-ghost btn-sm', onclick: openAlbum }, '相簿')));
  if (stage === 'OUTSIDE') root.append(tipLine(), outsideView());
  else if (stage === 'SHOOT') root.append(insideView());
  else if (stage === 'SELECT') root.append(decoView());
  else if (stage === 'PRINT') root.append(printView());
}

function tipLine() {
  const c = getContent();
  const tip = h('div', { class: 'booth-tip' }, c.boothTips[0] || '');
  let ti = 0;
  tipTimer = setInterval(() => { if (!document.body.contains(tip)) return clearInterval(tipTimer); ti = (ti + 1) % Math.max(1, c.boothTips.length); tip.textContent = c.boothTips[ti] || ''; }, 5200);
  return tip;
}

// ---------- 外觀 ----------
function outsideView() {
  const s = getState();
  const credit = hasCredit();
  const can = credit || s.infiniteCoins || s.coins > 0;
  const lcd = place(h('div', { class: 'pk-lcd' + (credit ? ' ok' : '') }, credit ? 'CREDIT 1 ♡' : (can ? 'INSERT COIN' : 'NO COIN')), MACHINE.lcd);
  const coin = place(h('button', { class: 'pk-coin', 'aria-label': credit ? '已投幣，拉開簾子進去' : '投幣口：投 1 枚開始拍照' }), MACHINE.coin);
  const curtain = place(h('button', { class: 'pk-curtain', 'aria-label': '布簾', html: curtainPrintSVG() }, h('i', { class: 'pk-rings' })), MACHINE.curtain);
  const inside = place(h('div', { class: 'pk-in', html: insideGlimpseSVG() }), MACHINE.inside);
  const coinFx = h('i', { class: 'pk-coinfx', html: ICONS.coin });
  Object.assign(coinFx.style, { left: pctX(MACHINE.slot.x), top: pctY(MACHINE.slot.y) });
  const machine = h('div', { class: 'pk-machine' + (credit ? ' credit' : '') + (justRefunded ? ' refund' : '') },
    h('div', { class: 'pk-art', html: machineSVG() }), inside, curtain, lcd, coin, coinFx);
  coin.addEventListener('click', () => (hasCredit() ? enterBooth(machine) : insertCoin(machine)));
  curtain.addEventListener('click', () => {
    if (hasCredit()) { enterBooth(machine); return; }
    SoundFX.click(); toast(can ? '先投幣，簾子才會打開喔' : '還沒有兌換幣：去一番賞抽一張就會得到 1 枚');
    coin.classList.remove('nudge'); void coin.offsetWidth; coin.classList.add('nudge');
  });
  const bal = h('div', { class: 'pk-bal' }, h('span', { class: 'coin-ico', html: ICONS.coin }), h('b', {}, coinsText()), h('small', {}, '枚兌換幣'));
  const go = h('button', { class: 'btn btn-primary pk-go', disabled: !can, onclick: () => (hasCredit() ? enterBooth(machine) : insertCoin(machine)) },
    credit ? '拉開簾子進去拍' : (getState().infiniteCoins ? '∞ 投幣開拍' : '投 1 枚開拍'));
  const note = h('p', { class: 'muted small center pk-note' }, can
    ? `一次拍 ${SHOTS} 張，拍完再到裝飾台挑模板（${frames.length} 款）。`
    : '還沒有兌換幣：去一番賞抽一張就會得到 1 枚。');
  if (justRefunded) { justRefunded = false; setTimeout(() => machine.classList.remove('refund'), 1200); }
  return h('div', { class: 'pk-outside' }, h('div', { class: 'pk-stage' }, machine), h('div', { class: 'pk-under' }, bal, go), note);
}

async function insertCoin(machine) {
  if (busy || stage !== 'OUTSIDE') return;
  if (hasCredit()) { enterBooth(machine); return; }
  const s = getState();
  if (!s.infiniteCoins && s.coins <= 0) { toast('還沒有兌換幣：去一番賞抽一張吧'); return; }
  busy = true;
  update((st) => { if (!st.infiniteCoins) st.coins -= 1; st.boothCredit = true; });
  SoundFX.coin(); vibrate(15);
  machine.classList.add('coin-in');
  await wait(620);
  const lcd = machine.querySelector('.pk-lcd');
  if (lcd) { lcd.textContent = 'CREDIT 1 ♡'; lcd.classList.add('ok'); }
  const bal = root && root.querySelector('.pk-bal b'); if (bal) bal.textContent = coinsText();
  const go = root && root.querySelector('.pk-go'); if (go) go.textContent = '拉開簾子進去拍';
  machine.classList.add('credit');
  SoundFX.ready(); vibrate([10, 30, 10]);
  await wait(520);
  busy = false;
  enterBooth(machine);
}

async function enterBooth(machine) {
  if (busy) return;
  busy = true;
  const my = ++runId;
  SoundFX.whoosh();
  machine.classList.add('opening');
  const cam = openCamera();
  await wait(950);
  if (my !== runId) return;
  machine.classList.add('zoom');
  if (machine.parentElement) machine.parentElement.classList.add('flash');
  SoundFX.sparkle();
  await wait(620);
  await cam;
  if (my !== runId || !root || !document.body.contains(root)) { busy = false; return; }
  result = null; shots = []; printed = false; armed = false; prevShots = null;
  stage = 'SHOOT'; busy = false;
  draw();
}

// ---------- 內部：拍照 ----------
function flashToggle() {
  const b = h('button', { class: 'pk-flash' + (flashOn ? ' on' : '') }, flashOn ? '閃光 ON' : '閃光 OFF');
  b.addEventListener('click', () => { flashOn = !flashOn; b.textContent = flashOn ? '閃光 ON' : '閃光 OFF'; b.classList.toggle('on', flashOn); SoundFX.click(); });
  return b;
}

function insideView() {
  const video = h('video', { class: 'viewfinder', playsinline: true, muted: true, autoplay: true });
  video.muted = true; video.setAttribute('playsinline', ''); video.setAttribute('webkit-playsinline', '');
  const sim = h('canvas', { class: 'viewfinder sim', width: 480, height: 480 });
  const count = h('div', { class: 'countdown' });
  const pose = h('div', { class: 'bm-pose' }, POSES[0]);
  const no = h('div', { class: 'bm-no' }, `SHOT 1 / ${SHOTS}`);
  const thumbs = h('div', { class: 'thumbs' }, Array.from({ length: SHOTS }, (_, i) => h('div', { class: 'thumb' }, h('span', {}, String(i + 1)))));
  const vf = h('div', { class: 'vf-wrap' }, isSim() ? sim : video,
    h('i', { class: 'corner tl' }), h('i', { class: 'corner tr' }), h('i', { class: 'corner bl' }), h('i', { class: 'corner br' }),
    h('div', { class: 'rec' }, '● REC'), no, pose, h('div', { class: 'vf-flash' }), count);
  const startBtn = h('button', { class: 'pk-startbtn' }, h('b', {}, 'START'), h('small', {}, '準備好就按我'));
  const backBtn = prevShots
    ? h('button', { class: 'pk-backbtn', onclick: cancelReshoot }, '取消重拍')
    : h('button', { class: 'pk-backbtn', onclick: refundCoin }, '退幣返回');
  const gate = h('div', { class: 'pk-gate' + (armed ? ' gone' : '') }, startBtn, h('p', {}, `一次拍 ${SHOTS} 張，每張倒數 ${Math.max(2, Math.min(8, Math.round(cfgNum('booth_countdown', 4))))} 秒`), backBtn);
  vf.append(gate);
  startBtn.addEventListener('click', () => {
    if (armed) return;
    armed = true; SoundFX.coin(); vibrate(10);
    gate.classList.add('gone');
    pose.textContent = POSES[shots.length] || '';
    runShots(video, count, thumbs, vf, pose, no);
  });
  if (!armed) pose.textContent = '看到自己了嗎？按 START 開始';
  const view = h('div', { class: 'pk-inside' },
    h('div', { class: 'pk-lightbar' }),
    h('div', { class: 'pk-lens' }, h('i')),
    h('div', { class: 'pk-console' }, vf),
    thumbs,
    h('div', { class: 'pk-console-foot' }, h('span', { class: 'pk-grill' }), h('b', {}, '♡ SMILE ♡'), flashToggle()),
    isSim() ? h('button', { class: 'btn btn-ghost btn-sm pk-wake', onclick: async () => { await openCamera(); draw(); } }, '重新喚醒前鏡頭') : null);
  if (isSim()) drawSim(sim.getContext('2d'), 480, 480);
  else attach(video);
  if (armed) runShots(video, count, thumbs, vf, pose, no);
  return view;
}

async function runShots(video, countEl, thumbs, vf, pose, no) {
  const my = ++runId;
  const secs = Math.max(2, Math.min(8, Math.round(cfgNum('booth_countdown', 4))));
  await wait(600);
  for (let i = shots.length; i < SHOTS; i++) {
    pose.textContent = POSES[i] || '';
    no.textContent = `SHOT ${i + 1} / ${SHOTS}`;
    for (let n = secs; n >= 1; n--) {
      if (my !== runId || stage !== 'SHOOT' || !document.body.contains(countEl)) return;
      countEl.textContent = n; countEl.classList.remove('pop'); void countEl.offsetWidth; countEl.classList.add('pop');
      SoundFX.beep();
      await wait(1000);
    }
    if (my !== runId) return;
    countEl.textContent = '';
    const shot = await capture(video, vf);
    shots.push(shot);
    const th = thumbs.children[i]; th.replaceChildren(h('img', { src: shot.toDataURL('image/jpeg', 0.6), alt: '' }));
    th.classList.add('got');
    await wait(550);
  }
  if (my !== runId) return;
  closeCamera();
  setCredit(false);
  armed = false; prevShots = null;
  stage = 'SELECT'; sel = 0;
  await prepareArt();
  SoundFX.sparkle();
  draw();
}

async function capture(video, vf) {
  const fo = document.getElementById('flash-overlay');
  if (flashOn) {
    fo.classList.add('on', 'hard'); vf.classList.add('flashing');
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await wait(130);
  }
  SoundFX.shutter(); vibrate(10);
  const shot = grabFrame(900, 900, { video });
  if (flashOn) { await wait(60); fo.classList.remove('on', 'hard'); vf.classList.remove('flashing'); }
  return shot;
}

// ---------- 裝飾台：最後才選模板 ----------
function visible() { return series === 'all' ? frames : frames.filter((f) => f.series === series); }

function decoView() {
  let vis = visible();
  if (!vis.length) { series = 'all'; vis = frames; }
  sel = Math.min(sel, vis.length - 1);
  const big = h('div', { class: 'bm-preview' });
  const name = h('div', { class: 'bm-frame-name' });
  const list = h('div', { class: 'bm-frames' });
  const show = (i, scroll = true) => {
    sel = (i + vis.length) % vis.length;
    const f = vis[sel];
    big.className = 'bm-preview lay-' + f.frame.layout;
    big.replaceChildren(h('img', { src: renderFrame(f.frame, shots, f.frame.layout === 'card' ? 0.36 : 0.5).toDataURL('image/jpeg', 0.86), alt: f.name }));
    name.replaceChildren(h('b', {}, f.name), h('small', {}, `${f.series} ・ ${sel + 1} / ${vis.length} ・ ${f.frame.layout === 'card' ? '4×6 卡片' : '3 格直條'}`));
    list.querySelectorAll('.bm-fr').forEach((x, k) => x.classList.toggle('sel', k === sel));
    const on = list.children[sel];
    if (scroll && on) on.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  };
  vis.forEach((f, i) => {
    const b = h('button', { class: 'bm-fr lay-' + f.frame.layout, 'aria-label': f.name }, h('span', { class: 'bm-fr-ph' }), h('small', {}, f.name));
    b.addEventListener('click', () => { SoundFX.click(); show(i); });
    list.append(b);
  });
  let k = 0;
  const paintNext = () => {
    if (!document.body.contains(list) || k >= vis.length) return;
    const f = vis[k];
    const cv = renderFrame(f.frame, shots, f.frame.layout === 'card' ? 0.1 : 0.15);
    const ph = list.children[k] && list.children[k].querySelector('.bm-fr-ph');
    if (ph) ph.replaceWith(h('img', { src: cv.toDataURL('image/jpeg', 0.75), alt: '' }));
    k++; requestAnimationFrame(paintNext);
  };
  const chips = h('div', { class: 'pk-series', role: 'tablist' }, [['all', '全部'], ...SERIES.map((x) => [x, x])].map(([id, label]) => {
    const n = id === 'all' ? frames.length : frames.filter((f) => f.series === id).length;
    if (!n) return null;
    return h('button', { class: 'chip' + (series === id ? ' on' : ''), role: 'tab', onclick: () => { SoundFX.click(); series = id; sel = 0; draw(); } }, `${label} ${n}`);
  }));
  const view = h('div', { class: 'pk-deco' },
    h('div', { class: 'pk-deco-head' }, h('b', {}, 'DECO STATION'), h('small', {}, '3 張都拍好了！最後挑一款模板')),
    chips,
    h('div', { class: 'bm-sel-top' },
      h('button', { class: 'bm-arrow', 'aria-label': '上一款', onclick: () => { SoundFX.click(); show(sel - 1); } }, '‹'),
      big,
      h('button', { class: 'bm-arrow', 'aria-label': '下一款', onclick: () => { SoundFX.click(); show(sel + 1); } }, '›')),
    name, list,
    h('div', { class: 'row gap justify-c wrap pk-deco-actions' },
      h('button', { class: 'btn btn-ghost', onclick: reshoot }, '重拍（免費）'),
      h('button', { class: 'btn btn-primary', onclick: () => develop(vis[sel]) }, '印出這一款 ♡')));
  show(sel, false);
  requestAnimationFrame(paintNext);
  setTimeout(() => { const on = list.children[sel]; if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' }); }, 60);
  return view;
}

async function reshoot() {
  const ok = await confirmDialog(`重拍免費，拍完新的 ${SHOTS} 張才會換掉剛剛那組。`, { ok: '重拍', cancel: '先不要' });
  if (!ok) return;
  prevShots = shots; shots = []; armed = false;
  await openCamera(); stage = 'SHOOT'; draw();
}

function cancelReshoot() {
  SoundFX.click();
  runId++; closeCamera();
  shots = prevShots || []; prevShots = null; armed = false;
  stage = shots.length >= SHOTS ? 'SELECT' : 'OUTSIDE';
  draw();
}

// 退幣：還沒按 START 前可以把幣退回來，回到外面
function refundCoin() {
  if (armed) return;
  runId++; closeCamera();
  const had = hasCredit();
  update((st) => { if (had && !st.infiniteCoins) st.coins += 1; st.boothCredit = false; });
  SoundFX.coin(); vibrate([10, 30, 10]);
  shots = []; stage = 'OUTSIDE'; justRefunded = had;
  draw();
  toast(had ? (getState().infiniteCoins ? '退幣完成，下次再來拍 ♡' : '退幣完成：兌換幣 +1') : '已經回到外面了');
}

async function develop(f) {
  if (busy || !f) return;
  busy = true;
  await prepareArt();
  const cv = renderFrame(f.frame, shots, 1);
  const dataURL = cv.toDataURL('image/jpeg', 0.93);
  const fname = `灰辰拍貼_${dateStamp().replace(/\./g, '')}_${String(Date.now()).slice(-5)}.jpg`;
  result = { dataURL, downloaded: false, name: fname, layout: f.frame.layout };
  await photos.add({ dataURL, template: f.name, time: Date.now() });
  stage = 'PRINT'; printed = false; busy = false;
  draw();
}

// ---------- 出口：機器慢慢吐出成品 ----------
function printView() {
  const lcd = place(h('div', { class: 'pk-lcd big' + (printed ? ' ok' : '') }, printed ? 'TAKE YOUR PHOTO ♡' : 'PRINTING'), BAY.lcd, BAY.W, BAY.H);
  const im = h('img', { src: result.dataURL, alt: '拍貼成品' });
  const out = h('button', { class: 'pk-print lay-' + result.layout + (printed ? ' done' : ''), 'aria-label': '拍貼成品，點一下看大圖' }, im);
  Object.assign(out.style, { top: (BAY.slotY / BAY.H * 100).toFixed(3) + '%', height: ((BAY.trayBottom - BAY.slotY) / BAY.H * 100).toFixed(3) + '%' });
  out.addEventListener('click', () => { if (printed) openViewer(result.dataURL); });
  const bay = h('div', { class: 'pk-bay' }, h('div', { class: 'pk-art', html: printBaySVG() }), out, lcd);
  const actions = h('div', { class: 'pk-print-actions', hidden: !printed },
    h('p', { class: 'muted small center' }, '點照片可以看大圖'),
    h('div', { class: 'row gap justify-c wrap' },
      h('button', { class: 'btn btn-primary', onclick: doSave }, '存到手機'),
      h('button', { class: 'btn btn-ghost', onclick: finishAndAgain }, '再拍一次')));
  if (!printed) startPrinting(out, lcd, actions);
  return h('div', { class: 'pk-print-view' }, h('div', { class: 'pk-bay-wrap' }, bay), actions);
}

async function startPrinting(out, lcd, actions) {
  const my = ++runId;
  await wait(350);
  if (my !== runId) return;
  SoundFX.printer(); setTimeout(() => { if (my === runId) SoundFX.printer(); }, 1350); setTimeout(() => { if (my === runId) SoundFX.printer(); }, 2700);
  out.style.setProperty('--dur', PRINT_MS + 'ms');
  out.classList.add('printing');
  let dots = 0;
  const t = setInterval(() => { dots = (dots + 1) % 4; if (document.body.contains(lcd)) lcd.textContent = 'PRINTING' + '.'.repeat(dots); }, 380);
  await wait(PRINT_MS + 120);
  clearInterval(t);
  if (my !== runId || !document.body.contains(out)) return;
  printed = true;
  out.classList.remove('printing'); out.classList.add('done');
  lcd.textContent = 'TAKE YOUR PHOTO ♡'; lcd.classList.add('ok');
  actions.hidden = false;
  SoundFX.fanfare(); vibrate([20, 40, 20]);
}

async function doSave() {
  if (!result) return;
  const r = await saveImg(result.dataURL, result.name);
  if (r !== 'cancel') result.downloaded = true;
}

async function finishAndAgain() {
  if (result && !result.downloaded) {
    const ok = await confirmDialog('這張還沒存到手機喔！確定先不存嗎？（之後還能在相簿存）', { ok: '先不存', cancel: '回去存' });
    if (!ok) return;
  }
  result = null; shots = []; printed = false; stage = 'OUTSIDE'; draw();
}

function openViewer(url) {
  const im = h('img', { class: 'viewer-img', src: url, alt: '拍貼大圖' });
  openModal(h('div', { class: 'viewer' }, h('div', { class: 'viewer-box' }, im),
    h('p', { class: 'muted small center' }, 'iPhone 也可以長按圖片，選「加入照片」。'),
    h('button', { class: 'btn btn-primary', onclick: () => saveImg(url, `灰辰拍貼_${String(Date.now()).slice(-6)}.jpg`).then((r) => { if (r !== 'cancel' && result && result.dataURL === url) result.downloaded = true; }) }, '存到手機')),
  { title: '大圖檢視', wide: true });
}

async function openAlbum() {
  SoundFX.click();
  const list = (await photos.all()).sort((a, b) => b.time - a.time);
  const body = list.length
    ? h('div', { class: 'album' }, list.map((p) => h('div', { class: 'album-item' },
      h('img', { src: p.dataURL, alt: p.template || '拍貼', onclick: () => openViewer(p.dataURL) }),
      h('small', {}, (p.template ? p.template + '・' : '') + new Date(p.time).toLocaleString('zh-TW', { hour12: false, month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })),
      h('button', { class: 'btn btn-ghost btn-sm', onclick: () => saveImg(p.dataURL, `灰辰拍貼_${p.id}.jpg`) }, '存'))))
    : h('p', { class: 'muted center' }, '相簿還是空的，去拍第一張吧！');
  openModal(h('div', {}, h('p', { class: 'muted small' }, '相簿只存在這支手機的瀏覽器裡，記得存到手機。'), body), { title: '拍貼相簿', wide: true });
}
