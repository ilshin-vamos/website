/* 일신FC 바모스 공부 — 매일공부(교과 6과목) 공부·시험 화면을 홈페이지로 옮긴 것
   자료: 서버(intranet-api 'study.data')가 GitHub 비공개 저장소(매일공부 백업)에서 꺼내 준다.
         로그인한 선수·학부모(또는 관리자)는 전체, 로그인 안 한 사람은 책마다 앞 3개 Step만 받는다(나머지는 목록만).
   기록: 로그인한 회원은 서버('study.prog')에, 로그인 안 한 사람은 이 기기에만.
   공부·시험 화면 그리기는 매일공부 파일(js/mg/*)을 그대로 쓴다. 주소(#/과목/책/Step)도 매일공부와 같다. */
(() => {
  const API = window.MG_API || 'https://llakpweltuiznbmjbtem.supabase.co/functions/v1/intranet-api';
  const KEY = 'sb_publishable_Xe4qLErIEcyQ2W5NCW_36Q_oNgyH7Xx';
  const LOCAL = !window.MG_API && /^(localhost|127\.0\.0\.1)$/.test(location.hostname);   // 시안: 자료를 로컬 백업에서 읽는다
  const FREE = 3;
  const root = document.getElementById('mg'); if (!root) return;
  const $ = s => root.querySelector(s);
  const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };

  /* ---------- 로그인(홈페이지 선수·학부모 로그인과 같은 세션) ---------- */
  function session() {
    if (LOCAL) return Promise.resolve(/[?&]as=member/.test(location.search) ? 'local' : null);
    if (LS('iv_keep') === '0' && !document.cookie.split('; ').some(c => c.indexOf('iv_alive=') === 0)) return Promise.resolve(null);
    let s; try { s = JSON.parse(LS('iv-auth') || 'null'); } catch (e) { s = null; }
    if (!s || !s.access_token) return Promise.resolve(null);
    if (s.expires_at && s.expires_at * 1000 > Date.now() + 60000) return Promise.resolve(s.access_token);
    if (!s.refresh_token) return Promise.resolve(null);
    return fetch(API.replace('/functions/v1/intranet-api', '/auth/v1/token?grant_type=refresh_token'), { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify({ refresh_token: s.refresh_token }) })
      .then(r => r.ok ? r.json() : null).then(n => { if (!n || !n.access_token) return null; if (!n.expires_at) n.expires_at = Math.floor(Date.now() / 1000) + (n.expires_in || 3600); LS('iv-auth', JSON.stringify(n)); return n.access_token; }).catch(() => null);
  }
  async function call(body) {
    const tk = await session(), h = { 'Content-Type': 'application/json', apikey: KEY }; if (tk) h.Authorization = 'Bearer ' + tk;
    const r = await fetch(API, { method: 'POST', headers: h, body: JSON.stringify(body) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.message || '불러오지 못했어요.');
    return d;
  }
  let me = null;   // { name } — 로그인한 회원

  /* ---------- 자료: /data/… 를 서버(또는 시안에서는 로컬)에서 ---------- */
  const lockSteps = d => { if (!d || !Array.isArray(d.steps)) return d;
    const KEEP = ['n', 'id', 'title', 'term', 'grp', 'range', 'lv', 'unit', 'mode', 'tag', 'tier'];
    d.steps = d.steps.map((s, i) => (s.n || i + 1) <= FREE ? s : Object.assign(Object.fromEntries(KEEP.filter(k => k in s).map(k => [k, s[k]])), { nw: (s.words || s.points || s.units || s.concepts || []).length, nt: (s.test || []).length, lk: 1 })); return d; };
  const DATA = {};
  function getData(path) {   // path: 'en/e3.json' 같은 data/ 아래 경로
    path = String(path).replace(/^\/?data\//, '').replace(/\?.*$/, '');
    if (DATA[path]) return DATA[path];
    return (DATA[path] = (async () => {
      if (LOCAL) {
        const r = await fetch('/__mg/' + path); if (!r.ok) throw new Error('자료를 찾지 못했어요.');
        const d = await r.json(); return me || /\/index\.json$|^map\/|concepts|terms_|search\.json$|dict/.test(path) ? d : lockSteps(d);
      }
      const d = await call({ action: 'study.data', path });
      if (typeof d.member === 'boolean' && d.member && !me) me = { name: d.name || '' };
      return d.data;
    })().catch(e => { delete DATA[path]; throw e; }));
  }
  // 매일공부 파일들이 부르는 fetch('/data/…')·dataJson('/data/…')을 여기로 돌린다
  const realFetch = window.fetch.bind(window);
  window.fetch = (u, o) => {
    const s = typeof u === 'string' ? u : (u && u.url) || '';
    const m = s.match(/^(?:https?:\/\/[^/]+)?\/data\/(.+)$/);
    if (!m) return realFetch(u, o);
    return getData(m[1]).then(d => new Response(JSON.stringify(d), { status: 200, headers: { 'Content-Type': 'application/json' } }), () => new Response('{}', { status: 404 }));
  };
  window.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  window.dataJson = async (url) => { const r = await window.fetch(url); return r.ok ? r.json() : null; };
  window.toast = m => { let t = document.getElementById('toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; root.appendChild(t); } t.textContent = m; t.style.display = 'block'; clearTimeout(window.toast._t); window.toast._t = setTimeout(() => t.style.display = 'none', 2600); };
  window.onWordPop = async () => {};   // 매일공부의 '내 영단어장 담기'는 쓰지 않는다

  /* ---------- 기록 ---------- */
  const GUEST = 'iv_study_prog';
  let prog = {};
  const pkey = (b, n) => `${b}-${n}`;
  async function loadProg() {
    if (!me) { try { prog = JSON.parse(LS(GUEST) || '{}'); } catch (e) { prog = {}; } return; }
    if (LOCAL) { try { prog = JSON.parse(LS(GUEST + '_m') || '{}'); } catch (e) { prog = {}; } return; }
    try { const d = await call({ action: 'study.prog' }); prog = d.prog || {}; } catch (e) { prog = {}; }
  }
  async function saveProg(b, n, data) {
    const k = pkey(b, n), cur = prog[k] || {};
    prog[k] = { book: b, step: n, studied: false, score: 0, total: 0, passed: false, lvs: '', ...cur, ...data, at: Date.now() };
    if (!me) return LS(GUEST, JSON.stringify(prog));
    if (LOCAL) return LS(GUEST + '_m', JSON.stringify(prog));
    try { await call({ action: 'study.prog.save', key: k, row: prog[k] }); } catch (e) { window.toast('기록을 저장하지 못했어요. ' + e.message); }
  }
  const LASTK = 'iv_study_last';
  const lastOpen = () => { try { return JSON.parse(LS(LASTK) || '{}'); } catch (e) { return {}; } };
  const markOpen = (bid, n) => { const o = lastOpen(); o[bid] = { n, at: Date.now() }; LS(LASTK, JSON.stringify(o)); };

  /* ---------- 과목 ---------- */
  const SUBJ = {
    en: { name: '영어', ic: 'Aa', bg: 'var(--acc-l)', fg: 'var(--acc)', d: '단어 · 숙어 · 문법 · 문장 · 시험', hint: '학년은 추천일 뿐이에요. 어렵거나 쉬우면 다른 학년을 골라도 돼요.' },
    ko: { name: '국어', ic: '가', bg: 'var(--ko-l)', fg: 'var(--ko)', d: '개념 · 낱말 · 맞춤법 · 읽기 · 시험', hint: '교과서 단원 흐름을 따라 개념·낱말·맞춤법·읽기를 한 번에 공부해요.' },
    ma: { name: '수학', ic: '∑', bg: '#EFEAFB', fg: '#5B3CB0', d: '수와 연산 · 방정식 · 함수 · 도형 · 시험', hint: '개념과 공식을 예시·그래프·도형으로 익힌 뒤 시험을 봐요. 한 Step이 교과서 한 단원이에요.' },
    so: { name: '사회', ic: '🌏', bg: 'var(--so-l)', fg: 'var(--so)', d: '지리 · 정치 · 법 · 경제 · 시험', hint: '요점을 읽고 그림과 예시로 이해한 뒤 시험을 봐요. 중학생은 학교에서 지금 배우는 책(사회 ① 또는 ②)을 골라 주세요.' },
    hi: { name: '역사', ic: '📜', bg: 'var(--hi-l)', fg: 'var(--hi)', d: '세계사 · 한국사 · 고1 한국사', hint: '중학교는 역사 ①(세계사)·역사 ②(한국사)를 학교마다 다른 학년에 배워요. 고1은 수능 필수 한국사1·2예요.' },
    sc: { name: '과학', ic: '🔬', bg: '#E9F5E1', fg: '#3D7A1E', d: '물리 · 화학 · 생명 · 지구 · 시험', hint: '요점을 그림과 예시로 이해한 뒤 시험을 봐요. 학교마다 배우는 순서가 다를 수 있으니 필요한 단원을 골라 공부해도 돼요.' } };
  const view = () => $('#view');
  const canOpen = n => n <= FREE || !!me;
  const books = async sub => (await getData(`${sub}/index.json`)).filter(b => b.sel !== '총정리' && b.ready !== false);
  const BOOK = {};
  const getBook = (bid, sub) => BOOK[sub + ':' + bid] || (BOOK[sub + ':' + bid] = getData(`${sub}/${bid}.json`).catch(e => { delete BOOK[sub + ':' + bid]; throw e; }));
  const top = (back, label, mid = '') => `<div class="top"><button class="back" onclick="location.hash='${back}'">← ${label}</button>${mid}${who()}</div>`;
  const who = () => me ? `<span class="mgwho">${esc(me.name || '회원')} · 기록 저장 중</span>` : '';
  const guestNote = () => me ? '' : `<div class="card" style="background:var(--acc-l);border:0"><b>로그인하지 않아도 책마다 앞 ${FREE}개 Step은 공부하고 시험 볼 수 있어요.</b><p class="hint" style="margin:4px 0 0">선수·학부모로 <a href="/login?next=${encodeURIComponent('/study' + location.hash)}">로그인</a>하면 모든 Step이 열리고, 공부 기록이 저장돼 어느 기기에서든 이어서 공부할 수 있어요.</p></div>`;
  const passOf = bid => Object.values(prog).filter(r => r.book === bid && r.passed).length;

  function homeView() {
    view().innerHTML = `<div class="top"><h1 class="big" style="margin:0">교과 과목</h1>${who()}</div>
    <p class="hint">초1부터 고3까지, 학년별로 Step마다 공부하고 시험으로 확인해요.</p>${guestNote()}
    <div class="subjects">${Object.entries(SUBJ).map(([k, s]) => `<a href="#/${k}" class="subj"><div class="ic" style="background:${s.bg};color:${s.fg}">${s.ic}</div><b>${s.name}</b><span>${s.d}</span></a>`).join('')}</div>`;
  }
  async function subjView(sub) {
    const all = await books(sub), main = all.filter(b => !b.sel), sels = all.filter(b => b.sel);
    const card = b => { const pass = passOf(b.id), l = lastOpen()[b.id];
      return `<a class="card" href="#/${sub}/${b.id}" style="display:block;text-decoration:none;color:inherit"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h3>${esc(b.title)}</h3><span class="hint" style="margin:0;white-space:nowrap">${pass} / ${b.steps} 통과</span></div>
      ${b.desc ? `<p class="hint">${esc(b.desc)}</p>` : ''}<div class="bar" style="height:6px;margin-top:8px"><i style="width:${pass / b.steps * 100}%"></i></div>${l ? `<span class="lastrow"><i aria-hidden="true">📍</i><span><small>마지막으로 공부한 곳</small><b>Step ${l.n}</b></span><em>이어서 ▶</em></span>` : ''}</a>`; };
    view().innerHTML = top('#/', '교과 과목') + `<h1 class="big">${SUBJ[sub].name}</h1><p class="hint">${SUBJ[sub].hint}</p>${guestNote()}
    ${main.map(card).join('')}${sels.length ? `<h2 style="font-size:20px;margin:22px 0 4px">고2·고3 선택 과목</h2>${sels.map(card).join('')}` : ''}`;
  }
  async function bookView(sub, bid) {
    const book = await getBook(bid, sub), title = book.kind === 'extra' ? '번외편 · 알파벳 발음' : (book.title || `${book.grade_ko} ${SUBJ[sub].name}`);
    let g = ''; const lastN = (lastOpen()[bid] || {}).n;
    view().innerHTML = top(`#/${sub}`, SUBJ[sub].name) + `<h1 class="big">${esc(title)}</h1>${guestNote()}
    <div class="card steplist">${book.steps.map(s => { const r = prog[pkey(bid, s.n)] || {};
      const grp = book.kind === 'extra' ? (s.lv === 'basic' ? '필수 기초' : '심화') : (book.kind === 'topic' ? s.grp : String(s.term || '').replace(/^.+-(\d)$/, '$1학기'));
      const head = grp && grp !== g ? (g = grp, `<h4 style="margin:${s.n === 1 ? 0 : 12}px 0 4px">${esc(grp)}</h4>`) : '';
      const lock = !canOpen(s.n), isLast = lastN === s.n;
      return head + `<div class="st ${r.passed ? 'passed' : r.studied ? 'studied' : ''}${isLast ? ' last' : ''}" onclick="location.hash='#/${sub}/${bid}/${s.n}'"${lock ? ' style="opacity:.55"' : ''}><div class="n">${r.passed ? '✓' : lock ? '🔒' : s.n}</div><div class="tt">${esc(s.title)}${isLast ? ' <span class="lastpin">📍 마지막 공부</span>' : ''}${!me && s.n <= FREE ? ' <span class="lvtag basic">무료</span>' : ''}${s.tag ? ` <span class="lvtag adv">${esc(s.tag)}</span>` : ''}<div class="meta">${r.total ? `${s.tier ? '필수 기초 ' : '시험 '}${r.score}/${r.total}` : r.studied ? '공부함' : ''}${s.tier && starsOf(r) ? ` <b class="stars">${starsOf(r)}</b>` : ''}</div></div>${isLast ? '<span class="go">이어서 ›</span>' : '<span>›</span>'}</div>`; }).join('')}</div>`;
  }
  let LV = 'all';
  async function stepView(sub, bid, n) {
    const book = await getBook(bid, sub), s = book.steps.find(x => x.n === n); if (!s) return bookView(sub, bid);
    if (!canOpen(n) || s.lk) {
      view().innerHTML = top(`#/${sub}/${bid}`, '목록') + `<h1 class="big" style="font-size:22px">Step ${n}. ${esc(s.title)}</h1>
      <div class="card alock"><div style="font-size:40px">🔒</div><h3>Step ${FREE + 1}부터는 로그인하고 공부해요</h3><p class="hint">일신FC 선수·학부모 계정으로 로그인하면 모든 Step을 공부하고 시험 볼 수 있어요. 계정은 사무실에서 만들어 드려요.</p>
      <a class="btn block" href="/login?next=${encodeURIComponent('/study' + location.hash)}">로그인하기</a><a class="btn block line" style="margin-top:8px" href="#/${sub}/${bid}">목록으로</a></div>`;
      return;
    }
    markOpen(bid, n);
    const M = book.kind === 'topic' ? TopicStudy : sub === 'ko' ? KoStudy : ['so', 'hi', 'ma', 'sc'].includes(sub) ? TopicStudy : Study;
    if (sub === 'en') await Study.loadDict();
    LV = s.tier ? 'basic' : 'all';
    const T = quizNew();
    const draw = tb => {
      view().innerHTML = top(`#/${sub}/${bid}`, '목록', `<span class="hint" style="margin:0 10px 0 auto">${n} / ${book.steps.length}</span>`) + `${me ? '' : `<p class="hint" style="margin:0 0 8px">무료 Step · 로그인 없이 공부 중 (기록은 이 기기에만 남아요)</p>`}<h1 class="big" style="font-size:22px">Step ${n}. ${esc(s.title)}</h1>
      <div class="tabs"><button class="${tb === 'study' ? 'on' : ''}" data-tb="study">공부</button><button class="${tb === 'test' ? 'on' : ''}" data-tb="test">시험 ${s.test.length}</button></div>
      ${book.kind === 'topic' ? '' : `<p class="hint">${sub === 'ko' ? '🔊를 누르면 낱말과 글을 소리로 들을 수 있어요.' : sub === 'en' ? '밑줄 친 단어·숙어를 누르면 뜻과 발음이 나와요. 🔊는 문장 전체 듣기예요.' : ''}</p>`}<div id="body"></div>
      <div class="stepnav">${n > 1 ? `<a class="btn line" href="#/${sub}/${bid}/${n - 1}">← 이전 STEP</a>` : '<span></span>'}${n < book.steps.length ? `<a class="btn line" href="#/${sub}/${bid}/${n + 1}">다음 STEP 공부 →</a>` : ''}</div>`;
      view().querySelectorAll('[data-tb]').forEach(b => b.onclick = () => draw(b.dataset.tb));
      body(tb);
    };
    const body = tb => {
      const el = $('#body');
      if (tb === 'study') {
        el.innerHTML = M.study(book, s) + `<button class="btn block" id="sd" style="margin-top:14px">다 공부했어요 → 시험 보기</button>`;
        try { if (sub === "sc" && typeof SciLink !== "undefined") SciLink.apply(el, bid, n); if ((sub === "so" || sub === "hi") && typeof SocLink !== "undefined") SocLink.apply(el, bid, sub); } catch (e) {}
        $('#sd').onclick = async () => { await saveProg(bid, n, { studied: true }); draw('test'); scrollTo({ top: root.getBoundingClientRect().top + scrollY - 80 }); };
        return;
      }
      el.innerHTML = M.test(book, s, T, LV);
      quizRun({ el, test: s.test, tier: !!s.tier, T, lv: () => LV, setLv: k => { LV = k; }, render: () => body('test'), restudy: () => draw('study'),
        next: n < book.steps.length ? { href: `#/${sub}/${bid}/${n + 1}`, label: '다음 STEP 공부하기', sub: `Step ${n + 1}. ${book.steps[n].title}` } : null,
        save: async (score, total, passed, lv) => {
          const best = prog[pkey(bid, n)] || {};
          if (!s.tier) return saveProg(bid, n, { studied: true, score: Math.max(score, best.score || 0), total, passed: passed || !!best.passed });
          const lvs = new Set(lvsOf(best)); if (passed) lvs.add(lv);
          const data = { studied: true, lvs: TIER_ORDER.filter(k => lvs.has(k)).join(',') };
          if (lv === 'basic') Object.assign(data, { score: Math.max(score, best.total === total ? best.score || 0 : 0), total, passed: passed || !!best.passed });
          return saveProg(bid, n, data);
        } });
    };
    draw(location.hash.includes('?test') ? 'test' : 'study');
  }

  /* ---------- 화면 이동 ---------- */
  let first = true;
  async function route() {
    const h = location.hash.replace(/^#\/?/, '').replace(/\?.*$/, ''), p = h.split('/').filter(Boolean);
    try { Study.stopAudio(); } catch (e) {}
    try { speechSynthesis.cancel(); } catch (e) {}
    if (!first) scrollTo({ top: Math.max(0, root.getBoundingClientRect().top + scrollY - 90) });
    first = false;
    try {
      if (!p.length) return homeView();
      if (!SUBJ[p[0]]) { location.hash = '#/'; return; }
      if (p.length === 1) return await subjView(p[0]);
      if (p.length === 2) return await bookView(p[0], p[1]);
      return await stepView(p[0], p[1], +p[2]);
    } catch (e) {
      view().innerHTML = top('#/', '교과 과목') + `<div class="card"><p>${esc(e.message || '불러오지 못했어요.')}</p><a class="btn block line" href="#/">처음으로</a></div>`;
    }
  }
  window.addEventListener('hashchange', route);
  const start = async () => {
    const tk = await session();
    if (tk) { try { if (LOCAL) me = { name: '홍길동 · 선수' }; else { const d = await call({ action: 'study.me' }); if (d.member) me = { name: d.name || '' }; } } catch (e) {} }
    await loadProg(); route();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
