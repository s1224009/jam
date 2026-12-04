// 前鏡頭管理：入站時先取得權限；只在拍貼機和宇宙特吉需要時打開，用完就關，避免鏡頭指示燈一直亮。
let stream = null;
let simMode = false;
const listeners = new Set();
export function onCamChange(fn) { listeners.add(fn); }
function emit() { listeners.forEach((fn) => fn(status())); }

export function status() { return stream ? 'LIVE' : 'SIM'; }
export function isSim() { return !stream; }
export function getStream() { return stream; }

const CONSTRAINTS = [
  { video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false },
  { video: { facingMode: 'user' }, audio: false },
  { video: true, audio: false },
];

export async function openCamera() {
  if (stream && stream.getVideoTracks().some((t) => t.readyState === 'live')) return stream;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { simMode = true; emit(); return null; }
  for (const c of CONSTRAINTS) {
    try {
      stream = await navigator.mediaDevices.getUserMedia(c);
      simMode = false;
      const v = document.getElementById('masterCamVideo');
      if (v) { v.srcObject = stream; v.play().catch(() => {}); }
      stream.getVideoTracks().forEach((t) => t.addEventListener('ended', () => { stream = null; emit(); }));
      emit();
      return stream;
    } catch (e) {
      if (e && (e.name === 'NotAllowedError' || e.name === 'SecurityError')) break;
    }
  }
  stream = null; simMode = true; emit();
  return null;
}

export function closeCamera() {
  if (stream) stream.getTracks().forEach((t) => t.stop());
  stream = null;
  const v = document.getElementById('masterCamVideo');
  if (v) v.srcObject = null;
  emit();
}

// 入站時先問一次權限，然後立刻關掉
export async function warmUpPermission() {
  const s = await openCamera();
  if (s) setTimeout(closeCamera, 300);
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
