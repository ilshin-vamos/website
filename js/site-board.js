/* 홈페이지 게시판 (고등부·중등부·초등부: 대회·리그 · 선수단 · 영상 자료 · 소식 뉴스 · 회원 전용 / 유치부 공지 / 축구 정보 · 축구계 네트워크 · 업무 제휴)
   글은 인트라넷에서 쓰고 고친다 → 서버(intranet-api 'site.board')에서 공개된 글만 받아 그린다.
   페이지 안의 #bd-seed 는 처음 그릴 때 쓰는 사본(검색 노출 · 서버가 늦을 때). 서버 글이 오면 그걸로 다시 그린다. */
(function () {
  var root = document.querySelector('.bx[data-board]'); if (!root) return;
  var BOARD = root.getAttribute('data-board');
  var API = 'https://llakpweltuiznbmjbtem.supabase.co/functions/v1/intranet-api';
  var KEY = 'sb_publishable_Xe4qLErIEcyQ2W5NCW_36Q_oNgyH7Xx';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var SEARCH = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
  var PLAY = '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  var ARROW = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var X = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var ytThumb = function (id) { return 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'; };
  var byDate = function (a, b) { return (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || String(b.date).localeCompare(String(a.date)); };
  var meta = function (p, extra) { return '<p class="bx-meta">' + esc(p.date) + (p.hits ? ' · 조회 ' + p.hits : '') + (extra || '') + '</p>'; };
  var cnt = function (L, f) { return L.filter(f).length; };

  function head(title, n, lead, chips) {
    return '<div class="bx-hd"><div><h2>' + esc(title) + '<em>' + n + '</em></h2><p>' + lead + '</p></div><label class="bx-search">' + SEARCH + '<input class="bx-q" type="search" placeholder="검색" aria-label="' + esc(title) + ' 검색"></label></div>' +
      (chips ? '<div class="bx-chips" role="group" aria-label="분류">' + chips.filter(function (c) { return c[2]; }).map(function (c, i) { return '<button type="button" data-f="' + esc(c[0]) + '" aria-pressed="' + (i === 0) + '">' + esc(c[1]) + '<span>' + c[2] + '</span></button>'; }).join('') + '</div>' : '');
  }
  function byYear(L, key, fn) {
    var ys = []; L.forEach(function (p) { var y = key(p); if (ys.indexOf(y) < 0) ys.push(y); });
    return ys.map(function (y) { return '<section class="bx-grp"><h3 class="bx-year">' + esc(y) + '<small>시즌</small></h3>' + fn(L.filter(function (p) { return key(p) === y; })) + '</section>'; }).join('');
  }
  var ymY = function (p) { return String(p.ym || p.date).slice(0, 4); };
  var ymM = function (p) { return +(String(p.ym || p.date).split(/[.\-]/)[1] || 0); };

  /* ---------- 목록 그리기 ---------- */
  var TEAM = { u18: { n: 'U-18', full: '일신FC U-18', lv: '고등', ig: 'ilshin_football_center_u18' }, u15: { n: 'U-15', full: '일신축구센터 바모스FC U-15', lv: '중등', ig: 'ilshin_fc_vamos_u15' }, u12: { n: 'U-12', full: '일신축구센터 바모스FC U-12', lv: '초등', ig: 'ilshin_fc_vamos_academy' } };
  var T = TEAM[BOARD.split('-')[0]] || TEAM.u15;
  var KIND = (BOARD.match(/-(games|squad|videos|news|member)$/) || [])[1];
  var R = {
    'games': function (L) {
      var kind = function (p) { return /리그/.test(p.title) ? '리그' : '대회'; };
      var rec = function (p) { var w = 0, d = 0, l = 0; (p.games || []).forEach(function (g) { if (g.team && g.team !== T.n && /^U-\d+$/.test(g.team)) return; g.rows.forEach(function (r) { if (r.res === '승') w++; else if (r.res === '무') d++; else if (r.res === '패') l++; }); }); return w + d + l ? w + '승 ' + d + '무 ' + l + '패' : ''; };
      return head('대회 · 리그', L.length, '공식 대회와 전국 ' + T.lv + ' 축구리그에서 거둔 결과를 시즌별로 모았어요. 카드를 누르면 경기별 점수를 볼 수 있어요.', [['all', '전체', L.length], ['대회', '대회', cnt(L, function (p) { return kind(p) === '대회'; })], ['리그', '리그', cnt(L, function (p) { return kind(p) === '리그'; })]]) +
        byYear(L, ymY, function (G) {
          return '<div class="gm-list">' + G.map(function (p) {
            var bd = (p.badges || []).map(function (t) { return '<span class="gm-res top">' + esc(t) + '</span>'; }).join('');
            var r = rec(p);
            return '<button type="button" class="bx-it gm" data-cat="' + kind(p) + '" data-id="' + esc(p.id) + '"><div class="gm-m"><b>' + ymM(p) + '</b><span>월</span></div><div class="gm-b"><span class="gm-k ' + (kind(p) === '리그' ? 'lg' : '') + '">' + kind(p) + '</span><h4>' + esc(p.title) + '</h4><div class="gm-rs">' + bd + (r ? '<span class="gm-res">' + esc(r) + '</span>' : '') + '</div>' + meta(p) + '</div><span class="bx-go">' + ARROW + '</span></button>';
          }).join('') + '</div>';
        });
    },
    'squad': function (L) {
      var cur = L[0], rest = L.slice(1);
      var img = function (p, cls) { return p.thumb ? '<img class="' + cls + '" src="' + esc(p.thumb) + '" alt="" loading="lazy">' : ''; };
      return head('선수단', L.length, '시즌마다 새로 꾸린 ' + T.full + ' 선수단이에요. 사진을 누르면 크게 볼 수 있어요.') +
        (cur ? '<button type="button" class="bx-it sq-now" data-cat="all" data-id="' + esc(cur.id) + '">' + img(cur, 'sq-ph') + '<div class="sq-cap"><span class="sq-lab">현재 선수단</span><h3>' + esc(cur.ym) + ' · ' + esc(cur.title) + ((cur.tags || [])[0] ? ' <small>' + esc(cur.tags[0]) + '</small>' : '') + '</h3>' + meta(cur) + '</div></button>' : '') +
        byYear(rest, ymY, function (G) { return '<div class="sq-grid">' + G.map(function (p) { return '<button type="button" class="bx-it sq" data-cat="all" data-id="' + esc(p.id) + '">' + img(p, 'sq-th') + '<div class="sq-b"><span class="sq-ym">' + esc(p.ym) + ((p.tags || [])[0] ? ' · ' + esc(p.tags[0]) : '') + '</span><h4>' + esc(p.title) + '</h4>' + meta(p) + '</div></button>'; }).join('') + '</div>'; });
    },
    'videos': function (L) {
      var cat = function (p) { return /^대회/.test(p.title) ? '대회' : /^리그/.test(p.title) ? '리그' : /^연습/.test(p.title) ? '연습경기' : '훈련'; };
      var C = ['대회', '리그', '연습경기', '훈련'];
      return head('영상 자료', L.length, '대회·리그 경기와 훈련 장면을 영상으로 남겨요. 카드를 누르면 바로 재생돼요.', [['all', '전체', L.length]].concat(C.map(function (c) { return [c, c, cnt(L, function (p) { return cat(p) === c; })]; }))) +
        '<div class="vd-ch"><a class="yt" href="https://www.youtube.com/@ILSHIN-VAMOS" target="_blank" rel="noopener"><span><small>YOUTUBE</small><b>일신축구센터 바모스 FC</b></span>' + ARROW + '</a>' + (T.ig ? '<a class="ig" href="https://www.instagram.com/' + T.ig + '/" target="_blank" rel="noopener"><span><small>INSTAGRAM</small><b>@' + T.ig + '</b></span>' + ARROW + '</a>' : '') + '</div>' +
        '<div class="vd-grid">' + L.map(function (p) {
          var m = String(p.title).match(/^(.+?)\s*\((.+)\)\s*(.*)$/) || [0, p.title, '', ''];
          var n = (p.body || []).filter(function (b) { return b.t === 'yt'; }).length;
          return '<button type="button" class="bx-it vd" data-cat="' + cat(p) + '" data-id="' + esc(p.id) + '"><div class="vd-th">' + (p.thumb ? '<img src="' + esc(p.thumb) + '" alt="" loading="lazy">' : '') + '<span class="vd-k c-' + C.indexOf(cat(p)) + '">' + esc(m[1]) + '</span><span class="vd-p">' + PLAY + '</span>' + (n > 1 ? '<span class="vd-n">영상 ' + n + '개</span>' : '') + '<span class="vd-g">' + esc((p.tags || [])[0] || '') + '</span></div><div class="vd-b"><h4>' + esc(m[2] || m[1]) + '</h4>' + (m[3] && m[3] !== '영상' ? '<p>' + esc(m[3]) + '</p>' : '') + meta(p) + '</div></button>';
        }).join('') + '</div>';
    },
    'news': function (L) {
      var rest = L;
      var tag = function (p) { return (p.tags || [])[0] ? '<span class="nw-tag">' + esc(p.tags[0]) + '</span>' : ''; };
      return head('소식 · 뉴스', L.length, '선수 선발, 전지훈련, 졸업생 소식 등 ' + T.n + ' 선수단의 이야기를 전해요.') +
        '<div class="nw-grid">' + rest.map(function (p) { return '<button type="button" class="bx-it nw" data-cat="all" data-id="' + esc(p.id) + '"><div class="nw-im">' + (p.thumb ? '<img src="' + esc(p.thumb) + '" alt="" loading="lazy">' : '') + '</div><div class="nw-b">' + tag(p) + '<h4>' + esc(p.title) + '</h4>' + meta(p) + '</div></button>'; }).join('') + '</div>';
    },
    'member': function (L) {
      var cat = function (p) { var t = p.title; return /^진학/.test(t) ? '진학경기' : /스토브/.test(t) ? '스토브리그' : /^연습/.test(t) ? '연습경기' : /리그/.test(t) ? '리그' : /^대회/.test(t) ? '대회' : '기타'; };
      var C = ['대회', '리그', '진학경기', '스토브리그', '연습경기', '기타'];
      var lk = L.some(function (p) { return p.locked; });
      return head('경기 전체 영상', L.length, T.full + '이 치른 대회·리그·진학경기·연습경기의 전체 영상이에요. ' + (lk ? '목록은 누구나 볼 수 있고, 영상은 선수·학부모 회원만 볼 수 있어요.' : '카드를 누르면 바로 재생돼요.'), [['all', '전체', L.length]].concat(C.map(function (c) { return [c, c, cnt(L, function (p) { return cat(p) === c; })]; }))) +
        (lk ? '<div class="mb-bar"><span class="mb-lock s">' + LOCK + '</span><p><b>회원 전용 영상</b>선수·학부모 회원으로 로그인하면 모든 경기 영상을 볼 수 있어요.</p><a class="btn-y" href="' + loginUrl() + '">회원 로그인</a></div>' : '') +
        '<div class="vd-grid">' + L.map(function (p) {
          var m = String(p.title).match(/^(.+?)\s*\((.+)\)\s*(.*)$/) || [0, p.title, '', ''];
          var n = (p.body || []).filter(function (b) { return b.t === 'yt'; }).length;
          if (p.locked) n = p.n || 1;
          return '<button type="button" class="bx-it vd' + (p.locked ? ' lk' : '') + '" data-cat="' + cat(p) + '" data-id="' + esc(p.id) + '"><div class="vd-th' + (p.locked ? ' vd-lk' : '') + '">' + (p.thumb && !p.locked ? '<img src="' + esc(p.thumb) + '" alt="" loading="lazy">' : '') + (p.locked ? '<span class="vd-lkm"><b>' + esc(String(p.date || '').slice(5).replace('-', '.')) + '</b><small>' + esc(m[2] || '') + '</small></span>' : '') + '<span class="vd-k c-' + Math.min(3, C.indexOf(cat(p))) + '">' + esc(m[1]) + '</span><span class="vd-p">' + (p.locked ? LOCK : PLAY) + '</span>' + (n > 1 ? '<span class="vd-n">영상 ' + n + '개</span>' : '') + '<span class="vd-g">' + (p.locked ? '회원 전용' : '전체 경기') + '</span></div><div class="vd-b"><h4>' + esc(m[2] || m[1]) + '</h4>' + meta(p) + '</div></button>';
        }).join('') + '</div>';
    },
    'alliance': function (L) {
      return head('제휴 업체', L.length, '선수들의 부상 치료와 법률 자문을 함께하는 제휴 기관이에요. 카드를 누르면 제휴 내용을 볼 수 있어요.') +
        '<div class="al-grid">' + L.map(function (p) { return '<button type="button" class="bx-it al" data-cat="all" data-id="' + esc(p.id) + '"><div class="al-im">' + (p.thumb ? '<img src="' + esc(p.thumb) + '" alt="" loading="lazy">' : '') + '</div><div class="al-b"><span class="al-ym">' + esc(String(p.ym || '').replace('.', '년 ') + (p.ym ? '월' : '')) + ' 업무 제휴</span><h4>' + esc(p.title) + '</h4></div><span class="bx-go">' + ARROW + '</span></button>'; }).join('') + '</div>';
    },
    'kinder-notice': function (L) {
      return '<div class="kn">' + L.map(function (p) { return '<article class="kn-it"><span class="kn-lab">공지</span><h3>' + esc(p.title) + '</h3>' + bodyHtml(p) + '</article>'; }).join('') + '</div>';
    },
    'info': function (L) {
      var cat = function (p) { return /^축구 TIP/.test(p.cat) ? '축구 TIP' : /경기 영상/.test(p.cat) ? '프로 경기 영상' : '어플 설치'; };
      var C = ['축구 TIP', '프로 경기 영상', '어플 설치'];
      var best = L.slice().sort(function (a, b) { return (b.hits || 0) - (a.hits || 0); })[0];
      var rest = L.filter(function (p) { return p !== best; });
      var card = function (p) {
        var k = C.indexOf(cat(p)), t = p.title, body = '<h4>' + esc(t) + '</h4>', m = String(t).match(/^(.+?) - (.+?) vs (.+?) (\d{8})$/);
        if (m) body = '<span class="if-lg">' + esc(m[1]) + ' · ' + m[4].slice(0, 4) + '.' + m[4].slice(4, 6) + '.' + m[4].slice(6) + '</span><div class="if-vs"><b>' + esc(m[2]) + '</b><i>VS</i><b>' + esc(m[3]) + '</b></div>';
        return '<button type="button" class="bx-it if k' + k + '" data-cat="' + cat(p) + '" data-id="' + esc(p.id) + '">' + (p.thumb ? '<div class="if-im"><img src="' + esc(p.thumb) + '" alt="" loading="lazy">' + (/youtube|ytimg/.test(p.thumb) ? '<span class="vd-p sm">' + PLAY + '</span>' : '') + '</div>' : '') + '<div class="if-b"><span class="if-k k' + k + '">' + esc(p.cat) + '</span>' + body + meta(p) + '</div></button>';
      };
      return head('축구 정보', L.length, '선수와 학부모님께 도움이 되는 축구 지식과 볼 만한 프로 경기를 모았어요.', [['all', '전체', L.length]].concat(C.map(function (c) { return [c, c, cnt(L, function (p) { return cat(p) === c; })]; }).filter(function (x) { return x[2] > 0; }))) +
        (best ? '<button type="button" class="bx-it if-top" data-cat="' + cat(best) + '" data-id="' + esc(best.id) + '"><div><span class="if-lab">가장 많이 본 글</span><span class="if-k">' + esc(best.cat) + '</span><h3>' + esc(best.title) + '</h3>' + meta(best) + '<span class="if-more">읽어 보기 ' + ARROW + '</span></div>' + (best.thumb ? '<img class="if-tim" src="' + esc(best.thumb) + '" alt="" loading="lazy">' : '') + '</button>' : '') +
        '<div class="if-grid">' + rest.map(card).join('') + '</div>';
    },
    'network': function (L) {
      var CT = { 'South Korea': ['한국', 'kr'], 'Japan': ['일본', 'jp'], 'Germany': ['독일', 'de'], 'Belgium': ['벨기에', 'be'] };
      var info = function (p) {
        var t = String(p.title), k;
        if (/Pro Contract/.test(p.kind)) k = '프로 계약 지원'; else if (/Agent/.test(t)) k = '에이전트'; else if (/Pro Manager/.test(t)) k = '프로 감독'; else if (/Pro Footballer/.test(t)) k = '프로 선수'; else if (/UEFA/.test(t)) k = '경기 관전'; else k = '구단 방문';
        var c = null; Object.keys(CT).forEach(function (x) { if (t.indexOf(x) >= 0) c = CT[x]; }); if (!c && /UEFA/.test(t)) c = ['유럽', 'eu'];
        var m = t.match(/^(.*?)\s*\((South Korea|Japan|Germany|Belgium)\s*"([^"]+)"(?:\s*-\s*"([^"]+)")?\)\s*(.*)$/), main, sub = '';
        if (m) { main = m[1].replace(/^with (Pro Manager|Pro Footballer|Agent)\s*/, ''); sub = [m[4], m[3]].filter(Boolean).join(' · ') + (m[5] ? ' · ' + m[5] : ''); }
        else if (/UEFA/.test(t)) { main = t.split(' | ')[1] || t; sub = 'UEFA YOUTH LEAGUE'; }
        else main = t.replace(/^with (Agent)\s*/, '');
        return { k: k, c: c, main: main.replace(/"/g, ''), sub: sub };
      };
      var I = L.map(function (p) { return [p, info(p)]; });
      var cts = [['all', '전체', L.length]]; ['한국', '일본', '독일', '벨기에', '유럽'].forEach(function (n) { var c = cnt(I, function (x) { return x[1].c && x[1].c[0] === n; }); if (c) cts.push([n, n, c]); });
      var ks = ['구단 방문', '에이전트', '프로 선수', '프로 감독', '프로 계약 지원', '경기 관전'];
      var last = null;
      return head('축구계 네트워크', L.length, '국내외 구단·지도자·에이전트·프로 선수와 만나며 넓혀 온 네트워크예요. 선수들의 진로와 이어집니다.', cts) +
        '<div class="nk-stats">' + ks.map(function (k) { var n = cnt(I, function (x) { return x[1].k === k; }); return n ? '<div><b>' + n + '</b><span>' + k + '</span></div>' : ''; }).join('') + '</div><div class="nk-tl">' +
        I.map(function (x) {
          var p = x[0], f = x[1], ym = p.ym || p.date.slice(0, 7), lab = ym !== last ? '<div class="nk-d"><b>' + ym.slice(0, 4) + '</b><span>' + (+ym.slice(5, 7)) + '월</span></div>' : '<div class="nk-d"></div>'; last = ym;
          return '<div class="bx-it nk" data-cat="' + (f.c ? f.c[0] : '') + '">' + lab + '<div class="nk-dot"></div><button type="button" class="nk-c" data-id="' + esc(p.id) + '">' + (p.thumb ? '<img class="nk-im" src="' + esc(p.thumb) + '" alt="" loading="lazy">' : '') + '<div class="nk-t"><div class="nk-tags"><span class="nk-k">' + f.k + '</span>' + (f.c ? '<span class="nk-ct ' + f.c[1] + '">' + f.c[0] + '</span>' : '') + '</div><h4>' + esc(f.main) + '</h4>' + (f.sub ? '<p class="nk-s">' + esc(f.sub) + '</p>' : '') + meta(p) + '</div></button></div>';
        }).join('') + '</div>';
    }
  };

  /* ---------- 글 보기 (창) ---------- */
  function bodyHtml(p) {
    var h = '';
    if (p.games && p.games.length) {
      h += p.games.map(function (g) {
        var w = 0, d = 0, l = 0; g.rows.forEach(function (r) { if (r.res === '승') w++; else if (r.res === '무') d++; else l++; });
        return '<section class="gt"><div class="gt-h"><b>' + esc(g.team || 'U-15') + '</b><span>' + w + '승 ' + d + '무 ' + l + '패</span></div><table><thead><tr><th>경기</th><th>상대</th><th>점수</th><th>결과</th></tr></thead><tbody>' +
          g.rows.map(function (r) { return '<tr><td>' + esc(r.stage) + '</td><td>' + esc(r.opp) + '</td><td class="gt-s">' + esc(r.score) + '</td><td><span class="gt-r ' + ({ '승': 'w', '무': 'd', '패': 'l' }[r.res] || '') + '">' + esc(r.res) + '</span></td></tr>'; }).join('') + '</tbody></table></section>';
      }).join('');
      if (p.summary) h += '<p class="gt-sum">' + esc(p.summary) + '</p>';
    }
    var ul = false;
    (p.body || []).forEach(function (b) {
      if (b.t !== 'li' && ul) { h += '</ul>'; ul = false; }
      if (b.t === 'p') h += '<p>' + esc(b.v) + '</p>';
      else if (b.t === 'h') h += '<h3>' + esc(b.v) + '</h3>';
      else if (b.t === 'li') { if (!ul) { h += '<ul>'; ul = true; } h += '<li>' + esc(b.v) + '</li>'; }
      else if (b.t === 'img') h += '<figure><img src="' + esc(b.src) + '" alt="" loading="lazy"></figure>';
      else if (b.t === 'yt') h += (b.v ? '<h3 class="vs-h">' + esc(b.v) + '</h3>' : '') + '<div class="pv-yt" data-yt="' + esc(b.id) + '"><img src="' + ytThumb(b.id) + '" alt="" loading="lazy"><span class="vd-p">' + PLAY + '</span></div>' + stampHtml(b);
    });
    if (ul) h += '</ul>';
    return h;
  }
  /* ---------- 회원 전용 영상의 스탬프 (인트라넷 영상 관리에서 찍은 장면) — 누르면 그 장면부터 재생 ---------- */
  var SCN = ['득점', '실점', '슈팅', '세트피스', '빌드업', '압박', '공격 전환', '수비 전환', '1대1', '크로스', '칭찬', '고칠 점'];
  var POSN = ['GK', 'CB', 'LCB', 'RCB', 'LB', 'RB', 'LWB', 'RWB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'LW', 'RW', 'CF', 'ST'];
  function mmss(t) { t = Math.max(0, Math.floor(t || 0)); var h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, x = t % 60; return (h ? h + ':' + (m < 10 ? '0' : '') + m : m) + ':' + (x < 10 ? '0' : '') + x; }
  function stampHtml(b) {
    var L = (b.st || []).slice().sort(function (a, c) { return a.t - c.t; }); if (!L.length) return '';
    var sc = SCN.filter(function (x) { return L.some(function (s) { return (s.sc || []).indexOf(x) >= 0; }); });
    var ps = POSN.filter(function (x) { return L.some(function (s) { return (s.pos || []).indexOf(x) >= 0; }); });
    var chip = function (k, v, t) { return '<button type="button" class="vs-f' + (k === 'all' ? ' on' : '') + '" data-vf="' + k + ':' + esc(v) + '">' + esc(t || v) + '</button>'; };
    return '<section class="vs" data-vid="' + esc(b.id) + '"><div class="vs-hd"><b>📍 주요 장면 ' + L.length + '</b><span>누르면 그 장면부터 재생돼요</span></div>' +
      (sc.length + ps.length > 1 ? '<div class="vs-fs">' + chip('all', '', '전체') + sc.map(function (x) { return chip('sc', x); }).join('') + (ps.length ? '<i class="vs-sep"></i>' + ps.map(function (x) { return chip('pos', x); }).join('') : '') + '</div>' : '') +
      '<ol class="vs-l">' + L.map(function (s) {
        return '<li data-sc="' + esc((s.sc || []).join(',')) + '" data-pos="' + esc((s.pos || []).join(',')) + '"><button type="button" class="vs-t" data-seek="' + (+s.t || 0) + '">▶ ' + mmss(s.t) + '</button><div class="vs-b">' + (s.note ? '<p>' + esc(s.note) + '</p>' : '') +
          '<div class="vs-g">' + (s.sc || []).map(function (x) { return '<i class="g-sc">' + esc(x) + '</i>'; }).join('') + (s.pos || []).map(function (x) { return '<i class="g-pos">' + esc(x) + '</i>'; }).join('') + (s.pl || []).map(function (x) { return '<i class="g-pl">' + esc(x.n) + '</i>'; }).join('') + '</div></div></li>';
      }).join('') + '</ol></section>';
  }
  function playAt(id, t) {
    var sec = dlg && dlg.querySelector('.vs[data-vid="' + id + '"]'), box = sec && sec.previousElementSibling; if (!box) return;
    var src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&start=' + Math.floor(t || 0);
    var fr = box.querySelector('iframe'); if (fr) fr.src = src; else box.outerHTML = '<div class="pv-yt on"><iframe src="' + src + '" title="영상" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>';
    var nb = sec.previousElementSibling; if (nb && nb.scrollIntoView) nb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    watched(id);
  }
  // 시청 기록: 회원이 영상을 열면 서버에 한 번 알린다 (임직원만 인트라넷에서 본다)
  var CUR = null, SENT = {};
  function watched(id) {
    if (KIND !== 'member' || !CUR || CUR.locked || SENT[CUR.id + '|' + id]) return; SENT[CUR.id + '|' + id] = 1; var pid = CUR.id;
    session().then(function (tk) { if (tk) return call({ action: 'site.watch', board: BOARD, post: pid, vid: id }, tk); }).catch(function () { });
  }
  var dlg = null;
  var LOCK = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  var loginUrl = function () { return '/login?next=' + encodeURIComponent(location.pathname); };
  function lockHtml(p) {
    return '<div class="mb-gate in"><span class="mb-lock">' + LOCK + '</span><h3>회원 전용 영상' + (p.n > 1 ? ' ' + p.n + '개' : '') + '</h3><p>경기 전체 영상은 일신축구센터 선수·학부모 회원만 볼 수 있어요.<br>사무실에서 받은 계정으로 로그인해 주세요.</p><a class="btn-y" data-login href="' + loginUrl() + '">회원 로그인</a></div>';
  }
  function openPost(p, push) {
    if (!dlg) { dlg = document.createElement('div'); dlg.className = 'pv'; dlg.hidden = true; document.body.appendChild(dlg); dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('[data-x]')) closePost(); var sk = e.target.closest('[data-seek]'); if (sk) { playAt(sk.closest('.vs').getAttribute('data-vid'), +sk.getAttribute('data-seek')); return; }
      var vf = e.target.closest('[data-vf]'); if (vf) { var sec = vf.closest('.vs'), kv = vf.getAttribute('data-vf').split(':'), all = kv[0] === 'all' || vf.classList.contains('on'); sec.querySelectorAll('[data-vf]').forEach(function (x) { x.classList.toggle('on', all ? x.getAttribute('data-vf') === 'all:' : x === vf); }); sec.querySelectorAll('.vs-l li').forEach(function (li) { li.hidden = !all && (li.getAttribute('data-' + kv[0]) || '').split(',').indexOf(kv[1]) < 0; }); return; }
      var y = e.target.closest('[data-yt]'); if (y) { var yid = y.getAttribute('data-yt'); y.outerHTML = '<div class="pv-yt on"><iframe src="https://www.youtube-nocookie.com/embed/' + yid + '?autoplay=1&rel=0" title="영상" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>'; watched(yid); } }); }
    CUR = p;
    var tag = (p.tags || [])[0] || p.cat || p.kind || p.ym || '';
    dlg.innerHTML = '<article class="pv-box" role="dialog" aria-modal="true" aria-label="' + esc(p.title) + '"><header class="pv-h"><div>' + (tag ? '<span class="pv-tag">' + esc(tag) + '</span>' : '') + '<h2>' + esc(p.title) + '</h2>' + meta(p) + '</div><button type="button" class="pv-x" data-x aria-label="닫기">' + X + '</button></header><div class="pv-body">' + (p.locked ? lockHtml(p) : bodyHtml(p)) + '</div></article>';
    dlg.hidden = false; document.documentElement.classList.add('pv-open');
    var a = dlg.querySelector('[data-yt]'); if (a && (KIND === 'videos' || KIND === 'member')) a.click();
    var lg = dlg.querySelector('[data-login]'); if (lg) lg.focus();
    if (push !== false) try { history.pushState({ pv: p.id }, '', '#' + p.id); } catch (e) { }
  }
  function closePost(fromPop) { if (!dlg || dlg.hidden) return; dlg.hidden = true; dlg.innerHTML = ''; document.documentElement.classList.remove('pv-open'); if (!fromPop && location.hash) try { history.back(); } catch (e) { } }
  addEventListener('keydown', function (e) { if (e.key === 'Escape') closePost(); });
  addEventListener('popstate', function () { var p = POSTS.find && POSTS.filter(function (x) { return '#' + x.id === location.hash; })[0]; if (p) openPost(p, false); else closePost(true); });

  /* ---------- 걸러 보기 · 검색 ---------- */
  var POSTS = [];
  function wire() {
    var q = root.querySelector('.bx-q'), chips = root.querySelectorAll('.bx-chips [data-f]'), f = 'all', empty = root.querySelector('.bx-empty');
    function run() {
      var t = q ? q.value.trim().toLowerCase() : '', any = false;
      root.querySelectorAll('.bx-it').forEach(function (it) { var ok = (f === 'all' || it.getAttribute('data-cat') === f) && (!t || it.textContent.toLowerCase().indexOf(t) >= 0); it.hidden = !ok; if (ok) any = true; });
      root.querySelectorAll('.bx-grp, .nk-tl').forEach(function (g) { g.hidden = !g.querySelector('.bx-it:not([hidden])'); });
      if (empty) empty.hidden = any;
    }
    chips.forEach(function (c) { c.addEventListener('click', function () { f = c.getAttribute('data-f'); chips.forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); }); run(); }); });
    if (q) q.addEventListener('input', run);
    root.querySelectorAll('[data-id]').forEach(function (b) { b.addEventListener('click', function () { var p = POSTS.filter(function (x) { return x.id === b.getAttribute('data-id'); })[0]; if (p) openPost(p); }); });
  }
  function draw(L) {
    POSTS = L.filter(function (p) { return p.pub !== false && p.board === BOARD; }).sort(byDate);
    if (BOARD === 'network') POSTS.sort(function (a, b) { return String(b.ym || b.date).localeCompare(String(a.ym || a.date)) || String(b.date).localeCompare(String(a.date)); });
    if (KIND === 'squad' || KIND === 'games') POSTS.sort(function (a, b) { return String(b.ym || b.date).localeCompare(String(a.ym || a.date)); });
    root.innerHTML = (R[BOARD] || R[KIND])(POSTS) + (POSTS.length ? '' : '<p class="bx-none">아직 올라온 글이 없어요. 곧 소식을 전해 드릴게요.</p>') + '<p class="bx-empty" hidden>찾는 글이 없어요.</p>';
    wire();
    var h = location.hash.slice(1); if (h) { var p = POSTS.filter(function (x) { return x.id === h; })[0]; if (p) openPost(p, false); }
  }
  if (KIND === 'member') { member(); return; }
  try { var s = document.getElementById('bd-seed'); draw(s ? JSON.parse(s.textContent) : []); } catch (e) { draw([]); }
  // 서버의 최신 글 (인트라넷에서 고친 내용) — 실패하면 사본을 그대로 둔다
  call({ action: 'site.board', board: BOARD }).then(function (d) { if (d && Array.isArray(d.posts)) draw(d.posts); }).catch(function () { });

  function call(body, token) {
    var h = { 'Content-Type': 'application/json', apikey: KEY }; if (token) h.Authorization = 'Bearer ' + token;
    return fetch(API, { method: 'POST', headers: h, body: JSON.stringify(body) }).then(function (r) { return r.json().then(function (d) { d.status = r.status; return d; }, function () { return { status: r.status }; }); });
  }
  /* ---------- 회원 전용: 홈페이지 로그인(선수·학부모)한 사람만 ---------- */

  function session() {
    var LS = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
    if (LS('iv_keep') === '0' && !document.cookie.split('; ').some(function (c) { return c.indexOf('iv_alive=') === 0; })) return Promise.resolve(null);
    var s; try { s = JSON.parse(LS('iv-auth') || 'null'); } catch (e) { s = null; }
    if (!s || !s.access_token) return Promise.resolve(null);
    if (s.expires_at && s.expires_at * 1000 > Date.now() + 60000) return Promise.resolve(s.access_token);
    if (!s.refresh_token) return Promise.resolve(null);
    return fetch(API.replace('/functions/v1/intranet-api', '/auth/v1/token?grant_type=refresh_token'), { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify({ refresh_token: s.refresh_token }) })
      .then(function (r) { return r.ok ? r.json() : null; }).then(function (n) { if (!n || !n.access_token) return null; if (!n.expires_at) n.expires_at = Math.floor(Date.now() / 1000) + (n.expires_in || 3600); try { localStorage.setItem('iv-auth', JSON.stringify(n)); } catch (e) { } return n.access_token; }).catch(function () { return null; });
  }
  function member() {
    // 목록은 누구나: 사본 → 서버 공개 목록. 로그인한 회원이면 영상까지 받아 다시 그린다
    try { var sd = document.getElementById('bd-seed'); draw(sd ? JSON.parse(sd.textContent) : []); } catch (e) { draw([]); }
    var full = false;
    call({ action: 'site.board', board: BOARD }).then(function (d) { if (!full && d && Array.isArray(d.posts)) draw(d.posts); }).catch(function () { });
    session().then(function (tk) {
      if (!tk) return;
      return call({ action: 'site.member', board: BOARD }, tk).then(function (d) { if (d && Array.isArray(d.posts)) { full = true; draw(d.posts); } });
    }).catch(function () { });
  }

})();
