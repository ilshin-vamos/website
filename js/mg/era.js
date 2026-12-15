/* 역사 · 시대별 역사 핵심 내용 (content/hiera/build.py → /data/hiera)
   목록(#/hi/areas) · 단계 공부(#/hi/areas/era/<n>, 시험은 영역별 공부와 같은 방식) · 검색 */
const Era = (() => {
  const GN = { h: '현대', k: '근대', j: '조선', g: '고려 · 남북국 · 삼국', a: '고대 · 선사' };
  const W = [6, 3, 5, 3, 9, 7, 3, 6, 7, 5, 6, 6];   // 전체 띠에서 단계별 폭 (실제 기간이 아니라 보기 좋게)
  const C = { h: '#2F6FED', k: '#7A3CD6', j: '#C2410C', g: '#0B7A6E', a: '#8A5A2B' };
  const st = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  let SEARCH = null, FOCUS = null;

  function band(levels, here) {
    let x = 0, pos = 0; const tot = W.reduce((a, b) => a + b);
    const d = levels.map((e, i) => { if (i === here) pos = x + W[i] / 2; x += W[i] || 5;
      return `<div style="flex:${W[i] || 5};background:${C[e.g]}${i === here ? ';outline:3px solid #1b2330;outline-offset:-3px' : ''}">${(W[i] || 5) >= 5 ? i + 1 : ''}</div>`; }).join('');
    return `<div class="eband">${d}</div>${here >= 0 ? `<div class="ehere"><i style="left:${Math.min(94, Math.max(6, pos / tot * 100))}%">▲ 지금</i></div>` : ''}<div class="ebandl"><span>현재</span><span>약 70만 년 전</span></div>`;
  }

  /* ---------- 검색 ---------- */
  async function loadSearch() { if (!SEARCH) SEARCH = await (await fetch('/data/hiera/search.json', { cache: 'no-cache' })).json(); return SEARCH; }
  const TABN = { c: '핵심', t: '연표', p: '인물' };
  function searchBox(levels) {
    return `<div class="esbox"><span aria-hidden="true">🔍</span><input id="esq" type="search" placeholder="사람·사건·제도 찾기 (예: 김옥균, 임진왜란)" autocomplete="off" enterkeyhint="search"></div><div id="esr"></div>`;
  }
  function bindSearch(levels) {
    const q = $('#esq'), out = $('#esr'); if (!q) return;
    let t;
    q.oninput = () => { clearTimeout(t); t = setTimeout(run, 150); };
    async function run() {
      const k = q.value.trim().replace(/\s+/g, ' ');
      if (k.length < 2) { out.innerHTML = ''; return; }
      const S = await loadSearch(), kk = k.replace(/\s/g, '');
      const hit = S.map(r => { const ti = r[4].replace(/\s/g, ''), al = ((r[5] || '') + (r[6] || '')).replace(/\s/g, '');
        const sc = ti === kk ? 0 : ti.includes(kk) ? 1 : al.includes(kk) ? 2 : -1; return [sc, r]; })
        .filter(x => x[0] >= 0).sort((a, b) => a[0] - b[0] || a[1][0] - b[1][0]).slice(0, 30);
      const direct = hit.some(x => x[0] < 2);
      out.innerHTML = `<div class="card esres">${hit.length ? `<div class="esh"><b>찾은 결과 ${hit.length}${hit.length === 30 ? '+' : ''}</b><span>누르면 그 내용으로 바로 가요</span></div>
        ${!direct ? `<p class="hint" style="margin:2px 0 6px">‘${esc(k)}’은(는) 따로 항목이 없어서 관련 내용을 찾았어요.</p>` : ''}
        ${hit.map(([, r]) => { const L = levels.find(x => x.n === r[0]) || {};
          return `<a class="esi" data-go="${r[0]}:${r[1]}:${r[2]}:${r[3]}"><span class="etag ${r[1]}">${r[0]}단계 ${esc((L.title || '').split(' (')[0])} · ${TABN[r[1]]}</span><b>${hl(r[4], k)}</b>${r[5] && r[1] === 'p' ? `<p>${esc(r[5])}</p>` : ''}</a>`; }).join('')}`
        : `<p class="hint" style="margin:6px 0">‘${esc(k)}’에 대한 내용을 찾지 못했어요. 다른 이름이나 짧은 낱말로 찾아보세요.</p>`}</div>`;
      out.querySelectorAll('[data-go]').forEach(a => a.onclick = () => { const [n, tb, gi, ii] = a.dataset.go.split(':'); FOCUS = { n: +n, tb, gi: +gi, ii: +ii }; const h = `#/hi/areas/era/${n}`; if (location.hash === h) route(); else location.hash = h; });
    }
  }
  const hl = (s, k) => { const i = s.indexOf(k); return i < 0 ? esc(s) : esc(s.slice(0, i)) + `<mark>${esc(k)}</mark>` + esc(s.slice(i + k.length)); };

  /* ---------- 목록 ---------- */
  async function hub() {
    const A = await getArea('era', 'hi'); const L = A.levels;
    let rev = st('mg_era_order') !== 'old';
    const passed = L.filter(x => aPassed('era', x.n)).length, next = L.find(x => !aPassed('era', x.n));
    const draw = () => {
      const idx = rev ? L : [...L].reverse(); let g = '';
      view().innerHTML = `<div class="top"><button class="back" onclick="location.hash='#/hi'">← 역사</button></div>
      <h1 class="big">시대별 역사 핵심 내용</h1><p class="hint">12단계 · 단계마다 핵심 정리 · 연표 · 인물 · 시험이 있어요. ${passPct()}점이 넘으면 통과예요.</p>
      ${searchBox(L)}
      ${passed ? `<div class="card"><div style="display:flex;justify-content:space-between;align-items:center"><b>${passed} / ${L.length} 통과</b>${next ? `<a class="btn sm" href="#/hi/areas/era/${next.n}">${next.n}단계 이어서</a>` : '<b style="color:var(--acc)">모두 통과 🎉</b>'}</div><div class="bar" style="margin-top:8px"><i style="width:${passed / L.length * 100}%"></i></div></div>` : ''}
      ${!me ? `<div class="card" style="background:var(--warm)"><b style="color:var(--warm-ink)">${me ? '무료 계정은' : '로그인 없이도'} 1단계(대한민국)를 무료로 공부하고 시험 볼 수 있어요</b><p class="hint" style="color:var(--warm-ink)">나머지 11단계는 로그인하면 열려요. 검색은 누구나 쓸 수 있어요.</p></div>` : ''}
      <div class="eord"><button class="${rev ? 'on' : ''}" data-o="new">⬆ 오늘부터 거꾸로</button><button class="${rev ? '' : 'on'}" data-o="old">⬇ 선사 시대부터</button></div>
      <div class="ewhy">${rev ? '💡 <b>왜 거꾸로?</b> 지금 우리 생활과 가까운 시대부터 시작하면 낯설지 않고, “이건 왜 이렇게 됐지?” 하는 궁금증의 답을 바로 앞 시대에서 찾게 돼요.' : '📘 교과서와 같은 순서예요. 거꾸로 한 바퀴 돌고 나서 이 순서로 한 번 더 보면 흐름이 단단해져요.'}</div>
      <div class="card" style="padding:12px 14px"><b style="font-size:14px">한눈에 보는 우리 역사</b>${band(L, -1)}</div>
      <div class="etl">${idx.map(e => { const ok = aPassed('era', e.n), lock = !aOpen(A, e.n), r = prog[pkey(abook('era'), e.n)] || {};
        const grp = e.g !== g ? (g = e.g, `<div class="egrp" style="color:${C[e.g]}">${GN[e.g]}</div>`) : '';
        return grp + `<a class="era c-${e.g}${ok ? ' done' : ''}" href="#/hi/areas/era/${e.n}"><div class="hd"><span class="no">${e.n}</span><b>${esc(e.title)}</b></div><div class="yr">${esc(e.y)}</div>
          <div class="kw">${e.kw.map(k => `<span>${esc(k)}</span>`).join('')}</div>
          <div class="st${ok ? ' ok' : ''}">${ok ? `✓ 통과 · ${r.score}/${r.total}` : lock ? '🔒 로그인' : e.n <= aFreeN(A) && !me ? '무료' : '시작 ›'} · 핵심 ${e.cnt[0]} · 연표 ${e.cnt[1]} · 인물 ${e.cnt[2]} · 시험 ${e.q}</div></a>`; }).join('')}</div>`;
      view().querySelectorAll('[data-o]').forEach(b => b.onclick = () => { rev = b.dataset.o === 'new'; st('mg_era_order', rev ? 'new' : 'old'); draw(); });
      bindSearch(L);
    };
    draw();
  }

  /* ---------- 단계 공부 화면 (AreaStudy 의 kind 'era') ---------- */
  let ST = { n: 0, tab: 'c', hide: false };
  function render(L) {
    if (ST.n !== L.n) ST = { n: L.n, tab: 'c', hide: false };
    const f = FOCUS && FOCUS.n === L.n ? FOCUS : null;
    if (f) ST.tab = f.tb;
    setTimeout(() => { draw(L); if (f) { FOCUS = null; const el = document.getElementById(`ef-${f.tb}-${f.gi}-${f.ii}`); if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('eflash'); setTimeout(() => el.classList.remove('eflash'), 2600); } } }, 0);
    return `<div class="ehead c-${L.g}"><div class="k">${L.n}단계 · ${GN[L.g]}</div><h2>${esc(L.title)}</h2><div class="y">${esc(L.y)}</div><div class="one">${esc(L.one)}</div></div><div id="eraw"></div>`;
  }
  function draw(L) {
    const box = document.getElementById('eraw'); if (!box) return;
    const n = a => a.reduce((s, [, x]) => s + x.length, 0);
    const tabs = [['c', `핵심 ${n(L.core)}`], ['t', `연표 ${n(L.tl)}`], ['p', `${L.n >= 10 ? '이름' : '인물'} ${n(L.pp)}`]];
    let h = `<div class="etabs">${tabs.map(([k, t]) => `<button class="${ST.tab === k ? 'on' : ''}" data-et="${k}">${t}</button>`).join('')}</div>`;
    if (ST.tab === 'c') {
      let k = 0;
      h += L.core.map(([t, xs], gi) => `<div class="card c-${L.g}"><div class="esec"><b>${esc(t)}</b><span>${xs.length}</span></div><div class="ekw">${xs.map(([hd, d], ii) => `<div id="ef-c-${gi}-${ii}"><i>${++k}</i><b>${esc(hd)}</b><span>${esc(d)}</span></div>`).join('')}</div></div>`).join('');
    } else if (ST.tab === 't') {
      const stars = L.tl.flatMap(([, xs]) => xs.filter(x => x[1]).map(x => x[0]));
      h += `<div class="ytip">📌 <b>연표는 연도보다 ‘순서’가 먼저예요.</b><br>모든 연도를 외울 필요는 없어요. <b>★ 표시된 연도</b>만 기둥처럼 외우고, 나머지는 <b>어떤 일 다음에 무슨 일이 일어났는지</b> 순서와 까닭으로 기억하세요.${stars.length ? `<div class="yst">이 시대의 ★ 연도: ${stars.map(y => `<span>${esc(y)}</span>`).join('')}</div>` : ''}</div>
      <div class="ylg"><span><b style="color:${C[L.g]}">★ 굵은 연도</b> 꼭 외우기 · 흐린 연도는 참고만</span><button class="ysw${ST.hide ? ' on' : ''}" data-hide="1"><i></i>연도 가리기</button></div>
      ${L.tl.length > 1 ? `<div class="ejump">${L.tl.map(([t], gi) => `<button data-jump="${gi}">${esc(t.split(' (')[0].split(' · ')[0])}</button>`).join('')}</div>` : ''}`;
      h += L.tl.map(([t, xs], gi) => `<div class="card c-${L.g}" id="ej-${gi}"><div class="esec"><b>${esc(t)}</b><span>${xs.length}</span></div><div class="yt3${ST.hide ? ' hide' : ''}">${xs.map(([y, s, ti, d, lk], ii) =>
        `<div class="r" id="ef-t-${gi}-${ii}"><i class="y${s ? ' k' : ''}">${s ? '★' : ''}${esc(y)}</i><div><b>${esc(ti)}</b><p>${esc(d)}</p></div></div>` + (lk ? `<div class="lk">↓ ${esc(lk)}</div>` : ii < xs.length - 1 ? '<div class="sep"></div>' : '')).join('')}</div></div>`).join('');
    } else {
      h += L.pp.map(([t, xs], gi) => `<div class="card c-${L.g}"><div class="esec"><b>${esc(t)}</b><span>${xs.length}</span></div>${xs.map(([nm, r, d], ii) => `<div class="epp" id="ef-p-${gi}-${ii}"><div class="av">${esc(nm[0])}</div><div><b>${esc(nm)}</b><span class="r">${esc(r)}</span><p>${esc(d)}</p></div></div>`).join('')}</div>`).join('');
    }
    box.innerHTML = h;
    box.querySelectorAll('[data-et]').forEach(b => b.onclick = () => { ST.tab = b.dataset.et; draw(L); });
    box.querySelectorAll('[data-hide]').forEach(b => b.onclick = () => { ST.hide = !ST.hide; draw(L); });
    box.querySelectorAll('[data-jump]').forEach(b => b.onclick = () => { const el = document.getElementById('ej-' + b.dataset.jump); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  }
  return { hub, render, band };
})();
