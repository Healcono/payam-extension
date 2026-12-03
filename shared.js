// Shared constants, strings, storage helpers and message picking (background, popup, options).
import { ITEMS } from './data.js';

export const ID = 'payam';
export const CATS = ['hafez', 'rumi', 'saadi', 'ferdowsi', 'wisdom', 'shinn', 'quran', 'mine'];
export const MOODS = ['all', 'hope', 'calm', 'courage', 'focus', 'kindness'];

export const STRINGS = {
  fa: {
    tagline: 'هر چند ساعت، یک پیام کوتاه و زیبا',
    next: 'یکی دیگر',
    close: 'بستن',
    fav_add: 'پسندیدن',
    fav_remove: 'برداشتن از پسندیده‌ها',
    settings: 'تنظیمات',
    show_now: 'یک پیام نشان بده',
    pause_30: '۳۰ دقیقه ساکت',
    pause_60: '۱ ساعت ساکت',
    pause_tomorrow: 'تا فردا ساکت',
    resume: 'ادامه',
    paused_until: 'تا ساعت {time} ساکت است',
    mood_label: 'حال‌وهوا',
    mood: { all: 'همه', hope: 'امید', calm: 'آرامش', courage: 'شجاعت', focus: 'تمرکز', kindness: 'مهربانی' },
    cat: {
      hafez: 'حافظ', rumi: 'مولانا', saadi: 'سعدی', ferdowsi: 'فردوسی',
      wisdom: 'حکمت (مارکوس اورلیوس، سنکا)', shinn: 'فلورانس اسکاول شین',
      quran: 'آیه‌های قرآن (متن عربی)', mine: 'پیام‌های خودم'
    },
    opt_title: 'تنظیمات پیام',
    general: 'عمومی',
    language: 'زبان رابط',
    every: 'هر چند دقیقه یک پیام',
    seconds: 'مدت نمایش (ثانیه)',
    work_hours: 'ساعت نمایش',
    from: 'از', to: 'تا',
    days: 'روزهای فعال',
    translation: 'ترجمه یا برگردان کوتاه نشان داده شود',
    categories: 'از کجا پیام بیاید؟',
    quran_note: 'آیه‌ها با متن عربی نشان داده می‌شوند و فقط یک معنای کوتاه کنارشان هست؛ برای تفسیر به منبع معتبر مراجعه کن.',
    mine_title: 'پیام‌های خودم',
    mine_hint: 'هر خط یک پیام. فقط روی همین دستگاه ذخیره می‌شود.',
    favs_title: 'پسندیده‌ها',
    favs_empty: 'هنوز چیزی نپسندیده‌ای. روی ♡ در پیام بزن.',
    remove: 'حذف',
    test: 'نمایش نمونه',
    saved: 'ذخیره شد',
    sources: 'منبع متن‌ها: گنجور (ganjoor.net)، quran-json (متن قرآن)، Project Gutenberg و ترجمه‌های دامنهٔ عمومی. برگردان‌های کوتاه فارسی و انگلیسی را خودمان نوشته‌ایم و ترجمهٔ رسمی نیستند.',
    privacy: 'همه‌چیز فقط روی این دستگاه می‌ماند. پیام محتوای صفحه‌ها را نمی‌خواند و داده‌ای جایی نمی‌فرستد. دسترسی به سایت‌ها فقط برای نشان دادن پیام روی تب فعال لازم است.',
    day_names: ['ی', 'د', 'س', 'چ', 'پ', 'ج', 'ش'],
    empty: 'پیامی برای این انتخاب‌ها پیدا نشد. از تنظیمات یک دسته را روشن کن.'
  },
  en: {
    tagline: 'A short, beautiful message every few hours',
    next: 'Another',
    close: 'Close',
    fav_add: 'Favorite',
    fav_remove: 'Remove from favorites',
    settings: 'Settings',
    show_now: 'Show a message',
    pause_30: 'Quiet for 30 min',
    pause_60: 'Quiet for 1 hour',
    pause_tomorrow: 'Quiet until tomorrow',
    resume: 'Resume',
    paused_until: 'Quiet until {time}',
    mood_label: 'Mood',
    mood: { all: 'All', hope: 'Hope', calm: 'Calm', courage: 'Courage', focus: 'Focus', kindness: 'Kindness' },
    cat: {
      hafez: 'Hafez', rumi: 'Rumi', saadi: 'Saadi', ferdowsi: 'Ferdowsi',
      wisdom: 'Wisdom (Marcus Aurelius, Seneca)', shinn: 'Florence Scovel Shinn',
      quran: 'Quran verses (Arabic text)', mine: 'My own messages'
    },
    opt_title: 'Payam settings',
    general: 'General',
    language: 'Interface language',
    every: 'A message every (minutes)',
    seconds: 'Display time (seconds)',
    work_hours: 'Showing hours',
    from: 'From', to: 'To',
    days: 'Active days',
    translation: 'Show a short translation or rendering',
    categories: 'Where should messages come from?',
    quran_note: 'Verses are shown in the original Arabic with only a short meaning beside them; for interpretation please consult a reliable source.',
    mine_title: 'My own messages',
    mine_hint: 'One message per line. Stored only on this device.',
    favs_title: 'Favorites',
    favs_empty: 'Nothing yet. Tap ♡ on a message.',
    remove: 'Remove',
    test: 'Show a sample',
    saved: 'Saved',
    sources: 'Texts come from Ganjoor (ganjoor.net), quran-json (Quran text), Project Gutenberg and public-domain translations. The short Persian and English renderings are our own and are not official translations.',
    privacy: 'Everything stays on this device. Payam never reads page content and never sends data anywhere. Site access is only needed to show the message on your active tab.',
    day_names: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
    empty: 'No message matches these choices. Turn on a category in settings.'
  }
};

export function defaultLang() {
  try {
    const l = (chrome.i18n.getUILanguage() || navigator.language || 'en').toLowerCase();
    return l.startsWith('fa') ? 'fa' : 'en';
  } catch (e) {
    return 'en';
  }
}

export function defaultSettings() {
  return {
    lang: defaultLang(),
    interval: 180,
    seconds: 30,
    workStart: '09:00',
    workEnd: '21:00',
    days: [0, 1, 2, 3, 4, 5, 6],
    enabled: true,
    translation: true,
    mood: 'all',
    cats: { hafez: true, rumi: true, saadi: true, ferdowsi: true, wisdom: true, shinn: true, quran: false, mine: true },
    custom: []
  };
}

function merge(base, over) {
  if (Array.isArray(base) || typeof base !== 'object' || base === null) return over === undefined ? base : over;
  const out = { ...base };
  for (const k of Object.keys(over || {})) out[k] = k in base ? merge(base[k], over[k]) : over[k];
  return out;
}

export async function getSettings() {
  const { settings } = await chrome.storage.local.get('settings');
  return merge(defaultSettings(), settings || {});
}
export async function saveSettings(settings) { await chrome.storage.local.set({ settings }); }
export async function getState() {
  const { state } = await chrome.storage.local.get('state');
  return { pausedUntil: 0, recent: [], ...(state || {}) };
}
export async function saveState(state) { await chrome.storage.local.set({ state }); }
export async function getFavs() {
  const { favs } = await chrome.storage.local.get('favs');
  return Array.isArray(favs) ? favs : [];
}
export async function saveFavs(favs) { await chrome.storage.local.set({ favs }); }

export function t(lang, key, vars) {
  let s = (STRINGS[lang] && STRINGS[lang][key]) ?? STRINGS.en[key] ?? key;
  if (vars && typeof s === 'string') for (const k of Object.keys(vars)) s = s.replace('{' + k + '}', vars[k]);
  return s;
}

export function digits(n, lang) {
  const s = String(n);
  return lang === 'fa' ? s.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]) : s;
}

function hash(str) {
  let x = 5381;
  for (let i = 0; i < str.length; i++) x = ((x << 5) + x + str.charCodeAt(i)) | 0;
  return (x >>> 0).toString(36);
}

// Every message the user could see, with custom ones turned into the same shape.
export function allItems(settings) {
  const mine = (settings.custom || [])
    .map((s) => String(s).trim())
    .filter(Boolean)
    .map((text) => ({
      id: 'c' + hash(text), cat: 'mine', mood: 'all', lang: /[؀-ۿ]/.test(text) ? 'fa' : 'en',
      text, who: '', src: '', url: ''
    }));
  return [...ITEMS.map((i) => ({ ...i, id: 'b' + i.id })), ...mine];
}

export function pool(settings, mood) {
  const m = mood || settings.mood;
  return allItems(settings).filter(
    (i) => settings.cats[i.cat] && (m === 'all' || i.cat === 'mine' || i.mood === m)
  );
}

// Picks a random item, avoiding the most recently shown ones.
export function pick(settings, recent, mood, rnd = Math.random) {
  const p = pool(settings, mood);
  if (!p.length) return null;
  const avoid = new Set(recent.slice(-Math.min(12, p.length - 1)));
  const fresh = p.filter((i) => !avoid.has(i.id));
  const list = fresh.length ? fresh : p;
  return list[Math.floor(rnd() * list.length)];
}

export function buildPayload(s, item, faved) {
  const lang = s.lang;
  const lines = [];
  if (item && s.translation && item.cat !== 'mine') {
    if (item.lang === 'fa') lines.push({ lang: 'en', text: item.en });
    else if (item.lang === 'ar') lines.push({ lang: 'fa', text: item.fa }, { lang: 'en', text: item.en });
    else if (item.lang === 'en') lines.push({ lang: 'fa', text: item.fa });
  }
  return {
    id: ID,
    lang,
    dir: lang === 'fa' ? 'rtl' : 'ltr',
    seconds: s.seconds,
    empty: !item,
    emptyText: t(lang, 'empty'),
    item: item && {
      id: item.id, text: item.text, lang: item.lang,
      who: item.who, src: item.src, url: item.url, faved: !!faved
    },
    lines,
    labels: {
      next: t(lang, 'next'), close: t(lang, 'close'),
      favAdd: t(lang, 'fav_add'), favRemove: t(lang, 'fav_remove')
    }
  };
}

export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') el.className = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, '');
    else if (v !== false && v != null) el.setAttribute(k, v);
  }
  for (const kid of kids.flat()) {
    if (kid == null || kid === false) continue;
    el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  return el;
}
