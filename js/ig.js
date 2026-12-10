/* 활동 내역 — 연령별 인스타그램 게시물 (PC·태블릿 4열, 스마트폰 2열)
   시안: 실제 연동 전까지 홈페이지 사진으로 자리만 보여 줌 */
(function () {
  var box = document.querySelector('[data-ig]'); if (!box) return;
  var team = box.getAttribute('data-ig'), user = box.getAttribute('data-user');
  var ICON = {
    album: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 3h12a2 2 0 0 1 2 2v12h-2V5H7z"/><rect x="3" y="7" width="14" height="14" rx="2"/></svg>',
    video: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>'
  };
  var IMGS = {
    u18: ['u18m-01','u18c-03','u18co-01','u18m-02','u18c-05','u18m-03','u18co-02','u18c-08','u18m-04','u18co-03','u18m-05','u18c-10'],
    u15: ['u15m-01','u15t-02','u15co-01','u15c-03','u15m-02','u15t-04','u15co-02','u15c-05','u15t-06','u15co-03','u15c-07','u15co-04'],
    u12: ['u12-train-1','u12-match-1','u12co-01','u12-train-2','u12m-01','u12-train-3','u12-match-2','u12co-02','u12-train-4','u12m-02','u12-train-5','u12co-03']
  };
  var posts = (IMGS[team] || []).map(function (n, i) {
    return { img: '/img/' + n + '.webp', url: 'https://www.instagram.com/' + user + '/', kind: i % 4 === 1 ? 'album' : (i % 5 === 2 ? 'video' : ''), cap: '인스타그램 게시물 글이 여기에 보여요.' };
  });
  var grid = box.querySelector('.ig-grid'), more = box.querySelector('.ig-more');
  var shown = 0, STEP = window.matchMedia('(max-width:760px)').matches ? 8 : 12;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function draw() {
    var h = '';
    posts.slice(shown, shown + STEP).forEach(function (p) {
      h += '<a class="ig-it" href="' + esc(p.url) + '" target="_blank" rel="noopener"><img src="' + esc(p.img) + '" alt="" loading="lazy">' + (p.kind ? '<span class="k">' + ICON[p.kind] + '</span>' : '') + '<span class="c">' + esc(p.cap) + '</span></a>';
    });
    grid.insertAdjacentHTML('beforeend', h); shown += STEP;
    if (more) more.hidden = shown >= posts.length;
  }
  if (more) more.addEventListener('click', draw);
  draw();
})();
