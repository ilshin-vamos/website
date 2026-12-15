/* 영어 · 영역별로 공부하기: 레벨 하나의 공부 화면과 시험 (원본: 풋볼노트, content/area/port.py로 변환)
   🔊 버튼(data-say)은 study.js의 영어 음성으로 읽어요. */
const AreaStudy = (() => {
  const say = t => `<button class="say" aria-label="듣기" data-say="${esc(t)}">🔊</button>`;
  const card = (h, body) => `<div class="card">${h ? `<h4>${h}</h4>` : ''}${body}</div>`;

  const R = {
    words: L => card(`단어 ${L.words.length}`, `<div class="kwords">${L.words.map(w => `<div><b>${esc(w.w)} ${say(w.w)}</b><span><i class="pos">${esc(w.pos)}</i> ${esc(w.m)}</span></div>`).join('')}</div>`),
    sim: L => Study.simCard(L.sets, '철자가 닮아서 헷갈리기 쉬운 단어 묶음이에요.'),   // 학년별 Step 과 같은 카드
    gram: L => L.items.map((it, i) => card('', `<div class="gp"><b>${i + 1}. ${esc(it.t)}</b><p class="arule">${esc(it.rule)}</p>
${it.table && it.table.length ? `<table class="atable">${it.table.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>` : ''}
${(it.ex || []).map(e => `<div class="aex"><div>${esc(e.en)} ${say(e.en)}</div><span>${esc(e.ko)}</span></div>`).join('')}
${it.bad ? `<div class="kspell"><div><span class="x">✕</span> <s>${esc(it.bad.x)}</s></div><div><span class="o">○</span> ${esc(it.bad.o)}</div><div class="why">${esc(it.bad.why)}</div></div>` : ''}</div>`)).join(''),
    sr: L => card('해석 방법', `<p class="arule">${esc(L.summary)}</p><div class="aformula">${esc(L.formula)}</div><ul class="pts">${L.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`) +
      card(`문장 ${L.sentences.length}`, L.sentences.map((s, i) => `<div class="asent"><div class="en">${i + 1}. ${Study.seg(s.chunk).replace(/ \/ /g, ' <i>/</i> ')} ${say(s.en)}</div>
<div class="sv"><span>주어 ${Study.seg(s.s)}</span><span>동사 ${Study.seg(s.v)}</span></div><div class="ko">${esc(s.ko)}</div><div class="why">${esc(s.note)}</div></div>`).join('')),
    idiom: L => card(`숙어 ${L.items.length}`, L.items.map(x => `<div class="asent"><div class="en"><b>${esc(x.en)}</b> ${say(x.en)}</div><div class="ko">${esc(x.ko)}</div>
${x.ex ? `<div class="aex"><div>${esc(x.ex)} ${say(x.ex)}</div><span>${esc(x.ex_ko)}</span></div>` : ''}${x.note ? `<div class="why">${esc(x.note)}</div>` : ''}</div>`).join('')),
    expr: L => card(`표현 ${L.items.length}`, L.items.map(x => `<div class="asent"><div class="en"><b>${esc(x.en)}</b> ${say(x.en)}</div><div class="ko">${esc(x.ko)}</div>${x.note ? `<div class="why">${esc(x.note)}</div>` : ''}</div>`).join('')),
    /* 국어 영역 (🔊는 study_ko.js의 한국어 음성) */
    kvoc: L => card(`어휘 ${L.words.length}`, `<div class="kwords rich">${L.words.map(w => `<div><b>${esc(w.w)} ${ksay(w.w)}</b><span>${w.pos ? `<i class="pos">${esc(w.pos)}</i> ` : ''}${esc(w.m)}</span>${w.hj ? `<em class="khj">${esc(w.hj)}</em>` : ''}${(w.ex || []).map(e => `<i class="kwex">${esc(e)}</i>`).join('')}${rel(w)}</div>`).join('')}</div>`) +
      card(`관용구 ${L.idioms.length}`, L.idioms.map(x => kx('관용구', x)).join('')),
    /* 고전 어휘: 옛말 · 뜻 · 원문 구절(출전) · 풀이 · 덧말 — 원문 구절은 content/koarea/classic 의 원문 말뭉치와 대조한 것 */
    kcl: L => (L.desc ? `<p class="hint" style="margin:14px 2px 0">${esc(L.desc)}</p>` : '') + card(`옛말 ${L.words.length}`, `<div class="kclw">${L.words.map(x => `<div><b>${esc(x.w)}</b><span class="m">${esc(x.m)}</span>${x.ex ? (x.src === '쓰임'
      ? `<div class="kcex use"><i>쓰임</i><p>${esc(x.ex)}</p></div>`
      : `<div class="kcex"><p>${esc(x.ex)}</p>${x.tr ? `<span>${esc(x.tr)}</span>` : ''}<i>${esc(x.src)}</i></div>`) : ''}${x.note ? `<em>${esc(x.note)}</em>` : ''}</div>`).join('')}</div>`),
    /* 문학 작품 핵심 정리: 작품 정보 · 작품 읽기(고전 시가는 어절 밑줄+연마다 현대어 풀이, 그 밖은 구절 밑줄 설명) · 줄거리 · 핵심 구절 · 핵심 정리 */
    kwork: L => {
      AreaStudy._kw = L;
      const gl = L.gl || null, NT = L.notes || [];
      const line = (t, si, li) => {
        if (gl) return t.split(' ').map(w => { const k = gl[w] ? w : w.replace(/[.,!?…]+$/, ''); return gl[k] ? `<span class="kwg" role="button" tabindex="0" data-k="${esc(k)}">${esc(w)}</span>` : esc(w); }).join(' ');
        const hits = NT.map((x, i) => [x, i]).filter(([x]) => x.s === si && x.l === li).map(([x, i]) => [t.indexOf(x.q), t.indexOf(x.q) + x.q.length, i]).filter(h => h[0] >= 0).sort((a, b) => a[0] - b[0]);
        let o = '', at = 0; hits.forEach(([a, b, i]) => { if (a < at) return; o += esc(t.slice(at, a)) + `<span class="kwn ${NT[i].t === '핵심' ? 'key' : ''}" role="button" tabindex="0" data-n="${i}">${esc(t.slice(a, b))}</span>`; at = b; });
        return o + esc(t.slice(at));
      };
      const prose = /소설|수필/.test(L.c);
      const read = L.st.map((S, si) => `<div class="kwst${prose ? ' prose' : ''}">${L.sh && L.sh[si] ? `<h5 class="kwsh">${esc(L.sh[si])}</h5>` : ''}${S.map((t, li) => `<p>${line(t, si, li)}</p>`).join('')}${L.tr ? `<div class="kwtr">${L.tr[si].map(esc).join('<br>')}</div>` : ''}<div class="kwbub" hidden></div></div>`).join('');
      const info = `<dl class="kwinfo">${L.info.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v).replace(/ \| /g, '<br>')}</dd>`).join('')}</dl>`;
      const hint = gl ? '밑줄 친 어절을 누르면 현대어 뜻이 나와요. 연마다 아래에 현대어 풀이가 있어요.' : NT.length ? '점선 밑줄을 누르면 설명이 나와요. 주황 밑줄은 꼭 알아야 할 핵심 구절이에요.' : '';
      return card(`${esc(L.c)} · 작품 정보`, info)
        + (L.plot ? card('줄거리', `<ol class="kwplot">${L.plot.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`) : '')
        + `<div class="card kwread"><h4>${L.info.find(x => x[0] === '읽기') ? '작품 읽기 · ' + esc(L.info.find(x => x[0] === '읽기')[1]) : '작품 읽기'}</h4>${hint ? `<p class="hint" style="margin:-4px 0 10px">${hint}</p>` : ''}${read}</div>`
        + (L.keyq ? card('핵심 구절', L.keyq.map(x => `<div class="kwkq"><b>${esc(x.q)}</b><p>${esc(x.n)}</p></div>`).join('')) : '')
        + (L.points ? card('핵심 정리', `<ul class="pts">${L.points.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`) : '');
    },
    kprov: L => card(`속담 ${L.prov.length}`, L.prov.map(x => kx('속담', x)).join('')) + card(`사자성어 ${L.four.length}`, L.four.map(x => kx('사자성어', x)).join('')),
    knf: L => passage(L, true),
    klit: L => (L.cards ? card(`개념 카드 ${L.cards.length}`, (L.desc ? `<p class="hint" style="margin:0 0 10px">${esc(L.desc)}</p>` : '') + L.cards.map((c, i) => `<div class="gp lcard${c.tip ? ' tip' : ''}"><b>${i}. ${esc(c.t)}</b><p class="lrow"><i>기준</i><span>${esc(c.rule)}</span></p>${c.ex.map(e => `<p class="lrow lex"><i>예</i><span>${esc(e)}</span></p>`).join('')}${c.trap ? `<p class="lrow ltrap"><i>함정</i><span>${esc(c.trap)}</span></p>` : ''}</div>`).join(''))
      : card(`핵심 개념 ${L.concepts.length}`, L.concepts.map((c, i) => `<div class="gp"><b>${i + 1}. ${esc(c.t)}</b><ul class="pts">${c.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>${c.ex && c.ex.length ? `<div class="kex">${c.ex.map(e => `<span>${esc(e)}</span>`).join('')}</div>` : ''}</div>`).join(''))) +
      (L.work ? `<div class="card kread"><h4>작품으로 확인하기 · ${esc(L.work.title)} ${ksay(L.work.title + '. ' + L.work.lines.filter(l => l !== '~').join(' '))}</h4>${L.work.src ? `<p class="ksrc">${esc(L.work.src)}</p>` : ''}${L.work.lines.map(l => l === '~' ? '<p class="kgap"></p>' : `<p>${esc(l)}</p>`).join('')}</div>` : '') +
      (L.apply && L.apply.length ? card(L.cards ? '작품에 개념 적용하기' : '이 작품에 적용하면', `<ul class="pts">${L.apply.map(a => `<li>${esc(a)}</li>`).join('')}</ul>`) : ''),
  };
  /* 과학 영역 (content/scarea/build.py) */
  const figs = L => L.figs && L.figs.length ? card('그림으로 보기', L.figs.map(([f, c]) => `<figure class="sfig"><img src="/img/sci/${f}" alt="${esc(c)}" loading="lazy" decoding="async" onclick="AreaStudy.zoom(this)"><figcaption>${esc(c)} <span>· 눌러서 크게 보기</span></figcaption></figure>`).join('')) : '';
  /* 그림 크게 보기: 화면 가득, 손가락으로 확대·옆으로 밀기 */
  const zoom = img => {
    const d = document.createElement('div');
    d.className = 'figzoom';
    d.innerHTML = `<button class="fzx" aria-label="닫기">✕</button><div class="fzs"><img src="${img.src}" alt="${esc(img.alt)}"></div><p>${esc(img.alt)}</p>`;
    const close = () => { d.remove(); window.removeEventListener('popstate', close); };
    d.querySelector('.fzx').onclick = () => history.back();
    (document.getElementById('mg')||document.body).appendChild(d);
    history.pushState({ fz: 1 }, '');
    window.addEventListener('popstate', close);
  };
  const sterm = L => figs(L) + card(`용어 ${L.terms.length}`, `<div class="sterms">${L.terms.map(([w, m, ex]) => `<div><b>${esc(w)}</b><span>${esc(m)}</span>${ex ? `<i>${esc(ex)}</i>` : ''}</div>`).join('')}</div>`);
  const scard = L => figs(L) + card(L.eq ? `반응식 ${L.cards.length}` : `카드 ${L.cards.length}`, L.cards.map(([h, k, d, f]) => L.eq
    ? `<div class="scd"><div class="seq">${esc(h)}</div><b>${esc(k)}</b>${d ? `<p>${esc(d)}</p>` : ''}</div>`
    : `<div class="scd"><b>${esc(h)}</b><span class="sk">${esc(k)}</span>${d ? `<p>${esc(d)}</p>` : ''}${f ? `<div class="aformula">${esc(f)}</div>` : ''}</div>`).join('')) +
    (L.eq ? card('', `<p class="hint" style="margin:0">계수 맞추는 요령: ① 원자가 가장 많은 물질부터 ② 화살표 양쪽의 원자 개수를 원소별로 세어 같게 ③ 계수 1은 쓰지 않아요.</p>`) : '');
  /* 원소 주기율표: 기호·이름·무리는 여기, 자세한 설명(info)은 레벨 파일 */
  const PT = (() => {
    const S = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
    const N = '수소 헬륨 리튬 베릴륨 붕소 탄소 질소 산소 플루오린 네온 나트륨 마그네슘 알루미늄 규소 인 황 염소 아르곤 칼륨 칼슘 스칸듐 타이타늄 바나듐 크로뮴 망가니즈 철 코발트 니켈 구리 아연 갈륨 저마늄 비소 셀레늄 브로민 크립톤 루비듐 스트론튬 이트륨 지르코늄 나이오븀 몰리브데넘 테크네튬 루테늄 로듐 팔라듐 은 카드뮴 인듐 주석 안티모니 텔루륨 아이오딘 제논 세슘 바륨 란타넘 세륨 프라세오디뮴 네오디뮴 프로메튬 사마륨 유로퓸 가돌리늄 터븀 디스프로슘 홀뮴 어븀 툴륨 이터븀 루테튬 하프늄 탄탈럼 텅스텐 레늄 오스뮴 이리듐 백금 금 수은 탈륨 납 비스무트 폴로늄 아스타틴 라돈 프랑슘 라듐 악티늄 토륨 프로트악티늄 우라늄 넵투늄 플루토늄 아메리슘 퀴륨 버클륨 캘리포늄 아인슈타이늄 페르뮴 멘델레븀 노벨륨 로렌슘 러더포듐 더브늄 시보귬 보륨 하슘 마이트너륨 다름스타튬 뢴트게늄 코페르니슘 니호늄 플레로븀 모스코븀 리버모륨 테네신 오가네손'.split(' ');
    const NM = [1, 6, 7, 8, 9, 15, 16, 17, 34, 35, 53], MD = [5, 14, 32, 33, 51, 52, 85], NG = [2, 10, 18, 36, 54, 86, 118], CAT = { m: '금속', n: '비금속', s: '준금속', g: '비활성 기체' };
    const cat = z => NG.includes(z) ? 'g' : NM.includes(z) ? 'n' : MD.includes(z) ? 's' : 'm';
    const pos = z => z === 1 ? [1, 1] : z === 2 ? [1, 18] : z <= 4 ? [2, z - 2] : z <= 10 ? [2, z + 8] : z <= 12 ? [3, z - 10] : z <= 18 ? [3, z] : z <= 36 ? [4, z - 18] : z <= 54 ? [5, z - 36] : z <= 56 ? [6, z - 54] : z <= 71 ? [9, z - 54] : z <= 86 ? [6, z - 68] : z <= 88 ? [7, z - 86] : z <= 103 ? [10, z - 86] : [7, z - 100];
    const where = z => { const [p, g] = pos(z); return p === 9 ? '6주기 · 란타넘족' : p === 10 ? '7주기 · 악티늄족' : `${g}족 · ${p}주기`; };
    let L = null, view = '20', sel = 0;
    const tile = (z, small) => `<button type="button" class="el ${cat(z)}${z === sel ? ' sel' : ''}${z >= L.els[0] && z <= L.els[1] ? '' : ' dim'}" data-el="${z}"><i>${z}</i><b>${S[z - 1]}</b>${small ? '' : `<small>${N[z - 1]}</small>`}</button>`;
    function table() {
      if (view === '20') {
        const C = [1, 2, 13, 14, 15, 16, 17, 18], M = {}; for (let z = 1; z <= 20; z++) { const [p, g] = pos(z); M[p + ',' + g] = z; }
        let h = '<div class="pt8">' + C.map(c => `<div class="h">${c}족</div>`).join('');
        for (let p = 1; p <= 4; p++) for (const c of C) h += M[p + ',' + c] ? tile(M[p + ',' + c]) : '<div></div>';
        return h + '</div>';
      }
      const M = {}; for (let z = 1; z <= 118; z++) { const [r, c] = pos(z); M[r + ',' + c] = z; }
      let h = '<div class="ptw"><div class="ptf">' + Array.from({ length: 18 }, (_, i) => `<div class="h">${i + 1}</div>`).join('');
      for (let r = 1; r <= 10; r++) {
        if (r === 8) { h += '<div class="gap"></div>'; continue; }
        for (let c = 1; c <= 18; c++) {
          if (r === 6 && c === 3) { h += '<div class="ref">57–71</div>'; continue; } if (r === 7 && c === 3) { h += '<div class="ref">89–103</div>'; continue; }
          if (r >= 9 && c < 3) { if (c === 1) h += `<div class="lab">${r === 9 ? '란타넘족' : '악티늄족'}</div>`; continue; }
          const z = M[r + ',' + c]; h += z ? tile(z) : '<div></div>';
        }
      }
      return h + '</div></div>';
    }
    function info(z) {
      const x = (L.info || {})[z];
      return `<div class="ptinfo"><div class="hd"><div class="big ${cat(z)}"><i>${z}</i><b>${S[z - 1]}</b></div><div><h3>${N[z - 1]}</h3><div class="sub">${x ? `${esc(x[0])} ${say(x[0])} · ${esc(x[1])}` : CAT[cat(z)]}</div></div></div>
<dl><dt>원자 번호</dt><dd>${z} (양성자 ${z}개)</dd><dt>위치</dt><dd>${where(z)}</dd><dt>무리</dt><dd>${CAT[cat(z)]}</dd>${x ? `<dt>성질</dt><dd>${esc(x[2])}</dd><dt>쓰임</dt><dd>${esc(x[3])}</dd>` : ''}</dl></div>`;
    }
    const LEG = `<div class="ptleg"><span><i class="m"></i>금속</span><span><i class="n"></i>비금속</span><span><i class="s"></i>준금속</span><span><i class="g"></i>비활성 기체</span></div>`;
    function draw() {
      const box = document.getElementById('ptbox'); if (!box) return;
      box.innerHTML = `<div class="seg ptseg"><button type="button" data-ptv="20" class="${view === '20' ? 'on' : ''}">1~20번 (중학교)</button><button type="button" data-ptv="full" class="${view === 'full' ? 'on' : ''}">전체 118개</button></div>
<div class="card">${view === 'full' ? '<p class="swipe">옆으로 밀어서 보세요 →</p>' : ''}${table()}${LEG}</div><div class="card" id="ptinf">${info(sel)}</div>`;
    }
    document.addEventListener('click', e => {
      const t = e.target.closest('[data-el],[data-ptv]'); if (!t || !L || !document.getElementById('ptbox')) return;
      if (t.dataset.ptv) { view = t.dataset.ptv; draw(); return; }
      sel = +t.dataset.el; document.querySelectorAll('#ptbox .el.sel').forEach(x => x.classList.remove('sel')); t.classList.add('sel');
      document.getElementById('ptinf').innerHTML = info(sel);
    });
    const INTRO = `<details class="card ptintro" open><summary>📘 주기율표 기본 설명</summary>
<h4>주기율표란?</h4><p>세상의 모든 물질은 <b>원소</b>로 이루어져 있어요. 지금까지 알려진 원소 118가지를 <b>원자 번호</b> 순서대로, 성질이 비슷한 것끼리 세로로 모이게 정리한 표가 주기율표예요.</p>
<h4>원자 번호</h4><p>원자핵 속 <b>양성자의 수</b>예요. 수소(H)는 1개라서 1번, 산소(O)는 8개라서 8번이에요. 원자 번호가 같으면 같은 원소예요.</p>
<h4>족(세로줄)과 주기(가로줄)</h4><p><b class="cg">족</b>은 세로줄(1~18족)이에요. 같은 족 원소는 가장 바깥 껍질의 전자 수가 같아서 <b>성질이 비슷해요</b>. 예: 1족 Li·Na·K는 모두 물과 세게 반응해요.</p>
<p><b class="cp">주기</b>는 가로줄(1~7주기)이에요. 같은 주기 원소는 <b>전자 껍질의 수가 같아요</b>. 예: 3주기 Na~Ar은 전자 껍질이 3개예요.</p>
<h4>네 가지 무리</h4>${LEG}<p><b>금속</b>: 표의 왼쪽·가운데. 광택이 있고 열과 전기가 잘 통해요 (Na, Mg, Al, Fe …)<br><b>비금속</b>: 표의 오른쪽 위. 대부분 열과 전기가 잘 안 통해요 (C, N, O …)<br><b>준금속</b>: 금속과 비금속의 경계. 둘의 성질을 조금씩 가져요 (B, Si …)<br><b>비활성 기체</b>: 맨 오른쪽 18족. 다른 원소와 거의 반응하지 않아요 (He, Ne, Ar …)</p>
<h4>누가 만들었을까?</h4><p>1869년 러시아의 <b>멘델레예프</b>가 원소를 원자량 순서로 늘어놓으면 성질이 주기적으로 되풀이된다는 것을 발견했어요. 아직 발견되지 않은 원소의 자리를 비워 두고 성질까지 예측했는데, 나중에 실제로 발견됐어요. 지금은 원자 번호 순서로 정리해요.</p>
<div class="tip">💡 외우는 요령: 1~20번은 “<b>수헬리베 붕탄질산 플네나마 알규인황 염아칼칼</b>”처럼 앞 글자를 묶어 노래하듯 외워요.</div></details>`;
    function render(l) {
      L = l; view = l.view || '20'; sel = l.els[0];
      setTimeout(draw, 0);
      const zs = []; for (let z = l.els[0]; z <= l.els[1]; z++) zs.push(z);
      return (l.intro ? INTRO : '') + '<div id="ptbox"></div>' + (zs.length <= 20 ? card(`이 레벨의 원소 ${zs.length}`, `<div class="ptlist">${zs.map(z => `<button type="button" data-el="${z}"><b>${S[z - 1]}</b><span>${z} · ${N[z - 1]}</span><i>${where(z)}</i></button>`).join('')}</div>`) : '');
    }
    return { render };
  })();
  R.psim = L => Study.psimCard(L.sets);   // 영어 '모양이 비슷한 숙어' — 학년별 Step 과 같은 카드
  /* 본문(lesson)이 있는 레벨: 생각 열기 → 알아보기(소제목 + 글머리표, 그림은 제자리) → 헷갈리기 쉬워요 → 요점 정리(뜻 가리기) */
  const lnote = (t, gl) => esc(t).replace(/\[([^\[\]|]+)(?:\|[^\[\]]+)?\]/g, (m, w) => { const u = w.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'"); return gl[u] ? `<span class="snote" role="button" tabindex="0" data-sn="${esc(u)}">${w}</span>` : w; });
  const fig1 = ([f, c]) => `<figure class="sfig"><img src="/img/sci/${f}" alt="${esc(c)}" loading="lazy" decoding="async" onclick="AreaStudy.zoom(this)"><figcaption>${esc(c)} <span>· 눌러서 크게 보기</span></figcaption></figure>`;
  function lesson(L, sumRows, sumHead) {
    const X = L.lesson, gl = X.gl || {}, F = L.figs || [], used = new Set(X.secs.flatMap(s => s.figs || []));
    const ul = items => `<ul class="sl">${items.map(([t, sub]) => `<li>${lnote(t, gl)}${sub && sub.length ? `<ul>${sub.map(u => `<li>${lnote(u, gl)}</li>`).join('')}</ul>` : ''}</li>`).join('')}</ul><div class="sbub" hidden></div>`;
    const rest = F.filter((_, i) => !used.has(i + 1));
    const body = X.secs.map((s, i) => `<h3 class="slh">${'①②③④⑤⑥⑦⑧⑨⑩'[i] || i + 1} ${esc(s.t)}</h3>${ul(s.items)}${(s.figs || []).map(k => fig1(F[k - 1])).join('')}`).join('') + rest.map(fig1).join('');
    return (X.open ? `<div class="card slopen"><span class="slb">생각 열기</span><p>${lnote(X.open, gl)}</p></div>` : '')
      + `<div class="card sles"><span class="slb">알아보기</span>${Object.keys(gl).length ? '<p class="knhint">점선 밑줄 낱말을 누르면 뜻이 나와요.</p>' : ''}${body}</div>`
      + (X.mis && X.mis.length ? `<div class="card slmis"><span class="slb w">헷갈리기 쉬워요</span>${X.mis.map(([x, o]) => `<div class="smis"><s>${esc(x)}</s><p>${esc(o)}</p></div>`).join('')}</div>` : '')
      + (sumRows ? `<div class="card ssum shid"><div class="ssh"><span class="slb">요점 정리${sumHead ? ' · ' + sumHead : ''}</span><button type="button" class="btn sm soft" data-ssum>뜻 보이기</button></div><p class="hint ssn" style="margin:6px 0 2px">뜻을 가렸어요. 떠올려 보고 칸을 눌러 확인해요.</p><table class="sst">${sumRows}</table></div>` : '');
  }
  document.addEventListener('click', e => {
    const n = e.target.closest && e.target.closest('.snote');
    if (n) {
      const ul = n.closest('.sl'), bub = ul && ul.nextElementSibling; if (!bub) return;
      const same = !bub.hidden && bub.dataset.w === n.dataset.sn;
      n.closest('.sles').querySelectorAll('.sbub').forEach(b => { b.hidden = true; }); n.closest('.sles').querySelectorAll('.snote.on').forEach(b => b.classList.remove('on'));
      if (same) return;
      const gl = (AreaStudy._gl || {}); bub.innerHTML = `<b>${esc(n.dataset.sn)}</b><span>${esc(gl[n.dataset.sn] || '')}</span>`; bub.dataset.w = n.dataset.sn; bub.hidden = false; n.classList.add('on');
      const r = n.getBoundingClientRect(), br = bub.getBoundingClientRect(); bub.style.setProperty('--ax', Math.max(18, Math.min(br.width - 18, r.left + r.width / 2 - br.left)) + 'px');
      return;
    }
    const t = e.target.closest && e.target.closest('[data-ssum]');
    if (t) { const c = t.closest('.ssum'), h = c.classList.toggle('shid'); t.textContent = h ? '뜻 보이기' : '뜻 가리기'; c.querySelector('.ssn').textContent = h ? '뜻을 가렸어요. 떠올려 보고 칸을 눌러 확인해요.' : '뜻을 모두 보이고 있어요.'; c.querySelectorAll('.m.show').forEach(m => m.classList.remove('show')); return; }
    const m = e.target.closest && e.target.closest('.ssum.shid .m'); if (m) m.classList.toggle('show');
  });
  document.addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.classList && ev.target.classList.contains('snote')) { ev.preventDefault(); ev.target.click(); } });
  const row = (h, k, d) => `<tr><th>${esc(h)}</th><td class="m">${esc(k)}${d ? `<small>${esc(d)}</small>` : ''}</td></tr>`;
  const sum = {
    sterm: L => L.terms.map(([w, m, ex]) => row(w, m, ex ? '예: ' + ex : '')).join(''),
    scard: L => L.eq ? '' : L.cards.map(([h, k, d, f]) => row(h, k, [d, f].filter(Boolean).join(' · '))).join(''),
  };
  const withLesson = (kind, plain) => L => {
    if (!L.lesson) return plain(L);
    AreaStudy._gl = L.lesson.gl || {};
    const have = new Set(kind === 'sterm' ? L.terms.map(t => t[0]) : (L.cards || []).map(c => c[0]));
    const extra = Object.entries(L.lesson.gl || {}).filter(([w]) => !have.has(w)).map(([w, d]) => { const [k, ...r] = d.split(' — '); return row(w, k, r.join(' — ')); }).join('');
    const rows = sum[kind] ? sum[kind](L) + (L.eq ? '' : extra) : '';
    return lesson(L, rows) + (kind === 'scard' && L.eq ? scard(Object.assign({}, L, { figs: [] })).replace(`<h4>반응식 ${L.cards.length}</h4>`, `<h4>요점 정리 · 반응식 ${L.cards.length}</h4>`) : '');
  };
  R.sterm = withLesson('sterm', sterm); R.scard = withLesson('scard', scard);
  R.ptab = L => L.lesson ? (AreaStudy._gl = L.lesson.gl || {}, lesson(L, '') + PT.render(Object.assign({}, L, { intro: false }))) : PT.render(L); R.era = L => Era.render(L);
  let POPEN = false;   // 시험 중 '지문 다시 보기'를 펼친 상태 (답을 고를 때마다 다시 그려도 유지)
  function ksay(t) { return `<button class="say" aria-label="듣기" data-kosay="${esc(t)}">🔊</button>`; }
  function rel(w) { const a = []; if (w.sim && w.sim.length) a.push('비슷한 말: ' + w.sim.join(', ')); if (w.opp && w.opp.length) a.push('반대말: ' + w.opp.join(', ')); if (w.note) a.push(w.note); return a.length ? `<em class="khj" style="color:var(--sub)">${esc(a.join(' · '))}</em>` : ''; }
  function kx(kind, x) { return `<div class="kexpr"><span class="kkind">${kind}</span><b>${esc(x.e)} ${ksay(x.e.split('(')[0])}</b><div>${esc(x.m)}</div><i>${esc(x.ex)}</i></div>`; }
  function passage(L, open) {
    const inner = `<p class="ksrc">${esc(L.c)} · ${esc(L.level)} · 문단 ${L.paras.length}개</p>${L.paras.map(p => `<p style="text-indent:.6em">${esc(p)}</p>`).join('')}`;
    return open ? `<div class="card kread"><h4>지문 · ${esc(L.title)} ${ksay(L.title + '. ' + L.paras.join(' '))}</h4>${inner}<p class="hint" style="margin:10px 0 0">다 읽었으면 아래 버튼을 눌러 문제를 풀어요. 문제를 풀 때도 지문을 다시 볼 수 있어요.</p></div>`
        : `<details class="card kread" ${POPEN ? 'open' : ''} ontoggle="AreaStudy.pt(this.open)"><summary style="cursor:pointer;font-weight:800">지문 다시 보기 · ${esc(L.title)}</summary>${inner}</details>`;
  }

  /* 문장 해석 시험: 질문 줄 아래 영어 문장은 낱말을 누르면 뜻·발음 (학년별 Step 과 같음) */
  const srq = q => { const k = q.indexOf('\n'); return k < 0 ? Study.seg(q) : esc(q.slice(0, k + 1)) + Study.seg(q.slice(k + 1)); };
  /* 사회 영역 (content/soarea/build.py): 요점마다 지도·그림·도표 */
  const sofig = f => { try { return !f ? '' : f.k === 'kr' ? (window.KRMap ? KRMap.miniHtml(f) : '') : f.k === 'wm' ? (window.WMap ? WMap.miniHtml(f) : '') : mathFig(f); } catch (e) { return ''; } };
  const sosrc = L => L.src && L.src.length ? `<p class="hint sosrc">📚 ${L.src.map(esc).join(' · ')}</p>` : '';
  R.sopt = L => card(`핵심 요점 ${L.points.length}`, L.points.map((p, i) => `<div class="tpt"><b>${i + 1}. ${esc(p.t)}</b><p>${esc(p.d)}</p>${p.fig ? sofig(p.fig) : ''}${p.figs ? p.figs.map(sofig).join('') : ''}${p.ex && p.ex.length ? `<div class="kex">${p.ex.map(e => `<span>${esc(e)}</span>`).join('')}</div>` : ''}</div>`).join('')) + sosrc(L);
  R.soterm = L => (L.figs && L.figs.length ? card('그림으로 보기', L.figs.map(x => `<div class="tpt"><b>${esc(x.t)}</b>${sofig(x.fig)}</div>`).join('')) : '')
    + card(`용어 ${L.terms.length}`, `<div class="sterms">${L.terms.map(([w, m, ex]) => `<div><b>${esc(w)}</b><span>${esc(m)}</span>${ex ? `<i>${esc(ex)}</i>` : ''}</div>`).join('')}</div>`) + sosrc(L);
  /* 영어 문단 해석: 지문(낱말을 누르면 뜻·발음) → 문단마다 '해석 보기' → 핵심 낱말. 시험 중에는 영어 지문만 다시 볼 수 있다 */
  /* 시험 중 지문: 빈칸 문제의 문장은 지문에서도 빈칸으로(정답 구절을 지문에서 바로 찾지 못하게, 수능처럼) */
  function eblank(L) {
    let P = L.paras.slice();
    L.test.forEach(q => { if (!/빈칸/.test(q.type || '')) return; const line = q.q.split('\n').pop(); if (!/_{3,}/.test(line)) return;
      const nb = t => t.replace(/\s+([.,:;!?])/g, '$1'), full = nb(line.replace(/_{3,}/, q.opts[q.a])), shown = nb(line); P = P.map(p => p.includes(full) ? p.replace(full, shown) : p); });
    return P;
  }
  function epass(L, open) {
    const PS = open ? L.paras : eblank(L);
    const head = `<p class="ksrc">${esc(L.lv)} · ${esc(L.c)} · 문단 ${L.paras.length}개 · 문제 ${L.test.length}개</p>`;
    const body = PS.map((p, i) => `<div class="epar"><p class="en">${L.paras.length > 1 ? `<i class="eno">${i + 1}</i>` : ''}${Study.seg(p)}</p>`
      + (open ? `<details class="eko"><summary>해석 보기</summary><p>${esc(L.ko[i])}</p></details>` : '') + '</div>').join('');
    return open ? `<div class="card kread epara"><h4>지문 · ${esc(L.title)} ${say(L.paras.join(' '))}</h4>${head}${body}<p class="hint" style="margin:10px 0 0">모르는 낱말은 눌러 뜻을 보고, 문단을 다 읽은 뒤 '해석 보기'로 맞게 읽었는지 확인해요.</p></div>`
      : `<details class="card kread epara" ${POPEN ? 'open' : ''} ontoggle="AreaStudy.pt(this.open)"><summary style="cursor:pointer;font-weight:800">지문 다시 보기 · ${esc(L.title)}</summary>${head}${body}</details>`;
  }
  /* 뜻이 많은 단어: 단어마다 뜻(품사·뜻·예문·해석) + 가려내는 요령, 예문의 *낱말* 은 밑줄 */
  const star = t => esc(t).replace(/\*([^*]+)\*/g, '<b>$1</b>');
  R.poly = L => card(`뜻이 많은 단어 ${L.words.length}`, L.words.map(w => `<div class="pw"><h3>${esc(w.w)} <small>${esc(w.ph)}</small> ${say(w.w)}</h3><p class="sum">${esc(w.sum)} — 뜻 ${w.s.length}개</p>${w.s.map((s, i) => `<div class="ps"><span class="no">${i + 1}</span><div class="m"><em>${esc(s[0])}</em>${esc(s[1])}</div><div class="ex">${star(s[2])} ${say(s[2].replace(/\*/g, ''))}</div><div class="ko">${esc(s[3])}</div></div>`).join('')}<div class="ptip">💡 ${esc(w.tip)}</div></div>`).join(''));
  const polyq = q => { const k = q.indexOf('\n'); return esc(q.slice(0, k + 1)) + esc(q.slice(k + 1)).replace(/\*([^*]+)\*/g, '<u class="pu">$1</u>'); };
  R.para = L => epass(L, true) + card(`핵심 낱말 ${L.words.length}`, `<div class="kwords">${L.words.map(([w, m]) => `<div><b>${esc(w)} ${say(w)}</b><span>${esc(m)}</span></div>`).join('')}</div>`);
  function study(L) { POPEN = false; return (R[L.kind] || (() => ''))(L); }

  function test(L, T) {
    return (L.kind === 'knf' ? passage(L, false) : L.kind === 'para' ? epass(L, false) : '') + quizBody(L.test, T, 'all', { qstyle: 'white-space:pre-line', q: t => (t.tag ? `<span class="etq">${esc(t.tag)}</span>` : '') + (L.kind === 'sr' || L.kind === 'para' ? srq(t.q) : L.kind === 'poly' ? polyq(t.q) : esc(t.q)) + (t.say ? ' ' + say(t.say) : '') });
  }
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('.kwg,.kwn'); if (!t) return;
    const L = AreaStudy._kw, st = t.closest('.kwst'), bub = st && st.querySelector('.kwbub'); if (!L || !bub) return;
    const key = t.classList.contains('kwg') ? 'g:' + t.dataset.k : 'n:' + t.dataset.n, same = !bub.hidden && bub.dataset.k === key;
    t.closest('.kwread').querySelectorAll('.kwbub').forEach(b => { b.hidden = true; }); t.closest('.kwread').querySelectorAll('.kwg.on,.kwn.on').forEach(x => x.classList.remove('on'));
    if (same) return;
    if (t.classList.contains('kwg')) { const g = L.gl[t.dataset.k] || []; bub.innerHTML = `<b>${esc(t.dataset.k)} → ${esc(g[0] || '')}</b>${g[1] ? `<span>${esc(g[1])}</span>` : ''}`; }
    else { const x = L.notes[+t.dataset.n]; bub.innerHTML = `<b><i class="kwt ${x.t === '핵심' ? 'key' : x.t === '어휘' ? 'voc' : ''}">${esc(x.t)}</i> ${esc(x.q)}</b><span>${esc(x.n)}</span>`; }
    const para = t.closest('p'); if (para && para.nextElementSibling !== bub) para.after(bub);   // 설명은 누른 줄 바로 아래에 (긴 소설·가사 장면에서도 보이게)
    bub.dataset.k = key; bub.hidden = false; t.classList.add('on');
    const r = t.getBoundingClientRect(), br = bub.getBoundingClientRect(); bub.style.setProperty('--ax', Math.max(18, Math.min(br.width - 18, r.left + r.width / 2 - br.left)) + 'px');
  });
  document.addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.classList && (ev.target.classList.contains('kwg') || ev.target.classList.contains('kwn'))) { ev.preventDefault(); ev.target.click(); } });
  return { study, test, zoom, pt: v => { POPEN = v; }, _gl: {}, _kw: null };
})();
