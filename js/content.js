// 讀取網站內容：GAS（試算表） → 上次快取 → 內建 data/content.json
import { CONFIG } from './config.js';

const CACHE_KEY = 'huichen_content_cache_v7';
let content = null;
export let contentSource = 'none';

function withTimeout(promise, ms) {
  return Promise.race([promise, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
}

async function fetchJSON(url) {
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
}

export async function loadContent() {
  if (CONFIG.GAS_API_URL) {
    try {
      const sep = CONFIG.GAS_API_URL.includes('?') ? '&' : '?';
      const data = await withTimeout(fetchJSON(CONFIG.GAS_API_URL + sep + 'action=content&t=' + Date.now()), CONFIG.FETCH_TIMEOUT_MS);
      if (data && data.ok !== false && data.prizes) {
        content = normalize(data);
        contentSource = 'gas';
        try { localStorage.setItem(CACHE_KEY, JSON.stringify(data)); } catch (e) { /* 空間不足 */ }
        return content;
      }
    } catch (e) { console.warn('GAS 讀取失敗，改用快取或內建資料', e); }
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) { content = normalize(JSON.parse(cached)); contentSource = 'cache'; return content; }
    } catch (e) { /* ignore */ }
  }
  // 單檔預覽版會把內容直接嵌在頁面裡
  const data = window.__HUICHEN_CONTENT__ || await fetchJSON('data/content.json');
  content = normalize(data);
  contentSource = 'local';
  return content;
}

export function getContent() { return content; }

function str(v) { return v == null ? '' : String(v); }
function bool(v, dflt = false) { const s = str(v).trim(); if (!s) return dflt; return /^(true|1|是|y|yes|on)$/i.test(s); }
function list(v) { return str(v).split(/[；;、,，\n]/).map((k) => k.trim()).filter(Boolean); }

const CONFIG_DEFAULTS = {
  site_title: '宇宙中的灰辰', site_subtitle: 'HUICHEN × PENGUIN｜奇葩回憶博物館',
  store_id: 'HC-404', booth_countdown: '4', tear_threshold: '0.6',
  story_ai: 'TRUE', oracle_ai: 'TRUE', story_followup: 'TRUE', story_free_chat: 'TRUE', story_reveal_after: '6',
};

function normalize(d) {
  const cfg = Object.assign({}, CONFIG_DEFAULTS);
  for (const [k, v] of Object.entries(d.config || {})) if (str(v).trim() !== '') cfg[k] = v;
  const c = {
    config: cfg,
    lobbyQuotes: (d.lobbyQuotes || []).map((r) => str(r.text)).filter(Boolean),
    groupNames: (d.groupNames || []).filter((r) => r.name),
    prizes: (d.prizes || []).filter((p) => p.id).map((p) => ({
      ...p,
      id: str(p.id).trim(), tier: str(p.tier).trim().toUpperCase(), kind: str(p.kind).trim(),
      lines: str(p.lines).split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
    })),
    tissueCards: (d.tissueCards || []).filter((r) => r.text),
    boothTips: (d.boothTips || []).map((r) => str(r.text)).filter(Boolean),
    boothFrames: (d.boothFrames || []).filter((r) => r.id).map((r) => ({
      id: str(r.id).trim(), name: str(r.name).trim(), series: str(r.series).trim(), enabled: bool(r.enabled, true), order: Number(r.order) || 99,
    })),
    fortunes: (d.fortunes || []).filter((f) => f.title).map((f) => ({
      ...f, no: str(f.no).padStart(2, '0'), special: bool(f.special),
    })),
    chapters: (d.chapters || []).filter((r) => r.chapter).map((r) => ({
      chapter: Number(r.chapter) || 1, year: str(r.year), title: str(r.title), intro: str(r.intro), outro: str(r.outro), interlude: str(r.interlude),
    })),
    story: (d.story || []).filter((s) => s.id).map((s) => ({
      ...s, id: str(s.id).trim(), chapter: Number(s.chapter) || 1,
      keywords: list(s.keywords), nearKeywords: list(s.near_keywords),
      hint2: str(s.hint2), correctReply: str(s.correct_reply), followup: str(s.followup),
    })),
    roasts: (d.roasts || []).filter((r) => r.text),
    memes: (d.memes || []).filter((r) => r.caption || r.image_url).map((r) => ({
      category: str(r.category), caption: str(r.caption).trim(), art: str(r.art).trim(), when: list(r.when).map((w) => w.toLowerCase()), image_url: str(r.image_url).trim(),
    })),
    aliases: (d.aliases || []).filter((r) => r.alias),
  };
  c.prizeOrder = ['A', 'B', 'C', 'D', 'E', 'F'];
  return c;
}

export function cfgNum(key, dflt) {
  const v = parseFloat(content && content.config[key]);
  return Number.isFinite(v) ? v : dflt;
}
export function cfgBool(key, dflt = false) { return bool(content && content.config[key], dflt); }

// 從 Roasts 分頁隨機挑一句；{question} 這類佔位字會換成實際內容
export function roast(situation, vars = {}) {
  const items = (content && content.roasts || []).filter((r) => r.situation === situation);
  if (!items.length) return '';
  let t = items[Math.floor(Math.random() * items.length)].text;
  for (const [k, v] of Object.entries(vars)) t = t.split('{' + k + '}').join(v);
  return t;
}
