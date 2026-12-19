'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], main=$('#main'), modal=$('#modal');
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let saved={},persist=true;
try{saved=JSON.parse(localStorage.getItem('sts-advisor-1')||'{}')}catch{persist=false}
let g=+saved.grade||3,r=0,q=0,mode='',ticker=null,dispose=null,seq=null,unit='',item=0,choice=0,quiz=[],origin='';
const rounds=()=>BOOK[g].rounds, data=()=>rounds()[r], key=()=>g+'-'+r, photoId=j=>key()+'-'+j;
const state=()=>(saved[key()]??={a:{},checks:{},time:[3000,3000],last:0}), answered=(s,i)=>!!String(s.a[i]||'').trim(), right=(s,z,i)=>(z.accept||[z.a]).includes(+s.a[i]), count=s=>Array.from({length:24},(_,i)=>answered(s,i)).filter(Boolean).length;
function save(){saved.grade=g;try{localStorage.setItem('sts-advisor-1',JSON.stringify(saved))}catch{if(persist)note('이 브라우저에서는 학습 기록을 저장할 수 없습니다.');persist=false}}
function note(s){$('#toast').textContent=s;$('#toast').hidden=false;clearTimeout(note.t);note.t=setTimeout(()=>$('#toast').hidden=true,3000)}
const pic=(z,a='q')=>window.MEDIA?.[g+'/'+z.id+a]||'papers/'+g+'/'+z.id+a+'.webp?v=3';
const btn=(label,go,cl='',v='')=>`<button class="${cl}" data-go="${go}" data-v="${esc(v)}">${label}</button>`;
const link=(label,url)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label} <span>↗</span></a>`;
const m=()=>state().time[+(q>=20)], mm=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
const title=(t,l='')=>`<div class="title"><div><small>${g}학년${l?'　/　'+l:''}</small><h1>${t}</h1></div>${btn('← 모의고사','home','back')}</div>`;
const links=()=>`<div class="links">${link('동영상 강의',BOOK[g].qr[0])}${link('정답 및 해설 PDF',BOOK[g].qr[1])}</div>`;
const units=()=>[...new Set(rounds().flat().flatMap(z=>z.topics))], U=u=>LESSONS[u];
const pathName={essay30:'home',words:'words',picker:'home',home:'home',exam:'home',result:'review',wrongPaper:'review',solve:'review',learn:'learn',lesson:'learn',practice:'learn',guide:'guide',review:'review'};
function stop(){stopSpeech();if(ticker){clearInterval(ticker);ticker=null;save()}if(dispose){dispose();dispose=null}if(seq){clearTimeout(seq);seq=null}}
function render(page,html,scroll=true){
 stop();mode=page;main.innerHTML=html;document.body.dataset.page=page;
 $$('#nav button').forEach(b=>b.setAttribute('aria-current',String(b.dataset.go===pathName[page])));
 $('#grade').value=g;if(scroll)window.scrollTo(0,0)
}
function ask(message,go,yes='확인'){modal.innerHTML=`<h2>${message}</h2><div class="row">${btn('돌아가기','close','plain')+btn(yes,go,'primary')}</div>`;modal.showModal()}
function home(){
 const active=rounds().findIndex((set,i)=>!saved[g+'-'+i]?.done);
 const cards=rounds().map((set,i)=>{
 let s=saved[g+'-'+i],n=s?count(s):0;
 return `<article class="paperRow round${i}"><div class="book"><b>과학</b><i></i><strong>${i+1}회</strong></div><div class="paperName"><h3>실전 모의고사 ${i+1}회</h3><p>${s?.done?'객관식 '+set.slice(0,20).filter((z,j)=>right(s,z,j)).length+'개 정답':n?n+' / 24문항 입력':'객관식 20문항 · 서술형 4문항'}</p><button class="essayLink30" data-go="essay30" data-v="${i}" aria-label="${i+1}회 서술형 첨삭"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h4l2-3h6l2 3h4a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="4"/></svg>서술형 첨삭 <span aria-hidden="true">›</span></button></div><div class="row">${btn('인쇄','print','text',i)}${btn('풀이 강의','video','plain',i)}${btn('유사문제','picker','plain twins',i)}${btn(s?.done?'진단지':'채점·진단','diagnose','soft',i)}${btn(s?.done?'해설 보기':n?'이어서 풀기':'시작하기',s?.done?'answers':'enter',i===active?'primary':'plain',i)}</div></article>`}).join('');
 const first=units().find(u=>U(u).type)||units()[0];
 render('home',`<section class="hero"><div class="art">${studio(0)}</div><div class="intro"><small>전국초등과학 창의사고력대회 대비</small><h1><span>안쌤의 과학 창의사고력</span> <em>실전 모의고사</em></h1><p>나의 학년을 선택하세요.</p><div class="grades">${Object.keys(BOOK).map(a=>btn(a+'학년','grade',+a===g?'selected':'',a)).join('')}</div></div></section>
 <div class="homegrid"><section><div class="sectionhead"><h2>${g}학년 실전 모의고사</h2><span>교시별 50분</span></div>${cards}<div class="subline"><strong>교재 QR 자료</strong>${links()}</div></section>
 <aside><div class="sectionhead"><h2>오늘의 탐구</h2>${btn('전체 보기 ›','learn','text')}</div><button class="tease" data-go="lesson" data-v="${first}"><div id="preview"></div><span>${first}</span><strong>${U(first).title} <b>→</b></strong></button></aside></div>`);
 const el=$('#preview');if(U(first).type){const stopPreview=showModel(el,U(first).type),endFace=faceRun($('.art .stage'),null,'');dispose=()=>{stopPreview?.();endFace()};el.inert=true}
 if(!persist)note('현재 창을 닫으면 학습 기록이 사라질 수 있습니다.')
}
function clock(){
 if(ticker){clearInterval(ticker);ticker=null;save()}else if(m()>0){
 let part=+(q>=20),s=state(),end=Date.now()+s.time[part]*1000;
 ticker=setInterval(()=>{s.time[part]=Math.max(0,Math.ceil((end-Date.now())/1000));$('#clock').textContent=mm(s.time[part]);if(s.time[part]===0){clock();note('연습 시간이 끝났습니다. 답안을 마저 확인하세요.')}},300)
 }else{state().time[+(q>=20)]=3000;save();$('#clock').textContent=mm(3000)}
 $('#tick').textContent=ticker?'일시 정지':m()?'시간 재기':'시간 초기화'
}
function written(s,i){
 return `<section class="write"><div id="photo"></div><label>나의 서술형 답안<textarea id="written" rows="5" maxlength="3000" placeholder="사진 속 글씨를 확인하거나 답을 직접 적으세요.">${esc(s.a[i])}</textarea></label></section>`
}
function attach(s,i){
 const field=$('#written');field.oninput=()=>{s.a[i]=field.value;delete s.checks[i];if(s.writingMarks)delete s.writingMarks[i];save();if(mode==='exam')refresh();else if(mode==='essay30'){$('#checklist').hidden=true;$('#checklist').replaceChildren()}else mark()};
 if(window.mountPhoto)dispose=mountPhoto($('#photo'),photoId(i),(t,retry29)=>{if(!field.isConnected||!t.trim())return false;
 if(retry29==='replace29'){
   if(field.value.trim()&&field.value!==t&&!confirm('지금 답안을 확인한 글로 바꿀까요?'))return false;
   field.value=t;field.oninput();field.focus();return true
 }
 if(field.value.length+t.length+(field.value?1:0)>field.maxLength){note('답안이 너무 깁니다. 필요한 부분만 입력하세요.');return false}if(field.value.replace(/\s/g,'').includes(t.replace(/\s/g,''))){note('이미 입력한 내용입니다.');return}field.value+=(field.value?'\n':'')+t;field.oninput();note('사진에서 읽은 글을 먼저 확인하세요.')})
}
function refresh(){let s=state();$('#counter').textContent=count(s)+' / 24';$('.numbers .current').classList.toggle('filled',answered(s,q))}
function exam(i,keep=false){
 let s=state(),z=data()[i],resume=ticker&&Math.floor(i/20)===Math.floor(q/20);q=i;s.last=i;save();
 const grid=(from,to)=>data().slice(from,to).map((a,x)=>btn(x+from+1,'jump',(q===x+from?'current ':'')+(answered(s,x+from)?'filled':''),x+from)).join('');
 render('exam',`<div class="examtop"><div>${btn('← 목록','home','back')}<strong>${g}학년 · 실전 모의고사 ${r+1}회</strong></div><div class="timer"><b>${q>=20?2:1}교시</b><span id="clock">${mm(m())}</span><button class="plain" id="tick" data-go="clock">${m()?'시간 재기':'시간 초기화'}</button></div></div>
 <div class="testgrid"><section class="sheet"><div class="qtools"><small>${q>=20?'서술형':'객관식'}　${i+1} / 24</small><div class="row">${btn('풀이 강의','video','text',r)+btn('유사문제','pickHere','soft',i)+btn('답안 입력','all','plain mobileAns')}</div></div>
 <button class="qimage" aria-label="문제 확대" data-go="zoom"><img src="${pic(z)}" alt="${esc(z.alt)}"></button>
 <div class="response">${q<20?`<div class="choices">${[1,2,3,4,5].map(v=>btn(v+'번','answer',+s.a[q]===v?'selected':'',v)).join('')}</div>`:written(s,i)}</div>
 <div class="row between">${q?btn('← 이전','jump','plain',q-1):'<span></span>'}${q<23?btn(q===19?'2교시로 →':'다음 문항 →','jump','primary',q+1):btn('채점·진단','submit','primary')}</div></section>
 <aside class="omr"><div class="sectionhead"><h2>답안지</h2><span id="counter">${count(s)} / 24</span></div><b>1교시　객관식</b><div class="numbers">${grid(0,20)}</div><b>2교시　서술형 · 사진 또는 글</b><div class="numbers">${grid(20,24)}</div>${btn('전체 답안 입력','all','soft full')+btn('채점·진단','submit','primary full')}</aside></div>`,!keep);
 if(resume)clock();if(q>=20)attach(s,i)
}
function allAnswers(){
 let s=state();modal.innerHTML=`<div class="sectionhead"><h2>전체 답안 입력</h2>${btn('닫기','close','plain')}</div><div class="allgrid">${data().slice(0,20).map((z,i)=>`<div class="one"><b>${i+1}</b>${[1,2,3,4,5].map(v=>btn(v,'fill',+s.a[i]===v?'selected':'',i+','+v)).join('')}</div>`).join('')}</div><div class="row end allfoot"><span id="answerCount">${Object.keys(s.a).filter(j=>+j<20&&answered(s,j)).length} / 20</span>${btn('서술형 입력','jump','soft',20)+btn('채점·진단','submit','primary')}</div>`;modal.showModal()
}

// Practise the written section independently. Never submit the round or change its resume position.
function essay30(round,number){
 r=round;
 const s=state();
 q=Number.isInteger(number)&&number>=20&&number<=23?number:([20,21,22,23].includes(s.essay30)?s.essay30:20);
 s.essay30=q;save();
 const z=data()[q];
 const numbers=[20,21,22,23].map(n=>`<button type="button" data-go="essayItem30" data-v="${n}" aria-pressed="${n===q}" aria-label="${n+1}번${answered(s,n)?' 입력됨':''}">${n+1}번</button>`).join('');
 render('essay30',`<div class="examtop writtenTop30">${btn('← 목록','home','back')}<strong>${g}학년 · ${r+1}회 서술형 첨삭</strong><div class="essayTabs30" role="group" aria-label="서술형 문항">${numbers}</div></div>
 <div class="split essay30"><section class="sheet"><h3>${q+1}번 문제</h3><button class="qimage" data-go="zoom" aria-label="${q+1}번 문제 확대"><img src="${pic(z)}" alt="${esc(z.alt)}"></button></section>
 <section class="sheet">${written(s,q)}<div class="row essayActions30">${btn('첨삭·부분점수 확인','feedback30','primary')}</div><div id="checklist" tabindex="-1" hidden></div></section></div>`);
 attach(s,q);
}
function feedback30(){
 const field=$('#written'),guide=$('#checklist');
 if(!field||!guide)return;
 if(!field.value.trim()){note('사진에서 글자를 읽거나 답안을 직접 입력하세요.');field.focus();return}
 guide.hidden=false;mark();
 guide.focus({preventScroll:true});guide.scrollIntoView({block:'nearest'});
}


function writingAssessment(z,s,i){
 const text=String(s.a[i]||'').trim(), savedRows=s.writingMarks?.[i];
 const inputs=savedRows?.id===z.id?savedRows.parts:{};
 const criteria=writingGuide(g,z.id,text).map((row,k)=>{
  const raw=inputs?.[k], own=['1','0.5','0','hold'].includes(raw);
  const points=own?(raw==='hold'?null:+raw):row.suggested;
  return {...row,points,selection:own?raw:'auto',own}
 });
 const max=criteria.length, missing=criteria.filter(t=>t.points===null).length;
 const total=criteria.reduce((sum,t)=>sum+(t.points||0),0), possible=total+missing;
 const manual=criteria.every(t=>t.own&&t.points!==null);
 const summary=(missing===max?'미확정':((manual?'직접 채점 ':'예상 ')+total+(missing?'~'+possible:'')))+' / '+max+'점';
 const improve=criteria.find(t=>t.kind==='conflict'&&t.points!==1)||
   criteria.find(t=>t.points===.5)||criteria.find(t=>t.points===0)||
   criteria.find(t=>t.points===null&&t.kind!=='manual')||criteria.find(t=>t.points===null);
 return {criteria,summary,missing,improve,text}
}
function writingNote(t){
 if(t.kind==='conflict')return '다른 뜻이나 수치가 보여요. '+t.tip;
 if(t.kind==='manual')return t.tip;
 if(t.kind==='unclear')return '표현을 대조해 보세요. '+t.tip;
 return t.tip
}
function writingRow(z,s,i){
 const a=writingAssessment(z,s,i), self=s.checks[i], hasMark=a.criteria.some(t=>t.own);
 const status=self==='ok'?'확인 완료':self==='again'?'다시 공부하기':a.text||hasMark?'':'답안 확인';
 const quote=a.improve?.quote||a.criteria.find(t=>t.quote)?.quote;
 const todo=a.improve?writingNote(a.improve):'기준을 모두 짚었어요. 답과 까닭이 잘 이어지는지 읽어 보세요.';
 const short=quote?Array.from(quote).slice(0,44).join('')+(Array.from(quote).length>44?'…':''):'';
 const next=a.text||hasMark||self?todo:'답안이나 그림을 모범답안과 대조해 보세요.';
 return btn('<span class="wgTop"><b>'+z.n+'번</b><strong>'+esc(a.summary)+'</strong><span>'+status+' ›</span></span>'+
  (short?'<span class="wgExcerpt">“'+esc(short)+'”</span>':'')+
  '<span class="wgHint">'+esc(next)+'</span>','solve','wgItem',i)
}
function writingCriterion(t,k){
 const auto=t.suggested===null?'미확정':'예상 '+t.suggested+'점';
 const status=t.own?'직접 대조':({match:'근거 찾음',partial:'일부 근거',manual:'직접 확인',conflict:'다시 확인',empty:'답안 확인',unclear:'표현 확인'})[t.kind];
 const detail=t.quote?'<p class="wgQuote">내 답　<mark>'+esc(t.quote)+'</mark></p>':'';
 const note=t.points===1?'':('<p class="wgAdvice">'+esc(writingNote(t))+'</p>');
 const options=[['auto','자동 · '+auto],['1','1점 · 충족'],['0.5','0.5점 · 일부'],['0','0점 · 보완'],['hold','미확정']];
 const selector='<select aria-label="'+(k+1)+'번째 기준 점수" data-wg-index="'+k+'">'+options.map(([v,l])=>'<option value="'+v+'"'+(t.selection===v?' selected':'')+'>'+esc(l)+'</option>').join('')+'</select>';
 return '<section class="wgCriterion"><div class="wgLine"><b class="'+(t.points===1?'found':'check')+'">'+status+'</b>'+selector+'</div><div class="wgLabel">'+esc(t.label)+'</div>'+detail+note+'</section>'
}
function mark(){
 const root=$('#checklist'), s=state(),z=data()[q], a=writingAssessment(z,s,q);
 root.innerHTML='<div class="wgHead"><h3>서술형 채점 근거</h3><strong>'+esc(a.summary)+'</strong></div>'+
  '<p class="wgAbout">학습용 부분점수는 기준을 충족하면 1점, 일부만 맞으면 0.5점입니다.'+(a.missing?' 미확정 '+a.missing+'개는 각각 0~1점으로 계산합니다.':'')+'</p>'+
  '<p class="wgAbout">내 답과 아래 기준을 비교해 점수를 고르세요. 답을 고치면 다시 채점합니다.</p>'+
  a.criteria.map(writingCriterion).join('');
 root.onchange=e=>{
  const el=e.target.closest('[data-wg-index]');if(!el)return;
  const k=+el.dataset.wgIndex;
  if(!Number.isInteger(k)||!a.criteria[k]||!['auto','1','0.5','0','hold'].includes(el.value))return;
  const bank=s.writingMarks??={};
  if(bank[q]?.id!==z.id)bank[q]={id:z.id,parts:{}};
  if(el.value==='auto')delete bank[q].parts[k];else bank[q].parts[k]=el.value;
  save();mark();root.querySelector('[data-wg-index="'+k+'"]')?.focus({preventScroll:true})
 };
 $$('.self button').forEach(t=>t.className=t.dataset.v===s.checks[q]?'selected':'plain')
}


function solve(i){
 q=i;let z=data()[i],s=state();
 render('solve',`<div class="examtop">${btn('← 진단지','result','back')}<strong>${g}학년　${r+1}회　${i+1}번</strong><div class="row">${i?btn('이전','solve','plain',i-1):''}${i<23?btn('다음','solve','soft',i+1):''}</div></div>
 <div class="split"><section class="sheet"><h3>문제</h3><button class="qimage" data-go="zoom"><img src="${pic(z)}" alt="${esc(z.alt)}"></button>${q>=20?written(s,q):`<div class="myans"><b>나의 답</b><p>${esc(s.a[q]||'미입력')}</p></div>`}</section><section class="sheet"><div class="sectionhead"><h3>${q<20?'정답 '+(z.accept||[z.a]).join('·')+'번 · 해설':'모범답안과 해설'}</h3>${btn('▷ '+(r+1)+'회 강의','video','soft',r)}</div>${z.notice||z.correction?`<p class="notice">${z.notice||z.correction}</p>`:''}<button class="qimage" aria-label="해설 확대" data-go="zoomA"><img class="explanation" src="${pic(z,'a')}" alt="${esc(z.explanation)}"></button>${q>=20?`<div id="checklist"></div><div class="row self">${btn('다시 공부하기','check','plain','again')+btn('근거까지 맞음','check','plain','ok')}</div>`:''}
 <div class="pair row">${originalInkButton()+btn('풀이 듣기','read','plain')+btn(bankLabel(i,'이 문항 유사문제'),'twin','primary',i)}</div>
 ${z.topics.map(t=>`<div class="nextlearn"><small>${t}</small><h3>${U(t).title}</h3><div class="row">${btn('개념 실험실','lesson','soft',t)+btn('단원 연습','similar','plain',t)}</div></div>`).join('')}</section></div>`);
 if(i>=20){attach(s,i);mark()}
}
function review(){
 let sets=rounds().map((qs,i)=>({qs,i,s:saved[g+'-'+i]})).filter(t=>t.s?.done);
 render('review',title('오답 노트')+(sets.length?sets.map(({qs,i,s})=>{
 const missed=wrongIds(i);
 const waiting=qs.flatMap((z,j)=>(j>=20?!s.checks[j]:!answered(s,j))?[j]:[]);
 const rows=ids=>`<div class="rows noteList">${ids.map(j=>`<div><strong>${j+1}번　${esc(variant(qs[j]).skill)}</strong><span>${j>=20?s.checks[j]==='again'?'서술형 복습':'직접 확인':answered(s,j)?'오답':'미입력'}</span>${btn('해설 보기 ›','reviewq','text',i+','+j)}</div>`).join('')}</div>`;
 return `<section class="roundNote"><div class="sectionhead"><h2>실전 모의고사 ${i+1}회</h2><div class="row">${wrongVideoButton(i)}${btn('진단지','enter','soft',i)}</div></div>${missed.length?rows(missed):'<p>오답으로 표시된 문항이 없습니다.</p>'}
 ${waiting.length?`<details class="awaiting"><summary>미입력 · 확인 전 문항 ${waiting.length}개</summary>${rows(waiting)}</details>`:''}</section>`}).join(''):'<section class="blank"><h2>첫 모의고사를 풀어 볼까요?</h2><p>채점을 마치면 틀린 문항과 서술형 답안을 이곳에서 다시 볼 수 있습니다.</p>'+btn('모의고사 선택','home','primary')+'</section>'))
}
function learn(){
 render('learn',title('개념 실험실')+`<div class="labGrades" role="group" aria-label="개념 실험실 학년">${Object.keys(BOOK).map(n=>`<button data-go="labGrade" data-v="${n}" aria-pressed="${+n===g}">${n}학년</button>`).join('')}</div><div class="directory">${[...new Set([...units(),...Object.keys(LESSONS).filter(k=>LESSONS[k].extra)])].map((u,i)=>`<button data-go="lesson" data-v="${u}"><small>${String(i+1).padStart(2,'0')}　${u}</small><strong>${U(u).title}</strong><div>${U(u).type?'3D 실험':'탐구 노트'}　·　단원 연습 ${U(u).items.length}개 <b>→</b></div></button>`).join('')}</div>`)
}
function startQuiz(us){
 quiz=[...new Set(us)].flatMap(t=>U(t).items.map(x=>({...x,u:t})));item=0;choice=0;practice()
}
function guide(){
 render('guide',title('대회 안내와 준비 방법')+`<div class="guide"><article><small>2026년 시행 기준</small><h2>전국초등과학창의사고력대회</h2><p>서울교육대학교 노벨과학인재교육센터가 주최하는 대회입니다. 교과에서 배운 원리를 낯선 상황에 적용하고, 관찰한 결과를 근거로 자신의 생각을 설명합니다.</p><dl><dt>참가 대상</dt><dd>초등 3~6학년 학생과 같은 나이의 학교 밖 청소년</dd><dt>출제 범위</dt><dd>이전 학년 전 과정부터 ${g}학년 1학기까지</dd><dt>1교시</dt><dd>50분 · 5지선다형 20문항</dd><dt>2교시</dt><dd>50분 · 서술형 4문항</dd><dt>평가</dt><dd>두 교시 합산 점수로 순위를 정하며 동점이면 서술형 성적을 먼저 비교합니다.</dd></dl><p>2026년 대회는 7월 12일에 열렸습니다. 다음 대회 일정과 범위는 새 요강에서 확인하세요.</p><div class="links">${link('대회 공식 홈페이지','http://www.koreasts.com/snue/home.php')+link('대회 요강','http://www.koreasts.com/snue/info/science.php')+link('평가 기준','http://www.koreasts.com/snue/est/est_science.php')}</div></article>
 <article><small>안쌤의 연습법</small><h2>관찰한 사실에서 답의 근거 찾기</h2><h3>01　문제에서 바꾼 조건에 표시하기</h3><p>화분 두 개의 자란 키가 다릅니다. 햇빛의 영향인지 알고 싶다면 물의 양과 흙, 처음 키가 같았는지 먼저 확인합니다.</p><h3>02　표의 숫자를 문장으로 바꾸기</h3><p>‘더 많이 자랐다’에서 한 걸음 더 나아가세요. ‘같은 일주일 동안 햇빛을 받은 쪽이 3 cm 더 자랐다’처럼 기준과 차이를 함께 적습니다.</p><h3>03　서술형은 결론과 근거를 짝짓기</h3><p>먼저 결론을 한 줄로 쓰고 그림이나 표에서 근거를 찾습니다. 두 조건이 함께 달라졌다면 원인이 하나라고 단정할 수 없는 까닭도 덧붙입니다.</p>${btn('모의고사로 연습하기','home','primary')}</article></div>`)
}

// Local rig uses the original eye outlines and a solid mouth with a separate moving jaw.
function faceParts(kind){
 const n=['experiment','teach','hello'].indexOf(kind);
 const pos=[[[119,130,51,23,1],[286,132,61,24,3]],[[118,122,52,25,-1],[286,124,61,25,3]],[[127,131,56,25,-5],[296,120,59,25,-7]]][n];
 const [x,y,w,h,deg]=[[211,245,63,36,-2],[220,232,54,69,-7],[227,229,61,70,-10]][n];
 return `<g class="inkFace" transform="scale(.29384) translate(310 205)">
 <defs><linearGradient id="skinLid" x1="0" x2=".25" y2="1"><stop stop-color="#efad87"/><stop offset=".68" stop-color="#ffd2b4"/><stop offset="1" stop-color="#efac89"/></linearGradient>
 <radialGradient id="chin" cx=".42" cy=".3" r=".73"><stop stop-color="#ffd3b7"/><stop offset=".7" stop-color="#fdc7a5"/><stop offset=".84" stop-color="#f9bf9c"/><stop offset="1" stop-color="#f8bc99" stop-opacity="0"/></radialGradient>
 <linearGradient id="jawShade" x1="0" y1=".2" x2=".75" y2=".68"><stop stop-color="#ffc9ab"/><stop offset=".5" stop-color="#ffceaf"/><stop offset="1" stop-color="#fdc4a1"/></linearGradient>\n <linearGradient id="lips" x1="0" x2="0" y2="1"><stop stop-color="#510e10"/><stop offset=".62" stop-color="#892025"/><stop offset="1" stop-color="#bf3938"/></linearGradient>
 <clipPath id="mouthWindow"><path class="opening"/></clipPath></defs>
 ${pos.map(([ex,ey,rx,ry,angle])=>`<g class="eyelid" transform="translate(${ex} ${ey}) rotate(${angle}) scale(${rx/50} ${ry/24})"><path class="lid" fill="url(#skinLid)"/><path class="lash" fill="none" stroke="#351b15" stroke-linecap="round" stroke-width="4.5"/></g>`).join('')}
 <g class="movingJaw" transform="translate(${x} ${y}) rotate(${deg})">
 <path d="M${-w-13} -12 Q0 -15 ${w+14} -11 Q${w+8} ${h+14} 0 ${h+18} Q${-w-10} ${h+8} ${-w-13} -12Z" fill="url(#chin)"/>
 <path d="M${-w-7} -6 Q0 -7 ${w+6} -5 Q${w-3} ${h+23} 0 ${h+6} Q${-w+13} ${h+1} ${-w-7} -6Z" fill="url(#jawShade)"/>
 <path d="M${-w-6} -5 L${w+4} -5 Q${w-12} ${h+4} 0 ${h+6} Q${-w/2} ${h+9} ${-w-6} -5" fill="url(#jawShade)"/>
 <path class="smileShadow" stroke="#d68864" fill="none" stroke-width="3.4" stroke-linecap="round"/>
 <path class="lips" fill="url(#lips)" stroke="#67251b" stroke-linejoin="round" stroke-width="4.4"/>
 <g clip-path="url(#mouthWindow)"><ellipse class="tongue" fill="#c34447" cx="0" cy="26" rx="32" ry="10"/><path fill="#fffdf8" class="teeth"/></g>
 </g></g>`
}
function faceRun(root,voice,line){
 let face=root?.querySelector('.inkFace');if(!face)return ()=>{};
 if(!voice)face.querySelector('.movingJaw').style.display='none';
 const lids=[...face.querySelectorAll('.eyelid')],lip=face.querySelector('.lips'),windowPath=face.querySelector('.opening'),teeth=face.querySelector('.teeth'),tongue=face.querySelector('.tongue'),chin=face.querySelector('.smileShadow');
 let frame=0,last=-1,elapsed=0,stamp=0,blink=1.17,frozen=false,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const draw=(op,cl,round)=>{
  for(const eye of lids){
   eye.style.display=cl<.015?'none':'';
   if(cl<.015)continue;
   const y=-3+12*cl;
   const edge=`M-51 ${y} Q-47 ${-28+41*cl} 0 ${-26+40*cl} Q39 ${-26+40*cl} 51 ${y}`;
   eye.querySelector('.lid').setAttribute('d',edge+' L52 -4 Q39 -31 0 -30 Q-42 -30 -52 -3 Z');
   eye.querySelector('.lash').setAttribute('d',edge);
   if(cl>.65){
    eye.querySelector('.lid').setAttribute('d','M-57 0 Q-47 -38 0 -33 Q50 -33 57 0 Q48 34 0 31 Q-54 31 -57 0Z');
    eye.querySelector('.lash').setAttribute('d','M-49 3 Q-12 20 48 4')
   }
  }
  const w=51+4*op-14*round,base=7+2*round,mid=base+5-8*op,H=base+8+37*op;
  const l=op<.09?`M-48 4 Q0 19 48 3 Q0 23 -48 4Z`:`M${-w} ${base-2} Q0 ${mid+6} ${w} ${base-3} C${w*.66} ${H+4} ${-w*.6} ${H+4} ${-w} ${base-2}Z`;
  lip.setAttribute('d',l);windowPath.setAttribute('d',l);tongue.setAttribute('cy',H+1);
  tongue.parentNode.style.display=op<.09?'none':'';
  chin.style.visibility=op<.12?'hidden':'';
  teeth.setAttribute('d',`M${-w+7} -7H${w-8}V${base-2}Q0 ${base+12+5*op} ${-w+7} ${base-2}Z`);
  chin.setAttribute('d',`M-19 ${H+7}Q0 ${H+15} 20 ${H+7}`)
 };
 const tick=t=>{
  if(!face.isConnected)return;
  if(!stamp)stamp=t;const dt=Math.min(80,t-stamp);stamp=t;
  if(!frozen&&!document.hidden&&(!still||root.classList.contains('manualplay'))){
   elapsed+=dt/1000;
   if(t-last>=22){last=t;
    let u=elapsed-blink,cl=u>=0&&u<.225?Math.sin(Math.PI*u/.225):0;
    if(u>=.225)blink=elapsed+2.4+Math.random()*2.6;
    let sec=voice?.currentTime||0,idx=Math.floor(sec*24);
    const a=sec*24-idx,at=i=>Number(line?.[i]||0)/9;
    const op=voice&&!voice.paused&&!voice.ended?at(idx)*(1-a)+at(idx+1)*a:0;
    draw(op,cl,op*(.5+.5*Math.sin(sec*14)))
   }
  }
  frame=requestAnimationFrame(tick)
 };
 draw(0,0,0);frame=requestAnimationFrame(tick);
 root.freezeFace=v=>{frozen=v;if(v)draw(0,0,0)};
 return ()=>cancelAnimationFrame(frame)
}

let theaterStop=null;
function video(i,onlyWrong=false){
 stopSpeech();if(ticker)clock();
 const src=BOOK[g].videos[i],list=rounds()[i],times=BOOK[g].chapters[i];
 const ids=onlyWrong?wrongIds(i):list.map((_,j)=>j);
 if(!ids.length){note('복습할 오답이 없습니다.');return}
 const mem=(onlyWrong?'wrong-movie-':'movie-')+g+'-'+i,signature=ids.join(',');
 const stamp=j=>mm(Math.floor(times[j])),direct=!onlyWrong&&['solve','exam'].includes(mode)&&r===i;
 const indexAt=t=>{
  let j=times.length-1;while(j>0&&times[j]>t+.001)j--;return j
 };
 const last=saved[mem],first=ids[0],tail=ids[ids.length-1];
 const resume=Number(last?.t)||0;
 const canResume=onlyWrong&&last?.signature===signature&&resume>=times[first]&&ids.includes(indexAt(resume));
 let pending=onlyWrong?(canResume?resume:times[first]):direct?times[q]:resume;
 let at=indexAt(pending),zoom=100,completed=false,closed=false,watchdog;
 modal.classList.add('theater');modal.classList.toggle('wrongs',onlyWrong);
 const head=onlyWrong?`<div class="reviewhead"><small>${g}학년 ${i+1}회</small> 오답 풀이 <b id="queueCount"></b></div>`:`<div><small>${g}학년</small>　실전 모의고사 ${i+1}회 <span>풀이 강의</span></div>`;
 modal.innerHTML=`<div class="filmhead">${head}<div class="inkTitleActions"><button type="button" id="videoPen" class="inkLaunch plain">손글씨 풀이</button>${btn('닫기 ×','close','plain')}</div></div>
 <div class="cinema"><section class="manuscript"><div class="pager"><button data-slide="-1" aria-label="이전 문항 풀이로 이동" title="이전 문항">‹<span>이전</span></button><select id="folio" aria-label="문항 번호와 시작 시간">${ids.map(j=>`<option value="${j}">${j+1}번 · ${stamp(j)}</option>`).join('')}</select><button data-slide="1" aria-label="다음 문항 풀이로 이동" title="다음 문항"><span>다음</span>›</button><button data-zoom="-1" aria-label="축소">−</button><output>100%</output><button data-zoom="1" aria-label="확대">＋</button></div>
 <div id="leaf" tabindex="0" aria-label="시험지 보기"><img id="paperleaf"></div></section>
 <section class="watch"><video controls playsinline preload="metadata" src="${esc(src)}"></video>
 <div class="watchrow"><button id="rewind">↶ 10초</button><select aria-label="강의 속도" id="rate">${[.75,1,1.25,1.5,1.75,2].map(t=>`<option value="${t}" ${t===1?'selected':''}>${t}배속</option>`).join('')}</select><button id="ffwd">10초 ↷</button></div>
 <div id="videoMsg" role="status"></div>
 <section class="sheetnav"><b>${onlyWrong?'틀린 문항':'시험지 문항 선택'}</b><div>${ids.map(j=>`<button data-sheet="${j}" title="${j+1}번 풀이 · ${stamp(j)}">${j+1}</button>`).join('')}</div><p id="under"></p></section>
 ${onlyWrong?'':`<div class="links">${link('강의 새 창',src)+link('강의 목록',BOOK[g].qr[0])}</div>`}
 </section></div>`;
 modal.showModal();const v=modal.querySelector('video'),leaf=$('#leaf'),img=$('#paperleaf'),f=$('#folio'),msg=$('#videoMsg');
 $('#videoPen').onclick=()=>{v.pause();openInk(inkFromExam(i,at))};
 function displayPage(j){
  if(!ids.includes(j))return;
  at=j;f.value=at;let z=list[at];img.alt=z.alt;img.src=pic(z);leaf.scrollTo(0,0);
  $$('[data-sheet]').forEach(b=>{const selected=+b.dataset.sheet===at;b.classList.toggle('selected',selected);b.setAttribute('aria-current',String(selected))});
  $('#under').textContent=z.n+'번　'+z.topics.join(' · ')+'　·　'+stamp(at);
  if(onlyWrong)$('#queueCount').textContent=(ids.indexOf(at)+1)+' / '+ids.length;
  $$('[data-slide]')[0].disabled=at===first;$$('[data-slide]')[1].disabled=at===tail
 }
 function applyPending(){
  if(pending===null||!v.readyState||closed)return;
  const target=pending;pending=null;
  if(Number.isFinite(v.duration)&&target>=v.duration){displayPage(first);v.currentTime=onlyWrong?times[first]:0;return}
  if(target!==v.currentTime)v.currentTime=target
 }
 function seek(j,t){
  if(closed||!ids.includes(j))return;
  if(completed){completed=false;msg.replaceChildren();msg.classList.remove('queueDone')}
  displayPage(j);pending=t;applyPending()
 }
 function page(j){seek(j,times[j])}
 function step(dir){
  const j=ids[ids.indexOf(at)+dir];if(j!==undefined)page(j)
 }
 function record(){
  if(onlyWrong&&(completed||v.ended)){delete saved[mem];save();return}
  const t=v.ended?0:pending??v.currentTime;
  saved[mem]=onlyWrong?{idx:at,t,signature}:{idx:indexAt(t),t};save()
 }
 function finishList(){
  if(completed||closed)return;
  completed=true;v.pause();
  saved['viewed-wrong-'+g+'-'+i]=signature;record();
  if(mode==='result'&&i===r)refreshBank();
  if(at!==tail)displayPage(tail);
  // A seek across the last boundary can land on a correct question. Keep the final frame within the review.
  const end=times[tail+1];
  if(end!==undefined&&v.currentTime>=end-.001)v.currentTime=end-.18;
  msg.classList.add('queueDone');
  const pool=paperSet(i),retry=pool.every(a=>saved.drilled?.[a.uid]);
  msg.innerHTML=`<div><strong>오답 풀이 ${ids.length}문항 시청 완료</strong><button type="button">처음부터 다시 보기</button></div>${btn('유사문제 시험지 '+(retry?'다시 풀기':'풀기')+' <b>'+pool.length+'문항 →</b>','wrongSheet','primary',i)}`;
  msg.scrollIntoView({block:'nearest'});
  msg.querySelector('button').onclick=()=>{page(first);v.play().catch(()=>{})}
 }
 function follow(){
  if(closed||completed||pending!==null||v.seeking||!v.readyState)return;
  const t=v.currentTime,j=indexAt(t);
  if(onlyWrong){
   if(t<times[first]-.01){page(first);return}
   if(!ids.includes(j)){
    const next=ids.find(k=>k>j);
    if(next===undefined)finishList();else page(next);
    return
   }
  }
  if(j!==at)displayPage(j)
 }
 f.onchange=()=>page(+f.value);
 $$('[data-sheet]').forEach(b=>b.onclick=()=>page(+b.dataset.sheet));
 $$('[data-slide]').forEach(b=>b.onclick=()=>step(+b.dataset.slide));
 $$('[data-zoom]').forEach(b=>b.onclick=()=>{zoom=Math.min(275,Math.max(75,zoom+25*b.dataset.zoom));img.style.width=zoom+'%';$('.pager output').textContent=zoom+'%'});
 function move(seconds){
  let t=(pending??v.currentTime)+seconds,j=at;
  if(onlyWrong){
   // The skip controls measure time in this playlist, excluding omitted chapters.
   while(t<times[j]){
    const prev=ids[ids.indexOf(j)-1];
    if(prev===undefined){t=times[j];break}
    t=times[prev+1]-(times[j]-t);j=prev
   }
   while(t>=(times[j+1]??v.duration)){
    const next=ids[ids.indexOf(j)+1];
    if(next===undefined){finishList();return}
    t=times[next]+t-times[j+1];j=next
   }
  }else{
   t=Math.max(0,Math.min(t,Number.isFinite(v.duration)?v.duration-.01:Infinity));j=indexAt(t)
  }
  seek(j,t)
 }
 $('#rewind').onclick=()=>move(-10);$('#ffwd').onclick=()=>move(10);$('#rate').onchange=e=>v.playbackRate=+e.target.value;
 v.onloadedmetadata=applyPending;
 v.ontimeupdate=v.onseeked=follow;
 v.onended=onlyWrong?finishList:record;
 if(onlyWrong){
  v.onplay=()=>{if(completed)page(first)};
  // Native timeupdate may be four frames per second. Check the boundary more often in foreground playback.
  watchdog=setInterval(()=>{if(!v.paused)follow()},45);
 }
 window.addEventListener('pagehide',record);
 v.onpause=record;v.onerror=()=>{msg.textContent='강의를 재생할 수 없습니다. 인터넷 연결을 확인하세요.'};
 const keyboard=e=>{if(e.target.matches('video,select'))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}};
 modal.addEventListener('keydown',keyboard);
 theaterStop=()=>{
  closed=true;clearInterval(watchdog);record();
  v.onpause=v.onerror=v.onloadedmetadata=v.ontimeupdate=v.onseeked=v.onended=v.onplay=null;
  window.removeEventListener('pagehide',record);modal.removeEventListener('keydown',keyboard);modal.classList.remove('theater','wrongs');theaterStop=null
 };
 displayPage(at);applyPending();v.play().catch(()=>{})
}

const variant=(z,grade=g)=>VARIANTS[grade+'-'+z.id];
function assessed(group,groupGrade=g){
 let stat={};for(let {set,s} of group)for(let i=0;i<20;i++){
  let z=set[i],p=variant(z,groupGrade).process,b=stat[p]??={n:0,a:0,miss:[],blank:0};b.n++;
  if(right(s,z,i))b.a++;else {b.miss.push(z);if(!answered(s,i))b.blank++}
 }
 return Object.entries(stat).sort((a,b)=>a[1].a/Math.max(1,a[1].n-a[1].blank)-b[1].a/Math.max(1,b[1].n-b[1].blank))
}
function pickUp(i){
 r=i;
 if(state().done){result();return}
 exam(state().last);
 allAnswers();
}
function result(){
 const s=state(),set=data(),mc=set.slice(0,20),n=mc.filter((z,i)=>right(s,z,i)).length;
 const blanks=mc.filter((z,i)=>!answered(s,i)).length,manual=Object.values(s.checks).filter(k=>k==='ok').length;
 const errors=wrongIds();
 const feedback=errors.map(i=>{const z=set[i],t=variant(z);return `<div><b>${z.n}번</b><span>${esc(t.skill)}</span><span>${esc(t.process)}</span><strong>${i<20?s.a[i]+' → '+(z.accept||[z.a]).join('·'):'서술형'}</strong></div>`}).join('');
 const info=set.find(z=>z.notice)?.notice;
 const areas=[...new Set(mc.map(z=>z.area))].map(a=>[a,{a:mc.filter((z,i)=>z.area===a&&right(s,z,i)).length,n:mc.filter(z=>z.area===a).length}]);
 const processes=assessed([{set,s}]),weak=processes.find(([_,a])=>a.miss.length>a.blank);
 const bars=entries=>entries.map(([k,t])=>`<div class="bar"><b>${k}</b><i><span style="width:${100*t.a/t.n}%"></span></i><strong>${t.a} / ${t.n}</strong></div>`).join('');
 const sets=rounds().map((set,i)=>({set,s:saved[g+'-'+i]})).filter(d=>d.s?.done);
 let common=[];
 if(sets.length>1){
  const wrong=sets.map(({set,s})=>new Set(set.slice(0,20).filter((z,i)=>answered(s,i)&&!right(s,z,i)).map(z=>z.area+' · '+variant(z).process)));
  common=[...wrong[0]].filter(k=>wrong[1].has(k))
 }
 const msg=blanks?'빈 답안을 먼저 확인하세요.':'객관식 전 문항을 맞혔습니다.';
 const advise={'자료 해석':'표의 단위와 축을 먼저 찾고 두 값의 차이를 말로 풀어 보세요.','실험 설계':'바꿀 조건 하나에 동그라미를 치고, 같게 둘 조건에는 밑줄을 그으세요.','과학적 추론':'관찰한 사실을 한 줄로 적고, 그 사실로 설명할 수 있는 결론을 고르세요.','창의적 적용':'낯선 상황에서 이미 아는 원리가 쓰인 부분을 먼저 짚으세요.','개념 이해':'보기마다 어떤 과학 원리와 연결되는지 한 문장으로 설명하세요.'};
 const lead=weak?weak[1].miss.find(z=>answered(s,z.n-1)):set[errors[0]];
 render('result','<div class="reportBrand"><img src="assets/anssaem.png" width="366" height="53" alt="안쌤 영재교육연구소"><span>안쌤의 과학 창의사고력 실전 모의고사</span></div>'+title('모의고사 진단지','실전 모의고사 '+(r+1)+'회')+`<section class="score"><div class="total"><small>객관식 정답</small><div><strong>${n}</strong> / 20</div><p>오답 ${20-n-blanks}　미입력 ${blanks}<br>서술형 스스로 확인 ${manual} / 4</p></div><div class="chart"><h3>영역별 정답</h3>${bars(areas)}</div><div class="chart thinking"><h3>사고 과정별 정답</h3>${bars(processes)}</div></section>
 ${info?`<p class="notice">${info}</p>`:''}<div class="coach"><div><b>${weak?weak[0]+' 연습부터 시작하세요.':errors.length?'서술형 답안의 근거를 보충하세요.':msg}</b><p>${weak?advise[weak[0]]:blanks?'미입력은 오답과 구분해서 표시했습니다.':'서술형은 답과 이유가 모두 맞는지 확인하세요.'}</p>
 ${lead?`<p><strong>${lead.n}번</strong>　${esc(variant(lead).skill)}</p>`:''}
 ${sets.length>1?`<p><strong>두 회차 모두 틀린 유형</strong>　${common.join(' / ')||'없음'}</p>`:''}</div>
 <div class="row reviewTools">${wrongVideoButton(r)}${btn('답안 수정','editAnswers','plain')}</div></div>
 <section id="bank"></section><div class="sectionhead"><h2>문항별 해설</h2><div class="row">${btn('전체 강의','video','soft',r)+btn('인쇄 · PDF','reportprint','plain')}</div></div>
 <div class="reviewnums">${set.map((z,i)=>btn((i+1)+' <span>'+(i>=20?(s.checks[i]==='ok'?'확인':s.checks[i]==='again'?'복습':'대조'):right(s,z,i)?'○':answered(s,i)?'×':'미입력')+'</span>','solve',i>=20?'manual':right(s,z,i)?'yes':'no',i)).join('')}</div>
 <div class="sectionhead wgSections"><h2>서술형 채점 근거</h2><span>답안을 눌러 기준별 점수 확인</span></div>
 <p class="wgCaption">학습용 예상 점수입니다. 그림이나 해석이 필요한 답은 점수를 범위로 표시합니다.</p>
 <div class="essayrows">${set.slice(20).map((z,h)=>writingRow(z,s,h+20)).join('')}</div>
 <section class="printSkills"><h2>복습할 유형</h2>${errors.length?`<div class="legend"><b>문항</b><span>부족한 유형</span><span>사고 과정</span><strong>내 답 → 정답</strong></div>${feedback}`:'<p>현재 오답으로 표시된 문항이 없습니다.</p>'}</section>
 <div class="subline">${btn('다시 풀기','reset','plain')+links()}</div>`)
 refreshBank()
}
function goBack(){
 if(origin==='words')return dictionary('',true);
 if(origin==='home')return home();
 if(origin==='solve')solve(q);else if(origin==='result')result();else if(origin==='exam')exam(q);else if(origin==='review')review();else learn()
}
function practice(){
 const a=quiz[item],open=!a.a;
 const nav=`<div class="examtop">${btn('← '+({solve:'문항 해설',result:'진단지',exam:'시험지',review:'오답 노트',home:'모의고사'}[origin]||'개념 목록'),'return','back')}<strong>${g}학년　${a.uid?'유사문제':'단원 연습'}</strong><b>${item+1} / ${quiz.length}</b></div>`;
 const essay=`<label>나의 풀이<textarea maxlength="3000" rows="6" placeholder="주장을 뒷받침하는 까닭을 적으세요.">${esc(a.draft||'')}</textarea></label>${choice?'':btn('모범답안과 비교','compare','primary full')}`;
 const options=`<div class="options">${a.choices.map((s,i)=>btn('<i>'+(i+1)+'</i>'+esc(s),'pick',choice?(a.a===i+1?'good':choice===i+1?'bad':''):'',i+1)).join('')}</div>`;
 render('practice',nav+`<section class="practice"><small>${a.from?a.from+' · 유사문제 '+(a.b+1)+(saved.drilled?.[a.uid]&&!choice?' · 다시 풀기':'')+'　/　':''}${a.u}</small><h2>${esc(a.q)}</h2>${open?essay:options}
 ${choice?`<div class="why"><h3>${open?'모범답안':choice===a.a?'정답입니다.':'정답은 '+a.a+'번입니다.'}</h3>
 ${open?`<p>${esc(a.example)}</p><h3>채점 기준</h3>${a.criteria.map(t=>`<label><input type="checkbox"> ${esc(t)}</label>`).join('')}`:''}<p>${esc(a.why)}</p>${inkButton(a)} ${btn('▷ 풀이 듣기','read','plain')}</div>
 <div class="row between">${btn('개념 다시 보기','replay','plain',a.u)+btn(item===quiz.length-1?'결과 보기':'다음 문제 →','proceed','primary')}</div>`:''}</section>`,!choice);
 if(open){
  const field=$('.practice textarea');field.readOnly=!!choice;field.oninput=e=>a.draft=e.target.value
 }
}
function proceed(){
 if(++item<quiz.length){choice=quiz[item].picked||0;practice();return}
 const mc=quiz.filter(z=>z.a);
 render('practice',title(quiz[0].uid?'유사문제 결과':'단원 연습 결과')+`<div class="blank"><h2>${mc.length?'객관식 '+mc.length+'문제 중 '+mc.filter(a=>a.a===a.picked).length+'문제 정답':''}${quiz.length>mc.length?'　서술형 '+(quiz.length-mc.length)+'문제 비교 완료':''}</h2><div class="resulttools">${btn(origin==='result'?'진단지로 돌아가기':'학습으로 돌아가기','return','plain')}${quiz[0].uid&&bankItems(wrongIds().length?wrongIds():allIds(),true).length?btn('새로운 문제로 더 공부하기','fresh','primary'):''}</div></div><div class="rows">${quiz.map((a,i)=>`<div><strong>${a.from?a.from+' · '+(a.b+1):i+1+'.'}　${a.u}</strong><span>${!a.a?'서술형':a.picked===a.a?'정답':'오답'}</span>${btn('해설 확인','checkquiz','text',i)}</div>`).join('')}</div>`)
}

const allIds=()=>data().map((_,i)=>i);
function wrongIds(round=r){
 const s=saved[g+'-'+round];if(!s)return [];
 return rounds()[round].flatMap((z,i)=>(i<20?answered(s,i)&&!right(s,z,i):s.checks[i]==='again')?[i]:[])
}
function wrongVideoButton(i){
 const n=wrongIds(i).length;
 return n?btn('<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path fill="currentColor" d="M3 1.8Q3 1 4 1.5l10 6q1 .5 0 1l-10 6q-1 .5-1-.5Z"/></svg>오답 강의 이어보기 <b>'+n+'문항</b>','wrongVideo','primary wrongPlay',i):''
}
function bankLabel(i,label){
 return bankItems([i],true).length?label:'푼 문제 다시 보기'
}
const bankHidden=()=>saved.hideSolved!==false;
function bankItems(ids,filter=bankHidden(),round=r){
 const lists=ids.map(idx=>{
  const z=rounds()[round][idx],id=g+'-'+z.id;
  return [VARIANTS[id],MORE[id],...(EXTRA[id]||[])].map((src,b)=>({...src,uid:id+'-'+b,idx,b,u:z.topics[0],from:'모의고사 '+(round+1)+'회 '+z.n+'번',round,grade:g}))
 });
 return lists.flat().filter(a=>!filter||!saved.drilled?.[a.uid]).sort((a,b)=>a.b-b.b)
}
function remember(){
 const a=quiz[item];if(!a?.uid)return;
 if(saved.paperDraft)delete saved.paperDraft[a.uid];
 const rec=saved.drilled??={};rec[a.uid]={ans:a.picked,ok:a.a?a.picked===a.a:null};save()
}
function runBank(ids){
 quiz=bankItems(ids);
 if(!quiz.length){
  if(!ids.length)return;
  ask('선택한 문항의 유사문제를 모두 풀었습니다.','redoBank','푼 문제 다시 보기');
  $('#modal [data-go="redoBank"]').dataset.v=ids.join(',');return
 }
 item=choice=0;practice()
}
function bankPanel(){
 const wrong=wrongIds(),s=state(),count=bankItems(wrong).length,all=bankItems(allIds()).length;
 const ongoing=paperSet(r).some(a=>hasPaperAnswer(saved.paperDraft?.[a.uid]));
 const viewed=saved['viewed-wrong-'+key()]===wrong.join(',');
 const action=ongoing||viewed?btn(ongoing?'시험지 이어 풀기 →':count?'유사문제 시험지 풀기 →':'시험지 다시 풀기 →','wrongSheet','primary',r):
  count?btn(bankHidden()?'오답 유사문제 풀기 →':'오답 유사문제 다시 풀기 →','weak','primary'):'<strong>복습 완료 ✓</strong>';
 const rows=ids=>ids.map(i=>{
  const z=data()[i],left=bankItems([i]),b=left[0],a=variant(z);
  if(!b)return '';
  return `<div class="simline"><b>${i+1}번</b><div><strong>${esc(a.skill)}</strong><small>${esc(z.area)} · ${esc(a.process)}　${left.length}문제${bankHidden()?'':' (푼 문제 '+(left.length-bankItems([i],true).length)+'개)'}</small></div><div class="bankActions">${btn('해설','solve','text',i)}${btn('풀기 ›','twin','soft',i)}</div></div>`
 }).join('');
 const others=allIds().filter(i=>!wrong.includes(i));
 let preview=bankItems(wrong)[0];
 return `<div class="studyhead"><h2>새로운 문제로 더 공부하기</h2>
 <label class="hidecheck"><input type="checkbox" id="hideSolved" ${bankHidden()?'checked':''}>이미 푼 문제 숨기기</label></div>
 ${wrong.length?`<div class="bankstart"><div><strong>틀린 문제 ${wrong.length}개</strong><span>　유사문제 ${count}개</span></div>${action}</div>
 ${preview?`<div class="peek"><b>${preview.from} 유사문제</b><p>${esc(preview.q)}</p>${btn('이 문제부터 풀기 ›','twin','text',preview.idx)}</div>`:'<p class="bankdone finished">틀린 문항에 연결된 문제를 모두 풀었습니다.</p>'}
 ${rows(wrong)}`:`<p class="bankdone">${data().slice(0,20).every((z,i)=>!answered(s,i))?'채점한 객관식 답안이 없습니다.':'현재 오답으로 표시된 문항이 없습니다.'}</p>`}
 <details class="morebank" ${wrong.length?'':'open'}><summary>${wrong.length?'다른 문항의 유사문제':'문항별 유사문제'}　${all-count}개</summary>
 ${all?btn('이번 회차 유사문제 '+all+'개 풀기','similarAll','soft'):''}
 ${rows(others)||'<p>남은 문제가 없습니다.</p>'}</details>`
}
function refreshBank(){
 const el=$('#bank');
 if(!el)return;
 el.innerHTML=bankPanel();
 $('#hideSolved').onchange=e=>{saved.hideSolved=e.target.checked;save();refreshBank();$('#hideSolved').focus({preventScroll:true})}
}
function nextFresh(){
 const ids=wrongIds(),pool=bankItems(ids.length?ids:allIds(),true);
 if(!pool.length){goBack();return}
 quiz=pool;choice=item=0;practice()
}

// Keep the original exam and this follow-up sheet independent, including unsubmitted work.
let paper;
const hasPaperAnswer=a=>!!String(a??'').trim();
function paperSet(round){
 const ids=wrongIds(round),fresh=bankItems(ids,bankHidden(),round);
 return fresh.length?fresh:bankItems(ids,false,round)
}
function openWrongSheet(round){
 const items=paperSet(round);
 if(!items.length){note('이 회차에는 복습할 오답이 없습니다.');return}
 pkStartPaper(round,items)
}
function pkStartPaper(round,items,pick=null,seen=new Set()){
 if(!items.length){note('조건에 맞는 유사문제가 없습니다.');return}
 r=round;
 const drafts=saved.paperDraft??={};
 items.forEach(a=>seen.add(a.uid));
 paper={items,answers:items.map(a=>drafts[a.uid]??''),done:false,pick,seen};
 renderPaper()
}
function pkFreshFor(i){
 return bankItems([i],bankHidden(),r).find(a=>!paper.seen.has(a.uid))
}
function pkNextPaper(){
 if(mode!=='wrongPaper')return;
 const ids=[...new Set(paper.items.map(a=>a.idx))];
 const next=ids.map(pkFreshFor),blocked=next.findIndex(a=>!a);
 if(blocked>=0){
  note(next.some(Boolean)?`모의고사 ${ids[blocked]+1}번에 남은 새 문제가 없습니다. 번호를 다시 골라 주세요.`:'이 번호로 준비한 문제를 모두 담았습니다. 다른 번호를 골라 주세요.');
  return;
 }
 pkStartPaper(r,next,paper.pick,paper.seen);
}
function paperJump(j){
 const el=$('#wp'+j);if(!el)return;
 el.focus({preventScroll:true});el.scrollIntoView({block:'start'})
}
function paperSubmitCount(){
 const {answers,items}=paper,done=answers.filter(hasPaperAnswer).length;
 $('#sheetProgress').textContent=done+' / '+items.length+'문항';
 $('#paperMeter').value=done
}
function writePaper(j,ans){
 const {answers,items}=paper,uid=items[j].uid;
 answers[j]=ans;
 if(hasPaperAnswer(ans))saved.paperDraft[uid]=ans;else delete saved.paperDraft[uid];
 const idx=$('#wpIndex'+j);idx.classList.toggle('written',hasPaperAnswer(ans));
 idx.setAttribute('aria-label',(j+1)+'번 '+(hasPaperAnswer(ans)?'입력 완료':'미입력'));
 paperSubmitCount();save()
}
function submitPaper(){
 if(mode!=='wrongPaper'||paper.done)return;
 const missing=paper.answers.filter(a=>!hasPaperAnswer(a)).length;
 if(missing===paper.items.length){paperJump(0);note('답을 입력한 뒤 채점하세요.');return}
 if(missing)ask('빈 답안이 '+missing+'개 있습니다. 입력한 답만 채점할까요?','sheetConfirm','채점하기');
 else gradePaper()
}
function gradePaper(){
 if(mode!=='wrongPaper'||paper.done)return;
 paper.done=true;
 const rec=saved.drilled??={};
 paper.items.forEach((a,j)=>{
  const ans=paper.answers[j];if(!hasPaperAnswer(ans))return;
  rec[a.uid]={ans:a.a?ans:6,ok:a.a?a.a===ans:null};
  delete saved.paperDraft[a.uid]
 });
 save();renderPaper()
}
function renderPaper(){
 const {items,answers,done,pick}=paper;
 const answeredAt=j=>hasPaperAnswer(answers[j]);
 const verdict=(a,j)=>!answeredAt(j)?'wpBlank':!a.a?'essay':a.a===answers[j]?'correct':'mistake';
 const count=k=>items.filter((a,j)=>verdict(a,j)===k).length;
 const numbers=[...new Set(items.map(a=>a.idx+1))].sort((a,b)=>a-b);
 const labels={wpBlank:'미입력',essay:'직접 확인',correct:'정답',mistake:'오답'};
 const tally=`${count('correct')+count('mistake')?'객관식 정답 '+count('correct')+' / '+(count('correct')+count('mistake'))+'　':''}${count('essay')?'서술형 대조 '+count('essay')+'문항　':''}${count('wpBlank')?'미입력 '+count('wpBlank')+'문항':''}`;
 function question(a,j){
  const value=answers[j],status=verdict(a,j);
  const choices=a.choices.map((s,k)=>{
   const picked=value===k+1;
   const text=`<i>${k+1}</i><span>${esc(s)}</span>`;
   return done?`<div class="${a.a===k+1?'answerKey':picked?'myError':''}">${text}${picked?'<b>내 답</b>':''}</div>`:
    `<label><input type="radio" name="wp${j}" value="${k+1}" ${picked?'checked':''}>${text}</label>`
  }).join('');
  const essay=done?`<p class="wpResponse">${esc(value||'미입력')}</p>`:`<textarea rows="5" maxlength="2400" placeholder="답과 그 까닭을 적으세요." aria-label="${j+1}번 서술형 답안">${esc(value)}</textarea><div class="wpLines"></div>`;
  const key=done?`<div class="wpExplain"><strong>${a.a?'정답 '+a.a+'번':'모범답안'}</strong>${a.a?'':'<p>'+esc(a.example)+'</p>'}<p>${esc(a.why)}</p>
  ${!a.a?'<strong>채점 기준</strong>'+a.criteria.map(c=>'<label><input type="checkbox"> '+esc(c)+'</label>').join(''):''}</div>`:'';
  return `<article id="wp${j}" data-uid="${a.uid}" tabindex="-1" aria-labelledby="prompt${j}">
   <div class="wpMeta"><strong>${String(j+1).padStart(2,'0')}</strong><span>모의고사 ${a.idx+1}번 연계 · ${a.a?'객관식':'서술형'}</span>
   ${done?'<b class="'+status+'">'+labels[status]+'</b>':`<button type="button" class="pkSwap" aria-label="${j+1}번 새 문제로 바꾸기" data-pk-swap="${j}">새 문제<span>로 바꾸기</span></button>`}</div>
   <h2 id="prompt${j}">${esc(a.q)}</h2>
   ${a.a?'<div class="wpOptions" role="group" aria-labelledby="prompt'+j+'">'+choices+'</div>':essay}${key}
   ${done?`<div class="pkInk">${inkButton(a)}</div>`:''}
  </article>`
 }
 render('wrongPaper',`<div id="wrongPaper" class="wpRound${r}">
 <div class="wpTools">
  ${pick?'<button type="button" class="back" data-pk-edit>← 번호 다시 고르기</button>':btn('← 모의고사 진단지','result','back')}
  <div class="pkPaperActions">
   ${pick?'<button type="button" class="soft" data-pk-next>같은 번호로 다른 세트</button>':'<button type="button" class="soft" data-pk-edit>번호 골라 풀기</button>'}
   ${btn(done?'해설 인쇄 · PDF':'시험지 인쇄 · PDF','sheetPrint','plain')}
  </div>
 </div>
 <div class="wpBody"><section class="wpBook">
 <div class="wpTop"><div class="wpLogo"><img src="assets/anssaem.png" alt="안쌤 영재교육연구소" width="366" height="53">이름 __________________</div>
 <small>${g}학년　/　실전 모의고사 ${r+1}회</small>
 <h1>${pick?'선택':'오답'} 유사문제 ${done?'정답과 해설':'시험지'}</h1>
 <p>${done?tally:(pick?'선택한 번호 ':'오답 ')+numbers.length+'개 연계　·　총 '+items.length+'문항'}</p>
 </div>${items.map(question).join('')}</section>
 <aside class="wpSide"><strong>${done?'채점 결과':'답안 현황'}</strong>
 ${done?`<p>${count('mistake')?'오답 '+count('mistake')+'문항':'채점 완료'}${count('essay')?'　서술형 '+count('essay')+'문항':''}</p>`:''}
 <div class="wpGrid">${items.map((a,j)=>`<button id="wpIndex${j}" data-go="paperIndex" data-v="${j}" class="${done?verdict(a,j):answeredAt(j)?'written':''}" aria-label="${j+1}번 ${done?labels[verdict(a,j)]:answeredAt(j)?'입력 완료':'미입력'}">${j+1}${done?'<span>'+({correct:'○',mistake:'×',essay:'확인',wpBlank:'–'}[verdict(a,j)])+'</span>':''}</button>`).join('')}</div>
 <div class="wpFoot">${done?(pick?'<button type="button" class="primary full" data-pk-edit>번호 다시 고르기</button>':btn('진단지로 돌아가기','result','primary full')):`<div><b id="sheetProgress" aria-live="polite"></b><progress id="paperMeter" aria-label="답안 입력" max="${items.length}"></progress></div>${btn('채점하기','sheetSubmit','primary full')}`}</div></aside>
 </div></div>`);
 $$('#wrongPaper [data-pk-edit]').forEach(b=>b.onclick=()=>openPicker(r,pick||{ids:numbers.map(n=>n-1)}));
 const next=$('#wrongPaper [data-pk-next]');if(next)next.onclick=pkNextPaper;
 if(!done){
  paperSubmitCount();
  const book=$('#wrongPaper .wpBook');
  book.oninput=e=>{
   const field=e.target;
   if(!field.matches('input[type="radio"],textarea'))return;
   const j=+field.closest('article').id.slice(2);
   writePaper(j,field.type==='radio'?+field.value:field.value)
  };
  book.onclick=e=>{
   const swap=e.target.closest('[data-pk-swap]');if(!swap||paper.done)return;
   const j=+swap.dataset.pkSwap,source=items[j].idx,replacement=pkFreshFor(source);
   if(!replacement){note(`모의고사 ${source+1}번에 바꿀 새 문제가 없습니다.`);return}
   // Drafts belong to a UID. Replacing one article leaves all other inputs intact.
   const previous=answeredAt(j);
   items[j]=replacement;paper.seen.add(replacement.uid);
   answers[j]=saved.paperDraft[replacement.uid]??'';
   const el=swap.closest('article');
   el.outerHTML=question(replacement,j);
   writePaper(j,answers[j]);
   $('#wp'+j+' [data-pk-swap]').focus({preventScroll:true});
   note(`${j+1}번 문제를 교체했습니다.`+(previous?' 이전 답은 원래 문제에 저장했습니다.':''))
  };
 }
}

function openPicker(round=r,restore={}){
 const choices=rounds().map(()=>new Set());
 r=Number(round)===1?1:0;
 for(const i of restore.ids||[])if(data()[i])choices[r].add(i);
 let size=restore.size==='all'?'all':'one';

 function draw(){
  // A draft is not a graded error. Only compare submitted objective answers.
  const s=saved[key()],selected=choices[r];
  const wrong=new Set(data().flatMap((z,i)=>s?.a&&answered(s,i)&&(
   i<20?s.done&&!right(s,z,i):s.checks?.[i]==='again'
  )?[i]:[]));
  const lists=data().map((z,i)=>{
   const all=bankItems([i],false,r),fresh=all.filter(a=>!saved.drilled?.[a.uid]);
   return {all,fresh};
  });
  const pool=i=>bankHidden()?lists[i].fresh:lists[i].all;
  const ids=()=>[...selected].sort((a,b)=>a-b).filter(i=>pool(i).length);
  const numbers=(from,to)=>data().slice(from,to).map((z,t)=>{
   const i=from+t,n=lists[i].fresh.length;
   return `<button type="button" class="pkNumber" data-pk-index="${i}" aria-pressed="false" title="${esc(z.topics.join(' · '))}">
    <strong>${i+1}번</strong>${wrong.has(i)?'<span class="pkError">오답</span>':''}
    <span class="pkRemain">${n}개 남음</span></button>`;
  }).join('');
  render('picker',`<div id="pkPicker" class="pkRound${r}">
   ${title('유사문제 시험지','실전 모의고사')}
   <div class="pkPaper">
    <div class="pkRounds" role="group" aria-label="모의고사 회차">${rounds().map((z,j)=>`<button type="button" data-pk-round="${j}" aria-pressed="${r===j}">${j+1}회</button>`).join('')}</div>
    <div class="pkActions">
     <h2>모의고사 번호 고르기</h2>
     <div role="group" aria-label="번호 한꺼번에 고르기">
      <button type="button" data-pk-select="all">전체 선택</button>
      <button type="button" data-pk-select="wrong">오답만 <b>${wrong.size}</b></button>
      <button type="button" data-pk-select="reset">초기화</button>
     </div>
    </div>
    <div class="pkSettings">
     <div class="pkTypes" role="radiogroup" aria-label="번호마다 풀 문제 수">
      <label><input type="radio" name="pkSize" value="one" ${size==='one'?'checked':''}>한 문제씩</label>
      <label><input type="radio" name="pkSize" value="all" ${size==='all'?'checked':''}>다섯 문제 모두</label>
     </div>
     <label class="pkHide"><input id="pkHideSolved" type="checkbox" ${bankHidden()?'checked':''}>이미 푼 문제 제외</label>
    </div>
    <div class="pkNumbers">
     <section aria-labelledby="pkMc"><h3 id="pkMc">객관식</h3><div class="pkGrid">${numbers(0,20)}</div></section>
     <section aria-labelledby="pkEssay"><h3 id="pkEssay">서술형</h3><div class="pkGrid">${numbers(20,24)}</div></section>
    </div>
    <div class="pkBuildBar">
     <div aria-live="polite" aria-atomic="true"><strong id="pkTotal"></strong><p id="pkTip"></p></div>
     <button type="button" class="primary" id="pkBuild">시험지 만들기</button>
    </div>
   </div>
  </div>`);
  const root=$('#pkPicker'),buttons=$$('#pkPicker [data-pk-index]');
  function update(tip=''){
   buttons.forEach((b,i)=>{
    b.disabled=!pool(i).length;
    if(b.disabled)selected.delete(i);
    b.setAttribute('aria-pressed',String(selected.has(i)));
   });
   const picked=ids();
   const count=size==='all'?picked.reduce((n,i)=>n+pool(i).length,0):picked.length;
   const missing=bankHidden()&&picked.some(i=>lists[i].fresh.length<lists[i].all.length);
   $('#pkTotal').textContent=`${picked.length}개 번호 선택 · 총 ${count}문항`;
   $('#pkTip').textContent=tip||(
    buttons.every(b=>b.disabled)?'이미 푼 문제 제외를 끄면 다시 풀 수 있습니다.':
    !count?'연습할 모의고사 번호를 선택하세요.':
    size==='all'&&missing?'이미 푼 문제를 제외한 문항 수입니다.':
    size==='all'?'선택한 번호의 유사문제를 모두 담습니다.':'선택한 번호마다 한 문제씩 담습니다.');
   $('#pkBuild').disabled=count===0;
  }
  root.onclick=e=>{
   const b=e.target.closest('button');if(!b||b.disabled)return;
   const action=b.dataset.pkSelect;
   if(b.hasAttribute('data-pk-round')){
    r=+b.dataset.pkRound;draw();$(`[data-pk-round="${r}"]`).focus({preventScroll:true});return;
   }
   if(b.hasAttribute('data-pk-index')){
    const i=+b.dataset.pkIndex;
    if(selected.has(i))selected.delete(i);else selected.add(i);
    update();return;
   }
   if(action){
    selected.clear();
    if(action==='wrong'&&!wrong.size){update('이 회차에 채점된 오답이 없습니다.');note('이 회차에 채점된 오답이 없습니다.');return}
    const eligible=buttons.flatMap((el,i)=>!el.disabled&&(action==='all'||action==='wrong'&&wrong.has(i))?[i]:[]);
    if(action==='wrong'&&!eligible.length){update('오답에 연결된 문제를 모두 풀었습니다.');note('다시 풀려면 이미 푼 문제 제외를 해제하세요.');return}
    eligible.forEach(i=>selected.add(i));
    update();return;
   }
   if(b.id==='pkBuild'){
    const picked=ids();
    if(!picked.length)return;
    // Keep the original order for one-per-number, and group full sets by variant.
    const items=size==='all'?bankItems(picked,bankHidden(),r):picked.map(i=>{
     const list=pool(i);
     return list.find(a=>hasPaperAnswer(saved.paperDraft?.[a.uid]))||list[0];
    });
    pkStartPaper(r,items,{ids:picked,size});
   }
  };
  root.onchange=e=>{
   if(e.target.id==='pkHideSolved'){saved.hideSolved=e.target.checked;save()}
   else if(e.target.name==='pkSize')size=e.target.value;
   else return;
   update();
  };
  update();
 }
 draw();
}

const scienceDictionary = [["힘","물체를 밀거나 당겨 움직임이나 모양을 바꿀 수 있는 작용이다.","짐을 더 실은 수레를 똑같이 움직이려면 더 큰 힘이 든다.",0,""],["받침점","지레를 받쳐 그 둘레로 돌 수 있게 하는 점이다.","시소의 받침점에서 양쪽 추가 얼마나 떨어졌는지 잰다.",0,"지레받침점"],["지레","받침점을 중심으로 돌면서 힘을 전달하는 막대나 장치다.","돌 가까이에 받침점을 두고 막대의 반대쪽을 누른다.",0,""],["수평","기울지 않고 수평면과 나란한 상태다.","시소 양쪽의 무게와 거리를 조절해 수평을 만든다.",0,""],["평형","서로 반대 방향으로 돌리려는 작용이 같아 기울어지지 않는 상태다.","시소 양쪽의 무게와 받침점에서 떨어진 거리의 곱을 비교한다.",0,"균형"],["무게","지구가 물체를 끌어당기는 힘의 크기다.","같은 곳에서는 짐을 실은 수레의 무게가 더 크다.",0,""],["서식지","생물이 살아가는 장소다.","오리가 물가와 물속에서 먹이를 찾는 모습을 살핀다.",1,"사는 곳"],["물갈퀴","발가락 사이에 넓게 이어진 막이다.","오리는 물갈퀴로 물을 뒤로 밀어 앞으로 나아간다.",1,""],["적응","생물이 사는 환경에서 살아가는 데 알맞은 특징을 지니는 것을 말한다.","두더지의 넓은 앞발은 흙을 파는 데 알맞다.",1,""],["지느러미","물고기가 헤엄치거나 몸의 방향을 조절하는 데 쓰는 기관이다.","물고기의 지느러미와 오리의 발을 비교한다.",1,""],["먹이 활동","생물이 살아가는 데 필요한 먹이를 찾고 얻는 활동이다.","오리는 물가와 물속에서 먹이를 찾는다.",1,""],["선인장","많은 종류가 두꺼운 줄기에 물을 저장하고 잎이 가시로 변한 식물이다.","건조한 곳에 사는 선인장의 줄기와 가시를 살핀다.",2,""],["부레옥잠","물에 떠서 사는 식물로 잎자루의 공기 공간이 뜨는 데 도움이 된다.","부레옥잠의 부푼 잎자루와 선인장의 줄기가 하는 일을 비교한다.",2,""],["잎맥","잎에 뻗어 있는 줄 모양 구조로 물질이 이동하는 길을 포함한다.","잎의 가장자리와 잎맥 모양을 따로 관찰한다.",2,""],["줄기","식물을 지탱하고 물과 양분이 이동하는 길을 가진 기관이다.","선인장의 두꺼운 줄기에는 물이 저장된다.",2,""],["기공","잎 등에 있는 작은 구멍으로 기체와 수증기가 드나드는 통로다.","물의 조건에 따라 잎의 기공이 열리고 닫힐 수 있다.",2,""],["한살이","생물이 태어나 자라고 자손을 남기는 과정이다.","나비와 메뚜기의 한살이에서 번데기 단계가 있는지 비교한다.",3,""],["애벌레","나비처럼 알에서 깨어난 뒤 어른벌레와 다른 모습으로 자라는 어린 단계다.","배추흰나비는 애벌레일 때 먹이를 먹으며 자란다.",3,"유충"],["번데기","나비의 애벌레가 어른벌레로 바뀌는 과정에서 지나는 단계다.","배추흰나비는 번데기 단계를 거치지만 메뚜기는 거치지 않는다.",3,""],["발아","씨에서 싹이 트기 시작하는 일이다.","같은 종류의 씨를 써서 물의 유무에 따라 발아가 달라지는지 살핀다.",3,"싹트기"],["어른벌레","곤충이 자라 생식할 수 있는 단계의 몸을 갖춘 것이다.","번데기에서 나온 나비가 날개를 펴는 모습을 관찰한다.",3,"성충"],["물체","공간을 차지하며 일정한 모양이 있는 물건을 가리킨다.","유리컵은 물체이고 컵을 만든 유리는 물질이다.",4,""],["물질","물체를 이루는 재료가 되는 것을 말한다.","같은 유리로 컵과 창을 만들 수 있다.",4,""],["굳기","물질이 다른 물질에 긁히기 어려운 정도다.","같은 조건으로 긁은 뒤 홈이 남는지 살핀다.",4,"경도"],["투명","빛이 잘 통과하여 반대쪽 물체를 뚜렷하게 볼 수 있는 성질이다.","창유리 너머의 물체가 또렷하게 보인다.",4,"투명하다"],["미끄럼","물체가 맞닿은 면을 따라 미끄러져 움직이는 현상이다.","손잡이에 잘 미끄러지지 않는 재료를 덧댄다.",4,""],["밀물","바닷물의 높이가 점차 높아지는 동안의 물 흐름이다.","바위의 표시를 보면 밀물이 들면서 물높이가 올라간다.",5,""],["썰물","바닷물의 높이가 점차 낮아지는 동안의 물 흐름이다.","썰물이 이어지면 갯벌이 더 넓게 드러난다.",5,""],["만조","밀물과 썰물에 따라 바닷물 높이가 가장 높아진 때다.","만조 무렵에는 갯벌의 많은 부분이 물에 잠긴다.",5,""],["간조","밀물과 썰물에 따라 바닷물 높이가 가장 낮아진 때다.","간조 때 드러난 갯벌의 넓이를 살핀다.",5,""],["수평선","바다와 하늘이 맞닿아 보이는 선이다.","멀어지는 배의 아래쪽이 수평선 너머로 먼저 가려지는지 살핀다.",5,""],["진동","물체가 한 위치를 중심으로 되풀이해 움직이는 일이다.","책상 밖으로 나온 자를 튕기면 자가 위아래로 진동한다.",6,"떨림"],["소리의 크기","소리가 크거나 작게 들리는 정도다. 같은 조건에서는 진동의 폭이 클수록 크게 들린다.","북을 세게 쳤을 때와 약하게 쳤을 때를 비교한다.",6,""],["소리의 높낮이","소리가 높거나 낮게 들리는 정도다. 같은 시간에 더 많이 진동하면 높은 소리가 난다.","자를 짧게 내밀어 튕겼을 때 소리의 높낮이를 비교한다.",6,"음높이"],["메아리","소리가 멀리 있는 물체에 반사되어 돌아와 원래 소리와 따로 들리는 현상이다.","절벽을 향해 외친 뒤 같은 소리가 늦게 들린다.",6,"반향"],["소리의 전달","물체의 진동이 공기나 물 같은 물질을 통해 퍼져 나가는 일이다.","팽팽한 실을 통해서도 소리의 진동이 전해진다.",6,""],["감염병","병원체가 몸에 들어와 일으키는 병이다.","감염병은 병원체에 따라 옮겨 가는 길이 다를 수 있다.",7,""],["병원체","감염병을 일으킬 수 있는 바이러스나 세균 등의 원인체다.","표시가 손과 물건으로 옮겨 가는 모형에서 접촉 순서를 살핀다.",7,""],["접촉","사람이나 물건이 서로 닿는 일이다.","문손잡이를 만진 뒤 다른 물건을 만지는 순서로 접촉 경로를 나타낸다.",7,""],["감염 경로","병원체가 몸으로 들어오는 길이다.","접촉을 나타낸 모형만으로 모든 감염 경로를 설명할 수는 없다.",7,"전파 경로"],["위생","건강을 지키려고 몸과 주변을 깨끗하게 관리하는 일이다.","음식을 먹기 전에는 비누로 손을 씻는다.",7,"개인 위생"],["자석","철 등을 끌어당기고 다른 자석과 밀거나 당기는 힘을 주고받는 물체다.","자석을 철못에 가까이 대면 철못이 끌려온다.",8,""],["자석의 극","자석에서 힘이 특히 잘 나타나는 부분이다.","막대자석의 양 끝을 다른 자석에 가까이 댄다.",8,"자극"],["N극","자석의 한 극으로 같은 N극끼리는 밀고 S극과는 끌어당긴다.","알려진 N극에 밀려난 자석의 끝도 N극이다.",8,"자석의 북극"],["S극","자석의 한 극으로 같은 S극끼리는 밀고 N극과는 끌어당긴다.","나침반의 N극은 가까운 자석의 S극 쪽을 향할 수 있다.",8,"자석의 남극"],["나침반","자석으로 된 바늘이 방향을 가리키도록 만든 도구다.","철 물체나 자석 가까이에서는 바늘의 방향이 달라질 수 있다.",8,""],["고체","보통 일정한 모양과 부피를 지닌 물질의 상태다.","얼음은 그릇을 옮겨도 스스로 일정한 모양을 유지한다.",9,""],["액체","부피는 거의 일정하지만 담긴 그릇에 따라 모양이 바뀌는 상태다.","물을 넓은 접시에 옮기면 물의 모양이 달라진다.",9,""],["기체","일정한 모양과 부피가 없어 주어진 공간에 퍼지는 물질의 상태다.","수증기는 눈에 보이지 않는 기체 상태의 물이다.",9,""],["증발","액체 표면에서 액체가 기체로 바뀌는 현상이다.","젖은 수건의 물이 공기 중으로 퍼지는 것은 증발이다.",9,""],["응결","기체가 액체로 바뀌는 현상이다.","찬 병 겉에서 공기 중 수증기가 물방울로 변한다.",9,"액화"],["융해","고체가 액체로 바뀌는 현상이다.","얼음이 녹아 물이 되는 것이 융해다.",9,""],["응고","액체가 고체로 바뀌는 현상이다.","물을 식히면 얼음으로 응고할 수 있다.",9,""],["침식","흐르는 물이나 바람 등이 땅이나 돌을 깎는 작용이다.","강의 굽이 바깥쪽에서는 빠른 물살이 강가를 깎기 쉽다.",10,""],["운반","물이나 바람 등이 깎인 물질을 다른 곳으로 옮기는 작용이다.","흙탕물이 모래를 강 아래쪽으로 옮긴다.",10,""],["퇴적","옮겨진 물질이 한곳에 쌓이는 작용이다.","물살이 느려지는 강어귀에 모래가 쌓일 수 있다.",10,""],["풍화","암석이 그 자리에서 부서지거나 성질이 변하는 과정이다.","바위 틈의 물이 얼며 바위가 갈라지는 현상을 살핀다.",10,""],["강의 상류","강이 시작되는 곳에 가까운 부분이다.","상류에는 물이 바닥을 깊게 깎아 만든 좁은 골짜기가 나타날 수 있다.",10,""],["균류","버섯이나 곰팡이처럼 다른 물질에서 양분을 흡수하는 생물 무리다.","버섯과 빵곰팡이는 모두 균류에 속한다.",11,""],["균사","많은 균류의 몸을 이루는 가느다란 실 모양의 구조다.","나무 속에 뻗은 균사는 겉에 핀 버섯과 모습이 다를 수 있다.",11,""],["포자","균류와 일부 식물 등이 번식하거나 퍼질 때 쓰는 작은 세포나 구조다.","버섯은 포자를 만들어 퍼뜨릴 수 있다.",11,""],["분해자","죽은 생물이나 배설물 등의 물질을 분해하는 생물이다.","낙엽을 분해하는 곰팡이는 숲의 물질 순환에 도움을 준다.",11,""],["원생생물","해캄이나 짚신벌레처럼 세포에 핵이 있고 동물이나 식물, 균류와 구별해 배우는 생물 무리다.","해캄과 짚신벌레의 움직임을 비교한다.",11,""],["세균","대부분 하나의 세포로 이루어지고 뚜렷한 핵이 없는 작은 생물이다.","유산균은 우유를 발효해 요구르트를 만드는 데 쓰인다.",11,"박테리아"],["달의 위상","지구에서 보이는 달의 밝은 부분 모양이다. 달의 공전에 따라 규칙적으로 달라진다.","초승달에서 상현달과 보름달로 바뀌는 모습을 순서대로 그린다.",12,"달의 위상 변화"],["삭","달이 태양과 거의 같은 방향에 있어 지구에서 밝은 면을 거의 볼 수 없는 때다.","음력 초하루 무렵에는 달이 잘 보이지 않는다. 며칠 지나면 해가 진 뒤 서쪽 하늘에서 가느다란 초승달을 볼 수 있다.",12,"합삭"],["초승달","삭이 지난 뒤 해가 진 뒤 서쪽 하늘에서 잠시 볼 수 있는 가느다란 달이다.","초승달은 시간이 지나며 밝은 부분이 커지는 달이다.",12,""],["상현달","달이 반달 모양으로 보이며 삭에서 보름으로 가는 중간 무렵의 달이다.","우리나라에서 상현달은 대체로 오른쪽 반이 밝게 보인다.",12,"상현"],["보름달","지구에서 달의 밝은 면이 거의 전부 보이는 때의 달이다.","보름달은 해가 질 무렵 동쪽에서 뜬다.",12,"망"],["하현달","보름이 지난 뒤 달이 반달 모양으로 보이는 때의 달이다.","우리나라에서 하현달은 대체로 왼쪽 반이 밝게 보인다.",12,"하현"],["그믐달","삭에 가까워질 무렵 새벽 동쪽 하늘에서 볼 수 있는 가느다란 달이다.","그믐달과 초승달은 모두 가늘지만 보이는 시각과 방향이 다르다.",12,""],["달의 공전","달이 지구 둘레를 도는 운동이다.","달이 지구를 공전하면서 달의 위상이 달라진다.",12,""],["행성","별 둘레를 돌며 스스로 핵융합으로 빛을 내지 않는 큰 천체다.","금성도 태양 빛을 반사해 밝게 보인다.",12,""],["삭망월","삭에서 다음 삭까지 달의 위상이 한 번 되풀이되는 기간이다.","달의 위상은 약 29.5일마다 같은 순서로 되풀이된다.",12,""],["먹이 사슬","생물 사이의 먹고 먹히는 관계가 이어진 것이다.","풀에서 메뚜기, 개구리로 이어지는 화살표를 그린다.",13,""],["먹이 그물","여러 먹이 사슬이 서로 얽혀 있는 관계다.","개구리가 메뚜기 말고도 다른 곤충을 먹으면 여러 사슬이 연결된다.",13,"먹이그물"],["생산자","빛이나 화학 에너지 등을 이용해 스스로 양분을 만드는 생물이다.","풀은 햇빛을 이용해 양분을 만드는 생산자다.",13,""],["소비자","다른 생물을 먹어 양분을 얻는 생물이다.","메뚜기는 풀을 먹는 소비자다.",13,""],["생태계","생물과 그 주변의 물, 공기, 흙 등이 서로 영향을 주고받는 체계다.","연못의 물과 그 안의 생물이 어떤 영향을 주는지 살핀다.",13,""],["먹이 관계","생물이 다른 생물을 먹으며 맺는 관계다.","메뚜기가 줄면 개구리의 먹이도 줄 수 있다.",13,""],["기체의 부피","기체가 차지하는 공간의 크기다.","막힌 주사기의 피스톤을 누르면 공기의 부피가 줄어든다.",14,""],["압력","어떤 면의 단위 넓이에 수직으로 작용하는 힘의 크기다.","주사기 피스톤을 더 세게 누르면 갇힌 공기를 더 압축할 수 있다.",14,""],["압축","힘을 주어 물질이 차지하는 부피를 줄이는 일이다.","막은 주사기 속 공기는 물보다 쉽게 압축된다.",14,""],["팽창","물질이 차지하는 부피가 커지는 현상이다.","압력이 같으면 공기를 데울 때 부피가 커질 수 있다.",14,""],["기압","공기가 누르는 압력이다.","높은 산에서 기압이 낮아 과자 봉지가 부풀 수 있다.",14,""],["날씨","어느 곳에서 짧은 기간에 나타나는 기온, 바람, 비 등의 상태다.","오늘 하루 추웠다는 기록만으로 그 지역의 기후를 알 수 없다.",15,""],["기후","어느 지역에서 오랜 기간 나타나는 날씨의 특징이다.","수십 년의 여름 기온을 비교해 지역 기후의 변화를 살핀다.",15,""],["기후 변화","오랜 기간 기온이나 강수량 등 기후의 특징이 달라지는 현상이다.","한 해의 추위와 여러 해의 평균 기온 변화를 구별한다.",15,""],["빙하","눈이 오랫동안 쌓이고 눌려 만들어져 천천히 움직이는 큰 얼음 덩어리다.","땅 위의 빙하가 녹아 바다로 흘러들면 해수면이 높아질 수 있다.",15,""],["해수면","바닷물의 표면을 가리키며 평균 높이를 비교할 때 기준으로 삼는다.","육지의 얼음이 녹아 더해지는 경우를 떠 있는 얼음과 비교한다.",15,""],["지층","모래와 진흙 같은 퇴적물이 쌓여 만들어진 층이다.","뒤집히지 않은 지층에서는 아래쪽이 먼저 쌓였다.",16,""],["화석","오래전 생물의 몸이나 활동 흔적이 남은 것이다.","이어진 발자국 화석에서 생물이 움직인 방향을 짐작한다.",16,""],["퇴적물","물이나 바람 등에 옮겨져 한곳에 쌓인 물질이다.","강어귀에 쌓인 모래와 진흙은 퇴적물이 된다.",16,""],["화산재","화산이 분출할 때 나오는 아주 작은 바위 조각과 유리질 물질 등이다.","같은 시기에 넓게 쌓인 화산재 층으로 떨어진 지층을 비교할 수 있다.",16,""],["몸 화석","옛 생물의 몸 전체나 일부가 남은 화석이다.","뼈나 조개껍데기 모양이 남은 화석을 관찰한다.",16,""],["흔적 화석","옛 생물이 움직이거나 살면서 남긴 흔적이 화석이 된 것이다.","발자국과 기어간 자국에서 생물의 활동을 짐작한다.",16,""],["빛의 직진","같은 물질 속에서 빛이 곧게 나아가는 현상이다.","손전등과 구멍을 일직선으로 맞추면 빛이 통과한다.",17,""],["반사","빛이나 소리가 물체에 부딪혀 되돌아가는 현상이다.","장난감에서 온 빛이 거울에 반사되어 눈으로 들어온다.",17,""],["굴절","빛이 서로 다른 물질의 경계를 비스듬히 지날 때 진행 방향이 바뀌는 현상이다.","물컵 속 빨대가 꺾여 보이는 까닭을 살핀다.",17,""],["그림자","물체가 빛을 막아 뒤쪽에 빛이 잘 닿지 않는 부분이다.","손전등과 물체의 거리를 바꾸어 그림자의 크기를 비교한다.",17,""],["빛의 경로","빛이 출발해 지나가는 길이다.","물체에서 거울을 거쳐 눈에 이르는 빛의 경로를 그린다.",17,""],["용해","물질이 액체 등에 고르게 섞여 보이지 않게 퍼지는 현상이다.","설탕이 물에 녹아도 설탕의 무게는 사라지지 않는다.",18,""],["용질","용매에 녹는 물질이다.","설탕물에서 설탕은 용질이다.",18,""],["용매","용질을 녹이는 물질이다.","설탕물에서 물은 용매다.",18,""],["용액","용질이 용매에 고르게 섞인 혼합물이다.","설탕이 완전히 녹은 설탕물은 용액이다.",18,""],["용해도","정해진 온도에서 일정량의 용매에 최대로 녹을 수 있는 용질의 양이다.","같은 온도의 물에 설탕을 계속 넣으면 나중에는 남을 수 있다.",18,""],["폐","숨을 들이쉴 때 공기 속 산소를 혈액으로 보내는 기관이다.","운동할 때 호흡이 빨라지면 산소를 받아들이는 데 도움이 된다.",19,""],["심장","혈액을 온몸으로 내보내는 기관이다.","뛰면 심장 박동이 빨라져 혈액을 더 많이 보낼 수 있다.",19,""],["혈관","혈액이 흐르는 길이 되는 관 모양 구조다.","혈액은 혈관을 따라 산소와 영양소를 운반한다.",19,""],["작은창자","소화된 영양소 대부분을 흡수하는 소화 기관이다.","음식에서 얻은 영양소는 작은창자에서 혈액 등으로 흡수된다.",19,""],["호흡","생물이 에너지를 얻는 과정과 관련된 말이다. 사람은 숨을 쉬며 산소를 받아들인다.","운동할 때 근육에 필요한 산소가 늘어난다.",19,"생물의 호흡"],["혼합물","두 가지 이상의 물질이 섞인 물질이다.","모래와 소금이 섞인 혼합물은 성질 차이로 나눌 수 있다.",20,""],["체","구멍보다 작은 알갱이는 통과시키고 큰 알갱이는 남기는 도구다.","큰 구멍의 체를 먼저 쓰고 작은 구멍의 체를 뒤에 쓴다.",20,""],["거름","액체에 섞인 녹지 않은 고체를 거름종이 등으로 분리하는 방법이다.","모래와 소금물에서 거름종이로 모래를 분리한다.",20,"거르기"],["증발 접시","용액을 담아 물을 증발시키고 녹아 있던 물질을 얻는 그릇이다.","소금물을 증발 접시에 담으면 물이 줄고 소금이 남는다.",20,""],["자석 분리","자석에 끌리는 성질을 이용해 섞인 물질을 나누는 방법이다.","철가루와 모래에서 자석으로 철가루를 골라낸다.",20,""],["열","온도 차이 때문에 물체 사이에서 이동하는 에너지다.","따뜻한 손에서 차가운 얼음으로 열이 이동한다.",21,""],["온도","물체가 얼마나 차거나 뜨거운지 나타내는 정도다.","온도계 눈금이 안정된 뒤 온도를 읽는다.",21,""],["단열","열이 이동하는 것을 늦추거나 줄이는 일이다.","보온병의 공기층은 열 이동을 늦추는 데 도움이 된다.",21,""],["열전도","물질의 이동 없이 가까운 부분을 거쳐 열이 전달되는 현상이다.","뜨거운 물에 넣은 금속 숟가락의 손잡이가 따뜻해진다.",21,"전도"],["대류","액체나 기체가 움직이면서 열을 옮기는 현상이다.","따뜻해진 공기가 위로 올라가며 공기 흐름이 생긴다.",21,""],["해풍","낮에 육지가 더 빨리 데워질 때 바다에서 육지로 부는 바람이다.","맑은 낮에 해안의 깃발이 육지 쪽으로 날릴 수 있다.",22,""],["육풍","밤에 육지가 더 빨리 식을 때 육지에서 바다로 부는 바람이다.","밤에는 해안의 지표 부근에서 바다 쪽으로 바람이 불 수 있다.",22,""],["습도","공기가 수증기를 얼마나 포함하는지 나타내는 정도다.","같은 기온에서는 수증기가 많을수록 상대 습도가 높다.",22,""],["상대 습도","공기 중 실제 수증기량을 같은 온도에서의 최대 수증기량과 비교한 비율이다.","수증기량이 같아도 기온이 오르면 상대 습도가 낮아질 수 있다.",22,""],["기온","공기의 온도다.","해안에서 낮과 밤의 기온과 바람 방향을 기록한다.",22,""],["전기 에너지","전기를 이용해 전달되거나 쓰이는 에너지다.","전등의 전력과 켜 놓은 시간을 곱해 사용한 에너지를 구한다.",23,""],["전력","단위 시간에 쓰거나 전달하는 에너지의 양이다.","전력 10 W인 전등은 한 시간에 10 Wh를 쓴다.",23,""],["와트","전력을 나타내는 단위이며 기호는 W다.","전력 10 W인 전등 세 개를 켜면 전체 전력은 30 W다.",23,""],["와트시","에너지의 단위이며 기호는 Wh다. 1 W를 한 시간 쓸 때의 에너지다.","10 W 전등 세 개를 두 시간 켜면 60 Wh를 쓴다.",23,""],["태양광 발전","햇빛을 전기 에너지로 바꾸는 발전 방식이다.","태양 전지의 발전량은 햇빛이 비치는 시간에 따라 달라진다.",23,""],["산성","푸른 리트머스 종이를 붉게 바꾸는 성질이다.","식초를 푸른 리트머스 종이에 묻혀 색 변화를 살핀다.",24,""],["염기성","붉은 리트머스 종이를 푸르게 바꾸는 성질이다.","염기성 비눗물은 붉은 리트머스 종이의 색을 바꾼다.",24,""],["중성","산성도 염기성도 아닌 성질이다.","중성 용액에서는 붉은 종이와 푸른 종이가 모두 원래 색을 유지한다.",24,""],["리트머스 종이","용액의 산성과 염기성을 알아보는 데 쓰는 색깔 종이다.","푸른 종이가 그대로라면 붉은 종이의 결과도 살핀다.",24,""],["중화","산성과 염기성 물질이 서로의 성질을 약하게 하는 반응이다.","두 용액의 양과 진하기에 따라 섞은 뒤의 성질이 달라진다.",24,""],["속력","이동한 거리를 걸린 시간으로 나눈 값이다.","10 m를 2초에 가면 평균 속력은 5 m/s다.",25,""],["평균 속력","전체 이동 거리를 전체 걸린 시간으로 나눈 값이다.","쉬는 시간을 포함한 전체 평균 속력을 구한다.",25,""],["이동 거리","물체가 실제로 움직이며 지나간 길이의 합이다.","앞으로 갔다 돌아와도 이동 거리는 두 길이를 더한다.",25,""],["누적 거리","처음부터 어느 때까지 이동한 거리를 계속 더한 값이다.","두 시각의 누적 거리 차이로 그 사이의 이동 거리를 구한다.",25,""],["미터 매 초","일 초에 몇 미터를 이동하는지 나타내는 속력의 단위로 m/s로 쓴다.","5 m/s는 일정한 속력이라면 일 초에 5 m를 가는 빠르기다.",25,""],["뿌리","식물을 땅에 고정하고 물과 물에 녹은 물질을 흡수하는 기관이다.","잔뿌리와 뿌리털이 물과 닿는 부분을 살핀다.",26,""],["물관","뿌리에서 흡수한 물이 줄기와 잎으로 이동하는 통로다.","색소를 탄 물이 줄기를 지나 잎맥으로 올라간다.",26,""],["증산 작용","식물의 물이 주로 잎의 기공을 통해 수증기로 빠져나가는 현상이다.","잎을 감싼 봉지 안쪽에 물방울이 맺힌다.",26,"증산"],["광합성","식물이 빛을 이용해 물과 이산화 탄소로 양분을 만드는 작용이다.","빛을 받는 잎은 광합성으로 산소도 내놓는다.",26,""],["기체 교환","생물과 주변 사이에서 산소나 이산화 탄소 같은 기체가 오가는 일이다.","낮에도 식물은 호흡하므로 광합성과 호흡을 함께 고려한다.",26,""],["자전","천체가 스스로의 축을 중심으로 도는 운동이다.","지구가 서쪽에서 동쪽으로 자전해 별이 동쪽에서 서쪽으로 움직이는 듯 보인다.",27,""],["공전","천체가 다른 천체의 둘레를 도는 운동이다.","지구가 태양을 공전하면서 같은 시각에 보이는 별자리가 계절마다 달라진다.",27,""],["자전축","천체가 자전할 때 중심으로 삼는 가상의 직선이다.","지구본은 북극과 남극을 잇는 축을 중심으로 돌릴 수 있다.",27,""],["북극성","지구 자전축을 북쪽으로 연장한 방향 가까이에 보이는 별이다.","북쪽 하늘의 별은 북극성 부근을 중심으로 도는 듯 보인다.",27,""],["일주 운동","하늘의 천체가 하루 동안 움직이는 것처럼 보이는 운동이다.","별의 일주 운동은 지구의 자전과 관련된다.",27,"천체의 일주 운동"],["관찰","감각이나 도구로 확인한 사실을 살피고 기록하는 일이다.","잎에 둥근 구멍이 세 개 있다는 기록은 관찰이다.",28,""],["추리","관찰한 사실을 근거로 원인이나 상황을 짐작하는 일이다.","벌레가 잎을 먹어 구멍이 났다는 말은 추리다.",28,""],["분류","정한 기준에 따라 대상을 여러 무리로 나누는 일이다.","잎의 길이가 5 cm 이상인지 기준을 정해 나눈다.",28,""],["분류 기준","대상을 무리로 나눌 때 사용하는 공통된 판단 기준이다.","큰 잎이라는 말 대신 길이로 기준을 정한다.",28,""],["변인","실험이나 조사에서 달라질 수 있는 조건이나 값이다.","바람의 영향을 조사할 때 바람의 유무를 변인으로 정한다.",29,""],["통제 변인","실험 결과에 영향을 줄 수 있어 같게 유지하는 조건이다.","수건을 말리는 실험에서는 처음 물의 양과 온도를 맞춘다.",29,""],["조작 변인","영향을 알아보려고 실험에서 일부러 바꾸는 조건이다.","바람의 영향을 살피려면 바람의 유무만 바꾼다.",29,""],["종속 변인","조작 변인에 따라 달라지는지 측정하거나 관찰하는 결과다.","수건에서 증발한 물의 양을 비교한다.",29,""],["반복 실험","같은 조건과 방법으로 실험을 여러 번 하는 일이다.","한 번의 결과가 우연인지 살피려고 실험을 되풀이한다.",29,""],["자료","관찰이나 조사, 실험으로 얻어 정리한 정보다.","날마다 잰 식물의 키를 표에 적는다.",30,""],["단위","길이와 시간 같은 양을 나타낼 때 기준으로 삼는 크기다.","센티미터와 미터를 같은 단위로 바꾼 뒤 비교한다.",30,""],["변화량","나중 값에서 처음 값을 빼서 구한 값이다.","키가 5 cm에서 9 cm가 되면 변화량은 4 cm다.",30,""],["막대그래프","값의 크기를 막대의 길이나 높이로 나타낸 그래프다.","키를 나타낸 막대가 가장 높아도 가장 많이 자란 날은 다를 수 있다.",30,""],["시간 간격","두 시각 사이에 흐른 시간의 길이다.","두 시간 동안의 변화와 한 시간 동안의 변화를 같은 시간으로 맞춰 비교한다.",30,""],["모형","실제 대상이나 현상의 중요한 특징을 골라 나타낸 것이다.","전등과 공으로 태양과 지구의 관계를 나타낸다.",31,""],["모형의 한계","모형이 실제 현상을 모두 나타내지는 못하는 점이다.","공의 크기와 거리를 서로 다른 비율로 줄였다면 실제 거리를 자로 잴 수 없다.",31,""],["지구본","지구의 모습과 지표의 정보를 공 모양으로 나타낸 모형이다.","전등 옆에서 지구본을 돌리면 한 지점의 낮과 밤이 바뀐다.",31,""],["축척","실제 크기와 그림이나 모형 크기의 비율이다.","공의 지름을 같은 비율로 줄였다면 모형의 지름 비로 실제 지름 비를 알 수 있다.",31,""],["낮과 밤","지구 표면에서 태양 빛을 받는 때가 낮이고 받지 않는 때가 밤이다.","공에 붙인 점이 전등의 반대편으로 가면 밤을 나타낸다.",31,""]];

// The index is shared by the full dictionary, question notes and the lab.
const indexWords=scienceDictionary.slice().sort((a,b)=>a[0].localeCompare(b[0],'ko'));
const termByName=new Map(indexWords.map(row=>[row[0],row]));
const initialKo=c=>'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'[Math.floor((c.charCodeAt(0)-44032)/588)]||'기타';
const wordKey=t=>t.toLowerCase().replace(/\s/g,'');
const wordUnit=i=>Object.keys(LESSONS).find(u=>U(u).index===i);
const wordGroup=c=>({'ㄲ':'ㄱ','ㄸ':'ㄷ','ㅃ':'ㅂ','ㅆ':'ㅅ','ㅉ':'ㅈ'})[c]||c;
let lastWord='',wordQuery='',wordLetter='';
function glossaryCard(row,short=false){
 const [name,meaning,example,i]=row,u=wordUnit(i);
 return `<article class="wordEntry">
 <div class="wordTitle"><small>${esc(u)}</small><h2>${esc(name)}</h2></div>
 <div><p>${esc(meaning)}</p>
 <p class="wordExample"><b>예를 들면</b> ${esc(example)}</p>
 ${short?'':`<button type="button" class="wordLesson" data-go="lesson" data-v="${esc(u)}">${esc(U(u).title)} <span>개념 강의 ›</span></button>`}</div>
 </article>`
}
function quickWord(name){
 const row=termByName.get(name);if(!row)return;
 const a=mode==='lesson'?narrator:null,wasPlaying=a&&!a.paused;
 if(wasPlaying)a.pause();
 const box=document.createElement('dialog');box.className='wordPopup';if($('.labViewer:not(.upright)'))box.classList.add('inLab');box.setAttribute('aria-label',name+' 뜻');
 box.innerHTML=`<div class="sectionhead"><b>창의사고력 과학 사전</b><button type="button" class="plain">닫기 ×</button></div>${glossaryCard(row,true)}`;
 document.body.append(box);box.querySelector('button').onclick=()=>box.close();
 box.onclose=()=>{box.remove();if(wasPlaying&&a===narrator&&!document.hidden)a.play().catch(()=>{})};box.showModal()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-word]');if(!b)return;
 e.preventDefault();quickWord(b.dataset.word)
});
function termLink(term){
 return `<button class="wordLink" type="button" data-word="${esc(term)}" aria-label="${esc(term)} 뜻 보기">${esc(term)}</button>`
}
function wordMarkup(text,idx){
 const names=indexWords.filter(v=>v[3]===idx&&text.includes(v[0])).map(v=>v[0]).sort((a,b)=>b.length-a.length);
 if(!names.length)return esc(text);
 let result='',last=0,count=0;
 const seen=new Set(),pattern=new RegExp(names.map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');
 for(const hit of text.matchAll(pattern)){
  const t=hit[0],start=hit.index;
  if(seen.has(t)||start&&/[가-힣]/.test(text[start-1]))continue;
  if(t.length===1&&!/^(은|는|이|가|와|과|의|도|을|를|에|에서|으로|부터|까지|처럼|만|보다)?(?:\s|[,.?!·’)]|$)/.test(text.slice(start+1)))continue;
  result+=esc(text.slice(last,start))+termLink(t);last=start+t.length;seen.add(t);if(++count===2)break
 }
 return result+esc(text.slice(last))
}
function dictionary(start='',restore=false){
 if(!restore){lastWord=start;wordQuery='';wordLetter=''}
 const group=a=>wordGroup(initialKo(a[0])),initials=[...new Set(indexWords.map(group))];
 render('words',`<section id="dictionary">
 <div class="wordHead"><h1>창의사고력 과학 사전</h1><div class="wordSearch"><label for="findWord">낱말 찾기</label>
 <input type="search" id="findWord" value="${esc(wordQuery)}" placeholder="삭, 지레, 증발…" autocomplete="off"></div></div>
 <div class="letters" role="group" aria-label="낱말 색인">${['',...initials].map(c=>`<button type="button" data-initial="${c}">${c||'전체'}</button>`).join('')}</div>
 <div class="wordColumns"><aside><div class="wordCount"><b>낱말 색인</b><span role="status" id="wordCount"></span></div><div id="wordList"></div></aside><div id="wordDetail"></div></div></section>`);
 const list=$('#wordList'),search=$('#findWord'),detail=$('#wordDetail');
 let rows=[];
 function select(name,focus=false){
  const row=termByName.get(name);if(!row)return;
  lastWord=name;
  const buttons=$$('#wordList button');
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.term===name)));
  const b=buttons.find(b=>b.dataset.term===name);
  if(b&&focus)b.scrollIntoView({block:'nearest',inline:'nearest'});
  const related=indexWords.filter(r=>r[3]===row[3]&&r!==row).slice(0,10);
  detail.innerHTML=glossaryCard(row)+`<div class="wordAlso"><b>함께 볼 낱말</b><div>${related.map(v=>`<button type="button" data-term="${esc(v[0])}">${esc(v[0])}</button>`).join('')}</div></div>`;
 }
 function draw(){
  const s=wordKey(wordQuery),initial=/^[ㄱ-ㅎ]+$/.test(s);
  rows=indexWords.filter(v=>(!wordLetter||group(v)===wordLetter)&&(!s||wordKey(v[0]+' '+v[4]).includes(s)||initial&&[...wordKey(v[0])].map(initialKo).join('').startsWith(s)));
  $$('.letters button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.initial===wordLetter)));
  $('#wordCount').textContent=rows.length+'개';
  list.innerHTML=rows.map(row=>`<button type="button" data-term="${esc(row[0])}">${esc(row[0])}</button>`).join('');
  list.scrollTop=0;
  if(!rows.length){detail.innerHTML='<p class="wordEmpty">일치하는 낱말이 없습니다. 첫 글자만 입력해도 찾을 수 있습니다.</p>';return}
  const chosen=rows.find(v=>wordKey(v[0])===s)||rows.find(v=>v[0]===lastWord)||rows[0];
  select(chosen[0],!s||chosen!==rows[0])
 }
 search.oninput=()=>{wordQuery=search.value;lastWord='';wordLetter='';draw()};
 $('#dictionary').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-initial')){wordLetter=b.dataset.initial;wordQuery=lastWord=search.value='';draw()}
  else if(b.dataset.term){
   if(!rows.some(v=>v[0]===b.dataset.term)){wordQuery=wordLetter=search.value='';lastWord=b.dataset.term;draw()}
   else select(b.dataset.term,!!b.closest('.wordAlso'))
  }
 };
 draw()
}

// The question on the desk is the one the learner chose. No synthesized speech.
const inkButton=a=>`<button type="button" class="inkLaunch plain" data-ink-id="${esc(a.uid||'unit')}"><svg viewBox="0 0 22 22" aria-hidden="true"><path d="M3 19l1.2-5L15 3.2q1.6-1.7 3.6.3t.3 3.6L8 18zM13.4 5l4 4M4 14l4 4"/></svg>손글씨 풀이</button>`;
const originalInkButton=()=>'<button type="button" class="inkLaunch plain" data-ink-source>손글씨 풀이</button>';
function inkFromExam(round,id){
 const z=rounds()[round][id],uid=g+'-'+z.id;
 const a=variant(z),c=INK[uid];
 return {source:true,uid,round,idx:id,skill:a.skill,a:z.a,choices:[],solution:c.notes,loc:c,
   accept:z.accept||[z.a],detail:z.notice||z.correction||'',photo:pic(z),alt:z.alt,u:z.topics[0]}
}
function inkScene(a){
 const prompt=(a.q||'').trim(),sentences=prompt.split(/(?<=[.?!])\s+(?![0-9][.])/u);
 const ask=sentences.length>1?sentences.pop():prompt.match(/[^,，:]{4,47}[?]$/)?.[0]||prompt;
 const end=prompt.lastIndexOf(ask),other=prompt.slice(0,Math.max(0,end));
 const nums=[...other.matchAll(/\d+(?:\.\d+)?\s*(?:cm|km|mm|mL|m|kg|g|L|℃|°C|초|회|개|시간|분|배|칸|일|년|%)/g)].map(m=>m[0]);
 const skill=a.skill||a.u||'';
 const words=skill.split(/[\s·,]+/).map(t=>t.replace(/[의와과을를]$/,'')).filter(t=>t.length>=2&&other.includes(t));
 const hints=[...new Set([...nums,...words])].slice(0,3);
 let givens=esc(other);
 if(hints.length){
  const re=new RegExp(hints.map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');
  givens=givens.replace(re,s=>`<mark data-focus="clue">${s}</mark>`)
 }else if(other.trim())givens=`<mark data-focus="clue">${givens}</mark>`;
 const question=`<div class="inkStem">${givens}<mark data-focus="ask">${esc(ask)}</mark></div>
 <ol class="inkOpts">${a.choices.map((s,i)=>`<li data-option="${i+1}"><span>${i+1}</span><div>${esc(s)}</div></li>`).join('')}</ol>`;
 const answer=a.a?'정답　'+(a.accept||[a.a]).map(n=>'①②③④⑤'[n-1]).join(' · '):a.example;
 let explain=a.solution||String(a.why||'').split(/(?<=[.!?])\s+/u).filter(Boolean);
 const beats=[{phase:'problem',text:'',duration:1200,target:'ask'}];
 explain.forEach((s,i)=>{
  if(!s||s===answer)return;
  beats.push({phase:'solve',text:s,duration:Math.max(2000,s.length*74+900),target:'clue'})
 });
 const last=a.a||!a.source?answer:'';
 if(!last&&beats.length>1)beats[beats.length-1].phase='answer';
 else beats.push({phase:'answer',text:last||'모범답안 확인',duration:Math.max(1800,(last||'').length*78+670),target:'answer'});
 return {question,beats,uid:a.uid,skill}
}
function openInk(a){
 if(!a)return;
 stopSpeech();if(ticker)clock();
 const scene=inkScene(a),{beats}=scene,box=document.createElement('dialog');
 box.id='handLesson';box.setAttribute('aria-label','손글씨 풀이');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const original=a.source,number=a.idx!=null?a.idx+1:item+1;
 const label=(original?'모의고사':a.uid?'유사문제':'단원 연습')+(a.round==null?'':' '+(a.round+1)+'회')+' · '+number+'번'+(a.b!=null?' 연계 '+(a.b+1):'');
 box.innerHTML=`<div class="inkDesk"><header class="inkTop"><strong>안쌤의 손글씨 풀이</strong><span>${g}학년　${esc(label)}</span><button type="button" class="inkClose">닫기 ×</button></header>
 <div class="inkWork">
 <div class="inkScroll" tabindex="0">
 <div class="inkOriginal${original?'':' inkTypeset'}">${original?`<img class="inkPhoto" src="${a.photo}" alt="${esc(a.alt)}">`:scene.question}
 <svg class="inkLayer" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"></svg></div>
 </div>
 <section class="inkNote"><div class="inkTopic"><b>풀이</b> ${esc(scene.skill)}</div>
 <div class="inkWriting" tabindex="0">${beats.slice(1).map((s,i)=>`<p data-line="${i+1}" class="${s.phase==='answer'?'inkFinal':''}"><span class="inkN">${i+1}</span><span class="inkRun" aria-label="${esc(s.text)}">${s.text.split(/(\s+)/).map(w=>/\s/.test(w)?' ':`<span class="inkWord">${[...w].map(c=>`<i aria-hidden="true">${esc(c)}</i>`).join('')}</span>`).join('')}</span></p>`).join('')}
 ${a.detail?`<small class="inkDetail" hidden>${esc(a.detail)}</small>`:''}</div>
 </section></div>
 <div class="inkBar"><button type="button" data-action="again">처음부터</button><button type="button" data-action="back">이전</button><button type="button" data-action="play" class="primary">멈춤</button><button type="button" data-action="next">다음</button><output></output><button type="button" data-action="all">전체 풀이</button></div></div>`;
 document.body.append(box);box.showModal();
 const find=s=>box.querySelector(s),all=s=>[...box.querySelectorAll(s)];
 const scroll=find('.inkScroll'),surface=find('.inkOriginal'),svg=find('svg.inkLayer'),notes=find('.inkWriting');
 const buttons=Object.fromEntries(all('[data-action]').map(b=>[b.dataset.action,b]));
 const rows=[null,...all('.inkWriting p')],trace=rows.map(e=>e?[...e.querySelectorAll('.inkRun i')]:[]);
 let seq=0,t=0,prev=0,playing=!reduced.matches,frame=0,shapes=[],done=false,closed=false;
 function drawPath(d,kind,color,width){
  const obj=document.createElementNS('http://www.w3.org/2000/svg','path');
  for(const [k,v] of Object.entries({d,fill:'none',stroke:color,'stroke-width':width,'stroke-linecap':'round',pathLength:1,'stroke-dasharray':'1 1','stroke-dashoffset':'1'}))obj.setAttribute(k,v);
  obj.dataset.target=kind;svg.append(obj);shapes.push(obj)
 }
 function draw(){
  if(closed)return;
  svg.replaceChildren();shapes=[];
  const rect=surface.getBoundingClientRect(),W=rect.width,H=rect.height;
  if(!W||!H)return;
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  const margins=[];
  const line=([x,y,w,h],kind)=>{
   const fs=Math.min(24,Math.max(14,W*.038)),cy=y+h*.6;
   if(kind!=='answer'&&(!original||y>fs*1.85)&&!margins.some(a=>a.kind===kind||Math.abs(a.cy-cy)<fs*1.4)){
    const tag=document.createElementNS('http://www.w3.org/2000/svg','text');
    const col=kind==='ask'?'#bb342f':'#154e9c';
    const text=kind==='ask'?'물음':'조건';
    const tx=original?W*.04:fs*1.05;
    tag.setAttribute('x',tx);tag.setAttribute('y',cy+fs*.25);
    tag.setAttribute('text-anchor','middle');tag.setAttribute('fill',col);
    tag.setAttribute('transform',`rotate(-9 ${tx} ${cy})`);tag.setAttribute('style',`font:700 ${fs}px Gaegu,P,sans-serif`);
    tag.dataset.target=kind;tag.textContent=text;svg.append(tag);shapes.push(tag);
    margins.push({kind,cy})
   }
   const Y=y+h*.96;
   if(kind==='answer'){
    const X=x+w*.5,cy=y+h*.5,R=Math.max(8,w*.95),r=Math.max(8,h*.89);
    drawPath(`M${X+R*.64} ${cy-r*.82} C${X-R*1.34} ${cy-r*1.78},${X-R*1.95} ${cy+r*.87},${X-R*.1} ${cy+r} C${X+R*1.6} ${cy+r*1.12},${X+R*1.12} ${cy-r*1.1},${X-R*.06} ${cy-r*.87}`,kind,'#c2393d',2.6);
    return
   }
   const col=kind==='ask'?'#d74637':'#216cbf';
   drawPath(`M${x-1} ${Y+1} Q${x+w*.26} ${Y-2} ${x+w*.55} ${Y} T${x+w+1} ${Y-1}`,kind,col,Math.max(1.9,Math.min(3,h*.11)))
  };
  if(original){
   const coords=p=>[p[0]*W,p[1]*H,p[2]*W,p[3]*H];
   if(a.loc.ask)line(coords(a.loc.ask),'ask');
   a.loc.clues.forEach(c=>line(coords(c),'clue'));
   if(a.a)a.accept.forEach(n=>{const p=a.loc.choices[n];if(p)line(coords(p),'answer')})
  }else{
   all('[data-focus], [data-option="'+a.a+'"]>span').forEach(m=>{
    for(const z of m.getClientRects())if(z.width>1)line([z.left-rect.left,z.top-rect.top,z.width,z.height],m.dataset.focus||'answer')
   })
  }
  paint(true)
 }
 function reveal(el,parent){
  if(!el)return;
  const x=el.getBoundingClientRect(),r=parent.getBoundingClientRect();
  if(x.bottom>r.bottom-6||x.top<r.top+1)parent.scrollTop+=x.top-r.top-Math.max(12,(r.height-x.height)*.43)
 }
 function paint(follow=false){
  const beat=beats[seq],phase=beat.phase,progress=Math.min(1,t/beat.duration);
  const part=reduced.matches?1:Math.min(1,progress*1.5);
  shapes.forEach(el=>{
   const start=el.dataset.target==='ask'?0:el.dataset.target==='clue'?1:beats.length-1;
   const v=seq>start?1:seq<start?0:part;
   if(el.tagName==='text')el.style.visibility=v>.33?'visible':'hidden';
   else{el.setAttribute('stroke-dashoffset',1-v);el.style.visibility=v?'visible':'hidden'}
  });
  if(follow)reveal(shapes.find(x=>x.tagName==='path'&&x.dataset.target===beat.target),scroll);
  for(let j=1;j<rows.length;j++){
   const row=rows[j],active=seq===j;
   if(row.hidden!==(j>seq))row.hidden=j>seq;
   if(j>seq)continue;
   const chars=trace[j];
   const f=active&&!reduced.matches?Math.min(1,t/Math.max(750,beat.duration-720)):1;
   const pos=Math.ceil(f*chars.length),before=+(row.dataset.pos||0);
   if(pos!==before){
    for(let k=Math.min(pos,before);k<Math.max(pos,before);k++)chars[k].classList.toggle('inkShow',k<pos);
    row.dataset.pos=pos;
    if(active&&pos>0)reveal(chars[pos-1],notes)
   }
   row.classList.toggle('inkActive',active&&playing);
   if(follow&&active)reveal(row,notes)
  }
  const extra=find('.inkDetail');if(extra)extra.hidden=phase!=='answer';
  if(!follow&&playing)return;
  const digit=find('output');digit.textContent=(seq+1)+' / '+beats.length;
  buttons.back.disabled=seq===0;buttons.next.disabled=seq===beats.length-1;
  buttons.play.textContent=done?'다시 보기':playing?'멈춤':seq===0?'재생':'이어서'
 }
 function tick(now){
  frame=0;if(!playing||closed)return;
  if(prev)t+=Math.min(90,now-prev);prev=now;
  let follow=false;
  if(t>=beats[seq].duration){
   if(seq+1===beats.length){done=true;playing=false}
   else{seq++;t=0;follow=true}
  }
  paint(follow);if(playing)frame=requestAnimationFrame(tick)
 }
 function act(key){
  cancelAnimationFrame(frame);frame=0;prev=0;
  if(key==='play'&&done)key='again';
  if(key==='play')playing=!playing;
  else if(key==='again'){seq=t=0;done=false;playing=true;notes.scrollTop=0}
  else{
   seq=key==='all'?beats.length-1:Math.max(0,Math.min(beats.length-1,seq+(key==='back'?-1:1)));
   t=beats[seq].duration;done=seq===beats.length-1;playing=false;
   if(done)scroll.scrollTop=0
  }
  paint(true);if(playing)frame=requestAnimationFrame(tick)
 }
 const exit=()=>box.close();
 const hidden=()=>{if(document.hidden&&playing)act('play')};
 document.addEventListener('visibilitychange',hidden);
 box.onkeydown=e=>{
  if(e.key==='Escape')return;
  const key={ArrowLeft:'back',ArrowRight:'next',Home:'again',End:'all'}[e.key]||(e.code==='Space'&&e.target.tagName!=='BUTTON'?'play':'');
  if(key){e.stopPropagation();e.preventDefault();act(key)}
 };
 find('.inkClose').onclick=exit;
 Object.keys(buttons).forEach(key=>buttons[key].onclick=()=>act(key));
 const watch=new ResizeObserver(draw);watch.observe(surface);
 box.onclose=()=>{
  closed=true;cancelAnimationFrame(frame);watch.disconnect();document.removeEventListener('visibilitychange',hidden);
  box.remove()
 };
 paint(true);
 const ready=()=>{if(closed)return;draw();if(playing&&!frame)frame=requestAnimationFrame(tick)};
 if(original&&!find('img').complete)find('img').addEventListener('load',ready,{once:true});else ready();
 document.fonts.ready.then(draw)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-ink-id],[data-ink-source]');if(!b)return;
 if(b.hasAttribute('data-ink-source')){openInk(inkFromExam(r,q));return}
 const a=mode==='wrongPaper'?paper?.items.find(v=>v.uid===b.dataset.inkId):quiz[item];
 if(a&&(mode==='wrongPaper'?paper.done:!!choice))openInk(a)
});

// The audio clock selects the same experiment settings even after a backwards seek.
// A scalar is a held value. Ranges interpolate evenly, named modes switch discretely.
const labShots={
 habitat:[[0,1,0],[0,1],0,0], cactus:[0,[0,1],0,1],
 cycle:[[1,2,3],[0,1,2,3],[0,1,2,3],[3,0,1,2,3]],
 material:[[0,1,2],0,[0,1],[1,2]],
 tide:[[16,92,8],[25,24,96,95,6],[5,6,92,95],68],
 sound:[[87,35,80],[80,80,34],[96,26,23],[75,38,64]],
 wash:[[0,1,2,3],[0,1,2],[1,2,3],[0,1,2]],
 magnet:[[18,3,16],[16,3,6,17],[3,13,18],[18,6,14]],
 water:[[5,108,34],[115,115,108,18],4,[-16,-15,24,28]],
 geology:[[1,5,2],[4,5,3,1],[3,5,1,1],[2,4,3]],
 micro:[[0,1,2],0,[0,2],[1,2]],
 phase:[[2,7,15],[2,9,15],[3,7,15,15],15],
 foodweb:[[81,25,82],83,[82,15,12,12],[18,49,63]],
 air:[[0,53,0],[2,18,55],[0,58,0,0],[34,0,0]],
 climate:[[30,60],[30,35,57],[30,42,60],60],
 rock:[[0,1,2],0,1,[0,2]],
 light:[[44,20,40],[33,40,26],[45,19,18],26],
 solution:[[0,32,57],[10,52,60],58,[7,24,25]],
 body:[[18,92,32],[32,35,42],[30,92,95],[55,44,39]],
 mix:[[0,72,100],[0,38,56],[42,78,100],100],
 heat:[[0,47,60],[2,48,59],[20,29,49],[0,37,60]],
 weather:[[0,1],[0,1],0,[0,1]],
 energy:[[0,1,2,3],[1,2,3],[1,2,2,2,2],[0,0,2]],
 acid:[[0,1,2],[0,2],1,[0,2,1]],
 speed:[[0,8],[0,0,5,8],3,[0,3,6,7,8]],
 plant:[[22,87,45],[66,76,91],[50,75,61],[18,79,100]],
 rotation:[[0,1],0,1,[0,1]]
};
function labFrame(type,cue,still){
 const n=cue.part,l=cue.line;
 const t=still?(l+.5)/cue.lines.length:cue.phase;
 if(type==='balance'){
  const ld=[t<.6?3:2,t<.55?2:3,l>=2&&t>.78?2:3,2][n];
  return {value:{lw:3,ld,rw:2,rd:3},selected:0}
 }
 const track=labShots[type][n];
 let value=track;
 if(Array.isArray(track)){
  if(['habitat','cactus','cycle','material','wash','micro','rock','weather','acid','rotation'].includes(type)){
   value=track[Math.min(track.length-1,Math.floor(t*track.length))]
  }else{
   const p=t*(track.length-1),i=Math.floor(p);
   value=Math.round(track[i]+((track[i+1]??track[i])-track[i])*(p-i))
  }
 }
 switch(type){
  case 'habitat':if(n===2)value=l?1:0;break;
  case 'cycle':if(n===2)value=t<.12?0:t<.32?1:t<.49?2:3;break;
  case 'material':if(n===2)value=l?1:0;break;
  case 'wash':if(n===2)value=l+1;break;
  case 'micro':if(n===3)value=t>.78||t>.22&&t<.47?2:1;break;
  case 'weather':if(n===2)value=l?1:0;break;
  case 'acid':if(n===1)value=t>.61?2:0;break;
  case 'speed':if(n===2)value=t<.18?0:t<.34?3:5;break;
  case 'energy':if(n===2&&l>0)value=2;break;
  case 'rotation':if(n===3)value=t>.34?1:0;break;
 }
 return {value,selected:type==='magnet'&&(n>=2||n===1&&l===2)?1:0}
}


let narrator=null,opened=false,utter=null,audioButton=null;
function stopSpeech(){
 if(utter){utter.onend=utter.onerror=null;utter=null;window.speechSynthesis?.cancel()}
 if(audioButton){audioButton.textContent='풀이 듣기';audioButton=null}
}
function readOut(b){
 const same=audioButton===b;stopSpeech();if(same)return;
 const s=window.speechSynthesis;
 if(!s)return note('이 기기에서 한국어 읽기를 지원하지 않습니다.');
 const v=s.getVoices().find(a=>a.localService&&/^ko/i.test(a.lang));
 if(!v)return note('기기에 한국어 읽기 음성을 설치하면 이용할 수 있습니다.');
 let line=mode==='practice'?[quiz[item].example,quiz[item].why].filter(Boolean).join(' '):data()[q].correction||data()[q].notice||data()[q].explanation.replace(/^.*?(해설|모범\s*답안)\s*/,'');
 line=line.replace(/([①②③④⑤])/g,c=>('①②③④⑤'.indexOf(c)+1)+'번 ').replace(/㉠|㉡|㉢|㉣|㉤/g,c=>'기역 니은 디귿 리을 미음'.split(' ')['㉠㉡㉢㉣㉤'.indexOf(c)]).replace(/℃/g,'도').replace(/cm/g,' 센티미터').replace(/×/g,' 곱하기 ').replace(/→/g,' 다음 ');
 utter=new SpeechSynthesisUtterance(line);utter.voice=v;utter.lang='ko-KR';utter.rate=.98;
 audioButton=b;b.textContent='읽기 중지';
 utter.onend=stopSpeech;utter.onerror=()=>{stopSpeech();note('기기의 한국어 읽기 설정을 확인하세요.')};s.speak(utter)
}
window.speechSynthesis?.getVoices();
function showModel(el,type){
 try{const end=window.runLab3D?.(el,type);if(end)return end}catch(e){el.replaceChildren()}
 return runExperiment(el,type)
}
function toggleLesson(){
 if(!narrator)return;
 if(narrator.paused){$('.labHost .stage')?.classList.add('manualplay');if(narrator.error)narrator.load();narrator.play().catch(()=>note('소리 재생을 허용한 뒤 다시 눌러 주세요.'))}
 else narrator.pause()
}
function muteLesson(){
 saved.muted=!saved.muted;save();if(narrator)narrator.muted=saved.muted;
 const b=$('[data-go="mute"]');if(b){b.textContent=saved.muted?'소리 켜기':'음소거';b.setAttribute('aria-pressed',String(!!saved.muted))}
}
function lesson(u){
 unit=u;
 const l=U(u),d=l.predict,clip=l.voice;
 const name=({words:'과학 사전',home:'모의고사',exam:'시험지',solve:'문항 해설',result:'진단지',review:'오답 노트'})[origin]||'개념 목록';
 const prompt=clip.text.split(/(?<=[.?!])\s+/)[0];
 const parts=clip.segments||[{start:0,lines:[{start:0,text:clip.text}]}];
 const labels=['도입','첫 번째 단서','조금 더 자세히','한 걸음 더'];
 const clock=t=>mm(Math.floor(t));
 render('lesson',`<div class="labViewer">
 <div class="labTop">${btn('‹ '+name,'return','back')}<div><small>${g}학년　·　${esc(u)}</small><h1 class="lessonTitle">${esc(l.title)}</h1></div>
 <button type="button" id="labRotate" aria-label="세로 화면으로 보기">세로</button>${btn('단원 연습','similar','soft',u)}</div>
 <div class="lesson">
 <div id="demo"><div class="movie labHost">${studio(l.index%3,prompt)}</div></div>
 <section id="steps">
  <div class="labTalk"><div id="teacherSlot"></div><div class="talkText"><div class="talkTitle"><b>안쌤</b><span class="talkDots" aria-hidden="true"><i></i><i></i><i></i></span><span id="talkClock"></span></div><p class="caption">${esc(parts[0].lines[0].text)}</p></div></div>
  <div class="talkTrack"><div><input type="range" id="talkSeek" aria-label="강의 재생 위치" min="0" max="${clip.duration}" step=".05" value="0">${parts.slice(1).map(s=>`<i aria-hidden="true" style="left:${100*s.start/clip.duration}%"></i>`).join('')}</div></div>
  <div id="movietools">${btn('강의 멈춤','pause','plain')+btn(saved.muted?'소리 켜기':'음소거','mute','text') }${btn(l.type?'바로 실험하기 →':'탐구 노트 →','skip','soft')}</div>
  <div class="labTabs" role="group" aria-label="학습 내용"><button id="stageLabel" aria-pressed="true">생각해 보기</button><button id="showTheory" aria-pressed="false">개념 정리</button></div>
  <div class="lessonRead" tabindex="0">
  <div id="challenge"><h2>${esc(d?.q||l.hook)}</h2>
   <div class="predict">${d?.options.map((op,i)=>`<button data-predict="${i}">${esc(op)}</button>`).join('')||''}</div>
   <p id="reason" role="status"></p><p class="mission">${esc(d?.mission||l.hook)}</p>
  </div>
  <div id="insight" hidden>${l.concept.map((t,i)=>`<section><button type="button" data-segment="${i+1}" aria-label="${labels[i+1]}부터 듣기"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20"><path fill="currentColor" d="M6 3.5v13l11-6.5z"/></svg>${labels[i+1]}</button><p>${wordMarkup(t,l.index)}</p></section>`).join('')}<p class="mission">${esc(d?.mission||l.hook)}</p></div>
  </div>
 </section></div></div>`);
 opened=false;
 const stage=$('#demo .stage'),host=$('.labHost'),a=narrator=new Audio(window.SOUNDS?.[clip.uid]||'sound/'+clip.uid+'.mp3');
 a.muted=!!saved.muted;
 const kill=faceRun(stage,a,clip.lip),seek=$('#talkSeek'),timer=$('#talkClock'),caption=$('.labTalk .caption');
 const panel=$('.lessonRead'),chapters=$$('#insight [data-segment]'),toggle=$('#movietools [data-go=pause]');
 let closeModel=null,part=-1,spoken=null,buffering=false,pinQuestion=false,pending=null;
 const current=()=>a===narrator&&stage.isConnected;
 const cueAt=()=>{
  const time=Math.min(clip.duration,pending??a.currentTime);
  let n=0;while(n+1<parts.length&&parts[n+1].start<=time+.035)n++;
  const {start,lines}=parts[n],end=parts[n+1]?.start??clip.duration;
  let line=0;while(line+1<lines.length&&lines[line+1].start<=time+.035)line++;
  return {part:n,phase:Math.max(0,Math.min(1,(time-start)/(end-start))),line,time,playing:!a.paused&&!a.ended&&!buffering,ended:a.ended,lines};
 };
 const bringIntoView=()=>{
  const el=chapters[part-1]?.parentElement;
  if(!el||$('#insight').hidden)return;
  const y=el.offsetTop-panel.scrollTop;
  if(y<0||y+el.offsetHeight>panel.clientHeight)panel.scrollTop=el.offsetTop-5
 };
 const read=theory=>{
  $('#stageLabel').setAttribute('aria-pressed',String(!theory));$('#showTheory').setAttribute('aria-pressed',String(theory));
  $('#challenge').hidden=theory;$('#insight').hidden=!theory;panel.scrollTop=0;
  if(theory)bringIntoView()
 };
 function sync(force=false){
  if(!current())return;
  const cue=cueAt(),n=cue.part,spokenLine=cue.lines[cue.line];
  if(!opened&&cue.time>=1.9)openLab();
  seek.value=cue.time;
  seek.style.setProperty('--elapsed',(100*cue.time/clip.duration)+'%');
  const time=clock(cue.time)+' / '+clock(clip.duration);
  if(timer.textContent!==time||part!==n){timer.textContent=time;seek.setAttribute('aria-valuetext',time+' · '+labels[n])}
  if(spokenLine!==spoken){spoken=spokenLine;caption.textContent=spoken.text}
  if(part!==n||force){
   const prev=part;part=n;
   chapters.forEach((b,i)=>{
    if(i+1===part)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
    b.parentElement.classList.toggle('speakingNow',i+1===part);
   });
   if(!n){if(prev>0||force){pinQuestion=false;read(false)}}
   else if(!pinQuestion){if($('#insight').hidden)read(true);else bringIntoView()}
  }
  closeModel?.follow?.(cue,force,cueAt)
 }
 const playState=()=>{
  if(!current())return;
  const still=a.paused||buffering||a.ended;
  stage.classList.toggle('paused',still);stage.freezeFace(still&&!a.ended&&a.currentTime>0);
  $('.labTalk').classList.toggle('speaking',!still);
  toggle.textContent=a.ended?'다시 듣기':a.paused?'강의 재생':'강의 멈춤';
  sync()
 };
 const play=()=>a.play().catch(err=>{
  if(current()&&a.paused){if(err.name!=='AbortError')openLab();playState()}
 });
 function jump(t,start){
  if(!current())return;
  pinQuestion=false;
  pending=Math.max(0,Math.min(clip.duration,t));
  if(a.error)a.load();
  if(a.readyState){a.currentTime=pending;pending=null}
  sync(true);
  if(start){stage.classList.add('manualplay');play()}
 }
 a.onloadedmetadata=()=>{if(current()&&pending!==null){a.currentTime=pending;pending=null;sync(true)}};
 a.ontimeupdate=()=>sync();a.onseeked=()=>{buffering=false;playState()};
 a.onwaiting=()=>{buffering=true;playState()};
 a.onplay=a.onpause=a.onplaying=()=>{buffering=false;playState()};
 a.onended=()=>{if(current()){openLab();playState()}};
 a.onerror=()=>{if(current()){note('강의 음성을 불러오지 못했습니다. 재생을 누르면 다시 시도합니다.');openLab();playState()}};
 seek.oninput=()=>jump(+seek.value,false);
 chapters.forEach((b,i)=>{
  if(!parts[i+1])b.disabled=true;
  else b.onclick=()=>jump(parts[i+1].start,true)
 });
 $('#labRotate').onclick=e=>{
  const portrait=$('.labViewer').classList.toggle('upright');
  e.currentTarget.textContent=portrait?'가로':'세로';
  e.currentTarget.setAttribute('aria-label',e.currentTarget.textContent+' 화면으로 보기');
  bringIntoView()
 };
 $('#stageLabel').onclick=()=>{pinQuestion=true;read(false)};
 $('#showTheory').onclick=()=>{
  pinQuestion=false;openLab();
  if(part===0&&parts[1])jump(parts[1].start,true);
  read(true)
 };
 $$('.predict button').forEach((b,i)=>b.onclick=()=>{
  $$('.predict button').forEach((t,j)=>{t.className=j===d.correct?'correct':i===j?'retry':'';t.setAttribute('aria-pressed',String(i===j))});
  $('#reason').innerHTML=`<strong>${i===d.correct?'맞았습니다.':'다시 생각해 볼까요?'}</strong> ${esc(d.why)}`;
  const why=$('#reason');if(why.offsetTop+why.offsetHeight>panel.clientHeight+panel.scrollTop)panel.scrollTop=why.offsetTop+why.offsetHeight-panel.clientHeight+6
 });
 stage.startModel=()=>{
  const figure=stage.querySelector('.scientist');
  figure.setAttribute('viewBox','64 0 186 186');
  stage.replaceChildren(figure);host.classList.remove('movie');$('#teacherSlot').append(host);
  const el=$('#demo');el.replaceChildren();
  if(l.type)closeModel=showModel(el,l.type);
  else{el.innerHTML=labNote(l);if(typeof noteController==='function')closeModel=noteController(el,l)}
  if(l.type==='phase'){
   const label=el.querySelector('label');
   if(label?.firstChild?.textContent.startsWith('삭 ')){
    label.firstChild.textContent=label.firstChild.textContent.slice(1);label.insertAdjacentHTML('afterbegin',termLink('삭'))
   }
  }
  const back=$('#movietools [data-go="skip"]');
  back.textContent='처음부터';back.dataset.go='replay';back.dataset.v=u;
  closeModel?.follow?.(cueAt(),true,cueAt)
 };
 const adjust=typeof ResizeObserver!=='undefined'?new ResizeObserver(bringIntoView):null;
 adjust?.observe(panel);
 dispose=()=>{
  adjust?.disconnect();kill();closeModel?.();narrator=null;
  a.onpause=a.onended=a.onplay=a.onerror=a.ontimeupdate=a.onplaying=a.onwaiting=a.onloadedmetadata=a.onseeked=null;
  a.pause();a.removeAttribute('src');a.load()
 };
 sync();play()
}


function openLab(){
 if(opened||mode!=='lesson')return;
 const stage=$('#demo .stage');if(!stage)return;
 opened=true;stage.startModel()
}
function labNote(l){
 const n=Number(l.index), ink='#153e43', green='#056d59', ochre='#9a4d12';
 const g=(id,content,extra='')=>`<g data-note="${id}" ${extra}>${content}</g>`;
 const label=(x,y,s,size=20,color=ink)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${color}">${s}</text>`;
 const path=(d,color,width=3,more='')=>`<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none" ${more}/>`;
 const captions=(a)=>a.map((s,i)=>g('title'+i,label(228,29,s,21),i?'display="none"':'')).join('');
 let image='',description='';
 if(n===28){
  description='잎에 둥근 구멍 세 개가 있습니다. 구멍이 생긴 까닭과 잎을 분류할 기준을 생각합니다.';
  image=`
   <path fill="#e4f2e8" d="M25 208Q30 44 262 46Q226 218 25 208"/>
   <path fill="#82c772" stroke="#3b8752" stroke-width="2.5" d="M42 192Q38 35 263 33Q234 203 42 192Z"/>
   <path fill="#64b365" d="M42 192C109 137 189 106 261 35Q231 202 42 192"/>
   ${path('M18 211Q58 171 142 123Q212 83 262 34M74 166Q74 128 90 92M105 145Q109 100 136 71M146 120Q155 78 178 60M89 156Q127 169 150 160M134 128Q172 145 195 133M183 96Q209 108 225 95','#36784c',4)}
   ${[[79,130,12],[144,92,15],[165,150,11]].map(([x,y,r],i)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="#47844d" stroke-width="2" fill="#fff"/>`+g('mark'+i,`<circle cx="${x}" cy="${y}" r="${r+5}" fill="none" stroke="#ffdc67" stroke-width="4"/>`,'opacity="0"')).join('')}
   ${g('lens',`${path('M23 22L54 53',ink,11)}<circle r="32" stroke="${ink}" stroke-width="5" fill="#ffffff24" /><circle r="28" stroke="#fff" stroke-width="2" fill="none"/>${path('M-21 -10Q-17 -20 -7 -22','#fff',4)}`,'transform="translate(79 130)"')}
   ${g('fact',label(361,65,'관찰',19,green)+label(361,94,'둥근 구멍 세 개',21))}
   ${g('guess',path('M300 123H422','#c7ddd2',2)+label(361,160,'추리',19,ochre)+label(361,189,'벌레가 먹었을까?',20))}
   ${g('hint',path('M191 158Q234 191 277 164',ochre,3,'stroke-dasharray="5 6"')+label(249,157,'?',26,ochre),'opacity="0"')}
   ${g('test',label(361,72,'분류 기준',19,green)+label(361,107,'잎의 길이가',21)+label(361,136,'5 cm 이상일까?',21)+
     '<rect x="292" y="159" width="138" height="36" rx="5" fill="#ffdf8d" stroke="#ba7932" stroke-width="2"/>'+
     Array.from({length:21},(_,j)=>path(`M${301+6*j} 160v${j%5?10:21}`,'#925a24',2)).join(''),'display="none"')}`;
 }else if(n===29){
  description='같은 크기의 젖은 천 두 장 중 왼쪽에만 바람을 보냅니다. 같은 시간 뒤 두 천의 무게가 얼마나 줄었는지 비교합니다.';
  image=captions(['두 수건이 마르는 조건','같은 수건 · 같은 양의 물','처음 무게 − 나중 무게','같은 방법으로 다시 비교'])+
   path('M50 57H410','#8d6445',4)+
   [92,280].map((x,i)=>`<g transform="translate(${x} 0)">
    <path fill="#d9eef0" d="M0 58h108v119H0z"/>
    ${g('water'+i,'<path d="M0 -116H108V0H0Z" fill="#55b4d5"/>','transform="translate(0 177)"')}
    ${path('M0 58h108v119H0z','#307c90',2.5)}
    ${path('M6 156H102M6 164H102','#fafdfb',4)}
    ${[16,92].map(dx=>`<rect x="${dx-5}" y="46" width="10" height="25" rx="3" fill="#d7a361" stroke="#936138" stroke-width="2"/>`).join('')}
    ${g('vapor'+i,[0,1,2].map(k=>path(`M${33+k*21} 121q-6 -7 0 -14t0 -14m-5 5l5 -6 5 6`,'#196681',3)).join(''),'opacity="0"')}
    ${label(54,218,i?'바람 없음':'바람 있음',21,i?ink:green)}</g>`).join('')+
   g('wind',path('M12 93H88q16 0 11 -12M20 109H111l-9 -7M111 109l-9 7M7 125H79q16 0 12 11','#087695',4.5))+
   g('repeat',path('M236 108a15 15 0 1 1 -14 -7l-6 -7m6 7l-8 6',green,3.5),'opacity="0"');
 }else if(n===30){
  // The prediction and the second clue use two distinct datasets.
  description='예측 자료는 12, 14, 15센티미터입니다. 개념 정리의 월요일부터 수요일까지는 5, 9, 11센티미터입니다.';
  image=captions(['날마다 잰 키','나중 키 − 처음 키','월요일부터 수요일까지의 변화','자란 길이 ÷ 걸린 시간'])+
   path('M30 198H426','#84a49b',2.5)+
   [[12,14,15],[5,9,11]].map((values,d)=>{
    const xs=[75,228,381], unit=8, y=values.map(v=>198-v*unit);
    return g('chart'+d,values.map((value,i)=>`<g transform="translate(${xs[i]} 0)">
      <rect data-note="bar${d}${i}" x="-32" y="${y[i]}" width="64" height="${198-y[i]}" rx="5" fill="#268677"/>
      ${label(0,y[i]-9,`${value} cm`,20)}${label(0,228,d?['월요일','화요일','수요일'][i]:`${i+1}일째`)}
      </g>`).join('')+[0,1].map(i=>{
      const x=xs[i]+76.5, y0=y[i], y1=y[i+1];
      return g('gain'+d+i,
       path(`M${x-44} ${y0}H${x}V${y1}H${x+44}`,ochre,2.5,'stroke-dasharray="5 4"')+
       `<circle cx="${x}" cy="${y1}" r="4" fill="${ochre}"/>`+
       label(x,y1-12,`+${values[i+1]-values[i]} cm`,18,ochre)+
       g('day'+d+i,label(x,186,'하루',17,green),'opacity="0"'),'opacity="0"');
    }).join(''),d?'display="none"':'');
   }).join('');
 }else if(n===31){
  description='전등은 왼쪽에 있고 공의 왼쪽은 낮, 오른쪽은 밤입니다. 우리 동네를 나타내는 점이 공과 함께 돕니다.';
  image=`
   <g transform="translate(69 112)">
    ${Array.from({length:8},(_,j)=>path('M0 -43v-10','#e5a030',4,`transform="rotate(${45*j})"`)).join('')}
    <circle cy="-6" r="34" fill="#ffda67" stroke="#ce7a1d" stroke-width="3"/>
    ${path('M-17 -17Q-13 -28 -3 -28','#fff3b3',5)}
    ${path('M-12 8L-7 -10L0 -2L7 -10L12 8','#ab6217',3)}
    <rect x="-15" y="22" width="30" height="23" rx="6" fill="#436265"/>
    ${path('M-13 29H13M-13 37H13','#acced0',3)}
   </g>
   ${[85,112,139].map(y=>path(`M133 ${y}H221l-8 -6m8 6l-8 6`,'#dc9c22',3)).join('')}
   ${g('glint',[85,112,139].map(y=>path(`M135 ${y}h13`,'#ffdc67',4)).join(''))}
   <circle cx="318" cy="112" r="78" fill="#83d6d1"/>
   ${g('world',`<circle r="53" fill="none" stroke="#438c8f" stroke-dasharray="5 6" stroke-width="2"/>
    <path d="M-10 -68Q-46 -60 -48 -37L-28 -32 -22 -4 -1 -16 12 -32 -5 -42Z M23 -7L47 -28 69 -10 48 2 40 31 12 22Z M-35 16L-16 12 9 40 -25 59 -48 34Z" fill="#a2d887"/>`,'transform="translate(318 112)"')}
   <path d="M318 34a78 78 0 0 1 0 156Z" fill="#103459" fill-opacity=".9"/>
   <circle cx="318" cy="112" r="78" fill="none" stroke="#236579" stroke-width="3"/>
   ${path('M318 36V188','#fff',2,'stroke-dasharray="4 6"')}
   ${path('M378 41Q324 -3 261 39l13 -1M261 39l4 -13',green,3.5)}
   ${label(218,72,'낮',20,green)}${label(418,72,'밤',20,'#294d7b')}
   ${g('town','<circle r="12" fill="#fff" stroke="#73391f" stroke-width="1.5"/><circle r="7" fill="#d74721"/>','transform="translate(265 112)"')}
   ${label(69,222,'전등 · 태양',19)}<circle cx="149" cy="215" r="6" fill="#d74721"/>${label(200,222,'우리 동네',18)}${label(318,222,'공 · 지구',19)}
   ${g('scale',path('M76 178V198M76 188H237M237 178V198','#6b5248',2.5)+label(156,176,'거리 비율은?',18,ochre),'display="none"')}`;
 }
 return `<section class="labNote"><b>탐구 노트</b><svg viewBox="0 0 456 246" role="img" aria-label="${esc(description||l.predict.q)}" text-anchor="middle" font-size="20" font-weight="700" fill="${ink}" stroke-linecap="round" stroke-linejoin="round">${image}</svg><p>${esc(l.predict.mission)}</p></section>`;
}

function noteController(el,l){
 const svg=el.querySelector('.labNote svg'), index=Number(l.index);
 const parts=new Map(Array.from(svg?.querySelectorAll('[data-note]')||[],node=>[node.getAttribute('data-note'),node]));
 const pref=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
 let closed=false,latest=null;
 function dispose(){
  if(closed)return;
  closed=true;
  pref?.removeEventListener?.('change',refresh);
  parts.clear();
  latest=null;
 }
 function refresh(){if(latest)dispose.follow(latest,true)}
 const clamp=x=>Math.max(0,Math.min(1,x));
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 const fmt=x=>Math.round(x*1000)/1000;
 const set=(id,key,value)=>{
  const node=parts.get(id);
  if(node&&node.getAttribute(key)!==String(value))node.setAttribute(key,String(value));
 };
 const show=(id,on)=>set(id,'display',on?'inline':'none');
 const alpha=(id,v)=>set(id,'opacity',fmt(v));
 const move=(id,x,y)=>set(id,'transform',`translate(${fmt(x)} ${fmt(y)})`);
 // All poses come from the current narration cue. No clock runs while paused.
 dispose.follow=(cue,force=false)=>{
  if(closed||!cue||!svg)return;
  latest=cue;
  const part=cue.ended?3:Math.max(0,Math.min(3,Math.floor(Number(cue.part)||0)));
  const reduced=!!pref?.matches;
  const p=cue.ended?1:reduced ? 0.78:clamp(Number(cue.phase)||0);
  const second=reduced||cue.ended||Number(cue.line)>0||p>.6;
  if(index===29||index===30){
   for(let i=0;i<4;i++)show('title'+i,part===i);
  }
  if(index===28){
   const coords=[[79,130],[144,92],[165,150]];
   const cursor=reduced?1:part===0?smooth(p*1.7):part===1?smooth((p-.12)/.72)*2:2;
   const i=Math.min(1,Math.floor(cursor)),t=smooth(cursor-i);
   const [x,y]=coords[i], [xx,yy]=coords[i+1];
   move('lens',x+(xx-x)*t,y+(yy-y)*t);
   show('lens',part<2&&!reduced);
   for(let j=0;j<3;j++)alpha('mark'+j,part===3?0:part===1&&!reduced?smooth((cursor+.25-j)*3):1);
   show('fact',part!==3);show('guess',part!==3);show('test',part===3);
   alpha('hint',part===2?(reduced?1:smooth(p/.45)):0);
   move('hint',part===2&&!reduced?8*(smooth(p/.45)-1):0,0);
   alpha('fact',part===2 ? 0.6:1);
   alpha('guess',part===1 ? 0.55:part===0&&!reduced ? 0.45+.55*smooth((p-.38)/.25):1);
   set('test','transform',`translate(0 ${fmt(part===3&&!reduced?7*(1-smooth(p*3)):0)})`);
  }else if(index===29){
   // Equal initial conditions. Wet areas illustrate a prediction, never a weighing result.
   const drying=part<2?0:reduced ? 0.78:part===2?smooth((p-.05)/.75):smooth((p-.25)/.65);
   const wind=reduced?0:Math.sin((part+p)*Math.PI*6);
   move('wind',5*wind,0);
   alpha('wind',part===1&&!second ? 0.48:1);
   for(let j=0;j<2;j++){
    const h=1-drying*(j ? 0.3:.72);
    set('water'+j,'transform',`translate(0 177) scale(1 ${fmt(h)})`);
    const rise=reduced?0:(p*3+j*.45)%1;
    move('vapor'+j,0,-35*rise);
    alpha('vapor'+j,part<2?0:(j ? 0.58:1)*(reduced?1:Math.sin(Math.PI*rise)));
   }
   alpha('repeat',part===3?1:0);
   set('repeat','transform',`rotate(${fmt(part===3&&!reduced?360*smooth(p):0)} 228 115)`);
  }else if(index===30){
   const dataset=part<2?0:1;
   for(let d=0;d<2;d++){
    show('chart'+d,d===dataset);
    for(let i=0;i<3;i++){
     const active=part===0?Math.min(2,Math.floor(p*3)):part===1?2:-1;
     set('bar'+d+i,'fill',i===active?'#076555':'#339785');
     alpha('bar'+d+i,active<0||i===active?1:.72);
    }
    for(let i=0;i<2;i++){
     const id='gain'+d+i;
     const reveal=part===0?0:part===3||reduced?1:smooth((p-(part===1 ? 0.48:.06)-i*.23)/.18);
     alpha(id,reveal);
     set(id,'transform',`translate(0 ${fmt(5*(1-reveal))})`);
     alpha('day'+d+i,part===3?(reduced?1:smooth((p-.15-i*.28)/.22)):0);
    }
   }
  }else if(index===31){
   // A north-pole view. Sunlight is stationary while the marked place rotates with the globe.
   const angle=reduced?(part<2?0:180):
    part===0?360*smooth(p):part===1?360*smooth((p-.05)/.95):
    part===2?180*smooth(p/.52):180;
   const a=angle*Math.PI/180;
   set('world','transform',`translate(318 112) rotate(${fmt(-angle)})`);
   move('town',318-53*Math.cos(a),112+53*Math.sin(a));
   move('glint',reduced?0:70*((p*3)%1),0);
   alpha('glint',reduced?0:1);
   show('scale',part===3);
   alpha('scale',part===3&&(reduced||second)?1:0);
  }
 };
 pref?.addEventListener?.('change',refresh);
 dispose.follow({part:0,phase:0,line:0},true);
 return dispose;
}

function printExam(i){
 $('#print').innerHTML=rounds()[i].map((z,j)=>`<article><div class="paperBrand"><img src="assets/anssaem.png" width="366" height="53" alt="안쌤 영재교육연구소"><span>안쌤의 과학 창의사고력 실전 모의고사</span>${g}학년 ${i+1}회　·　${j<20?1:2}교시</div><img src="${pic(z)}"><p>${j<20?'나의 답　 ①　　 ②　　 ③　　 ④　　 ⑤':'나의 풀이'}</p></article>`).join('');
 Promise.all($$('#print img').map(im=>im.decode())).then(()=>{document.body.classList.add('paperprint');window.print()}).catch(()=>note('시험지 그림을 불러오지 못했습니다.'))
}
window.onafterprint=()=>{document.body.classList.remove('paperprint');$('#print').innerHTML=''};
$('#grade').innerHTML=Object.keys(BOOK).map(n=>`<option value="${n}">${n}학년</option>`).join('');
function grade(v){g=+v;r=q=0;origin='';save();if(mode==='picker'){openPicker(0);return}if(mode==='words'){dictionary('',true);return}if(mode==='learn'||mode==='lesson'){origin='learn';learn()}else home()}
$('#grade').onchange=e=>grade(e.target.value);
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-go]');if(!b)return;let k=b.dataset.go,v=b.dataset.v,x=+v;
 if(modal.open&&!['fill','plus','minus'].includes(k))modal.close();
 if(!['lesson','practice'].includes(mode))origin=mode;
 switch(k){
 case 'grade':grade(x);break;
 case 'labGrade':grade(x);$('.labGrades [aria-pressed=true]').focus({preventScroll:true});break;
 case 'words':dictionary();break;
 case 'picker':openPicker(x);break;
 case 'pickHere':openPicker(r,{ids:[x]});break;
 case 'wrongSheet':openWrongSheet(x);break;
 case 'sheetSubmit':submitPaper();break;
 case 'sheetConfirm':gradePaper();break;
 case 'paperIndex':paperJump(x);break;
 case 'sheetPrint':window.print();break;
 case 'home':home();break;case 'learn':learn();break;case 'guide':guide();break;case 'review':review();break;
 case 'essay30':essay30(x);break;
 case 'essayItem30':essay30(r,x);break;
 case 'feedback30':feedback30();break;
 case 'enter':r=x;if(state().done)result();else exam(state().last);break;
 case 'jump':exam(x);break;
 case 'answer':{let s=state();s.a[q]=+s.a[q]===x?'':x;save();$$('.choices button').forEach(t=>t.classList.toggle('selected',+t.dataset.v===s.a[q]));refresh();break}
 case 'zoom':case 'zoomA':modal.innerHTML=`<div class="sectionhead"><h3>${q+1}번 ${k==='zoom'?'문제':'해설'}</h3><div class="row">${btn('−','minus','plain')+btn('＋','plus','plain')+btn('닫기','close','plain')}</div></div><div class="zoom"><img src="${pic(data()[q],k==='zoom'?'q':'a')}" alt="확대 보기"></div>`;modal.showModal();break;
 case 'plus':case 'minus':{const img=$('.zoom img');img.style.width=Math.max(300,Math.min(1700,img.clientWidth+(k==='plus'?120:-120)))+'px';break}
 case 'all':allAnswers();break;
 case 'fill':{let [a,j]=v.split(',').map(Number),s=state();s.a[a]=s.a[a]===j?'':j;save();refresh();$('#answerCount').textContent=data().slice(0,20).filter((_,i)=>answered(s,i)).length+' / 20';$$('.numbers button')[a].classList.toggle('filled',answered(s,a));if(q===a)$$('.choices button').forEach(t=>t.classList.toggle('selected',+t.dataset.v===s.a[q]));b.parentElement.querySelectorAll('button').forEach((t,i)=>t.classList.toggle('selected',i+1===s.a[a]));break}
 case 'clock':clock();break;
 case 'submit':if(data().slice(0,20).every((_,i)=>answered(state(),i))){state().done=true;save();result();break}ask((count(state())<24?'미입력 '+(24-count(state()))+'문항이 있습니다. ':'')+'답안을 채점할까요?','finish','채점하기');break;
 case 'finish':state().done=true;save();result();break;
 case 'reset':ask('이 회차의 답안과 사진을 지우고 다시 풀까요?','restart','다시 풀기');break;
 case 'restart':delete saved['wrong-movie-'+key()];delete saved['viewed-wrong-'+key()];window.clearPhotos?.([20,21,22,23].map(photoId));delete saved[key()];save();exam(0);break;
 case 'result':result();break;
 case 'reviewq':{const [rr,ii]=v.split(',').map(Number);r=rr;solve(ii);break}
 case 'solve':solve(x);break;case 'check':state().checks[q]=v;save();mark();note('오답 노트에 반영했습니다.');break;
 case 'lesson':case 'replay':lesson(v||unit);break;
 case 'skip':openLab();break;
 case 'pause':toggleLesson();break;
 case 'mute':muteLesson();break;
 case 'return':goBack();break;
 case 'diagnose':pickUp(x);break;
 case 'answers':r=x;solve(0);break;
 case 'twin':runBank([x]);break;
 case 'bank':runBank(v.split(',').map(Number));break;
 case 'fresh':nextFresh();break;
 case 'redoBank':quiz=bankItems(v.split(',').map(Number),false);item=choice=0;practice();break;
 case 'weak':runBank(wrongIds());break;
 case 'similarAll':runBank(data().map((_,j)=>j));break;
 case 'compare':if(!quiz[item].draft?.trim()){note('풀이를 한 줄이라도 적은 뒤 비교하세요.');break}quiz[item].picked=choice=6;remember();practice();$('.why').scrollIntoView({block:'nearest'});break;
 case 'read':readOut(b);break;
 case 'editAnswers':state().done=false;save();exam(state().last);allAnswers();break;
 case 'similar':startQuiz([v]);break;
 case 'pick':if(!choice){choice=x;quiz[item].picked=x;remember();practice();$('.why').scrollIntoView({block:'nearest'})}break;
 case 'proceed':proceed();break;
 case 'checkquiz':item=x;choice=quiz[item].picked;practice();break;
 case 'print':printExam(x);break;case 'reportprint':window.print();break;case 'video':video(x);break;case 'wrongVideo':video(x,true);break;
 }
});
modal.addEventListener('close',()=>{if(!modal.open){if(theaterStop)theaterStop();let v=modal.querySelector('video');if(v){v.pause();v.removeAttribute('src');v.load()}if(mode==='exam'&&modal.querySelector('.allgrid'))exam(q,true);modal.innerHTML=''}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='lesson'&&narrator&&!narrator.paused)toggleLesson()});
window.addEventListener('pagehide',save);
function entry(){
 const p=new URLSearchParams(location.hash.slice(1));
 const gradeKey=+p.get('grade');
 if(BOOK[gradeKey])g=gradeKey;
 if(modal.open)modal.close();
 if(p.get('page')==='words')dictionary(p.get('term')||'');
 else if(p.get('page')==='similar')openPicker(p.get('round')==='2'?1:0);
 else if(p.get('page')==='lab'){origin='learn';learn()}
 else if(p.get('page')==='essay')essay30(p.get('round')==='2'?1:0,Number(p.get('q'))-1);
 else if(p.get('page')==='answers'){origin='home';pickUp(p.get('round')==='2'?1:0)}
 else home()
}
window.addEventListener('hashchange',entry);entry();
