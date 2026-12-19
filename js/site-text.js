/* 홈페이지 글 — 인트라넷 '홈페이지 관리 › (팀) › 운영 철학 · 운영 내용 …'에서 고친 글을 이 페이지의 같은 자리에 넣는다.
   레이아웃은 이 파일(HTML) 그대로이고, 바뀌는 것은 글자뿐이다. 고친 칸이 없으면 아무것도 하지 않는다.
   칸 찾기 규칙(IXtext.cands)은 인트라넷 js/p-sitetext.js와 똑같아야 한다. 칸마다 원래 글(was)을 같이 저장해 두고,
   이 HTML의 원래 글이 그와 같을 때만 바꿔 넣는다 — 나중에 페이지 모양이 바뀌어도 엉뚱한 자리에 들어가지 않는다.
   글 꾸밈: **굵게** · !!빨간 굵게!! · 줄바꿈 */
(() => {
  const API = 'https://llakpweltuiznbmjbtem.supabase.co/functions/v1/intranet-api';
  const KEY = 'sb_publishable_Xe4qLErIEcyQ2W5NCW_36Q_oNgyH7Xx';
  const SEL = 'h2,h3,h4,p,ul,ol,.ph-eb,.t,section>span,[data-tx]';
  const SKIP = '.join-cta,nav,.ptitle,figure,table,[data-board],[data-jinhak],[data-coaches],.bd,.pv';
  const RED = /D02A33|D8323B|E8343F|color:\s*red/i;
  const T = window.IXtext = {
    cands(root) {
      const out = [], n = {};
      if (!root) return out;
      root.querySelectorAll(SEL).forEach(el => {
        if (el.closest(SKIP)) return;
        if (el.parentElement && el.parentElement.closest('ul,ol,p,h2,h3,h4')) return;
        if (!el.textContent.trim()) return;
        const tag = el.matches('ul,ol') ? 'list' : el.matches('h2') ? 'h2' : el.matches('h3,h4') ? 'h3' : el.matches('p') ? 'p' : el.matches('strong[data-tx]') ? 'name' : el.previousElementSibling && el.previousElementSibling.matches('strong[data-tx]') ? 'val' : 'tag';
        n[tag] = n[tag] || 0; out.push({ el, tag, key: tag + n[tag]++ });
      });
      return out;
    },
    md(node) {   // 화면의 글 → 꾸밈 표시가 들어간 글
      let s = '';
      node.childNodes.forEach(c => {
        if (c.nodeType === 3) s += c.nodeValue.replace(/\s+/g, ' ');
        else if (c.nodeType === 1) {
          const t = c.tagName;
          if (t === 'BR') s += '\n';
          else if (t === 'STRONG' || t === 'B') { const i = T.md(c); s += RED.test(c.getAttribute('style') || '') || c.classList.contains('tx-r') ? `!!${i}!!` : `**${i}**`; }
          else if (t === 'I' && !c.textContent) s += '';
          else s += T.md(c);
        }
      });
      return s.replace(/ *\n */g, '\n').replace(/^\s+|\s+$/g, '');
    },
    val(c) { return c.tag === 'list' ? [...c.el.children].filter(x => x.tagName === 'LI').map(li => T.md(li)) : T.md(c.el); },
    html(v) {   // 꾸밈 표시가 들어간 글 → 화면에 넣을 HTML
      const e = String(v || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
      return e.replace(/!!([^!]+?)!!/g, '<strong class="tx-r">$1</strong>').replace(/\*\*([^*]+?)\*\*/g, '<strong class="tx-b">$1</strong>').replace(/\n/g, '<br>');
    },
    same(a, b) { return JSON.stringify(a) === JSON.stringify(b); },
    put(c, v) {
      if (c.tag === 'list') {
        const tpl = [...c.el.children].find(x => x.tagName === 'LI'); if (!tpl) return;
        c.el.innerHTML = '';
        (Array.isArray(v) ? v : []).filter(x => String(x).trim()).forEach(x => { const li = tpl.cloneNode(false); li.innerHTML = T.html(x); c.el.appendChild(li); });
      } else c.el.innerHTML = T.html(v);
    },
    apply(root, fields) {   // fields: { 칸: { v, was } }
      let n = 0;
      T.cands(root).forEach(c => { const f = fields && fields[c.key]; if (!f || !T.same(T.val(c), f.was)) return; T.put(c, f.v); n++; });
      return n;
    }
  };
  if (window.IX_TEXT_NO_AUTO) return;   // 인트라넷 미리보기에서는 직접 부른다
  if ((document.documentElement.lang || 'ko') !== 'ko') return;   // 외국어 페이지는 미리 번역한 글 그대로
  const page = location.pathname.replace(/^\/+|\/+$/g, '').replace(/\.html$/, '').replace(/\/index$/, '') || 'index';
  const root = document.querySelector('.pbody');
  if (!root) return;
  fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify({ action: 'site.text', page }) })
    .then(r => r.ok ? r.json() : null).then(d => { if (d && d.fields) T.apply(root, d.fields); }).catch(() => {});
})();
