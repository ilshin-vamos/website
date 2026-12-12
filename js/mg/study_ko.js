/* 국어 학습 화면: 핵심 개념 · 읽기 글 · 바르게 써요 · 오늘의 표현 · 낱말, 그리고 시험 */
const KoStudy = (() => {
  let VOICE = null;
  function pickVoice() { try { const vs = speechSynthesis.getVoices(); VOICE = vs.find(v => /^ko[-_]/i.test(v.lang)) || null; } catch (e) {} }
  try { pickVoice(); speechSynthesis.addEventListener('voiceschanged', pickVoice); } catch (e) {}
  // 듣기 버튼: 누르면 🔊 → ⏹ (읽는 중), 다시 누르면 멈춤. 다른 글을 누르거나 화면을 옮기면 앞의 소리는 멈춘다.
  let ON = null;
  const mark = el => { if (ON && ON !== el) { ON.textContent = '🔊'; ON.classList.remove('on'); ON.setAttribute('aria-label', '듣기'); }
    ON = el; if (el) { el.textContent = '⏹'; el.classList.add('on'); el.setAttribute('aria-label', '멈추기'); } };
  function stop() { try { speechSynthesis.cancel(); } catch (e) {} mark(null); }
  function speak(t, el) {
    try {
      if (!VOICE) pickVoice();
      if (!VOICE) { window.toast && toast('이 기기에는 한국어 음성이 없어서 소리를 들려줄 수 없어요.'); return; }
      speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = VOICE.lang; u.voice = VOICE; u.rate = .9;
      u.onend = u.onerror = () => { if (ON === el) mark(null); };
      mark(el || null); speechSynthesis.speak(u);
    } catch (e) {}
  }
  document.addEventListener('click', ev => {
    const el = ev.target.closest('[data-kosay]'); if (!el) return;
    ev.stopPropagation();
    if (ON === el) return stop();
    speak(el.dataset.kosay, el);
  });
  addEventListener('hashchange', stop); addEventListener('pagehide', stop);
  try { new MutationObserver(() => { if (ON && !ON.isConnected) stop(); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}   // 다음 카드로 넘어가 버튼이 사라지면 멈춤
  const say = t => `<button class="say" aria-label="듣기" data-kosay="${esc(t)}">🔊</button>`;
  // r.src: 지은이·발표 연도·출처(중등), 줄 '~' = 연 구분(빈 줄)
  // r.notes: [{q: 글 속 구절, c: 핵심 개념 번호(1부터), n: 설명}] — 공부 화면에서만 점선 밑줄, 누르면 그 줄 아래에 말풍선(시험 화면에서는 밑줄 없음)
  const lineHtml = (l, notes, cs, li) => {
    if (!notes) return esc(l);
    const hits = []; notes.forEach((x, i) => { if (x.l !== li) return; const k = l.indexOf(x.q); if (k >= 0 && !hits.some(h => k < h[1] && h[0] < k + x.q.length)) hits.push([k, k + x.q.length, i]); });
    hits.sort((a, b) => a[0] - b[0]); let o = '', at = 0;
    hits.forEach(([a, b, i]) => { o += esc(l.slice(at, a)) + `<span class="knote" role="button" tabindex="0" data-kn="${i}">${esc(l.slice(a, b))}</span>`; at = b; });
    return o + esc(l.slice(at));
  };
  const readCard = (r, no, cs) => {
    const notes = cs && r.notes && r.notes.length ? r.notes : null;
    const bub = (x, i) => `<div class="kbub" data-kb="${i}" hidden><b>${x.c && cs[x.c - 1] ? `핵심 개념 ${x.c} · ${esc(cs[x.c - 1].t)}` : '핵심 개념'}</b><span>${esc(x.n)}</span></div>`;
    return `<div class="card kread"><h4>읽기 글${no ? ' ' + no : ''}${r.kind ? ` <span class="kkind">${esc(r.kind)}</span>` : ''} · ${esc(r.title)} ${say(r.title + '. ' + r.lines.filter(l => l !== '~').join(' '))}</h4>${r.src ? `<p class="ksrc">${esc(r.src)}</p>` : ''}${notes ? '<p class="knhint">점선 밑줄을 누르면 핵심 개념과 이어지는 설명이 나와요.</p>' : ''}${r.lines.map((l, li) => l === '~' ? '<p class="kgap"></p>' : `<p>${lineHtml(l, notes, cs, li)}</p>${notes ? notes.map((x, i) => x.l === li ? bub(x, i) : '').join('') : ''}`).join('')}</div>`;
  };
  document.addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.classList && ev.target.classList.contains('knote')) { ev.preventDefault(); ev.target.click(); } });
  document.addEventListener('click', ev => {   // 밑줄 구절 → 바로 아래 말풍선 열고 닫기(한 글에서 하나만)
    const b = ev.target.closest && ev.target.closest('.knote'); if (!b) return;
    const card = b.closest('.kread'), i = b.dataset.kn, bub = card.querySelector(`.kbub[data-kb="${i}"]`); if (!bub) return;
    const open = bub.hidden;
    card.querySelectorAll('.kbub').forEach(x => { x.hidden = true; }); card.querySelectorAll('.knote.on').forEach(x => x.classList.remove('on'));
    if (open) { bub.hidden = false; b.classList.add('on'); const p = b.closest('p'), pr = p.getBoundingClientRect(), br = b.getBoundingClientRect(); bub.style.setProperty('--ax', Math.max(14, Math.min(pr.width - 14, br.left - pr.left + br.width / 2)) + 'px'); }
  });
  const word = w => `<div><b>${esc(w.w)} ${say(w.w)}</b><span>${esc(w.m)}</span>${w.hj ? `<em class="khj">${esc(w.hj)} · ${esc(w.hm)}</em>` : ''}${w.ex ? `<i class="kwex">${esc(w.ex)}</i>` : ''}</div>`;
  const XK = { 속담: '속담', 사자성어: '사자성어', 관용: '관용 표현' };
  const exprCard = xs => `<div class="card"><h4>오늘의 표현 ${xs.length}</h4>${xs.map(x => `<div class="kexpr"><span class="kkind">${XK[x.kind]}</span><b>${esc(x.e)} ${say(x.e)}</b><div>${esc(x.m)}</div><i>${esc(x.ex)}</i></div>`).join('')}</div>`;

  function study(book, s) {
    return `${s.unit ? `<p class="hint" style="margin-top:0">교과서 흐름: ${esc(s.unit)}</p>` : ''}
<div class="card"><h4>핵심 개념 ${s.concepts.length}</h4>${s.concepts.map((c, i) => `<div class="gp"><b>${i + 1}. ${esc(c.t)}</b><ul class="pts">${c.points.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
${c.ex.length ? `<div class="kex">${c.ex.map(e => `<span>${esc(e)}</span>`).join('')}</div>` : ''}</div>`).join('')}</div>
${readCard(s.read, s.read2 ? 1 : 0, s.concepts)}${s.read2 ? readCard(s.read2, 2, s.concepts) : ''}
<div class="card"><h4>바르게 써요 ${s.spell.length}</h4>${s.spell.map(m => `<div class="kspell"><div><span class="o">○</span> ${esc(m.ok)}</div><div><span class="x">✕</span> <s>${esc(m.bad)}</s></div><div class="why">${esc(m.why)}</div></div>`).join('')}</div>
${s.expr ? exprCard(s.expr) : ''}
<div class="card"><h4>낱말 ${s.words.length}</h4><div class="kwords${s.words[0] && s.words[0].ex ? ' rich' : ''}">${s.words.map(word).join('')}</div></div>`;
  }
  const LVC = { basic: '#2f6fed', mid: '#b26b00', adv: '#7a3cd6' };
  function test(book, s, T, lv) {
    let shown = false, shown2 = false;
    const before = t => {
      if (t.type === 'read' && !shown) { shown = true; return readCard(s.read, s.read2 ? 1 : 0); }
      if (t.type === 'read2' && !shown2) { shown2 = true; return readCard(s.read2, 2); }
      return '';
    };
    return quizBody(s.test, T, lv, { tag: t => book.levels[t.lv], before });
  }
  return { study, test, speak, stop };
})();
