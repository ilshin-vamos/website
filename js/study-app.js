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
    if (LOCAL) return Promise.resolve(/[?&]as=(member|staff)/.test(location.search) ? 'local' : null);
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
  let me = null;   // { name, staff, role } — 로그인한 회원 (staff: 임직원)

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
  const top = (back, label, mid = '') => `<div class="top"><button class="back" onclick="location.hash='${back}'">← ${label}</button>${mid}${who()}${nudgeBtn()}</div>`;
  const who = () => me ? `<span class="mgwho">${esc(me.staff ? `${me.name} ${me.role || ''}`.trim() : me.name || '회원')} · 기록 저장 중</span>` : '';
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
    ${aBanner(sub)}<h2 style="margin:22px 0 0;font-size:17px;font-weight:900">학년별 ${sub === 'hi' ? '공부' : '진도'}</h2>
    ${main.map(card).join('')}${sels.length ? `<h2 style="font-size:20px;margin:22px 0 4px">고2·고3 선택 과목</h2>${sels.map(card).join('')}` : ''}`;
  }
  async function bookView(sub, bid) {
    const book = await getBook(bid, sub), title = book.kind === 'extra' ? '번외편 · 알파벳 발음' : (book.title || `${book.grade_ko} ${SUBJ[sub].name}`);
    let g = ''; const lastN = (lastOpen()[bid] || {}).n;
    view().innerHTML = top(`#/${sub}${book.tot ? '/areas' : ''}`, book.tot ? '영역별 총 정리' : SUBJ[sub].name) + `<h1 class="big">${esc(title)}</h1>${guestNote()}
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
    markOpen(bid, n); CUR_BOOK = book.kind === 'extra' ? '번외편 · 알파벳 발음' : (book.title || `${book.grade_ko} ${SUBJ[sub].name}`);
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

  /* ---------- 영역별로 공부하기 (매일공부 app/index.html 의 areaHub·areaView·areaLevelView 를 옮긴 것) ----------
     영어·국어·사회·과학: 영역별로 공부하기 · 수학: 영역별 총 정리(총정리 책) · 역사: 시대별 역사 핵심 내용(era.js) · 사회 지도(세계·한국)
     기록은 학년별 Step과 같은 곳에 book 'a.<영역>' 으로. 로그인 안 한 사람은 영역마다 앞 5%(최소 1) 레벨만 (서버도 같은 기준으로 막는다) */
  const ACFG = { hi: { data: 'hiera', name: '역사', say: '' }, sc: { data: 'scarea', name: '과학', say: '' }, en: { data: 'area', name: '영어', say: '🔊를 누르면 영어 소리를 들을 수 있어요.' },
    so: { data: 'soarea', name: '사회', say: '' }, ko: { data: 'koarea', name: '국어', say: '🔊를 누르면 낱말과 글을 소리로 들을 수 있어요.' } };
  const AREA_BAN = { en: '단어 · 문법 · 문장 해석 · 숙어 · 일상 표현', ko: '어휘·관용구 · 속담·사자성어 · 문학 개념 · 비문학', so: '지도 · 용어 사전 · 자료 읽기 · 경제 · 법과 정치 · 지리 · 사회·문화 · 국제 …', sc: '과학 용어 · 원소 주기율표 · 화학식 · 반응식 · 단위와 공식 …' };
  const BANDC = { e: ['var(--ee)', 'var(--ee-l)', 'var(--ee-d)'], m: ['var(--mm)', 'var(--mm-l)', 'var(--mm-d)'], h: ['var(--hh)', 'var(--hh-l)', 'var(--hh-d)'] };
  const bandStyle = k => `background:${BANDC[k][1]};color:${BANDC[k][2]};border-bottom:3px solid ${BANDC[k][0]}`;
  const agLabel = i => ['초', '초', '초', '초', '초', '초', '중', '중', '중', '고', '고', '고'][i] + [1, 2, 3, 4, 5, 6, 1, 2, 3, 1, 2, 3][i];
  const aRange = A => `${agLabel(A.bands[0].g[0])} ~ ${agLabel(A.bands[A.bands.length - 1].g[1])}`;
  const lvName = (A, n) => A.unit === 'DAY' ? `DAY ${n}` : A.unit === '레벨' ? `Lv ${n}` : A.unit === '주제' ? `주제 ${n}` : A.unit === '지문' ? `지문 ${n}` : A.unit === '단계' ? `${n}단계` : `${n}`;
  const aFreeN = A => Math.max(1, Math.ceil(A.count * 0.05));
  const aOpen = (A, n) => n <= aFreeN(A) || !!me;
  const abook = id => 'a.' + id;
  const aPassed = (id, n) => !!(prog[pkey(abook(id), n)] || {}).passed;
  const aStore = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
  const getAreas = S => getData(`${ACFG[S].data}/index.json`);
  const getArea = (id, S = 'en') => getData(`${ACFG[S].data}/${id}/index.json`);
  const getLevel = (id, n, S = 'en') => getData(`${ACFG[S].data}/${id}/${n}.json`);
  const aGuest = S => me ? '' : `<div class="card" style="background:var(--warm)"><b style="color:var(--warm-ink)">로그인하지 않아도 ${S === 'hi' ? '1단계(대한민국)를' : '영역마다 앞 레벨을'} 공부하고 시험 볼 수 있어요</b><p class="hint" style="color:var(--warm-ink)">선수·학부모로 <a href="/login?next=${encodeURIComponent('/study' + location.hash)}">로그인</a>하면 모두 열리고, 기록이 저장돼요.</p></div>`;
  const aBanner = sub => sub === 'ma' ? `<a class="abanner" style="background:#5B3CB0" href="#/ma/areas"><div class="ic"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16M4 12h16M4 19h10"/><path d="M17 17l2 2 3-4"/></svg></div>
    <div><b>영역별 총 정리</b><small>방정식 · 함수 · 도형 · 식의 계산 · 필수 공식 …<br>학년을 넘나들며 한 영역을 처음부터 끝까지</small></div><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg></a>`
    : sub === 'hi' ? `<a class="abanner" style="background:#7A3CD6" href="#/hi/areas"><div class="ic"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></div>
    <div><b>시대별 역사 핵심 내용</b><small>대한민국부터 선사 시대까지 12단계 · 오늘에서 거꾸로<br>학년 상관없이 한국사 흐름 한 번에</small></div><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg></a>`
    : `<a class="abanner" href="#/${sub}/areas"><div class="ic"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg></div>
    <div><b>영역별로 공부하기</b><small>${AREA_BAN[sub]}<br>학년 상관없이 선행·복습</small></div><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg></a>`;
  function bandBar(A) { return `<div class="aband">${A.bands.map(b => `<div style="flex:${b.count} 1 0;${bandStyle(b.k)}">${esc(b.label)}</div>`).join('')}</div>`; }
  function lvLoading(name) {
    return `<div class="eload" id="lvld"><div class="spin"></div><div><b>${esc(name)} 내용을 불러오는 중이에요</b><p>잠시만 기다려 주세요</p></div></div>
    <div class="sk" style="height:40px;margin-top:12px;width:70%"></div><div class="sk" style="height:110px;margin-top:10px"></div><div class="sk" style="height:110px;margin-top:10px"></div>`;
  }

  async function areaHub(S) {
    const areas = await getAreas(S);
    const cards = await Promise.all(areas.map(async A => {
      if (A.link) return `<a class="card acard" href="${A.link}"><div class="hd"><div class="ic" style="${bandStyle(A.bands[0].k)}">${esc(A.icon)}</div><div class="nm"><b>${esc(A.name)}</b><small>🌍 세계 지도 · 🇰🇷 한국 지도</small></div><span class="arange">권장 ${aRange(A)}</span></div>
        <p class="hint">${esc(A.desc)}</p><div class="afoot"><span>공부하기 · 시험 보기</span><b>열기 ›</b></div></a>`;
      if (!A.ready) return `<div class="card acard soon"><div class="hd"><div class="ic" style="${bandStyle(A.bands[0].k)}">${esc(A.icon)}</div><div class="nm"><b>${esc(A.name)}</b> <span class="pill new">준비 중</span><small>${A.count}${A.unit} 예정</small></div><span class="arange">권장 ${aRange(A)}</span></div>
        <p class="hint">${esc(A.desc)}</p>${bandBar(A)}</div>`;
      const D = await getArea(A.id, S); const passed = D.levels.filter(L => aPassed(A.id, L.n)).length, next = D.levels.find(L => !aPassed(A.id, L.n));
      return `<a class="card acard" href="#/${S}/areas/${A.id}"><div class="hd"><div class="ic" style="${bandStyle(A.bands[0].k)}">${esc(A.icon)}</div><div class="nm"><b>${esc(A.name)}</b><small>${A.count}${A.unit} · ${passed}개 통과</small></div><span class="arange">권장 ${aRange(A)}</span></div>
        <p class="hint">${esc(A.desc)}</p>${bandBar(A)}<div class="aends"><span>${lvName(A, 1)}</span><span>${lvName(A, A.count)}</span></div>
        <div class="afoot"><span>${me ? `${A.count}${A.unit}` : `무료 ${lvName(A, 1)}${aFreeN(A) > 1 ? '–' + aFreeN(A) : ''}`}</span><b>${passed ? `${next ? lvName(A, next.n) + ' 이어서' : '모두 통과'}` : '시작'} ›</b></div></a>`;
    }));
    view().innerHTML = top(`#/${S}`, ACFG[S].name) + `<h1 class="big">영역별로 공부하기</h1><p class="hint">학년 진도와 따로 기록돼요. 권장 학년은 참고만 하고, 쉬우면 앞으로, 어려우면 뒤로 가도 돼요.</p>
    <div class="alegend"><span><i style="background:var(--ee)"></i>초등</span><span><i style="background:var(--mm)"></i>중등</span><span><i style="background:var(--hh)"></i>고등</span></div>${aGuest(S)}${cards.join('')}`;
  }

  const AOPEN = {};
  async function areaView(id, S) {
    const H = (await getAreas(S)).find(x => x.id === id); if (!H || !H.ready) { location.hash = `#/${S}/areas`; return; }
    const A = await getArea(id, S);
    const passed = A.levels.filter(L => aPassed(id, L.n)).length, next = A.levels.find(L => !aPassed(id, L.n));
    if (!AOPEN[id]) AOPEN[id] = new Set(aStore(`iv_aopen_${S}_${id}`) || []);
    let chip = A.chips ? (aStore('iv_achip_' + id) || '전체') : '전체'; if (A.chips && chip !== '전체' && !A.chips.includes(chip)) chip = '전체';
    const lmeta = L => [A.chips ? L.c : '', L.rec ? `${L.rec} 권장` : '', `문제 ${L.q}개`, L.min ? `약 ${L.min}분` : ''].filter(Boolean).join(' · ');
    const draw = () => {
      view().innerHTML = top(`#/${S}/areas`, '영역별로 공부하기') + `<h1 class="big">${esc(A.name)}</h1><p class="hint">${esc(A.desc)} ${A.count}${A.unit} · ${passPct()}점이 넘으면 통과예요.</p>${aGuest(S)}
      <div class="card" style="display:flex;gap:12px;align-items:center"><div style="flex:1"><div class="hint" style="margin:0">내 ${esc(A.name)} 진도</div><b style="font-size:20px">${passed} / ${A.count} 통과</b>
      <div class="bar" style="margin-top:8px"><i style="width:${passed / A.count * 100}%"></i></div></div>${next ? `<a class="btn sm" href="#/${S}/areas/${id}/${next.n}">${lvName(A, next.n)} ${passed ? '이어서' : '시작'}</a>` : ''}</div>
      ${A.chips ? `<div class="chips" style="flex-wrap:wrap">${['전체', ...A.chips].map(c => `<button class="${c === chip ? 'on' : ''}" data-chip="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}
      ${A.bands.map((b, bi) => {
        const ls = A.levels.filter(L => L.b === bi && (chip === '전체' || L.c === chip)); if (!ls.length) return '';
        const open = AOPEN[id].has(bi), ok = ls.filter(L => aPassed(id, L.n)).length;
        const contiguous = chip === '전체' && ls.length && ls[ls.length - 1].n - ls[0].n + 1 === ls.length;
        return `<div class="agrp"><span class="bl" style="${bandStyle(b.k)}">${esc(b.label)} 권장</span>
        <span class="cnt">${contiguous ? `${lvName(A, ls[0].n)}–${ls[ls.length - 1].n}` : `${chip === '전체' ? '' : chip + ' '}${ls.length}${A.unit}`} · ${ok}/${ls.length}</span><button data-band="${bi}">${open ? '▲ 접기' : '▼ 펼치기'}</button></div>
        ${open ? `<div class="card steplist" style="margin-top:8px">${ls.map(L => { const r = prog[pkey(abook(id), L.n)] || {}, lock = !aOpen(A, L.n);
          return `<div class="st ${r.passed ? 'passed' : r.studied ? 'studied' : ''}" data-go="${L.n}"${lock ? ' style="opacity:.55"' : ''}><div class="n">${r.passed ? '✓' : L.n}</div><div class="tt">${esc(L.title)}<div class="meta">${r.total ? `${A.chips ? L.c + ' · ' : ''}${L.rec ? L.rec + ' 권장 · ' : ''}시험 ${r.score}/${r.total}` : r.studied ? `${A.chips ? L.c + ' · ' : ''}${L.rec ? L.rec + ' 권장 · ' : ''}공부함` : lmeta(L)}</div></div>${lock ? '<span aria-label="로그인 필요">🔒</span>' : !me ? '<span class="pill free">무료</span>' : '<span>›</span>'}</div>`; }).join('')}</div>` : ''}`;
      }).join('')}`;
      view().querySelectorAll('[data-band]').forEach(x => x.onclick = () => { const i = +x.dataset.band; AOPEN[id].has(i) ? AOPEN[id].delete(i) : AOPEN[id].add(i); aStore(`iv_aopen_${S}_${id}`, [...AOPEN[id]]); draw(); });
      view().querySelectorAll('[data-chip]').forEach(x => x.onclick = () => { chip = x.dataset.chip; aStore('iv_achip_' + id, chip); draw(); });
      view().querySelectorAll('[data-go]').forEach(x => x.onclick = () => location.hash = `#/${S}/areas/${id}/${x.dataset.go}`);
    };
    draw();
  }

  async function areaLevelView(id, n, S) {
    const H = (await getAreas(S)).find(x => x.id === id); if (!H || !H.ready) { location.hash = `#/${S}/areas`; return; }
    const A = await getArea(id, S); const meta = A.levels.find(L => L.n === n); if (!meta) return areaView(id, S);
    const aback = S === 'hi' ? '#/hi/areas' : `#/${S}/areas/${id}`;
    const head = top(aback, esc(A.name), `<span class="hint" style="margin:0 10px 0 auto">${n} / ${A.count}</span>`) + `<h1 class="big" style="font-size:22px">${lvName(A, n)}. ${esc(meta.title)}</h1>${meta.c ? `<p class="hint" style="margin:-4px 0 8px"><span class="kkind">${esc(meta.c)}</span>${meta.rec ? ` <span class="kkind rec">${esc(meta.rec)} 권장</span>` : ''}${meta.min ? ` 약 ${meta.min}분` : ''}</p>` : ''}`;
    if (!aOpen(A, n)) {
      view().innerHTML = head + `<div class="card alock"><div style="font-size:40px">🔒</div><h3>로그인하고 공부해요</h3><p class="hint">로그인하지 않아도 ${esc(A.name)}의 앞 ${aFreeN(A)}${S === 'hi' ? '단계' : '레벨'}은 공부하고 시험 볼 수 있어요. 일신FC 선수·학부모 계정으로 로그인하면 모두 열려요. 계정은 사무실에서 만들어 드려요.</p>
      <a class="btn block" href="/login?next=${encodeURIComponent('/study' + location.hash)}">로그인하기</a><a class="btn block line" style="margin-top:8px" href="${aback}">무료 ${S === 'hi' ? '단계' : '레벨'} 보기</a></div>`;
      return;
    }
    let L; const hash0 = location.hash;
    const eh = S === 'hi' ? `<div class="ehead c-${meta.g}"><div class="k">${n}단계</div><h2>${esc(meta.title)}</h2><div class="y">${esc(meta.y || '')}</div></div>` : '';
    const t0 = setTimeout(() => { view().innerHTML = head + `<div class="tabs"><button class="on">공부</button><button>시험 ${meta.q || ''}</button></div>` + eh + lvLoading(S === 'hi' ? meta.title.split(' (')[0] : lvName(A, n)); }, 120);
    try { L = await getLevel(id, n, S); if (L.kind === 'psim' || L.kind === 'sr' || L.kind === 'para') await Study.loadDict(); }
    catch (e) {
      clearTimeout(t0); if (location.hash !== hash0) return;
      view().innerHTML = head + `<div class="eload err"><div style="font-size:24px">⚠️</div><div><b>불러오지 못했어요</b><p>${esc(e.message)}</p><button class="btn sm" id="lvre" style="margin-top:8px">다시 불러오기</button></div></div>`;
      $('#lvre').onclick = () => route(); return;
    }
    clearTimeout(t0); if (location.hash !== hash0) return;
    const T = quizNew();
    const draw = tb => {
      view().innerHTML = head + `${me ? '' : `<p class="hint" style="margin:0 0 8px">무료 ${S === 'hi' ? '단계' : '레벨'} · 로그인 없이 공부 중 (기록은 이 기기에만 남아요)</p>`}<div class="tabs"><button class="${tb === 'study' ? 'on' : ''}" data-tb="study">공부</button><button class="${tb === 'test' ? 'on' : ''}" data-tb="test">시험 ${L.test.length}</button></div>
      ${ACFG[S].say ? `<p class="hint">${ACFG[S].say}</p>` : ''}<div id="body"></div>
      <div class="stepnav">${n > 1 ? `<a class="btn line" href="#/${S}/areas/${id}/${n - 1}">← 이전 ${esc(lvName(A, n - 1))}</a>` : '<span></span>'}${n < A.count ? `<a class="btn line" href="#/${S}/areas/${id}/${n + 1}">다음 ${esc(lvName(A, n + 1))} 공부 →</a>` : ''}</div>`;
      view().querySelectorAll('[data-tb]').forEach(b => b.onclick = () => draw(b.dataset.tb));
      body(tb);
    };
    const body = tb => {
      const el = $('#body');
      if (tb === 'study') {
        el.innerHTML = AreaStudy.study(L) + `<button class="btn block" id="sd" style="margin-top:14px">다 공부했어요 → 시험 보기</button>`;
        try { if (S === 'so' && typeof SocLink !== 'undefined') SocLink.apply(el, id, 'so', (A.bands[meta.b] || {}).k || 'h'); } catch (e) {}
        $('#sd').onclick = async () => { await saveProg(abook(id), n, { studied: true }); draw('test'); scrollTo({ top: root.getBoundingClientRect().top + scrollY - 80 }); };
        return;
      }
      el.innerHTML = AreaStudy.test(L, T);
      quizRun({ el, test: L.test, tier: false, T, lv: () => 'all', setLv: () => {}, render: () => body('test'), restudy: () => draw('study'), unit: lvName(A, n),
        next: n < A.count ? { href: `#/${S}/areas/${id}/${n + 1}`, label: `다음 ${A.unit === 'DAY' ? 'DAY' : A.unit === '레벨' ? '레벨' : A.unit === '주제' ? '주제' : A.unit === '지문' ? '지문' : A.unit === '단계' ? '단계' : ''} 공부하기`, sub: lvName(A, n + 1) } : null,
        save: (score, total, passed) => { const best = prog[pkey(abook(id), n)] || {}; return saveProg(abook(id), n, { studied: true, score: Math.max(score, best.score || 0), total, passed: passed || !!best.passed }); } });
    };
    draw(location.hash.includes('?test') ? 'test' : 'study');
  }

  /* 수학 · 영역별 총 정리: ma/index.json 의 sel '총정리' 책 — 책·Step 화면은 교과 책과 같다 */
  async function totHub() {
    const T = (await getData('ma/index.json')).filter(b => b.sel === '총정리').sort((a, b) => a.tot - b.tot);
    view().innerHTML = top('#/ma', '수학') + `<h1 class="big">영역별 총 정리</h1><p class="hint">학년별로 나누어 배운 내용을 영역 하나로 이어 정리해요. 각 Step에는 그 개념을 처음 배우는 학년 Step이 함께 있어서, 약한 부분은 바로 돌아가 복습할 수 있어요.</p>${guestNote()}
    ${T.map(b => { const on = b.ready !== false, p = on ? passOf(b.id) : 0;
      return `<${on ? `a href="#/ma/${b.id}"` : 'div'} class="card totc"${on ? '' : ' style="opacity:.55"'}><div class="no">${b.tot}</div><div class="bd"><b>${esc(b.title)}</b><small>${esc(b.desc)}</small>
      <div class="mt"><span>${esc(b.range || '')}</span><span>${on ? `${b.steps} Step · ${p} 통과` : '준비 중'}</span></div>${on ? `<div class="bar" style="height:5px;margin-top:8px"><i style="width:${p / b.steps * 100}%"></i></div>` : ''}</div></${on ? 'a' : 'div'}>`; }).join('')}`;
  }

  // era.js(역사 시대별)가 쓰는 이름들 — 매일공부 화면과 같은 이름으로 내보낸다
  Object.assign(window, { view, getArea: (id, S) => getArea(id, S), aPassed, aOpen, aFreeN, abook, pkey, passPct: () => 70, route: () => route() });
  Object.defineProperty(window, 'me', { configurable: true, get: () => me });
  Object.defineProperty(window, 'prog', { configurable: true, get: () => prog });
  if (!window.$) window.$ = $;

  /* ---------- 사회 › 지도 (세계 지도 · 한국 지도) — 매일공부 그대로 ---------- */
  /* ===== 사회 › 지도 (세계 지도 · 한국 지도) ===== */
  const MAPBEST = k => { try { return JSON.parse(localStorage.getItem('mg_mapbest') || '{}')[k]; } catch (e) { return null; } };
  const setMapBest = (k, v) => { try { const o = JSON.parse(localStorage.getItem('mg_mapbest') || '{}'); if (!(o[k] >= v)) { o[k] = v; localStorage.setItem('mg_mapbest', JSON.stringify(o)); } } catch (e) {} };
  function mapRoute(which, tab) {
    if (which === 'kr') return krView(tab === 'test' ? 'test' : 'study');
    if (which === 'world') return worldView(tab === 'test');
    const b = k => MAPBEST(k), full = !!me;
    view().innerHTML = `<div class="top"><button class="back" onclick="location.hash='#/so/areas'">← 영역별로 공부하기</button></div><h1 class="big">지도 공부·시험</h1>
    <div class="card mapc"><div class="mh"><div class="mi" style="background:#E3F0FB">🌍</div><div><b>세계 지도</b><small>3D 지구본 · 나라·수도·바다·산맥·강</small></div></div>
    <p class="md">지구본을 돌리고 확대하며 나라와 위치를 익혀요. 나라·도시·바다·산을 검색할 수 있어요.</p>
    <div class="mb"><a class="btn sm" href="#/so/map/world">🧭 공부하기</a><a class="btn sm line" href="#/so/map/world/test">✏️ 시험 보기</a></div><small class="mf">Natural Earth 지도 자료 · 큰 나라 20곳은 누구나</small></div>
    <div class="card mapc"><div class="mh"><div class="mi" style="background:#FFF6EA">🇰🇷</div><div><b>한국 지도</b><small>16개 시·도 · 시·군·구 · 도청 소재지 · 산·섬</small></div></div>
    <p class="md">시·도와 시·군·구를 눌러 이름과 위치, 특징을 알아봐요. 초3~초4 사회 '우리 지역' 단원과 이어져요.</p>
    <div class="mb"><a class="btn sm" href="#/so/map/kr">🧭 공부하기</a><a class="btn sm line" href="#/so/map/kr/test">✏️ 시험 보기</a></div><small class="mf">${b('kr') != null ? `최고 점수 ${b('kr')} / 10` : '아직 시험을 보지 않았어요'}</small></div>
    ${full ? '' : `<div class="card" style="background:var(--acc-l);border:0"><b>로그인 없이 둘러보는 중이에요.</b><p class="hint" style="margin:4px 0 0">세계 지도는 큰 나라 20곳, 한국 지도는 17개 시·도까지 볼 수 있어요. <a href="/login?next=%2Fstudy%23%2Fso%2Fmap">로그인</a>하면 모든 나라·시·군·구와 시험을 이용할 수 있어요.</p></div>`}`;
  }
  /* 세계 지도: 풋볼노트 3D 지구본(globe.js · Natural Earth) — 이름 자료는 /data/map/globe-ko.json. 손님은 GDP 상위 20개 나라만 이름·수도 */
  const GLOBE_FREE = ['840', '156', '276', '392', '356', '826', '250', '380', '124', '076', '643', '724', '410', '036', '484', '792', '360', '528', '682', '616'];
  let GLB = null, GLBJS = null;
  const globeJs = () => GLBJS || (GLBJS = new Promise((res, rej) => { if (window.FNGlobe) return res(); const sc = document.createElement('script'); sc.src = '/js/mg/globe.js?v=1'; sc.onload = () => window.FNGlobe ? res() : rej(new Error('globe')); sc.onerror = () => { GLBJS = null; rej(new Error('load')); }; document.head.appendChild(sc); }));
  async function worldView(test) {
    if (GLB) { try { GLB.destroy(); } catch (e) {} GLB = null; }
    const full = !!me;
    view().innerHTML = `<div class="top"><button class="back" onclick="location.hash='#/so/map'">← 지도</button><span class="tabs2"><a class="${test ? '' : 'on'}" href="#/so/map/world">공부하기</a><a class="${test ? 'on' : ''}" href="#/so/map/world/test">시험 보기</a></span></div>
    <h1 class="big" style="margin:4px 0 10px">🌍 세계 지도</h1>${full ? '' : `<div class="card" style="background:var(--acc-l);border:0;padding:10px 14px"><p class="hint" style="margin:0">로그인 없이는 큰 나라 20곳의 이름과 수도만 보여요. <a href="/login?next=%2Fstudy%23%2Fso%2Fmap">로그인</a>하면 모든 나라·도시·산·강과 시험을 이용할 수 있어요.</p></div>`}
    <div id="gbox" style="position:relative;height:min(70vh,620px);border-radius:18px;overflow:hidden;background:#EAF3F8"><p class="hint" style="text-align:center;padding-top:30%">지구본을 불러오는 중…</p></div>`;
    try { await globeJs(); } catch (e) { $('#gbox').innerHTML = '<p class="hint" style="text-align:center;padding-top:30%">지구본을 불러오지 못했어요. 새로 고침해 주세요.</p>'; return; }
    if (!$('#gbox')) return;
    $('#gbox').innerHTML = '';
    const content = () => fetch('/data/map/globe-ko.json?v=1').then(r => r.json());
    GLB = window.FNGlobe.open($('#gbox'), Object.assign({ base: '/data/map/', lang: 'ko', content, contentKey: full ? 'full' : 'free', onError: () => { const b = $('#gbox'); if (b) b.insertAdjacentHTML('beforeend', '<p class="hint" style="position:absolute;inset:auto 0 40% 0;text-align:center">지구본을 불러오지 못했어요.</p>'); } },
      full ? {} : { names: GLOBE_FREE, searchPh: '나라·수도 검색', quizLocked: () => toast('세계 지도 시험은 로그인하면 볼 수 있어요.') }));
    if (test) GLB.ready.then(() => { if (GLB) GLB.quiz(); });
  }
  let KRM = null;
  function krTop(tab) { return `<div class="top"><button class="back" onclick="location.hash='#/so/map'">← 지도</button><span class="tabs2"><a class="${tab === 'study' ? 'on' : ''}" href="#/so/map/kr">공부하기</a><a class="${tab === 'test' ? 'on' : ''}" href="#/so/map/kr/test">시험 보기</a></span></div>`; }
  function krView(tab) {
    if (KRM) { KRM.destroy(); KRM = null; }
    const full = !!me;
    if (tab === 'test') return krQuiz();
    view().innerHTML = krTop(tab) + `<h1 class="big" style="margin:4px 0 10px">🇰🇷 한국 지도</h1>
    <div class="chips" id="krlv"><button class="on" data-lv="sido">시·도</button><button data-lv="sgg">시·군·구${full ? '' : ' 🔒'}</button><button data-ly="peak">⛰️ 산</button><button data-ly="isle">🏝️ 섬</button><button data-ly="river">🌊 강</button><button data-ly="range">🏔️ 산맥</button></div>
    <div class="krsearch"><input id="krq" placeholder="시·도, 시·군·구, 산, 섬, 강, 산맥 찾기" autocomplete="off"><div id="krsg"></div></div>
    <div id="krbox" style="height:min(62vh,560px)"></div>
    <div id="krinfo"><div class="card hint" style="text-align:center;margin-top:12px">지도를 눌러 보세요. 두 손가락으로 벌리거나 ＋를 누르면 크게 볼 수 있어요.</div></div>`;
    let ly = 'name';
    KRM = KRMap.open($('#krbox'), { full, onPick: krInfo, onLocked: () => toast('시·군·구는 로그인하면 볼 수 있어요.') });
    $('#krlv').onclick = e => { const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.lv) { if (b.dataset.lv === 'sgg' && !full) { toast('시·군·구는 로그인하면 볼 수 있어요.'); return; } $('#krlv').querySelectorAll('[data-lv]').forEach(x => x.classList.toggle('on', x === b)); KRM.setLevel(b.dataset.lv); if (b.dataset.lv === 'sgg') KRM.zoomBy(1.8); krInfo(null); }
      else { ly = ly === b.dataset.ly ? 'name' : b.dataset.ly; $('#krlv').querySelectorAll('[data-ly]').forEach(x => x.classList.toggle('on', x.dataset.ly === ly)); KRM.setLayer(ly); krLines(ly); } };
    const q = $('#krq'), sg = $('#krsg');
    q.oninput = () => { const r = KRM.find(q.value); sg.innerHTML = r.map((x, i) => `<button data-i="${i}"><b>${esc(x.label)}</b><small>${esc(x.sub)}</small></button>`).join(''); sg._r = r; };
    sg.onclick = e => { const b = e.target.closest('button'); if (!b) return; const x = sg._r[+b.dataset.i]; sg.innerHTML = ''; q.value = x.label; q.blur();
      if (x.type === 'pt') { KRM.setLayer(x.pt.h ? 'peak' : 'isle'); ly = x.pt.h ? 'peak' : 'isle'; $('#krlv').querySelectorAll('[data-ly]').forEach(y => y.classList.toggle('on', y.dataset.ly === ly)); KRM.flyPt(x.pt); $('#krinfo').innerHTML = `<div class="card info"><b style="font-size:18px">${x.pt.h ? '⛰️' : '🏝️'} ${esc(x.pt.n)}</b>${x.pt.h ? `<div class="kv"><span>높이</span><b>${x.pt.h.toLocaleString()}m</b></div>` : ''}<p class="md" style="margin:8px 0 0">${esc(x.pt.d)}</p></div>`; return; }
      if (x.type === 'ln') { ly = x.ly; KRM.setLayer(ly); $('#krlv').querySelectorAll('[data-ly]').forEach(y => y.classList.toggle('on', y.dataset.ly === ly)); KRM.flyLn(x.ln); $('#krinfo').innerHTML = `<div class="card info"><b style="font-size:18px">${x.ly === 'river' ? '🌊' : '🏔️'} ${esc(x.ln.n)}</b><p class="md" style="margin:8px 0 0">${esc(x.ln.t)}</p></div>`; return; }
      if (x.type === 'sgg') { $('#krlv').querySelectorAll('[data-lv]').forEach(y => y.classList.toggle('on', y.dataset.lv === 'sgg')); KRM.setLevel('sgg'); }
      KRM.select(x, true); };
  }
  function krLines(ly) {   // 강·산맥 레이어를 켜면 목록과 설명을 보여 준다
    const el = $('#krinfo'); if (!el || !KRM) return;
    if (ly !== 'river' && ly !== 'range') { krInfo(null); return; }
    const D = KRM.data(); if (!D || !D[ly]) return;
    el.innerHTML = `<div class="card info"><b style="font-size:17px">${ly === 'river' ? '🌊 우리나라의 큰 강 ' : '🏔️ 남한의 주요 산맥 '}${D[ly].length}개</b>${D[ly].map(x => `<div style="margin-top:10px"><b>${esc(x.n)}</b><p class="md" style="margin:2px 0 0">${esc(x.t)}</p></div>`).join('')}${ly === 'range' ? '<p class="hint" style="margin-top:10px">교과서 산맥도 기준이에요. 함경·낭림·마식령산맥 등은 북한 지역에 있어요.</p>' : ''}</div>`;
  }
  function krInfo(t) {
    const el = $('#krinfo'); if (!el) return;
    if (!t) { el.innerHTML = '<div class="card hint" style="text-align:center;margin-top:12px">지도를 눌러 보세요. 두 손가락으로 벌리거나 ＋를 누르면 크게 볼 수 있어요.</div>'; return; }
    if (t.type === 'sido') el.innerHTML = `<div class="card info"><div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font-size:19px">${esc(t.name)}</b><span class="tag" style="background:var(--acc)">${esc(t.kind)}</span></div>
      ${t.cap ? `<div class="kv"><span>도청 소재지</span><b>${esc(t.cap)}</b></div>` : ''}<div class="kv"><span>${t.sd === '29' ? '아래 행정구역' : t.sd === '39' ? '행정시' : '시·군·구'}</span><b>${t.sd === '29' ? '없음(단층제)' : t.cnt + '곳'}</b></div>
      <p class="md" style="margin:8px 0 0">${esc(t.desc)}</p></div>`;
    else el.innerHTML = `<div class="card info"><div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font-size:19px">${esc(t.name)}</b><span class="tag" style="background:#5B3CB0">${t.adm ? '행정시' : t.kind === '구' ? '자치구' : esc(t.kind)}</span></div>
      <div class="kv"><span>속한 시·도</span><b>${esc(t.sido)}</b></div><p class="md" style="margin:8px 0 0">${esc(t.desc)}</p></div>`;
  }
  async function krQuiz() {
    view().innerHTML = krTop('test') + `<div id="kq"></div>`;
    if (!me) { $('#kq').innerHTML = `<div class="card" style="text-align:center;margin-top:12px"><div style="font-size:40px">🔒</div><h3>한국 지도 시험은 로그인하고 봐요</h3><p class="hint">로그인 없이도 '공부하기'에서 17개 시·도를 볼 수 있어요.</p><a class="btn block" href="/login?next=%2Fstudy%23%2Fso%2Fmap%2Fkr%2Ftest">로그인하기</a><a class="btn block line" style="margin-top:8px" href="#/so/map/kr">공부하기로</a></div>`; return; }
    const D = await KRMap.load(); const Q = KRMap.makeQuiz(D, true); let i = 0, score = 0, lock = false;
    $('#kq').innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0 8px"><b style="font-size:17px">🇰🇷 한국 지도 시험</b><b id="kn" style="color:var(--acc)"></b></div><div class="bar" style="margin-bottom:10px"><i id="kb"></i></div>
    <div id="kbox" style="height:min(48vh,440px)"></div><div class="card" id="kc" style="margin-top:12px"></div>`;
    KRM = KRMap.open($('#kbox'), { full: true, mode: 'quiz', onTap: t => answer(t.sido.n, t) });
    await KRM.ready;
    function show() {
      lock = false; const q = Q[i]; $('#kn').textContent = `${i + 1} / ${Q.length}`; $('#kb').style.width = (i / Q.length * 100) + '%';
      KRM.reset(); KRM.mark(u => q.k === 'which' && u.sd === q.s.sd ? 'hot' : q.k === 'belong' && u === q.u ? 'hot' : null);
      if (q.k === 'belong') KRM.fly({ type: 'sgg', unit: q.u });
      $('#kc').innerHTML = `<b style="font-size:16px">${esc(q.ask)}</b>${q.opts ? `<div class="opts">${q.opts.map(o => `<button data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>` : '<p class="hint" style="margin:8px 0 0">지도를 확대해서 정확히 눌러 보세요.</p>'}<div id="kfb"></div>`;
      $('#kc').querySelectorAll('[data-o]').forEach(b => b.onclick = () => answer(b.dataset.o));
    }
    function answer(a, t) {
      const q = Q[i]; if (lock) return; if (q.k === 'tap' && !t) return; if (q.k !== 'tap' && t) return; lock = true;
      const ok = a === q.ans; if (ok) score++;
      if (q.k === 'tap') KRM.mark(u => u.sd === q.s.sd ? 'ok' : t && u.sd === t.sido.sd ? 'no' : null);
      else if (q.k !== 'belong') KRM.mark(u => u.sd === q.s.sd ? 'ok' : null);
      $('#kc').querySelectorAll('[data-o]').forEach(b => { b.disabled = true; if (b.dataset.o === q.ans) b.classList.add('ok'); else if (b.dataset.o === a) b.classList.add('no'); });
      $('#kfb').innerHTML = `<p style="margin:10px 0 0;font-weight:700;color:${ok ? 'var(--acc)' : '#C2410C'}">${ok ? '정답이에요! 👏' : `아쉬워요. 정답은 ${esc(q.ans)}예요.`}</p><button class="btn block" style="margin-top:10px" id="knx">${i + 1 < Q.length ? '다음 문제' : '결과 보기'}</button>`;
      $('#knx').onclick = () => { i++; i < Q.length ? show() : done(); };
    }
    function done() {
      setMapBest('kr', score); KRM.mark(() => null); KRM.reset(); $('#kb').style.width = '100%';
      $('#kc').innerHTML = `<div style="text-align:center"><div style="font-size:44px">${score >= 8 ? '🏆' : score >= 5 ? '👍' : '💪'}</div><h3 style="margin:6px 0">${score} / ${Q.length}</h3><p class="hint">${score >= 8 ? '한국 지도 박사예요!' : score >= 5 ? '잘했어요. 조금만 더 연습해요.' : '공부하기에서 지도를 눌러 보고 다시 도전해요.'}</p>
      <div class="mb" style="margin-top:10px"><button class="btn sm" id="kre">다시 보기</button><a class="btn sm line" href="#/so/map/kr">공부하기</a></div></div>`;
      $('#kre').onclick = () => krView('test');
    }
    show();
  }


  /* ---------- 공부 독려 링크 (임직원만 만든다) ----------
     임직원이 지금 보고 있는 공부 화면(과목 · 책 · Step · 영역 · 레벨)으로 바로 가는 링크를 만든다.
     링크(/study?n=…#/…)를 연 선수 · 학부모에게는 맨 위에 '공부 미션' 안내가 뜬다. 내용은 서버('study.nudge.*')에 저장돼서 고칠 수 없다. */
  const NUDGE_TO = ['전체', '고등부', '중등부', '초등부'];
  const MEGA = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10v4a1 1 0 0 0 1 1h3l6 4V5L7 9H4a1 1 0 0 0-1 1z"/><path d="M17 9a3.5 3.5 0 0 1 0 6M19.5 6.5a7 7 0 0 1 0 11"/></svg>';
  function nudgeBtn() { return me && me.staff ? `<button type="button" class="ndg-btn" data-nudge title="이 화면으로 가는 공부 독려 링크를 만들어요">${MEGA}<span>독려 링크</span></button>` : ''; }
  const WK = '일월화수목금토';
  const dueTxt = d => { if (!/^\d{4}-\d{2}-\d{2}$/.test(d || '')) return ''; const t = new Date(d + 'T00:00:00'); return `${t.getMonth() + 1}월 ${t.getDate()}일(${WK[t.getDay()]})까지`; };
  const dday = d => { if (!/^\d{4}-\d{2}-\d{2}$/.test(d || '')) return ''; const t = new Date(d + 'T00:00:00'), n = new Date(); n.setHours(0, 0, 0, 0); const k = Math.round((t - n) / 864e5); return k > 0 ? `D-${k}` : k === 0 ? 'D-DAY' : '기한 지남'; };
  const ymd = t => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  function nudgeCtx() {   // 지금 화면: 과목 › 책 또는 영역 › Step·레벨
    const p = location.hash.replace(/^#\/?/, '').replace(/\?.*$/, '').split('/').filter(Boolean), sub = SUBJ[p[0]];
    const h1 = ((view().querySelector('h1.big') || {}).textContent || '').trim(), back = ((view().querySelector('.top .back') || {}).textContent || '').replace(/^←\s*/, '').trim();
    const parts = [sub ? sub.name : '교과 과목'];
    if (p[1] === 'areas') { parts.push(p[0] === 'ma' ? '영역별 총 정리' : p[0] === 'hi' ? '시대별 핵심' : '영역별로 공부하기'); if (p[3]) parts.push(back, h1); else if (p[2]) parts.push(h1); }
    else if (p[1] === 'map') parts.push(h1 || '지도');
    else if (p.length === 2) parts.push(h1);
    else if (p.length >= 3) parts.push(CUR_BOOK || back, h1);
    return { hash: '#/' + p.join('/'), label: [...new Set(parts.filter(Boolean))].join(' › ').slice(0, 140) };
  }
  let CUR_BOOK = '';
  function nudgeOpen() {
    const c = nudgeCtx(), wk = new Date(); wk.setDate(wk.getDate() + 7);
    const dlg = document.createElement('div'); dlg.className = 'ndg-bg';
    dlg.innerHTML = `<div class="ndg" role="dialog" aria-modal="true" aria-labelledby="ndgt">
      <div class="ndg-h"><b id="ndgt">${MEGA} 공부 독려 링크 만들기</b><button type="button" class="ndg-x" data-x aria-label="닫기">✕</button></div>
      <div class="ndg-f"><span class="ndg-l">공부할 곳</span><div class="ndg-where">${esc(c.label)}</div><small class="hint" style="margin:0">지금 보고 있는 화면으로 바로 열려요.</small></div>
      <div class="ndg-f"><span class="ndg-l">누구에게</span><div class="ndg-pick">${NUDGE_TO.map((t, i) => `<button type="button" aria-pressed="${i ? 'false' : 'true'}">${t}</button>`).join('')}</div></div>
      <div class="ndg-f"><span class="ndg-l">기한 <small>없어도 돼요</small></span><div class="ndg-due"><input type="date" id="ndgd" value="${ymd(wk)}"><span class="ndg-q">${[['오늘', 0], ['3일', 3], ['일주일', 7], ['없음', -1]].map(([t, k]) => `<button type="button" data-d="${k}">${t}</button>`).join('')}</span></div></div>
      <label class="ndg-f"><span class="ndg-l">한마디</span><textarea id="ndgm" rows="3" maxlength="200">기한까지 공부하고 시험 통과해 보자! 💪</textarea></label>
      <p class="ndg-err" id="ndge" hidden></p>
      <button type="button" class="btn block" id="ndgg">링크 만들기</button>
      <div id="ndgr" hidden></div></div>`;
    root.appendChild(dlg);
    const q = s => dlg.querySelector(s), close = () => dlg.remove();
    dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-x]')) close(); });
    q('.ndg-pick').onclick = e => { const b = e.target.closest('button'); if (b) q('.ndg-pick').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); };
    q('.ndg-q').onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = +b.dataset.d; if (k < 0) q('#ndgd').value = ''; else { const t = new Date(); t.setDate(t.getDate() + k); q('#ndgd').value = ymd(t); } };
    q('#ndgg').onclick = async () => {
      const to = q('.ndg-pick [aria-pressed="true"]').textContent, due = q('#ndgd').value, msg = q('#ndgm').value.trim(), err = q('#ndge'); err.hidden = true;
      const b = q('#ndgg'); b.disabled = true; b.textContent = '만드는 중…';
      try {
        const d = LOCAL ? { id: 'demo1234' } : await call({ action: 'study.nudge.make', hash: c.hash, label: c.label, to, due, msg });
        if (LOCAL) LS('iv_ndg_demo', JSON.stringify({ hash: c.hash, label: c.label, to, due, msg, from: me.name, role: me.role }));
        const url = `${location.origin}/study?n=${d.id}${c.hash}`;
        const text = [`📣 [일신FC 바모스 공부] ${to === '전체' ? '' : to + ' '}공부 미션`, c.label, due ? `기한: ${dueTxt(due)}` : '', msg ? `"${msg}" — ${me.name} ${me.role || ''}`.trim() : '', url].filter(Boolean).join('\n');
        q('#ndgg').style.display = 'none'; dlg.querySelectorAll('.ndg-f, #ndge').forEach(x => { x.style.display = 'none'; });
        const r = q('#ndgr'); r.hidden = false;
        r.innerHTML = `<div class="ndg-ok">✓ 링크를 만들었어요</div><div class="ndg-msg">${esc(text)}</div>
          <div class="ndg-acts"><button type="button" class="btn" data-cp="all">메시지 복사</button><button type="button" class="btn line" data-cp="url">링크만 복사</button>${navigator.share ? '<button type="button" class="btn line" data-cp="share">공유하기</button>' : ''}</div>
          <p class="hint" style="margin:8px 0 0">카카오톡 단체방 등에 붙여 넣으면 돼요. 링크를 연 사람에게는 공부 화면 맨 위에 이 미션이 보여요.</p>`;
        r.onclick = async e => { const k = (e.target.closest('[data-cp]') || {}).dataset; if (!k || !k.cp) return;
          if (k.cp === 'share') { try { await navigator.share({ text }); } catch (x) {} return; }
          try { await navigator.clipboard.writeText(k.cp === 'url' ? url : text); window.toast('복사했어요.'); } catch (x) { window.toast('복사하지 못했어요. 길게 눌러 복사해 주세요.'); } };
      } catch (x) { err.textContent = x.message || '만들지 못했어요.'; err.hidden = false; b.disabled = false; b.textContent = '링크 만들기'; }
    };
  }
  root.addEventListener('click', e => { if (e.target.closest('[data-nudge]')) nudgeOpen(); });
  window.addEventListener('hashchange', () => root.querySelectorAll('.ndg-bg').forEach(x => x.remove()));
  // 링크로 들어온 사람: 맨 위에 공부 미션 안내 (닫으면 이 창에서는 다시 안 보임)
  async function nudgeShow() {
    const id = new URLSearchParams(location.search).get('n'); if (!id || !/^[a-z0-9]{6,16}$/.test(id)) return;
    if (LS('iv_ndg_x_' + id) === '1') return;
    let n; try { n = LOCAL ? JSON.parse(LS('iv_ndg_demo') || 'null') : (await call({ action: 'study.nudge.get', id })).nudge; } catch (e) { n = null; }
    if (!n) return;
    const box = document.createElement('div'); box.className = 'ndg-ban';
    const dd = dday(n.due);
    box.innerHTML = `<div class="ndg-ban-h"><span class="ndg-ico">${MEGA}</span><b>${esc(n.from || '')} ${esc(n.role || '')}님이 보낸 공부 미션</b>${n.to && n.to !== '전체' ? `<span class="ndg-tag">${esc(n.to)}</span>` : ''}<button type="button" class="ndg-x" aria-label="닫기">✕</button></div>
      <div class="ndg-ban-w">${esc(n.label || '')}</div>
      ${n.due ? `<div class="ndg-ban-d">기한 ${esc(dueTxt(n.due))}${dd ? ` <em class="${dd === '기한 지남' ? 'late' : ''}">${dd}</em>` : ''}</div>` : ''}
      ${n.msg ? `<p class="ndg-ban-m">“${esc(n.msg)}”</p>` : ''}
      <a class="btn sm" href="${esc(n.hash || '#/')}">여기서 공부하기 ›</a>`;
    box.querySelector('.ndg-x').onclick = () => { LS('iv_ndg_x_' + id, '1'); box.remove(); };
    root.querySelector('.wrap').prepend(box);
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
      if (GLB && !(p[0] === 'so' && p[1] === 'map' && p[2] === 'world')) { try { GLB.destroy(); } catch (e) {} GLB = null; }
      if (KRM && !(p[0] === 'so' && p[1] === 'map' && p[2] === 'kr')) { try { KRM.destroy(); } catch (e) {} KRM = null; }
      if (p.length === 1) return await subjView(p[0]);
      if (p[0] === 'so' && p[1] === 'map') return mapRoute(p[2], p[3]);
      if (p[1] === 'areas') {
        if (p[0] === 'ma') return await totHub();
        if (p[0] === 'hi') return p[3] ? await areaLevelView(p[2], +p[3], 'hi') : await Era.hub();
        if (ACFG[p[0]]) return p[3] ? await areaLevelView(p[2], +p[3], p[0]) : p[2] ? await areaView(p[2], p[0]) : await areaHub(p[0]);
      }
      if (p.length === 2) return await bookView(p[0], p[1]);
      return await stepView(p[0], p[1], +p[2]);
    } catch (e) {
      view().innerHTML = top('#/', '교과 과목') + `<div class="card"><p>${esc(e.message || '불러오지 못했어요.')}</p><a class="btn block line" href="#/">처음으로</a></div>`;
    }
  }
  window.addEventListener('hashchange', route);
  const start = async () => {
    const tk = await session();
    if (tk) { try { if (LOCAL) me = /[?&]as=staff/.test(location.search) ? { name: '홍두기', staff: true, role: '사무장' } : { name: '홍길동 · 선수' }; else { const d = await call({ action: 'study.me' }); if (d.member) me = { name: d.name || '', staff: !!d.staff, role: d.role || '' }; } } catch (e) {} }
    await loadProg(); nudgeShow(); route();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
