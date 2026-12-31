'use strict';
// ===== ヘリポートとヘリコプター =====
// 人が乗っているあいだは WK.st===4。どのヘリポートにも、近づくとヘリが待っている
const HL={pads:[],x:0,y:0,z:0,h:0,v:0,vy:0,yaw:0,sp:0,gy:0,land:true,ap:null,look:0,pit:0,rol:0,warn:0,said:0,tip:0};
const HL0=HL;HL.view=[-.3,1.72,.72,14,26];
const flying=()=>WK.on&&WK.st===4,padNear=(x,z)=>HL.pads.map(p=>({p,d:Math.hypot(p.x-x,p.z-z)})).sort((a,b)=>a.d-b.d)[0];
const onPad=(x,z)=>HL.pads.some(p=>(p.x-x)**2+(p.z-z)**2<256);

function heliSites(){ // 平らで、道や見どころと重ならない場所を選び、地面をならす
  const L=[['海岸ヘリポート',26,0],['まんなか町ヘリポート',NET.J[4].arms[0].i+16,1],['湖ヘリポート',ZONES[3][0]+24,0],['峠ヘリポート',mix(11,12,.45)+34,0],['花の丘ヘリポート',A[14]+34,0],['灯台ヘリポート',nearRoad(1300,310).i+22,0]];
  for(const[n,c,r]of L){let b=null,bs=1e9;const R=ROADS[r];for(let i=c-26;i<=c+26;i+=2)for(const l of n[0]==='湖'?[-34,-40,-46,-54]:[-46,-40,-34,34,40,46,58]){const q=at(i,l,0,R);let lo=1e9,hi=-1e9;for(let k=0;k<9;k++){const a=k*.785,e=k<8?17:0,h=ground(q.x+Math.cos(a)*e,q.z+Math.sin(a)*e);lo=Math.min(lo,h);hi=Math.max(hi,h)}
      const lk=Math.hypot(q.x-LAKE.x,q.z-LAKE.z);if(lo<3||chan(q.x,q.z)<130||lk<LAKE.r+42||RDat(q.x,q.z)<31||sideDist(q.x,q.z)<31||EXCL.some(e=>Math.hypot(e[0]-q.x,e[1]-q.z)<Math.sqrt(e[2])+17))continue;
      const s=(hi-lo)*1.4+Math.abs(at(i,0,0,R).y-(hi+lo)/2)*.6+Math.abs(i-c)*.08+Math.abs(l)*.03;if(s<bs){bs=s;b={n,r,i:idxOn(R,i),l,x:q.x,z:q.z,y:(hi+lo)/2}}}
    if(b)HL.pads.push(b)}
  for(const p of HL.pads){const ci=Math.round((p.x+HALF)/CELL),cj=Math.round((p.z+HALF)/CELL);for(let j=cj-5;j<=cj+5;j++)for(let i=ci-5;i<=ci+5;i++){if(i<0||j<0||i>N||j>N)continue;const o=j*G+i,d=Math.hypot(i*CELL-HALF-p.x,j*CELL-HALF-p.z);H[o]=lerp(H[o],p.y,sstep(48,24,d)*sstep(11,24,RD[o])*sstep(11,24,SDG[o]))}
    const q=at(p.i,0,0,ROADS[p.r]);p.a=Math.atan2(q.x-p.x,q.z-p.z)}}

function buildHeli(){
  const con=lam({color:'#b9bdb9',map:grainTex}),top=tex(512,512,(g,w)=>{g.fillStyle='#5f686b';g.fillRect(0,0,w,w);for(let i=0;i<2600;i++){const v=84+rnd()*40|0;g.fillStyle=`rgba(${v},${v+4},${v+5},.4)`;g.fillRect(rnd()*w,rnd()*w,2,2)}g.strokeStyle='#f5c21b';g.lineWidth=16;g.beginPath();g.arc(256,256,206,0,7);g.stroke();g.strokeStyle='#fffaf0';g.lineWidth=9;g.beginPath();g.arc(256,256,246,0,7);g.stroke();g.fillStyle='#fffaf0';g.fillRect(168,146,44,220);g.fillRect(300,146,44,220);g.fillRect(200,236,112,42)},{an:8}),tm=lam({map:top}),lm=lam({color:'#ffe9b0',emissive:'#ffcf5a',emissiveIntensity:0}),pole=lam({color:'#e9e5d8'}),sock=vlam({side:2});nightMats.push([lm,1.8]);
  HL.sock=[];for(const p of HL.pads){const g=new THREE.Group();g.position.set(p.x,p.y,p.z);g.rotation.y=p.a;add(g,cyl(9,9.4,1.6,40),con,0,-.7,0).receiveShadow=true;const t=new THREE.Mesh(new THREE.CircleGeometry(8.9,48),tm);t.rotation.set(-Math.PI/2,0,Math.PI);t.position.y=.115;t.receiveShadow=true;g.add(t);
    for(let k=0;k<12;k++)add(g,cyl(.11,.14,.2,8),lm,Math.sin(k*.5236+.26)*8.7,.2,Math.cos(k*.5236+.26)*8.7);
    add(g,cyl(.05,.07,5,8),pole,-10.6,2.4,-3);const s=new THREE.Group();s.position.set(-10.6,4.8,-3);g.add(s);const c=[];for(let k=0;k<5;k++)c.push([new THREE.CylinderGeometry(.33-k*.045,.37-k*.045,.42,10,1,true).rotateX(-Math.PI/2),k%2?'#fffaf0':'#e2492f',M4(0,-k*k*.02,.22+k*.42)]);const m=new THREE.Mesh(merge(c),sock);m.castShadow=true;s.add(m);HL.sock.push(s);
    const st=tex(512,128,(x,w,h)=>{x.fillStyle='#1c5fae';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='900 '+(p.n.length>8?46:58)+'px "Zen Maru Gothic","Hiragino Sans",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(p.n,w/2,h/2+4)}),sm=lam({map:st,emissiveMap:st,emissive:'#fff',emissiveIntensity:.05});nightMats.push([sm,.6]);for(const x of[-1.4,1.4])add(g,cyl(.05,.05,2.2,6),pole,x-5,.9,9.8);for(const r of[0,Math.PI]){const b=new THREE.Mesh(new THREE.PlaneGeometry(3.6,.9),sm);b.position.set(-5,1.9,9.8+(r?-.07:.07));b.rotation.y=r;g.add(b)}scene.add(g)}
  // 機体(前が+z)
  const g=HL.g=new THREE.Group(),o=HL.out=new THREE.Group(),I=HL.in=new THREE.Group(),red='#e2492f',wt='#fffaf0',dk='#39474a',sp=(x,y,z)=>new THREE.SphereGeometry(1,22,16).scale(x,y,z),bodyM=new THREE.MeshPhongMaterial({vertexColors:true,shininess:60,specular:'#444'});g.add(o,I);scene.add(g);
  const m=new THREE.Mesh(merge([[sp(.95,.95,1.7),red,M4(0,1.5,.1)],[sp(.965,.62,1.6),wt,M4(0,1.14,.12)],[new THREE.CylinderGeometry(.14,.42,4.2,12).rotateX(-Math.PI/2),red,M4(0,1.8,-3.1)],[new THREE.CylinderGeometry(.2,.26,.5,12).rotateX(-Math.PI/2),wt,M4(0,1.8,-3.9)],[box(.09,1.25,.62),red,M4(0,2.25,-5.2,-.3)],[box(.09,.5,.4),wt,M4(0,1.5,-5.15,.3)],[box(1.7,.07,.42),wt,M4(0,1.85,-4.6)],[sp(.5,.36,.95),red,M4(0,2.38,-.35)],[cyl(.1,.14,.6,10),dk,M4(0,2.8,-.1)],
    ...[-1,1].flatMap(s=>[[new THREE.CylinderGeometry(.055,.055,3.5,8).rotateX(Math.PI/2),dk,M4(s*.95,.06,.1)],[new THREE.CylinderGeometry(.055,.055,.4,8).rotateX(Math.PI/2),dk,M4(s*.95,.16,1.98,-.6)],[cyl(.045,.045,.85,7),dk,M4(s*.76,.42,.9,0,0,s*.5)],[cyl(.045,.045,.85,7),dk,M4(s*.76,.42,-.7,0,0,s*.5)],[box(.03,.05,.22),dk,M4(s*.955,1.32,-.12)]])]),bodyM);m.castShadow=true;o.add(m);
  add(o,new THREE.SphereGeometry(1,22,14,0,6.3,0,1.9).scale(.86,.8,1.05).rotateX(.55),glass,0,1.62,.83);for(const s of[-1,1])add(o,sp(.06,.34,.5),glass,s*.9,1.72,-.15);
  HL.lamp=[['#ff4030',.96,1.3,-.2],['#40ff70',-.96,1.3,-.2],['#ffffff',0,2.95,-5.35]].map(([c,x,y,z])=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:c,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));s.position.set(x,y,z);s.scale.setScalar(.8);o.add(s);return s});
  const blade=lam({color:'#3a4446'}),tip=lam({color:'#f5c21b'}),disc=new THREE.MeshBasicMaterial({color:'#dfe7e8',transparent:true,opacity:0,side:2,depthWrite:false});HL.disc=disc;
  const R=HL.rot=new THREE.Group();R.position.set(0,3.1,-.1);g.add(R);for(let k=0;k<4;k++){const b=new THREE.Group();b.rotation.y=k*Math.PI/2;add(b,box(.26,.035,4.4),blade,0,0,2.3);add(b,box(.265,.04,.35),tip,0,0,4.35);R.add(b)}add(R,cyl(.2,.2,.16,12),blade);
  const D=new THREE.Mesh(new THREE.CircleGeometry(4.6,40),disc);D.rotation.x=-Math.PI/2;D.position.copy(R.position);g.add(D);const T=HL.tr=new THREE.Group();T.position.set(.16,2.35,-5.25);o.add(T);for(let k=0;k<2;k++)add(T,box(.03,1.5,.13),blade,0,0,0,k*Math.PI/2);
  // 操縦席の中
  const ds=lam({color:'#2f3b3c'}),tr=lam({color:'#e9dfc8'});const D2=new THREE.Group();D2.position.set(0,1.2,1.86);D2.rotation.x=.4;I.add(D2);add(D2,box(1.02,.27,.16),ds);add(D2,box(1.1,.03,.24),ds,0,.15,-.03);add(I,box(.2,.8,.2),ds,0,.75,1.9);
  for(const x of[-.375,-.125,.125,.375]){const c=new THREE.Mesh(new THREE.CircleGeometry(.1,24),new THREE.MeshBasicMaterial({color:'#e9dcb8'}));c.position.set(x,-.005,-.083);c.rotation.y=Math.PI;D2.add(c);for(let k=0;k<7;k++){const q=(k-3)*.8,t=new THREE.Mesh(box(.007,.018,.002),ds);t.position.set(x-Math.sin(q)*.085,-.005+Math.cos(q)*.085,-.085);t.rotation.z=q;D2.add(t)}const n=new THREE.Mesh(box(.011,.075,.003).translate(0,.028,0),lam({color:'#e2492f'}));n.position.set(x,-.005,-.088);D2.add(n);(HL.nd=HL.nd||[]).push(n)}
  for(const s of[-1,1]){beam(I,[s*.62,1,1.7],[s*.74,2.35,.75],.03,tr);beam(I,[s*.74,2.35,.75],[s*.8,2.35,-.6],.03,tr);add(I,box(.05,.12,1.8),tr,s*.84,1.05,.6)}beam(I,[-.74,2.35,.75],[.74,2.35,.75],.035,tr);beam(I,[0,1.2,1.85],[0,2.35,.75],.018,tr);I.visible=false;
  parkAt(HL.pads[0])}
function parkAt(p){Object.assign(HL,{x:p.x,z:p.z,y:p.y+.12,h:p.a,v:0,vy:0,yaw:0,land:true,ap:null,pit:0,rol:0,sp:0,gy:p.y})}
function heliPose(dt){const g=HL.g;g.position.set(HL.x,HL.y,HL.z);const t=U.time.value,w=HL.land||RM?0:1;g.rotation.set(HL.pit+Math.sin(t*1.3)*.008*w,HL.h,HL.rol+Math.sin(t*1.7)*.01*w,'YXZ');
  HL.rot.rotation.y+=HL.sp*dt*21;HL.tr.rotation.x+=HL.sp*dt*33;HL.disc.opacity=sstep(.5,1,HL.sp)*.13;const ins=flying()&&S.cam===1;HL.out.visible=!ins;HL.in.visible=ins;const n=HL.sp>.1?Math.max(.12,night)*(t%1.1<.55?1:.25):0;HL.lamp.forEach((s,i)=>s.material.opacity=n*(i<2?.9:t%1.4<.12?1:.1));
  HL.sock.forEach((s,i)=>s.rotation.set(.18+Math.sin(t*2.1+i)*.08,.9+Math.sin(t*.7+i*2)*.35,0));g.visible=Math.hypot(HL.x-cam.position.x,HL.z-cam.position.z)<900}

// ---- 乗り降り ----
const heliD=()=>Math.hypot(HL.x-WK.x,HL.z-WK.z),nearHeli=()=>{const d=heliD();return d<=RIDE&&(d<carD()||carD()>RIDE)};
const sideH=(d,s)=>({x:HL.x+Math.cos(HL.h)*d*s,z:HL.z-Math.sin(HL.h)*d*s});
function heliOn(){const s=((WK.x-HL.x)*Math.cos(HL.h)-(WK.z-HL.z)*Math.sin(HL.h))>0?1:-1;WK.hl=1;WK.st=3;WK.t=0;WK.a={x:WK.x,z:WK.z};WK.b=sideH(1.25,s);WK.dur=Math.max(.35,Math.hypot(WK.b.x-WK.x,WK.b.z-WK.z)/4.2);WK.up=WK.vy=0}
function heliIn(){mixCam();Object.assign(WK,{st:4,hl:0,v:0,up:0});WK.g.visible=false;HL.g.add(spot,spot.target);HL.look=0;look.y=look.p=0;HL.ap=null;HL.tip=0;inp.acc=inp.brk=0;snd.door();hudWalk();toast('「上がる」で飛び立ちます。パッドで進みます')}
function heliOff(){if(!HL.land)return;let p=null;for(const s of[-1,1]){const q=sideH(1.9,s),f=foot(q.x,q.z);if(f.wet<.5&&Math.abs(f.y-HL.y)<1.3){p={...q,...f};break}}if(!p){toast('ここでは降りられません。少し動いて着陸しましょう');return}
  mixCam();setW(p);WK.a={x:lerp(HL.x,p.x,.5),z:lerp(HL.z,p.z,.5)};WK.b={x:p.x,z:p.z};WK.st=1;WK.hl=1;WK.t=0;WK.h=Math.atan2(p.x-HL.x,p.z-HL.z);WK.eh=WK.cy=HL.h;WK.g.visible=true;WK.g.add(spot,spot.target);snd.door();hudWalk();toast('地面におりました')}
// 車や行き先へ移るときは、ヘリを近くのヘリポートにもどす
function heliLeave(){if(WK.st===4||WK.hl){const w=WK.st===4;WK.hl=0;parkAt(padNear(HL.x,HL.z).p);HL.out.visible=true;HL.in.visible=false;if(w){WK.st=2;WK.g.visible=true;WK.g.add(spot,spot.target);hudWalk()}}}
function goPad(p){if(WK.on)heliLeave();const R=ROADS[p.r];WK.on||(S.auto=false);WK.call=1;placeOn(R,R.id?clamp(p.i,3,R.n-4):p.i,1);WK.call=0;if(!WK.on)outNow();if(!WK.on)return;const e=p.a+.75,x=p.x+Math.sin(e)*11,z=p.z+Math.cos(e)*11;WK.idx=nearRoad(x,z).i;setW({x,z,...foot(x,z)});WK.st=2;WK.h=WK.cy=e+Math.PI;WK.g.add(spot,spot.target);parkAt(p);WK.mix=1;camInit=true;hudWalk();toast(p.n+'です。「ヘリにのる」を押しましょう')}

// ---- 飛行 ----
const lvl=f=>f.wet>0?f.y+f.wet:f.y; // 水の上では水面の高さ
function heliIdle(dt){if(!flying()){if(WK.hl&&WK.st===3)HL.sp=lerp(HL.sp,.25,dt);else HL.sp=Math.max(0,HL.sp-dt*.22);const f=F(),n=padNear(f.x,f.z);if(HL.land&&n.d<240&&Math.hypot(HL.x-f.x,HL.z-f.z)>300)parkAt(n.p)}heliPose(dt);snd.heli(HL.sp*clamp(1-Math.hypot(HL.x-cam.position.x,HL.z-cam.position.z)/160,0,1),HL.vy,S.cam===1&&flying())}
function heliFly(dt){const k=inp.key;let sx=inp.sx,sy=inp.sy,up=inp.acc||k[' ']?1:0,dn=inp.brk||k.shift?1:0;if(k.arrowleft||k.a)sx=-1;if(k.arrowright||k.d)sx=1;if(k.arrowup||k.w)sy=1;if(k.arrowdown||k.s)sy=-1;const dz=v=>Math.abs(v)<.15?0:Math.sign(v)*(Math.abs(v)-.15)/.85;sx=dz(sx);sy=dz(sy);
  HL.sp=Math.min(1,HL.sp+dt*.42);const f=foot(HL.x,HL.z,-1),L=lvl(f),deck=f.y;Object.assign(WK,{nr:f.nr,side:f.sd,idx:f.nr.i});HL.gy=L;
  // 降りられる場所か: 水の上と急な坂はだめ
  let hi=L,lo=L;for(const[a,b]of[[2,0],[-2,0],[0,2],[0,-2]]){const q=lvl(foot(HL.x+a,HL.z+b));hi=Math.max(hi,q);lo=Math.min(lo,q)}const wet=f.wet>.35,steep=hi-lo>1.5,ok=!wet&&!steep,floor=ok?Math.max(L,HL.land?L:hi-.4):hi+3,alt=HL.y-floor;HL.alt=HL.y-L;
  if(HL.ap&&(up||dn||sx||sy)){HL.ap=null;toast('自分で操縦します')}
  const n=padNear(HL.x,HL.z);let vt=0,yt=-sx*.95,ct=up*9-dn*7;
  if(HL.ap){const p=HL.ap,d=Math.hypot(p.x-HL.x,p.z-HL.z),e=wrap(Math.atan2(p.x-HL.x,p.z-HL.z)-HL.h),safe=Math.max(L,p.y)+38;if(d>5&&HL.near!==p){yt=clamp(e*1.6,-1,1);vt=Math.abs(e)<.5&&HL.alt>8?Math.min(34,d*.45+1.5):0;ct=clamp((safe-HL.y)*.6,-6,9)}else{HL.near=p;ct=-6;yt=0}}else HL.near=null;
  if(HL.land){vt=0;yt=0;if(sy>.3||up)ct=5;if(!ct||HL.sp<.92)ct=0;if((up||sy>.3)&&HL.sp<.92&&!HL.tip){HL.tip=1;toast('プロペラが回るまで、少し待ちましょう')}if(HL.sp<.92&&HL.ap)ct=0}
  else if(!HL.ap){vt=sy*(sy>0?34:14);if(alt<4&&sy&&!dn)ct=Math.max(ct,4);if(alt<2)vt*=.25}
  // 前の山や木に近づいたら、自動で上がる
  if(!HL.land&&Math.abs(HL.v)>3){let m=L;for(const s of[1,2.2,3.6]){const x=HL.x+Math.sin(HL.h)*HL.v*s,z=HL.z+Math.cos(HL.h)*HL.v*s;m=Math.max(m,lvl(foot(x,z,-1)))}const need=m+(HL.near?0:Math.min(16,Math.abs(HL.v)*.6));if(HL.y<need)ct=Math.max(ct,Math.min(14,(need-HL.y)*.9+1))}
  if(HL.y>560||HL.alt>330)ct=Math.min(ct,0);
  if(ct<0){ct=Math.max(ct,-(.9+Math.max(0,alt)*.55));if(!HL.land&&!sx&&!sy&&n.d<14&&HL.alt<45){const q=1-Math.exp(-dt*1.1);HL.x=lerp(HL.x,n.p.x,q);HL.z=lerp(HL.z,n.p.z,q)}
    if(!ok&&alt<.6&&(HL.warn-=dt)<=0){HL.warn=6;toast(wet?'水の上には降りられません':'坂が急で降りられません。平らな場所をさがしましょう')}}
  HL.v=lerp(HL.v,vt,1-Math.exp(-dt*(Math.abs(vt)<Math.abs(HL.v)?1.3:.8)));HL.vy=lerp(HL.vy,ct,1-Math.exp(-dt*2.4));HL.yaw=lerp(HL.yaw,yt,1-Math.exp(-dt*3));if(HL.land&&HL.vy<=.05){HL.v=HL.yaw=0;if(!ct)HL.vy=0}
  HL.h=wrap(HL.h+HL.yaw*dt);let nx=HL.x+Math.sin(HL.h)*HL.v*dt,nz=HL.z+Math.cos(HL.h)*HL.v*dt;const r=Math.hypot(nx,nz);if(r>2300){nx*=2300/r;nz*=2300/r;HL.v*=.97;if(!HL.said){HL.said=1;toast('島から離れすぎました。向きを変えましょう')}}else if(r<2100)HL.said=0;HL.x=nx;HL.z=nz;HL.y+=HL.vy*dt;
  if(HL.land){if(HL.vy>.3)HL.land=false;else HL.y=Math.max(L,deck)}else if(HL.y<floor-.6)HL.y=Math.min(floor,HL.y+18*dt+Math.max(0,-HL.vy*dt));else if(HL.y<=floor+.03){HL.y=floor;if(ok&&ct<=0){HL.land=true;HL.vy=HL.v=0;HL.ap=HL.near=null;snd.step(3);const pn=n.d<9;toast(pn?n.p.n+'に着陸しました':'着陸しました');if(pn)snd.good()}else HL.vy=Math.max(0,HL.vy)}
  const q=1-Math.exp(-dt*2.6);HL.pit=lerp(HL.pit,HL.land?0:clamp(HL.v/34*.13+(vt-HL.v)*.008,-.2,.3),q);HL.rol=lerp(HL.rol,HL.land?0:clamp(-HL.yaw*(.1+Math.abs(HL.v)*.007),-.34,.34),q);
  Object.assign(WK,{x:HL.x,z:HL.z,y:HL.y,gy:HL.y,h:HL.h,v:HL.v,wet:0});
  spot.position.set(0,.7,1.6);spot.target.position.set(0,-14,16);spot.distance=130;spot.angle=.5;spot.intensity=night>.3?140*night:0;
  HL.nd.forEach((m,i)=>m.rotation.z=[HL.v/34*2.4-1.2,HL.alt/300*4.8-2.4,-HL.vy*.15,-HL.rol*2][i]);
  if(fr%6===0){const b=$('bRide');b.textContent=HL.land?'ヘリをおりる':HL.ap?'自動で飛行中':'ヘリポートへ';b.dataset.d=HL.land?'':HL.ap?`${HL.ap.n}まで ${km(Math.hypot(HL.ap.x-HL.x,HL.ap.z-HL.z))}`:'自動で着陸';$('flyI').textContent=`高さ ${Math.max(0,Math.round(HL.alt))}m　${Math.round(Math.abs(HL.v)*3.6)}km/h`}}
function heliBtn(){if(HL.land){heliOff();return}if(HL.ap)return;HL.ap=padNear(HL.x,HL.z).p;HL.near=null;toast(HL.ap.n+'へ自動で向かいます')}
function heliCam(dt,HL=HL0,V=HL0.view){const asp=innerWidth/innerHeight;HL.look=wrap(HL.look+look.y);look.y=0;if(look.t>0)look.t-=dt;else if(Math.abs(HL.v)>3){const e=Math.exp(-dt*1.2);HL.look*=e;look.p*=e}look.p=clamp(look.p,-.6,1.1);if(camInit)HL.ch=HL.h;HL.ch=wrap((HL.ch??HL.h)+wrap(HL.h-(HL.ch??HL.h))*(1-Math.exp(-dt*2.4)));cam.up.set(0,1,0);
  if(S.cam===1){cam.near=.15;cam.fov=asp<1?84:68;HL.g.updateWorldMatrix(true,false);tv.set(V[0],V[1],V[2]);HL.g.localToWorld(tv);cam.position.copy(tv);const p=-.1-look.p;tw.set(V[0]+Math.sin(HL.look)*Math.cos(p),V[1]+Math.sin(p),V[2]+Math.cos(HL.look)*Math.cos(p));HL.g.localToWorld(tw);cam.lookAt(tw)}
  else{const far=S.cam===2;cam.near=.6;cam.fov=asp<1?70:58;const h=HL.ch+HL.look,D=(far?V[4]:V[3])+Math.abs(HL.v)*.07,p=clamp((far?.36:.24)+look.p,-.1,1.35);tv.set(HL.x-Math.sin(h)*Math.cos(p)*D,HL.y+2+Math.sin(p)*D,HL.z-Math.cos(h)*Math.cos(p)*D);tv.y=Math.max(tv.y,lvl(foot(tv.x,tv.z,-1))+.8);cp.copy(tv);cam.position.copy(tv);const a=Math.max(0,Math.cos(HL.look))*4;cam.lookAt(HL.x+Math.sin(HL.h)*a,HL.y+1.7,HL.z+Math.cos(HL.h)*a)}
  cam.setViewOffset(innerWidth,innerHeight,0,innerHeight*(S.cam===1?0:.05),innerWidth,innerHeight)}
