'use strict';
// ===== バスとバス停、「バス運行」モード(お客さんは島の動物たち) =====
const BUS={stops:[],on:false,run:[],k:0,hold:0,score:0,log:[],load:0,pax:[],best:{},len:0,K:1.5};
try{BUS.best=JSON.parse(localStorage.getItem('shima-bus')||'{}')||{}}catch(e){}
const isBus=()=>S.car===4;
function busSites(){ // 平らでまっすぐ、街灯や標識と重ならない場所を近くから選ぶ
  const br=road.s.findIndex(q=>q.br),z=ZONES;
  const L=[['海岸通り',42],['観覧車前',X.wi],['棚田の里',z[1][0]+48],['お城前',X.ci-4],['鏡の湖',z[3][0]+46],['しぶきの滝',X.fi],['峠の見晴らし',mix(11,12,.45)],['花の丘',A[14]],['岬の牧場',X.ri],['大橋のたもと',br-30]];
  for(const[n,c]of L){let b=c,bs=1e9;for(let i=c-26;i<=c+26;i++){const q=at(i),m=((i%road.n)+road.n)%road.n;if([-6,0,6].some(k=>at(i+k).br))continue;
      let s=Math.abs(i-c)*.012+Math.abs(at(i+3).y-at(i-3).y)/24*22+Math.abs(road.s[m].k)*90;const l=m%11;if(l<4||l>7)s+=5;const h=(((m-z[2][0]-4)%8)+8)%8;if(m>=z[2][0]&&m<z[3][0]&&(h<2||h>6))s+=3;if(z.some((v,k)=>Math.abs(v[0]+(k?0:5)-m)<4)||Math.abs(br-10-m)<4)s+=6;if(jNear(m)<24)s+=30;if(s<bs){bs=s;b=m}}
    BUS.stops.push({n,i:b});const e=at(b,-9);EXCL.push([e.x,e.z,100])}
  BUS.stops.sort((a,b)=>a.i-b.i)}
function buildStops(){
  const post=lam({color:'#f4f1e6'}),deck=lam({color:'#c9c3b4'}),wood=lam({color:'#a8744a'}),roof=lam({color:'#0f6b6b'}),lampM=lam({color:'#fff8e0',emissive:'#ffdc9a',emissiveIntensity:0}),yel=new THREE.MeshBasicMaterial({color:'#f5c21b',polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});nightMats.push([lampM,1.4]);BUS.yel=yel;
  const word=tex(256,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#f5c21b';g.textAlign='center';g.textBaseline='middle';g.font='900 110px "Zen Maru Gothic","Hiragino Sans",sans-serif';g.fillText('バス',w/2,h/2+6)},{an:8}),wordM=new THREE.MeshBasicMaterial({map:word,transparent:true,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,depthWrite:false});BUS.wordM=wordM;
  const flat=(w,d)=>new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2);
  for(const s of BUS.stops){const q=at(s.i),g=s.g=new THREE.Group();g.position.set(q.x,q.y,q.z);g.rotation.y=Math.atan2(q.tx,q.tz); // 手前が+z、左の路肩が+x
    add(g,box(3,1.7,7),deck,5.75,-.72,0);add(g,box(.12,.06,7),lam({color:'#f5c21b'}),4.4,.12,0);
    for(const z of[-1.9,1.9]){add(g,box(.12,2.5,.12),post,6.95,1.35,z);add(g,box(.12,2.5,.12),post,5.15,1.35,z)}
    add(g,box(2.7,.14,4.7),roof,6,2.66,0,0,0,.05);add(g,box(.07,1.7,3.8),wood,6.98,1.4,0);add(g,box(.5,.09,2.6),wood,6.5,.62,0);for(const z of[-1.05,1.05])add(g,box(.4,.45,.08),post,6.5,.36,z);add(g,box(.3,.06,1.6),lampM,6,2.55,0);
    const pl=tex(256,320,(c,w)=>{c.fillStyle='#fffaf0';c.fillRect(0,0,w,320);c.fillStyle='#e2492f';c.beginPath();c.arc(w/2,104,92,0,7);c.fill();c.fillStyle='#fffaf0';c.beginPath();c.arc(w/2,104,76,0,7);c.fill();c.fillStyle='#e2492f';c.textAlign='center';c.textBaseline='middle';c.font='900 56px "Zen Maru Gothic","Hiragino Sans",sans-serif';c.fillText('バス停',w/2,108);c.fillStyle='#17383b';c.fillRect(0,214,w,92);c.fillStyle='#fff';c.font=`900 ${s.n.length>5?36:44}px "Zen Maru Gothic","Hiragino Sans",sans-serif`;c.fillText(s.n,w/2,262)},{an:4}),pm=lam({map:pl,emissiveMap:pl,emissive:'#fff',emissiveIntensity:.05});nightMats.push([pm,.6]);
    add(g,cyl(.05,.05,2.7,8),post,4.75,1.4,2.7);const f=add(g,box(.05,.05,.05),post,4.75,2.1,2.7);for(const r of[0,Math.PI]){const p=new THREE.Mesh(new THREE.PlaneGeometry(1,1.25),pm);p.position.z=r?-.07:.07;p.rotation.y=r;f.add(p)}add(g,cyl(.32,.36,.16,12),deck,4.75,.18,2.7);
    const m=new THREE.Group();m.rotation.x=-Math.atan2(at(s.i+2).y-at(s.i-2).y,4*road.ds);m.position.set(1.95,.05,-1.2);g.add(m); // 停車の枠
    const ln=(w,d,x,z)=>{const p=new THREE.Mesh(flat(w,d),yel);p.position.set(x,0,z);m.add(p)};ln(.13,10,-1.5,0);ln(.13,10,1.5,0);ln(3.1,.13,0,-5);ln(3.1,.34,0,4.9);const t=new THREE.Mesh(new THREE.PlaneGeometry(2.3,1.9).rotateX(-Math.PI/2).rotateY(Math.PI),wordM);t.position.z=-2.6;m.add(t);
    scene.add(g)}
  // 動物のお客さん
  const crit=(c,belly,ears,bag)=>{const e=ears==='long'?[-1,1].map(s=>[blob(.09,0,0,0,.02),c,M4(s*.12,1.42,0,0,0,-s*.12,1,3.1,.7)]):ears==='round'?[-1,1].map(s=>[blob(.12,s*.2,1.24,0,.02),c]):[-1,1].map(s=>[new THREE.ConeGeometry(.11,.24,4),c,M4(s*.17,1.28,0,0,0,-s*.2)]);
    return merge([[blob(.33,0,0,0,.02),c,M4(0,.46,0,0,0,0,1,1.25,.9)],[blob(.24,0,0,0,.02),belly,M4(0,.44,.13,0,0,0,1,1.2,.9)],[blob(.29,0,1,0,.02),c],[blob(.12,0,.94,.23,.02),belly],[blob(.045,0,.98,.35,0),'#2a2323'],...[-1,1].flatMap(s=>[[blob(.04,s*.12,1.07,.25,0),'#2a2323'],[blob(.11,s*.16,.08,.07,.02),c],[blob(.09,0,0,0,.02),c,M4(s*.33,.56,.08,0,0,s*.4,.8,1.9,.8)]]),...e,[box(.26,.22,.12),bag,M4(-.4,.3,.14)]])};
  const gs=[crit('#e8963e','#fff3df','cat','#2f79c2'),crit('#f6efe6','#ffdfe0','long','#e2492f'),crit('#8a5a3a','#d9b78f','round','#f3c23c'),crit('#8d938f','#f2efe6','cat','#86a85c'),crit('#6d5a4c','#cbb79c','round','#e88fae')],cm=vlam();
  for(let i=0;i<14;i++){const m=new THREE.Mesh(gs[i%5],cm);m.castShadow=true;m.visible=false;scene.add(m);BUS.pax.push({m,st:0})}}
const stopL=(s,x,y,z)=>s.g.localToWorld(new THREE.Vector3(x,y,z));

// ---- ボンネットバス ----
let busDoor,busSign;
function buildBus(){const g=kinds[4],R=Math.PI/2;
  const lo=new THREE.Shape();lo.moveTo(.5,.27);lo.lineTo(.5,1);lo.lineTo(-3.05,1);lo.lineTo(-3.05,.3);lo.lineTo(-2.5,.27);lo.absarc(-2.1,.3,.39,Math.PI,0,true);lo.closePath();
  add(g,new THREE.ExtrudeGeometry(lo,{depth:1.56,bevelThickness:.02,bevelSize:.02,bevelSegments:2,curveSegments:10}).translate(0,0,-.78).rotateY(-R),paintM);
  const up=new THREE.Shape();up.moveTo(-.8,.98);up.lineTo(.8,.98);up.lineTo(.79,1.56);up.quadraticCurveTo(.77,1.74,.5,1.76);up.lineTo(-.5,1.76);up.quadraticCurveTo(-.77,1.74,-.79,1.56);up.closePath();
  add(g,new THREE.ExtrudeGeometry(up,{depth:3.36,bevelThickness:.05,bevelSize:.02,bevelSegments:3,curveSegments:6}).translate(0,0,-3),cream);
  const B=.68,T=.56,v=[[-B,.95,.9],[B,.95,.9],[B,.95,.34],[-B,.95,.34],[-T,1.43,.36],[T,1.43,.36],[T,1.43,.34],[-T,1.43,.34]],q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute([[0,1,5],[0,5,4],[1,2,6],[1,6,5],[3,0,4],[3,4,7]].flat().flatMap(i=>v[i]),3));q.computeVertexNormals();add(g,q,glass);
  for(const x of[-1,1])beam(g,[x*B,.95,.9],[x*T,1.43,.36],.05,cream);
  const gl=glass.clone();gl.opacity=1;for(const x of[-1,1]){for(let k=0;k<5;k++)add(g,box(.02,.38,.46),gl,x*.812,1.28,-.72-k*.52);add(g,box(.03,.05,3.4),chrome,x*.815,.99,-1.32);add(g,box(.03,.07,3),cream,x*.806,.72,-1.4)}add(g,box(.02,.38,.42),gl,-.812,1.28,-.08);
  add(g,box(1.1,.42,.02),gl,0,1.3,-3.06);for(const x of[-.3,.3])add(g,box(.3,.05,1.1),chrome,x,1.79,-1.6);
  // 乗降口(左側)
  add(g,box(.02,1.08,.5),dark,.813,.98,-.1);add(g,box(.12,.05,.5),chrome,.79,.42,-.1);busDoor=new THREE.Group();busDoor.position.set(.828,0,-.1);g.add(busDoor);add(busDoor,box(.02,1.08,.48),paintM,0,.98,0);for(const z of[-.12,.12])add(busDoor,box(.03,.78,.17),gl,0,1.06,z);
  // 行き先表示
  busSign={c:canvas(512,96,()=>{})};busSign.t=new THREE.CanvasTexture(busSign.c);busSign.t.colorSpace=THREE.SRGBColorSpace;const sm=new THREE.MeshBasicMaterial({map:busSign.t}),p=new THREE.Mesh(new THREE.PlaneGeometry(.96,.18),sm);p.position.set(0,1.59,.42);const r=new THREE.Mesh(new THREE.PlaneGeometry(.8,.15),sm);r.position.set(0,1.61,-3.075);r.rotation.y=Math.PI;add(g,box(1.02,.23,.05),dark,0,1.59,.39);g.add(p,r);sign('島内循環')}
function sign(t){const g=busSign.c.getContext('2d');g.fillStyle='#101a1c';g.fillRect(0,0,512,96);g.fillStyle='#ffb52e';g.textAlign='center';g.textBaseline='middle';g.font='900 64px "Zen Maru Gothic","Hiragino Sans",sans-serif';g.fillText(t,256,52,490);busSign.t.needsUpdate=true}
function fitBus(){const b=isBus();car.scale.setScalar(b?BUS.K:1);tail.position.z=b?-1.27:0;wheels.forEach(w=>{if(!w.front)w.p.position.z=b?-2.1:-1.15});if(BUS.on&&!b){busEnd();toast('バス運行を終わりました')}if(TX.on&&S.car!==5){taxiEnd();toast('タクシーを終わりました')}if(DV.on&&S.car!==3){dvEnd();toast('配達を終わりました')}camInit=true}

// ---- 運行 ----
const facing=()=>{if(NET.cur)return NET.route?NET.route.sg>0:true;const q=road.s[S.idx];return Math.sin(S.h)*q.tx+Math.cos(S.h)*q.tz>0};
const cur=()=>BUS.run[BUS.k];
function ahead(s){return((s.i-S.idx)%road.n+road.n)%road.n}
function remain(){if(NET.cur||NET.turn)return NET.route?NET.route.dist:999;const s=cur(),q=road.s[s.i],n=ahead(s),back=n>road.n/2;if(Math.min(n,road.n-n)<18)return(q.x-S.x)*q.tx+(q.z-S.z)*q.tz;return(back&&road.n-n<60?n-road.n:n)*road.ds}
function say(t){if(!S.snd)return;try{const u=new SpeechSynthesisUtterance(t);u.lang='ja-JP';u.rate=.95;u.volume=.8;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
function busStart(n){inNow(1);S.car=4;applyCar();save();if(nearRoad(S.x,S.z,S.idx).d>13)goRoad();if(!facing())uturn();if(S.eng==='off')engine(true);
  const L=[...BUS.stops].sort((a,b)=>ahead(a)-ahead(b));while(ahead(L[0])*road.ds<70)L.push(L.shift());
  Object.assign(BUS,{on:true,run:L.slice(0,n),k:0,hold:0,score:0,log:[],load:0,len:n,auto:false,flash:0});$('bus').hidden=false;$('hud').classList.add('busy');next()}
function next(){Object.assign(BUS,{hard:0,sig:false,viol0:NET.viol,still:0,prev:null,hint:0,near:false});const s=cur();sign(s.n);snd.chime();toast('つぎは '+s.n);setTimeout(()=>say('つぎは、'+s.n+'です'),700);
  const n=BUS.k===BUS.len-1?0:1+Math.floor(Math.random()*3),free=BUS.pax.filter(p=>p.st!==3);BUS.pax.forEach(p=>{if(p.st!==3){p.st=0;p.m.visible=false}});
  for(let i=0;i<n;i++){const p=free[(Math.random()*free.length|0)];if(p.st)continue;p.st=1;p.a=stopL(s,5.05+Math.random()*.5,.13,-1.3+i*1.15);p.m.position.copy(p.a);p.m.rotation.y=s.g.rotation.y-Math.PI/2+(Math.random()-.5)*.6}card()}
function busEnd(){Object.assign(BUS,{on:false,hold:0,shut:0});$('busR').classList.remove('on');busDoor.position.z=-.1;BUS.pax.forEach(p=>{p.st=0;p.m.visible=false});$('bus').hidden=true;$('hud').classList.remove('busy');sign('島内循環')}
function busMoved(){if(!BUS.on||BUS.hold)return;let b=BUS.k;for(let k=BUS.k;k<BUS.len;k++)if(ahead(BUS.run[k])<ahead(BUS.run[b]))b=k;if(b!==BUS.k){while(BUS.k<b)BUS.log[BUS.k++]=0;next()}else BUS.prev=null}
function busCap(){if(!BUS.on||BUS.hold||!(S.auto||S.help===2)||!facing())return 99;const d=remain();return d>120||d<-3?99:d<.35?0:Math.sqrt(3*(d-.2))}
function arrive(d){const e=Math.abs(d),p=e<.8?60:e<2?45:e<3.5?30:10,sm=BUS.hard<4.7?20:0,sg=BUS.sig?20:0,pen=Math.min(p+sm+sg,(NET.viol-BUS.viol0)*20),t=p+sm+sg-pen;BUS.log[BUS.k]=t;BUS.score+=t;if(S.auto)BUS.auto=true;
  BUS.hold=.01;BUS.d=d;snd.door();$('busR').textContent=`${p===60?'ぴったり停車':p>=30?'じょうずに停車':'すこしずれて停車'} ${p}点　${sm?'なめらか +20':'急ブレーキ +0'}　${sg?'左ウインカー +20':'ウインカーなし +0'}${pen?'　信号無視 -'+pen:''}`;$('busR').classList.add('on');toast(cur().n+' に到着  '+t+'点');if(t===100)snd.good();
  const last=BUS.k===BUS.len-1,s=cur(),on=BUS.pax.filter(p=>p.st===3),off=last?on.length:Math.min(on.length,Math.floor(Math.random()*3)),door=()=>stopL(s,3.35,.35,-d-.15);let j=0;
  for(const p of on.slice(0,off)){p.st=4;p.t=-j++*.45-.5;p.a=door();p.b=stopL(s,5.2+Math.random()*1,.13,-3+Math.random()*2.2)}
  for(const p of BUS.pax)if(p.st===1){p.st=2;p.t=-j++*.45-.6;p.b=door()}BUS.wait=Math.max(3.2,j*.45+2.4)}
function busTick(dt){for(const p of BUS.pax){if(p.st===1){p.m.visible=true;p.m.scale.setScalar(1);p.m.position.y=p.a.y+Math.abs(Math.sin(U.time.value*2.2+p.a.x))*.05}
    if(p.st===2||p.st===4){p.t+=dt;const u=clamp(p.t/1.1,0,1);p.m.visible=p.st===2?u<1:p.t>0;p.m.position.lerpVectors(p.a,p.b,u);p.m.position.y+=u>0&&u<1?Math.abs(Math.sin(u*9.42))*.28:0;if(p.t>0&&u<1)p.m.rotation.y=Math.atan2(p.b.x-p.a.x,p.b.z-p.a.z);if(u>=1){if(p.st===2){p.st=3;p.m.visible=false;snd.coin()}else p.st=5}}}
  BUS.load=BUS.pax.filter(p=>p.st===3||p.st===4&&p.t<=0).length;const o=BUS.hold>0&&BUS.hold<BUS.wait-.8||WK.st%2&&!WK.hl&&isBus()?1:0;busDoor.position.z=lerp(busDoor.position.z,-.1-o*.47,1-Math.exp(-dt*6));
  if(!BUS.on)return;
  if(BUS.hold){BUS.hold+=dt;if(!BUS.shut&&BUS.hold>BUS.wait-.8){BUS.shut=1;snd.door()}if(BUS.hold>BUS.wait){BUS.hold=BUS.shut=0;S.hv=0;$('busR').classList.remove('on');if(S.bl===-1)blink(-1);if(++BUS.k>=BUS.len)result();else next()}return}
  const f=facing(),d=remain();if(!f){if(!BUS.hint){BUS.hint=1;toast('バス停は反対向きです。「景色」ボタンの中のUターンで向きを変えられます')}}
  if(f&&d<70&&d>-12){if(!BUS.near){BUS.near=true;BUS.hard=0;if(S.auto&&S.bl!==-1)blink(-1);else if(S.bl!==-1)toast('まもなく'+cur().n+'。左ウインカーを出しましょう')}if(S.bl===-1)BUS.sig=true;BUS.hard=Math.max(BUS.hard,-(S.acc||0));
    if(Math.abs(S.v)<.06&&d<9){BUS.still+=dt;const need=Math.abs(d)<3.5?.6:d>0?4:2.2;if(d>=3.5&&BUS.still>.6&&BUS.hint!==2){BUS.hint=2;toast('あと'+Math.round(d)+'m 前へ進みましょう')}if(BUS.still>need&&Math.abs(nearRoad(S.x,S.z,S.idx).lat+1.9)<2.8)arrive(d)}else BUS.still=0}
  if(f&&BUS.prev!==null&&BUS.prev>=-12&&d<-12&&d>-90){BUS.log[BUS.k]=0;toast(cur().n+' を通りすぎました');BUS.k++;if(BUS.k>=BUS.len)result();else setTimeout(()=>BUS.on&&next(),1500),BUS.prev=null;return}
  BUS.prev=NET.cur?null:d}
function card(){if(!BUS.on||BUS.k>=BUS.len)return;const d=remain(),n=ahead(cur())*road.ds,m=d<-12?n:d;$('busN').textContent=cur().n;$('busD').textContent=BUS.hold?'停車中':m>950?(m/1000).toFixed(1)+'km':m<-.5?Math.round(-m)+'mすぎ':Math.max(0,Math.round(m))+'m';
  $('busP').textContent=`${BUS.k+1}/${BUS.len}　のり ${BUS.load}匹　${BUS.score}点`;const g=$('busG');g.classList.toggle('on',m<60&&m>-12);g.firstElementChild.style.left=clamp(80-m/60*76,2,97)+'%';g.classList.toggle('ok',Math.abs(m)<.8)}
function busResult(res){const p=sheet();p.el('h2',res.t);p.el('div','★'.repeat(res.s)+'☆'.repeat(5-res.s),'stars');p.el('p',`${BUS.score}点（満点 ${BUS.len*100}点）`);p.el('p',res.m);const l=p.el('ol');BUS.run.forEach((s,k)=>{const i=document.createElement('li');i.textContent=s.n+'　'+(BUS.log[k]?BUS.log[k]+'点':'通過');l.append(i)});p.btns([['もう一度',()=>busStart(BUS.len)],['自由に走る',()=>{}]])}
function result(){const r=BUS.score/(BUS.len*100),s=r>=.95?5:r>=.8?4:r>=.6?3:r>=.35?2:1,rec=!BUS.auto&&BUS.score>(BUS.best[BUS.len]||0);if(rec){BUS.best[BUS.len]=BUS.score;try{localStorage.setItem('shima-bus',JSON.stringify(BUS.best))}catch(e){}}
  busEnd();snd.good();S.auto=false;refresh();busResult({s,t:'終点です。おつかれさまでした',m:(rec?'最高記録です。':'')+(BUS.auto?'おまかせ運転を使ったので、記録には残しません。':['また乗ってもらえるように、もう一度。','だんだん慣れてきました。','お客さんもにっこりです。','すばらしい運転でした。','島いちばんの運転手です。'][s-1])})}
