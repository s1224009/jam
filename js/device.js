// 裝置偵測、震動、存圖（iPhone 用分享面板，其他裝置直接下載）
const UA = navigator.userAgent || '';
export const isIOS = /iP(hone|od|ad)/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const isAndroid = /Android/i.test(UA);
export const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
export const isStandalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
export function reducedMotion() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }

export function markDevice() {
  const c = document.documentElement.classList;
  if (isIOS) c.add('ios');
  if (isAndroid) c.add('android');
  if (isTouch) c.add('touch'); else c.add('mouse');
  if (isStandalone) c.add('standalone');
}

// Android 用真的震動；iPhone 沒有震動 API，改成畫面微微晃一下（減少動態效果時不晃）
export function vibrate(pattern) {
  try { if (navigator.vibrate && !isIOS && navigator.vibrate(pattern)) return; } catch (e) { /* ignore */ }
  if (reducedMotion()) return;
  const boxes = document.querySelectorAll('.modal-wrap .modal-box');
  const el = boxes.length ? boxes[boxes.length - 1] : document.querySelector('.view:not([hidden])');
  if (!el) return;
  el.classList.remove('micro-shake'); void el.offsetWidth; el.classList.add('micro-shake');
  setTimeout(() => el.classList.remove('micro-shake'), 300);
}

export function dataURLtoBlob(dataURL) {
  const [head, b64] = dataURL.split(',');
  const mime = (head.match(/data:([^;]+)/) || [])[1] || 'image/png';
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}

// 存圖：iPhone／iPad 走分享面板（可直接「儲存影像」），其他裝置下載檔案
export async function saveImage(dataURL, filename, title = '宇宙中的灰辰') {
  const blob = dataURLtoBlob(dataURL);
  if (isIOS && typeof File === 'function' && navigator.canShare) {
    try {
      const file = new File([blob], filename, { type: blob.type });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title });
        return 'shared';
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return 'cancel';
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'download';
}

export function saveText(text, filename, mime = 'text/plain') {
  const blob = new Blob([text], { type: mime + ';charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

// 等字型載入（canvas 畫字前用），最多等 ms 毫秒
export async function ensureFont(sample = '灰辰賞宇宙', ms = 2500) {
  if (!document.fonts || !document.fonts.load) return;
  try {
    await Promise.race([
      Promise.all([document.fonts.load(`40px Huninn`, sample)]),
      new Promise((r) => setTimeout(r, ms)),
    ]);
  } catch (e) { /* ignore */ }
}
