/* ATE $79 page: headline variants (?s=), reviews, two-step call-back form, scroll reveals,
   counters, hero parallax, ticker. Vanilla JS, no libraries. Respects prefers-reduced-motion. */
(function(){
  var p = new URLSearchParams(location.search);
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Variants: one per Google Ads ad group ---------- */
  var REVIEWS = {
    pamela: {text:"After checking our outside electrical panel, he advised us due to the age of the panel, 34 years, it is a good idea to replace it before anything serious occurs.", who:"Pamela Sanchez", when:"Google review, November 2026"},
    annie:  {text:"I originally called for a panel upgrade estimate, and he quickly identified a serious safety issue with my 1970s panel.", who:"Annie J", when:"Google review, March 2025"},
    romel:  {text:"Power stopped. 2 circuit breakers faulty and replaced. Reed was prompt, professional, and effective.", who:"Romel Posada", when:"Google review, August 2026"}
  };
  var VARIANTS = {
    'panel-check': { h1:'A <span class="hl">$79 panel check</span> for Mission Viejo homes',
      sub:"A licensed electrician works through our 99-point card and tells you what's fine and what isn't.",
      need:'Panel check, older home', lead:'pamela', side:['annie','romel'] },
    'breaker-tripping': { h1:'Breaker tripping? <span class="hl">Find the cause for $79</span>',
      sub:'A licensed electrician tracks down why it trips and tells you if a smaller repair will fix it.',
      need:'Breaker keeps tripping', lead:'romel', side:['pamela','annie'] },
    'old-panel': { h1:'Original panel? <span class="hl">Have it checked for $79</span>',
      sub:'You may not need a new panel for another 10 to 15 years. A licensed electrician will tell you straight.',
      need:'Panel check, older home', lead:'annie', side:['pamela','romel'] }
  };
  var key = p.get('s'); if (!VARIANTS[key]) key = 'panel-check';
  var v = VARIANTS[key];
  document.querySelector('[data-v="h1"]').innerHTML = v.h1;
  document.querySelector('[data-v="sub"]').textContent = v.sub;
  var radio = document.querySelector('input[name="need"][value="'+v.need+'"]'); if (radio) radio.checked = true;

  function stars(){ return '<span class="stars" aria-label="5 out of 5 stars">★★★★★</span>'; }
  function quote(r, big, i){
    var f = document.createElement('figure'); f.className = 'quote rv ' + (big ? 'big' : 'sm'); f.style.setProperty('--i', i);
    f.innerHTML = stars() + '<blockquote></blockquote><figcaption><b></b>, <span></span></figcaption>';
    f.querySelector('blockquote').textContent = '“' + r.text + '”';
    f.querySelector('b').textContent = r.who; f.querySelector('figcaption span').textContent = r.when;
    return f;
  }
  var lead = document.querySelector('[data-rev="lead"]'), side = document.querySelector('[data-rev="side"]');
  lead.replaceWith(quote(REVIEWS[v.lead], true, 0));
  v.side.forEach(function(k, i){ side.appendChild(quote(REVIEWS[k], false, i + 1)); });

  /* ---------- Ticker: duplicate the list once so the loop is seamless ---------- */
  var tick = document.querySelector('.ticker ul');
  if (tick) tick.innerHTML += tick.innerHTML.replace(/<li>/g, '<li aria-hidden="true">');

  /* ---------- Counters: count up once when they come into view ---------- */
  function count(el){
    var to = +el.getAttribute('data-count'), t0 = null, dur = 1100;
    if (still) { el.textContent = to; return; }
    function step(t){ if (!t0) t0 = t; var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(to * e); if (k < 1) requestAnimationFrame(step); }
    el.textContent = '0'; requestAnimationFrame(step);
  }

  /* ---------- Scroll reveals ---------- */
  var items = document.querySelectorAll('.rv');
  if (!('IntersectionObserver' in window) || still) {
    items.forEach(function(e){ e.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        en.target.querySelectorAll('[data-count]').forEach(count);
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(function(e){ io.observe(e); });
  }

  /* ---------- Hero parallax (desktop, pointer devices only) ---------- */
  var bg = document.querySelector('[data-parallax]');
  if (bg && !still && window.matchMedia('(min-width: 900px) and (hover: hover)').matches) {
    var ticking = false;
    window.addEventListener('scroll', function(){
      if (ticking) return; ticking = true;
      requestAnimationFrame(function(){ var y = Math.min(window.scrollY, 900); bg.style.transform = 'translate3d(0,' + (y * 0.18) + 'px,0)'; ticking = false; });
    }, { passive: true });
  }

  /* ---------- Two-step call-back form ---------- */
  var form = document.getElementById('leadForm'), book = document.getElementById('book');
  var el = form.elements, bars = form.querySelectorAll('.prog i');
  var picked = form.querySelector('.picked'), pickedTxt = form.querySelector('[data-picked]'), sub = form.querySelector('[data-step-sub]');
  el['variant'].value = key;
  ['utm_source','utm_medium','utm_campaign','utm_term','gclid'].forEach(function(k){ if (p.get(k)) el[k].value = p.get(k); });

  function toStep2(){
    var r = form.querySelector('input[name="need"]:checked'); if (!r) return;
    pickedTxt.textContent = r.value; picked.hidden = false;
    book.classList.remove('back'); book.classList.add('s2'); bars[1].classList.add('on');
    sub.textContent = 'Where should we call you?';
    setTimeout(function(){ el['name'].focus({ preventScroll: true }); }, 50);
  }
  function toStep1(){
    book.classList.remove('s2'); book.classList.add('back'); bars[1].classList.remove('on');
    sub.textContent = "Tap what's going on. We call back to set a time.";
    var r = form.querySelector('input[name="need"]:checked'); if (r) r.focus();
  }
  /* Tapping a tile moves on; arrow keys only change the choice, Enter or Space moves on */
  var arrowAt = 0;
  form.querySelectorAll('.chip input').forEach(function(inp){
    inp.addEventListener('keydown', function(e){ if (/Arrow/.test(e.key)) arrowAt = Date.now(); });
    inp.addEventListener('click', function(){ if (Date.now() - arrowAt > 150) setTimeout(toStep2, 160); });
    inp.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inp.checked = true; toStep2(); } });
  });
  form.querySelector('[data-change]').addEventListener('click', toStep1);

  var PROD_HOST = 'allthingzelectric.com', err = document.getElementById('fErr');
  form.addEventListener('submit', function(e){
    e.preventDefault(); err.textContent = '';
    if (!book.classList.contains('s2')) { toStep2(); return; }
    var name = el['name'], phone = el['phone'], zip = el['zip'], bad = null;
    [name, phone, zip].forEach(function(i){ i.removeAttribute('aria-invalid'); });
    if (!name.value.trim()) bad = [name, 'Add your name so we know who to ask for.'];
    else if (phone.value.replace(/\D/g,'').length < 10) bad = [phone, 'Add a 10-digit phone number.'];
    else if (!/^\d{5}$/.test(zip.value.trim())) bad = [zip, 'Add your 5-digit ZIP.'];
    if (bad){ bad[0].setAttribute('aria-invalid','true'); bad[0].focus(); err.textContent = bad[1]; return; }

    var data = {}; new FormData(form).forEach(function(val, k){ data[k] = val; });
    data.test = location.hostname.indexOf(PROD_HOST) === -1;
    var done = function(){ book.classList.add('done'); };
    var endpoint = form.getAttribute('action') || '';
    if (/todo/i.test(endpoint)) { console.info('[preview] lead not sent, endpoint is a TODO placeholder', data); done(); return; }
    fetch(endpoint, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(data) })
      .then(function(r){ if (!r.ok) throw 0; done(); })
      .catch(function(){ err.textContent = 'That did not go through. Please call (949) 799-2034.'; });
  });
})();
