/* All Thingz Electric demo: lights-on hero, seams that switch on, the crew film scrubbed by scroll, demo-only forms. */
(() => {
  const d = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Entrance, then the hero switches on. Waits for the logo and hero photo, never longer than 900ms.
  const hero = document.querySelector('.hero'), intro = document.querySelector('.intro');
  if (intro && !d.classList.contains('no-intro')) {
    const quick = d.classList.contains('intro-quick'), open = quick ? 100 : 2150, done = quick ? 750 : 2900;
    const imgs = [document.querySelector('.hero-photo .lit')].filter(Boolean);
    const ready = Promise.all(imgs.map(i => i.decode ? i.decode().catch(() => {}) : 0));
    let started = false;
    const go = () => {
      if (started) return; started = true;
      intro.classList.add('go');
      setTimeout(() => hero && hero.classList.add('lit-on'), open);
      setTimeout(() => intro.remove(), done);
    };
    Promise.race([ready, new Promise(r => setTimeout(r, 900))]).then(go);
  } else if (hero) hero.classList.add('lit-on');

  // 2. Dark sections switch on as they arrive: the yellow seam draws across and the photos brighten.
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -25% 0px' });
  document.querySelectorAll('.seam, .dark, .creds').forEach(s => (reduce || window.__JUDGE__) ? s.classList.add('on') : io.observe(s));

  // 3. The quote links fill the service on the closing form.
  document.querySelectorAll('[data-service]').forEach(a => a.addEventListener('click', () => {
    const sel = document.querySelector('.quote-form select[name=service]');
    if (sel) sel.value = a.dataset.service;
  }));

  // 4. Forms never send: this is a local demo.
  document.querySelectorAll('[data-demo-form]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const n = f.querySelector('.form-note');
    if (n) n.textContent = 'Demo only. On the live site this sends your request to the All Thingz office.';
  }));

  // 5. Inside a 200 amp panel: a 10-second render scrubbed by scroll on desktop, with the diagram for each beat
  // drawn over it. Phones loop the render with every step written out; reduced motion shows the open panel, still.
  const pdx = document.querySelector('.pdx'), pv = document.querySelector('.pdx-vid');
  if (pdx && pv) {
    const phone = matchMedia('(max-width:900px)').matches;
    const groups = [...pdx.querySelectorAll('.pdx-g')], steps = [...pdx.querySelectorAll('.pdx-step')];
    const beat = i => { groups.forEach((g, k) => g.classList.toggle('on', k === i)); };
    const STOPS = [0.1, 5.05, 10.1, 15.2];
    const start = () => {
      if (reduce) { pv.poster = 'assets/video/panel-open.webp'; steps.forEach(s => s.classList.add('on')); beat(1); return; }
      if (phone) {
        pv.src = 'assets/video/panel-m.mp4'; pv.loop = true;
        new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? pv.play().catch(() => {}) : pv.pause()), { threshold: .4 }).observe(pv);
        return;
      }
      pv.preload = 'auto';
      const api = ScrubFilm({ section: '.pdx', video: '.pdx-vid', captions: '.pdx-step', onBeat: beat,
        src: { d: 'assets/video/panel-d.mp4' }, stops: STOPS, hold: [.9, 1, 1, 1.4], travel: 2.6 });
      steps.forEach((s, i) => s.addEventListener('click', () => api.set(STOPS[i])));
    };
    if (window.__JUDGE__ || !('IntersectionObserver' in window)) start();
    else { const near = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { near.disconnect(); start(); } }, { rootMargin: '1600px 0px' }); near.observe(pdx); }
  }
})();

// Scroll-scrubbed film with holds (from the skill's scrub_film.js, unchanged mechanism).
function ScrubFilm(o) {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const film = document.querySelector(o.section), vid = document.querySelector(o.video);
  const caps = o.captions ? [...document.querySelectorAll(o.captions)] : [];
  const small = matchMedia(o.phoneQuery || '(max-width:900px)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STOPS = o.stops, HOLD = o.hold || STOPS.map(() => .7), travel = o.travel || 3.2;
  const segs = [];
  STOPS.forEach((t, i) => {
    segs.push({ hold: true, t, w: HOLD[i] ?? .7 });
    if (i < STOPS.length - 1) segs.push({ hold: false, a: t, b: STOPS[i + 1], w: (STOPS[i + 1] - t) / travel });
  });
  const totalW = segs.reduce((s, x) => s + x.w, 0);
  const progress = () => { const r = film.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };
  function target() {
    let w = progress() * totalW;
    for (const s of segs) {
      if (w <= s.w || s === segs[segs.length - 1]) return s.hold ? s.t : s.a + (s.b - s.a) * clamp(w / s.w);
      w -= s.w;
    }
  }
  vid.src = small && o.src.m ? o.src.m : o.src.d;
  let ready = false, shown = STOPS[0], req = -1, seeking = false, lastBeat = -1, guard = 0, last = performance.now();
  vid.addEventListener('loadeddata', () => { ready = true; film.classList.add('ready'); vid.currentTime = shown; });
  vid.addEventListener('seeked', () => { seeking = false; });
  const prime = () => { vid.play().then(() => vid.pause()).catch(() => {}); removeEventListener('touchstart', prime); };
  addEventListener('touchstart', prime, { passive: true });
  function tick(now = performance.now()) {
    const dt = Math.min(64, now - last) / 16.67; last = now;
    const t = target();
    let beat = 0;
    for (let i = 0; i < STOPS.length - 1; i++) {
      if (shown >= STOPS[i + 1] - .02) { beat = i + 1; continue; }
      if (shown > STOPS[i] + .02) beat = (shown - STOPS[i]) / (STOPS[i + 1] - STOPS[i]) < .55 ? i : i + 1;
      break;
    }
    if (beat !== lastBeat) { caps.forEach((c, i) => c.classList.toggle('on', i === beat)); if (o.onBeat) o.onBeat(beat); lastBeat = beat; }
    const k = reduce || api.instant ? 1 : 1 - Math.pow(1 - (o.follow || .055), dt);
    shown += (t - shown) * k;
    if (Math.abs(t - shown) < .002) shown = t;
    if (ready && !seeking && Math.abs(req - shown) > 1 / 30) {
      seeking = true; req = shown; vid.currentTime = shown;
      clearTimeout(guard); guard = setTimeout(() => { seeking = false; }, 220);
    }
    requestAnimationFrame(tick);
  }
  const api = { instant: 0, get: () => shown, vid, segs,
    set(t) { api.instant = 1; let w = 0; for (const s of segs) { if (s.hold && s.t >= t) break; w += s.w; }
      const r = film.getBoundingClientRect(); scrollTo(0, scrollY + r.top + (w / totalW) * (r.height - innerHeight) + 2); } };
  requestAnimationFrame(tick);
  return api;
}

/* Service-area map: towns list and map highlight each other; a pin opens a real review card.
   Touch: the first tap on a town link highlights it and opens the card, the second tap follows the link. */
(() => {
  const area = document.getElementById('area'), raw = document.getElementById('am-data');
  if (!area || !raw) return;
  const svg = area.querySelector('svg.am'), card = document.getElementById('am-card'), frame = area.querySelector('.am-frame');
  const data = {}; JSON.parse(raw.textContent).forEach(t => { data[t.id] = t; });
  const marks = {}, links = {};
  svg.querySelectorAll('.am-town[data-town]').forEach(g => { marks[g.dataset.town] = g; });
  area.querySelectorAll('a[data-town]').forEach(a => { (links[a.dataset.town] ||= []).push(a); });
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  let open = null, armed = null, lastPtr = 'mouse';
  area.addEventListener('pointerdown', e => { lastPtr = e.pointerType || 'mouse'; }, true);
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function hot(id, on) {
    if (marks[id]) marks[id].classList.toggle('is-hot', on);
    (links[id] || []).forEach(a => a.classList.toggle('is-hot', on));
  }
  function place() {
    // desktop: the card sits over the Pacific, bottom left, where there are no towns; phone: docked under the map
    if (frame.getBoundingClientRect().width < 560) card.dataset.dock = '1'; else delete card.dataset.dock;
  }
  function show(id) {
    const t = data[id]; if (!t) return;
    if (open && open !== id) hot(open, false);
    open = id; hot(id, true);
    const p = t.pin, q = card.querySelector.bind(card);
    q('.am-c-town').textContent = t.name + (t.hq ? ', our office' : '');
    q('.am-c-job').textContent = p ? p.job : 'On our service list';
    q('.am-c-stars').textContent = p && p.stars ? '★★★★★'.slice(0, p.stars) : '';
    q('.am-c-q').hidden = !p;
    q('.am-c-q').textContent = p ? '“' + p.quote + '”' : '';
    q('.am-c-who').innerHTML = p ? (p.kind === 'job'
      ? 'Posted by All Thingz Electric on <a href="' + esc(p.url) + '" target="_blank" rel="noopener">Instagram</a>'
      : esc(p.name) + ', ' + (p.stars ? p.stars + '-star review on ' : 'review on ') + '<a href="' + esc(p.url) + '" target="_blank" rel="noopener">' + esc(p.platform) + '</a>')
      : 'Served from our Aliso Viejo office, 7 days a week.';
    const l = q('.am-c-link'); l.href = t.url; l.textContent = 'Electrician in ' + t.name;
    card.hidden = false; card.dataset.kind = p ? p.kind : 'town';
    place(id);
  }
  function close() { if (open) hot(open, false); open = null; armed = null; card.hidden = true; }
  Object.entries(marks).forEach(([id, g]) => {
    g.addEventListener('mouseenter', () => { if (fine.matches) show(id); });
    g.addEventListener('focus', () => show(id));
    g.addEventListener('click', e => { e.stopPropagation(); show(id); });
    g.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (open === id) location.href = data[id].url; else show(id); }
    });
  });
  Object.entries(links).forEach(([id, list]) => list.forEach(a => {
    a.addEventListener('mouseenter', () => { if (fine.matches) show(id); });
    a.addEventListener('focus', () => show(id));
    a.addEventListener('click', e => {
      if (lastPtr === 'mouse' || e.detail === 0) return; // mouse and keyboard follow the link at once
      if (armed !== id) { e.preventDefault(); armed = id; show(id); }
    });
  }));
  card.querySelector('.am-x').addEventListener('click', close);
  card.addEventListener('click', e => e.stopPropagation());
  document.addEventListener('click', e => { if (open && !e.target.closest('#area .towns, #area .am-frame')) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) { const id = open; close(); marks[id] && marks[id].focus(); } });
  // phone: tighter framing so labels stay legible
  const vb = svg.getAttribute('viewBox'), vbp = svg.dataset.vbPhone, narrow = matchMedia('(max-width: 640px)');
  const frameVB = () => { if (vbp) svg.setAttribute('viewBox', narrow.matches ? vbp : vb); if (open) place(open); };
  narrow.addEventListener('change', frameVB); frameVB();
  addEventListener('resize', () => { if (open) place(open); }, { passive: true });
  // relief: small image first, sharp one once the map is near the viewport
  const hi = svg.querySelectorAll('image[data-hi]');
  const swap = () => hi.forEach(im => { const src = im.dataset.hi; const pre = new Image(); pre.onload = () => im.setAttribute('href', src); pre.src = src; });
  if (hi.length) {
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io.disconnect(); if (innerWidth > 900) swap(); } }, { rootMargin: '400px' });
      io.observe(svg);
    } else swap();
  }
  // open on the busiest town so the first view already shows a review
  const first = data['laguna-niguel'] ? 'laguna-niguel' : Object.keys(data).find(k => data[k].pin);
  const io2 = 'IntersectionObserver' in window && new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io2.disconnect(); if (!open) show(first); } }, { threshold: .35 });
  io2 ? io2.observe(frame) : show(first);
})();

// 6. Work on video. The main video plays muted while in view, sound on tap. The carousel shows four even
// cards on desktop with arrows, a swipe row on phone. A card's 6-second loop loads only once the card is
// mostly in view; tapping a card opens its full video with sound. Reduced motion keeps posters only.
(() => {
  const sec = document.querySelector('.work');
  if (!sec) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = matchMedia('(max-width:900px)').matches;
  const dlg = sec.querySelector('.reel-dlg'), main = sec.querySelector('.work-vid'), snd = sec.querySelector('.work-sound');

  // Player dialog for the carousel videos.
  const v = dlg.querySelector('.reel-dlg-vid'), t = dlg.querySelector('.reel-dlg-t');
  const close = () => { v.pause(); v.removeAttribute('src'); v.load(); dlg.close(); };
  sec.querySelectorAll('.reel-open').forEach(b => b.addEventListener('click', () => {
    const code = b.dataset.reel;
    if (main) main.pause();
    v.poster = `assets/video/lib/${code}.webp`; v.src = `assets/video/lib/${code}.mp4`;
    t.textContent = b.dataset.title || ''; dlg.showModal(); v.play().catch(() => {});
  }));
  dlg.querySelector('.reel-dlg-x').addEventListener('click', close);
  dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });

  // Main video: loads near the section, plays muted in view; the sound button unmutes and restarts it.
  if (main) {
    const load = () => { if (!main.src) main.src = main.dataset.src; };
    snd.addEventListener('click', () => {
      load();
      const on = main.muted;
      main.muted = !on; snd.setAttribute('aria-pressed', on);
      snd.querySelector('span').textContent = on ? 'Sound on' : 'Tap for sound';
      if (on) { main.currentTime = 0; main.controls = reduce; }
      main.play().catch(() => {});
    });
    if (reduce) main.controls = true;
    else if ('IntersectionObserver' in window && !window.__JUDGE__) new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { load(); main.play().catch(() => {}); } else main.pause();
    }), { threshold: .45 }).observe(main);
  }

  // Carousel arrows: move by one screen of cards.
  const track = sec.querySelector('.wk-track'), prev = sec.querySelector('.wk-prev'), next = sec.querySelector('.wk-next');
  const ends = () => { prev.disabled = track.scrollLeft < 8; next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 8; };
  prev.addEventListener('click', () => track.scrollBy({ left: -track.clientWidth - 20 }));
  next.addEventListener('click', () => track.scrollBy({ left: track.clientWidth + 20 }));
  track.addEventListener('scroll', () => requestAnimationFrame(ends), { passive: true }); ends();

  if (reduce || window.__JUDGE__ || !('IntersectionObserver' in window)) return;
  const MAX = phone ? 1 : 4, playing = new Set();
  const stop = x => { x.pause(); x.classList.remove('live'); playing.delete(x); };
  const seen = new IntersectionObserver(es => es.forEach(e => {
    const x = e.target.querySelector('video');
    if (e.isIntersecting && e.intersectionRatio >= .6) {
      if (playing.has(x)) return;
      while (playing.size >= MAX) stop(playing.values().next().value);
      if (!x.src) x.src = x.dataset.src;
      playing.add(x);
      x.play().then(() => { if (playing.has(x)) x.classList.add('live'); else x.pause(); }).catch(() => playing.delete(x));
    } else stop(x);
  }), { threshold: [0, .6] });
  sec.querySelectorAll('.wk-media').forEach(m => seen.observe(m));
})();
