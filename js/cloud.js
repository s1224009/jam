// 玩家進度備份：自動存到 GAS 試算表的 Players 分頁（照片不會上傳），也可以下載成檔案或匯入
import { CONFIG } from './config.js';
import { getState, onChange, replaceState, STATE_KEY, clearAllPhotos } from './store.js';
import { cfgBool } from './content.js';
import { post } from './api.js';
import { saveText } from './device.js';

const META_KEY = 'huichen_cloud_v7';
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 不用 0／O／1／I，抄寫比較不會錯
let timer = null;
let lastHash = '';
let disabled = false;   // 清除資料後不要再自動備份

export function cloudOn() { return !!CONFIG.GAS_API_URL && cfgBool('cloud_save', true); }
function readMeta() { try { return JSON.parse(localStorage.getItem(META_KEY) || '{}'); } catch (e) { return {}; } }
function writeMeta(m) { try { localStorage.setItem(META_KEY, JSON.stringify(Object.assign(readMeta(), m))); } catch (e) { /* ignore */ } }
export function cloudMeta() { return readMeta(); }
function newCode() {
  const a = new Uint32Array(8);
  (window.crypto || window.msCrypto).getRandomValues(a);
  const c = Array.from(a, (n) => CODE_CHARS[n % CODE_CHARS.length]).join('');
  return c.slice(0, 4) + '-' + c.slice(4);
}
export function cloudCode() {
  let { code } = readMeta();
  if (!code) { code = newCode(); writeMeta({ code }); }
  return code;
}

// 要備份的內容：整份進度（聊天只留最近 150 句，太大時再縮）
export function snapshot(maxChat = 150) {
  const s = JSON.parse(JSON.stringify(getState()));
  s.chat = (s.chat || []).slice(-maxChat);
  return s;
}
function payload() {
  for (const n of [150, 60, 0]) {
    const data = snapshot(n);
    const text = JSON.stringify(data);
    if (text.length < 44000) return { data, text };
  }
  return null;
}
function hashOf(t) { let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return String(h); }

export async function saveNow({ force = false } = {}) {
  if (!cloudOn() || disabled) return { ok: false, error: 'off' };
  const p = payload();
  if (!p) return { ok: false, error: 'too large' };
  const hash = hashOf(p.text);
  if (!force && hash === lastHash) return { ok: true, skipped: true };
  const r = await post('save', { code: cloudCode(), data: p.data }, 15000);
  if (r && r.ok) { lastHash = hash; writeMeta({ savedAt: Date.now() }); return r; }
  return { ok: false, error: 'network' };
}
// 關閉分頁、切到背景時用 sendBeacon 送最後一次
function beacon() {
  if (!cloudOn() || disabled || !navigator.sendBeacon) return;
  const p = payload();
  if (!p || hashOf(p.text) === lastHash) return;
  try {
    const ok = navigator.sendBeacon(CONFIG.GAS_API_URL, new Blob([JSON.stringify({ action: 'save', code: cloudCode(), data: p.data })], { type: 'text/plain' }));
    if (ok) { lastHash = hashOf(p.text); writeMeta({ savedAt: Date.now() }); }
  } catch (e) { /* ignore */ }
}
export function startAutoSave() {
  if (!cloudOn()) return;
  onChange(() => { clearTimeout(timer); timer = setTimeout(() => { saveNow(); }, 8000); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) beacon(); });
  window.addEventListener('pagehide', beacon);
}

export async function restoreFromCode(code) {
  const c = String(code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (c.length !== 8) return { ok: false, error: 'bad code' };
  const full = c.slice(0, 4) + '-' + c.slice(4);
  const r = await post('load', { code: full }, 15000);
  if (!r || !r.data) return { ok: false, error: 'not found' };
  return { ok: true, code: full, data: r.data, updated_at: r.updated_at };
}
export function applyRestore(code, data) {
  replaceState(Object.assign({}, data, { entered: true }));
  writeMeta({ code, savedAt: Date.now() });
  lastHash = '';
}

// 下載／匯入
export function downloadData() {
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const file = { app: 'huichen-museum', version: '7.2', exportedAt: d.toISOString(), note: '宇宙中的灰辰 進度備份（不含拍貼照片）', cloudCode: readMeta().code || '', state: snapshot(400) };
  saveText(JSON.stringify(file, null, 1), `灰辰進度備份-${stamp}.json`, 'application/json');
}
export function parseImport(text) {
  try {
    const f = JSON.parse(text);
    if (!f || f.app !== 'huichen-museum' || !f.state || typeof f.state !== 'object') return null;
    return f;
  } catch (e) { return null; }
}
export function applyImport(f) {
  replaceState(Object.assign({}, f.state, { entered: true }));
  if (f.cloudCode && /^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(f.cloudCode)) writeMeta({ code: f.cloudCode });
  lastHash = '';
}

// 清除這台裝置上的所有資料（進度、相簿、快取、備份碼）；要不要連雲端一起刪由呼叫的人決定
export async function wipeLocal() {
  disabled = true; clearTimeout(timer);
  await clearAllPhotos();
  try {
    [STATE_KEY, META_KEY, 'huichen_content_cache_v7'].forEach((k) => localStorage.removeItem(k));
    Object.keys(localStorage).filter((k) => k.startsWith('huichen_')).forEach((k) => localStorage.removeItem(k));
  } catch (e) { /* ignore */ }
  try { if (window.indexedDB) indexedDB.deleteDatabase('HuichenPhotoDB'); } catch (e) { /* ignore */ }
}
export async function forgetCloud() {
  const { code } = readMeta();
  if (!code || !cloudOn()) return false;
  const r = await post('forget', { code }, 15000);
  return !!(r && r.ok);
}
