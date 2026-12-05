/* 선수·학부모 로그인 (홈페이지) — 인트라넷과 같은 Appwrite 프로젝트를 쓴다
   계정은 사무실(인트라넷 선수 관리)에서 만든다. 여기서는 로그인·로그아웃만 한다.
   로그인 상태 유지: 끄면 브라우저를 닫을 때까지만 로그인이 유지된다. */
(() => {
  const AW = { endpoint: 'https://sgp.cloud.appwrite.io/v1', project: '6b1296150003b6b87525', fn: 'staff-login' };
  const root = document.getElementById('mbr');
  if (!root || !window.Appwrite) return;
  const client = new Appwrite.Client().setEndpoint(AW.endpoint).setProject(AW.project);
  const account = new Appwrite.Account(client), functions = new Appwrite.Functions(client);
  const $ = s => root.querySelector(s);
  const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
  const alive = () => document.cookie.split('; ').some(c => c.startsWith('iv_alive='));
  const setKeep = keep => { LS('iv_keep', keep ? '1' : '0'); document.cookie = `iv_alive=1; path=/; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`; };
  const isMember = u => (u.labels || []).includes('member');

  const show = u => {
    $('#mbr-form').hidden = !!u; $('#mbr-in').hidden = !u;
    if (u) { $('#mbr-name').textContent = u.name; LS('iv_member', u.name); } else LS('iv_member', null);
    document.querySelectorAll('.hd-r .pill:not(.inst-btn) .acct').forEach(s => { s.textContent = u ? u.name : '로그인'; });
  };
  const out = async () => { try { await account.deleteSession({ sessionId: 'current' }); } catch (e) {} show(null); };

  // 비밀번호 보기 버튼 (눈 모양)
  const EYE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const EYE_OFF = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.9 17.9A10.4 10.4 0 0 1 12 19C5.5 19 2 12 2 12a18.6 18.6 0 0 1 5.1-5.9M9.9 5.2A9.6 9.6 0 0 1 12 5c6.5 0 10 7 10 7a18.8 18.8 0 0 1-2.2 3.2M14.1 14.1a3 3 0 1 1-4.2-4.2"/><path d="M2 2l20 20"/></svg>';
  root.querySelectorAll('input[type=password]').forEach(inp => {
    const w = document.createElement('span'); w.className = 'pwbox'; inp.replaceWith(w); w.appendChild(inp);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'eye'; b.setAttribute('aria-label', '비밀번호 보기'); b.innerHTML = EYE; w.appendChild(b);
    b.onclick = () => { const show = inp.type === 'password'; inp.type = show ? 'text' : 'password'; b.innerHTML = show ? EYE_OFF : EYE; b.setAttribute('aria-label', show ? '비밀번호 숨기기' : '비밀번호 보기'); inp.focus(); };
  });

  // 처음: 로그인 상태 확인
  (async () => {
    if (LS('iv_keep') === '0' && !alive()) return out();
    try { const u = await account.get(); if (isMember(u)) show(u); else await out(); } catch (e) { show(null); }
  })();

  // 구분·관계 고르기
  root.querySelectorAll('.mbr-pick').forEach(g => g.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
  }));
  const picked = name => { const b = root.querySelector(`.mbr-pick[data-name="${name}"] [aria-pressed="true"]`); return b ? b.textContent.trim() : ''; };

  $('#mbr-form').addEventListener('submit', async e => {
    e.preventDefault();
    const err = $('#mbr-err'); err.hidden = true;
    const type = picked('type'), relation = picked('relation'), player = $('#mbr-player').value.trim(), pw = $('#mbr-pw').value;
    const bad = !type ? '선수인지 유아인지 골라 주세요.' : !relation ? '관계를 골라 주세요.' : !/^[가-힣A-Za-z ]{2,30}$/.test(player) ? '선수 이름은 한국어 또는 영어로 적어 주세요.' : pw.length < 8 ? '비밀번호를 확인해 주세요.' : '';
    if (bad) { err.textContent = bad; err.hidden = false; return; }
    const btn = $('#mbr-go'); btn.disabled = true; btn.textContent = '확인하는 중…';
    try {
      const ex = await functions.createExecution({ functionId: AW.fn, body: JSON.stringify({ kind: 'member', type, relation, player, password: pw }), async: false });
      let r = {}; try { r = JSON.parse(ex.responseBody || '{}'); } catch (x) {}
      if (!r.userId || !r.secret) throw new Error(r.message || '구분, 관계, 선수 이름, 비밀번호를 다시 확인해 주세요.');
      try { await account.deleteSession({ sessionId: 'current' }); } catch (x) {}
      await account.createSession({ userId: r.userId, secret: r.secret });
      const u = await account.get();
      if (!isMember(u)) { await out(); throw new Error('선수·학부모 계정만 로그인할 수 있어요.'); }
      setKeep($('#mbr-keep').checked); $('#mbr-pw').value = ''; $('#mbr-pw').type = 'password'; show(u);
    } catch (x) { err.textContent = x.message || '잠시 후 다시 해 주세요.'; err.hidden = false; }
    finally { btn.disabled = false; btn.textContent = '로그인'; }
  });
  $('#mbr-out').addEventListener('click', out);
})();
