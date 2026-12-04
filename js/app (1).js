// 主程式：入站、分頁切換（不改網址 hash）、大廳、設定與後門
import { CONFIG } from './config.js';
import { loadContent, getContent, contentSource } from './content.js';
import { getState, update, save, onChange, resetState, clearAllPhotos, photos } from './store.js';
import { cloudOn, cloudCode, cloudMeta, saveNow, startAutoSave, restoreFromCode, applyRestore, downloadData, parseImport, applyImport, wipeLocal, forgetCloud } from './cloud.js';
import { SoundFX, unlockAudio } from './sound.js';
import { warmUpPermission, status as camStatus, closeCamera } from './camera.js';
import { h, openModal, toast, confirmDialog, closeAllModals, shake, pick, confetti } from './ui.js';
import { markDevice, isIOS, isStandalone } from './device.js';
import { ICONS, appLogoSVG, appMarkSVG, dustSVG, penguinSVG, STICKERS, kujiBuildingSVG, boothBuildingSVG, templeBuildingSVG, archiveBuildingSVG } from './art.js';
import { renderIchiban, unlockAllPrizes, leaveIchiban } from './ichiban.js';
import { renderBooth, leaveBooth } from './booth.js';
import { renderOracle, unlockAllFortunes, leaveOracle } from './oracle.js';
import { renderStory, unlockAllStory } from './story.js';

const views = {
  lobby: { el: () => document.getElementById('view-lobby'), render: renderLobby },
  ichiban: { el: () => document.getElementById('view-ichiban'), render: renderIchiban, leave: leaveIchiban },
  booth: { el: () => document.getElementById('view-booth'), render: renderBooth, leave: leaveBooth },
  oracle: { el: () => document.getElementById('view-oracle'), render: renderOracle, leave: leaveOracle },
  story: { el: () => document.getElementById('view-story'), render: renderStory },
};
let current = 'lobby';

export function switchTab(name) {
  if (!views[name]) return;
  if (current !== name && views[current].leave) views[current].leave();
  current = name;
  for (const [k, v] of Object.entries(views)) v.el().hidden = k !== name;
  document.querySelectorAll('#tabbar button').forEach((b) => b.classList.toggle('active', b.dataset.tab === name));
  const el = views[name].el();
  el.innerHTML = '';
  views[name].render(el);
  window.scrollTo(0, 0);
}
window.__switchTab = switchTab;

function refreshTopbar() {
  const s = getState();
  document.getElementById('coin-count').textContent = s.infiniteCoins ? '∞' : s.coins;
}

// ---------- 星空 ----------
function buildStars() {
  const sf = document.getElementById('starfield');
  const frag = document.createDocumentFragment();
  const n = window.innerWidth > 1000 ? 150 : 95;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i');
    s.style.left = Math.random() * 100 + '%';
    s.style.top = Math.random() * 100 + '%';
    s.style.animationDelay = (Math.random() * 4).toFixed(2) + 's';
    const size = Math.random() < 0.12 ? 3 : Math.random() < 0.5 ? 2 : 1;
    s.style.width = s.style.height = size + 'px';
    frag.append(s);
  }
  for (let i = 0; i < 3; i++) {
    const b = document.createElement('b');
    b.style.left = (40 + Math.random() * 60) + '%';
    b.style.top = (Math.random() * 40) + '%';
    b.style.animationDelay = (i * 3.1 + Math.random() * 2).toFixed(1) + 's';
    frag.append(b);
  }
  sf.append(frag);
}
// 三顆星星各對應一隻 2024 胚胎學的鵪鶉；三顆都點到就連成鵪鶉座
const QUAIL_POS = [[7, 21], [80, 11], [93, 25]];   // [left %, top px]
const QUAIL_TINT = [['#b45309', '#fde68a'], ['#ca8a04', '#fef08a'], ['#64748b', '#e2e8f0']];
function quailNames() {
  const raw = String(getContent().config.quail_stars || '邱四節｜檸檬慕斯菲歐娜｜歐柒');
  const names = raw.split(/[｜|；;、,，\n]/).map((x) => x.trim()).filter(Boolean);
  return [0, 1, 2].map((i) => names[i] || `鵪鶉 ${i + 1} 號`);
}
function quailSVG(i) {
  const [body, belly] = QUAIL_TINT[i % 3];
  const bow = i === 1 ? '<path d="M44 14 l-8 -6 v12z M44 14 l8 -6 v12z" fill="#f472b6" stroke="#9d174d" stroke-width="1.5"/><circle cx="44" cy="14" r="2.6" fill="#be185d"/>' : '';
  const dots = [[30, 40], [38, 34], [24, 48], [36, 46], [28, 32]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.2" ry="1.4" fill="#422006" opacity=".45"/>`).join('');
  return `<svg viewBox="0 0 80 70" aria-hidden="true"><ellipse cx="40" cy="64" rx="22" ry="4" fill="#000" opacity=".2"/>
  <path d="M14 40 Q14 22 34 20 Q40 10 50 14 Q60 18 58 30 Q66 34 66 44 Q64 60 40 60 Q16 60 14 40Z" fill="${body}" stroke="#422006" stroke-width="2.2"/>
  <path d="M24 46 Q40 58 56 46 Q50 56 40 57 Q30 56 24 46Z" fill="${belly}"/>${dots}
  <circle cx="52" cy="24" r="2.6" fill="#111"/><circle cx="52.8" cy="23.2" r=".9" fill="#fff"/>
  <path d="M59 26 L65 28 L59 30Z" fill="#f59e0b" stroke="#92400e" stroke-width="1"/>
  <path d="M14 40 L6 36 L10 44Z" fill="${body}" stroke="#422006" stroke-width="1.6"/>
  <path d="M34 60 v6 M44 60 v6" stroke="#92400e" stroke-width="2" stroke-linecap="round"/>${bow}</svg>`;
}
function quailPop(i, done) {
  document.querySelectorAll('.quail-pop').forEach((x) => x.remove());
  const names = quailNames(); const note = getContent().config.quail_note || '';
  const pop = h('button', { class: 'quail-pop' + (done ? ' done' : ''), onclick: () => pop.remove() },
    done ? h('div', { class: 'qp-row' }, [0, 1, 2].map((k) => h('span', { class: 'qp-mini', html: quailSVG(k) })))
      : h('span', { class: 'qp-art', html: quailSVG(i) }),
    h('div', { class: 'qp-text' },
      h('small', {}, done ? '鵪鶉座 集合完成！' : `鵪鶉星 No.${i + 1}`),
      h('b', {}, done ? names.join('・') : names[i]),
      done && note ? h('em', {}, note) : !done ? h('em', {}, `已找到 ${getState().quailFound.length} / 3`) : null));
  document.body.append(pop);
  setTimeout(() => pop.classList.add('out'), done ? 5200 : 2800);
  setTimeout(() => pop.remove(), done ? 5700 : 3300);
}
function quailSky() {
  const found = getState().quailFound || [];
  const tpl = document.createElement('div');
  tpl.innerHTML = `<svg class="quail-lines${found.length >= 3 ? ' on' : ''}" aria-hidden="true">` + [[0, 1], [1, 2]].map(([a, b]) =>
    `<line x1="${QUAIL_POS[a][0]}%" y1="${QUAIL_POS[a][1]}" x2="${QUAIL_POS[b][0]}%" y2="${QUAIL_POS[b][1]}"/>`).join('') + '</svg>';
  const lines = tpl.firstElementChild;
  const stars = QUAIL_POS.map(([x, y], i) => h('button', {
    class: 'quail-star' + (found.includes(i) ? ' found' : ''), style: { left: `calc(${x}% - 15px)`, top: `${y - 15}px` }, 'aria-label': '閃亮的星星',
    onclick: (e) => {
      const was = getState().quailFound.length;
      if (!getState().quailFound.includes(i)) update((st) => { st.quailFound.push(i); });
      e.currentTarget.classList.add('found');
      const done = getState().quailFound.length >= 3;
      if (done && was < 3) { SoundFX.fanfare(); lines.classList.add('on'); confetti(['#fde047', '#fbbf24', '#fff', '#f472b6'], 60, 18); }
      else SoundFX.pop();
      quailPop(i, done && was < 3);
    },
  }));
  return h('div', { class: 'quail-sky' }, lines, ...stars);
}

// ---------- LOGO 連點 7 次 ----------
function setupLogoEgg() {
  let taps = [];
  document.getElementById('logo').addEventListener('click', () => {
    const now = Date.now();
    taps = taps.filter((t) => now - t < 2500); taps.push(now);
    SoundFX.click();
    if (taps.length >= 7) { taps = []; showGroupNames(); }
  });
}
function showGroupNames() {
  SoundFX.fanfare();
  const c = getContent();
  const list = h('ol', { class: 'timeline' }, c.groupNames.map((g) =>
    h('li', {}, h('span', { class: 'tl-date' }, g.date), h('b', {}, g.name), g.by ? h('small', {}, '　改名者：' + g.by) : null)));
  openModal(h('div', {}, h('p', { class: 'muted' }, '恭喜發現隱藏彩蛋！以下是死線戰士群組的歷代名稱：'), list), { title: '《群組名演化史》' });
}

// ---------- 大廳 ----------
let quoteTimer = null;
async function renderLobby(el) {
  const c = getContent(); const s = getState();
  const albumCount = (await photos.all()).length;
  const quote = h('div', { class: 'hero-quote' }, c.lobbyQuotes[0] || '');
  const mascot = h('button', { class: 'hero-mascot', 'aria-label': '灰灰', html: dustSVG({ mood: 'happy' }) });
  const hero = h('div', { class: 'card hero' },
    h('div', { class: 'hero-eyebrow' }, c.config.site_subtitle || ''),
    h('h1', { class: 'hero-title' }, c.config.site_title || '宇宙中的灰辰'),
    quote, mascot,
    h('div', { class: 'stats' },
      stat('一番賞', s.drawn.length, c.prizes.length),
      stat('拍貼相簿', albumCount, null, '張'),
      stat('快報修復', s.solved.length, c.story.length)));
  let bubbleTimer = null;
  mascot.addEventListener('click', () => {
    SoundFX.pop();
    hero.querySelectorAll('.hero-bubble').forEach((b) => b.remove());
    const lines = [...c.lobbyQuotes, '哇靠，你來了！', '今天也是 100 分的一天。', '我是灰灰，這裡的館長（自封的）。', '別一直戳我，會掉毛。'];
    hero.append(h('div', { class: 'hero-bubble' }, pick(lines)));
    mascot.innerHTML = dustSVG({ mood: pick(['shock', 'wink', 'proud', 'happy']) });
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => { hero.querySelectorAll('.hero-bubble').forEach((b) => b.remove()); mascot.innerHTML = dustSVG({ mood: 'happy' }); }, 2600);
  });
  clearInterval(quoteTimer);
  let qi = 0;
  quoteTimer = setInterval(() => {
    if (!document.body.contains(quote)) return clearInterval(quoteTimer);
    if (!c.lobbyQuotes.length) return;
    qi = (qi + 1) % c.lobbyQuotes.length;
    quote.classList.add('fade'); setTimeout(() => { quote.textContent = c.lobbyQuotes[qi]; quote.classList.remove('fade'); }, 250);
  }, 4200);

  const left = h('div', { class: 'lobby-col left' },
    building('ichiban', '星塵抽獎站', '一番賞', kujiBuildingSVG(), 'gold'),
    building('oracle', '星際玄學處', '卜卦', templeBuildingSVG(), 'gold'));
  const right = h('div', { class: 'lobby-col right' },
    building('booth', '時光顯影機', '拍貼機', boothBuildingSVG(), 'pink'),
    building('story', '灰辰檔案室', '故事館', archiveBuildingSVG(), 'blue'));
  el.append(quailSky(), h('div', { class: 'lobby' }, h('div', { class: 'lobby-hero' }, hero), left, right));
}
function stat(label, value, total, unit = '') {
  const pct = total ? Math.round((value / total) * 100) : null;
  return h('div', { class: 'stat' }, h('small', {}, label), h('b', {}, total ? `${value} / ${total}` : `${value} ${unit}`),
    pct != null ? h('div', { class: 'bar' }, h('i', { style: { width: pct + '%' } })) : null);
}
function building(tab, name, sub, art, glow) {
  return h('button', { class: 'building', 'data-glow': glow, 'aria-label': name, onclick: () => { SoundFX.click(); switchTab(tab); } },
    h('div', { class: 'bld-art', html: art }), h('div', { class: 'bld-glow' }),
    h('b', { class: 'bld-name' }, name), h('small', { class: 'bld-sub' }, sub));
}

// ---------- 設定與後門 ----------
function openSettings() {
  const s = getState(); const c = getContent();
  const soundBtn = h('button', { class: 'btn btn-ghost', onclick: () => { update((st) => { st.sound = !st.sound; }); soundBtn.textContent = '館內音效：' + (getState().sound ? '開啟' : '靜音'); SoundFX.click(); } },
    '館內音效：' + (s.sound ? '開啟' : '靜音'));
  const camLine = h('p', { class: 'muted small' }, '前鏡頭：' + (camStatus() === 'LIVE' ? '● 使用中' : '需要時才會開啟'));
  const src = { gas: '雲端試算表', cache: '上次的雲端快取', local: '內建資料' }[contentSource] || contentSource;
  const srcLine = h('p', { class: 'muted small' }, '內容來源：' + src + (CONFIG.GAS_API_URL ? '' : '（AI 使用本機台詞）'));
  const tip = isIOS && !isStandalone ? h('p', { class: 'muted small' }, '小提醒：在 Safari 裡玩和「加入主畫面」後玩，進度是分開存的；換裝置時可以用下面的備份碼還原。') : null;
  const pw = h('input', { type: 'password', class: 'input', placeholder: '管理局通行碼', autocomplete: 'off' });
  const admin = h('div', { class: 'admin', hidden: true },
    pw,
    h('button', { class: 'btn btn-ghost', onclick: () => {
      if (pw.value.trim() && pw.value.trim() === String(c.config.admin_password || '').trim()) { admin.replaceChildren(adminPanel()); SoundFX.fanfare(); }
      else { SoundFX.wrong(); shake(admin); toast('通行碼錯誤'); }
    } }, '驗證'));
  const build = h('button', { class: 'build-btn', onclick: () => { admin.hidden = !admin.hidden; } }, CONFIG.BUILD_LABEL);
  openModal(h('div', { class: 'settings' }, soundBtn, camLine, srcLine, tip, dataSection(), build, admin), { title: '設定' });
}

function fmtTime(ms) {
  if (!ms) return '還沒備份過';
  const d = new Date(ms);
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
function dataSection() {
  const box = h('section', { class: 'set-data' }, h('h3', {}, '我的資料'));
  // 雲端備份
  if (cloudOn()) {
    const code = cloudCode();
    const when = h('small', {}, '上次備份：' + fmtTime(cloudMeta().savedAt));
    const backupBtn = h('button', { class: 'btn btn-ghost btn-sm', onclick: async () => {
      backupBtn.disabled = true; backupBtn.textContent = '備份中…';
      const r = await saveNow({ force: true });
      backupBtn.disabled = false; backupBtn.textContent = '立即備份';
      if (r.ok) { when.textContent = '上次備份：' + fmtTime(cloudMeta().savedAt); toast('已備份到雲端'); } else toast('備份失敗，等一下會自動再試');
    } }, '立即備份');
    const codeIn = h('input', { class: 'input', placeholder: '輸入備份碼 XXXX-XXXX', autocomplete: 'off', autocapitalize: 'characters', maxlength: 9 });
    const restoreBtn = h('button', { class: 'btn btn-ghost btn-sm', onclick: async () => {
      restoreBtn.disabled = true;
      const r = await restoreFromCode(codeIn.value);
      restoreBtn.disabled = false;
      if (!r.ok) { SoundFX.wrong(); shake(codeIn); toast(r.error === 'bad code' ? '備份碼是 8 個英文或數字' : '找不到這組備份碼'); return; }
      if (!(await confirmDialog(`找到備份（${r.updated_at}）。要用它取代這台裝置上的進度嗎？拍貼照片不會被動到。`, { ok: '還原' }))) return;
      applyRestore(r.code, r.data); toast('已還原，重新整理中…'); setTimeout(() => location.reload(), 700);
    } }, '還原');
    box.append(
      h('p', { class: 'small' }, '進度會自動備份到作者的雲端試算表（不含拍貼照片）。'),
      h('div', { class: 'set-code' }, h('div', {}, h('small', {}, '你的備份碼'), h('b', {}, code)), backupBtn),
      when,
      h('p', { class: 'muted small' }, '換手機或清掉資料後，輸入備份碼就能把進度找回來。'),
      h('div', { class: 'set-row' }, codeIn, restoreBtn));
  } else {
    box.append(h('p', { class: 'muted small' }, '進度只存在這台裝置上（尚未連接雲端試算表）。可以先下載備份檔。'));
  }
  // 下載、匯入、清除
  const file = h('input', { type: 'file', accept: 'application/json,.json', hidden: true });
  file.addEventListener('change', async () => {
    const f = file.files && file.files[0]; file.value = '';
    if (!f) return;
    const parsed = parseImport(await f.text());
    if (!parsed) { SoundFX.wrong(); toast('這不是灰辰的備份檔'); return; }
    if (!(await confirmDialog(`要用這份備份（${String(parsed.exportedAt || '').slice(0, 10)}）取代目前的進度嗎？拍貼照片不會被動到。`, { ok: '匯入' }))) return;
    applyImport(parsed); toast('已匯入，重新整理中…'); setTimeout(() => location.reload(), 700);
  });
  box.append(h('div', { class: 'set-row wrap' },
    h('button', { class: 'btn btn-ghost btn-sm', onclick: () => { downloadData(); toast('已下載進度備份檔（不含照片）'); } }, '下載我的資料'),
    h('button', { class: 'btn btn-ghost btn-sm', onclick: () => file.click() }, '匯入備份檔'),
    h('button', { class: 'btn btn-danger btn-sm', onclick: clearEverything }, '清除所有資料')), file);
  return box;
}
async function clearEverything() {
  if (!(await confirmDialog('確定要清除這台裝置上的所有資料嗎？包含抽獎與調查進度、拍貼相簿、聊天紀錄。這個動作不能復原，建議先「下載我的資料」。', { ok: '全部清除' }))) return;
  let cloud = false;
  if (cloudOn() && cloudMeta().code) cloud = await confirmDialog(`雲端試算表裡的備份（備份碼 ${cloudMeta().code}）要一起刪除嗎？`, { ok: '一起刪除', cancel: '保留雲端' });
  if (cloud) { const ok = await forgetCloud(); if (!ok) toast('雲端備份刪除失敗，可以請作者手動刪除'); }
  await wipeLocal();
  toast('已清除，重新整理中…');
  setTimeout(() => location.reload(), 700);
}
function adminPanel() {
  return h('div', { class: 'col gap' },
    h('button', { class: 'btn btn-primary', onclick: async () => {
      if (!(await confirmDialog('確定要一鍵解鎖全部內容嗎？'))) return;
      unlockAllPrizes(); unlockAllFortunes(); unlockAllStory();
      save(); closeAllModals(); toast('已解鎖全部內容'); switchTab(current);
    } }, '一鍵解鎖全部內容'),
    h('button', { class: 'btn btn-danger', onclick: async () => {
      if (!(await confirmDialog('確定要重置全部進度（含相簿）嗎？這個動作不能復原。'))) return;
      await clearAllPhotos(); const keepSound = getState().sound; resetState(); update((st) => { st.entered = true; st.sound = keepSound; });
      closeAllModals(); toast('已重置全部進度'); switchTab('lobby');
    } }, '重置全部進度（含相簿）'));
}

// ---------- 入站 ----------
function landingArt() {
  const art = document.getElementById('landing-art');
  art.innerHTML = '';
  art.append(
    h('div', { class: 'lm', html: appMarkSVG() }),
    h('div', { class: 'pe', html: penguinSVG({ mood: 'wink', helm: true, shadow: false }) }),
    h('div', { class: 'pl', html: STICKERS.planet() }),
    h('div', { class: 'sp', style: { left: '6px', top: '96px' }, html: STICKERS.sparkle('#fde047') }),
    h('div', { class: 'sp', style: { right: '10px', top: '2px', animationDelay: '-1s' }, html: STICKERS.sparkle('#fff') }));
}
function showLanding() {
  const land = document.getElementById('landing');
  land.classList.remove('closing');
  land.hidden = false;
  const finish = async (full) => {
    unlockAudio();
    update((s) => { s.entered = true; s.sound = !!full; });
    land.classList.add('closing');
    setTimeout(() => { land.hidden = true; }, 350);
    if (full) SoundFX.fanfare();
    await warmUpPermission();   // 不管選哪個按鈕，進館時都先問一次鏡頭權限
  };
  document.getElementById('landing-go').onclick = () => finish(true);
  document.getElementById('landing-quiet').onclick = () => finish(false);
}

function decorateChrome() {
  document.getElementById('logo').innerHTML = appLogoSVG();
  document.querySelector('#coin-pill .coin-ico').innerHTML = ICONS.coin;
  document.getElementById('btn-settings').innerHTML = ICONS.gear;
  document.querySelectorAll('.tab-ico').forEach((s) => { s.innerHTML = ICONS[s.dataset.ico] || ''; });
}

async function boot() {
  markDevice();
  buildStars();
  decorateChrome();
  landingArt();
  setupLogoEgg();
  document.querySelectorAll('#tabbar button').forEach((b) => b.addEventListener('click', () => { SoundFX.click(); switchTab(b.dataset.tab); }));
  document.getElementById('btn-settings').addEventListener('click', () => { SoundFX.click(); openSettings(); });
  document.getElementById('coin-pill').addEventListener('click', () => toast('拍貼機兌換幣：每抽一張一番賞得 1 枚'));
  document.addEventListener('pointerdown', unlockAudio, { once: true });
  onChange(refreshTopbar);
  // 重新進入網站一律回到首頁（入站畫面＋大廳），按按鈕時再問一次鏡頭權限
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  // iPhone／Android 從上一頁、或從快取直接把舊頁面還原時，強制重新整理
  window.addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hiddenAt = Date.now(); closeCamera(); return; }
    // 切到別的 App 超過 3 分鐘再回來，視為重新進入
    if (hiddenAt && Date.now() - hiddenAt > 3 * 60 * 1000 && getContent()) backToHome();
    hiddenAt = 0;
  });

  const landing = document.getElementById('landing');
  landing.hidden = false;
  try {
    await loadContent();
  } catch (e) {
    document.getElementById('landing-loading').textContent = '內容載入失敗，請重新整理。';
    landing.hidden = false;
    console.error(e);
    return;
  }
  const c = getContent();
  if (c.config.site_title) { document.title = c.config.site_title; document.getElementById('landing-title').textContent = c.config.site_title; }
  if (c.config.site_subtitle) document.getElementById('landing-sub').textContent = c.config.site_subtitle;
  document.getElementById('landing-loading').textContent = '';
  const saveNote = document.getElementById('landing-save-note');
  if (saveNote) saveNote.textContent = cloudOn()
    ? '抽獎、卜卦和調查進度會存在這支手機裡，也會自動備份到作者的雲端試算表（不含照片）；設定裡可以下載或清除。'
    : '抽獎、卜卦和調查進度會自動存在這支手機裡；設定裡可以下載或清除。';
  startAutoSave();
  refreshTopbar();
  backToHome();
}

function backToHome() {
  closeAllModals();
  switchTab('lobby');
  showLanding();
}

boot();
