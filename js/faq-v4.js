/* FAQ 4차 동작 (2026-12-14): 스크롤 등장 (여닫기 애니메이션은 refine.js) */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var list = document.querySelectorAll('details.qa');
  if (!list.length) return;
  if (reduce || !('IntersectionObserver' in window)) return;
  list.forEach(function (d) { d.classList.add('v4-pre'); });
  var io = new IntersectionObserver(function (es) {
    var k = 0;
    es.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target; io.unobserve(el);
      el.style.transitionDelay = (k++ * 70) + 'ms';
      el.classList.add('is-in');
      setTimeout(function () { el.style.transitionDelay = ''; }, 900);
    });
  }, { threshold: 0.05, rootMargin: '0px 0px 15% 0px' });
  list.forEach(function (d) { io.observe(d); });
})();
