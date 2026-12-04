// 前鏡頭管理：進入網站時就問一次權限，之後整次瀏覽都沿用同一條串流。
// 不用的時候只「暫停」（關掉影像軌），不真的停止；iPhone Safari 只要串流被停止，下次打開就會再問一次。
let stream = null;
let simMode = false;
const listeners = new Set();
export function onCamChange(fn) { listeners.add(fn); }
function emit() { listeners.forEach((fn) => fn(status())); }

function liveTracks() { return stream ? stream.getVideoTracks().filter((t) => t.readyState === 'live') : []; }
export function status() { return liveTracks().some((t) => t.enabled) ? 'LIVE' : 'SIM'; }
export function isSim() { return !liveTracks().length; }
export function getStream() { return stream; }

const CONSTRAINTS = [
  { video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false },
  { video: { facingMode: 'user' }, audio: false },
  { video: true, audio: false },
];
let pending = null;

export async function openCamera() {
  if (liveTracks().length) {
    liveTracks().forEach((t) => { t.enabled = true; });
    const v = document.getElementById('masterCamVideo');
    if (v && v.srcObject !== stream) v.srcObject = stream;
    if (v) v.play().catch(() => {});
    emit();
    return stream;
  }
  if (pending) return pending;
  pending = request().finally(() => { pending = null; });
  return pending;
}

async function request() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { simMode = true; emit(); return null; }
  for (const c of CONSTRAINTS) {
    try {
      stream = await navigator.mediaDevices.getUserMedia(c);
      simMode = false;
      const v = document.getElementById('masterCamVideo');
      if (v) { v.srcObject = stream; v.play().catch(() => {}); }
      stream.getVideoTracks().forEach((t) => t.addEventListener('ended', () => { if (!liveTracks().length) { stream = null; emit(); } }));
      emit();
      return stream;
    } catch (e) {
      if (e && (e.name === 'NotAllowedError' || e.name === 'SecurityError')) break;
    }
  }
  stream = null; simMode = true; emit();
  return null;
}

// 用完先暫停：影像軌關掉（大部分裝置的鏡頭燈會熄），但權限和串流留著，下次打開不會再問
export function closeCamera() {
  liveTracks().forEach((t) => { t.enabled = false; });
  emit();
}

// 進入網站時問一次權限，拿到後立刻暫停；已經被拒絕過就不再問
export async function warmUpPermission() {
  try {
    if (navigator.permissions && navigator.permissions.query) {
      const p = await navigator.permissions.query({ name: 'camera' });
      if (p.state === 'denied') return false;
    }
  } catch (e) { /* Safari 舊版不支援查詢，直接問 */ }
  const s = await openCamera();
  if (s) closeCamera();
  return !!s;
}

export function attach(videoEl) {
  if (!videoEl) return;
  videoEl.srcObject = stream || null;
  if (stream) videoEl.play().catch(() => {});
}

// 把目前畫面擷取到 canvas（鏡像，和觀景窗一致）。沒有相機時畫模擬畫面。
export function grabFrame(w, h, { mirror = true, video = null } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  const v = (video && video.videoWidth) ? video : document.getElementById('masterCamVideo');
  if (stream && v && v.videoWidth) {
    const vw = v.videoWidth, vh = v.videoHeight;
    const scale = Math.max(w / vw, h / vh);
    const sw = w / scale, sh = h / scale;
    const sx = (vw - sw) / 2, sy = (vh - sh) / 2;
    if (mirror) { g.translate(w, 0); g.scale(-1, 1); }
    g.drawImage(v, sx, sy, sw, sh, 0, 0, w, h);
  } else {
    drawSim(g, w, h);
  }
  return c;
}

export function drawSim(g, w, h) {
  const grd = g.createLinearGradient(0, 0, w, h);
  grd.addColorStop(0, '#1e1b4b'); grd.addColorStop(1, '#0B0F1A');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) {
    g.fillStyle = `rgba(255,255,255,${Math.random() * 0.8})`;
    g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
  }
  g.fillStyle = '#EAB308'; g.textAlign = 'center';
  g.font = `bold ${Math.round(w / 12)}px sans-serif`;
  g.fillText('COSMIC SIM CAM', w / 2, h / 2);
  g.font = `${Math.round(w / 9)}px sans-serif`;
  g.fillText('☁️🐧', w / 2, h / 2 + w / 7);
}
