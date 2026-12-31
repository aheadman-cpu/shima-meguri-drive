'use strict';
// ===== 進行・操作・描画 =====
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const renderer=new THREE.WebGLRenderer({canvas:$('view'),antialias:true,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const cam=new THREE.PerspectiveCamera(60,1,.4,7000),rear=new THREE.PerspectiveCamera(26,3.5,.5,7000),rt=new THREE.WebGLRenderTarget(280,80);
rt.texture.wrapS=THREE.RepeatWrapping;rt.texture.repeat.x=-1;rt.texture.offset.x=1;
const sunL=new THREE.DirectionalLight('#fff',2.6),hemi=new THREE.HemisphereLight('#c4def2','#8a8a68',1.7);sunL.castShadow=true;sunL.shadow.mapSize.set(2048,2048);const sc=sunL.shadow.camera;sc.left=sc.bottom=-70;sc.right=sc.top=70;sc.near=1;sc.far=420;sunL.shadow.bias=-.0006;sunL.shadow.normalBias=.35;scene.add(sunL,sunL.target,hemi);

const S={x:0,z:0,h:0,v:0,y:0,eng:'off',engT:0,rpm:0,steer:0,thr:0,brk:0,bl:0,blT:0,blOn:false,turned:0,light:0,wip:0,auto:false,assist:true,cam:0,tod:15.4,flow:true,weather:0,season:0,color:0,snd:true,radio:0,car:0,help:1,gain:1,spd:1,hold:0,flip:false,hv:0,st:0,pitch:0,roll:0,revT:0,idx:0,lean:0,dive:0,started:false};
let W=0,wetness=0,cover=.3; // 雨量、路面の濡れ、雲量(なめらかに変化)
const keep=['assist','flow','weather','season','color','snd','cam','car','help','gain','spd','hold','flip'];
try{const o=JSON.parse(localStorage.getItem('shima-drive')||'{}');keep.forEach(k=>{if(k in o&&typeof o[k]===typeof S[k])S[k]=o[k]});if(o.assist===false&&!('help'in o))S.help=0;for(const[k,n]of[['car',6],['help',3],['gain',3],['spd',3],['hold',2]])S[k]=clamp(S[k]|0,0,n-1)}catch(e){}
const save=()=>{try{localStorage.setItem('shima-drive',JSON.stringify(Object.fromEntries(keep.map(k=>[k,LC.on&&k in LC.bak?LC.bak[k]:S[k]]))))}catch(e){}};

// ---- 時刻ごとの空と光 ----
const TOD=[[0,'#0a1130','#22345c','#a9bfe8',.5,'#4a5f96',1.6],[4.6,'#0f1a42','#30406c','#a9bfe8',.4,'#4a5f96',1.6],[5.7,'#3e62a4','#f2b48e','#ffb27a',1.1,'#8f96bd',1.25],[7.2,'#3f8fd6','#cfe6ee','#ffe3b8',2.4,'#b8d6ee',1.6],[12,'#2577cd','#bfe0ef','#fff5e4',3,'#c4def2',1.75],[15.8,'#3480cc','#d3e4e4','#ffeac6',2.8,'#c4d8ea',1.6],[17.7,'#46609f','#ffa468','#ff9a50',2,'#a894b0',1.25],[18.8,'#232f66','#a0688a','#c07a86',.5,'#5c5a90',1.1],[20,'#0a1130','#22345c','#a9bfe8',.5,'#4a5f96',1.6],[24,'#0a1130','#22345c','#a9bfe8',.5,'#4a5f96',1.6]].map(k=>[k[0],C(k[1]),C(k[2]),C(k[3]),k[4],C(k[5]),k[6]]);
const cA=new THREE.Color(),sunD=new THREE.Vector3();let night=0,lum=1;
function sky_(){const t=S.tod;let i=0;while(i<TOD.length-2&&t>=TOD[i+1][0])i++;const a=TOD[i],b=TOD[i+1],f=(t-a[0])/(b[0]-a[0]);
  night=t<12?1-sstep(4.8,6.2,t):sstep(17.9,19.6,t);const ov=sstep(.35,1,cover);lum=lerp(1,.08,night)*lerp(1,.72,ov);
  const gr=cA.set('#aebcc4').multiplyScalar(lerp(1,.07,night)).lerp(C('#c98f78'),t>16.8&&t<18.8?.2:0).clone();
  SKY.top.value.copy(a[1]).lerp(b[1],f).lerp(gr.clone().multiplyScalar(.72),ov*.88);SKY.hor.value.copy(a[2]).lerp(b[2],f).lerp(gr,ov*.9);
  SKY.sunC.value.copy(a[3]).lerp(b[3],f);SKY.night.value=night*(1-ov);SKY.cover.value=cover;SKY.cloudC.value.set('#ffffff').lerp(SKY.sunC.value,.25+(t>16.5&&t<19||t>5&&t<6.8?.45:0)).multiplyScalar(lerp(1,.16,night)*lerp(1,.74,ov));
  const w=(t-6)/12*Math.PI;sunD.set(Math.cos(w)*.92,Math.sin(w),.42).normalize();SKY.sun.value.copy(sunD);
  const ld=sunD.y>.03?sunD:SKY.moon.value;sunL.color.copy(SKY.sunC.value);sunL.intensity=lerp(a[4],b[4],f)*lerp(1,.13,ov);hemi.color.copy(a[5]).lerp(b[5],f);hemi.groundColor.copy(hemi.color).lerp(C(S.season===3?'#c8d4dc':'#8b8a62'),.6).multiplyScalar(lerp(.75,.5,night));hemi.intensity=lerp(a[6],b[6],f)*lerp(1,1.12,ov);
  scene.fog.color.copy(SKY.hor.value);scene.fog.density=lerp(.00028,.00075,ov)+W*.0011;seaU.fogD.value=scene.fog.density;seaU.light.value=lum;
  const D=170,sh=Math.max(ld.y,.16);const f0=F(),fh=flying()||inPlane()||riding()?WK.h:WK.on?WK.cy:S.h,fo=WK.on?12:28;sunL.target.position.set(f0.x+Math.sin(fh)*fo,f0.y,f0.z+Math.cos(fh)*fo);
  // 影のちらつき防止に位置を量子化
  const q=.5;sunL.target.position.set(Math.round(sunL.target.position.x/q)*q,Math.round(f0.y),Math.round(sunL.target.position.z/q)*q);sunL.position.copy(sunL.target.position).add(new THREE.Vector3(ld.x,sh,ld.z).normalize().multiplyScalar(D));
  const n=sstep(.15,.7,Math.max(night,ov*.35));nightMats.forEach(([m,k])=>m.emissiveIntensity=n*k);set.glowM.opacity=n*.85;set.poolM.opacity=n*.75;set.pools.forEach(p=>p.off=n<.02);set.beamM.uniforms.o.value=night*.3;set.beam.visible=night>.02;
  set.roadM.color.setScalar(lerp(1,.62,wetness));set.roadM.specular.setScalar(wetness*.42);set.roadM.shininess=lerp(4,60,wetness);{const l=lerp(1,.32,night);BUS.yel.color.set('#f5c21b').multiplyScalar(l);BUS.wordM.color.setScalar(l)}
  fallU.lum.value=lerp(1,.45,night)}

// ---- メーター ----
const mg=$('meter').getContext('2d'),mTex=new THREE.CanvasTexture($('meter'));mTex.colorSpace=THREE.SRGBColorSpace;mTex.generateMipmaps=false;mTex.minFilter=THREE.LinearFilter;meterMesh.material.map=mTex;meterMesh.material.transparent=true;
function dial(x,r,max,stepN,val,label,unit){const g=mg,a0=2.36,a1=6.93,A=v=>a0+(a1-a0)*clamp(v/max,0,1),on=S.eng!=='off';g.fillStyle=on?(night>.5?'#f8e9bd':'#fff8e6'):'#cfcabb';g.beginPath();g.arc(x,150,r,0,7);g.fill();g.lineWidth=7;g.strokeStyle='#c9ced0';g.stroke();
  g.strokeStyle=g.fillStyle='#17383b';g.textAlign='center';g.textBaseline='middle';for(let v=0;v<=max;v+=stepN/2){const q=A(v),M=v%stepN===0;g.lineWidth=M?5:2.5;g.beginPath();g.moveTo(x+Math.cos(q)*(r-8),150+Math.sin(q)*(r-8));g.lineTo(x+Math.cos(q)*(r-(M?24:16)),150+Math.sin(q)*(r-(M?24:16)));g.stroke();if(M){g.font='700 21px "Zen Maru Gothic",sans-serif';g.fillText(v/unit,x+Math.cos(q)*(r-41),150+Math.sin(q)*(r-41))}}
  g.font='700 20px "Zen Maru Gothic",sans-serif';g.fillText(label,x,150+r*.42);const q=A(val);g.strokeStyle='#e2492f';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(x-Math.cos(q)*18,150-Math.sin(q)*18);g.lineTo(x+Math.cos(q)*(r-28),150+Math.sin(q)*(r-28));g.stroke();g.lineCap='butt';g.fillStyle='#17383b';g.beginPath();g.arc(x,150,13,0,7);g.fill()}
function meter(){const g=mg,on=S.eng!=='off';g.clearRect(0,0,700,300);g.fillStyle='#17383b';g.beginPath();g.roundRect(4,16,692,268,134);g.fill();const kmh=Math.abs(S.v)*3.6;
  dial(150,118,120,20,kmh,'km/h',1);dial(550,118,7000,1000,S.rpm,'×1000rpm',1000);
  const arrow=(x,d,l)=>{g.fillStyle=l?'#41e07a':'#2b5053';g.beginPath();g.moveTo(x+d*24,62);g.lineTo(x,40);g.lineTo(x,53);g.lineTo(x-d*20,53);g.lineTo(x-d*20,71);g.lineTo(x,71);g.lineTo(x,84);g.fill()};
  arrow(312,-1,S.blOn&&(S.bl===-1||S.bl===2));arrow(388,1,S.blOn&&(S.bl===1||S.bl===2));
  g.fillStyle='#fff8e6';g.textAlign='center';g.textBaseline='middle';g.font='900 66px "Zen Maru Gothic",sans-serif';g.fillText(Math.round(kmh),350,140);g.font='700 22px "Zen Maru Gothic",sans-serif';
  g.fillStyle=on?'#41e07a':'#ff8b74';g.fillText(S.eng==='on'?(S.v<-.2?'後退 R':S.auto?'おまかせ':'走行 D'):S.eng==='crank'?'始動中':'停止中',350,192);
  g.font='700 21px "Zen Maru Gothic",sans-serif';g.fillStyle=S.light===2?'#5fb4ff':S.light?'#41e07a':'#4d7477';g.fillText(['消灯','ロー','ハイ'][S.light],318,232);g.fillStyle=S.wip?'#41e07a':'#4d7477';g.fillText(['停止','弱','強'][S.wip]==='停止'?'拭—':'拭'+['','弱','強'][S.wip],384,232);
  g.fillStyle='#b9cfcf';g.font='700 19px "Zen Maru Gothic",sans-serif';const m=Math.floor(S.tod*6)*10;g.fillText(Math.floor(m/60)%24+':'+String(m%60).padStart(2,'0'),350,262);mTex.needsUpdate=true}

// ---- 地図 ----
let mapBg;function mapMake(){const c=mapBg=canvas(480,480,(g,w)=>{const d=g.createImageData(w,w);for(let j=0;j<w;j++)for(let i=0;i<w;i++){const o=(j*w+i)*4,h=ground((i/w-.5)*3480,(j/w-.5)*3480),X=(i/w-.5)*3480,Z=(j/w-.5)*3480,lk=Math.hypot(X-LAKE.x,Z-LAKE.z)<LAKE.r-15,q=h<0||lk?[74,163,184]:h<4?[234,215,166]:h<60?[136,186,96]:h<180?[92,146,82]:[166,160,140];d.data.set([...q,255],o)}g.putImageData(d,0,0);g.strokeStyle='#fffaf0';g.lineWidth=14;g.lineJoin='round';g.beginPath();road.s.forEach((q,i)=>{if(i%4===0)g.lineTo((q.x/3480+.5)*w,(q.z/3480+.5)*w)});g.closePath();for(const R of ROADS.slice(1)){R.s.forEach((q,i)=>g[i?'lineTo':'moveTo']((q.x/3480+.5)*w,(q.z/3480+.5)*w))}g.stroke();g.strokeStyle='#17383b';g.lineWidth=5;g.stroke();const W=q=>[(q.x/3480+.5)*w,(q.z/3480+.5)*w];g.beginPath();RW.s.forEach((q,i)=>{if(i%3===0)g.lineTo(...W(q))});g.closePath();g.strokeStyle='#5b4a8a';g.lineWidth=5;g.stroke();g.strokeStyle='#fff';g.lineWidth=2.6;g.setLineDash([7,7]);g.stroke();g.setLineDash([]);g.lineCap='round';g.strokeStyle='#5d6668';g.lineWidth=9;g.beginPath();g.moveTo(...W({x:-865,z:AIR.rz}));g.lineTo(...W({x:-95,z:AIR.rz}));g.stroke();g.lineWidth=5;g.beginPath();g.moveTo(...W({x:AIR.cw,z:AIR.cz}));g.lineTo(...W({x:AIR.cw,z:1560}));g.stroke()})}
function mapOn(g,w,big){const z=w/240,k=big?1.15:1,o=F();g.drawImage(mapBg,0,0,w,w);mapJob(g,z,big);if(big||WK.on)for(const p of HL.pads){const x=(p.x/3480+.5)*w,y=(p.z/3480+.5)*w,r=big?12:9;g.fillStyle='#1c5fae';g.strokeStyle='#fff';g.lineWidth=2.5;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke();g.fillStyle='#fff';g.font=`900 ${r*1.35}px "Zen Maru Gothic",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('H',x,y+1)}if(big||WK.on){const W=(x,z)=>[(x/3480+.5)*w,(z/3480+.5)*w];for(const q of RW.st){const[x,y]=W(RW.s[q.i].x,RW.s[q.i].z),r=big?7:5;g.fillStyle='#fff';g.strokeStyle='#5b4a8a';g.lineWidth=big?4:3;g.beginPath();g.roundRect(x-r,y-r,r*2,r*2,2);g.fill();g.stroke()}g.fillStyle='#5b4a8a';for(const q of TR.list){const[x,y]=W(q.c[1].position.x,q.c[1].position.z);g.beginPath();g.arc(x,y,big?6:5,0,7);g.fill()}const[x,y]=W(AIR.rx,1520);g.font=`900 ${big?26:20}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#1c5fae';g.strokeStyle='#fff';g.lineWidth=4;g.strokeText('✈',x,y);g.fillText('✈',x,y)}if(WK.on){g.save();g.translate((S.x/3480+.5)*w,(S.z/3480+.5)*w);g.scale(k,k);g.fillStyle='#0f6b6b';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.roundRect(-11,-8,22,16,5);g.stroke();g.fill();g.fillStyle='#fff';g.font='900 12px "Zen Maru Gothic",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('車',0,1);g.restore()}g.save();g.translate((o.x/3480+.5)*w,(o.z/3480+.5)*w);g.rotate(-o.h+Math.PI);g.scale(k,k);g.fillStyle=target()?'#2f79c2':'#e2492f';g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.moveTo(0,-17);g.lineTo(12,12);g.lineTo(0,6);g.lineTo(-12,12);g.closePath();g.stroke();g.fill();g.restore()}
function mapDraw(){mapOn($('mapc').getContext('2d'),240,false);if(fr%12===0)mapBig()}

// ---- 操作 ----
let toastT;function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2600)}
const inp={sx:0,sy:0,acc:0,brk:0,key:{}};
function stick(){const el=$('stick'),kn=$('knob');let id=null;const mv=e=>{const r=el.getBoundingClientRect(),R=r.width/2;let x=(e.clientX-r.left-R)/(R*.72),y=(e.clientY-r.top-R)/(R*.72);const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}inp.sx=x;inp.sy=-y;kn.style.transform=`translate(${x*R*.56}px,${y*R*.56}px)`};
  el.addEventListener('pointerdown',e=>{if(id!==null)return;id=e.pointerId;try{el.setPointerCapture(id)}catch(_){}mv(e);e.preventDefault()});el.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});
  const up=e=>{if(e.pointerId!==id)return;id=null;inp.sx=inp.sy=0;kn.style.transform=''};for(const t of['pointerup','pointercancel','lostpointercapture'])el.addEventListener(t,up)}
function hold(id,f){const el=$(id);el.addEventListener('pointerdown',e=>{try{el.setPointerCapture(e.pointerId)}catch(_){}el.classList.add('on');f(1);e.preventDefault()});for(const t of['pointerup','pointercancel','lostpointercapture'])el.addEventListener(t,()=>{el.classList.remove('on');f(0)})}
const press=(id,v)=>$(id).setAttribute('aria-pressed',!!v);
function refresh(){press('bL',S.bl===-1);press('bR',S.bl===1);press('bH',S.bl===2);press('bLight',S.light);press('bWip',S.wip);press('bAuto',S.auto);press('bSound',S.snd);press('bRadio',S.radio);$('bRadio').querySelector('span').textContent=STATIONS[S.radio];$('hud').classList.toggle('flip',S.flip);press('eng',S.eng!=='off');
  $('bLight').querySelector('span').textContent=['ライト','ロー','ハイ'][S.light];$('bWip').querySelector('span').textContent=['ワイパー','弱','強'][S.wip];$('eng').querySelector('span').textContent=S.eng==='off'?'始動':'停止';$('mid').querySelector('canvas').style.display=S.cam===1&&!WK.on?'none':''}
function engine(on){if(on===undefined)on=S.eng==='off';if(on&&S.eng==='off'){S.eng='crank';S.engT=0;snd.crank()}else if(!on&&S.eng!=='off'){S.eng='off';S.auto=false;snd.stop();toast('エンジンを止めました')}refresh()}
const blink=v=>{S.bl=S.bl===v?0:v;S.blT=0;S.blOn=!!S.bl;S.turned=0;if(S.bl)snd.tick(1);refresh()};
const cyc=(k,n)=>{S[k]=(S[k]+1)%n;snd.click();refresh();if(keep.includes(k))save()};
const CAMS=['車の後ろから','運転席から','遠くからゆったり'];
function setCam(){const inn=S.cam===1&&!WK.on;shell.visible=bodyMesh.visible=!inn;cabin.visible=inn;look.y=look.p=0;camInit=true;refresh()}
function autoOn(v){if(v&&LC.on){toast('試験は自分で運転しましょう');return}S.auto=v;if(v){if(S.eng==='off')engine(true);if(nearAny().d>25)goRoad();toast('おまかせ運転: 道なりにゆっくり走ります')}else toast('自分で運転します');refresh()}
function place(i,dir=1){const q=at(i,-1.9);S.x=q.x;S.z=q.z;S.h=Math.atan2(q.tx,q.tz);S.v=S.hv=0;S.yaw=0;S.idx=((i%road.n)+road.n)%road.n;S.y=q.y;camInit=true;NET.cur=0;NET.turn=null;NET.rt=0;NET.route=null;NET.said=null;busMoved();taxiMoved();walkMoved()}
function uturn(){if(WK.on){toast('車にのってから使えます');return}if(NET.cur){const R=ROADS[NET.cur],i=nearOn(R,S.x,S.z).i;placeOn(R,i,headDot(R,i)>0?-1:1);toast('反対向きになりました');return}const nr=nearRoad(S.x,S.z,S.idx),q=road.s[nr.i],sg=Math.sin(S.h)*q.tx+Math.cos(S.h)*q.tz>0?-1:1,p=at(nr.i,-1.9*sg);S.x=p.x;S.z=p.z;S.h=Math.atan2(p.tx*sg,p.tz*sg);S.v=S.hv=0;S.yaw=0;S.y=p.y;camInit=true;toast('反対向きになりました')}
function goRoad(){const a=nearAny();if(a.R.id&&!BUS.on&&!TX.on)placeOn(a.R,a.i);else place(nearRoad(S.x,S.z).i);toast('道にもどりました')}
const look={y:0,p:0,t:0};let camInit=true;
function wire(){stick();hold('acc',v=>inp.acc=v);hold('brk',v=>inp.brk=v);hold('bHorn',v=>snd.horn(v));
  const on=(id,f)=>$(id).addEventListener('click',f);
  on('eng',()=>engine());on('bL',()=>blink(-1));on('bR',()=>blink(1));on('bH',()=>blink(2));on('bLight',()=>cyc('light',3));on('bWip',()=>cyc('wip',3));on('bCam',()=>{cyc('cam',3);setCam();toast((riding()?['電車の外から','窓の外をながめる','先頭からの景色']:inPlane()?['飛行機の後ろから','操縦席から','遠くからゆったり']:flying()?['ヘリの後ろから','操縦席から','遠くからゆったり']:WK.on?['うしろから','歩く人の目線','遠くからゆったり']:CAMS)[S.cam])});on('bAuto',()=>autoOn(!S.auto));
  on('bSound',()=>{S.snd=!S.snd;snd.set(S.snd);save();refresh()});on('bRadio',()=>{S.radio=(S.radio+1)%4;snd.radio(S.radio);toast(S.radio?'ラジオ: '+STATIONS[S.radio]:'ラジオを切りました');refresh()});
  on('bScene',()=>panel($('panel').hidden||!!$('panel').dataset.b));on('map',()=>panel($('panel').hidden,1));on('bBus',()=>jobPanel());on('bWalk',()=>walkBtn());on('bRide',()=>walkBtn());on('show',()=>{$('show').hidden=true;$('hud').classList.add('on')});
  let d=null;const v=$('view');v.addEventListener('pointerdown',e=>{if(!$('panel').hidden)panel(false);d=[e.pointerId,e.clientX,e.clientY];try{v.setPointerCapture(e.pointerId)}catch(_){}});v.addEventListener('pointermove',e=>{if(!d||d[0]!==e.pointerId)return;look.y-=(e.clientX-d[1])*.006;look.p=clamp(look.p+(e.clientY-d[2])*.004,-.5,.9);look.t=2.4;d=[e.pointerId,e.clientX,e.clientY]});for(const t of['pointerup','pointercancel'])v.addEventListener(t,()=>d=null);
  for(const t of['gesturestart','contextmenu','dblclick'])document.addEventListener(t,e=>e.preventDefault());
  addEventListener('keydown',e=>{if(!S.started||e.metaKey||e.ctrlKey)return;const k=e.key.toLowerCase();if(k.startsWith('arrow')||k===' ')e.preventDefault();if(e.repeat)return;inp.key[k]=1;if(k==='f'){walkBtn();return}if(WK.on&&k!=='c')return;({e:()=>engine(),z:()=>blink(-1),x:()=>blink(1),h:()=>blink(2),l:()=>cyc('light',3),v:()=>cyc('wip',3),c:()=>$('bCam').click(),r:goRoad})[k]?.()});addEventListener('keyup',e=>delete inp.key[e.key.toLowerCase()]);addEventListener('blur',()=>{inp.key={};inp.acc=inp.brk=0;snd.horn(0)})}
function panel(show,mapFirst){const p=$('panel');p.hidden=!show;press('bScene',show);delete p.dataset.b;if(!show)return;p.replaceChildren();
  const sec=(t,opts,cur,f)=>{const h=document.createElement('h2');h.textContent=t;const o=document.createElement('div');o.className='o';opts.forEach((n,i)=>{const b=document.createElement('button');b.textContent=n;if(cur!==null)b.setAttribute('aria-pressed',cur()===i);b.onclick=()=>{snd.click();f(i);if(cur!==null)[...o.children].forEach((c,k)=>c.setAttribute('aria-pressed',cur()===k));save()};o.append(b)});p.append(h,o);return o};
  const go=()=>sec('行き先',ZONES.slice(0,8).map(z=>z[1]),null,i=>{if(locked())return;place(ZONES[i][0]+(i===0?12:i===7?2:4));panel(false)}),junc=()=>sec('信号のある交差点へ行く',NET.J.map(j=>j.n),null,i=>{if(locked())return;const j=NET.J[i];if(j.m!==undefined)place(j.m-14);else{if(BUS.on||TX.on){toast('お仕事中は行けません');return}placeOn(ROADS[1],j.arms[0].i-15)}panel(false)}),pads=()=>sec('ヘリポートへ行く',HL.pads.map(p=>p.n.replace('ヘリポート','')),null,i=>{if(locked())return;if(busy()){toast('お仕事中は行けません');return}panel(false);goPad(HL.pads[i])}),trs=()=>{const no=()=>{if(locked())return true;if(busy()){toast('お仕事中は行けません');return true}return false};sec('駅へ行く',RW.st.map(q=>q.n),null,i=>{if(no())return;panel(false);goStation(i)});sec('空港へ行く',['島の空港'],null,()=>{if(no())return;panel(false);goAir()})},see=()=>sec('見どころへ行く',SPOTS.map(s=>s.n),null,i=>{if(locked())return;X.near=-1;place(SPOTS[i].go);panel(false)});
  if(mapFirst){const c=document.createElement('canvas');c.id='bigmap';c.width=c.height=600;p.append(c);mapBig();go();trs();pads();junc();see()}
  const T=[6.4,11,17.3,22];sec('時刻',['朝','昼','夕方','夜'],()=>S.tod<5||S.tod>=18.8?3:S.tod<9.5?0:S.tod<16?1:2,i=>S.tod=T[i]);
  sec('時間の流れ',['流れる','止める'],()=>S.flow?0:1,i=>S.flow=!i);
  sec('天気',['晴れ','くもり','雨','雪'],()=>S.weather,i=>S.weather=i);
  sec('季節',['春','夏','秋','冬'],()=>S.season,i=>{S.season=i;applySeason(i)});
  sec('空の演出',['花火を上げる','虹をかける'],null,i=>{if(i===0){if(night<.6)S.tod=20.2;X.fwForce=30;X.fwT=.6}else{if(S.weather>1)S.weather=0;if(S.tod<7.5||S.tod>16.5)S.tod=15;X.rbT=80;X.rbA=S.h+.35}panel(false)});
  sec('車の種類',CARS,()=>S.car,i=>{S.car=i;applyCar()});
  const c=sec('車の色',CAR_COLORS.map(()=>''),()=>S.color,i=>{S.color=i;paintM.color.set(CAR_COLORS[i])});[...c.children].forEach((b,i)=>{b.className='pick';b.style.background=CAR_COLORS[i];b.ariaLabel='車の色'+(i+1)});
  sec('運転の手助け',['しっかり','ふつう','なし'],()=>2-S.help,i=>{S.help=2-i;toast(['道からはみ出さないように支えます','手を離すと道なりに走ります','すべて自分で運転します'][i])});
  sec('ハンドルの効き',['ゆるやか','ふつう','きびきび'],()=>S.gain,i=>S.gain=i);
  sec('速さの上限',['ゆっくり','ふつう','はやい'],()=>S.spd,i=>S.spd=i);
  sec('アクセルを離すと',['だんだん止まる','そのまま走る'],()=>S.hold,i=>{S.hold=i;S.hv=S.v});
  sec('パッドの位置',['左手','右手'],()=>S.flip?1:0,i=>{S.flip=!!i;refresh()});
  if(!mapFirst){go();trs();pads();junc();see()}
  sec('画面',['ボタンを隠す','全画面','道にもどる','Uターン'],null,i=>{if(i===0){panel(false);toast('画面にふれると、ボタンがもどります');setTimeout(()=>{$('hud').classList.remove('on');$('show').hidden=false},1300)}else if(i===1){const d=document,e=d.documentElement;try{const r=d.fullscreenElement?d.exitFullscreen():(e.requestFullscreen||e.webkitRequestFullscreen).call(e);r?.catch?.(()=>toast('この画面では全画面にできません'))}catch(_){toast('この画面では全画面にできません')}}else{i===2?goRoad():uturn();panel(false)}})}

// ---- 走行 ----
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));let hintL=0,hintW=0,zoneNow=-1,wipeT=0,splashT=0,ambT=3;
function drive(dt){
  const I=wInp(),k=I.key;let st=I.sx,up=0,dn=0;st=Math.abs(st)<.13?0:Math.sign(st)*Math.min(1,(Math.abs(st)-.13)/.72)**1.5;
  if(Math.abs(I.sy)>.28&&Math.abs(I.sy)>Math.abs(I.sx)*.45){const q=clamp((Math.abs(I.sy)-.2)/.6,0,1);I.sy>0?up=q:dn=q}
  if(k.arrowleft||k.a)st=-1;if(k.arrowright||k.d)st=1;if(k.arrowup||k.w)up=1;if(k.arrowdown||k.s||k[' '])dn=1;S.st=lerp(S.st,st,1-Math.exp(-dt*(Math.abs(st)<Math.abs(S.st)?11:6.5)));if(!st&&Math.abs(S.st)<.02)S.st=0;st=S.st;up=Math.max(up,I.acc);dn=Math.max(dn,I.brk);
  if(holding()||WK.on)up=dn=st=0;const big=isBus(),soft=S.car>3||DV.on||LC.on;S.bk=dn>0?Math.min(dn,(S.bk||0)+dt*.85):0;
  if(S.auto&&dn>.3)autoOn(false);
  if(S.eng==='crank'){S.engT+=dt;S.rpm=220+Math.sin(S.engT*40)*70;if(S.engT>.95){S.eng='on';S.rpm=2100;puff(8);refresh()}}
  if(up&&S.eng==='off'){if(!S.warn){S.warn=1;toast('先にエンジンをかけてください');const b=$('eng');b.classList.remove('call');void b.offsetWidth;b.classList.add('call')}}else if(!up)S.warn=0;
  const run=S.eng==='on',mr=nearRoad(S.x,S.z,S.idx);S.idx=mr.i;const nr=pick(mr,dt),R=nr.R,q=R.s[nr.i],hx=Math.sin(S.h),hz=Math.cos(S.h),dot=hx*q.tx+hz*q.tz,sg=NET.turn?NET.turn.dir:dot>=0?1:-1,near=NET.turn||nr.d<13&&Math.abs(dot)>.3;plan(nr,sg,dt);S.lat=nr.lat;
  let assistY=0,vmax=29;const v=S.v,VM=[13,22,29][S.spd];
  if((S.help||S.auto)&&near&&v>.2){const L=NET.turn?(big?10:8):7+v*.75,t=at(nr.i+sg*Math.round(L/R.ds),-1.9*sg,0,R),e=wrap(Math.atan2(t.x-S.x,t.z-S.z)-S.h);assistY=clamp(2*v*Math.sin(e)/L,-1.2,1.2);
    let km=.0001;for(let j=2;j<18;j+=2)km=Math.max(km,Math.abs(at(nr.i+sg*j,0,0,R).k));vmax=clamp(Math.sqrt(4.6/km),9,29)}
  const want=S.auto?Math.max(up*29,Math.min(13.5,vmax)):0;let thr=run?up:0;if(S.auto&&run)thr=Math.max(thr,clamp((want-v)*.5,0,1));
  const vm=Math.min(VM,S.help||S.auto?vmax+(up>.9?2:0):29),off=nr.d>7?16:29,top=Math.min(vm,off);
  let a=0;if(thr)a+=thr*(big?3.7:5.2)*Math.max(0,1-(v/top)**2);a-=Math.sign(v)*(.32+.0011*v*v+(thr?0:S.auto?0:.5));if(v>top)a-=Math.min(4,(v-top)*1.4);
  if(S.auto&&v>want+.4)a-=1.8;
  if(up||dn||S.auto||!run)S.hv=Math.max(0,v);else if(S.hold&&S.hv>1.5){a=clamp((Math.min(S.hv,top)-v)*1.3,-2.6,1.8);thr=.22}
  const bc=Math.min(stopCap(),railCap());if(bc<99&&v>-.01){const l=(bc-v)*3;if(l<a){a=Math.max(l,-3.8);thr=bc<.6?0:.1}}
  if(dn){if(v>.25)a-=soft?S.bk*7:dn*9;else if(run){S.revT+=dt;if(S.revT>(busy()?1.8:.35))a-=dn*2.6*(v>-5?1:0)}}else S.revT=0;if(up&&v<0&&run)a+=6;
  let nv=v+a*dt;if(!thr&&!dn&&Math.abs(nv)<.25)nv=0;if(dn&&v>0&&nv<0)nv=0;if(holding()||WK.on){nv=0;thr=0}S.v=nv;
  const mx=Math.min(Math.abs(nv)*.15,5.8/Math.max(Math.abs(nv),1)+.12),ur=-st*mx*[.62,1,1.35][S.gain]*Math.sign(nv||1),pl=nr.lat+nv*.8*(hz*q.tx-hx*q.tz),room=S.help===2&&near&&NET.nj>20&&nv>.5&&st?1-sstep(2.4,4,-Math.sign(ur)*sg*pl):1,yaw=ur*room+assistY*Math.max(1-Math.min(1,Math.abs(st)*1.6),1-room);S.yaw=lerp(S.yaw||0,yaw,1-Math.exp(-dt*7));if(Math.abs(nv)>.05)S.h=wrap(S.h+S.yaw*dt);
  const vis=Math.abs(nv)>.5?clamp(-S.yaw/Math.max(Math.abs(nv),3)*9*Math.sign(nv),-1,1):st;S.steer=lerp(S.steer,Math.abs(st)>.05&&Math.abs(nv)<4?st:vis,1-Math.exp(-dt*8));
  S.x+=Math.sin(S.h)*nv*dt;S.z+=Math.cos(S.h)*nv*dt;if(Math.hypot(S.x,S.z)>2300){goRoad()}
  S.thr=lerp(S.thr,thr,1-Math.exp(-dt*6));S.brk=dn>.05||S.auto&&v>want+1?1:0;S.acc=lerp(S.acc||0,a,1-Math.exp(-dt*5));
  if(run){const gear=[0,5,10,16,23],av=Math.abs(nv);let g=0;while(g<4&&av>gear[g+1])g++;const lo=gear[g],hi=gear[g+1]||30;S.rpm=lerp(S.rpm,av<.3?820+S.thr*2300:1300+(av-lo)/(hi-lo)*1900+S.thr*700,1-Math.exp(-dt*5))}else if(S.eng==='off')S.rpm=Math.max(0,S.rpm-dt*1500);
  // 車体の姿勢
  const f=(o,s)=>{const x=S.x+Math.sin(S.h)*o-Math.cos(S.h)*s,z=S.z+Math.cos(S.h)*o+Math.sin(S.h)*s;return surface(x,z,nearRoad(x,z,S.idx))},ks_=big?BUS.K:1,rw=big?2.1:1.15,yf=f(1.16*ks_,0),yb=f(-rw*ks_,0),yr=f(0,.7*ks_),yl=f(0,-.7*ks_),mid=(yf*rw+yb*1.16)/(rw+1.16),ks=1-Math.exp(-dt*11);
  S.y=camInit?mid:lerp(S.y,mid,1-Math.exp(-dt*16));S.pitch=lerp(S.pitch,-Math.atan2(yf-yb,(1.16+rw)*ks_),ks);S.roll=lerp(S.roll,Math.atan2(yl-yr,1.4*ks_),ks);S.wet=S.y<.05||nr.d>30&&Math.abs(S.y-LAKE.y)<.06&&Math.hypot(S.x-LAKE.x,S.z-LAKE.z)<LAKE.r+25;
  car.position.set(S.x,S.y,S.z);car.rotation.set(S.pitch,S.h,S.roll,'YXZ');
  S.lean=lerp(S.lean,clamp(S.yaw*nv*.0045,-.045,.045),1-Math.exp(-dt*5));const vib=S.eng==='crank'?Math.sin(U.time.value*70)*.007:run?Math.sin(U.time.value*46)*.0012:0;body.rotation.set(clamp(-S.acc*.0042,-.03,.035),0,-S.lean+vib);body.position.y=vib+(Math.abs(nv)>1&&!RM?Math.sin(U.time.value*9)*.004+(nr.d>5?Math.sin(U.time.value*23)*.014*Math.min(1,Math.abs(nv)/8):0):0);
  wheels.forEach(w=>{w.r.rotation.x+=nv*dt/.31/ks_;if(w.front)w.p.rotation.y=-S.steer*.5});steerW.rotation.z=S.steer*2.1;
  // ウインカー(曲がり終わると自動で戻る)
  if(S.bl){S.blT+=dt;const on=S.blT%.74<.37;if(on!==S.blOn){S.blOn=on;snd.tick(on)}if(S.bl!==2){if(st*S.bl>.35&&Math.abs(nv)>1)S.turned+=dt;else if(S.turned>.5&&Math.abs(st)<.1){S.bl=0;S.blOn=false;snd.click();refresh()}}}else S.blOn=false;
  blL.emissiveIntensity=S.blOn&&S.bl!==1?1.1:0;blR.emissiveIntensity=S.blOn&&S.bl!==-1?1.1:0;$('bL').classList.toggle('lit',S.blOn&&S.bl!==1);$('bR').classList.toggle('lit',S.blOn&&S.bl!==-1);$('bH').classList.toggle('lit',S.blOn&&S.bl===2);
  headM.emissiveIntensity=S.light?1.6:0;tailM.emissiveIntensity=S.light?.7:0;brakeM.emissiveIntensity=S.brk?1.8:0;revM.emissiveIntensity=nv<-.1?1.4:0;const gl=S.light?lerp(.12,.85,night)*(S.light===2?1.2:1):0;headGlow.forEach((s,i)=>s.material.opacity=i%2?Math.max(S.light?night*.35:0,S.brk*lerp(.15,.6,night)):gl);
  spot.intensity=S.light?(S.light===2?330:165)*lerp(.06,1,Math.max(night,sstep(.5,1,cover)*.35)):0;spot.distance=S.light===2?190:85;spot.angle=S.light===2?.42:.56;spot.target.position.set(0,S.light===2?.4:-.3,S.light===2?38:19);
  // ワイパー
  if(S.wip||wa>0){const sp=S.wip===2?4.6:2.7;if(!wdir)wipeT-=dt;if(!wdir&&S.wip&&wipeT<=0){wdir=1;snd.wipe()}if(wdir){wa+=wdir*sp*dt;if(wa>=1.75){wa=1.75;wdir=-1;snd.wipe()}if(wa<=0){wa=0;wdir=0;wipeT=S.wip===1?1.1:0}}}wipers.forEach(p=>p.rotation.z=-wa);
  // 区間名とお知らせ
  const zr=WK.on?WK.nr:mr,za=F();if(inAir(za.x,za.z,0)){if(zoneNow!==-3){zoneNow=-3;const p=$('place');p.textContent='島の空港';const s=document.createElement('span');s.textContent='海にうかぶ滑走路';p.append(s)}}else if((WK.on?WK.side<60:NET.cur)&&zr.d>70){if(zoneNow!==-2){zoneNow=-2;const p=$('place');p.textContent='まんなか町';const s=document.createElement('span');s.textContent='信号のある小さな町';p.append(s)}}else if(zr.d<(WK.on?140:60)){const z=zoneOf(zr.i);if(z!==zoneNow){zoneNow=z;const p=$('place');p.textContent=ZONES[z][1];const s=document.createElement('span');s.textContent=ZONES[z][2];p.append(s)}}
  if(night>.55&&!S.light&&!hintL&&S.started&&!WK.on){hintL=1;toast('暗くなってきました。ライトをつけましょう')}if(night<.1)hintL=0;if(W>.5&&!S.wip&&!hintW&&S.started&&!WK.on){hintW=1;toast('フロントガラスがぬれています。ワイパーを動かしましょう')}if(W<.1)hintW=0;
  if(S.wet&&Math.abs(nv)>2&&(splashT-=dt)<0){splashT=.07;puff(2,1)}
}
// 排気と水しぶき
const puffs=[];for(let i=0;i<30;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,opacity:0,depthWrite:false}));s.visible=false;scene.add(s);puffs.push({s,t:9,v:new THREE.Vector3()})}let pi=0;
function puff(n,water){for(let i=0;i<n;i++){const p=puffs[pi=(pi+1)%30];p.t=0;p.w=water;p.s.visible=true;const sx=water?(i%2?-.8:.8):.5,o=water?1:isBus()?-4.9:-2;p.s.position.set(S.x+Math.sin(S.h)*o+Math.cos(S.h)*sx,S.y+.2,S.z+Math.cos(S.h)*o-Math.sin(S.h)*sx);p.v.set((Math.random()-.5)*1.2+(water?Math.cos(S.h)*sx*3:0),water?2.4+Math.random():.5,(Math.random()-.5)*1.2-(water?Math.sin(S.h)*sx*3:0));if(!water)p.v.add(new THREE.Vector3(-Math.sin(S.h),0,-Math.cos(S.h)).multiplyScalar(.8+i*.15))}}

// ---- カメラ ----
const cp=new THREE.Vector3(),ct=new THREE.Vector3(),tv=new THREE.Vector3(),tw=new THREE.Vector3();let orb=0,camH=0;
function camera(dt){if(WK.on&&S.started){flying()?heliCam(dt):inPlane()?heliCam(dt,PL,[-.2,2.02,.42,15,30]):riding()?trainCam(dt):walkCam(dt);camEnd(dt);return}if(look.t>0)look.t-=dt;else if(holding()&&S.cam===0){look.y=lerp(look.y,-.62,1-Math.exp(-dt*2));look.p=lerp(look.p,.12,1-Math.exp(-dt*2))}else if(Math.abs(S.v)>1||S.cam===1){const k=Math.exp(-dt*1.8);look.y=wrap(look.y)*k;look.p*=k}
  const asp=innerWidth/innerHeight,mode=S.started?S.cam:3;
  if(mode===1){cam.near=.1;cam.fov=asp<1?82:64;body.updateWorldMatrix(true,false);tv.set(-.34,1.235,-.26);body.localToWorld(tv);cam.position.copy(tv);const ly=look.y+S.steer*-.1,lp=-.035-look.p;tw.set(-.34+Math.sin(ly)*Math.cos(lp),1.235+Math.sin(lp),-.26+Math.cos(ly)*Math.cos(lp));body.localToWorld(tw);cam.up.set(0,1,0);cam.lookAt(tw)}
  else{cam.near=.5;cam.fov=asp<1?68:56;if(camInit)camH=S.h;camH+=wrap(S.h-camH)*(1-Math.exp(-dt*(mode===0?3.2:1.2)));let h=camH+look.y,D=6.6+Math.abs(S.v)*.045,up=2.35+look.p*5,ty=1.25,ah=5;const bg=isBus();if(bg){D+=5.2;up+=1.9;ty=1.9}
    if(mode===2){orb+=dt*.045;h=camH+look.y+Math.sin(orb)*1.5+.7;D=bg?18:13;up=(bg?5.4:4.2)+look.p*9;ty=1.4;ah=2}if(mode===3){orb+=RM?0:dt*.06;h=S.h+2.55+Math.sin(orb)*.28;D=(asp<1?9.5:7.6)+(bg?6:0);up=bg?2.6:1.7;ty=asp<1?1.6:1.5;ah=0}
    tv.set(S.x-Math.sin(h)*D,0,S.z-Math.cos(h)*D);const g=surface(tv.x,tv.z,nearRoad(tv.x,tv.z,S.idx));tv.y=Math.max(S.y+up,g+.7);
    tw.set(S.x+Math.sin(S.h)*ah*(1-Math.min(1,Math.abs(look.y))),S.y+ty,S.z+Math.cos(S.h)*ah*(1-Math.min(1,Math.abs(look.y))));if(camInit){cp.copy(tv);ct.copy(tw)}cp.x=tv.x;cp.z=tv.z;cp.y=lerp(cp.y,tv.y,1-Math.exp(-dt*5));ct.x=tw.x;ct.z=tw.z;ct.y=lerp(ct.y,tw.y,1-Math.exp(-dt*9));cam.position.copy(cp);cam.lookAt(ct)}
  if(mode===3)cam.clearViewOffset();else cam.setViewOffset(innerWidth,innerHeight,0,innerHeight*(mode===1?.04:.11),innerWidth,innerHeight);camEnd(dt)}
function camEnd(dt){camMix(dt);camInit=false;cam.updateProjectionMatrix();sky.position.copy(cam.position);set.sea.position.set(cam.position.x,0,cam.position.z)}

// ---- 画質の自動調整 ----
const QL=[[1.6,1,1],[1.3,1,1],[1,1,1],[1,0,1],[.8,0,0]];let ql=0,fT=0,fN=0,fW=0;
function size(){renderer.setPixelRatio(Math.min(devicePixelRatio||1,QL[ql][0]));renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;camInit=true}
function quality(ms){if(fW<2500){fW+=ms;return}if(ms>250)return;fT+=ms;fN++;if(fT>2600){if(fT/fN>27&&ql<QL.length-1){ql++;sunL.castShadow=!!QL[ql][1];size()}fT=fN=0;}}
let last=0,fr=0,cellT=0;
function tick(dt){U.time.value+=dt;fr++;if(S.flow&&S.started)S.tod=(S.tod+dt/50)%24;
  const tr=S.weather===2?1:S.weather===3?.85:0,tc=[.22,.8,.96,.92][S.weather],k=1-Math.exp(-dt*.7);W=lerp(W,tr,k);if(W<.004)W=0;cover=lerp(cover,tc,k);wetness=lerp(wetness,S.weather===2?1:S.weather===3?.35:0,1-Math.exp(-dt*(tr?.5:.08)));
  if(S.weather!==S.wPrev){if(S.wPrev===2&&S.weather<2){X.rbT=80;X.rbA=undefined}S.wPrev=S.weather}
  drive(dt);walkTick(dt);heliIdle(dt);airTick(dt);railTick(dt);busTick(dt);taxiTick(dt);playTick(dt);netTick();sky_();camera(dt);tickX(dt);fallU.cam.value.copy(cam.position);{const f=flying()?HL:inPlane()||riding()?WK:S;fallU.vel.value.set(Math.sin(f.h)*f.v,0,Math.cos(f.h)*f.v)};fallU.amt.value=W;const pet=S.weather<2&&W<.02&&(S.season===0&&(zoneNow===2||zoneNow===3)||S.season===2&&zoneNow===4);rain.visible=W>.01&&S.weather!==3;snow.visible=W>.01&&S.weather===3||pet;if(pet){fallU.amt.value=.8;fallU.siz.value=46;fallU.col.value.set(S.season?'#e58a34':'#ffc4d8')}else{fallU.siz.value=90;fallU.col.value.set('#fff')}
  if(fr%2===0&&(W>0||wdir||wetness>.02))rainStep(dt*2,W,S.weather===3,wdir!==0||wOld!==wa);
  spin.forEach(([o,a,s])=>o.rotation[a]+=s*dt);set.gond.forEach(g=>g.rotation.z=-set.wheel.rotation.z);drift.forEach(([g,x,y,z,p])=>g.position.set(x+Math.sin(U.time.value*.03+p)*60,y+Math.sin(U.time.value*.11+p)*7,z+Math.cos(U.time.value*.025+p)*60));
  const sg=zoneNow===0||zoneNow>=6;set.gulls.forEach(g=>{g.visible=sg&&night<.7&&W<.3;if(!g.visible)return;const u=g.u,a=u[0]+U.time.value*u[3],q=at(F().idx+14,-48);g.position.set(q.x+Math.cos(a)*u[1],q.y+u[2],q.z+Math.sin(a)*u[1]);g.rotation.set(0,-a,-.25);const f=Math.sin(U.time.value*5+u[0]*9)*.45*(Math.sin(U.time.value*.5+u[0])>0?1:.15);g.children[0].rotation.z=f;g.children[1].rotation.z=-f});
  puffs.forEach(p=>{if(!p.s.visible)return;p.t+=dt;const L=p.w?.7:1.5;if(p.t>L){p.s.visible=false;return}p.s.position.addScaledVector(p.v,dt);if(p.w)p.v.y-=7*dt;p.s.scale.setScalar(.35+p.t*(p.w?1:.9));p.s.material.opacity=(1-p.t/L)*(p.w?.8:.4)*lerp(1,.4,night)});
  if((cellT-=dt)<0){cellT=.25;for(const c of cells)c.q.visible=!c.q.off&&Math.hypot(c.c.x-cam.position.x,c.c.z-cam.position.z)-c.r<c.far}
  if(fr%3===0){meter();mapDraw();hudCard()}
  snd.update({rpm:S.rpm,on:S.eng!=='off',thr:S.thr,v:flying()?HL.v*.5:inPlane()?PL.v*.4:S.v,rain:S.weather===3?0:W,inside:S.cam===1&&(!WK.on||flying()||inPlane())||riding()&&S.cam>0,open:S.car===1,wet:!WK.on&&S.wet,off:!WK.on&&Math.abs(S.lat||0)>5,damp:wetness,fall:X.fall||0,sea:(zoneNow===0||zoneNow>=6?1:zoneNow===3?.35:0),t:U.time.value});if((ambT-=dt)<0&&S.started){ambT=1.5+Math.random()*4;if(W<.2&&S.season!==3)night>.5?S.season!==0&&snd.cricket():snd.chirp()}}
function draw(){if(S.cam===1&&!WK.on&&S.started&&QL[ql][2]&&fr%3===0){car.visible=false;const q=body;q.updateWorldMatrix(true,false);tv.set(0,1.35,isBus()?-3.2:-1.6);q.localToWorld(tv);tw.set(0,1.2,-12);q.localToWorld(tw);rear.position.copy(tv);rear.lookAt(tw);const s=sunL.castShadow;renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(rt);renderer.render(scene,rear);renderer.setRenderTarget(null);renderer.shadowMap.autoUpdate=true;car.visible=true;if(mirrorMesh.material.map!==rt.texture){mirrorMesh.material.map=rt.texture;mirrorMesh.material.color.set('#fff');mirrorMesh.material.needsUpdate=true}}
  renderer.render(scene,cam)}
function loop(t){if(!window.__stop)requestAnimationFrame(loop);const ms=t-last;last=t;if(ms<=0)return;quality(ms);tick(Math.min(ms/1000,.05));draw()}
function begin(){snd.init();snd.set(S.snd);if(S.started)return;S.started=true;$('title').classList.add('off');$('hud').classList.add('on');setCam();camInit=true;setTimeout(()=>engine(true),500);setTimeout(()=>toast('パッドを上へ倒すか、アクセルで出発'),2100)}
const wait=()=>new Promise(r=>setTimeout(r,20));
async function boot(d){try{$('go').textContent='山と海岸をつくっています…';await wait();buildHeights();$('go').textContent='木と花を植えています…';await wait();try{await Promise.race([document.fonts.load('900 60px "Zen Maru Gothic"','島海棚集鏡杉花灯橋'),new Promise(r=>setTimeout(r,1800))])}catch(e){}build();build2();$('go').textContent='季節の色をつけています…';await wait();
  if(d&&typeof d.tod==='number')for(const k of['tod','light','wip','bl',...keep])if(k in d)S[k]=d[k];applySeason(S.season);paintM.color.set(CAR_COLORS[S.color]||CAR_COLORS[0]);if(d&&typeof d.idx==='number')place(d.idx);else place(12);cover=[.22,.8,.96,.92][S.weather];mapMake();wire();applyCar();cabin.visible=false;size();addEventListener('resize',size);refresh();
  $('go').disabled=$('goJob').disabled=false;$('goJob').addEventListener('click',()=>{begin();setTimeout(()=>{if($('panel').hidden)jobPanel()},900)});$('go').textContent='エンジンをかけて出発';$('go').addEventListener('click',begin);window.claude?.hot?.snapshot?.(()=>({idx:S.idx,tod:S.tod,light:S.light,wip:S.wip,bl:S.bl,...Object.fromEntries(keep.map(k=>[k,S[k]]))}));requestAnimationFrame(t=>{last=t;loop(t+16)})}
  catch(e){console.error(e);$('go').textContent='読み込みに失敗しました。ページを開き直してください'}}
document.addEventListener('visibilitychange',()=>{inp.acc=inp.brk=inp.sx=inp.sy=0;fW=0});
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
