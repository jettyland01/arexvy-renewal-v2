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
  }, { threshold: 0.35 });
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
  }, { threshold: 0.25, rootMargin: '0px 0px -8% 0px' });
  grids.forEach(function (g) { io.observe(g); });
})();
