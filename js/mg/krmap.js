/* 매일공부 — 🇰🇷 한국 지도 공부·시험 (사회 › 지도)
   데이터: /data/map/kr.json (통계청 2018 행정구역 경계 + 2023~2026 행정구역 변경, content/map/build_kr.py·merge_kr.py)
   KRMap.open(box, { level: 'sido'|'sgg', full: bool, onPick(info) }) → { setLevel, setLayer, zoomBy, reset, select, flash, find, destroy }
   KRQuiz.start(box, data, { full, onDone(score) }) — 10문제 */
(() => {
  let DATA = null;
  const load = () => DATA ? Promise.resolve(DATA) : fetch('/data/map/kr.json?v=2').then(r => { if (!r.ok) throw new Error('map'); return r.json(); }).then(d => (DATA = d));
  const NS = 'http://www.w3.org/2000/svg';
  const PAL = ['#FCE7C8', '#D9F0E3', '#DDE9FB', '#F6DDE8', '#E9E1FA', '#FFF1B8', '#D6F1F2', '#F9DCCD', '#E2F0C9', '#E6E6F7', '#FBE3D0', '#D8EBF0', '#F3E3C3', '#E0F2E9', '#EADCF4', '#FDE2E2', '#DFF0FA'];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const josa = (w, a, b) => { const c = String(w).replace(/\(.*\)$/, '').slice(-1).charCodeAt(0) - 0xAC00; return w + (c >= 0 && c <= 11171 && c % 28 ? a : b); };
  const SH = { 서울특별시: '서울', 부산광역시: '부산', 대구광역시: '대구', 인천광역시: '인천', 광주광역시: '광주', 대전광역시: '대전', 울산광역시: '울산', 세종특별자치시: '세종', 경기도: '경기', 강원특별자치도: '강원', 충청북도: '충북', 충청남도: '충남', 전북특별자치도: '전북', 전라남도: '전남', 전남광주통합특별시: '전남광주', 경상북도: '경북', 경상남도: '경남', 제주특별자치도: '제주' };
  const short = n => SH[n] || n;
  const CSS = `.krm{position:relative;border-radius:18px;overflow:hidden;background:#E8F2F8;touch-action:none;user-select:none;-webkit-user-select:none}
.krm svg{display:block;width:100%;height:100%;cursor:grab}.krm svg:active{cursor:grabbing}
.krm .u{stroke:#B7C3CD;stroke-width:.35;vector-effect:non-scaling-stroke;transition:fill .15s}.krm .s{fill:none;stroke:#5B6673;stroke-width:1.1;vector-effect:non-scaling-stroke;pointer-events:none}
.krm .u.sel{fill:#0B7A6E!important}.krm .u.hot{fill:#F2711C!important}.krm .u.ok{fill:#86D3A7!important}.krm .u.no{fill:#F7A8A8!important}
.krm text{pointer-events:none;font-family:inherit;font-weight:700;paint-order:stroke;stroke:#FFF6EA;stroke-linejoin:round;text-anchor:middle;fill:#18212B}
.krm text.w{fill:#fff;stroke:#0B7A6E}.krm text.sea{fill:#6B8BA4;stroke:none;font-style:italic;font-weight:500}.krm text.pk{fill:#7A3E06}.krm text.il{fill:#1F4E79}.krm text.dim{fill-opacity:.45;stroke-opacity:.6}.krm .ln path{fill:none;pointer-events:none;vector-effect:non-scaling-stroke;stroke-linecap:round;stroke-linejoin:round}.krm .ln .rv{stroke:#2E86DE;stroke-width:2.6}.krm .ln .rg{stroke:#8B5A2B;stroke-width:5;stroke-opacity:.55;stroke-dasharray:1 7}.krm text.rvt{fill:#1C5FA8;text-anchor:start}.krm text.rgt{fill:#6B3F14;text-anchor:start}
.krm .ins{position:absolute;right:10px;top:10px;width:96px;height:72px;padding:0;border:1px dashed #8A97A6;border-radius:10px;background:rgba(232,242,248,.92);cursor:pointer}.krm .ins svg{width:100%;height:100%;cursor:pointer}.krm .ins text{font-size:9px;stroke-width:1.6}
.krm .zb{position:absolute;right:10px;bottom:10px;display:flex;flex-direction:column;gap:6px}.krm .zb button{width:40px;height:40px;border-radius:12px;border:1px solid rgba(0,0,0,.08);background:rgba(255,255,255,.95);font-size:20px;font-weight:700;color:#18212B;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.08)}
.krm .msg{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#5B6673;font-size:14px}`;
  function css() { if (!document.getElementById('krmCss')) { const s = document.createElement('style'); s.id = 'krmCss'; s.textContent = CSS; document.head.appendChild(s); } }

  function open(box, opts = {}) {
    css(); box.classList.add('krm'); box.innerHTML = '<div class="msg">지도를 불러오는 중…</div>';
    let level = opts.level || 'sido', layer = opts.layer || 'name', svg, gU, gS, gR, gL, units = [], sido = [], vb, home, selected = null, alive = true, mode = opts.mode || 'study';
    const api = { ready: null };
    api.ready = load().then(d => {
      if (!alive) return;
      { const r = box.getBoundingClientRect(), W = Math.max(340, r.width && r.height ? 515 * r.width / r.height : 470); vb = [258 - W / 2, 15, W, 515]; home = vb.slice(); }   // 본토(서해안~동해안) 가운데
      box.innerHTML = '';
      svg = document.createElementNS(NS, 'svg'); svg.setAttribute('preserveAspectRatio', 'xMidYMid meet'); box.appendChild(svg);
      const sea = document.createElementNS(NS, 'rect'); sea.setAttribute('x', -200); sea.setAttribute('y', -200); sea.setAttribute('width', 1200); sea.setAttribute('height', 1200); sea.setAttribute('fill', '#E8F2F8'); svg.appendChild(sea);
      gU = document.createElementNS(NS, 'g'); gS = document.createElementNS(NS, 'g'); gR = document.createElementNS(NS, 'g'); gL = document.createElementNS(NS, 'g'); gR.setAttribute('class', 'ln'); svg.append(gU, gS, gR, gL);
      const sdIdx = {}; d.sido.forEach((s, i) => { sdIdx[s.sd] = i; });
      units = d.sgg.map(u => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', u.d); p.setAttribute('class', 'u'); p.dataset.sd = u.sd; p._u = u; p.style.fill = PAL[sdIdx[u.sd] % PAL.length]; gU.appendChild(p); return p; });
      sido = d.sido.map(s => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', s.d); p.setAttribute('class', 's'); p._s = s; gS.appendChild(p); return p; });
      const zb = document.createElement('div'); zb.className = 'zb'; zb.innerHTML = '<button type="button" aria-label="확대">＋</button><button type="button" aria-label="축소">－</button><button type="button" aria-label="처음 크기" style="font-size:15px">⟲</button>';
      box.appendChild(zb); const [bi, bo, br] = zb.querySelectorAll('button'); bi.onclick = () => zoomBy(1.6); bo.onclick = () => zoomBy(1 / 1.6); br.onclick = reset;
      if (mode !== 'quiz') inset(d);
      wire(); paint(); apply();
    }).catch(e => { if (alive) box.innerHTML = '<div class="msg">지도를 불러오지 못했어요. 새로 고침해 주세요.</div>'; throw e; });
    const z = () => home[2] / vb[2];
    function apply() { svg.setAttribute('viewBox', vb.map(v => v.toFixed(2)).join(' ')); labels(); if (insetEl) insetEl.style.display = z() > 1.3 ? 'none' : ''; }
    let insetEl = null;
    function inset(d) {   // 오른쪽 위 상자: 울릉도·독도(본토를 가운데 두면 화면 밖에 있어서)
      const u = d.sgg.find(x => x.n === '울릉군'), dk = d.isle.find(x => x.n === '독도'); if (!u) return;
      const s = 3.4, ux = 484.4, uy = 112.8;
      insetEl = document.createElement('button'); insetEl.type = 'button'; insetEl.className = 'ins'; insetEl.setAttribute('aria-label', '울릉도와 독도 보기');
      insetEl.innerHTML = `<svg viewBox="0 0 88 66"><g transform="translate(26 30) scale(${s}) translate(${-ux} ${-uy})"><path d="${u.d}" fill="${PAL[d.sido.findIndex(x => x.sd === u.sd) % PAL.length]}" stroke="#6B7785" stroke-width=".3"/></g><circle cx="66" cy="32" r="2.6" fill="#5B3CB0"/><text x="26" y="58">울릉도</text><text x="66" y="58">독도</text></svg>`;
      insetEl.onclick = () => { const t = { type: 'sgg', unit: u, sido: d.sido.find(x => x.sd === u.sd) }; vb = home.slice(); const f = Math.min(4, home[2] / 125); vb[2] /= f; vb[3] /= f; vb[0] = (ux + (dk ? dk.p[0] : ux)) / 2 - vb[2] / 2; vb[1] = (uy + (dk ? dk.p[1] : uy)) / 2 - vb[3] / 2; clampVb(); apply(); if (opts.onPick && level === 'sgg' && opts.full) select(t); };
      box.appendChild(insetEl);
    }
    function clampVb() { const w = vb[2], h = vb[3]; vb[0] = Math.min(Math.max(vb[0], 60 - w * 0.5), 560 - w * 0.5); vb[1] = Math.min(Math.max(vb[1], -10 - h * 0.5), 540 - h * 0.5); }
    function zoomAt(f, cx, cy) { const nz = Math.min(28, Math.max(1, z() * f)); f = nz / z(); if (f === 1) return; vb[0] = cx - (cx - vb[0]) / f; vb[1] = cy - (cy - vb[1]) / f; vb[2] /= f; vb[3] /= f; clampVb(); apply(); }
    function zoomBy(f) { zoomAt(f, vb[0] + vb[2] / 2, vb[1] + vb[3] / 2); }
    function reset() { vb = home.slice(); apply(); }
    function toSvg(ev) { const r = svg.getBoundingClientRect(), s = Math.max(vb[2] / r.width, vb[3] / r.height); const ox = vb[0] + vb[2] / 2 - (r.width * s) / 2, oy = vb[1] + vb[3] / 2 - (r.height * s) / 2; return [ox + (ev.clientX - r.left) * s, oy + (ev.clientY - r.top) * s, s]; }
    function wire() {
      const pts = new Map(); let moved = 0, last = null, pinch = null;
      svg.addEventListener('pointerdown', e => { svg.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; last = [e.clientX, e.clientY]; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
      svg.addEventListener('pointermove', e => {
        if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
        if (pts.size === 2 && pinch) { const [a, b] = [...pts.values()], dd = Math.hypot(a[0] - b[0], a[1] - b[1]); const m = toSvg({ clientX: (a[0] + b[0]) / 2, clientY: (a[1] + b[1]) / 2 }); zoomAt(dd / pinch, m[0], m[1]); pinch = dd; moved = 99; return; }
        if (pts.size !== 1 || !last) return; const s = toSvg(e)[2], dx = e.clientX - last[0], dy = e.clientY - last[1]; moved += Math.abs(dx) + Math.abs(dy); last = [e.clientX, e.clientY];
        if (moved > 4) { vb[0] -= dx * s; vb[1] -= dy * s; clampVb(); apply(); }
      });
      const up = e => { const was = pts.size; pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (was === 1 && moved <= 4 && e.type === 'pointerup') tap(e); last = pts.size === 1 ? [...pts.values()][0] : null; };
      svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
      svg.addEventListener('wheel', e => { e.preventDefault(); const p = toSvg(e); zoomAt(e.deltaY < 0 ? 1.25 : 0.8, p[0], p[1]); }, { passive: false });
    }
    function tap(e) {
      const el = document.elementFromPoint(e.clientX, e.clientY); if (!el || !el._u) return;
      const u = el._u, s = DATA.sido.find(x => x.sd === u.sd);
      if (opts.onTap) { opts.onTap(level === 'sido' ? { type: 'sido', sido: s } : { type: 'sgg', unit: u, sido: s }); return; }
      if (level === 'sgg' && !opts.full) { select({ type: 'sido', sido: s }); if (opts.onLocked) opts.onLocked(); return; }
      select(level === 'sido' ? { type: 'sido', sido: s } : { type: 'sgg', unit: u, sido: s });
    }
    function paint() {
      units.forEach(p => { p.classList.remove('sel', 'hot', 'ok', 'no'); p.style.strokeWidth = level === 'sgg' ? '' : '0'; });
      if (selected) { const t = selected; units.forEach(p => { if (t.type === 'sido' ? p._u.sd === t.sido.sd : p._u === t.unit) p.classList.add('sel'); }); }
    }
    function select(t, fly) { selected = t; paint(); labels(); if (t && fly) flyTo(t); if (opts.onPick) opts.onPick(t ? info(t) : null); }
    function flyTo(t) { const c = t.type === 'sido' ? t.sido.c : t.unit.c, f = t.type === 'sido' ? 2.2 : 5; vb = home.slice(); vb[2] /= f; vb[3] /= f; vb[0] = c[0] - vb[2] / 2; vb[1] = c[1] - vb[3] / 2; clampVb(); apply(); }
    function info(t) {
      if (t.type === 'sido') { const s = t.sido; return { type: 'sido', name: s.n, kind: s.kind, cap: s.cap, desc: s.ds, cnt: s.cnt, sd: s.sd }; }
      const u = t.unit, s = t.sido, adm = /^(세종특별자치시|제주시|서귀포시)$/.test(u.n);
      return { type: 'sgg', name: u.n, kind: u.k, sido: s.n, sd: s.sd, adm, desc: adm ? (u.n === '세종특별자치시' ? '광역 단위 도시라 아래에 시·군·구가 없어요.' : '제주특별자치도의 행정시예요(시장을 뽑지 않고 도지사가 임명해요).') : `${s.n}에 속한 ${u.k === '구' ? '자치구' : u.k}예요.` };
    }
    function txt(x, y, s, size, cls) { const t = document.createElementNS(NS, 'text'); t.setAttribute('x', x); t.setAttribute('y', y + size * 0.35); t.setAttribute('font-size', size.toFixed(2)); t.setAttribute('stroke-width', (size * 0.22).toFixed(2)); if (cls) t.setAttribute('class', cls); t.textContent = s; gL.appendChild(t); return t; }
    function labels() {
      if (!gL) return; gL.textContent = ''; gR.textContent = ''; if (mode === 'quiz' && !opts.quizLabels) return;
      const k = 1 / z(), inView = c => c[0] > vb[0] - 5 && c[0] < vb[0] + vb[2] + 5 && c[1] > vb[1] - 5 && c[1] < vb[1] + vb[3] + 5;
      DATA.sea.forEach(s => txt(s.p[0], s.p[1], s.n, 13 * k, 'sea'));
      if (level === 'sgg' && z() >= 2.2 && opts.full) {
        DATA.sgg.forEach(u => { if (!inView(u.c)) return; const sz = (u.a < 6 ? 9 : 11) * k; if (u.a * z() * z() < 20) return; const sel = selected && selected.type === 'sgg' && selected.unit === u; txt(u.c[0], u.c[1], u.n, sz, sel ? 'w' : ''); });
      } else {
        DATA.sido.forEach(s => { const c = s.lc || s.c;   // 확대(1.8배 이상)하면 줄임말 대신 공식 이름 (서울 → 서울특별시)
        if (!inView(c)) return; const sel = selected && selected.sd === s.sd && selected.type === 'sido'; txt(c[0], c[1], z() >= 1.8 ? s.n : short(s.n), (s.cnt > 1 || s.sd === '29' ? 13 : 12) * Math.min(k * 1.15, 1.2), sel ? 'w' : (layer === 'river' || layer === 'range') ? 'dim' : ''); });
      }
      if (layer === 'peak') DATA.peak.forEach(p => { if (!inView(p.p)) return; txt(p.p[0], p.p[1] - 1 * k, '▲', 10 * k, 'pk'); if (z() >= 1.6 || p.h >= 1500) txt(p.p[0], p.p[1] + 10 * k, z() >= 2.4 ? `${p.n} ${p.h.toLocaleString()}m` : p.n, 10 * k, 'pk'); });
      if ((layer === 'river' || layer === 'range') && DATA[layer]) DATA[layer].forEach(r => {
        const p = document.createElementNS(NS, 'path'); p.setAttribute('d', r.d); p.setAttribute('class', layer === 'river' ? 'rv' : 'rg'); gR.appendChild(p);
        if (inView(r.p)) txt(r.p[0] + (layer === 'river' ? 6 : 8) * k, r.p[1], r.n, (layer === 'river' ? 10.5 : 11.5) * Math.min(k * 1.15, 1.2), layer === 'river' ? 'rvt' : 'rgt'); });
      if (layer !== 'isle' && z() >= 1.6) DATA.isle.filter(p => p.n === '독도' && inView(p.p)).forEach(p => { txt(p.p[0], p.p[1] - 5 * k, '●', 6 * k, 'il'); txt(p.p[0], p.p[1] + 6 * k, '독도', 11 * k, 'il'); });
      if (layer !== 'isle' && z() >= 1.6) DATA.isle.filter(p => p.n === '울릉도' && inView(p.p)).forEach(p => txt(p.p[0], p.p[1] + 12 * k, '울릉도', 11 * k, 'il'));   // 독도는 경계가 너무 작아 점으로
      if (layer === 'isle') DATA.isle.forEach(p => { if (!inView(p.p)) return; txt(p.p[0], p.p[1] - 7 * k, '●', 6 * k, 'il'); txt(p.p[0], p.p[1] + 4 * k, p.n, 11 * k, 'il'); });
    }
    api.setLevel = l => { level = l; selected = null; paint(); labels(); if (opts.onPick) opts.onPick(null); };
    api.setLayer = l => { layer = l; labels(); };
    api.zoomBy = f => zoomBy(f); api.reset = reset;
    api.select = (t, fly) => select(t, fly);
    api.mark = (fn) => { units.forEach(p => { p.classList.remove('hot', 'ok', 'no', 'sel'); const c = fn(p._u); if (c) p.classList.add(c); }); };
    api.fly = t => flyTo(t);
    api.find = q => { q = String(q || '').trim(); if (!q || !DATA) return []; const r = [];
      DATA.sido.forEach(s => { if (s.n.includes(q) || short(s.n).includes(q)) r.push({ type: 'sido', sido: s, label: s.n, sub: s.kind }); });
      if (opts.full) DATA.sgg.forEach(u => { if (u.n.includes(q)) { const s = DATA.sido.find(x => x.sd === u.sd); r.push({ type: 'sgg', unit: u, sido: s, label: u.n, sub: s.n }); } });
      DATA.peak.concat(DATA.isle).forEach(p => { if (p.n.includes(q)) r.push({ type: 'pt', pt: p, label: p.n, sub: p.h ? `산 · ${p.h.toLocaleString()}m` : '섬' }); });
      ['river', 'range'].forEach(ly => (DATA[ly] || []).forEach(x => { if (x.n.includes(q)) r.push({ type: 'ln', ln: x, ly, label: x.n, sub: ly === 'river' ? '강' : '산맥' }); }));
      return r.slice(0, 8); };
    api.flyLn = x => { vb = home.slice(); vb[2] /= 1.8; vb[3] /= 1.8; vb[0] = x.p[0] - vb[2] / 2; vb[1] = x.p[1] - vb[3] / 2; clampVb(); apply(); };
    api.flyPt = p => { vb = home.slice(); vb[2] /= 4; vb[3] /= 4; vb[0] = p.p[0] - vb[2] / 2; vb[1] = p.p[1] - vb[3] / 2; clampVb(); apply(); };
    api.data = () => DATA;
    api.destroy = () => { alive = false; box.innerHTML = ''; };
    return api;
  }

  /* ---------- 시험 10문제 ---------- */
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a, n, not) => shuffle(a.filter(x => !not || !not(x))).slice(0, n);
  function makeQuiz(D, full) {
    const Q = [], sd = D.sido, real = D.sgg.filter(u => !/^(세종특별자치시)$/.test(u.n));
    pick(sd, 4).forEach(s => Q.push({ k: 'which', s, ask: '주황색으로 칠한 곳은 어느 시·도일까요?', ans: s.n, opts: shuffle([s.n, ...pick(sd, 3, x => x === s).map(x => x.n)]) }));
    pick(sd, 3).forEach(s => Q.push({ k: 'tap', s, ask: `지도에서 ${josa(s.n, '을', '를')} 눌러 보세요.`, ans: s.n }));
    if (full) pick(real, 3, u => /^(중구|동구|서구|남구|북구|강서구)$/.test(u.n)).forEach(u => { const s = sd.find(x => x.sd === u.sd); Q.push({ k: 'belong', u, s, ask: `${josa(u.n, '은', '는')} 어느 시·도에 있을까요?`, ans: s.n, opts: shuffle([s.n, ...pick(sd, 3, x => x === s).map(x => x.n)]) }); });
    else pick(sd.filter(s => s.cap), 3).forEach(s => Q.push({ k: 'cap', s, ask: `${s.n}의 도청은 어디에 있을까요?`, ans: s.cap, opts: shuffle([s.cap, ...pick(sd.filter(x => x.cap && x !== s), 3).map(x => x.cap)]) }));
    return shuffle(Q);
  }
  /* ---------- 요점 그림용 작은 지도 (정지 화면): <figure class="mfig krmini" data-kr="{hl,lab,pk,il}"> ---------- */
  let MINI = null;
  const loadMini = () => MINI ? Promise.resolve(MINI) : fetch('/data/map/kr-mini.json?v=3').then(r => { if (!r.ok) throw new Error('map'); return r.json(); }).then(d => (MINI = d));
  const HL = ['#F59E4B', '#3FA7A0', '#6B8FE3', '#E276A0', '#9B7BD8', '#C9A227', '#5DAA5B', '#D9605A'];
  /* 그림 자료: hl=[시·도] mc lab pk il rv rg | gr=[{c:[시·도], n:범례, col}] | p=[[경도,위도,이름,'dot'|'star'|'sq']] | ln=[{p:[[경도,위도],…], n:이름, col, ar:1(끝 화살촉), ds:1(점선)}] | v=[서경,남위,동경,북위](확대) */
  function miniSvg(D, f) {
    const pj = D.pj || [124.5, 38.7, 0.809, 94], X = (lo, la) => [(lo - pj[0]) * pj[2] * pj[3], (pj[1] - la) * pj[3]];
    let vb = [90, 15, 490, 515];
    if (f.v) { const [a, b] = X(f.v[0], f.v[3]), [c, d] = X(f.v[2], f.v[1]); vb = [a, b, c - a, d - b]; }
    const k = vb[2] / 490, Z = n => +(n * k).toFixed(2);   // 확대해도 글자·선 굵기는 같게
    const hl = f.hl || [], gcol = {}; (f.gr || []).forEach((g, i) => g.c.forEach(sd => { gcol[sd] = HL[(g.col ?? i) % HL.length]; }));
    const col = sd => gcol[sd] || (hl.indexOf(sd) < 0 ? null : f.mc ? HL[hl.indexOf(sd) % HL.length] : HL[0]);
    const anyc = hl.length || Object.keys(gcol).length;
    const boxes = [], hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
    const T = (x, y, t, sz, c, force) => { sz = Z(sz); const w = String(t).length * sz * 0.95, h = sz * 1.15;
      x = Math.min(Math.max(x, vb[0] + w / 2 + Z(3)), vb[0] + vb[2] - w / 2 - Z(3));   // 지도 밖으로 나가지 않게
      for (const dy of force ? [0] : [0, -h, h, -2 * h, 2 * h]) { const bx = [x - w / 2, y + dy - h / 2, x + w / 2, y + dy + h / 2]; if (!force && boxes.some(o => hit(o, bx))) continue; boxes.push(bx);
        return `<text x="${x.toFixed(1)}" y="${(y + dy + sz * 0.35).toFixed(1)}" font-size="${sz}" stroke-width="${(sz * 0.24).toFixed(2)}"${c ? ` class="${c}"` : ''}>${esc(t)}</text>`; }
      return ''; };
    let o = D.sido.map((s, i) => { const c = col(s.sd); return `<path d="${s.d}" fill="${c || (f.lab === 'all' && !anyc ? PAL[i % PAL.length] : '#EFE8DC')}"/>`; }).join('');
    let t = '';
    const pick = (list, want) => want === 1 || want === true ? list : list.filter(x => want.includes(x.n));
    if (f.rg && D.range) pick(D.range, f.rg).forEach(r => { o += `<path d="${r.d}" fill="none" stroke="#9A6B3F" stroke-width="${Z(5)}" stroke-linecap="round" opacity=".55"/>`; });
    if (f.rv && D.river) pick(D.river, f.rv).forEach(r => { o += `<path d="${r.d}" fill="none" stroke="#2F7FD0" stroke-width="${Z(2.2)}" stroke-linecap="round"/>`; });
    (f.ln || []).forEach((l, i) => { const q = l.p.map(([lo, la]) => X(lo, la)), c = ['#DC2626', '#2563EB', '#16A34A', '#9333EA'][(l.col ?? i) % 4];
      if (l.ar && q.length > 1) { const [x2, y2] = q[q.length - 1], [x1, y1] = q[q.length - 2], L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, h = Z(9);   // ar:1 → 끝에 화살촉(바람·이동 방향)
        q[q.length - 1] = [x2 - ux * h * 0.6, y2 - uy * h * 0.6];
        o += `<path d="M${x2.toFixed(1)} ${y2.toFixed(1)}L${(x2 - ux * h - uy * h * 0.55).toFixed(1)} ${(y2 - uy * h + ux * h * 0.55).toFixed(1)}L${(x2 - ux * h + uy * h * 0.55).toFixed(1)} ${(y2 - uy * h - ux * h * 0.55).toFixed(1)}z" fill="${c}"/>`; }
      o += `<path d="M${q.map(v => v.map(n => n.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="${c}" stroke-width="${Z(2.6)}" stroke-linejoin="round" stroke-linecap="round"${l.ds ? ` stroke-dasharray="${Z(6)} ${Z(4)}"` : ''}/>`; });
    const pts = (f.p || []).map(([lo, la, n, sh]) => { const [x, y] = X(lo, la), r = Z(3.4);
      o += sh === 'star' ? `<circle cx="${x}" cy="${y}" r="${Z(4.2)}" fill="#DC2626" stroke="#fff" stroke-width="${Z(1.4)}"/>` : sh === 'sq' ? `<rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" fill="#7A3CD6" stroke="#fff" stroke-width="${Z(1.2)}"/>` : `<circle cx="${x}" cy="${y}" r="${r}" fill="#1F4E79" stroke="#fff" stroke-width="${Z(1.2)}"/>`;
      boxes.push([x - r, y - r, x + r, y + r]); return [x, y, n]; });
    if (f.il) D.isle.filter(p => (Array.isArray(f.il) ? f.il : ['독도', '울릉도', '제주도', '강화도', '거제도', '백령도', '마라도']).includes(p.n)).forEach(p => { o += `<circle cx="${p.p[0]}" cy="${p.p[1]}" r="${Z(2.6)}" fill="#1F4E79"/>`; t += T(p.p[0], p.p[1] - Z(11), p.n, 12, 'il'); });
    if (f.pk) (Array.isArray(f.pk) ? D.peak.filter(p => f.pk.includes(p.n)) : D.peak).forEach(p => { o += `<path d="M${p.p[0]} ${p.p[1] - Z(5)}l${Z(4.5)} ${Z(7.5)}h-${Z(9)}z" fill="#B45309"/>`; t += T(p.p[0], p.p[1] + Z(11), `${p.n} ${p.h.toLocaleString()}m`, 10.5, 'pk'); });
    pts.forEach(([x, y, n]) => { if (!n) return; const L = (String(n).length * 14 * 0.95 / 2 + 7) * k; t += T(x, y - Z(12), n, 14, 'pt') || T(x + L, y, n, 14, 'pt') || T(x - L, y, n, 14, 'pt') || T(x, y + Z(13), n, 14, 'pt') || T(x, y - Z(12), n, 12.5, 'pt', 1); });
    if (f.rg && D.range) pick(D.range, f.rg).forEach(r => { t += T(r.p[0], r.p[1], r.n, 12, 'krg'); });
    if (f.rv && D.river) pick(D.river, f.rv).forEach(r => { t += T(r.p[0], r.p[1], r.n, 12, 'rv'); });
    const OFF = { 경기: [34, -30], 인천: [-18, 6], 서울: [2, 2], 세종: [-6, -7], 대전: [6, 6] }, small = { 서울: 1, 인천: 1, 대전: 1, 세종: 1, 광주: 1, 대구: 1, 울산: 1, 부산: 1 };
    D.sido.forEach(s => { if (f.lab === 'all' || (f.lab === 'hl' && (hl.includes(s.sd) || gcol[s.sd]))) { const n = short(s.n), d = OFF[n] || [0, 0]; if (s.c[0] < vb[0] || s.c[0] > vb[0] + vb[2] || s.c[1] < vb[1] || s.c[1] > vb[1] + vb[3]) return; t += T(s.c[0] + d[0], s.c[1] + d[1], n, small[n] ? 10.5 : 13); } });
    t += D.sea.map(x => T(x.p[0], x.p[1], x.n, 13, 'sea')).join('');
    return `<svg viewBox="${vb.map(n => n.toFixed(1)).join(' ')}" role="img" aria-label="한국 지도" xmlns="http://www.w3.org/2000/svg"><rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="#E8F2F8"/><g stroke="#6B7785" stroke-width="${Z(0.9)}" stroke-linejoin="round">${o}</g>${t}</svg>`;
  }
  const MCSS = '.krmini .kmb{border-radius:14px;overflow:hidden;max-width:360px;margin:0 auto;background:#E8F2F8;min-height:120px}.krmini .kleg{display:flex;flex-wrap:wrap;gap:6px 12px;margin:8px 2px 0;font-size:12.5px;color:#4a564e;justify-content:center}.krmini .kleg i{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:5px;vertical-align:-1px}.krmini text.krg{fill:#7A4B22}.krmini text.rv{fill:#1D5FA8;font-weight:600}.krmini text.pt{fill:#1F2937}.krmini text.ln{fill:#7F1D1D}.krmini svg{display:block;width:100%;height:auto}'
    + '.krmini text{font-weight:700;paint-order:stroke;stroke:#FFF6EA;stroke-linejoin:round;text-anchor:middle;fill:#18212B;font-family:inherit}.krmini text.sea{fill:#6B8BA4;stroke:none;font-style:italic;font-weight:500}.krmini text.pk{fill:#7A3E06}.krmini text.il{fill:#1F4E79}';
  function miniHtml(f) {
    const leg = [...(f.gr || []).filter(g => g.n).map((g, i) => `<span><i style="background:${HL[(g.col ?? i) % HL.length]}"></i>${esc(g.n)}</span>`), ...(f.ln || []).filter(l => l.n).map((l, i) => `<span><i style="background:${['#DC2626', '#2563EB', '#16A34A', '#9333EA'][(l.col ?? i) % 4]};height:3px;vertical-align:3px"></i>${esc(l.n)}</span>`)].join('');
    return `<figure class="mfig krmini" data-kr="${esc(JSON.stringify(f))}"><div class="kmb mzw"><button type="button" class="mzb" aria-label="지도 크게 보기">⤢ 크게 보기</button></div>${leg ? `<div class="kleg">${leg}</div>` : ''}${f.cap ? `<figcaption>${esc(f.cap)}</figcaption>` : ''}</figure>`; }
  function mountMini(root) {
    const els = (root || document).querySelectorAll('.krmini[data-kr]:not([data-on])'); if (!els.length) return;
    if (!document.getElementById('krmMiniCss')) { const st = document.createElement('style'); st.id = 'krmMiniCss'; st.textContent = MCSS; document.head.appendChild(st); }
    els.forEach(el => el.setAttribute('data-on', '1'));
    loadMini().then(D => els.forEach(el => { try { el.querySelector('.kmb').insertAdjacentHTML('afterbegin', miniSvg(D, JSON.parse(el.dataset.kr))); } catch (e) {} })).catch(() => els.forEach(el => { const b = el.querySelector('.mzb'); if (b) b.remove(); }));
  }
  if (typeof MutationObserver !== 'undefined') { let q = 0; new MutationObserver(() => { if (q) return; q = 1; requestAnimationFrame(() => { q = 0; mountMini(); }); }).observe(document.documentElement, { childList: true, subtree: true }); }
  window.KRMap = { open, load, short, josa, makeQuiz, esc, miniHtml, mountMini };
})();
