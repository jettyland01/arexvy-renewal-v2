/* 메인 히어로: 폐 이미지가 수채 물감처럼 두 겹으로 번지며 겹쳐 올라오는 효과 (2026-12-08)
   1겹(옅은 물감) → 2겹(진한 물감) 순서로 번지고, 번지는 가장자리에는 물감이 고인 진한 테두리가 생긴다.
   조절: DURATION(전체 시간, ms), PALE(1겹 농도), RIM(가장자리 진하기) */
(function () {
  'use strict';
  var DURATION = 4200, PALE = 0.4, RIM = 0.34;
  var root = document.documentElement;
  var img = document.querySelector('.hero__lungs');
  if (!root.classList.contains('wc') || !img) return;
  function done() { root.classList.add('wc-run', 'wc-done'); }

  var W = 300, H = Math.round(W * 1146 / 959);
  function noise(seed) {
    function h(x, y) { var n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453; return n - Math.floor(n); }
    function v(x, y) {
      var i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j;
      a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
      return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b;
    }
    return function (x, y) { return v(x * 4, y * 4) * 0.5 + v(x * 9, y * 9) * 0.27 + v(x * 21, y * 21) * 0.15 + v(x * 47, y * 47) * 0.08; };
  }
  /* 각 지점에 물감이 닿는 시각(0~1) 지도. drops: [x, y, 떨어지는 시각] */
  function spreadMap(seed, drops) {
    var f = noise(seed), m = new Float32Array(W * H), max = 0, i = 0;
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++, i++) {
      var u = x / W, w = y / H * 1.195, best = 9;
      for (var d = 0; d < drops.length; d++) {
        var t = drops[d][2] + Math.hypot(u - drops[d][0], w - drops[d][1] * 1.195);
        if (t < best) best = t;
      }
      m[i] = best + f(u, w) * 0.62; if (m[i] > max) max = m[i];
    }
    for (i = 0; i < m.length; i++) m[i] /= max;
    return m;
  }

  function run() {
    var cv = document.createElement('canvas'), cx = cv.getContext('2d');
    var mask = document.createElement('canvas'), mx = mask.getContext('2d');
    var rim = document.createElement('canvas'), rx = rim.getContext('2d');
    if (!cx || !mx || !rx) return done();
    cv.className = 'hero__wc';
    cv.width = Math.min(959, Math.round(img.clientWidth * Math.min(window.devicePixelRatio || 1, 2))) || 959;
    cv.height = Math.round(cv.width * 1146 / 959);
    mask.width = rim.width = W; mask.height = rim.height = H;
    var A = spreadMap(3, [[0.5, 0.16, 0], [0.3, 0.5, 0.08], [0.72, 0.44, 0.14], [0.6, 0.8, 0.3]]);
    var B = spreadMap(11, [[0.5, 0.2, 0], [0.24, 0.66, 0.1], [0.76, 0.6, 0.04], [0.36, 0.36, 0.2]]);
    var md = mx.createImageData(W, H), rd = rx.createImageData(W, H), n = W * H;
    img.parentNode.insertBefore(cv, img.nextSibling);
    var t0 = null;
    function soft(v) { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); }
    function frame(now) {
      if (t0 === null) { t0 = now; root.classList.add('wc-run'); }
      var p = Math.min(1, (now - t0) / DURATION);
      /* 처음엔 빠르게 번지고 마를수록 느려진다 */
      var ta = 1.16 * (1 - Math.pow(1 - Math.min(1, p / 0.7), 1.7));
      var tb = p < 0.2 ? 0 : 1.16 * (1 - Math.pow(1 - (p - 0.2) / 0.8, 1.7));
      var dry = 1 - soft((p - 0.6) / 0.4);
      for (var i = 0; i < n; i++) {
        var a = ta - A[i], b = tb - B[i], k = i * 4 + 3;
        md.data[k] = 255 * (PALE * soft(a / 0.09) + (1 - PALE) * soft(b / 0.12));
        var ra = (a - 0.05) / 0.035, rb = (b - 0.06) / 0.04;
        rd.data[k - 3] = 104; rd.data[k - 2] = 52; rd.data[k - 1] = 190;
        rd.data[k] = 255 * RIM * dry * Math.min(1, (a > 0 ? 0.6 * Math.exp(-ra * ra) : 0) + (b > 0 ? Math.exp(-rb * rb) : 0));
      }
      mx.putImageData(md, 0, 0); rx.putImageData(rd, 0, 0);
      cx.globalCompositeOperation = 'source-over';
      cx.clearRect(0, 0, cv.width, cv.height);
      cx.drawImage(img, 0, 0, cv.width, cv.height);
      cx.globalCompositeOperation = 'destination-in';
      cx.drawImage(mask, 0, 0, cv.width, cv.height);
      cx.globalCompositeOperation = 'source-atop';
      cx.drawImage(rim, 0, 0, cv.width, cv.height);
      if (p < 1) return window.requestAnimationFrame(frame);
      done();
      window.requestAnimationFrame(function () { cv.remove(); });
    }
    window.requestAnimationFrame(frame);
  }
  if (img.complete && img.naturalWidth) run();
  else { img.addEventListener('load', run, { once: true }); img.addEventListener('error', done, { once: true }); }
})();
