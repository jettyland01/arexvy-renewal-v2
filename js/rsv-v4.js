/* RSV란? v4: 기저질환 악화 게이지 — 왼쪽부터 하나씩 차오름 (아렉스비란 게이지와 같은 모양) */
(function () {
  'use strict';
  var box = document.querySelector('.v4-ex');
  if (!box) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var gs = [].slice.call(box.querySelectorAll('.v4-gauge'));
  var DUR = 1300, GAP = 1100;
  function set(g, p) {
    var bar = g.querySelector('.v4-gauge__bar'), len = 2 * Math.PI * 92, v = parseFloat(g.dataset.value);
    bar.style.strokeDasharray = len;
    bar.style.strokeDashoffset = len * (1 - v / 100 * p);
    g.querySelector('.v4-gauge__knob').style.transform = 'rotate(' + (360 * v / 100 * p) + 'deg)';
    g.querySelector('.n').textContent = (v * p).toFixed(1);
  }
  function run(g, delay) {
    setTimeout(function () {
      g.classList.add('is-on');
      var t0 = null;
      function step(t) {
        if (!t0) t0 = t;
        var k = Math.min(1, (t - t0) / DUR), e = 1 - Math.pow(1 - k, 3);
        set(g, e);
        if (k < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }, delay);
  }
  if (reduce || !('IntersectionObserver' in window)) { gs.forEach(function (g) { set(g, 1); g.classList.add('is-on'); }); return; }
  gs.forEach(function (g) { set(g, 0); });
  var io = new IntersectionObserver(function (es) {
    if (!es[0].isIntersecting) return;
    io.disconnect();
    gs.forEach(function (g, i) { run(g, 250 + i * GAP); });
  }, { threshold: 0.1, rootMargin: '0px 0px 15% 0px' });
  io.observe(box);
})();

/* 증상 카드: 줄(row)별로 스크롤 등장, 카드마다 단계적으로 (카드 → 원 → 아이콘 → 라벨 → 체크) */
(function () {
  'use strict';
  var grids = document.querySelectorAll('.v4-sym__grid,.v4-sym__ttl');
  if (!grids.length) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) { grids.forEach(function (g) { g.classList.add('is-in'); }); return; }
  document.documentElement.classList.add('v4-js');
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
  }, { threshold: 0.05, rootMargin: '0px 0px 15% 0px' });
  grids.forEach(function (g) { io.observe(g); });
})();

/* 페이지 내 목차: 지금 어느 섹션인지 표시 + 바로 이동 */
(function () {
  'use strict';
  var main = document.querySelector('.rsv-main');
  if (!main) return;
  var items = [['r1','RSV란?'],['r2','감염 증상'],['r3','전파 경로'],['r4','유행 시기'],['r5','고위험군'],['r6','고령'],['r7','만성질환'],['r8','인식 필요성'],['r9','예방']];
  var secs = items.map(function (it) { var h = document.getElementById(it[0]); return h ? h.closest('section') : null; });
  if (secs.some(function (x) { return !x; })) return;
  var nav = document.createElement('nav');
  nav.className = 'v4-toc'; nav.setAttribute('aria-label', '페이지 목차');
  nav.innerHTML = '<ol>' + items.map(function (it, i) { return '<li><a href="#' + it[0] + '" data-i="' + i + '"><span class="no">' + String(i + 1).padStart(2, '0') + '</span>' + it[1] + '</a></li>'; }).join('') + '</ol>';
  document.body.appendChild(nav);
  var links = nav.querySelectorAll('a');
  links.forEach(function (a, i) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var top = secs[i].getBoundingClientRect().top + window.scrollY - 60;
      window.scrollTo({ top: top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
  });
  function update() {
    var y = window.scrollY + window.innerHeight * 0.35, cur = -1;
    secs.forEach(function (s, i) { if (s.offsetTop <= y) cur = i; });
    var end = secs[secs.length - 1]; var past = window.scrollY > end.offsetTop + end.offsetHeight - 200;
    nav.classList.toggle('is-on', cur >= 0 && window.scrollY > 300 && !past);
    links.forEach(function (a, i) { a.classList.toggle('is-cur', i === cur); if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  window.addEventListener('scroll', update, { passive: true }); window.addEventListener('resize', update); update();
})();
