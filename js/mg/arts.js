/* 음악·미술 그림과 소리 — fig.js(mathFig)에 그림 종류를 더한다.
   svg : {k:'svg', vb:'0 0 W H', s:'<…svg 내용…>', mw:최대 너비(px)?, play:{bpm, n:[[소리들, 박]…]}?, tap:1?}
         내용은 content/arts/figs.py 가 만든 우리 SVG. data-p="C4"(또는 장구 D·K·T·G) 가 붙은 도형을 누르면 그 소리가 난다.
   snd : {k:'snd', play:{…}, lab:'🔊 들어 보기'}  — 그림 없이 소리 버튼만 (듣기 문항)
   art : {k:'art', src, w, h, t:작품명, a:작가, y:연도, m:소장처, lic:라이선스, by:저작자?, page:원본 쪽 주소, ov:'<겹칠 SVG>'?, pts:[설명…]?, hide:1?}
         작품 이미지는 위키미디어 공용 주소를 그대로 건다(축소본). hide 면 작품명·작가를 숨긴다(작품 보고 푸는 문항).
   소리: 녹음 없이 브라우저가 합성한다. 음 이름 'C4'·'F#4'·'Bb3', 쉼 'r', 장구 D(덩)·K(쿵)·T(덕)·G(기덕)·R(더러러러), 박자 막대기 'x' */
var MGSound = (function () {
  var ctx = null, live = [];
  function ac() { if (!ctx) { var A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); } if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  function midi(p) { var m = /^([A-G])(#|b|n)?(-?\d)$/.exec(p); if (!m) return null; return 12 * (+m[3] + 1) + { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); }
  function keep(n, t) { live.push(n); n.stop(t); }
  function piano(c, out, t, f, dur, vol) {   // 배음 + 빠른 어택 + 지수 감쇠 (예시 파일과 같은 음색)
    [[1, 1], [2, .45], [3, .22], [4, .12], [5, .06]].forEach(function (h) {
      if (f * h[0] > 12000) return;
      var o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = f * h[0];
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * h[1], t + 0.008);
      g.gain.setTargetAtTime(0.0001, t + 0.008, 1 / (2.2 + h[0] * 1.3));
      var e = t + Math.max(0.12, dur); g.gain.setTargetAtTime(0, e - 0.04, 0.02);
      o.connect(g); g.connect(out); o.start(t); keep(o, e + 0.15);
    });
  }
  var NB = null;
  function noise(c) { if (NB) return NB; var b = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return (NB = b); }
  function kung(c, out, t, v) {   // 북편(왼손): 낮고 둥근 소리
    var o = c.createOscillator(), g = c.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(62, t + 0.25);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.9 * v, t + 0.006); g.gain.setTargetAtTime(0.0001, t + 0.01, 0.12);
    o.connect(g); g.connect(out); o.start(t); keep(o, t + 0.6);
  }
  function deok(c, out, t, v) {   // 채편(오른손 열채): 짧고 높은 '딱' 소리
    var s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise(c);
    bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 1.4;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.9 * v, t + 0.002); g.gain.setTargetAtTime(0.0001, t + 0.004, 0.025);
    s.connect(bp); bp.connect(g); g.connect(out); s.start(t); keep(s, t + 0.2);
    var o = c.createOscillator(), g2 = c.createGain(); o.type = 'triangle'; o.frequency.value = 420;
    g2.gain.setValueAtTime(0.35 * v, t); g2.gain.setTargetAtTime(0.0001, t + 0.002, 0.03); o.connect(g2); g2.connect(out); o.start(t); keep(o, t + 0.2);
  }
  function click(c, out, t, v) { var o = c.createOscillator(), g = c.createGain(); o.type = 'square'; o.frequency.value = 1500; g.gain.setValueAtTime(0.25 * v, t); g.gain.setTargetAtTime(0.0001, t + 0.002, 0.012); o.connect(g); g.connect(out); o.start(t); keep(o, t + 0.1); }
  function hit(c, out, t, x, dur, vol) {
    if (x === 'r' || x == null) return;
    if (x === 'K') return kung(c, out, t, 1);
    if (x === 'T') return deok(c, out, t, 1);
    if (x === 'D') { kung(c, out, t, 1); deok(c, out, t, 0.9); return; }
    if (x === 'G') { deok(c, out, t - 0.07, 0.55); deok(c, out, t, 1); return; }
    if (x === 'R') { for (var i = 0; i < 4; i++) deok(c, out, t + i * Math.min(0.06, dur / 4), i ? 0.5 : 0.9); return; }   // 더러러러: 채편 굴리기
    if (x === 'x' || x === 'X') return click(c, out, t, x === 'X' ? 1.4 : 0.8);
    var m = midi(x); if (m != null) piano(c, out, t, 440 * Math.pow(2, (m - 69) / 12), dur, vol);
  }
  function stop() { live.forEach(function (n) { try { n.stop(); } catch (e) {} }); live = []; }
  function play(P, onEnd) {
    var c = ac(); if (!c || !P || !P.n) return 0; stop();
    var out = c.createGain(); out.gain.value = 0.8; out.connect(c.destination);
    var beat = 60 / (P.bpm || 96), t = c.currentTime + 0.08, t0 = t;
    P.n.forEach(function (ev) {
      var xs = Array.isArray(ev[0]) ? ev[0] : [ev[0]], d = (ev[1] || 1) * beat, vol = (xs.length > 1 ? 0.22 : 0.3) * (ev[2] || 1);   // ev[2]: 세기 배율
      xs.forEach(function (x) { hit(c, out, t, x, d * (P.leg === 0 ? 0.6 : 1), vol); });
      t += d;
    });
    if (onEnd) setTimeout(onEnd, (t - t0) * 1000 + 300);
    return t - t0;
  }
  function one(x) { var c = ac(); if (!c) return; var out = c.createGain(); out.gain.value = 0.8; out.connect(c.destination); hit(c, out, c.currentTime + 0.02, x, 0.9, 0.3); }
  return { play: play, one: one, stop: stop, ok: function () { return !!(window.AudioContext || window.webkitAudioContext); } };
})();

(function () {
  if (typeof mathFig !== 'function' || !mathFig.add) return;
  var SND = [];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function clean(s) { return String(s || '').replace(/<\s*\/?\s*(script|foreignObject|iframe)[^>]*>/gi, '').replace(/\son\w+\s*=/gi, ' data-x='); }
  var css = false;
  function addCss() {
    if (css) return; css = true; var st = document.createElement('style');
    st.textContent = '.mfig .asvg svg{width:100%;height:auto;display:block}.mfig .asvg [data-p]{cursor:pointer}.mfig .asvg [data-p].on{fill:#B0306A}'
      + '.sndbar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px}.sndb{border:0;border-radius:18px;background:#B0306A;color:#fff;font-weight:800;font-size:14px;padding:8px 14px;cursor:pointer}.sndb.pl{background:#7a1f49}.sndbar small{color:var(--sub,#667);font-size:12px}'
      + '.artw .aw{position:relative;border-radius:12px;overflow:hidden;background:#111;line-height:0}.artw .aw img{width:100%;height:auto;display:block}.artw .aw .ov{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}'
      + '.artw .zm{position:absolute;right:8px;top:8px;border:0;background:rgba(0,0,0,.55);color:#fff;font-size:12px;font-weight:700;border-radius:14px;padding:5px 10px;cursor:pointer;line-height:1.4}'
      + '.artw .acap{margin-top:8px;line-height:1.5;text-align:left}.artw .acap b{font-size:15px}.artw .acap span{display:block;font-size:12.5px;color:var(--sub,#667)}.artw .asrc{font-size:11.5px;color:#999;margin-top:3px;text-align:left}.artw .asrc a{color:inherit}'
      + '.artw .chips{margin-top:8px;text-align:left}.artw .chip{border:1.5px solid #B86A00;color:#B86A00;border-radius:16px;padding:5px 11px;font-size:13px;font-weight:700;background:#fff;cursor:pointer}.artw .chip.on{background:#B86A00;color:#fff}'
      + '.artw ol{margin:8px 0 0;padding-left:22px;font-size:13.5px;line-height:1.7;text-align:left}.artw ol li::marker{color:#B86A00;font-weight:800}'
      + '.artzoom{position:fixed;inset:0;background:#0d0d0d;z-index:9999;display:flex;flex-direction:column}.artzoom .h{display:flex;justify-content:space-between;align-items:center;padding:14px 16px;color:#fff;font-weight:700}.artzoom .h button{background:none;border:0;color:#fff;font-size:26px;cursor:pointer}'
      + '.artzoom .b{flex:1;overflow:auto;display:flex;align-items:center;justify-content:center;touch-action:pinch-zoom pan-x pan-y}.artzoom img{max-width:100%;max-height:100%}.artzoom .f{color:#999;font-size:12px;text-align:center;padding:10px 0 22px}';
    document.head.appendChild(st);
  }
  function bar(F, def) {
    if (!F.play) return '';
    SND.push(F.play);
    return '<div class="sndbar"><button type="button" class="sndb" data-snd="' + (SND.length - 1) + '">' + esc(F.lab || def) + '</button>' + (F.tap ? '<small>' + esc(typeof F.tap === 'string' ? F.tap : '음표를 누르면 그 소리가 나요') + '</small>' : '') + '</div>';
  }
  mathFig.add('svg', function (F) {
    addCss(); if (!F.s) return '';
    return '<div class="asvg"' + (F.mw ? ' style="max-width:' + (+F.mw) + 'px;margin:0 auto"' : '') + '><svg viewBox="' + esc(F.vb || '0 0 400 200') + '" xmlns="http://www.w3.org/2000/svg" role="img" font-family="inherit">' + clean(F.s) + '</svg></div>' + bar(F, '▶ 소리 듣기');
  });
  mathFig.add('snd', function (F) { addCss(); return bar(F, '🔊 들어 보기') || ''; });
  mathFig.add('art', function (F) {
    addCss(); if (!F.src) return '';
    var cap = F.hide ? '' : '<div class="acap"><b>' + esc(F.t ? '「' + F.t + '」' : '') + '</b><span>' + esc([F.a, F.y, F.m].filter(Boolean).join(' · ')) + '</span></div>';
    var src = '<div class="asrc">이미지: ' + (F.page ? '<a href="' + esc(F.page) + '" target="_blank" rel="noopener">위키미디어 공용</a>' : '위키미디어 공용') + (F.by ? ' · ' + esc(F.by) : '') + ' · ' + esc(F.lic || '퍼블릭 도메인') + '</div>';
    var ov = F.ov ? '<svg class="ov" viewBox="0 0 ' + (+F.w || 1000) + ' ' + (+F.h || 750) + '" preserveAspectRatio="none" style="display:none">' + clean(F.ov) + '</svg>' : '';
    var pts = F.pts && F.pts.length ? '<ol style="display:none">' + F.pts.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ol>' : '';
    var mw = (F.w && F.h && F.h > F.w * 1.05) ? ' style="max-width:' + Math.round(440 * F.w / F.h) + 'px;margin:0 auto"' : '';
    return '<div class="artw"><div class="aw"' + mw + '><img src="' + esc(F.src) + '" alt="' + esc(F.hide ? '작품 이미지' : (F.t || '') + ' ' + (F.a || '')) + '" loading="lazy" referrerpolicy="no-referrer"' + (F.w && F.h ? ' width="' + (+F.w) + '" height="' + (+F.h) + '"' : '') + '>' + ov
      + '<button type="button" class="zm" data-zoom="1">⤢ 크게 보기</button></div>' + cap + src
      + (ov || pts ? '<div class="chips"><button type="button" class="chip" data-ov="1">📐 구도선·감상 포인트</button></div>' + pts : '') + '</div>';
  });
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.sndb[data-snd]');
    if (b) {
      if (!MGSound.ok()) { alert('이 브라우저에서는 소리를 낼 수 없어요.'); return; }
      if (b.classList.contains('pl')) { MGSound.stop(); b.classList.remove('pl'); b.textContent = b.dataset.lab; return; }
      b.dataset.lab = b.dataset.lab || b.textContent; document.querySelectorAll('.sndb.pl').forEach(function (x) { x.classList.remove('pl'); x.textContent = x.dataset.lab; });
      b.classList.add('pl'); b.textContent = '■ 멈추기';
      MGSound.play(SND[+b.dataset.snd], function () { if (b.classList.contains('pl')) { b.classList.remove('pl'); b.textContent = b.dataset.lab; } });
      return;
    }
    var p = ev.target.closest && ev.target.closest('.asvg [data-p]');
    if (p) { MGSound.one(p.getAttribute('data-p')); p.classList.add('on'); setTimeout(function () { p.classList.remove('on'); }, 350); return; }
    var o = ev.target.closest && ev.target.closest('.artw [data-ov]');
    if (o) { var w = o.closest('.artw'), on = !o.classList.contains('on'); o.classList.toggle('on', on); w.querySelectorAll('.ov, ol').forEach(function (x) { x.style.display = on ? '' : 'none'; }); return; }
    var z = ev.target.closest && ev.target.closest('.artw [data-zoom]');
    if (z) {
      var wr = z.closest('.artw'), img = wr.querySelector('img'), t = wr.querySelector('.acap b'), m = document.createElement('div');
      m.className = 'artzoom'; m.innerHTML = '<div class="h"><span>' + (t ? t.textContent : '') + '</span><button type="button" aria-label="닫기">✕</button></div><div class="b"><img src="' + img.src + '" alt=""></div><div class="f">두 손가락으로 확대 · 밀어서 이동</div>';
      m.querySelector('button').onclick = function () { m.remove(); }; (document.getElementById('mg')||document.body).appendChild(m);
    }
  });
  document.addEventListener('error', function (ev) {   // 위키미디어가 잠시 거절(429)하면 한 번 더 불러온다
    var im = ev.target; if (!im || im.tagName !== 'IMG' || !im.closest || !im.closest('.artw') || im.dataset.re) return;
    im.dataset.re = '1'; setTimeout(function () { var u = im.src; im.src = ''; im.src = u; }, 1500 + Math.random() * 1500);
  }, true);
  window.addEventListener('hashchange', function () { MGSound.stop(); document.querySelectorAll('.artzoom').forEach(function (x) { x.remove(); }); });
})();
