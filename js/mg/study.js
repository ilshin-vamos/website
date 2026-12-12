/* 매일공부 — 영어 학습 화면 (공부·시험) + 누르면 뜻·발음
   의존: aw.js의 esc */
const Study = (() => {
  let DICT = { tok: {}, mwe: {} };
  const TRX = /[A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*/g;
  async function loadDict(extra) {
    if (!DICT.loaded) { DICT = await dataJson('/data/en/dict.json?v=8', { cache: 'force-cache' }); DICT.loaded = true; }
    if (extra === 'toeic' && !DICT.toeic) {   // 토익 대비 리딩에만 나오는 낱말·숙어 (content/en/build.py → dict_toeic.json)
      const x = await dataJson('/data/en/dict_toeic.json?v=3', { cache: 'force-cache' });
      Object.assign(DICT.tok, x.tok); Object.assign(DICT.mwe, x.mwe); DICT.toeic = true;
    }
  }
  function seg(text) {
    text = String(text); const ts = []; let m; TRX.lastIndex = 0;
    while ((m = TRX.exec(text))) { const low = m[0].toLowerCase().replace(/’/g, "'"); const e = DICT.tok[low]; ts.push({ s: m.index, e: m.index + m[0].length, low, lem: e ? e.l : low }); }
    let out = '', pos = 0, i = 0;
    while (i < ts.length) {
      let hit = 0, key = '';
      for (let L = Math.min(5, ts.length - i); L >= 2 && !hit; L--) {
        let ok = true;
        for (let k = i; k < i + L - 1; k++) if (!/^\s+$/.test(text.slice(ts[k].e, ts[k + 1].s))) { ok = false; break; }
        if (!ok) continue;
        for (let mask = 0; mask < (1 << L); mask++) {
          const ws = []; for (let k = 0; k < L; k++) { const t = ts[i + k]; ws.push(mask >> k & 1 ? t.lem : t.low); }
          const kk = ws.join(' '); if (DICT.mwe[kk]) { hit = L; key = kk; break; }
        }
      }
      if (hit) { const a = ts[i].s, z = ts[i + hit - 1].e; out += esc(text.slice(pos, a)) + `<span class="w mw" data-m="${esc(key)}">${esc(text.slice(a, z))}</span>`; pos = z; i += hit; continue; }
      const t = ts[i]; out += esc(text.slice(pos, t.s)); const sf = text.slice(t.s, t.e), en = DICT.tok[t.low], c = en ? ctxOf(text, ts, i, en) : '';
      out += en ? `<span class="w" data-t="${esc(t.low)}"${c ? ` data-c="${c}"` : ''}>${esc(sf)}</span>` : esc(sf); pos = t.e; i++;
    }
    return out + esc(text.slice(pos));
  }

  /* 문장 속 쓰임 고르기: 과거형·과거분사(vp 과거, vn ~된, va 형용사, nn 명사)와 -ing(ip ~하고 있는, ig ~하는 것)
     앞 낱말(부사는 건너뜀, 쉼표·마침표를 넘지 않음)을 보고 고른다 */
  const W = a => new Set(a.split(' '));
  const SKIP = W("not never already just ever also often always still finally recently really once all both");
  const HAVE = W("have has had having haven't hasn't hadn't i've you've we've they've i'd you'd he'd she'd we'd they'd who've");
  const BE = W("am is are was were be been being isn't aren't wasn't weren't i'm you're we're they're he's she's it's that's what's there's who's here's");
  const LINK = W("get gets got gotten getting become becomes became becoming feel feels felt seem seems seemed look looks looked remain remains remained stay stays stayed appear appears appeared");
  const DETN = W("a an the my your his her its our their this that");
  const DETA = W("a an the my your his her its our their these those some many very so too more most less well newly highly much");
  const LEFTN = W("turn turned turns turning on to the your my his her our their");
  const PREP = W("in on at from with into for during after before as of under over through across");
  const PRON = W("i you he she it we they who which that what there here when where and or but then also and");
  const MODAL = W("can could will would shall should may might must does do did");
  function laterVerb(text, ts, j) {
    for (let k = j; k < ts.length; k++) {
      if (/[.,;:!?]/.test(text.slice(ts[k - 1].e, ts[k].s))) return false;
      const w = ts[k].low, e = DICT.tok[w];
      if (BE.has(w) || HAVE.has(w) || MODAL.has(w)) return true;
      if (e && (e.vp || (/-s 모양/.test(e.n || '') && /다$/.test((e.bk || '').split(' / ')[0].split(', ')[0])))) return true;
    }
    return false;
  }
  function prevTok(text, ts, i) {
    for (let k = i - 1; k >= 0; k--) {
      if (/[.,;:!?"“”()]/.test(text.slice(ts[k].e, ts[k + 1].s))) return '';
      if (!SKIP.has(ts[k].low)) return ts[k].low;
    }
    return '';
  }
  function nextTok(text, ts, i) {
    for (let k = i + 1; k < ts.length; k++) {
      if (/[.,;:!?"“”()]/.test(text.slice(ts[k - 1].e, ts[k].s))) return '';
      if (!SKIP.has(ts[k].low) && !/^(n't|not)$/.test(ts[k].low)) return ts[k].low;
    }
    return '';
  }
  function ctxOf(text, ts, i, en) {
    if (HAVE.has(ts[i].low) && !/'/.test(ts[i].low) && ts[i].low !== 'having') {   // have·has·had + 과거분사 = 완료
      const n2 = DICT.tok[nextTok(text, ts, i)];
      if (n2 && (n2.vn || n2.vh || n2.vp) && n2.b && n2.b !== 'have') return ts[i].low === 'had' ? 'xp' : 'x';
    }
    if (!(en.vp || en.vn || en.va || en.nn || en.ip)) return '';
    const p = prevTok(text, ts, i), nx = ts[i + 1] && !/[.,;:!?]/.test(text.slice(ts[i].e, ts[i + 1].s)) ? ts[i + 1].low : '';
    const isBe = BE.has(p) || LINK.has(p), isHave = HAVE.has(p) || /'ve$/.test(p);
    if (en.ip) return isBe ? 'i' : 'g';
    if (!p && !nx && en.va) return 'a';   // 단어장에 낱말 하나만 있을 때 (surprised: 놀란)
    if (!en.vp) for (let k = i - 1, n = 0; k >= 0 && n < 3; k--, n++) {   // Have you seen …? / Never have I seen … / Had I known …
      if (/[.,;:!?]/.test(text.slice(ts[k].e, ts[k + 1].s))) break;
      if (HAVE.has(ts[k].low)) return 'h';
    }
    if (en.nn && (DETN.has(p) || (en.l === 'leave' && LEFTN.has(p)))) return 'n';
    if (isHave) return 'h';
    if (isBe || DETA.has(p) || /'s$/.test(p)) return en.va && en.vn ? 'av' : en.va ? 'a' : en.vn ? 'v' : 'p';
    if (nx === 'by' && en.vn) return 'v';
    // 명사 + 과거분사 + 전치사 … + 뒤에 진짜 동사: 'The data collected from the survey shows …' → ~된
    if (en.vn && en.vp && PREP.has(nx) && p && !PRON.has(p) && laterVerb(text, ts, i + 2)) return 'v';
    if (!en.vp) return en.vn ? 'v' : en.va ? 'a' : 'p';
    return 'p';
  }
  /* 이 모양이 가진 뜻을 모두 보여 주고, 이 문장에서의 뜻만 색으로 표시 → [[이름표, 뜻, 이 문장?], …] */
  function senses(e, c) {
    if (!c) return null;
    const L = [], add = (t, k, on) => { if (!k) return; const d = L.find(x => x[1] === k); if (d) { d[0] += '·' + t; d[2] = d[2] || on; } else L.push([t, k, on]); };
    if (c === 'x' || c === 'xp') { add('가지다', e.ko, false); add(c === 'x' ? '완료' : '과거완료', ctxPick(e, c)[0], true); return L; }
    if (e.ip) { add('진행', e.ip, c === 'i'); add('~하는 것', e.ig, c === 'g'); return L; }
    add(c === 'h' ? '완료' : '과거', e.vp || (c === 'h' ? e.vh : ''), c === 'p' || c === 'h');
    add('~된', e.vn, c === 'v' || c === 'av'); add('형용사', e.va, c === 'a' || c === 'av'); add('명사', e.nn, c === 'n');
    return L.length > 1 ? L : null;
  }
  function ctxPick(e, c) {   // → [뜻, 설명]
    const b = e.b && e.bk ? `${e.b}(${e.bk.split(' / ')[0].split(', ')[0]})` : (e.b || '');
    switch (c) {
      case 'x': return ['(완료를 만드는 말) ~했다, ~해 왔다, ~한 적이 있다', 'have·has + 과거분사 = 현재완료 — 여기서 have는 "가지다"가 아니에요'];
      case 'xp': return ['(과거완료를 만드는 말) 그때 이미 ~했었다', 'had + 과거분사 = 과거완료 — 여기서 had는 "가졌다"가 아니에요'];
      case 'p': return [e.vp || e.ko, b ? `${b}의 과거형 — 지난 일 (~했다)` : e.n];
      case 'h': return [e.vp || e.vh || e.ko, `${b}의 과거분사 — have + 과거분사 (완료: ~했다, ~해 왔다)`];
      case 'v': return [e.vn, `${b}의 과거분사 — ~된, ~받은 (be + 과거분사는 수동: ~되다)`];
      case 'a': return [e.va, e.bk ? `${b}에서 온 형용사 — 상태·감정을 나타내요` : '형용사'];
      case 'av': return [e.vn.includes(e.va) ? e.vn : e.va.includes(e.vn) ? e.va : `${e.va} / ${e.vn}`, `${b}의 과거분사 — 형용사(상태)로도, 수동(~되다)으로도 써요`];
      case 'n': return [e.nn, '명사로 쓰였어요'];
      case 'i': return [e.ip, `${b}의 -ing 모양 — be + -ing (진행: ~하고 있다)`];
      case 'g': return [`${e.ig} / ${e.ig.split(', ').map(x => x.replace(/ 것$/, '')).join(', ')}`, `${b}의 -ing 모양 — ~하는 것(동명사) 또는 ~하는(꾸며 주는 말)`];
    }
    return [e.ko, e.n || ''];
  }

  /* 발음: 영어 음성만 쓴다 (한국어 음성으로 읽지 않는다). 출시 전에는 미리 만든 음성 파일로 바꾼다. */
  let VOICE = null, READY = false;
  function pickVoice() {
    try { const vs = speechSynthesis.getVoices(); if (vs.length) READY = true;
      const en = vs.filter(v => /^en[-_]/i.test(v.lang));
      VOICE = en.find(v => /en[-_]US/i.test(v.lang) && /natural|google|samantha|aria|jenny|guy/i.test(v.name)) || en.find(v => /en[-_]US/i.test(v.lang)) || en[0] || null;
    } catch (e) {}
  }
  try { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; } catch (e) {}
  function speak(t, tries = 0) {
    try {
      if (!READY || !VOICE) pickVoice();
      if (!READY && tries < 10) { setTimeout(() => speak(t, tries + 1), 100); return; }
      if (!VOICE) { noVoice(); return; }
      PL.stop(); speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = VOICE.lang; u.voice = VOICE; u.rate = .85; speechSynthesis.speak(u);
    } catch (e) {}
  }
  /* 문장·문단 듣기 막대: 멈춤 → 그 자리부터 이어 듣기, 처음부터 다시 듣기, 닫기.
     문장 단위로 나눠 읽고(문단), 읽는 중인 낱말 위치(onboundary)를 기억해 멈춘 낱말부터 이어 읽는다.
     낱말 위치를 알려 주지 않는 기기(일부 안드로이드)는 멈춘 문장의 처음부터 이어 읽는다. */
  const PL = (() => {
    let parts = [], i = 0, at = 0, on = false, paused = false, gen = 0;
    const bar = () => { let b = document.getElementById('plbar'); if (!b) { b = document.createElement('div'); b.id = 'plbar'; (document.getElementById('mg')||document.body).appendChild(b); } return b; };
    const draw = () => {
      const b = bar(); (document.getElementById('mg')||document.body).classList.toggle('plon', on); if (!on) { b.style.display = 'none'; return; }
      b.innerHTML = `<span class="pl-st">${paused ? '⏸ 멈춤' : '🔊 듣는 중'}${parts.length > 1 ? ` <small>${i + 1}/${parts.length}</small>` : ''}</span>`
        + (paused ? '<button data-pl="go" class="pl-main">▶ 이어 듣기</button>' : '<button data-pl="pause" class="pl-main">⏸ 멈춤</button>')
        + '<button data-pl="restart">⟲ 처음부터</button><button data-pl="close" class="pl-x" aria-label="닫기">✕</button>';
      b.style.display = 'flex';
    };
    function run() {
      const g = ++gen; speechSynthesis.cancel();
      if (i >= parts.length) { on = false; paused = false; draw(); return; }
      if (at > 0) at = parts[i].lastIndexOf(' ', at - 1) + 1;   // 낱말 중간이 아니라 그 낱말 처음부터
      const txt = parts[i].slice(at), base = at, u = new SpeechSynthesisUtterance(txt);
      u.lang = VOICE.lang; u.voice = VOICE; u.rate = .85;
      u.onboundary = e => { if (g === gen && e.name !== 'sentence') at = base + (e.charIndex || 0); };
      u.onend = () => { if (g !== gen || paused) return; i++; at = 0; draw(); run(); };
      speechSynthesis.speak(u); draw();
    }
    return {
      play(t) {
        if (!READY || !VOICE) pickVoice(); if (!VOICE) { noVoice(); return; }
        parts = String(t).match(/[^.!?]+[.!?]+["”’)]*\s*|[^.!?]+$/g) || [String(t)]; parts = parts.map(x => x.trim()).filter(Boolean);
        i = 0; at = 0; on = true; paused = false; run();
      },
      pause() { if (!on) return; paused = true; gen++; speechSynthesis.cancel(); draw(); },
      go() { if (!on) return; paused = false; run(); },
      restart() { if (!parts.length) return; i = 0; at = 0; on = true; paused = false; run(); },
      stop() { if (!on) return; on = false; paused = false; gen++; draw(); },
      close() { this.stop(); try { speechSynthesis.cancel(); } catch (e) {} },
    };
  })();
  const longText = t => (String(t).match(/[A-Za-z]+/g) || []).length >= 4;   // 낱말 4개 이상 = 문장·문단 → 듣기 막대
  function noVoice() {
    const p = document.getElementById('pop');
    if (p && p.style.display === 'block' && !p.querySelector('.nv')) p.insertAdjacentHTML('beforeend', '<div class="nt nv">이 기기에는 영어 음성이 없어서 발음을 들려줄 수 없어요. 크롬이나 휴대폰 브라우저에서 열어 보세요.</div>');
    else if (window.toast) toast('이 기기에는 영어 음성이 없어서 발음을 들려줄 수 없어요.');
  }
  const sayBtn = t => `<button class="say" aria-label="듣기" data-say="${esc(t)}">🔊</button>`;
  /* 단어 창 예문: /data/en/ex/<첫 글자>.json {키: [영어(*표시*), 해석]} — 단어를 누를 때 그 글자 파일만 (content/en/ex) */
  const EXC = {};
  async function exFor(k) {
    k = String(k || '').toLowerCase().trim(); if (!k) return null; const c = /[a-z]/.test(k[0]) ? k[0] : '_';
    try { EXC[c] = EXC[c] || dataJson('/data/en/ex/' + c + '.json?v=1', { cache: 'force-cache' }); return (await EXC[c])[k] || null; } catch (e) { delete EXC[c]; return null; }
  }
  function popEx(p, key) {
    const tok = p.dataset.k = String(key || '');
    exFor(key).then(x => { if (!x || p.dataset.k !== tok || p.style.display !== 'block') return; const plain = x[0].replace(/\*/g, '');
      p.insertAdjacentHTML('beforeend', `<div class="pex"><div class="l">예문</div><div class="e">${esc(x[0]).replace(/\*([^*]+)\*/g, '<b>$1</b>')} <button class="esay" aria-label="예문 듣기" data-say="${esc(plain)}">🔊</button></div><div class="k">${esc(x[1])}</div></div>`); });
  }
  /* 동사 변화형 → 원형: copes → cope (-s 모양), went → go (과거형), running → run (-ing 모양)
     사전에 원형(b)이 있으면 그것을, 없으면 -s·-es·-ies·-ed·-ied·-ing을 떼어 사전에 있는 동사를 찾는다. vb: 동사라고 확실할 때(영어 기출 vocab의 v.) */
  const VERBY = k => /다($|[\s,/(])/.test(k || '') || /(는|있는|한|된|던)($|[\s,/(])/.test(k || '');
  function stemCands(w) {
    const r = [], d = (n, x = '') => r.push(w.slice(0, -n) + x), dbl = n => w.length > n + 2 && w[w.length - n - 1] === w[w.length - n - 2] && d(n + 1);
    if (/ies$/.test(w)) d(3, 'y'); if (/(s|sh|ch|x|z|o)es$/.test(w)) d(2); if (/s$/.test(w) && !/ss$/.test(w)) d(1);
    if (/ied$/.test(w)) d(3, 'y'); if (/ed$/.test(w)) { d(2); d(1); dbl(2); }
    if (/ing$/.test(w)) { d(3); d(3, 'e'); dbl(3); if (/ying$/.test(w)) d(4, 'ie'); }
    return r;
  }
  const BX = { drooping: ['droop', '축 처지다'], grinding: ['grind', '갈다, 빻다'], tamed: ['tame', '길들이다'], frightened: ['frighten', '겁먹게 하다'], embarrassed: ['embarrass', '당황하게 하다'],
    'co-founded': ['co-found', '공동 설립하다'], remade: ['remake', '다시 만들다'], founded: ['found', '설립하다'], boring: ['bore', '지루하게 하다'], bored: ['bore', '지루하게 하다'] };   // 사전에 원형이 없거나 뜻이 다른 것
  function baseInfo(word, vb) {
    const w = String(word || '').toLowerCase().replace(/’/g, "'"); if (!/^[a-z][a-z'-]*$/.test(w)) return null;
    const e = DICT.tok[w]; let b = e && e.b && e.b !== w ? e.b : '', bk = b ? e.bk || (DICT.tok[b] || {}).ko || '' : '';
    let fromN = 0;
    if (!b && BX[w]) [b, bk] = BX[w];
    if (!b && e && e.l && e.l !== w && /ing$/.test(w) && DICT.tok[e.l]) { b = e.l; bk = DICT.tok[e.l].ko || ''; }
    if (!b && e) { const m0 = `${e.n || ''} ${e.ko || ''}`.match(/\b([a-z]+)의 (과거|-e?s 모양|-ing 모양)/); if (m0 && m0[1] !== w) { fromN = 1; b = m0[1]; bk = (BX[b] || [])[1] || (DICT.tok[b] || {}).ko || ''; } }
    if (!b && (vb || (e && VERBY(e.ko)))) for (const c of stemCands(w)) { const ce = DICT.tok[c]; if (c !== w && c.length > 1 && ce && VERBY(ce.ko)) { b = c; bk = ce.ko; break; } }
    const own = e ? e.ko || '' : '', VD = k => /다($|[\s,/()])/.test(k || '');
    if (!b || !(vb || (VD(bk) && (VD(own) || /ing$/.test(w) || fromN)))) return null;   // 명사 복수(levels)·비교급(harder)·형용사(tired)는 빼고, 문장 속에서 동사로 쓰인 낱말만
    const m = e && e.n && e.n.match(/의 (과거형·과거분사|과거형|과거분사|-e?s 모양|-ing 모양)/);
    const m1 = !m && `${e ? e.n || '' : ''} ${own}`.match(/의 (과거형 · 과거분사|과거형|과거분사|과거·과거분사)/);
    const k = m ? m[1].replace('-es', '-s') : m1 ? m1[1].replace(/ · |·/g, '·').replace('과거·', '과거형·') : /ing$/.test(w) ? '-ing 모양' : /ed$/.test(w) ? '과거형·과거분사' : /s$/.test(w) && !/'/.test(w) ? '-s 모양' : '';
    if (!k) return null;
    const tip = { '-s 모양': 'he·she·it이 할 때', '-ing 모양': '~하는 중 / ~하는 것', '과거형': '지난 일', '과거분사': 'have + / be + (~된)', '과거형·과거분사': '지난 일 / ~된' }[k] || '';
    const pc = bk.replace(/\s*\(동사\)\s*/g, ' ').split(/ \/ |, /).map(x => x.trim()).filter(Boolean), vs = pc.filter(VD).slice(0, 2).join(', ') || pc[0] || '';   // 원형 뜻은 동사 뜻(~다)만 두 개까지
    return { b, bk: vs, k, tip };
  }
  function showPop(head, surf, ko, nt, say, sb, sk, sn, vb) {
    let p = document.getElementById('pop');
    if (!p) { p = document.createElement('div'); p.id = 'pop'; (document.getElementById('mg')||document.body).appendChild(p); }
    const bi0 = baseInfo(surf || head, vb); if (bi0 && nt && /^[^—]*의 (과거|-e?s 모양|-ing 모양)[^—]*$/.test(nt)) nt = '';   // 원형 줄과 같은 설명이면 한 번만
    if (bi0 && !sb) { sb = bi0.b; sk = (DICT.tok[bi0.b] || {}).ko || bi0.bk; }
    p.innerHTML = `<div class="row"><span class="hw">${esc(head)}</span>${surf && surf.toLowerCase() !== head.toLowerCase() ? `<span class="sf">(${esc(surf)})</span>` : ''}<button class="sp" data-say="${esc(say)}">🔊 다시 듣기</button><button class="x" data-close="1" aria-label="닫기">✕</button></div>${(bi => bi ? `<div class="bs"><span class="bl">원형</span><b>${esc(bi.b)}</b><button class="bsay" data-say="${esc(bi.b)}" aria-label="원형 듣기">🔊</button><small>${esc(bi.bk)}</small><em>${esc((surf || head).toLowerCase())} = ${esc(bi.b)}의 ${esc(bi.k)}${bi.tip ? ` (${esc(bi.tip)})` : ''}</em></div>` : '')(baseInfo(surf || head, vb))}<div class="ko">${sn ? sn.map(([t, k, on]) => `<div class="sn${on ? ' on' : ''}"><i>${esc(t)}</i><span>${esc(k)}</span>${on ? '<em>이 문장</em>' : ''}</div>`).join('') : esc(ko)}</div>${nt ? `<div class="nt">${esc(nt)}</div>` : ''}${window.onWordPop ? `<button class="star" data-star="${esc(sb || head)}" data-ko="${esc(sk || ko)}">☆ 단어장에 담기${sb && sb.toLowerCase() !== head.toLowerCase() ? ` (${esc(sb)})` : ''}</button>` : ''}`;
    p.style.display = 'block'; speak(say); popEx(p, sb || head);
  }
  document.addEventListener('click', ev => {
    const pl = ev.target.closest('[data-pl]');
    if (pl) { const a = pl.dataset.pl; if (a === 'pause') PL.pause(); else if (a === 'go') PL.go(); else if (a === 'restart') PL.restart(); else PL.close(); return; }
    const el = ev.target.closest('[data-sw],[data-say],[data-t],[data-m],[data-close],[data-star]');
    const p = document.getElementById('pop');
    if (!el) { if (p && !ev.target.closest('#pop')) p.style.display = 'none'; return; }
    if (el.dataset.close) { p.style.display = 'none'; return; }
    if (el.dataset.sw) { const w = el.dataset.sw; const vb = /^v/.test(el.dataset.sp || ''), bi = vb ? baseInfo(w, true) : null; showPop(w, '', el.dataset.sm, '', w, bi ? bi.b : null, bi ? (DICT.tok[bi.b] || {}).ko || bi.bk : null, [[el.dataset.sp || '뜻', el.dataset.sm, false]], vb); return; }   // 스펠링 비슷한 단어: 누르면 뜻·단어장·예문
    if (el.dataset.star) { window.onWordPop && window.onWordPop(el.dataset.star, el.dataset.ko); el.textContent = '★ 단어장에 담았어요'; return; }
    if (el.dataset.say !== undefined && !el.dataset.t && !el.dataset.m) {
      ev.stopPropagation();
      if (p && !el.closest('#pop')) p.style.display = 'none';   // 다른 낱말·문장의 듣기를 누르면 떠 있던 뜻 창은 닫는다
      if (!el.closest('#pop') && longText(el.dataset.say)) PL.play(el.dataset.say); else speak(el.dataset.say);
      return;
    }
    if (el.dataset.m) { const k = el.dataset.m; showPop(k, el.textContent, DICT.mwe[k], '숙어 (여러 낱말이 한 뜻)', el.textContent); return; }
    if (el.dataset.t) { const e = DICT.tok[el.dataset.t], c = el.dataset.c || '', [ko, nt] = ctxPick(e, c); showPop(e.h, el.textContent, ko, nt, el.textContent, e.b, e.bk, senses(e, c)); }
  });

  const pairs = a => `<table class="pairs">${a.map(p => `<tr><td>${seg(p.en)} ${sayBtn(p.en)}</td><td>${esc(p.ko)}</td></tr>`).join('')}</table>`;
  /* 모양이 비슷한 단어: 세트 안 단어 모두에 공통인 글자(뼈대)를 빼고 남는 글자를 주황색으로 */
  function lcsIdx(w, o) {
    const n = w.length, m = o.length, D = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) D[i][j] = w[i] === o[j] ? D[i + 1][j + 1] + 1 : Math.max(D[i + 1][j], D[i][j + 1]);
    const keep = []; let i = 0, j = 0;
    while (i < n && j < m) { if (w[i] === o[j]) { keep.push(i); i++; j++; } else if (D[i + 1][j] >= D[i][j + 1]) i++; else j++; }
    return keep;
  }
  const rev = x => [...x].reverse().join('');
  function simHl(w, core) {   // 뒤에서부터 맞춰야 conceive 의 c 가 뼈대 ceive 쪽에 붙는다
    const keep = new Set(lcsIdx(rev(w), rev(core)).map(k => w.length - 1 - k));
    return [...w].map((c, k) => keep.has(k) ? esc(c) : `<u>${esc(c)}</u>`).join('');
  }
  const simCore = ws => ws.slice(1).reduce((c, w) => lcsIdx(c, w).map(k => c[k]).join(''), ws[0]);
  const simCard = (sets, lead) => `<div class="card simc"><h4>모양이 비슷한 단어 ${sets.length}</h4><p class="lkh">${lead || '이번 Step 단어와 글자 모양이 비슷해서 헷갈리기 쉬운 단어예요.'} <b>주황색</b> 글자가 서로 다른 곳이에요.</p>
${sets.map((t, i) => { const c = simCore(t.w.map(x => x[0])); return `<div class="lkset"><div class="lkn">세트 ${i + 1}</div>${t.w.map(([w, pos, m]) => `<div class="lkw"><div class="lkx lksw" data-sw="${esc(w)}" data-sp="${esc(pos || '')}" data-sm="${esc(m)}">${simHl(w, c)}</div><div class="lkm">${pos ? `<i class="lkp">${esc(pos)}</i>` : ''}${esc(m)}</div>${sayBtn(w)}</div>`).join('')}${t.tip ? `<div class="lkt">💡 ${esc(t.tip)}</div>` : ''}</div>`; }).join('')}</div>`;
  /* 모양이 비슷한 숙어·표현: 낱말 단위로 공통 뼈대를 빼고 남는 낱말을 주황색으로, 예문은 낱말을 누르면 뜻 */
  function psimHl(p, core) {
    const w = p.split(' '); if (!core.length) return esc(p); const keep = new Set(lcsIdx(w, core));
    return w.map((x, k) => keep.has(k) ? esc(x) : `<u>${esc(x)}</u>`).join(' ');
  }
  const psimCore = ps => ps.slice(1).reduce((c, p) => lcsIdx(c, p.split(' ')).map(k => c[k]), ps[0].split(' '));
  const psimCard = sets => `<div class="card simc"><h4>모양이 비슷한 숙어 · 표현 ${sets.length}</h4><p class="lkh">모양이 비슷해서 헷갈리기 쉬운 숙어예요. <b>주황색</b> 낱말이 서로 다른 곳이에요. 예문의 낱말을 누르면 뜻이 나와요.</p>
${sets.map((t, i) => { const c = psimCore(t.w.map(x => x[0])); return `<div class="lkset"><div class="lkn">세트 ${i + 1}</div>${t.w.map(([p, m, e, k]) => `<div class="lkp2"><div class="lkw ph"><div class="lkx" data-say="${esc(p.replace(/~|…/g, ''))}">${psimHl(p, c)}</div><div class="lkm">${esc(m)}</div>${sayBtn(p.replace(/~|…/g, ''))}</div>${e ? `<div class="lkex">${seg(e)} ${sayBtn(e)}<i>${esc(k)}</i></div>` : ''}</div>`).join('')}${t.tip ? `<div class="lkt">💡 ${esc(t.tip)}</div>` : ''}</div>`; }).join('')}</div>`;
  function study(book, s) {
    if (book.kind === 'extra') {
      return `<div class="card"><div class="rule">${esc(s.intro)}</div>${s.units.map(u => `<div class="unit"><span class="pat">${esc(u.pat)}</span><span class="ipa">${esc(u.ipa)}</span><span class="han">${esc(u.han)}</span>
<div class="ws">${u.words.map(w => `<span data-say="${esc(w.en)}">🔊 ${esc(w.en)}<i>${esc(w.ko)}</i></span>`).join('')}</div><div class="tip">${esc(u.tip)}</div></div>`).join('')}</div>`;
    }
    const rd = s.reading ? `<div class="card rdg"><h4>읽기 지문 · ${esc(s.reading.t)}</h4>${s.reading.en.split('\n').map(p => `<p>${seg(p)}</p>`).join('')}<div>${sayBtn(s.reading.en.replace(/\n/g, ' '))} 전체 듣기</div><details><summary>해석 보기</summary>${s.reading.ko.split('\n').map(p => `<p>${esc(p)}</p>`).join('')}</details></div>` : '';
    return rd + `<div class="card"><h4>단어 ${s.words.length}</h4><div class="wgrid">${s.words.map(w => `<div><b>${seg(w.en)} ${sayBtn(w.en)}</b><span>${esc(w.ko)}</span></div>`).join('')}</div></div>
${s.sim && s.sim.length ? simCard(s.sim) : ''}
<div class="card"><h4>숙어 · 표현 ${s.phrases.length}</h4>${pairs(s.phrases)}</div>
${s.psim && s.psim.length ? psimCard(s.psim) : ''}
<div class="card"><h4>문장 ${s.sentences.length}</h4><div class="sents">${s.sentences.map(x => `<div class="sent"><div class="en">${seg(x.en)} ${sayBtn(x.en)}</div><div class="ko">${esc(x.ko)}</div></div>`).join('')}</div></div>
<div class="card"><h4>문법 ${s.grammar.length}</h4>${s.grammar.map((g, i) => `<div class="gp"><b>${i + 1}. ${esc(g.t)}</b><ul class="pts">${g.points.map(x => `<li>${esc(x)}</li>`).join('')}</ul><div class="ex">${g.ex.map(e => `<div>${seg(e.en)} ${sayBtn(e.en)}<i>${esc(e.ko)}</i></div>`).join('')}</div>${typeof ENMore !== 'undefined' ? ENMore.btns(g) : ''}${g.basics.length ? `<div class="basic"><b>기초 다시 보기</b>${g.basics.map(x => `<div><b>· ${esc(x.t)}</b> — ${esc(x.d)}</div>`).join('')}</div>` : ''}</div>`).join('')}</div>`;
  }
  const LVC = { basic: '#2f6fed', mid: '#b26b00', adv: '#7a3cd6' };
  const PH_TAG = { basic: '소리', mid: '같은 소리', adv: '글자 찾기' };
  /* 시험: ans = {문항번호: 고른 보기}, onPick(i, j) */
  function test(book, s, T, lv) {
    return quizBody(s.test, T, lv, { tag: t => book.kind === 'extra' ? PH_TAG[t.lv] : book.levels[t.lv], q: t => t.type === 'reading' ? (([h, ...b]) => `${seg(h)}<div class="rdq">${b.join('\n\n').split('\n').filter(Boolean).map(p => `<p>${seg(p)}</p>`).join('')}</div>`)(t.q.split('\n\n')) : seg(t.q), opt: (o, shown) => shown ? seg(o) + ' ' + sayBtn(o) : esc(o) });
  }
  /* 이미 그려진 화면(자격증 토익 등 HTML로 된 내용)의 영어 낱말·숙어를 누를 수 있게 바꾼다.
     skip: 건너뛸 요소 선택자 (예: 아직 답을 고르지 않은 보기 버튼) */
  function tapify(root, skip) {
    if (!root || !DICT.loaded) return;
    const NO = 'script,style,textarea,input,select,.w,.say,#pop' + (skip ? ',' + skip : '');
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => /[A-Za-z]{2}/.test(n.nodeValue) && !(n.parentElement && n.parentElement.closest(NO)) ? 1 : 2 });
    const nodes = []; let n; while ((n = tw.nextNode())) nodes.push(n);
    for (const t of nodes) {
      const h = seg(t.nodeValue).replace(/<span class="w" data-t="\d+"[^>]*>(\d+)<\/span>/g, '$1').replace(/((?:Mr|Ms|Mrs|Dr)<\/span>\.\s*|(?:Mr|Ms|Mrs|Dr)\.\s*)<span class="w"[^>]*>([A-Z][^<]*)<\/span>/g, '$1$2'); if (h.indexOf('class="w') < 0) continue;   // 숫자(문항 번호 등)와 Ms. Grant 같은 사람 이름은 빼고
      const tp = document.createElement('template'); tp.innerHTML = h; t.replaceWith(tp.content);
    }
  }
  return { loadDict, seg, speak, study, test, tapify, baseInfo, psimCard, simCard, stopAudio: () => PL.close() };
})();
