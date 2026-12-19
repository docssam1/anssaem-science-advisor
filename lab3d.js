/* Local, procedural 3D teaching models. Requires the global Three.js bundle. */
(function(){
  'use strict';
  const S={
    balance:['시소 평형','fields',[
      ['lw','왼쪽 무게',1,5,3,' N'],['ld','왼쪽 거리',1,5,2,' 칸'],
      ['rw','오른쪽 무게',1,5,2,' N'],['rd','오른쪽 거리',1,5,3,' 칸']]],
    habitat:['동물이 사는 곳','modes',['물가의 오리','땅속의 두더지']],
    cactus:['식물이 사는 곳','modes',['사막','연못']],
    cycle:['배추흰나비의 한살이','modes',['알','애벌레','번데기','어른벌레']],
    material:['물체의 재료','modes',['유리','고무','금속']],
    tide:['물 높이',0,100,30,' %'],
    sound:['줄의 길이',20,100,55,' cm'],
    wash:['접촉 순서','modes',['처음','손잡이','다른 손','손 씻기']],
    magnet:['자석과 상대 물체 사이 거리','dual',2,20,9,' mm',['철 클립 끌어당김','같은 극 밀어냄']],
    water:['물의 온도',-20,120,25,' °C'],
    geology:['물의 흐르는 빠르기',1,5,3,' 단계'],
    micro:['관찰할 생물','modes',['균류','원생생물','세균']],
    phase:['삭 이후 지난 날',2,15,5,'일'],
    foodweb:['메뚜기 수',0,100,65,' %'],
    air:['공기 부피 줄이기',0,60,25,' %'],
    climate:['최근 30년의 마지막 해',30,60,45,'년'],
    rock:['비교할 지층','modes',['아래층','화산재층','위층']],
    light:['광원에서 물체까지 거리',18,45,28,' cm'],
    solution:['물을 저은 시간',0,60,25,' 초'],
    body:['운동하는 정도',0,100,50,' %'],
    mix:['체로 거른 정도',0,100,65,' %'],
    heat:['가열한 시간',0,60,28,' 초'],
    weather:['바닷가의 시각','modes',['낮','밤']],
    energy:['전등을 켠 시간',0,5,2,' 시간'],
    acid:['용액의 성질','modes',['산성','중성','염기성']],
    speed:['이동 시간',0,8,4,' 초'],
    plant:['빛의 세기',0,100,65,' %'],
    rotation:['관찰하는 기간','modes',['하루','일 년']]
  };
  Object.keys(S).forEach(k=>{if(typeof S[k][1]==='number')S[k]=[S[k][0],'range',...S[k].slice(1)];});
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), mod=(x,n)=>((x%n)+n)%n;
  const TAU=Math.PI*2, esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  function seed(n){let x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);}
  function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
  function woodTexture(T){
    const c=canvas(512,256),g=c.getContext('2d');g.fillStyle='#c88c50';g.fillRect(0,0,512,256);
    for(let i=0;i<230;i++){
      let y=seed(i)*256;g.beginPath();g.moveTo(0,y);
      for(let x=0;x<=512;x+=12)g.lineTo(x,y+Math.sin(x*.018+i)*(.8+seed(i+2)*3)+Math.sin(x*.006+i)*4);
      g.strokeStyle=i%3?'rgba(112,64,32,.18)':'rgba(255,228,171,.38)';g.lineWidth=.5+seed(i+5)*1.4;g.stroke();
    }
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;return tex;
  }
  function envCube(T){
    const faces=[];
    for(let i=0;i<6;i++){
      const c=canvas(128,128),g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,128);
      gr.addColorStop(0,'#e9f8fa');gr.addColorStop(.46,'#98b5b8');gr.addColorStop(.56,'#647a78');gr.addColorStop(1,'#b3a78c');g.fillStyle=gr;g.fillRect(0,0,128,128);
      g.fillStyle='rgba(255,255,244,.94)';g.fillRect(12+i*3,10,24,54);g.fillStyle='rgba(239,254,255,.75)';g.fillRect(75,16+i*4,33,19);faces.push(c);
    }
    const cube=new T.CubeTexture(faces);cube.colorSpace=T.SRGBColorSpace;cube.needsUpdate=true;return cube;
  }
  function makeKit(T,root,camera,resources){
    const own=x=>{resources.add(x);return x;}, mats=new Map();
    const mat=(color,kind='plastic')=>{
      const k=color+'-'+kind;if(mats.has(k))return mats.get(k);
      const p={plastic:{roughness:.25,metalness:.03,clearcoat:.55,clearcoatRoughness:.23},
        metal:{roughness:.21,metalness:.86,clearcoat:.35},stone:{roughness:.83,metalness:.02},
        leaf:{roughness:.44,metalness:.01,clearcoat:.15,side:T.DoubleSide},
        glass:{roughness:.07,metalness:.12,clearcoat:1,transparent:true,opacity:.24,depthWrite:false,side:T.DoubleSide},
        water:{roughness:.1,metalness:.12,clearcoat:1,transparent:true,opacity:.55,depthWrite:false,side:T.DoubleSide},
        glow:{roughness:.3,emissive:color,emissiveIntensity:.75}}[kind]||{};
      const m=own(new T.MeshPhysicalMaterial({color,...p}));mats.set(k,m);return m;
    };
    const group=(parent=root)=>{const g=new T.Group();parent.add(g);return g;};
    const mesh=(geo,m,p=root)=>{own(geo);const o=new T.Mesh(geo,m);o.castShadow=!m.transparent;o.receiveShadow=true;p.add(o);return o;};
    const box=(p,x,y,z,a,b,c,m)=>{const o=mesh(new T.BoxGeometry(a,b,c),m,p);o.position.set(x,y,z);return o;};
    const round=(p,x,y,z,a,b,c,m,r=.08)=>{
      r=Math.min(r,a/3,b/3,c/3);const sh=new T.Shape(),w=a/2-r,h=b/2-r;
      sh.moveTo(-w,-h);sh.lineTo(w,-h);sh.lineTo(w,h);sh.lineTo(-w,h);sh.closePath();
      const geo=new T.ExtrudeGeometry(sh,{depth:c-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:3,steps:1});
      geo.translate(0,0,-c/2+r);const o=mesh(geo,m,p);o.position.set(x,y,z);return o;
    };
    const ball=(p,x,y,z,a,b,c,m)=>{
      const o=mesh(new T.SphereGeometry(1,28,20),m,p);o.scale.set(a,b,c);o.position.set(x,y,z);return o;
    };
    const cyl=(p,x,y,z,rt,rb,h,m,n=32)=>{const o=mesh(new T.CylinderGeometry(rt,rb,h,n),m,p);o.position.set(x,y,z);return o;};
    const tor=(p,x,y,z,r,t,m,horizontal=false)=>{
      const o=mesh(new T.TorusGeometry(r,t,12,48),m,p);o.position.set(x,y,z);if(horizontal)o.rotation.x=Math.PI/2;return o;
    };
    const rod=(p,a,b,r,m,r2=r)=>{
      const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A);
      const o=mesh(new T.CylinderGeometry(r2,r,v.length(),14),m,p);o.position.copy(A.add(B).multiplyScalar(.5));
      o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;
    };
    const curve=(p,points,r,m)=>{
      const geo=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a))),Math.max(12,points.length*7),r,10,false);
      return mesh(geo,m,p);
    };
    const arrow=(p,a,b,m,r=.035)=>{
      const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A).normalize(),tip=B.clone().addScaledVector(d,-.18);
      rod(p,a,tip.toArray(),r,m);rod(p,tip.toArray(),b,r*3.1,m,0);return null;
    };
    const label=(p,text,x,y,z,color='#17483e',size=.43)=>{
      const c=canvas(384,96),g=c.getContext('2d');g.font='700 44px system-ui, Malgun Gothic, sans-serif';
      const tw=Math.min(370,g.measureText(String(text)).width+34),left=(384-tw)/2;
      g.fillStyle='rgba(248,255,247,1)';g.beginPath();g.roundRect(left,8,tw,80,22);g.fill();
      g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.fillText(String(text),192,48,355);
      const tex=own(new T.CanvasTexture(c));tex.colorSpace=T.SRGBColorSpace;
      const m=own(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false}));
      const o=new T.Sprite(m);o.position.set(x,y,z);o.scale.set(size*4.8,size*1.2,1);p.add(o);return o;
    };
    const wood=own(new T.MeshPhysicalMaterial({color:0xffffff,map:own(woodTexture(T)),roughness:.36,clearcoat:.35,clearcoatRoughness:.35}));
    const C={green:mat(0x28916b,'leaf'),leaf:mat(0x72ba73,'leaf'),dark:mat(0x193d47),blue:mat(0x3c91c3),
      red:mat(0xe55c45),gold:mat(0xf1b348,'metal'),orange:mat(0xf18a3b),metal:mat(0xa9c4c9,'metal'),
      glass:mat(0xa4e4ea,'glass'),water:mat(0x54bddc,'water'),white:mat(0xe9f4ed),rock:mat(0x8b8170,'stone'),
      soil:mat(0xb8875d,'stone'),sand:mat(0xe2c28b,'stone'),purple:mat(0x8d79ae),black:mat(0x35444a,'stone')};
    return {T,root,camera,own,mat,group,mesh,box,round,ball,cyl,tor,rod,curve,arrow,label,wood,C};
  }


  function models(K,type){
    const {T,root,mat,group,mesh,box,round,ball,cyl,tor,rod,curve,arrow,label,wood,C}=K;
    const G=()=>group(root), out=(update,describe)=>({update,describe});
    const v3=(x,y,z)=>new T.Vector3(x,y,z);
    function hideGroups(gs,n){gs.forEach((g,i)=>g.visible=i===n);}
    function leaf(p,x,y,z,dx,dy,dz,scale=1){
      const g=group(p);g.position.set(x,y,z);
      const d=v3(dx,dy,dz),len=d.length();g.quaternion.setFromUnitVectors(v3(0,1,0),d.normalize());
      ball(g,0,len/2,0,.23*scale,len/2,.07*scale,C.leaf);
      rod(g,[0,0,.045],[0,len*.94,.045],.012*scale,C.green);return g;
    }
    function plant(p,x,y,z,k=1){
      const g=group(p);g.position.set(x,y,z);g.scale.setScalar(k);
      cyl(g,0,.2,0,.43,.31,.4,mat(0xc66a43));cyl(g,0,.42,0,.46,.46,.1,mat(0xe38353));
      cyl(g,0,.48,0,.37,.37,.035,C.soil);curve(g,[[0,.47,0],[-.04,1.1,0],[.05,1.8,0],[0,2.3,0]],.045,C.green);
      [[.0,1.0,1,.45],[.0,1.35,-1,.45],[.02,1.7,1,.45],[.0,1.98,-1,.4]].forEach(([a,b,d,h])=>leaf(g,a,b,0,d*.65,h,.03));
      return g;
    }
    function duck(p,x,y,z){
      const g=group(p);g.position.set(x,y,z);
      ball(g,0,.36,0,.65,.36,.37,mat(0xe6b665));ball(g,.48,.63,0,.26,.34,.24,C.green);
      ball(g,.62,.75,0,.28,.26,.24,C.green);ball(g,.88,.71,0,.24,.09,.14,C.gold);
      ball(g,.71,.81,.19,.045,.045,.04,C.black);ball(g,-.15,.43,.27,.41,.17,.15,mat(0xb88145));
      for(const dx of [-.22,.2]){rod(g,[dx,.2,0],[dx,0,0],.045,C.orange);ball(g,dx+.12,0,0,.24,.035,.16,C.orange);}
      return g;
    }
    function mole(p,x,y,z){
      const g=group(p);g.position.set(x,y,z);
      ball(g,0,.3,0,.62,.31,.36,mat(0x756c69,'stone'));ball(g,.5,.31,0,.27,.24,.25,C.rock);
      ball(g,.74,.27,0,.14,.1,.12,mat(0xd68a80));ball(g,.56,.4,.21,.035,.035,.035,C.black);
      for(const dz of [-.31,.31]){ball(g,.33,.1,dz,.24,.09,.14,mat(0xd49c80));for(let j=0;j<3;j++)rod(g,[.43,.09,dz+(j-1)*.07],[.64,.07,dz+(j-1)*.07],.018,C.white,0);}
      return g;
    }
    function bulb(p,x,y,z,on=true){
      const g=group(p);g.position.set(x,y,z);
      cyl(g,0,.16,0,.17,.17,.32,C.metal);
      for(let i=0;i<4;i++)tor(g,0,.04+i*.075,0,.17,.018,C.metal,true);
      ball(g,0,.55,0,.35,.4,.35,C.glass);
      curve(g,[[-.1,.3,0],[-.12,.57,0],[-.04,.62,0],[.04,.54,0],[.12,.62,0],[.1,.3,0]],.018,on?mat(0xffc050,'glow'):C.rock);
      return g;
    }
    function beaker(p,x,y,z,water=true){
      const g=group(p);g.position.set(x,y,z);
      cyl(g,0,.7,0,.56,.52,1.4,C.glass);tor(g,0,1.4,0,.56,.027,C.glass,true);
      cyl(g,0,.025,0,.52,.52,.05,C.glass);
      if(water)cyl(g,0,.46,0,.52,.51,.86,C.water);
      for(let i=1;i<=5;i++)rod(g,[.32,.2+i*.19,.42],[.48,.2+i*.19,.42],.013,C.white);
      return g;
    }
    if(type==='balance'){
      cyl(root,0,.08,0,.7,.8,.16,C.metal);
      cyl(root,0,.47,0,.1,.58,.72,C.gold,4);
      const beam=G();beam.position.y=.88;
      round(beam,0,0,0,6.25,.16,.45,wood,.06);
      for(let i=-5;i<=5;i++){
        box(beam,i*.55,.089,0,.018,.014,.38,C.dark);
        if(i)label(beam,String(Math.abs(i)),i*.55,.18,.36,'#315a50',.28);
      }
      const loads=[group(beam),group(beam)];
      const blocks=loads.map((g,i)=>{
        const b=round(g,0,.29,0,.38,.4,.39,i?C.red:C.blue);
        cyl(g,0,.52,0,.095,.095,.08,C.metal);return b;
      });
      label(root,'왼쪽',-2.2,2.1,0,'#2676a4');label(root,'오른쪽',2.2,2.1,0,'#b85c29');
      return out((v,t)=>{
        const d=v.rw*v.rd-v.lw*v.ld;beam.rotation.z=-clamp(d*.06,-.25,.25);
        loads[0].position.x=-v.ld*.55;loads[1].position.x=v.rd*.55;
        blocks[0].scale.y=.65+v.lw*.19;blocks[1].scale.y=.65+v.rw*.19;
      },v=>{let a=v.lw*v.ld,b=v.rw*v.rd;return '왼쪽 '+v.lw+' × '+v.ld+' = '+a+', 오른쪽 '+v.rw+' × '+v.rd+' = '+b+'. '+(a===b?'두 값이 같아 수평이야.':a>b?'왼쪽이 내려가.':'오른쪽이 내려가.');});
    }
    if(type==='phase'){
      const moon=group(root);moon.position.set(-1.65,1.35,0);
      const geo=new T.SphereGeometry(.89,72,48),pos=geo.attributes.position;
      let lastDay=-1;const colors=new Float32Array(pos.count*3),attr=new T.BufferAttribute(colors,3);geo.setAttribute('color',attr);
      const basic=K.own(new T.MeshBasicMaterial({vertexColors:true}));K.mesh(geo,basic,moon);
      const craters=Array.from({length:18},(_,i)=>{const a=seed(i)*TAU,z=seed(i+80)*1.6-.8,r=Math.sqrt(1-z*z);return [r*Math.cos(a),r*Math.sin(a),z,.06+seed(i+20)*.13];});
      const earth=group(root);earth.position.set(1.28,.85,0);
      ball(earth,0,0,0,.36,.36,.36,C.blue);
      ball(earth,-.1,.2,.24,.15,.16,.06,C.leaf);ball(earth,.14,-.1,.25,.12,.19,.05,C.green);
      const ring=tor(root,1.28,.87,0,1.02,.012,C.metal,true);ring.scale.z=.75;
      const orb=group(root);ball(orb,0,0,0,.15,.15,.15,C.gold);
      ball(root,3.05,1.2,0,.29,.29,.29,mat(0xffb843,'glow'));
      arrow(root,[2.94,1.75,0],[2.38,1.75,0],C.gold,.02);
      label(root,'보이는 달',-1.65,2.55,0);label(root,'지구와 달',1.25,2.15,0);
      label(root,'태양',3.02,1.68,0,'#a36116',.26);
      moon.quaternion.copy(K.camera.quaternion);
      return out(day=>{
        if(day===lastDay)return;lastDay=day;const a=day/15*Math.PI,dx=Math.sin(a),dz=-Math.cos(a);
        for(let i=0;i<pos.count;i++){
          const x=pos.getX(i)/.89,y=pos.getY(i)/.89,z=pos.getZ(i)/.89;
          const lit=clamp((x*dx+z*dz)*28+.5,0,1);let crater=0;
          for(const [cx,cy,cz,r] of craters){const d=Math.hypot(x-cx,y-cy,z-cz);if(d<r)crater+=.16*(1-d/r);}
          const shade=(.82+.15*z-crater)*lit;
          colors[i*3]=.032*(1-lit)+.95*shade;colors[i*3+1]=.065*(1-lit)+.72*shade;colors[i*3+2]=.10*(1-lit)+.36*shade;
        }
        attr.needsUpdate=true;orb.position.set(1.28+1.02*Math.cos(a),.88,-.75*1.02*Math.sin(a));
      },day=>day<=6?'초승달은 오른쪽의 가느다란 부분이 밝아.':day<=8?'상현달은 오른쪽 반이 밝게 보여.':day<15?'보름달에 가까워질수록 밝게 보이는 부분이 넓어져.':'보름달은 지구에서 보는 면이 거의 모두 밝아.');
    }
    if(type==='magnet'){
      const m=G();m.position.set(-1.6,.35,0);
      round(m,-.65,0,0,1.3,.42,.58,C.blue);round(m,.65,0,0,1.3,.42,.58,C.red);
      label(m,'S',-.65,.32,0,'#2676a4',.23);label(m,'N',.65,.32,0,'#b85c29',.23);
      const clip=G();curve(clip,[[-.3,.04,-.13],[.27,.04,-.13],[.37,.04,-.02],[.27,.04,.14],[-.25,.04,.14],[-.32,.04,.02],[.17,.04,.02],[.22,.04,.07]],.035,C.metal);
      const other=G();
      round(other,-.35,0,0,.7,.42,.58,C.red);round(other,.35,0,0,.7,.42,.58,C.blue);
      label(other,'N',-.35,.33,0,'#b85c29',.22);label(other,'S',.35,.33,0,'#2676a4',.22);
      const pull=G(),push=G();
      arrow(pull,[0,0,0],[-.8,0,0],C.orange,.035);
      arrow(push,[0,0,0],[.8,0,0],C.orange,.035);
      const clipLabel=group(clip);label(clipLabel,'철 클립',0,.57,0);
      const magnetLabel=group(other);label(magnetLabel,'다른 자석',0,.94,0);
      for(let i=0;i<3;i++){
        const h=.35+i*.23;curve(m,[[-1.15,0,-.22],[-.8,h,-.35],[0,h+.1,-.4],[.8,h,-.35],[1.15,0,-.22]],.012,C.green);
      }
      return out((v,t,mode)=>{
        const f=(v-2)/18,x=.05+f*2.2;
        clip.visible=mode===0;other.visible=mode===1;pull.visible=mode===0;push.visible=mode===1;
        clip.position.set(x,.13,0);other.position.set(x+.4,.35,0);
        pull.position.set(x-.08,.17,.38);pull.scale.x=.4+(1-f)*.85;
        push.position.set(x+.43,.17,.38);push.scale.x=.4+(1-f)*.85;
      },(v,mode)=>mode===1?
        (v<8?'마주 보는 N극끼리는 서로 밀어내. 가까울수록 밀어내는 힘이 커져.':'같은 극끼리는 밀어내고, 멀어질수록 그 힘이 약해져.'):
        (v<8?'자석 가까이에서는 철 클립을 끌어당기는 힘이 커져.':'자석에서 멀어질수록 철 클립을 끌어당기는 힘은 약해져.'));
    }
    if(type==='material'){
      const groups=[];
      for(const [idx,m] of [C.glass,mat(0x47575b,'stone'),C.metal].entries()){
        const g=G();groups.push(g);
        round(g,-2,.95,0,1.25,1.65,.13,m,.04);
        for(const xx of [-2.6,-2,-1.4])box(g,xx,.95,.08,.045,1.7,.055,C.metal);
        for(const yy of [.14,.95,1.76])box(g,-2,yy,.08,1.25,.045,.055,C.metal);
        mesh(new T.CylinderGeometry(.43,.35,1.1,48,1,true),m,g).position.set(0,.65,0);tor(g,0,1.2,0,.43,.035,m,true);cyl(g,0,.11,0,.35,.35,.04,m);
        round(g,2,.65,0,.38,1.15,.35,m,.08);
        if(idx===1)for(let i=0;i<6;i++)tor(g,2,.2+i*.17,0,.19,.018,C.rock,true);
      }
      label(root,'창문',-2,2.08,0);label(root,'컵',0,1.58,0);label(root,'손잡이',2,1.58,0);
      return out(v=>hideGroups(groups,v),v=>['유리는 빛이 잘 통하고 창문이나 컵을 만들 수 있어.','고무는 잘 미끄러지지 않아 손잡이에 쓸 수 있어.','금속은 단단하고 여러 물체를 만드는 재료야.'][v]);
    }
    if(type==='mix'){
      const sieves=[];
      function sieve(y,nx,nz){
        const g=group(root);g.position.y=y;sieves.push(g);
        for(const x of [-2.18,2.18])round(g,x,0,0,.12,.22,1.98,wood,.04);
        for(const z of [-.98,.98])round(g,0,0,z,4.45,.22,.12,wood,.04);
        for(let i=0;i<=nx;i++){const x=-2.1+i*4.2/nx;rod(g,[x,-.07,-.92],[x,-.07,.92],.012,C.metal);}
        for(let i=0;i<=nz;i++){const z=-.92+i*1.84/nz;rod(g,[-2.1,-.07,z],[2.1,-.07,z],.012,C.metal);}
      }
      sieve(1.63,12,6);sieve(.78,26,12);
      round(root,0,.06,0,4.55,.12,2.12,C.glass,.04);
      for(const z of [-.98,.98])round(root,0,.13,z,4.5,.14,.09,C.metal,.03);
      for(let i=0;i<13;i++){
        const x=-1.82+(i%5)*.83,z=-.65+Math.floor(i/5)*.59;
        ball(sieves[0],x,.16,z,.19,.16,.18,C.gold);
      }
      const middle=[],small=[];
      for(let i=0;i<15;i++)middle.push(ball(root,0,0,0,.092,.09,.092,C.blue));
      for(let i=0;i<35;i++)small.push(ball(root,0,0,0,.034,.032,.034,C.sand));
      label(root,'큰 알갱이',-1.7,2.2,0,'#9c631e',.32);
      label(root,'중간 알갱이',1.65,1.15,1.1,'#23648c',.29);
      label(root,'작은 알갱이',0,.22,1.3,'#795832',.26);
      return out((v,t)=>{
        const f=v/100,shake=Math.sin(t*6)*f*.035;
        sieves.forEach(g=>g.position.x=shake);
        middle.forEach((o,i)=>{
          const q=clamp((f-seed(i+11)*.25)/.72,0,1);
          o.position.set(-1.8+(i%5)*.83+shake,1.81-q*.85,-.65+Math.floor(i/5)*.59);
        });
        small.forEach((o,i)=>{
          const q=clamp((f-seed(i+44)*.22)/.78,0,1);
          o.position.set(-1.91+seed(i+2)*3.82+shake,1.78-q*1.61,-.79+seed(i+23)*1.58);
        });
      },v=>v<20?'처음에는 크기가 다른 알갱이가 위쪽 체에 함께 있어.':v<75?'큰 알갱이는 위쪽 체에 남고, 작은 알갱이는 아래쪽 체를 지나가.':'중간 알갱이는 아래쪽 체에 남고 가장 작은 알갱이는 받침에 모여.');
    }
    if(type==='light'){
      const lamp=G();lamp.position.set(-2.8,1.15,0);
      const housing=cyl(lamp,0,0,0,.24,.34,.48,C.metal);housing.rotation.z=Math.PI/2;
      ball(lamp,.25,0,0,.1,.18,.18,mat(0xffdb72,'glow'));
      const object=G();ball(object,0,1.15,0,.31,.31,.31,C.blue);rod(object,[0,.1,0],[0,.85,0],.045,C.metal);
      box(root,2.6,1.25,0,.08,2.4,2.0,C.white);
      const shadow=ball(root,2.54,1.15,0,.015,.5,.5,C.black);
      const beam=group(root);
      const rays=[-1,1].map(()=>rod(beam,[0,0,0],[0,1,0],.012,C.gold));
      label(lamp,'광원',.05,.7,0);label(root,'스크린',2.6,2.65,0);
      return out(v=>{
        const x=.75,source=x-v/45*3.3;object.position.x=x;lamp.position.x=source-.25;
        const ratio=(2.53-source)/(x-source);shadow.scale.set(.018,.31*ratio,.31*ratio);
        rays.forEach((o,i)=>{const a=v3(source,1.15,0),b=v3(2.53,1.15+(i?1:-1)*.31*ratio,0),d=b.clone().sub(a);
          o.position.copy(a.add(b).multiplyScalar(.5));o.scale.y=d.length();o.quaternion.setFromUnitVectors(v3(0,1,0),d.normalize());});
      },v=>'광원과 물체가 가까울수록 스크린에 생기는 그림자가 커져.');
    }
    if(type==='sound'){
      round(root,0,.12,0,5.9,.24,1.15,wood);
      const posts=[-2.5,2.5].map(x=>round(root,x,.59,0,.16,.8,.22,C.metal));
      const strings=[];
      for(let i=0;i<32;i++)strings.push(rod(root,[0,0,0],[0,1,0],.035,C.gold));
      label(root,'팽팽한 줄',0,1.65,0);
      return out((v,t)=>{
        const len=v/100*4.8,end=-2.5+len;posts[1].position.x=end;
        const point=i=>v3(-2.5+len*i/32,1+Math.sin(Math.PI*i/32)*Math.sin(t*TAU*1.8*55/v)*.22,0);
        strings.forEach((o,i)=>{const a=point(i),b=point(i+1),d=b.clone().sub(a);o.position.copy(a.add(b).multiplyScalar(.5));o.scale.y=d.length();o.quaternion.setFromUnitVectors(v3(0,1,0),d.normalize());});
      },v=>v<50?'같은 힘으로 팽팽히 당긴 줄은 짧을수록 더 빠르게 떨려.':'같은 힘으로 팽팽히 당긴 줄은 길수록 더 느리게 떨려.');
    }
    if(type==='water'){
      beaker(root,0,0,0,false);const phases=[G(),G(),G()],balls=[];
      cyl(phases[1],0,.43,0,.49,.49,.8,C.water);
      for(let i=0;i<24;i++){
        const a=i%4,b=Math.floor(i/4);
        ball(phases[0],(a-1.5)*.21,.14+b*.2,0,.095,.095,.095,C.blue);
        ball(phases[1],(a-1.5)*.21,.14+b*.14,Math.sin(i*2)*.22,.07,.07,.07,C.blue);
        const o=ball(phases[2],0,0,0,.06,.06,.06,C.blue);balls.push(o);
      }
      label(root,'물 분자의 모형',0,2.1,0);
      return out((v,t)=>{
        const p=v<0?0:v<100?1:2;hideGroups(phases,p);
        balls.forEach((o,i)=>o.position.set((seed(i)-.5)*.78,.15+mod(seed(i+42)*1.1+t*(.2+seed(i)*.1),1.2),(seed(i+80)-.5)*.65));
      },v=>v<0?'얼음 속 물 분자는 규칙적으로 모여 있어.':v<100?'물 분자들은 가까이 있으면서 움직여.':'수증기에서는 물 분자들이 멀리 떨어져 움직여.');
    }


    if(type==='habitat'){
      const wet=G(),dry=G();
      round(wet,0,.04,0,5.7,.12,2.7,C.water);duck(wet,-.2,.16,0);
      const foot=group(wet);foot.position.set(1.65,.3,.25);
      for(const x of [-.22,0,.22])rod(foot,[0,0,0],[x,0,.38],.035,C.orange);
      const web=mesh(new T.ConeGeometry(.27,.34,3),C.gold,foot);web.rotation.x=Math.PI/2;web.position.z=.2;
      round(dry,0,.12,0,5.7,.25,2.7,C.soil);
      for(let i=0;i<30;i++)ball(dry,(seed(i)-.5)*5.4,.26,(seed(i+30)-.5)*2.4,.045,.025,.04,C.sand);
      mole(dry,-.15,.26,0);
      label(wet,'물갈퀴',1.7,1.1,.3);label(dry,'넓은 앞발',1.6,1.1,.2);
      return out((v,t)=>{hideGroups([wet,dry],v);wet.position.y=Math.sin(t*1.7)*.025;},v=>v?'두더지의 넓은 앞발은 흙을 파는 데 도움이 돼.':'오리의 물갈퀴는 물을 뒤로 밀어 나아가는 데 도움이 돼.');
    }
    if(type==='cactus'){
      const desert=G(),pond=G();
      round(desert,0,.05,0,5.6,.14,2.7,C.sand);
      const cactus=group(desert);cactus.position.set(-.65,.12,0);
      const cm=mat(0x4ca16a,'leaf');
      ball(cactus,0,1.05,0,.32,1.08,.32,cm);
      curve(cactus,[[0,.85,0],[-.55,1,0],[-.67,1.46,0],[-.67,1.7,0]],.16,cm);
      curve(cactus,[[0,1.28,0],[.51,1.39,0],[.63,1.7,0],[.63,1.94,0]],.15,cm);
      for(let j=0;j<8;j++){
        const a=j*TAU/8,x=Math.cos(a)*.29,z=Math.sin(a)*.29;
        curve(cactus,[[x*.5,.2,z*.5],[x,1,z],[x*.65,1.92,z*.65]],.012,C.leaf);
        for(let i=0;i<4;i++)rod(cactus,[x,.48+i*.36,z],[x*1.3,.5+i*.36,z*1.3],.009,C.sand,0);
      }
      label(desert,'물 저장 줄기',1.45,1.35,0);
      round(pond,0,.08,0,5.6,.16,2.7,C.water);
      const aquatic=group(pond);aquatic.position.set(-.55,.18,0);
      for(let j=0;j<6;j++){
        const a=j*TAU/6,dx=Math.cos(a),dz=Math.sin(a);
        ball(aquatic,dx*.25,.24,dz*.25,.17,.28,.17,C.leaf);
        leaf(aquatic,dx*.3,.4,dz*.3,dx*.45,.45,dz*.45,.8);
      }
      for(let i=0;i<5;i++)curve(aquatic,[[0,.2,0],[(seed(i)-.5)*.3,-.1,0],[(seed(i+3)-.5)*.5,-.38,0]],.015,C.soil);
      label(pond,'공기가 든 잎자루',1.15,1.15,0);
      return out((v,t)=>{hideGroups([desert,pond],v);aquatic.position.y=.18+Math.sin(t*1.5)*.025;},v=>v?'부레옥잠의 부푼 잎자루 속 빈 곳에 공기가 있어 물에 떠.':'선인장의 두꺼운 줄기는 물을 저장하고 가시 같은 잎은 물 손실을 줄여.');
    }
    if(type==='cycle'){
      const stages=[G(),G(),G(),G()];
      for(const g of stages){
        leaf(g,-1.0,.15,-.15,1.5,.6,.15,2);
      }
      for(let i=0;i<7;i++)ball(stages[0],-.38+(i%4)*.22,.64+Math.floor(i/4)*.06,.03,.08,.13,.08,C.gold);
      for(let i=0;i<9;i++){
        const x=-.9+i*.22;
        ball(stages[1],x,.75+Math.sin(i*.6)*.07,0,.17,.16,.16,i%2?C.leaf:C.green);
        if(i===8)ball(stages[1],x+.09,.82,.1,.032,.032,.032,C.black);
      }
      rod(stages[2],[0,2,0],[0,1.75,0],.035,C.soil);
      const chrys=ball(stages[2],0,1.26,0,.27,.55,.22,C.leaf);chrys.rotation.z=-.18;
      for(let i=0;i<3;i++)tor(stages[2],0,1.04+i*.2,0,.2+i*.025,.013,C.green,true);
      const butterfly=group(stages[3]);butterfly.position.y=1.15;
      const wings=[];
      for(const side of [-1,1]){
        const w=group(butterfly);wings.push(w);
        const a=ball(w,side*.39,.08,0,.42,.12,.25,C.white);a.rotation.y=side*.45;
        ball(w,side*.31,-.06,.16,.3,.1,.22,C.white);
        ball(w,side*.69,.11,-.13,.09,.075,.1,C.black);
      }
      ball(butterfly,0,0,0,.075,.1,.4,C.dark);
      rod(butterfly,[-.03,0,-.3],[-.18,.15,-.48],.012,C.dark);rod(butterfly,[.03,0,-.3],[.18,.15,-.48],.012,C.dark);
      label(root,'배추흰나비',0,2.42,0);
      return out((v,t)=>{hideGroups(stages,v);wings[0].rotation.z=Math.sin(t*6)*.24;wings[1].rotation.z=-Math.sin(t*6)*.24;},v=>['알에서 애벌레가 나와 자라.','애벌레는 자란 뒤 번데기가 돼.','번데기 안에서 몸이 바뀌어 어른벌레가 나와.','어른벌레가 알을 낳으면 한살이가 이어져.'][v]);
    }
    if(type==='tide'){
      round(root,0,.03,0,6,.12,3,C.sand);
      const rocks=[[-.8,.55,0,.82,.72,.66],[.7,.35,.3,.5,.42,.5],[1.7,.2,-.55,.4,.29,.38]];
      rocks.forEach(([x,y,z,a,b,c])=>{const o=ball(root,x,y,z,a,b,c,C.rock);o.geometry.dispose();o.geometry=K.own(new T.DodecahedronGeometry(1,0));});
      const water=group(root);round(water,0,0,0,5.95,.045,2.95,C.water,.015);
      const gauge=group(root);rod(gauge,[2.35,.1,0],[2.35,1.7,0],.045,C.metal);
      for(let i=0;i<6;i++)rod(gauge,[2.35,.2+i*.25,0],[2.55,.2+i*.25,0],.018,C.dark);
      label(root,'갯바위',-.8,1.6,0);label(root,'높이 표시',2.3,1.95,0);
      return out((v,t)=>{water.position.y=.16+v*.012+Math.sin(t*2)*.008;},v=>v>55?'물이 높아지면 같은 갯바위가 더 많이 잠겨.':'물이 낮아지면 갯바위와 갯벌이 더 많이 드러나.');
    }
    if(type==='wash'){
      function hand(p,x,z,marked){
        const g=group(p);g.position.set(x,.15,z);
        const skin=mat(0xe4a77b);ball(g,0,.12,0,.34,.12,.42,skin);
        for(let i=0;i<4;i++)ball(g,-.23+i*.15,.12,-.43-(i===1?.12:0),.068,.085,.27,skin);
        const th=ball(g,-.38,.12,-.03,.11,.09,.26,skin);th.rotation.y=.6;
        const dots=group(g);for(let i=0;i<12;i++)ball(dots,(seed(i)-.5)*.43,.24,(seed(i+40)-.5)*.59,.035,.025,.035,C.gold);
        dots.visible=marked;return dots;
      }
      const a=hand(root,-2.35,0,true),b=hand(root,1.9,0,false);
      const handle=group(root);handle.position.set(-.1,.18,0);
      round(handle,0,.15,0,1.3,.3,.24,C.metal);const marks=group(handle);
      for(let i=0;i<8;i++)ball(marks,(seed(i+20)-.5)*.92,.32,0,.04,.025,.04,C.gold);
      const rinse=group(root);for(let i=0;i<7;i++)rod(rinse,[1.9+(i-3)*.08,.95,.15],[1.9+(i-3)*.08,.26,.15],.018,C.water);
      arrow(root,[-1.7,.5,0],[-.95,.5,0],C.orange);arrow(root,[.65,.5,0],[1.25,.5,0],C.orange);
      label(root,'처음 손',-2.35,1.1,0);label(root,'손잡이',-.1,1.1,0);label(root,'다른 손',1.9,1.35,0);
      return out(v=>{a.visible=v<3;marks.visible=v===1||v===2;b.visible=v===2;rinse.visible=v===3;},v=>v===3?'손을 씻으면 손에 묻은 표시가 줄어드는 것으로 나타냈어.':'손이나 물건이 차례로 닿으면 표시가 다음 곳으로 옮겨 갈 수 있어.');
    }
    if(type==='micro'){
      const groups=[G(),G(),G()];
      round(root,0,.07,0,4.3,.14,2.7,C.glass);
      const fungi=groups[0];round(fungi,0,.13,0,3.8,.12,2.4,C.soil);
      for(let i=0;i<4;i++){
        const x=-1.25+i*.82,z=(seed(i)-.5)*.8,h=.65+seed(i+3)*.5;
        cyl(fungi,x,.18+h/2,z,.12,.17,h,C.white);
        ball(fungi,x,.18+h,z,.42,.2,.42,C.gold);
        tor(fungi,x,.18+h-.06,z,.29,.02,C.sand,true);
      }
      const proto=groups[1];
      for(let i=0;i<5;i++){
        const g=group(proto);g.position.set((seed(i)-.5)*3,.45+seed(i+7)*.5,(seed(i+12)-.5)*1.8);
        g.rotation.y=i;ball(g,0,0,0,.38,.17,.22,C.leaf);ball(g,.06,.14,0,.07,.04,.06,C.purple);
        for(let j=0;j<12;j++){const a=j*TAU/12;rod(g,[.34*Math.cos(a),0,.19*Math.sin(a)],[.43*Math.cos(a),.01,.25*Math.sin(a)],.008,C.green);}
      }
      const bacteria=groups[2];
      for(let i=0;i<22;i++){
        const g=group(bacteria);g.position.set((seed(i)-.5)*3.3,.3+seed(i+20)*.75,(seed(i+40)-.5)*1.9);
        g.rotation.y=seed(i+70)*TAU;ball(g,0,0,0,.2,.08,.08,C.blue);
      }
      label(root,'관찰 모형',0,2.05,0);
      return out((v,t)=>{hideGroups(groups,v);groups[1].rotation.y=Math.sin(t*.4)*.08;groups[2].rotation.y=Math.sin(t*.4)*.05;},v=>['버섯과 곰팡이는 균류로 다른 생물이나 죽은 생물에서 양분을 얻어.','짚신벌레 같은 원생생물은 물속에서 살기도 해.','세균은 작지만 생김새와 살아가는 방법이 다양해.'][v]);
    }
    if(type==='foodweb'){
      const nodes=[[-2.5,.28,.3],[-.9,.4,.6],[.6,.55,.3],[2.25,.7,-.15],[-.8,.45,-1.0]];
      const gs=nodes.map(()=>G());gs.forEach((g,i)=>g.position.set(...nodes[i]));
      for(let i=0;i<5;i++)leaf(gs[0],0,0,0,(seed(i)-.5)*.7,.55,(seed(i+5)-.5)*.5,.7);
      ball(gs[1],0,.13,0,.36,.13,.15,C.gold);rod(gs[1],[-.05,.1,0],[.12,.35,.16],.035,C.soil);
      ball(gs[2],0,.18,0,.32,.2,.24,C.green);ball(gs[2],-.13,.34,.1,.08,.08,.08,C.leaf);ball(gs[2],.13,.34,.1,.08,.08,.08,C.leaf);
      curve(gs[3],[[-.4,.1,0],[-.14,.14,.2],[.08,.15,-.15],[.31,.18,0]],.07,C.soil);ball(gs[3],.35,.2,0,.13,.09,.11,C.soil);
      ball(gs[4],0,.18,0,.26,.15,.17,C.rock);ball(gs[4],.21,.23,0,.13,.11,.13,C.rock);
      curve(gs[4],[[-.2,.12,0],[-.38,.08,.1],[-.43,.08,.24]],.023,C.soil);
      for(const [a,b] of [[0,1],[1,2],[2,3],[0,4],[4,3]]){
        const A=v3(...nodes[a]),B=v3(...nodes[b]),d=B.clone().sub(A).normalize();
        A.addScaledVector(d,.45);B.addScaledVector(d,-.45);arrow(root,A.toArray(),B.toArray(),C.green,.023);
      }
      ['풀','메뚜기','개구리','뱀','쥐'].forEach((n,i)=>label(root,n,nodes[i][0],nodes[i][1]+.85,nodes[i][2]));
      return out(v=>{gs[1].scale.setScalar(.25+v*.0075);},v=>v<35?'메뚜기가 줄면 개구리와 뱀에도 영향이 이어질 수 있어.':'먹이에서 먹는 생물 쪽으로 화살표를 따라가면 관계가 보여.');
    }


    if(type==='air'){
      const chamber=group(root);chamber.position.set(0,.85,0);
      const barrel=cyl(chamber,0,0,0,.57,.57,4.5,C.glass);barrel.rotation.z=Math.PI/2;
      for(const x of [-2.25,2.25]){const r=tor(chamber,x,0,0,.57,.04,C.metal);r.rotation.y=Math.PI/2;}
      const end=cyl(chamber,2.26,0,0,.51,.51,.1,C.metal);end.rotation.z=Math.PI/2;
      const nozzle=cyl(chamber,2.53,0,0,.15,.21,.43,C.gold);nozzle.rotation.z=Math.PI/2;
      box(chamber,2.78,0,0,.13,.35,.35,C.red);
      const piston=group(chamber),head=cyl(piston,0,0,0,.51,.51,.13,C.metal);head.rotation.z=Math.PI/2;
      const shaft=cyl(piston,-1.25,0,0,.12,.12,2.5,C.metal);shaft.rotation.z=Math.PI/2;
      round(piston,-2.5,0,0,.19,1.1,.48,C.blue);
      const dots=[];
      for(let i=0;i<30;i++)dots.push(ball(chamber,0,0,0,.057,.057,.057,C.blue));
      label(root,'막힌 주사기',0,2.15,0);
      return out((v,t)=>{
        const left=-2.15+4.25*v/100;piston.position.x=left;
        dots.forEach((o,i)=>{
          const u=mod(seed(i+3)+t*(.12+seed(i+9)*.07),2),q=u<1?u:2-u;
          o.position.set(left+.13+q*(2.14-left-.13),(seed(i+50)-.5)*.72,(seed(i+80)-.5)*.72);
        });
      },v=>'입구를 막고 누르면 공기 알갱이 수는 그대로이고 부피가 줄어들어.');
    }
    if(type==='geology'){
      const strata=[C.soil,C.sand,mat(0xa47e60,'stone')];
      for(let i=0;i<3;i++)round(root,0,.09+i*.17,0,5.8-i*.12,.18,2.55-i*.1,strata[i],.04);
      const river=group(root);round(river,0,0,0,5.6,.055,.85,C.water,.02);
      const pebbles=[];
      for(let i=0;i<24;i++)pebbles.push(ball(root,0,0,0,.065,.045,.055,i%2?C.soil:C.sand));
      for(let i=0;i<15;i++)ball(root,1.5+seed(i)*1.05,.55+seed(i+9)*.05,(seed(i+20)-.5)*1.8,.12,.055,.1,C.sand);
      label(root,'침식과 운반',-1.6,1.6,0);label(root,'퇴적',2,1.2,0);
      return out((v,t)=>{
        river.position.set(0,.65-v*.015,0);
        pebbles.forEach((o,i)=>{const x=mod(seed(i)*5.3+t*(.22+v*.22),5.3)-2.65;
          o.position.set(x,.65-v*.015+.035,(seed(i+35)-.5)*.66);});
      },v=>'흐르는 물은 흙을 깎아 옮기고, 흐름이 느려지는 곳에는 흙이 쌓일 수 있어.');
    }
    if(type==='climate'){
      const X=i=>-2.8+(i-1)*.095,Y=n=>.4+(n-17)*.47;
      const temp=i=>18.1+i*.025+Math.sin(i*1.7)*.55-(i===45?1.4:0);
      const chart=group(root);chart.position.z=-.25;
      for(let i=18;i<=22;i+=2){rod(chart,[-2.85,Y(i),0],[2.85,Y(i),0],.012,C.metal);label(chart,String(i)+'°',-3.12,Y(i),0,'#315a50',.19);}
      const seg=[];
      for(let i=1;i<60;i++)seg.push(rod(chart,[X(i),Y(temp(i)),0],[X(i+1),Y(temp(i+1)),0],.025,C.blue));
      const dot=ball(chart,0,0,0,.08,.08,.08,C.orange);
      const avg=rod(chart,[0,0,0],[1,0,0],.035,C.orange);
      const avgend=ball(chart,0,0,0,.045,.045,.045,C.orange);
      label(root,'여름 평균 기온 · 가상 자료',0,3.0,0,'#315a50',.28);
      return out(v=>{
        seg.forEach((o,i)=>o.visible=i<v-1);dot.position.set(X(v),Y(temp(v)),0);
        let n=0;for(let i=v-29;i<=v;i++)n+=temp(i)/30;
        const A=v3(X(v-29),Y(n),.04),B=v3(X(v),Y(n),.04),d=B.clone().sub(A);
        avg.position.copy(A.add(B).multiplyScalar(.5));avg.scale.y=d.length()/(X(2)-X(1));avg.quaternion.setFromUnitVectors(v3(0,1,0),d.normalize());
        avgend.position.set(X(v),Y(n),.04);
      },v=>'파란 선은 해마다의 기록이고 주황 선은 최근 30년의 평균이야. 여러 해의 기록으로 기후를 살필 수 있어.');
    }
    if(type==='rock'){
      const sections=[group(root),group(root)];
      const layers=[C.soil,C.sand,mat(0x969b98,'stone')];
      sections.forEach((g,j)=>{
        g.position.x=j?1.55:-1.55;
        round(g,0,.37,0,2.2,.65,1.8,layers[0],.07);
        round(g,0,.84,0,2.2,.28,1.8,layers[2],.04);
        round(g,0,1.29,0,2.2,.62,1.8,layers[1],.07);
        const fossil=group(g);fossil.position.set(j?.35:-.3,j?.42:1.29,.91);
        const pts=[];for(let i=0;i<=50;i++){let a=i*.24,r=.015+i*.004;pts.push([r*Math.cos(a),r*Math.sin(a),0]);}
        curve(fossil,pts,.018,C.soil);
      });
      const highlight=group(root);
      for(const x of [-1.55,1.55]){
        const frame=group(highlight);frame.position.x=x;
        const edges=[[-1.12,0,.92],[1.12,0,.92]];rod(frame,edges[0],edges[1],.028,C.green);
      }
      label(root,'절벽 A',-1.55,2.08,0);label(root,'절벽 B',1.55,2.08,0);
      return out(v=>{highlight.position.y=[.68,.99,1.62][v];},v=>'뒤집히지 않은 지층은 아래쪽이 먼저 쌓여. 같은 화산재층을 기준으로 두 절벽을 비교할 수 있어.');
    }
    if(type==='solution'){
      beaker(root,0,0,0,true);
      const cube=round(root,0,.24,0,.46,.38,.46,C.white,.035),grains=[];
      for(let i=0;i<32;i++)grains.push(ball(root,0,0,0,.038,.038,.038,C.gold));
      const spoon=group(root);rod(spoon,[0,.2,0],[0,1.75,0],.038,C.metal);ball(spoon,0,.2,0,.16,.06,.21,C.metal);
      label(root,'설탕과 물',0,2.1,0);
      return out((v,t)=>{
        const f=v/60;cube.visible=f<.99;cube.scale.setScalar(Math.max(.01,1-f));
        grains.forEach((o,i)=>{o.visible=i<Math.round(f*32);o.position.set((seed(i)-.5)*.76,.15+mod(seed(i+42)*.65+t*.12,.65),(seed(i+80)-.5)*.76);});
        spoon.visible=v>0;spoon.position.set(Math.cos(t*2)*.24,0,Math.sin(t*2)*.24);
      },v=>'설탕이 물에 녹으면 보이지 않아도 물 전체에 고르게 섞여 있어.');
    }
    if(type==='body'){
      const torso=group(root);torso.position.y=.1;
      ball(torso,0,1.15,0,.9,1.22,.42,C.glass);
      const lung=mat(0xd98675,'leaf');
      ball(torso,-.36,1.38,.02,.31,.65,.3,lung);ball(torso,.36,1.38,.02,.31,.65,.3,lung);
      rod(torso,[0,2.18,0],[0,1.6,0],.08,C.metal);
      const heart=group(torso);heart.position.set(0,1.05,.22);
      ball(heart,-.12,.04,0,.18,.19,.16,C.red);ball(heart,.12,.04,0,.18,.19,.16,C.red);
      const lower=cyl(heart,0,-.11,0,.24,.015,.32,C.red);lower.rotation.z=.15;
      const paths=[
        [[-.12,.95,.18],[-.48,.67,.2],[-.72,.26,.13]],
        [[.12,.95,.18],[.48,.67,.2],[.72,.26,.13]]
      ];
      paths.forEach(p=>curve(torso,p,.035,C.red));
      const dots=[];for(let i=0;i<10;i++)dots.push(ball(torso,0,0,0,.045,.045,.045,C.gold));
      label(root,'폐',-1.35,1.75,0);label(root,'심장',1.35,1.15,0);
      return out((v,t)=>{
        heart.scale.setScalar(1+Math.sin(t*(3+v*.065))*.05);
        dots.forEach((o,i)=>{const u=mod(t*(.15+v*.003)+i/10,1),d=i%2?1:-1;o.position.set(d*(.1+.6*u),1.0-.72*u,.2);});
      },v=>'운동하면 근육에 산소가 더 필요해져 호흡과 심장 박동이 빨라져.');
    }
    if(type==='heat'){
      const rods=[group(root),group(root)],colors=[];
      rods.forEach((g,j)=>{
        g.position.set(0,0,j?-.75:.75);
        for(let i=0;i<24;i++){
          const m=K.own(new T.MeshPhysicalMaterial({color:0x86aeb0,roughness:j?.7:.25,metalness:j?.03:.65}));
          colors.push(m);box(g,-2.1+i*.18,.37,0,.185,.2,.34,m);
        }
        cyl(g,-2.25,.08,0,.22,.27,.12,C.metal);
        ball(g,-2.25,.35,0,.14,.25,.14,mat(0xffa237,'glow'));
      });
      label(root,'금속',2.45,.85,.75);label(root,'나무',2.45,.85,-.75);
      return out(v=>{
        colors.forEach((m,i)=>{const j=i<24?0:1,k=i%24/23,f=clamp(v/60*(j?.34:1)*1.6-k*.8,0,1);
          m.color.set(0x86aeb0).lerp(new T.Color(0xf47139),f);});
      },v=>'같은 시간 동안 가열하면 금속에서 열이 나무보다 빠르게 전달돼. 빨간 부분은 더 따뜻한 곳이야.');
    }
    if(type==='weather'){
      round(root,-1.52,.05,0,3,.14,2.8,C.water);
      round(root,1.52,.08,0,3,.2,2.8,C.sand);
      const sun=ball(root,-1.9,2.1,-.5,.29,.29,.29,mat(0xffc554,'glow'));
      const routes=[[[ -1.8,.38,0],[1.7,.38,0],[1.7,1.85,0],[-1.8,1.85,0],[-1.8,.38,0]],
        [[1.7,.38,0],[-1.8,.38,0],[-1.8,1.85,0],[1.7,1.85,0],[1.7,.38,0]]];
      const gs=routes.map(route=>{const g=group(root);for(let i=1;i<route.length;i++)arrow(g,route[i-1],route[i],C.orange,.025);return g;});
      const beads=Array.from({length:12},()=>ball(root,0,0,0,.055,.055,.055,C.gold));
      label(root,'바다',-1.55,.3,1.25);label(root,'육지',1.55,.3,1.25);
      return out((v,t)=>{
        hideGroups(gs,v);sun.material= v?C.white:mat(0xffc554,'glow');
        const route=routes[v], lengths=[];let total=0;
        for(let i=1;i<route.length;i++){const a=v3(...route[i-1]),b=v3(...route[i]);lengths.push(a.distanceTo(b));total+=lengths[i-1];}
        beads.forEach((o,i)=>{let d=mod(t*.8+i*total/12,total);for(let j=0;j<lengths.length;j++){
          if(d<=lengths[j]){o.position.copy(v3(...route[j]).lerp(v3(...route[j+1]),d/lengths[j]));break;}d-=lengths[j];}});
      },v=>v?'밤에는 육지가 빨리 식어 육지에서 바다로 바람이 불 수 있어.':'낮에는 육지가 빨리 데워져 바다에서 육지로 바람이 불어.');
    }
    if(type==='energy'){
      const lights=[-1.8,0,1.8].map(x=>bulb(root,x,.25,0,true));
      const glows=[-1.8,0,1.8].map(x=>ball(root,x,.85,0,.45,.45,.45,mat(0xffd063,'glass')));
      const hot=mat(0xffc050,'glow'),filaments=[];lights.forEach(g=>g.traverse(o=>{if(o.material===hot)filaments.push(o);}));
      label(root,'10 W',-1.8,1.8,0);label(root,'10 W',0,1.8,0);label(root,'10 W',1.8,1.8,0);
      return out(v=>{glows.forEach(g=>g.visible=v>0);filaments.forEach(o=>o.material=v?hot:C.rock);},v=>'10 W 전등 3개를 '+v+'시간 켜면 '+(30*v)+' Wh의 전기 에너지를 써.');
    }
    if(type==='acid'){
      beaker(root,0,0,0,true);
      const papers=[group(root),group(root)];
      papers.forEach((g,i)=>{
        g.position.set(i? .25:-.25,.6,0);box(g,0,.45,0,.17,1.2,.035,i?C.red:C.blue);
      });
      const submerged=[box(papers[0],0,0,.026,.17,.48,.015,C.blue),box(papers[1],0,0,.026,.17,.48,.015,C.red)];
      label(root,'두 리트머스 종이',0,2.1,0);
      return out(v=>{
        submerged[0].material=v===0?C.red:C.blue;submerged[1].material=v===2?C.blue:C.red;
      },v=>['산성 용액에서는 푸른 리트머스 종이가 붉게 변해.','중성에서는 두 리트머스 종이 모두 원래 색을 유지해.','염기성 용액에서는 붉은 리트머스 종이가 푸르게 변해.'][v]);
    }
    if(type==='speed'){
      round(root,0,.07,0,6.1,.14,1.8,wood);
      for(let i=0;i<=10;i++)box(root,-2.8+i*.56,.15,0,.015,.01,1.65,C.metal);
      const carts=[group(root),group(root)];
      carts.forEach((g,i)=>{
        g.position.z=i?.43:-.43;round(g,0,.34,0,.52,.28,.42,i?C.orange:C.green);
        for(const x of [-.17,.17]){const wheel=cyl(g,x,.2,0,.1,.1,.49,C.dark);wheel.rotation.x=Math.PI/2;}
      });
      label(carts[0],'A · 4 m/s',0,.87,0);label(carts[1],'B · 6 m/s',0,1.19,0);
        // The front enters at 0 s. Show the rear clearing the far edge during the last passage.
        const bridge=G(),near=-2.49,far=1.75;
        box(bridge,(near+far)/2,.161,0,far-near,.012,1.79,C.sand);
        for(const z of [-.88,.88]){
          rod(bridge,[near,.21,z],[far,.21,z],.025,C.metal);
          for(let i=0;i<=6;i++)rod(bridge,[near+(far-near)*i/6,.16,z],[near+(far-near)*i/6,.29,z],.025,C.metal);
        }
        label(bridge,'다리 입구',near,1.68,-.68);label(bridge,'다리 끝',far,1.68,-.68);
        let crossing=false;
        return out((v,t,sel,part)=>{
          bridge.visible=crossing=part===3;
          carts[0].position.x=-2.75+v*4/48*5.4;carts[1].position.x=-2.75+v*6/48*5.4;
        },v=>crossing?(v<6?'주황색 수레의 앞부분이 다리 끝을 지날 때 뒤쪽도 살펴보자.':v===6?'앞부분은 다리 끝을 지났지만 뒤쪽은 아직 다리 위에 있어.':'수레의 뒤쪽까지 다리 끝을 지나야 완전히 건넌 거야.'):
          v?'같은 '+v+'초 동안 A는 '+(4*v)+' m, B는 '+(6*v)+' m를 이동해. B가 더 빠르지.':'두 수레가 같은 곳에서 출발해.');
    }
    if(type==='plant'){
      const p=plant(root,0,0,0,1.1);
      for(let i=0;i<5;i++)curve(p,[[0,.48,0],[(seed(i)-.5)*.25,.42,(seed(i+8)-.5)*.25],[(seed(i+4)-.5)*.36,.28,0]],.014,C.sand);
      const drops=Array.from({length:9},()=>ball(root,0,0,0,.045,.065,.045,C.blue));
      ball(root,-2.1,2.1,0,.29,.29,.29,mat(0xffc554,'glow'));
      label(root,'물의 이동',1.45,1.7,0);
      return out((v,t)=>{drops.forEach((o,i)=>o.position.set(.01, .53+mod(i/9+t*(.09+v*.002),1)*1.9,.055));},v=>'뿌리에서 흡수한 물은 줄기를 지나 잎으로 이동해.');
    }
    if(type==='rotation'){
      const daily=group(root),year=group(root);
      const globe=group(daily);globe.position.y=.92;
      ball(globe,0,0,0,.58,.58,.58,C.blue);
      ball(globe,-.18,.16,.48,.24,.18,.1,C.leaf);ball(globe,.22,-.13,.48,.18,.26,.1,C.leaf);
      const spin=tor(daily,0,.92,0,.72,.023,C.orange,true);
      arrow(daily,[.62,.92,.32],[.71,.92,0],C.orange,.03);
      ball(daily,2.2,1.15,0,.29,.29,.29,mat(0xffbe48,'glow'));
      const orbit=tor(year,0,.1,0,1.6,.025,C.metal,true);
      ball(year,0,.45,0,.3,.3,.3,mat(0xffbe48,'glow'));
      const traveler=group(year);ball(traveler,0,.45,0,.3,.3,.3,C.blue);ball(traveler,.04,.52,.24,.15,.18,.07,C.leaf);
      label(daily,'서쪽에서 동쪽으로 자전',0,1.9,0,'#a36116',.3);
      label(year,'태양 주위를 공전',0,1.6,0);
      return out((v,t)=>{hideGroups([daily,year],v);globe.rotation.y=t*.65;traveler.position.set(1.6*Math.cos(t*.5),0,1.6*Math.sin(t*.5));},v=>v?'지구가 태양 주위를 공전하면 같은 시각에 보이는 밤하늘의 방향이 계절마다 달라져.':'지구가 서쪽에서 동쪽으로 자전해서 천체는 동쪽에서 서쪽으로 움직이는 것처럼 보여.');
    }
    return null;
  }


  window.runLab3D=function(container,type){
    if(!container||!S[type]||!window.THREE)return null;
    const T=window.THREE, spec=S[type], resources=new Set();
    let renderer, environmentTarget, pmrem, cube, observer, resizeObserver, frame=0, fallback=null, disposed=false;
    const canvasEl=document.createElement('canvas');
    try {
      renderer=new T.WebGLRenderer({canvas:canvasEl,antialias:true,alpha:true,powerPreference:'high-performance'});
      if(!renderer.getContext())throw Error('WebGL unavailable');
    } catch(e){if(renderer)renderer.dispose();return null;}
    const cleanupGPU=()=>{
      resources.forEach(o=>{try{o.dispose();}catch(e){}});resources.clear();
      if(environmentTarget)environmentTarget.dispose();if(pmrem)pmrem.dispose();if(cube)cube.dispose();
      renderer.dispose();if(renderer.forceContextLoss)renderer.forceContextLoss();
    };
    let scene,camera,turntable,model,kit;
    try {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7));
      renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
      renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.98;
      renderer.setClearColor(0x000000,0);
      scene=new T.Scene();camera=new T.PerspectiveCamera(35,1,.1,80);
      camera.position.set(...(type==='balance'?[0,3.4,9.4]:type==='light'?[-5,3.1,8.3]:[3.6,3.8,8.5]));camera.lookAt(0,.83,0);
      try{
        cube=envCube(T);pmrem=new T.PMREMGenerator(renderer);pmrem.compileCubemapShader();
        environmentTarget=pmrem.fromCubemap(cube);scene.environment=environmentTarget.texture;
        scene.environmentIntensity=.85;
      }catch(e){scene.environment=null;}
      scene.add(new T.HemisphereLight(0xe3f8ff,0xd7c9a9,1.12));
      const key=new T.DirectionalLight(0xfff1d5,2.65);key.position.set(-3.5,7,4);key.castShadow=true;
      key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-6;key.shadow.camera.right=6;
      key.shadow.camera.top=6;key.shadow.camera.bottom=-6;key.shadow.normalBias=.025;key.shadow.bias=-.0002;scene.add(key);
      const rim=new T.DirectionalLight(0xb9efff,1.7);rim.position.set(3,4,-5);scene.add(rim);
      const fill=new T.DirectionalLight(0xffe6ba,.48);fill.position.set(5,2,1);scene.add(fill);
      turntable=new T.Group();scene.add(turntable);
      kit=makeKit(T,turntable,camera,resources);
      kit.round(turntable,0,-.16,0,7.15,.32,4.05,kit.wood,.1);
      kit.round(turntable,0,-.34,0,7.02,.1,3.94,kit.C.dark,.035);
      const floor=new T.Mesh(new T.PlaneGeometry(200,200),new T.ShadowMaterial({opacity:.19}));
      resources.add(floor.geometry);resources.add(floor.material);floor.rotation.x=-Math.PI/2;floor.position.y=-.405;floor.receiveShadow=true;scene.add(floor);
      model=models(kit,type);
      if(!model)throw Error('Unknown model');
    }catch(e){cleanupGPU();return null;}
    const root=document.createElement('section');root.className='l3-lab';
    root.innerHTML='<div class="l3-stage"><span class="l3-hint" aria-hidden="true">드래그로 돌려 보기</span></div>'+
      '<div class="l3-controls"><button type="button" class="l3-play"></button><button type="button" class="l3-reset">시점 초기화</button><div class="l3-input"></div></div>'+
      '<p class="l3-caption" aria-live="off"></p>';
    const stage=root.querySelector('.l3-stage'),play=root.querySelector('.l3-play'),reset=root.querySelector('.l3-reset'),
      input=root.querySelector('.l3-input'),caption=root.querySelector('.l3-caption');
    stage.prepend(canvasEl);canvasEl.tabIndex=0;canvasEl.setAttribute('role','img');
    canvasEl.setAttribute('aria-label',spec[0]+' 입체 모형. 방향키로 시점을 돌릴 수 있어.');
    let fields=[],modes=[],range=null,value,selected=0,clock=0,angle=0,pitch=0,drag=null,visible=true,prev=0,drawTime=0,lastKey='',offset=0;
    const mq=window.matchMedia('(prefers-reduced-motion: reduce)');
    let running=!mq.matches;
    const mode=spec[1]==='modes',multi=spec[1]==='fields',dual=spec[1]==='dual';
    if(mode){
      value=0;input.innerHTML='<div class="l3-modes" role="group" aria-label="'+esc(spec[0])+'">'+spec[2].map((v,i)=>'<button type="button" data-l3-mode="'+i+'">'+esc(v)+'</button>').join('')+'</div>';
      modes=[...input.querySelectorAll('button')];
    }else if(multi){
      value={};input.className='l3-fields';
      input.innerHTML=spec[2].map(([key,label,min,max,initial,unit])=>{
        value[key]=initial;
        return '<div><label for="l3-'+type+'-'+key+'">'+esc(label)+' <output></output></label><input type="range" id="l3-'+type+'-'+key+'" data-l3-field="'+key+'" min="'+min+'" max="'+max+'" step="1"></div>';
      }).join('');
      fields=[...input.querySelectorAll('input')];
    }else{
      value=spec[4];input.className='l3-fields';
      input.innerHTML='<div style="grid-column:1/-1"><label for="l3-'+type+'-range">'+esc(spec[0])+' <output></output></label><input type="range" id="l3-'+type+'-range" min="'+spec[2]+'" max="'+spec[3]+'" step="1"></div>';
      range=input.querySelector('input');
      if(dual){
        input.insertAdjacentHTML('beforeend','<div class="l3-modes l3-methods" role="group" aria-label="실험 방식">'+spec[6].map((m,i)=>'<button type="button" data-l3-mode="'+i+'">'+esc(m)+'</button>').join('')+'</div>');
        modes=[...input.querySelectorAll('[data-l3-mode]')];
      }
    }
    const resize=()=>{
      if(disposed)return;
      const w=Math.max(1,stage.clientWidth||640),h=Math.max(1,stage.clientHeight||400);
      renderer.setSize(w,h,false);camera.aspect=w/h;camera.zoom=Math.min(1,camera.aspect/1.5);camera.updateProjectionMatrix();
      renderer.render(scene,camera);
    };
    function sync(){
      play.textContent=running?'Ⅱ 모형 멈춤':'▶ 모형 재생';play.setAttribute('aria-label',running?'모형 일시 정지':'모형 재생');
      modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===(dual?selected:value))));
      if(range){range.value=value;const s=value+spec[5];range.previousElementSibling.querySelector('output').textContent=s;range.setAttribute('aria-valuetext',s);}
      fields.forEach(el=>{const f=spec[2].find(x=>x[0]===el.dataset.l3Field);el.value=value[f[0]];
        el.previousElementSibling.querySelector('output').textContent=value[f[0]]+f[5];el.setAttribute('aria-valuetext',value[f[0]]+f[5]);});
    }
    function paint(){
      model.update(value,clock,selected,narratedPart);
      const text=model.describe(value,selected);
      if(text!==lastKey){caption.textContent=text;lastKey=text;}
      turntable.rotation.order='YXZ';turntable.rotation.y=angle+(!mq.matches&&type!=="balance"?Math.sin(clock*.55)*.075:0);
      turntable.rotation.x=pitch;renderer.render(scene,camera);
    }
    function animate(ts){
      frame=0;if(disposed||!visible)return;
      if(running&&guided)applyCue(timeline());
      else if(running){
        if(prev)clock+=Math.min(.05,(ts-prev)/1000);prev=ts;
        if(mode){value=Math.floor((clock+offset)/4.5)%spec[2].length;}
        else if(multi){value.rd=1+Math.round(4*(.5-.5*Math.cos(clock*.7+Math.PI/2)));}
        else{
          const lo=spec[2],hi=spec[3],span=hi-lo;
          if(type==='phase')value=lo+Math.floor(mod(clock*1.1+offset,span+1));
          else value=clamp(Math.round(lo+span*(.5-.5*Math.cos(clock*.55+offset))),lo,hi);
        }
      }
      if(ts-drawTime>28){sync();paint();drawTime=ts;}
      if(running||drag)frame=requestAnimationFrame(animate);
    }
    function schedule(){if(!disposed&&visible&&!frame){prev=0;frame=requestAnimationFrame(animate);}}
    function setRunning(on){
      running=on;cancelAnimationFrame(frame);frame=0;prev=0;
      if(on){
        if(mode)offset=value*4.5-clock;
        else if(range){
          if(type==='phase')offset=value-spec[2]-clock*1.1;
          else offset=Math.acos(clamp(1-2*(value-spec[2])/(spec[3]-spec[2]),-1,1))-clock*.55;
        }
      }
      sync();paint();if(on)schedule();
    }
    // Manual experiments stay untouched until the learner seeks or starts a new playback.
    let narratedPart=0,timeline=null,guided=false,manual=false,lastStep='';
    function applyCue(cue){
      const sample=labFrame(type,cue,mq.matches);
      value=sample.value;clock=cue.time;selected=sample.selected;narratedPart=cue.part;
    }
    function follow(cue,force,read){
      if(fallback){fallback.follow?.(cue,force,read);return;}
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
    function onReset(){angle=0;pitch=0;paint();}
    function onMode(e){detach();const n=Number(e.currentTarget.dataset.l3Mode);if(dual)selected=n;else value=n;setRunning(false);}
    function onRange(){detach();value=Number(range.value);setRunning(false);}
    function onField(e){detach();value[e.currentTarget.dataset.l3Field]=Number(e.currentTarget.value);setRunning(false);}
    function down(e){if(e.button!==0&&e.pointerType==='mouse')return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,turned:getComputedStyle(canvasEl).getPropertyValue('--rotated').trim()==='1'};
      canvasEl.setPointerCapture(e.pointerId);canvasEl.focus({preventScroll:true});}
    function move(e){if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;angle+=(drag.turned?dy:dx)*.009;
      pitch=clamp(pitch+(drag.turned?-dx:dy)*.006,-.42,.42);drag.x=e.clientX;drag.y=e.clientY;paint();}
    function up(e){if(drag&&drag.id===e.pointerId)drag=null;}
    function keydown(e){
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;
      e.preventDefault();if(e.key==='Home'){onReset();return;}
      if(e.key==='ArrowLeft')angle-=.12;if(e.key==='ArrowRight')angle+=.12;
      if(e.key==='ArrowUp')pitch=clamp(pitch-.08,-.42,.42);if(e.key==='ArrowDown')pitch=clamp(pitch+.08,-.42,.42);paint();
    }
    function motion(){if(guided)follow(timeline(),true,timeline);else if(mq.matches)setRunning(false);}
    function contextLost(e){
      e.preventDefault();if(disposed)return;
      const shouldFallback=typeof window.runExperiment==='function';
      dispose();if(shouldFallback&&container.isConnected)fallback=window.runExperiment(container,type);
    }
    play.addEventListener('click',onPlay);reset.addEventListener('click',onReset);
    modes.forEach(b=>b.addEventListener('click',onMode));fields.forEach(el=>el.addEventListener('input',onField));
    if(range)range.addEventListener('input',onRange);
    canvasEl.addEventListener('pointerdown',down);canvasEl.addEventListener('pointermove',move);
    canvasEl.addEventListener('pointerup',up);canvasEl.addEventListener('pointercancel',up);
    canvasEl.addEventListener('keydown',keydown);canvasEl.addEventListener('webglcontextlost',contextLost);
    if(mq.addEventListener)mq.addEventListener('change',motion);
    function dispose(){
      if(disposed)return;disposed=true;cancelAnimationFrame(frame);
      if(observer)observer.disconnect();if(resizeObserver)resizeObserver.disconnect();
      window.removeEventListener('resize',resize);
      play.removeEventListener('click',onPlay);reset.removeEventListener('click',onReset);
      modes.forEach(b=>b.removeEventListener('click',onMode));fields.forEach(el=>el.removeEventListener('input',onField));
      if(range)range.removeEventListener('input',onRange);
      canvasEl.removeEventListener('pointerdown',down);canvasEl.removeEventListener('pointermove',move);
      canvasEl.removeEventListener('pointerup',up);canvasEl.removeEventListener('pointercancel',up);
      canvasEl.removeEventListener('keydown',keydown);canvasEl.removeEventListener('webglcontextlost',contextLost);
      if(mq.removeEventListener)mq.removeEventListener('change',motion);
      cleanupGPU();root.remove();
    }
    container.replaceChildren(root);
    if(!multi&&!mode&&range){
      offset=type==='phase'?value-spec[2]:Math.acos(clamp(1-2*(value-spec[2])/(spec[3]-spec[2]),-1,1));
    }
    if('ResizeObserver' in window){resizeObserver=new ResizeObserver(resize);resizeObserver.observe(stage);}
    else window.addEventListener('resize',resize);
    if('IntersectionObserver' in window){
      observer=new IntersectionObserver(entries=>{
        visible=entries[0].isIntersecting;
        if(!visible){cancelAnimationFrame(frame);frame=0;prev=0;}
        else if(running)schedule();
      },{rootMargin:'80px'});observer.observe(stage);
    }
    sync();paint();resize();if(running)schedule();
    function end(){if(fallback){fallback();fallback=null;}dispose();}
    end.follow=follow;return end;
  };
})();
