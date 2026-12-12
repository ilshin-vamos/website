/* 과학 개념 밑줄 — Step 공부 화면에서 여러 학년·과목에 걸쳐 나오는 개념 용어와 화학식에 밑줄을 긋고,
   누르면 말풍선으로 뜻을 보여 준다. 용어는 지금 보는 책의 학년(초등·중등·고등)에 맞는 설명, 화학식은 이름과 이루는 원자·이온.
   색인: /data/sc/concepts.json (content/masc/sc_concepts.py — 뜻 sc_defs.json, 화학식 sc_formulas.json)
   밑줄은 '한눈에 보기'와 요점에만(시험에는 없음), 요점마다 처음 나올 때 한 번만. 화학식 밑줄은 용어보다 연한 색. */
const SciLink = (() => {
  let C = null, P = null, FRX = null;
  const SUBD = '₀₁₂₃₄₅₆₇₈₉';
  const load = () => P || (P = dataJson('/data/sc/concepts.json').then(d => {
    if (!d) return null;
    d.t.forEach(t => { try { t.re = new RegExp(t.r, 'g'); } catch (e) { t.re = null; } });   // 오래된 브라우저(뒤보기 미지원)는 그 용어만 건너뜀
    d.t = d.t.filter(t => t.re && t.df); d.f = d.f || {};
    const keys = Object.keys(d.f).sort((a, b) => b.length - a.length).map(k => k.replace(/[()+\-^$.*?[\]{}|\\]/g, '\\$&'));
    try { FRX = keys.length ? new RegExp('(?<![A-Za-z' + SUBD + '])(?:' + keys.join('|') + ')(?![a-z' + SUBD + '⁺⁻⁰¹²³⁴⁵⁶⁷⁸⁹])', 'g') : null; } catch (e) { FRX = null; }
    return (C = d);
  }).catch(() => null));

  const BAND = id => /^sce/.test(id) ? 'e' : /^sc[1-3]$/.test(id) ? 'm' : 'h';
  const AREA = id => /^scp/.test(id) ? '물리' : /^scc/.test(id) ? '화학' : /^scb/.test(id) ? '생명' : /^scg/.test(id) ? '지구' : '';

  // 글자 마디 하나에서 아직 안 쓴 용어 가운데 맨 앞(같으면 긴 것)을 찾는다
  function first(text, seen) {
    let best = null;
    for (const t of C.t) {
      if (seen.has(t.n)) continue;
      t.re.lastIndex = 0; const m = t.re.exec(text);
      if (m && m[0] && (!best || m.index < best.i || (m.index === best.i && m[0].length > best.s.length))) best = { t, i: m.index, s: m[0] };
    }
    if (FRX) { FRX.lastIndex = 0; let m; while ((m = FRX.exec(text))) { if (seen.has('f:' + m[0])) continue; if (!best || m.index < best.i) best = { f: m[0], i: m.index, s: m[0] }; break; } }
    return best;
  }
  function mark(block) {
    const seen = new Set();
    const walk = document.createTreeWalker(block, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('.mfig,.mx,svg,u.ck,.lvtag,button') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
    for (let node of nodes) {
      for (let f; (f = first(node.data, seen));) {
        seen.add(f.f ? 'f:' + f.f : f.t.n);
        const rest = node.splitText(f.i); node = rest.splitText(f.s.length);
        const u = document.createElement('u'); u.textContent = f.s;
        if (f.f) { u.className = 'ck fm'; u.dataset.fm = f.f; } else { u.className = 'ck'; u.dataset.ck = C.t.indexOf(f.t); }
        rest.replaceWith(u);
      }
    }
  }

  async function apply(root, bid, n) {
    if (!(await load()) || !root.isConnected) return;
    const bi = C.b.findIndex(b => b[0] === bid);
    root.querySelectorAll('.tsum p, .tpt').forEach(b => mark(b));
    root.onclick = ev => { const u = ev.target.closest('u.ck'); if (u) { ev.stopPropagation(); u.dataset.fm ? openFm(u) : open(u, bi); } };
  }

  function close() { document.getElementById('ckb')?.remove(); document.querySelectorAll('u.ck.on').forEach(u => u.classList.remove('on')); }
  function place(el, u) {
    (document.getElementById('mg')||document.body).appendChild(el);
    const r = u.getBoundingClientRect(), W = Math.min(380, innerWidth - 20), x = Math.max(10, Math.min(r.left + r.width / 2 - W / 2, innerWidth - W - 10));
    el.style.width = W + 'px'; el.style.left = (x + scrollX) + 'px';
    const H = el.offsetHeight, below = innerHeight - r.bottom > H + 90 || r.top < H + 20;   // 아래 자리가 모자라면 위로(아래 메뉴 막대 높이까지 생각)
    el.classList.toggle('up', !below);
    el.style.top = (below ? r.bottom + scrollY + 10 : r.top + scrollY - 10 - H) + 'px';
    el.style.setProperty('--ax', (r.left + r.width / 2 - x - 8) + 'px');
    el.querySelector('button').onclick = close; el.querySelectorAll('a').forEach(a => a.onclick = close);
  }
  // 더 배우는 곳: 지금 책보다 뒤(높은 학년)에 나오는 것 가운데 공통 책(초·중·고1·융합 제외) 또는 용어와 같은 영역의 선택 과목 책
  function more(t, bi) {
    if (bi < 0) return '';
    const ok = b => { const id = C.b[b][0]; if (/^scx/.test(id)) return false; const a = AREA(id); return !a || a === t.a; };
    const h = t.h.find(([b]) => b > bi && ok(b));
    return h ? `<a class="mr" href="#/sc/${esc(C.b[h[0]][0])}/${h[1]}">${esc(C.b[h[0]][1])} Step ${h[1]}에서 더 배워요 ›</a>` : '';
  }
  function open(u, bi) {
    const was = u.classList.contains('on'); close(); if (was) return;
    const t = C.t[+u.dataset.ck]; u.classList.add('on');
    const band = bi >= 0 ? BAND(C.b[bi][0]) : 'm', v = t.df[band] || t.df, lv = t.df[band] ? { e: '초등', m: '중등', h: '고등' }[band] + ' 설명' : '';
    const el = document.createElement('div'); el.id = 'ckb'; el.className = 'ckb';
    el.innerHTML = `<div class="bh"><b>${esc(t.n)}</b><span class="tg">${esc(t.a)}</span><span class="lv">${lv}</span><button aria-label="닫기">✕</button></div>`
      + `<p class="df">${esc(v.d)}</p>${v.ex ? `<div class="ex"><i>예</i>${esc(v.ex)}</div>` : ''}${more(t, bi)}`;
    place(el, u);
  }
  const ECOL = { H: '#E8EEF5', C: '#3B4048', O: '#E5484D', N: '#3E63DD', Na: '#8E4EC6', K: '#8E4EC6', Cl: '#30A46C', F: '#30A46C', Br: '#A0522D', I: '#6E56CF', S: '#F5D90A', Mg: '#46A758', Ca: '#9BA1A6', Fe: '#B5651D', Cu: '#D2691E', Zn: '#8B9DA8', Ag: '#C0C6CC', Si: '#C2A27A', Al: '#A9B4BE', P: '#F76808', Mn: '#9E6A9A', Cr: '#5E8C61', Ba: '#2F9E8F', Pb: '#5B6573' };
  const DARK = new Set(['C', 'O', 'N', 'Na', 'K', 'Cl', 'F', 'Br', 'I', 'Mg', 'Fe', 'Cu', 'P', 'Mn', 'Cr', 'Ba', 'Pb']);
  const EN = { H: '수소', He: '헬륨', Li: '리튬', C: '탄소', N: '질소', O: '산소', F: '플루오린', Ne: '네온', Na: '나트륨', Mg: '마그네슘', Al: '알루미늄', Si: '규소', P: '인', S: '황', Cl: '염소', Ar: '아르곤', K: '칼륨', Ca: '칼슘', Cr: '크로뮴', Mn: '망가니즈', Fe: '철', Cu: '구리', Zn: '아연', Br: '브로민', Ag: '은', I: '아이오딘', Ba: '바륨', Pb: '납', Au: '금', Hg: '수은' };
  function atoms(f) {   // 괄호까지 풀어 원소별 개수 (Ca(OH)₂ → Ca 1, O 2, H 2)
    const num = s => s ? +[...s].map(c => SUBD.indexOf(c)).join('') : 1, out = {};
    const g = f.replace(/[⁺⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+$/, '').replace(/\(([^()]+)\)([₀-₉]*)/g, (_, x, k) => x.replace(/([A-Z][a-z]?)([₀-₉]*)/g, (__, e, n) => e + [...String(num(n) * num(k))].map(d => SUBD[d]).join('')));
    g.replace(/([A-Z][a-z]?)([₀-₉]*)/g, (_, e, n) => { out[e] = (out[e] || 0) + num(n); });
    return out;
  }
  function openFm(u) {
    const was = u.classList.contains('on'); close(); if (was) return; u.classList.add('on');
    const f = u.dataset.fm, c = C.f[f] || {}, A = atoms(f);
    const chips = c.ion ? c.ion.map(([s, nm, k]) => `<span class="at ion"><i>${esc(s)}</i><b>${esc(nm)}</b><em>${k}</em></span>`).join('<span class="ratio">:</span>')
      : Object.entries(A).map(([e, k]) => `<span class="at"><i style="background:${ECOL[e] || '#DDE3E9'};color:${DARK.has(e) ? '#fff' : '#333'}">${e}</i><b>${EN[e] || e} 원자</b><em>${k}개</em></span>`).join('');
    const el = document.createElement('div'); el.id = 'ckb'; el.className = 'ckb';
    el.innerHTML = `<div class="bh"><b class="fmn">${esc(f)}</b><span class="tg">${esc(c.k || '화학식')}</span><span class="lv"></span><button aria-label="닫기">✕</button></div>`
      + `${c.n ? `<div class="nm">${esc(c.n)}</div>` : ''}<div class="ats">${chips}</div>${c.d ? `<p class="df">${esc(c.d)}</p>` : ''}`;
    place(el, u);
  }
  document.addEventListener('click', ev => { if (!ev.target.closest('#ckb,u.ck')) close(); });
  addEventListener('hashchange', close);
  return { apply, close };
})();
