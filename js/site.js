(function () {
  // mobile menu
  var b = document.querySelector('.burger'), m = document.getElementById('mnav');
  if (b && m) b.addEventListener('click', function () {
    var open = m.hidden; m.hidden = !open; b.setAttribute('aria-expanded', String(open));
    b.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  });
  // keep active sub tab visible on mobile
  var on = document.querySelector('.pt a.on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'center' });

  // hero carousel
  var hero = document.querySelector('.hero');
  if (hero) {
    var slides = hero.querySelectorAll('.slide'), dots = hero.querySelectorAll('.hero-dots button'), cur = 0, timer;
    var load = function (s) { s.querySelectorAll('[data-src],[data-srcset]').forEach(function (e) { if (e.dataset.src) { e.src = e.dataset.src; e.removeAttribute('data-src'); } if (e.dataset.srcset) { e.srcset = e.dataset.srcset; e.removeAttribute('data-srcset'); } }); };
    var go = function (n) {
      n = (n + slides.length) % slides.length; load(slides[n]); load(slides[(n + 1) % slides.length]);
      slides[cur].classList.remove('on'); dots[cur].removeAttribute('aria-current');
      cur = n; slides[cur].classList.add('on'); dots[cur].setAttribute('aria-current', 'true');
    };
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var start = function () { if (reduce) return; clearInterval(timer); timer = setInterval(function () { go(cur + 1); }, 5000); };
    hero.querySelector('.prev').addEventListener('click', function () { go(cur - 1); start(); });
    hero.querySelector('.next').addEventListener('click', function () { go(cur + 1); start(); });
    dots.forEach(function (d, i) { d.addEventListener('click', function () { go(i); start(); }); });
    setTimeout(function () { load(slides[1]); }, 1500);
    start();
  }
  // rotating banner (사업 부문)
  document.querySelectorAll('.blk-img.rot').forEach(function (box) {
    var imgs = box.querySelectorAll('img'), i = 0;
    setInterval(function () { imgs[i].classList.add('off'); i = (i + 1) % imgs.length; imgs[i].classList.remove('off'); }, 4000);
  });

  // tab variants (대학 자료 학년도, 시설 분류, 회원 전용 팀)
  document.querySelectorAll('.variants').forEach(function (box) {
    box.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-set]'); if (!btn) return;
      var set = JSON.parse(btn.getAttribute('data-set')), key = box.getAttribute('data-key');
      if (key in set) {
        box.querySelectorAll('.variant').forEach(function (v) { v.hidden = JSON.parse(v.getAttribute('data-state'))[key] !== set[key]; });
        var shown = box.querySelector('.variant:not([hidden])'), first = shown && shown.querySelector('[data-set][aria-selected],[role=tab][aria-selected="true"]');
        if (first) first.focus({ preventScroll: true });
      } else {
        // thumbnail → main photo
        var v = btn.closest('.variant'), big = v && v.querySelector('img[style*="16/9"]'), th = btn.querySelector('img');
        if (big && th) { big.src = th.src; big.alt = btn.getAttribute('aria-label') || ''; }
      }
    });
  });

  // board search (client-side filter)
  document.querySelectorAll('.bd-search').forEach(function (inp) {
    var board = inp.closest('label').parentElement.parentElement;
    inp.addEventListener('input', function () {
      var q = inp.value.trim().toLowerCase();
      board.querySelectorAll('.bd-row').forEach(function (r) { r.hidden = q && r.textContent.toLowerCase().indexOf(q) < 0; });
    });
  });

  // login form (회원 기능 준비 중)
  var lf = document.querySelector('.page input[autocomplete="current-password"]');
  if (lf) {
    var wrap = lf.closest('div[style*="max-width:400px"]');
    var btn = wrap && wrap.querySelector('button');
    if (btn) btn.addEventListener('click', function (e) {
      e.preventDefault();
      var msg = wrap.querySelector('.form-msg');
      if (!msg) { msg = document.createElement('p'); msg.className = 'form-msg'; msg.setAttribute('role', 'status'); btn.after(msg); }
      msg.textContent = '새 홈페이지의 회원 기능을 준비하고 있습니다. 문의: 1533-0567';
    });
  }
})();
