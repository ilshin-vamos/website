/* 수식 표시 (외부 라이브러리 없이) — 수학 글의 $ … $ 안을 TeX 비슷한 짧은 표기로 쓰면 HTML로 그린다.
   \frac{a}{b} 분수 · x^{2} 지수 · a_{n} 첨자 · \sqrt{x} \sqrt[3]{x} 근호 · \log_{2}8 · \lim_{x\to 1} · \sum_{k=1}^{n} · \int_{a}^{b}
   \overline{AB} · {}_{n}\mathrm{C}_{r} · \text{한글} · \le \ge \ne \times \cdot \pm \to \infty \pi \theta \alpha … · \left( \right) 는 무시
   mathTx(s): $ … $ 밖은 기존 fracTx(a/b 가로선 분수) 그대로, 안은 mtex */
const MTeX = (() => {
  const SYM = { to: '→', infty: '∞', le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠', times: '×', cdot: '·', pm: '±', mp: '∓', div: '÷',
    pi: 'π', theta: 'θ', alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', Delta: 'Δ', sigma: 'σ', Sigma: 'Σ', Pi: 'Π', mu: 'μ', lambda: 'λ', omega: 'ω', phi: 'φ',
    cdots: '⋯', ldots: '…', circ: '°', angle: '∠', approx: '≈', sim: '∼', propto: '∝', equiv: '≡', cong: '≡', iff: '⇔', Rightarrow: '⇒', therefore: '∴', because: '∵', in: '∈', notin: '∉', subset: '⊂',
    cup: '∪', cap: '∩', emptyset: '∅', varnothing: '∅', prime: '′', lt: '<', gt: '>', perp: '⊥', parallel: '∥', triangle: '△', square: '□', '{': '{', '}': '}', '|': '|', '%': '%' };
  const FN = new Set(['log', 'ln', 'sin', 'cos', 'tan', 'lim', 'max', 'min', 'exp']);
  const BIN = new Set(['=', '+', '−', '<', '>', '≤', '≥', '≠', '×', '±', '÷', '→', '≈', '⇔', '⇒', '∈', '⊂', '∪', '∩']);
  const E = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function render(src) {
    const s = String(src); let i = 0;
    const ws = () => { while (i < s.length && s[i] === ' ') i++; };
    const out_prev = () => { let k = i - 2; while (k >= 0 && s[k] === ' ') k--; return k < 0 || '({[^_=<>,+-'.includes(s[k]) || /\\(le|ge|ne|to|times|cdot|pm|leq|geq|neq|approx|left)\s*$/.test(s.slice(0, k + 1)); };
    function arg() {   // { … } 또는 글자 하나 / 명령 하나
      ws();
      if (s[i] === '{') { i++; const h = seq('}'); i++; return h; }
      return atom();
    }
    function opt() { ws(); if (s[i] !== '[') return null; i++; const h = seq(']'); i++; return h; }
    function cmd() {
      let m = /^\\([A-Za-z]+|.)/.exec(s.slice(i)); i += m[0].length; const c = m[1];
      if (c === 'frac' || c === 'dfrac' || c === 'tfrac') { const a = arg(), b = arg(); return { h: `<span class="mx-fr"><span>${a}</span><span>${b}</span></span>` }; }
      if (c === 'sqrt') { const n = opt(), a = arg(); return { h: `<span class="mx-sq">${n ? `<span class="mx-sqi">${n}</span>` : ''}<svg class="mx-sqg" viewBox="0 0 10 20" preserveAspectRatio="none"><path d="M0.5 12.5L2.6 11.2L5.6 19.4L9.6 0.6H10.4"/></svg><span class="mx-sqb">${a}</span></span>` }; }
      if (c === 'overline') return { h: `<span class="mx-ov">${arg()}</span>` };
      if (c === 'text' || c === 'mathrm' || c === 'rm') { ws(); let t; if (s[i] === '{') { const j = s.indexOf('}', i); t = s.slice(i + 1, j); i = j + 1; } else t = s[i++]; return { h: `<span class="mx-rm">${E(t)}</span>` }; }
      if (c === 'left' || c === 'right' || c === 'displaystyle' || c === 'big' || c === 'Big') return { h: '' };
      if (c === ',' || c === ';') return { h: '<span class="mx-sp"></span>' };
      if (c === 'quad') return { h: '<span class="mx-q"></span>' };
      if (c === 'sum' || c === 'prod') return { h: `<span class="mx-big">${c === 'sum' ? 'Σ' : 'Π'}</span>`, op: 'under' };
      if (c === 'int') return { h: '<span class="mx-int">∫</span>', op: 'side' };
      if (c === 'lim') return { h: '<span class="mx-fn">lim</span>', op: 'under' };
      if (FN.has(c)) return { h: `<span class="mx-fn">${c}</span>`, op: 'fn' };
      if (c in SYM) { const g = SYM[c]; return { h: BIN.has(g) ? `<span class="mx-b">${E(g)}</span>` : E(g) }; }
      return { h: E('\\' + c) };
    }
    function atom() {
      ws();
      const ch = s[i];
      if (ch === '\\') return cmd().h;
      if (ch === '{') { i++; const h = seq('}'); i++; return h; }
      i++;
      const g = ch === '-' ? '−' : ch === '*' ? '×' : ch;
      if (g === '−' || g === '+') { const k = out_prev(); if (k) return E(g); }
      if (BIN.has(g)) return `<span class="mx-b">${E(g)}</span>`;
      return E(g);
    }
    function seq(end) {
      let out = '';
      while (i < s.length && s[i] !== end) {
        ws(); if (i >= s.length || s[i] === end) break;
        let base, op = null;
        if (s[i] === '\\') { const r = cmd(); base = r.h; op = r.op; if ((op === 'fn' || op === 'under') && /(\d|[A-Za-z)]|<\/span>)$/.test(out) && !/mx-(b|sp)">[^<]*<\/span>$/.test(out)) out += '<span class="mx-sp"></span>'; }
        else if (s[i] === '^' || s[i] === '_') base = '';
        else base = atom();
        let sup = null, sub = null;
        for (;;) { ws(); if (s[i] === '^' && sup == null) { i++; sup = arg(); } else if (s[i] === '_' && sub == null) { i++; sub = arg(); } else break; }
        if (op === 'under' && (sup != null || sub != null)) out += `<span class="mx-op">${sup != null ? `<span class="mx-ou">${sup}</span>` : ''}${base}${sub != null ? `<span class="mx-od">${sub}</span>` : ''}</span>`;
        else if (op === 'side') out += `<span class="mx-is">${base}<span class="mx-ss"><span>${sup || ''}</span><span>${sub || ''}</span></span></span>`;
        else if (sup != null && sub != null) out += `${base}<span class="mx-ss"><span>${sup}</span><span>${sub}</span></span>`;
        else if (sup != null) out += `${base}<sup class="mx-up">${sup}</sup>`;
        else if (sub != null) out += `${base}<sub class="mx-dn">${sub}</sub>`;
        else out += base;
        if (op === 'fn') { ws(); if (s[i] !== '(') out += '<span class="mx-sp"></span>'; }
      }
      return out;
    }
    try { return `<span class="mx">${seq(null)}</span>`; } catch (e) { return E(src); }
  }
  const CSS = `.mx{white-space:nowrap;font-variant-numeric:lining-nums}.mx-b{margin:0 .22em}.mx-fn{}.mx-rm{font-style:normal}.mx-sp{display:inline-block;width:.18em}.mx-q{display:inline-block;width:1em}
.mx-fr{display:inline-flex;flex-direction:column;align-items:stretch;vertical-align:middle;line-height:1.1;font-size:.9em;margin:0 .12em;position:relative;top:-.06em}
.mx-fr>span{padding:0 .2em;text-align:center}.mx-fr>span+span{border-top:1.3px solid currentColor;padding-top:.1em}
.mx-up,.mx-dn{font-size:.72em;line-height:0}.mx-up{vertical-align:.62em}.mx-dn{vertical-align:-.28em}
.mx-ss{display:inline-flex;flex-direction:column;vertical-align:middle;font-size:.72em;line-height:1.05;margin-left:.05em;position:relative;top:-.05em}
.mx-op{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.05;margin:0 .15em 0 .05em}.mx-ou,.mx-od{font-size:.7em}
.mx-big{font-size:1.45em;line-height:1}.mx-int{font-size:1.5em;font-family:'Times New Roman',serif;font-style:italic;line-height:1;margin-right:.02em}
.mx-is{display:inline-flex;align-items:center;margin-right:.12em}.mx-is .mx-ss{top:0;line-height:1.6}
.mx-sq{display:inline-flex;align-items:stretch;margin:0 .06em;vertical-align:-.12em;position:relative}.mx-sqg{flex:none;width:.6em;height:auto;overflow:visible;fill:none;stroke:currentColor;stroke-width:1.3px;stroke-linejoin:round;stroke-linecap:round}.mx-sqg path{vector-effect:non-scaling-stroke}
.mx-sqb{border-top:1.3px solid currentColor;padding:.06em .1em 0 .06em;line-height:1.15;margin-left:-.02em}.mx-sqi{font-size:.6em;position:absolute;left:-.1em;top:.05em;line-height:1}.mx-sq:has(.mx-sqi){margin-left:.35em}.mx-ov{border-top:1.2px solid currentColor;padding-top:.04em}`;
  if (typeof document !== 'undefined') { const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); }
  return { render };
})();
/* 수학 글: $ … $ 안은 수식, 밖은 기존 가로선 분수(fracTx) */
function mathTx(src) {
  const s = String(src == null ? '' : src);
  if (s.indexOf('$') < 0) return fracTx(s);
  return s.split(/(\$[^$]+\$)/).map(p => p.length > 2 && p[0] === '$' && p[p.length - 1] === '$' ? MTeX.render(p.slice(1, -1)) : fracTx(p)).join('');
}
