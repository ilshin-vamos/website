/* 활동 내역 — 연령별 인스타그램 게시물 (PC·태블릿 4열, 스마트폰 2열)
   서버(site.insta)가 인트라넷 '인스타그램 연동'에서 켠 팀만 게시물을 돌려준다. 꺼져 있으면 안내와 버튼만 보인다. */
(function () {
  var box = document.querySelector('[data-ig]'); if (!box) return;
  var API = 'https://llakpweltuiznbmjbtem.supabase.co/functions/v1/intranet-api', KEY = 'sb_publishable_Xe4qLErIEcyQ2W5NCW_36Q_oNgyH7Xx';
  var team = box.getAttribute('data-ig'), user = box.getAttribute('data-user');
  var grid = box.querySelector('.ig-grid'), more = box.querySelector('.ig-more');
  var ICON = {
    album: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 3h12a2 2 0 0 1 2 2v12h-2V5H7z"/><rect x="3" y="7" width="14" height="14" rx="2"/></svg>',
    video: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>'
  };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function off() {
    grid.outerHTML = '<div class="ig-off"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg><p>최신 활동 사진과 영상은 인스타그램 <b>@' + esc(user) + '</b>에서 볼 수 있어요.</p><a class="ig-fl" href="https://www.instagram.com/' + esc(user) + '/" target="_blank" rel="noopener">인스타그램에서 보기</a></div>';
    if (more) more.hidden = true;
    var hb = box.querySelector('.ig-hd .ig-fl'); if (hb) hb.style.display = 'none';
  }
  function show(posts) {
    var shown = 0, STEP = window.matchMedia('(max-width:760px)').matches ? 8 : 12;
    function draw() {
      var h = '';
      posts.slice(shown, shown + STEP).forEach(function (p) {
        h += '<a class="ig-it" href="' + esc(p.url) + '" target="_blank" rel="noopener"><img src="' + esc(p.img) + '" alt="' + esc((p.cap || '').slice(0, 80)) + '" loading="lazy" referrerpolicy="no-referrer">' + (p.kind && ICON[p.kind] ? '<span class="k">' + ICON[p.kind] + '</span>' : '') + (p.cap ? '<span class="c">' + esc(p.cap) + '</span>' : '') + '</a>';
      });
      grid.insertAdjacentHTML('beforeend', h); shown += STEP;
      if (more) more.hidden = shown >= posts.length;
    }
    if (more) more.onclick = draw;
    draw();
  }
  grid.setAttribute('aria-busy', 'true');
  fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify({ action: 'site.insta', team: team }) })
    .then(function (r) { return r.json(); })
    .then(function (d) { grid.removeAttribute('aria-busy'); if (d && d.on && d.posts && d.posts.length) show(d.posts); else off(); })
    .catch(function () { grid.removeAttribute('aria-busy'); off(); });
})();
