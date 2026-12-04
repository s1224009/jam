// GAS 呼叫：全部用 text/plain 的 POST（不會觸發 CORS 預檢），逾時就回傳 null，前端改用本機台詞
import { CONFIG } from './config.js';

export function hasGAS() { return !!CONFIG.GAS_API_URL; }

export async function post(action, payload = {}, timeout = CONFIG.AI_TIMEOUT_MS) {
  if (!CONFIG.GAS_API_URL) return null;
  const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = setTimeout(() => { if (ctrl) ctrl.abort(); }, timeout);
  try {
    const res = await fetch(CONFIG.GAS_API_URL, {
      method: 'POST',
      body: JSON.stringify(Object.assign({ action }, payload)),
      signal: ctrl ? ctrl.signal : undefined,
    });
    const data = await res.json();
    return data && data.ok ? data : null;
  } catch (e) {
    console.warn('GAS 呼叫失敗：' + action, e);
    return null;
  } finally {
    clearTimeout(timer);
  }
}
