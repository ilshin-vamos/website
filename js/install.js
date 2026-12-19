/* 일신축구센터 앱 설치 — 매일공부(maeilgongbu.kr)와 같은 방식. 안드로이드 크롬·PC 크롬/엣지는 설치 창을 바로 띄우고, 아이폰·아이패드(사파리)는 '홈 화면에 추가' 방법을 보여 준다.
   안드로이드에서 크롬이 아닌 브라우저(카카오톡·네이버·인스타그램 안의 브라우저, 삼성 인터넷, 웨일 등)는 크롬으로, 아이폰의 사파리 아닌 브라우저는 사파리로 넘긴다. */
(() => {
  let deferred = null;
  const ua = navigator.userAgent;
  // 설치한 앱으로 열렸는지: 표시 방식(standalone 등), 아이폰 홈 화면, 안드로이드 앱에서 연 흔적, 앱 시작 주소(?src=app)로 들어온 뒤 같은 창
  try { if (/[?&]src=app\b/.test(location.search) || /^android-app:\/\/org\.chromium\.webapk/.test(document.referrer)) sessionStorage.setItem('iv_pwa', '1'); } catch (e) {}
  // 앱 안 브라우저(구글 앱 GSA·카카오톡·네이버 등 WebView)는 표시 방식이 standalone 으로 잡히기도 해서, 설치한 앱으로 보지 않는다 → [앱 설치] 보이고 누르면 크롬으로
  // 아이폰·아이패드도 같은 앱들(구글 앱·카카오톡·인스타그램·네이버 등) 안 브라우저면 마찬가지 — 홈 화면 앱은 이런 표시가 UA에 없다
  const inWebViewAnd = (/android/i.test(ua) && /GSA\/|KAKAOTALK|NAVER\(|NAVER\/|Instagram|FBAN|FBAV|FB_IAB|Line\/|DaumApps|everytimeApp|; wv\)/i.test(ua))
    || ((/iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) && /GSA\/|KAKAOTALK|NAVER\(|NAVER\/|Instagram|FBAN|FBAV|Line\/|DaumApps|everytimeApp/i.test(ua));
  if (inWebViewAnd) document.documentElement.classList.add('iv-wv');
  const isStandalone = () => !inWebViewAnd && ['standalone', 'fullscreen', 'minimal-ui', 'window-controls-overlay'].some(m => matchMedia('(display-mode: ' + m + ')').matches) || navigator.standalone === true || (() => { try { return sessionStorage.getItem('iv_pwa') === '1'; } catch (e) { return false; } })();
  if (isStandalone()) document.documentElement.classList.add('iv-pwa');
  const isIOS = /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const inApp = /KAKAOTALK|NAVER\(|Instagram|FBAN|FBAV|Line\//i.test(ua);
  const isAndroid = /android/i.test(ua);
  const inAppAnd = /KAKAOTALK|NAVER\(|NAVER\/|Instagram|FBAN|FBAV|FB_IAB|Line\/|DaumApps|everytimeApp|; wv\)/i.test(ua);
  const isChromeAnd = isAndroid && /Chrome\/\d/.test(ua) && !inAppAnd && !/SamsungBrowser|EdgA|OPR\/|YaBrowser|Whale|UCBrowser|GSA\/|DuckDuckGo|Version\/\d[\d.]* Chrome/i.test(ua);
  // 아이폰 사파리: 사파리만 홈 화면에 추가할 수 있다. 크롬(CriOS)·카카오톡·네이버 등 다른 브라우저는 사파리로 넘긴다
  const isIOSSafari = isIOS && /Version\/\d[\d.]* (Mobile\/\w+ )?Safari\//.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA\/|DuckDuckGo|YaBrowser|Whale|NAVER|KAKAOTALK|Instagram|FBAN|FBAV|Line\/|DaumApps|everytimeApp/i.test(ua);
  const isDesk = !isAndroid && !isIOS && !inApp && /Chrome\/\d|Edg\//.test(ua) && !/OPR\/|Whale|YaBrowser/i.test(ua);   // PC 크롬·엣지
  // PC: 설치한 앱 창으로 한 번이라도 열리면 기억 (같은 PC·같은 브라우저 프로필의 일반 창에서 '앱으로 열기'를 보여 주려고)
  const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
  if (isDesk && isStandalone()) LS('iv_desk_app', '1');
  /* 아이폰: 홈 화면 앱과 사파리는 저장 공간이 따로라 사파리에서 설치 여부를 바로 알 수 없다.
     로그인한 계정으로 홈 화면 앱을 한 번이라도 열면 계정에 표시(prefs.iosApp, 앱 화면 쪽에서 저장)하고, 사파리에서 같은 계정이면 [앱으로 열기].
     사파리에서 한 번 알게 되면 이 사파리에도 기억(iv_ios_app) — 로그인 전에도 바로 보이게 */
  // 앱이 web+ilshinvamos:// 로 열렸으면(?go=…) 브라우저에서 보던 화면으로
  try { const g = new URLSearchParams(location.search).get('go'); if (g) { const h = decodeURIComponent(g.replace(/^web[+ ]ilshinvamos:\/*/i, '')); const to = h.startsWith('/') ? h : '/' + h; if (to !== location.pathname + location.hash) location.replace(to); else history.replaceState(null, '', location.pathname + location.hash); } } catch (e) {}
  const CHROME_PLAY = 'https://play.google.com/store/apps/details?id=com.android.chrome';
  const toChrome = () => { location.href = 'intent://' + location.host + location.pathname + '?install=android' + location.hash + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(CHROME_PLAY) + ';end'; };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; if (installed) unmark(); document.dispatchEvent(new Event('mg-install-ready')); });
  const waitPrompt = ms => deferred ? Promise.resolve(true) : new Promise(r => { const t = setTimeout(() => r(!!deferred), ms); addEventListener('beforeinstallprompt', () => { clearTimeout(t); r(true); }, { once: true }); });
  /* 이미 설치한 앱 (안드로이드 크롬): manifest related_applications(webapp)로 설치 여부를 알아내고, [앱 설치] 대신 [앱으로 열기].
     열기 = 패키지를 정하지 않은 intent:// — 안드로이드가 설치된 일신축구센터 앱(WebAPK)으로 연다. 앱이 안 열리고 크롬에서 그대로 열리면(?open=app) 홈 화면 아이콘 안내 */
  let installed = false;
  const OPEN_LABEL = '📲 앱으로 열기';
  const markInstalled = () => { installed = true; document.querySelectorAll('[data-install]').forEach(b => { if (/앱 설치|Install app|インストール|安装应用/.test(b.textContent) && !b.querySelector('b')) b.textContent = OPEN_LABEL; const t = b.querySelector('b'); if (t && /설치|Install|インストール|安装/.test(t.textContent)) t.textContent = '앱으로 열기'; }); };
  const unmark = () => { installed = false; document.querySelectorAll('[data-install]').forEach(b => { if (b.textContent === OPEN_LABEL) b.textContent = '📲 앱 설치'; const t = b.querySelector('b'); if (t && t.textContent === '앱으로 열기') t.textContent = '앱 설치'; }); };
  const checkInstalled = async () => {
    if (isStandalone() || !(isChromeAnd || isDesk || isIOSSafari)) return false;
    if (navigator.getInstalledRelatedApps && !deferred) { try { const a = await navigator.getInstalledRelatedApps(); const mine = (a || []).filter(x => x.platform === 'webapp' && (!x.url || x.url.startsWith(location.origin))); if (mine.length && !deferred) { markInstalled(); return true; } } catch (e) {} }   // PC는 크롬·엣지 140부터
    if (isDesk && LS('iv_desk_app') === '1') { markInstalled(); return true; }
    if (isIOSSafari && LS('iv_ios_app') === '1') { markInstalled(); return true; }
    return false;
  };
  const appUrl = () => { const h = location.hash && location.hash.length > 1 ? location.hash : ''; return location.host + location.pathname + '?open=app' + h; };
  const openApp = () => {
    if (isDesk) return openDesk();
    if (isIOS) return iosOpenHelp();
    location.href = 'intent://' + appUrl() + '#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end';
    setTimeout(() => { if (document.visibilityState === 'visible') openHelp(); }, 1800);   // 앱으로 넘어가면 이 화면은 가려진다
  };
  /* PC: 설치한 앱이 등록한 web+ilshinvamos:// 주소로 연다 (처음에는 브라우저가 '일신축구센터 열기'를 묻는다). 반응이 없으면 안내 */
  const openDesk = () => {
    let left = false; const onBlur = () => { left = true; }; addEventListener('blur', onBlur, { once: true });
    location.href = 'web+ilshinvamos://' + encodeURIComponent(location.pathname + location.hash);
    setTimeout(() => { removeEventListener('blur', onBlur); if (!left && document.visibilityState === 'visible') deskHelp(); }, 1500);
  };
  const deskHelp = () => sheet(`<p class="inst-p">브라우저가 <b>'일신축구센터 열기'</b>를 물으면 <b>[열기]</b>를 눌러 주세요.</p><p class="inst-p" style="margin-top:8px">그래도 열리지 않으면 <b>바탕화면이나 시작 메뉴의 일신축구센터 아이콘</b>으로 열어 주세요. 앱을 지웠다면 아래에서 다시 설치할 수 있어요.</p><button class="btn block line" id="instRe" style="margin-top:12px">다시 설치하기</button>`, () => { document.getElementById('instRe').onclick = () => { LS('iv_desk_app', null); installed = false; close(); location.reload(); }; }, true);
  /* 아이폰은 사파리에서 홈 화면 앱을 바로 여는 방법이 없다(애플 제한) → 아이콘으로 여는 안내. 앱을 지웠으면 다시 설치 */
  const iosOpenHelp = () => sheet(`<p class="inst-p">이 아이폰에는 일신축구센터 앱이 설치되어 있어요. <b>홈 화면의 일신축구센터 아이콘</b>을 눌러 열어 주세요.</p><p class="hint" style="margin:8px 0 0">아이폰은 사파리에서 홈 화면 앱을 바로 열 수 없어서 아이콘으로 열어야 해요.</p><button class="btn block line" id="instRe" style="margin-top:12px">앱을 지웠어요 · 다시 설치하기</button>`, () => { document.getElementById('instRe').onclick = () => { LS('iv_ios_app', '0'); installed = false; document.querySelectorAll('[data-install]').forEach(b => { if (b.textContent === OPEN_LABEL) b.textContent = '📲 앱 설치'; }); iosSteps(); }; }, true);
  /* 아이폰 설치 방법: 그림 5장을 옆으로 넘겨 본다 (메뉴 → 공유 → 더 보기 → 홈 화면에 추가 → '웹 앱으로 열기' 켜고 추가).
     안내 창은 화면 위쪽에 띄워 사파리 아래 막대·메뉴를 가리지 않고, 사파리 메뉴·공유 창을 쓰는 동안에도 닫히지 않는다(sheet 의 닫기 조건) */
  const IOS_N = 5, IOS_ALT = ['사파리 메뉴 버튼 찾기', '메뉴에서 공유 누르기', '공유 창에서 더 보기 누르기', '홈 화면에 추가 누르기', '웹 앱으로 열기를 켜고 추가 누르기'];
  /* 그림은 HTML로 그린 것(/js/inst-slides.js)을 창 폭에 맞춰 줄여 보여 준다. 못 받으면 글로 된 방법 */
  let SL = window.MG_IOS_SLIDES || null;
  const loadSlides = () => SL ? Promise.resolve(SL) : new Promise(res => { const t = document.createElement('script'); t.src = '/js/inst-slides.js'; t.onload = () => res(SL = window.MG_IOS_SLIDES || null); t.onerror = () => res(null); document.head.appendChild(t); setTimeout(() => res(SL), 2500); });
  const fitSlides = () => document.querySelectorAll('#instCar .islw').forEach(w => w.style.setProperty('--k', w.clientWidth / 1440));
  addEventListener('resize', fitSlides);
  const slideHtml = (i, a) => `<div class="islw" role="img" aria-label="${i + 1}단계: ${a}"><div class="isl">${SL.html[i]}</div></div>`;
  const iosText = () => sheet(`<ol class="inst-steps"><li>사파리 아래(또는 위) 막대의 <b>⋯ 메뉴</b> 또는 <b>공유</b> 버튼을 눌러요.</li><li><b>공유</b> → 아래로 내려 <b>홈 화면에 추가</b>를 눌러요.</li><li><b>웹 앱으로 열기</b>가 있으면 켜고 <b>추가</b>를 눌러요.</li></ol>`, null, false, true);
  const iosSteps = async () => { await loadSlides(); if (!SL) return iosText(); if (SL && !document.getElementById('islcss')) { const st = document.createElement('style'); st.id = 'islcss'; st.textContent = SL.css; document.head.appendChild(st); } iosSheet(); };
  const iosSheet = () => sheet(`<div class="inst-car" id="instCar">${IOS_ALT.map((a, i) => slideHtml(i, a)).join('')}</div>
    <div class="inst-nav"><button class="inst-arr" id="instPrev" aria-label="이전">‹</button><span class="inst-dots" id="instDots">${IOS_ALT.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</span><span class="inst-n" id="instN">1 / ${IOS_N}</span><button class="inst-arr" id="instNext" aria-label="다음">›</button></div>
    <p class="hint" style="margin:6px 0 0;text-align:center">옆으로 넘겨 보면서 사파리에서 그대로 따라 해 주세요. 이 안내는 닫기 전까지 그대로 있어요.</p>`, () => {
    const car = document.getElementById('instCar'), dots = [...document.querySelectorAll('#instDots i')], n = document.getElementById('instN');
    const cur = () => Math.round(car.scrollLeft / car.clientWidth);
    const go = i => car.scrollTo({ left: Math.max(0, Math.min(IOS_N - 1, i)) * car.clientWidth, behavior: 'smooth' });
    car.addEventListener('scroll', () => { const i = cur(); dots.forEach((d, k) => d.classList.toggle('on', k === i)); n.textContent = `${i + 1} / ${IOS_N}`; document.getElementById('instPrev').disabled = i === 0; document.getElementById('instNext').disabled = i === IOS_N - 1; }, { passive: true });
    document.getElementById('instPrev').onclick = () => go(cur() - 1); document.getElementById('instNext').onclick = () => go(cur() + 1);
    document.getElementById('instPrev').disabled = true;
    dots.forEach((d, k) => d.onclick = () => go(k));
    fitSlides(); requestAnimationFrame(fitSlides);
  }, false, true);
  /* 아이폰의 사파리 아닌 브라우저 → 사파리로 이 화면을 연다(x-safari-https://, iOS 17부터). 카카오톡은 바깥 브라우저 열기도 시도. 안 넘어가면 직접 여는 방법 */
  const safariUrl = () => location.host + location.pathname + '?install=ios' + location.hash;
  const toSafari = () => {
    let left = false; const onHide = () => { if (document.visibilityState === 'hidden') left = true; };
    document.addEventListener('visibilitychange', onHide);
    location.href = 'x-safari-https://' + safariUrl();
    setTimeout(() => {
      if (!left && /KAKAOTALK/i.test(ua)) location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent('https://' + safariUrl());
      setTimeout(() => { document.removeEventListener('visibilitychange', onHide); if (!left && document.visibilityState === 'visible') safariHelp(); }, 1200);
    }, 1200);
  };
  const safariHelp = () => sheet(`<p class="inst-p">아이폰은 <b>사파리</b>에서만 앱을 설치할 수 있어요. 사파리가 자동으로 열리지 않으면 아래 버튼으로 주소를 복사한 뒤 사파리 주소창에 붙여 넣어 주세요.</p><p class="hint" style="margin:8px 0 0">${/KAKAOTALK/i.test(ua) ? '카카오톡은 오른쪽 아래 <b>⋯ 메뉴 → 다른 브라우저로 열기</b>' : '오른쪽 아래(또는 위) <b>⋯ 메뉴 → Safari로 열기</b>'}로도 열 수 있어요.</p><button class="btn block" id="instCopy" style="margin-top:12px">주소 복사하기</button>`, () => { document.getElementById('instCopy').onclick = async () => { const u = location.origin + location.pathname + location.hash; try { await navigator.clipboard.writeText(u); toastIt('주소를 복사했어요. 사파리에 붙여 넣어 주세요.'); } catch (e) { prompt('이 주소를 복사해 사파리에 붙여 넣어 주세요.', u); } }; });
  const openHelp = () => sheet(`<p class="inst-p">일신축구센터 앱이 이미 설치되어 있어요. 앱이 자동으로 열리지 않으면 <b>홈 화면의 일신축구센터 아이콘</b>을 눌러 열어 주세요.</p>`, null, true);
  new MutationObserver(() => { if (installed) markInstalled(); }).observe(document.documentElement, { childList: true, subtree: true });
  addEventListener('appinstalled', () => { deferred = null; if (isDesk) LS('iv_desk_app', '1'); document.querySelectorAll('[data-install]').forEach(b => b.hidden = true); close(); toastIt('일신축구센터 앱을 설치했어요!'); });
  const toastIt = m => { if (window.toast) return window.toast(m); const d = document.createElement('div'); d.textContent = m; d.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:#18212B;color:#fff;padding:12px 18px;border-radius:12px;font-size:14px;z-index:70'; document.body.appendChild(d); setTimeout(() => d.remove(), 3000); };
  const close = () => { const m = document.getElementById('instm'); if (m) m.remove(); };
  const SHARE = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0A84FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px"><path d="M12 3v12"/><path d="m7 8 5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
  const ADD = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#18212B" stroke-width="2" stroke-linecap="round" style="vertical-align:-3px"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
  /* 안내 창 닫기: 닫기 버튼, 또는 창 바깥(어두운 곳)을 '직접' 눌렀을 때만.
     사파리 메뉴·공유 창을 열고 닫는 동안에는 화면 크기·초점이 바뀌고, 그 창을 닫는 손짓이 페이지로 넘어오기도 해서 그 직후(0.9초)의 누름은 무시한다 */
  let uiAt = 0; const ui = () => { uiAt = Date.now(); };
  ['resize', 'blur', 'focus', 'pagehide', 'pageshow'].forEach(ev => addEventListener(ev, ui)); document.addEventListener('visibilitychange', ui);
  if (window.visualViewport) visualViewport.addEventListener('resize', ui);
  function sheet(body, after, open, top) {
    close(); const bg = document.createElement('div'); bg.id = 'instm'; bg.className = 'modal-bg' + (top ? ' inst-top' : '');
    bg.innerHTML = `<div class="modal inst"><div class="inst-h"><img src="/img/app-icon-192.png" alt=""><div><b>${open ? '일신축구센터 앱으로 열기' : '일신축구센터 앱 설치'}</b><small>${open ? (isDesk ? '이 컴퓨터에 설치된 일신축구센터 앱에서 이어서 봐요.' : '이 폰에 설치된 일신축구센터 앱에서 이어서 봐요.') : '홈 화면에서 바로 열고, 주소창 없이 앱처럼 써요.'}</small></div></div>${body}<button class="btn block line" id="instx" style="margin-top:14px">닫기</button></div>`;
    document.body.appendChild(bg);
    let downBg = false;
    bg.addEventListener('pointerdown', e => { downBg = e.target === bg && Date.now() - uiAt > 900; });
    bg.addEventListener('click', e => { if (e.target.id === 'instx') return close(); if (e.target === bg && downBg && Date.now() - uiAt > 900) close(); downBg = false; });
    if (after) after();
  }
  // 크롬에서 ?install=android 로 들어옴 → 바로 [설치] 카드(크롬 설치 창은 사용자가 누른 뒤에만 열 수 있어 버튼 한 번이 필요)
  function arrived() {
    const q = new URLSearchParams(location.search);
    if (q.get('open') === 'app') {   // 앱으로 열기를 눌렀는데 크롬에서 열림 (앱이면 그대로 둔다)
      q.delete('open'); history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
      if (!isStandalone() && isAndroid) waitPrompt(2500).then(can => { if (can) { unmark(); installSheet(); } else openHelp(); });
      return;
    }
    if (q.get('install') === 'ios') {   // 다른 브라우저에서 사파리로 넘어옴 → 바로 설치 방법(이미 설치했으면 여는 방법)
      q.delete('install'); history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
      if (isStandalone()) return;
      if (isIOSSafari) setTimeout(() => (installed || LS('iv_ios_app') === '1' ? iosOpenHelp() : iosSteps()), 300);
      return;
    }
    if (q.get('install') !== 'android') return;
    q.delete('install'); history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
    if (isStandalone()) return toastIt('이미 앱으로 열려 있어요.');
    checkInstalled().then(yes => yes ? sheet(`<p class="inst-p">이 폰에는 일신축구센터 앱이 이미 설치되어 있어요. 아래 버튼을 누르면 앱으로 열려요.</p><button class="btn block" id="instOpen" style="margin-top:14px">앱으로 열기</button>`, () => { document.getElementById('instOpen').onclick = openApp; }, true) : installSheet());
  }
  function installSheet() {
    sheet(`<p class="inst-p">아래 <b>설치</b> 버튼을 누르고, 뜨는 창에서 한 번 더 <b>설치</b>를 누르면 홈 화면에 일신축구센터가 생겨요.</p><p class="inst-man" id="instMan" hidden>설치 창이 뜨지 않으면 오른쪽 위 <b>⋮ 메뉴 → 앱 설치</b>(또는 <b>홈 화면에 추가</b>) → <b>설치</b>를 눌러 주세요.</p><button class="btn block" id="instGo" style="margin-top:14px">설치</button>`, () => {
      document.getElementById('instGo').onclick = () => { if (deferred) install(); else document.getElementById('instMan').hidden = false; };
      setTimeout(() => { const m = document.getElementById('instMan'); if (m && !deferred) m.hidden = false; }, 3500);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrived); else arrived();
  checkInstalled();
  addEventListener('beforeinstallprompt', () => { const m = document.getElementById('instMan'); if (m) m.hidden = true; });
  async function install() {
    if (isStandalone()) return toastIt('이미 앱으로 열려 있어요.');
    if (isChromeAnd && !deferred) await waitPrompt(2500);
    if (!deferred && (installed || await checkInstalled())) return openApp();
    if (deferred) { deferred.prompt(); const r = await deferred.userChoice.catch(() => null); deferred = null; if (r && r.outcome === 'accepted') toastIt('설치하고 있어요.'); return; }
    const chromeSheet = () => sheet(`<p class="inst-p">앱 설치는 <b>크롬</b>에서 할 수 있어요. 아래 버튼을 누르면 크롬이 열리고, 크롬에서 <b>[설치]</b> 버튼만 누르면 돼요.</p><p class="hint" style="margin:8px 0 0">크롬이 없으면 플레이스토어의 크롬 설치 화면이 열려요.</p><button class="btn block" id="instChrome" style="margin-top:14px">크롬으로 열기</button><p class="hint" style="margin:8px 0 0">그래도 안 열리면 오른쪽 위(또는 아래) <b>⋮ 메뉴 → 다른 브라우저로 열기</b>를 눌러 주세요.</p>`, () => document.getElementById('instChrome').onclick = toChrome);
    if (isAndroid && !isChromeAnd) { let left = false; const h = () => { if (document.visibilityState === 'hidden') left = true; }; document.addEventListener('visibilitychange', h); toChrome(); setTimeout(() => { document.removeEventListener('visibilitychange', h); if (!left && document.visibilityState === 'visible') chromeSheet(); }, 1800); return; }
    if (isIOS && !isIOSSafari) return toSafari();
    if (inApp) return sheet(`<p class="inst-p">지금은 앱 안의 브라우저라 설치할 수 없어요. 오른쪽 위(또는 아래) <b>⋮ 메뉴 → 다른 브라우저로 열기</b>를 눌러 ${isIOS ? '<b>사파리</b>' : '<b>크롬</b>'}에서 ilshin-vamos.co.kr 을 열고 다시 설치해 주세요.</p>`);
    if (isIOS) return iosSteps();
    if (isAndroid) return sheet(`<ol class="inst-steps"><li>크롬 오른쪽 위 <b>⋮ 메뉴</b>를 눌러요.</li><li><b>홈 화면에 추가</b> 또는 <b>앱 설치</b>를 눌러요.</li><li><b>설치</b>를 누르면 홈 화면에 일신축구센터가 생겨요.</li></ol>`);
    return sheet(`<ol class="inst-steps"><li>크롬·엣지 주소창 오른쪽의 <b>설치 아이콘</b>(모니터에 ↓ 모양)을 눌러요.</li><li>안 보이면 <b>⋮ 메뉴 → 전송, 저장 및 공유 → 페이지를 앱으로 설치</b>(엣지는 <b>앱 → 이 사이트를 앱으로 설치</b>)를 눌러요.</li><li><b>설치</b>를 누르면 바탕화면과 시작 메뉴에 일신축구센터가 생겨요.</li></ol>`);
  }
  const canShow = () => !isStandalone();
  /* 앱 화면이 로그인 뒤 부른다: 아이폰 홈 화면 앱이면 계정에 표시할지(true), 사파리면 계정 표시를 보고 [앱으로 열기] */
  const iosAccount = flag => { if (isIOSSafari && !isStandalone()) { if (flag) { LS('iv_ios_app', '1'); markInstalled(); } } };
  const needIosMark = () => isIOS && isStandalone();
  window.IVInstall = { install, canShow, isStandalone, iosAccount, needIosMark };
  document.addEventListener('click', e => { const b = e.target.closest('[data-install]'); if (b) { e.preventDefault(); install(); } });
  const showBtns = () => { if (canShow()) document.querySelectorAll('[data-install]').forEach(b => { b.hidden = false; }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', showBtns); else showBtns();
})();
