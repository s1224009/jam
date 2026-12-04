// 展區四：灰辰檔案室（故事館）
// 主線：序章 → 連線測試 → 四章 12 份殘片 → 結案報告 → 最後的信 → 下班模式自由聊天
// 每份殘片：線索 → 判定（關鍵字＋AI）→ 提示一／二／三 → 直接看答案 → 答對後補充調查（寫進快報）
// 每章修完：章節收尾 → 章節報告 → 管理局廣播（插曲）
import { getContent, roast, cfgBool, cfgNum } from './content.js';
import { getState, update } from './store.js';
import { SoundFX } from './sound.js';
import { vibrate, saveText } from './device.js';
import { h, openModal, paras, photo, pick, toast, confetti, wait } from './ui.js';
import { post, hasGAS } from './api.js';
import { dustSVG, penguinSVG, starPath, sparklePath } from './art.js';
import { agentSVG, memeArtSVG } from './memeart.js';

let root = null;
let mode = 'chat';
let thinking = false;
let logEl = null, chipsEl = null, inputEl = null, sendEl = null, headSub = null, reelEl = null, tabsEl = null, typingEl = null;

const CH_LABEL = { 1: '第一章・大一', 2: '第二章・大二', 3: '第三章・大三', 4: '第四章・大四' };
// 本機判斷用的情境（AI 斷線或關閉時也能接話）
const RE = {
  chatgpt: /chatgpt|小\s*chat/i,
  clue: /^(線索|題目|再說一次|再講一次|重看線索|看線索|看題目|問題是什麼|題目是什麼)[?？!！。.\s]*$/i,
  progress: /(進度|還剩幾|剩幾|第幾章|幾題了|修了幾)/,
  meme: /(梗圖|迷因|meme|貼圖)/i,
  hint: /(提示|線索|不知道|不曉得|不會|忘了|忘記|想不起來|給點|help|hint|求救|救命|卡住)/i,
  askAnswer: /(答案是什麼|直接告訴我|告訴我答案|公布答案|給我答案)/,
  skip: /^(跳過|下一題|換一題|skip|pass)[!！~～。.\s]*$/i,
  giveup: /(放棄|不想玩|不玩了|好難|太難|投降|算了)/,
  greet: /^(你好|妳好|哈囉|嗨|hi|hello|hey|安安|早安|午安|yo)[!！~～。.\s]*$/i,
  thanks: /(謝謝|感謝|thx|thanks|thank you|感恩|3q)/i,
  who: /(你是誰|妳是誰|你是什麼|404\s*是|為什麼叫|你叫什麼)/i,
  howto: /(怎麼玩|規則|要做什麼|玩法|說明)/,
  laugh: /(哈哈|笑死|xd|lol|好笑|😂|🤣)/i,
  tired: /(好累|累了|想睡|好睏|晚安|休息一下)/,
  insult: /(笨蛋|爛|白癡|智障|垃圾|廢物|好蠢)/,
  followSkip: /^(跳過|不想說|pass|skip|沒有|不記得|忘了|想不起來|不知道|略過|秘密)[!！~～。.\s]*$/i,
  letter: /(信|letter)/i,
  report: /(結案|報告|成績|統計|評分)/,
  favorite: /(最喜歡|最愛|印象最深|最難忘|推薦哪)/,
};
// 生日相關字眼只會出現在最後的信；AI 回覆碰到就改用備用台詞
const BDAY_RE = /(生日|慶生|蛋糕|蠟燭|壽星|許願|生快|派對|禮物|驚喜|birthday|bday)/i;

export function renderStory(el) { root = el; draw(); }

const aiOn = () => hasGAS() && cfgBool('story_ai', true);
const safe = (t) => (t && !BDAY_RE.test(t) ? String(t) : '');
const listOf = (v) => String(v || '').split(/[；;、,，\n]/).map((k) => k.trim()).filter(Boolean);

function current() {
  const c = getContent(); const s = getState();
  return c.story.find((x) => !s.solved.includes(x.id)) || null;
}
function chapterInfo(n) { return getContent().chapters.find((x) => x.chapter === n) || { chapter: n, title: '', intro: '', outro: '', interlude: '', year: '' }; }
function allSolved() { const c = getContent(); return c.story.length > 0 && c.story.every((x) => getState().solved.includes(x.id)); }
function hasWarmup() { return !!String(getContent().config.story_warmup_q || '').trim(); }
function inWarmup() {
  const s = getState();
  return s.storyStarted && hasWarmup() && !s.warmupDone && !s.solved.length && !s.chat.some((m) => m.kind === 'clue');
}
function phase() {
  const s = getState();
  if (!s.storyStarted) return 'idle';
  if (inWarmup()) return 'warmup';
  if (s.followPending) return 'follow';
  if (allSolved()) return 'done';
  return 'frag';
}
function revealAfter() { return Math.max(2, cfgNum('story_reveal_after', 6)); }
function canReveal(frag) { const s = getState(); return !!frag && ((s.wrongCount[frag.id] || 0) >= revealAfter() || s.revealOffered.includes(frag.id)); }
function freeChat() { return cfgBool('story_free_chat', true); }

// ---------- 畫面 ----------
function draw() {
  if (!root) return;
  root.innerHTML = '';
  tabsEl = h('div', { class: 'seg' });
  reelEl = h('div', { class: 'reels' });
  refreshReel();
  root.append(h('div', { class: 'view-head' }, h('h2', { class: 'view-title' }, '灰辰檔案室'), tabsEl), reelEl);
  root.append(mode === 'chat' ? chatView() : bookView());
}

function refreshReel() {
  if (!reelEl || !tabsEl) return;
  const c = getContent(); const s = getState();
  tabsEl.replaceChildren(
    h('button', { class: mode === 'chat' ? 'on' : '', onclick: () => { mode = 'chat'; SoundFX.click(); draw(); } }, '調查聊天室'),
    h('button', { class: mode === 'book' ? 'on' : '', onclick: () => { mode = 'book'; SoundFX.click(); draw(); } }, `快報冊 ${s.solved.length} / ${c.story.length}`));
  const cur = current();
  reelEl.replaceChildren(...[1, 2, 3, 4].map((n) => {
    const items = c.story.filter((x) => x.chapter === n);
    const doneN = items.filter((x) => s.solved.includes(x.id)).length;
    const info = chapterInfo(n);
    return h('div', { class: 'reel-tile' + (doneN === items.length && items.length ? ' done' : '') + (cur && cur.chapter === n && s.storyStarted ? ' now' : '') },
      h('small', {}, CH_LABEL[n]), h('b', {}, info.title || ''),
      h('div', { class: 'dots' }, items.map((x) => h('i', { class: s.solved.includes(x.id) ? (s.revealed.includes(x.id) ? 'on backup' : 'on') : '' }))));
  }));
}

function statusText() {
  const p = phase(); const cur = current();
  if (p === 'idle') return '等你回話中';
  if (p === 'warmup') return '連線測試中';
  if (p === 'follow') return '補充調查中';
  if (p === 'done') return '已結案・下班模式';
  return cur ? `正在修復：${cur.id}｜${cur.title}` : '';
}
function placeholderText() {
  const p = phase();
  if (p === 'idle') return '回 404 一句話就開始';
  if (p === 'warmup') return '輸入那兩個字';
  if (p === 'follow') return '補充一句（或按「跳過補充」）';
  if (p === 'done') return '和下班的 404 聊聊';
  return '輸入你的回答…';
}

function chatView() {
  const c = getContent();
  if (!getState().chat.length) {
    update((st) => { st.chat.push({ who: '404', text: c.config.story_intro || '顧問，你好。我是編號 404 調查員。準備好了就回我一句話。' }); });
  }
  logEl = h('div', { class: 'chat-log', role: 'log', 'aria-live': 'polite' });
  getState().chat.forEach((m) => logEl.append(renderMsg(m)));
  inputEl = h('input', { class: 'input', enterkeyhint: 'send', autocomplete: 'off', maxlength: 200, 'aria-label': '輸入訊息' });
  sendEl = h('button', { class: 'btn btn-primary' }, '送出');
  const submit = () => { const v = inputEl.value.trim(); if (!v || thinking) return; inputEl.value = ''; handle(v); };
  sendEl.onclick = submit;
  inputEl.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); submit(); } });
  headSub = h('small', {});
  const head = h('div', { class: 'chat-head' },
    h('div', { class: 'agent' }, h('span', { class: 'agent-ava', html: agentSVG() }), h('div', {}, h('b', {}, '編號 404 調查員'), headSub)),
    h('span', { class: 'agent-status' + (aiOn() ? ' ai' : '') }, aiOn() ? 'AI 連線中' : '離線模式'));
  chipsEl = h('div', { class: 'quick' });
  const done = allSolved();
  const tools = h('div', { class: 'row gap wrap justify-c' },
    h('button', { class: 'btn btn-ghost btn-sm', onclick: exportTxt }, '匯出純文字'),
    h('button', { class: 'btn btn-ghost btn-sm', onclick: exportHtml }, '匯出網頁'));
  const inputRow = h('div', { class: 'chat-input' }, inputEl, sendEl);
  const view = h('div', { class: 'chat' }, head, logEl, chipsEl, done ? letterBanner() : null, !done || freeChat() ? inputRow : null, tools);
  refreshChips();
  setTimeout(() => { logEl.scrollTop = logEl.scrollHeight; }, 0);
  return view;
}

function refreshChips() {
  if (headSub) headSub.textContent = statusText();
  if (inputEl) inputEl.placeholder = placeholderText();
  if (!chipsEl) return;
  const s = getState(); const p = phase(); const cur = current();
  const chip = (label, fn, cls = '') => h('button', { class: 'chip' + (cls ? ' ' + cls : ''), onclick: () => { if (!thinking) fn(); } }, label);
  const list = [];
  if (p === 'idle') list.push(chip('開始調查', () => handle('開始調查'), 'gold'));
  if (p === 'warmup') list.push(chip('我不知道', () => handle('我不知道')));
  if (p === 'follow') list.push(chip('跳過補充', () => handle('跳過')));
  if (p === 'frag' && cur) {
    const lvl = Math.min(3, s.hintLevel[cur.id] || 0);
    list.push(chip('重看線索', () => { SoundFX.click(); say({ who: '404', text: cur.clue, kind: 'clue', ref: cur.id }); }));
    list.push(chip(lvl >= 3 ? '提示用完了' : `給我提示 ${lvl}/3`, () => handle('給我提示')));
    list.push(chip('進度', () => handle('進度')));
    if (canReveal(cur)) list.push(chip('直接看答案', () => revealAnswer(cur), 'warn'));
  }
  if (p === 'done') {
    if (!s.letterOpened) list.push(chip('打開那封信', openLetter, 'gold'));
    list.push(chip('結案報告', openDebrief));
    if (s.letterOpened) list.push(chip('再看一次信', openLetter));
    if (freeChat()) list.push(chip('你最喜歡哪一份？', () => handle('你最喜歡哪一份快報？')));
  }
  chipsEl.replaceChildren(...list);
}

function setBusy(on) { if (sendEl) sendEl.disabled = on; }
function typing(on) {
  if (on) {
    if (typingEl || !logEl) return;
    typingEl = h('div', { class: 'msg bot typing' }, h('span', { class: 'ava', html: agentSVG() }), h('div', { class: 'bubble' }, h('i'), h('i'), h('i')));
    logEl.append(typingEl); logEl.scrollTop = logEl.scrollHeight;
  } else if (typingEl) { typingEl.remove(); typingEl = null; }
}
async function pause(ms) { typing(true); await wait(ms); typing(false); }

// ---------- 訊息 ----------
function say(m) {
  update((s) => { s.chat.push(m); if (s.chat.length > 400) s.chat = s.chat.slice(-400); });
  if (logEl && document.body.contains(logEl)) {
    const t = typingEl; if (t) t.remove();
    logEl.append(renderMsg(m));
    if (t) logEl.append(t);
    logEl.scrollTop = logEl.scrollHeight;
  }
}

const TAGS = { clue: (m) => '殘片 ' + (m.ref || ''), hint: (m) => '提示' + (m.ref ? ' ' + m.ref : ''), warmup: () => '連線測試', follow: () => '補充調查' };
function renderMsg(m) {
  const c = getContent();
  if (m.kind === 'paper') {
    const st = c.story.find((x) => x.id === m.ref);
    return h('div', { class: 'msg sys' }, st ? paperCard(st, true) : null);
  }
  if (m.kind === 'chapter') {
    const info = chapterInfo(Number(m.ref));
    return h('div', { class: 'msg sys' }, h('div', { class: 'chapter-card' },
      h('div', { class: 'cc-holes' }), h('small', {}, `${CH_LABEL[m.ref] || ''}${info.year ? '　' + info.year : ''}`), h('b', {}, info.title || ''), h('div', { class: 'cc-holes' })));
  }
  if (m.kind === 'meme') return h('div', { class: 'msg bot' }, h('span', { class: 'ava', html: agentSVG('tease') }), memeCard(m.ref));
  if (m.kind === 'final') return h('div', { class: 'msg sys' }, h('div', { class: 'final-card' }, h('span', { html: dustSVG({ mood: 'happy' }) }), h('b', {}, `${c.story.length} / ${c.story.length} 修復完成`), h('span', { html: penguinSVG({ mood: 'wink' }) })));
  if (m.kind === 'note') return h('div', { class: 'msg sys' }, h('div', { class: 'note-pill' }, `✎ 已寫進《灰辰快報》${m.ref} 的「當事人補充」`));
  if (m.kind === 'broadcast') return h('div', { class: 'msg sys' }, broadcastCard(m.text));
  if (m.kind === 'recap') return h('div', { class: 'msg sys' }, recapCard(Number(m.ref)));
  if (m.kind === 'debrief') return h('div', { class: 'msg sys' }, debriefCard());
  const cls = m.who === 'me' ? 'me' : m.who === 'sys' ? 'sys' : 'bot';
  const tag = TAGS[m.kind] ? TAGS[m.kind](m) : '';
  return h('div', { class: 'msg ' + cls + (m.kind ? ' ' + m.kind : '') },
    cls === 'bot' ? h('span', { class: 'ava', html: agentSVG(m.mood || (m.kind === 'hint' ? 'care' : 'deadpan')) }) : null,
    h('div', { class: 'bubble-wrap' },
      tag ? h('div', { class: 'clue-tag' + (m.kind === 'hint' ? ' hint-tag' : m.kind === 'follow' ? ' follow-tag' : m.kind === 'warmup' ? ' warm-tag' : '') }, tag) : null,
      h('div', { class: 'bubble' }, paras(m.text))));
}

function broadcastCard(text) {
  return h('div', { class: 'broadcast' },
    h('div', { class: 'bc-head' }, h('i', { class: 'bc-light' }), h('b', {}, '管理局廣播'), h('small', {}, 'BROADCAST')),
    h('p', {}, text));
}

// ---------- 迷因卡 ----------
function memeCard(idx, mini = false) {
  const memes = getContent().memes;
  if (!memes.length) return h('div', {});
  const i = ((Number(idx) || 0) % memes.length + memes.length) % memes.length;
  const m = memes[i];
  return h('figure', { class: 'meme' + (mini ? ' mini' : '') },
    m.image_url ? h('img', { src: m.image_url, alt: m.caption, loading: 'lazy' }) : h('div', { class: 'meme-art', html: memeArtSVG(m.art, m.caption) }),
    h('small', { class: 'meme-no' }, (mini ? 'No.' : '迷因卡 No.') + String(i + 1).padStart(2, '0')),
    h('figcaption', { class: m.caption.length > 9 ? 'xlong' : m.caption.length > 6 ? 'long' : '' }, m.caption));
}
function memePool(situation) {
  const all = getContent().memes.map((m, i) => ({ m, i }));
  const exact = all.filter(({ m }) => m.when.includes(situation));
  if (exact.length) return exact;
  return all.filter(({ m }) => !m.when.length || m.when.includes('any'));
}
function pushMeme(i) {
  say({ who: '404', kind: 'meme', ref: i });
  update((st) => { st.lastMemeAt = st.chat.length; if (!st.memesSeen.includes(i)) st.memesSeen.push(i); });
}
function sendMeme(situation, force = false) {
  const s = getState();
  if (!force && s.chat.length - (s.lastMemeAt ?? -99) < 5) return false;
  const pool = memePool(situation);
  if (!pool.length) return false;
  const fresh = pool.filter(({ i }) => !s.memesSeen.includes(i));
  pushMeme(pick(fresh.length ? fresh : pool).i);
  return true;
}
function sendMemeByCaption(caption) {
  const s = getState();
  if (!caption || s.chat.length - (s.lastMemeAt ?? -99) < 4) return false;
  const i = getContent().memes.findIndex((m) => m.caption === String(caption).trim());
  if (i < 0) return false;
  pushMeme(i);
  return true;
}

// ---------- 判定工具 ----------
function norm(t) { return String(t).toLowerCase().replace(/[\s　，。、！？!?,.;；:：「」『』"'（）()～~\-]/g, ''); }
function expand(answer) {
  let a = norm(answer);
  for (const al of getContent().aliases) { if (a.includes(norm(al.alias))) a += norm(al.means); }
  return a;
}
function hit(list, answer) { const a = expand(answer); return list.some((k) => k && a.includes(norm(k))); }
function recentHistory(n = 6) {
  return getState().chat.filter((m) => (m.who === 'me' || m.who === '404') && !m.kind).slice(-n).map((m) => ({ who: m.who === 'me' ? '顧問' : '404', text: String(m.text).slice(0, 120) }));
}
function progressLine(frag) {
  const c = getContent(); const s = getState();
  return roast('progress', { n: s.solved.length, total: c.story.length, ch: frag ? frag.chapter : 4 })
    || `目前修復 ${s.solved.length} / ${c.story.length}，正在處理第 ${frag ? frag.chapter : 4} 章。`;
}
function notesFor(items) {
  const s = getState(); const o = {};
  items.forEach((x) => { if (s.notes[x.id]) o[x.id] = s.notes[x.id]; });
  return o;
}

// ---------- 主流程 ----------
async function handle(text) {
  if (thinking) return;
  thinking = true; setBusy(true);
  say({ who: 'me', text });
  try {
    const p = phase();
    if (RE.chatgpt.test(text)) { await pause(500); say({ who: '404', text: roast('chatgpt') || '我不是小 chat。', mood: 'tease' }); return; }
    if (p === 'idle') { await startStory(); return; }
    if (p === 'warmup') { await onWarmup(text); return; }
    if (p === 'follow') { await onFollow(text); return; }
    if (p === 'done') { await onFree(text); return; }
    await onAnswer(text);
  } catch (e) {
    console.error(e);
  } finally {
    typing(false);
    thinking = false; setBusy(false);
    refreshChips(); refreshReel();
  }
}

async function startStory() {
  update((st) => { st.storyStarted = true; if (!st.storyStartedAt) st.storyStartedAt = Date.now(); });
  await pause(650);
  if (hasWarmup()) {
    say({ who: '404', text: roast('warmup_intro') || '收到。開始修復前，先做一次連線測試。' });
    await wait(450);
    say({ who: '404', text: getContent().config.story_warmup_q, kind: 'warmup' });
    return;
  }
  update((st) => { st.warmupDone = true; });
  const cur = current();
  if (cur) await presentFragment(cur);
}

async function onWarmup(text) {
  const cfg = getContent().config;
  const finish = async (line, mood) => {
    say({ who: '404', text: line, mood });
    update((st) => { st.warmupDone = true; });
    await wait(800);
    const cur = current();
    if (cur) await presentFragment(cur);
  };
  await pause(450);
  if (hit(listOf(cfg.story_warmup_keywords), text)) { SoundFX.sparkle(); vibrate(20); await finish(cfg.story_warmup_reply || '訊號滿格，正式開始修復。', 'proud'); return; }
  const n = (getState().warmupTries || 0) + 1;
  update((st) => { st.warmupTries = n; });
  if (RE.hint.test(text) || RE.giveup.test(text) || RE.skip.test(text) || n >= 2) { await finish(roast('warmup_fail') || '訊號有點雜，但夠用了。正式開始修復。', 'tease'); return; }
  say({ who: '404', text: hit(listOf(cfg.story_warmup_near), text) ? (roast('warmup_close') || '這個也常說，但不是第一名。再一次。') : (roast('warmup_wrong') || '訊號不太穩。再試一次。'), mood: 'tease' });
}

async function presentFragment(frag) {
  const s = getState();
  if (!s.chapterShown.includes(frag.chapter)) {
    update((st) => { st.chapterShown.push(frag.chapter); });
    SoundFX.whoosh();
    say({ who: 'sys', kind: 'chapter', ref: frag.chapter });
    const info = chapterInfo(frag.chapter);
    if (info.intro) { await wait(500); say({ who: '404', text: info.intro }); }
    await wait(600);
  }
  say({ who: '404', text: frag.clue, kind: 'clue', ref: frag.id });
  refreshReel();
}

async function onAnswer(text) {
  const frag = current();
  if (!frag) return;
  const s = getState();
  const isHit = hit(frag.keywords, text);
  // 指令類：不算答錯
  if (RE.clue.test(text)) { await pause(300); say({ who: '404', text: frag.clue, kind: 'clue', ref: frag.id }); return; }
  if (!isHit && RE.progress.test(text)) { await pause(350); say({ who: '404', text: progressLine(frag) }); return; }
  if (!isHit && RE.meme.test(text)) { await pause(350); say({ who: '404', text: roast('meme') || '管理局迷因庫調閱中。', mood: 'tease' }); sendMeme('any', true); return; }
  if (isHit) { await pause(450); await onCorrect(frag, ''); return; }
  if (RE.hint.test(text)) { await pause(450); await giveHint(frag); return; }
  if (RE.askAnswer.test(text) || RE.skip.test(text)) {
    await pause(450);
    say({ who: '404', text: roast(RE.skip.test(text) ? 'skip' : 'askanswer') || '答案不能直接給，但提示可以。', mood: 'tease' });
    await giveHint(frag, true);
    return;
  }
  // AI 判定（GAS 會先再比一次關鍵字，沒中才問 Gemini）
  let r = null;
  if (aiOn()) {
    typing(true);
    r = await post('story', { id: frag.id, answer: text.slice(0, 200), wrong: s.wrongCount[frag.id] || 0, history: recentHistory(), solved: s.solved, chapter: frag.chapter });
    typing(false);
  }
  if (r) { await onJudge(frag, text, r); return; }
  // 本機判斷
  await pause(500);
  const social = localSocial(text);
  if (social) { say(social.msg); if (social.after) social.after(frag); return; }
  await onMiss(frag, text, '', hit(frag.nearKeywords, text));
}

async function onJudge(frag, text, r) {
  const reply = safe(r.reply);
  if (r.verdict === 'correct') { await onCorrect(frag, reply); return; }
  if (r.intent === 'hint') { if (reply) say({ who: '404', text: reply, mood: r.mood }); await giveHint(frag, true); return; }
  if (r.intent === 'giveup') {
    offerReveal(frag);
    say({ who: '404', text: reply || roast('giveup') || '先喝口水，殘片不會跑掉。', mood: 'care' });
    return;
  }
  if (['question', 'chitchat', 'other'].includes(r.intent) && r.verdict !== 'wrong' && r.verdict !== 'close') {
    const social = localSocial(text);
    say({ who: '404', text: reply || (social && social.msg.text) || roast('question') || '這題我先記下來。殘片在等你。', mood: r.mood || 'deadpan' });
    if (r.meme) sendMemeByCaption(r.meme);
    return;
  }
  await onMiss(frag, text, reply, r.verdict === 'close', r.mood, r.meme);
}

function localSocial(text) {
  const line = (sit, mood, dflt) => ({ msg: { who: '404', text: roast(sit) || dflt, mood } });
  if (RE.greet.test(text)) return line('greeting', 'deadpan', '顧問好。寒暄結束，殘片在等你。');
  if (RE.thanks.test(text)) return line('thanks', 'proud', '不客氣。宇宙和平靠你了。');
  if (RE.who.test(text)) return line('question', 'deadpan', '我是宇宙時空管理局的編號 404 調查員。現在請專心回答殘片。');
  if (RE.howto.test(text)) return line('howto', 'deadpan', '讀殘片線索，用一句話回答。說「提示」我就給提示。');
  if (RE.giveup.test(text)) return Object.assign(line('giveup', 'care', '先喝口水，殘片不會跑掉。'), { after: (frag) => { offerReveal(frag); sendMeme('giveup'); } });
  if (RE.tired.test(text)) return Object.assign(line('tired', 'care', '休息是為了走更長遠的路。進度已存檔，隨時回來。'), { after: () => sendMeme('tired') });
  if (RE.laugh.test(text)) return Object.assign(line('laugh', 'tease', '笑完了嗎？殘片在等你。'), { after: () => sendMeme('laugh') });
  if (RE.insult.test(text)) return line('insult', 'tease', '404 的心是鈦合金做的，但還是會凹一下。回到案情。');
  return null;
}

async function onMiss(frag, text, reply, close, mood, aiMeme) {
  SoundFX.wrong(); vibrate(15);
  const n = (getState().wrongCount[frag.id] || 0) + 1;
  update((st) => {
    st.wrongCount[frag.id] = n;
    const arr = st.wrongAnswers[frag.id] || (st.wrongAnswers[frag.id] = []);
    arr.push(String(text).slice(0, 40));
    if (arr.length > 5) arr.shift();
  });
  const line = reply || (close ? roast('close') : roast('wrong')) || (close ? '很接近了，再具體一點。' : '不對喔。');
  say({ who: '404', text: line, mood: mood || (close ? 'tease' : 'deadpan') });
  const lvl = getState().hintLevel[frag.id] || 0;
  if (!(aiMeme && sendMemeByCaption(aiMeme)) && n === 1) { await wait(350); sendMeme(close ? 'close' : 'wrong'); }
  if (n === 2) { await wait(300); say({ who: '404', text: roast('second') || '再錯一次，我就要偷塞提示了。' }); }
  else if (n === 3 && lvl < 1) { await wait(400); await giveHint(frag, true); }
  else if (n === 5 && lvl < 2) { await wait(400); await giveHint(frag, true); }
  if (n === revealAfter()) { await wait(400); say({ who: '404', text: roast('reveal_offer') || '這份卡很久了。真的想不起來，可以按「直接看答案」，管理局有備份。', mood: 'care' }); }
}

function offerReveal(frag) {
  update((st) => { if (!st.revealOffered.includes(frag.id)) st.revealOffered.push(frag.id); });
  refreshChips();
}

async function giveHint(frag, auto = false) {
  const lvl = getState().hintLevel[frag.id] || 0;
  if (lvl >= 3) {
    say({ who: '404', text: roast('hint_out') || '三段提示都給你了。真的想不起來，就按「直接看答案」。', mood: 'care' });
    offerReveal(frag);
    return;
  }
  if (lvl === 2) {
    // 提示三：AI 依照顧問答錯的方向換個角度；沒有 AI 就用備用台詞
    let text = '';
    if (aiOn()) {
      typing(true);
      const r = await post('chat', { mode: 'hint', id: frag.id, wrongs: getState().wrongAnswers[frag.id] || [], solved: getState().solved, chapter: frag.chapter });
      typing(false);
      text = safe(r && r.reply);
    }
    update((st) => { st.hintLevel[frag.id] = 3; });
    say({ who: '404', text: roast('hint3_pre') || '提示二也不夠？最後一招，換個角度：', mood: 'care' });
    say({ who: '404', text: text || roast('hint3') || '閉上眼睛，回想那天你人在哪裡、旁邊有誰、手上拿著什麼。', kind: 'hint', ref: 3 });
    offerReveal(frag);
    return;
  }
  update((st) => { st.hintLevel[frag.id] = lvl + 1; });
  if (lvl === 0 && auto && sendMeme('hint')) await wait(300);
  say({ who: '404', text: lvl === 0 ? (roast('hint') || '給你提示：') : (roast('hint2') || '第二段提示，這次很直接了：'), mood: 'care' });
  say({ who: '404', text: lvl === 0 ? frag.hint : (frag.hint2 || frag.hint), kind: 'hint', ref: lvl + 1 });
}

async function revealAnswer(frag) {
  if (thinking || !frag) return;
  thinking = true; setBusy(true);
  try {
    say({ who: 'me', text: '直接看答案' });
    await pause(700);
    SoundFX.whoosh();
    say({ who: '404', text: roast('reveal') || '管理局動用備份硬碟……修復完成。這份先欠著，下次請靠記憶。', mood: 'care' });
    await wait(500);
    await onCorrect(frag, '', { revealed: true });
  } finally {
    typing(false);
    thinking = false; setBusy(false);
    refreshChips(); refreshReel();
  }
}

async function onCorrect(frag, reply, { revealed = false } = {}) {
  SoundFX.fanfare(); vibrate([20, 40, 20]);
  if (revealed) say({ who: '404', text: `備份顯示：答案是「${frag.keywords[0] || frag.title}」。`, mood: 'care' });
  else say({ who: '404', text: frag.correctReply || reply || roast('correct') || '答對了。', mood: 'proud' });
  update((st) => {
    if (!st.solved.includes(frag.id)) st.solved.push(frag.id);
    st.solvedAt[frag.id] = Date.now();
    if (revealed && !st.revealed.includes(frag.id)) st.revealed.push(frag.id);
  });
  await wait(400);
  say({ who: 'sys', kind: 'paper', ref: frag.id });
  refreshReel();
  if (frag.followup && cfgBool('story_followup', true)) {
    await wait(900);
    update((st) => { st.followPending = frag.id; });
    say({ who: '404', text: frag.followup, kind: 'follow', ref: frag.id, mood: 'tease' });
    return;
  }
  await advance(frag);
}

async function onFollow(text) {
  const frag = getContent().story.find((x) => x.id === getState().followPending);
  update((st) => { st.followPending = null; });
  if (!frag) return;
  if (RE.followSkip.test(text)) {
    await pause(400);
    say({ who: '404', text: roast('followup_skip') || '好，補充欄先空著，之後想到再說。' });
  } else {
    const note = text.slice(0, 120);
    update((st) => { st.notes[frag.id] = note; });
    let reply = '';
    if (aiOn()) {
      typing(true);
      const r = await post('chat', { mode: 'followup', id: frag.id, answer: note, solved: getState().solved, chapter: frag.chapter });
      typing(false);
      reply = safe(r && r.reply);
    } else await pause(500);
    say({ who: '404', text: reply || roast('followup') || '拷貝，已寫進快報。', mood: 'proud' });
    say({ who: 'sys', kind: 'note', ref: frag.id });
  }
  await wait(700);
  await advance(frag);
}

async function advance(frag) {
  const c = getContent();
  const items = c.story.filter((x) => x.chapter === frag.chapter);
  if (items.every((x) => getState().solved.includes(x.id)) && !getState().chapterDone.includes(frag.chapter)) {
    update((st) => { st.chapterDone.push(frag.chapter); });
    await wait(600);
    const info = chapterInfo(frag.chapter);
    say({ who: '404', text: info.outro || roast('chapter') || '這一章修復完成。', mood: 'proud' });
    confetti(['#38bdf8', '#fde047', '#fff', '#a78bfa'], 50, 35);
    // 章節報告：AI 寫一段總結（引用當事人補充）；沒有 AI 時只列出這章的快報
    let comment = '';
    if (aiOn()) {
      typing(true);
      const r = await post('chat', { mode: 'recap', chapter: frag.chapter, solved: getState().solved, notes: notesFor(items) });
      typing(false);
      comment = safe(r && r.reply);
    }
    update((st) => { st.recaps[frag.chapter] = comment; });
    await wait(500);
    say({ who: 'sys', kind: 'recap', ref: frag.chapter });
    if (sendMeme('chapter')) await wait(300);
    if (info.interlude) { await wait(900); SoundFX.whoosh(); say({ who: 'sys', kind: 'broadcast', text: info.interlude }); }
  }
  const next = current();
  if (!next) { await finale(); return; }
  await wait(900);
  await presentFragment(next);
}

async function finale() {
  const c = getContent();
  update((st) => { if (!st.storyDoneAt) st.storyDoneAt = Date.now(); });
  await wait(900);
  say({ who: 'sys', kind: 'final' });
  SoundFX.sparkle();
  await wait(700);
  say({ who: '404', text: roast('final') || `${c.story.length} 份《灰辰快報》全數修復。檔案庫最深處有一封信的封印正在鬆動。`, mood: 'shock' });
  await wait(1000);
  await buildDebrief();
  say({ who: 'sys', kind: 'debrief' });
  await wait(1400);
  const epi = c.config.story_epilogue;
  if (epi) say({ who: '404', text: epi, mood: 'care' });
  SoundFX.sparkle(); confetti(undefined, 110, 30);
  draw();
}

// ---------- 下班模式（全部修完後的自由聊天） ----------
async function onFree(text) {
  const c = getContent(); const s = getState();
  if (RE.letter.test(text) && !s.letterOpened) { await pause(400); say({ who: '404', text: roast('free_letter') || '那封信是寫給你的，我沒有偷看。按「打開那封信」就能拆。', mood: 'care' }); return; }
  if (RE.report.test(text)) { await pause(400); say({ who: '404', text: '結案報告調出來了。', mood: 'proud' }); say({ who: 'sys', kind: 'debrief' }); return; }
  if (RE.meme.test(text)) { await pause(350); say({ who: '404', text: roast('meme') || '管理局迷因庫調閱中。', mood: 'tease' }); sendMeme('any', true); return; }
  const found = c.story.find((x) => hit(x.keywords, text));
  let reply = '', meme = '';
  if (aiOn()) {
    typing(true);
    const r = await post('chat', { mode: 'free', text: text.slice(0, 200), history: recentHistory(), solved: s.solved, notes: s.notes });
    typing(false);
    reply = safe(r && r.reply); meme = (r && r.meme) || '';
  } else await pause(500);
  // 離線時被問「最喜歡哪一份」：管理局隨機票選一份
  const fav = !reply && !found && RE.favorite.test(text) ? pick(c.story.filter((x) => s.solved.includes(x.id))) : null;
  if (!reply) reply = found ? (roast('recall') || '檔案調出來了。') : fav ? (roast('favorite') || '管理局內部票選，第一名是這份：') : RE.laugh.test(text) ? (roast('laugh_free') || '哈，下班的 404 笑點比較低。') : (roast('free') || '下班模式的 404 比較好聊。想聊哪一份快報？');
  say({ who: '404', text: reply, mood: 'care' });
  if (found || fav) { await wait(300); say({ who: 'sys', kind: 'paper', ref: (found || fav).id }); }
  else if (meme) sendMemeByCaption(meme);
  else if (RE.laugh.test(text)) sendMeme('laugh');
}

// ---------- 章節報告、結案報告 ----------
function recapCard(ch) {
  const c = getContent(); const s = getState();
  const info = chapterInfo(ch);
  const items = c.story.filter((x) => x.chapter === ch && s.solved.includes(x.id));
  return h('div', { class: 'recap' },
    h('div', { class: 'rc2-head' }, h('small', {}, `${CH_LABEL[ch] || ''}・章節報告`), h('b', {}, info.title || ''), h('span', { class: 'rc2-stamp' }, '結案')),
    h('ol', { class: 'rc2-list' }, items.map((x) => h('li', {}, h('b', {}, x.headline.split(/[！!？?]/)[0]),
      s.notes[x.id] ? h('small', {}, `當事人補充：「${s.notes[x.id]}」`) : null,
      s.revealed.includes(x.id) ? h('em', {}, '備份修復') : null))),
    s.recaps[ch] ? h('p', { class: 'rc2-comment' }, h('span', { class: 'rc2-ava', html: agentSVG('proud') }), s.recaps[ch]) : null);
}

function computeStats() {
  const c = getContent(); const s = getState();
  const ids = c.story.map((x) => x.id);
  const wrong = ids.reduce((a, id) => a + (s.wrongCount[id] || 0), 0);
  const hints = ids.reduce((a, id) => a + Math.min(3, s.hintLevel[id] || 0), 0);
  const revealed = s.revealed.filter((id) => ids.includes(id)).length;
  const perfect = c.story.filter((x) => !(s.wrongCount[x.id]) && !(s.hintLevel[x.id]) && !s.revealed.includes(x.id));
  const hardest = c.story.slice().sort((a, b) => (s.wrongCount[b.id] || 0) - (s.wrongCount[a.id] || 0))[0];
  const hardestN = hardest ? (s.wrongCount[hardest.id] || 0) : 0;
  const notes = ids.filter((id) => s.notes[id]).length;
  const ms = Math.max(0, (s.storyDoneAt || Date.now()) - (s.storyStartedAt || s.storyDoneAt || Date.now()));
  const score = wrong + hints * 2 + revealed * 5;
  const rank = score <= 6 ? 'S' : score <= 15 ? 'A' : score <= 30 ? 'B' : 'C';
  const rankTitle = { S: '記憶力比硬碟好的顧問', A: '可靠的王牌顧問', B: '很會猜的顧問', C: '毅力 100 分的顧問' }[rank];
  return { total: c.story.length, solved: s.solved.filter((id) => ids.includes(id)).length, wrong, hints, revealed, perfect, hardest: hardestN ? hardest : null, hardestN, notes, duration: fmtDuration(ms), rank, rankTitle };
}
function fmtDuration(ms) {
  const min = Math.max(1, Math.round(ms / 60000));
  if (min < 60) return `${min} 分鐘`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} 小時 ${min % 60} 分`;
  return `跨了 ${Math.round(hr / 24)} 天`;
}
async function buildDebrief() {
  const st = computeStats();
  let title = '', comment = '';
  if (aiOn()) {
    typing(true);
    const r = await post('chat', { mode: 'debrief', stats: {
      total: st.total, solved: st.solved, wrong: st.wrong, hints: st.hints, revealed: st.revealed, notes: st.notes, duration: st.duration, rank: st.rank,
      perfect: st.perfect.map((x) => x.title).slice(0, 6), hardest: st.hardest ? `${st.hardest.title}（答錯 ${st.hardestN} 次）` : '',
    } });
    typing(false);
    title = safe(r && r.title); comment = safe(r && r.reply);
  }
  const vars = { n: st.solved, wrong: st.wrong, hints: st.hints, rank: st.rankTitle };
  update((s) => { s.debrief = { title: title || st.rankTitle, comment: comment || roast('debrief', vars) || `${st.solved} 份快報、答錯 ${st.wrong} 次、提示 ${st.hints} 次。謝謝你把這四年找回來。`, at: Date.now() }; });
}
function debriefCard() {
  const st = computeStats(); const d = getState().debrief || { title: st.rankTitle, comment: '' };
  const cell = (k, v) => h('div', { class: 'db-cell' }, h('small', {}, k), h('b', {}, String(v)));
  return h('div', { class: 'debrief' },
    h('div', { class: 'db-head' }, h('small', {}, 'CASE CLOSED ・ 宇宙時空管理局'), h('b', {}, '結案報告')),
    h('div', { class: 'db-rank' }, h('span', { class: 'db-letter' }, st.rank), h('div', {}, h('small', {}, '顧問稱號'), h('b', {}, d.title))),
    h('div', { class: 'db-grid' },
      cell('修復', `${st.solved} / ${st.total}`), cell('答錯', `${st.wrong} 次`), cell('提示', `${st.hints} 次`), cell('備份', `${st.revealed} 次`),
      cell('一次就中', `${st.perfect.length} 份`), cell('卡最久', st.hardest ? st.hardest.title : '沒有'), cell('當事人補充', `${st.notes} 則`), cell('調查時間', st.duration)),
    d.comment ? h('p', { class: 'db-comment' }, d.comment) : null,
    h('div', { class: 'db-sign' }, h('span', { class: 'db-ava', html: agentSVG('proud') }), h('small', {}, '調查員 404（簽）')));
}
function openDebrief() {
  SoundFX.click();
  if (!getState().debrief) update((s) => { const st = computeStats(); s.debrief = { title: st.rankTitle, comment: roast('debrief', { n: st.solved, wrong: st.wrong, hints: st.hints, rank: st.rankTitle }) || '', at: Date.now() }; });
  openModal(debriefCard(), { className: 'bare debrief-modal' });
}

// ---------- 快報冊 ----------
function paperCard(st, compact = false) {
  const s = getState();
  const note = s.notes[st.id];
  return h('article', { class: 'paper' + (compact ? ' compact' : '') },
    h('div', { class: 'paper-mast' }, h('b', {}, '《灰辰快報》'), h('small', {}, `${st.id}｜${st.date}`)),
    h('h3', { class: 'paper-headline' }, st.headline),
    st.image_url || !compact ? photo(st.image_url, st.title, 'photo paper-photo') : null,
    h('p', { class: 'paper-body' }, `【本報記者 邱一節／${st.date}】${st.body}`),
    note ? h('p', { class: 'paper-note' }, h('b', {}, '當事人補充'), `「${note}」`) : null,
    s.revealed.includes(st.id) ? h('span', { class: 'paper-backup' }, '備份修復') : null);
}

function letterBanner() {
  return h('button', { class: 'letter-banner', onclick: openLetter }, '最高機密《' + (getContent().config.final_letter_title || '一封來自作者的信') + '》已解除封印！點我開啟');
}

function bookView() {
  const c = getContent(); const s = getState();
  const all = allSolved();
  return h('div', { class: 'book' },
    all ? letterBanner() : h('p', { class: 'muted center small' }, `修復全部 ${c.story.length} 份快報後，這裡會出現一封信。`),
    all ? h('button', { class: 'btn btn-ghost', onclick: openDebrief }, '查看結案報告') : null,
    [1, 2, 3, 4].map((n) => {
      const items = c.story.filter((x) => x.chapter === n);
      const info = chapterInfo(n);
      return h('section', { class: 'book-ch' },
        h('div', { class: 'book-ch-head' }, h('small', {}, CH_LABEL[n]), h('b', {}, info.title || '')),
        h('div', { class: 'paper-wall' }, items.map((st) => s.solved.includes(st.id) ? paperCard(st) : h('div', { class: 'paper-locked' }, h('span', {}, st.id), h('small', {}, '尚未修復')))));
    }),
    memeShelf());
}

function memeShelf() {
  const c = getContent(); const s = getState();
  if (!c.memes.length) return null;
  const seen = c.memes.filter((_, i) => s.memesSeen.includes(i)).length;
  return h('section', { class: 'book-ch' },
    h('div', { class: 'book-ch-head' }, h('small', {}, '收藏'), h('b', {}, `迷因卡 ${seen} / ${c.memes.length}`)),
    h('p', { class: 'muted small' }, '答錯、答對、要提示或聊天時，404 會丟迷因卡給你。'),
    h('div', { class: 'meme-grid' }, c.memes.map((m, i) => s.memesSeen.includes(i)
      ? memeCard(i, true)
      : h('div', { class: 'meme-locked' }, h('span', {}, '?'), h('small', {}, 'No.' + String(i + 1).padStart(2, '0'))))));
}

// ---------- 信 ----------
function envelopeSVG() {
  const inl = (svg, x, y, w) => svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${w}" `);
  return `<svg viewBox="0 0 320 240" aria-hidden="true">
  <rect x="10" y="40" width="300" height="170" rx="12" fill="#fef3c7" stroke="#a16207" stroke-width="3"/>
  <path d="M10 52 L160 140 L310 52" fill="none" stroke="#d6a14a" stroke-width="3"/>
  <path d="M10 208 L130 120 M310 208 L190 120" stroke="#d6a14a" stroke-width="3"/>
  <path class="env-flap" d="M10 44 L160 136 L310 44 Q310 40 300 40 H20 Q10 40 10 44Z" fill="#fde68a" stroke="#a16207" stroke-width="3"/>
  <circle class="env-seal" cx="160" cy="132" r="26" fill="#b91c1c" stroke="#7f1d1d" stroke-width="3"/>
  <text class="env-seal" x="160" y="139" text-anchor="middle" font-family="Huninn, serif" font-size="18" fill="#fde047">灰辰</text>
  <path d="${starPath(40, 20, 10, 4)}" fill="#fde047"/><path d="${sparklePath(286, 22, 10)}" fill="#fff"/>
  <g class="env-pals">${inl(dustSVG({ mood: 'happy', shadow: false }), -8, 158, 82)}${inl(penguinSVG({ mood: 'wink', shadow: false }), 246, 156, 82)}</g></svg>`;
}

function openLetter() {
  const c = getContent();
  SoundFX.sparkle();
  const env = h('button', { class: 'envelope', 'aria-label': '打開信封', html: envelopeSVG() });
  const m = openModal(h('div', { class: 'env-wrap' }, h('p', { class: 'muted center' }, '點信封拆開'), env), { className: 'bare' });
  env.addEventListener('click', async () => {
    if (env.classList.contains('open')) return;
    env.classList.add('open'); SoundFX.tape(); vibrate(20);
    await wait(900);
    m.close();
    SoundFX.fanfare(); confetti(['#fde047', '#f472b6', '#fff', '#38bdf8'], 90, 30);
    const first = !getState().letterOpened;
    update((s) => { s.letterOpened = true; });
    const img = c.config.final_letter_image_url;
    const text = h('div', { class: 'letter-text' }, paras(c.config.final_letter_body));
    const body = img
      ? h('div', { class: 'letter' }, h('img', { class: 'letter-img', src: img, alt: '信' }), h('details', {}, h('summary', {}, '文字版'), text))
      : h('div', { class: 'letter' }, text);
    openModal(body, {
      title: '《' + (c.config.final_letter_title || '一封來自作者的信') + '》', wide: true, className: 'letter-modal',
      onClose: () => {
        if (first && freeChat()) setTimeout(() => { say({ who: '404', text: roast('after_letter') || '……信看完了嗎？管理局下班模式啟動，想聊哪一份快報都可以叫我。', mood: 'care' }); refreshChips(); }, 400);
        else refreshChips();
      },
    });
  });
}

// ---------- 匯出 ----------
function unlockedPapers() { const c = getContent(); const s = getState(); return c.story.filter((x) => s.solved.includes(x.id)); }
function chatText() {
  const c = getContent(); const s = getState();
  return s.chat.map((m) => {
    if (m.kind === 'paper') { const st = c.story.find((x) => x.id === m.ref); return st ? `［快報修復：${st.headline}］` : ''; }
    if (m.kind === 'chapter') { const info = chapterInfo(Number(m.ref)); return `——${CH_LABEL[m.ref] || ''} ${info.title}——`; }
    if (m.kind === 'meme') { const mm = c.memes.length ? c.memes[(Number(m.ref) || 0) % c.memes.length] : null; return `［迷因卡：${mm ? mm.caption : ''}］`; }
    if (m.kind === 'final') return `［${c.story.length} / ${c.story.length} 修復完成］`;
    if (m.kind === 'note') return `［已寫進 ${m.ref} 的當事人補充］`;
    if (m.kind === 'broadcast') return `［管理局廣播］${m.text}`;
    if (m.kind === 'recap') return `［第 ${m.ref} 章 章節報告］${s.recaps[m.ref] || ''}`;
    if (m.kind === 'debrief') return `［結案報告］${s.debrief ? s.debrief.title + '｜' + s.debrief.comment : ''}`;
    return `${m.who === 'me' ? '我' : m.who === '404' ? '404' : '系統'}：${m.text}`;
  }).filter(Boolean).join('\n');
}
function paperText(st) {
  const note = getState().notes[st.id];
  return `《灰辰快報》${st.id}｜${st.date}\n${st.headline}\n【本報記者 邱一節／${st.date}】${st.body}${note ? `\n當事人補充：「${note}」` : ''}`;
}
function exportTxt() {
  const papers = unlockedPapers().map(paperText).join('\n\n');
  saveText(`灰辰檔案室・調查紀錄\n\n=== 對話 ===\n${chatText()}\n\n=== 已修復快報 ===\n${papers}\n`, '灰辰檔案室紀錄.txt');
  toast('已匯出純文字');
}
function exportHtml() {
  const esc = (t) => String(t).replace(/[&<>]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[ch]));
  const s = getState();
  const papers = unlockedPapers().map((st) => `<article><h3>${esc(st.headline)}</h3><small>${st.id}｜${st.date}</small><p>【本報記者 邱一節／${st.date}】${esc(st.body)}</p>${s.notes[st.id] ? `<p class="note">當事人補充：「${esc(s.notes[st.id])}」</p>` : ''}</article>`).join('');
  const chat = chatText().split('\n').map((l) => `<p>${esc(l)}</p>`).join('');
  saveText(`<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>灰辰檔案室紀錄</title><style>body{font-family:sans-serif;max-width:720px;margin:auto;padding:20px;background:#FAF3E0;line-height:1.7}article{background:#fff;padding:16px;margin:12px 0;border:2px solid #111}.note{color:#1e3a8a;border-top:1px dashed #94a3b8;padding-top:6px}</style><h1>灰辰檔案室・調查紀錄</h1><h2>對話</h2>${chat}<h2>已修復快報</h2>${papers}`, '灰辰檔案室紀錄.html', 'text/html');
  toast('已匯出網頁');
}

export function unlockAllStory() {
  const c = getContent();
  update((s) => {
    s.storyStarted = true; s.warmupDone = true; s.followPending = null;
    s.solved = c.story.map((x) => x.id); s.chapterShown = [1, 2, 3, 4]; s.chapterDone = [1, 2, 3, 4];
    if (!s.storyStartedAt) s.storyStartedAt = Date.now();
    if (!s.storyDoneAt) s.storyDoneAt = Date.now();
  });
}
