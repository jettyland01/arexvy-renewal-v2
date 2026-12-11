/* RSV란? · FAQ 리디자인 동작 (2026-12-11) */
(function () {
  'use strict';
  /* FAQ 전체 열기 / 닫기 */
  document.querySelectorAll('.faq-tool').forEach(function (b) {
    b.addEventListener('click', function () {
      var sec = document.getElementById(b.getAttribute('data-faq'));
      if (!sec) return;
      var open = b.getAttribute('data-act') === 'open';
      sec.querySelectorAll('details.qa').forEach(function (d) { d.open = open; });
    });
  });
  /* 주소의 #rsv-faq / #arexvy-faq 로 들어오면 첫 질문을 열어 둔다 */
  if (location.hash) {
    var t = document.querySelector(location.hash + ' details.qa');
    if (t) t.open = true;
  }
})();
