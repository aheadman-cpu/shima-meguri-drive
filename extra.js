'use strict';
// ===== 追加の見どころ・動物・季節の飾り・花火・虹・車種 =====
const EXCL=[],SPOTS=[],X={beasts:[],koi:[],fw:[],swan:[],dol:[],fwT:2,fwForce:0,rbT:0,rb:0,near:-1,wfall:null};
function sites(){ // 木を植えない場所。地形ができた後、木を植える前に呼ぶ
  const f=mix(9,10,.35),c=ZONES[2][0]+45,r=ZONES[6][0]+26;
  X.f=at(f,46);X.c=at(c,98);X.r=at(r,42);X.fi=f;X.ci=c;X.ri=r;X.wi=mix(1,2,.45)-6;busSites();stampSites();
  SPOTS.push({n:'しぶきの滝',i:f,s:1,go:f-13},{n:'白壁のお城',i:c,s:1,go:c-24},{n:'岬の牧場',i:r,s:1,go:r-12},{n:'観覧車',i:mix(1,2,.45),s:1,go:mix(1,2,.45)-22});
  const e=(q,R)=>EXCL.push([q.x,q.z,R*R]);e(at(f,26),24);e(at(f,44),30);e(X.c,34);e(at(c,70),18);e(X.r,48);e(at(r-14,30),30);e(at(r+14,30),30);airSites();heliSites();for(const p of HL.pads)e(p,22);railSites()}
const face=q=>Math.atan2(q.tz,-q.tx); // 道路の方を向く(進行方向の右側に置くもの)
function build2(){
  // しぶきの滝
  {const q=X.f,y=Math.min(ground(q.x,q.z),ground(at(X.fi,30).x,at(X.fi,30).z)),g=new THREE.Group();g.position.set(q.x,y,q.z);g.rotation.y=face(q);
   const b=new THREE.BoxGeometry(62,34,22,22,12,7),p=b.attributes.position,col=[];b.translate(0,11,0);
   for(let i=0;i<p.count;i++){let a=p.getX(i),h=p.getY(i),z=p.getZ(i);const t=clamp(h/28,0,1),w=Math.abs(a)>6?1:.25;a*=1-.3*t*t;const n=noise(a*.16+9,h*.21+z*.1)*3.4+noise(a*.5,h*.5+z*.3)*1.1;z=z*(1-.12*t)+(z>-8?n*w:0);h+=noise(a*.13,z*.2+4)*3.2*t-sstep(14,31,Math.abs(a))*13*t-(Math.abs(a)<4?1.6*t:0);p.setXYZ(i,a,h,z)}
   const m=b.toNonIndexed();m.computeVertexNormals();for(let i=0;i<m.attributes.position.count;i++){const up=m.attributes.normal.getY(i),n=hash(i/3|0,5);tmpC.set(up>.62?'#6d9c4e':'#b3ab9c').multiplyScalar(.82+n*.3);col.push(tmpC.r,tmpC.g,tmpC.b)}m.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
   const rk=new THREE.Mesh(m,vlam());rk.castShadow=rk.receiveShadow=true;g.add(rk);
   X.wT=tex(128,256,(c,w,h)=>{c.fillStyle='rgba(190,226,238,.72)';c.fillRect(0,0,w,h);for(let i=0;i<260;i++){c.fillStyle=`rgba(255,255,255,${.15+rnd()*.5})`;const l=20+rnd()*90,yy=rnd()*h,xx=rnd()*w;c.fillRect(xx,yy,1+rnd()*3,l);c.fillRect(xx,yy-h,1+rnd()*3,l)}},{rep:1});
   X.wM=new THREE.MeshBasicMaterial({map:X.wT,transparent:true,side:2});const wg=new THREE.PlaneGeometry(8,29,4,10),wp=wg.attributes.position;for(let i=0;i<wp.count;i++){const v=(wp.getY(i)+14.5)/29;wp.setX(i,wp.getX(i)*(1.15-.35*v));wp.setZ(i,(1-v)*1.8-(v>.95?3:0))}
   const wf=new THREE.Mesh(wg,X.wM);wf.position.set(0,12.2,12.4);g.add(wf);
   X.pM=lam({color:'#7fc3cf'});const pool=new THREE.Mesh(new THREE.CircleGeometry(10,28),X.pM);pool.rotation.x=-Math.PI/2;pool.position.set(0,.55,17);pool.scale.y=.75;g.add(pool);
   const st=[];for(let k=0;k<22;k++){const a=k*.2856;st.push([new THREE.DodecahedronGeometry(1+rnd()*.9,0),k%3?'#8d887d':'#a29c8f',M4(Math.cos(a)*10.3,.35,17+Math.sin(a)*7.8,rnd()*3,rnd()*3)])}const sm=new THREE.Mesh(merge(st),vlam());sm.castShadow=true;g.add(sm);
   X.mist=[];for(let k=0;k<7;k++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,opacity:.4,depthWrite:false}));s.position.set((k-3)*1.7,1.5,14.6);g.add(s);X.mist.push(s)}
   scene.add(g)}
  // 白壁のお城
  {const q=X.c,g=new THREE.Group();let y=-9;for(const[a,b]of[[0,0],[14,14],[-14,14],[14,-14],[-14,-14]])y=Math.max(y,ground(q.x+a,q.z+b));g.position.set(q.x,y,q.z);g.rotation.y=face(q)+.25;
   const hip=(w,h,t=.5)=>new THREE.CylinderGeometry(w*t*.7071,w*.7071,h,4,1).rotateY(Math.PI/4),L=[],R='#43535d',Wt='#fbf8ee';
   L.push([new THREE.CylinderGeometry(15,21,17,4,1).rotateY(Math.PI/4),'#9b968b',M4(0,.5,0)]);
   let h=9;[[17,4.6],[13,4],[9.6,3.7],[6.8,3.5]].forEach(([w,t],k)=>{L.push([box(w,t,w*.86),Wt,M4(0,h+t/2,0)],[box(w+.1,.7,w*.86+.1),'#6b5b4c',M4(0,h+.35,0)]);for(let i=-2;i<=2;i++)for(const s of[-1,1])L.push([box(w*.085,t*.32,.2),'#39454b',M4(i*w*.18,h+t*.55,s*w*.43)],[box(.2,t*.32,w*.08),'#39454b',M4(s*w*.5,h+t*.55,i*w*.15)]);
     h+=t;const top=k===3;L.push([hip(w+4.4,top?3.4:2.2,top?.22:.62),R,M4(0,h+(top?1.7:1.1),0,0,0,0,1,1,.9)]);if(k<2)for(const s of[-1,1])L.push([new THREE.CylinderGeometry(.01,3,2.6,4,1).rotateY(Math.PI/4),R,M4(0,h+1.9,s*w*.4,0,0,0,1.2,1,.8)]);h+=top?3.2:1.5});
   for(const s of[-1,1])L.push([new THREE.ConeGeometry(.35,1.7,6),'#e6bd4a',M4(s*1.1,h+.5,0,0,0,-s*.35)]);
   const cm=vlam({emissive:'#ffc27a',emissiveIntensity:0});nightMats.push([cm,.3]);const m=new THREE.Mesh(merge(L),cm);m.castShadow=true;g.add(m);scene.add(g)}
  // 岬の牧場
  {const q=X.r,fence=[],yy=(x,z)=>ground(x,z);
   const pt=at(X.ri,64),bn=new THREE.Mesh(merge([[box(12,6,9),'#c4452f',M4(0,2.5,0)],[new THREE.CylinderGeometry(.01,6.2,3.6,4,1).rotateY(Math.PI/4),'#6b4238',M4(0,7.2,0,0,0,0,1.55,1,1.2)],[box(3.4,3.8,.2),'#fff6e6',M4(0,1.9,4.55)],[box(.3,4.8,.25),'#c4452f',M4(0,1.9,4.6,0,0,.75)],[box(.3,4.8,.25),'#c4452f',M4(0,1.9,4.6,0,0,-.75)],[cyl(2,2,10,14),'#dfe3e0',M4(9.5,4.4,-1)],[new THREE.SphereGeometry(2,14,8,0,6.3,0,1.6),'#9fb3b6',M4(9.5,9.4,-1)]]),vlam());
   bn.position.set(pt.x,yy(pt.x,pt.z),pt.z);bn.rotation.y=face(pt)-.3;bn.castShadow=true;scene.add(bn);
   for(let i=X.ri-13;i<=X.ri+13;i++){const p=at(i,12.5);fence.push({x:p.x,y:yy(p.x,p.z),z:p.z,ry:Math.atan2(p.tx,p.tz)})}
   inst(merge([[box(.14,1.5,.14),'#f7f1e2',M4(0,.6,0)],[box(.07,.13,4.2),'#f7f1e2',M4(0,.55,2)],[box(.07,.13,4.2),'#f7f1e2',M4(0,1.05,2)]]),vlam(),fence,{cast:true,far:500});
   const legs=(c,x,z,h)=>[-1,1].flatMap(a=>[-1,1].map(b=>[cyl(.07,.06,h,5),c,M4(a*x,h/2,b*z)]));
   const sheep=merge([[blob(.62,0,1,0,.2),'#fbf6ea',M4(0,0,0,0,0,0,.85,1,1.25)],[blob(.27,0,1.25,.92,.05),'#4a423e'],[blob(.24,0,1.46,.82,.2),'#fbf6ea'],...legs('#4a423e',.26,.4,.6)]);
   const cow=merge([[box(.95,.95,2),'#fbf8f0',M4(0,1.35,0)],[box(.98,.55,.7),'#2c2a2a',M4(0,1.58,.35)],[box(.97,.6,.5),'#2c2a2a',M4(.02,1.3,-.7)],[box(.5,.55,.75),'#fbf8f0',M4(0,1.75,1.3)],[box(.52,.3,.4),'#2c2a2a',M4(0,1.9,1.18)],[box(.44,.26,.2),'#eeb0a2',M4(0,1.57,1.72)],[box(.9,.1,.16),'#2c2a2a',M4(0,1.96,1.08)],...legs('#fbf8f0',.34,.78,.9)]);
   const deer=merge([[blob(.5,0,1.25,0,.06),'#a8713f',M4(0,0,0,0,0,0,.72,1,1.5)],[cyl(.12,.2,.85,7),'#a8713f',M4(0,1.72,.72,.5)],[blob(.2,0,2.12,1.02,.04),'#a8713f',M4(0,0,0,0,0,0,.8,1,1)],[box(.14,.13,.26),'#7d5230',M4(0,2,1.24)],[blob(.14,0,1.4,-.74,.05),'#fff'],...[-1,1].flatMap(s=>[[box(.05,.6,.05),'#d9c7a0',M4(s*.17,2.55,.92,-.2,0,-s*.35)],[box(.04,.32,.04),'#d9c7a0',M4(s*.26,2.66,1.03,.7,0,-s*.2)]]),...legs('#8f5f35',.2,.48,1)]);
   const bm=vlam();const put=(geo,i,l,k)=>{const p=at(i,l),m=new THREE.Mesh(geo,bm);m.castShadow=true;scene.add(m);X.beasts.push({m,x:p.x,z:p.z,h:rnd()*6.3,p:rnd()*9,k,cx:p.x,cz:p.z})};
   for(let k=0;k<11;k++)put(sheep,X.ri-11+rnd()*22,16+rnd()*26,0);for(let k=0;k<6;k++)put(cow,X.ri-10+rnd()*20,18+rnd()*28,0);
   for(let k=0;k<4;k++)put(deer,X.fi-5+k*2.7,11+rnd()*4,1);for(let k=0;k<5;k++)put(deer,mix(8,9,.25)+k*3+rnd()*2,10.5+rnd()*5,1)}
  // スワンボート
  {const c='#fdfdfa',m=merge([[blob(1.5,0,.55,0,.02),c,M4(0,0,0,0,0,0,1,.75,1.7)],[box(1.9,.12,2.2),'#e2492f',M4(0,2.1,-.3)],...[-1,1].flatMap(s=>[-1.2,.7].map(z=>[cyl(.05,.05,1.3,5),'#e2492f',M4(s*.85,1.5,z)])),[cyl(.2,.32,1.5,8),c,M4(0,1.6,2.05,.32)],[cyl(.17,.2,1.1,8),c,M4(0,2.75,2.12,-.25)],[blob(.33,0,3.3,2.15,.02),c],[new THREE.ConeGeometry(.15,.5,7),'#f3a11e',M4(0,3.24,2.62,Math.PI/2)]]);
   for(let k=0;k<5;k++){const s=new THREE.Mesh(m,vlam());s.castShadow=true;scene.add(s);X.swan.push({s,r:55+k*24,a:k*1.9,v:(k%2?1:-1)*(.02+.004*k)})}}
  // イルカ
  {const c='#4f7896',g=merge([[blob(.55,0,0,0,.02),c,M4(0,0,0,0,0,0,.8,.95,2.7)],[cyl(.06,.17,.6,7),c,M4(0,-.06,1.6,Math.PI/2)],[new THREE.ConeGeometry(.26,.7,4),c,M4(0,.62,-.15,-.5,0,0,.3,1,1)],[box(1.15,.07,.4),c,M4(0,0,-1.6)],[blob(.44,0,-.12,.25,.02),'#d8e6ea',M4(0,-.05,0,0,0,0,.8,.95,2.3)]]);
   for(let k=0;k<4;k++){const m=new THREE.Mesh(g,vlam());m.visible=false;scene.add(m);X.dol.push({m,t:-k*.45})}}
  // フェリー
  {const wm=lam({color:'#6f8f9a',emissive:'#ffd58a',emissiveIntensity:0});nightMats.push([wm,1.3]);const g=X.ferry=new THREE.Group(),L=[[box(13,6,58),'#fbfbf6',M4(0,2.5,-3)],[new THREE.CylinderGeometry(6.5,6.5,6,3,1).rotateY(Math.PI/2),'#fbfbf6',M4(0,2.5,26,0,-Math.PI/2,0,1.6,1,1)],[box(13.2,1.8,58),'#1f5f8f',M4(0,.6,-3)],[box(11,4,44),'#fff',M4(0,7.5,-5)],[box(9,3.4,24),'#fff',M4(0,11.2,2)],[cyl(1.7,2,5,12),'#e2492f',M4(0,14.5,-10)],[cyl(1.75,1.75,1,12),'#23292b',M4(0,17,-10)]];
   g.add(new THREE.Mesh(merge(L),vlam()));const w=[];for(let i=0;i<13;i++)w.push([box(11.1,1.1,1.7),'#fff',M4(0,8,-24+i*3.1)]);w.push([box(9.1,1.2,21),'#fff',M4(0,11.6,2)]);g.add(new THREE.Mesh(merge(w),wm));scene.add(g)}
  // 提灯(集落)
  {const lt=[],po=[],ln=[],lm=lam({color:'#ea4b32',emissive:'#ff7a3c',emissiveIntensity:0});nightMats.push([lm,1.25]);const z0=ZONES[2][0]+4,z1=ZONES[3][0]-4;
   for(let i=z0;i<z1;i+=8){const a=at(i,-6.3,-.4),b=at(i,6.1,-.4);for(const p of[a,b])po.push({x:p.x,y:p.y,z:p.z});for(let k=0;k<8;k++){const u=k/8,v=(k+1)/8,Y=t=>5.7-3*t*(1-t);ln.push(lerp(a.x,b.x,u),lerp(a.y,b.y,u)+Y(u),lerp(a.z,b.z,u),lerp(a.x,b.x,v),lerp(a.y,b.y,v)+Y(v),lerp(a.z,b.z,v));if(k)lt.push({x:lerp(a.x,b.x,u),y:lerp(a.y,b.y,u)+Y(u)-.34,z:lerp(a.z,b.z,u),ry:0})}}
   inst(cyl(.06,.08,5.8,6).translate(0,2.9,0),lam({color:'#5b4636'}),po,{far:700});inst(new THREE.SphereGeometry(.27,9,7).scale(1,1.2,1),lm,lt,{far:700});
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(ln,3));scene.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#3a3330'})))}
  // 鯉のぼり(春)と雪だるま(冬)
  {const kg=c=>{const b=new THREE.CylinderGeometry(.42,.2,3.6,9,6,true).rotateX(Math.PI/2).translate(0,0,-1.8);return merge([[b,c],[new THREE.SphereGeometry(.13,6,5),'#fff',M4(.38,.12,-.45)],[new THREE.SphereGeometry(.13,6,5),'#fff',M4(-.38,.12,-.45)],[box(.05,1,.7),c,M4(0,0,-3.8)]])},ks=[kg('#2d3440'),kg('#d8402c'),kg('#2f79c2')],km=vlam({side:2});
   for(let i=ZONES[1][0]+14;i<ZONES[3][0]-6;i+=23){const p=at(i,-13);if(sideDist(p.x,p.z)<12)continue;const y=ground(p.x,p.z),g=new THREE.Group();g.position.set(p.x,y,p.z);const pl=new THREE.Mesh(cyl(.09,.12,11,7),lam({color:'#e9e2cf'}));pl.position.y=5.5;const bl=new THREE.Mesh(new THREE.SphereGeometry(.3,8,6),lam({color:'#e6bd4a'}));bl.position.y=11.1;g.add(pl,bl);const f=ks.map((k,j)=>{const m=new THREE.Mesh(k,km);m.position.y=10-j*1.35;m.scale.setScalar(1.15-j*.17);m.castShadow=true;g.add(m);return m});scene.add(g);X.koi.push({g,f,p:rnd()*6})}
   const sn=[];for(let i=ZONES[2][0]+8;i<A[10];i+=21){const p=at(i,-6.6-rnd());if(p.br||BUS.stops.some(s=>Math.abs(s.i-i)<4))continue;sn.push({x:p.x,y:ground(p.x,p.z)-.1,z:p.z,ry:Math.atan2(-p.tx,-p.tz)+.5,s:.8+rnd()*.5})}
   X.snowmen=inst(merge([[new THREE.SphereGeometry(.7,12,9),'#fbfdff',M4(0,.6,0)],[new THREE.SphereGeometry(.48,12,9),'#fbfdff',M4(0,1.55,0)],[cyl(.3,.36,.42,10),'#d8402c',M4(0,2.08,0)],[new THREE.ConeGeometry(.07,.36,6),'#f08a24',M4(0,1.55,.58,Math.PI/2)],[new THREE.SphereGeometry(.06,6,5),'#222',M4(.17,1.7,.42)],[new THREE.SphereGeometry(.06,6,5),'#222',M4(-.17,1.7,.42)],[cyl(.5,.5,.16,12),'#2f79c2',M4(0,1.16,0)]]),vlam(),sn,{cast:true,far:420})}
  // ほたる(夏の夜)
  {const p=[];for(const[a,b]of[[ZONES[1][0],ZONES[2][0]],[ZONES[3][0],ZONES[4][0]]])for(let i=0;i<420;i++){const q=at(a+rnd()*(b-a),(rnd()<.5?-1:1)*(6+rnd()*19)),y=Math.max(ground(q.x,q.z),Math.hypot(q.x-LAKE.x,q.z-LAKE.z)<LAKE.r+30?LAKE.y:0);p.push(q.x,y+.7+rnd()*2,q.z)}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));X.bugM=new THREE.ShaderMaterial({uniforms:{time:U.time},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'uniform float time;varying float a;void main(){vec3 p=position;float k=position.x*3.1+position.z;p+=vec3(sin(time*.6+k),sin(time*.9+k*2.)*.5,cos(time*.5+k))*.9;a=pow(.5+.5*sin(time*1.6+k*5.),3.);vec4 v=viewMatrix*vec4(p,1.);a*=smoothstep(170.,60.,-v.z);gl_PointSize=clamp(230./-v.z,3.,26.);gl_Position=projectionMatrix*v;}',fragmentShader:'varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.75,1.,.3)*a*smoothstep(.5,.0,r),1.);}'});X.bugs=new THREE.Points(g,X.bugM);X.bugs.frustumCulled=false;X.bugs.visible=false;scene.add(X.bugs)}
  // 花火
  {const n=190,d=[],r=[];for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,a=i*2.39996,s=Math.sqrt(1-y*y);d.push(s*Math.cos(a),y,s*Math.sin(a));r.push(Math.random())}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(d,3));g.setAttribute('r',new THREE.Float32BufferAttribute(r,1));
   for(let k=0;k<7;k++){const m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{t:{value:0},R:{value:50},c1:{value:C('#fff')},c2:{value:C('#fff')}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'attribute float r;uniform float t,R;varying float a;varying float q;void main(){float e=1.-exp(-t*2.3);vec3 p=t<0.?vec3(0.,t*(95.+r*9.),0.):position*R*e*(r>.72?.55:1.)-vec3(0.,t*t*5.,0.);q=r>.72?1.:0.;a=t<0.?(r<.12?.5:0.):smoothstep(2.7,.9,t+r*.5)*(t>1.3?.6+.4*sin(t*30.+r*90.):1.);vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp((t<0.?1200.:2600.)/-v.z,2.,16.);gl_Position=projectionMatrix*v;}',fragmentShader:'uniform vec3 c1,c2;varying float a,q;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4((mix(c1,c2,q)+smoothstep(.2,.0,r)*.6)*a*smoothstep(.5,.05,r),1.);}'}));m.frustumCulled=false;m.visible=false;scene.add(m);X.fw.push({m,t:9})}}
  // 虹
  X.rbM=new THREE.ShaderMaterial({uniforms:{o:{value:0}},transparent:true,depthWrite:false,side:2,blending:THREE.AdditiveBlending,vertexShader:'varying float r;void main(){r=length(position.xy);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float r;uniform float o;void main(){float x=(r-.9)/.1;vec3 c=clamp(vec3(abs(x*5.-1.2-3.8)*-1.+2.2,1.5-abs(x*5.-2.6),1.6-abs(x*5.-1.1)),0.,1.);c.r+=.45*smoothstep(.22,.0,x);gl_FragColor=vec4(c*o*smoothstep(0.,.14,x)*smoothstep(1.,.86,x),1.);}'});
  X.rain=new THREE.Mesh(new THREE.RingGeometry(.9,1,90,1),X.rbM);X.rain.frustumCulled=false;X.rain.visible=false;scene.add(X.rain);
  buildNet();buildCars();buildBus();buildStops();buildTaxi();buildPlay();buildWalk();buildHeli();buildRail();buildAir();
}
function seasonX(s){X.koi.forEach(k=>k.on=s===0);X.snowmen.forEach(q=>q.off=s!==3)}
const FWC=['#ff5a48','#ffc13d','#58d1ff','#7dff8a','#ff86c8','#c79bff','#fff1c0'];
function launch(){const S=F();const f=X.fw.find(f=>f.t>3);if(!f)return;const z=zoneNow,lake=z===3,q=at(S.idx+18+Math.random()*50,0);
  if(lake)f.m.position.set(LAKE.x+(Math.random()-.5)*180,LAKE.y+75+Math.random()*50,LAKE.z+(Math.random()-.5)*180);else{const sd=Math.sin(S.h)*q.tx+Math.cos(S.h)*q.tz>0?1:-1,p=at(S.idx+sd*(75+Math.random()*55),-(85+Math.random()*140));f.m.position.set(p.x,p.y+58+Math.random()*42,p.z)}
  f.t=-.9;f.b=0;const u=f.m.material.uniforms;u.R.value=46+Math.random()*32;u.c1.value.set(FWC[Math.random()*7|0]);u.c2.value.set(FWC[Math.random()*7|0]);f.m.visible=true}
let swing=0,swV=0;
function tickX(dt){const t=U.time.value,cx=cam.position.x,cz=cam.position.z;
  X.wT.offset.y=(t*.85)%1;X.wM.color.setScalar(lerp(1,.24,night)*lerp(1,.8,sstep(.35,1,cover)));X.mist.forEach((s,k)=>{const u=(t*.35+k*.143)%1;s.position.y=.8+u*4.5;s.scale.setScalar(3+u*5);s.material.opacity=.42*(1-u)*Math.sin(u*3.1)*lerp(1,.25,night)});
  for(const b of X.beasts){const D=Math.hypot(b.x-cx,b.z-cz);b.m.visible=D<480;if(D>260)continue;const w=Math.sin(t*.22+b.p)>.35&&!b.k;if(w){b.h+=Math.sin(t*.4+b.p*3)*dt*.5;if(Math.hypot(b.x-b.cx,b.z-b.cz)>7)b.h=Math.atan2(b.cx-b.x,b.cz-b.z);b.x+=Math.sin(b.h)*dt*.5;b.z+=Math.cos(b.h)*dt*.5}b.m.position.set(b.x,ground(b.x,b.z)-.04+(w?Math.abs(Math.sin(t*5+b.p))*.05:0),b.z);b.m.rotation.set(!w&&!b.k?Math.max(0,Math.sin(t*.5+b.p))*.13:0,b.h+(b.k?Math.sin(t*.35+b.p)*.4:0),0)}
  for(const s of X.swan){const a=s.a+t*s.v;s.s.position.set(LAKE.x+Math.cos(a)*s.r,LAKE.y-.12+Math.sin(t*1.3+s.a)*.05,LAKE.z+Math.sin(a)*s.r);s.s.rotation.set(0,-a+(s.v>0?0:Math.PI),Math.sin(t+s.a)*.03)}
  const fa=1+Math.sin(t*.0035)*.5,fd=Math.cos(t*.0035)>0?1:-1;X.ferry.position.set(Math.cos(fa)*1760,-.4+Math.sin(t*.8)*.25,Math.sin(fa)*1760);X.ferry.rotation.y=Math.atan2(-Math.sin(fa)*fd,Math.cos(fa)*fd);
  const sea=zoneNow===0||zoneNow>=6;for(const d of X.dol){d.t+=dt;if(d.t>7||!d.q&&d.t>0){d.t=0;const S=F(),p=at(S.idx+(Math.sin(S.h)*road.s[S.idx].tx+Math.cos(S.h)*road.s[S.idx].tz>0?1:-1)*(24+Math.random()*22),-(105+Math.random()*50));d.q=sea&&ground(p.x,p.z)<-1.6?p:null;if(!d.q)d.t=5}
    const u=d.t/1.5;d.m.visible=!!d.q&&u>0&&u<1;if(d.m.visible){const l=u*10-5;d.m.scale.setScalar(1.7);d.m.position.set(d.q.x+d.q.tx*l,-1.4+Math.sin(u*Math.PI)*4.6,d.q.z+d.q.tz*l);d.m.rotation.set(-Math.cos(u*Math.PI)*.95,Math.atan2(d.q.tx,d.q.tz),0,'YXZ')}}
  for(const k of X.koi){const g=k.g.position;k.g.visible=!!k.on&&Math.hypot(g.x-cx,g.z-cz)<700;if(k.g.visible)k.f.forEach((m,j)=>{m.rotation.set(.12+Math.sin(t*2.3+k.p+j)*.13,.9+Math.sin(t*1.1+k.p+j*.7)*.28,Math.sin(t*3+j)*.08)})}
  X.bugs.visible=S.season===1&&night>.5&&W<.2;
  // 花火: 晴れた夜の海辺と湖。ボタンで上げたときはどこでも
  X.fwForce=Math.max(0,X.fwForce-dt);const show=S.started&&(X.fwForce>0||night>.75&&W<.05&&S.weather===0&&(sea||zoneNow===3));if(show&&(X.fwT-=dt)<0){launch();if(Math.random()<.35)launch();X.fwT=(X.fwForce>0?.5:1.4)+Math.random()*(X.fwForce>0?.9:3.2)}
  for(const f of X.fw){if(f.t>3)continue;f.t+=dt;f.m.material.uniforms.t.value=f.t;if(!f.b&&f.t>.5){f.b=1;snd.boom(clamp(260/f.m.position.distanceTo(cam.position),.25,1))}if(f.t>3)f.m.visible=false}
  // 虹: 雨上がりの昼間、太陽と反対の空
  X.rbT=Math.max(0,X.rbT-dt);X.rb=lerp(X.rb,X.rbT>0&&night<.25&&W<.4?1:0,1-Math.exp(-dt*.6));X.rain.visible=X.rb>.01;if(X.rain.visible){X.rbM.uniforms.o.value=X.rb*.42;const a=X.rbA??Math.atan2(-sunD.x,-sunD.z);X.rain.position.set(cx+Math.sin(a)*3400,cam.position.y-520,cz+Math.cos(a)*3400);X.rain.rotation.y=a+Math.PI;X.rain.scale.setScalar(1750)}
  // 見どころのお知らせ
  let n=-1;if(!NET.cur&&!WK.on)SPOTS.forEach((s,k)=>{const d=Math.abs(((S.idx-s.i+road.n*1.5)%road.n)-road.n/2);if(d<26)n=k});if(n!==X.near){X.near=n;if(n>=0&&S.started&&!busy()&&ST.go<0){const q=road.s[S.idx];toast((Math.sin(S.h)*q.tx+Math.cos(S.h)*q.tz>0?'右手に':'左手に')+SPOTS[n].n+'が見えてきます')}}
  X.fall=clamp(1-Math.hypot(F().x-X.f.x,F().z-X.f.z)/190,0,1)**2;
  // ミラーの下で揺れるお守り
  swV+=(-swing*42-swV*1.6+clamp((S.yaw||0)*S.v*.9,-9,9))*dt;swing=clamp(swing+swV*dt,-.9,.9);if(X.charm)X.charm.rotation.set(clamp((S.acc||0)*.035,-.35,.35),0,swing)}

// ===== 車種 =====
const CARS=['レトロカー','オープンカー','ワゴン','軽トラ','バス','タクシー'];
function buildCars(){
  const wood=lam({color:'#b57a43'}),leather=lam({color:'#a5552f'}),lead=lam({color:'#ece5d3'});
  const cab=(g,zr0,zr1,roof=cream)=>{const B=.68,T=.56,a=.95,b=1.43,v=[[-B,a,.9],[B,a,.9],[B,a,zr0],[-B,a,zr0],[-T,b,.36],[T,b,.36],[T,b,zr1],[-T,b,zr1]],q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute([[0,1,5],[0,5,4],[1,2,6],[1,6,5],[2,3,7],[2,7,6],[3,0,4],[3,4,7]].flat().flatMap(i=>v[i]),3));q.computeVertexNormals();add(g,q,glass);
    const e=zr1-.05,s=new THREE.Shape();s.moveTo(e,0);s.lineTo(.38,0);s.quadraticCurveTo(.3,.1,0.1,.11);s.lineTo(e+.12,.11);s.quadraticCurveTo(e,.1,e,0);add(g,new THREE.ExtrudeGeometry(s,{depth:1.06,bevelThickness:.05,bevelSize:.03,bevelSegments:3}).translate(0,0,-.53).rotateY(-Math.PI/2),roof,0,1.42,0);
    for(const x of[-1,1]){beam(g,[x*B,a,.9],[x*T,b,.36],.05,roof);beam(g,[x*B,a,zr0],[x*T,b,zr1],.09,roof)}};
  // オープンカー
  {const g=kinds[1],q=new THREE.BufferGeometry(),B=.68,T=.56;q.setAttribute('position',new THREE.Float32BufferAttribute([-B,.95,.9,B,.95,.9,T,1.43,.36,-B,.95,.9,T,1.43,.36,-T,1.43,.36],3));q.computeVertexNormals();const gl=glass.clone();gl.opacity=.4;add(g,q,gl);
   for(const x of[-1,1]){beam(g,[x*B,.95,.9],[x*T,1.43,.36],.05,chrome);add(g,box(.52,.1,.5),leather,x*.33,.99,-.28);add(g,box(.52,.42,.12),leather,x*.33,1.16,-.58,-.18);add(g,box(.3,.12,.09),leather,x*.33,1.41,-.63,-.18)}
   beam(g,[-T,1.43,.36],[T,1.43,.36],.05,chrome);add(g,box(1.3,.02,1.5),dark,0,.952,-.1);add(g,box(1.3,.09,.16),leather,0,.985,.5);add(g,new THREE.TorusGeometry(.17,.016,7,24),dark,-.33,1.12,.28,.42);
   add(g,cyl(.13,.13,1.3,10),cream,0,1.02,-1.05,0,0,Math.PI/2);add(g,box(1.3,.12,.3),cream,0,.99,-1.2)}
  // ワゴン
  {const g=kinds[2];cab(g,-1.68,-1.58);for(const x of[-1,1]){beam(g,[x*.685,.95,-.4],[x*.57,1.43,-.4],.06,cream);beam(g,[x*.685,.95,-1.05],[x*.57,1.43,-1.03],.06,cream);add(g,box(.02,.34,.95),wood,x*.782,.72,-1.02+.0);for(let k=0;k<3;k++)add(g,box(.03,.36,.05),lead,x*.784,.72,-.56-k*.46);add(g,box(.03,.05,1.05),lead,x*.785,.9,-1.02);add(g,box(.04,.05,1.7),chrome,x*.45,1.62,-.65);for(const z of[.05,-.65,-1.35])add(g,box(.04,.1,.04),chrome,x*.45,1.57,z)}
   add(g,new THREE.SphereGeometry(1,18,10).scale(.24,.035,1.05),lam({color:'#ffd24d'}),-.2,1.69,-.6);add(g,box(.03,.02,1.9),lam({color:'#e2492f'}),-.2,1.725,-.6);add(g,box(.42,.22,.6),leather,.24,1.76,-.35);add(g,box(.42,.03,.05),lead,.24,1.86,-.2);add(g,box(.42,.03,.05),lead,.24,1.86,-.5);add(g,box(.38,.18,.42),lam({color:'#3a7a72'}),.24,1.74,-1)}
  // 軽トラ
  {const g=kinds[3];cab(g,.0,.02,paintM);const bed=lam({color:'#d5dad8'});add(g,box(1.36,.03,1.68),bed,0,.955,-.92);for(const x of[-1,1])add(g,box(.06,.24,1.74),paintM,x*.74,1.06,-.92);add(g,box(1.5,.24,.06),paintM,0,1.06,-1.78);for(const x of[-.68,.68])add(g,box(.05,.55,.05),chrome,x,1.2,-.1);add(g,box(1.4,.05,.05),chrome,0,1.47,-.1);
   X.mik=new THREE.Group();g.add(X.mik);const mk=lam({color:'#f58a1f'}),sg=new THREE.SphereGeometry(.085,8,6);for(const[x,z,y]of[[-.36,-.5,0],[.34,-.5,0],[-.36,-1.12,0],[.34,-1.12,0],[-.02,-.8,.27]]){add(X.mik,box(.6,.24,.5),wood,x,1.09+y,z);for(let i=0;i<4;i++)for(let j=0;j<3;j++)add(X.mik,sg,mk,x-.2+i*.135,1.23+y,z-.15+j*.15)}}
  cab(kinds[5],-1.42,-1.12);
  // お守り
  X.charm=new THREE.Group();X.charm.position.set(.02,1.34,.4);const s=new THREE.Mesh(box(.004,.05,.004),lead);s.position.y=-.02;const o=new THREE.Mesh(box(.042,.062,.012),lam({color:'#d8402c'}));o.position.y=-.075;const o2=new THREE.Mesh(box(.02,.04,.014),lam({color:'#f6e3a8'}));o2.position.y=-.078;X.charm.add(s,o,o2);cabin.add(X.charm)}
function applyCar(){kinds.forEach((k,i)=>k.visible=i===S.car);roofIn.visible=S.car!==1;snd.car(S.car);fitBus()}
