// 開獎海報：灰辰賞・賞券回收黏貼表。撕下來的小籤片貼在自己的「貼付位置」（Fig.2），點籤片可以看獎品。
import { getContent } from './content.js';
import { getState } from './store.js';
import { SoundFX } from './sound.js';
import { h, openModal } from './ui.js';
import { dustSVG, penguinSVG, STICKERS, kujiLogoSVG } from './art.js';
import { stubMiniSVG, lastTicketSVG } from './kujiart.js';
import { openPrize } from './prizes.js';

const tilt = (id) => { let n = 0; for (const ch of String(id)) n = (n * 31 + ch.charCodeAt(0)) % 997; return (n % 9) - 4; };

export function openPoster({ highlight = null, onClose = null } = {}) {
  const c = getContent(); const s = getState();
  const rows = h('div', { class: 'pst-rows' });
  for (const tier of c.prizeOrder) {
    const items = c.prizes.filter((p) => p.tier === tier);
    if (!items.length) continue;
    const got = items.filter((p) => s.drawn.includes(p.id));
    const slots = h('div', { class: 'pst-slots' }, items.map((p) => {
      if (!s.drawn.includes(p.id)) return h('div', { class: 'pst-slot' }, h('small', {}, '貼付位置'), h('b', {}, p.id));
      const b = h('button', { class: 'pst-slot filled' + (p.id === highlight ? ' just' : ''), 'aria-label': `${p.id} ${p.name}，點一下打開獎品` },
        h('span', { class: 'pst-stub', html: stubMiniSVG(p) }));
      b.style.setProperty('--rot', tilt(p.id) + 'deg');
      b.addEventListener('click', () => { SoundFX.click(); openPrize(p); });
      return b;
    }));
    // 這個賞全部集完：空白處貼一張直向紅色「終了」貼紙
    if (got.length === items.length) {
      const fresh = highlight && items.some((p) => p.id === highlight);
      slots.append(h('div', { class: 'pst-done' + (fresh ? ' fresh' : ''), 'aria-label': `${tier} 賞已全部集完` }, h('span', {}, '終了')));
    }
    rows.append(h('div', { class: `pst-row tier-${tier}` + (got.length === items.length ? ' complete' : '') },
      h('div', { class: 'pst-tier' }, h('b', {}, tier), h('span', {}, '賞'), h('small', {}, `${got.length}/${items.length}`)),
      h('div', { class: 'pst-body' }, slots)));
  }
  const lastGot = s.finalPrize;
  const lastSlot = lastGot
    ? h('button', { class: 'pst-slot filled last', 'aria-label': 'LAST ONE 最終賞', html: lastTicketSVG(), onclick: () => import('./ichiban.js').then((m) => m.openFinalPrize()) })
    : h('div', { class: 'pst-slot last' }, h('small', {}, '貼付位置'), h('b', {}, 'LAST'));
  rows.append(h('div', { class: 'pst-row tier-LAST' },
    h('div', { class: 'pst-tier' }, h('b', { class: 'lo' }, 'LAST'), h('b', { class: 'lo' }, 'ONE'), h('small', {}, lastGot ? '1/1' : '0/1')),
    h('div', { class: 'pst-body' }, h('div', { class: 'pst-slots' }, lastSlot), h('p', { class: 'pst-last-note' }, '抽到最後一張的人，可以拿到 LAST ONE 賞。'))));

  const howto = h('div', { class: 'pst-howto' }, [
    ['撕開', '抓住把手往右撕'], ['對獎', '籤片翻過來看幾賞'], ['貼上', '籤片貼到這張海報'], ['領獎', '點籤片打開獎品'],
  ].map(([t, d], i) => h('div', { class: 'pst-step' }, h('b', {}, String(i + 1)), h('span', { class: 'pst-step-ico', html: stepIcon(i) }), h('strong', {}, t), h('small', {}, d))));

  const poster = h('div', { class: 'poster' },
    h('div', { class: 'pst-deco' },
      h('span', { class: 'pd pd1', html: dustSVG({ mood: 'happy', helm: true }) }),
      h('span', { class: 'pd pd2', html: STICKERS.planet() }),
      h('span', { class: 'pd pd3', html: penguinSVG({ mood: 'wink', helm: true }) }),
      h('span', { class: 'pd pd4', html: STICKERS.star() }),
      h('span', { class: 'pd pd5', html: STICKERS.sparkle('#fff') })),
    h('div', { class: 'pst-band' },
      h('span', { class: 'pst-emb', html: kujiLogoSVG() }),
      h('div', { class: 'pst-title' }, h('b', {}, '灰辰賞 賞券回收黏貼表'), h('small', {}, 'HUICHEN KUJI ・ TICKET COLLECTION SHEET')),
      h('div', { class: 'pst-id' }, h('small', {}, '本館固有ID記入欄'), h('b', {}, c.config.store_id || 'HC-404'))),
    rows, howto,
    h('div', { class: 'pst-foot' }, h('span', { html: dustSVG({ mood: 'sleep' }) }), h('small', {}, '本海報由宇宙時空管理局監製 ・ 點貼好的籤片可以再看一次獎品')));
  SoundFX.pop();
  const m = openModal(poster, { className: 'xwide poster-modal', onClose });
  if (highlight) {
    setTimeout(() => {
      const just = m.box.querySelector('.pst-slot.just');
      if (just) { just.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(() => SoundFX.stamp(), 420); }
    }, 120);
  }
  return m;
}

function stepIcon(i) {
  const icons = [
    `<svg viewBox="0 0 60 44"><rect x="2" y="4" width="56" height="36" rx="5" fill="#1a2547" stroke="#e9b949" stroke-width="2"/><path d="M16 10 H52 V34 H16 V26 L11 22 L16 18Z" fill="#fff3d6" stroke="#f2546b" stroke-width="1.6"/><path d="M18 22 h20 m-6 -6 l6 6 l-6 6" stroke="#1f2937" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    `<svg viewBox="0 0 60 44"><rect x="4" y="4" width="40" height="36" rx="4" fill="#0a0c12"/><rect x="4" y="4" width="40" height="9" fill="#24365e"/><rect x="4" y="33" width="40" height="7" fill="#b8c5dd"/><text x="24" y="31" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="17" fill="#fff">A</text><circle cx="44" cy="22" r="10" fill="none" stroke="#1f2937" stroke-width="3"/><path d="M51 29 L58 36" stroke="#1f2937" stroke-width="4" stroke-linecap="round"/></svg>`,
    `<svg viewBox="0 0 60 44"><rect x="4" y="6" width="44" height="32" rx="4" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="4 3"/><g transform="rotate(-6 26 22)"><rect x="10" y="10" width="32" height="24" rx="3" fill="#0a0c12"/><rect x="10" y="10" width="32" height="7" fill="#24365e"/><rect x="10" y="29" width="32" height="5" fill="#b8c5dd"/></g><path d="M52 6 v10 m-5 -5 h10" stroke="#eab308" stroke-width="3" stroke-linecap="round"/></svg>`,
    `<svg viewBox="0 0 60 44"><rect x="14" y="16" width="32" height="24" rx="3" fill="#ef4444" stroke="#7f1d1d" stroke-width="2"/><rect x="11" y="10" width="38" height="9" rx="3" fill="#f87171" stroke="#7f1d1d" stroke-width="2"/><rect x="27" y="10" width="6" height="30" fill="#fde047"/><path d="M30 10 Q22 0 18 6 Q18 11 30 10 Q42 11 42 6 Q38 0 30 10Z" fill="#fde047"/></svg>`,
  ];
  return icons[i];
}
