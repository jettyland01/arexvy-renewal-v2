/* RSV란? · FAQ 동작 (2026-12-11)
 * FAQ 마크업 규칙
 *   <details class="qa" id="faq-{rsv|arexvy}-{번호}" data-faq-id="...">
 *     <summary class="qa__q" id="{id}-q" aria-controls="{id}-a"> Q · 질문 · +버튼 </summary>
 *     <div class="qa__a" id="{id}-a" role="region"> A · .qa__body(p.qa__p, ul.qa__notes) </div>
 *   </details>
 * 원문 데이터: data/faq.json  /  자세한 설명: docs/FAQ-구조.md
 */
(function () {
  'use strict';
  var all = document.querySelectorAll('details.qa');

  /* 열림 상태를 summary 의 aria-expanded 에도 반영 (스크린리더·스타일 훅) */
  function sync(d) { var s = d.querySelector('summary'); if (s) s.setAttribute('aria-expanded', d.open ? 'true' : 'false'); }
  all.forEach(function (d) { sync(d); d.addEventListener('toggle', function () { sync(d); }); });

  /* 전체 열기 / 닫기: <button class="faq-tool" data-faq="섹션 id" data-act="open|close"> */
  document.querySelectorAll('.faq-tool').forEach(function (b) {
    b.addEventListener('click', function () {
      var sec = document.getElementById(b.getAttribute('data-faq'));
      if (!sec) return;
      var open = b.getAttribute('data-act') === 'open';
      sec.querySelectorAll('details.qa').forEach(function (d) { d.open = open; });
    });
  });

  /* 주소로 바로 열기
   *   faqs.html#faq-rsv-03   → 그 질문을 열고 이동
   *   faqs.html#rsv-faq      → 그 섹션의 첫 질문을 연다
   *   faqs.html?open=all     → 모든 질문을 펼친 상태 (시안 캡처용) */
  if (/[?&]open=all/.test(location.search)) all.forEach(function (d) { d.open = true; });
  if (location.hash) {
    var el = document.getElementById(location.hash.slice(1));
    var t = el && (el.matches('details.qa') ? el : el.querySelector('details.qa'));
    if (t) { t.open = true; if (el === t) t.scrollIntoView({ block: 'center' }); }
  }
})();
