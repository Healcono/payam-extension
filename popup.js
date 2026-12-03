import { getSettings, getState, getFavs, saveSettings, buildPayload, pick, allItems, t, digits, MOODS, h } from './shared.js';

const app = document.getElementById('app');
let shown = null; // payload on screen

function itemById(s, id) { return allItems(s).find((i) => i.id === id) || null; }

async function render() {
  const s = await getSettings();
  const st = await getState();
  const favs = await getFavs();
  const lang = s.lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';

  if (!shown) {
    const cur = st.current && itemById(s, st.current);
    shown = buildPayload(s, cur || pick(s, st.recent), null);
  }
  const it = shown.item && { ...shown.item, faved: favs.includes(shown.item.id) };

  const chips = h('div', { class: 'chips', role: 'group', 'aria-label': t(lang, 'mood_label') },
    MOODS.map((m) => h('button', {
      type: 'button', class: 'chip' + (s.mood === m ? ' on' : ''), 'aria-pressed': String(s.mood === m),
      onclick: async () => { s.mood = m; await saveSettings(s); shown = null; await newOne(m); }
    }, t(lang, 'mood')[m])));

  const card = h('div', { class: 'card' });
  if (!it) card.append(h('p', { class: 'tr' }, shown.emptyText));
  else {
    card.append(h('p', { class: 'quote ' + it.lang, dir: it.lang === 'en' ? 'ltr' : 'rtl' }, it.text));
    for (const l of shown.lines) card.append(h('p', { class: 'tr', dir: l.lang === 'en' ? 'ltr' : 'rtl' }, l.text));
    if (it.who || it.src) card.append(h('p', { class: 'src' }, (it.who || '') + (it.who && it.src ? ' · ' : '') + (it.src || '')));
    card.append(h('div', { class: 'row' },
      h('button', {
        type: 'button', class: 'heart' + (it.faved ? ' on' : ''), 'aria-label': t(lang, it.faved ? 'fav_remove' : 'fav_add'),
        onclick: async () => { await chrome.runtime.sendMessage({ type: 'fav', id: it.id }); render(); }
      }, it.faved ? '♥' : '♡'),
      h('button', { type: 'button', class: 'primary', onclick: () => newOne() }, t(lang, 'next'))));
  }

  const paused = st.pausedUntil > Date.now();
  const time = paused ? digits(new Date(st.pausedUntil).toLocaleTimeString(lang === 'fa' ? 'fa-IR' : 'en-GB', { hour: '2-digit', minute: '2-digit' }), lang) : '';
  const until = (ms) => Date.now() + ms;
  const tomorrow = () => { const d = new Date(); d.setHours(24, 0, 0, 0); return d.getTime(); };
  const pause = (u) => chrome.runtime.sendMessage({ type: 'pause', until: u }).then(render);

  app.replaceChildren(
    h('div', { class: 'brand' }, h('img', { src: 'icons/icon-48.png', alt: '' }),
      h('div', {}, h('b', {}, lang === 'fa' ? 'پیام' : 'Payam'), h('span', { class: 'sub' }, t(lang, 'tagline')))),
    chips, card,
    paused
      ? h('div', { class: 'stack' }, h('p', { class: 'sub' }, t(lang, 'paused_until', { time })),
          h('button', { type: 'button', onclick: () => pause(0) }, t(lang, 'resume')))
      : h('div', { class: 'stack' },
          h('button', { type: 'button', onclick: () => pause(until(30 * 60000)) }, t(lang, 'pause_30')),
          h('button', { type: 'button', onclick: () => pause(until(60 * 60000)) }, t(lang, 'pause_60')),
          h('button', { type: 'button', onclick: () => pause(tomorrow()) }, t(lang, 'pause_tomorrow'))),
    h('div', { class: 'stack', style: 'margin-top:8px' },
      h('button', { type: 'button', onclick: () => chrome.runtime.openOptionsPage() }, t(lang, 'settings')))
  );
}

async function newOne(mood) {
  shown = await chrome.runtime.sendMessage({ type: 'next', mood });
  render();
}

render();
