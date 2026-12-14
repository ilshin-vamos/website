/* 지도자 — 지도자 카드(사진 · 직책 · 이름 · 약력 · 자격증)를 그린다.
   내용은 인트라넷 › 홈페이지 관리 › (팀) › 지도자 에서 고친다 (서버 site.coaches, 배포 필요 없음).
   서버에 아직 저장된 내용이 없거나 연결이 안 되면 페이지에 이미 있는 카드를 그대로 둔다.
   자료: { coaches: [ { role, name, photo, groups: [ { h(약력·자격증), items: [ { t(글), b(굵게) } ] } ] } ] } — 위에서부터 차례 */
(function () {
  var API = 'https://llakpweltuiznbmjbtem.supabase.co/functions/v1/intranet-api';
  var KEY = 'sb_publishable_Xe4qLErIEcyQ2W5NCW_36Q_oNgyH7Xx';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var UL = 'margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px;font-size:15px;line-height:1.75;color:#3A3F4B;word-break:keep-all';
  function col(g) {
    var items = (g.items || []).filter(function (x) { return x && String(x.t || '').trim(); });
    return '<div style="display:flex;flex-direction:column;gap:8px"><h3 style="margin:0;font-size:15px;font-weight:700;color:#0E1A33">' + esc(g.h) + '</h3><ul style="' + UL + '">'
      + items.map(function (x) { return '<li>' + (x.b ? '<strong style="color:#0E1A33;font-weight:700">' + esc(x.t) + '</strong>' : esc(x.t)) + '</li>'; }).join('') + '</ul></div>';
  }
  function card(c) {
    var gs = (c.groups || []).filter(function (g) { return g && (g.items || []).some(function (x) { return x && String(x.t || '').trim(); }); });
    var body = gs.length > 1 ? '\n      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:28px">\n        ' + gs.map(col).join('\n        ') + '\n      </div>' : gs.length ? '\n      ' + col(gs[0]) : '';
    return '<section style="border:1px solid #E3E6EC;border-radius:14px;padding:28px;display:flex;flex-direction:column;gap:16px">\n      <div style="display:flex;align-items:center;gap:16px">'
      + (c.photo ? '<img src="' + esc(c.photo) + '" alt="' + esc((c.role ? c.role + ' ' : '') + c.name) + '" loading="lazy" style="width:88px;height:113px;object-fit:cover;border-radius:10px;display:block;flex:none">' : '')
      + '<div style="display:flex;flex-direction:column;gap:4px"><span data-tx style="font-size:14px;font-weight:700;color:#D02A33">' + esc(c.role) + '</span><h2 style="margin:0;font-size:26px;font-weight:900;color:#0E1A33;letter-spacing:2px">' + esc(c.name) + '</h2></div></div>'
      + body + '\n    </section>';
  }
  window.IXcoaches = { card: card };   // 인트라넷 미리 보기에서도 같은 모양으로 쓴다
  var box = document.querySelector('[data-coaches]');
  if (!box) return;
  var team = box.getAttribute('data-coaches');

  fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify({ action: 'site.coaches', team: team }) })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) {
      var d = j && j.data;
      if (!d || !Array.isArray(d.coaches)) return;
      box.innerHTML = d.coaches.filter(function (c) { return c && (c.name || c.role); }).map(card).join('\n    ');
    })
    .catch(function () {});
})();
