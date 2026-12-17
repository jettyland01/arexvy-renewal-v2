/* AREXVY renewal – UI script (no dependencies) */
(function () {
  'use strict';
  document.documentElement.classList.remove('no-js');
  /* 각주 위치 계산(@property)을 지원하는 브라우저 표시 */
  if (window.CSS && window.CSS.registerProperty) document.documentElement.classList.add('cssprop');

  var gnb = document.querySelector('.gnb');
  var btnTop = document.querySelector('.btn-top');

  /* header shadow + top button */
  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (gnb) gnb.classList.toggle('is-scrolled', y > 10);
    if (btnTop) btnTop.classList.toggle('is-on', y > 400);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (btnTop) btnTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  /* PC dropdown (keyboard + click) */
  document.querySelectorAll('.gnb__item--sub').forEach(function (item) {
    var btn = item.querySelector('.gnb__link');
    btn.addEventListener('click', function () {
      var open = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    item.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { item.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (!item.contains(e.target)) { item.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); }
    });
  });

  /* Mobile menu */
  var menuBtn = document.querySelector('.gnb__menu');
  var mNav = document.querySelector('.m-nav');
  if (menuBtn && mNav) {
    var ico = menuBtn.querySelector('img');
    var label = menuBtn.querySelector('.gnb__menu-label');
    menuBtn.addEventListener('click', function () {
      var open = mNav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
      if (ico) ico.src = ico.src.replace(open ? 'bars.svg' : 'close.svg', open ? 'close.svg' : 'bars.svg');
      if (label) label.textContent = open ? '닫기' : '메뉴';
    });
    mNav.querySelectorAll('.m-nav__grp > button').forEach(function (b) {
      b.addEventListener('click', function () {
        var g = b.parentNode, open = g.classList.toggle('is-open');
        b.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });
    mNav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { mNav.classList.remove('is-open'); menuBtn.setAttribute('aria-expanded', 'false'); });
    });
  }

  /* Reveal on scroll + gauges */
  var reveals = document.querySelectorAll('.reveal');
  var gauges = document.querySelectorAll('.gauge');
  function fillGauge(g) {
    var bar = g.querySelector('.gauge__bar');
    if (!bar || g.dataset.done) return;
    var r = parseFloat(bar.getAttribute('r'));
    var len = 2 * Math.PI * r;
    var pct = parseFloat(g.dataset.value) / 100;
    bar.style.strokeDasharray = len;
    bar.style.strokeDashoffset = len * (1 - pct);
    var kn = g.querySelector('.gauge__knob'); if (kn) kn.style.transform = 'rotate(' + (pct * 360) + 'deg)';
    g.dataset.done = '1';
  }
  gauges.forEach(function (g) {
    var bar = g.querySelector('.gauge__bar');
    if (!bar) return;
    var len = 2 * Math.PI * parseFloat(bar.getAttribute('r'));
    bar.style.strokeDasharray = len;
    bar.style.strokeDashoffset = len;
    var kn = g.querySelector('.gauge__knob'); if (kn) kn.style.transform = 'rotate(0deg)';
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          if (en.target.classList.contains('gauge')) fillGauge(en.target);
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px 15% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
    gauges.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
    gauges.forEach(fillGauge);
  }

  /* Hero: 줄 끝 맞춤 — 같은 묶음(data-fit)의 줄 너비를 기준 줄(data-fit-ref)과 같게 글자 크기를 보정 */
  var fitMq = window.matchMedia('(min-width:1081px)');
  function fitHeroLines() {
    var els = document.querySelectorAll('[data-fit]');
    els.forEach(function (el) { el.style.fontSize = ''; });
    if (!fitMq.matches) return;
    els.forEach(function (el) {
      var ref = document.querySelector('[data-fit-ref="' + el.getAttribute('data-fit') + '"]');
      if (!ref) return;
      var target = ref.getBoundingClientRect().width;
      var w = el.getBoundingClientRect().width;
      if (!target || !w) return;
      var k = target / w;
      if (k < 0.8 || k > 1.25) return;
      el.style.fontSize = (parseFloat(window.getComputedStyle(el).fontSize) * k) + 'px';
    });
  }
  /* Hero: 연결선 굵기를 확대 이미지 박스 테두리 굵기와 항상 같게 (SVG 확대/축소 비율 보정) */
  function syncHeroStroke() {
    var svg = document.querySelector('.hero__line'), box = document.querySelector('.hero__virus');
    if (!svg || !box || !svg.getScreenCTM) return;
    var m = svg.getScreenCTM(), bw = parseFloat(window.getComputedStyle(box).borderTopWidth) || 1;
    if (!m || !m.a) return;
    svg.querySelector('path').setAttribute('stroke-width', (bw / m.a).toFixed(4));
  }
  syncHeroStroke();
  window.addEventListener('load', syncHeroStroke);
  window.addEventListener('resize', syncHeroStroke);

  fitHeroLines();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHeroLines);
  window.addEventListener('load', fitHeroLines);
  var fitTimer;
  window.addEventListener('resize', function () { clearTimeout(fitTimer); fitTimer = setTimeout(fitHeroLines, 150); });

  /* 병의원 찾기 버튼: 스크롤을 한 박자 늦게 따라오는 효과 (PC 전용) */
  var quick = document.querySelector('.quick');
  var quickMq = window.matchMedia('(min-width:1081px)');
  var reduceMq = window.matchMedia('(prefers-reduced-motion:reduce)');
  if (quick) {
    var qCur = window.pageYOffset || 0, qRaf = null;
    var followQuick = function () {
      var target = window.pageYOffset || 0;
      qCur += (target - qCur) * 0.12;
      var off = qCur - target;
      if (Math.abs(off) < 0.3) { off = 0; qCur = target; }
      if (off > 140) off = 140;
      if (off < -140) off = -140;
      quick.style.setProperty('--follow', off.toFixed(1) + 'px');
      qRaf = off === 0 ? null : window.requestAnimationFrame(followQuick);
    };
    window.addEventListener('scroll', function () {
      if (!quickMq.matches || reduceMq.matches) { quick.style.removeProperty('--follow'); qCur = window.pageYOffset || 0; return; }
      if (!qRaf) qRaf = window.requestAnimationFrame(followQuick);
    }, { passive: true });
  }

  /* 외부 사이트 이동 안내: 사용자가 '이동하기'를 눌러야 새 창이 열린다 */
  var dialog = document.querySelector('.dialog-site');
  var outUrl = 'https://goodoc.co.kr/hospitals?department=%EC%A0%84%EC%B2%B4&hospitalManagedTagIds=13';
  function goOut() { window.open(outUrl, '_blank', 'noopener'); }
  document.querySelectorAll('.appointmentUrl').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      if (dialog && typeof dialog.showModal === 'function') dialog.showModal(); else goOut();
    });
  });
  if (dialog) {
    dialog.querySelector('.dialog__go').addEventListener('click', function () { dialog.close(); goOut(); });
    dialog.querySelector('.dialog__cancel').addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
  }
})();
