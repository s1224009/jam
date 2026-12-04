// 展區一：星塵抽獎站（一番賞）：撕封條開箱 → 從盒子抽籤 → 往右撕開 → 對獎 → 貼到海報
import { getContent, cfgNum } from './content.js';
import { getState, update } from './store.js';
import { SoundFX } from './sound.js';
import { vibrate } from './device.js';
import { h, openModal, toast, paras, photo, confetti, shake, wait } from './ui.js';
import { kujiLogoSVG } from './art.js';
import { boxFrontSVG, boxSideSVG, boxPlainSVG, cardboardSVG, boardFrontSVG, boardBackSVG, tapeSVG, ticketMiniFrontSVG, pileBedSVG, THEMES, TIER_COLOR, lastTicketSVG, stubBackSVG } from './kujiart.js';
import { createTicket } from './tear.js';
import { openPrize } from './prizes.js';
import { openPoster } from './poster.js';

let root = null;
let overlay = null;
let busy = false;

export function renderIchiban(el) { root = el; draw(); }
export function leaveIchiban() { closeOverlay(); }

function remainingIds() {
  const c = getContent(); const s = getState();
  return c.prizes.map((p) => p.id).filter((id) => !s.drawn.includes(id));
}

function draw() {
  if (!root) return;
  const c = getContent(); const s = getState();
  const total = c.prizes.length; const left = total - s.drawn.length;
  root.innerHTML = '';
  const head = h('div', { class: 'kuji-head' },
    h('div', { class: 'kuji-emblem', html: kujiLogoSVG() }),
    h('div', { class: 'kuji-count' }, h('small', {}, '剩餘'), h('b', {}, String(left)), h('small', {}, `/ ${total} 抽`)),
    h('button', { class: 'btn btn-ghost btn-sm kuji-poster-btn', onclick: () => { SoundFX.click(); openPoster(); } }, '開獎海報'));

  const stage = buildBox(s.boxOpened, left);
  const actions = h('div', { class: 'kuji-actions' });
  const hint = h('p', { class: 'muted small center kuji-hint' });
  if (!s.boxOpened) {
    actions.append(h('button', { class: 'btn btn-red btn-lg', onclick: () => openBox(stage) }, '撕開封條'));
    hint.textContent = '一整箱 22 抽，封條撕開後看板會立起來。';
  } else if (left === 0) {
    actions.append(h('button', { class: 'btn btn-primary btn-lg', onclick: openFinalPrize }, '★ LAST ONE 最終賞'));
    hint.textContent = '整箱都被你抽完了！';
  } else {
    actions.append(
      h('button', { class: 'btn btn-ghost', onclick: () => shuffle(stage) }, '搖一搖'),
      h('button', { class: 'btn btn-primary', onclick: () => drawTicket(stage, null) }, '伸手抽一張'));
    hint.textContent = '也可以直接點盒子裡的任何一張籤。';
  }
  root.append(head, stage, actions, hint);
  fitStage(stage);
}

// ---------- 3D 紙盒 ----------
function buildBox(opened, left) {
  const c = getContent();
  const box = h('div', { class: 'kbox' + (opened ? ' open' : ' sealed') },
    h('div', { class: 'kf kf-floor', html: cardboardSVG(true) }),
    h('div', { class: 'kf kf-in-back', html: cardboardSVG() }),
    h('div', { class: 'kf kf-in-left', html: cardboardSVG(true) }),
    h('div', { class: 'kf kf-in-right', html: cardboardSVG(true) }),
    h('div', { class: 'kb-pile' }, h('div', { class: 'kb-bed', html: pileBedSVG(7) }), h('div', { class: 'kb-tickets' })),
    h('div', { class: 'kf kf-back', html: boxPlainSVG('#7f1d1d') }),
    h('div', { class: 'kf kf-bottom', html: boxPlainSVG('#450a0a') }),
    h('div', { class: 'kf kf-left', html: boxSideSVG(true) }),
    h('div', { class: 'kf kf-right', html: boxSideSVG() }),
    h('div', { class: 'kf kf-front', html: boxFrontSVG(c.config.store_id || 'HC-404') }),
    h('div', { class: 'kb-board' },
      h('div', { class: 'bb-face bb-front', html: boardFrontSVG(String(c.config.box_lid_image || c.config.final_prize_image_url || '').trim()) }),
      h('div', { class: 'bb-face bb-back', html: boardBackSVG() },
        h('div', { class: 'bb-tape l', html: tapeSVG() }), h('div', { class: 'bb-tape r', html: tapeSVG() }))));
  if (opened) fillTickets(box, left);
  const stage = h('div', { class: 'kbox-stage' + (opened ? '' : ' is-sealed') }, h('div', { class: 'kbox-shadow' }), h('div', { class: 'kbox-scale' }, box));
  // 3D 盒子裡的籤，瀏覽器的點擊判定常常穿過去（尤其 iPhone），所以改用畫面上的位置找最接近的那張
  stage.addEventListener('click', (e) => {
    if (busy) return;
    if (!getState().boxOpened) { if (box.contains(e.target)) openBox(stage); return; }
    const t = e.target.closest('.kt') || ticketAt(box, e.clientX, e.clientY);
    if (t) drawTicket(stage, t);
  });
  return stage;
}

function ticketAt(box, x, y) {
  let best = null, bestD = Infinity;
  box.querySelectorAll('.kt:not(.lift)').forEach((t) => {
    const r = t.getBoundingClientRect();
    if (!r.width) return;
    const pad = 10;
    if (x < r.left - pad || x > r.right + pad || y < r.top - pad || y > r.bottom + pad) return;
    const d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
    if (d < bestD) { bestD = d; best = t; }
  });
  return best;
}

function fitStage(stage) {
  const apply = () => {
    const w = stage.getBoundingClientRect().width || 340;
    const vh = window.innerHeight || 800;
    const s = Math.max(0.5, Math.min(1.2, w / 360, (vh - 250) / 420));
    stage.style.setProperty('--s', s.toFixed(3));
  };
  apply();
  requestAnimationFrame(apply);
}
window.addEventListener('resize', () => { document.querySelectorAll('.kbox-stage').forEach((st) => fitStage(st)); });

// 盒子裡的籤：同款小籤紙平躺成一堆，花色、角度、位置都不一樣；抽越多籤堆越低
function fillTickets(box, left, animate = false) {
  const wrap = box.querySelector('.kb-tickets');
  const total = getContent().prizes.length || 22;
  box.classList.toggle('anim-in', animate);
  box.style.setProperty('--pile', (8 + 112 * Math.max(0, left) / total).toFixed(1) + 'px');
  box.classList.toggle('empty', left <= 0);
  wrap.innerHTML = '';
  const n = Math.min(left, 12);
  const cols = 3; const W = 260, D = 170, TW = 76, TD = 47.5;
  const order = [...Array(n).keys()].sort(() => Math.random() - 0.5);
  for (let k = 0; k < n; k++) {
    const slot = order[k];
    const row = Math.floor(slot / cols), col = slot % cols;
    const rows = Math.ceil(n / cols);
    const th = THEMES[Math.floor(Math.random() * THEMES.length)];
    const serial = String(Math.floor(1000 + Math.random() * 8999));
    const t = h('button', { class: 'kt', 'aria-label': '籤', 'data-theme': th.id, 'data-serial': serial, html: ticketMiniFrontSVG(th, serial) });
    const x = 8 + col * ((W - TW - 16) / Math.max(1, cols - 1)) + (Math.random() * 18 - 9);
    const y = 10 + row * ((D - TD - 22) / Math.max(1, rows - 1 || 1)) + (Math.random() * 14 - 7);
    t.style.setProperty('--x', Math.max(2, Math.min(W - TW - 2, x)).toFixed(1) + 'px');
    t.style.setProperty('--y', Math.max(2, Math.min(D - TD - 2, y)).toFixed(1) + 'px');
    t.style.setProperty('--z', (2 + (k % 3) * 2.5).toFixed(1) + 'px');
    t.style.setProperty('--rot', (Math.random() * 50 - 25).toFixed(1) + 'deg');
    t.style.setProperty('--tilt', (Math.random() * 16 - 8).toFixed(1) + 'deg');
    t.style.setProperty('--dl', (k * 0.04).toFixed(2) + 's');
    wrap.append(t);
  }
}

async function openBox(stage) {
  if (busy || getState().boxOpened) return;
  busy = true;
  const box = stage.querySelector('.kbox');
  SoundFX.tape(); vibrate(20);
  box.classList.add('tape-off');
  await wait(420);
  SoundFX.whoosh();
  box.classList.remove('sealed'); box.classList.add('open');
  stage.classList.remove('is-sealed');
  update((st) => { st.boxOpened = true; });
  fillTickets(box, remainingIds().length, true);
  await wait(1300);
  SoundFX.sparkle();
  busy = false;
  draw();
}

async function shuffle(stage) {
  if (busy) return;
  busy = true;
  const box = stage.querySelector('.kbox');
  const wrapEl = stage.querySelector('.kbox-scale');
  SoundFX.shake(); vibrate([15, 40, 15, 40, 15]);
  wrapEl.classList.remove('shaking'); void wrapEl.offsetWidth; wrapEl.classList.add('shaking');
  box.classList.add('jiggle');
  await wait(700);
  fillTickets(box, remainingIds().length, true);
  wrapEl.classList.remove('shaking'); box.classList.remove('jiggle');
  busy = false;
}

// ---------- 抽籤：點到的那張籤從盒子飛到畫面中央，接著進入撕籤 ----------
async function drawTicket(stage, picked) {
  if (busy) return;
  const ids = remainingIds();
  if (!ids.length) return;
  busy = true;
  const box = stage.querySelector('.kbox');
  const tickets = [...box.querySelectorAll('.kt')];
  const t = picked || tickets[Math.floor(Math.random() * tickets.length)];
  const theme = (t && THEMES.find((x) => x.id === t.dataset.theme)) || THEMES[Math.floor(Math.random() * THEMES.length)];
  const serial = (t && t.dataset.serial) || String(Math.floor(1000 + Math.random() * 8999));
  SoundFX.whoosh(); vibrate(10);
  let fly = null;
  if (t) {
    const rc = t.getBoundingClientRect();
    t.classList.add('lift');
    fly = h('div', { class: 'kt-fly', html: ticketMiniFrontSVG(theme, serial) });
    const w0 = Math.max(40, Math.min(rc.width, rc.height * 1.6));
    Object.assign(fly.style, { left: (rc.left + rc.width / 2 - w0 / 2) + 'px', top: (rc.top + rc.height / 2 - w0 * 0.3125) + 'px', width: w0 + 'px', height: (w0 * 0.625) + 'px', transform: `rotate(${(Math.random() * 30 - 15).toFixed(1)}deg)` });
    document.body.append(fly);
    const tw = Math.min(window.innerWidth * 0.92, 540);
    const cx = window.innerWidth / 2, cy = window.innerHeight * 0.46;
    const dx = cx - (rc.left + rc.width / 2), dy = cy - (rc.top + rc.height / 2);
    requestAnimationFrame(() => requestAnimationFrame(() => { if (fly) fly.style.transform = `translate(${dx.toFixed(0)}px, ${dy.toFixed(0)}px) scale(${(tw / w0).toFixed(2)}) rotate(0deg)`; }));
    await wait(560);
  } else {
    await wait(300);
  }
  busy = false;
  const id = ids[Math.floor(Math.random() * ids.length)];
  const prize = getContent().prizes.find((p) => p.id === id);
  openTear(prize, theme, ids.length === 1, serial, !!fly);
  if (fly) { fly.classList.add('out'); setTimeout(() => fly.remove(), 320); }
}

function closeOverlay() {
  if (overlay) { overlay.remove(); overlay = null; document.body.classList.remove('no-scroll'); }
}

// 籤紙左下角的 QR：Prizes 的 qr_image／qr_link 優先，沒填就用 Config 的 ticket_qr_image／ticket_qr_link
export function ticketQR(prize) {
  const c = getContent().config;
  return {
    image: String((prize && prize.qr_image) || c.ticket_qr_image || '').trim(),
    link: String((prize && prize.qr_link) || c.ticket_qr_link || '').trim(),
  };
}
export function openQR(prize) {
  const { image, link } = ticketQR(prize);
  if (!image && link) { window.open(link, '_blank', 'noopener'); return; }
  const layer = h('div', { class: 'qr-zoom', role: 'dialog', 'aria-label': 'QR code' });
  const close = () => layer.remove();
  layer.addEventListener('click', (e) => { if (e.target === layer) close(); });
  layer.append(h('div', { class: 'qr-card' },
    image ? h('img', { src: image, alt: 'QR code' }) : h('div', { class: 'qr-empty' }, h('b', {}, 'QR'), h('small', {}, '這個小框之後會放上 QR code')),
    link ? h('a', { class: 'btn btn-primary', href: link, target: '_blank', rel: 'noopener' }, '打開連結') : null,
    h('button', { class: 'btn btn-ghost', onclick: close }, '關閉')));
  document.body.append(layer);
}

function openTear(prize, theme, isLast, serial = String(Math.floor(1000 + Math.random() * 8999)), fromFly = false) {
  closeOverlay();
  const thr = Math.max(0.3, Math.min(0.95, cfgNum('tear_threshold', 0.6)));
  const msg = h('p', { class: 'tear-msg' }, '抓住左邊的把手，往右慢慢撕開');
  const helpBtn = h('button', { class: 'btn-link' }, '幫我撕');
  const closeBtn = h('button', { class: 'tear-x', 'aria-label': '放回盒子' }, '✕');
  const title = h('div', { class: 'tear-title' }, '慢撕開獎');
  const after = h('div', { class: 'tear-after', hidden: true });
  const qr = ticketQR(prize);
  let revealed = false;
  const goPrize = () => {
    if (!revealed) return;
    SoundFX.click(); closeOverlay(); draw();
    openPrize(prize, { onClose: isLast ? () => setTimeout(openFinalPrize, 250) : null });
  };
  const tk = createTicket({
    prize, theme, serial, threshold: thr, qr: qr.image,
    onProgress: (p, ready, released) => {
      if (ready) msg.textContent = '放手就開獎！';
      else if (released && p > 0) msg.textContent = '再撕多一點，放手就會自動開獎';
      else if (p > 0.25) msg.textContent = '背面好像印著字……再撕一點';
      else if (p > 0) msg.textContent = '對，就是這樣，慢慢撕……';
    },
    onReady: () => { msg.classList.add('hot'); },
    onDone: () => reveal(),
    onQR: () => { SoundFX.click(); openQR(prize); },
  });
  helpBtn.addEventListener('click', () => { helpBtn.disabled = true; tk.auto(1600); });
  closeBtn.addEventListener('click', () => {
    if (tk.done) return;
    tk.destroy(); closeOverlay(); toast('籤放回盒子裡了'); draw();
  });
  tk.el.addEventListener('click', () => { if (tk.done) goPrize(); });
  const stageEl = h('div', { class: 'tear-stage' + (fromFly ? ' from-fly' : '') }, tk.el);
  overlay = h('div', { class: 'tear-overlay' },
    h('div', { class: 'tear-spot' }),
    closeBtn,
    h('div', { class: 'tear-inner' }, title, stageEl, msg, helpBtn, after));
  document.body.append(overlay);
  document.body.classList.add('no-scroll');
  requestAnimationFrame(() => overlay && overlay.classList.add('in'));

  function reveal() {
    const firstDraw = getState().drawn.length === 0;
    update((st) => {
      if (!st.drawn.includes(prize.id)) st.drawn.push(prize.id);
      if (!st.posted.includes(prize.id)) st.posted.push(prize.id);
      st.ticketTheme[prize.id] = theme.id;
      if (!st.infiniteCoins) st.coins += 1;
      if (isLast) { st.finalPrize = true; st.infiniteCoins = true; }
    });
    revealed = true;
    SoundFX.fanfare(); vibrate([30, 60, 30]);
    const col = TIER_COLOR[prize.tier] || '#fde047';
    confetti(prize.tier === 'A' ? ['#fde047', '#facc15', '#fff', '#f59e0b'] : [col, '#fff', '#fde047', col], prize.tier === 'A' ? 110 : 70, 40);
    // 撕下來的小籤片翻到正面朝上，放在大張上面；兩張都可以點
    const stubEl = h('button', { class: 'rv-stub tier-' + prize.tier, 'aria-label': `${prize.tier} 賞：${prize.name}。點一下打開獎品`, html: stubBackSVG(prize) });
    stubEl.addEventListener('click', goPrize);
    stageEl.prepend(stubEl);
    stageEl.classList.add('revealed');
    title.textContent = '恭喜中獎！';
    helpBtn.hidden = true; closeBtn.hidden = true;
    msg.className = 'tear-msg big tier-' + prize.tier;
    msg.innerHTML = '';
    msg.append(h('b', { style: { color: col } }, `${prize.tier} 賞！`), h('span', {}, prize.name));
    after.hidden = false;
    after.append(
      h('p', { class: 'coin-gain' }, isLast ? '拍貼機兌換幣變成 ∞ 了！' : '+1 枚拍貼機兌換幣'),
      h('div', { class: 'row gap justify-c wrap' },
        h('button', { class: 'btn btn-primary', onclick: goPrize }, '打開獎品'),
        h('button', { class: 'btn btn-ghost', onclick: () => { closeOverlay(); draw(); openPoster({ highlight: prize.id, onClose: isLast ? () => setTimeout(openFinalPrize, 250) : null }); } }, '貼到海報')),
      h('p', { class: 'muted small center tear-tip' }, '點籤片或籤紙也能打開獎品'));
    if (firstDraw) toast('第一抽！撕下的籤片會自動貼到開獎海報上。', 3200);
  }
}

// ---------- LAST ONE ----------
export function openFinalPrize() {
  const c = getContent();
  SoundFX.fanfare();
  confetti(['#fde047', '#facc15', '#fff', '#f59e0b', '#f472b6'], 120, 35);
  openModal(h('div', { class: 'final-prize' },
    h('div', { class: 'fp-ticket', html: lastTicketSVG() }),
    c.config.final_prize_image_url ? photo(c.config.final_prize_image_url, '最終賞', 'photo fp-photo') : null,
    h('div', { class: 'paper-card' }, paras(c.config.final_prize_body))), { title: c.config.final_prize_title || 'LAST ONE 最終賞', wide: true });
}

export function unlockAllPrizes() {
  const c = getContent();
  update((s) => {
    s.drawn = c.prizes.map((p) => p.id); s.posted = [...s.drawn]; s.boxOpened = true; s.finalPrize = true; s.infiniteCoins = true;
    c.prizes.forEach((p, i) => { if (!s.ticketTheme[p.id]) s.ticketTheme[p.id] = THEMES[i % THEMES.length].id; });
  });
}
