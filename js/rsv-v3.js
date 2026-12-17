/* RSV란? 3차 동작 (2026-12-14)
 * 1) 위첨자 위치: 바로 앞 글자의 윗선과 위첨자 숫자의 윗선이 맞도록, 실제 적용된 글꼴로 재서 top 을 정한다
 * 2) [data-anim] 카드: 화면에 들어오면 .is-in → 막대·링·선이 채워지고 [data-count] 숫자가 0부터 올라간다
 * 3) 유행 시기 차트: 범례로 계열 켜고 끄기, 마우스/터치로 주차별 값 보기
 */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. 위첨자 ---------- */
  var ctx = document.createElement('canvas').getContext('2d');
  var cache = {};
  function fontOf(cs) { return cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily; }
  function ascent(font, ch) { ctx.font = font; return ctx.measureText(ch).actualBoundingBoxAscent; }
  function alignSup() {
    var sups = document.querySelectorAll('.rsv-main sup, .faq-main sup');
    for (var i = 0; i < sups.length; i++) {
      var s = sups[i], p = s.parentElement;
      var pc = getComputedStyle(p), sc = getComputedStyle(s);
      var key = fontOf(pc) + '|' + fontOf(sc);
      if (!(key in cache)) {
        var probe = /[가-힣]/.test(p.textContent) ? '가' : 'H';
        var a = ascent(fontOf(pc), probe), b = ascent(fontOf(sc), '1');
        cache[key] = (a && b) ? (a - b) : null;
      }
      if (cache[key] != null) s.style.top = (-cache[key]).toFixed(2) + 'px';
    }
  }
  function runSup() { cache = {}; alignSup(); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(runSup); else runSup();
  runSup();
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(runSup, 150); });

  /* ---------- 2. 숫자·그래프 ---------- */
  function fmt(v, dec) {
    var s = v.toFixed(dec);
    var parts = s.split('.'); parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  }
  function countUp(el) {
    var to = parseFloat(el.getAttribute('data-count')), dec = +el.getAttribute('data-dec') || 0;
    if (reduce) { el.textContent = fmt(to, dec); return; }
    var t0 = null, dur = 1300;
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(to * e, dec);
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var dec = +el.getAttribute('data-dec') || 0;
    el.textContent = fmt(parseFloat(el.getAttribute('data-count')), dec);   // 스크립트 전에도 최종값
  });
  var cards = document.querySelectorAll('[data-anim]');
  function go(c) {
    if (c.__done) return; c.__done = true;
    c.classList.add('is-in');
    c.querySelectorAll('[data-count]').forEach(function (el) { el.textContent = fmt(0, +el.getAttribute('data-dec') || 0); countUp(el); });
    setTimeout(runSup, 50);
  }
  /* 화면에 들어온 카드를 한 장씩 차례로 — 앞 카드가 시작되고 0.6초 뒤 다음 카드 */
  var queue = [], busy = false;
  function next() {
    if (!queue.length) { busy = false; return; }
    busy = true;
    var c = queue.shift(), r = c.getBoundingClientRect();
    c.style.opacity = ''; c.style.transform = '';
    go(c);
    /* 이미 지나간(화면 위쪽) 카드는 기다리지 않고 바로 다음으로 */
    setTimeout(next, (r.bottom < 0 || r.top > innerHeight) ? 0 : 120);
  }
  function enqueue(c) { if (c.__q) return; c.__q = true; queue.push(c); if (!busy) next(); }
  if ('IntersectionObserver' in window && !reduce) {
    cards.forEach(function (c) { c.style.opacity = '0'; c.style.transform = 'translateY(16px)'; c.style.transition = 'opacity .5s cubic-bezier(.2,.7,.2,1), transform .5s cubic-bezier(.2,.7,.2,1)'; });
    var io = new IntersectionObserver(function (list) {
      list.filter(function (en) { return en.isIntersecting; })
        .sort(function (a, b) { return a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left; })
        .forEach(function (en) { enqueue(en.target); io.unobserve(en.target); });
    }, { threshold: 0.1 });
    cards.forEach(function (c) { io.observe(c); });
  } else cards.forEach(go);

  /* ---------- 3. 유행 시기 차트 ---------- */
  var sea = document.querySelector('.v3-sea');
  var dataEl = document.getElementById('v3-sea-data');
  if (sea && dataEl) {
    var data = JSON.parse(dataEl.textContent), keys = Object.keys(data);
    var colors = ['#D9CCEC', '#A98CD3', '#5B2C8A', '#2BA5AE'];
    var svg = sea.querySelector('svg'), wrap = sea.querySelector('.v3-sea__wrap'), tip = sea.querySelector('.v3-sea__tip');
    var cursor = svg.querySelector('.v3-sea__cursor');
    var on = [true, true, true, true];
    var VB = svg.viewBox.baseVal, L = 56, R = 12, PW = VB.width - L - R;

    sea.querySelectorAll('.v3-sea__key').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = +b.getAttribute('data-s');
        var left = on.filter(Boolean).length;
        if (on[i] && left === 1) return;            // 하나는 남긴다
        on[i] = !on[i];
        b.setAttribute('aria-pressed', on[i] ? 'true' : 'false');
        svg.querySelector('[data-s="' + i + '"]').classList.toggle('is-off', !on[i]);
      });
    });

    var last = -1;
    function show(clientX) {
      var r = svg.getBoundingClientRect();
      var x = (clientX - r.left) / r.width * VB.width;
      var w = Math.floor((x - L) / PW * 52);
      if (w < 0 || w > 51) { hide(); return; }
      wrap.classList.add('is-hover');
      if (w !== last) {
        last = w;
        var cx = L + PW * (w + .5) / 52;
        cursor.setAttribute('x1', cx); cursor.setAttribute('x2', cx);
        svg.querySelectorAll('.v3-sea__bars').forEach(function (g) {
          g.querySelectorAll('rect').forEach(function (rc, i) { rc.classList.toggle('is-dim', i !== w); });
        });
        svg.querySelectorAll('.v3-sea__line circle').forEach(function (c, i) { c.setAttribute('r', i === w ? 6.5 : 4); });
        var h = '<b>' + (w + 1) + '주차</b>';
        keys.forEach(function (k, i) {
          if (!on[i]) return;
          h += '<span><span><i style="background:' + colors[i] + '"></i>' + k + '</span><em>' + data[k][w].toFixed(1) + '%</em></span>';
        });
        tip.innerHTML = h;
      }
      var px = (L + PW * (w + .5) / 52) / VB.width * r.width;
      var tw = tip.offsetWidth, ww = wrap.clientWidth;
      var left = px + 16; if (left + tw > ww) left = px - tw - 16;
      tip.style.transform = 'translate(' + Math.max(0, left) + 'px,' + 12 + 'px)';
    }
    function hide() {
      wrap.classList.remove('is-hover'); last = -1;
      svg.querySelectorAll('rect.is-dim').forEach(function (rc) { rc.classList.remove('is-dim'); });
      svg.querySelectorAll('.v3-sea__line circle').forEach(function (c) { c.setAttribute('r', 4); });
    }
    svg.addEventListener('mousemove', function (e) { show(e.clientX); });
    svg.addEventListener('mouseleave', hide);
    svg.addEventListener('touchstart', function (e) { show(e.touches[0].clientX); }, { passive: true });
    svg.addEventListener('touchmove', function (e) { show(e.touches[0].clientX); }, { passive: true });
  }
})();

/* RSV란? KV: 등장 + 마우스 패럴랙스 */
(function(){
  var kv=document.querySelector('.v3-kv[data-kv]'); if(!kv) return;
  if(!('IntersectionObserver' in window)){kv.classList.add('is-in');}
  else{var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){kv.classList.add('is-in');io.disconnect();}});},{threshold:.3});io.observe(kv);}
  if(matchMedia('(hover:hover)').matches){
    kv.addEventListener('mousemove',function(e){var r=kv.getBoundingClientRect();kv.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5).toFixed(3));kv.style.setProperty('--my',((e.clientY-r.top)/r.height-.5).toFixed(3));});
    kv.addEventListener('mouseleave',function(){kv.style.setProperty('--mx',0);kv.style.setProperty('--my',0);});
  }
})();
/* 예방 수칙 카드: 화면에 들어오면 순서대로 등장 */
(function(){var g=document.querySelector('.v3-rgrid');if(!g)return;if(!('IntersectionObserver' in window)){g.classList.add('is-in');return;}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){g.classList.add('is-in');io.disconnect();}});},{threshold:.15});io.observe(g);})();
/* 피그마 줄바꿈 자동 보정: <br>을 지켰을 때 줄 수가 (br 수 + 1)을 넘으면
   글이 영역보다 길어 어색하게 꺾인 것이므로 그 문단의 강제 줄바꿈을 끈다 */
(function(){
  function lh(p){var cs=getComputedStyle(p),v=parseFloat(cs.lineHeight);return isNaN(v)?parseFloat(cs.fontSize)*1.5:v;}
  function fit(p){
    p.classList.remove('br-off');
    if(!p.offsetParent&&p.getClientRects().length===0) return;
    var n=0;p.querySelectorAll('br.br-pc,br.br-xl').forEach(function(b){if(getComputedStyle(b).display!=='none')n++;});
    if(!n) return;
    var lines=Math.round(p.getBoundingClientRect().height/lh(p));
    if(lines>n+1) p.classList.add('br-off');
  }
  function blocks(){var s=new Set();document.querySelectorAll('br.br-pc,br.br-xl').forEach(function(b){var p=b.parentElement;while(p&&getComputedStyle(p).display.indexOf('inline')===0)p=p.parentElement;if(p&&!p.closest('.v4-awc__src'))s.add(p);});return Array.from(s);}
  function all(){blocks().forEach(fit);}
  var t;function later(){clearTimeout(t);t=setTimeout(all,120);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',all);else all();
  addEventListener('load',all);addEventListener('resize',later);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(all);
  document.addEventListener('toggle',function(e){if(e.target.tagName==='DETAILS')setTimeout(function(){e.target.querySelectorAll('*').forEach(function(){});blocks().filter(function(p){return e.target.contains(p);}).forEach(fit);},30);},true);
})();
