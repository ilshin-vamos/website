/* 선수·학부모 로그인 (홈페이지) — 인트라넷과 같은 Supabase 프로젝트를 쓴다
   계정은 사무실(인트라넷 선수 관리)에서 만든다. 여기서는 로그인·로그아웃만 한다.
   로그인 주소(이메일)는 구분·관계·선수 이름에서 만든다 (인트라넷 서버 함수와 같은 규칙).
   로그인 상태 유지: 끄면 브라우저를 닫을 때까지만 로그인이 유지된다. */
(() => {
  const SB = { url: 'https://llakpweltuiznbmjbtem.supabase.co', key: 'sb_publishable_Xe4qLErIEcyQ2W5NCW_36Q_oNgyH7Xx' };
  const root = document.getElementById('mbr');
  if (!root || !window.supabase) return;
  const auth = window.supabase.createClient(SB.url, SB.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'iv-auth' } }).auth;
  const clean = s => String(s || '').trim().replace(/\s+/g, ' ');
  const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
  const memberEmail = async (type, relation, player) => `${await sha(`member|${type}|${relation}|${clean(player)}`)}@member.ilshin-vamos.co.kr`;
  // 관리자: 인트라넷과 같은 이름 · 비밀번호로 로그인한다 (로그인 주소는 인트라넷 js/sb.js와 같은 규칙: 직책 + 이름)
  const ADMIN_ROLE = { '홍두기': '사무장', '홍필기': '대표', '안수지': '주무' };
  const staffEmail = async (role, name) => `${await sha(`staff|${role}|${clean(name)}`)}@staff.ilshin-vamos.co.kr`;
  const $ = s => root.querySelector(s);
  const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
  const alive = () => document.cookie.split('; ').some(c => c.startsWith('iv_alive='));
  const setKeep = keep => { LS('iv_keep', keep ? '1' : '0'); document.cookie = `iv_alive=1; path=/; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`; };
  const isMember = u => { const m = (u && u.app_metadata) || {}; return m.kind === 'member' || (m.kind === 'staff' && !!ADMIN_ROLE[m.name] && ADMIN_ROLE[m.name] === m.role); };
  const nameOf = u => { const m = u.app_metadata || {}; return m.kind === 'staff' ? `${m.name || ''} · ${m.role || '관리자'}` : m.name || ''; };

  const show = u => {
    $('#mbr-form').hidden = !!u; $('#mbr-in').hidden = !u;
    if (u) { $('#mbr-name').textContent = nameOf(u); LS('iv_member', nameOf(u)); } else LS('iv_member', null);
    document.querySelectorAll('.hd-r .pill:not(.inst-btn) .acct').forEach(s => { s.textContent = u ? nameOf(u) : '로그인'; });
  };
  const out = async () => { try { await auth.signOut({ scope: 'local' }); } catch (e) {} show(null); };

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
    try { const { data } = await auth.getSession(); if (!data || !data.session) return show(null); const { data: g, error } = await auth.getUser(); if (!error && isMember(g.user)) show(g.user); else await out(); } catch (e) { show(null); }
  })();

  // 구분·관계 고르기
  root.querySelectorAll('.mbr-pick').forEach(g => g.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
  }));
  const picked = name => { const b = root.querySelector(`.mbr-pick[data-name="${name}"] [aria-pressed="true"]`); return b ? b.textContent.trim() : ''; };
  // 관리자를 고르면 관계 칸을 숨기고 '이름'으로 바꾼다
  const mode = () => { const adm = picked('type') === '관리자';
    $('#mbr-rel').style.display = adm ? 'none' : ''; $('#mbr-who').textContent = adm ? '이름' : '선수 이름'; $('#mbr-whos').textContent = adm ? '인트라넷과 같은 이름' : '한국어 또는 영어';
    $('#mbr-n3').textContent = adm ? '2' : '3'; $('#mbr-n4').textContent = adm ? '3' : '4'; $('#mbr-pw').setAttribute('placeholder', adm ? '인트라넷 비밀번호' : ''); };
  root.querySelector('.mbr-pick[data-name="type"]').addEventListener('click', () => setTimeout(mode));

  $('#mbr-form').addEventListener('submit', async e => {
    e.preventDefault();
    const err = $('#mbr-err'); err.hidden = true;
    const type = picked('type'), relation = picked('relation'), player = $('#mbr-player').value.trim(), pw = $('#mbr-pw').value, adm = type === '관리자';
    const bad = !type ? '선수 · 유아 · 관리자 중에서 골라 주세요.' : adm ? (!player ? '이름을 적어 주세요.' : !ADMIN_ROLE[clean(player)] ? '홈페이지 관리자로 등록된 이름이 아니에요.' : !pw ? '비밀번호를 적어 주세요.' : '')
      : !relation ? '관계를 골라 주세요.' : !/^[가-힣A-Za-z ]{2,30}$/.test(player) ? '선수 이름은 한국어 또는 영어로 적어 주세요.' : pw.length < 8 ? '비밀번호를 확인해 주세요.' : '';
    if (bad) { err.textContent = bad; err.hidden = false; return; }
    const btn = $('#mbr-go'); btn.disabled = true; btn.textContent = '확인하는 중…';
    try {
      try { await auth.signOut({ scope: 'local' }); } catch (x) {}
      const email = adm ? await staffEmail(ADMIN_ROLE[clean(player)], player) : await memberEmail(type, relation, player);
      const { data, error } = await auth.signInWithPassword({ email, password: pw });
      if (error) throw new Error(error.status === 429 ? '여러 번 틀려서 잠시 잠겼어요. 조금 뒤에 다시 해 주세요.' : adm ? '이름과 비밀번호를 다시 확인해 주세요. (인트라넷 비밀번호와 같아요)' : '구분, 관계, 선수 이름, 비밀번호를 다시 확인해 주세요.');
      const u = data.user;
      if (!isMember(u)) { await out(); throw new Error('선수·학부모 계정이나 홈페이지 관리자만 로그인할 수 있어요.'); }
      setKeep($('#mbr-keep').checked); $('#mbr-pw').value = ''; $('#mbr-pw').type = 'password'; show(u);
      { const nx = new URLSearchParams(location.search).get('next') || ''; if (/^\/[a-z0-9\/-]*$/i.test(nx) && !nx.startsWith('//')) { location.href = nx; return; } }   // 로그인하라고 보낸 화면으로 돌아간다
    } catch (x) { err.textContent = x.message || '잠시 후 다시 해 주세요.'; err.hidden = false; }
    finally { btn.disabled = false; btn.textContent = '로그인'; }
  });
  $('#mbr-out').addEventListener('click', out);
})();
