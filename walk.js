'use strict';
// ===== 車から降りて歩く「おさんぽ」(歩くのは運転していた本人だけ) =====
// st: 0 車の中 / 1 降りている途中 / 2 歩いている / 3 乗っている途中
const WK={on:false,st:0,ask:false,x:0,z:0,y:0,h:0,v:0,vy:0,up:0,idx:0,cy:0,ph:0,t:0,run:0,jump:0,wet:0,side:99,nr:null,door:0,light:0,wip:0,said:0,step:0,idle:{sx:0,sy:0,acc:0,brk:0,key:{}},mix:1,from:new THREE.Vector3(),fromQ:new THREE.Quaternion()};
const F=()=>WK.on?WK:S; // 景色や音の中心になる人または車
const wInp=()=>{if(!WK.on&&!WK.ask)return inp;WK.idle.brk=WK.ask?1:0;return WK.idle};

function buildWalk(){
  const g=WK.g=new THREE.Group(),P=WK.p=new THREE.Group(),m=vlam(),part=(p,l,x=0,y=0,z=0)=>{const o=new THREE.Mesh(merge(l),m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o};
  const skin='#f2c9a4',coat='#f3b52c',navy='#2f4f78',hair='#4b3428',white='#fffaf0',shoe='#c8452f';
  part(P,[[cyl(.17,.23,.5,12),coat,M4(0,.83,0,0,0,0,1,1,.8)],[cyl(.235,.225,.09,12),navy,M4(0,.57,0,0,0,0,1,1,.8)],[box(.3,.34,.14),shoe,M4(0,.86,-.22)],[box(.2,.13,.06),'#a83826',M4(0,.8,-.31)],[box(.03,.4,.02),white,M4(0,.84,.182,-.09)],[cyl(.07,.08,.1,8),skin,M4(0,1.1,0)]]);
  WK.head=part(P,[[blob(.215,0,0,0,.01),skin,M4(0,.02,0,0,0,0,1,1.12,.98)],[new THREE.SphereGeometry(.232,14,8,0,6.3,0,1.5),hair,M4(0,.03,-.025,-.25)],[new THREE.SphereGeometry(.236,14,7,0,6.3,0,1.35),navy,M4(0,.075,-.005)],[cyl(.17,.17,.025,14),navy,M4(0,.105,.2,.12,0,0,1,1,.8)],
    ...[-1,1].flatMap(s=>[[new THREE.SphereGeometry(.026,6,5),'#2a2323',M4(s*.08,.01,.2)],[new THREE.SphereGeometry(.03,6,4),'#eea98c',M4(s*.125,-.06,.17,0,0,0,1,.7,.5)]]),[new THREE.TorusGeometry(.042,.008,5,10,2.4),'#a8543f',M4(0,-.055,.206,.12,0,Math.PI+.37)]],0,1.31,0);
  const leg=[[cyl(.095,.08,.5,8),navy,M4(0,-.25,0)],[box(.15,.1,.27),shoe,M4(0,-.51,.045)]],arm=[[cyl(.062,.055,.42,8),coat,M4(0,-.2,0)],[blob(.06,0,-.43,0,.01),skin]];
  WK.legs=[-1,1].map(s=>part(P,leg,s*.105,.56,0));WK.arms=[-1,1].map(s=>part(P,arm,s*.235,1.02,0));
  // 雨の日のかさ
  const u=WK.umb=new THREE.Group();u.position.set(-.235,1.02,.2);const um=new THREE.Mesh(merge([[cyl(.012,.012,1.1,5),'#5b4636',M4(0,.45,0)],[new THREE.ConeGeometry(.72,.3,10,1,true),'#e2492f',M4(0,1,0)]]),vlam({side:2}));um.castShadow=true;u.add(um);P.add(u);
  g.add(P);g.visible=false;scene.add(g);
  // 運転席のドア(乗り降りのときだけ見える)
  const d=WK.dg=new THREE.Group();d.visible=false;body.add(d);add(d,box(.012,.5,1.13),dark,-.783,.665,.135);const hinge=WK.dh=new THREE.Group();hinge.position.set(-.795,0,.71);d.add(hinge);add(hinge,box(.035,.5,1.15),paintM,0,.665,-.575);add(hinge,box(.02,.03,.16),chrome,-.026,.76,-1)}

// ---- 足もとの高さ。水は浅いところまで入れる ----
function foot(x,z,hint=WK.idx){const nr=nearRoad(x,z,hint),g=ground(x,z),sd=sideDist(x,z);let y=surface(x,z,nr),wet=0;
  if(!(nr.d<=30&&Math.abs(nr.lat)<(nr.br?5.1:7)||sd<7)){if((x-LAKE.x)**2+(z-LAKE.z)**2<(LAKE.r+30)**2){if(g<LAKE.y){y=g;wet=LAKE.y-g}}else if(g<0){y=g;wet=-g}}
  for(const p of HL.pads)if((x-p.x)**2+(z-p.z)**2<82){y=p.y+.12;wet=0}
  {const r=railNear(x,z);if(r&&r.d<9&&RW.st.some(q=>Math.abs(wrapS(r.s-q.s))<28.5)&&r.lat<-1.6&&r.lat>-5.7)y=Math.max(y,r.y+.42)}
  for(const s of BUS.stops){const p=s.g.position,dx=x-p.x,dz=z-p.z;if(dx*dx+dz*dz>100)continue;const c=Math.cos(s.g.rotation.y),n=Math.sin(s.g.rotation.y),lx=dx*c-dz*n,lz=dx*n+dz*c;if(lx>4.25&&lx<7.25&&Math.abs(lz)<3.5)y=Math.max(y,p.y+.13)}
  return{y,wet,nr,sd}}
const doorAt=(o,side=isBus()?1:-1)=>{const b=isBus(),f=b?-.15:.15;return{x:S.x+Math.sin(S.h)*f+Math.cos(S.h)*o*side,z:S.z+Math.cos(S.h)*f-Math.sin(S.h)*o*side}};
const RIDE=12;
const outD=()=>isBus()?2:1.45,carD=()=>Math.hypot(S.x-WK.x,S.z-WK.z);
function stand(){let r=null;for(const s of isBus()?[1,-1]:[-1,1]){const p=doorAt(outD(),s),f=foot(p.x,p.z,S.idx);if(f.wet<.5&&Math.abs(f.y-S.y)<1.3){r={x:p.x,z:p.z,...f};break}}return r}
function setW(p){Object.assign(WK,{x:p.x,z:p.z,y:p.y,wet:p.wet,nr:p.nr,side:p.sd,idx:p.nr.i,v:0,vy:0,up:0})}
const mixCam=()=>{WK.mix=0;WK.from.copy(cam.position);WK.fromQ.copy(cam.quaternion)};

function hudWalk(){const h=$('hud');h.classList.toggle('walk',WK.on);const fl=flying()||inPlane();h.classList.toggle('fly',fl||riding());h.classList.toggle('train',riding());$('acc').textContent=fl?'上がる':WK.on?'はしる':'アクセル';$('brk').textContent=fl?'下がる':WK.on?'ジャンプ':'ブレーキ';$('stick').children[1].textContent=fl?'さがる':WK.on?'もどる':'とまる';inp.acc=inp.brk=0;setCam()}
function getOff(){if(WK.on||WK.ask)return;if(busy()){toast(LC.on?'試験のあいだは降りられません':'お仕事が終わってから降りましょう');return}S.auto=false;S.hv=0;refresh();if(Math.abs(S.v)>.1)toast('車を止めて降ります');WK.ask=true;WK.wait=0}
function outNow(){WK.ask=false;const p=stand();if(!p){toast('ここでは降りられません。陸の上で止まりましょう');return}
  WK.light=S.light;WK.wip=S.wip;S.light=S.wip=S.bl=0;S.v=S.hv=0;if(S.eng!=='off'){S.eng='off';snd.stop()}
  if(S.cam!==1)mixCam();setW(p);WK.a={x:lerp(S.x,p.x,.25),z:lerp(S.z,p.z,.25)};WK.b={x:p.x,z:p.z};WK.on=true;WK.st=1;WK.t=0;WK.h=Math.atan2(p.x-S.x,p.z-S.z);WK.cy=S.h;WK.g.visible=true;WK.g.add(spot,spot.target);snd.door();hudWalk();panel(false);if(!WK.said){WK.said=1;toast('パッドで歩けます。画面をなぞると見まわせます')}else toast('おさんぽに出かけましょう')}
function getOn(){if(WK.st===4){heliBtn();return}if(WK.st===6){planeBtn();return}if(WK.st===8){rideBtn();return}if(WK.st!==2)return;if(nearHeli()){heliOn();return}if(nearPlane()&&PL.v<.2){planeOn();return}if(trainBtn())return;if(carD()>RIDE){callCar();return}WK.st=3;WK.t=0;WK.a={x:WK.x,z:WK.z};const side=((WK.x-S.x)*Math.cos(S.h)-(WK.z-S.z)*Math.sin(S.h))>0?1:-1;WK.b=doorAt(isBus()?1.3:.95,isBus()?1:side);WK.dur=Math.max(.35,Math.hypot(WK.b.x-WK.x,WK.b.z-WK.z)/4.2);WK.up=0;WK.vy=0}
// すぐに車の中へもどす(お仕事や案内を始めるときにも使う)
function inNow(quiet){if(!WK.on){WK.ask=false;return}rideLeave();if(!quiet&&S.cam!==1)mixCam();WK.on=false;WK.st=0;WK.v=0;WK.g.visible=false;WK.door=quiet?0:1;S.light=WK.light;S.wip=WK.wip;car.add(spot,spot.target);spot.position.set(0,3.1,2.3);camInit=true;hudWalk();if(!quiet){snd.door();setTimeout(()=>{if(!WK.on&&S.eng==='off'&&!LC.on)engine(true)},650);toast('車にのりました')}}
function callCar(){if(inAir(WK.x,WK.z,2)){if(Math.hypot(S.x-AIR.cw,S.z-1428)<9){toast(`車は空港の入口で待っています。あと${Math.round(carD())}mです`);return}airCar();snd.horn(1);setTimeout(()=>snd.horn(0),260);toast(`空港の入口に車がきました。${Math.round(carD())}m先です`);return}const a=ROADS.map(R=>nearOn(R,WK.x,WK.z)).sort((p,q)=>p.d-q.d)[0],i=a.R.id?clamp(a.i+1,3,a.R.n-4):mod(a.i+1),q=at(i,-1.9,0,a.R);if(Math.hypot(q.x-S.x,q.z-S.z)<14){toast(`車は道で待っています。あと${Math.round(carD())}mです`);return}WK.call=1;placeOn(a.R,i,1);WK.call=0;snd.horn(1);setTimeout(()=>snd.horn(0),260);const d=carD();toast(d<15?'車がきました':`いちばん近い道に車がきました。${Math.round(d)}m先です`)}
// 行き先を選んで車が移ったら、人もいっしょに移る
function walkMoved(){if(!WK.on||WK.call)return;rideLeave();const p=stand();if(!p){inNow();return}setW(p);WK.st=2;WK.h=WK.cy=S.h;camInit=true}
const walkBtn=()=>WK.on?getOn():getOff();

let blockT=0;
function walkTick(dt){
  if(WK.ask){WK.wait+=dt;if(S.v<0)S.v=Math.min(0,S.v+dt*7);if(Math.abs(S.v)<.12||WK.wait>9)outNow()}
  const moving=WK.st===1||WK.st===3;WK.door=lerp(WK.door,!WK.hl&&(WK.st===1||WK.st===3&&WK.t>WK.dur-.5)?1:0,1-Math.exp(-dt*9));const shown=WK.door>.03&&!isBus()&&(S.cam!==1||WK.on);WK.dg.visible=shown;if(shown)WK.dh.rotation.y=WK.door*1.05;
  if(!WK.on)return;WK.t+=dt;if(WK.st===4){heliFly(dt);return}if(WK.st===6){planeFly(dt);return}if(WK.st===8)return;let sp=0;
  if(WK.st===1){const u=clamp((WK.t-.35)/.6,0,1);WK.x=lerp(WK.a.x,WK.b.x,u);WK.z=lerp(WK.a.z,WK.b.z,u);WK.g.visible=WK.t>.3;sp=u>0&&u<1?1.6:0;if(WK.t>1){WK.st=2;WK.h=WK.hl?WK.eh:S.h;WK.hl=0}}
  else if(WK.st===3){const u=clamp(WK.t/WK.dur,0,1);WK.x=lerp(WK.a.x,WK.b.x,u);WK.z=lerp(WK.a.z,WK.b.z,u);const w=u<1?Math.atan2(WK.b.x-WK.a.x,WK.b.z-WK.a.z):WK.hl===3?WK.h:Math.atan2((WK.hl?WK.hl===2?PL.x:HL.x:S.x)-WK.x,(WK.hl?WK.hl===2?PL.z:HL.z:S.z)-WK.z);WK.h+=wrap(w-WK.h)*(1-Math.exp(-dt*12));sp=u<1?(WK.dur>1?4.2:3):0;if(WK.t>WK.dur+.4){[inNow,heliIn,planeIn,trainIn][WK.hl||0]();return}}
  else{const k=inp.key;let sx=inp.sx,sy=inp.sy;if(k.arrowleft||k.a)sx=-1;if(k.arrowright||k.d)sx=1;if(k.arrowup||k.w)sy=1;if(k.arrowdown||k.s)sy=-1;let l=Math.hypot(sx,sy);if(l>1){sx/=l;sy/=l;l=1}if(l<.14)l=sx=sy=0;const run=inp.acc||k.shift;if(run&&!l){sy=1;l=1}
    WK.cy=wrap(WK.cy+look.y);look.y=0;WK.cy=wrap(WK.cy-Math.sign(sx)*Math.max(0,Math.abs(sx)-.12)*(S.cam===1?1.9:1.25)*dt);
    const want=l?(run?6.4:3)*(.35+.65*l)*(WK.wet>.15?.6:1):0;WK.v=lerp(WK.v,want,1-Math.exp(-dt*(l?7:11)));if(WK.v<.04)WK.v=0;
    if(l){const w=wrap(WK.cy-Math.atan2(sx,sy));WK.h=wrap(WK.h+wrap(w-WK.h)*(1-Math.exp(-dt*11)));WK.dir=w}
    if(WK.v){const s=WK.v*dt,dx=Math.sin(WK.dir)*s,dz=Math.cos(WK.dir)*s;let ok=false;for(const[a,b]of[[dx,dz],[dx,0],[0,dz]]){if(!a&&!b)continue;const f=foot(WK.x+a,WK.z+b);if(f.wet<.55&&f.y-WK.y<.9&&f.y-WK.y>-1.2){WK.x+=a;WK.z+=b;Object.assign(WK,{y:f.y,wet:f.wet,nr:f.nr,side:f.sd,idx:f.nr.i});ok=true;break}else if(f.wet>=.55)WK.deep=1}
      if(!ok){WK.v=0;if(WK.deep&&(blockT-=dt)<=0){blockT=5;toast('この先は水が深くて進めません')}}WK.deep=0}
    if((inp.brk||k[' '])&&!WK.up&&!WK.jump){WK.vy=4.3;WK.up=.001;snd.step(3)}WK.jump=inp.brk||k[' ']?1:0;
    if(WK.up>0){WK.vy-=12*dt;WK.up=Math.max(0,WK.up+WK.vy*dt);if(!WK.up){WK.vy=0;snd.step(WK.wet>.05?2:1)}}
    sp=WK.v}
  if(moving){const f=foot(WK.x,WK.z);WK.y=f.y;WK.nr=f.nr;WK.idx=f.nr.i;WK.side=f.sd;WK.v=0}
  // 姿勢と足音
  WK.gy=camInit||WK.gy===undefined?WK.y:lerp(WK.gy,WK.y,1-Math.exp(-dt*16));WK.g.position.set(WK.x,WK.gy+WK.up,WK.z);WK.g.rotation.y=WK.h;
  const o=WK.ph;WK.ph+=dt*sp*(sp>4?1.75:2.5);if(sp&&!WK.up&&Math.floor(o/Math.PI)!==Math.floor(WK.ph/Math.PI))snd.step(WK.wet>.05?2:S.season===3?4:Math.abs(WK.nr.lat)<4.7&&WK.nr.d<13||WK.side<4.7?0:1);
  const A=WK.up?.55:Math.min(1,sp/2.4)*(sp>4?.85:.55),s=WK.up?1:Math.sin(WK.ph),t=U.time.value;WK.legs[0].rotation.x=s*A;WK.legs[1].rotation.x=-s*A;WK.arms[0].rotation.set(-s*A*.9,0,-.13);WK.arms[1].rotation.set(s*A*.9,0,.13);
  WK.p.position.y=Math.abs(Math.cos(WK.ph))*Math.min(.05,sp*.012);WK.p.rotation.x=lerp(WK.p.rotation.x,sp>4?.13:sp?.04:0,1-Math.exp(-dt*8));WK.head.rotation.set(0,sp?0:Math.sin(t*.55)*.4*sstep(.1,.6,Math.abs(Math.sin(t*.17))),0);if(!sp)WK.p.scale.y=1+Math.sin(t*2.1)*.006;
  const um=S.weather===2&&W>.25;WK.umb.visible=um;if(um)WK.arms[0].rotation.set(-1.15,0,0);
  if(WK.st===2)WK.g.visible=S.cam!==1;else if(WK.st===3)WK.g.visible=WK.t<WK.dur+.25;
  const n=Math.max(night,sstep(.6,1,cover)*.25);spot.position.set(-.25,1.15,.3);spot.target.position.set(0,-.7,8);spot.distance=42;spot.angle=.6;spot.intensity=n>.3?42*n:0;
  if(fr%6===0){const nh=nearHeli(),np=!nh&&nearPlane(),pk=nh||np?-1:platAt(),d=nh||np||pk>=0?0:carD(),b=$('bRide');if(pk>=0){const w=waitAt(pk);b.textContent=!w?'電車にのる':TR.res?'来たら乗ります':'電車をまつ';b.dataset.d=w?`あと約${w<60?Math.max(5,Math.ceil(w/5)*5)+'秒':Math.ceil(w/30)/2+'分'}`:'';return}b.textContent=np?'飛行機にのる':nh?'ヘリにのる':d<=RIDE?'車にのる':'車をよぶ';b.dataset.d=d>RIDE?`車まで ${d>950?(d/1000).toFixed(1)+'km':Math.round(d)+'m'}`:''}}

// ---- 歩くときのカメラ ----
function walkCam(dt){const asp=innerWidth/innerHeight,h=WK.cy+(S.cam===2?look.y:0),y=WK.gy+WK.up*.6;look.t=0;look.p=clamp(look.p,-.75,.9);cam.up.set(0,1,0);
  if(S.cam===1&&WK.st===2){cam.near=.1;cam.fov=asp<1?80:64;const p=.04+look.p,e=WK.gy+WK.up+1.4+Math.abs(Math.cos(WK.ph))*Math.min(.03,WK.v*.008)*(RM?0:1);cam.position.set(WK.x,e,WK.z);cam.lookAt(WK.x+Math.sin(h)*Math.cos(p),e-Math.sin(p),WK.z+Math.cos(h)*Math.cos(p))}
  else{cam.near=.3;cam.fov=asp<1?64:54;const far=S.cam===2,D=far?11:4.6,p=clamp((far?.38:.2)+look.p,-.12,1.25);tv.set(WK.x-Math.sin(h)*Math.cos(p)*D,0,WK.z-Math.cos(h)*Math.cos(p)*D);if(platAt()>=0){const r=railNear(tv.x,tv.z);if(r&&r.lat>-2.5){const q=RW.s[r.i],d=-2.5-r.lat;tv.x-=q.tz*d;tv.z+=q.tx*d}}const g=foot(tv.x,tv.z);tv.y=Math.max(y+1.15+Math.sin(p)*D,g.y+g.wet+.45);if(camInit)cp.y=tv.y;cp.x=tv.x;cp.z=tv.z;cp.y=lerp(cp.y,tv.y,1-Math.exp(-dt*8));cam.position.copy(cp);cam.lookAt(WK.x+Math.sin(h)*.6,y+(far?1:1.2),WK.z+Math.cos(h)*.6)}
  cam.setViewOffset(innerWidth,innerHeight,0,innerHeight*.05,innerWidth,innerHeight)}
function camMix(dt){if(WK.mix>=1)return;WK.mix=RM?1:Math.min(1,WK.mix+dt/.9);const u=sstep(0,1,WK.mix);cam.position.lerpVectors(WK.from,cam.position,u);tq.copy(WK.fromQ).slerp(cam.quaternion,u);cam.quaternion.copy(tq)}
const tq=new THREE.Quaternion();
