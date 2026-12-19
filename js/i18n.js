/* 외국어 페이지(/en · /ja · /zh): 자바스크립트가 나중에 그리는 글(게시판 · 진학 결과 · 앱 설치 안내 등)을 사전으로 바꾼다.
   사전: /data/i18n/<언어>.json — 빌드(i18n/build.py)가 만든다. 사전에 없는 글(새로 올린 글 등)은 한국어 그대로 둔다. */
(function () {
  var lang = document.documentElement.lang || 'ko';
  if (lang === 'ko') return;
  var code = lang === 'zh-Hans' ? 'zh' : lang;
  var KO = /[가-힣]/, D = null, R = [], H = {}, HR = [];
  var ATTR = ['placeholder', 'aria-label', 'title', 'alt'];
  function norm(s) { return s.replace(/\s+/g, ' ').trim(); }
  function one(k, depth) {
    if (!KO.test(k)) return k;
    if (Object.prototype.hasOwnProperty.call(D, k)) return D[k];
    for (var i = 0; i < R.length; i++) {
      var m = k.match(R[i][0]); if (!m) continue;
      return R[i][1].replace(/\{(\d+)\}/g, function (_, n) { var g = m[+n + 1] || ''; return depth < 3 ? (one(g, depth + 1) || g) : g; });
    }
    if (depth < 3 && k.indexOf(' · ') > 0) {   // '날짜 · 조회 12' 같은 이어 붙인 글
      var parts = k.split(' · '), out = [], ok = true;
      for (var j = 0; j < parts.length; j++) { var t = one(parts[j], depth + 1); if (t === null) { ok = false; break; } out.push(t); }
      if (ok) return out.join(lang === 'ja' ? '・' : ' · ');
    }
    return null;
  }
  function tr(s) {
    var k = norm(s); if (!k || !KO.test(k)) return null;
    var v = one(k, 0); if (v === null) return null;
    var lead = s.match(/^\s*/)[0], tail = s.match(/\s*$/)[0];
    return lead + v + tail;
  }
  function html(el) {
    var k = norm(el.innerHTML); if (!KO.test(k)) return false;
    if (Object.prototype.hasOwnProperty.call(H, k)) { el.innerHTML = H[k]; return true; }
    for (var i = 0; i < HR.length; i++) { var m = k.match(HR[i][0]); if (m) { el.innerHTML = HR[i][1].replace(/\{(\d+)\}/g, function (_, n) { return m[+n + 1]; }); return true; } }
    return false;
  }
  function walk(root) {
    if (!D || !root) return;
    if (root.nodeType === 3) { if (KO.test(root.nodeValue) && !skip(root.parentNode)) { var v = tr(root.nodeValue); if (v !== null) root.nodeValue = v; } return; }
    if (root.nodeType !== 1 || skip(root)) return;
    root.querySelectorAll && [root].concat([].slice.call(root.querySelectorAll('p,li,small,h3,h4,span'))).forEach(function (el) { if (el.querySelector && el.querySelector('b,strong') && !el.querySelector('p,li,div')) html(el); });
    [root].concat([].slice.call(root.querySelectorAll('*'))).forEach(function (el) {
      ATTR.forEach(function (a) { var x = el.getAttribute && el.getAttribute(a); if (x && KO.test(x)) { var v = tr(x); if (v !== null) el.setAttribute(a, v); } });
    });
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, L = [];
    while ((n = w.nextNode())) if (KO.test(n.nodeValue)) L.push(n);
    L.forEach(function (t) { if (skip(t.parentNode)) return; var v = tr(t.nodeValue); if (v !== null) t.nodeValue = v; });
  }
  function skip(el) { return !el || (el.closest && el.closest('script,style,textarea,[data-no-i18n],.isl')); }
  var busy = false;
  var mo = new MutationObserver(function (ms) {
    if (busy) return; busy = true;
    try { ms.forEach(function (m) { if (m.type === 'characterData') walk(m.target); else m.addedNodes.forEach(walk); }); } finally { busy = false; }
  });
  function start() { walk(document.body); mo.observe(document.body, { childList: true, subtree: true, characterData: true }); }
  window.IXi18n = { tr: function (s) { return D ? (tr(s) || s) : s; } };
  fetch('/data/i18n/' + code + '.json').then(function (r) { return r.json(); }).then(function (j) {
    D = j.d || {}; R = (j.r || []).map(function (x) { return [new RegExp(x[0]), x[1]]; }); H = j.h || {};
    Object.keys(H).forEach(function (k) { if (/\{\d+\}/.test(k)) HR.push([new RegExp('^' + k.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\\?\{(\d+)\\?\}/g, '(.+?)') + '$'), H[k]]); });
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  }).catch(function () { });
})();
