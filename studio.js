(function(){
const bottle=(x,y,color,scale=1)=>'<g transform="translate('+x+' '+y+') scale('+scale+')"><ellipse cy="2" rx="23" ry="4" fill="#194f52" opacity=".18"/><rect x="-20" y="-58" width="40" height="59" rx="10" fill="'+color+'"/><rect x="-16" y="-67" width="32" height="13" rx="4" fill="#2e6363"/><rect x="-20" y="-38" width="40" height="23" fill="#fff8d9"/><rect x="-12" y="-32" width="23" height="3" fill="#588177"/><rect x="-12" y="-26" width="15" height="2" fill="#9dbab3"/><path d="M-13 -48v39" stroke="white" opacity=".36" stroke-width="5" stroke-linecap="round"/></g>';
const tube=(x,k)=>'<g transform="translate('+x+' 0)"><rect x="-12" y="298" width="24" height="104" rx="12" fill="url(#gl)" stroke="white" stroke-width="2"/><path d="M-10 337h20v53a10 10 0 0 1-20 0z" fill="'+k+'"/><ellipse cy="337" rx="10" ry="3" fill="white" opacity=".4"/><path d="M-6 312v75" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/><rect x="-15" y="294" width="30" height="7" rx="3" fill="#effffe" stroke="#87b7ad"/></g>';
const scene=()=>'<svg viewBox="0 0 790 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true" class="room"><defs>'+
'<linearGradient id="sun" x2="0" y2="1"><stop stop-color="#86d6ed"/><stop offset="1" stop-color="#fff8cd"/></linearGradient><linearGradient id="wall" x2="1" y2=".4"><stop stop-color="#dbf4eb"/><stop offset="1" stop-color="#86c3ba"/></linearGradient><linearGradient id="wood" x2="0" y2="1"><stop stop-color="#ffedc2"/><stop offset="1" stop-color="#e6a85f"/></linearGradient><linearGradient id="gl"><stop stop-color="#70c2c5" stop-opacity=".75"/><stop offset=".23" stop-color="#fff" stop-opacity=".8"/><stop offset=".6" stop-color="#d5f9ff" stop-opacity=".3"/><stop offset="1" stop-color="#6ca9b9" stop-opacity=".78"/></linearGradient><linearGradient id="leaf" x2=".3" y2="1"><stop stop-color="#c3db6b"/><stop offset="1" stop-color="#399773"/></linearGradient><radialGradient id="orb" cx=".35" cy=".28"><stop stop-color="#c4f3ff"/><stop offset="1" stop-color="#268eae"/></radialGradient></defs>'+
'<path fill="url(#wall)" d="M0 0H790V440H0z"/><path d="M-30 0h530v291H-30z" fill="url(#sun)"/><path fill="#fff" opacity=".68" d="M0 95q25-60 80-30Q138-6 194 65q52-5 59 30zm230 62q25-60 95-41 58-53 97 2 33-1 52 39z"/><path d="M0 228q118-132 210-48 64-54 106 16 60-94 120-16 84-21 102 70v54H0" fill="#b6db93"/><path d="M0 274q70-99 157-34 64-66 121-10 105-46 123 6 70-73 117-32v95H0" fill="#7abe9c"/><path stroke="#609e97" stroke-width="24" opacity=".55" d="M140-4v293M339-4v293M497-4v293M0 116H497"/><path stroke="#f5fff6" stroke-width="15" d="M137-4v293M336-4v293M494-4v293M0 113H497"/><path d="M0 281H515v17H0z" fill="#fff7e0"/><path fill="#f9ffcf" opacity=".24" d="M49 0h125l331 404H297zM205 0h33l270 317h-42z"/>'+
'<g fill="#588e86" opacity=".28"><path d="M557 138h243v35H582zM557 254h243v36H582z"/></g><path d="M547 121h244v17H547zm0 117h244v17H547z" fill="url(#wood)"/><path d="M548 121h245m-245 117h245" stroke="#fff5cc" stroke-width="5"/>'+
bottle(599,119,'#dd8458',1.08)+bottle(650,119,'#328e83',.9)+bottle(695,119,'#edb34d',.78)+
'<g transform="translate(733 120)"><path d="M-5-2v-90h13V-2z" fill="#fff1cd"/><path d="M11-2v-82h15v82z" fill="#147d7a"/><path d="M28-2v-92h16v92z" fill="#ed825e"/><path d="M-4-70h12m4 12h14m3-12h14" stroke="white" stroke-width="3"/></g><path d="M0 308H790V440H0z" fill="#629d97"/><path d="M0 306H790" stroke="#e8eedc" stroke-width="15"/><path d="M0 347H790M595 317v100M749 317v103" stroke="#4e8c88" stroke-width="3"/>'+
'<g transform="translate(604 236)"><path d="M-10 0h27M3 0v-18M-28-76a38 38 0 0 0 60 44" stroke="#2d6372" stroke-width="6" fill="none"/><g transform="rotate(-19 3 -54)"><circle cx="3" cy="-54" r="33" fill="url(#orb)"/><path d="M-26-68q20-27 39-15l-5 12-14 6 6 13-13 4-7-6zM18-73l14 14-4 19-13 13-2-12-10-6 3-14z" fill="#c3dc79"/><path d="M-29-54h64M4-87Q-21-55 4-22Q28-55 4-87" stroke="white" opacity=".43" fill="none"/></g></g>'+
'<g transform="translate(713 237)"><path d="M0-28Q-48-44-56-80Q-4-81 0-28M0-30Q-28-86 0-92Q22-58 0-30M1-25Q20-88 55-73Q51-34 1-25" fill="url(#leaf)"/><path d="M-31-39h62L23 0h-46z" fill="#f0d4a7"/><rect x="-35" y="-45" width="70" height="12" rx="3" fill="#fff7e0"/></g>'+
'<path d="M124 301h103v-22H124z" fill="#fff6d6"/><path d="M120 278h110v25H120" fill="none" stroke="#f79057" stroke-width="5"/><path d="M152 255h87v22h-87z" fill="#fff7d6" stroke="#558fbf" stroke-width="4"/>'+
'<g transform="translate(72 -9)"><path d="M0 0v51" stroke="#4f7772" stroke-width="4"/><path d="M-65 88q7-45 65-45t65 45" fill="#226a66"/><ellipse cy="87" rx="65" ry="8" fill="#fff6c8"/><path d="M-20 87q20 25 40 0" fill="#fffce8"/></g></svg>';
function scientist(variant){
 const file=variant===1?'teach':variant===2?'hello':'experiment';
 const base='M0 0H310V117L247 117Q235 132 222 151Q213 165 205 174Q200 190 207 207Q214 228 226 246L236 300H85L96 250Q106 229 112 210Q120 190 120 174Q112 160 102 144Q92 124 82 105H0Z';
 const left='M0 103H88Q99 125 110 148Q118 160 130 170L128 192Q122 214 108 229L96 251H0Z';
 const right='M310 112H243Q234 130 218 148Q207 162 197 173L196 193Q203 217 215 231L228 254H310Z';
 const mask=(id,d)=>'<clipPath id="'+id+'"><path d="'+d+'"/></clipPath>';
 const armL='<g class="arm arm-left"><use href="#actor" clip-path="url(#leftArm)"/></g>';
 const armR=file==='experiment'?'<g class="arm arm-right"><use href="#actor" clip-path="url(#rightArm)"/><g class="fizz-set" fill="#fff"><circle class="fizz" cx="248" cy="225" r="2.2"/><circle class="fizz late" cx="255" cy="229" r="1.7"/></g></g>':'';
 const body=file==='experiment'?'<use href="#actor" clip-path="url(#baseBody)"/>':'<use href="#actor" clip-path="url(#gestureBody)"/>';
 const gestureBody='M0 0H310V300H85L96 250Q106 229 112 210Q120 190 120 174Q112 160 102 144Q92 124 82 105H0Z';
 return '<svg class="scientist '+file+'" viewBox="0 0 310 300" aria-hidden="true"><defs>'+
  '<image id="actor" href="assets/'+file+'.png" x="0" y="0" width="310" height="438"/>'+
  mask('baseBody',base)+mask('gestureBody',gestureBody)+mask('leftArm',left)+mask('rightArm',right)+
  '<clipPath id="mouthClip"><path d="M140 130 Q158 134 175 128 Q169 143 156 146 Q147 144 140 130Z"/></clipPath></defs>'+
  body+armL+armR+
  (file==='experiment'?'<g class="fizz-set" fill="#f3ffbc"><circle class="fizz" cx="63" cy="168" r="1.7"/><circle class="fizz late" cx="68" cy="186" r="1.9"/></g>':'')+
  '<path class="speaking" d="M140 130 Q158 134 175 128 Q169 143 156 146 Q147 144 140 130Z" fill="#5e272b" clip-path="url(#mouthClip)"/>'+
  '</svg>';
}
function bench(){return '<svg viewBox="0 0 790 440" preserveAspectRatio="xMidYMid slice" class="bench" aria-hidden="true"><path d="M0 371H790V440H0Z" fill="url(#wood)"/><path d="M0 372H790M0 425H790" stroke="#fff6cf" stroke-width="4"/><path d="M0 430H790" stroke="#d6995c" stroke-width="21"/><ellipse cx="605" cy="410" rx="101" ry="8" fill="#9c6436" opacity=".27"/><rect x="524" y="321" width="156" height="11" rx="3" fill="#82573f"/>'+['#108c9c','#f5af28','#ec664d','#57aa8b'].map((c,i)=>tube(549+i*36,c)).join('')+'<path d="M525 331h155M525 405h155M529 326v80M676 326v80" stroke="#b97a43" stroke-width="10" stroke-linecap="round"/><path d="M524 325h156M524 400h156" stroke="#f5cb85" stroke-width="3"/>'+
'<g transform="translate(237 400)"><ellipse cy="3" rx="63" ry="9" fill="#947439" opacity=".22"/><path d="M-14-115h28v46l37 56Q57 0 41 0h-82q-16 0-10-13l37-56z" fill="url(#gl)" stroke="#fafffa" stroke-width="3"/><path d="M-26-46Q-5-41 26-46l20 32Q53-4 38-4h-76q-15 0-8-10z" fill="#0ab6bd"/><ellipse cy="-46" rx="26" ry="5" fill="#70efd8"/><rect x="-18" y="-119" width="36" height="8" rx="4" fill="#eafff9" stroke="#92c4c7"/><path d="M-8-105v40l-23 41" stroke="#fff" stroke-width="6" fill="none" opacity=".68" stroke-linecap="round"/><path d="M14-37h10m-4 10h10m-5 11h11" stroke="#fff" stroke-width="2"/><g fill="#fff"><circle class="fizz" cx="4" cy="-20" r="4"/><circle class="fizz late" cx="-10" cy="-25" r="3"/></g></g></svg>'}
let stageSerial=0;
window.studio=function(variant=0,line=''){
 const n=++stageSerial, v=[0,1,2].includes(Number(variant))?Number(variant):0;
 const clean=String(line).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const markup='<div class="stage play v'+v+'">'+scene()+scientist(v)+bench()+(line?'<div class="speech">'+clean+'</div>':'')+'</div>';
 return markup.replace(/id="([^"]+)"/g,(_,id)=>'id="st'+n+'-'+id+'"')
  .replace(/href="#([^"]+)"/g,(_,id)=>'href="#st'+n+'-'+id+'"')
  .replace(/url\(#([^)]+)\)/g,(_,id)=>'url(#st'+n+'-'+id+')');
};
})();
