'use strict';
// ===== タクシーモードと、地図の道順表示、お仕事の選択画面 =====
const TX={on:false,ride:false,hold:0,sg:1,i:0,n:0,done:0,sales:0,happy:0,best:{},m:[]};
try{TX.best=JSON.parse(localStorage.getItem('shima-taxi')||'{}')||{}}catch(e){}
const holding=()=>!!(BUS.hold||TX.hold||DV.hold);
let taxiDoor,taxiLamp;
function buildTaxi(){const g=kinds[5]; // 車体のガラスと屋根は extra.js の cab() で作成済み
  const ck=tex(256,32,(c,w,h)=>{c.fillStyle='#fffaf0';c.fillRect(0,0,w,h);c.fillStyle='#17383b';for(let i=0;i<16;i++)for(let j=0;j<2;j++)if((i+j)%2)c.fillRect(i*16,j*16,16,16)},{an:4}),cm=lam({map:ck});
  for(const x of[-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(1.45,.1),cm);p.position.set(x*.796,.8,.02);p.rotation.y=x*Math.PI/2;g.add(p)}
  // 左後ろの自動ドア
  add(g,box(.012,.5,.62),dark,.786,.63,-.42);taxiDoor=new THREE.Group();taxiDoor.position.set(.795,0,-.1);g.add(taxiDoor);add(taxiDoor,box(.03,.52,.63),paintM,0,.63,-.32);add(taxiDoor,box(.02,.03,.14),chrome,.02,.75,-.5);
  // 屋根の表示灯
  taxiLamp={c:canvas(256,96,()=>{})};taxiLamp.t=new THREE.CanvasTexture(taxiLamp.c);taxiLamp.t.colorSpace=THREE.SRGBColorSpace;const lm=new THREE.MeshBasicMaterial({map:taxiLamp.t}),b=new THREE.Mesh(box(.46,.17,.15),[cream,cream,cream,cream,lm,lm]);b.position.set(0,1.64,-.2);b.castShadow=true;g.add(b);add(g,box(.52,.03,.2),dark,0,1.545,-.2);lampText('空車');
  // 停車位置の枠と光の柱
  const G=TX.g=new THREE.Group(),flat=(w,d,x,z)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2),BUS.yel);p.position.set(x,0,z);TX.f.add(p)};TX.f=new THREE.Group();TX.f.position.set(1.9,.05,0);G.add(TX.f);flat(.13,6,-1.3,0);flat(.13,6,1.3,0);flat(2.7,.13,0,-3);flat(2.7,.3,0,2.9);
  TX.bm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,uniforms:{o:{value:1},c:{value:C('#ffc21a')},time:U.time},vertexShader:'varying float h;void main(){h=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;uniform vec3 c;uniform float time,o;void main(){gl_FragColor=vec4(c,o*pow(1.-h,1.5)*(.42+.12*sin(time*3.-h*9.)));\n#include <colorspace_fragment>\n}'});
  const bc=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,16,16,1,true),TX.bm);bc.position.set(4.4,8,1.5);G.add(bc);G.visible=false;scene.add(G);
  for(let k=0;k<5;k++){const m=new THREE.Mesh(BUS.pax[k].m.geometry,BUS.pax[k].m.material);m.castShadow=true;m.visible=false;scene.add(m);TX.m.push(m)}
  TX.dest=BUS.stops.map(s=>[{'観覧車前':'観覧車','お城前':'白壁のお城'}[s.n]||s.n,s.i+10]);TX.dest.push(['灯台',nearRoad(1300,310).i],['瓦屋根の家',ZONES[2][0]+28],['岬のカーブ',A[16]-8])}
function lampText(t){const g=taxiLamp.c.getContext('2d');g.fillStyle=t==='空車'?'#ffdf6b':'#9fe8b0';g.fillRect(0,0,256,96);g.fillStyle='#17383b';g.textAlign='center';g.textBaseline='middle';g.font='900 66px "Zen Maru Gothic","Hiragino Sans",sans-serif';g.fillText(t,128,52);taxiLamp.t.needsUpdate=true}
const mod=i=>((i%road.n)+road.n)%road.n, dirNow=()=>facing()?1:-1;
const okAt=i=>![-6,0,6].some(k=>at(i+k).br)&&jNear(mod(i))>=24&&!BUS.stops.some(s=>Math.min(mod(i-s.i),mod(s.i-i))<6);
const fwd=()=>NET.route?NET.route.dist/road.ds:mod((TX.i-S.idx)*TX.sg);
function txRemain(){const q=road.s[TX.i],n=mod((TX.i-S.idx)*TX.sg),b=road.n-n;if(NET.cur||NET.turn||dirNow()!==TX.sg)return Math.max(20,fwd()*road.ds);return Math.min(n,b)<18?((q.x-S.x)*q.tx+(q.z-S.z)*q.tz)*TX.sg:(b<60?-b:fwd())*road.ds}
function mark(){const q=at(TX.i),s=TX.sg;TX.g.position.set(q.x,q.y,q.z);TX.g.rotation.y=Math.atan2(q.tx*s,q.tz*s);TX.f.rotation.x=-Math.atan2((at(TX.i+2).y-at(TX.i-2).y)*s,4*road.ds);TX.g.visible=true;TX.g.updateMatrixWorld(true);
  if(!TX.ride){TX.a=TX.g.localToWorld(new THREE.Vector3(4.3,-.03,1.2));TX.p.position.copy(TX.a);TX.p.rotation.y=TX.g.rotation.y-Math.PI/2;TX.p.visible=true}}
const arm=()=>Object.assign(TX,{prev:null,still:0,near:false,sig:false,hint:0,flip:0});
function taxiStart(n){inNow(1);S.car=5;applyCar();save();if(nearRoad(S.x,S.z,S.idx).d>13)goRoad();if(S.eng==='off')engine(true);
  Object.assign(TX,{on:true,n,done:0,sales:0,happy:0,auto:false,hold:0,fare:0});$('bus').hidden=false;$('hud').classList.add('busy');seek()}
function seek(){TX.ride=false;TX.sg=dirNow();let i,c=0;do{i=mod(S.idx+TX.sg*(45+Math.random()*70|0))}while(!okAt(i)&&c++<40);while(!okAt(i))i=mod(i+TX.sg*3);
  TX.i=i;TX.p&&(TX.p.visible=false);TX.k=((TX.k??Math.random()*5|0)+1+(Math.random()*3|0))%5;TX.p=TX.m[TX.k];TX.p.scale.setScalar(1);TX.name='お客さん';TX.fare=0;arm();mark();lampText('空車');snd.chime();toast('この先でお客さんが手をあげています');hudCard()}
function board(){const L=TX.dest.filter(d=>{if(!okAt(d[1]))return false;const r=findRoute(road,S.idx,dirNow(),mod(d[1]),0,S.x,S.z);return r&&r.dist>500&&r.dist<3200}),d=L[Math.random()*L.length|0]||TX.dest[0];Object.assign(TX,{ride:true,name:d[0],i:mod(d[1]),fare:500,run:0,hard:0,late:1,viol0:NET.viol});NET.rt=0;arm();mark();lampText('賃走');toast(d[0]+'まで おねがいします');say(d[0]+'まで、おねがいします');hudCard()}
function taxiEnd(){Object.assign(TX,{on:false,ride:false,hold:0});TX.g.visible=false;TX.m.forEach(m=>m.visible=false);taxiDoor.rotation.y=0;$('bus').hidden=true;$('busR').classList.remove('on');$('hud').classList.remove('busy');lampText('空車')}
function taxiMoved(){if(!TX.on||TX.hold)return;if(TX.ride){TX.sg=dirNow();arm();mark()}else seek()}
const door5=d=>TX.g.localToWorld(new THREE.Vector3(2.85,.12,-d-.42));
function txArrive(d){TX.hold=.01;TX.shut=0;snd.door();TX.b0=TX.p.position.clone();if(S.auto)TX.auto=true;
  if(!TX.ride){TX.from=TX.a;TX.to=door5(d);TX.wait=3.1;toast('お客さんが乗ります');return}
  const e=Math.abs(d),ps=e<.8?200:e<2?150:e<3.5?80:0,p=ps*TX.late,pen=(NET.viol-TX.viol0)*200,sm=TX.hard<5.6?200:0,sg=TX.sig?100:0,tip=Math.max(0,p+sm+sg-pen),sum=TX.fare+tip;TX.sales+=sum;TX.done++;TX.happy+=tip/500;
  TX.from=door5(d);TX.to=TX.g.localToWorld(new THREE.Vector3(4.35,-.03,-1.6-d));TX.wait=3.9;$('busR').textContent=`運賃 ${TX.fare}円　お礼 ${tip}円（停車 +${p}　やさしい運転 +${sm}　ウインカー +${sg}${pen?'　信号無視 -'+pen:''}）`;$('busR').classList.add('on');toast(`${TX.name}に到着  ${sum}円`);say('ありがとうございました');if(tip===500)snd.good();else snd.coin()}
function taxiTick(dt){const o=TX.hold>.1&&TX.hold<TX.wait-.8?1:0;taxiDoor.rotation.y=lerp(taxiDoor.rotation.y,-o*1.1,1-Math.exp(-dt*7));if(!TX.on)return;TX.bm.uniforms.o.value=lerp(TX.bm.uniforms.o.value,TX.hold||fwd()<4?.12:1,1-Math.exp(-dt*4));
  if(TX.hold){TX.hold+=dt;const u=clamp((TX.hold-.8)/1.2,0,1),m=TX.p;m.position.lerpVectors(TX.from,TX.to,u);m.position.y+=u>0&&u<1?Math.abs(Math.sin(u*9.42))*.28:0;m.visible=TX.ride?u>0:u<1;if(u>0&&u<1)m.rotation.y=Math.atan2(TX.to.x-TX.from.x,TX.to.z-TX.from.z);if(TX.ride&&u===1){m.rotation.y=TX.g.rotation.y-Math.PI/2;m.position.y+=Math.abs(Math.sin(TX.hold*7))*.15}
    if(!TX.shut&&TX.hold>TX.wait-.8){TX.shut=1;snd.door()}
    if(TX.hold>TX.wait){TX.hold=0;S.hv=0;$('busR').classList.remove('on');if(S.bl===-1)blink(-1);if(!TX.ride)board();else if(TX.n&&TX.done>=TX.n)txResult();else seek()}return}
  if(!TX.ride)TX.p.position.y=TX.a.y+Math.abs(Math.sin(U.time.value*4))*.16;
  else{TX.run+=Math.abs(S.v)*dt;const f=500+Math.floor(TX.run/200)*80;if(f!==TX.fare){TX.fare=f;snd.click()}TX.hard=Math.max(TX.hard,-(S.acc||0))}
  if(NET.route&&NET.route.sg!==TX.sg){TX.flip+=dt;if(TX.flip>.8){TX.sg=NET.route.sg;arm();mark()}return}TX.flip=0;if(NET.cur||NET.turn||dirNow()!==TX.sg){TX.prev=null;return}const d=txRemain();
  if(d<60&&d>-12){if(!TX.near){TX.near=true;if(S.auto&&S.bl!==-1)blink(-1);else if(S.bl!==-1)toast(TX.ride?'まもなく'+TX.name+'。左ウインカーを出しましょう':'黄色い枠に止まると、お客さんが乗ります')}if(S.bl===-1)TX.sig=true;
    if(Math.abs(S.v)<.06&&d<9){TX.still+=dt;const need=Math.abs(d)<3.5?.5:d>0?3:1.6;if(d>=3.5&&TX.still>.6&&TX.hint!==2){TX.hint=2;toast('あと'+Math.round(d)+'m 前へ進みましょう')}if(TX.still>need&&Math.abs(nearRoad(S.x,S.z,S.idx).lat+1.9*TX.sg)<2.8){txArrive(d);return}}else TX.still=0}
  if(TX.prev!==null&&TX.prev>=-12&&d<-12&&d>-90){if(!TX.ride){toast('通りすぎました。つぎのお客さんをさがします');seek()}else{let i=mod(S.idx+TX.sg*22);while(!okAt(i))i=mod(i+TX.sg*3);TX.i=i;TX.late=.5;arm();mark();toast('すこし先で止まってください')}return}
  TX.prev=d}
function txResult(){const n=TX.done,a=n?TX.happy/n:0,s=a>=.95?5:a>=.75?4:a>=.5?3:a>=.25?2:1,rec=TX.n&&!TX.auto&&TX.sales>(TX.best[TX.n]||0);if(rec){TX.best[TX.n]=TX.sales;try{localStorage.setItem('shima-taxi',JSON.stringify(TX.best))}catch(e){}}
  const sales=TX.sales,k=TX.n;taxiEnd();if(!n)return;snd.good();S.auto=false;refresh();const p=sheet();p.el('h2','本日の営業はここまで');p.el('div','★'.repeat(s)+'☆'.repeat(5-s),'stars');p.el('p',`${n}組をのせて、売上 ${sales}円`);p.el('p',(rec?'最高記録です。':'')+(TX.auto?'おまかせ運転を使ったので、記録には残しません。':['つぎは枠に合わせて止まってみましょう。','だんだん慣れてきました。','お客さんもにっこりです。','すばらしい運転でした。','島いちばんのタクシーです。'][s-1]));p.btns([['もう一度',()=>taxiStart(k)],['自由に走る',()=>{}]])}

// ---- お仕事の選択画面 ----
function sheet(){panel(true);press('bScene',false);const p=$('panel');p.replaceChildren();p.dataset.b=1;p.scrollTop=0;const el=(t,x,c)=>{const e=document.createElement(t);if(x)e.textContent=x;if(c)e.className=c;p.append(e);return e};
  return{el,list:L=>{const l=el('ul');L.forEach(t=>{const i=document.createElement('li');i.textContent=t;l.append(i)})},btns:L=>{const o=el('div','','o');for(const[t,f]of L){const b=document.createElement('button');b.textContent=t;b.onclick=()=>{snd.click();panel(false);f()};o.append(b)}}}}
// ---- バスとタクシー共通 ----
function stopCap(){return Math.min(netCap(),jobCap())}
function jobCap(){const o=aim();if(o)return goalCap(o);if(DV.on||LC.on)return 99;if(!TX.on)return busCap();if(TX.hold||!(S.auto||S.help===2)||NET.cur||NET.turn||dirNow()!==TX.sg)return 99;const d=txRemain();return d>120||d<-3?99:d<.35?0:Math.sqrt(3*(d-.2))}
function hudCard(){if(playCard())return;if(!TX.on){card();return}const d=txRemain(),m=d<-12?fwd()*road.ds:d;$('busN').textContent=TX.name;$('busD').textContent=TX.hold?'停車中':m>950?(m/1000).toFixed(1)+'km':m<-.5?Math.round(-m)+'mすぎ':Math.max(0,Math.round(m))+'m';
  $('busP').textContent=(TX.n?`${Math.min(TX.done+1,TX.n)}/${TX.n}組`:`${TX.done+1}組目`)+(TX.ride?`　運賃 ${TX.fare}円`:'　空車')+`　計 ${TX.sales}円`;const g=$('busG');g.classList.toggle('on',m<60&&m>-12);g.firstElementChild.style.left=clamp(80-m/60*76,2,97)+'%';g.classList.toggle('ok',Math.abs(m)<.8)}
function mapBig(){const c=$('bigmap');if(!c||$('panel').hidden)return;const g=c.getContext('2d');mapOn(g,600,true)}
