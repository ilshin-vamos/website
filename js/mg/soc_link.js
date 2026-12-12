/* 사회 용어 밑줄 — Step 공부 화면('한눈에 보기'·요점)에서 어렵거나 낯선 용어·개념에 밑줄을 긋고,
   누르면 말풍선으로 지금 보는 책의 학년(초등·중등·고등)에 맞는 뜻·설명을 보여 준다. 필요하면 말풍선 안에 지도·그림.
   색인: /data/so/terms_<e|m|h>.json (content/soterm — 용어마다 학년별 설명). Step마다 처음 나올 때 한 번만, 시험에는 없음.
   말풍선 모양은 과학 개념 밑줄(sci_link.js)과 같은 .ckb 를 쓴다. */
const SocLink = (() => {
  const P = {}, D = {};   // 학년(e·m·h)마다 따로 받는다: /data/so/terms_<학년>.json — 그 학년 설명·정규식만
  let L = [], C = null;
  // 사회(so): 초등 soe*·중등 so1·so2·고등 / 역사(hi): 중등 hi1·hi2·고등 — 같은 방식, 색인만 따로(/data/hi/terms_<m|h>.json, content/hiterm)
  const BAND = id => /^soe/.test(id) ? 'e' : /^(so|hi)[12]$/.test(id) ? 'm' : 'h';
  const load = (sub, band) => P[sub + band] || (P[sub + band] = dataJson(`/data/${sub}/terms_${band}.json?v=1`).then(d => {
    if (!d) return null;
    const l = []; d.t.forEach((t, i) => { try { l.push({ i, n: t.n, re: new RegExp(t.r, 'g') }); } catch (e) {} });
    return (D[sub + band] = { t: d.t, l });
  }).catch(() => null));
  // 같은 글자를 가리키는 다른 이름(국제 연합 / 국제 연합(UN) 등)은 한 요점에서 한 번만
  const alias = (s, seen) => { for (const t of L) { if (seen.has(t.n)) continue; t.re.lastIndex = 0; const m = t.re.exec(s); if (m && m.index === 0 && m[0].length === s.length) seen.add(t.n); } };
  // pre: 이 글자 조각 앞에 오는 요점 글(앞 낱말이 밑줄로 따로 떨어져 있어도 정규식의 (?<!…) 가 앞 글자를 볼 수 있게)
  function first(text, seen, pre) {
    let best = null; const all = pre + text, o = pre.length;
    for (const t of L) {
      if (seen.has(t.n)) continue;
      t.re.lastIndex = o; const m = t.re.exec(all);
      if (m && m[0] && (!best || m.index < best.i + o || (m.index === best.i + o && m[0].length > best.s.length))) best = { t, i: m.index - o, s: m[0] };
    }
    return best;
  }
  const before = node => {   // 바로 앞 글자 조각·밑줄만(요점 제목 같은 다른 요소를 만나면 멈춤)
    let s = '';
    for (let n = node.previousSibling; n && s.length < 24; n = n.previousSibling) {
      if (n.nodeType === 3) s = n.data + s; else if (n.matches && n.matches('u.ck')) s = n.textContent + s; else break;
    }
    return s.slice(-24);
  };
  function mark(block, seen) {   // seen: 이 Step에서 이미 밑줄 그은 용어 + 이 요점의 제목 용어
    const walk = document.createTreeWalker(block, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('.mfig,.mx,svg,u.ck,.lvtag,button,b,h3,h4') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
    for (let node of nodes) {
      for (let f; (f = first(node.data, seen, before(node)));) {
        seen.add(f.t.n); alias(f.s, seen);
        const rest = node.splitText(f.i); node = rest.splitText(f.s.length);
        const u = document.createElement('u'); u.textContent = f.s; u.className = 'ck so'; u.dataset.st = f.t.i;
        rest.replaceWith(u);
      }
    }
  }
  async function apply(root, bid, sub = 'so', bandOf = null) {   // bandOf: 책이 아닌 곳(영역별 공부 레벨)은 학년 구간(e·m·h)을 직접 준다
    const band = bandOf || BAND(bid), d = await load(sub, band);
    if (!d || !root.isConnected) return;
    C = d; L = d.l;
    const done = new Set();   // 한 Step에서 같은 용어는 처음 나올 때 한 번만
    root.querySelectorAll('.tsum p, .tpt, .sterms > div').forEach(b => {   // .sterms: 영역별 공부 '사회 용어 사전'
      const h = b.querySelector('b'), seen = new Set(done), ht = h ? h.textContent.trim().replace(/^\d+\.\s*/, '') : '';   // 영역 요점 제목 앞 번호(1. ) 떼기
      if (ht) { seen.add(ht); alias(ht, seen); }   // 요점 제목(과 같은 뜻의 다른 이름)은 그 요점 안에서 밑줄 안 함
      const before = new Set(seen); mark(b, seen);
      seen.forEach(n => { if (!before.has(n)) done.add(n); });
    });
    root.onclick = ev => { const u = ev.target.closest('u.ck.so'); if (u) { ev.stopPropagation(); open(u, band); } };
  }
  function close() { document.getElementById('ckb')?.remove(); document.querySelectorAll('u.ck.on').forEach(u => u.classList.remove('on')); }
  function place(el, u) {
    (document.getElementById('mg')||document.body).appendChild(el);
    const r = u.getBoundingClientRect(), W = Math.min(380, innerWidth - 20), x = Math.max(10, Math.min(r.left + r.width / 2 - W / 2, innerWidth - W - 10));
    el.style.width = W + 'px'; el.style.left = (x + scrollX) + 'px';
    const H = el.offsetHeight, below = innerHeight - r.bottom > H + 90 || r.top < H + 20;
    el.classList.toggle('up', !below);
    el.style.top = (below ? r.bottom + scrollY + 10 : r.top + scrollY - 10 - H) + 'px';
    el.style.setProperty('--ax', (r.left + r.width / 2 - x - 8) + 'px');
    el.querySelector('button').onclick = close;
  }
  const fig = f => !f ? '' : f.k === 'kr' && typeof KRMap !== 'undefined' ? KRMap.miniHtml(f) : f.k === 'wm' && typeof WMap !== 'undefined' ? WMap.miniHtml(f) : '';
  function open(u, band) {
    const was = u.classList.contains('on'); close(); if (was) return;
    const t = C.t[+u.dataset.st]; u.classList.add('on');
    const v = t, lv = { e: '초등', m: '중등', h: '고등' }[band] + ' 설명';
    const el = document.createElement('div'); el.id = 'ckb'; el.className = 'ckb sob';
    el.innerHTML = `<div class="bh"><b>${esc(t.n)}</b>${t.a ? `<span class="tg">${esc(t.a)}</span>` : ''}<span class="lv">${lv}</span><button aria-label="닫기">✕</button></div>`
      + `<p class="df">${esc(v.d)}</p>${v.ex ? `<div class="ex"><i>예</i>${esc(v.ex)}</div>` : ''}${fig(v.f)}`;
    place(el, u);
  }
  document.addEventListener('click', ev => { if (!ev.target.closest('#ckb,u.ck')) close(); });
  addEventListener('hashchange', close);
  return { apply, close };
})();
