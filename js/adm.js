/* 2027 축구 특기자 대학 입시 — 목록·비교표·대학별 상세 (데이터: /data/adm-2027.json) */
(function(){
/* 로그인하지 않으면 서울 지역 대학만 (공개 자료 /data/adm-2027.json에는 서울만 있다).
   선수·학부모 회원(또는 임직원)으로 로그인하면 서버(intranet-api 'site.adm')에서 전국 자료를 받는다. */
const API="https://llakpweltuiznbmjbtem.supabase.co/functions/v1/intranet-api",KEY="sb_publishable_Xe4qLErIEcyQ2W5NCW_36Q_oNgyH7Xx";
const LOGIN="/login?next="+encodeURIComponent(location.pathname);
function session(){
  const LS=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
  if(LS("iv_keep")==="0"&&!document.cookie.split("; ").some(c=>c.indexOf("iv_alive=")===0))return Promise.resolve(null);
  let s;try{s=JSON.parse(LS("iv-auth")||"null")}catch(e){s=null}
  if(!s||!s.access_token)return Promise.resolve(null);
  if(s.expires_at&&s.expires_at*1000>Date.now()+60000)return Promise.resolve(s.access_token);
  if(!s.refresh_token)return Promise.resolve(null);
  return fetch(API.replace("/functions/v1/intranet-api","/auth/v1/token?grant_type=refresh_token"),{method:"POST",headers:{"Content-Type":"application/json",apikey:KEY},body:JSON.stringify({refresh_token:s.refresh_token})})
    .then(r=>r.ok?r.json():null).then(n=>{if(!n||!n.access_token)return null;if(!n.expires_at)n.expires_at=Math.floor(Date.now()/1000)+(n.expires_in||3600);try{localStorage.setItem("iv-auth",JSON.stringify(n))}catch(e){}return n.access_token}).catch(()=>null);
}
const fullData=()=>session().then(tk=>!tk?null:fetch(API,{method:"POST",headers:{"Content-Type":"application/json",apikey:KEY,Authorization:"Bearer "+tk},body:JSON.stringify({action:"site.adm",year:2027})})
  .then(r=>r.ok?r.json():null).then(d=>d&&Array.isArray(d.items)&&d.items.length?d.items:null)).catch(()=>null);
Promise.all([fetch("/data/adm-2027.json").then(r=>r.json()),fullData()]).then(([PUB,ALL])=>{
const FN_DATA=ALL||PUB,LOCKED=!ALL;
const REGIONS=["서울","경기·인천","강원","충청","호남","영남"];
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const total=d=>d.admission.footballTotal||d.admission.quota||0;
const state={region:"전체",type:"전체",gender:"전체",ged:false,q:"",sort:"region",view:"card"};
try{const s=JSON.parse(localStorage.getItem("ilshinAdm2027")||"{}");if(s.view)state.view=s.view;if(s.sort)state.sort=s.sort;}catch(e){}
const save=()=>{try{localStorage.setItem("ilshinAdm2027",JSON.stringify({view:state.view,sort:state.sort}))}catch(e){}};

function color(name){
  if(/1단계/.test(name)) return "var(--c-stage)";
  if(/면접/.test(name)) return "var(--c-intv)";
  if(/실기|경기력|적성/.test(name)) return "var(--c-prac)";
  if(/출결|출석/.test(name)) return "var(--c-att)";
  if(/교과|학생부|내신|비교과/.test(name)) return "var(--c-grade)";
  if(/실적|입상|수상|서류|경기/.test(name)) return "var(--c-perf)";
  return "var(--c-etc)";
}
function shortName(n){return n.replace(/학생부\s*/,"").replace(/\(.*?\)/g,"").trim()||n}
function stageVals(st){
  const els=st.elements||[];const hasR=els.some(e=>typeof e.ratio==="number");
  return els.map(e=>({name:e.name,v:hasR?(typeof e.ratio==="number"?e.ratio:null):(typeof e.max==="number"?e.max:null),unit:hasR?"%":"점",max:e.max,min:e.min}));
}
function bars(d){
  return (d.selection.stages||[]).map(st=>{
    const vals=stageVals(st);const sum=vals.reduce((a,b)=>a+(b.v||0),0)||1;
    const label=[st.track,st.stage,st.multiplier].filter(Boolean).join(" · ");
    return `<div class="fn-stage"><div class="fn-stage-name">${esc(label)}</div>
      <div class="fn-bars" role="img" aria-label="${esc(vals.map(v=>v.name+" "+(v.v??"")).join(", "))}">${vals.filter(v=>v.v).map(v=>`<i style="width:${v.v/sum*100}%;background:${color(v.name)}"></i>`).join("")}</div>
      <div class="fn-legend">${vals.map(v=>`<span style="--sw:${color(v.name)}">${esc(shortName(v.name))} ${v.v!=null?v.v+(v.unit==="%"?"":"점"):"–"}</span>`).join("")}</div>
      ${st.note?`<div class="fn-sub">${esc(st.note)}</div>`:""}</div>`;
  }).join("");
}
function ratioText(d){
  return (d.selection.stages||[]).map(st=>{const v=stageVals(st);return (st.track?st.track+" ":"")+(st.stage==="일괄"?"":st.stage+": ")+v.map(x=>shortName(x.name)+" "+(x.v??"–")).join(" + ");}).join(" → ");
}
function genderPill(g){
  if(g==="여") return `<span class="fn-pill warn">여자축구</span>`;
  if(g==="남") return `<span class="fn-pill g-f">남자</span>`;
  if(g==="남녀") return `<span class="fn-pill g-f">남녀</span>`;
  return `<span class="fn-pill">성별 명시 없음</span>`;
}
function gedPill(v){
  if(/^가능/.test(v)) return `<span class="fn-pill ok">검정고시 가능</span>`;
  if(/불가/.test(v)) return `<span class="fn-pill bad">검정고시 불가</span>`;
  return `<span class="fn-pill">검정고시 명시 없음</span>`;
}
function srcHTML(src,d){
  if(!src) return "";
  const map={};(d.sources||[]).forEach(s=>map[s.key]=s);
  let key="S1";const out=[];
  String(src).split(/[,;]/).forEach(part=>{
    const k=part.match(/S\d+/);if(k)key=k[0];
    const p=part.match(/p\.?\s*([0-9]+)(?:\s*[-~]\s*([0-9]+))?/);
    const s=map[key];if(!s){return;}
    const isPdf=/\.pdf|pdfDown|attach|PDFViewer|attachments/i.test(s.url);
    if(p){const href=isPdf?`${s.url}#page=${p[1]}`:s.url;out.push(`<a href="${esc(href)}" target="_blank" rel="noopener" title="${esc(s.title)}">p.${esc(p[1])}${p[2]?"–"+esc(p[2]):""}</a>`);}
    else{const label=part.replace(/S\d+/,"").trim()||"원문";out.push(`<a href="${esc(s.url)}" target="_blank" rel="noopener" title="${esc(s.title)}">${esc(label)}</a>`);}
  });
  return out.length?`<span class="fn-src">출처 ${out.join(" · ")}</span>`:"";
}
function filtered(){
  let L=FN_DATA.filter(d=>(state.region==="전체"||d.region===state.region)
    &&(state.type==="전체"||d.schoolType===state.type)
    &&(state.gender==="전체"||(state.gender==="여자"?/여|녀/.test(d.admission.gender):d.admission.gender!=="여"))
    &&(!state.ged||/^가능/.test(d.eligibility.ged))
    &&(!state.q||(d.name+d.short+d.admission.unit).includes(state.q)));
  if(state.sort==="quota") L.sort((a,b)=>total(b)-total(a)||a.short.localeCompare(b.short,"ko"));
  else if(state.sort==="name") L.sort((a,b)=>a.short.localeCompare(b.short,"ko"));
  else L.sort((a,b)=>REGIONS.indexOf(a.region)-REGIONS.indexOf(b.region)||total(b)-total(a));
  return L;
}
function chipRow(label,key,opts){
  return `<div class="fn-row"><span class="fn-label">${label}</span>${opts.map(o=>`<button type="button" class="fn-chip" data-k="${key}" data-v="${esc(o)}" aria-pressed="${state[key]===o}">${esc(o)}</button>`).join("")}</div>`;
}
function renderList(onlyRes){   // onlyRes (typing in the search box): redraw the count + results only — the input stays (Korean / Japanese IME composition keeps working)
  const L=filtered();const n=L.reduce((a,d)=>a+total(d),0);
  const cards=L.map(d=>`<a class="fn-card" href="#${d.id}">
    <div class="fn-card-head"><div><div class="fn-name">${esc(d.short)}</div><div class="fn-sub">${esc(d.region)} · ${esc(d.schoolType)} · ${esc(d.admission.unit)}</div></div>
    <div class="fn-quota"><b>${total(d)}</b><span>축구 모집</span></div></div>
    <div class="fn-sub">${esc(d.admission.name)}</div>
    ${bars(d)}
    <div class="fn-pills">${genderPill(d.admission.gender)}${gedPill(d.eligibility.ged)}${d.eligibility.graduates==="졸업예정자만"?`<span class="fn-pill warn">졸업예정자만</span>`:""}${d.status!=="complete"?`<span class="fn-pill warn">일부 미공개</span>`:""}</div>
  </a>`).join("");
  const table=`<div class="fn-table-wrap"><table class="fn-table"><thead><tr><th>대학</th><th>권역</th><th class="num">축구</th><th>성별</th><th>선발</th><th>반영 비율</th><th>검정고시</th><th>졸업자</th></tr></thead><tbody>${
    L.map(d=>`<tr><td><a href="#${d.id}">${esc(d.short)}</a><div class="fn-sub">${esc(d.admission.unit)}</div></td><td>${esc(d.region)}</td><td class="num">${total(d)}</td><td>${esc(d.admission.gender)}</td><td>${esc(d.selection.method)}</td><td style="min-width:260px">${esc(ratioText(d))}</td><td>${esc(d.eligibility.ged)}</td><td>${esc(d.eligibility.graduates)}</td></tr>`).join("")
  }</tbody></table></div>`;
  const res=L.length?(state.view==="table"?table:`<div class="fn-grid">${cards}</div>`):`<p class="fn-empty">조건에 맞는 대학이 없습니다. 필터를 줄여 보세요.</p>`;
  if(onlyRes&&$("#fn-q")&&$("#fn-res")){$("#fn-count").textContent=`${L.length}개 대학 · 축구 ${n}명`;$("#fn-res").innerHTML=res;return;}
  $("#fn-main").innerHTML=`<div class="fn-bar">
    ${LOCKED?`<div class="fn-row"><span class="fn-label">권역</span>${["전체","서울"].map(o=>`<button type="button" class="fn-chip" data-k="region" data-v="${o}" aria-pressed="${state.region===o}">${o}</button>`).join("")}${REGIONS.slice(1).map(o=>`<a class="fn-chip fn-lockchip" href="${LOGIN}" title="로그인하면 볼 수 있어요">🔒 ${esc(o)}</a>`).join("")}</div>`:chipRow("권역","region",["전체",...REGIONS])}
    ${chipRow("학교","type",["전체","4년제","전문대"])}
    ${chipRow("선발","gender",["전체","남자","여자"])}
    <div class="fn-row"><button type="button" class="fn-chip" id="fn-ged" aria-pressed="${state.ged}">검정고시 지원 가능만</button>
      <input class="fn-input" id="fn-q" type="search" placeholder="대학·학과 검색" aria-label="대학·학과 검색" value="${esc(state.q)}">
      <select class="fn-select" id="fn-sort" aria-label="정렬"><option value="region">권역순</option><option value="quota">모집인원 많은 순</option><option value="name">가나다순</option></select>
      <button type="button" class="fn-chip" id="fn-view" aria-pressed="${state.view==="table"}">${state.view==="table"?"카드로 보기":"비교표로 보기"}</button></div>
    <div class="fn-count" id="fn-count">${L.length}개 대학 · 축구 ${n}명</div></div>
    ${LOCKED?`<div class="fn-lock"><div><b>🔒 지금은 서울 지역 대학만 보여요</b><span>일신FC 선수·학부모로 로그인하면 경기·인천, 강원, 충청, 호남, 영남까지 전국 모든 대학의 입시 자료를 볼 수 있어요.</span></div><a class="fn-lockbtn" href="${LOGIN}">로그인하고 전체 보기</a></div>`:""}
    <div style="margin-top:14px" id="fn-res">${res}</div>`;
  $("#fn-sort").value=state.sort;
  document.querySelectorAll(".fn-chip[data-k]").forEach(b=>b.onclick=()=>{state[b.dataset.k]=b.dataset.v;renderList();});
  $("#fn-ged").onclick=()=>{state.ged=!state.ged;renderList();};
  $("#fn-view").onclick=()=>{state.view=state.view==="table"?"card":"table";save();renderList();};
  $("#fn-sort").onchange=e=>{state.sort=e.target.value;save();renderList();};
  const q=$("#fn-q");q.oninput=e=>{state.q=e.target.value.trim();renderList(true);};
}
function sec(id,title,body,src,d){
  return body?`<section class="fn-sec" id="s-${id}"><div class="fn-sec-head"><h2>${title}</h2>${srcHTML(src,d)}</div>${body}</section>`:"";
}
const li=a=>a&&a.length?`<ul class="fn-list">${a.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:"";
const row=(k,v,extra="")=>v?`<dt>${k}</dt><dd>${esc(v)}${extra}</dd>`:"";
function tbl(head,rows){return `<div class="fn-table-wrap"><table class="fn-table"><thead><tr>${head.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div>`}
function renderDetail(d){
  const a=d.admission,e=d.eligibility,s=d.scoring||{},sr=s.studentRecord||{},at=s.attendance||{},pf=s.performance||{};
  const pos=(a.positions||[]).map(p=>`<span class="fn-pill">${esc(p.pos)} ${esc(p.count)}${typeof p.count==="number"?"명":""}</span>`).join("");
  const stages=(d.selection.stages||[]).map(st=>{
    const vals=stageVals(st);
    return `<div class="fn-stage" style="gap:8px"><h3>${esc([st.track,st.stage==="일괄"?"일괄 합산":st.stage,st.multiplier].filter(Boolean).join(" · "))}</h3>
      ${tbl(["반영 요소","비율","최고점","최저점"],(st.elements||[]).map(x=>`<tr><td><span class="fn-legend"><span style="--sw:${color(x.name)}">${esc(x.name)}</span></span></td><td class="num">${typeof x.ratio==="number"?x.ratio+"%":"–"}</td><td class="num">${x.max??"–"}</td><td class="num">${x.min??"–"}</td></tr>`))}
      ${st.note?`<div class="fn-sub">${esc(st.note)}</div>`:""}</div>`;}).join("");
  const grade=(sr.gradeTable||[]).length?`<div><div class="fn-muted" style="margin-bottom:6px">등급별 환산 점수</div><div class="fn-gradebar">${sr.gradeTable.map(g=>`<div><span>${esc(g.grade)}${/^\d+$/.test(g.grade)?"등급":""}</span><b>${esc(g.score)}</b></div>`).join("")}</div></div>`:"";
  const attT=(at.table||[]).length?tbl(["결석 일수","점수"],at.table.map(r=>`<tr><td>${esc(r.range??r.days??r.level??"")}</td><td class="num">${esc(r.score??r.points??"")}</td></tr>`)):"";
  const pfT=(pf.table||[]).length?tbl(["실적 구분","점수"],pf.table.map(r=>`<tr><td>${esc(r.level??r.item??"")}</td><td class="num">${esc(r.score??"")}</td></tr>`)):"";
  const elig=`<dl class="fn-dl">${row("학력",e.education)}
    <dt>출신 유형</dt><dd><div class="fn-pills">${gedPill(e.ged)}<span class="fn-pill">졸업자 ${esc(e.graduates)}</span><span class="fn-pill">외국고 ${esc(e.foreign)}</span><span class="fn-pill">방송통신고 ${esc(e.broadcastHigh)}</span></div>
    ${e.gedNote?`<div class="fn-sub" style="margin-top:6px">검정고시: ${esc(e.gedNote)}</div>`:""}${e.broadcastHighNote?`<div class="fn-sub">방송통신고: ${esc(e.broadcastHighNote)}</div>`:""}</dd>
    ${e.requirements&&e.requirements.length?`<dt>경기 실적 요건</dt><dd>${li(e.requirements)}</dd>`:""}
    ${row("실적 인정 기간",e.performancePeriod)}${row("선수 등록",e.registration)}
    ${e.other&&e.other.length?`<dt>기타</dt><dd>${li(e.other)}</dd>`:""}</dl>`;
  const sched=(d.schedule||[]).length?tbl(["일정","날짜","출처"],d.schedule.map(r=>`<tr><td>${esc(r.item)}</td><td>${esc(r.date)}</td><td>${srcHTML(r.src,d)}</td></tr>`)):"";
  const docs=(d.documents||[]).length?tbl(["서류","내용","출처"],d.documents.map(r=>`<tr><td>${esc(r.doc)}</td><td>${esc(r.note)}</td><td>${srcHTML(r.src,d)}</td></tr>`)):"";
  const toc=[["elig","지원 자격"],["sel","전형 방법"],["score","점수 산출"],["sv","학교폭력"],["cmp","비교내신"],["tie","동점자"],["sched","일정"],["docs","제출 서류"],["notes","유의사항"],["src","출처"]];
  $("#fn-main").innerHTML=`<div class="fn-detail">
    <button type="button" class="fn-back" id="fn-back">← 46개 대학 목록</button>
    <div class="fn-dhead"><div class="fn-eyebrow">${esc(d.region)} · ${esc(d.schoolType)} · ${d.year}학년도 ${esc(d.round)}</div>
      <h2 class="fn-title" style="margin:0">${esc(d.name)}</h2><div class="fn-sub">${esc(a.name)}</div>
      ${d.status!=="complete"?`<div class="fn-callout">모집요강에 일부 내용이 공개되지 않았거나 원문 판독이 어려운 항목이 있습니다. 아래 '확인되지 않은 항목'을 참고해 입학처에 직접 확인하세요.</div>`:""}</div>
    <div class="fn-key">
      <div><span>모집 단위</span><b>${esc(a.unit)}</b></div>
      <div><span>축구 모집인원</span><b>${total(d)}명</b></div>
      <div><span>선발 성별</span><b>${esc(a.gender)}</b></div>
      <div><span>선발 방법</span><b>${esc(d.selection.method)}</b></div>
      <div><span>수능 최저</span><b>${esc(d.selection.csatMinimum||"–")}</b></div>
    </div>
    <nav class="fn-toc" aria-label="목차">${toc.map(t=>`<a href="#${d.id}" data-go="s-${t[0]}">${t[1]}</a>`).join("")}</nav>
    ${sec("quota","모집 인원",`${pos?`<div class="fn-pills">${pos}</div>`:""}${a.quotaNote?`<p class="fn-muted" style="margin:0">${esc(a.quotaNote)}</p>`:""}`,a.src,d)}
    ${sec("elig","지원 자격",elig,e.src,d)}
    ${sec("sel","전형 방법과 반영 비율",stages+`<div class="fn-sub">수능 최저학력기준: ${esc(d.selection.csatMinimum||"–")}</div>`,d.selection.src,d)}
    ${sec("score","점수 산출 방법",`
      <div class="fn-stage" style="gap:10px"><div class="fn-sec-head"><h3>학생부 교과</h3>${srcHTML(sr.src,d)}</div>
      <dl class="fn-dl">${row("반영 교과",sr.subjects)}${row("반영 학기",sr.semesters)}${row("진로선택 과목",sr.careerSubjects)}${row("산출 방법",sr.formula)}</dl>${grade}</div>
      ${(at.basis||attT)?`<div class="fn-stage" style="gap:10px"><div class="fn-sec-head"><h3>출결</h3>${srcHTML(at.src,d)}</div>${at.basis?`<div>${esc(at.basis)}</div>`:""}${attT}${at.note?`<div class="fn-sub">${esc(at.note)}</div>`:""}</div>`:""}
      ${(pf.summary||pfT)?`<div class="fn-stage" style="gap:10px"><div class="fn-sec-head"><h3>경기 실적</h3>${srcHTML(pf.src,d)}</div>${pf.summary?`<div>${esc(pf.summary)}</div>`:""}${pfT}</div>`:""}
      ${s.practical?`<div class="fn-stage" style="gap:6px"><div class="fn-sec-head"><h3>실기</h3>${srcHTML(s.practical.src,d)}</div><div>${esc(s.practical.summary)}</div></div>`:""}
      ${s.interview?`<div class="fn-stage" style="gap:6px"><div class="fn-sec-head"><h3>면접</h3>${srcHTML(s.interview.src,d)}</div><div>${esc(s.interview.summary)}</div></div>`:""}
    `,"",d)}
    ${s.schoolViolence?sec("sv","학교폭력 조치사항 반영",`<div>${esc(s.schoolViolence.summary)}</div>`,s.schoolViolence.src,d):""}
    ${s.comparisonGrade?sec("cmp","비교내신",`<dl class="fn-dl">${row("적용 대상",s.comparisonGrade.targets)}${row("산출 방법",s.comparisonGrade.method)}</dl>`,s.comparisonGrade.src,d):""}
    ${s.tieBreak?sec("tie","동점자 처리",`<div>${esc(s.tieBreak)}</div>`,s.tieBreakSrc,d):""}
    ${sec("sched","전형 일정",sched,"",d)}
    ${sec("docs","제출 서류",docs,"",d)}
    ${sec("notes","유의사항",li(d.notes),"",d)}
    ${d.missing&&d.missing.length?sec("miss","확인되지 않은 항목",`<p class="fn-muted" style="margin:0">모집요강에 공개되지 않았거나 원문 판독이 어려워 정리하지 못한 내용입니다. 대학 입학처에 직접 확인하세요.</p>${li(d.missing)}`,"",d):""}
    ${sec("src","출처",`<ol class="fn-sources">${(d.sources||[]).map(x=>`<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)}</a><div class="fn-sub">${esc(x.publisher)} · 표기 ${esc(x.key)}</div></li>`).join("")}</ol>`,"",d)}
  </div>`;
  $("#fn-back").onclick=()=>{location.hash="list";};
  document.querySelectorAll(".fn-toc a").forEach(x=>x.onclick=ev=>{ev.preventDefault();const t=document.getElementById(x.dataset.go);if(t)t.scrollIntoView({behavior:"smooth",block:"start"});});
}
function stats(){
  const n=FN_DATA.reduce((a,d)=>a+total(d),0);
  const f=FN_DATA.filter(d=>/여|녀/.test(d.admission.gender)).length;
  $("#fn-stats").innerHTML=[[FN_DATA.length+"곳","선발 대학"],[n+"명","축구 모집인원"],[FN_DATA.filter(d=>d.schoolType==="전문대").length+"곳","전문대"],[f+"곳","여자축구 선발 포함"]].map(x=>`<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join("");
}
function route(){
  const id=location.hash.replace("#","");const d=FN_DATA.find(x=>x.id===id);
  if(d){renderDetail(d);const top=document.getElementById("fn-adm");if(top)window.scrollTo(0,top.getBoundingClientRect().top+window.scrollY-16);}else renderList();
}
stats();window.addEventListener("hashchange",route);route();
}).catch(()=>{const m=document.getElementById("fn-main");if(m)m.innerHTML='<p class="fn-empty">자료를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</p>';});
})();
