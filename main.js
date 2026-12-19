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
const pathName={home:'home',exam:'home',result:'review',wrongPaper:'review',solve:'review',learn:'learn',lesson:'learn',practice:'learn',guide:'guide',review:'review'};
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
 return `<article class="paperRow round${i}"><div class="book"><b>과학</b><i></i><strong>${i+1}회</strong></div><div class="paperName"><h3>실전 모의고사 ${i+1}회</h3><p>${s?.done?'객관식 '+set.slice(0,20).filter((z,j)=>right(s,z,j)).length+'개 정답':n?n+' / 24문항 입력':'객관식 20문항 · 서술형 4문항'}</p></div><div class="row">${btn('인쇄','print','text',i)}${btn('▷ 풀이 강의','video','plain',i)}${btn(s?.done?'진단지':'채점·진단','diagnose','soft',i)}${btn(s?.done?'해설 보기':n?'이어서 풀기':'시작하기',s?.done?'answers':'enter',i===active?'primary':'plain',i)}</div></article>`}).join('');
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
 const field=$('#written');field.oninput=()=>{s.a[i]=field.value;delete s.checks[i];save();if(mode==='exam')refresh();else mark()};
 if(window.mountPhoto)dispose=mountPhoto($('#photo'),photoId(i),t=>{if(!field.isConnected||!t.trim())return;if(field.value.replace(/\s/g,'').includes(t.replace(/\s/g,''))){note('이미 입력한 내용입니다.');return}field.value+=(field.value?'\n':'')+t;field.oninput();note('사진에서 읽은 글을 먼저 확인하세요.')})
}
function refresh(){let s=state();$('#counter').textContent=count(s)+' / 24';$('.numbers .current').classList.toggle('filled',answered(s,q))}
function exam(i,keep=false){
 let s=state(),z=data()[i],resume=ticker&&Math.floor(i/20)===Math.floor(q/20);q=i;s.last=i;save();
 const grid=(from,to)=>data().slice(from,to).map((a,x)=>btn(x+from+1,'jump',(q===x+from?'current ':'')+(answered(s,x+from)?'filled':''),x+from)).join('');
 render('exam',`<div class="examtop"><div>${btn('← 목록','home','back')}<strong>${g}학년 · 실전 모의고사 ${r+1}회</strong></div><div class="timer"><b>${q>=20?2:1}교시</b><span id="clock">${mm(m())}</span><button class="plain" id="tick" data-go="clock">${m()?'시간 재기':'시간 초기화'}</button></div></div>
 <div class="testgrid"><section class="sheet"><div class="qtools"><small>${q>=20?'서술형':'객관식'}　${i+1} / 24</small><div class="row">${btn('풀이 강의','video','text',r)+btn(bankItems([i],true).length?'유사문제':'다시 연습','twin','soft',i)+btn('답안 입력','all','plain mobileAns')}</div></div>
 <button class="qimage" aria-label="문제 확대" data-go="zoom"><img src="${pic(z)}" alt="${esc(z.alt)}"></button>
 <div class="response">${q<20?`<div class="choices">${[1,2,3,4,5].map(v=>btn(v+'번','answer',+s.a[q]===v?'selected':'',v)).join('')}</div>`:written(s,i)}</div>
 <div class="row between">${q?btn('← 이전','jump','plain',q-1):'<span></span>'}${q<23?btn(q===19?'2교시로 →':'다음 문항 →','jump','primary',q+1):btn('채점·진단','submit','primary')}</div></section>
 <aside class="omr"><div class="sectionhead"><h2>답안지</h2><span id="counter">${count(s)} / 24</span></div><b>1교시　객관식</b><div class="numbers">${grid(0,20)}</div><b>2교시　서술형 · 사진 또는 글</b><div class="numbers">${grid(20,24)}</div>${btn('전체 답안 입력','all','soft full')+btn('채점·진단','submit','primary full')}</aside></div>`,!keep);
 if(resume)clock();if(q>=20)attach(s,i)
}
function allAnswers(){
 let s=state();modal.innerHTML=`<div class="sectionhead"><h2>전체 답안 입력</h2>${btn('닫기','close','plain')}</div><div class="allgrid">${data().slice(0,20).map((z,i)=>`<div class="one"><b>${i+1}</b>${[1,2,3,4,5].map(v=>btn(v,'fill',+s.a[i]===v?'selected':'',i+','+v)).join('')}</div>`).join('')}</div><div class="row end allfoot"><span id="answerCount">${Object.keys(s.a).filter(j=>+j<20&&answered(s,j)).length} / 20</span>${btn('서술형 입력','jump','soft',20)+btn('채점·진단','submit','primary')}</div>`;modal.showModal()
}

function mark(){
 let review=checkWriting(g,data()[q].id,state().a[q]||'');
 $('#checklist').innerHTML='<h3>서술형 채점 근거</h3><p>인식한 글과 그림을 모범답안에 비춰 마지막으로 확인하세요.</p>'+review.map(t=>`<section><b class="${t.status}">${t.status==='found'?'근거 감지':'확인 필요'}</b> ${esc(t.label)}<p>${esc(t.proof)}</p></section>`).join('');
 $$('.self button').forEach(t=>t.className=t.dataset.v===state().checks[q]?'selected':'plain')
}
function solve(i){
 q=i;let z=data()[i],s=state();
 render('solve',`<div class="examtop">${btn('← 진단지','result','back')}<strong>${g}학년　${r+1}회　${i+1}번</strong><div class="row">${i?btn('이전','solve','plain',i-1):''}${i<23?btn('다음','solve','soft',i+1):''}</div></div>
 <div class="split"><section class="sheet"><h3>문제</h3><button class="qimage" data-go="zoom"><img src="${pic(z)}" alt="${esc(z.alt)}"></button>${q>=20?written(s,q):`<div class="myans"><b>나의 답</b><p>${esc(s.a[q]||'미입력')}</p></div>`}</section><section class="sheet"><div class="sectionhead"><h3>${q<20?'정답 '+(z.accept||[z.a]).join('·')+'번 · 해설':'모범답안과 해설'}</h3>${btn('▷ '+(r+1)+'회 강의','video','soft',r)}</div>${z.notice||z.correction?`<p class="notice">${z.notice||z.correction}</p>`:''}<button class="qimage" aria-label="해설 확대" data-go="zoomA"><img class="explanation" src="${pic(z,'a')}" alt="${esc(z.explanation)}"></button>${q>=20?`<div id="checklist"></div><div class="row self">${btn('다시 공부하기','check','plain','again')+btn('근거까지 맞음','check','plain','ok')}</div>`:''}
 <div class="pair row">${btn('풀이 듣기','read','plain')+btn(bankLabel(i,'이 문항 유사문제'),'twin','primary',i)}</div>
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
 modal.innerHTML=`<div class="filmhead">${head}${btn('닫기 ×','close','plain')}</div>
 <div class="cinema"><section class="manuscript"><div class="pager"><button data-slide="-1" aria-label="이전 문항 풀이로 이동" title="이전 문항">‹<span>이전</span></button><select id="folio" aria-label="문항 번호와 시작 시간">${ids.map(j=>`<option value="${j}">${j+1}번 · ${stamp(j)}</option>`).join('')}</select><button data-slide="1" aria-label="다음 문항 풀이로 이동" title="다음 문항"><span>다음</span>›</button><button data-zoom="-1" aria-label="축소">−</button><output>100%</output><button data-zoom="1" aria-label="확대">＋</button></div>
 <div id="leaf" tabindex="0" aria-label="시험지 보기"><img id="paperleaf"></div></section>
 <section class="watch"><video controls playsinline preload="metadata" src="${esc(src)}"></video>
 <div class="watchrow"><button id="rewind">↶ 10초</button><select aria-label="강의 속도" id="rate">${[.75,1,1.25,1.5,1.75,2].map(t=>`<option value="${t}" ${t===1?'selected':''}>${t}배속</option>`).join('')}</select><button id="ffwd">10초 ↷</button></div>
 <div id="videoMsg" role="status"></div>
 <section class="sheetnav"><b>${onlyWrong?'틀린 문항':'시험지 문항 선택'}</b><div>${ids.map(j=>`<button data-sheet="${j}" title="${j+1}번 풀이 · ${stamp(j)}">${j+1}</button>`).join('')}</div><p id="under"></p></section>
 ${onlyWrong?'':`<div class="links">${link('강의 새 창',src)+link('강의 목록',BOOK[g].qr[0])}</div>`}
 </section></div>`;
 modal.showModal();const v=modal.querySelector('video'),leaf=$('#leaf'),img=$('#paperleaf'),f=$('#folio'),msg=$('#videoMsg');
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
 <div class="sectionhead"><h2>서술형 채점 근거</h2><span>그림과 열린 답은 직접 확인</span></div><div class="essayrows">${set.slice(20).map((z,h)=>{const j=h+20,criteria=checkWriting(g,z.id,s.a[j]||''),found=criteria.filter(t=>t.status==='found').length;return btn('<b>'+z.n+'번</b> '+(s.checks[j]==='ok'?'확인 완료':s.checks[j]==='again'?'다시 공부하기':answered(s,j)?'근거 '+found+'개 감지 · '+(criteria.length-found)+'개 확인 필요':'답안 확인')+'　›','solve','',j)}).join('')}</div>
 <section class="printSkills"><h2>복습할 유형</h2>${errors.length?`<div class="legend"><b>문항</b><span>부족한 유형</span><span>사고 과정</span><strong>내 답 → 정답</strong></div>${feedback}`:'<p>현재 오답으로 표시된 문항이 없습니다.</p>'}</section>
 <div class="subline">${btn('다시 풀기','reset','plain')+links()}</div>`)
 refreshBank()
}
function goBack(){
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
 ${open?`<p>${esc(a.example)}</p><h3>채점 기준</h3>${a.criteria.map(t=>`<label><input type="checkbox"> ${esc(t)}</label>`).join('')}`:''}<p>${esc(a.why)}</p>${btn('▷ 풀이 듣기','read','plain')}</div>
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
 r=round;
 const drafts=saved.paperDraft??={};
 paper={items,answers:items.map(a=>drafts[a.uid]??''),done:false};
 renderPaper()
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
 const {items,answers,done}=paper;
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
   <div class="wpMeta"><strong>${String(j+1).padStart(2,'0')}</strong>모의고사 ${a.idx+1}번 연계　·　${a.a?'객관식':'서술형'}${done?'<b class="'+status+'">'+labels[status]+'</b>':''}</div>
   <h2 id="prompt${j}">${esc(a.q)}</h2>
   ${a.a?'<div class="wpOptions" role="group" aria-labelledby="prompt'+j+'">'+choices+'</div>':essay}${key}
  </article>`
 }
 render('wrongPaper',`<div id="wrongPaper" class="wpRound${r}">
 <div class="wpTools">${btn('← 모의고사 진단지','result','back')+btn(done?'해설 인쇄 · PDF':'시험지 인쇄 · PDF','sheetPrint','plain')}</div>
 <div class="wpBody"><section class="wpBook">
 <div class="wpTop"><div class="wpLogo"><img src="assets/anssaem.png" alt="안쌤 영재교육연구소" width="366" height="53">이름 __________________</div>
 <small>${g}학년　/　실전 모의고사 ${r+1}회</small>
 <h1>오답 유사문제 ${done?'정답과 해설':'시험지'}</h1>
 <p>${done?tally:'오답 '+numbers.length+'개 연계　·　총 '+items.length+'문항'}</p>
 </div>${items.map(question).join('')}</section>
 <aside class="wpSide"><strong>${done?'채점 결과':'답안 현황'}</strong>
 ${done?`<p>${count('mistake')?'오답 '+count('mistake')+'문항':'채점 완료'}${count('essay')?'　서술형 '+count('essay')+'문항':''}</p>`:''}
 <div class="wpGrid">${items.map((a,j)=>`<button id="wpIndex${j}" data-go="paperIndex" data-v="${j}" class="${done?verdict(a,j):answeredAt(j)?'written':''}" aria-label="${j+1}번 ${done?labels[verdict(a,j)]:answeredAt(j)?'입력 완료':'미입력'}">${j+1}${done?'<span>'+({correct:'○',mistake:'×',essay:'확인',wpBlank:'–'}[verdict(a,j)])+'</span>':''}</button>`).join('')}</div>
 <div class="wpFoot">${done?btn('진단지로 돌아가기','result','primary full'):`<div><b id="sheetProgress" aria-live="polite"></b><progress id="paperMeter" aria-label="답안 입력" max="${items.length}"></progress></div>${btn('채점하기','sheetSubmit','primary full')}`}</div></aside>
 </div></div>`);
 if(!done){
  paperSubmitCount();
  $$('#wrongPaper article').forEach((el,j)=>{
   el.oninput=e=>{const field=e.target;writePaper(j,field.type==='radio'?+field.value:field.value)}
  })
 }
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
 if(narrator.paused){$('.stage')?.classList.add('manualplay');narrator.play().catch(()=>note('소리 재생을 허용한 뒤 다시 눌러 주세요.'))}
 else narrator.pause()
}
function muteLesson(){
 saved.muted=!saved.muted;save();if(narrator)narrator.muted=saved.muted;
 const b=$('[data-go="mute"]');if(b){b.textContent=saved.muted?'소리 켜기':'음소거';b.setAttribute('aria-pressed',String(!!saved.muted))}
}
function lesson(u){
 unit=u;
 const l=U(u),d=l.predict,clip=l.voice;
 const name=({home:'모의고사',exam:'시험지',solve:'문항 해설',result:'진단지',review:'오답 노트'})[origin]||'개념 목록';
 const prompt=clip.text.split(/(?<=[.?!])\s+/)[0];
 render('lesson',`<div class="labViewer">
 <div class="labTop">${btn('‹ '+name,'return','back')}<div><small>${g}학년　·　${esc(u)}</small><h1 class="lessonTitle">${esc(l.title)}</h1></div>
 <button type="button" id="labRotate" aria-label="세로 화면으로 보기">세로</button>${btn('단원 연습','similar','soft',u)}</div>
 <div class="lesson">
 <div id="demo"><div class="movie labHost">${studio(l.index%3,prompt)}</div></div>
 <section id="steps">
  <div class="labTalk"><div id="teacherSlot"></div><div class="talkText"><b>안쌤</b><span class="talkDots" aria-hidden="true"><i></i><i></i><i></i></span><p class="caption">${esc(clip.text)}</p></div></div>
  <div id="movietools">${btn('일시 정지','pause','plain')+btn(saved.muted?'소리 켜기':'음소거','mute','text')}${btn(l.type?'바로 실험하기 →':'탐구 노트 →','skip','soft')}</div>
  <div class="labTabs" role="group" aria-label="학습 내용"><button id="stageLabel" aria-pressed="true">생각해 보기</button><button id="showTheory" aria-pressed="false">개념 정리</button></div>
  <div class="lessonRead" tabindex="0">
  <div id="challenge"><h2>${esc(d?.q||l.hook)}</h2>
   <div class="predict">${d?.options.map((op,i)=>`<button data-predict="${i}">${esc(op)}</button>`).join('')||''}</div>
   <p id="reason" role="status"></p><p class="mission">${esc(d?.mission||l.hook)}</p>
  </div>
  <div id="insight" hidden><p class="mission">${esc(d?.mission||l.hook)}</p>${l.concept.map((t,i)=>`<section><b>${['첫 번째 단서','조금 더 자세히','한 걸음 더'][i]}</b><p>${esc(t)}</p></section>`).join('')}</div>
  </div>
 </section></div></div>`);
 opened=false;
 const stage=$('#demo .stage'),host=$('.labHost'),a=narrator=new Audio(window.SOUNDS?.[clip.uid]||'sound/'+clip.uid+'.mp3');
 a.muted=!!saved.muted;
 const kill=faceRun(stage,a,clip.lip);
 let closeModel=null;
 dispose=()=>{kill();closeModel?.();a.onpause=a.onended=a.onplay=a.onerror=a.ontimeupdate=a.onplaying=null;a.pause();a.removeAttribute('src');a.load();narrator=null};
 const playState=()=>{
  if(!stage.isConnected||a!==narrator)return;
  stage.classList.toggle('paused',a.paused);stage.freezeFace(a.paused&&!a.ended&&a.currentTime>0);
  $('.labTalk').classList.toggle('speaking',!a.paused&&!a.ended);
  const b=$('[data-go="pause"]');if(b)b.textContent=a.ended?'다시 듣기':a.paused?'재생':'일시 정지'
 };
 a.onplay=a.onpause=a.onplaying=playState;
 a.ontimeupdate=()=>{if(a===narrator&&!opened&&a.currentTime>=1.9)openLab()};
 a.onended=()=>{if(a===narrator){openLab();playState()}};
 a.onerror=()=>{if(a===narrator){note('도입 음성을 불러오지 못했습니다.');openLab();playState()}};
 $('#labRotate').onclick=e=>{
  const portrait=$('.labViewer').classList.toggle('upright');
  e.currentTarget.textContent=portrait?'가로':'세로';
  e.currentTarget.setAttribute('aria-label',e.currentTarget.textContent+' 화면으로 보기')
 };
 const read=theory=>{
  $('#stageLabel').setAttribute('aria-pressed',String(!theory));$('#showTheory').setAttribute('aria-pressed',String(theory));
  $('#challenge').hidden=theory;$('#insight').hidden=!theory;$('.lessonRead').scrollTop=0
 };
 $('#stageLabel').onclick=()=>read(false);$('#showTheory').onclick=()=>{openLab();read(true)};
 $$('.predict button').forEach((b,i)=>b.onclick=()=>{
  $$('.predict button').forEach((t,j)=>{t.className=j===d.correct?'correct':i===j?'retry':'';t.setAttribute('aria-pressed',String(i===j))});
  $('#reason').innerHTML=`<strong>${i===d.correct?'맞았습니다.':'다시 생각해 볼까요?'}</strong> ${esc(d.why)}`;
  $('#reason').scrollIntoView({block:'nearest'})
 });
 stage.startModel=()=>{
  // Move the already animated character, preserving the single audio clock and eye/mouth paths.
  const figure=stage.querySelector('.scientist');
  figure.setAttribute('viewBox','64 0 186 186');
  stage.replaceChildren(figure);host.classList.remove('movie');$('#teacherSlot').append(host);
  const el=$('#demo');el.replaceChildren();
  if(l.type)closeModel=showModel(el,l.type);
  else el.innerHTML=labNote(l);
  const jump=$('#movietools [data-go="skip"]');
  jump.textContent='도입 다시 보기';jump.dataset.go='replay';jump.dataset.v=u;
 };
 a.play().catch(err=>{if(a===narrator&&a.paused){if(err.name!=='AbortError')openLab();playState()}})
}
function openLab(){
 if(opened||mode!=='lesson')return;
 const stage=$('#demo .stage');if(!stage)return;
 opened=true;stage.startModel()
}
function labNote(l){
 const diagrams=[
  '<path d="M118 159Q179 11 380 46Q376 226 118 159" fill="#77b455"/><path d="M86 179L342 67M207 125l13 -45M273 96l51 23" stroke="#367843" stroke-width="6" fill="none"/><circle cx="245" cy="130" r="19" fill="#fff"/><circle cx="240" cy="127" r="41" stroke="#183d43" stroke-width="7" fill="none"/><path d="M271 156l53 48" stroke="#183d43" stroke-width="12"/>',
  '<path stroke="#976335" d="M48 49H442" stroke-width="5"/><path d="M92 47h132v129H92zM291 47h132v129H291z" fill="#70c8d4"/><path d="M92 145h132M291 145h132" stroke="#ecffff" stroke-width="7"/><path d="M29 93h93q26 0 22-18M23 108h100M43 123h63q30 0 30 12" stroke-width="5" fill="none" stroke="#18647f"/><text x="157" y="207">바람 있음</text><text x="357" y="207">바람 없음</text>',
  '<path d="M48 173H449" stroke="#94a79e" stroke-width="2"/>'+[12,14,15].map((a,i)=>`<rect x="${91+i*130}" y="${173-8*a}" width="58" height="${a*8}" rx="5" fill="${['#80bba3','#168066','#11644f'][i]}"/><text x="${120+i*130}" y="${164-8*a}">${a} cm</text><text x="${120+i*130}" y="201">${i+1}일째</text>`).join(''),
  '<circle cx="88" cy="114" r="47" fill="#ffbd39"/><path d="M147 78h126M147 114h126M147 150h126" stroke="#eeb438" stroke-width="5"/><circle cx="347" cy="114" r="68" fill="#20496c"/><path d="M347 46a68 68 0 0 0 0 136Z" fill="#68c9c0"/><text x="310" y="120">낮</text><text fill="white" x="380" y="120">밤</text><path d="M277 58Q336 12 415 59l-17-1m17 1-6-16" stroke="#306458" stroke-width="4" fill="none"/>'
 ];
 return `<section class="labNote"><b>탐구 노트</b><svg viewBox="0 0 490 224" role="img" aria-label="${esc(l.predict.q)}" text-anchor="middle" font-size="19" font-weight="700" fill="#153843">${diagrams[l.index-28]}</svg><p>${esc(l.predict.mission)}</p></section>`
}


function printExam(i){
 $('#print').innerHTML=rounds()[i].map((z,j)=>`<article><div class="paperBrand"><img src="assets/anssaem.png" width="366" height="53" alt="안쌤 영재교육연구소"><span>안쌤의 과학 창의사고력 실전 모의고사</span>${g}학년 ${i+1}회　·　${j<20?1:2}교시</div><img src="${pic(z)}"><p>${j<20?'나의 답　 ①　　 ②　　 ③　　 ④　　 ⑤':'나의 풀이'}</p></article>`).join('');
 Promise.all($$('#print img').map(im=>im.decode())).then(()=>{document.body.classList.add('paperprint');window.print()}).catch(()=>note('시험지 그림을 불러오지 못했습니다.'))
}
window.onafterprint=()=>{document.body.classList.remove('paperprint');$('#print').innerHTML=''};
$('#grade').innerHTML=Object.keys(BOOK).map(n=>`<option value="${n}">${n}학년</option>`).join('');
function grade(v){g=+v;r=q=0;origin='';save();if(mode==='learn'||mode==='lesson'){origin='learn';learn()}else home()}
$('#grade').onchange=e=>grade(e.target.value);
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-go]');if(!b)return;let k=b.dataset.go,v=b.dataset.v,x=+v;
 if(modal.open&&!['fill','plus','minus'].includes(k))modal.close();
 if(!['lesson','practice'].includes(mode))origin=mode;
 switch(k){
 case 'grade':grade(x);break;
 case 'labGrade':grade(x);$('.labGrades [aria-pressed=true]').focus({preventScroll:true});break;
 case 'wrongSheet':openWrongSheet(x);break;
 case 'sheetSubmit':submitPaper();break;
 case 'sheetConfirm':gradePaper();break;
 case 'paperIndex':paperJump(x);break;
 case 'sheetPrint':window.print();break;
 case 'home':home();break;case 'learn':learn();break;case 'guide':guide();break;case 'review':review();break;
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
 if(p.get('page')==='lab'){origin='learn';learn()}
 else if(p.get('page')==='answers'){origin='home';pickUp(p.get('round')==='2'?1:0)}
 else home()
}
window.addEventListener('hashchange',entry);entry();
