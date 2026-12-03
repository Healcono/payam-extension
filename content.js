// Payam in-page card. Never reads page content; never steals focus.
(() => {
  if (window.__payamLoaded) return;
  window.__payamLoaded = true;

  const CSS = `
    :host { all: initial; }
    .wrap { position: fixed; bottom: 20px; width: min(380px, calc(100vw - 40px)); z-index: 2147483647;
      font-family: 'Vazirmatn', Tahoma, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; }
    .card { --bg:#FBF6EC; --bd:#E6DAC3; --tx:#3A2E22; --sub:#7A6A55; --ac:#5F8A6B; --abg:#E4EEE3; --track:#E6DAC3;
      box-sizing: border-box; padding: 20px 20px 0; background: var(--bg); border: 1px solid var(--bd);
      border-radius: 18px; overflow: hidden; color: var(--tx); box-shadow: 0 10px 30px rgba(58,46,34,.18);
      opacity: 0; transform: translateY(12px); transition: opacity .7s ease, transform .8s ease; }
    @media (prefers-color-scheme: dark) {
      .card { --bg:#221E19; --bd:#40382D; --tx:#F2E8D8; --sub:#B3A58E; --ac:#9CC7A6; --abg:#2D3A30; --track:#40382D;
        box-shadow: 0 10px 30px rgba(0,0,0,.5); }
    }
    .card.in { opacity: 1; transform: none; }
    .card.out { opacity: 0; transform: translateY(6px); transition: opacity .5s ease, transform .5s ease; }
    @media (prefers-reduced-motion: reduce) { .card { transform: none; transition: opacity .3s ease; } }
    .text { margin: 0; font-size: 19px; line-height: 2; font-weight: 500; white-space: pre-line; text-align: center; }
    .text.ar { font-family: 'Amiri', 'Scheherazade New', 'Traditional Arabic', 'Noto Naskh Arabic', 'Vazirmatn', serif; font-size: 24px; line-height: 2.1; }
    .text.en { font-family: Georgia, 'Times New Roman', serif; font-size: 18px; line-height: 1.7; font-style: italic; }
    .tr { margin: 10px 0 0; font-size: 14px; line-height: 1.8; color: var(--sub); text-align: center; }
    .tr.en { font-family: Georgia, serif; }
    .src { margin: 12px 0 0; font-size: 12px; color: var(--sub); text-align: center; }
    .src a { color: inherit; }
    .btns { display: flex; align-items: center; gap: 8px; margin: 16px 0 16px; }
    button { font-family: inherit; cursor: pointer; height: 40px; border-radius: 12px; font-size: 14px; }
    button:focus-visible { outline: 2px solid var(--ac); outline-offset: 2px; }
    .next { flex: 1; border: 0; background: var(--abg); color: var(--ac); font-weight: 700; }
    .ghost { width: 44px; border: 1px solid var(--bd); background: transparent; color: var(--sub); font-size: 18px; line-height: 1; padding: 0; }
    .ghost.on { color: #C4505F; border-color: #C4505F; }
    .track { margin: 0 -20px; height: 3px; background: var(--track); }
    .fill { height: 3px; background: var(--ac); width: 100%; }
    @keyframes drain { from { width: 100%; } to { width: 0; } }
  `;

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function show(p) {
    const old = document.getElementById('payam-root');
    if (old) old.remove();
    const host = document.createElement('div');
    host.id = 'payam-root';
    const shadow = host.attachShadow({ mode: 'closed' });
    const style = document.createElement('style');
    style.textContent = CSS;
    const wrap = el('div', 'wrap');
    wrap.setAttribute('dir', p.dir);
    wrap.style[p.dir === 'rtl' ? 'left' : 'right'] = '20px';
    const card = el('div', 'card');
    card.setAttribute('role', 'status');
    card.setAttribute('aria-live', 'polite');
    const body = el('div', 'bodybox');
    const btns = el('div', 'btns');
    const track = el('div', 'track');
    track.setAttribute('aria-hidden', 'true');
    const fill = el('div', 'fill');
    track.appendChild(fill);
    card.append(body, btns, track);
    wrap.appendChild(card);
    shadow.append(style, wrap);
    (document.body || document.documentElement).appendChild(host);

    let finished = false;
    let timer = null;
    let cur = p;

    function close() {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      card.classList.remove('in');
      card.classList.add('out');
      setTimeout(() => host.remove(), 600);
    }
    function startTimer() {
      clearTimeout(timer);
      fill.style.animation = 'none';
      void fill.offsetWidth;
      fill.style.animation = 'drain ' + cur.seconds + 's linear forwards';
      timer = setTimeout(close, cur.seconds * 1000);
    }
    function pauseTimer() {
      clearTimeout(timer);
      fill.style.animation = 'none';
      fill.style.width = '100%';
    }
    function send(m, cb) {
      try { chrome.runtime.sendMessage(m, cb); } catch (e) { /* extension reloaded */ }
    }

    function render() {
      body.replaceChildren();
      btns.replaceChildren();
      const it = cur.item;
      if (cur.empty || !it) {
        body.appendChild(el('p', 'tr', cur.emptyText));
      } else {
        const t = el('p', 'text ' + (it.lang === 'ar' ? 'ar' : it.lang === 'en' ? 'en' : 'fa'), it.text);
        t.setAttribute('dir', it.lang === 'en' ? 'ltr' : 'rtl');
        if (it.lang === 'ar') t.setAttribute('lang', 'ar');
        body.appendChild(t);
        for (const l of cur.lines) {
          const tr = el('p', 'tr ' + l.lang, l.text);
          tr.setAttribute('dir', l.lang === 'en' ? 'ltr' : 'rtl');
          body.appendChild(tr);
        }
        if (it.who || it.src) {
          const s = el('p', 'src');
          s.append((it.who || '') + (it.who && it.src ? ' · ' : '') + (it.src || ''));
          body.appendChild(s);
        }
      }
      const next = el('button', 'next', cur.labels.next);
      next.type = 'button';
      const fav = el('button', 'ghost' + (it && it.faved ? ' on' : ''), it && it.faved ? '♥' : '♡');
      fav.type = 'button';
      fav.setAttribute('aria-label', it && it.faved ? cur.labels.favRemove : cur.labels.favAdd);
      const x = el('button', 'ghost', '✕');
      x.type = 'button';
      x.setAttribute('aria-label', cur.labels.close);
      btns.append(fav, next, x);
      if (!it) fav.disabled = true;
      next.addEventListener('click', () => {
        send({ type: 'next' }, (np) => {
          if (np && !finished) { cur = np; render(); startTimer(); }
        });
      });
      fav.addEventListener('click', () => {
        send({ type: 'fav', id: it.id }, (r) => {
          if (!r) return;
          it.faved = r.faved;
          fav.textContent = r.faved ? '♥' : '♡';
          fav.classList.toggle('on', r.faved);
          fav.setAttribute('aria-label', r.faved ? cur.labels.favRemove : cur.labels.favAdd);
        });
      });
      x.addEventListener('click', close);
    }

    render();
    card.addEventListener('mouseenter', pauseTimer);
    card.addEventListener('mouseleave', () => !finished && startTimer());
    card.addEventListener('focusin', pauseTimer);
    card.addEventListener('focusout', () => !finished && startTimer());
    requestAnimationFrame(() => { card.classList.add('in'); startTimer(); });
  }

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg && msg.type === 'show' && msg.payload) show(msg.payload);
  });
})();
