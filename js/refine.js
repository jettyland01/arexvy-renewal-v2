/* AREXVY Renewal V2 – 개선 버전 추가 동작 (2026-12-08) */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion:reduce)');

  /* 1. 토글(제품 정보·참고문헌·FAQ)을 부드럽게 여닫기 */
  document.querySelectorAll('.info__box,.refs__toggle,.faq').forEach(function (d) {
    var s = d.querySelector('summary'), anim = null, closing = false;
    if (!s || !d.animate) return;
    s.addEventListener('click', function (e) {
      if (reduce.matches) return;
      e.preventDefault();
      var from = d.offsetHeight, opening = !d.open || closing;
      if (anim) anim.cancel();
      closing = !opening;
      if (opening) d.open = true;
      d.style.overflow = 'hidden';
      var cs = getComputedStyle(d);
      var edge = parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth) + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
      var to = opening ? d.offsetHeight : s.offsetHeight + edge;
      anim = d.animate({ height: [from + 'px', to + 'px'] }, { duration: 320, easing: 'cubic-bezier(.3,.7,.3,1)' });
      anim.onfinish = function () {
        if (!opening) d.open = false;
        closing = false; anim = null; d.style.overflow = '';
      };
    });
  });

  /* 2. RSV란? 페이지: 카드가 스크롤에 맞춰 등장 */
  var cards = document.querySelectorAll('article.img-group,.age-data-wrap,.per-data-wrap,.line-banner');
  if ('IntersectionObserver' in window && !reduce.matches) {
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { threshold: 0.05, rootMargin: '0px 0px 15% 0px' });
    cards.forEach(function (c) { c.classList.add('reveal'); io.observe(c); });
  }
})();
