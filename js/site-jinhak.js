/* 진학 결과 — 연도별 줄을 누르면 진학한 팀·학교 목록이 창으로 뜬다.
   내용은 인트라넷 › 홈페이지 관리 › (팀) › 진학 결과 에서 고친다 (서버 site.jinhak, 배포 필요 없음).
   서버에 아직 저장된 내용이 없거나 연결이 안 되면 페이지 안의 기본 내용(#jinhak-seed)을 보여 준다.
   자료: { years: [ { year, date, title, items: [ { area(지역), name(팀·학교), n(인원) } ] } ] } — 위에서부터 최신 */
(function () {
  var API = 'https://llakpweltuiznbmjbtem.supabase.co/functions/v1/intranet-api';
  var KEY = 'sb_publishable_Xe4qLErIEcyQ2W5NCW_36Q_oNgyH7Xx';
  var box = document.querySelector('[data-jinhak]');
  if (!box) return;
  var team = box.getAttribute('data-jinhak'), data = null;
  try { data = JSON.parse((document.getElementById('jinhak-seed') || {}).textContent || 'null'); } catch (e) {}

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function years() { return ((data && data.years) || []).filter(function (y) { return y && (y.title || y.year); }); }
  function titleOf(y) { return y.title || (y.year + '년도 진학 결과'); }

  function draw() {
    var ys = years();
    box.innerHTML = ys.length ? ys.map(function (y, k) {
      return '<button type="button" class="jh-row" data-jh="' + k + '"><span class="jh-t">' + esc(titleOf(y)) + '</span><span class="jh-d">' + esc(y.date || '') + '<span class="jh-go" aria-hidden="true">›</span></span></button>';
    }).join('') : '<p class="jh-empty">아직 올라온 진학 결과가 없어요.</p>';
  }

  function open(y, from) {
    var items = (y.items || []).filter(function (x) { return x && (x.name || x.area); });
    var people = items.reduce(function (s, x) { var n = parseInt(x.n, 10); return s + (n > 0 ? n : 0); }, 0);
    var sum = items.length + '개 팀 · 학교' + (people ? ' · ' + people + '명' : '');
    var bg = document.createElement('div');
    bg.className = 'modal-bg';
    bg.innerHTML = '<div class="modal jh-pop" role="dialog" aria-modal="true" aria-label="' + esc(titleOf(y)) + '">'
      + '<button type="button" class="jh-x" aria-label="닫기">×</button>'
      + '<span class="jh-eb">' + esc(y.year ? y.year + '년도 고등부 진학 확정' : '진학 확정') + '</span>'
      + '<h3>' + esc(titleOf(y)) + '</h3>'
      + '<p class="jh-sum">' + esc(sum) + (y.date ? ' · ' + esc(y.date) : '') + '</p>'
      + (items.length ? '<ul class="jh-items">' + items.map(function (x) {
        return '<li>' + (x.area ? '<span class="jh-area">' + esc(x.area) + '</span>' : '') + '<strong>' + esc(x.name) + '</strong>' + (parseInt(x.n, 10) > 0 ? '<span class="jh-n">' + parseInt(x.n, 10) + '명</span>' : '') + '</li>';
      }).join('') + '</ul>' : '<p class="jh-empty">내용을 준비 중이에요.</p>')
      + '</div>';
    document.body.appendChild(bg);
    var ov = document.body.style.overflow; document.body.style.overflow = 'hidden';
    var x = bg.querySelector('.jh-x');
    function close() { bg.remove(); document.body.style.overflow = ov; document.removeEventListener('keydown', key); if (from) from.focus(); }
    function key(e) { if (e.key === 'Escape') close(); }
    x.addEventListener('click', close);
    bg.addEventListener('click', function (e) { if (e.target === bg) close(); });
    document.addEventListener('keydown', key);
    x.focus();
  }

  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-jh]'); if (!b) return;
    var y = years()[+b.getAttribute('data-jh')]; if (y) open(y, b);
  });
  draw();

  fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify({ action: 'site.jinhak', team: team }) })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) { if (j && j.data && Array.isArray(j.data.years)) { data = j.data; draw(); } })
    .catch(function () {});
})();
