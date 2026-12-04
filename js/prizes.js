// 22 抽獎品的互動視窗（依試算表 kind 欄位決定樣式）
import { getContent } from './content.js';
import { getState, update } from './store.js';
import { SoundFX } from './sound.js';
import { h, openModal, paras, photo, saveImg, wrapText, dateStamp, toast } from './ui.js';
import { radarSVG, holoStickerSVG, barcodeSVG, warriorArtSVG, stampSVG, postmarkSVG, postcardArtSVG, FRAME_THEME, frameDecoSVG, framePlaceholderSVG, kujiLogoSVG } from './prizeart.js';

const RENDER = {
  tissue: renderTissue, cake: renderCake, certificate: renderCertificate, stampcard: renderStampcard,
  rolecard: renderRolecard, postcards: renderPostcards, photocard: renderPhotocard, notebook: renderNotebook,
  manual: renderManual, prank: renderPrank,
};

export function openPrize(prize, { onClose } = {}) {
  const fn = RENDER[prize.kind] || renderPrank;
  const body = h('div', { class: 'prize prize-' + prize.kind },
    prize.subtitle && prize.kind !== 'prank' ? h('p', { class: 'muted center small' }, prize.subtitle) : null,
    fn(prize));
  openModal(body, { title: `${prize.tier}賞｜${prize.name}`, wide: true, className: 'tier-' + prize.tier, onClose });
}

function splitLine(line) {
  const i = line.indexOf('｜');
  return i < 0 ? ['', line] : [line.slice(0, i).trim(), line.slice(i + 1).trim()];
}

// ---------- A-1 面紙包（3D） ----------
function renderTissue(p) {
  const c = getContent();
  const img = p.image_url || 'assets/tissue-front.webp';
  const pack = h('div', { class: 'tissue-pack' },
    h('div', { class: 'tp-face tp-front', style: { backgroundImage: `url("${img}")` } }),
    h('div', { class: 'tp-face tp-back', style: { webkitMaskImage: `url("${img}")`, maskImage: `url("${img}")` } },
      h('div', { class: 'tp-back-strip' }, '← 由此撕開 →'),
      h('div', { class: 'tp-back-text' }, '灰辰面紙・競選限定版', h('br'), '內含政見若干，抽完為止')),
    h('div', { class: 'tp-face tp-left' }), h('div', { class: 'tp-face tp-right' }),
    h('div', { class: 'tp-face tp-top' }), h('div', { class: 'tp-face tp-bottom' }));
  const sheet = h('div', { class: 'tissue-sheet' });
  const scene = h('div', { class: 'tissue-scene' }, h('div', { class: 'tissue-shadow' }), sheet, pack);
  const card = h('div', { class: 'tissue-card empty' }, h('span', { class: 'muted' }, '抽出來的衛生紙會寫在這裡'));
  const btn = h('button', { class: 'btn btn-primary btn-lg' }, '🧻 抽一張衛生紙');

  // 拖曳旋轉
  let rx = -12, ry = -24, drag = null, idle = true, raf = 0, t0 = performance.now();
  const apply = (x, y) => { pack.style.transform = `rotateX(${x}deg) rotateY(${y}deg)`; };
  const loop = (t) => {
    if (!document.body.contains(pack)) return;
    if (idle) apply(rx + Math.sin((t - t0) / 1400) * 4, ry + Math.sin((t - t0) / 1900) * 10);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  scene.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, rx, ry }; idle = false; scene.setPointerCapture(e.pointerId); });
  scene.addEventListener('pointermove', (e) => {
    if (!drag) return;
    ry = drag.ry + (e.clientX - drag.x) * 0.6;
    rx = Math.max(-55, Math.min(55, drag.rx - (e.clientY - drag.y) * 0.45));
    apply(rx, ry);
  });
  const end = () => { if (drag) { drag = null; setTimeout(() => { idle = true; t0 = performance.now(); }, 1200); } };
  scene.addEventListener('pointerup', end); scene.addEventListener('pointercancel', end);

  let deck = [];
  btn.addEventListener('click', () => {
    if (!c.tissueCards.length) return toast('試算表 TissueCards 還沒有內容');
    if (!deck.length) deck = [...c.tissueCards].sort(() => Math.random() - 0.5);
    const tc = deck.pop();
    // 轉回正面，再抽出一張
    idle = false; rx = -8; ry = 0; apply(rx, ry);
    btn.disabled = true; SoundFX.tear();
    sheet.classList.remove('pull'); void sheet.offsetWidth; sheet.classList.add('pull');
    setTimeout(() => {
      SoundFX.pop();
      const isQuote = tc.kind === '語錄';
      card.className = 'tissue-card ' + (isQuote ? 'quote' : 'policy');
      card.replaceChildren(
        h('div', { class: 'tc-kind' }, isQuote ? '候選人重要談話' : '4 號候選人政見'),
        h('div', { class: 'tc-text' }, isQuote ? `「${tc.text}」` : tc.text),
        tc.note ? h('div', { class: 'tc-note' }, isQuote ? `（${tc.note}）` : `出處：${tc.note}`) : null);
      btn.disabled = false; idle = true; t0 = performance.now();
    }, 900);
  });
  return h('div', { class: 'col center-x gap' }, scene, h('p', { class: 'muted small center' }, '用手指拖曳可以轉動面紙包'), btn, card, paras(p.body, 'muted small center'));
}

// ---------- A-2 草莓蛋糕 ----------
function renderCake(p) {
  const checks = p.lines.length ? p.lines : ['✔ 真草莓', '✔ 沒有香精色素', '✔ 草莓凍＋慕斯'];
  let n = 0;
  const list = h('div', { class: 'cake-checks' });
  const stamp = h('div', { class: 'stamp big', hidden: true }, '✔ 下次真的去吃');
  const berries = [0, 1, 2].map((i) => {
    const b = h('button', { class: 'berry b' + i, 'aria-label': '草莓' }, '🍓');
    b.addEventListener('click', () => {
      if (b.classList.contains('eaten')) return;
      if (i !== n) { toast('照順序點喔，從左邊開始'); return; }
      b.classList.add('eaten'); SoundFX.pop();
      list.append(h('div', { class: 'check-line' }, checks[n] || '✔'));
      n++;
      if (n >= 3) { setTimeout(() => { stamp.hidden = false; SoundFX.stamp(); }, 300); }
    });
    return b;
  });
  const cake = h('div', { class: 'cake' },
    h('div', { class: 'cake-top' }, berries),
    h('div', { class: 'cake-layer l1' }), h('div', { class: 'cake-layer l2' }), h('div', { class: 'cake-layer l3' }),
    h('div', { class: 'cake-plate' }));
  return h('div', { class: 'col center-x gap' }, cake, list, stamp, h('div', { class: 'paper-card' }, paras(p.body)));
}

// ---------- B-1 證書（canvas，可下載） ----------
function renderCertificate(p) {
  const cv = document.createElement('canvas'); cv.width = 1200; cv.height = 860;
  const g = cv.getContext('2d');
  g.fillStyle = '#FAF3E0'; g.fillRect(0, 0, 1200, 860);
  g.strokeStyle = '#B91C1C'; g.lineWidth = 14; g.strokeRect(28, 28, 1144, 804);
  g.strokeStyle = '#EAB308'; g.lineWidth = 4; g.strokeRect(54, 54, 1092, 752);
  g.fillStyle = '#7f1d1d'; g.textAlign = 'center';
  g.font = 'bold 34px "PingFang TC","Noto Sans TC",sans-serif'; g.fillText('宇宙時空管理局', 600, 130);
  g.font = 'bold 64px "PingFang TC","Noto Sans TC",sans-serif'; g.fillText('企劃天才資格證書', 600, 215);
  g.fillStyle = '#1f2937'; g.font = '30px "PingFang TC","Noto Sans TC",sans-serif';
  wrapText(g, p.body || '', 600, 285, 960, 44, { align: 'center' });
  g.textAlign = 'left'; g.font = '26px "PingFang TC","Noto Sans TC",sans-serif';
  let y = 370;
  p.lines.forEach((ln, i) => { g.fillStyle = '#B91C1C'; g.fillText(`${i + 1}.`, 120, y); g.fillStyle = '#1f2937'; const n = wrapText(g, ln, 160, y, 900, 38); y += n * 38 + 18; });
  g.fillStyle = '#6b7280'; g.font = '24px sans-serif'; g.fillText('發證日期：' + dateStamp(), 120, 770);
  // 印章
  g.save(); g.translate(1000, 700); g.rotate(-0.18);
  g.strokeStyle = '#B91C1C'; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 84, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#B91C1C'; g.textAlign = 'center'; g.font = 'bold 30px sans-serif'; g.fillText('灰辰', 0, -6); g.font = 'bold 22px sans-serif'; g.fillText('認證', 0, 28);
  g.restore();
  const url = cv.toDataURL('image/png');
  return h('div', { class: 'col center-x gap' },
    h('img', { class: 'certificate', src: url, alt: p.name }),
    h('button', { class: 'btn btn-primary', onclick: () => saveImg(url, '企劃天才資格證書.png') }, '存下高畫質證書'));
}

// ---------- B-2 集點卡 ----------
function renderStampcard(p) {
  const done = h('div', { class: 'stamp-done', hidden: true }, '🎉 ' + (p.body || '集滿 5 格！'));
  const grid = h('div', { class: 'stamp-grid' }, p.lines.slice(0, 5).map((ln, i) => {
    const [date, text] = splitLine(ln);
    const cell = h('button', { class: 'stamp-cell' + (getState().stamps.includes(i) ? ' stamped' : '') },
      h('small', {}, date), h('span', {}, text), h('i', { class: 'warm' }, '暖'));
    cell.addEventListener('click', () => {
      if (cell.classList.contains('stamped')) return;
      cell.classList.add('stamped'); SoundFX.stamp();
      update((s) => { if (!s.stamps.includes(i)) s.stamps.push(i); });
      check();
    });
    return cell;
  }));
  const check = () => { if (getState().stamps.length >= Math.min(5, p.lines.length)) { done.hidden = false; SoundFX.fanfare(); } };
  setTimeout(() => { if (getState().stamps.length >= Math.min(5, p.lines.length)) done.hidden = false; }, 0);
  return h('div', { class: 'col gap' }, grid, done);
}

// ---------- C-1 雙面角色卡（雷射卡：正面戰隊證、背面互補分析） ----------
function flipCard(front, back, cls = '') {
  const card = h('button', { class: 'flip ' + cls, 'aria-label': '點一下翻面' }, h('div', { class: 'flip-inner' }, h('div', { class: 'flip-front' }, front), h('div', { class: 'flip-back' }, back)));
  card.addEventListener('click', () => { card.classList.toggle('flipped'); SoundFX.click(); });
  // 手指或滑鼠移動時，雷射光跟著角度變
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
    card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
  });
  return card;
}
function parseStats(text) {
  return String(text || '').split(/[、,，]/).map((x) => x.trim()).filter(Boolean).map((x) => {
    const m = x.match(/^(.+?)\s*(\d{1,3})$/); return m ? { k: m[1].trim(), v: Math.min(100, parseInt(m[2], 10)) } : null;
  }).filter(Boolean).slice(0, 8);
}
function renderRolecard(p) {
  const all = p.lines.map(splitLine);
  const fields = all.filter(([k]) => k !== '能力' && k !== '必殺技');
  const skill = (all.find(([k]) => k === '必殺技') || [])[1] || '';
  const statLine = all.find(([k]) => k === '能力');
  const stats = parseStats(statLine && statLine[1]);
  const top3 = stats.slice().sort((a, b) => b.v - a.v).slice(0, 3);
  const name = (fields.find(([k]) => k === '姓名') || [])[1] || '';
  const front = h('div', { class: 'rc rc-front' },
    h('div', { class: 'rc-holo' }),
    h('div', { class: 'rc-top' }, h('span', { class: 'rc-logo', html: kujiLogoSVG() }), h('div', {}, h('small', {}, 'NEW CENTURY DEADLINE WARRIORS'), h('b', {}, '新世紀死線戰士・戰隊證'))),
    h('div', { class: 'rc-mid' },
      h('div', { class: 'rc-photo' }, p.image_url ? h('img', { src: p.image_url, alt: name || '戰隊證照片' }) : h('span', { html: warriorArtSVG() }), h('i', { class: 'rc-corner a' }), h('i', { class: 'rc-corner b' })),
      h('dl', { class: 'rc-fields' }, fields.map(([k, v]) => [h('dt', {}, k || '・'), h('dd', {}, v)]))),
    skill ? h('div', { class: 'rc-skill' }, h('span', { class: 'rc-bolt', html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="#fde047" stroke="#a16207" stroke-width="1.2" stroke-linejoin="round"/></svg>' }),
      h('div', {}, h('small', {}, 'SPECIAL MOVE ・ 必殺技'), h('b', {}, skill))) : null,
    top3.length ? h('div', { class: 'rc-chips' }, top3.map((x) => h('span', {}, x.k, h('b', {}, x.v)))) : null,
    h('div', { class: 'rc-rank' }, h('b', {}, 'RANK S'), h('span', {}, '★★★★★'), h('em', {}, 'LV.100')),
    h('div', { class: 'rc-foot' }, h('span', { class: 'rc-bar', html: barcodeSVG(219, 'DW-0219-HC404') }), h('span', { class: 'rc-sticker', html: holoStickerSVG('DEADLINE') })),
    null);
  const back = h('div', { class: 'rc rc-back' },
    h('div', { class: 'rc-holo' }),
    h('div', { class: 'rc-back-head' }, h('small', {}, 'TEAM ANALYSIS ・ CLASSIFIED'), h('b', {}, '戰隊互補分析')),
    stats.length ? h('div', { class: 'rc-radar', html: radarSVG(stats) }) : null,
    h('div', { class: 'rc-report' }, paras(p.body)),
    h('div', { class: 'rc-sign' }, h('div', { class: 'stamp' }, '死線見一條斬一條'), h('small', {}, '宇宙時空管理局　局長 404（簽）')));
  return h('div', { class: 'rc-wrap' }, flipCard(front, back, 'role'));
}

// ---------- C-2 明信片（正面照片或插畫、背面郵票＋郵戳＋地址） ----------
function renderPostcards(p) {
  const urls = [p.image_url, p.image_url_2];
  const to = [['黃宇辰 收', '宇宙中的灰辰 404 號'], ['企鵝 收', '宇宙時空管理局 檔案室']];
  const from = ['FROM 企鵝', 'FROM 灰塵'];
  return h('div', { class: 'postcards' }, p.lines.slice(0, 2).map((ln, i) => {
    const [date, text] = splitLine(ln);
    const front = h('div', { class: 'pc-front' },
      urls[i] ? h('img', { class: 'pc-img', src: urls[i], alt: '明信片' }) : h('span', { class: 'pc-art', html: postcardArtSVG(i) }),
      h('span', { class: 'pc-mark', html: postmarkSVG(date) }),
      h('small', { class: 'pc-tag' }, 'SPACE MAIL ✦ 點我翻面'));
    const back = h('div', { class: 'pc-back' },
      h('div', { class: 'pc-air' }),
      h('div', { class: 'pc-msg' }, h('small', {}, date), h('p', {}, text), h('em', {}, from[i % 2])),
      h('div', { class: 'pc-right' },
        h('span', { class: 'pc-stampbox', html: stampSVG(i) }),
        h('span', { class: 'pc-mark2', html: postmarkSVG(date) }),
        h('div', { class: 'pc-addr' }, h('b', {}, to[i % 2][0]), h('span', {}, to[i % 2][1]), h('span', {}, 'GALAXY 404'))),
      h('i', { class: 'pc-divider' }));
    return h('div', { class: 'pc-slot' + (i % 2 ? ' r' : ' l') }, flipCard(front, back, 'postcard'));
  }));
}

// ---------- C-3／D-3 主題相框（實驗課切片、操場野鴨），其他照片用拍立得 ----------
function renderPhotocard(p) {
  const theme = FRAME_THEME[p.id] || 'polaroid';
  const pic = p.image_url ? h('img', { class: 'pf-img', src: p.image_url, alt: p.name }) : h('span', { class: 'pf-img pf-ph', html: framePlaceholderSVG(theme) });
  const [date, place] = String(p.subtitle || '').split('・');
  if (theme === 'polaroid') {
    return h('div', { class: 'pf pf-polaroid' }, h('div', { class: 'pf-paper' }, h('i', { class: 'pf-tape l' }), h('i', { class: 'pf-tape r' }), pic,
      h('div', { class: 'pf-cap' }, h('b', {}, p.name), h('small', {}, p.subtitle))), h('div', { class: 'paper-card' }, paras(p.body)));
  }
  return h('div', { class: 'pf pf-' + theme },
    h('div', { class: 'pf-frame' },
      h('div', { class: 'pf-mat' }, pic, theme === 'lab' ? h('span', { class: 'pf-label' }, h('b', {}, 'SPECIMEN No.' + (date || '').replace(/\D/g, '').slice(-4)), h('small', {}, '組織學・哇哭哇哭')) : h('span', { class: 'pf-bubble' }, 'why baby why')),
      h('div', { class: 'pf-deco', html: frameDecoSVG(theme) }),
      h('div', { class: 'pf-plaque' }, h('b', {}, p.name), h('small', {}, [date, place].filter(Boolean).join('　')))),
    h('div', { class: 'pf-note' }, h('i', { class: 'pf-pin' }), paras(p.body)));
}

// ---------- D-1 筆記本 ----------
function renderNotebook(p) {
  const pages = [{ cover: true }, ...p.lines.map((ln) => ({ ln }))];
  let i = 0;
  const page = h('div', { class: 'nb-page' });
  const label = h('span', { class: 'muted small' });
  const prev = h('button', { class: 'btn btn-ghost' }, '← 上一頁');
  const next = h('button', { class: 'btn btn-ghost' }, '下一頁 →');
  const show = () => {
    const pg = pages[i];
    page.className = 'nb-page' + (pg.cover ? ' cover' : '');
    page.classList.remove('turn'); void page.offsetWidth; page.classList.add('turn');
    if (pg.cover) page.replaceChildren(h('div', { class: 'nb-cover' }, h('b', {}, '生物結報筆記本'), h('small', {}, (p.body || '').replace(/^生物結報筆記本｜?/, ''))));
    else {
      const [date, text] = splitLine(pg.ln);
      page.replaceChildren(h('div', { class: 'nb-date' }, date), h('p', { class: 'nb-text' }, text),
        i === pages.length - 1 ? h('div', { class: 'stamp nb-stamp' }, '已訂正') : null);
      if (i === pages.length - 1) SoundFX.stamp();
    }
    label.textContent = pg.cover ? '封面' : `第 ${i} 頁／共 ${pages.length - 1} 頁`;
    prev.disabled = i === 0; next.disabled = i === pages.length - 1;
  };
  prev.onclick = () => { if (i > 0) { i--; SoundFX.tear(); show(); } };
  next.onclick = () => { if (i < pages.length - 1) { i++; SoundFX.tear(); show(); } };
  show();
  return h('div', { class: 'col center-x gap' }, page, h('div', { class: 'row gap center-y' }, prev, label, next));
}

// ---------- D-2 說明書 ----------
function renderManual(p) {
  return h('div', { class: 'manual' },
    h('div', { class: 'manual-head' }, h('b', {}, p.name), h('small', {}, p.subtitle || '產品說明書')),
    photo(p.image_url, p.name, 'photo manual-photo'),
    h('table', {}, h('tbody', {}, p.lines.map((ln) => { const [k, v] = splitLine(ln); return h('tr', {}, h('th', {}, k), h('td', {}, v)); }))),
    p.body ? paras(p.body, 'small') : null,
    h('div', { class: 'manual-warn' }, '⚠ 本產品經死線戰士品管小組認證，食用前請先拍照。'));
}

// ---------- E／F 惡搞卡 ----------
function renderPrank(p) {
  return h('div', { class: `prank tier-${p.tier}` },
    h('div', { class: 'prank-id' }, p.id),
    photo(p.image_url, p.name, 'photo prank-photo'),
    h('h3', { class: 'prank-title' }, p.name),
    h('div', { class: 'prank-body' }, paras(p.body)),
    p.subtitle ? h('div', { class: 'prank-src' }, '出處：' + p.subtitle) : null);
}
