/* Interactive science laboratory. All artwork is drawn locally. */
(function () {
  'use strict';
  let serial = 0;
  const ink = '#123844', green = '#00846a', orange = '#ee843b', blue = '#368bc3';
  const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
  const mod = (n,m) => ((n%m)+m)%m;
  const cfg = {
    magnet: {label:'자석과 상대 물체 사이 거리', min:2,max:20,step:1,val:9,unit:' mm', sweep:true},
    light: {label:'광원에서 물체까지 거리', min:18,max:45,step:1,val:28,unit:' cm', sweep:true},
    sound: {label:'줄의 길이', min:20,max:100,step:1,val:55,unit:' cm', sweep:true},
    water: {label:'물의 온도', min:-20,max:120,step:1,val:25,unit:' °C', sweep:true},
    plant: {label:'빛의 세기', min:0,max:100,step:1,val:65,unit:'%', sweep:false},
    earth: {label:'태양의 높이 각도', min:15,max:75,step:1,val:40,unit:'°', sweep:true},
    electric: {label:'회로 연결', modes:['직렬','병렬'], val:0},
    mix: {label:'체 흔들기', min:0,max:100,step:1,val:65,unit:'%', sweep:false}
  };
  const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  const line = (x,y,X,Y,c=ink,w=2,extra='') => '<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" '+extra+'/>';
  const rect = (x,y,w,h,c,r=0,extra='') => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" '+extra+'/>';
  const circ = (x,y,r,c,extra='') => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" '+extra+'/>';
  const path = (d,c='none',s=ink,w=2,extra='') => '<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>';
  const txt = (x,y,s,c=ink,anchor='middle',size=19) => '<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="'+anchor+'" font-family="system-ui,sans-serif" font-weight="700" font-size="'+size+'">'+esc(s)+'</text>';
  const arrow = (x,y,X,Y,c=green,w=3) => {
    const a=Math.atan2(Y-y,X-x), z=8;
    return line(x,y,X,Y,c,w)+path('M '+(X-z*Math.cos(a-.5))+' '+(Y-z*Math.sin(a-.5))+' L '+X+' '+Y+' L '+(X-z*Math.cos(a+.5))+' '+(Y-z*Math.sin(a+.5)),'none',c,w);
  };
  const idref = (id,n) => 'url(#'+id+'-'+n+')';
  function defs(id) {
    const g=(name,stops,rad=false)=> '<'+(rad?'radialGradient':'linearGradient')+' id="'+id+'-'+name+'" '+(rad?'cx="38%" cy="30%" r="72%"':'x1="0%" y1="0%" x2="85%" y2="100%"')+'>'+stops.map(p=>'<stop offset="'+p[0]+'" stop-color="'+p[1]+'" stop-opacity="'+(p[2]===undefined?1:p[2])+'"/>').join('')+'</'+(rad?'radialGradient':'linearGradient')+'>';
    return '<defs>'+
      g('metal',[['0%','#f5ffff'],['25%','#a9c4c6'],['47%','#effbfa'],['65%','#718e94'],['100%','#c6d9d8']])+
      g('glass',[['0%','#faffff',.85],['35%','#c8f2ed',.4],['75%','#7cc9ca',.24],['100%','#e6ffff',.75]])+
      g('water',[['0%','#b6f4fa'],['38%','#60c7e8'],['100%','#2689bc']])+
      g('red',[['0%','#ffad83'],['36%','#ed674d'],['100%','#b93d37']])+
      g('blue',[['0%','#a4d9f0'],['45%','#4b96c8'],['100%','#28619d']])+
      g('gold',[['0%','#fff4ba'],['38%','#fbc855'],['100%','#e18b31']])+
      g('leaf',[['0%','#a8df91'],['40%','#48a76b'],['100%','#087455']])+
      g('ball',[['0%','#ffffff'],['32%','#a9e1e4'],['100%','#288391']],true)+
      g('glow',[['0%','#fff7a3',.95],['40%','#ffcb54',.5],['100%','#ffbd47',0]],true)+
      '<pattern id="'+id+'-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M 24 0 H 0 V 24" fill="none" stroke="#96c5b8" stroke-opacity=".22" stroke-width="1"/></pattern>'+
      '</defs>';
  }
  function backdrop(id) {
    return rect(0,0,640,360,'#f3faf6')+rect(0,0,640,360,idref(id,'grid'))+
      path('M 0 291 Q 320 278 640 291 V 360 H 0 Z','#dcefe7','none')+
      line(0,292,640,292,'#afcfc3',2);
  }
  function magnet(id,v,t,opposed) {
    const f=(v-2)/18, cx=254+10*v, y=181, pull=(1-f)*.8+.2;
    let s='';
    for(let k=0;k<3;k++){
      const h=42+k*25;
      s+=path('M 221 '+(y-13)+' C '+(259+k*14)+' '+(y-h)+' '+(181-k*12)+' '+(y-h-42)+' 108 '+(y-16),'none','#58a99b',1.5,'stroke-dasharray="5 5" opacity=".65"');
      s+=path('M 221 '+(y+13)+' C '+(259+k*14)+' '+(y+h)+' '+(181-k*12)+' '+(y+h+42)+' 108 '+(y+16),'none','#58a99b',1.5,'stroke-dasharray="5 5" opacity=".65"');
    }
    s+='<ellipse cx="167" cy="268" rx="91" ry="9" fill="#789e93" opacity=".18"/>';
    s+=rect(72,151,162,58,idref(id,'metal'),9)+rect(75,148,78,55,idref(id,'blue'),7)+rect(151,148,80,55,idref(id,'red'),7);
    s+=line(85,155,218,155,'#fff',2,'opacity=".5"')+txt(112,184,'S','#fff','middle',24)+txt(190,184,'N','#fff','middle',24);
    if(opposed){
      const x=cx-23;
      s+=rect(x,148,80,55,idref(id,'red'),7)+rect(x+79,148,80,55,idref(id,'blue'),7);
      s+=txt(x+40,184,'N','#fff','middle',24)+txt(x+119,184,'S','#fff','middle',24);
      s+=arrow(x+22,230,x+48+68*pull,230,orange,3+2*pull);
      s+=txt(151,128,'막대자석')+txt(x+78,128,'다른 자석')+line(231,264,x,264,'#6a8c85',2)+txt((231+x)/2,286,v+' mm',green);
      return [s,'같은 극끼리는 서로 밀어내. 가까울수록 밀어내는 힘이 커져.'];
    }
    s+='<g transform="translate('+cx+' '+y+') rotate('+(-12+24*f)+')">'+
       path('M -17 -22 L 12 -22 Q 27 -22 27 -7 V 9 Q 27 22 12 22 H -13 Q -23 22 -23 11 V -7 Q -23 -16 -13 -16 H 9 Q 17 -16 17 -7 V 8 Q 17 15 10 15 H -8 Q -15 15 -15 8 V -5 Q -15 -9 -9 -9 H 7','none','#526c71',7)+
       path('M -17 -22 L 12 -22 Q 27 -22 27 -7 V 9 Q 27 22 12 22 H -13 Q -23 22 -23 11 V -7 Q -23 -16 -13 -16 H 9','none','#d8e9e7',2)+'</g>';
    s+=arrow(cx-28,231,cx-28-22-62*pull,231,orange,3+2*pull);
    s+=line(231,264,cx-23,264,'#6a8c85',1.5)+line(231,257,231,270,'#6a8c85',1.5)+line(cx-23,257,cx-23,270,'#6a8c85',1.5);
    s+=txt((231+cx-23)/2,286,v+' mm',green)+txt(151,128,'막대자석')+txt(cx,130,'철 클립');
    return [s, f<.32?'가까울수록 끌어당기는 힘이 커져.':f>.7?'멀어지면 끌어당기는 힘이 약해져.':'자석과의 거리에 따라 클립이 움직이는 모습을 관찰하세요.'];
  }
  function light(id,v,t) {
    const x=395, src=x-7*v, wall=550, cy=172, h=34, H=h*(wall-src)/(x-src);
    let s=rect(538,49,34,241,idref(id,'metal'),5)+rect(540,52,25,235,'#f8ffff',3)+
      path('M '+src+' '+cy+' L '+wall+' '+(cy-H)+' L '+wall+' '+(cy+H)+' Z','#ffe39c','none',0,'opacity=".43"');
    s+=rect(541,cy-H,23,H*2,'#506a76',2,'opacity=".83"');
    s+=line(src,cy,540,cy-H,'#ef9b39',2)+line(src,cy,540,cy+H,'#ef9b39',2);
    s+='<g transform="translate('+(src-78)+' 0)">'+rect(53,145,22,53,idref(id,'metal'),5)+path('M 75 151 L 93 160 V 184 L 75 193 Z',idref(id,'gold'),'#b77b34',2)+'</g>';
    s+=circ(src,172,8,idref(id,'glow'))+circ(src,172,4,'#fff5a8');
    s+=circ(x,cy,h,idref(id,'blue'))+line(x,cy+h,x,280,'#547478',5)+rect(x-22,278,44,9,idref(id,'metal'),4);
    s+=line(src,260,x,260,'#79968d',1.5)+txt((src+x)/2,251,v+' cm',green);
    s+=txt(src,129,'광원')+txt(x,119,'물체')+txt(551,37,'스크린')+txt(477,315,'그림자 높이',ink);
    return [s,'광원과 물체가 가까워질수록 스크린의 그림자가 커져.'];
  }
  function sound(id,v,t) {
    const x=104+4.2*v, y=172, amp=22, cycles=1.1+2.7*20/v;
    let d='';
    for(let i=0;i<=70;i++){
      const u=i/70, yy=y+amp*Math.sin(Math.PI*u)*Math.sin(t*cycles*2*Math.PI);
      d+=(i?' L ':'M ')+(104+(x-104)*u)+' '+yy;
    }
    let s=rect(76,212,453,44,idref(id,'metal'),9)+rect(82,214,441,25,'#84a5a3',6);
    [104,x].forEach(xx=>{s+=rect(xx-10,151,20,67,idref(id,'metal'),5)+circ(xx,172,9,'#52757c')+circ(xx-2,169,3,'#d9e8e6');});
    s+=line(104,172,x,172,'#8baba4',1,'stroke-dasharray="4 4"')+path(d,'none','#d88635',4);
    s+=line(104,116,x,116,green,2)+line(104,108,104,124,green,2)+line(x,108,x,124,green,2)+txt((104+x)/2,101,v+' cm',green);
    for(let i=0;i<18;i++)s+=line(91+i*24,244,91+i*24,250,'#577a7b',1);
    s+=txt(320,300,v<50?'짧은 줄 · 높은 소리':'긴 줄 · 낮은 소리');
    return [s,'같은 힘으로 팽팽히 당긴 줄은 짧을수록 더 빠르게 떨려.'];
  }
  function water(id,v,t) {
    const phase=v<0?0:v<100?1:2, color=idref(id,'water');
    let s=path('M 175 77 L 175 253 Q 175 272 194 272 H 370 Q 389 272 389 253 L 389 77',idref(id,'glass'),'#6f9d9e',3);
    if(phase===1)s+=path('M 179 165 Q 224 159 276 166 T 385 165 L 385 252 Q 385 268 366 268 H 196 Q 179 268 179 251 Z',color,'none');
    for(let i=0;i<24;i++){
      let x,y;
      if(phase===0){x=209+(i%6)*28;y=249-Math.floor(i/6)*27;}
      else if(phase===1){x=195+(i%6)*32+5*Math.sin(t*2+i*2);y=248-Math.floor(i/6)*25+5*Math.cos(t*2+i);}
      else {x=194+mod(i*53+12*Math.sin(t*1.4+i),177);y=96+mod(i*37+t*(9+i%4*3),151);}
      s+=circ(x,y,phase===0?10:7,idref(id,'ball'),'stroke="#3e9db5" stroke-width="1"');
    }
    s+=path('M 181 91 V 244','none','#fff',3,'opacity=".85"')+line(175,77,389,77,'#78a7a6',3);
    s+=rect(437,81,23,170,idref(id,'glass'),11,'stroke="#6e9999" stroke-width="2"')+
       rect(445,91+(120-v)/140*145,7,Math.max(3,(v+20)/140*145), '#e96d49',4)+circ(448,251,14,'#e96d49')+
       circ(448,251,8,'#fca17c');
    for(let i=0;i<=7;i++)s+=line(461,91+i*20,469+(i%2?0:6),91+i*20,'#668385',1.5);
    s+=txt(282,54,['고체','액체','기체'][phase],green)+txt(503,178,v+' °C',ink);
    return [s,['얼음에서는 물 분자들이 규칙적으로 모여 있어.','물에서는 분자들이 가까이 있으면서 움직여.','수증기에서는 분자들이 멀리 떨어져 움직여.'][phase]];
  }
  function plant(id,v,t) {
    let s=rect(0,285,640,75,'#dcece3');
    s+=path('M 243 226 L 265 290 Q 319 310 373 290 L 395 226 Z',idref(id,'red'),'#a65a42',2)+
      '<ellipse cx="319" cy="226" rx="76" ry="15" fill="#946b4a" stroke="#b66849" stroke-width="5"/>'+
      path('M 319 234 Q 312 250 290 265 M 318 235 Q 337 249 353 272 M 319 235 L 317 280','none','#f2cb91',3);
    s+=path('M 319 232 Q 309 163 320 79','none','#267e56',12)+path('M 317 230 Q 308 160 319 82','none','#9dd58a',3);
    const leaves=[[314,170,-1],[317,145,1],[317,118,-1],[319,93,1]];
    leaves.forEach(([x,y,d])=>{
      const xx=x+d*77;
      s+=path('M '+x+' '+y+' Q '+(x+d*29)+' '+(y-45)+' '+xx+' '+(y-31)+' Q '+(x+d*56)+' '+(y+8)+' '+x+' '+y+' Z',idref(id,'leaf'),'#277953',2);
      s+=path('M '+x+' '+y+' Q '+(x+d*35)+' '+(y-20)+' '+xx+' '+(y-31),'none','#d1edaa',2);
    });
    for(let i=0;i<7;i++){
      const y=227-mod(t*(18+v*.55)+i*22,142), x=316+2*Math.sin(y/18);
      s+=circ(x,y,3.5,'#64d9f0','stroke="#1689a5" stroke-width="1"');
    }
    s+=circ(125,81,26,idref(id,'gold'));
    for(let i=0;i<8;i++){const a=i*Math.PI/4;s+=line(125+34*Math.cos(a),81+34*Math.sin(a),125+43*Math.cos(a),81+43*Math.sin(a),'#e9a343',3);}
    s+=arrow(350,193,350,146,blue,3)+txt(447,172,'물의 이동',blue)+txt(127,139,'빛',ink);
    return [s,'뿌리에서 흡수한 물은 줄기를 지나 잎으로 이동해.'];
  }
  function earth(id,v,t) {
    const rad=v*Math.PI/180, base=250, floor=272, h=85, L=h/Math.tan(rad), end=base+L;
    const sx=base-115*Math.cos(rad), sy=floor-h-115*Math.sin(rad);
    let s=rect(33,267,574,17,'#aec9a4',4)+path('M '+base+' '+floor+' L '+end+' '+floor+' L '+(end+16)+' '+(floor+6)+' L '+base+' '+(floor+6)+' Z','#57757a','none',0,'opacity=".72"');
    s+=line(base,floor,base,floor-h,'#637b7e',10)+line(base-2,floor-2,base-2,floor-h,'#d3e6e0',3);
    const sunx=sx, suny=sy;
    s+=circ(sunx,suny,25,idref(id,'gold'));
    for(let i=0;i<8;i++){const a=i*Math.PI/4;s+=line(sunx+32*Math.cos(a),suny+32*Math.sin(a),sunx+41*Math.cos(a),suny+41*Math.sin(a),'#e9a343',3);}
    s+=line(base-75*Math.cos(rad),floor-h-75*Math.sin(rad),base,floor-h,'#e8a347',2,'stroke-dasharray="5 5"');
    s+=path('M '+(base-30)+' '+floor+' A 30 30 0 0 1 '+(base-30*Math.cos(rad))+' '+(floor-30*Math.sin(rad)),'none',orange,2);
    s+=txt(base-48,251,v+'°',orange)+txt((base+end)/2,306,'그림자',ink)+txt(458,84,'태양이 높을수록',green)+txt(458,105,'그림자는 짧아져',green);
    return [s,'막대의 높이가 같으면 태양이 높을수록 그림자가 짧아져.'];
  }
  function along(points,u) {
    const lens=[];let total=0;
    for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];const l=Math.hypot(b[0]-a[0],b[1]-a[1]);lens.push(l);total+=l;}
    let d=mod(u,1)*total;
    for(let i=0;i<lens.length;i++){if(d<=lens[i]){const a=points[i],b=points[i+1],q=d/lens[i];return [a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q];}d-=lens[i];}
    return points[0];
  }
  function bulb(id,x,y,bright) {
    let s=circ(x,y-8,bright?48:36,idref(id,'glow'),'opacity="'+(bright?1:.6)+'"');
    s+=path('M '+(x-11)+' '+(y+16)+' Q '+(x-12)+' '+(y+7)+' '+(x-22)+' '+(y-2)+' A 25 25 0 1 1 '+(x+22)+' '+(y-2)+' Q '+(x+12)+' '+(y+7)+' '+(x+11)+' '+(y+16)+' Z',idref(id,'glass'),'#77a5a3',2);
    s+=path('M '+(x-18)+' '+(y-9)+' Q '+(x-17)+' '+(y-23)+' '+(x-6)+' '+(y-27),'none','#fff',3,'opacity=".9"');
    s+=path('M '+(x-10)+' '+(y+35)+' L '+(x-7)+' '+(y+3)+' L '+(x-10)+' '+(y-9)+' L '+(x-6)+' '+(y-13)+' L '+(x-2)+' '+(y-8)+' L '+(x+2)+' '+(y-13)+' L '+(x+6)+' '+(y-8)+' L '+(x+10)+' '+(y-12)+' L '+(x+7)+' '+(y+3)+' L '+(x+10)+' '+(y+35),'none',bright?'#eea326':'#967144',2.3);
    s+=rect(x-12,y+15,24,16,idref(id,'metal'),4);
    for(let k=0;k<3;k++)s+=line(x-9,y+19+k*4,x+9,y+19+k*4,'#688489',1.2);
    s+=circ(x-10,y+35,3,'#b67848')+circ(x+10,y+35,3,'#b67848');
    return s;
  }
  function electric(id,mode,t) {
    const parallel=mode===1;
    const wires=parallel?[
      [[116,245],[90,245],[90,95],[230,95],[230,165],[260,165]],
      [[280,165],[310,165],[310,220],[520,220],[520,245],[180,245]],
      [[90,95],[385,95],[385,165],[415,165]],
      [[435,165],[465,165],[465,220]]
    ]:[
      [[116,245],[90,245],[90,95],[220,95],[220,165],[260,165]],
      [[280,165],[385,165],[415,165]],
      [[435,165],[520,165],[520,245],[180,245]]
    ];
    const route1=[[116,245],[90,245],[90,95],[230,95],[230,165],[260,165],[270,132],[280,165],[310,165],[310,220],[520,220],[520,245],[180,245]];
    const route2=[[116,245],[90,245],[90,95],[385,95],[385,165],[415,165],[425,132],[435,165],[465,165],[465,220],[520,220],[520,245],[180,245]];
    const series=[[116,245],[90,245],[90,95],[220,95],[220,165],[260,165],[270,132],[280,165],[415,165],[425,132],[435,165],[520,165],[520,245],[180,245]];
    let s='';
    wires.forEach(p=>{
      const d=p.map((a,i)=>(i?'L ':'M ')+a[0]+' '+a[1]).join(' ');
      s+=path(d,'none','#986349',6)+path(d,'none','#e2a36d',2);
    });
    (parallel?[route1,route2]:[series]).forEach(p=>{
      for(let i=0;i<13;i++){const q=along(p,t*.09+i/13);s+=circ(q[0],q[1],3.5,'#ffbd49','stroke="#bd7431" stroke-width="1"');}
    });
    s+=bulb(id,270,130,parallel)+bulb(id,425,130,parallel);
    s+=rect(116,227,64,34,idref(id,'blue'),5)+rect(116,227,16,34,idref(id,'gold'),3)+rect(177,235,8,18,idref(id,'metal'),2)+txt(125,250,'+','#fff','middle',15)+txt(163,250,'−','#fff','middle',16);
    if(parallel)[[90,95],[310,220],[465,220]].forEach(p=>{s+=circ(p[0],p[1],4,orange);});
    s+=txt(320,51,parallel?'병렬 연결':'직렬 연결',green)+txt(320,304,parallel?'각 전구에 전지의 전압이 걸려':'두 전구가 한 길에 연결돼');
    return [s,parallel?'병렬에서는 각 전구에 전지의 전압이 그대로 걸려.':'직렬에서는 두 전구를 지나는 전류가 같아.'];
  }
  function mix(id,v,t) {
    const shake=Math.sin(t*6)*v/100*12, x=155+shake;
    let s=rect(175,269,310,16,idref(id,'metal'),6)+path('M 188 227 L 206 266 H 450 L 467 227',idref(id,'glass'),'#6d9893',2);
    for(let i=0;i<13;i++)s+=line(198+i*20,232,210+i*18,260,'#8cb7ac',1);
    s+='<g transform="translate('+shake+' 0)">'+path('M 155 121 L 176 217 Q 322 240 468 217 L 488 121 Z',idref(id,'glass'),'#72a09b',3)+
      '<ellipse cx="321" cy="121" rx="167" ry="15" fill="#d4ece4" stroke="#729e94" stroke-width="3"/>';
    for(let i=0;i<15;i++){
      const xx=186+(i%8)*38+Math.sin(t*2+i)*v/100*3, yy=145+Math.floor(i/8)*38;
      s+=circ(xx,yy,10,idref(id,'gold'),'stroke="#b47d36" stroke-width="1.5"');
    }
    for(let i=0;i<25;i++){const xx=181+(i*43)%280, yy=151+mod(i*13,66);s+=circ(xx,yy,3,idref(id,'ball'));}
    s+=path('M 155 121 L 176 217 Q 322 240 468 217 L 488 121','none','#72a09b',3)+'</g>';
    for(let i=0;i<17;i++){const xx=195+(i*41)%257, yy=229+mod(t*(15+v*.35)+i*11,54);s+=circ(xx,yy,2.7,idref(id,'ball'));}
    s+=txt(322,86,'체에 남는 큰 알갱이',green)+txt(323,310,'아래로 빠진 작은 알갱이',blue);
    return [s,'체의 구멍보다 작은 알갱이만 아래로 빠져나가.'];
  }

  Object.assign(cfg,{
    force:{label:'물체의 무게',min:0,max:5,step:.5,val:2,unit:' N',sweep:true},
    habitat:{label:'관찰할 동물',modes:['물가의 오리','땅속의 두더지'],val:0},
    geology:{label:'물의 흐르는 빠르기',min:1,max:5,step:1,val:3,unit:' 단계',sweep:true},
    heat:{label:'가열한 시간',min:0,max:60,step:1,val:28,unit:' 초',sweep:true},
    speed:{label:'이동 시간',min:0,max:8,step:1,val:4,unit:' 초',sweep:true},
    moon:{label:'하루 동안의 위치',min:0,max:100,step:1,val:30,unit:'%',sweep:true},
    solution:{label:'물을 저은 시간',min:0,max:60,step:1,val:25,unit:' 초',sweep:true},
    air:{label:'공기 부피 줄이기',min:0,max:60,step:1,val:25,unit:'%',sweep:true}
  });
  function shade(id,x,y,rx,ry){
    return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="#537e72" opacity=".17"/>';
  }
  function force(id,v,t){
    const top=93, end=top+v*20, cy=end+25;
    let s=shade(id,305,312,105,9)+rect(233,39,112,238,idref(id,'glass'),17,'stroke="#789a97" stroke-width="3"')+
      rect(251,49,48,207,'#eaf7ee',8)+rect(305,49,27,207,'#e5f1ec',5)+
      path('M 289 39 V 25 Q 289 11 305 11 Q 321 11 321 25 V 39','none','#68868a',6);
    for(let i=0;i<=10;i++){
      const y=top+i*10;
      s+=line(305,y,305+(i%2?9:17),y,'#436d70',1.8);
      if(i%2===0)s+=txt(338,y+5,String(i/2),'#3e6264','middle',15);
    }
    let d='M 276 48 L 276 '+top;
    const coils=10, len=end-top;
    for(let i=0;i<=coils*2;i++){
      const x=i%2?288:263, y=top+len*i/(coils*2);
      d+=' L '+x+' '+y;
    }
    d+=' L 276 '+end;
    s+=path(d,'none','#647d83',4)+path(d,'none','#d4e3df',1,'transform="translate(-1 -1)"');
    s+=line(276,end,276,cy+6,'#d88a36',4)+path('M 276 '+(cy+6)+' v 10 q 0 14 -11 14 q -10 0 -10 -9','none','#667f84',4);
    s+=rect(238,end-3,13,7,idref(id,'red'),3)+line(251,end,262,end,orange,2);
    s+=path('M 248 '+(cy+32)+' L 299 '+(cy+32)+' L 306 '+Math.min(307,cy+57)+' Q 278 '+Math.min(318,cy+69)+' 241 '+Math.min(307,cy+57)+' Z',idref(id,'blue'),'#407a9a',2);
    s+=txt(373,72,'눈금',ink)+txt(393,end-11,v.toFixed(1).replace('.0','')+' N',green)+
      arrow(420,end,351,end,orange,3)+txt(116,151,'늘어난 용수철',green)+line(182,147,253,Math.min(end,155),green,1.5);
    return [s,'무게가 클수록 용수철이 더 늘어나고 가리키는 눈금이 커져.'];
  }
  function habitat(id,mode,t){
    const duck=mode===0, wave=Math.sin(t*1.7)*3;
    let s=rect(0,0,640,360,duck?'#e2f5f0':'#f4e9d7');
    if(duck){
      s+=path('M 0 217 Q 150 200 290 220 T 640 213 V 360 H 0 Z',idref(id,'water'),'none');
      for(let i=0;i<9;i++)s+=path('M '+(18+i*73)+' '+(237+i%3*27)+' q 18 -5 37 0','none','#d3faff',2,'opacity=".8"');
      s+='<g transform="translate(0 '+wave+')">'+
        path('M 173 184 Q 224 166 286 179 Q 340 175 376 154 Q 396 146 405 162 Q 389 219 304 226 Q 220 233 173 199 Z',idref(id,'gold'),'#a77d42',2)+
        path('M 183 190 L 151 174 Q 164 205 199 208 Z',idref(id,'gold'),'#a77d42',2)+
        path('M 240 186 Q 276 174 325 191 Q 301 213 247 210 Z','#d39c54','#a57842',2)+
        path('M 360 170 Q 365 149 365 133 Q 363 106 387 103 Q 416 103 420 129 Q 422 150 401 166 L 391 186 Z',idref(id,'leaf'),'#387d5b',2)+
        path('M 416 131 L 450 137 L 419 147 Z',idref(id,'gold'),'#b17b34',2)+circ(398,124,4,ink)+circ(399,123,1.3,'#fff')+
        path('M 278 221 L 270 248 L 247 255 L 261 244 L 248 241 L 269 236 L 279 221 Z',idref(id,'gold'),'#bd823a',2)+'</g>';
      s+=circ(467,253,43,'#eaf9f2','stroke="#78a79e" stroke-width="2"')+
        path('M 449 230 L 465 246 L 489 256 L 474 258 L 482 270 L 465 263 L 455 275 L 455 253 Z',idref(id,'gold'),'#b27d37',2)+
        txt(468,313,'물갈퀴',green)+txt(124,75,'물가',green);
      return [s,'오리의 발가락 사이 물갈퀴는 물을 밀어 앞으로 나아가는 데 도움이 돼.'];
    }
    s+=rect(0,111,640,249,'#d6a77b')+rect(0,118,640,28,'#987251');
    for(let i=0;i<38;i++)s+=circ(13+mod(i*83,615),151+mod(i*47,192),2+i%3,'#b3825e','opacity=".7"');
    s+=path('M 45 229 Q 117 178 212 205 T 389 206 Q 470 215 523 190','none','#765740',47,'opacity=".55"');
    s+='<g transform="translate('+wave+' 0)">'+path('M 166 211 Q 192 173 251 169 Q 313 168 356 198 L 404 217 Q 369 236 323 245 Q 233 261 173 237 Z',idref(id,'metal'),'#687e7f',2)+
      path('M 355 193 Q 381 197 407 216 L 432 222 L 400 228 Q 376 233 350 239 Z','#b5a19b','#806e69',2)+
      circ(364,209,2,ink)+path('M 216 229 Q 192 247 175 258 L 190 265 L 211 256 L 234 250 Z',idref(id,'gold'),'#a68155',2)+
      path('M 288 231 Q 309 250 334 253 L 356 244 L 336 230 L 308 222 Z',idref(id,'gold'),'#a68155',2)+
      path('M 331 250 L 351 260 M 338 246 L 360 254 M 347 240 L 365 247','none','#f8dfad',3)+'</g>';
    s+=txt(98,77,'땅속',green)+line(370,259,430,283,'#775b43',2)+txt(486,304,'넓은 앞발',green);
    return [s,'두더지의 넓고 튼튼한 앞발은 흙을 파서 굴을 만드는 데 도움이 돼.'];
  }
  function geology(id,v,t){
    let s=path('M 0 129 Q 90 94 176 133 T 350 128 T 530 136 L 640 116 V 360 H 0 Z','#cda478','#a48060',2);
    s+=path('M 0 204 Q 90 172 187 219 T 363 215 T 537 223 L 640 201','none','#b78b62',12)+
      path('M 0 258 Q 90 230 187 272 T 363 265 T 537 274 L 640 252','none','#e8c69a',14);
    const cut=8+v*5;
    s+=path('M 0 88 Q 87 89 148 111 Q 199 143 244 133 Q 333 119 392 142 Q 466 162 525 124 Q 580 97 640 94 L 640 '+(145+cut)+' Q 568 '+(145+cut)+' 510 '+(155+cut)+' Q 424 '+(192+cut)+' 365 '+(174+cut)+' Q 290 '+(158+cut)+' 239 '+(165+cut)+' Q 193 '+(174+cut)+' 145 '+(142+cut)+' Q 70 115 0 117 Z',idref(id,'water'),'#449bad',2);
    s+=path('M 0 88 Q 87 89 148 111 Q 199 143 244 133 Q 333 119 392 142 Q 466 162 525 124 Q 580 97 640 94','none','#b5f0f4',3);
    for(let i=0;i<16;i++){
      const x=mod(i*43+t*(12+v*10),640), xs=[0,145,240,365,510,640], tops=[88,111,133,132,140,94], bottoms=[117,142+cut,165+cut,174+cut,155+cut,145+cut];
      let j=0;while(j<4 && x>xs[j+1])j++;
      const u=(x-xs[j])/(xs[j+1]-xs[j]), upper=tops[j]+u*(tops[j+1]-tops[j]), lower=bottoms[j]+u*(bottoms[j+1]-bottoms[j]);
      const y=upper+(lower-upper)*(.25+.22*(i%3));
      s+=circ(x,y,2+i%3,'#a47b51','opacity=".85"');
    }
    s+=arrow(56,65,112+v*17,65,blue,3)+txt(80,48,'흐르는 물',blue)+
      arrow(257,193,257,165,orange,2)+txt(258,215,'깎이는 곳',ink)+
      txt(504,300,'흙과 모래의 층','#795637');
    for(let i=0;i<12;i++)s+=circ(467+(i*17)%85,184+Math.floor(i/4)*6,3,'#9f774c');
    s+=txt(507,214,'쌓이는 곳',ink);
    return [s,'흐르는 물은 땅을 깎고 흙과 모래를 옮기며, 흐름이 느려지면 쌓이기도 해.'];
  }
  function heat(id,v,t){
    const mix=(a,b,p)=>'rgb('+a.map((n,i)=>Math.round(n+(b[i]-n)*p)).join(',')+')';
    let s=shade(id,324,289,243,12);
    const rows=[[119,'금속',1],[228,'나무',.28]];
    rows.forEach(([y,name,k])=>{
      s+=path('M 80 '+(y+10)+' Q 65 '+(y-4)+' 78 '+(y-25)+' Q 82 '+(y-36)+' 89 '+(y-46)+' Q 88 '+(y-25)+' 102 '+(y-17)+' Q 116 '+(y-4)+' 101 '+(y+10)+' Z',idref(id,'gold'),'#df8a38',2);
      s+=rect(107,y-17,427,34,'#c9dcd5',7);
      for(let i=0;i<40;i++){
        const d=i/39, hot=clamp((v/60)*k*1.45-d*.86,0,1);
        s+=rect(110+i*10.5,y-13,11,26,mix([143,199,203],[244,113,47],hot),1);
      }
      s+=line(115,y-13,527,y-13,'#fff',2,'opacity=".55"')+txt(570,y+6,name,ink);
    });
    s+=txt(320,56,'열이 이동하는 방향',green)+arrow(218,74,418,74,green,3)+txt(320,294,'빨강은 더 따뜻한 부분',orange);
    return [s,'같은 시간 동안 가열하면 금속에서 열이 나무보다 빠르게 전달돼.'];
  }
  function speed(id,v,t,sel,part){
    const x0=111, scale=8.8, x1=x0+4*v*scale, x2=x0+6*v*scale;
    let s=rect(82,86,503,174,'#e7f2eb',12);
    [124,210].forEach((y,i)=>{
      s+=rect(99,y-23,469,46,i?'#f6e8cf':'#d0eae2',8)+line(110,y+21,557,y+21,'#91aea2',1);
    });
    for(let m=0;m<=50;m+=5){
      const x=x0+m*scale;s+=line(x,246,x,253,'#66847a',1.5)+txt(x,270,String(m),'#43665a','middle',13);
    }
    if(part===3){
      s+=rect(131,94,330,146,'#e3c09c',4)+txt(150,85,'입구')+txt(452,85,'다리 끝');
      for(let y of [101,187])s+=line(131,y+21,461,y+21,'#b78d65',2);
    }
    function runner(x,y,col){
      return rect(x-20,y-15,40,25,col,6)+circ(x-12,y+11,6,ink)+circ(x+12,y+11,6,ink);
    }
    s+=runner(x1,121,green)+runner(x2,207,orange)+txt(52,122,'A',green)+txt(52,208,'B',orange)+
      txt(320,54,'A는 1초에 4 m · B는 1초에 6 m',ink)+txt(320,304,'이동 거리 (m)',green);
    return [s,part===3?'주황색 수레의 뒤쪽까지 다리 끝을 지나야 완전히 건넌 거야.':'같은 시간에 더 멀리 이동한 B의 속력이 더 커.'];
  }
  function moon(id,v,t){
    const a=v/100*Math.PI, x=320-223*Math.cos(a), y=223-152*Math.sin(a);
    let s=path('M 97 223 A 223 152 0 0 1 543 223','none','#8cb6b0',2,'stroke-dasharray="6 6"')+
      path('M 0 223 Q 320 209 640 223 V 360 H 0 Z','#dcefe3','none');
    for(let j=0;j<3;j++){
      const q=clamp(a+(j-1)*.21,0,Math.PI), xx=320-(200-j*33)*Math.cos(q), yy=223-(132-j*17)*Math.sin(q);
      s+=circ(xx,yy,3+j,'#80a8d0');
    }
    s+=circ(x,y,22,idref(id,'gold'),'stroke="#d89b3b" stroke-width="2"')+
      circ(x-6,y-7,6,'#fff1b4','opacity=".8"')+txt(69,248,'동쪽',green)+txt(569,248,'서쪽',green)+
      arrow(259,43,381,43,green,3)+txt(320,29,'겉보기 운동',green);
    s+=circ(320,293,37,idref(id,'blue'),'stroke="#4c8fa9" stroke-width="2"');
    s+=path('M 299 267 Q 312 260 318 272 L 309 283 L 299 284 L 294 276 Z M 330 284 L 349 282 L 350 296 L 335 310 L 323 307 L 329 299 Z',idref(id,'leaf'),'#458d68',1);
    s+=path('M 279 292 A 41 41 0 0 1 360 292','none',orange,2.5)+arrow(350,272,360,292,orange,2.5)+
      txt(218,299,'지구 자전',ink)+txt(424,299,'서 → 동',orange);
    return [s,'지구가 서쪽에서 동쪽으로 자전해서 천체는 동쪽에서 서쪽으로 움직이는 것처럼 보여.'];
  }
  function solution(id,v,t){
    const p=v/60, n=Math.round(p*32), cube=1-p*.88;
    let s=shade(id,313,297,157,10)+path('M 157 71 L 157 264 Q 157 286 181 286 H 417 Q 441 286 441 264 L 441 71',idref(id,'glass'),'#779e9c',3)+
      path('M 161 133 Q 226 125 299 134 T 437 133 V 264 Q 437 281 416 281 H 182 Q 161 281 161 264 Z',idref(id,'water'),'none',0,'opacity=".68"');
    for(let i=0;i<32;i++){
      const x=176+mod(i*61+Math.sin(t*2+i)*5,249), y=145+mod(i*37+Math.cos(t*2+i)*4,128);
      if(i<n)s+=circ(x,y,3.2,'#fff0c9','stroke="#c99850" stroke-width="1"');
    }
    const w=44*cube, h=36*cube, x=291-w/2, y=267-h;
    if(v<60)s+=path('M '+x+' '+y+' l '+(w*.22)+' '+(-h*.22)+' h '+w+' l '+(-w*.22)+' '+(h*.22)+' Z','#ffffff','#c7bd9e',1.4)+
      rect(x,y,w,h,'#f5efd9',2,'stroke="#bcb193" stroke-width="1.5"');
    if(v>0){const spin=Math.sin(t*2)*12;s+=path('M '+(360+spin)+' 83 L '+(340+spin)+' 191','none','#a0b6b9',6)+path('M '+(340+spin)+' 187 q -12 8 -6 21 q 7 8 15 -3 q 8 -12 -9 -18 Z',idref(id,'metal'),'#789398',1.5);}
    s+=path('M 164 82 V 250','none','#fff',3,'opacity=".8"')+line(157,71,441,71,'#85a9a4',3)+
      txt(302,53,'물과 설탕',green)+txt(503,159,'녹은 설탕',ink)+line(451,161,418,169,ink,1.5);
    return [s,'설탕이 물에 녹으면 보이지 않아도 물 전체에 고르게 섞여 있어.'];
  }
  function air(id,v,t){
    const piston=151+3.65*v, right=521, top=124, bottom=226;
    let s=shade(id,313,278,240,10)+rect(102,top,440,102,idref(id,'glass'),12,'stroke="#749a99" stroke-width="3"')+
      rect(piston+10,top+5,right-piston-10,92,'#d9f0e9',4,'opacity=".65"')+
      rect(36,162,piston-36,22,idref(id,'metal'),5)+rect(piston-10,top+4,21,94,idref(id,'metal'),4)+
      rect(29,144,15,58,idref(id,'blue'),5)+rect(521,144,20,63,idref(id,'metal'),4)+rect(540,164,28,20,idref(id,'gold'),4)+
      rect(565,156,12,36,idref(id,'red'),4);
    for(let i=0;i<28;i++){
      const ux=mod(i*.6180339+t*(.11+(i%4)*.013),2), uy=mod(i*.4142135+t*(.15+(i%3)*.02),2);
      const x=piston+17+(right-piston-23)*(ux<1?ux:2-ux), y=top+12+78*(uy<1?uy:2-uy);
      s+=circ(x,y,4.2,idref(id,'ball'),'stroke="#29899a" stroke-width=".8"');
    }
    s+=line(piston+12,109,right,109,green,2)+line(piston+12,103,piston+12,115,green,2)+line(right,103,right,115,green,2)+
      txt((piston+12+right)/2,94,'공기가 있는 공간',green)+arrow(53,246,127,246,orange,3)+txt(81,270,'누르는 힘',orange)+
      txt(320,312,'공기 알갱이 수는 그대로',ink);
    return [s,'막힌 주사기를 누르면 공기 알갱이 수는 그대로지만 차지하는 부피가 줄어들어.'];
  }


  Object.assign(cfg,{
    cactus:{label:'식물이 사는 곳',modes:['사막','연못'],val:0},
    cycle:{label:'배추흰나비의 한살이',min:0,max:3,step:1,val:1,unit:'',sweep:true,format:v=>['알','애벌레','번데기','어른벌레'][v]},
    material:{label:'물체를 만드는 재료',modes:['유리','고무','금속'],val:0},
    tide:{label:'하루 동안 물 높이',min:0,max:100,step:1,val:30,unit:'%',sweep:true},
    wash:{label:'손과 물건의 접촉',min:0,max:3,step:1,val:1,unit:'',sweep:true,format:v=>['처음','손잡이','다른 손','손 씻기'][v]},
    micro:{label:'관찰할 생물',modes:['버섯과 균류','원생생물','세균'],val:0},
    foodweb:{label:'메뚜기 수',min:0,max:100,step:1,val:65,unit:'%',sweep:true},
    climate:{label:'최근 30년의 마지막 해',min:30,max:60,step:1,val:45,unit:'년',sweep:true},
    rock:{label:'비교할 지층',modes:['아래층','화산재층','위층'],val:1},
    body:{label:'운동하는 정도',min:0,max:100,step:1,val:50,unit:'%',sweep:true},
    weather:{label:'바닷가의 시각',modes:['낮','밤'],val:0},
    energy:{label:'전등을 켠 시간',min:0,max:5,step:1,val:2,unit:' 시간',sweep:true},
    acid:{label:'용액의 산성·염기성',modes:['산성','중성','염기성'],val:0},
    rotation:{label:'관찰하는 기간',modes:['하루','일 년'],val:0}
  });
  function cactus(id,mode,t){
    let s=shade(id,320,300,230,10);
    if(mode===0){
      s+=circ(100,73,27,idref(id,'gold'))+path('M0 235 Q120 200 230 228 T 440 218 T 640 225 V360H0Z','#e9ca8c','none');
      s+=path('M267 259 V111 Q267 82 291 82 Q315 82 315 111 V259Z',idref(id,'leaf'),'#347c58',2)+
        path('M269 174 Q231 176 230 145 V126 Q230 109 218 109 Q205 109 205 127 V154 Q205 193 268 201Z',idref(id,'leaf'),'#347c58',2)+
        path('M313 142 Q346 148 347 121 V105 Q347 91 359 91 Q372 91 372 108 V129 Q372 170 313 169Z',idref(id,'leaf'),'#347c58',2);
      for(let i=0;i<7;i++){
        const x=274+i*6;s+=path('M '+x+' 102 Q '+(x-3)+' 175 '+x+' 251','none','#b4d889',1,'opacity=".65"');
      }
      for(let i=0;i<13;i++){const y=103+i*11;s+=line(265,y,257,y-4,'#657c50',1.5)+line(315,y,323,y-4,'#657c50',1.5);}
      s+=path('M339 103 Q389 88 420 109','none',green,2)+txt(469,111,'가시로 된 잎',green)+
        line(317,201,420,208,green,2)+txt(496,216,'물 저장 줄기',green);
      return [s,'많은 선인장은 두꺼운 줄기에 물을 저장하고 가시처럼 작은 잎으로 물 손실을 줄여.'];
    }
    s+=path('M0 200 Q120 193 235 202 T 450 198 T 640 201 V360H0Z',idref(id,'water'),'none');
    s+=path('M293 213 Q285 257 269 290 M306 213 Q310 265 328 302 M316 216 Q339 255 350 288','none','#5e806a',3);
    [[278,169,-1],[314,159,1],[298,130,-1]].forEach(([x,y,d])=>{
      s+=path('M '+x+' '+(y+40)+' Q '+(x-16*d)+' '+y+' '+(x+48*d)+' '+(y-25)+' Q '+(x+34*d)+' '+(y+20)+' '+x+' '+(y+40)+'Z',idref(id,'leaf'),'#38805f',2);
    });
    s+=path('M255 217 Q253 165 280 158 Q298 184 298 215Z M302 215 Q309 166 333 168 Q353 185 347 215Z',idref(id,'leaf'),'#39845f',2);
    for(let i=0;i<8;i++)s+=circ(265+(i%4)*8,184+Math.floor(i/4)*12,3,'#ddf4d4','opacity=".85"');
    s+=line(289,192,417,148,green,2)+txt(481,145,'공기 든 잎자루',green)+txt(113,179,'수면',blue);
    return [s,'부레옥잠의 부푼 잎자루에는 공기가 든 빈 곳이 많아 물에 뜨는 데 도움이 돼.'];
  }
  function cycle(id,v,t){
    const names=['알','애벌레','번데기','어른벌레'];
    let s=path('M120 180 Q173 84 287 160 Q208 241 120 180Z',idref(id,'leaf'),'#34865c',2)+
      path('M121 180 Q201 167 281 160','none','#d4e7a0',2);
    if(v===0){for(let i=0;i<7;i++)s+= '<ellipse cx="'+(181+i%4*16)+'" cy="'+(156+Math.floor(i/4)*16)+'" rx="5" ry="9" fill="'+idref(id,'gold')+'" stroke="#b28c47" stroke-width="1"/>';}
    if(v===1){for(let i=0;i<8;i++)s+=circ(168+i*13,162+Math.sin(i*.8+t*1.3)*4,12,idref(id,'gold'),'stroke="#3b8158" stroke-width="1.5"');s+=circ(263,161,2,ink);}
    if(v===2){s+=line(235,110,230,145,'#71885d',3)+path('M230 140 Q255 148 248 180 Q243 208 227 224 Q209 195 214 165 Q216 146 230 140Z',idref(id,'leaf'),'#39825a',2)+path('M217 165 Q231 174 247 160 M219 184 Q232 190 244 179','none','#c7dd88',2);}
    if(v===3){
      s+='<g transform="translate(220 165) rotate('+Math.sin(t*3)*3+')">'+
        path('M0 0 Q-55 -74 -68 -29 Q-71 1 -10 14 Q-64 8 -53 36 Q-28 58 0 12 M0 0 Q55 -74 68 -29 Q71 1 10 14 Q64 8 53 36 Q28 58 0 12','#fff4ca','#947a53',2)+
        path('M-63 -28 Q-48 -17 -43 -5 M63 -28 Q48 -17 43 -5','none','#59695a',5)+
        '<ellipse cx="0" cy="5" rx="5" ry="23" fill="#53685c"/>'+line(-2,-15,-12,-25,ink,2)+line(2,-15,12,-25,ink,2)+'</g>';
    }
    for(let i=0;i<4;i++){
      const x=76+i*163;s+=circ(x,287,14,i===v?green:'#cfdfd6')+txt(x,293,String(i+1),i===v?'#fff':ink,'middle',15)+txt(x,321,names[i],i===v?green:ink);
      if(i<3)s+=arrow(x+22,287,x+138,287,'#9bb9ac',2);
    }
    s+=txt(449,140,'배추흰나비',green);
    return [s,['알에서 애벌레가 나와 자라.','애벌레는 자란 뒤 번데기가 돼.','번데기 안에서 몸이 바뀌어 어른벌레가 나와.','어른벌레가 알을 낳으면 한살이가 이어져.'][v]];
  }
  function material(id,mode,t){
    const names=['유리','고무','금속'], fills=[idref(id,'glass'),'#536a73',idref(id,'metal')], f=fills[mode];
    let s=shade(id,316,298,230,10)+rect(77,84,145,145,idref(id,'metal'),5)+rect(86,93,127,127,f,3)+
      line(150,96,150,218,'#78918b',4)+line(88,156,212,156,'#78918b',4);
    if(mode===0)s+=path('M96 135 L128 102 M163 140 L195 107','none','#fff',4,'opacity=".8"');
    s+=path('M300 116 L311 220 Q350 234 389 220 L400 116Z',f,'#6d8a89',2)+
      '<ellipse cx="350" cy="116" rx="50" ry="10" fill="'+(mode===0?'#dff5eb':f)+'" stroke="#6d8a89" stroke-width="2"/>'+
      path('M479 105 Q497 93 510 110 L522 205 Q512 219 498 212Z',f,'#6d8a89',2);
    for(let i=0;i<6;i++)if(mode===1)s+=line(490+i*2,121+i*13,512+i,118+i*13,'#87989b',2);
    s+=txt(149,262,'창문',ink)+txt(350,262,'컵',ink)+txt(508,262,'손잡이',ink)+txt(320,52,names[mode]+'로 만든 물체',green);
    return [s,['유리는 빛이 잘 통하고 창문이나 컵을 만들 수 있어.','고무는 잘 미끄러지지 않아 손잡이에 쓸 수 있어.','금속은 단단하고 빛나며 여러 물체를 만드는 재료야.'][mode]];
  }
  function tide(id,v,t){
    const h=245-1.25*v, wave=Math.sin(t*2)*2;
    let s=path('M0 255 Q180 230 337 217 Q477 201 640 173 V360H0Z','#dfc392','#ad916a',2)+
      path('M207 246 L232 171 L266 146 L310 160 L338 223 L323 253Z',idref(id,'metal'),'#708184',2)+
      path('M400 232 L425 192 L456 201 L471 229Z','#a6aeaa','#6f8382',2);
    s+=path('M0 '+h+' Q160 '+(h+wave)+' 310 '+h+' T640 '+h+' V360H0Z',idref(id,'water'),'#479bb4',2,'opacity=".82"');
    for(let i=0;i<8;i++){let x=15+80*i;s+=path('M'+x+' '+(h+15+i%2*13)+' q 15 -5 30 0','none','#bdeef3',2);}
    [170,210,250].forEach(y=>{s+=line(334,y,354,y,'#f9f7df',2);});
    s+=line(361,168,361,260,'#71827d',2)+txt(424,163,'높이 표시',ink)+txt(112,86,v>55?'높은 물때':'낮은 물때',green);
    return [s,v>55?'물이 높아지면 같은 갯바위가 더 많이 잠겨.':'물이 낮아지면 갯바위와 갯벌이 더 많이 드러나.'];
  }
  function wash(id,v,t){
    const names=['처음','문손잡이','다른 손','씻은 손'];
    let s='';
    function hand(x,y,col){
      return '<g transform="translate('+x+' '+y+')">'+path('M-23 32 L-33 8 Q-35 -1 -28 -3 Q-23 -4 -17 8 L-16 -25 Q-14 -34 -8 -29 L-7 -8 L-5 -33 Q-3 -41 3 -35 L6 -9 L9 -31 Q12 -37 17 -29 L18 -4 L23 -18 Q28 -24 31 -17 L29 13 Q27 31 16 40 L16 51 H-18Z',idref(id,'gold'),'#b88b54',1.8)+
        (col?Array.from({length:7},(_,i)=>circ(-13+i%4*9,8+Math.floor(i/4)*10,2.8,'#f2f16c')).join(''):'')+'</g>';
    }
    s+=hand(95,171,v>=0)+rect(214,121,77,117,idref(id,'metal'),9)+rect(226,140,58,12,'#748b8a',5)+
      (v>=1&&v<3?Array.from({length:6},(_,i)=>circ(231+i%3*16,145+Math.floor(i/3)*5,2.4,'#e6e959')).join(''):'')+
      hand(390,171,v===2)+hand(545,171,false);
    if(v===3){s+=path('M497 100 Q529 82 555 100 V119','none','#688e94',8)+path('M555 119 Q545 135 555 148 M568 119 Q559 139 570 151','none','#59bde0',3);}
    [95,252,390,545].forEach((x,i)=>{s+=txt(x,257,names[i],i<=v?green:ink);if(i<3)s+=arrow(x+39,277,x+111,277,i<v?orange:'#aac3b6',2);});
    return [s,v===3?'손을 씻으면 손에 묻은 표시가 줄어드는 것으로 나타냈어.':'손이나 물건이 차례로 닿으면 표시가 다음 곳으로 옮겨 갈 수 있어.'];
  }
  function micro(id,mode,t){
    let s=circ(320,170,134,idref(id,'metal'))+circ(320,170,125,'#e1f4ec','stroke="#76a598" stroke-width="2"');
    if(mode===0){
      for(let i=0;i<12;i++){let x=235+i%4*47,y=204+Math.floor(i/4)*12;s+=line(x,y,x+10,y-12,'#b1956a',2);}
      [[270,171,1],[327,135,1.15],[371,182,.82]].forEach(([x,y,k])=>{
        s+='<g transform="translate('+x+' '+y+') scale('+k+')">'+rect(-6,0,12,44,'#f1ddb0',5)+path('M-34 0 Q-23 -35 0 -39 Q26 -35 34 0 Q0 12 -34 0Z',idref(id,'gold'),'#9e7747',2)+'</g>';
      });
    }else if(mode===1){
      for(let i=0;i<5;i++){
        const x=258+i%3*64+Math.sin(t+i)*3,y=119+Math.floor(i/3)*88;
        s+='<g transform="translate('+x+' '+y+') rotate('+(-35+i*30)+')"><ellipse rx="22" ry="12" fill="'+idref(id,'ball')+'" stroke="#38948b" stroke-width="2"/>'+circ(3,0,4,'#8f84bb')+'</g>';
      }
    }else{
      for(let i=0;i<20;i++){
        const a=i*2.4,r=12+Math.sqrt(i/20)*90,x=320+r*Math.cos(a),y=170+r*Math.sin(a);
        s+='<g transform="translate('+x+' '+y+') rotate('+(i*37+Math.sin(t+i)*4)+')">'+rect(-10,-4,20,8,idref(id,'blue'),4)+line(-6,-2,4,-2,'#d5f5ff',1)+'</g>';
      }
    }
    s+=txt(320,326,['균류','원생생물','세균'][mode],green);
    return [s,['버섯과 곰팡이는 균류로 다른 생물이나 죽은 생물에서 양분을 얻어.','짚신벌레 같은 원생생물은 물속에서 살기도 해.','세균은 작지만 생김새와 살아가는 방법이 다양해.'][mode]];
  }
  function foodweb(id,v,t){
    const nodes=[[82,202,'풀','#52a06a'],[236,202,'메뚜기','#d29e42'],[390,152,'개구리','#69ad62'],[544,101,'뱀','#a08c62'],[237,80,'쥐','#b29677']];
    let s='';
    [[0,1],[1,2],[2,3],[0,4],[4,3]].forEach(([a,b])=>{
      const A=nodes[a],B=nodes[b],dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy);
      s+=arrow(A[0]+34*dx/l,A[1]+34*dy/l,B[0]-36*dx/l,B[1]-36*dy/l,a===1&&v<35?orange:green,3);
    });
    nodes.forEach(([x,y,n,c],i)=>{
      s+=circ(x,y,31,'#e3f0e4','stroke="'+c+'" stroke-width="2"');
      if(i===0){s+=path('M'+x+' '+(y+17)+' q -22 -15 -13 -30 q 15 8 13 30 q -2 -24 15 -35 q 6 20 -15 35Z',idref(id,'leaf'),'#47885e',1.5);}
      if(i===4){s+=path('M'+(x-18)+' '+(y+8)+' q -17 0 -17 -13 q 3 10 19 6','none','#957a65',2)+ '<ellipse cx="'+x+'" cy="'+(y+3)+'" rx="17" ry="11" fill="#a99177"/>'+circ(x+9,y-7,5,'#c4a88a')+circ(x+14,y,2,ink);}
      if(i===1&&v>0){s+=path('M'+(x-17)+' '+(y+4)+' q 15 -18 32 -2 l -10 9Z',idref(id,'gold'),'#9b7334',2)+path('M'+(x-1)+' '+(y+6)+' l -10 -13 l 18 13 l 5 11','none','#94733f',2);}
      if(i===2){s+=circ(x,y,15,idref(id,'leaf'))+circ(x-9,y-10,5,'#70b56e')+circ(x+9,y-10,5,'#70b56e');}
      if(i===3){s+=path('M'+(x-19)+' '+(y+10)+' q 35 5 20 -9 q -13 -13 7 -13 q 12 1 9 7','none','#887953',6);}
      s+=txt(x,y+52,i===1?n+' '+v+'%':n,i===1?orange:ink,'middle',16);
    });
    s+=txt(320,304,'화살표는 먹이에서 먹는 생물 쪽으로',green);
    return [s,v<35?'메뚜기가 줄면 개구리가 먹이를 구하기 어려워지고 뱀에도 영향이 이어질 수 있어.':'먹이에서 먹는 생물로 화살표를 따라가면 관계가 보여.'];
  }
  function climate(id,v,t){
    const X=i=>83+(i-1)*8.15,Y=n=>255-(n-17)*25;
    const temp=i=>18.1+i*.025+Math.sin(i*1.7)*.55+(i===v?-1.4:0);
    let s=rect(67,54,510,211,'#eaf5ee',8);
    for(let k=18;k<=24;k+=2){s+=line(81,Y(k),570,Y(k),'#b7d4c5',1)+txt(61,Y(k)+5,String(k),ink,'middle',14);}
    const left=X(v-29),right=X(v);
    s+=rect(left,60,right-left,199,'#a6d9c0',0,'opacity=".4"');
    let d='';for(let i=1;i<=v;i++)d+=(i===1?'M':'L')+X(i)+' '+Y(temp(i))+' ';
    s+=path(d,'none',blue,2);
    let avg=0;for(let i=v-29;i<=v;i++)avg+=temp(i)/30;
    s+=line(left,Y(avg),right,Y(avg),orange,3,'stroke-dasharray="7 4"')+circ(right,Y(temp(v)),5,blue)+
      txt(82,39,'여름 평균 기온 (°C)',ink,'start',16)+txt(320,292,'관측 연도 (가상 자료)',green)+
      txt(320,325,'주황선 · 최근 30년 평균',orange,'middle',17);
    return [s,'한 해의 기온보다 여러 해의 기록을 함께 비교해야 기후의 특징을 알 수 있어.'];
  }
  function rock(id,mode,t){
    let s=rect(49,57,220,220,'#e2c390',4)+rect(374,57,220,220,'#e2c390',4);
    [49,374].forEach((x,j)=>{
      s+=rect(x,57,220,67,'#d6b17a')+rect(x,124,220,30,'#929b9e')+rect(x,154,220,123,'#b98761');
      for(let i=0;i<28;i++){s+=circ(x+8+(i*37)%203,67+(i*19)%202,1.5,'#8f7358','opacity=".55"');}
      const hi=[200,124,57][mode];s+=rect(x,hi,220,mode===1?30:mode===0?77:67,'none',0,'stroke="#00846a" stroke-width="4"');
      const fx=x+100,fy=j?218:100;
      s+=path('M'+(fx-15)+' '+fy+' q 15 -20 30 0 q -15 19 -30 0 q 15 -14 20 0 q -9 7 -13 0','none','#765844',2.5);
    });
    s+=line(270,139,373,139,orange,3,'stroke-dasharray="6 4"')+txt(320,118,'같은 화산재',orange,'middle',16)+
      txt(159,307,'절벽 A',ink)+txt(484,307,'절벽 B',ink);
    return [s,'뒤집히지 않은 지층에서는 아래층이 먼저 쌓이고, 같은 화산재층은 두 절벽을 비교하는 기준이 돼.'];
  }
  function body(id,v,t){
    const beat=1+Math.sin(t*(3+v*.06))*(.035+v*.0006);
    let s=path('M257 72 Q237 98 237 143 L226 216 L254 239 L250 300 H387 L385 239 L411 216 L397 143 Q395 98 374 72Z','#e2eee4','#8da99c',2);
    s+=path('M313 86 V130 M313 118 L291 141 M313 118 L335 141','none','#789ba1',6)+
      path('M290 122 Q263 125 256 172 Q254 203 292 201 Q303 173 302 137Z M337 122 Q365 125 374 172 Q374 203 337 201 Q326 173 325 137Z',idref(id,'red'),'#b77769',2);
    s+='<g transform="translate(315 207) scale('+beat+')">'+path('M0 14 Q-30 -4 -18 -19 Q-8 -28 0 -15 Q11 -30 21 -18 Q34 -3 0 14Z',idref(id,'red'),'#b65148',2)+'</g>'+
      path('M297 203 Q273 228 253 260 M334 204 Q364 231 380 263','none','#dc684c',5)+
      path('M251 265 Q276 244 302 219 M382 266 Q358 241 333 219','none','#418bc1',4);
    for(let i=0;i<8;i++){
      const u=mod(t*(.15+v*.002)+i/8,1),side=i%2?1:-1;
      s+=circ(315+side*(18+u*48),213+u*56,3,'#f8b35b');
    }
    s+=txt(150,135,'폐',blue)+line(169,139,258,153,blue,2)+txt(473,208,'심장',orange)+line(448,211,342,207,orange,2)+
      txt(462,294,'혈액이 온몸으로',green,'middle',16);
    return [s,'운동하면 근육에 산소가 더 필요해져 호흡과 심장 박동이 빨라져.'];
  }
  function weather(id,mode,t){
    const day=mode===0, col=day?orange:blue;
    let s=rect(0,0,640,360,day?'#d7f2f1':'#25465e')+
      path('M0 235 Q120 227 302 239 L302 360H0Z',idref(id,'water'),'none')+
      path('M302 239 Q427 208 640 222 V360H302Z','#dec28f','none')+
      circ(86,59,24,day?idref(id,'gold'):'#e3eee6');
    s+=txt(115,310,'바다','#fff')+txt(482,310,'육지',ink);
    const route=day?[[125,218],[480,218],[480,91],[125,91],[125,218]]:[[480,218],[125,218],[125,91],[480,91],[480,218]];
    for(let i=1;i<route.length;i++){const a=route[i-1],b=route[i];s+=arrow(a[0],a[1],b[0],b[1],col,3);}
    for(let i=0;i<12;i++){const p=along(route,t*.12+i/12);s+=circ(p[0],p[1],4,day?'#f8b159':'#8be2fa');}
    s+=txt(320,48,day?'낮의 바닷바람':'밤의 육지바람',day?green:'#d3f4ff');
    return [s,day?'낮에는 육지가 빨리 데워져 바다에서 육지로 바람이 불어.':'밤에는 육지가 빨리 식어 육지에서 바다로 바람이 불 수 있어.'];
  }
  function energy(id,v,t){
    let s=shade(id,320,289,220,10);
    for(let i=0;i<3;i++){
      const x=181+i*139;
      if(v>0)s+=circ(x,140,53,idref(id,'glow'));
      s+=path('M'+(x-13)+' 168 Q'+(x-14)+' 157 '+(x-27)+' 145 Q'+(x-43)+' 117 '+x+' 100 Q'+(x+43)+' 117 '+(x+27)+' 145 Q'+(x+14)+' 157 '+(x+13)+' 168Z',idref(id,'glass'),'#719a99',2)+
        path('M'+(x-9)+' 165 l 2 -23 l 5 5 l 5 -5 l 6 23','none',v?'#d78a2b':'#70817f',2)+
        rect(x-14,168,28,23,idref(id,'metal'),5);
      for(let j=0;j<3;j++)s+=line(x-10,173+j*5,x+10,173+j*5,'#71898b',1);
      s+=txt(x,220,'10 W',ink,'middle',17);
    }
    s+=txt(320,61,'전등 3개',green)+txt(320,286,'10 W × 3 × '+v+' 시간 = '+(30*v)+' Wh',green,'middle',21);
    return [s,'전등 세 개의 전력과 켜 놓은 시간을 곱하면 사용한 전기 에너지를 구할 수 있어.'];
  }
  function acid(id,mode,t){
    let s='';
    const names=['산성','중성','염기성'], red=mode===2?'#5589cd':'#e66c62', bluec=mode===0?'#e66c62':'#5589cd';
    s+=path('M193 70 V253 Q193 272 211 272 H430 Q448 272 448 253 V70',idref(id,'glass'),'#729995',3)+
      path('M198 145 Q257 139 320 145 T443 145 V251 Q443 267 428 267 H213 Q198 267 198 252Z',idref(id,'water'),'none',0,'opacity=".7"');
    [[245,'#5589cd',bluec,'푸른 종이'],[367,'#e66c62',red,'붉은 종이']].forEach(([x,orig,end,n])=>{
      s+=rect(x-13,82,26,139,orig,3)+rect(x-13,148,26,73,end,3)+txt(x,246,n,ink,'middle',15);
    });
    s+=txt(320,47,names[mode]+' 용액',green);
    return [s,['산성 용액에서는 푸른 리트머스 종이가 붉게 변해.','중성 용액에서는 두 리트머스 종이 모두 원래 색을 유지해.','염기성 용액에서는 붉은 리트머스 종이가 푸르게 변해.'][mode]];
  }
  function rotation(id,mode,t){
    if(mode===0){
      const a=mod(t*.11,1)*Math.PI, x=320-224*Math.cos(a),y=230-143*Math.sin(a);
      let s=path('M96 230 A224 143 0 0 1 544 230','none','#7aa89b',2,'stroke-dasharray="6 5"')+
        path('M0 230 Q320 216 640 230 V360H0Z','#dcefe3','none')+
        circ(x,y,20,idref(id,'gold'))+txt(67,254,'동쪽',green)+txt(570,254,'서쪽',green)+
        arrow(257,55,383,55,green,3)+txt(320,38,'겉보기 운동',green)+
        circ(320,291,33,idref(id,'blue'))+path('M299 268 Q312 257 321 272 L310 282 L297 281Z M326 292 L347 282 L343 304 L329 311Z',idref(id,'leaf'),'#568964',1)+
        txt(421,301,'서 → 동',orange,'middle',17);
      return [s,'지구가 서쪽에서 동쪽으로 자전하므로 천체는 동쪽에서 서쪽으로 움직이는 것처럼 보여.'];
    }
    const a=mod(t*.055,1)*2*Math.PI,x=320+150*Math.cos(a),y=177+100*Math.sin(a);
    let s='<ellipse cx="320" cy="177" rx="150" ry="100" fill="none" stroke="#88ab9e" stroke-width="2" stroke-dasharray="6 5"/>'+
      circ(320,177,31,idref(id,'gold'))+circ(x,y,22,idref(id,'blue'))+circ(x-5,y-5,8,idref(id,'leaf'))+
      line(320,177,x,y,orange,2,'stroke-dasharray="5 4"')+txt(320,223,'태양',ink)+txt(320,324,'지구가 태양 주위를 공전',green);
    for(let i=0;i<8;i++){const q=i*Math.PI/4;s+=circ(320+265*Math.cos(q),177+145*Math.sin(q),3,'#9abbd3');}
    s+=arrow(x,y,x+(x-320)*.25,y+(y-177)*.25,green,2);
    return [s,'지구가 태양 주위를 공전하면 같은 시각에 바라보는 밤하늘의 방향이 계절마다 달라져.'];
  }


  Object.assign(cfg,{
    balance:{label:'시소 평형',fields:[
      {key:'lw',label:'왼쪽 무게',min:1,max:5,unit:' N'},
      {key:'ld',label:'왼쪽 거리',min:1,max:5,unit:' 칸'},
      {key:'rw',label:'오른쪽 무게',min:1,max:5,unit:' N'},
      {key:'rd',label:'오른쪽 거리',min:1,max:5,unit:' 칸'}
    ],val:{lw:3,ld:2,rw:2,rd:3},demo:true},
    phase:{label:'삭 이후 지난 날',min:2,max:15,step:1,val:5,unit:'일',loop:true,format:v=>v+'일'}
  });
  function balance(id,v,t){
    const left=v.lw*v.ld,right=v.rw*v.rd,diff=right-left,angle=clamp(diff*2.2,-16,16);
    let s=shade(id,320,304,172,10)+path('M320 204 L277 288 Q275 294 285 295 H355 Q365 294 363 288Z',idref(id,'gold'),'#a58045',2)+
      rect(260,291,120,11,idref(id,'metal'),5)+circ(320,208,12,idref(id,'metal'),'stroke="#69858a" stroke-width="2"');
    s+='<g transform="rotate('+angle+' 320 203)">'+
      rect(72,193,496,19,idref(id,'gold'),8)+line(82,196,558,196,'#fff0b5',2);
    for(let i=-5;i<=5;i++){
      const x=320+i*44;
      s+=line(x,197,x,208,'#946d3a',1.5);
      if(i!==0)s+=txt(x,228,String(Math.abs(i)),'#536e63','middle',14);
    }
    function load(x,w,col){
      const h=14+w*5,ww=20+w*3;
      return rect(x-ww/2,193-h,ww,h,idref(id,col),5,'stroke="#607b76" stroke-width="1.5"')+
        rect(x-ww*.25,188-h,ww*.5,5,idref(id,'metal'),2)+txt(x,187-h/2,w+' N','#fff','middle',14);
    }
    s+=load(320-v.ld*44,v.lw,'blue')+load(320+v.rd*44,v.rw,'red')+'</g>'+
      circ(320,203,6,'#607e84')+txt(160,59,'왼쪽 '+v.lw+' × '+v.ld+' = '+left,blue,'middle',19)+
      txt(480,59,'오른쪽 '+v.rw+' × '+v.rd+' = '+right,orange,'middle',19)+
      txt(320,326,diff===0?'수평으로 균형':diff<0?'왼쪽이 내려가':'오른쪽이 내려가',diff===0?green:orange);
    return [s,diff===0?'양쪽의 무게와 거리를 곱한 값이 같아서 시소가 수평이야.':
      diff<0?'왼쪽의 무게와 거리의 곱이 더 커서 왼쪽이 내려가.':'오른쪽의 무게와 거리의 곱이 더 커서 오른쪽이 내려가.'];
  }
  function phase(id,day,t){
    const a=day/15*Math.PI, r=84, cx=164,cy=166,rx=r*Math.abs(Math.cos(a)),X=466+94*Math.cos(a),Y=172-72*Math.sin(a);
    const lit=rx<.1?'M '+cx+' '+(cy-r)+' A '+r+' '+r+' 0 0 1 '+cx+' '+(cy+r)+' L '+cx+' '+(cy-r)+' Z':
      'M '+cx+' '+(cy-r)+' A '+r+' '+r+' 0 0 1 '+cx+' '+(cy+r)+' A '+rx+' '+r+' 0 0 '+(a<Math.PI/2?0:1)+' '+cx+' '+(cy-r)+' Z';
    const name=day<=6?'초승달':day<=8?'상현달':day<15?'상현 뒤의 달':'보름달';
    let s=rect(0,0,640,360,'#18344d')+rect(0,0,640,360,idref(id,'grid'));
    for(let i=0;i<34;i++)s+=circ(12+mod(i*97,614),12+mod(i*59,328),i%4===0?1.8:1,'#c9e0ea','opacity=".7"');
    s+='<defs><clipPath id="'+id+'-lit"><path d="'+lit+'"/></clipPath></defs>'+
      circ(cx,cy,r,'#344c60','stroke="#7796a5" stroke-width="2"')+
      path(lit,idref(id,'gold'),'#e7c67c',1.3);
    let craters='';
    [[-35,-31,11],[20,-43,8],[42,-12,15],[5,15,18],[39,37,10],[-32,39,8]].forEach(([dx,dy,rr])=>{
      craters+=circ(cx+dx,cy+dy,rr,'#b78d53','opacity=".28"')+path('M '+(cx+dx-rr*.7)+' '+(cy+dy)+' q 0 '+(-rr*.8)+' '+(rr*.9)+' '+(-rr*.8),'none','#fff3b5',1.5,'opacity=".7"');
    });
    s+='<g clip-path="url(#'+id+'-lit)">'+craters+'</g>'+txt(cx,54,'지구에서 보이는 달','#e4f5f0','middle',17)+
      txt(cx,279,name,'#ffe49b','middle',22)+
      '<ellipse cx="466" cy="172" rx="94" ry="72" fill="none" stroke="#7999a8" stroke-width="2" stroke-dasharray="5 5"/>'+
      circ(466,172,25,idref(id,'blue'),'stroke="#9bd4e7" stroke-width="1.5"')+
      path('M449 155 Q463 151 467 161 L457 169 L447 168Z M469 174 Q486 163 488 178 L477 191 L466 185Z',idref(id,'leaf'),'#76a46b',1)+
      circ(X,Y,12,'#40596a','stroke="#b4c3bf" stroke-width="1.2"')+
      path('M '+X+' '+(Y-12)+' A 12 12 0 0 1 '+X+' '+(Y+12)+' Z',idref(id,'gold'),'#e8c16e',1)+
      circ(610,172,19,idref(id,'gold'))+
      arrow(589,111,560,111,'#ffcf70',2)+arrow(589,231,560,231,'#ffcf70',2)+
      txt(466,218,'지구','#e4f5f0','middle',16)+txt(609,205,'태양','#ffe49b','middle',15)+
      txt(466,54,'달의 위치와 햇빛','#e4f5f0','middle',17)+txt(466,285,'위에서 본 모형','#a9c6cc','middle',15)+
      txt(320,332,'태양을 향한 반쪽은 언제나 밝아','#e4f5f0','middle',17);
    return [s,day<=6?'초승달은 오른쪽의 가느다란 부분이 밝아.':day<=8?'상현달은 오른쪽 반이 밝게 보여.':day<15?'보름달에 가까워질수록 밝게 보이는 부분이 넓어져.':'보름달은 지구에서 보는 면이 거의 모두 밝아.'];
  }

  const scenes={magnet,light,sound,water,plant,earth,electric,mix,force,habitat,geology,heat,speed,moon,solution,air,cactus,cycle,material,tide,wash,micro,foodweb,climate,rock,body,weather,energy,acid,rotation,balance,phase};
  window.runExperiment=function(container,type) {
    if(!container || !cfg[type]) return function(){};
    const c=cfg[type], id='ex-scene-'+(++serial), root=document.createElement('section');
    root.className='ex-lab';
    root.innerHTML='<div class="ex-stage"><svg class="ex-svg" viewBox="0 0 640 360" role="img" aria-label="실험 그림"></svg></div>'+
      '<div class="ex-controls"><button type="button" class="ex-play"></button><div class="ex-input">'+
      (c.fields?'<div class="ex-balance-fields" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px 12px">'+c.fields.map(f=>'<div><label class="ex-label" for="'+id+'-'+f.key+'">'+f.label+' <output class="ex-readout"></output></label><input class="ex-range ex-balance-range" id="'+id+'-'+f.key+'" data-ex-field="'+f.key+'" type="range" min="'+f.min+'" max="'+f.max+'" step="1"></div>').join('')+'</div>':c.modes?'<div class="ex-choice" role="group" aria-label="'+c.label+'">'+c.modes.map((m,i)=>'<button type="button" data-ex-mode="'+i+'">'+m+'</button>').join('')+'</div>':
      '<label class="ex-label" for="'+id+'-range">'+c.label+' <output class="ex-readout"></output></label><input class="ex-range" id="'+id+'-range" type="range" min="'+c.min+'" max="'+c.max+'" step="'+c.step+'">')+
      '</div></div><p class="ex-observe" aria-live="off"></p>';
    container.replaceChildren(root);
    if(c.fields){root.querySelector('.ex-controls').style.flexWrap='wrap';root.querySelector('.ex-input').style.flexBasis='100%';}
    const fields=[...root.querySelectorAll('[data-ex-field]')];
    const svg=root.querySelector('.ex-svg'), play=root.querySelector('.ex-play'), range=root.querySelector('.ex-range:not(.ex-balance-range)'),
      output=root.querySelector('.ex-readout'), observe=root.querySelector('.ex-observe'), modes=[...root.querySelectorAll('[data-ex-mode]')];
    const mq=window.matchMedia('(prefers-reduced-motion: reduce)');
    let value=c.fields?{...c.val}:c.val, running=!mq.matches, frame=0, last=0, time=0, drawAt=-1, disposed=false;
    let narratedPart=0,opposed=false;const markup=defs(id)+backdrop(id);
    function controls(){
      play.textContent=running?'Ⅱ 모형 멈춤':'▶ 모형 재생';
      play.setAttribute('aria-label',running?'실험 일시 정지':'실험 재생');
      if(range){range.value=value;const label=c.format?c.format(value):Number(value.toFixed(2))+c.unit;output.textContent=label;range.setAttribute('aria-valuetext',label);}
      modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===value)));
      fields.forEach(el=>{const f=c.fields.find(x=>x.key===el.dataset.exField);el.value=value[f.key];const label=value[f.key]+f.unit;el.previousElementSibling.querySelector('output').textContent=label;el.setAttribute('aria-valuetext',label);});
    }
    function draw(){
      const result=scenes[type](id,value,time,opposed,narratedPart);
      svg.innerHTML=markup+result[0];
      if(observe.textContent!==result[1])observe.textContent=result[1];
      svg.setAttribute('aria-label',result[1]);
    }
    function tick(ts){
      if(disposed)return;
      if(!running){last=0;return;}
      if(guided)applyCue(timeline());else{
      if(last)time+=Math.min(.05,(ts-last)/1000);
      last=ts;
      if(c.sweep){const span=c.max-c.min;value=clamp(Math.round((c.min+span*(.5-.5*Math.cos(time*.65+Math.acos(1-2*(c.val-c.min)/span))))/c.step)*c.step,c.min,c.max);}
      if(c.loop){value=c.min+Math.floor(mod(time*1.25+c.val-c.min,c.max-c.min+1));}
      if(c.demo){value.rd=1+Math.round(4*(.5-.5*Math.cos(time*.85+Math.PI/2)));}
      }
      if(ts-drawAt>32){draw();controls();drawAt=ts;}
      frame=requestAnimationFrame(tick);
    }
    function setRunning(on){
      if(disposed)return;
      running=on;cancelAnimationFrame(frame);last=0;controls();draw();
      if(running)frame=requestAnimationFrame(tick);
    }
    // Manual experiments stay untouched until the learner seeks or starts a new playback.
    let timeline=null,guided=false,manual=false,lastStep='';
    function applyCue(cue){
      const sample=labFrame(type,cue,mq.matches);
      value=sample.value;time=cue.time;opposed=sample.selected===1;narratedPart=cue.part;
    }
    function follow(cue,force,read){

      if(disposed)return;
      timeline=read;
      if(force)manual=false;
      if(manual)return;
      guided=true;
      const active=cue.playing&&!mq.matches;
      const step=cue.part+'-'+cue.line;
      if(force||active!==running||(!active&&(step!==lastStep||cue.ended))){
        applyCue(cue);setRunning(active);
      }
      lastStep=step;
    }
    function detach(){guided=false;manual=true;}
    function onPlay(){
      if(!running&&timeline&&timeline().playing&&!mq.matches){follow(timeline(),true,timeline);return;}
      detach();setRunning(!running)
    }
    function onRange(){detach();value=Number(range.value);setRunning(false);}
    function onMode(e){detach();value=Number(e.currentTarget.dataset.exMode);setRunning(false);}
    function onField(e){detach();value[e.currentTarget.dataset.exField]=Number(e.currentTarget.value);setRunning(false);}
    function onMotion(){if(guided)follow(timeline(),true,timeline);else if(mq.matches)setRunning(false);}
    play.addEventListener('click',onPlay);
    if(range)range.addEventListener('input',onRange);
    modes.forEach(b=>b.addEventListener('click',onMode));
    fields.forEach(el=>el.addEventListener('input',onField));
    if(mq.addEventListener)mq.addEventListener('change',onMotion);
    controls();draw();if(running)frame=requestAnimationFrame(tick);
    function end(){
      disposed=true;cancelAnimationFrame(frame);play.removeEventListener('click',onPlay);
      if(range)range.removeEventListener('input',onRange);
      modes.forEach(b=>b.removeEventListener('click',onMode));
      fields.forEach(el=>el.removeEventListener('input',onField));
      if(mq.removeEventListener)mq.removeEventListener('change',onMotion);
      root.remove();
    }
    end.follow=follow;return end;
  };
})();
