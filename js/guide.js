/* 축구 정보 › 축구 공부 자료 (누구나 보는 읽을거리)
   원본은 풋볼노트 백업 GitHub 비공개 저장소(content/…)에만 있다. 서버('site.guide')가 꺼내 주고, 여기서 화면으로 그린다.
   - /guide        : #/ 자료 5개 · #/<자료> 목차 · #/<자료>/<주제> 본문
   - /football-info: 한국어 화면이면 게시판 위에 자료 카드 5개를 붙인다 */
(function () {
  var API = 'https://llakpweltuiznbmjbtem.supabase.co/functions/v1/intranet-api';
  var KEY = 'sb_publishable_Xe4qLErIEcyQ2W5NCW_36Q_oNgyH7Xx';
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var PACKS = [
    { k: 'psy', ico: '🧠', t: '스포츠 심리', who: '선수', d: '훈련 전, 경기 전, 경기 중, 경기 뒤, 힘든 시기에 꺼내 읽는 마음 훈련', c: '#6A4FD8' },
    { k: 'inj', ico: '🩹', t: '부상 예방과 치료', who: '선수 · 부모 · 지도자', d: '성장기 부상, 자주 생기는 부상, 예방 운동, 다친 직후 할 일, 병원 선택과 복귀', c: '#D2453B' },
    { k: 'son', ico: '👦', t: '아들 키우기', who: '부모 · 지도자', d: '축구하는 아들의 뇌·몸·마음 — 사춘기, 감정과 소통, 또래 관계, 부모와 아들', c: '#1F8A5B' },
    { k: 'pro', ico: '💼', t: '프로 축구선수 직업 탐구', who: '선수 · 부모', d: '프로의 하루와 수입, 프로가 되는 길, 계약과 제도, 몸과 마음, 은퇴 뒤 커리어', c: '#C77800' },
    { k: 'fk', ico: '⚽', t: '축구 지식 40', who: '선수 · 부모', d: '기술, 신체 능력, 축구 지능, 심리, 성장과 건강, 경기 관리, 진로 — 주제마다 확인 문제', c: '#1C5FD6' }
  ];
  var PK = {}; PACKS.forEach(function (p) { PK[p.k] = p; });
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var inl = function (s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); };
  var ARROW = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  /* ---------- 축구 정보 페이지: 자료 카드 ---------- */
  var board = document.querySelector('.bx[data-board="info"]');
  if (board) {
    if ((document.documentElement.lang || 'ko') !== 'ko') return;
    var box = document.createElement('section'); box.className = 'gd-home'; box.setAttribute('aria-label', '축구 공부 자료');
    box.innerHTML = '<div class="gd-hh"><h2>축구 공부 자료</h2><p>선수와 학부모님이 꼭 알아 두면 좋은 내용을 주제별로 정리했어요. 기본 주제는 누구나, 심화 주제는 선수 · 학부모 회원이 볼 수 있어요.</p></div>' + cards();
    board.parentNode.insertBefore(box, board);
    return;
  }
  var root = document.getElementById('gd'); if (!root) return;

  function cards() {
    return '<div class="gd-cards">' + PACKS.map(function (p) {
      return '<a class="gd-card" href="/guide#/' + p.k + '" style="--c:' + p.c + '"><span class="gd-ico" aria-hidden="true">' + p.ico + '</span><span class="gd-cb"><b>' + esc(p.t) + '</b><span class="gd-who">' + esc(p.who) + '</span><span class="gd-d">' + esc(p.d) + '</span></span><span class="gd-go">' + ARROW + '</span></a>';
    }).join('') + '</div>';
  }

  /* ---------- 자료 읽기 ---------- */
  var CACHE = {}, FK = {};
  var LS = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  // 홈페이지 선수·학부모·임직원 로그인과 같은 세션 (없으면 비회원 — 기본 주제만)
  function session() {
    if (LOCAL) return Promise.resolve(/[?&]as=member/.test(location.search) ? 'local' : null);
    if (LS('iv_keep') === '0' && !document.cookie.split('; ').some(function (c) { return c.indexOf('iv_alive=') === 0; })) return Promise.resolve(null);
    var s; try { s = JSON.parse(LS('iv-auth') || 'null'); } catch (e) { s = null; }
    if (!s || !s.access_token) return Promise.resolve(null);
    if (s.expires_at && s.expires_at * 1000 > Date.now() + 60000) return Promise.resolve(s.access_token);
    if (!s.refresh_token) return Promise.resolve(null);
    return fetch(API.replace('/functions/v1/intranet-api', '/auth/v1/token?grant_type=refresh_token'), { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify({ refresh_token: s.refresh_token }) })
      .then(function (r) { return r.ok ? r.json() : null; }).then(function (n) { if (!n || !n.access_token) return null; if (!n.expires_at) n.expires_at = Math.floor(Date.now() / 1000) + (n.expires_in || 3600); LS('iv-auth', JSON.stringify(n)); return n.access_token; }).catch(function () { return null; });
  }
  function ask(body) {
    if (LOCAL) return session().then(function (tk) {   // 시안: 로컬 사본 (?as=member 면 회원)
      return fetch('/__fn/' + body.pack + (body.file ? '-' + body.file : '') + (tk ? '' : '.guest') + '.json').then(function (r) { if (r.status === 404 && body.file && !tk) throw new Error('선수·학부모 회원만 볼 수 있어요. 로그인해 주세요.'); if (!r.ok) throw new Error('불러오지 못했어요.'); return r.json(); });
    });
    return session().then(function (tk) {
      return fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + (tk || KEY) }, body: JSON.stringify(Object.assign({ action: 'site.guide' }, body)) })
        .then(function (r) { return r.json().then(function (d) { if (!r.ok || d.error) throw new Error(d.error || '불러오지 못했어요.'); return d; }); });
    });
  }
  function fetchPack(k) {
    if (CACHE[k]) return Promise.resolve(CACHE[k]);
    return ask({ pack: k }).then(function (d) {
      var D = k === 'fk' ? PARSE.fk(d.toc) : PARSE[k === 'psy' || k === 'pro' ? 'md' : 'ch'](d.files, k), L = {};
      (d.locked || []).forEach(function (x) { L[String(x)] = 1; });
      flat(D).forEach(function (x) { if (k === 'fk' ? x.t.lock : L[tid(x.t)]) x.t.lock = true; });
      D.member = !!d.member; D.nLock = flat(D).filter(function (x) { return x.t.lock; }).length;
      CACHE[k] = D; return D;
    });
  }
  // 축구 지식 40은 목차만 먼저 받고, 주제 본문은 열 때 하나씩 받는다
  function fetchFk(id) {
    if (FK[id]) return Promise.resolve(FK[id]);
    return ask({ pack: 'fk', file: id }).then(function (d) { FK[id] = JSON.parse(d.text); return FK[id]; });
  }
  var sortKeys = function (o) { return Object.keys(o).sort(function (a, b) { return a.localeCompare(b, 'en', { numeric: true }); }); };
  var PARSE = {
    // 스포츠 심리 · 프로 축구선수: # 장 / ## 주제 / > 한 줄 / ### 소제목 / - 목록(두 칸 들여 쓰면 아래 목록) / 문단
    md: function (files) {
      var chs = [], ch = null, tp = null, sec = null;
      sortKeys(files).forEach(function (f) {
        var text = files[f].replace(/<!--[\s\S]*?-->/g, '');
        text.split('\n').forEach(function (raw) {
          var line = raw.replace(/\s+$/, ''); if (!line.trim()) return;
          var m;
          if ((m = line.match(/^# ([ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ]+)\.\s*(.+)$/))) { ch = { no: m[1], title: m[2], topics: [] }; chs.push(ch); tp = sec = null; return; }
          if (/^# /.test(line)) return;   // 파일 제목
          if ((m = line.match(/^## (\d+)\.\s*(.+)$/)) && ch) { tp = { id: String(+m[1]), n: +m[1], title: m[2], sub: '', secs: [] }; ch.topics.push(tp); sec = null; return; }
          if (!tp) return;
          if ((m = line.match(/^> ?(.*)$/))) { tp.sub += (tp.sub ? ' ' : '') + m[1]; return; }
          if ((m = line.match(/^### (.+)$/))) { sec = { h: m[1], items: [] }; tp.secs.push(sec); return; }
          if (!sec) { sec = { h: '', items: [] }; tp.secs.push(sec); }
          if ((m = line.match(/^ {2,}[-*] (.+)$/))) { var last = sec.items[sec.items.length - 1]; if (last && last.li) { (last.sub = last.sub || []).push(m[1]); return; } sec.items.push({ li: m[1] }); return; }
          if ((m = line.match(/^[-*] (.+)$/))) { sec.items.push({ li: m[1] }); return; }
          sec.items.push({ p: line.trim() });
        });
      });
      return { chs: chs };
    },
    // 부상 · 아들: ch*.json { ch, title, intro, topics: [{ id, title, sub, lead, sections: [{ h, p, ul, table }], tips, key, warn }] }
    ch: function (files) {
      var chs = sortKeys(files).map(function (f) { var d = JSON.parse(files[f]); return { no: String(d.ch), title: d.title, intro: d.intro, topics: d.topics || [] }; });
      var n = 0; chs.forEach(function (c) { c.topics.forEach(function (t) { t.n = ++n; }); });
      return { chs: chs };
    },
    // 축구 지식 40: 목차 [{ id, n, part, partTitle, title, range }] (본문 T01…T40.json { summary, points: [{ t, d, ex }], questions: [{ q, c, a, e }] }은 따로)
    fk: function (toc) {
      var chs = [], by = {};
      toc.forEach(function (d) { var c = by[d.part]; if (!c) { c = by[d.part] = { no: d.part, title: d.partTitle, topics: [] }; chs.push(c); } c.topics.push(d); });
      return { chs: chs };
    }
  };
  var tid = function (t) { return String(t.id); };
  var flat = function (D) { var a = []; D.chs.forEach(function (c) { c.topics.forEach(function (t) { a.push({ c: c, t: t }); }); }); return a; };

  /* ---------- 화면 ---------- */
  function route() {
    var p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean), k = p[0];
    if (!k || !PK[k]) return home();
    root.innerHTML = '<p class="gd-wait">불러오는 중…</p>';
    fetchPack(k).then(function (D) {
      if (!p[1]) return toc(k, D);
      var id = decodeURIComponent(p[1]);
      if (k !== 'fk') return topic(k, D, id);
      var hit = flat(D).filter(function (x) { return x.t.id === id; })[0]; if (hit && hit.t.lock) return topic(k, D, id);
      return fetchFk(id).then(function (full) { flat(D).forEach(function (x) { if (x.t.id === id) Object.assign(x.t, full); }); topic(k, D, id); });
    })
      .catch(function (e) { root.innerHTML = '<div class="gd-err"><p>' + esc(e.message || '자료를 불러오지 못했어요.') + '</p><button type="button" class="gd-btn" data-retry>다시 불러오기</button> <a class="gd-btn line" href="#/">자료 목록</a></div>'; var b = root.querySelector('[data-retry]'); if (b) b.onclick = route; });
  }
  var LOCK = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  var loginUrl = function () { return '/login?next=' + encodeURIComponent('/guide' + location.hash); };
  function guest(D) { return D.member || !D.nLock ? '' : '<div class="gd-guest">' + LOCK + '<div><b>로그인하지 않아도 기본 주제 ' + (flat(D).length - D.nLock) + '개를 볼 수 있어요.</b><p>' + LOCK.replace('15', '13').replace('15', '13') + ' 표시가 있는 심화 주제 ' + D.nLock + '개는 일신축구센터 선수 · 학부모 회원만 볼 수 있어요.</p></div><a class="gd-btn" href="' + loginUrl() + '">로그인</a></div>'; }
  function lockBody() { return '<div class="gd-lock"><span class="gd-lki">' + LOCK + '</span><b>선수 · 학부모 회원 전용 주제예요</b><p>일신축구센터 선수 · 학부모 계정으로 로그인하면 심화 주제까지 모두 볼 수 있어요.</p><a class="gd-btn" href="' + loginUrl() + '">로그인하기</a></div>'; }
  function setTitle(t) { document.title = (t ? t + ' | ' : '') + '축구 공부 자료 | 일신축구센터 바모스아카데미'; }
  function home() {
    setTitle('');
    root.innerHTML = '<div class="gd-hh"><h2>축구 공부 자료</h2><p>선수와 학부모님이 꼭 알아 두면 좋은 내용을 주제별로 정리했어요. 기본 주제는 누구나, 심화 주제는 선수 · 학부모 회원이 볼 수 있어요.</p></div>' + cards();
  }
  function crumb(k, extra) { var P = PK[k]; return '<nav class="gd-crumb" aria-label="위치"><a href="#/">축구 공부 자료</a><span>›</span>' + (extra ? '<a href="#/' + k + '">' + esc(P.t) + '</a><span>›</span><b>' + esc(extra) + '</b>' : '<b>' + esc(P.t) + '</b>') + '</nav>'; }
  function toc(k, D) {
    var P = PK[k], all = flat(D);
    setTitle(P.t);
    root.innerHTML = crumb(k) +
      '<header class="gd-top" style="--c:' + P.c + '"><span class="gd-ico" aria-hidden="true">' + P.ico + '</span><div><h2>' + esc(P.t) + '</h2><p>' + esc(P.d) + '</p><span class="gd-meta">' + D.chs.length + '개 장 · 주제 ' + all.length + '개 · ' + esc(P.who) + '</span></div></header>' + guest(D) +
      D.chs.map(function (c) {
        return '<section class="gd-ch" style="--c:' + P.c + '"><h3><span class="gd-no">' + esc(c.no) + '</span>' + esc(c.title) + '</h3>' + (c.intro ? '<p class="gd-intro">' + inl(c.intro) + '</p>' : '') +
          '<ol class="gd-list">' + c.topics.map(function (t) { return '<li' + (t.lock ? ' class="lk"' : '') + '><a href="#/' + k + '/' + encodeURIComponent(tid(t)) + '"><span class="gd-n">' + String(t.n).padStart(2, '0') + '</span><span class="gd-tt">' + inl(t.title) + (t.range ? '<small>' + esc(t.range) + '</small>' : '') + '</span>' + (t.lock ? '<span class="gd-lk">' + LOCK + '회원</span>' : ARROW) + '</a></li>'; }).join('') + '</ol></section>';
      }).join('');
    scrollTo(0, 0);
  }
  var SPECIAL = { '오늘의 한 문장': 'quote', '생각해 볼 질문': 'ask', '핵심 정리': 'key' };
  function mdBody(t) {
    return t.secs.map(function (s) {
      var kind = SPECIAL[s.h] || '', h = s.h ? '<h4>' + inl(s.h) + '</h4>' : '', out = '', ul = [];
      var flush = function () { if (ul.length) { out += '<ul>' + ul.join('') + '</ul>'; ul = []; } };
      s.items.forEach(function (it) { if (it.li) ul.push('<li>' + inl(it.li) + (it.sub ? '<ul>' + it.sub.map(function (x) { return '<li>' + inl(x) + '</li>'; }).join('') + '</ul>' : '') + '</li>'); else { flush(); out += '<p>' + inl(it.p) + '</p>'; } });
      flush();
      return '<section class="gd-sec' + (kind ? ' gd-' + kind : '') + '">' + h + out + '</section>';
    }).join('');
  }
  function chBody(t) {
    var s = (t.lead ? '<p class="gd-lead">' + inl(t.lead) + '</p>' : '') + (t.sections || []).map(function (x) {
      return '<section class="gd-sec">' + (x.h ? '<h4>' + inl(x.h) + '</h4>' : '') + (x.p || []).map(function (p) { return '<p>' + inl(p) + '</p>'; }).join('') +
        (x.ul && x.ul.length ? '<ul>' + x.ul.map(function (li) { return '<li>' + inl(li) + '</li>'; }).join('') + '</ul>' : '') +
        (x.table ? '<div class="gd-tw"><table><thead><tr>' + x.table.head.map(function (c) { return '<th>' + inl(c) + '</th>'; }).join('') + '</tr></thead><tbody>' + x.table.rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + inl(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' : '') + '</section>';
    }).join('');
    if (t.tips && t.tips.length) s += '<section class="gd-sec gd-tips"><h4>부모 · 지도자를 위한 팁</h4><ul>' + t.tips.map(function (x) { return '<li>' + inl(x) + '</li>'; }).join('') + '</ul></section>';
    if (t.key && t.key.length) s += '<section class="gd-sec gd-key"><h4>핵심 정리</h4><ul>' + t.key.map(function (x) { return '<li>' + inl(x) + '</li>'; }).join('') + '</ul></section>';
    if (t.warn) s += '<section class="gd-sec gd-warn"><h4>꼭 기억하세요</h4><p>' + inl(t.warn) + '</p></section>';
    return s;
  }
  function fkBody(t) {
    var s = '<p class="gd-lead">' + inl(t.summary) + '</p>' + (t.points || []).map(function (p, i) {
      return '<section class="gd-sec"><h4><span class="gd-pn">' + (i + 1) + '</span>' + inl(p.t) + '</h4><p>' + inl(p.d) + '</p>' + (p.ex && p.ex.length ? '<ul class="gd-ex">' + p.ex.map(function (x) { return '<li>' + inl(x) + '</li>'; }).join('') + '</ul>' : '') + '</section>';
    }).join('');
    if (t.questions && t.questions.length) s += '<section class="gd-sec gd-quiz"><h4>확인 문제 <small>' + t.questions.length + '문제 · 답을 누르면 바로 채점돼요</small></h4>' + t.questions.map(function (q, i) {
      return '<div class="gd-q" data-a="' + q.a + '"><p class="gd-qq"><b>' + (i + 1) + '.</b> ' + inl(q.q) + '</p><div class="gd-cs">' + q.c.map(function (c, j) { return '<button type="button" data-j="' + j + '"><span>' + '①②③④⑤'[j] + '</span>' + inl(c) + '</button>'; }).join('') + '</div><p class="gd-qe" hidden>' + inl(q.e) + '</p></div>';
    }).join('') + '<p class="gd-score" hidden></p></section>';
    return s;
  }
  function topic(k, D, id) {
    var P = PK[k], all = flat(D), i = -1;
    all.forEach(function (x, j) { if (tid(x.t) === id) i = j; });
    if (i < 0) { location.replace('#/' + k); return; }
    var c = all[i].c, t = all[i].t, prev = all[i - 1], next = all[i + 1];
    setTitle(t.title.replace(/\*\*/g, ''));
    var body = t.lock ? lockBody() : k === 'psy' || k === 'pro' ? mdBody(t) : k === 'fk' ? fkBody(t) : chBody(t);
    var nav = function (x, dir) { return x ? '<a class="gd-pv ' + dir + '" href="#/' + k + '/' + encodeURIComponent(tid(x.t)) + '"><small>' + (dir === 'p' ? '‹ 이전 주제' : '다음 주제 ›') + '</small><b>' + inl(x.t.title) + '</b></a>' : '<span></span>'; };
    root.innerHTML = crumb(k, c.no + '. ' + c.title) +
      '<article class="gd-art" style="--c:' + P.c + '"><div class="gd-ah"><span class="gd-chip">' + P.ico + ' ' + esc(P.t) + ' · ' + esc(c.no) + '. ' + esc(c.title) + '</span><h2><span class="gd-n">' + String(t.n).padStart(2, '0') + '</span>' + inl(t.title) + '</h2>' +
      (t.sub ? '<p class="gd-sub">' + inl(t.sub) + '</p>' : t.range ? '<p class="gd-sub">' + esc(t.range) + '</p>' : '') + '</div>' + body + '</article>' +
      '<nav class="gd-pvs" aria-label="주제 이동">' + nav(prev, 'p') + nav(next, 'n') + '</nav><p class="gd-back"><a class="gd-btn line" href="#/' + k + '">목차 보기</a></p>';
    var qs = root.querySelectorAll('.gd-q');
    qs.forEach(function (q) {
      q.querySelector('.gd-cs').addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b || q.classList.contains('done')) return;
        var a = +q.getAttribute('data-a'), j = +b.getAttribute('data-j');
        q.classList.add('done'); q.querySelectorAll('button').forEach(function (x, n) { x.disabled = true; if (n === a) x.classList.add('ok'); });
        if (j !== a) b.classList.add('no'); q.classList.add(j === a ? 'right' : 'wrong'); q.querySelector('.gd-qe').hidden = false;
        var done = root.querySelectorAll('.gd-q.done').length;
        if (done === qs.length) { var sc = root.querySelector('.gd-score'); sc.hidden = false; sc.textContent = qs.length + '문제 중 ' + root.querySelectorAll('.gd-q.right').length + '문제를 맞혔어요.'; }
      });
    });
    scrollTo(0, 0);
  }
  addEventListener('hashchange', route);
  route();
})();
