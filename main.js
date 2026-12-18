'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], main=$('#main'), modal=$('#modal');
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let saved={},persist=true;
try{saved=JSON.parse(localStorage.getItem('sts-advisor-1')||'{}')}catch{persist=false}
let g=+saved.grade||3,r=0,q=0,mode='',ticker=null,dispose=null,seq=null,unit='',item=0,choice=0,quiz=[],origin='';
const rounds=()=>BOOK[g].rounds, data=()=>rounds()[r], key=()=>g+'-'+r, photoId=j=>key()+'-'+j;
const state=()=>(saved[key()]??={a:{},checks:{},time:[3000,3000],last:0}), answered=(s,i)=>!!String(s.a[i]||'').trim(), right=(s,z,i)=>+s.a[i]===z.a, count=s=>Array.from({length:24},(_,i)=>answered(s,i)).filter(Boolean).length;
function save(){saved.grade=g;try{localStorage.setItem('sts-advisor-1',JSON.stringify(saved))}catch{if(persist)note('이 브라우저에서는 학습 기록을 저장할 수 없습니다.');persist=false}}
function note(s){$('#toast').textContent=s;$('#toast').hidden=false;clearTimeout(note.t);note.t=setTimeout(()=>$('#toast').hidden=true,3000)}
const pic=(z,a='q')=>window.MEDIA?.[g+'/'+z.id+a]||'papers/'+g+'/'+z.id+a+'.webp';
const btn=(label,go,cl='',v='')=>`<button class="${cl}" data-go="${go}" data-v="${esc(v)}">${label}</button>`;
const link=(label,url)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label} <span>↗</span></a>`;
const m=()=>state().time[+(q>=20)], mm=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
const title=(t,l='')=>`<div class="title"><div><small>${g}학년${l?'　/　'+l:''}</small><h1>${t}</h1></div>${btn('← 모의고사','home','back')}</div>`;
const links=()=>`<div class="links">${link('동영상 강의',BOOK[g].qr[0])}${link('정답 및 해설 PDF',BOOK[g].qr[1])}</div>`;
const units=()=>[...new Set(rounds().flat().flatMap(z=>z.topics))], U=u=>LESSONS[u];
const pathName={home:'home',exam:'home',result:'review',solve:'review',learn:'learn',lesson:'learn',practice:'learn',guide:'guide',review:'review'};
function stop(){if(ticker){clearInterval(ticker);ticker=null;save()}if(dispose){dispose();dispose=null}if(seq){clearTimeout(seq);seq=null}}
function render(page,html,scroll=true){
 stop();mode=page;main.innerHTML=html;document.body.dataset.page=page;
 $$('#nav button').forEach(b=>b.setAttribute('aria-current',String(b.dataset.go===pathName[page])));
 $('#grade').value=g;if(scroll)window.scrollTo(0,0)
}
function ask(message,go,yes='확인'){modal.innerHTML=`<h2>${message}</h2><div class="row">${btn('돌아가기','close','plain')+btn(yes,go,'primary')}</div>`;modal.showModal()}
function video(i){
 const src=BOOK[g].videos[i];
 modal.innerHTML=`<div class="sectionhead"><h2>${g}학년 · ${i+1}회 풀이 강의</h2>${btn('닫기','close','plain')}</div><video controls playsinline preload="metadata" src="${esc(src)}"></video><p id="videoMsg"></p><div class="links">${link('강의 새 창에서 열기',src)+link('교재 강의 목록',BOOK[g].qr[0])}</div>`;
 modal.showModal();let v=$('video');v.onerror=()=>{$('#videoMsg').textContent='이 창에서 재생되지 않으면 교재 강의 목록을 열어 주세요.'};v.play().catch(()=>{});
}
function home(){
 const active=rounds().findIndex((set,i)=>!saved[g+'-'+i]?.done);
 const cards=rounds().map((set,i)=>{
 let s=saved[g+'-'+i],n=s?count(s):0;
 return `<article class="paperRow round${i}"><div class="book"><b>과학</b><i></i><strong>${i+1}회</strong></div><div class="paperName"><h3>실전 모의고사 ${i+1}회</h3><p>${s?.done?'객관식 '+set.slice(0,20).filter((z,j)=>right(s,z,j)).length+'개 정답':n?n+' / 24문항 입력':'객관식 20문항 · 서술형 4문항'}</p></div><div class="row">${btn('인쇄','print','text',i)}${btn('▷ 풀이 강의','video','plain',i)}${btn(s?.done?'결과 보기':n?'이어서 풀기':'시작하기','enter',i===active?'primary':'soft',i)}</div></article>`}).join('');
 const first=units().find(u=>U(u).type)||units()[0];
 render('home',`<section class="hero"><div class="art">${studio(0)}</div><div class="intro"><small>안쌤의 전국 초등 과학</small><h1>창의사고력대회<br><em>어드바이저</em></h1><p>나의 학년을 선택하세요.</p><div class="grades">${Object.keys(BOOK).map(a=>btn(a+'학년','grade',+a===g?'selected':'',a)).join('')}</div></div></section>
 <div class="homegrid"><section><div class="sectionhead"><h2>${g}학년 실전 모의고사</h2><span>교시별 50분</span></div>${cards}<div class="subline"><strong>교재 QR 자료</strong>${links()}</div></section>
 <aside><div class="sectionhead"><h2>오늘의 탐구</h2>${btn('전체 보기 ›','learn','text')}</div><button class="tease" data-go="lesson" data-v="${first}"><div id="preview"></div><span>${first}</span><strong>${U(first).title} <b>→</b></strong></button></aside></div>`);
 const el=$('#preview');if(U(first).type){dispose=runExperiment(el,U(first).type);el.inert=true}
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
 <div class="testgrid"><section class="sheet"><div class="qtools"><small>${q>=20?'서술형':'객관식'}　${i+1} / 24</small>${btn('문제 확대','zoom','text')}</div>
 <button class="qimage" aria-label="문제 확대" data-go="zoom"><img src="${pic(z)}" alt="${esc(z.alt)}"></button>
 <div class="response">${q<20?`<div class="choices">${[1,2,3,4,5].map(v=>btn(v+'번','answer',+s.a[q]===v?'selected':'',v)).join('')}</div>`:written(s,i)}</div>
 <div class="row between">${q?btn('← 이전','jump','plain',q-1):'<span></span>'}${q<23?btn(q===19?'2교시로 →':'다음 문항 →','jump','primary',q+1):btn('채점하기','submit','primary')}</div></section>
 <aside class="omr"><div class="sectionhead"><h2>답안지</h2><span id="counter">${count(s)} / 24</span></div><b>1교시　객관식</b><div class="numbers">${grid(0,20)}</div><b>2교시　서술형 · 사진 또는 글</b><div class="numbers">${grid(20,24)}</div>${btn('전체 답안 입력','all','soft full')+btn('채점하기','submit','primary full')}</aside></div>`,!keep);
 if(resume)clock();if(q>=20)attach(s,i)
}
function allAnswers(){
 let s=state();modal.innerHTML=`<div class="sectionhead"><h2>전체 답안 입력</h2>${btn('닫기','close','plain')}</div><div class="allgrid">${data().slice(0,20).map((z,i)=>`<div class="one"><b>${i+1}</b>${[1,2,3,4,5].map(v=>btn(v,'fill',+s.a[i]===v?'selected':'',i+','+v)).join('')}</div>`).join('')}</div><div class="row end">${btn('서술형 입력','jump','soft',20)+btn('채점하기','submit','primary')}</div>`;modal.showModal()
}

function result(){
 const s=state(),qs=data(),mc=qs.slice(0,20),n=mc.filter((z,i)=>right(s,z,i)).length,bad=mc.filter((z,i)=>!right(s,z,i)),areas=[...new Set(mc.map(z=>z.area))];
 const weak=[...new Set([...bad,...qs.slice(20).filter((z,i)=>s.checks[i+20]==='again')].flatMap(z=>z.topics))],written=qs.slice(20).filter((z,i)=>s.checks[i+20]==='ok').length;
 render('result',title('학습 분석지','실전 모의고사 '+(r+1)+'회')+`<div class="score"><div class="total"><small>객관식 정답</small><div><strong>${n}</strong> / 20</div><p>서술형 스스로 확인　${written} / 4</p></div><div class="chart"><h3>영역별 객관식 정답</h3>${areas.map(a=>{let t=mc.filter(z=>z.area===a).length,c=mc.filter((z,i)=>z.area===a&&right(s,z,i)).length;return `<div class="bar"><b>${a}</b><i><span style="width:${100*c/t}%"></span></i><strong>${c} / ${t}</strong></div>`}).join('')}</div></div>
 <div class="sectionhead"><h2>문항별 해설</h2><div class="row">${btn('▷ 풀이 강의','video','soft',r)+btn('분석지 인쇄','reportprint','plain')}</div></div><div class="reviewnums">${qs.map((z,i)=>btn((i+1)+' <span>'+(i>=20?(s.checks[i]==='ok'?'확인':s.checks[i]==='again'?'복습':'대조'):right(s,z,i)?'○':answered(s,i)?'×':'미입력')+'</span>','solve',i>=20?'manual':right(s,z,i)?'yes':'no',i)).join('')}</div>
 <div class="sectionhead"><h2>서술형 채점 근거</h2><span>그림과 열린 답은 직접 확인</span></div>
 <div class="essayrows">${qs.slice(20).map((z,h)=>{const j=h+20,criteria=checkWriting(g,z.id,s.a[j]||''),found=criteria.filter(t=>t.status==='found').length;return btn('<b>'+z.n+'번</b> '+(s.checks[j]==='ok'?'확인 완료':s.checks[j]==='again'?'다시 공부하기':answered(s,j)?'근거 '+found+'개 감지 · '+(criteria.length-found)+'개 확인 필요':'답안 확인')+'　›','solve','',j)}).join('')}</div>
 <div class="sectionhead"><h2>${weak.length?'다시 살펴볼 단원':'개념 더 알아보기'}</h2>${btn('유사문제 풀기','weak','primary')}</div>
 <div class="rows">${(weak.length?weak:units()).map(u=>`<div><strong>${u}</strong><span>${[...bad,...qs.slice(20).filter((z,i)=>s.checks[i+20]==='again')].filter(z=>z.topics.includes(u)).map(z=>z.n+'번').join(' · ')}</span>${btn('개념 보기 ›','lesson','text',u)}</div>`).join('')}</div><div class="subline">${btn('다시 풀기','reset','plain')+links()}</div>`)
}
function mark(){
 let review=checkWriting(g,data()[q].id,state().a[q]||'');
 $('#checklist').innerHTML='<h3>서술형 채점 근거</h3><p>인식한 글과 그림을 모범답안에 비춰 마지막으로 확인하세요.</p>'+review.map(t=>`<section><b class="${t.status}">${t.status==='found'?'근거 감지':'확인 필요'}</b> ${esc(t.label)}<p>${esc(t.proof)}</p></section>`).join('');
 $$('.self button').forEach(t=>t.className=t.dataset.v===state().checks[q]?'selected':'plain')
}
function solve(i){
 q=i;let z=data()[i],s=state();
 render('solve',`<div class="examtop">${btn('← 분석지','result','back')}<strong>${g}학년　${r+1}회　${i+1}번</strong><div class="row">${i?btn('이전','solve','plain',i-1):''}${i<23?btn('다음','solve','soft',i+1):''}</div></div>
 <div class="split"><section class="sheet"><h3>문제</h3><button class="qimage" data-go="zoom"><img src="${pic(z)}" alt="${esc(z.alt)}"></button>${q>=20?written(s,q):`<div class="myans"><b>나의 답</b><p>${esc(s.a[q]||'미입력')}</p></div>`}</section><section class="sheet"><div class="sectionhead"><h3>${q<20?'정답 '+z.a+'번 · 해설':'모범답안과 해설'}</h3>${btn('▷ '+(r+1)+'회 강의','video','soft',r)}</div><button class="qimage" aria-label="해설 확대" data-go="zoomA"><img class="explanation" src="${pic(z,'a')}" alt="${esc(z.explanation)}"></button>${q>=20?`<div id="checklist"></div><div class="row self">${btn('다시 공부하기','check','plain','again')+btn('근거까지 맞음','check','plain','ok')}</div>`:''}
 ${z.topics.map(t=>`<div class="nextlearn"><small>${t}</small><h3>${U(t).title}</h3><div class="row">${btn('개념 실험실','lesson','soft',t)+btn('유사문제','similar','primary',t)}</div></div>`).join('')}</section></div>`);
 if(i>=20){attach(s,i);mark()}
}
function review(){
 let sets=rounds().map((qs,i)=>({qs,i,s:saved[g+'-'+i]})).filter(t=>t.s?.done);
 render('review',title('오답 노트')+(sets.length?sets.map(({qs,i,s})=>{
 let wrong=qs.filter((z,j)=>j>=20?s.checks[j]!=='ok':!right(s,z,j));
 return `<div class="sectionhead"><h2>실전 모의고사 ${i+1}회</h2>${btn('분석지','enter','soft',i)}</div><div class="rows">${wrong.map(z=>`<div><strong>${z.n}번　${z.topics[0]}</strong><span>${z.n>20?'서술형':s.a[z.n-1]?'오답':'미입력'}</span>${btn('해설 보기 ›','reviewq','text',i+','+(z.n-1))}</div>`).join('')||'<p>모든 문항을 확인했습니다.</p>'}</div>`}).join(''):'<section class="blank"><h2>첫 모의고사를 풀어 볼까요?</h2><p>채점을 마치면 틀린 문항과 서술형 답안을 이곳에서 다시 볼 수 있습니다.</p>'+btn('모의고사 선택','home','primary')+'</section>'))
}
function learn(){
 render('learn',title('개념 실험실')+`<div class="directory">${[...new Set([...units(),...Object.keys(LESSONS).filter(k=>LESSONS[k].extra)])].map((u,i)=>`<button data-go="lesson" data-v="${u}"><small>${String(i+1).padStart(2,'0')}　${u}</small><strong>${U(u).title}</strong><div>${U(u).type?'움직이는 실험':'탐구 노트'}　·　유사문제 ${U(u).items.length}개 <b>→</b></div></button>`).join('')}</div>`)
}
function lesson(u){
 unit=u;let l=U(u),variant=Object.keys(LESSONS).indexOf(u)%3;
 render('lesson',`<div class="examtop">${btn('← '+(origin==='solve'?'문항 해설':origin==='result'?'분석지':'개념 목록'),'return','back')}<strong>${g}학년　/　${u}</strong>${btn('유사문제 →','similar','primary',u)}</div><h1 class="lessonTitle">${l.title}</h1>
 <div class="lesson"><div><div id="demo"><div class="movie">${studio(variant,l.hook)}</div></div><div class="subline" id="movietools">${btn('일시 정지','pause','plain')+btn(l.type?'바로 실험하기 →':'개념 펼치기 →','skip','soft')}</div></div><div id="steps"><small>안쌤의 탐구 질문</small><h2>먼저 결과를 예상해 볼까요?</h2><p>예상한 결과와 그 까닭을 한 문장으로 말한 뒤, 관찰한 내용과 비교하세요.</p></div></div>`);
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){$('.stage').classList.add('paused');$('#movietools button').textContent='재생'}else seq=setTimeout(openLab,5200)
}
function openLab(){
 clearTimeout(seq);seq=null;const l=U(unit);
 $('#steps').innerHTML=`<small>핵심 개념</small>${l.concept.map((a,j)=>`<section><b>${['01　원리','02　관찰','03　한 걸음 더'][j]}</b><p>${a}</p></section>`).join('')}${btn('유사문제 풀기 →','similar','primary',unit)}`;
 $('#movietools').innerHTML=btn('도입 다시 보기','replay','plain')+btn('다른 개념','learn','text');
 if(l.type){$('#demo').innerHTML='';dispose=runExperiment($('#demo'),l.type)}else{$('.movie').classList.add('end');$('.speech').textContent=l.title;$('.stage').classList.add('paused')}
}
function startQuiz(us){
 quiz=[...new Set(us)].flatMap(t=>U(t).items.map(x=>({...x,u:t})));item=0;choice=0;practice()
}
function practice(){
 const a=quiz[item];
 render('practice',`<div class="examtop">${btn('← '+(origin==='solve'?'해설':origin==='result'?'분석지':'개념 목록'),'return','back')}<strong>${g}학년　유사문제</strong><b>${item+1} / ${quiz.length}</b></div>
 <section class="practice"><small>${a.u}</small><h2>${a.q}</h2><div class="options">${a.choices.map((s,i)=>btn('<i>'+(i+1)+'</i>'+esc(s),'pick',choice?(a.a===i+1?'good':choice===i+1?'bad':''):'',i+1)).join('')}</div>
 ${choice?`<div class="why"><h3>${choice===a.a?'정답입니다.':'정답은 '+a.a+'번입니다.'}</h3><p>${a.why}</p></div><div class="row between">${btn('개념 다시 보기','replay','plain',a.u)+btn(item===quiz.length-1?'결과 보기':'다음 문제 →','proceed','primary')}</div>`:''}</section>`,!choice)
}
function proceed(){
 if(++item<quiz.length){choice=quiz[item].picked||0;practice()}else render('practice',title('유사문제 결과')+`<div class="blank"><h2>${quiz.length}문제 중 ${quiz.filter(a=>a.a===a.picked).length}문제 정답</h2>${btn('학습으로 돌아가기','return','primary')}</div><div class="rows">${quiz.map((a,i)=>`<div><strong>${i+1}. ${a.u}</strong><span>${a.picked===a.a?'정답':'오답'}</span>${btn('해설 확인','checkquiz','text',i)}</div>`).join('')}</div>`)
}
function guide(){
 render('guide',title('대회 안내와 준비 방법')+`<div class="guide"><article><small>2026년 시행 기준</small><h2>전국초등과학창의사고력대회</h2><p>서울교육대학교 노벨과학인재교육센터가 주최하는 대회입니다. 교과에서 배운 원리를 낯선 상황에 적용하고, 관찰한 결과를 근거로 자신의 생각을 설명합니다.</p><dl><dt>참가 대상</dt><dd>초등 3~6학년 학생과 같은 나이의 학교 밖 청소년</dd><dt>출제 범위</dt><dd>이전 학년 전 과정부터 ${g}학년 1학기까지</dd><dt>1교시</dt><dd>50분 · 5지선다형 20문항</dd><dt>2교시</dt><dd>50분 · 서술형 4문항</dd><dt>평가</dt><dd>두 교시 합산 점수로 순위를 정하며 동점이면 서술형 성적을 먼저 비교합니다.</dd></dl><p>2026년 대회는 7월 12일에 열렸습니다. 다음 대회 일정과 범위는 새 요강에서 확인하세요.</p><div class="links">${link('대회 공식 홈페이지','http://www.koreasts.com/snue/home.php')+link('대회 요강','http://www.koreasts.com/snue/info/science.php')+link('평가 기준','http://www.koreasts.com/snue/est/est_science.php')}</div></article>
 <article><small>안쌤의 연습법</small><h2>관찰한 사실에서 답의 근거 찾기</h2><h3>01　문제에서 바꾼 조건에 표시하기</h3><p>화분 두 개의 자란 키가 다릅니다. 햇빛의 영향인지 알고 싶다면 물의 양과 흙, 처음 키가 같았는지 먼저 확인합니다.</p><h3>02　표의 숫자를 문장으로 바꾸기</h3><p>‘더 많이 자랐다’에서 한 걸음 더 나아가세요. ‘같은 일주일 동안 햇빛을 받은 쪽이 3 cm 더 자랐다’처럼 기준과 차이를 함께 적습니다.</p><h3>03　서술형은 결론과 근거를 짝짓기</h3><p>먼저 결론을 한 줄로 쓰고 그림이나 표에서 근거를 찾습니다. 두 조건이 함께 달라졌다면 원인이 하나라고 단정할 수 없는 까닭도 덧붙입니다.</p>${btn('모의고사로 연습하기','home','primary')}</article></div>`)
}


function printExam(i){
 $('#print').innerHTML=rounds()[i].map((z,j)=>`<article><div>안쌤의 전국 초등 과학 창의사고력대회 어드바이저　｜　${g}학년 ${i+1}회　·　${j<20?1:2}교시</div><img src="${pic(z)}"><p>${j<20?'나의 답　 ①　　 ②　　 ③　　 ④　　 ⑤':'나의 풀이'}</p></article>`).join('');
 Promise.all($$('#print img').map(im=>im.decode())).then(()=>{document.body.classList.add('paperprint');window.print()}).catch(()=>note('시험지 그림을 불러오지 못했습니다.'))
}
window.onafterprint=()=>{document.body.classList.remove('paperprint');$('#print').innerHTML=''};
$('#grade').innerHTML=Object.keys(BOOK).map(n=>`<option value="${n}">${n}학년</option>`).join('');
function grade(v){g=+v;r=q=0;origin='';save();home()}
$('#grade').onchange=e=>grade(e.target.value);
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-go]');if(!b)return;let k=b.dataset.go,v=b.dataset.v,x=+v;
 if(modal.open&&!['fill','plus','minus'].includes(k))modal.close();
 if(!['lesson','practice'].includes(mode))origin=mode;
 switch(k){
 case 'grade':grade(x);break;
 case 'home':home();break;case 'learn':learn();break;case 'guide':guide();break;case 'review':review();break;
 case 'enter':r=x;if(state().done)result();else exam(state().last);break;
 case 'jump':exam(x);break;
 case 'answer':{let s=state();s.a[q]=+s.a[q]===x?'':x;save();$$('.choices button').forEach(t=>t.classList.toggle('selected',+t.dataset.v===s.a[q]));refresh();break}
 case 'zoom':case 'zoomA':modal.innerHTML=`<div class="sectionhead"><h3>${q+1}번 ${k==='zoom'?'문제':'해설'}</h3><div class="row">${btn('−','minus','plain')+btn('＋','plus','plain')+btn('닫기','close','plain')}</div></div><div class="zoom"><img src="${pic(data()[q],k==='zoom'?'q':'a')}" alt="확대 보기"></div>`;modal.showModal();break;
 case 'plus':case 'minus':{const img=$('.zoom img');img.style.width=Math.max(300,Math.min(1700,img.clientWidth+(k==='plus'?120:-120)))+'px';break}
 case 'all':allAnswers();break;
 case 'fill':{let [a,j]=v.split(',').map(Number),s=state();s.a[a]=s.a[a]===j?'':j;save();refresh();$$('.numbers button')[a].classList.toggle('filled',answered(s,a));if(q===a)$$('.choices button').forEach(t=>t.classList.toggle('selected',+t.dataset.v===s.a[q]));b.parentElement.querySelectorAll('button').forEach((t,i)=>t.classList.toggle('selected',i+1===s.a[a]));break}
 case 'clock':clock();break;
 case 'submit':ask((count(state())<24?'미입력 '+(24-count(state()))+'문항이 있습니다. ':'')+'답안을 채점할까요?','finish','채점하기');break;
 case 'finish':state().done=true;save();result();break;
 case 'reset':ask('이 회차의 답안과 사진을 지우고 다시 풀까요?','restart','다시 풀기');break;
 case 'restart':window.clearPhotos?.([20,21,22,23].map(photoId));delete saved[key()];save();exam(0);break;
 case 'result':result();break;
 case 'reviewq':{const [rr,ii]=v.split(',').map(Number);r=rr;solve(ii);break}
 case 'solve':solve(x);break;case 'check':state().checks[q]=v;save();mark();note('오답 노트에 반영했습니다.');break;
 case 'lesson':case 'replay':lesson(v||unit);break;
 case 'skip':openLab();break;
 case 'pause':if(seq){clearTimeout(seq);seq=null;$('.stage').classList.add('paused');b.textContent='재생'}else{seq=setTimeout(openLab,3400);$('.stage').classList.remove('paused');$('.stage').classList.add('play');b.textContent='일시 정지'}break;
 case 'return':if(origin==='solve')solve(q);else if(origin==='result')result();else learn();break;
 case 'weak':{const missed=data().filter((z,i)=>i<20?!right(state(),z,i):state().checks[i]==='again').flatMap(z=>z.topics);startQuiz(missed.length?missed:units());break}
 case 'similar':startQuiz([v]);break;
 case 'pick':if(!choice){choice=x;quiz[item].picked=x;practice();$('.why').scrollIntoView({block:'nearest'})}break;
 case 'proceed':proceed();break;
 case 'checkquiz':item=x;choice=quiz[item].picked;practice();break;
 case 'print':printExam(x);break;case 'reportprint':window.print();break;case 'video':video(x);break;
 }
});
modal.addEventListener('close',()=>{if(!modal.open){let v=modal.querySelector('video');if(v){v.pause();v.removeAttribute('src');v.load()}if(mode==='exam'&&modal.querySelector('.allgrid'))exam(q,true);modal.innerHTML=''}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='lesson'&&seq)$('#movietools button')?.click()});
window.addEventListener('pagehide',save);home();
