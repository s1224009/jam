// 撕籤元件（v7.1）：抓住左邊把手往右撕，小籤片會一邊翻起來（看得到背面印的字），
// 底下的大張露出「恭喜中獎」。超過門檻放手就自動撕完；撕完後由呼叫端把小籤片拿去開獎。
import { TK, QR_BOX, ticketBodySVG, stubFrontSVG, cutLineSVG, stubBackSVG } from './kujiart.js';
import { SoundFX } from './sound.js';
import { vibrate } from './device.js';

const SPAN = TK.x1 - TK.x0;
const CURL = 118;                       // 翻起那一段最寬多少
const pct = (v) => (v / TK.W * 100).toFixed(3) + '%';
let uid = 0;

export function createTicket({ prize, theme, serial, threshold = 0.6, qr = '', onProgress, onReady, onDone, onQR }) {
  const curlId = 'curl' + (++uid);
  const el = document.createElement('div');
  el.className = 'ticket';
  el.setAttribute('role', 'slider');
  el.setAttribute('aria-label', '籤紙：抓住左邊把手往右撕');
  el.setAttribute('aria-valuemin', '0'); el.setAttribute('aria-valuemax', '100'); el.setAttribute('aria-valuenow', '0');
  el.innerHTML = `
    <div class="tk-layer tk-body">${ticketBodySVG(theme, serial, qr)}</div>
    <div class="tk-layer tk-stub">${stubFrontSVG(theme, serial)}</div>
    <div class="tk-layer tk-cut">${cutLineSVG(theme)}</div>
    <div class="tk-flapwrap"><div class="tk-flap">${stubBackSVG(prize, { full: true, curlId })}</div></div>
    <div class="tk-grip"></div>
    <button class="tk-qr" type="button" aria-label="QR code" tabindex="-1"></button>`;
  el.style.setProperty('--thr', (threshold * 100).toFixed(1) + '%');
  const stub = el.querySelector('.tk-stub');
  const flapWrap = el.querySelector('.tk-flapwrap');
  const flap = el.querySelector('.tk-flap');
  const curl = flap.querySelector('#' + curlId);
  const grip = el.querySelector('.tk-grip');
  const qrBtn = el.querySelector('.tk-qr');
  Object.assign(grip.style, { left: pct(TK.x0 - 8), top: (70 / TK.H * 100) + '%', height: (100 / TK.H * 100) + '%', width: pct(TK.L - TK.x0 + 14) });
  Object.assign(qrBtn.style, { left: pct(QR_BOX.x), top: (QR_BOX.y / TK.H * 100) + '%', width: pct(QR_BOX.s), height: (QR_BOX.s / TK.H * 100) + '%' });
  qrBtn.addEventListener('pointerdown', (e) => { if (done) e.stopPropagation(); });
  qrBtn.addEventListener('click', (e) => { if (!done) return; e.stopPropagation(); if (onQR) onQR(); });

  let tx = TK.x0; let done = false; let ready = false; let dragging = false;
  let startX = 0; let startTx = TK.x0; let lastSoundAt = TK.x0; let lastBuzz = 0; let anim = 0;

  function paint() {
    const torn = tx - TK.x0;
    // 已撕開的部分（把手到 tx）不再蓋住底下的「恭喜中獎」
    const cut = `inset(0 0 0 ${pct(tx)})`;
    stub.style.clipPath = cut; stub.style.webkitClipPath = cut;
    // 翻起的那片：背面的圖往右鏡射到折線右邊，只露出 w 那麼寬
    const w = Math.min(torn, CURL);
    flapWrap.style.display = torn > 0.5 ? 'block' : 'none';
    flap.style.transform = `translateX(${pct(2 * tx - TK.W)})`;
    const fc = `inset(0 ${pct(tx - w)} 0 ${pct(TK.W - tx)})`;
    flap.style.clipPath = fc; flap.style.webkitClipPath = fc;
    if (curl) { curl.setAttribute('x1', (TK.W - tx).toFixed(1)); curl.setAttribute('x2', (TK.W - tx + Math.max(w, 1)).toFixed(1)); }
    grip.style.opacity = torn > 4 ? '0' : '';
  }
  function setTx(v, { silent = false } = {}) {
    tx = Math.max(TK.x0, Math.min(TK.x1, v));
    const p = (tx - TK.x0) / SPAN;
    paint();
    el.style.setProperty('--p', p.toFixed(3));
    el.setAttribute('aria-valuenow', String(Math.round(p * 100)));
    if (!silent) {
      if (tx - lastSoundAt > 9) { SoundFX.tear(); lastSoundAt = tx; }
      const step = Math.floor(p * 8);
      if (step > lastBuzz) { lastBuzz = step; vibrate(4); }
    }
    if (!ready && p >= threshold) { ready = true; el.classList.add('ready'); SoundFX.ready(); vibrate(25); if (onReady) onReady(); }
    if (onProgress) onProgress(p, ready);
  }
  setTx(TK.x0, { silent: true });

  function down(e) {
    if (done || anim) return;
    dragging = true; startX = e.clientX; startTx = tx;
    el.classList.add('dragging');
    try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    e.preventDefault();
  }
  function move(e) {
    if (!dragging || done) return;
    const scale = TK.W / el.getBoundingClientRect().width;
    const nt = startTx + (e.clientX - startX) * scale;
    if (nt > tx) setTx(nt);
  }
  function up() {
    if (!dragging) return;
    dragging = false; el.classList.remove('dragging');
    if (done) return;
    if (ready) finish(380);
    else if (onProgress) onProgress((tx - TK.x0) / SPAN, false, true);
  }
  el.addEventListener('pointerdown', down);
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  el.addEventListener('lostpointercapture', up);

  function finish(duration) {
    if (done || anim) return;
    const from = tx; const t0 = performance.now();
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const step = (now) => {
      const t = Math.min(1, (now - t0) / duration);
      setTx(from + (TK.x1 - from) * ease(t));
      if (t < 1) anim = requestAnimationFrame(step);
      else { anim = 0; complete(); }
    };
    anim = requestAnimationFrame(step);
  }
  function complete() {
    if (done) return;
    done = true;
    SoundFX.rip(); vibrate([20, 40, 30]);
    el.classList.add('torn');
    el.setAttribute('aria-label', '恭喜中獎');
    setTimeout(() => { if (onDone) onDone(); }, 260);
  }
  return {
    el,
    auto(duration = 1600) { if (!done) { if (!ready) { ready = true; el.classList.add('ready'); } finish(duration); } },
    get progress() { return (tx - TK.x0) / SPAN; },
    get done() { return done; },
    destroy() { cancelAnimationFrame(anim); },
  };
}
