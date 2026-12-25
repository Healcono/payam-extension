import { ID, getSettings, getState, saveState, getFavs, saveFavs, buildPayload, pick } from './shared.js';

const ICON = 'icons/icon-128.png';
// Firefox has no buttons on notifications; there, clicking the notification itself answers it.
const FIREFOX = navigator.userAgent.includes('Firefox/');

async function scheduleAll() {
  const s = await getSettings();
  await chrome.alarms.clear('r:' + ID);
  if (!s.enabled) { await chrome.alarms.clear('s:' + ID); return; }
  await chrome.alarms.create('r:' + ID, { delayInMinutes: s.interval, periodInMinutes: s.interval });
}
async function ensureAlarms() {
  const s = await getSettings();
  if (!s.enabled) return;
  if (await chrome.alarms.get('r:' + ID)) return;
  await chrome.alarms.create('r:' + ID, { delayInMinutes: s.interval, periodInMinutes: s.interval });
}

const minutesOf = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
function inWorkHours(s, now) {
  if (!s.days.includes(now.getDay())) return false;
  const cur = now.getHours() * 60 + now.getMinutes();
  const from = minutesOf(s.workStart), to = minutesOf(s.workEnd);
  // An end before the start means a night shift that runs past midnight.
  return from <= to ? cur >= from && cur <= to : cur >= from || cur <= to;
}

async function maybeShow() {
  const s = await getSettings();
  if (!s.enabled) return;
  const st = await getState();
  if (st.pausedUntil > Date.now()) return;
  if (!inWorkHours(s, new Date())) return;
  if ((await chrome.idle.queryState(120)) !== 'active') return;
  try {
    const w = await chrome.windows.getLastFocused();
    if (w && w.state === 'fullscreen') { await chrome.alarms.create('s:' + ID, { delayInMinutes: 5 }); return; }
  } catch (e) { /* ignore */ }
  await deliver(s);
}

// Picks a message, remembers it so it does not come back soon, returns its payload.
async function nextPayload(s, mood) {
  const st = await getState();
  const item = pick(s, st.recent, mood);
  if (item) {
    st.recent = [...st.recent, item.id].slice(-30);
    st.current = item.id;
    await saveState(st);
  }
  const favs = await getFavs();
  return buildPayload(s, item, item && favs.includes(item.id));
}

async function deliver(settings) {
  const s = settings || (await getSettings());
  const payload = await nextPayload(s);
  if (payload.empty) return;
  try {
    const tabs = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
    const tab = tabs[0];
    if (tab && tab.id != null && /^https?:/i.test(tab.url || '')) {
      await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content.js'] });
      await chrome.tabs.sendMessage(tab.id, { type: 'show', payload });
      return;
    }
  } catch (e) { /* fall through to a system notification */ }
  const lines = payload.item.text.split('\n').join(' / ');
  chrome.notifications.create('n:' + ID + ':' + Date.now(), {
    type: 'basic', iconUrl: ICON, title: s.lang === 'fa' ? 'پیام' : 'Payam',
    message: payload.item.who ? lines + '\n— ' + payload.item.who : lines,
    ...(FIREFOX ? {} : { buttons: [{ title: payload.labels.next }] })
  });
}

async function toggleFav(id) {
  const favs = await getFavs();
  const i = favs.indexOf(id);
  if (i >= 0) favs.splice(i, 1); else favs.push(id);
  await saveFavs(favs);
  return i < 0;
}

chrome.alarms.onAlarm.addListener(async (alarm) => {
  const [, id] = alarm.name.split(':');
  if (id === ID) await maybeShow();
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  (async () => {
    if (msg.type === 'next') {
      const s = await getSettings();
      sendResponse(await nextPayload(s, msg.mood));
      return;
    }
    if (msg.type === 'fav') sendResponse({ faved: await toggleFav(msg.id) });
    else if (msg.type === 'test') { await deliver(); sendResponse({ ok: true }); }
    else if (msg.type === 'pause') {
      const st = await getState();
      st.pausedUntil = msg.until || 0;
      await saveState(st);
      sendResponse({ ok: true });
    } else sendResponse({ ok: true });
  })();
  return true;
});

chrome.notifications.onButtonClicked?.addListener(async (nid) => {
  chrome.notifications.clear(nid);
  await deliver();
});

if (FIREFOX) chrome.notifications.onClicked.addListener(async (nid) => {
  chrome.notifications.clear(nid);
  await deliver();
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local' || !changes.settings) return;
  // Restart the timer only when the timing itself changed, not for language, sound and so on.
  const timing = (s) => s ? s.enabled + '/' + s.interval : '';
  if (timing(changes.settings.oldValue) !== timing(changes.settings.newValue)) scheduleAll();
});
chrome.runtime.onInstalled.addListener(async (details) => {
  await scheduleAll();
  if (details.reason === 'install') chrome.runtime.openOptionsPage();
});
chrome.runtime.onStartup.addListener(() => { ensureAlarms(); });
ensureAlarms();
