(function () {
  // full menu drawer
  var burger = document.querySelector('.burger'), drawer = document.getElementById('all-menu');
  function setMenu(open) {
    if (!drawer) return;
    drawer.hidden = !open;
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    if (open) { var x = drawer.querySelector('.dr-x'); if (x) x.focus(); }
    else { drawer.querySelectorAll('details[open]').forEach(function (d) { d.open = false; }); burger.focus(); }
  }
  if (burger) burger.addEventListener('click', function () { setMenu(true); });
  if (drawer) drawer.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer && !drawer.hidden) setMenu(false); });

  // keep the current tab visible on phones
  var on = document.querySelector('.tabs a.on');
  if (on && on.scrollIntoView && window.innerWidth < 761) on.scrollIntoView({ block: 'nearest', inline: 'center' });

  // home: 시설 / 차량 / 위치 tabs
  var seg = document.querySelectorAll('.seg [role=tab]');
  seg.forEach(function (t) {
    t.addEventListener('click', function () {
      seg.forEach(function (o) {
        var sel = o === t; o.setAttribute('aria-selected', String(sel));
        document.getElementById(o.getAttribute('aria-controls')).hidden = !sel;
      });
    });
  });

  // home: photo galleries with a sliding strip of 5
  document.querySelectorAll('.gal').forEach(function (g) {
    var data = JSON.parse(g.getAttribute('data-gal')), main = g.querySelector('.g-main img'), cap = g.querySelector('.g-cap');
    var track = g.querySelector('.g-track'), btns = g.querySelectorAll('.th button'), prev = g.querySelector('.g-arw.prev'), next = g.querySelector('.g-arw.next');
    var pages = Math.ceil(data.length / 5), page = 0;
    function show(i) {
      main.src = data[i][0]; main.alt = data[i][1] + ' 사진 ' + (i + 1);
      cap.textContent = data[i][1] + ' · ' + (i + 1) + ' / ' + data.length;
      btns.forEach(function (b, j) { b.setAttribute('aria-pressed', String(i === j)); });
    }
    function go(p) {
      page = Math.max(0, Math.min(pages - 1, p));
      track.style.transform = 'translateX(-' + (page * 100) + '%)';
      if (prev) prev.disabled = page === 0;
      if (next) next.disabled = page >= pages - 1;
    }
    btns.forEach(function (b, i) { b.addEventListener('click', function () { show(i); }); });
    if (prev) prev.addEventListener('click', function () { go(page - 1); });
    if (next) next.addEventListener('click', function () { go(page + 1); });
    // swipe on the strip
    var sx = null;
    track.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) go(page + (dx < 0 ? 1 : -1)); sx = null; });
  });

  // home: banner 펼치기 / 접기
  document.querySelectorAll('.exp').forEach(function (b) {
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') !== 'true', list = document.getElementById(b.getAttribute('aria-controls'));
      b.setAttribute('aria-expanded', String(open));
      b.querySelector('span').textContent = open ? '접기' : '펼치기';
      list.hidden = !open;
    });
  });

  // tab variants inside older pages (대학 자료 학년도, 시설 분류, 회원 전용 팀)
  document.querySelectorAll('.variants').forEach(function (box) {
    box.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-set]'); if (!btn) return;
      var set = JSON.parse(btn.getAttribute('data-set')), key = box.getAttribute('data-key');
      if (key in set) {
        box.querySelectorAll('.variant').forEach(function (v) { v.hidden = JSON.parse(v.getAttribute('data-state'))[key] !== set[key]; });
      } else {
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

  // 맨 위 '로그인' 버튼: 선수·학부모가 로그인해 있으면 이름을 보여 준다 (로그인 상태 유지를 끄고 브라우저를 닫았으면 지운다)
  try {
    var keepOff = localStorage.getItem('iv_keep') === '0' && document.cookie.split('; ').every(function (c) { return c.indexOf('iv_alive=') !== 0; });
    if (keepOff) localStorage.removeItem('iv_member');
    var who = localStorage.getItem('iv_member');
    if (who) document.querySelectorAll('.hd-r .pill:not(.inst-btn) .acct').forEach(function (s) { s.textContent = who; s.parentElement.setAttribute('aria-label', who + ' · 내 계정'); });
  } catch (e) {}
})();

/* 공유 버튼 (상단 맨 왼쪽): 스마트폰은 공유 창(카톡·문자 등), PC는 링크 복사 */
(function () {
  function toast(msg) {
    var t = document.createElement('div'); t.className = 'share-toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.appendChild(t); requestAnimationFrame(function () { t.classList.add('on'); });
    setTimeout(function () { t.classList.remove('on'); setTimeout(function () { t.remove(); }, 300); }, 2000);
  }
  function copy(url) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(url);
    return new Promise(function (ok, no) { var a = document.createElement('textarea'); a.value = url; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy') ? ok() : no(); } catch (e) { no(e); } a.remove(); });
  }
  document.querySelectorAll('[data-share]').forEach(function (b) {
    b.addEventListener('click', function () {
      var url = location.origin + location.pathname, title = document.title;
      var touch = window.matchMedia('(pointer:coarse)').matches;
      if (navigator.share && touch) { navigator.share({ title: title, url: url }).catch(function () {}); return; }
      copy(url).then(function () { toast('페이지 링크를 복사했어요'); }, function () { toast(url); });
    });
  });
})();
