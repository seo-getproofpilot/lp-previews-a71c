/* v3 page script, beside Matthew's site.js (unchanged: entrance, lights-on hero, seams that draw on).
   Adds: headline variants by ?s=, the two-step call-back form, item reveals, the job clip playing in view. */
(function(){
  var p = new URLSearchParams(location.search);
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. One variant per Google Ads ad group. The H1, the line under it, the preselected answer and the
        first review card all match the search. */
  var VARIANTS = {
    'evaluation': { h1:'Know Where Your Home Stands After One <span class="hl">$79 Electrical System Evaluation</span>',
      sub:'A licensed electrician diagnoses what you called about, then checks the rest of your Mission Viejo home on our 99-point card, from the panel to the smoke detectors.',
      need:'Full home evaluation', lead:'pamela' },
    'breaker-tripping': { h1:'Breaker Keeps Tripping? <span class="hl">Have It Diagnosed for $79</span>',
      sub:'A licensed electrician tracks down why it trips, then runs our $79 electrical system evaluation on the rest of your home.',
      need:'Breaker keeps tripping', lead:'romel' },
    'old-panel': { h1:'Original Panel? Find Out If It Has Years Left, <span class="hl">for $79</span>',
      sub:'You may not need a new panel for another 10 to 15 years. Our $79 electrical system evaluation checks the panel and the rest of your home, and we tell you straight.',
      need:'Full home evaluation', lead:'annie' }
  };
  VARIANTS['panel-check'] = VARIANTS.evaluation; /* old ad links keep working */
  var key = p.get('s'); if (!VARIANTS[key]) key = 'evaluation';
  var v = VARIANTS[key];
  document.querySelector('[data-v="h1"]').innerHTML = v.h1;
  document.querySelector('[data-v="sub"]').textContent = v.sub;
  var radio = document.querySelector('input[name="need"][value="' + v.need + '"]'); if (radio) radio.checked = true;
  var grid = document.querySelector('.rev-grid'), first = grid && grid.querySelector('[data-rev="' + v.lead + '"]');
  if (first) grid.insertBefore(first, grid.firstChild);

  /* 2. Items rise in as they arrive, staggered within each list */
  var items = document.querySelectorAll('[data-item], .problem-photo');
  document.querySelectorAll('.promises, .steps, .rev-grid').forEach(function(list){
    [].forEach.call(list.children, function(li, i){ li.style.setProperty('--d', i % 3); });
  });
  if (still || !('IntersectionObserver' in window)) items.forEach(function(e){ e.classList.add('in'); });
  else {
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    items.forEach(function(e){ io.observe(e); });
  }

  /* 3. The job clip (a real 6-second ATE loop) loads near view and plays muted while on screen. Reduced motion keeps the poster. */
  var clip = document.querySelector('.clip-vid');
  if (clip && !still && 'IntersectionObserver' in window) {
    new IntersectionObserver(function(es){ es.forEach(function(e){
      if (e.isIntersecting) { if (!clip.src) clip.src = clip.dataset.src; clip.play().catch(function(){}); } else clip.pause();
    }); }, { threshold: 0.35 }).observe(clip);
  }

  /* 4. Two-step call-back form */
  var form = document.getElementById('leadForm'), book = document.getElementById('book');
  var el = form.elements, bars = form.querySelectorAll('.prog i');
  var picked = form.querySelector('.picked'), pickedTxt = form.querySelector('[data-picked]'), sub = form.querySelector('[data-step-sub]');
  var err = form.querySelector('.form-err');
  el['variant'].value = key;
  ['utm_source','utm_medium','utm_campaign','utm_term','gclid'].forEach(function(k){ if (p.get(k)) el[k].value = p.get(k); });

  function toStep2(){
    var r = form.querySelector('input[name="need"]:checked'); if (!r) return;
    pickedTxt.textContent = r.value; picked.hidden = false;
    book.classList.add('on2'); bars[1].classList.add('on');
    sub.textContent = 'Where should we call you?';
    setTimeout(function(){ el['name'].focus({ preventScroll: true }); }, 50);
  }
  function toStep1(){
    book.classList.remove('on2'); bars[1].classList.remove('on');
    sub.textContent = "Tap what's going on. We call you back to set a time.";
    var r = form.querySelector('input[name="need"]:checked'); if (r) r.focus();
  }
  /* A tap on a tile moves on. Arrow keys only change the choice; Enter or Space moves on.
     (Label clicks reach the radio too, so arrow presses are timed out instead of reading event.detail.) */
  var arrowAt = 0;
  form.querySelectorAll('.chip input').forEach(function(inp){
    inp.addEventListener('keydown', function(e){
      if (/Arrow/.test(e.key)) arrowAt = Date.now();
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inp.checked = true; toStep2(); }
    });
    inp.addEventListener('click', function(){ if (Date.now() - arrowAt > 150) setTimeout(toStep2, 160); });
  });
  form.querySelector('[data-change]').addEventListener('click', toStep1);

  /* "Have us call you" in the close scrolls up to the form and opens it */
  document.querySelectorAll('a[href="#book"]').forEach(function(a){ a.addEventListener('click', function(e){
    e.preventDefault(); book.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
  }); });

  /* 12/7: leads go to TrackPilot's leads-webhook as ATE's panel funnel, the same path panelprosoc.com uses.
     TrackPilot emails contact@allthingzelectric.com (and Matthew) and adds the contact to ATE's GoHighLevel
     for the speed-to-lead workflow. Test leads (?test=1 on the page URL, a "TEST" name or an @example.com
     email) are logged by TrackPilot and never delivered. The endpoint sends no CORS header, so the post is
     text/plain no-cors (a simple request) and the reply can't be read: a network failure shows the call line. */
  form.addEventListener('submit', function(e){
    e.preventDefault(); err.textContent = '';
    if (!book.classList.contains('on2')) { toStep2(); return; }
    var name = el['name'], phone = el['phone'], zip = el['zip'], bad = null;
    [name, phone, zip].forEach(function(i){ i.removeAttribute('aria-invalid'); });
    if (!name.value.trim()) bad = [name, 'Add your name so we know who to ask for.'];
    else if (phone.value.replace(/\D/g, '').length < 10) bad = [phone, 'Add a 10-digit phone number.'];
    else if (!/^\d{5}$/.test(zip.value.trim())) bad = [zip, 'Add your 5-digit ZIP.'];
    if (bad) { bad[0].setAttribute('aria-invalid', 'true'); bad[0].focus(); err.textContent = bad[1]; return; }

    var f = {}; new FormData(form).forEach(function(val, k){ f[k] = val; });
    var parts = f.name.trim().split(/\s+/);
    var payload = {
      first_name: parts[0], last_name: parts.slice(1).join(' '),
      phone: f.phone, zip: f.zip, service: f.need || '',
      notes: '$79 electrical system evaluation request. Issue: ' + (f.need || 'not picked') + '. ZIP ' + f.zip + '. Wants a call back to set a time.',
      lead_stage: '$79 electrical system evaluation, call back to book', offer: f.offer, variant: f.variant || 'default',
      utm_source: f.utm_source, utm_medium: f.utm_medium, utm_campaign: f.utm_campaign, utm_term: f.utm_term, gclid: f.gclid,
      funnel: 'panel_health_check', page_url: location.href, source_url: location.href
    };
    if (/[?&]test=1(&|$)/.test(location.search)) payload.test = true;
    var endpoint = form.getAttribute('action') || '';
    var btn = form.querySelector('button[type=submit]'); btn.disabled = true;
    var fail = function(){ btn.disabled = false; err.innerHTML = 'That did not go through. Please call <a href="tel:+19497992034" class="callrail-swap">(949) 799-2034</a>.'; };
    if (!/^https:\/\//.test(endpoint)) { fail(); return; }
    try {
      fetch(endpoint, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify(payload) })
        .then(function(){ book.classList.add('done'); }, fail);
    } catch (x) { fail(); }
  });
})();

/* Panel swap clip: same load-near-view and play-while-visible as the job clip */
(function(){var v=document.querySelector('.swap-vid');if(!v)return;
var still=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if(still||!('IntersectionObserver' in window))return;
new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){if(!v.src)v.src=v.dataset.src;v.play().catch(function(){});}else v.pause();});},{threshold:0.35}).observe(v);})();
