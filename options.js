import { getSettings, saveSettings, getFavs, saveFavs, allItems, t, CATS, h } from './shared.js';

const app = document.getElementById('app');
const toast = document.getElementById('toast');
let settings, favs, saveTimer, toastTimer;

function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    await saveSettings(settings);
    toast.textContent = t(settings.lang, 'saved');
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 1400);
  }, 400);
}
const clampInt = (v, min, max, fb) => { const n = parseInt(v, 10); return Number.isNaN(n) ? fb : Math.min(max, Math.max(min, n)); };
const field = (label, control, id) => h('div', { class: 'field' }, h('label', { for: id }, label), control);

function render() {
  const lang = settings.lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
  document.title = t(lang, 'opt_title');

  const langSelect = h('select', { id: 'lang', onchange: (e) => { settings.lang = e.target.value; save(); render(); } },
    h('option', { value: 'fa', selected: lang === 'fa' }, 'فارسی'),
    h('option', { value: 'en', selected: lang === 'en' }, 'English'));
  const names = t(lang, 'day_names');
  const order = lang === 'fa' ? [6, 0, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5, 6];
  const days = h('div', { class: 'days', role: 'group', 'aria-label': t(lang, 'days') },
    order.map((d) => h('label', {},
      h('input', { type: 'checkbox', checked: settings.days.includes(d), onchange: (e) => {
        const set = new Set(settings.days);
        if (e.target.checked) set.add(d); else set.delete(d);
        settings.days = [...set].sort(); save();
      } }), h('span', {}, names[d]))));

  const general = h('section', { class: 'section' },
    h('h2', {}, t(lang, 'general')),
    field(t(lang, 'language'), langSelect, 'lang'),
    field(t(lang, 'enabled'), h('input', { id: 'enabled', type: 'checkbox', checked: settings.enabled,
      onchange: (e) => { settings.enabled = e.target.checked; save(); } }), 'enabled'),
    field(t(lang, 'every'), h('input', { id: 'every', type: 'number', min: 30, max: 720, value: settings.interval, style: 'width:90px',
      onchange: (e) => { settings.interval = clampInt(e.target.value, 30, 720, settings.interval); e.target.value = settings.interval; save(); } }), 'every'),
    field(t(lang, 'seconds'), h('input', { id: 'seconds', type: 'number', min: 10, max: 90, value: settings.seconds, style: 'width:90px',
      onchange: (e) => { settings.seconds = clampInt(e.target.value, 10, 90, 30); e.target.value = settings.seconds; save(); } }), 'seconds'),
    h('div', { class: 'field' }, h('label', {}, t(lang, 'work_hours')),
      h('div', {}, t(lang, 'from') + ' ',
        h('input', { id: 'ws', type: 'time', value: settings.workStart, onchange: (e) => { if (e.target.value) { settings.workStart = e.target.value; save(); } } }),
        ' ' + t(lang, 'to') + ' ',
        h('input', { id: 'we', type: 'time', value: settings.workEnd, onchange: (e) => { if (e.target.value) { settings.workEnd = e.target.value; save(); } } }))),
    h('div', { class: 'field' }, h('label', {}, t(lang, 'days')), days),
    h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: settings.translation, onchange: (e) => { settings.translation = e.target.checked; save(); } }), t(lang, 'translation')),
    h('button', { type: 'button', style: 'margin-top:6px', onclick: () => chrome.runtime.sendMessage({ type: 'test' }) }, t(lang, 'test')));

  const cats = h('section', { class: 'section' },
    h('h2', {}, t(lang, 'categories')),
    CATS.map((c) => h('label', { class: 'check' },
      h('input', { type: 'checkbox', checked: !!settings.cats[c], onchange: (e) => { settings.cats[c] = e.target.checked; save(); } }),
      t(lang, 'cat')[c])),
    h('p', { class: 'sub' }, t(lang, 'quran_note')));

  const mine = h('section', { class: 'section' },
    h('h2', {}, t(lang, 'mine_title')),
    h('p', { class: 'sub' }, t(lang, 'mine_hint')),
    h('textarea', { id: 'mine', maxlength: 4000, onchange: (e) => {
      settings.custom = e.target.value.split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 100); save();
    } }, settings.custom.join('\n')));

  const byId = new Map(allItems(settings).map((i) => [i.id, i]));
  const shownFavs = favs.map((id) => byId.get(id)).filter(Boolean);
  const favSection = h('section', { class: 'section' },
    h('h2', {}, t(lang, 'favs_title')),
    shownFavs.length
      ? shownFavs.map((i) => h('div', { class: 'favrow' },
          h('div', { class: 't', dir: i.lang === 'en' ? 'ltr' : 'rtl' }, i.text, i.who ? h('div', { class: 'w' }, i.who + (i.src ? ' · ' + i.src : '')) : null),
          h('button', { type: 'button', onclick: async () => { favs = favs.filter((x) => x !== i.id); await saveFavs(favs); render(); } }, t(lang, 'remove'))))
      : h('p', { class: 'sub' }, t(lang, 'favs_empty')));

  app.replaceChildren(h('div', { class: 'opt-head' }, h('img', { src: 'cup.svg', alt: '' }), h('h1', {}, t(lang, 'opt_title'))), general, cats, mine, favSection,
    h('p', { class: 'privacy' }, t(lang, 'sources')), h('p', { class: 'privacy' }, t(lang, 'privacy')));
}

(async () => { settings = await getSettings(); favs = await getFavs(); render(); })();
