/* v3 page script, beside Matthew's site.js (unchanged: entrance, lights-on hero, seams that draw on).
   v4 (12/14 preview): headline variants by ?s=, item reveals, the job clip, and the one-tap quiz that ends on Housecall Pro online booking. */
(function(){
  var p = new URLSearchParams(location.search);
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. One variant per Google Ads ad group. The H1, the line under it, the preselected answer and the
        first review card all match the search. */
  var VARIANTS = {
    'evaluation': { h1:'Find the Cause of Your Electrical Problem With One <span class="hl">$79 Troubleshooting Visit</span>',
      sub:'A licensed electrician comes to your Mission Viejo home and finds out why the breaker, outlet or light is acting up.', lead:'pamela' },
    'breaker-tripping': { h1:'Breaker Keeps Tripping? <span class="hl">Have It Diagnosed for $79</span>',
      sub:'A licensed electrician tracks down why it trips and gives you clear repair options, priced in writing. The $79 goes toward the repair you approve.', lead:'romel' },
    'old-panel': { h1:'Original Panel? Find Out If It Has Years Left, <span class="hl">for $79</span>',
      sub:'You may not need a new panel for another 10 to 15 years. On a $79 troubleshooting visit our tech looks at your panel and tells you straight.', lead:'annie' }
  };
  VARIANTS['panel-check'] = VARIANTS.troubleshooting = VARIANTS.evaluation; /* old ad links keep working; ?s=troubleshooting works too */
  var key = p.get('s'); if (!VARIANTS[key]) key = 'evaluation';
  var v = VARIANTS[key];
  document.querySelector('[data-v="h1"]').innerHTML = v.h1;
  document.querySelector('[data-v="sub"]').textContent = v.sub;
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


  /* 4. The quiz: one tap per screen. Answers stay in the page. Nothing is posted anywhere yet
        (no TrackPilot, no GoHighLevel, no webhook). That wiring is the open piece. */
  /* Service ZIPs: every Orange County ZIP (146, GeoNames US postal file, county = Orange), because his Housecall Pro
     booking says anywhere in Orange County. Anthony can cut any of these. */
  var ZIPS = {"90620":"Buena Park","90621":"Buena Park","90622":"Buena Park","90623":"La Palma","90624":"Buena Park","90630":"Cypress","90631":"La Habra","90632":"La Habra","90633":"La Habra","90680":"Stanton","90720":"Los Alamitos","90721":"Los Alamitos","90740":"Seal Beach","90742":"Sunset Beach","90743":"Surfside","92602":"Irvine","92603":"Irvine","92604":"Irvine","92605":"Huntington Beach","92606":"Irvine","92607":"Laguna Niguel","92609":"El Toro","92610":"Foothill Ranch","92612":"Irvine","92614":"Irvine","92615":"Huntington Beach","92616":"Irvine","92617":"Irvine","92618":"Irvine","92619":"Irvine","92620":"Irvine","92623":"Irvine","92624":"Capistrano Beach","92625":"Corona Del Mar","92626":"Costa Mesa","92627":"Costa Mesa","92628":"Costa Mesa","92629":"Dana Point","92630":"Lake Forest","92637":"Laguna Woods","92646":"Huntington Beach","92647":"Huntington Beach","92648":"Huntington Beach","92649":"Huntington Beach","92650":"East Irvine","92651":"Laguna Beach","92652":"Laguna Beach","92653":"Laguna Hills","92654":"Laguna Hills","92655":"Midway City","92656":"Aliso Viejo","92657":"Newport Coast","92658":"Newport Beach","92659":"Newport Beach","92660":"Newport Beach","92661":"Newport Beach","92662":"Newport Beach","92663":"Newport Beach","92672":"San Clemente","92673":"San Clemente","92674":"San Clemente","92675":"San Juan Capistrano","92676":"Silverado","92677":"Laguna Niguel","92678":"Trabuco Canyon","92679":"Trabuco Canyon","92683":"Westminster","92684":"Westminster","92685":"Westminster","92688":"Rancho Santa Margarita","92690":"Mission Viejo","92691":"Mission Viejo","92692":"Mission Viejo","92693":"San Juan Capistrano","92694":"Ladera Ranch","92697":"Irvine","92698":"Aliso Viejo","92701":"Santa Ana","92702":"Santa Ana","92703":"Santa Ana","92704":"Santa Ana","92705":"Santa Ana","92706":"Santa Ana","92707":"Santa Ana","92708":"Fountain Valley","92711":"Santa Ana","92712":"Santa Ana","92728":"Fountain Valley","92735":"Santa Ana","92780":"Tustin","92781":"Tustin","92782":"Tustin","92799":"Santa Ana","92801":"Anaheim","92802":"Anaheim","92803":"Anaheim","92804":"Anaheim","92805":"Anaheim","92806":"Anaheim","92807":"Anaheim","92808":"Anaheim","92809":"Anaheim","92811":"Atwood","92812":"Anaheim","92814":"Anaheim","92815":"Anaheim","92816":"Anaheim","92817":"Anaheim","92821":"Brea","92822":"Brea","92823":"Brea","92825":"Anaheim","92831":"Fullerton","92832":"Fullerton","92833":"Fullerton","92834":"Fullerton","92835":"Fullerton","92836":"Fullerton","92837":"Fullerton","92838":"Fullerton","92840":"Garden Grove","92841":"Garden Grove","92842":"Garden Grove","92843":"Garden Grove","92844":"Garden Grove","92845":"Garden Grove","92846":"Garden Grove","92850":"Anaheim","92856":"Orange","92857":"Orange","92859":"Orange","92861":"Villa Park","92862":"Orange","92863":"Orange","92864":"Orange","92865":"Orange","92866":"Orange","92867":"Orange","92868":"Orange","92869":"Orange","92870":"Placentia","92871":"Placentia","92885":"Yorba Linda","92886":"Yorba Linda","92887":"Yorba Linda","92899":"Anaheim"};
  var quiz = document.getElementById('quiz'), book = document.getElementById('book');
  var bars = quiz.querySelectorAll('.prog i'), back = quiz.querySelector('[data-back]');
  var zipIn = document.getElementById('qzip'), zipErr = quiz.querySelector('[data-zip-err]');
  var A = {}, trail = [];
  function show(sel){
    quiz.querySelectorAll('.qs').forEach(function(s){ s.classList.remove('on'); });
    var s = quiz.querySelector(sel); s.classList.add('on');
    var n = +(s.getAttribute('data-q') || 6);
    bars.forEach(function(b, i){ b.classList.toggle('on', i < n); });
    back.hidden = trail.length === 0;
    var f = s.querySelector('input'); if (f && sel !== '[data-q="1"]') setTimeout(function(){ f.focus({ preventScroll: true }); }, 60);
    setTimeout(function(){ clear(s.querySelector('.qz-book, .qz-call') || s); }, 40);
  }
  /* The fixed call bar covers the bottom of the screen on phones. Scroll so the screen's main button (or the whole
     question) sits between the sticky header and that bar. */
  function clear(el){
    var bar = document.querySelector('.callbar'), top = document.querySelector('.top');
    var barH = bar && getComputedStyle(bar).display !== 'none' ? bar.getBoundingClientRect().height : 0;
    var topH = top ? top.getBoundingClientRect().bottom : 0;
    var r = el.getBoundingClientRect(), limit = innerHeight - barH - 12;
    if (r.bottom > limit || r.top < topH + 12) {
      /* a button goes to the middle of the clear area; a whole question goes just under the header */
      var want = el.classList.contains('qs') ? topH + 60 : topH + Math.max(12, (limit - topH - r.height) / 2);
      window.scrollBy({ top: r.top - want, behavior: still ? 'auto' : 'smooth' });
    }
  }
  function go(sel){ trail.push(quiz.querySelector('.qs.on')); show(sel); }
  back.addEventListener('click', function(){
    var prev = trail.pop(); if (!prev) return;
    show(prev.getAttribute('data-q') ? '[data-q="' + prev.getAttribute('data-q') + '"]' : '[data-end="' + prev.getAttribute('data-end') + '"]');
  });
  function next(name){
    if (name === 'need') go('[data-q="2"]');
    else if (name === 'own') go('[data-q="4"]');
    else if (name === 'urgent') go(A.urgent === 'Yes, one of these' ? '[data-end="urgent"]' : '[data-q="5"]');
    else if (name === 'brand') go('[data-q="6"]');
    else if (name === 'when') { summary(); go('[data-end="book"]'); }
  }
  function summary(){
    var rows = [['Need', A.need], ['ZIP', A.zip + ' ' + (ZIPS[A.zip] || '')], ['Own the home', A.own], ['Panel', A.brand], ['When', A.when]];
    var ul = quiz.querySelector('[data-sum]'); ul.innerHTML = '';
    rows.forEach(function(r){ var li = document.createElement('li'); var b = document.createElement('b'); b.textContent = r[0];
      li.appendChild(b); li.appendChild(document.createTextNode(' ' + r[1])); ul.appendChild(li); });
    quiz.querySelector('.qz-rent').hidden = A.own !== 'No, I rent';
  }
  /* A tap moves on. Arrow keys only change the choice; Enter or Space moves on. */
  var arrowAt = 0;
  quiz.querySelectorAll('.chip input').forEach(function(inp){
    function pick(){ A[inp.name] = inp.value; next(inp.name); }
    inp.addEventListener('keydown', function(e){
      if (/Arrow/.test(e.key)) arrowAt = Date.now();
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inp.checked = true; pick(); }
    });
    inp.addEventListener('click', function(){ if (Date.now() - arrowAt > 150) setTimeout(pick, 160); });
  });
  function zipNext(){
    var z = zipIn.value.replace(/\D/g, '').slice(0, 5); zipErr.textContent = ''; zipIn.removeAttribute('aria-invalid');
    if (z.length !== 5) { zipIn.setAttribute('aria-invalid', 'true'); zipErr.textContent = 'Add your 5-digit ZIP.'; zipIn.focus(); return; }
    A.zip = z;
    if (ZIPS[z]) go('[data-q="3"]');
    else { quiz.querySelector('[data-zipout]').textContent = z; go('[data-end="out"]'); }
  }
  quiz.querySelector('[data-zip]').addEventListener('click', zipNext);
  zipIn.addEventListener('keydown', function(e){ if (e.key === 'Enter') { e.preventDefault(); zipNext(); } });

  /* "Pick a time online" in the close scrolls up to the quiz */
  document.querySelectorAll('a[href="#book"]').forEach(function(a){ a.addEventListener('click', function(e){
    e.preventDefault(); book.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
  }); });
})();

/* Panel swap clip: same load-near-view and play-while-visible as the job clip */
(function(){var v=document.querySelector('.swap-vid');if(!v)return;
var still=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if(still||!('IntersectionObserver' in window))return;
new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){if(!v.src)v.src=v.dataset.src;v.play().catch(function(){});}else v.pause();});},{threshold:0.35}).observe(v);})();
