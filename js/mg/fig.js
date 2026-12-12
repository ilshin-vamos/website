/* 그림 그리기(mathFig) — 풋볼노트 사이트의 그림 렌더러를 그대로 가져옴. 사회·역사 요점의 fig 데이터를 SVG로 그린다. */
var mathFig = (function () {
  'use strict';
  var CSS = '.mfig{--mf-ink:var(--ink,#16201a);--mf-ink2:var(--ink-2,#4a564e);--mf-ax:#5f6b63;--mf-grid:#e6ebe7;--mf-bg:var(--card,#fff);--mf-fill:#2e9d5a;'
    + '--mf-c0:var(--pitch-700,#1b6b3a);--mf-c1:#2563eb;--mf-c2:#d97706;--mf-c3:#9333ea;--mf-c4:#dc2626;margin:10px auto 2px;max-width:400px;text-align:center}'
    + '.mfig svg{display:block;width:100%;height:auto;margin:0 auto;overflow:visible;font-family:inherit;font-variant-numeric:tabular-nums}'
    + '.mfig figcaption{margin-top:4px;font-size:12.5px;color:var(--mf-ink2);line-height:1.4}'
    + '.mfig .gr{stroke:var(--mf-grid);stroke-width:1}.mfig .ax{stroke:var(--mf-ax);stroke-width:1.3;fill:none}.mfig .axh{fill:var(--mf-ax)}'
    + '.mfig .t{fill:var(--mf-ink2);font-size:12px}.mfig .tl{fill:var(--mf-ink);font-size:13px;font-weight:600}'
    + '.mfig:not(.wmini):not(.krmini) text{stroke:var(--mf-bg);stroke-width:3px;stroke-linejoin:round;paint-order:stroke}'
    + '.mfig .cv{fill:none;stroke-width:2.2;stroke-linejoin:round;stroke-linecap:round}'
    + '.mfig .s{fill:none;stroke:var(--mf-ink);stroke-width:1.6;stroke-linejoin:round;stroke-linecap:round}'
    + '.mfig .sf{fill:var(--mf-fill);fill-opacity:.12}.mfig .ar{fill:var(--mf-fill);fill-opacity:.22;stroke:none}'
    + '.mfig .d{stroke-dasharray:5 4}.mfig .dt{fill:var(--mf-ink)}.mfig .op{fill:var(--mf-bg);stroke:var(--mf-ink);stroke-width:1.6}'
    + '.mfig .mbar{fill:var(--mf-c0);fill-opacity:.78}.mfig .hb{fill:var(--mf-c0);fill-opacity:.55;stroke:var(--mf-bg);stroke-width:1}'
    + '.mfig .c0{stroke:var(--mf-c0);color:var(--mf-c0)}.mfig .c1{stroke:var(--mf-c1);color:var(--mf-c1)}.mfig .c2{stroke:var(--mf-c2);color:var(--mf-c2)}'
    + '.mfig .c3{stroke:var(--mf-c3);color:var(--mf-c3)}.mfig .c4{stroke:var(--mf-c4);color:var(--mf-c4)}.mfig text.cl{fill:currentColor;stroke:var(--mf-bg)}'
    + '.mfig .hd{fill:currentColor;stroke:none}.mfig .vk{stroke:var(--mf-c1);color:var(--mf-c1);stroke-width:2;fill:none}'
    + '.mfig .ry{stroke:var(--mf-c4);color:var(--mf-c4);stroke-width:2.6;fill:none}.mfig .ryd{fill:var(--mf-c4);stroke:var(--mf-c4);stroke-width:1.8}.mfig .ryo{fill:var(--mf-bg);stroke:var(--mf-c4);stroke-width:1.8}'
    // radicals in text (mathFig.tx): our own sign (svg, stretched to the full height) + the radicand with a top border = one unbroken vinculum at any font size/colour
    + '.rad.rad{margin:0;padding:0;font-size:inherit;color:inherit;display:inline-flex;align-items:stretch;vertical-align:baseline;white-space:nowrap;line-height:1;direction:ltr;unicode-bidi:isolate}'
    + '.rad-s.rad-s{position:relative;display:block;flex:none;width:.56em;margin:0;padding:0;font-size:inherit;line-height:1}.rad-s.i1{margin-inline-start:.17em}.rad-s.i2{margin-inline-start:.42em}.rad-s.hl{background:#fde68a;border-radius:2px}'
    + '.rad-s::before{content:attr(data-i);position:absolute;right:.68em;bottom:54%;font-size:.6em;line-height:1}'
    + '.rad-g{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;fill:none;stroke:currentColor;stroke-width:.07em;stroke-linecap:round;stroke-linejoin:round}'
    + '.rad-g path{vector-effect:non-scaling-stroke}.rad-g .w{stroke-width:.1em;stroke-linecap:butt}'
    + '.rad-b.rad-b{position:relative;align-self:baseline;display:block;margin:0;font:inherit;color:inherit;border-top:.07em solid currentColor;padding:.02em .05em .1em .03em;line-height:1}.rad-b.up{padding-top:.13em}'
    + '.rad-t.rad-t{display:inline;position:absolute;margin:0;padding:0;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap}'
    + '.mfig text.rok .rs{fill-opacity:0;stroke-opacity:0}.mfig text.rok .rp{font-size:0}.mfig .rdi{fill:none;stroke-linecap:round;stroke-linejoin:round}.mfig .rdh{fill:none;stroke:var(--mf-bg);stroke-linecap:round;stroke-linejoin:round}';
  CSS += '.mfig .mtbl-w{overflow-x:auto;text-align:left}.mfig .mtbl{width:100%;border-collapse:collapse;font-size:13.5px;line-height:1.45}.mfig .mtbl th,.mfig .mtbl td{border:1px solid var(--mf-grid);padding:6px 8px;vertical-align:middle}.mfig .mtbl th{background:#F3F0FB;font-weight:700;text-align:center}.mfig .mtbl td:first-child{font-weight:600}.mfig .mx svg.mx-sqg,.mfig .mtbl svg.mx-sqg,.mfig .mx-sq svg.mx-sqg{width:.6em;height:auto;margin:0;flex:none}';
  var uid = 0; CSS += '.mfig .tn{fill-opacity:.13}.mfig .bx{stroke-width:1.5}.mfig .bxu{fill:var(--mf-bg);stroke:none}.mfig .rg{fill-opacity:.2;stroke-width:1.2}.mfig .br{fill-opacity:.82}.mfig .pz{fill-opacity:.85;stroke:var(--mf-bg);stroke-width:1.5}.mfig .pz.lt{fill-opacity:.45}' + '.mfig .f0{fill:var(--mf-c0)}.mfig .f1{fill:var(--mf-c1)}.mfig .f2{fill:var(--mf-c2)}.mfig .f3{fill:var(--mf-c3)}.mfig .f4{fill:var(--mf-c4)}.mfig .lg{fill:var(--mf-ink2);font-size:11.5px}';

  /* ---------- safe expression compiler ---------- */
  var FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sqrt: Math.sqrt, abs: Math.abs, ln: Math.log, log: Math.log10, log10: Math.log10, log2: Math.log2,
    exp: Math.exp, floor: Math.floor, ceil: Math.ceil, round: Math.round, cosh: Math.cosh, sinh: Math.sinh, tanh: Math.tanh, asin: Math.asin, acos: Math.acos,
    atan: Math.atan, sign: Math.sign, sec: function (v) { return 1 / Math.cos(v); }, csc: function (v) { return 1 / Math.sin(v); }, cot: function (v) { return 1 / Math.tan(v); } };
  var CONST = { pi: Math.PI, 'π': Math.PI, e: Math.E };
  var cache = {};
  function compile(src, vars) {
    var key = vars.join(',') + '|' + src; if (cache[key]) return cache[key];
    var s = String(src).replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/'), toks = [], m, re = /\s*(?:(\d+\.?\d*|\.\d+)|([A-Za-z_][A-Za-z_0-9]*|π)|(\S))/g;
    while (re.lastIndex < s.length && (m = re.exec(s))) {
      if (m[1] != null) toks.push({ n: +m[1] }); else if (m[2] != null) toks.push({ id: m[2] });
      else if ('+-*/^()'.indexOf(m[3]) >= 0) toks.push({ op: m[3] }); else if (/\S/.test(m[3])) throw new Error('bad char ' + m[3]);
    }
    var i = 0;
    function peek() { return toks[i]; }
    function isOp(t, o) { return t && t.op === o; }
    function expr() {
      var a = term();
      for (;;) { var t = peek(); if (isOp(t, '+') || isOp(t, '-')) { i++; var b = term(); a = t.op === '+' ? bin(a, b, function (p, q) { return p + q; }) : bin(a, b, function (p, q) { return p - q; }); } else return a; }
    }
    function startsOperand(t) { return t && (t.n != null || t.id != null || t.op === '('); }
    function term() {
      var a = unary();
      for (;;) {
        var t = peek();
        if (isOp(t, '*')) { i++; a = bin(a, unary(), function (p, q) { return p * q; }); }
        else if (isOp(t, '/')) { i++; a = bin(a, unary(), function (p, q) { return p / q; }); }
        else if (startsOperand(t)) a = bin(a, power(), function (p, q) { return p * q; });   // tolerate implicit multiplication (2x, 3(x+1))
        else return a;
      }
    }
    function unary() {
      var t = peek();
      if (isOp(t, '-')) { i++; var u = unary(); return function (v) { return -u(v); }; }
      if (isOp(t, '+')) { i++; return unary(); }
      return power();
    }
    function power() {
      var b = primary();
      if (isOp(peek(), '^')) { i++; var ex = unary(); return bin(b, ex, Math.pow); }
      return b;
    }
    function primary() {
      var t = toks[i++];
      if (!t) throw new Error('unexpected end');
      if (t.n != null) { var c = t.n; return function () { return c; }; }
      if (isOp(t, '(')) { var e = expr(); if (!isOp(toks[i++], ')')) throw new Error('missing )'); return e; }
      if (t.id != null) {
        var id = t.id;
        if (FN.hasOwnProperty(id) && isOp(peek(), '(')) {
          i++; var arg = expr(); if (!isOp(toks[i++], ')')) throw new Error('missing )'); var f = FN[id];
          return function (v) { return f(arg(v)); };
        }
        var vi = vars.indexOf(id); if (vi >= 0) return function (v) { return v; };
        if (CONST.hasOwnProperty(id)) { var k = CONST[id]; return function () { return k; }; }
        throw new Error('unknown name ' + id);
      }
      throw new Error('unexpected ' + (t.op || ''));
    }
    function bin(a, b, op) { return function (v) { return op(a(v), b(v)); }; }
    var root = expr(); if (i < toks.length) throw new Error('trailing input');
    var fn = function (v) { var r = root(v); return typeof r === 'number' && isFinite(r) ? r : NaN; };
    return (cache[key] = fn);
  }

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function n(v) { return (Math.round(v * 10) / 10).toString(); }
  function num(v) { return typeof v === 'number' && isFinite(v); }
  // v163: chart values follow the screen language — decimal comma where that language writes one (de 2,5 · es 2,5 …), ' %' with a space for de / es / fr
  var DEC_COMMA = { de: 1, es: 1, fr: 1, pt: 1, it: 1, tr: 1, pl: 1, ru: 1, uk: 1, cs: 1, hu: 1, id: 1, vi: 1, uz: 1 }, PCT_SP = { de: 1, es: 1, fr: 1 };
  function fLang() { try { return typeof lang === 'string' ? lang : ''; } catch (_) { return ''; } }
  function fmt(v) { var r = Math.round(v * 10000) / 10000, s = String(Math.abs(r)); if (DEC_COMMA[fLang()]) s = s.replace('.', ','); return (r < 0 ? '−' : '') + s; }
  function txt(x, y, s, cls, anchor, extra) { var r = RAD_ANY.test(String(s == null ? '' : s)); return '<text x="' + n(x) + '" y="' + n(y) + '" class="' + (cls || 't') + '"' + (anchor && anchor !== 'start' ? ' text-anchor="' + anchor + '"' : '') + (extra || '') + (r ? ' data-rad="1"' : '') + '>' + (r ? radS(String(s)) : esc(s)) + '</text>'; }

  /* ---------- radicals: √2, 2√3 (only 3), √3x (only 3), √ab, √0.36, √(x+1) (parentheses dropped), √{…}, ∛8, ∜x, ⁿ√a, √(2+√3) ----------
     radParse → nodes: {a, b} plain text, or {r: 1, a: start (index chars), s: sign, i: visible index, o: '(' position or −1, kids, c: ')' position or −1, e: end}.
     HTML (radH): every character of the source stays in the DOM (the sign, index and dropped brackets as visually hidden .rad-t), so textContent / copy / screen readers keep the original text.
     SVG (radS + fixRad): the label keeps its glyphs; after it is in the page fixRad hides the √ glyph and the brackets, then draws the sign + bar from measured glyph positions. */
  var RAD_ANY = /[√∛∜]/, RAD_HI = /[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿᵐᵖ⁻⁺′]/, RAD_SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹ⁿᵐᵖ', RAD_IDX = '0123456789nmp';
  var RAD_RUN = /(?:\d+(?:\.\d+)?|[A-Za-z]+)[₀-₉]*[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿᵐᵖ⁻]*/y;
  function radParse(s, a, b) {
    var out = [], st = a, i = a;
    while (i < b) {
      var c = s.charAt(i);
      if (c === '√' || c === '∛' || c === '∜') {
        var j = i + 1, o = -1, cl = -1, be = -1, ch = s.charAt(j);
        if (ch === '(' || ch === '{') {
          var q = ch === '(' ? ')' : '}', d = 0;
          for (var k = j; k < b; k++) { var x = s.charAt(k); if (x === ch) d++; else if (x === q && !--d) { cl = k; break; } }
          if (cl > j + 1) { o = j; be = cl + 1; } else cl = -1;
        } else {
          RAD_RUN.lastIndex = j; var m = RAD_RUN.exec(s);
          if (m && m.index === j) { var L = m[0].length; while (L > 1 && RAD_SUP.indexOf(m[0].charAt(L - 1)) >= 0 && s.charAt(j + L) === '√') L--; be = Math.min(b, j + L); }
        }
        if (be > j) {
          var ia = i, idx = c === '∛' ? '3' : c === '∜' ? '4' : '';
          if (c === '√') { while (ia > st && RAD_SUP.indexOf(s.charAt(ia - 1)) >= 0) ia--; if (ia < i && ia > 0 && /[0-9A-Za-z)\]}′'.⁰¹²³⁴⁵⁶⁷⁸⁹ⁿᵐᵖ]/.test(s.charAt(ia - 1))) ia = i; }
          for (var t = ia; t < i; t++) idx += RAD_IDX.charAt(RAD_SUP.indexOf(s.charAt(t)));
          if (ia > st) out.push({ a: st, b: ia });
          out.push({ r: 1, a: ia, s: i, i: idx, o: o, c: cl, kids: o >= 0 ? radParse(s, o + 1, cl) : [{ a: j, b: be }], e: be });
          i = st = be; continue;
        }
      }
      i++;
    }
    if (st < b) out.push({ a: st, b: b });
    return out;
  }
  function radRun(s, a, b, mk) {   // escaped text; with mk (a boolean per character) the marked runs are wrapped in <mark>
    if (!mk) return esc(s.slice(a, b));
    var o = '', i = a; while (i < b) { var on = !!mk[i], j = i; while (j < b && !!mk[j] === on) j++; o += on ? '<mark>' + esc(s.slice(i, j)) + '</mark>' : esc(s.slice(i, j)); i = j; }
    return o;
  }
  var RAD_G = '<svg class="rad-g" viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M.5 11.9 2.6 10.5 5.4 19.3 9.95 .7"/><path class="w" d="M2.75 10.6 5.35 18.9"/></svg>';
  function radHn(s, nodes, mk) {
    var o = '';
    nodes.forEach(function (N) {
      if (!N.r) { o += radRun(s, N.a, N.b, mk); return; }
      var hl = false; if (mk) for (var k = N.a; k <= N.s; k++) if (mk[k]) hl = true;
      o += '<span class="rad"><span class="rad-s' + (hl ? ' hl' : '') + (N.i ? ' i' + Math.min(2, N.i.length) + '" data-i="' + esc(N.i) : '') + '">' + RAD_G + '<span class="rad-t">' + esc(s.slice(N.a, N.s + 1)) + '</span></span>'
        + '<span class="rad-b' + (RAD_HI.test(s.slice(N.s + 1, N.e)) ? ' up' : '') + '">' + (N.o >= 0 ? '<span class="rad-t">' + esc(s.charAt(N.o)) + '</span>' : '') + radHn(s, N.kids, mk) + (N.c >= 0 ? '<span class="rad-t">' + esc(s.charAt(N.c)) + '</span>' : '') + '</span></span>';
    });
    return o;
  }
  function css() { if (typeof document !== 'undefined' && !document.getElementById('mfigCss')) { var st = document.createElement('style'); st.id = 'mfigCss'; st.textContent = CSS; (document.head || document.documentElement).appendChild(st); } }
  function radH(s, mk) {   // escaped HTML of a math text, radicals drawn with a full-length bar; mk: optional per-character highlight flags
    s = String(s == null ? '' : s); if (!RAD_ANY.test(s)) return radRun(s, 0, s.length, mk);
    css(); return radHn(s, radParse(s, 0, s.length), mk);
  }
  function radSn(s, nodes) {
    return nodes.map(function (N) {
      if (!N.r) return esc(s.slice(N.a, N.b));
      return esc(s.slice(N.a, N.s)) + '<tspan class="rs">' + esc(s.charAt(N.s)) + '</tspan><tspan class="rb">' + (N.o >= 0 ? '<tspan class="rp">' + esc(s.charAt(N.o)) + '</tspan>' : '')
        + radSn(s, N.kids) + (N.c >= 0 ? '<tspan class="rp">' + esc(s.charAt(N.c)) + '</tspan>' : '') + '</tspan>';
    }).join('');
  }
  function radS(s) { return radSn(s, radParse(s, 0, s.length)); }
  function fixRad(root, force) {   // draw the radical signs + bars of the SVG labels under root (call after the figure is in the page and visible; force: redo, e.g. after web fonts load)
    if (typeof document === 'undefined' || !root || !root.querySelectorAll) return;
    var NS = 'http://www.w3.org/2000/svg', T = root.querySelectorAll('.mfig text[data-rad]');
    function lvl(rb) { var m = 0; for (var c = rb.firstElementChild; c; c = c.nextElementSibling) if (c.classList.contains('rb')) m = Math.max(m, lvl(c)); return m + 1; }
    for (var ti = 0; ti < T.length; ti++) {
      var t = T[ti]; if (t.__rad && !force) continue;
      try {
        if (!t.__rad && !(t.getComputedTextLength() > 0)) continue;   // 아직 안 보이는 그림(숨은 탭 등) — 보이게 되면 다시
        if (t.__rad) { t.__rad.forEach(function (g) { g.remove(); }); t.__rad = null; }
        t.classList.add('rok');
        if (!(t.getComputedTextLength() > 0)) { t.classList.remove('rok'); continue; }
        var cs = getComputedStyle(t), fs = parseFloat(cs.fontSize) || 12, col = cs.fill && cs.fill !== 'none' ? cs.fill : 'currentColor', sw = Math.max(1, fs * 0.075);
        var halo = document.createElementNS(NS, 'g'), ink = document.createElementNS(NS, 'g'), dH = '', dW = '', P = function (v) { return Math.round(v * 100) / 100; };
        var S = t.querySelectorAll('.rs');
        for (var si = 0; si < S.length; si++) {
          var rs = S[si], rb = rs.nextElementSibling; if (!rb || !rb.classList.contains('rb')) continue;
          var p0 = rs.getStartPositionOfChar(0), x0 = p0.x, y = p0.y, x1 = rs.getEndPositionOfChar(0).x, nb = rb.getNumberOfChars(); if (!nb) continue;
          var xe = rb.getEndPositionOfChar(nb - 1).x, w = x1 - x0, top = y - fs * (0.84 + 0.2 * (lvl(rb) - 1) + (RAD_HI.test(rb.textContent) ? 0.1 : 0));
          dH += 'M' + P(x0 + w * 0.06) + ' ' + P(y - fs * 0.33) + 'L' + P(x0 + w * 0.26) + ' ' + P(y - fs * 0.42) + 'L' + P(x0 + w * 0.55) + ' ' + P(y + fs * 0.1) + 'L' + P(x1) + ' ' + P(top) + 'L' + P(xe + 0.8) + ' ' + P(top);
          dW += 'M' + P(x0 + w * 0.27) + ' ' + P(y - fs * 0.4) + 'L' + P(x0 + w * 0.54) + ' ' + P(y + fs * 0.06);
          var ch = rs.textContent; if (ch === '∛' || ch === '∜') {
            var ix = document.createElementNS(NS, 'text'); ix.setAttribute('x', P(x0 + w * 0.3)); ix.setAttribute('y', P(y - fs * 0.48)); ix.setAttribute('text-anchor', 'end'); ix.setAttribute('font-size', P(fs * 0.58));
            ix.setAttribute('style', 'fill:' + col); ix.setAttribute('aria-hidden', 'true'); ix.textContent = ch === '∛' ? '3' : '4'; ink.appendChild(ix);
          }
        }
        if (!dH) { t.classList.remove('rok'); continue; }
        var mk = function (g, d, cls, st) { var p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('class', cls); p.setAttribute('style', st); g.appendChild(p); };
        mk(halo, dH, 'rdh', 'stroke-width:' + P(sw + 3)); mk(ink, dH, 'rdi', 'stroke:' + col + ';stroke-width:' + P(sw)); mk(ink, dW, 'rdi', 'stroke:' + col + ';stroke-width:' + P(sw * 1.5) + ';stroke-linecap:butt');
        halo.setAttribute('aria-hidden', 'true'); ink.setAttribute('aria-hidden', 'true');
        t.parentNode.insertBefore(halo, t); t.parentNode.insertBefore(ink, t.nextSibling); t.__rad = [halo, ink];
      } catch (e) { try { t.classList.remove('rok'); } catch (_) {} }
    }
  }
  function line(x1, y1, x2, y2, cls) { return '<line x1="' + n(x1) + '" y1="' + n(y1) + '" x2="' + n(x2) + '" y2="' + n(y2) + '" class="' + cls + '"/>'; }
  function niceStep(span, maxN) { var raw = span / Math.max(1, maxN), p = Math.pow(10, Math.floor(Math.log10(raw))), r = raw / p; return (r <= 1 ? 1 : r <= 2 ? 2 : r <= 5 ? 5 : 10) * p; }
  function arrowHead(x1, y1, x2, y2, size, cls) {   // filled triangle at (x2,y2) pointing from 1→2
    var a = Math.atan2(y2 - y1, x2 - x1), s = size || 8, w = s * 0.45;
    var bx = x2 - s * Math.cos(a), by = y2 - s * Math.sin(a);
    return '<path class="' + (cls || 'axh') + '" d="M' + n(x2) + ' ' + n(y2) + 'L' + n(bx + w * Math.sin(a)) + ' ' + n(by - w * Math.cos(a)) + 'L' + n(bx - w * Math.sin(a)) + ' ' + n(by + w * Math.cos(a)) + 'Z"/>';
  }
  function svg(W, H, body, label) { return '<svg viewBox="0 0 ' + n(W) + ' ' + n(H) + '" style="max-width:' + Math.ceil(W) + 'px" role="img"' + (label ? ' aria-label="' + esc(label) + '"' : '') + ' xmlns="http://www.w3.org/2000/svg">' + body + '</svg>'; }
  function piLabel(k) {   // k half-pi units
    if (k === 0) return '0';
    var sg = k < 0 ? '−' : '', a = Math.abs(k);
    if (a % 2 === 0) { var m = a / 2; return sg + (m === 1 ? '' : m) + 'π'; }
    return sg + (a === 1 ? '' : a) + 'π/2';
  }
  function measure(s, fs) { var w = 0; s = String(s); for (var i = 0; i < s.length; i++) w += /[ᄀ-ￜ]/.test(s[i]) && !/[−·]/.test(s[i]) ? 1 : (/[0-9a-z]/.test(s[i]) ? 0.58 : 0.62); return w * (fs || 12); }

  /* ---------- k = graph ---------- */
  function graph(F) {
    var X = F.x, Y = F.y; if (!(X && Y && num(X[0]) && num(X[1]) && num(Y[0]) && num(Y[1]) && X[1] > X[0] && Y[1] > Y[0])) return '';
    var x0 = X[0], x1 = X[1], y0 = Y[0], y1 = Y[1], xr = x1 - x0, yr = y1 - y0;
    var PL = 28, PR = 16, PT = 14, PB = 22, PW = 356, PH, ratio = yr / xr, eq = F.eq != null ? !!F.eq : ratio <= 3 && ratio >= 0.25;
    if (eq) { if (ratio <= 1.3) PH = Math.max(120, PW * ratio); else { PH = PW * 1.3; PW = PH / ratio; } }   // (very wide windows get at least 120px of height)   // equal unit scale: circles stay round, right angles stay square
    else PH = Math.max(170, Math.min(400, PW * ratio));
    var W = PL + PW + PR, H = PT + PH + PB, sx = PW / xr, sy = PH / yr;
    function px(x) { return PL + (x - x0) * sx; } function py(y) { return PT + (y1 - y) * sy; }
    var id = 'mfc' + (++uid), o = [], clip = ' clip-path="url(#' + id + ')"';
    o.push('<defs><clipPath id="' + id + '"><rect x="' + n(PL - 1) + '" y="' + n(PT - 1) + '" width="' + n(PW + 2) + '" height="' + n(PH + 2) + '"/></clipPath></defs>');
    // ticks
    var tk = F.ticks == null ? 1 : F.ticks, gridOn = F.grid == null ? 1 : F.grid, xt = [], yt = [];
    function ticksFor(a, b, step) { var r = [], s = Math.ceil(a / step - 1e-9); for (var v = s * step; v <= b + 1e-9 && r.length < 200; v = (++s) * step) r.push(Math.abs(v) < 1e-12 ? 0 : v); return r; }
    if (tk) {
      var step = typeof tk === 'number' && tk > 0 ? tk : 1;
      if (tk === 'pi') { var hp = Math.PI / 2, ks = Math.ceil(x0 / hp - 1e-9), kstep = xr / hp > Math.min(16, PW / 34) ? 2 : 1; if (ks % kstep) ks++; for (var k = ks; k * hp <= x1 + 1e-9; k += kstep) xt.push([k * hp, piLabel(k)]); }
      else { var sxs = Math.max(step, xr / step > Math.min(14, PW / 26) ? niceStep(xr, Math.max(3, Math.min(10, Math.floor(PW / 34)))) : step); ticksFor(x0, x1, sxs).forEach(function (v) { xt.push([v, fmt(v)]); }); }
      var sys = Math.max(step === 'pi' ? 1 : step, yr / step > PH / 22 ? niceStep(yr, Math.floor(PH / 26)) : step); if (tk === 'pi') sys = yr > PH / 22 ? niceStep(yr, Math.floor(PH / 26)) : 1;
      ticksFor(y0, y1, sys).forEach(function (v) { yt.push([v, fmt(v)]); });
    }
    if (gridOn) {
      var g = '';
      (xt.length ? xt : ticksFor(x0, x1, niceStep(xr, 12)).map(function (v) { return [v]; })).forEach(function (t) { g += 'M' + n(px(t[0])) + ' ' + PT + 'V' + n(PT + PH); });
      (yt.length ? yt : ticksFor(y0, y1, niceStep(yr, 10)).map(function (v) { return [v]; })).forEach(function (t) { g += 'M' + PL + ' ' + n(py(t[0])) + 'H' + n(PL + PW); });
      o.push('<path class="gr" d="' + g + '"/>');
    }
    // area shading
    if (F.area && F.area.f != null) {
      try {
        var af = compile(F.area.f, ['x']), ag = compile(F.area.g == null ? '0' : F.area.g, ['x']), a = Math.max(+F.area.a, x0 - xr), b = Math.min(+F.area.b, x1 + xr);
        if (num(a) && num(b) && b > a) {
          var top = [], bot = [], N = 240;
          for (var j = 0; j <= N; j++) { var xx = a + (b - a) * j / N, fv = af(xx), gv = ag(xx); if (num(fv) && num(gv)) { top.push(px(xx) + ' ' + cl(py(fv))); bot.unshift(px(xx) + ' ' + cl(py(gv))); } }
          if (top.length > 1) o.push('<path class="ar"' + clip + ' d="M' + top.map(function (s) { return s.split(' ').map(Number).map(n).join(' '); }).join('L') + 'L' + bot.map(function (s) { return s.split(' ').map(Number).map(n).join(' '); }).join('L') + 'Z"/>');
        }
      } catch (e) {}
    }
    function cl(v) { return Math.max(PT - PH, Math.min(PT + 2 * PH, v)); }
    // axes
    var ax = Math.max(x0, Math.min(x1, 0)), ay = Math.max(y0, Math.min(y1, 0)), AX = px(ax), AY = py(ay);
    o.push(line(PL, AY, PL + PW + 8, AY, 'ax') + arrowHead(PL, AY, PL + PW + 10, AY, 8));
    o.push(line(AX, PT + PH, AX, PT - 8, 'ax') + arrowHead(AX, PT + PH, AX, PT - 10, 8));
    // label placement: every text box goes into occ; point and curve labels try several spots and take the first free one
    var occ = [];
    function bx(x, y, s, fs, anc) { var w = measure(s, fs), a = anc === 'end' ? x - w : anc === 'middle' ? x - w / 2 : x; return [a, y - fs * 0.8, a + w, y + fs * 0.25]; }
    function hits(b) { if (b[0] < 0 || b[2] > W || b[1] < 0 || b[3] > H) return true; for (var i = 0; i < occ.length; i++) { var c = occ[i]; if (b[0] < c[2] && c[0] < b[2] && b[1] < c[3] && c[1] < b[3]) return true; } return false; }
    function fixed(x, y, s, cls, anc, fs, extra) { occ.push(bx(x, y, s, fs || 12, anc)); return txt(x, y, s, cls, anc, extra); }
    function place(cands, s, fs, cls, extra) {   // cands: [x, y, anchor]
      var pick = null;
      for (var i = 0; i < cands.length && !pick; i++) if (!hits(bx(cands[i][0], cands[i][1], s, fs, cands[i][2]))) pick = cands[i];
      if (!pick) for (i = 0; i < cands.length && !pick; i++) { var b0 = bx(cands[i][0], cands[i][1], s, fs, cands[i][2]); if (b0[0] >= 0 && b0[2] <= W && b0[1] >= 0 && b0[3] <= H) pick = cands[i]; }
      pick = pick || cands[0]; occ.push(bx(pick[0], pick[1], s, fs, pick[2])); return txt(pick[0], pick[1], s, cls, pick[2], extra);
    }
    o.push(fixed(PL + PW + 8, AY - 7, 'x', 'tl', 'middle', 13, ' font-style="italic"') + fixed(AX + 9, PT - 2, 'y', 'tl', 'start', 13, ' font-style="italic"'));
    var originIn = x0 <= 0 && 0 <= x1 && y0 <= 0 && 0 <= y1;
    var lbY = AY + 14 > PT + PH + 18 ? AY - 5 : AY + 14;
    var tl = [];
    xt.forEach(function (t) { if (Math.abs(t[0]) < 1e-12 && originIn) return; var X0 = px(t[0]); o.push(line(X0, AY - 3, X0, AY + 3, 'ax')); tl.push(fixed(X0, lbY, t[1], 't', 'middle')); });
    yt.forEach(function (t) { if (Math.abs(t[0]) < 1e-12 && originIn) return; var Y0 = py(t[0]); o.push(line(AX - 3, Y0, AX + 3, Y0, 'ax')); tl.push(fixed(AX - 5, Y0 + 4, t[1], 't', 'end')); });
    if (originIn) tl.push(fixed(AX - 5, AY + 14, 'O', 't', 'end', 12, ' font-style="italic"'));
    // vertical / horizontal lines
    (F.vl || []).forEach(function (v) { if (v && num(v[0])) o.push(line(px(v[0]), PT, px(v[0]), PT + PH, 's' + (v[1] ? ' d' : '')).replace('/>', clip + '/>')); });
    (F.hl || []).forEach(function (v) { if (v && num(v[0])) o.push(line(PL, py(v[0]), PL + PW, py(v[0]), 's' + (v[1] ? ' d' : '')).replace('/>', clip + '/>')); });
    // curves
    var labels = [], ci = 0, late = [];
    function addPath(pts, cls, lb, preferT) {
      // pts: array of [X,Y] or null (break)
      var d = '', pen = false, inside = [];
      for (var q = 0; q < pts.length; q++) {
        var P = pts[q]; if (!P) { pen = false; continue; }
        var X1 = P[0], Y1 = cl(P[1]);
        d += (pen ? 'L' : 'M') + n(X1) + ' ' + n(Y1); pen = true;
        if (X1 >= PL + 4 && X1 <= PL + PW - 4 && P[1] >= PT + 4 && P[1] <= PT + PH - 4) inside.push([X1, P[1]]);
      }
      if (d) o.push('<path class="cv ' + cls + '"' + clip + ' d="' + d + '"/>');
      if (lb && inside.length) labels.push({ pts: inside, pref: preferT == null ? 0.86 : preferT, s: lb, cls: cls });
    }
    function sampleFn(f, a, b) {
      var N = 240, out = [], maxDepth = 9, JUMP = PH * 0.6;
      function Y(x) { var v = f(x); return num(v) ? py(v) : NaN; }
      function vis(y) { return y >= PT - PH && y <= PT + 2 * PH; }
      function rec(xa, ya, xb, yb, depth) {
        var okA = !isNaN(ya), okB = !isNaN(yb);
        if (!okA && !okB) { if (out.length && out[out.length - 1]) out.push(null); return; }
        var xm = (xa + xb) / 2, ym = Y(xm);
        var far = okA && okB ? Math.abs(yb - ya) : Infinity;
        var needs = (!okA || !okB) || (far > 3 && (vis(ya) || vis(yb))) || (okA && okB && !isNaN(ym) && Math.abs(ym - (ya + yb) / 2) > 0.6 && (vis(ya) || vis(yb)));
        if (depth < maxDepth && needs) { rec(xa, ya, xm, ym, depth + 1); rec(xm, ym, xb, yb, depth + 1); return; }
        if (!okA || !okB || isNaN(ym)) { out.push(null); if (okB) out.push([px(xb), yb]); return; }
        if (far > JUMP && Math.abs(ym - ya) > far * 0.25 && Math.abs(yb - ym) > far * 0.25 && depth >= maxDepth) { out.push(null); out.push([px(xb), yb]); return; }   // asymptote / jump
        if (far > 8 && depth >= maxDepth) { out.push(null); out.push([px(xb), yb]); return; }
        if (!vis(ya) && !vis(yb) && ((ya < PT && yb < PT) || (ya > PT + PH && yb > PT + PH))) { out.push(null); out.push([px(xb), yb]); return; }
        out.push([px(xb), yb]);
      }
      var xa = a, ya = Y(a); if (!isNaN(ya)) out.push([px(a), ya]);
      for (var s = 1; s <= N; s++) { var xb = a + (b - a) * s / N, yb = Y(xb); rec(xa, ya, xb, yb, 0); xa = xb; ya = yb; }
      return out;
    }
    (F.f || []).forEach(function (c) {
      try {
        var f = compile(c.e, ['x']), d = c.d && num(c.d[0]) && num(c.d[1]) ? c.d : [x0, x1];
        var a = Math.max(x0, Math.min(d[0], d[1])), b = Math.min(x1, Math.max(d[0], d[1]));
        if (b > a) addPath(sampleFn(f, a, b), 'c' + ((c.c != null ? +c.c : ci) % 5) + (c.dash ? ' d' : ''), c.lb);   // c.c: 색 번호(같은 함수의 조각을 같은 색으로)
        // endpoints of a restricted domain inside the window: small dots
      } catch (e) {} ci++;
    });
    (F.par || []).forEach(function (c) {
      try {
        var fx = compile(c.x, ['t']), fy = compile(c.y, ['t']), T = c.t && num(c.t[0]) && num(c.t[1]) ? c.t : [0, 2 * Math.PI], N = 400, pts = [], prev = null;
        for (var s = 0; s <= N; s++) {
          var t = T[0] + (T[1] - T[0]) * s / N, X1 = fx(t), Y1 = fy(t);
          if (!num(X1) || !num(Y1) || Math.abs(X1 - x0) > xr * 20 || Math.abs(Y1 - y0) > yr * 20) { pts.push(null); prev = null; continue; }
          var P = [px(X1), py(Y1)];
          if (prev && Math.hypot(P[0] - prev[0], P[1] - prev[1]) > (PW + PH) * 0.5) pts.push(null);
          pts.push(P); prev = P;
        }
        addPath(pts, 'c' + (ci % 5) + (c.dash ? ' d' : ''), c.lb, 0.12);
      } catch (e) {} ci++;
    });
    // segments, circles, vectors
    (F.seg || []).forEach(function (s) { if (s && [0, 1, 2, 3].every(function (k) { return num(s[k]); })) o.push(line(px(s[0]), py(s[1]), px(s[2]), py(s[3]), 's' + (s[4] ? ' d' : '')).replace('/>', clip + '/>')); });
    (F.circ || []).forEach(function (c) { if (c && num(c[0]) && num(c[1]) && num(c[2])) o.push('<ellipse class="cv c' + (ci++ % 5) + '"' + clip + ' cx="' + n(px(c[0])) + '" cy="' + n(py(c[1])) + '" rx="' + n(c[2] * sx) + '" ry="' + n(c[2] * sy) + '"/>'); });
    (F.vec || []).forEach(function (v) {
      if (!(v && [0, 1, 2, 3].every(function (k) { return num(v[k]); }))) return;
      var A = [px(v[0]), py(v[1])], B = [px(v[2]), py(v[3])], L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < 1) return;
      var ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L;
      o.push('<g class="vk">' + line(A[0], A[1], B[0] - ux * 6, B[1] - uy * 6, '') + arrowHead(A[0], A[1], B[0], B[1], 10, 'hd') + '</g>');
      if (v[4]) { var mx = (A[0] + B[0]) / 2 - uy * 12, my = (A[1] + B[1]) / 2 + ux * 12; late.push(place([[mx, my + 4, 'middle'], [(A[0] + B[0]) / 2 + uy * 12, (A[1] + B[1]) / 2 - ux * 12 + 4, 'middle']], v[4], 13, 'tl cl c1')); }
    });
    o.push(tl.join(''));
    // points: dots (and free texts) first, then their labels, then curve labels
    var P2 = (F.pts || []).filter(function (p) { if (!(p && num(p[0]) && num(p[1]))) return false; var X1 = px(p[0]), Y1 = py(p[1]); return !(X1 < PL - 2 || X1 > PL + PW + 2 || Y1 < PT - 2 || Y1 > PT + PH + 2); });
    P2.forEach(function (p) { var X1 = px(p[0]), Y1 = py(p[1]); o.push('<circle cx="' + n(X1) + '" cy="' + n(Y1) + '" r="3.6" class="' + (p[3] ? 'op' : 'dt') + '"/>'); occ.push([X1 - 4.5, Y1 - 4.5, X1 + 4.5, Y1 + 4.5]); });
    (F.txt || []).forEach(function (t) { if (t && num(t[0]) && num(t[1]) && t[2] != null) late.push(fixed(px(t[0]), py(t[1]) + 4, t[2], 'tl', 'middle', 13)); });
    P2.forEach(function (p) { if (!p[2]) return; var X1 = px(p[0]), Y1 = py(p[1]);
      late.push(place([[X1 + 7, Y1 - 8, 'start'], [X1 - 7, Y1 - 8, 'end'], [X1 + 7, Y1 + 17, 'start'], [X1 - 7, Y1 + 17, 'end'], [X1, Y1 - 11, 'middle'], [X1, Y1 + 20, 'middle'], [X1 + 9, Y1 + 4.5, 'start'], [X1 - 9, Y1 + 4.5, 'end']], p[2], 12.5, 'tl', ' font-size="12.5"')); });
    labels.forEach(function (L) {
      var fr = [L.pref, 0.75, 0.95, 0.62, 0.5, 0.38, 0.25, 0.12, 0.88, 0.05], cands = [];
      fr.forEach(function (f) { var q = L.pts[Math.min(L.pts.length - 1, Math.max(0, Math.floor(L.pts.length * f)))]; cands.push([q[0] + 6, q[1] - 8, 'start'], [q[0] - 6, q[1] - 8, 'end'], [q[0] + 6, q[1] + 16, 'start'], [q[0] - 6, q[1] + 16, 'end']); });
      late.push(place(cands, L.s, 12.5, 'tl cl ' + L.cls.split(' ')[0], ' font-size="12.5"'));
    });
    return svg(W, H, o.join('') + late.join(''), '좌표평면 그래프');
  }

  /* ---------- k = shape ---------- */
  function shape(F) {
    var w = +F.w, h = +F.h; if (!(num(w) && num(h) && w > 0 && h > 0)) return '';
    var s = Math.min(370 / w, 260 / h, 46), P = 14, W = w * s + 2 * P, H = h * s + 2 * P, o = [];
    function X(x) { return P + x * s; } function Y(y) { return P + (h - y) * s; }
    function ok() { for (var k = 0; k < arguments.length; k++) if (!num(arguments[k])) return false; return true; }
    var DIR = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0], ne: [.75, -.75], nw: [-.75, -.75], se: [.75, .75], sw: [-.75, .75] };
    var late = [];
    (F.s || []).forEach(function (e) {
      if (!Array.isArray(e)) return; var k = e[0];
      try {
        if (k === 'poly' && Array.isArray(e[1]) && e[1].length >= 2) {
          var pts = e[1].filter(function (q) { return q && ok(q[0], q[1]); }).map(function (q) { return n(X(q[0])) + ',' + n(Y(q[1])); });
          o.push('<polygon points="' + pts.join(' ') + '" class="s' + (e[2] ? ' sf' : '') + (e[3] ? ' d' : '') + '"/>');
        } else if (k === 'pl' && Array.isArray(e[1]) && e[1].length >= 2) {   /*sci-fig*/ // ['pl', [[x,y],…], colour 0–4?, dashed?]: open polyline (graph curve)
          var plc = e[2] == null ? -1 : Math.abs(e[2] | 0) % 5, plp = e[1].filter(function (q) { return q && ok(q[0], q[1]); }).map(function (q, i) { return (i ? 'L' : 'M') + n(X(q[0])) + ' ' + n(Y(q[1])); });
          o.push('<path d="' + plp.join('') + '" class="' + (plc < 0 ? 's' : 'cv c' + plc) + (e[3] ? ' d' : '') + '"/>');
} else if (k === 'line' && ok(e[1], e[2], e[3], e[4])) o.push(line(X(e[1]), Y(e[2]), X(e[3]), Y(e[4]), 's' + (e[5] ? ' d' : '')));
        else if (k === 'circ' && ok(e[1], e[2], e[3])) o.push('<circle cx="' + n(X(e[1])) + '" cy="' + n(Y(e[2])) + '" r="' + n(e[3] * s) + '" class="s' + (e[4] ? ' d' : '') + '"/>');
        else if (k === 'ell' && ok(e[1], e[2], e[3], e[4])) o.push('<ellipse cx="' + n(X(e[1])) + '" cy="' + n(Y(e[2])) + '" rx="' + n(e[3] * s) + '" ry="' + n(e[4] * s) + '" class="s' + (e[5] ? ' d' : '') + '"/>');
        else if (k === 'arc' && ok(e[1], e[2], e[3], e[4], e[5])) {
          var r = e[3] * s, a1 = e[4] * Math.PI / 180, a2 = e[5] * Math.PI / 180, sweep = ((e[5] - e[4]) % 360 + 360) % 360 || 360;
          if (sweep >= 359.99) o.push('<circle cx="' + n(X(e[1])) + '" cy="' + n(Y(e[2])) + '" r="' + n(r) + '" class="s' + (e[6] ? ' d' : '') + '"/>');
          else o.push('<path class="s' + (e[6] ? ' d' : '') + '" d="M' + n(X(e[1]) + r * Math.cos(a1)) + ' ' + n(Y(e[2]) - r * Math.sin(a1)) + 'A' + n(r) + ' ' + n(r) + ' 0 ' + (sweep > 180 ? 1 : 0) + ' 0 ' + n(X(e[1]) + r * Math.cos(a2)) + ' ' + n(Y(e[2]) - r * Math.sin(a2)) + '"/>');
        } else if (k === 'pt' && ok(e[1], e[2])) {
          late.push('<circle cx="' + n(X(e[1])) + '" cy="' + n(Y(e[2])) + '" r="3.2" class="dt"/>');
          if (e[3]) { var d = DIR[e[4]] || DIR.ne, lx = X(e[1]) + d[0] * 13, ly = Y(e[2]) + d[1] * 13 + 4.5; late.push(txt(lx, ly, e[3], 'tl', d[0] > 0.1 ? 'start' : d[0] < -0.1 ? 'end' : 'middle', ' font-size="13.5"')); }
        } else if (k === 'lab' && ok(e[1], e[2])) late.push(txt(X(e[1]), Y(e[2]) + 4.5, e[3], 'tl', 'middle'));
        else if ((k === 'ang' || k === 'ra') && ok(e[1], e[2], e[3], e[4], e[5], e[6])) {
          var vx = X(e[1]), vy = Y(e[2]), u1 = Math.atan2(Y(e[4]) - vy, X(e[3]) - vx), u2 = Math.atan2(Y(e[6]) - vy, X(e[5]) - vx);
          var l1 = Math.hypot(X(e[3]) - vx, Y(e[4]) - vy), l2 = Math.hypot(X(e[5]) - vx, Y(e[6]) - vy);
          if (k === 'ra') {
            var q = Math.min(11, l1 * 0.35, l2 * 0.35), c1 = [vx + q * Math.cos(u1), vy + q * Math.sin(u1)], c2 = [vx + q * Math.cos(u2), vy + q * Math.sin(u2)];
            o.push('<path class="s" style="stroke-width:1.2" d="M' + n(c1[0]) + ' ' + n(c1[1]) + 'L' + n(c1[0] + c2[0] - vx) + ' ' + n(c1[1] + c2[1] - vy) + 'L' + n(c2[0]) + ' ' + n(c2[1]) + '"/>');
          } else {
            var diff = u2 - u1; while (diff > Math.PI) diff -= 2 * Math.PI; while (diff < -Math.PI) diff += 2 * Math.PI;
            var R = Math.max(10, Math.min(20, l1 * 0.3, l2 * 0.3)), ea = u1 + diff;
            o.push('<path class="s c2" style="stroke-width:1.4" d="M' + n(vx + R * Math.cos(u1)) + ' ' + n(vy + R * Math.sin(u1)) + 'A' + n(R) + ' ' + n(R) + ' 0 0 ' + (diff > 0 ? 1 : 0) + ' ' + n(vx + R * Math.cos(ea)) + ' ' + n(vy + R * Math.sin(ea)) + '"/>');
            if (e[7]) { var mid = u1 + diff / 2, LR = R + 6 + measure(e[7], 12.5) * 0.45; late.push(txt(vx + LR * Math.cos(mid), vy + LR * Math.sin(mid) + 4.5, e[7], 'tl cl c2', 'middle', ' font-size="12.5"')); }
          }
        } else if (k === 'tick' && ok(e[1], e[2], e[3], e[4])) {
          var ax = X(e[1]), ay = Y(e[2]), bx = X(e[3]), by = Y(e[4]), L = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / L, uy = (by - ay) / L, cnt = Math.max(1, Math.min(4, e[5] | 0)), mx = (ax + bx) / 2, my = (ay + by) / 2, dd = '';
          for (var t = 0; t < cnt; t++) { var off = (t - (cnt - 1) / 2) * 4.5, cx = mx + ux * off, cy = my + uy * off; dd += 'M' + n(cx - uy * 5.5) + ' ' + n(cy + ux * 5.5) + 'L' + n(cx + uy * 5.5) + ' ' + n(cy - ux * 5.5); }
          o.push('<path class="s" style="stroke-width:1.3" d="' + dd + '"/>');
        } else if (k === 'box' && ok(e[1], e[2], e[3], e[4])) {   /*soc-fig*/ // ['box', x, y, w, h, label?, color 0–4?]: rounded box, (x,y) = lower-left corner; label centred, '\n' = new line
          var bc = Math.abs(e[6] | 0) % 5, bX = X(e[1]), bY = Y(e[2] + e[4]), bW = e[3] * s, bH = e[4] * s;
          var bR = '<rect x="' + n(bX) + '" y="' + n(bY) + '" width="' + n(bW) + '" height="' + n(bH) + '" rx="5" class="'; o.push(bR + 'bxu"/>' + bR + 'bx tn f' + bc + ' c' + bc + '"/>');   // opaque underlay: lines behind a box stay hidden
          if (e[5] != null && e[5] !== '') { var bl = String(e[5]).split('\n'), bw = 0; bl.forEach(function (ln) { var c = 0; for (var ci = 0; ci < ln.length; ci++) c += ln.charCodeAt(ci) > 0x2E80 ? 1 : 0.6; bw = Math.max(bw, c); });
            var bf = Math.max(9, Math.min(12.5, (bW - 6) / (bw || 1))), bh = bf * 1.28; bl.forEach(function (ln, li) { late.push(txt(bX + bW / 2, bY + bH / 2 + (li - (bl.length - 1) / 2) * bh + bf * 0.36, ln, 'tl', 'middle', ' style="font-size:' + n(bf) + 'px"')); }); }
        } else if (k === 'reg' && Array.isArray(e[1]) && e[1].length >= 3) {   // ['reg', [[x,y],…], color 0–4?, label?, [lx, ly]?]: tinted region (schematic map area); label at the vertex average or at [lx, ly]
          var rq = e[1].filter(function (q) { return q && ok(q[0], q[1]); }), rc = Math.abs(e[2] | 0) % 5;
          if (rq.length >= 3) {
            o.push('<polygon points="' + rq.map(function (q) { return n(X(q[0])) + ',' + n(Y(q[1])); }).join(' ') + '" class="rg f' + rc + ' c' + rc + '"/>');
            if (e[3] != null && e[3] !== '') { var lx = 0, ly = 0; rq.forEach(function (q) { lx += q[0]; ly += q[1]; }); lx /= rq.length; ly /= rq.length; if (Array.isArray(e[4]) && ok(e[4][0], e[4][1])) { lx = e[4][0]; ly = e[4][1]; } late.push(txt(X(lx), Y(ly) + 4.5, e[3], 'tl', 'middle')); }
          }
        } else if (k === 'tx' && ok(e[1], e[2]) && e[3] != null) {   // ['tx', x, y, text, 's'|'m'|'e'?]: plain (non-bold, 12px) text; anchor start/middle(default)/end
          late.push(txt(X(e[1]), Y(e[2]) + 4, e[3], 't', e[4] === 's' ? 'start' : e[4] === 'e' ? 'end' : 'middle'));
        } else if (k === 'body' && ok(e[1], e[2], e[3]) && e[3] > 0) { o.push(fkBody(X(e[1]), Y(e[2]), e[3] * s, e[4], e[5], e[6]));   /*fk-fig*/ // ['body', x, y, h, pose, colour?, flip?]: stick figure (fkBody)
        } else if (k === 'arw' && ok(e[1], e[2], e[3], e[4])) {
          var A = [X(e[1]), Y(e[2])], B = [X(e[3]), Y(e[4])], Ln = Math.hypot(B[0] - A[0], B[1] - A[1]); if (Ln < 1) return;
          var vx2 = (B[0] - A[0]) / Ln, vy2 = (B[1] - A[1]) / Ln;
          o.push('<g class="vk">' + line(A[0], A[1], B[0] - vx2 * 6, B[1] - vy2 * 6, '') + arrowHead(A[0], A[1], B[0], B[1], 10, 'hd') + '</g>');
          if (e[5]) late.push(txt((A[0] + B[0]) / 2 - vy2 * 12, (A[1] + B[1]) / 2 + vx2 * 12 + 4.5, e[5], 'tl cl c1', 'middle'));
        }
      } catch (er) {}
    });
    return svg(W, H, o.join('') + late.join(''), '도형');
  }

  /* ---------- statistics ---------- */
  function yAxisFrame(o, PL, PT, PW, PH, vmin, vmax, yt, fmtF) {
    var step = niceStep(vmax - vmin || 1, Math.max(3, Math.floor(PH / 34))); vmin = Math.floor(vmin / step + 1e-9) * step; var top = Math.ceil(vmax / step - 1e-9) * step; if (top <= vmin) top = vmin + step;
    var g = '', lb = '';
    for (var v = vmin; v <= top + 1e-9; v += step) { var y = PT + PH - (v - vmin) / (top - vmin) * PH; g += 'M' + PL + ' ' + n(y) + 'H' + n(PL + PW); lb += txt(PL - 6, y + 4, (fmtF || fmt)(Math.round(v * 1e6) / 1e6), 't', 'end'); }
    o.push('<path class="gr" d="' + g + '"/>' + lb + line(PL, PT + PH, PL, PT - 6, 'ax'));
    if (yt) o.push(txt(PL - 6, PT - 10, '(' + yt + ')', 't', 'start'));
    return [vmin, top];
  }
  function catChart(F, isLine) {
    var lb = F.lb || [], v = (F.v || []).map(Number); if (!lb.length || lb.length !== v.length || !v.every(num)) return '';
    var o = [], PL = 40, PT = 24, PR = 10, PB = F.xt ? 40 : 26, PW = 350, PH = 190, W = PL + PW + PR, H = PT + PH + PB;
    var vmin = Math.min(0, Math.min.apply(null, v)), vmax = Math.max.apply(null, v); if (isLine && F.y && num(F.y[0])) vmin = F.y[0];
    if (isLine && vmin > 0 && Math.min.apply(null, v) > vmax * 0.5 && !(F.y)) vmin = 0;
    var fr = yAxisFrame(o, PL, PT, PW, PH, vmin, vmax, F.yt), top = fr[1]; vmin = fr[0]; var slot = PW / v.length, Y = function (val) { return PT + PH - (val - vmin) / (top - vmin) * PH; };
    var fsz = Math.min(12.5, slot / Math.max(1, Math.max.apply(null, lb.map(function (s) { return measure(s, 1); }))) * 0.95);
    if (isLine) {
      var d = v.map(function (val, i) { return (i ? 'L' : 'M') + n(PL + slot * (i + .5)) + ' ' + n(Y(val)); }).join('');
      o.push('<path class="cv c0" d="' + d + '"/>');
      v.forEach(function (val, i) { var cx = PL + slot * (i + .5); o.push('<circle cx="' + n(cx) + '" cy="' + n(Y(val)) + '" r="3.6" class="dt"/>' + txt(cx, Y(val) - 8, fmt(val), 't', 'middle')); });
    } else {
      var bw = Math.min(46, slot * 0.62);
      v.forEach(function (val, i) { var cx = PL + slot * (i + .5), y = Y(Math.max(val, 0)), y0 = Y(Math.min(val, 0)); o.push('<rect class="mbar" x="' + n(cx - bw / 2) + '" y="' + n(y) + '" width="' + n(bw) + '" height="' + n(Math.max(0.5, y0 - y)) + '" rx="2"/>' + txt(cx, y - 5, fmt(val), 't', 'middle')); });
    }
    lb.forEach(function (s, i) { o.push(txt(PL + slot * (i + .5), PT + PH + 16, s, 't', 'middle', fsz < 12 ? ' font-size="' + n(Math.max(8.5, fsz)) + '"' : '')); });
    o.push(line(PL, Y(0 > vmin ? 0 : vmin), PL + PW, Y(0 > vmin ? 0 : vmin), 'ax'));
    if (F.xt) o.push(txt(PL + PW / 2, H - 6, F.xt, 't', 'middle'));
    return svg(W, H, o.join(''), isLine ? '꺾은선그래프' : '막대그래프');
  }
  function hist(F) {
    var b = (F.b || []).map(Number), v = (F.v || []).map(Number); if (b.length !== v.length + 1 || !b.concat(v).every(num) || !v.length) return '';
    var o = [], PL = 40, PT = 24, PR = 14, PB = F.xt ? 40 : 26, PW = 346, PH = 190, W = PL + PW + PR, H = PT + PH + PB;
    var top = yAxisFrame(o, PL, PT, PW, PH, 0, Math.max.apply(null, v), F.yt)[1], bx0 = b[0], bx1 = b[b.length - 1], X = function (x) { return PL + 6 + (x - bx0) / (bx1 - bx0) * (PW - 12); }, Y = function (val) { return PT + PH - val / top * PH; };
    v.forEach(function (val, i) { o.push('<rect class="hb" x="' + n(X(b[i])) + '" y="' + n(Y(val)) + '" width="' + n(X(b[i + 1]) - X(b[i])) + '" height="' + n(PT + PH - Y(val)) + '"/>'); });
    if (F.poly) { o.push('<path class="cv c2" d="' + v.map(function (val, i) { return (i ? 'L' : 'M') + n((X(b[i]) + X(b[i + 1])) / 2) + ' ' + n(Y(val)); }).join('') + '"/>'); }
    var every = (PW / b.length) < measure(fmt(bx1), 12) + 6 ? 2 : 1;
    b.forEach(function (e, i) { if (i % every === 0) o.push(line(X(e), PT + PH, X(e), PT + PH + 4, 'ax') + txt(X(e), PT + PH + 16, fmt(e), 't', 'middle')); });
    o.push(line(PL, PT + PH, PL + PW, PT + PH, 'ax'));
    if (F.xt) o.push(txt(PL + PW / 2, H - 6, F.xt, 't', 'middle'));
    return svg(W, H, o.join(''), '히스토그램');
  }
  function axisH(o, X, y, a, b, maxN, extra) {   // horizontal number axis with ticks and labels
    var step = niceStep(b - a, maxN); if (b - a >= maxN * 0.4 && step < 1) step = 1; var s = Math.ceil(a / step - 1e-9), skip = extra || [];
    for (var v = s * step; v <= b + 1e-9; v = (++s) * step) {
      var vv = Math.abs(v) < 1e-12 ? 0 : v, x = X(vv); o.push(line(x, y - 4, x, y + 4, 'ax'));
      if (!skip.some(function (m) { return Math.abs(X(m) - x) < 26; })) o.push(txt(x, y + 18, fmt(vv), 't', 'middle'));
    }
  }
  function box(F) {
    var k = ['min', 'q1', 'med', 'q3', 'max'].map(function (key) { return +F[key]; }); if (!k.every(num)) return '';
    var r = F.x && num(F.x[0]) && num(F.x[1]) && F.x[1] > F.x[0] ? F.x : [k[0] - (k[4] - k[0]) * .1 - 1, k[4] + (k[4] - k[0]) * .1 + 1];
    var o = [], PL = 18, PW = 364, W = PL * 2 + PW, H = 120, X = function (x) { return PL + (x - r[0]) / (r[1] - r[0]) * PW; }, cy = 44, bh = 34;
    o.push('<path class="gr" d="M' + n(X(k[0])) + ' ' + (cy) + 'V' + 86 + 'M' + n(X(k[4])) + ' ' + cy + 'V' + 86 + '"/>');
    o.push(line(X(k[0]), cy, X(k[1]), cy, 's') + line(X(k[3]), cy, X(k[4]), cy, 's') + line(X(k[0]), cy - 10, X(k[0]), cy + 10, 's') + line(X(k[4]), cy - 10, X(k[4]), cy + 10, 's'));
    o.push('<rect class="s sf" x="' + n(X(k[1])) + '" y="' + (cy - bh / 2) + '" width="' + n(X(k[3]) - X(k[1])) + '" height="' + bh + '"/>' + line(X(k[2]), cy - bh / 2, X(k[2]), cy + bh / 2, 's c4'));
    o.push(line(PL, 86, PL + PW, 86, 'ax')); axisH(o, X, 86, r[0], r[1], 14);
    if (F.xt) o.push(txt(PL + PW / 2, 118, F.xt, 't', 'middle'));
    return svg(W, F.xt ? 124 : H - 4, o.join(''), '상자그림');
  }
  function scatter(F) {
    var p = (F.p || []).filter(function (q) { return q && num(+q[0]) && num(+q[1]); }); if (!p.length) return '';
    var xs = p.map(function (q) { return +q[0]; }), ys = p.map(function (q) { return +q[1]; });
    var xr = F.x && num(F.x[0]) && F.x[1] > F.x[0] ? F.x : [Math.min(0, Math.min.apply(null, xs)), Math.max.apply(null, xs) * 1.1 || 1];
    var yr = F.y && num(F.y[0]) && F.y[1] > F.y[0] ? F.y : [Math.min(0, Math.min.apply(null, ys)), Math.max.apply(null, ys) * 1.1 || 1];
    var o = [], PL = 40, PT = 22, PR = 14, PB = F.xt ? 40 : 26, PW = 346, PH = 220, W = PL + PW + PR, H = PT + PH + PB;
    var X = function (x) { return PL + (x - xr[0]) / (xr[1] - xr[0]) * PW; }, Y = function (y) { return PT + PH - (y - yr[0]) / (yr[1] - yr[0]) * PH; };
    var g = '', ys2 = niceStep(yr[1] - yr[0], 7), s = Math.ceil(yr[0] / ys2 - 1e-9);
    for (var v = s * ys2; v <= yr[1] + 1e-9; v = (++s) * ys2) { g += 'M' + PL + ' ' + n(Y(v)) + 'H' + n(PL + PW); o.push(txt(PL - 6, Y(v) + 4, fmt(v), 't', 'end')); }
    var xs2 = niceStep(xr[1] - xr[0], 9); s = Math.ceil(xr[0] / xs2 - 1e-9);
    for (v = s * xs2; v <= xr[1] + 1e-9; v = (++s) * xs2) { g += 'M' + n(X(v)) + ' ' + PT + 'V' + n(PT + PH); o.push(txt(X(v), PT + PH + 16, fmt(v), 't', 'middle')); }
    o.unshift('<path class="gr" d="' + g + '"/>');
    o.push(line(PL, PT + PH, PL + PW, PT + PH, 'ax') + line(PL, PT + PH, PL, PT - 4, 'ax'));
    p.forEach(function (q) { o.push('<circle cx="' + n(X(+q[0])) + '" cy="' + n(Y(+q[1])) + '" r="4" class="hd c0" fill-opacity=".8"/>'); });
    if (F.xt) o.push(txt(PL + PW / 2, H - 6, F.xt, 't', 'middle'));
    if (F.yt) o.push(txt(PL - 6, PT - 8, F.yt, 't', 'start'));
    return svg(W, H, o.join(''), '산점도');
  }
  function numline(F) {
    var r = F.x; if (!(r && num(r[0]) && num(r[1]) && r[1] > r[0])) return '';
    var o = [], PL = 22, PW = 356, W = PL * 2 + PW, ay = 66, H = 96, X = function (x) { return PL + (x - r[0]) / (r[1] - r[0]) * PW; };
    var rays = F.rays || [], level = 0;
    rays.forEach(function (ry) {
      if (!(ry && num(ry[0]))) return; var y = ay - 22 - level * 14; level++;
      var x = X(ry[0]), end = ry[1] === '<' ? PL - 4 : PL + PW + 4;
      o.push('<g class="ry">' + line(x, ay, x, y, '') + line(x, y, end + (ry[1] === '<' ? 8 : -8), y, '') + arrowHead(x, y, end, y, 10, 'hd') + '</g>');
      o.push('<circle cx="' + n(x) + '" cy="' + n(ay) + '" r="4.2" class="' + (ry[2] ? 'ryd' : 'ryo') + '"/>');
    });
    o.unshift(line(PL - 10, ay, PL + PW + 6, ay, 'ax') + arrowHead(PL - 10, ay, PL + PW + 12, ay, 8));
    var marks = (F.marks || []).filter(function (m) { return m && num(m[0]); });
    axisH(o, X, ay, r[0], r[1], 12, marks.map(function (m) { return m[0]; }));
    marks.forEach(function (m) { var x = X(m[0]); o.push(line(x, ay - 6, x, ay + 6, 'ax') + txt(x, ay + 19, m[1] == null ? fmt(m[0]) : m[1], 'tl', 'middle', ' font-size="12.5"')); });
    (F.pts || []).forEach(function (p) {
      if (!(p && num(p[0]))) return; var x = X(p[0]);
      o.push('<circle cx="' + n(x) + '" cy="' + ay + '" r="4.4" class="' + (p[2] ? 'op' : 'dt') + '"/>');
      if (p[1]) o.push(txt(x, ay - 12 - (rays.length ? level * 14 + 10 : 0), p[1], 'tl', 'middle', ' font-size="12.5"'));
    });
    var minY = rays.length ? ay - 22 - (level - 1) * 14 - 10 : ay - 30; if ((F.pts || []).some(function (p) { return p && p[1]; })) minY = Math.min(minY, ay - 12 - (rays.length ? level * 14 + 10 : 0) - 16);
    var y0 = Math.min(0, Math.floor(minY - 4));
    return '<svg viewBox="0 ' + y0 + ' ' + W + ' ' + (H - y0) + '" style="max-width:' + W + 'px" role="img" aria-label="수직선" xmlns="http://www.w3.org/2000/svg">' + o.join('') + '</svg>';
  }

  var K = { graph: graph, shape: shape, bar: function (F) { return catChart(F, false); }, line: function (F) { return catChart(F, true); }, hist: hist, box: box, scatter: scatter, numline: numline };
  /*soc-fig*/
  /* ---------- 사회 additions: multi-series bar/line (F.s), pie (원그래프), band (띠그래프) ---------- */
  function legend(o, items, x0, y0, maxW) {   // items: [label, colorIdx, light?]; returns the height used
    var x = x0, y = y0, h = 0;
    items.forEach(function (it) { var w = 16 + measure(it[0], 11.5) + 12; if (x > x0 && x + w > x0 + maxW) { x = x0; y += 17; } o.push('<rect x="' + n(x) + '" y="' + n(y - 9) + '" width="10" height="10" rx="2" class="' + (it[2] ? 'pz lt' : 'br') + ' f' + it[1] + '"/>' + txt(x + 14, y, it[0], 'lg', 'start')); x += w; h = y - y0 + 17; });
    return h;
  }
  function multiCat(F, isLine) {
    var lb = F.lb || [], S = (F.s || []).filter(function (q) { return q && Array.isArray(q.v) && q.v.length === lb.length && q.v.map(Number).every(num); });
    if (!lb.length || !S.length || S.length > 5) return '';
    var all = []; S.forEach(function (q) { q.v.forEach(function (v) { all.push(+v); }); });
    var o = [], PL = 40, PR = 10, PW = 350, lgH = legend(o, S.map(function (q, i) { return [String(q.n == null ? '' : q.n), i]; }), PL, 14, PW), PT = 14 + lgH + 16, PH = 190, PB = F.xt ? 40 : 26, W = PL + PW + PR, H = PT + PH + PB;
    var vmin = Math.min(0, Math.min.apply(null, all)), vmax = Math.max.apply(null, all); if (isLine && F.y && num(F.y[0])) vmin = F.y[0];
    var fr = yAxisFrame(o, PL, PT, PW, PH, vmin, vmax, F.yt), top = fr[1]; vmin = fr[0];
    var slot = PW / lb.length, Y = function (val) { return PT + PH - (val - vmin) / (top - vmin) * PH; };
    var fsz = Math.min(12.5, slot / Math.max(1, Math.max.apply(null, lb.map(function (s) { return measure(s, 1); }))) * 0.95);
    if (isLine) {
      S.forEach(function (q, si) {
        o.push('<path class="cv c' + si + '" d="' + q.v.map(function (val, i) { return (i ? 'L' : 'M') + n(PL + slot * (i + .5)) + ' ' + n(Y(+val)); }).join('') + '"/>');
        q.v.forEach(function (val, i) { o.push('<circle cx="' + n(PL + slot * (i + .5)) + '" cy="' + n(Y(+val)) + '" r="3.2" class="hd c' + si + '"/>'); });
      });
    } else {
      var gw = Math.min(slot * 0.78, 34 * S.length), bw = gw / S.length, showV = bw >= 18 && S.length * lb.length <= 16;
      S.forEach(function (q, si) { q.v.forEach(function (val, i) {
        var x = PL + slot * (i + .5) - gw / 2 + si * bw, y = Y(Math.max(+val, 0)), y0 = Y(Math.min(+val, 0));
        o.push('<rect class="br f' + si + '" x="' + n(x + 1) + '" y="' + n(y) + '" width="' + n(Math.max(1, bw - 2)) + '" height="' + n(Math.max(0.5, y0 - y)) + '" rx="2"/>');
        if (showV) o.push(txt(x + bw / 2, y - 4, fmt(+val), 't', 'middle', ' font-size="10.5"'));
      }); });
    }
    lb.forEach(function (s, i) { o.push(txt(PL + slot * (i + .5), PT + PH + 16, s, 't', 'middle', fsz < 12 ? ' font-size="' + n(Math.max(8.5, fsz)) + '"' : '')); });
    o.push(line(PL, Y(0 > vmin ? 0 : vmin), PL + PW, Y(0 > vmin ? 0 : vmin), 'ax'));
    if (F.xt) o.push(txt(PL + PW / 2, H - 6, F.xt, 't', 'middle'));
    return svg(W, H, o.join(''), isLine ? '꺾은선그래프' : '막대그래프');
  }
  function pctOf(v, sum, dp) { var p = v / sum * 100, m = Math.pow(10, dp == null ? 1 : dp); return fmt(Math.round(p * m) / m) + (PCT_SP[fLang()] ? ' %' : '%'); }
  function pie(F) {
    var lb = F.lb || [], v = (F.v || []).map(Number); if (!lb.length || lb.length !== v.length || lb.length > 8 || !v.every(function (x) { return num(x) && x >= 0; })) return '';
    var sum = v.reduce(function (a, b) { return a + b; }, 0); if (!(sum > 0)) return '';
    var R = 92, cx = 14 + R, cy = 14 + R, o = [], a = -Math.PI / 2, items = [], LX = cx + R + 22, maxw = 0;
    v.forEach(function (val, i) {
      var t = lb[i] + ' ' + pctOf(val, sum, F.dp); maxw = Math.max(maxw, measure(t, 12)); items.push(t);
      if (!(val > 0)) return; var b = a + val / sum * 2 * Math.PI, cls = 'pz f' + (i % 5) + (i >= 5 ? ' lt' : '');
      if (val >= sum - 1e-9) o.push('<circle cx="' + n(cx) + '" cy="' + n(cy) + '" r="' + R + '" class="' + cls + '"/>');
      else o.push('<path class="' + cls + '" d="M' + n(cx) + ' ' + n(cy) + 'L' + n(cx + R * Math.cos(a)) + ' ' + n(cy + R * Math.sin(a)) + 'A' + R + ' ' + R + ' 0 ' + (b - a > Math.PI ? 1 : 0) + ' 1 ' + n(cx + R * Math.cos(b)) + ' ' + n(cy + R * Math.sin(b)) + 'Z"/>');
      if (b - a > 0.42) { var m = (a + b) / 2; o.push(txt(cx + R * 0.62 * Math.cos(m), cy + R * 0.62 * Math.sin(m) + 4, pctOf(val, sum, 0), 'tl', 'middle', ' font-size="12"')); }
      a = b;
    });
    var LH = 20, ly = cy - (items.length - 1) * LH / 2;
    items.forEach(function (t, i) { var y = ly + i * LH; o.push('<rect x="' + n(LX) + '" y="' + n(y - 9) + '" width="11" height="11" rx="2" class="pz f' + (i % 5) + (i >= 5 ? ' lt' : '') + '"/>' + txt(LX + 17, y + 1, t, 't', 'start')); });
    var W = Math.max(400, LX + 17 + maxw + 10), H = cy + R + 14;
    return svg(W, H, o.join(''), '원그래프');
  }
  function band(F) {   // one or more 100% bars: {lb:[parts], v:[…]} or {lb:[parts], s:[{n:'row name', v:[…]}]}
    var lb = F.lb || [], rows = F.s ? F.s : [{ n: '', v: F.v }];
    rows = (rows || []).filter(function (r) { return r && Array.isArray(r.v) && r.v.length === lb.length && r.v.map(Number).every(function (x) { return num(x) && x >= 0; }) && r.v.reduce(function (a, b) { return a + +b; }, 0) > 0; });
    if (!lb.length || lb.length > 8 || !rows.length || rows.length > 6) return '';
    var o = [], nameW = Math.max.apply(null, rows.map(function (r) { return r.n ? measure(r.n, 12) : 0; })), PL = nameW ? nameW + 20 : 10, PW = 390 - PL, lgH = legend(o, lb.map(function (s, i) { return [s, i % 5, i >= 5]; }), 10, 14, 380), y = 14 + lgH + 8, BH = 30;
    rows.forEach(function (r) {
      var sum = r.v.reduce(function (a, b) { return a + +b; }, 0), x = PL;
      if (r.n) o.push(txt(PL - 8, y + BH / 2 + 4, r.n, 't', 'end'));
      r.v.forEach(function (val, i) { var w = +val / sum * PW; if (w <= 0) return; o.push('<rect x="' + n(x) + '" y="' + n(y) + '" width="' + n(w) + '" height="' + BH + '" class="pz f' + (i % 5) + (i >= 5 ? ' lt' : '') + '"/>'); var t = pctOf(+val, sum, F.dp == null ? 0 : F.dp); if (w >= measure(t, 11.5) + 6) o.push(txt(x + w / 2, y + BH / 2 + 4, t, 'tl', 'middle', ' font-size="11.5"')); x += w; });
      y += BH + 12;
    });
    return svg(400, y + 2, o.join(''), '띠그래프');
  }
  K.pie = pie; K.band = band;
  (function () { var b0 = K.bar, l0 = K.line; K.bar = function (F) { return F && F.s ? multiCat(F, false) : b0(F); }; K.line = function (F) { return F && F.s ? multiCat(F, true) : l0(F); }; })();
  /*fk-fig*/
  /* ---------- 축구 지식 additions (v139 fkui): k:'pitch' (pitch / half pitch / drill grid with players, ball, pass·run·dribble·shot arrows, cones, goals, zones) + shape element 'body' (stick figure) ---------- */
  CSS += '.mfig .pch{fill:var(--mf-c0);fill-opacity:.12;stroke:none}.mfig .pl{fill:none;stroke:var(--mf-c0);stroke-opacity:.55;stroke-width:1.3}.mfig .pls{fill:var(--mf-c0);fill-opacity:.6;stroke:none}.mfig .plz{fill:var(--mf-c2);fill-opacity:.08;stroke:none}'
    + '.mfig .zn{fill-opacity:.15;stroke-width:1.2;stroke-dasharray:4 3}.mfig .pd{stroke:var(--mf-bg);stroke-width:1.5}.mfig text.pn{fill:#fff;stroke:none;font-weight:700}.mfig .ck{stroke:var(--mf-ink);color:var(--mf-ink)}'
    + '.mfig .mv{fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.mfig .mv.sh{stroke-width:3.2}.mfig .bl{fill:#fff;stroke:#16201a;stroke-width:1.3}.mfig .cn{fill:var(--mf-c2);stroke:var(--mf-bg);stroke-width:1}'
    + '.mfig .gl{fill:none;stroke:var(--mf-ink);stroke-width:2;stroke-linejoin:round}.mfig .bd{fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round}.mfig .bdh{fill:var(--mf-bg);stroke:currentColor}';
  var FK_T = { a: 1, b: 4, n: 2, c: 3, g: 0 };   // player team → colour index (a = our team blue, b = opponents red, n = neutral/joker orange, c = coach purple, g = green)
  function fkCol(c, def) { if (typeof c === 'string' && FK_T.hasOwnProperty(c)) return FK_T[c]; return num(c) ? Math.abs(c | 0) % 5 : def; }
  function fkPitch(F) {
    var v = F.v === 'half' || F.v === 'grid' ? F.v : 'full', grid = v === 'grid', vert = F.o === 'v', ax0, ax1, ay0, ay1, M;
    if (grid) { var gw = +F.w, gh = +F.h; if (!(num(gw) && num(gh) && gw > 0 && gh > 0)) return ''; M = Math.max(gw, gh) * 0.05; ax0 = -M; ax1 = gw + M; ay0 = -M; ay1 = gh + M; vert = false; }
    else {
      ax0 = v === 'half' ? 52.5 : 0; ax1 = 105;
      if (Array.isArray(F.x) && num(F.x[0]) && num(F.x[1]) && F.x[1] - F.x[0] >= 5) { ax0 = Math.max(0, F.x[0]); ax1 = Math.min(105, F.x[1]); }
      ax0 -= ax0 <= 0 ? 2.5 : 1; ax1 += ax1 >= 105 ? 2.5 : 1; ay0 = -2.5; ay1 = 70.5;
    }
    var Lm = ax1 - ax0, Wm = ay1 - ay0, sw = vert ? Wm : Lm, sh = vert ? Lm : Wm, s = Math.min(370 / sw, (sh > sw ? 340 : 280) / sh), P = 8, W = sw * s + 2 * P, H = sh * s + 2 * P;
    function S(x, y) { return vert ? [P + (ay1 - y) * s, P + (ax1 - x) * s] : [P + (x - ax0) * s, P + (ay1 - y) * s]; }
    function ok() { for (var k = 0; k < arguments.length; k++) if (!num(arguments[k])) return false; return true; }
    function path(pts) { return pts.map(function (q, i) { var p = S(q[0], q[1]); return (i ? 'L' : 'M') + n(p[0]) + ' ' + n(p[1]); }).join(''); }
    function rect(x0, y0, x1, y1, cls, extra) { var a = S(x0, y0), b = S(x1, y1); return '<rect x="' + n(Math.min(a[0], b[0])) + '" y="' + n(Math.min(a[1], b[1])) + '" width="' + n(Math.abs(b[0] - a[0])) + '" height="' + n(Math.abs(b[1] - a[1])) + '" class="' + cls + '"' + (extra || '') + '/>'; }
    function arcP(cx, cy, r, d1, d2) { var q = [], N = Math.max(6, Math.ceil(Math.abs(d2 - d1) / 8)); for (var i = 0; i <= N; i++) { var a = (d1 + (d2 - d1) * i / N) * Math.PI / 180; q.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return path(q); }
    var o = [], mk = [], under = [], over = [], late = [];
    if (!grid) {   // markings (IFAB Laws of the Game dimensions, 105 × 68 m), clipped to the window
      var id = 'mfp' + (++uid), c0 = S(52.5, 34), d = '';
      mk.push(rect(0, 0, 105, 68, 'pch'));
      var z = [].concat(F.z || []);
      if (z.indexOf('lanes') >= 0) { mk.push(rect(0, 13.84, 105, 24.84, 'plz') + rect(0, 43.16, 105, 54.16, 'plz')); [13.84, 24.84, 43.16, 54.16].forEach(function (y) { mk.push('<path class="pl d" style="stroke-width:1" d="' + path([[0, y], [105, y]]) + '"/>'); }); }
      if (z.indexOf('thirds') >= 0) [35, 70].forEach(function (x) { mk.push('<path class="pl d" style="stroke-width:1" d="' + path([[x, 0], [x, 68]]) + '"/>'); });
      d += path([[0, 0], [105, 0], [105, 68], [0, 68], [0, 0]]) + path([[52.5, 0], [52.5, 68]]);
      [[0, 1], [105, -1]].forEach(function (g) {
        var x = g[0], k = g[1];
        d += path([[x, 13.84], [x + k * 16.5, 13.84], [x + k * 16.5, 54.16], [x, 54.16]]) + path([[x, 24.84], [x + k * 5.5, 24.84], [x + k * 5.5, 43.16], [x, 43.16]]);
        d += k > 0 ? arcP(11, 34, 9.15, -53.13, 53.13) : arcP(94, 34, 9.15, 126.87, 233.13);
        mk.push('<circle cx="' + n(S(x + k * 11, 34)[0]) + '" cy="' + n(S(x + k * 11, 34)[1]) + '" r="1.8" class="pls"/>');
      });
      d += arcP(0, 0, 1, 0, 90) + arcP(105, 0, 1, 90, 180) + arcP(105, 68, 1, 180, 270) + arcP(0, 68, 1, 270, 360);
      mk.push('<path class="pl" d="' + d + '"/><circle cx="' + n(c0[0]) + '" cy="' + n(c0[1]) + '" r="' + n(9.15 * s) + '" class="pl"/><circle cx="' + n(c0[0]) + '" cy="' + n(c0[1]) + '" r="1.8" class="pls"/>');
      mk.push('<path class="gl" d="' + path([[0, 30.34], [-2, 30.34], [-2, 37.66], [0, 37.66]]) + path([[105, 30.34], [107, 30.34], [107, 37.66], [105, 37.66]]) + '"/>');
      var tl = S(ax0, ay1), br = S(ax1, ay0);
      o.push('<defs><clipPath id="' + id + '"><rect x="' + n(Math.min(tl[0], br[0])) + '" y="' + n(Math.min(tl[1], br[1])) + '" width="' + n(Math.abs(br[0] - tl[0])) + '" height="' + n(Math.abs(br[1] - tl[1])) + '"/></clipPath></defs><g class="pmk" clip-path="url(#' + id + ')">' + mk.join('') + '</g>');
    } else o.push('<g class="pmk">' + rect(0, 0, +F.w, +F.h, 'pch') + rect(0, 0, +F.w, +F.h, 'pl') + '</g>');
    var ppos = [];
    (F.s || []).forEach(function (e) { if (Array.isArray(e) && e[0] === 'p' && ok(e[1], e[2])) ppos.push(S(e[1], e[2])); });
    function atPlayer(p) { for (var i = 0; i < ppos.length; i++) if (Math.hypot(ppos[i][0] - p[0], ppos[i][1] - p[1]) < 4) return true; return false; }
    var DIR = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0], ne: [.75, -.75], nw: [-.75, -.75], se: [.75, .75], sw: [-.75, .75] };
    function move(kind, e) {   // ['pass'|'run'|'drib'|'shot', x1, y1, x2, y2, label?, bend?, colour?]
      var A = S(e[1], e[2]), B = S(e[3], e[4]), L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < 4) return;
      var bend = num(e[6]) ? e[6] * s : 0, ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L, C = [(A[0] + B[0]) / 2 + uy * bend, (A[1] + B[1]) / 2 - ux * bend];
      if (atPlayer(B)) { var tx = B[0] - C[0], ty = B[1] - C[1], tL = Math.hypot(tx, ty) || 1; B = [B[0] - tx / tL * 11, B[1] - ty / tL * 11]; }
      if (atPlayer(A)) { var sx = C[0] - A[0], sy = C[1] - A[1], sL = Math.hypot(sx, sy) || 1; A = [A[0] + sx / sL * 10, A[1] + sy / sL * 10]; }
      function at(t) { var u = 1 - t; return [u * u * A[0] + 2 * u * t * C[0] + t * t * B[0], u * u * A[1] + 2 * u * t * C[1] + t * t * B[1]]; }
      var hx = B[0] - C[0], hy = B[1] - C[1], hL = Math.hypot(hx, hy) || 1, hs = kind === 'shot' ? 12 : 10, E = [B[0] - hx / hL * (hs - 3), B[1] - hy / hL * (hs - 3)], d = '';
      if (kind === 'drib') {
        var N = 80, pts = [], acc = 0, prev = A, tot = 0;
        for (var i = 1; i <= N; i++) { var q = at(i / N); tot += Math.hypot(q[0] - prev[0], q[1] - prev[1]); prev = q; }
        prev = A; d = 'M' + n(A[0]) + ' ' + n(A[1]);
        for (i = 1; i <= N; i++) {
          var p = at(i / N), p2 = at(Math.min(1, i / N + 0.01)), dx = p2[0] - p[0], dy = p2[1] - p[1], dl = Math.hypot(dx, dy) || 1; acc += Math.hypot(p[0] - prev[0], p[1] - prev[1]); prev = p;
          if (acc > tot - hs - 2) break;
          var w = Math.sin(acc / 9 * 2 * Math.PI) * 3.2 * Math.min(1, acc / 6); d += 'L' + n(p[0] - dy / dl * w) + ' ' + n(p[1] + dx / dl * w);
        }
        d += 'L' + n(E[0]) + ' ' + n(E[1]);
      } else d = 'M' + n(A[0]) + ' ' + n(A[1]) + (bend ? 'Q' + n(C[0]) + ' ' + n(C[1]) + ' ' : 'L') + n(E[0]) + ' ' + n(E[1]);
      var c = fkCol(e[7], kind === 'shot' ? 4 : -1), cc = c < 0 ? 'ck' : 'c' + c;
      under.push('<g class="' + cc + '"><path class="mv' + (kind === 'run' ? ' d' : '') + (kind === 'shot' ? ' sh' : '') + '" d="' + d + '"/>' + arrowHead(C[0], C[1], B[0], B[1], hs, 'hd') + '</g>');
      if (e[5] != null && e[5] !== '') { var m = at(0.5), ml = Math.hypot(hx, hy) ? [B[0] - A[0], B[1] - A[1]] : [ux, uy], mL = Math.hypot(ml[0], ml[1]) || 1, vx = ml[0] / mL, vy = ml[1] / mL; late.push(txt(m[0] - vy * 12, m[1] + vx * 12 + 4.5, e[5], c < 0 ? 'tl' : 'tl cl c' + c, 'middle', ' font-size="12.5"')); }
    }
    (F.s || []).forEach(function (e) {
      if (!Array.isArray(e)) return; var k = e[0];
      try {
        if (k === 'p' && ok(e[1], e[2])) {   // ['p', x, y, team 'a'|'b'|'n'|'c'|0–4?, inside text (number, 'GK')?, name label?, label dir?]
          var p = S(e[1], e[2]), c = fkCol(e[3], 1), lb = e[4] == null ? '' : String(e[4]);
          over.push('<circle cx="' + n(p[0]) + '" cy="' + n(p[1]) + '" r="8.5" class="pd f' + c + '"/>');
          if (lb) late.push(txt(p[0], p[1] + (lb.length > 2 ? 3.3 : 3.9), lb, 'pn', 'middle', ' font-size="' + (lb.length > 2 ? 8.5 : 10.5) + '"'));
          if (e[5] != null && e[5] !== '') { var dd = DIR[e[6]] || DIR.s; late.push(txt(p[0] + dd[0] * 13, p[1] + dd[1] * (dd[1] > 0 ? 15 : 13) + 4.5 - (dd[1] > 0 ? 0.5 : 0) , e[5], 'tl', dd[0] > 0.1 ? 'start' : dd[0] < -0.1 ? 'end' : 'middle', ' font-size="12"')); }
        } else if (k === 'ball' && ok(e[1], e[2])) { var b = S(e[1], e[2]); over.push('<circle cx="' + n(b[0]) + '" cy="' + n(b[1]) + '" r="4" class="bl"/>'); }
        else if ((k === 'pass' || k === 'run' || k === 'drib' || k === 'shot') && ok(e[1], e[2], e[3], e[4])) move(k, e);
        else if (k === 'cone' && ok(e[1], e[2])) { var q = S(e[1], e[2]); under.push('<path class="cn" d="M' + n(q[0]) + ' ' + n(q[1] - 6) + 'L' + n(q[0] + 5) + ' ' + n(q[1] + 4) + 'L' + n(q[0] - 5) + ' ' + n(q[1] + 4) + 'Z"/>'); }
        else if (k === 'goal' && ok(e[1], e[2])) {   // ['goal', x, y, 'e'|'w'|'n'|'s' (side the net is on), width m (default 2)]
          var gw2 = num(e[4]) && e[4] > 0 ? e[4] / 2 : 1, gd = Math.max(0.5, gw2 * 0.5), dv = { e: [1, 0], w: [-1, 0], n: [0, 1], s: [0, -1] }[e[3]] || [1, 0], pp = [-dv[1], dv[0]];
          under.push('<path class="gl" d="' + path([[e[1] + pp[0] * gw2, e[2] + pp[1] * gw2], [e[1] + pp[0] * gw2 + dv[0] * gd, e[2] + pp[1] * gw2 + dv[1] * gd], [e[1] - pp[0] * gw2 + dv[0] * gd, e[2] - pp[1] * gw2 + dv[1] * gd], [e[1] - pp[0] * gw2, e[2] - pp[1] * gw2]]) + '"/>');
        } else if (k === 'zone' && ok(e[1], e[2], e[3], e[4])) {   // ['zone', x, y, w, h, colour?, label?] (x, y) = lower-left in pitch metres
          var zc = fkCol(e[5], 2); o.push(rect(e[1], e[2], e[1] + e[3], e[2] + e[4], 'zn f' + zc + ' c' + zc, ' rx="3"'));
          if (e[6] != null && e[6] !== '') { var zm = S(e[1] + e[3] / 2, e[2] + e[4] / 2); late.push(txt(zm[0], zm[1] + 4.5, e[6], 'tl', 'middle', ' font-size="12.5"')); }
        } else if (k === 'area' && Array.isArray(e[1]) && e[1].length >= 3) {   // ['area', [[x,y],…], colour?, label?, [lx, ly]?]
          var aq = e[1].filter(function (r) { return r && ok(r[0], r[1]); }), ac = fkCol(e[2], 2);
          if (aq.length >= 3) { o.push('<path class="zn f' + ac + ' c' + ac + '" d="' + path(aq) + 'Z"/>');
            if (e[3] != null && e[3] !== '') { var lx = 0, ly = 0; aq.forEach(function (r) { lx += r[0]; ly += r[1]; }); lx /= aq.length; ly /= aq.length; if (Array.isArray(e[4]) && ok(e[4][0], e[4][1])) { lx = e[4][0]; ly = e[4][1]; } var am = S(lx, ly); late.push(txt(am[0], am[1] + 4.5, e[3], 'tl', 'middle', ' font-size="12.5"')); } }
        } else if (k === 'sp' && ok(e[1], e[2], e[3])) {   // ['sp', x, y, r, label?]: dashed circle = a space
          var sp = S(e[1], e[2]); o.push('<circle cx="' + n(sp[0]) + '" cy="' + n(sp[1]) + '" r="' + n(e[3] * s) + '" class="zn f2 c2"/>');
          if (e[4] != null && e[4] !== '') late.push(txt(sp[0], sp[1] + 4.5, e[4], 'tl', 'middle', ' font-size="12.5"'));
        } else if (k === 'line' && ok(e[1], e[2], e[3], e[4])) { var lc = fkCol(e[6], -1); under.push('<path class="s' + (e[5] ? ' d' : '') + (lc < 0 ? '' : ' c' + lc) + '" d="' + path([[e[1], e[2]], [e[3], e[4]]]) + '"/>'); }
        else if (k === 'tx' && ok(e[1], e[2]) && e[3] != null) { var t1 = S(e[1], e[2]); late.push(txt(t1[0], t1[1] + 4, e[3], 't', e[4] === 's' ? 'start' : e[4] === 'e' ? 'end' : 'middle')); }
        else if (k === 'lab' && ok(e[1], e[2]) && e[3] != null) { var t2 = S(e[1], e[2]); late.push(txt(t2[0], t2[1] + 4.5, e[3], 'tl', 'middle')); }
      } catch (er) {}
    });
    return svg(W, H, o.join('') + under.join('') + over.join('') + late.join(''), '축구장');
  }
  /* stick figure for k:'shape' — ['body', x, y, h, pose, colour?, flip?]: (x, y) = the ground point under the figure, h = standing height in shape units; side views face right (flip 1 = face left).
     joints (unit height): head, neck, hip, knee1, foot1, knee2, foot2, elbow1, hand1, elbow2, hand2 (1 = near limbs, 2 = far limbs drawn lighter; front views: 1 = figure's left = screen right) */
  var FK_BODY = {
    stand: [0, .92, 0, .84, 0, .52, .02, .28, .03, 0, -.01, .28, -.02, 0, .03, .67, .04, .51, -.03, .67, -.05, .51],
    run: [.07, .92, .05, .84, 0, .53, .16, .41, .11, .2, -.05, .3, -.17, .09, -.08, .69, -.03, .58, .12, .69, .18, .79],
    sprint: [.27, .74, .2, .68, -.05, .44, .15, .43, .1, .21, -.17, .23, -.31, .03, .03, .66, -.02, .53, .33, .56, .4, .68],
    lean: [-.06, .91, -.04, .83, .02, .52, .15, .3, .3, .04, -.02, .28, -.08, .05, .05, .68, .12, .62, -.1, .7, -.16, .63],
    squat: [.1, .68, .05, .6, -.14, .3, .12, .28, .05, 0, .1, .27, .03, 0, .18, .56, .3, .56, .16, .55, .28, .55],
    land: [.1, .75, .06, .68, -.1, .38, .1, .26, .02, 0, .08, .25, 0, 0, .16, .58, .26, .54, .14, .57, .24, .53],
    lunge: [.06, .78, .06, .7, .06, .38, .3, .26, .3, 0, -.1, .14, -.36, .03, .1, .55, .08, .42, .02, .55, .04, .42],
    jump: [0, 1, 0, .92, 0, .6, .08, .38, .02, .16, .02, .38, -.04, .14, .07, 1.08, .1, 1.24, -.04, 1.08, -.03, 1.24],
    balance: [0, .92, 0, .84, 0, .52, .22, .46, .2, .2, 0, .28, 0, 0, .12, .74, .24, .76, -.12, .74, -.24, .76],
    kick: [-.08, .91, -.06, .83, -.02, .52, .16, .36, .36, .3, 0, .28, -.02, 0, -.16, .72, -.28, .72, .08, .74, .18, .78],
    plank: [.37, .2, .28, .18, -.04, .12, -.28, .06, -.5, 0, -.28, .06, -.5, 0, .27, 0, .42, 0, .27, 0, .42, 0],
    front: [0, .92, 0, .84, 0, .52, .06, .28, .06, 0, -.06, .28, -.06, 0, .12, .67, .14, .51, -.12, .67, -.14, .51],
    bowleg: [0, .92, 0, .84, 0, .52, .11, .28, .035, 0, -.11, .28, -.035, 0, .12, .67, .14, .51, -.12, .67, -.14, .51],
    knock: [0, .92, 0, .84, 0, .52, .02, .28, .1, 0, -.02, .28, -.1, 0, .12, .67, .14, .51, -.12, .67, -.14, .51],
    valgus: [0, .82, 0, .74, 0, .42, .03, .24, .1, 0, -.03, .24, -.1, 0, .13, .6, .13, .47, -.13, .6, -.13, .47],
    fsquat: [0, .82, 0, .74, 0, .42, .13, .24, .1, 0, -.13, .24, -.1, 0, .13, .6, .13, .47, -.13, .6, -.13, .47]
  }, FK_FRONT = { front: 1, bowleg: 1, knock: 1, valgus: 1, fsquat: 1 };
  function fkBody(x0, y0, H, pose, c, flip) {
    var J = FK_BODY[pose] || FK_BODY.stand, fr = !!FK_FRONT[pose], f = flip ? -1 : 1, sw = Math.max(1.8, Math.min(4, H * 0.03));
    function P(i, dx) { return [x0 + f * (J[2 * i] + (dx || 0)) * H, y0 - J[2 * i + 1] * H]; }
    function pl(a) { return a.map(function (q, k) { return (k ? 'L' : 'M') + n(q[0]) + ' ' + n(q[1]); }).join(''); }
    var near, far;
    if (fr) { near = pl([P(2, .06), P(3), P(4)]) + pl([P(2, -.06), P(5), P(6)]) + pl([P(2, -.06), P(2, .06)]) + pl([P(1), P(2)]) + pl([P(1, -.1), P(1, .1)]) + pl([P(1, .1), P(7), P(8)]) + pl([P(1, -.1), P(9), P(10)]); far = ''; }
    else { far = pl([P(1), P(9), P(10)]) + pl([P(2), P(5), P(6)]); near = pl([P(2), P(3), P(4)]) + pl([P(1), P(2)]) + pl([P(1), P(7), P(8)]); }
    var hd = P(0), cc = c == null || c === '' ? 'ck' : 'c' + (Math.abs(c | 0) % 5);
    return '<g class="' + cc + '">' + (far ? '<path class="bd" style="stroke-width:' + n(sw) + ';stroke-opacity:.42" d="' + far + '"/>' : '') + '<path class="bd" style="stroke-width:' + n(sw) + '" d="' + near + '"/><circle class="bdh" cx="' + n(hd[0]) + '" cy="' + n(hd[1]) + '" r="' + n(H * 0.075) + '" style="stroke-width:' + n(sw * 0.8) + '"/></g>';
  }
  K.pitch = fkPitch;
  /* 표(도표): {k:'tbl', h:[머리글…], r:[[칸…]…], w:[열 너비 비율]?} — 칸 글자는 수식($…$) 그대로 (mathTx 가 있으면 그것으로) */
  K.tbl = function (F) {
    if (!Array.isArray(F.r) || !F.r.length) return '';
    var T = typeof mathTx === 'function' ? mathTx : esc, cols = Math.max((F.h || []).length, F.r.reduce(function (m, r) { return Math.max(m, r.length); }, 0));
    var cg = Array.isArray(F.w) ? '<colgroup>' + F.w.map(function (x) { return '<col style="width:' + (+x) + '%">'; }).join('') + '</colgroup>' : '';
    var row = function (r, tag) { var o = ''; for (var i = 0; i < cols; i++) o += '<' + tag + '>' + T(r[i] == null ? '' : String(r[i])) + '</' + tag + '>'; return '<tr>' + o + '</tr>'; };
    return '<div class="mtbl-w"><table class="mtbl">' + cg + (F.h ? '<thead>' + row(F.h, 'th') + '</thead>' : '') + '<tbody>' + F.r.map(function (r) { return row(r, 'td'); }).join('') + '</tbody></table></div>';
  };
  function mathFig(F) {
    if (!F || typeof F !== 'object' || !K[F.k]) return '';
    css();
    var s = ''; try { s = K[F.k](F); } catch (e) { s = ''; }
    if (!s) return '';
    return '<figure class="mfig">' + s + (F.cap ? '<figcaption class="math-txt">' + radH(F.cap) + '</figcaption>' : '') + '</figure>';
  }
  mathFig.add = function (k, f) { K[k] = f; };   // 다른 파일(arts.js)이 그림 종류를 더한다
  mathFig.CSS = CSS; mathFig.compile = compile; mathFig.tx = radH; mathFig.fixRad = fixRad; mathFig.radParse = radParse;
  /* 그림 속 √ 글자에 근호(꺾쇠+윗줄)를 그린다: 그림이 화면에 들어오거나 보이게 될 때마다(탭·펼치기·창 크기), 웹 글꼴이 다 받아지면 다시 */
  if (typeof document !== 'undefined' && typeof MutationObserver !== 'undefined') {
    var radQ = 0, radRun2 = function (force) { radQ = 0; try { fixRad(document, force); } catch (e) {} };
    var radSoon = function () { if (!radQ) radQ = (window.requestAnimationFrame || setTimeout)(function () { radRun2(false); }); };
    var radStart = function () {
      new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) if (ms[i].addedNodes.length || ms[i].type === 'attributes') { radSoon(); return; } })
        .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'open', 'style'] });
      ['click', 'toggle', 'resize', 'pageshow'].forEach(function (ev) { window.addEventListener(ev, function () { setTimeout(radSoon, 60); }, true); });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { radRun2(true); });
      radSoon();
    };
    if (document.body) radStart(); else document.addEventListener('DOMContentLoaded', radStart);
  }
  return mathFig;
})();