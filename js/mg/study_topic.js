/* 사회·역사·수학·과학 학습 화면: 요점(설명·예시·그림)과 시험. 책 kind = 'topic'
   s.tier가 있는 Step은 요점과 문항이 필수 기초 / 중급 / 고급으로 나뉜다.
   - 공부: 단계 탭(처음엔 필수 기초)으로 요점을 골라 본다
   - 시험: 단계마다 따로 풀고 채점. 필수 기초를 통과하면 Step 통과, 중급·고급 통과는 별(★)로 표시 */
const TIER = { basic: '필수 기초', mid: '중급', adv: '고급' };
const TIER_ORDER = ['basic', 'mid', 'adv'];
const LVC = { basic: '#2f6fed', mid: '#b26b00', adv: '#7a3cd6' };
/* 수학 분수: '/'의 앞뒤 피연산자를 찾아 가로선 분수로 바꾼다.
   피연산자 = 괄호·{ }·| | 묶음, √(…), 또는 숫자·문자·지수·첨자·π·° 등이 이어진 항. 바깥 괄호는 벗긴다.
   '2 3/4'는 대분수. 한글·공백 앞뒤의 '/'(예: 가로/세로)는 그대로 둔다. */
const FR_CH = /[0-9A-Za-z.̇²³¹⁰-ₜ′α-ωΑ-Ωπ°∠√□]/;
const FR_OPEN = { ')': '(', '}': '{' }, FR_CLOSE = { '(': ')', '{': '}' };
function frLeft(s, i) {   // '/' 위치 i, 왼쪽 피연산자의 시작 위치
  let j = i - 1;
  if (j < 0) return -1;
  const c = s[j];
  if (FR_OPEN[c] || c === '|') {
    const op = c === '|' ? '|' : FR_OPEN[c]; let d = 0;
    for (; j >= 0; j--) { if (s[j] === c && c !== '|') d++; else if (s[j] === op) { if (c === '|') { if (j < i - 1) break; } else if (--d === 0) break; } }
    if (j < 0) return -1;
    while (j > 0 && /[√A-Za-z]/.test(s[j - 1]) && c !== '|') j--;   // √(…), f(x)
    return j;
  }
  if (!FR_CH.test(c)) return -1;
  while (j > 0 && FR_CH.test(s[j - 1])) j--;
  return j;
}
function frRight(s, i) {   // 오른쪽 피연산자의 끝(포함하지 않음)
  let j = i + 1;
  if (j >= s.length) return -1;
  let c = s[j];
  if (c === '−' || c === '-') { if (s[j + 1] === '(' || FR_CH.test(s[j + 1] || '')) { j++; c = s[j]; } else return -1; }
  if (c === '√' && s[j + 1] === '(') j++, c = '(';
  if (FR_CLOSE[c] || c === '|') {
    const cl = c === '|' ? '|' : FR_CLOSE[c]; let d = 0, k = j;
    for (; k < s.length; k++) { if (s[k] === c && c !== '|') d++; else if (s[k] === cl) { if (c === '|') { if (k > j) break; } else if (--d === 0) break; } }
    if (k >= s.length) return -1;
    k++;
    while (k < s.length && /[²³⁰-ₜ]/.test(s[k])) k++;
    return k;
  }
  if (!FR_CH.test(c)) return -1;
  let k = j;
  while (k < s.length && FR_CH.test(s[k])) k++;
  if (/^(tan|sin|cos)$/.test(s.slice(j, k)) && s[k] === ' ' && FR_CH.test(s[k + 1] || '')) { k += 2; while (k < s.length && FR_CH.test(s[k])) k++; }
  if (s[k - 1] === '.') k--;   // 문장 끝 마침표
  return k > j ? k : -1;
}
const frStrip = t => {   // 바깥을 통째로 감싼 ( ) 또는 { }만 벗긴다
  const o = t[0], c = FR_CLOSE[o];
  if (!c || t[t.length - 1] !== c) return t;
  let d = 0;
  for (let k = 0; k < t.length; k++) { if (t[k] === o) d++; else if (t[k] === c && --d === 0 && k < t.length - 1) return t; }
  return t.slice(1, -1);
};
const frBox = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
/* 수식 밖의 √ 도 근호 윗줄이 덮이게 그린다: √(…)는 괄호 안 전체, √12·√2.5는 숫자, √a·√a²는 문자 하나. ⁿ√a·³√8은 거듭제곱근. 입력은 이미 escape된 글 */
const SQ_G = '<svg class="mx-sqg" viewBox="0 0 10 20" preserveAspectRatio="none"><path d="M0.5 12.5L2.6 11.2L5.6 19.4L9.6 0.6H10.4"/></svg>';
function sqTx(t) {
  if (t.indexOf('√') < 0) return t;
  let o = '', i = 0;
  for (;;) {
    const k = t.indexOf('√', i);
    if (k < 0) return o + t.slice(i);
    let pre = t.slice(i, k), idx = '', j = k + 1, body = null;
    const ix = /(^|[^0-9A-Za-z)²³ⁿ])([ⁿ³⁴])$/.exec(o + pre);
    if (ix) { idx = { 'ⁿ': 'n', '³': '3', '⁴': '4' }[ix[2]]; }
    if (t[j] === '(') {
      let d = 0, e = j;
      for (; e < t.length; e++) { if (t[e] === '(') d++; else if (t[e] === ')' && --d === 0) break; }
      if (e < t.length) { body = sqTx(t.slice(j + 1, e)); j = e + 1; }
    } else {
      const m = /^((?:\d+(?:\.\d+)?|[A-Za-zα-ω])[⁰¹²³⁴-⁹⁻]*)/.exec(t.slice(j));
      if (m) { body = m[1]; j += m[1].length; }
    }
    if (body == null) { o += pre + '√'; i = k + 1; continue; }
    if (idx) pre = pre.slice(0, -1);
    o += pre + `<span class="mx-sq">${idx ? `<span class="mx-sqi">${idx}</span>` : ''}${SQ_G}<span class="mx-sqb">${body}</span></span>`;
    i = j;
  }
}
function fracTx(src) {
  const s = String(src == null ? '' : src);
  for (let a = s.indexOf('√('); a >= 0; a = s.indexOf('√(', a + 1)) {   // √( … / … ): 근호 안에 분수가 있으면 근호를 먼저 떼어 그린다
    let d = 0, e = a + 1;
    for (; e < s.length; e++) { if (s[e] === '(') d++; else if (s[e] === ')' && --d === 0) break; }
    if (e >= s.length) break;
    const body = s.slice(a + 2, e);
    if (body.indexOf('/') < 0) continue;
    let pre = s.slice(0, a), idx = '';
    const ix = /(^|[^0-9A-Za-z)²³ⁿ])([ⁿ³⁴])$/.exec(pre);
    if (ix) { idx = { 'ⁿ': 'n', '³': '3', '⁴': '4' }[ix[2]]; pre = pre.slice(0, -1); }
    return fracTx(pre) + `<span class="mx-sq">${idx ? `<span class="mx-sqi">${idx}</span>` : ''}${SQ_G}<span class="mx-sqb">${fracTx(body)}</span></span>` + fracTx(s.slice(e + 1));
  }
  let out = '', pos = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] !== '/' || i < pos) continue;
    if (s[i - 1] === '<' || s[i + 1] === '/' || s[i - 1] === '/') continue;
    const L = frLeft(s, i), R = frRight(s, i);
    if (L < pos || L < 0 || R < 0) continue;
    let num = s.slice(L, i), den = s.slice(i + 1, R), start = L, whole = '';
    const mx = /^\d+$/.test(num) && /^\d+$/.test(den) && /(^|[^\d.\/])(\d+) $/.exec(s.slice(pos, L));
    if (mx) { whole = mx[2]; start = L - whole.length - 1; }
    out += sqTx(esc(s.slice(pos, start))) + (whole ? `<span class="frw">${whole}</span>` : '') + frBox(sqTx(esc(frStrip(num))), sqTx(esc(frStrip(den))));
    pos = R; i = R - 1;
  }
  return out + sqTx(esc(s.slice(pos)));
}
// 과학: $ … $ 안만 수식으로 그리고 나머지는 그대로(km/h 같은 / 는 분수로 바꾸지 않음)
const sciTx = src => { const t = String(src == null ? '' : src); return t.indexOf('$') < 0 || typeof MTeX === 'undefined' ? sqTx(esc(t)) : t.split(/(\$[^$]+\$)/).map(p => p.length > 2 && p[0] === '$' && p[p.length - 1] === '$' ? MTeX.render(p.slice(1, -1)) : sqTx(esc(p))).join(''); };
/* 예시가 '→'로 이어진 식의 연쇄면 한 단계씩 아래로 쓴다.
   조건: '→'로 나눈 조각 중 관계식(=, <, ≤ …)이 둘 이상이거나, 조각이 셋 이상이고 관계식이 하나 이상.
   가운데 조각의 마지막 ', ' 뒤가 새 조건(한글·관계식)이면(a → b, c → d 같은 짝 나열) 그대로 둔다. $…$ 안의 →는 나누지 않는다.
   관계식 없는 짧은 한글 조각(예: 양변×6)은 다음 줄 옆에 작은 글씨로 붙인다. */
const CH_REL = /[=<>≤≥≠≈]|\\(le|ge|ne|lt|gt|leq|geq)(?![a-z])/, CH_HAN = /[가-힣]/;
function chainSegs(e) {
  const t = String(e == null ? '' : e); if (t.indexOf('→') < 0) return null;
  const parts = t.split('$'), segs = [''];
  parts.forEach((q, i) => { if (i % 2) segs[segs.length - 1] += '$' + q + '$'; else { const b = q.split(/\s*→\s*/); segs[segs.length - 1] += b[0]; for (let k = 1; k < b.length; k++) segs.push(b[k]); } });
  const S = segs.map(x => x.trim());
  if (S.length < 2 || S.some(x => !x)) return null;
  const out = x => x.split('$').filter((_, i) => i % 2 === 0).join('');
  if (S.slice(1, -1).some(x => { const o = out(x), k = o.lastIndexOf(', '); if (k < 0) return false; const tail = o.slice(k + 2); return CH_HAN.test(tail) || CH_REL.test(tail) || x.slice(x.lastIndexOf(', ') + 2).indexOf('$') >= 0 && CH_REL.test(x.slice(x.lastIndexOf(', ') + 2)); })) return null;   // 'a → b, c → d' 짝 나열
  const r = S.filter(x => CH_REL.test(x)).length;
  return r >= 2 || (S.length >= 3 && r >= 1) ? S : null;
}
const TopicStudy = (() => {
  const fig = f => { try { return !f ? '' : f.k === 'kr' ? (window.KRMap ? KRMap.miniHtml(f) : '') : f.k === 'wm' ? (window.WMap ? WMap.miniHtml(f) : '') : mathFig(f); } catch (e) { return ''; } };
  let E = esc;   // 수학 책이면 fracTx
  const exHtml = e => {
    const S = chainSegs(e); if (!S) return `<span>${E(e)}</span>`;
    const rows = []; let note = '';
    S.forEach((x, i) => {
      if (i > 0 && i < S.length - 1 && !CH_REL.test(x) && CH_HAN.test(x) && x.length <= 14) { note = x; return; }
      rows.push(i === 0 ? `<div>${E(x)}</div>` : `<div class="ar"><i>→</i><b>${E(x)}${note ? `<em>(${E(note)})</em>` : ''}</b></div>`); note = '';
    });
    return `<span class="kch">${rows.join('')}</span>`;
  };
  const point = (p, i, hide) => `<div class="tpt" data-plv="${p.lv || ''}"${hide && p.lv !== 'basic' ? ' style="display:none"' : ''}><b>${i + 1}. ${E(p.t)}</b>${p.lv ? ` <span class="lvtag ${p.lv}">${TIER[p.lv]}</span>` : ''}<p>${E(p.d)}</p>
${p.fig ? fig(p.fig) : ''}${p.figs ? p.figs.map(fig).join('') : ''}${p.ex && p.ex.length ? `<div class="kex">${p.ex.map(exHtml).join('')}</div>` : ''}</div>`;
  function study(book, s) {
    E = book.subject === 'ma' ? (typeof mathTx === 'function' ? mathTx : fracTx) : book.subject === 'sc' ? sciTx : esc;
    const head = `${s.range ? `<p class="hint" style="margin-top:0">시기: ${esc(s.range)}</p>` : ''}<div class="card tsum"><b>한눈에 보기</b><p>${E(s.summary)}</p></div>${s.from && s.from.length ? `<div class="tfrom"><span>처음 배우는 곳</span>${s.from.map(f => `<a href="#/ma/${esc(f[0])}/${+f[1]}">${esc(f[2])} ›</a>`).join('')}</div>` : ''}`;
    if (!s.tier) return head + `<div class="card"><h4>요점 ${s.points.length}</h4>${s.points.map((p, i) => point(p, i)).join('')}</div>`;
    const cnt = k => s.points.filter(p => p.lv === k).length;
    return head + (s.read ? readCard(s.read, true) : '') + `<div class="lvbar slv"><button class="on" data-slv="all">전체 ${s.points.length}</button>${TIER_ORDER.map(k => `<button data-slv="${k}">${TIER[k]} ${cnt(k)}</button>`).join('')}</div>
<p class="hint" id="slvh">${LVHINT.all}</p>
<div class="card" id="tpts">${s.points.map((p, i) => point(p, i)).join('')}</div>`;
  }
  // 국어 고등 책: 지문(시·소설·설명문 등). 시험 중에는 접어 두고 '지문 다시 보기'로 연다
  const readCard = (r, open) => { const inner = `${r.src ? `<p class="ksrc">${esc(r.src)}</p>` : ''}${r.lines.map(l => l === '~' ? '<p class="kgap"></p>' : `<p>${esc(l)}</p>`).join('')}`;
    return open ? `<div class="card kread"><h4>지문 · ${esc(r.title)}</h4>${inner}</div>` : `<details class="card kread"><summary style="cursor:pointer;font-weight:800">지문 다시 보기 · ${esc(r.title)}</summary>${inner}</details>`; };
  const LVHINT = { basic: '꼭 알아야 할 뜻과 공식이에요. 필수 기초 시험을 통과하면 이 Step을 통과해요.', mid: '적용·계산·실험 해석을 연습해요. 시험을 통과하면 ★을 받아요.', adv: '여러 개념을 엮는 응용과 자주 틀리는 함정이에요. 시험을 통과하면 ★★을 받아요.', all: '모든 요점을 보고 있어요. 필수 기초 시험을 통과하면 이 Step을 통과해요.' };
  // 공부 화면의 단계 탭 — 요점을 숨기고 보이기만 한다(다시 그리지 않음)
  function applySlv(k) {
    document.querySelectorAll('[data-slv]').forEach(b => b.classList.toggle('on', b.dataset.slv === k));
    document.querySelectorAll('#tpts .tpt').forEach(el => { el.style.display = k === 'all' || el.dataset.plv === k ? '' : 'none'; });
    const h = document.getElementById('slvh'); if (h) h.textContent = LVHINT[k];
  }
  document.addEventListener('click', ev => { const b = ev.target.closest('[data-slv]'); if (b) applySlv(b.dataset.slv); });
    function test(book, s, T, lv) {
    return (s.read ? readCard(s.read, false) : '') + quizBody(s.test, T, lv, { tier: s.tier, tag: t => s.tier ? TIER[t.lv] : (book.levels || {})[t.lv], tx: book.subject === 'ma' ? (typeof mathTx === 'function' ? mathTx : fracTx) : book.subject === 'sc' ? sciTx : null,
      q: t => (book.subject === 'ma' ? (typeof mathTx === 'function' ? mathTx : fracTx) : book.subject === 'sc' ? sciTx : esc)(t.q) + (t.fig ? fig(t.fig) : '') });   // 문항 그림(음악 듣기·작품 보기)
  }
  return { study, test };
})();
// 진도 기록의 단계 통과 표시: lvs = 'basic,mid' 처럼 통과한 단계
const lvsOf = r => String((r && r.lvs) || '').split(',').filter(Boolean);
const starsOf = r => { const l = lvsOf(r); return (l.includes('mid') ? '★' : '') + (l.includes('adv') ? '★' : ''); };

/* ===== 모든 과목 공통 시험 화면 =====
   T = {sel:{문항:고른 답}, rev:{문항:true}, done:{단계:true}}
   - 답을 눌러도 정답을 바로 보여 주지 않는다(채점 전까지 바꿀 수 있다)
   - '해설 보기'를 누르면 그 문항은 틀린 것으로 처리하고 정답과 해설을 보여 준다
   - 맨 아래 '채점하기'. 단계(tier) Step은 필수 기초/중급/고급마다 따로 채점
   o: {tier, tag(t)→이름, q(t)→문제 html, opt(o, 채점됨)→보기 html, before(t)→문제 앞에 넣을 html, qstyle} */
const quizNew = () => ({ sel: {}, rev: {}, done: {} });
const quizPool = (test, tier, lv) => test.map((t, i) => [t, i]).filter(([t]) => !tier || t.lv === lv);
const quizScore = (test, T, tier, lv) => quizPool(test, tier, lv).filter(([t, i]) => !T.rev[i] && T.sel[i] === t.a).length;
function quizBody(test, T, lv, o) {
  o = o || {}; const X = o.tx || esc;
  const pool = quizPool(test, o.tier, lv), graded = !!T.done[lv], left = pool.filter(([, i]) => !(i in T.sel) && !T.rev[i]).length;
  const tabs = o.tier ? TIER_ORDER.filter(k => test.some(t => t.lv === k)) : [];
  let h = tabs.length ? `<div class="lvbar">${tabs.map(k => `<button class="${lv === k ? 'on' : ''}" data-lv="${k}">${T.done[k] ? '✓ ' : ''}${TIER[k]} ${test.filter(t => t.lv === k).length}</button>`).join('')}</div>` : '';
  h += `<p class="hint">${o.tier ? (lv === 'basic' ? '필수 기초를 통과하면 이 Step을 통과해요. ' : lv === 'mid' ? '중급을 통과하면 ★을 받아요. ' : '고급을 통과하면 ★★을 받아요. ') : ''}답은 채점하기 전까지 바꿀 수 있어요. 모르면 '해설 보기'를 눌러요(틀린 것으로 처리돼요).</p>`;
  pool.forEach(([t, i], k) => {
    if (o.before) h += o.before(t);
    const sel = T.sel[i], rev = !!T.rev[i], show = graded || rev, right = !rev && sel === t.a;
    const mark = graded ? (right ? '<span class="qmk ok">⭕ 정답</span>' : `<span class="qmk no">❌ ${rev ? '해설 봄' : sel === undefined ? '안 풂' : '오답'}</span>`) : rev ? '<span class="qmk no">해설 봄 · 틀린 것으로 처리</span>' : '';
    const tg = o.tag ? o.tag(t) : '';
    h += `<div class="card tq"><div class="q"${o.qstyle ? ` style="${o.qstyle}"` : ''}>${tg ? `<span class="tag" style="background:${LVC[t.lv] || '#2f6fed'}">${tg}</span>` : ''}${k + 1}. ${o.q ? o.q(t) : X(t.q)} ${mark}</div>
${t.opts.map((x, j) => `<button class="opt ${show ? (j === t.a ? 'ok' : j === sel ? 'no' : '') : j === sel ? 'sel' : ''}" ${show ? 'data-shown="1"' : `data-sel="${i}:${j}"`}>${o.opt ? o.opt(x, show) : X(x)}</button>`).join('')}
${show ? (t.exp ? `<div class="exp"><b>정답 ${t.a + 1}번</b> · ${X(t.exp)}</div>` : `<div class="exp"><b>정답 ${t.a + 1}번</b></div>`) : `<div class="qft"><button class="rv" data-rev="${i}">해설 보기</button></div>`}</div>`;
  });
  if (!graded) h += `<div class="card gradebox"><p>${left ? `아직 안 푼 문제가 <b>${left}개</b> 있어요.` : '모든 문제를 풀었어요.'}</p>
<button class="btn block" id="grade" ${left ? 'disabled' : ''}>${o.tier ? TIER[lv] + ' ' : ''}채점하기</button></div>`;
  return h;
}
/* 화면에 붙이고 채점까지: c = {el, test, tier, T, lv(), setLv(k), render(), save(score,total,passed,lv), next:{href,label,sub}, restudy()} */
function quizRun(c) {
  const T = c.T, el = c.el, lv = c.lv();
  const keep = f => { const y = window.scrollY; f(); window.scrollTo(0, y); };
  el.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { c.setLv(b.dataset.lv); c.render(); });
  el.querySelectorAll('[data-sel]').forEach(b => b.onclick = ev => { if (ev.target.closest('.w,.say')) return; const [i, j] = b.dataset.sel.split(':').map(Number); T.sel[i] = j; keep(c.render); });
  el.querySelectorAll('[data-rev]').forEach(b => b.onclick = () => { T.rev[+b.dataset.rev] = true; keep(c.render); });
  const g = el.querySelector('#grade');
  if (g) g.onclick = async () => {
    g.disabled = true; T.done[lv] = true;
    const total = quizPool(c.test, c.tier, lv).length, score = quizScore(c.test, T, c.tier, lv);
    try { await c.save(score, total, score / total * 100 >= passPct(), lv); } catch (e) { toast(e.message); }
    c.render(); const r = document.getElementById('result'); if (r) r.scrollIntoView({ block: 'center' });
  };
  if (!T.done[lv]) return;
  const total = quizPool(c.test, c.tier, lv).length, score = quizScore(c.test, T, c.tier, lv), pct = Math.round(score / total * 100), passed = pct >= passPct();
  const nx = c.tier ? TIER_ORDER[TIER_ORDER.indexOf(lv) + 1] : null, name = c.tier ? TIER[lv] + ' ' : '';
  const msg = !passed ? `${passPct()}점이 넘어야 통과예요. 틀린 문제의 해설을 읽고 다시 풀어 봐요.` : !c.tier || lv === 'basic' ? `${c.unit || 'Step'} 통과! 잘했어요 🎉` : lv === 'mid' ? '중급 통과! ★을 받았어요' : '고급 통과! ★★을 받았어요 🏆';
  el.insertAdjacentHTML('beforeend', `<div class="card result ${passed ? 'pass' : 'fail'}" id="result"><div class="rs">${name}${score} / ${total} <small>${pct}점</small></div><p>${msg}</p>
  <div class="rbtns">${passed && nx ? `<button class="btn" id="nxl">${TIER[nx]} 시험 보기 →</button>` : ''}
  <button class="btn line" id="again">${name}${passed ? '다시 풀기' : '다시 도전하기'}</button>
  ${!passed && c.restudy ? `<button class="btn line" id="rest">공부 다시 보기</button>` : ''}</div>
  ${c.next ? `<a class="btn soft block nextstep" href="${c.next.href}">${c.next.label} →${c.next.sub ? ` <small>${esc(c.next.sub)}</small>` : ''}</a>` : ''}</div>`);
  const nb = el.querySelector('#nxl'); if (nb) nb.onclick = () => { c.setLv(nx); c.render(); window.scrollTo(0, 0); };
  el.querySelector('#again').onclick = () => { quizPool(c.test, c.tier, lv).forEach(([, i]) => { delete T.sel[i]; delete T.rev[i]; }); delete T.done[lv]; c.render(); window.scrollTo(0, 0); };
  const rb = el.querySelector('#rest'); if (rb) rb.onclick = () => { c.restudy(); window.scrollTo(0, 0); };
}
