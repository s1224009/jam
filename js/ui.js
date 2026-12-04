// 小工具：建立元素、彈窗、提示、下載、畫面震動
import { SoundFX } from './sound.js';
import { saveImage } from './device.js';

export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false) continue;
    el.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  return el;
}

// 把含換行的文字變成段落
export function paras(text, cls = '') {
  return String(text || '').split(/\n+/).filter(Boolean).map((t) => h('p', { class: cls }, t));
}

let modalStack = [];
export function openModal(content, { title = '', wide = false, onClose = null, className = '', closable = true } = {}) {
  const root = document.getElementById('modal-root');
  const box = h('div', { class: 'modal-box' + (wide ? ' wide' : '') + (className ? ' ' + className : '') });
  const wrap = h('div', { class: 'modal-wrap' }, box);
  const close = () => {
    if (onClose && onClose() === false) return;
    wrap.classList.add('closing');
    setTimeout(() => wrap.remove(), 180);
    modalStack = modalStack.filter((m) => m !== api);
  };
  if (closable) {
    box.append(h('button', { class: 'modal-x', 'aria-label': '關閉', onclick: () => { SoundFX.click(); close(); } }, '✕'));
    wrap.addEventListener('click', (e) => { if (e.target === wrap) close(); });
  }
  if (title) box.append(h('h2', { class: 'modal-title' }, title));
  box.append(content);
  root.append(wrap);
  const api = { close, box, wrap };
  modalStack.push(api);
  return api;
}
export function closeAllModals() { [...modalStack].forEach((m) => m.close()); }

export function confirmDialog(message, { ok = '確定', cancel = '取消' } = {}) {
  return new Promise((resolve) => {
    let done = false;
    const body = h('div', { class: 'confirm' },
      h('p', {}, message),
      h('div', { class: 'row gap' },
        h('button', { class: 'btn btn-ghost', onclick: () => { done = true; m.close(); resolve(false); } }, cancel),
        h('button', { class: 'btn btn-primary', onclick: () => { done = true; m.close(); resolve(true); } }, ok)));
    const m = openModal(body, { onClose: () => { if (!done) resolve(false); } });
  });
}

export function toast(text, ms = 2600) {
  const root = document.getElementById('toast-root');
  const t = h('div', { class: 'toast' }, text);
  root.append(t);
  setTimeout(() => t.classList.add('out'), ms);
  setTimeout(() => t.remove(), ms + 400);
}

export function shake(el = document.body) {
  el.classList.remove('screen-shake'); void el.offsetWidth; el.classList.add('screen-shake');
  setTimeout(() => el.classList.remove('screen-shake'), 520);
}

export function flash(ms = 260) {
  const f = document.getElementById('flash-overlay');
  f.classList.add('on');
  return new Promise((r) => setTimeout(() => { f.classList.remove('on'); r(); }, ms));
}

export function downloadDataURL(dataURL, filename) {
  const a = document.createElement('a');
  a.href = dataURL; a.download = filename; document.body.append(a); a.click(); a.remove();
}

export function dateStamp(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())}`;
}

// 圖片：有網址就顯示，沒有就放佔位框
export function photo(url, alt = '', cls = 'photo') {
  if (url) return h('img', { class: cls, src: url, alt, loading: 'lazy' });
  return h('div', { class: cls + ' photo-empty' }, h('span', {}, '📷'), h('small', {}, '照片待補（試算表 image_url）'));
}

export function loadImage(url) {
  return new Promise((resolve) => {
    if (!url) return resolve(null);
    const img = new Image(); img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img); img.onerror = () => resolve(null); img.src = url;
  });
}

// canvas 自動換行文字
export function wrapText(g, text, x, y, maxW, lineH, { maxLines = 99, align = 'left' } = {}) {
  const lines = [];
  for (const para of String(text).split('\n')) {
    let cur = '';
    for (const ch of para) {
      const test = cur + ch;
      if (g.measureText(test).width > maxW && cur) { lines.push(cur); cur = ch; } else cur = test;
    }
    lines.push(cur);
  }
  g.textAlign = align;
  lines.slice(0, maxLines).forEach((ln, i) => g.fillText(ln, x, y + i * lineH));
  return lines.length;
}

export function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

// 存圖（iPhone 會開分享面板，其他裝置直接下載）
export async function saveImg(dataURL, filename) {
  const r = await saveImage(dataURL, filename);
  if (r === 'download') toast('已下載：' + filename);
  else if (r === 'shared') toast('已存好！');
  return r;
}

// 彩帶特效
export function confetti(colors = ['#fde047', '#f472b6', '#38bdf8', '#a78bfa', '#fff'], n = 70, y = 45) {
  const box = h('div', { class: 'confetti', 'aria-hidden': 'true' });
  for (let i = 0; i < n; i++) {
    const p = h('i');
    const ang = Math.random() * Math.PI * 2; const dist = 120 + Math.random() * 260;
    p.style.setProperty('--x', Math.round(Math.cos(ang) * dist) + 'px');
    p.style.setProperty('--y', Math.round(Math.sin(ang) * dist * 0.7 + 160 + Math.random() * 200) + 'px');
    p.style.setProperty('--r', Math.round(Math.random() * 900 - 450) + 'deg');
    p.style.setProperty('--c', colors[i % colors.length]);
    p.style.setProperty('--d', (Math.random() * 0.15).toFixed(2) + 's');
    p.style.top = y + '%';
    if (i % 3 === 0) p.style.borderRadius = '50%';
    box.append(p);
  }
  document.body.append(box);
  setTimeout(() => box.remove(), 2400);
}

export function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }
