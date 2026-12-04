// 本地狀態（localStorage）與相簿（IndexedDB）
const KEY = 'huichen_museum_state_v7';

const DEFAULT_STATE = {
  entered: false,
  sound: true,
  coins: 0,
  infiniteCoins: false,
  boxOpened: false,   // 封條已撕開、看板已立起
  drawn: [],          // 已抽中的獎項 id（依抽中順序）
  posted: [],         // 已貼到開獎海報的籤
  ticketTheme: {},    // 每張抽到的籤用的配色
  finalPrize: false,
  stamps: [],         // 暖心外送員已蓋章的格子 index
  oracleCount: 0,
  oracleSpecialCount: 0,
  oracleCollected: [],
  oracleHoly: 0,      // 擲出聖筊的次數
  oracleQuestion: '',
  storyStarted: false,
  solved: [],         // 已修復的快報 id
  wrongCount: {},     // 每題答錯次數
  hintLevel: {},      // 每題已經給到第幾段提示
  chapterShown: [],   // 已經顯示過開場的章節
  chat: [],           // {who:'404'|'me'|'sys', text, kind?, ref?}
  letterOpened: false,
  // v7.2 故事館
  storyStartedAt: 0,  // 開始調查的時間（結案報告用）
  storyDoneAt: 0,
  warmupDone: false,  // 連線測試
  warmupTries: 0,
  solvedAt: {},
  revealed: [],       // 用「直接看答案」修好的快報
  revealOffered: [],  // 已經出現「直接看答案」按鈕的快報
  wrongAnswers: {},   // 每題最近 5 個錯誤答案（AI 提示三用）
  notes: {},          // 當事人補充 {CH1-1: '…'}
  followPending: null,
  chapterDone: [],
  recaps: {},         // 章節報告（AI 評語）
  debrief: null,      // 結案報告 {title, comment, at}
  memesSeen: [],
  lastMemeAt: -99,
  boothCredit: false, // 拍貼機已投幣、還沒拍完
  quailFound: [],     // 大廳鵪鶉星座：已點到的星星
};

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredCloneSafe(DEFAULT_STATE);
    return Object.assign(structuredCloneSafe(DEFAULT_STATE), JSON.parse(raw));
  } catch (e) {
    return structuredCloneSafe(DEFAULT_STATE);
  }
}
function structuredCloneSafe(o) { return JSON.parse(JSON.stringify(o)); }

export function getState() { return state; }
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* Safari 無痕模式等 */ }
  listeners.forEach((fn) => { try { fn(state); } catch (e) { console.error(e); } });
}
export function update(fn) { fn(state); save(); }
export function resetState() { state = structuredCloneSafe(DEFAULT_STATE); save(); }
// 匯入或雲端還原：未知欄位丟掉，缺的欄位補預設值
export function replaceState(obj) {
  const next = structuredCloneSafe(DEFAULT_STATE);
  if (obj && typeof obj === 'object') for (const k of Object.keys(DEFAULT_STATE)) if (k in obj) next[k] = obj[k];
  state = next; save();
}
export const STATE_KEY = KEY;

const listeners = new Set();
export function onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }

// ---------- IndexedDB ----------
const DB_NAME = 'HuichenPhotoDB';
const DB_VER = 2;
let dbPromise = null;
function db() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) return reject(new Error('no indexedDB'));
    const req = indexedDB.open(DB_NAME, DB_VER);
    req.onupgradeneeded = () => {
      const d = req.result;
      if (!d.objectStoreNames.contains('photos')) d.createObjectStore('photos', { keyPath: 'id', autoIncrement: true });
      if (!d.objectStoreNames.contains('oracleSpecial')) d.createObjectStore('oracleSpecial', { keyPath: 'id', autoIncrement: true });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}
function tx(store, mode, fn) {
  return db().then((d) => new Promise((resolve, reject) => {
    const t = d.transaction(store, mode);
    const s = t.objectStore(store);
    const r = fn(s);
    t.oncomplete = () => resolve(r && 'result' in r ? r.result : undefined);
    t.onerror = () => reject(t.error);
  }));
}
export const photos = {
  add: (rec) => tx('photos', 'readwrite', (s) => s.add(rec)).catch(() => null),
  all: () => tx('photos', 'readonly', (s) => s.getAll()).catch(() => []),
  remove: (id) => tx('photos', 'readwrite', (s) => s.delete(id)).catch(() => null),
};
export const specialShots = {
  add: (rec) => tx('oracleSpecial', 'readwrite', (s) => s.add(rec)).catch(() => null),
  all: () => tx('oracleSpecial', 'readonly', (s) => s.getAll()).catch(() => []),
};
export async function clearAllPhotos() {
  try {
    await tx('photos', 'readwrite', (s) => s.clear());
    await tx('oracleSpecial', 'readwrite', (s) => s.clear());
  } catch (e) { /* ignore */ }
}
