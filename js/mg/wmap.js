/* 매일공부 — 요점 그림용 작은 세계 지도 (정지 화면) + [🌍 지구본으로 보기]
   그림 자료(Step JSON의 fig): { k:'wm', cap, v:[서경, 남위, 동경, 북위](보여 줄 범위, 없으면 세계 전체),
     g:[{ c:['410',…](나라 번호), n:'범례 이름', col:0~5 }], lab:'hl'(칠한 나라 이름) | 'none', nm:['156',…](이름만),
     p:[[경도, 위도, '이름', 'dot'|'star'|'tri']], a:[[경도1, 위도1, 경도2, 위도2, '이름', 굵기]](흐름 화살표), l:['eq','tn','ts','an','as','pm','dl'](적도·북회귀선·남회귀선·북극권·남극권·본초 자오선·날짜 변경선),
     sea:1(바다 이름), gb:'410'(지구본에서 이 나라로) }
   지도 자료: /data/map/world-mini.json (content/map/build_world_mini.py — Natural Earth 1:110m, Equal Earth 도법). 그림이 있는 Step에서만 한 번 받는다.
   지구본: 지금 세계 지도와 같은 /js/globe.js — 버튼을 누를 때만 받는다. */
(() => {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const COL = ['#F59E4B', '#3FA7A0', '#6B8FE3', '#E276A0', '#9B7BD8', '#C9A227', '#5DAA5B', '#D9605A', '#8C6D4F', '#4FB0C6'];
  const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, M = Math.sqrt(3) / 2;
  let S = 160, O = 150;
  const P = (lon, lat) => {   // Equal Earth (content/map/build_world_mini.py와 같은 식) · 가운데 경도 O
    lon = ((lon - O + 540) % 360) - 180; if (lon === 180) lon = 179.99;
    const l = lon * Math.PI / 180, t = Math.asin(M * Math.sin(lat * Math.PI / 180)), t2 = t * t, t6 = t2 * t2 * t2;
    return [l * Math.cos(t) / (M * (A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2))) * S, -t * (A1 + A2 * t2 + t6 * (A3 + A4 * t2)) * S];
  };
  /* 가운데 경도: 기본 150°(태평양 중심, 우리 교과서 세계 지도) · o:0 이면 대서양 중심(유럽·아프리카·대서양 내용) */
  const DS = {}; let D = null;
  const load = o => DS[o] || (DS[o] = fetch(`/data/map/world-mini${o ? '-' + o : ''}.json?v=1`).then(r => { if (!r.ok) throw new Error('map'); return r.json(); }).catch(e => { delete DS[o]; throw e; }));
  const use = d => { D = d; S = d.s; O = d.o; };
  /* 동아시아를 좁게 자른 지도(v가 동경 88~160°, 남위 12°~북위 62° 안)는 1:10m 자세한 자료(world-mini-150-ea.json, 제주도·울릉도 등 섬 포함)를 쓴다 */
  const src = f => { const o = f.o ?? 150, v = f.v; return o === 150 && v && v[0] >= 88 && v[1] >= -12 && v[2] <= 160 && v[3] <= 62 ? '150-ea' : o; };
  const LINES = { eq: [0, '적도'], tn: [23.44, '북회귀선'], ts: [-23.44, '남회귀선'], an: [66.56, '북극권'], as: [-66.56, '남극권'] };
  function box(v) {
    if (!v) return [-445, -232, 890, 464];
    const xs = [], ys = [];
    for (let i = 0; i <= 8; i++) { const lo = v[0] + (v[2] - v[0]) * i / 8, la = v[1] + (v[3] - v[1]) * i / 8; [[lo, v[1]], [lo, v[3]], [v[0], la], [v[2], la]].forEach(q => { const [x, y] = P(...q); xs.push(x); ys.push(y); }); }
    const x0 = Math.min(...xs), y0 = Math.min(...ys); return [x0, y0, Math.max(...xs) - x0, Math.max(...ys) - y0];
  }
  function svg(f) {
    const vb = box(f.v), k = vb[2] / 890, u = vb[2] / 360, fs = n => (n * u).toFixed(2), sw = n => (n * u * 0.9).toFixed(3);   // 글자·선: 화면 폭 약 360px 기준 px
    const col = {}; (f.g || []).forEach((g, i) => g.c.forEach(id => { col[id] = COL[(g.col ?? i) % COL.length]; }));
    const any = Object.keys(col).length;
    let o = `<rect x="${vb[0] - vb[2]}" y="${vb[1] - vb[3]}" width="${vb[2] * 3}" height="${vb[3] * 3}" fill="#E3EEF6"/>`;
        let edge = 'M'; for (let la = -90; la <= 90; la += 5) edge += P(O - 179.99, la).map(n => n.toFixed(1)).join(' ') + 'L'; for (let la = 90; la >= -90; la -= 5) edge += P(O + 179.99, la).map(n => n.toFixed(1)).join(' ') + 'L';
    o += `<path d="${edge.slice(0, -1)}z" fill="#D6E7F2"/>`;
    o += `<g stroke="#8C97A3" stroke-width="${sw(0.45)}" stroke-linejoin="round">` + D.c.map(c => `<path d="${c.d}" fill="${col[c.id] || (any ? '#EFE8DC' : '#E9E2D3')}"/>`).join('') + '</g>';
    let t = '';
    const boxes = [], hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
    const room = (x0, y0, w, h) => [x0, y0, x0 + w, y0 + h];
    const mx = vb[0] + 3 * u, Mx = vb[0] + vb[2] - 3 * u, my = vb[1] + 3 * u, My = vb[1] + vb[3] - 3 * u;
    /* 글자: 화면 안으로 넣고, 앞서 놓은 글자와 겹치면 위·아래로 비켜 놓는다(못 놓으면 생략) */
    const T = (x, y, s, z, cl, anchor, cand) => { z = +z; const w = String(s).length * z * 0.92 + z * 0.2, h = z * 1.15;
      if (cl !== 'ln' && cl !== 'pt' && (x < vb[0] || x > vb[0] + vb[2] || y < vb[1] || y > vb[1] + vb[3])) return '';   // 범위 밖 나라·바다 이름은 쓰지 않는다
      const C = cand ? cand(w, h) : [[0, 0], [0, h], [0, -h], [0, 2 * h], [0, -2 * h], [w * 0.6, 0], [-w * 0.6, 0]];
      for (const [dx, dy] of C) {
        let cx = (anchor === 'start' ? x : x - w / 2) + dx; cx = Math.min(Math.max(cx, mx), Mx - w); let cy = Math.min(Math.max(y + dy - h / 2, my), My - h);
        const b = room(cx, cy, w, h); if (boxes.some(o => hit(o, b))) continue; boxes.push(b);
        return `<text x="${(cx + w / 2).toFixed(1)}" y="${(cy + h / 2 + z * 0.35).toFixed(1)}" font-size="${z.toFixed(2)}" stroke-width="${(z * 0.24).toFixed(2)}"${cl ? ` class="${cl}"` : ''}>${esc(s)}</text>`; }
      if (cl === 'pt' && C.length) { const [dx, dy] = C[0]; const cx = x + dx - w / 2, cy = y + dy - h / 2; return `<text x="${(cx + w / 2).toFixed(1)}" y="${(cy + h / 2 + z * 0.35).toFixed(1)}" font-size="${z.toFixed(2)}" stroke-width="${(z * 0.24).toFixed(2)}" class="pt">${esc(s)}</text>`; }   // 점 이름은 겹쳐도 쓴다
      return ''; };
    const lines = [], arrowLab = [];
    (f.l || []).forEach(key => {
      if (LINES[key]) { const [la, n] = LINES[key]; const a = P(O - 179.99, la), b = P(O + 179.99, la);
        o += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${key === 'eq' ? '#C2410C' : '#2F6FED'}" stroke-width="${sw(key === 'eq' ? 1.4 : 1.1)}" stroke-dasharray="${key === 'eq' ? '' : `${sw(5)} ${sw(3)}`}"/>`;
        lines.push([Math.max(vb[0], a[0]) + 5 * u, a[1] - 6 * u, `${n} ${Math.abs(la)}°${la > 0 ? 'N' : la < 0 ? 'S' : ''}`]); }
      if (key === 'pm' || key === 'dl') { const lo = key === 'pm' ? 0 : 180; let d = 'M'; for (let la = -90; la <= 90; la += 5) d += P(lo, la).map(n => n.toFixed(1)).join(' ') + 'L';
        o += `<path d="${d.slice(0, -1)}" fill="none" stroke="${key === 'pm' ? '#15803D' : '#7A3CD6'}" stroke-width="${sw(1.2)}" stroke-dasharray="${sw(5)} ${sw(3)}"/>`;
        const q = P(lo, -42); lines.push([q[0] + 4 * u, q[1], lo ? '날짜 변경선 180°' : '본초 자오선 0°']); }
    });
    (f.a || []).forEach(([lo1, la1, lo2, la2, n, w]) => {   // 흐름 화살표(무역·이동): 살짝 휜 곡선
      const [x1, y1] = P(lo1, la1), [x2, y2] = P(lo2, la2), dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
      const cx = (x1 + x2) / 2 - dy * 0.18, cy = (y1 + y2) / 2 + dx * 0.18, sw2 = (w || 1.6) * u * 0.9;
      const ex = x2 - (x2 - cx) / Math.hypot(x2 - cx, y2 - cy) * 6 * u, ey = y2 - (y2 - cy) / Math.hypot(x2 - cx, y2 - cy) * 6 * u;
      o += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="#C2410C" stroke-width="${sw2.toFixed(2)}" stroke-linecap="round" opacity=".9"/>`;
      const ux = (x2 - cx) / Math.hypot(x2 - cx, y2 - cy), uy = (y2 - cy) / Math.hypot(x2 - cx, y2 - cy), hs = 6 * u;
      o += `<path d="M${x2.toFixed(1)} ${y2.toFixed(1)}L${(x2 - ux * hs - uy * hs * 0.55).toFixed(1)} ${(y2 - uy * hs + ux * hs * 0.55).toFixed(1)}L${(x2 - ux * hs + uy * hs * 0.55).toFixed(1)} ${(y2 - uy * hs - ux * hs * 0.55).toFixed(1)}z" fill="#C2410C"/>`;
      if (n) arrowLab.push([0.25 * x1 + 0.5 * cx + 0.25 * x2, 0.25 * y1 + 0.5 * cy + 0.25 * y2, n]); });
    const pts = (f.p || []).map(([lo, la, n, sh]) => { const [x, y] = P(lo, la), r = 2.6 * u;
      o += sh === 'star' ? `<path d="M${x} ${y - r * 1.6}l${r * 0.47} ${r * 1.05} ${r * 1.15} ${r * 0.12}-${r * 0.87} ${r * 0.78} ${r * 0.25} ${r * 1.13}-${r} -${r * 0.58}-${r} ${r * 0.58} ${r * 0.25}-${r * 1.13}-${r * 0.87}-${r * 0.78} ${r * 1.15}-${r * 0.12}z" fill="#DC2626" stroke="#fff" stroke-width="${r * 0.25}"/>`
        : sh === 'tri' ? `<path d="M${x} ${y - r * 1.4}l${r * 1.2} ${r * 2.1}h-${r * 2.4}z" fill="#B45309"/>` : `<circle cx="${x}" cy="${y}" r="${r}" fill="#1F4E79" stroke="#fff" stroke-width="${r * 0.35}"/>`;
      boxes.push([x - r * 1.4, y - r * 1.6, x + r * 1.4, y + r * 1.4]); return [x, y, n, r]; });
    pts.forEach(([x, y, n, r]) => { if (n) t += T(x, y, n, fs(9.5), 'pt', null, (w, h) => { const g = r * 1.3; return [[0, -g - h / 2], [w / 2 + g, 0], [-w / 2 - g, 0], [0, g + h / 2], [w / 2 + g, -h * 0.8], [-w / 2 - g, -h * 0.8], [w / 2 + g, h * 0.8], [-w / 2 - g, h * 0.8], [0, -g - h * 1.5], [0, g + h * 1.5]]; }); });
    lines.forEach(([x, y, n]) => { t += T(x, y, n, fs(8.5), 'ln', 'start'); });
    arrowLab.forEach(([x, y, n]) => { t += T(x, y, n, fs(9), 'wa'); });
    const named = new Set(f.lab === 'none' ? [] : Object.keys(col)); (f.nm || []).forEach(id => named.add(id));
    D.c.forEach(c => { if (named.has(c.id) && c.c) t += T(c.c[0], c.c[1], c.n, fs(10)); });
    if (f.sea) { const seen = new Set(); D.sea.forEach(s => { if (!f.v && (s.r || seen.has(s.n))) return; seen.add(s.n); t += T(s.p[0], s.p[1], s.n, fs(s.r ? 9 : 10), 'sea'); }); }
    return `<svg viewBox="${vb.map(n => n.toFixed(1)).join(' ')}" role="img" aria-label="세계 지도" xmlns="http://www.w3.org/2000/svg">${o}${t}</svg>`;
  }
  const CSS = '.wmini .wmb{border-radius:14px;overflow:hidden;background:#E3EEF6}.wmini svg{display:block;width:100%;height:auto}'
    + '.wmini text{font-weight:700;paint-order:stroke;stroke:#FFFDF8;stroke-linejoin:round;text-anchor:middle;fill:#18212B;font-family:inherit}.wmini text.sea{fill:#5E7E99;stroke:none;font-style:italic;font-weight:500}.wmini text.ln{fill:#334155;font-weight:600}.wmini text.pt{fill:#1F2937}.wmini text.wa{fill:#9A3412}'
    + '.wmini .wleg{display:flex;flex-wrap:wrap;gap:6px 12px;margin:8px 2px 0;font-size:12.5px;color:#4a564e}.wmini .wleg i{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:5px;vertical-align:-1px}'
    + '.wmini .wgb{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;margin-top:8px;height:36px;border-radius:10px;border:1.5px solid #CFE0EC;background:#fff;color:#1F4E79;font:inherit;font-weight:800;font-size:14px;cursor:pointer}'
    + '.wgm-bg{position:fixed;inset:0;background:rgba(15,23,32,.55);z-index:80;display:flex;align-items:center;justify-content:center}.wgm{position:relative;width:min(560px,94vw);height:min(640px,82vh);border-radius:20px;overflow:hidden;background:#EAF3F8}'
    + '.wgm>button{position:absolute;top:12px;right:12px;z-index:5;width:34px;height:34px;border-radius:50%;border:0;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.18);font-size:16px;cursor:pointer}.wgm .wgt{position:absolute;top:14px;left:16px;z-index:5;font-weight:800;font-size:15px;color:#18212B;background:rgba(255,255,255,.9);padding:5px 10px;border-radius:10px}'
    + '@media(max-width:600px){.wgm-bg{align-items:flex-end}.wgm{width:100vw;height:86vh;border-radius:20px 20px 0 0}}';
  function miniHtml(f) {
    const leg = (f.g || []).filter(g => g.n).map((g, i) => `<span><i style="background:${COL[(g.col ?? i) % COL.length]}"></i>${esc(g.n)}</span>`).join('');
    return `<figure class="mfig wmini" data-wm="${esc(JSON.stringify(f))}"><div class="wmb mzw"><button type="button" class="mzb" aria-label="지도 크게 보기">⤢ 크게 보기</button></div>${leg ? `<div class="wleg">${leg}</div>` : ''}${f.cap ? `<figcaption>${esc(f.cap)}</figcaption>` : ''}</figure>`;
  }
  let GJS = null, G = null;
  const globeJs = () => GJS || (GJS = new Promise((res, rej) => { if (window.FNGlobe) return res(); const sc = document.createElement('script'); sc.src = '/js/globe.js?v=1'; sc.onload = () => window.FNGlobe ? res() : rej(new Error('globe')); sc.onerror = () => { GJS = null; rej(new Error('load')); }; document.head.appendChild(sc); }));
  function openGlobe(f) {
    const bg = document.createElement('div'); bg.className = 'wgm-bg';
    bg.innerHTML = `<div class="wgm" role="dialog" aria-modal="true" aria-label="지구본"><span class="wgt">🌍 지구본</span><button aria-label="닫기">✕</button><div class="wgbox" style="position:absolute;inset:0"><p style="text-align:center;padding-top:40%;color:#64748b">지구본을 불러오는 중…</p></div></div>`;
    const close = () => { try { G && G.destroy(); } catch (e) {} G = null; bg.remove(); document.body.style.overflow = ''; removeEventListener('keydown', kd); };
    const kd = e => { if (e.key === 'Escape') close(); };
    bg.addEventListener('click', e => { if (e.target === bg || e.target.closest('.wgm>button')) close(); });
    addEventListener('keydown', kd); document.body.style.overflow = 'hidden'; (document.getElementById('mg')||document.body).appendChild(bg);
    globeJs().then(() => { const b = bg.querySelector('.wgbox'); if (!b.isConnected) return; b.innerHTML = '';
      G = window.FNGlobe.open(b, { base: '/data/map/', lang: 'ko', content: () => fetch('/data/map/globe-ko.json?v=1').then(r => r.json()), contentKey: 'full', quiz: false });
      G.ready.then(() => { if (G && f.gb) G.select(f.gb); });
    }).catch(() => { bg.querySelector('.wgbox').innerHTML = '<p style="text-align:center;padding-top:40%;color:#64748b">지구본을 불러오지 못했어요.</p>'; });
  }
  function mount(root) {
    const els = (root || document).querySelectorAll('.wmini[data-wm]:not([data-on])'); if (!els.length) return;
    if (!document.getElementById('wmapCss')) { const st = document.createElement('style'); st.id = 'wmapCss'; st.textContent = CSS; document.head.appendChild(st); }
    els.forEach(el => el.setAttribute('data-on', '1'));
    els.forEach(el => { let f; try { f = JSON.parse(el.dataset.wm); } catch (e) { return; }
      load(src(f)).then(d => { use(d); el.querySelector('.wmb').insertAdjacentHTML('afterbegin', svg(f)); }).catch(() => {}); });
  }
  if (typeof MutationObserver !== 'undefined') { let q = 0; new MutationObserver(() => { if (q) return; q = 1; requestAnimationFrame(() => { q = 0; mount(); }); }).observe(document.documentElement, { childList: true, subtree: true }); }
  window.WMap = { miniHtml, mount, openGlobe };
})();

/* ---------- 지도 그림 크게 보기 (세계·한국 작은 지도 공통): .mzw 안의 svg 를 전체 화면에서 확대·이동 ---------- */
(function () {
  const CSS = '.mzw{position:relative}.mzw .mzb{position:absolute;right:8px;top:8px;z-index:2;border:0;background:rgba(0,0,0,.55);color:#fff;font:inherit;font-size:12px;font-weight:700;border-radius:14px;padding:5px 10px;cursor:pointer;line-height:1.4}'
    + '.mzm{position:fixed;inset:0;z-index:9999;background:#E3EEF6;display:flex;flex-direction:column}.mzm .h{display:flex;align-items:center;gap:10px;padding:12px 14px;background:#fff;box-shadow:0 1px 0 rgba(0,0,0,.08)}.mzm .h span{flex:1;font-weight:800;font-size:14.5px;color:#18212B;line-height:1.35}.mzm .h button{border:0;background:#F1F5F9;width:36px;height:36px;border-radius:50%;font-size:17px;cursor:pointer;flex:none}'
    + '.mzm .b{flex:1;position:relative;overflow:hidden;touch-action:none;cursor:grab}.mzm .b:active{cursor:grabbing}.mzm .b svg{position:absolute;inset:0;width:100%;height:100%;display:block}'
    + '.mzm .zb{position:absolute;right:12px;bottom:12px;display:flex;flex-direction:column;gap:6px}.mzm .zb button{width:42px;height:42px;border-radius:12px;border:1px solid rgba(0,0,0,.08);background:rgba(255,255,255,.96);font-size:20px;font-weight:700;color:#18212B;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.12)}'
    + '.mzm .f{background:#fff;padding:10px 14px calc(12px + env(safe-area-inset-bottom,0px));font-size:12.5px;color:#4a564e}.mzm .f .lg{display:flex;flex-wrap:wrap;gap:6px 12px;margin-bottom:6px}.mzm .f .lg i{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:5px;vertical-align:-1px}.mzm .f .hint{color:#94A3B8;text-align:center}';
  function css() { if (!document.getElementById('mzCss')) { const st = document.createElement('style'); st.id = 'mzCss'; st.textContent = CSS; document.head.appendChild(st); } }
  function open(fig) {
    const src = fig.querySelector('.mzw svg'); if (!src) return;
    const cap = fig.querySelector('figcaption'), leg = fig.querySelector('.wleg,.kleg');
    const m = document.createElement('div'); m.className = 'mzm'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = `<div class="h"><span></span><button type="button" aria-label="닫기">✕</button></div><div class="b"></div><div class="f">${leg ? `<div class="lg">${leg.innerHTML}</div>` : ''}<div class="hint">두 손가락으로 확대 · 밀어서 이동</div></div>`;
    m.querySelector('.h span').textContent = cap ? cap.textContent : '지도';
    const sv = src.cloneNode(true); sv.removeAttribute('style'); sv.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    const box = m.querySelector('.b'); box.classList.add(fig.classList.contains('krmini') ? 'krmini' : 'wmini'); box.appendChild(sv);
    box.insertAdjacentHTML('beforeend', '<div class="zb"><button type="button" data-z="in" aria-label="확대">+</button><button type="button" data-z="out" aria-label="축소">−</button><button type="button" data-z="0" aria-label="처음으로" style="font-size:15px">⟲</button></div>');
    const B = (sv.getAttribute('viewBox') || '0 0 100 100').split(/[ ,]+/).map(Number); let v = B.slice();
    const texts = [...sv.querySelectorAll('text')].map(t => [t, +t.getAttribute('font-size') || 0, +(t.getAttribute('stroke-width') || 0)]);
    const set = () => { const k = B[2] / v[2]; sv.setAttribute('viewBox', v.map(n => n.toFixed(2)).join(' '));
      const g = Math.pow(k, -0.65); texts.forEach(([t, f, w]) => { if (f) t.setAttribute('font-size', (f * g).toFixed(2)); if (w) t.setAttribute('stroke-width', (w * g).toFixed(2)); }); };
    const unit = () => { const r = box.getBoundingClientRect(); const s = Math.max(v[2] / r.width, v[3] / r.height); return [s, r, (r.width * s - v[2]) / 2, (r.height * s - v[3]) / 2]; };
    const clamp = () => { v[2] = Math.min(B[2], Math.max(B[2] / 10, v[2])); v[3] = v[2] * B[3] / B[2];
      v[0] = Math.min(B[0] + B[2] - v[2] * .3, Math.max(B[0] - v[2] * .7, v[0])); v[1] = Math.min(B[1] + B[3] - v[3] * .3, Math.max(B[1] - v[3] * .7, v[1])); if (v[2] >= B[2]) { v[0] = B[0]; v[1] = B[1]; } };
    const zoomAt = (f, cx, cy) => { const [s, r, ox, oy] = unit(); const ux = v[0] - ox + (cx - r.left) * s, uy = v[1] - oy + (cy - r.top) * s;
      const nw = Math.min(B[2], Math.max(B[2] / 10, v[2] / f)), q = nw / v[2]; v = [ux - (ux - v[0]) * q, uy - (uy - v[1]) * q, nw, nw * B[3] / B[2]]; clamp(); set(); };
    const P = new Map(); let pin = null;
    box.addEventListener('pointerdown', e => { if (e.target.closest('.zb')) return; box.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 2) { const [a, b] = [...P.values()]; pin = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
    box.addEventListener('pointermove', e => { if (!P.has(e.pointerId)) return; const old = P.get(e.pointerId), now = [e.clientX, e.clientY];
      if (P.size === 1) { const [s] = unit(); v[0] -= (now[0] - old[0]) * s; v[1] -= (now[1] - old[1]) * s; P.set(e.pointerId, now); clamp(); set(); }
      else { P.set(e.pointerId, now); const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pin) zoomAt(d / pin, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pin = d; } });
    const up = e => { P.delete(e.pointerId); if (P.size < 2) pin = null; };
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    box.addEventListener('wheel', e => { e.preventDefault(); zoomAt(Math.exp(-(e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY) * .0018), e.clientX, e.clientY); }, { passive: false });
    box.addEventListener('dblclick', e => zoomAt(2, e.clientX, e.clientY));
    m.querySelector('.zb').addEventListener('click', e => { const z = e.target.closest('[data-z]'); if (!z) return; const r = box.getBoundingClientRect();
      if (z.dataset.z === '0') { v = B.slice(); set(); } else zoomAt(z.dataset.z === 'in' ? 1.6 : 1 / 1.6, r.left + r.width / 2, r.top + r.height / 2); });
    const close = () => { m.remove(); document.body.style.overflow = ''; removeEventListener('keydown', kd); removeEventListener('hashchange', close); };
    const kd = e => { if (e.key === 'Escape') close(); };
    m.querySelector('.h button').onclick = close; addEventListener('keydown', kd); addEventListener('hashchange', close);
    document.body.style.overflow = 'hidden'; (document.getElementById('mg')||document.body).appendChild(m);
  }
  css();
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.mzw .mzb'); if (!b) return; e.preventDefault(); open(b.closest('figure')); });
  window.MapZoom = { open };
})();
