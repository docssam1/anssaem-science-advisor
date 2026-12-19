/* Local evidence prompts for the two rounds of each grade.
   "found" means a phrase to review, never a score. All text stays in this call. */
(() => {
  'use strict';
  const rubric = new Map();
  const add = (g, id, ...rows) => rubric.set(g + '/' + id, rows);
  const row = (label, need, opposite, allow) => ({ label, need, opposite, allow });
  const manual = (label, why) => ({ label, why });
  const idea = (label, why = '내 예가 문제의 조건에 맞는지, 같은 내용을 반복하지 않았는지 직접 비교하세요.') => manual(label, why);
  const drawing = label => manual(label, '사진 속 그림과 해설 그림을 나란히 놓고 위치와 모양을 직접 확인하세요.');
  // Patterns return their own evidence in normalized UTF-16 offsets.
  // Never search the original answer for an excerpt, which may occur in both parts.
  const span = (m,offset=0) => [offset+m.index,offset+m.index+m[0].length];
  function hits(s,p) {
    if(!p) return null;
    if(typeof p==='function') return p(s);
    p.lastIndex=0;
    const m=p.exec(s);
    return m ? [span(m)] : null;
  }
  const contains = (s,p) => !!hits(s,p);
  const all = (...tests) => s => {
    const found=[];
    for(const t of tests){
      const m=hits(s,t);
      if(!m) return null;
      found.push(...m);
    }
    return found;
  };
  const either = (...tests) => s => {
    for(const t of tests){
      const m=hits(s,t);
      if(m) return m;
    }
    return null;
  };
  const no = /아니|아님|아닌|아닙|아닐|않|못하|못한|못해|못했|못되|못된|안된|안되|안해|안하|안한다|안빼앗|안돼|없|틀리|틀렸|잘못|거짓|불가능|반대다|[?？]|안(?:생기|보[여이]|나[와오]|해|하|늘|줄|녹|가|올라|밀|뜨|통하|젖|붙|잡|들어|내려|막|씻|나타|모[이여]|변|펴|펼|커|높|오르|퍼지|바뀌|흐르|일어|먹|쌓|분리|옮기|빼앗|시원|식|부풀|잡아|되|준다|한다|줄어|발생|마르|마른|필요)/;
  // Each character keeps the source interval of the grapheme it came from.
  // This also covers NFKC expansion (㎏ -> kg) and composition (Hangul jamo).
  function normalized(text) {
    const raw=String(text??'').slice(0,12000);
    const s=raw.normalize('NFKC');
    let refs=[];
    if(s===raw){
      for(let i=0;i<s.length;i++) refs.push([i,i+1]);
    } else {
      const segments=typeof Intl.Segmenter==='function'
        ? new Intl.Segmenter('ko').segment(raw)
        : raw.matchAll(/./gsu);
      let result='';
      for(const x of segments){
        const unit=x.segment??x[0], clean=unit.normalize('NFKC');
        result+=clean;
        for(let j=0;j<clean.length;j++) refs.push([x.index,x.index+unit.length]);
      }
      if(result!==s) refs=[]; // Never guess positions in a browser without grapheme support.
    }
    return {s:s.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g,' ')
      .replace(/[<>]/g,c=>c==='<'?'〈':'〉'),refs};
  }
  const slice = (t,a,b) => ({s:t.s.slice(a,b),refs:t.refs.slice(a,b)});
  function trim(t) {
    const left=t.s.length-t.s.trimStart().length;
    return slice(t,left,left+t.s.trim().length);
  }
  // Replacements here have no capturing groups. Keep a many-to-one map for
  // units, ignore internal spaces during comparison, and leave the input intact.
  function replace(t,pattern,value) {
    const refs=[];
    let pos=0;
    const s=t.s.replace(pattern,(m,i)=>{
      const word=typeof value==='function'?value(m):value;
      for(;pos<i;pos++) refs.push(t.refs[pos]);
      pos=i+m.length;
      const from=t.refs[i]?.[0],to=t.refs[pos-1]?.[1];
      for(let j=0;j<word.length;j++) refs.push(from!=null&&to!=null?[from,to]:null);
      return word;
    });
    if(!pos) return t;
    for(;pos<t.refs.length;pos++) refs.push(t.refs[pos]);
    return {s,refs};
  }
  function tidy(raw) {
    let t=replace(raw,/[A-Z\u0130]/g,c=>c.toLowerCase());
    t=replace(t,/[\s\u200b-\u200f\ufeff'"‘’“”•·]+/g,'');
    t=replace(t,/[∕⁄／]/g,'/');
    t=replace(t,/[~∼〜–—]/g,'~');
    // Repair O/0 and l/1 only inside likely numbers. Never supply missing units.
    t=replace(t,/(?<=\d)[oㅇᄋ](?=[oㅇᄋ0-9gmk그램미터분시]|$)/g,'0');
    t=replace(t,/(?<=\d)[oㅇᄋ](?=[0-9gmk그램미터분시]|$)/g,'0');
    t=replace(t,/(?<![a-z0-9])[il|](?=[01o5]\d?[g시분])/g,'1');
    t=replace(t,/(?<=[1-9])[il|](?=0g|0그램)/g,'1');
    t=replace(t,/킬로그램/g,'kg');
    t=replace(t,/그램|그람/g,'g');
    t=replace(t,/미터/g,'m');
    return replace(t,/(?<=[물이지어오되하]지)안[다는아고]/g,'않다');
  }
  function answerBlocks(text) {
    const raw=normalized(text), blocks=[];
    const labels=/\(\s*([12])\s*\)/g;
    const numbered=/(?:^|\n)\s*1[.)](?!\d)/.test(raw.s)&&/(?:^|\n)\s*2[.)](?!\d)/.test(raw.s);
    const pattern=!labels.test(raw.s)&&numbered?/(?:^|\n)\s*([12])[.)](?!\d)/g:labels;
    pattern.lastIndex=0;
    const marks=[...raw.s.matchAll(pattern)];
    if(marks.length && marks[0][1]==='2' && raw.s.slice(0,marks[0].index).trim()){
      blocks.push({part:1,start:0,value:trim(slice(raw,0,marks[0].index))});
    }
    marks.forEach((m,n)=>{
      const at=m.index+(pattern===labels?0:m[0].indexOf(m[1]));
      blocks.push({part:+m[1],start:blocks.length?raw.refs[at]?.[0]:0,
        value:trim(slice(raw,m.index+m[0].length,marks[n+1]?.index))});
    });
    return {raw,blocks};
  }
  // Keep labels and every original space in the display blocks. The matcher
  // reads the very same boundaries but strips the label and edge whitespace.
  window.writingBlocks33 = text => {
    const {blocks}=answerBlocks(text);
    if(blocks.some((x,i)=>x.start==null||(i>0&&x.start<=blocks[i-1].start))) return [];
    return blocks.map(({part,start},i)=>({part,start,end:blocks[i+1]?.start??String(text??'').length}));
  };
  function split(text) {
    const {raw,blocks}=answerBlocks(text), parts={1:[],2:[]};
    if(!blocks.length) parts[1]=parts[2]=[trim(raw)];
    else for(const b of blocks) parts[b.part].push(b.value);
    return Object.fromEntries([1,2].map(k=>{
      const fragments=[],sections=parts[k].map(tidy);
      parts[k].forEach((block,section)=>{
        // Keep OCR wraps inside a word or a measured value. Separate repeated
        // labels even if both surrounding fragments happen to look related.
        const value=replace(block,/(?<=[가-힣])\s*\n\s*(?=[가-힣])|(?<=[0-9Oo])\s*\n\s*(?=[0-9Oo㎏gkm그킬미시분])|(?<=[m/])\s*\n\s*(?=[/분ms])/g,' ');
        for(const m of value.s.matchAll(/(?:\.(?=\d)|[^.!。;\n])+/g)){
          const line=trim(slice(value,m.index,m.index+m[0].length));
          for(let i=0;i<line.s.length;i+=155){
            const display=slice(line,i,i+235);
            fragments.push({display:display.s,...tidy(display),section});
            if(i+235>=line.s.length) break;
          }
        }
      });
      return [k,{full:sections.map(x=>x.s).filter(Boolean).join('\n'),sections,fragments}];
    }));
  }
  function evaluate(r,part) {
    const label=r.label;
    const retry=proof=>({label,status:'check',proof});
    if (r.why) return retry(r.why);
    if (!part.full || !/[가-힣a-z0-9]/.test(part.full)) return retry('이 부분의 답을 읽지 못했습니다. 사진과 입력한 글을 확인하세요.');
    if (r.opposite && part.sections.some(x=>contains(x.s,r.opposite))) return retry('반대 뜻이나 다른 값으로 읽히는 부분이 있습니다. 원래 답안과 대조하세요.');
    let uncertain=false;
    for(const {display,s} of part.fragments){
      if(!contains(s,r.need)) continue;
      const residue=r.allow ? s.replace(r.allow,' ') : s;
      if(no.test(residue)) {uncertain=true;continue;}
      const phrase=display.replace(/\s+/g,' ');
      return {label,status:'found',proof:'“'+phrase+'”'};
    }
    return retry(uncertain ? '부정하거나 되묻는 표현이 함께 있습니다. 문장 전체의 뜻을 확인하세요.' :
      '근거가 분명하게 읽히지 않습니다. 다른 표현을 썼거나 사진에서 글자가 빠졌는지 확인하세요.');
  }
  window.checkWriting = (grade, id, text) => {
    const entries=rubric.get(String(grade)+'/'+String(id));
    if(!entries) return [];
    const parts=split(text);
    return entries.map(r=>evaluate(r,parts[r.label[1]]));
  };

  // 3학년 · 1회
  add(3,20,
    drawing('(1) 왼쪽 4칸에 50 g, 오른쪽 2칸에 100 g을 놓아 50×4와 100×2가 같아야 합니다.'),
    drawing('(2) 10 g, 50 g, 100 g을 모두 쓴 네 가지 배치에서 양쪽의 ‘무게 × 칸 수’ 합이 각각 같아야 합니다.'));
  add(3,21,
    row('(1) 진흙의 물기가 마르거나 증발할 때 몸의 열을 빼앗아 체온을 조절합니다.',
      all(/진흙|수분|물기|물[이가]/,/마르|마를|말라|마른|증발/,/열.{0,7}(빼앗|뺏|가져|잃|빠져)|체온.{0,6}(조절|낮|내리|내려|유지)|몸.{0,5}(시원|식)|더위.{0,3}식/),
      /열.{0,6}(더해|얻|공급)|체온.{0,5}(올[라리]|높아)/),
    idea('(2) 북극에서 살 코끼리의 모습 세 가지에 각각 이유를 덧붙입니다.',
      '예를 들어 작은 귀는 열 손실을 줄이고 두꺼운 지방층은 몸을 따뜻하게 합니다. 내가 낸 세 가지 생각과 이유가 연결되는지 확인하세요.'));
  // The question asks for visible traits. The book gives both without
  // mentioning droplets or dirt (3학년 1회 23번). Require this paired claim,
  // so an unrelated reference to a clean room and a waterproof watch fails.
  const lotusSummary=/^(?:연잎(?:은|에는)?)?방수효과가있(?:고|으며|어서)(?:항상|늘)?깨끗한표면을유지(?:한다|합니다|해요|함)$/;
  const lotusWater=s=>lotusSummary.test(s)?hits(s,/방수효과가있/):null;
  const lotusClean=s=>lotusSummary.test(s)?hits(s,/깨끗한표면을유지/):null;
  add(3,22,
    row('(1) 연잎에 물이 잘 스며들지 않고 물방울이 맺혀 굴러갑니다.',
      either(lotusWater,/(?:연잎|잎|잎표면).{0,10}(?:방수|발수)|(?:방수|발수).{0,10}(?:물방울|연잎)|안젖|젖지않|스며들지않|스며들지못|물.{0,10}(동그랗|구슬|뭉|굴러|미끄러)/),
      /방수.{0,5}(없|아니)|잘젖[는어고]|물을잘흡수|스며든다|굴러.{0,6}지않/,
      /젖지않|스며들지않|스며들지못|안젖/g),
    row('(1) 물방울과 함께 먼지가 씻겨 나가 표면이 깨끗하게 유지됩니다.',
      either(lotusClean,/(?:잎|표면|물방울|먼지).{0,19}(?:깨끗|청결)|(?:먼지|오염|이물질).{0,9}(씻|떨어|제거|사라|같이|달라붙지않)/),/더러워|깨끗.{0,5}않|씻기지않/,/젖지않|스며들지않|달라붙지않/g),
    idea('(2) 물이 잘 스미지 않거나 때가 씻겨 나가는 성질을 활용할 사례 세 가지를 씁니다.',
      '방수 옷과 빗물에 먼지가 씻기는 창문처럼, 물건마다 연잎의 어떤 특징이 도움이 될지 확인하세요.'));
  add(3,23,
    row('(1) 번데기의 색이 주변과 비슷하면 천적의 눈에 잘 띄지 않습니다.',
      either(/보호색|위장색/,all(/주변|배경|주위|환경|색/,/숨[기을어]|감추|보호|피하|피해|안띄|띄지않|잘안띄|보이지않|안보|찾기어[려렵]|발견.{0,5}어[려렵]/)),
      /잘띈다|띄기쉽|더잘보|보호색.{0,4}아니/,/안띄|띄지않|보이지않|안보[이여]|잡아먹히지않/g),
    idea('(2) 공통점 두 가지를 두 곤충 모두에게 적용할 수 있어야 합니다.','알에서 나오는지, 애벌레 시기를 거치는지처럼 공통된 단계를 찾아 보세요.'),
    idea('(2) 차이점 두 가지는 같은 기준으로 두 곤충을 비교합니다.','배추흰나비만 번데기를 거칩니다. 애벌레가 사는 곳과 먹는 것도 비교해 보세요.'));

  // 3학년 · 2회
  add(3,44,
    row('(1) 같은 높이까지 길을 완만하게 내면 더 작은 힘으로 오를 수 있습니다.',
      /작은힘|적은힘|힘.{0,6}(덜|적게|작[아게]|줄)|덜힘들|힘이별로안들/,/큰힘이필요|힘.{0,4}(더많|더들|더큰|더크|많이든)|작은힘.{0,7}(없|못)/,/별로안들/g),
    idea('(2) 빗면의 원리를 쓴 도구 다섯 가지와 각각의 장점을 짝지어 씁니다.',
      '경사판으로 무거운 짐을 차에 싣는 경우처럼 각 도구에서 작은 힘으로 할 수 있는 일을 확인하세요.'));
  add(3,45,
    row('(1) 오리나 개구리의 물갈퀴로 물을 밀어 헤엄치는 모습을 본떴습니다.',
      all(/오리|개구리/,/물갈퀴|발가락사이.{0,5}막/,/헤엄|수영|물을밀|물을저/),/오리.{0,7}(빨판|날개막)/),
    row('(1) 압착 고무는 문어의 빨판이 물체에 달라붙는 원리를 이용합니다.',
      all(/문어/,/빨판|흡반/,/붙|달라|흡착|밀착/),/문어.{0,8}(물갈퀴|날개막)/),
    row('(1) 윙슈트는 하늘다람쥐가 다리 사이의 막을 펼쳐 활강하는 모습을 본떴습니다.',
      all(/하늘다람쥐|날다람쥐/,/날개막|비막|다리사이.{0,4}막|피막/,/활강|날[아수]|미끄러|내려|착지|펼/),/다람쥐.{0,6}(물갈퀴|빨판)/),
    idea('(2) 동물의 특징을 본뜬 발명품을 그림과 글로 소개합니다.','동물의 어느 부분을 본떴는지, 그림에서 그 기능이 보이는지, 생활에 어떤 도움이 되는지 직접 살펴보세요.'));
  add(3,46,
    idea('(1) 사막 식물의 특징 두 가지를 서로 다르게 제시합니다.','두꺼운 줄기에 물을 저장하거나 뿌리를 깊고 넓게 뻗는 것처럼 건조한 환경과 연결하세요.'),
    idea('(2) 사막에서 농작물을 기를 방법과 그 방법의 장점을 함께 씁니다.','예를 들어 물을 모아 다시 쓰는 재배 방법이라면 건조한 곳에서 물을 절약하는 데 실제로 도움이 되는지 살펴보세요.'));
  add(3,47,
    idea('(1) 스마트 화분이 식물의 생장을 돕는 기능 두 가지를 제안합니다.','흙의 물기를 감지해 자동으로 물을 주는 기능처럼 무엇을 감지하거나 조절할지 확인하세요.'),
    idea('(2) 스마트 화분을 사용할 때의 장점 두 가지를 제시합니다.','물을 너무 많이 주는 일을 막는 등 제안한 기능이 식물이나 사람에게 주는 도움을 확인하세요.'));


  // 4학년 · 1회
  const samePole=/(?:같은극|동극|같은자극|같은종류의극)|(?:n|엔)극.{0,10}(?:n|엔)극|(?:s|에스)극.{0,10}(?:s|에스)극|(?:모두|둘다|양쪽다)(?:n|s|엔|에스)극/;
  const repel=/밀어|밀[고며림려]|민다|미는힘|척력|반발/;
  add(4,20,
    row('(1) 받침대와 로켓의 같은 극이 마주 보아 서로 밀어 내는 힘이 작용합니다.',
      all(samePole,repel),
      /(?:같은극|동극).{0,18}(당기|당긴|인력|붙)|(?:다른극|이극).{0,15}(밀어|민다|척력)|밀어내지않|밀지않|밀어내는힘.{0,4}없|로켓.{0,9}(?:아래로|내려[간가갔]|가라앉|낙하|떨어진)|(?:아래쪽|밑)으로.{0,3}(?:밀려|내려)|(?:같은극|동극).{0,10}안밀/),
    idea('(2) 자석을 이용한 장난감 한 가지를 설계하고 움직이는 원리를 설명합니다.',
      '어떤 극을 마주 놓았는지 또는 철을 어디에 붙였는지, 그 힘으로 장난감이 어떻게 움직이는지 확인하세요.'));
  add(4,21,
    row('(1) 교재에서는 물속 소리가 공기 중보다 빠르게 전달되는 점을 비교합니다.',
      all(/물속|물은|물에서|수중|바다|바닷|물안/,/소리|소음|음파|음속/,/빠[르른름]|빨[리라]|속[도력].{0,3}(크|높)/),
      /물(?:속|은|에서).{0,14}(느리|느려|느린)|공기(?:가|는|중이|중에서).{0,8}(더빠|더빨)|물(?:속)?보다공기/),
    row('(1) 수중 소리가 멀리까지 퍼질 수 있다는 점을 덧붙입니다.',
      all(/물|수중|바다|바닷|소리|소음|음파/,/멀리|먼곳|먼거리|장거리/,/전달|퍼[져지진질]|전해|전파|들[리린려]/),
      /가까이만|멀리.{0,5}(못|안)|짧은거리만/),
    idea('(2) 수중 소음이나 바다 생물이 받는 소음의 영향을 줄일 방법 두 가지를 제안합니다.',
      '선박의 운항 속도나 항로를 바꾸는 예처럼 각 대책이 소음이나 노출을 줄이는 까닭을 확인하세요.'));
  add(4,22,
    drawing('(1) 굽은 중류에서는 바깥쪽이 깎여 더 가파르고 안쪽은 모래가 쌓여 완만한 단면을 그립니다.'),
    drawing('(1) 하류는 상류보다 강폭이 넓고 양쪽 경사가 완만한 단면을 그립니다.'),
    idea('(2) 물길이 점차 더 굽거나, 굽은 부분이 잘려 호수가 되고 본류가 곧아지는 변화를 설명합니다.',
      '해설의 두 가지 예 중 하나와 비교하세요. 굽이 바깥쪽의 침식과 안쪽의 퇴적을 떠올리면 변화를 설명할 수 있습니다.'));
  add(4,23,
    row('(1) 입구가 막힌 병 안에서 풍선은 잘 부풀지 않습니다.',
      /(?:안|못)부풀|부풀(?:어오르)?지(?:않|못)|불어지지않|불수없|부풀기어[렵려]|커지지않|불리지않|부풀수없/,
      /잘부푼|크게부풀어오른|잘부풀어오른|않는(?:것이)?아|않지않|안부풀지않/,
      /(?:안|못)부풀|부풀(?:어오르)?지(?:않|못)|불어지지않|불수없|커지지않|불리지않|부풀수없/g),
    row('(1) 병 안의 공기가 공간을 차지하고 빠져나갈 곳이 없습니다.',
      all(/공기|기체/,/공간.{0,4}차지|부피.{0,3}(차지|있|가[진지])|빠져나[갈오].{0,5}(없|못|않)|나갈곳이없|빠지지않|나가지못/),
      /공기.{0,4}(없어|없다)|공간을차지하지않/,
      /(?:안|못)부풀|부풀(?:어오르)?지(?:않|못)|불수없|부풀수없|(?:빠져)?나갈.{0,4}없|나가지못|빠지지않|빠져나오지못/g),
    row('(2) 병에 구멍을 뚫어 공기가 빠지게 한 뒤 풍선을 불고, 구멍을 막습니다.',
      /(?:구멍|틈).{0,9}(?:뚫|내|낸|만들).{0,17}(?:불|분후|분뒤|부풀|분다).{0,20}(?:막|닫|붙|봉)/,
      /구멍.{0,6}막.{0,5}(?:다음|후|뒤|고)풍선.{0,4}불|풍선에구멍|막지않/));

  // 4학년 · 2회
  add(4,44,
    row('(1) 쪼개진 자석 두 조각은 각각 N극과 S극을 모두 갖습니다.',
      all(/각각|두개|2개|조각마다|양쪽끝|두조각|둘다|하나마다|모두|각조각/,/n극|북극|엔극/,/s극|남극|에스극/),
      // "N극과 S극이 하나씩" describes both poles, unlike "극이 하나씩".
      /한쪽.{0,7}극만|한조각.{0,7}극만|(?<!(?:n|엔|북)극[과와및,](?:s|에스|남)|(?:s|에스|남)극[과와및,](?:n|엔|북))극이하나씩|한극씩|(?:왼쪽|오른쪽|첫째|둘째|한쪽|하나|한조각)(?:은|는|이|이쪽)?(?:n|s|엔|에스)극(?:이고|이며|이요|,|과|이다|이고다른).{0,12}(?:왼쪽|오른쪽|첫째|둘째|한쪽|다른쪽|하나|조각)(?:은|는|이)?(?:n|s|엔|에스)극(?!과|도|및|이모두)|한조각은n극.{0,6}(?:다른|한)조각은s극|하나는n극.{0,7}하나는s극|n극만|s극만/),
    idea('(2) 쪼개진 면의 극을 알아낼 서로 다른 방법 세 가지를 제시합니다.',
      '극을 아는 자석, 나침반, 자유롭게 돌아가는 자석의 방향 등을 이용했을 때 어떤 관찰로 극을 구별할지 확인하세요.'));
  add(4,45,
    row('(1) 바닷물에는 소금 등 여러 물질이 녹아 있어 그대로 일상에서 쓰기 어렵습니다.',
      all(/소금|염분|염류|짠맛|소듐/,/녹아|녹[은는]|들어|포함|많[은아기다]|함유|짜[서다]|짠맛/),
      /염분이낮|소금.{0,5}(적[어다]|없|안녹)|녹아있지않/),
    idea('(2) 물을 통해 감염병이 퍼지는 것을 막을 생활 수칙 두 가지를 씁니다.',
      '마시는 물, 식재료를 씻는 물, 조리 도구 관리 등 서로 다른 두 가지 수칙을 원문 해설과 직접 비교하세요.'));
  add(4,46,
    row('(1) 화산이 자주 생기는 곳이 대체로 판과 판의 경계에 모입니다.',
      /판.{0,7}(경계|만나|만나[는]|맞닿|충돌|부딪|갈라|경계선|가장자리|맞물)/,
      /경계.{0,6}(멀리|벗어|떨어)|판.{0,4}(중앙|가운데|중심부)/),
    row('(1) 지도에서 화산이 좁고 긴 띠 모양으로 이어집니다.',
      /띠(?:처럼|모양|를이|형태|같|로|를형성|다|를이루|$)|줄지어|길게이어|선모양/,/고르게분포|불규칙|무작위/),
    idea('(2) 사람들이 화산 지역에 사는 까닭 세 가지를 제시합니다.',
      '비옥한 토양, 관광, 광물, 지열 등에서 서로 다른 이점을 세 가지 설명했는지 점검하세요.'));
  add(4,47,
    row('(1) 여름에 수온이 높아지면 남세균이 활발히 번식해 그 수가 늘어납니다.',
      all(/(?:수온|온도|기온).{0,5}(높|오르|올라|상승)|따뜻|더워|더우|뜨거/,
        /남세균|남조류|남조세균/,/번식|증식|개체수.{0,4}(증가|늘)|수가.{0,5}(많|늘|증가)/),
      /(?:온도|수온|기온).{0,5}(낮|내려|하강)|번식.{0,6}(멈|줄|느려|느리|감소)|남세균.{0,8}(줄어|감소)/),
    idea('(2) 세균이 생활에 주는 서로 다른 도움 두 가지를 씁니다.',
      '발효식품을 만드는 일과 오염 물질을 분해하는 일처럼 세균이 어떤 역할을 하는지 비교하세요.'));


  // 5학년 · 1회
  const moonDark=/보이지않|볼수없|안보[이여]|뜨지않|못[보본]|보기어[려렵]/g;
  const noRise=/높아지지않|올라가지않|오르지않|변하지않|상승하지않|변화[가도]?없|영향.{0,4}않|안높아|안올라|상승이없/g;
  add(5,20,
    row('(1) 태양은 실제로 달보다 훨씬 크지만 지구에서 훨씬 멀리 있습니다.',
      all(/태양|해[는가]/,/더크|크[지다며고기면]|큰데|커[도서]|달.{0,4}작/,/멀[리다기고어며지]|먼곳|먼거리|거리가.{0,4}(멀|길)|달.{0,4}가[깝까]/),
      /태양.{0,7}(더작|더가깝)|달이태양보다.{0,5}(크|멀)|달이더(?:크|멀)|실제크기.{0,3}(같|비슷)/),
    row('(2) 일주일 뒤 같은 저녁 시각에 태양은 서쪽의 비슷한 위치에 있습니다.',
      /(?:태양|해[는가]).{0,15}(비슷|그대로|거의같|같은위치|서쪽|큰변화.{0,2}없)/,
      /(?:태양|해[는가]).{0,8}(동쪽|반대편)/,/큰변화.{0,2}없|보이지않|볼수없|안보[이여]|뜨지않/g),
    row('(2) 달은 더 늦게 떠서 저녁 7시 무렵에는 보이지 않습니다.',
      all(/달/,/늦[게어]|늦다|늦어진|자정|밤12시|하현달|아직뜨지/,moonDark),
      /달.{0,8}(일찍|먼저떠|7시에보인|잘보인)|보이지않는것.{0,2}아니/,moonDark));
  add(5,21,
    row('(1) 기온이 오르면 증발량이 늘어 공기 중 수증기가 많아지고 구름이 더 많이 생길 수 있습니다.',
      all(/더많이증발|많이증발|증발.{0,6}(늘|많|증가|활발|빨)|수증기.{0,7}(늘|많|증가)/,
        /구름.{0,6}(많|늘|증가|더생|더만들)|더많은구름/),
      /증발.{0,5}(감소|줄|적)|구름.{0,5}(줄어|감소)/),
    row('(2) 북극해에 떠 있는 얼음이 녹을 때 해수면 높이는 거의 그대로입니다.',
      /북극(?:해)?(?:(?!남극).){0,33}(그대로|거의같|변하?지않|높아지지않|올라가지않|오르지않|상승하지않|영향.{0,4}않|변화[가도]?없|안높아|안올라|상승이없)/,
      /북극(?:(?!남극).){0,25}(높아진|높아져|상승[한해]|오른다|낮아진|내려간)/,noRise),
    row('(2) 남극 대륙의 얼음이 녹아 바다에 더해지면 해수면이 높아집니다.',
      /남극(?:(?!북극).){0,36}(높아[지진져집]|상승|오른다|오르|올라|높아짐)/,
      /남극(?:(?!북극).){0,28}(그대로|변화[가도]?없|낮아|떨어|감소|안올라|상승하지않|높아지지않|오르지않)/,noRise));
  add(5,22,
    row('(1) 어룡 화석은 과거 이 지역이 바다였다는 단서입니다. 교재에서는 깊은 바다로 설명합니다.',
      /깊은바다|바다였|바다이었|바닷속이었|바다속이었|바다밑이었|과거.{0,8}바다|옛날.{0,8}바다|^바다$/, /얕은바다|육지였|강이었|호수였/),
    row('(2) 어룡이 퇴적물에 묻혀 바다 밑 지층에 화석으로 남았습니다.',
      all(/어룡|바다생물|생물|화석/,/묻[혀히힌]|파묻|덮|퇴적|바다밑.{0,7}(만들|형성)/)),
    row('(2) 해저 지층이 솟아오른 뒤 침식되어 화석이 드러났습니다.',
      all(/융기|솟아|솟[은고]|들려올|올라[가와오]/,/깎|침식|깍/,/드러|노출|발견|나타/),/가라앉|침강/));
  add(5,23,
    drawing('(1) 물을 담으면 ‘과’는 크고 바르게, ‘학’은 작고 좌우가 바뀌게 그립니다. 위아래 방향은 같습니다.'),
    row('(2) 진한 소금물에서 가까운 ‘과’는 방향이 바르고 물에서보다 더 크게 보입니다.',
      /과(?:는|가|글자|자가|를|:).{0,7}(?:더[욱]?크.{0,8}(?:바로|바르|똑바|그대로|정상)|(?:바로|바르|똑바|그대로|정상).{0,8}더[욱]?크)/,
      /과(?:는|가|글자|:).{0,7}(?:더작|좌우가바)/),
    row('(2) 먼 ‘학’은 좌우가 바뀐 채 물에서보다 더 작게 보입니다.',
      all(/학(?:은|이|글자|을|:).{0,13}더[욱]?작/,/좌우.{0,5}(바[뀌뀐]|뒤집|반대|반전|거꾸로)/),/학(?:은|이|글자|:).{0,8}더크|상하좌우|위아래.{0,4}(뒤집|바뀌)/));

  // 5학년 · 2회
  add(5,44,
    row('(1) 먹이 관계가 복잡하게 얽힌 생태계 B를 선택합니다.',
      /^(?:답[은:]?)?(?:생태계)?b(?![a-z])|(?:안정.{0,10}|정답.{0,3})(?:생태계)?b|생태계b를선택|b(?:생태계)?[가이은는].{0,5}안정/,
      /^a(?![a-z])|^생태계a|생태계a[가는].{0,6}안정|b.{0,4}(?:불안정|아니)/,/없어져도|없더라도|없어도|멸종하지않/g),
    row('(1) 한 먹이가 부족해도 다른 먹이로 살아갈 수 있어 평형을 유지하기 쉽습니다.',
      all(/먹이|먹을|사슬/,/다른먹이|대신.{0,5}먹|대체|여러.{0,5}먹|먹이.{0,7}(복잡|다양|여러|많아)/,
        /살아|먹을|유지|대체|먹고|안정|멸종하지않|버[티틸]/),/다른먹이.{0,5}(못|없)|멸종하기쉽/,/없어져도|없더라도|없어도|멸종하지않/g),
    row('(2) 늘어난 토끼가 풀을 더 많이 먹어 처음에는 풀의 양이 줄어듭니다.',
      /(?:풀|생산자).{0,7}(줄|감소|적어|적어진|부족)|풀.{0,5}더많이먹/),
    row('(2) 토끼를 잡아먹는 동물이 늘면서 토끼가 다시 줄어듭니다.',
      /(?:포식자|천적|2차소비자|잡아먹는(?:동물|생물)|뱀|독수리|호랑이).{0,9}(?:늘|증가|많아).{0,12}토끼.{0,9}(?:줄|감소|적어)/),
    row('(2) 풀이 다시 늘면서 생태계가 평형을 되찾습니다.',
      all(/풀.{0,10}(늘|많아|회복|증가)/,/평형|균형|안정/),/평형.{0,5}깨진채/));
  add(5,45,
    row('(1) 촛불이 꺼진 뒤 컵 안 공기가 식으면서 부피가 줄고 압력이 낮아집니다.',
      all(/공기|기체|컵안/,/식[어으고는]|차가워|온도.{0,3}(낮아|떨어|내려)/,
        /(?:부피|압력|기압).{0,7}(줄|낮|작아|감소|내려|떨어)|수축/),
      /진공(?:상태)?[이가]?(?:되어|되었|된다|돼|이다)|(?:부피|컵안의?압력).{0,4}(커져|증가|늘어|높아)/),
    idea('(2) 물이 더 많이 들어올 조건을 바꾸는 방법 두 가지를 제안합니다.',
      '컵 속 공기가 처음에 얼마나 데워지고 나중에 얼마나 식는지를 바탕으로 두 방법을 해설과 비교하세요.'));
  const mass=/(?<![\d.,\-])(?:110g|0\.11kg|백십g)(?![a-z\d])/;
  function wrongMass(s){
    const nums=[...s.matchAll(/(-?\d+(?:[.,]\d+)?)(kg|g|ml|l|mg)(?![a-z])/g)]
      .filter(m=>!(/^(?:ml|l)$/.test(m[2]) && /(?:부피|용적)[는은이가:]?(?:약|거의)?$/.test(s.slice(0,m.index))));
    const final=/(?:정답|최종(?:답|무게|질량|결과)?|따라서|결국|답은|답이|답:)[^.\d+＋=]{0,6}(?:100|10)g(?![+＋더에과을])/.exec(s);
    if(final && /110g|0\.11kg/.test(s)) return [span(final)];
    // 100 g and 10 g normally belong to the addition. A correction of the
    // final total must not inherit the points for an earlier, rejected value.
    const revised=/(?:110g|0\.11kg)(?:[일인]?줄알았(?:는데|지만)|아니라)(?:정답은|답은|실제로는)?(100g|10g)(?=이다|입니다|이에요|$)/.exec(s);
    if(revised) return [[revised.index+revised[0].length-revised[1].length,revised.index+revised[0].length]];
    const wrong=nums.filter(m=>!['110g','0.11kg','100g','10g'].includes(m[0]));
    if(wrong.length) return wrong.map(m=>span(m));
    return hits(s,/110g.{0,4}(?:아니|아님|보다더)|110g(?:이|가)?되지않|110g(?:증가|늘어)/);
  }
  const little=/크게변하지않|별로변하지않|달라지지않|거의변하지않|큰차이.{0,2}없|큰변화.{0,2}없|차이.{0,3}거의없|변화.{0,3}거의없|거의안변|크게달라지지않|크게늘지않/g;
  add(5,46,
    row('(1) 소금물 전체의 무게는 100 g과 10 g을 더한 110 g입니다.',
      mass,wrongMass,little),
    row('(1) 부피는 물에 비해 크게 변하지 않습니다.',
      all(/부피|용적/,either(little,/거의같|약간늘|조금늘|조금커|약간증가|거의그대로|거의비슷|조금증가/)),
      /부피.{0,5}(두배|2배|크게늘어|크게증가|크게변한|많이늘어|완전히같)/,little),
    idea('(2) 맛을 보지 않고 물과 소금물을 구별할 방법 세 가지를 씁니다.',
      '각 방법에서 어느 쪽이 소금물인지 밝히세요. 예를 들어 같은 부피일 때 소금물이 더 무겁습니다.'));
  const lack=/걸러지지않|거르지못|걸러내지못|걸러주지못|얻지못|공급되지않|전달되지않|공급하지못|보내지못|공급받지못|공급할수없|전달하지못|얻을수없|거를수없/g;
  add(5,47,
    row('(1) 코털과 점액이 먼지 등을 거릅니다. 입으로 숨을 쉬면 이 작용이 줄어듭니다.',
      all(/먼지|이물질|세균|불순물/,
        /걸러지지않|거르지못|걸러내지못|걸러주지못|거를수없|그대로들어|코털.{0,10}(걸러|거른|거릅|거르)|점액.{0,10}(걸러|거른|거릅|거르)/),
      /입.{0,8}더잘걸러|코.{0,7}거르지못/,lack),
    row('(2) 교재의 설명에서는 호흡기관을 통해 충분한 산소를 얻기 어려운 상황을 생각합니다.',
      all(/호흡|폐[가로는에]|숨/,/산소.{0,10}(얻지못|얻기어|부족|줄|적|흡수.{0,4}어|얻을수없)/),
      /산소.{0,5}부족하지않/,lack),
    row('(2) 그 상황에서는 혈액을 통한 온몸의 산소 공급이 줄어 에너지를 내기 어려워질 수 있습니다.',
      all(/혈액|피가|피를|혈관|순환/,/산소/,/전달.{0,4}(어|못|적|감소|줄|않)|공급.{0,6}(어|못|적|감소|줄|않|부족|없)|보내지못|산소.{0,4}부족/),
      /산소.{0,5}부족하지않/,lack));


  // 6학년 · 1회
  add(6,20,
    idea('(1) 분리 과정에 맞는 도구 열 가지를 고릅니다.','자석, 눈 크기가 다른 체, 물, 비커, 거름종이, 깔때기, 증발 접시 등 실제로 쓴 도구와 목록을 대조하세요.'),
    idea('(2) 자석과 체로 클립과 크기가 다른 알갱이를 먼저 나눕니다.','예시 순서 외의 방법도 가능합니다. 각 단계에서 어떤 물질이 남고 무엇을 다음 단계로 보냈는지 직접 확인하세요.'),
    idea('(2) 물에 뜨는 성질로 스티로폼 공을 콩과 분리합니다.','물에 뜨는 것과 가라앉는 것을 바꾸어 쓰지 않았는지 확인하세요.'),
    idea('(2) 소금을 물에 녹여 모래를 거르고, 소금물의 물을 증발시켜 소금까지 얻습니다.','다른 방법을 썼다면 여섯 물질을 모두 따로 얻을 수 있는지 확인하세요.'));
  const lessDrops=/생기지않|안생|맺히지않|안맺|거의없|잘없/g;
  add(6,21,
    row('(1) 겨울에 단일창 안쪽이 차가워져 공기 중 수증기가 물방울로 맺힙니다.',
      /(?:단일창|한겹창|홑창)(?:(?!이중창).){0,38}(?:물방울.{0,6}(생|맺)|결로|응결|이슬)/,
      /단일창(?:은|에는|에).{0,10}(덜|안생|없|생기지않)|단일창.{0,8}맺히지않|(?:단일창|홑창|한겹창)[^.]{0,12}(?:뜨거워|뜨거운|온도가올라|따뜻해져)/,lessDrops),
    row('(1) 이중창은 열이 덜 이동해 안쪽 유리에 물방울이 덜 맺힙니다.',
      all(/이중창|두겹창/,/물방울|결로|응결|이슬/,/이중창.{0,36}(덜생|덜맺|적[게다어]|줄|잘안|생기지않|맺히지않|거의없)/),
      /이중창(?:에는|에|은).{0,10}(더많|잘맺)|(?:이중창|두겹창)[^.]{0,12}열(?:이|의)?(?:더|잘|더잘)(?:전달|이동|통해|빠져)/,lessDrops),
    row('(2) 여름에 단일창은 바깥 열이 잘 들어와 실내 온도가 더 빨리 오릅니다.',
      /(?:단일창|홑창)(?:(?!이중창).){0,35}(?:빨리|빠르|쉽게|먼저).{0,7}(?:높|오르|오른|오릅|올라|더워|뜨거|따뜻|상승)/,
      /단일창(?:은|에는).{0,10}(더시원|천천히|늦게)|(?:단일창|홑창)[^.]{0,15}열.{0,9}(?:어려|어렵|못들|막아|잘차단|덜들어)/),
    row('(2) 이중창은 열의 이동을 줄여 실내가 더 오래 시원합니다.',
      /(?:이중창|두겹창).{0,66}(더시원|시원.{0,5}유지|오래시원|천천히오|덜더|느리게오|늦게더워|천천히상승|천천히올라)/,
      /이중창(?:은|에는).{0,10}(더빨리|더더워)|(?:이중창|두겹창)[^.]{0,14}열(?:이|의)?(?:더잘|더많이|잘)(?:들어|이동|전달|통해)/,/열이잘전달되지않|전달되지않|빠져나가지않/g));
  add(6,22,
    row('(1) 제빵 소다의 염기성이 김치의 산성을 약하게 해 신맛을 줄입니다.',
      all(/염기|알칼리|중화/,/산성|신맛|김치의산/,/약[화해하]|중화|줄[인어이여]|완화|덜시|감소/),
      /소다.{0,5}산성(?:이[다라]|을띠)|산성인(?:제빵)?소다|신맛.{0,4}(강|늘)|산성.{0,6}(강하|강해|높아)/),
    row('(2) 염기성 소다가 기름때를 제거하기 쉽게 합니다.',
      all(/염기|알칼리/,/기름|유분|지방/,/녹[이여는아]|분해|떨어|제거|없앤|씻|닦/),
      /산성인소다|기름.{0,4}더붙/,/없앤/g));
  add(6,23,
    row('(1) 식물의 증산과 흙의 증발로 물이 수증기가 됩니다.',all(/증산|잎.{0,8}(수증기|증발)/,/증발|수증기/)),
    row('(1) 수증기가 물방울로 맺혀 흙으로 돌아가고 뿌리가 다시 흡수합니다.',
      all(/응결|물방울|맺[히혀힌]/,/돌아|다시|순환/,/뿌리|흙|흡수/)),
    row('(2) 식물이 호흡하면서 내놓은 이산화 탄소를 빛이 있을 때 광합성에 이용합니다.',
      either(/호흡.{0,12}(?:이산화탄소|co2).{0,15}(?:이용|사용|흡수|광합성|배출|내보)/,
        /(?:이산화탄소|co2).{0,8}(?:이용|흡수).{0,7}광합성.{0,30}호흡.{0,12}(?:이산화탄소|co2)/),
      /호흡.{0,5}(?:이산화탄소|co2).{0,3}흡수|광합성.{0,5}이산화탄소.{0,4}배출/),
    row('(2) 광합성으로 만든 산소는 식물이 호흡할 때 사용합니다.',
      all(/광합성.{0,14}(산소|o2).{0,8}(만들|배출|내|생성|발생|호흡)|광합성.{0,9}(만들|생긴|나온).{0,4}산소/,
        /산소.{0,12}호흡|호흡.{0,7}산소/),
      /호흡.{0,5}산소.{0,3}배출|광합성.{0,4}산소.{0,4}흡수/));

  // 6학년 · 2회
  const peak=/(?<![0-9.,])(?:15시(?!간|\d+분|반)|15:00(?!\d)|오후(?:3|세)시(?!간|\d+분|반)|오후3:00(?!\d)|십오시)/;
  add(6,44,
    row('(1) 해설에서 지면의 온도가 가장 높은 시각은 15시, 즉 오후 3시입니다.',peak,
      /(?:오전(?:3|세)시|오후(?:[124-9]|두|한|네)시|1[34678]시|15시.{0,2}(?:아닌|아니|아님)|15시\d+분)/),
    row('(1) 한낮에 햇빛이 가장 강해도 땅이 데워지는 데 시간이 걸립니다.',
      all(/지면|땅|지표|흙|모래/,/데워|가열|뜨거워|열.{0,5}쌓|온도.{0,4}오르/,/시간.{0,4}(걸|필요)|늦|느리|뒤늦|천천히/)),
    row('(2) 오후에 바다에서 육지로 시원한 해풍이 붑니다.',
      all(/해풍|바다에서.{0,6}(육지|땅|해안)|바다.{0,5}(육지|땅)로/,/시원|차가운|낮[은아]|차[고서]|차다|서늘/),
      /육풍|육지에서바다|땅에서바다|더운해풍/));
  const insulated=/이동하지않|전달되지않|이동하지못|통하지않|빠져나가지않|빠져나가지못|전도되지않|전달하지않/g;
  add(6,45,
    row('(1) 단열재는 열이 잘 전달되지 않아 벽을 통한 전도를 줄입니다.',
      all(/단열재|벽/,/전도|열.{0,5}(이동|전달|통하|빠져)/,/줄|낮|막|느리|차단|어렵|감소|느려|잘.{0,6}않|잘.{0,7}못/),
      /전도율.{0,4}높|열이잘전달된다|전도를높/,insulated),
    row('(1) 다중창의 유리 사이 공기층이 열의 전도와 대류를 줄입니다.',
      all(/공기층|유리사이.{0,5}공기/,/열|전도|대류/,/막|차단|줄|낮|어렵|감소|느리|않|못/),
      /전도.{0,6}(늘|증가)|대류.{0,3}(활발|증가)/,insulated),
    idea('(2) 자연 에너지를 활용하는 방법 다섯 가지를 구체적으로 설명합니다.',
      '태양광으로 전기를 만들거나 지열로 난방하는 예처럼 에너지원과 쓰임을 각각 짝지어 확인하세요.'));
  // Require an explicit runner, exact final speed and correct dimensions.
  const speed=(who,n,conflict=false)=>s=>{
    const valid=new Set([n+'m/분',n+'m/min','분당'+n+'m','1분에'+n+'m']);
    const good=[],wrong=[];
    for(const segment of s.matchAll(/[ab](?![a-z])(?:(?![ab](?![a-z])).)*/g)){
      if(segment[0][0]!==who) continue;
      for(const m of segment[0].matchAll(/(?:분당|1분에)?-?\d+(?:[.,]\d+)?(?:km|m|cm)(?:\/(?:분|min|시간|초|s|h)|매분)?/g)){
        if(!/분당|1분에|\/|매분/.test(m[0])) continue;
        (valid.has(m[0])?good:wrong).push(span(m,segment.index));
      }
    }
    if(wrong.length) return conflict?wrong:null;
    return !conflict&&good.length?good:null;
  };
  add(6,46,
    row('(1) A는 처음 2분간 B와 함께, 2~5분에는 B보다 빠르게 달립니다.',
      all(/2분.{0,12}(같|함께|나란|동일)/,/2분?(?:부터|~|-)5분.{0,12}(빠르|빨|앞서|빠른)/),/b보다느|b가더빠/),
    row('(1) A는 5~11분에는 쉬고 11~17분에는 다시 달립니다.',
      all(/5분?(?:부터|~|-)11분.{0,7}(쉬|휴식|멈|정지|섰|쉰)/,/11분.{0,14}(다시|뛰|달리|달렸|이동)/)),
    row('(1) B는 출발부터 17분까지 일정한 속력으로 달립니다.',
      /b.{0,19}(?:일정|같은속|등속|꾸준히)/,/b.{0,8}(?:쉬|멈|변하|속력.{0,2}바뀌)/),
    row('(2) A는 3분 동안 600 m를 가야 하므로 최소 속력은 200 m/분입니다.',speed('a',200),speed('a',200,true)),
    row('(2) B는 3분 동안 900 m를 가야 하므로 최소 속력은 300 m/분입니다.',speed('b',300),speed('b',300,true)));
  add(6,47,
    row('(1) 세 시간 뒤 달과 페가수스자리는 모두 서쪽 하늘로 이동해 보입니다.',
      /서쪽(?!에서동쪽)|서편|서녘/,/동쪽(?!에서|으로자전)|북쪽|남쪽에그대로|서쪽.{0,5}(아니|않)/),
    row('(2) 교재의 관찰 조건에서는 네 달 뒤 밤 9시에도 달을 볼 수 있다고 봅니다.',
      /달(?:은|이|을|도|만).{0,7}(보[인이여]|볼수있|관찰할수있)/,
      /달(?:은|이|을|도|만).{0,6}(보이지않|볼수없|안보|못보)/,moonDark),
    row('(2) 교재의 가정에서는 같은 시각에 페가수스자리를 볼 수 없습니다.',
      /(?:페가수스|페가수|가을철별|별자리).{0,12}(보이지않|안보[이여]|볼수없|못[보본]|관찰할수없|보기어[려렵])/,
      /(?:페가수스|가을철별|별자리).{0,9}(볼수있|보인다|보여요|안보이지않)/,
      /보이지않|안보[이여]|볼수없|못[보본]|관찰할수없/g));

  // Ordered alongside the existing review rows, independent of the manual exam flags.
  // A half point requires a specific, affirmative observation, never a topic word.
  const prompts = new Map();
  const guide = (grade,id,...entries) => prompts.set(grade+'/'+id,entries);
  const tip = (text,part,complete,conflict,review) => ({text,part,complete,conflict,review});
  guide(3,20,
    tip('왼쪽과 오른쪽의 무게에 받침점에서 떨어진 칸 수를 곱해 보세요.'),
    tip('추 세 종류를 모두 썼는지 네 그림을 하나씩 확인해 보세요.'));
  guide(3,21,
    tip('진흙의 물기가 마를 때 코끼리의 몸에서 무엇이 빠져나가는지 적어 보세요.',/(?:진흙|물기|수분).{0,9}(?:증발|마르|말라)/),
    tip('몸의 특징 세 가지에 추위를 견디는 까닭을 하나씩 붙여 보세요.'));
  guide(3,22,
    tip('물방울이 잎에 스미는지, 어떻게 움직이는지 함께 적어 보세요.',null,either(lotusWater,all(/물|방울/,/굴러|미끄러|맺[혀히]|동그랗/))),
    tip('물방울이 굴러갈 때 먼지가 어떻게 되는지 설명해 보세요.',null,either(lotusClean,/먼지|이물질|오염/)),
    tip('연잎의 성질이 도움이 되는 물건을 세 가지 찾아 보세요.'));
  guide(3,23,
    tip('주변과 비슷한 색이 천적을 피하는 데 어떻게 도움이 될까요?',/주변.{0,6}(같|비슷|닮)/,/숨|보호하|피하|피해|띄지않|안띄|보이지않|안보|어려|어렵/),
    tip('두 곤충이 모두 거치는 단계를 두 가지 찾아 보세요.'),
    tip('같은 기준으로 두 곤충의 차이 두 가지를 비교해 보세요.'));
  guide(3,44,
    tip('같은 높이에 오를 때 길의 기울기와 필요한 힘을 연결해 보세요.',/경사.{0,4}(완만|낮)|길.{0,5}(길어|완만)/,/경사|완만|빗면|길어|비탈/),
    tip('빗면을 쓴 도구 다섯 가지와 각각의 장점을 짝지어 보세요.'));
  guide(3,45,
    tip('어느 동물의 어떤 발이 물을 잘 밀어 내나요?',/(오리|개구리).{0,6}물갈퀴/),
    tip('문어의 어느 부분이 물체에 잘 달라붙나요?',/문어.{0,6}(빨판|흡반)/),
    tip('날 때 다리 사이의 막이 어떤 역할을 하나요?',/(하늘|날)다람쥐.{0,8}(비막|날개막|다리사이의?막)/),
    tip('그림에서 본뜬 부분을 표시하고 발명품의 쓰임을 적어 보세요.'));
  guide(3,46,
    tip('물을 얻거나 지키는 데 도움이 되는 특징을 두 가지 찾아 보세요.'),
    tip('농작물을 기를 방법과 그 방법의 장점을 이어 써 보세요.'));
  guide(3,47,
    tip('식물의 어떤 상태를 감지해 무엇을 조절할지 두 가지 적어 보세요.'),
    tip('각 기능이 사람이나 식물에 어떤 도움을 주나요?'));
  guide(4,20,
    tip('마주 보는 두 극과 로켓이 움직이는 방향을 함께 설명해 보세요.',all(samePole,either(/마주/,/극끼리|같은극을|같은극이|n극.{0,5}n극|s극.{0,5}s극/)),null,null,
      /(?:n극과s극|s극과n극|엔극과에스극|에스극과엔극).{0,10}(?:밀어|밀친|민다|척력|반발)/),
    tip('장난감에 자석을 놓을 곳과 움직이는 원리를 적어 보세요.'));
  guide(4,21,
    tip('소리가 공기와 물 중 어디에서 더 빨리 가는지 비교해 보세요.',null,/공기|보다/),
    tip('물속 소리가 전달될 수 있는 거리도 생각해 보세요.'),
    tip('바다 생물이 소음에 덜 노출될 방법 두 가지를 적어 보세요.'));
  guide(4,22,
    tip('굽은 물길의 안쪽과 바깥쪽 경사를 다르게 그렸나요?'),
    tip('상류와 비교해서 하류의 강폭과 경사를 표시해 보세요.'),
    tip('깎이는 곳과 쌓이는 곳을 따라 미래의 물길을 그려 보세요.'));
  guide(4,23,
    tip('입구가 막힌 병 속 풍선의 크기부터 설명해 보세요.'),
    tip('병 속에 있던 공기가 어디로 갈 수 있는지 생각해 보세요.'),
    tip('구멍을 내는 때와 막는 때를 풍선을 부는 과정과 연결해 보세요.',/병.{0,4}구멍.{0,5}(내|뚫|만들)/));
  guide(4,44,
    tip('쪼갠 조각 하나하나에 어떤 극이 있는지 써 보세요.',/n극과s극|s극과n극/),
    tip('세 가지 방법에서 무엇을 보고 극을 판단할지도 써 보세요.'));
  guide(4,45,
    tip('바닷물에 녹은 물질과 일상에서 쓰기 어려운 까닭을 연결해 보세요.',null,/쓰|사용|마시|어렵|힘들|생활/),
    tip('물이 닿는 생활 장면 두 가지에 맞는 수칙을 적어 보세요.'));
  guide(4,46,
    tip('지도에서 판의 어느 부분에 화산이 모였나요?'),
    tip('화산이 모인 점들을 이으면 어떤 모양인가요?'),
    tip('화산 지역의 서로 다른 이점을 세 가지로 나누어 보세요.'));
  guide(4,47,
    tip('여름철 수온이 오를 때 남세균의 수가 어떻게 달라지나요?',/남세균.{0,9}(번식|증식|늘어|많아)/),
    tip('세균이 하는 일을 서로 다른 두 가지 사례로 적어 보세요.'));
  guide(5,20,
    tip('천체의 실제 크기와 지구에서 떨어진 거리를 함께 비교해 보세요.',/태양.{0,8}(더크|더멀|달보다크|달보다멀)/),
    tip('같은 시각에 본 태양의 위치를 비교해 보세요.'),
    tip('달이 뜨는 시각과 저녁에 보일지를 이어서 적어 보세요.',/달.{0,10}(늦게뜨|늦어|늦게떠)/));
  guide(5,21,
    tip('증발량, 공기 중 수증기, 구름의 양을 차례로 연결해 보세요.',/증발.{0,5}(늘|증가|활발)|수증기.{0,5}(증가|많아)/),
    tip('바다에 떠 있던 얼음이 녹는 경우를 설명해 보세요.',null,/해수면|바닷물|바다의?높이|수면/),
    tip('땅 위의 얼음이 녹은 물은 어디로 가나요?',null,/해수면|바닷물|바다의?높이|수면/));
  guide(5,22,
    tip('어룡이 살던 곳을 단서로 옛 환경을 설명해 보세요.',null,/어룡|화석/),
    tip('어룡이 묻혀서 지층에 남기까지를 순서대로 써 보세요.'),
    tip('지층이 올라온 뒤 화석이 밖으로 보이게 된 까닭은 무엇일까요?',/지층.{0,5}(융기|솟아오|올라)/));
  guide(5,23,
    tip('두 글자의 크기와 좌우 방향을 각각 그림과 비교해 보세요.'),
    tip('가까운 ‘과’의 크기와 방향을 물에서 본 모습과 비교해 보세요.',/과(?:는|가|글자|자가).{0,5}더크/),
    tip('먼 ‘학’의 좌우 방향과 크기 변화를 함께 적어 보세요.',/학(?:은|이|글자).{0,5}더작/));
  guide(5,44,
    tip('먹이 관계를 보고 어떤 생태계를 골랐는지 밝혀 주세요.'),
    tip('먹이 하나가 사라졌을 때 무엇으로 대신할 수 있나요?',/먹이.{0,7}(복잡|다양|여러)/),
    tip('토끼 수가 늘자 풀이 어떻게 되었는지 적어 보세요.'),
    tip('포식자 수의 변화가 다시 토끼에게 미친 영향을 적어 보세요.',/(포식자|천적).{0,4}(늘|많아|증가)/),
    tip('풀의 양이 회복되면 전체 생태계는 어떻게 될까요?',/풀.{0,6}(다시늘|회복)/));
  guide(5,45,
    tip('촛불이 꺼진 뒤 공기의 온도와 압력 변화를 이어 보세요.',/공기.{0,6}(식어|식으|식고|차가워)/,all(/부피|수축/,/압력|기압/)),
    tip('컵 속 공기의 온도 차를 키울 조건 두 가지를 비교해 보세요.'));
  guide(5,46,
    tip('물과 소금의 무게를 더한 값에 단위 g을 붙여 보세요.',/(?<!\d)110(?=$|이다|입니다)/,null,/110(?:kg|mg|ml|l)/,
      /(?:^|(?<=(?:무게|질량|정답|답)[은는이가:]))(?:100g|10g)(?=이다|입니다|이고|이에요|$)/),
    tip('소금을 녹인 뒤 부피가 얼마나 달라지는지 설명해 보세요.'),
    tip('맛을 보지 않고 구별하는 세 가지 방법에서 각각 무엇을 관찰하나요?'));
  guide(5,47,
    tip('코로 숨을 쉴 때 먼지를 거르는 부분을 짚어 보세요.',/코털.{0,6}(거르|걸러)/,/코털|점액/),
    tip('호흡기관이 산소를 얻는 과정을 설명해 보세요.'),
    tip('산소가 줄어들면 온몸에서 에너지를 내는 일은 어떻게 되나요?',/산소.{0,6}부족/,/에너지|힘을내/));
  guide(6,20,
    tip('선택한 도구 열 가지가 실제 분리 과정에 쓰이는지 확인하세요.'),
    tip('자석과 체로 무엇을 분리했는지 각각 써 보세요.'),
    tip('물에 뜨는 알갱이와 가라앉는 알갱이를 구별해 보세요.'),
    tip('거른 뒤 소금물에서 소금까지 얻는 과정을 덧붙여 보세요.'));
  guide(6,21,
    tip('안쪽 유리가 차가워지면 공기 중 수증기가 어떻게 되나요?',null,/차가|온도.{0,5}낮|수증기/),
    tip('이중창의 열 이동과 물방울 수를 연결해 보세요.',null,/열|온도|단열/),
    tip('여름에 단일창으로 열이 들어올 때 실내 온도가 어떻게 되나요?',null,/열|전도/),
    tip('이중창이 실내를 오래 시원하게 하는 까닭은 무엇인가요?',null,/열|전도|단열/));
  guide(6,22,
    tip('제빵 소다의 성질과 김치의 신맛이 줄어드는 까닭을 이어 써 보세요.',/소다.{0,5}(염기성|알칼리성)/),
    tip('기름때가 잘 닦이는 까닭을 소다의 성질로 설명해 보세요.',/기름때.{0,6}(제거|잘닦|떨어)/,null,
      /소다[가는]?(?:강한|약한)?산성(?:이[다라어]|을띠)|산성인제빵소다/));
  guide(6,23,
    tip('잎과 흙에서 물이 수증기로 바뀌는 과정을 각각 적어 보세요.',/흙.{0,4}증발/,/흙|토양/),
    tip('물방울이 어디로 돌아가 다시 흡수되는지 이어 보세요.',/수증기.{0,9}(물방울|응결)/),
    tip('호흡에서 나온 기체를 빛이 있을 때 어디에 쓰나요?',/호흡.{0,6}이산화탄소.{0,5}(배출|내보)/,/광합성/),
    tip('광합성으로 생긴 기체를 어느 과정에 다시 쓰나요?',/광합성.{0,7}산소.{0,5}(생기|만들|배출)/));
  guide(6,44,
    tip('지면 온도 곡선의 꼭대기에서 가로축까지 내려가 시간을 읽어 보세요.',null,null,/(?:기온|공기온도).{0,14}(?:15시|오후3시)|(?:15시|오후3시).{0,10}(?:기온|공기온도)/,
      /(?:오후(?:세|3)|15)시(?:반|\d+분)|^(?:3시|세시)(?=이다|입니다|$)/),
    tip('햇빛이 가장 강한 때와 땅이 가장 뜨거운 때가 다른 까닭은 무엇인가요?',/땅.{0,5}(천천히|늦게)데워/),
    tip('오후 바람이 불어오는 쪽과 공기의 온도를 함께 써 보세요.',/바다에서.{0,6}(육지|땅)로/));
  guide(6,45,
    tip('벽의 단열재가 줄이는 열 이동 방식을 밝혀 주세요.',null,/전도/),
    tip('유리 사이 공기층이 줄이는 열 이동 방식 두 가지를 써 보세요.',null,all(/전도/,/대류/)),
    tip('다섯 가지 에너지원에 각각의 쓰임을 짝지어 보세요.'));
  guide(6,46,
    tip('출발부터 2분까지와 그 뒤 5분까지 A와 B를 비교해 보세요.',/처음2분.{0,8}(함께|같|나란)/),
    tip('A가 멈춰 있던 구간과 다시 달린 구간의 시각을 적어 보세요.',/5~11분.{0,6}(쉬|멈|정지)/),
    tip('B의 그래프 기울기는 출발부터 어떻게 변했나요?'),
    tip('A의 남은 거리를 3분으로 나누고 m/분 단위를 붙이세요.',/a.{0,8}600m(?!\/).{0,7}(?:3분|÷3)/,null,null,
      /a(?:의(?:최소)?속력)?[은는:]?-?\d+(?:\.\d+)?m?(?=이고|이다|입니다|,|b|$)/),
    tip('B의 남은 거리를 3분으로 나누고 m/분 단위를 붙이세요.',/b.{0,8}900m(?!\/).{0,7}(?:3분|÷3)/,null,null,
      /b(?:의(?:최소)?속력)?[은는:]?-?\d+(?:\.\d+)?m?(?=이고|이다|입니다|,|a|$)/));
  guide(6,47,
    tip('세 시간 뒤 두 천체가 움직여 보이는 방향을 함께 적어 보세요.',null,all(/달/,/페가수스|별자리|둘다|모두/)),
    tip('교재의 관찰 조건에서 네 달 뒤 같은 시각에 달이 보일까요?'),
    tip('네 달 뒤 같은 시각에 페가수스자리가 보일지 설명해 보세요.'));

  // Return end-exclusive offsets suitable for slice(), textareas and DOM Range.
  // Patterns often end mid-verb. Finish the Korean word, not the rest of the line.
  function evidenceRanges(piece,matches,conflict=false) {
    if(!matches?.length) return [];
    const {s,refs}=piece, ranges=[];
    let previous=-1;
    for(const [a,limit] of matches.slice().sort((x,y)=>x[0]-y[0])){
      let b=limit;
      if(!refs[a]||!refs[b-1]) continue;
      if(/[가-힣]/.test(s[b-1]) && !/[시분초]$/.test(s.slice(a,b))){
        const verb=/밀어$/.test(s.slice(a,b))?/^[내낼낸냈]/:/마주$/.test(s.slice(a,b))?/^[보본봅봤]/:null;
        if(verb?.test(s[b])) b++;
        while(b<limit+6 && /[가-힣]/.test(s[b]) && refs[b]?.[0]===refs[b-1]?.[1]) b++;
        const tail=s.slice(b,b+11);
        if(/극이$/.test(s.slice(a,b)) && tail.startsWith('하나씩')) b+=3;
        else if(!/[다요]$/.test(s.slice(a,b))){
          // Include a short final predicate (e.g. "두 배가 된다") if it ends
          // in this sentence. Do not extend through a label, number or comma.
          const ending=/^[가-힣]{1,7}[다요](?=$|[.!?。;])/.exec(tail);
          if(ending && (!conflict||ending[0].length<=4) && !(b<=piece.boundary&&b+ending[0].length>piece.boundary)) b+=ending[0].length;
        }
      }
      if(!refs[b-1]) continue;
      const start=refs[a][0], end=refs[b-1][1];
      const last=ranges[ranges.length-1];
      if(last&&(start<=last.end||(a-previous<=16 && start-last.end<=32 &&
        !(previous<=piece.boundary&&piece.boundary<=a) && !/[.!?。;,]/.test(s.slice(previous,a))))){
        last.end=Math.max(last.end,end);
      } else ranges.push({start,end});
      previous=Math.max(previous,b);
    }
    return ranges;
  }
  function uncertainRanges(part,r,desc) {
    for(const piece of part.fragments){
      const review=hits(piece.s,desc.review);
      if(review) return evidenceRanges(piece,review);
      const matched=hits(piece.s,r.need)||hits(piece.s,desc.part);
      if(!matched) continue;
      // Keep all offsets, including those after an allowed negative (e.g. 젖지 않는다).
      const visible=r.allow?piece.s.replace(r.allow,m=>' '.repeat(m.length)):piece.s;
      const neg=no.exec(visible);
      if(!neg) continue;
      const [a,b]=span(neg);
      const nearby=matched.filter(([from,to])=>from<=b+4&&to>=a-5);
      if(!nearby.length) continue;
      const suffix=visible.slice(0,a).match(/(?:하지|되지|지|할수|될수|수)$/);
      return evidenceRanges(piece,[...nearby,[a-(suffix?.[0].length||0),b]]);
    }
    return [];
  }

  window.writingGuide = (grade,id,text) => {
    const key = grade+'/'+id, rows=rubric.get(key), hints=prompts.get(key);
    if(!rows) return [];
    const parts=split(text);
    return rows.map((r,i)=>{
      const part=parts[r.label[1]], desc=hints?.[i], base=evaluate(r,part);
      const answer={...base,part:Number(r.label[1]),ranges:[],quote:'',tip:desc?.text||r.label,suggested:null,kind:'unclear'};
      if(r.why) return {...answer,kind:'manual'};
      if(!part.full) return {...answer,kind:'empty'};
      if(!desc) return answer;
      for(const [section,block] of part.sections.entries()){
        const conflict=hits(block.s,r.opposite)||hits(block.s,desc.conflict);
        if(conflict) {
          // A greedy pattern may have begun in a preceding correct sentence.
          // Prefer the precise contradictory sentence if it stands on its own.
          let ranges=evidenceRanges(block,conflict,true);
          if(typeof r.opposite!=='function'){
            for(const p of part.fragments){
              if(p.section!==section) continue;
              const local=hits(p.s,r.opposite)||hits(p.s,desc.conflict);
              if(local){ranges=evidenceRanges(p,local,true);break;}
            }
          }
          return {...answer,status:'check',kind:'conflict',proof:'다른 뜻이나 수치를 직접 확인하세요.',ranges};
        }
      }
      const safe=s=>!no.test(r.allow?s.replace(r.allow,' '):s);
      let evidence=part.fragments.find(x=>safe(x.s) && contains(x.s,r.need));
      // A student may state the poles first, then the force. Join only adjacent
      // sentences in the same answer part when they describe the same interaction.
      if(!evidence && key==='4/20' && i===0){
        const a=part.fragments;
        for(let j=1;j<a.length;j++){
          const left=a[j-1],right=a[j];
          if(left.section!==right.section||!samePole.test(left.s)||!repel.test(right.s)||!safe(left.s+right.s))continue;
          if(!/마주|향하|향해|서로|끼리|맞닿/.test(left.s)||!/(?:서로|따라서|그래서|때문|척력|로켓|두자석|두극)/.test(right.s))continue;
          if(/다른극|이극|사람|친구|손으로|손가락|바람|당기/.test(right.s))continue;
          evidence={s:left.s+right.s,display:left.display+'. '+right.display,
            refs:left.refs.concat(right.refs),boundary:left.s.length};break;
        }
      }
      const piece=evidence || (desc.part && part.fragments.find(x=>safe(x.s) && contains(x.s,desc.part)));
      if(!piece) return {...answer,ranges:uncertainRanges(part,r,desc)};
      const complete=hits(piece.s,desc.complete);
      const meets=!!evidence && (!desc.complete || !!complete);
      const proof=hits(piece.s,evidence?r.need:desc.part);
      if(piece.boundary) proof.push(...(hits(piece.s.slice(0,piece.boundary),desc.part)||[]));
      const ranges=evidenceRanges(piece,meets&&complete?proof.concat(complete):proof);
      return {...answer,...(meets?{status:'found',proof:'“'+piece.display+'”'}:{}),quote:piece.display.replace(/\s+/g,' '),
        ranges,suggested:meets?1:.5,kind:meets?'match':'partial'};
    });
  };
})();

