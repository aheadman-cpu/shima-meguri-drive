'use strict';
// ===== 車(前方=+z, 運転席は右=-x) =====
const car=new THREE.Group(), body=new THREE.Group(), cabin=new THREE.Group(), shell=new THREE.Group();car.add(body);body.add(shell,cabin);const kinds=[0,1,2,3,4,5].map(()=>new THREE.Group()),roofIn=new THREE.Group(),tail=new THREE.Group();body.add(tail);shell.add(...kinds);cabin.add(roofIn);scene.add(car);
const CAR_COLORS=['#2f9c95','#e2492f','#f3c23c','#f4efe2','#3a6fb0','#e88fae','#2c3f63','#86a85c'];
const paintM=new THREE.MeshPhongMaterial({color:CAR_COLORS[0],shininess:70,specular:'#667'}),cream=new THREE.MeshPhongMaterial({color:'#fbf4e2',shininess:60,specular:'#444'}),chrome=new THREE.MeshPhongMaterial({color:'#cdd3d4',shininess:110,specular:'#fff'}),dark=lam({color:'#23292b'}),glass=new THREE.MeshPhongMaterial({color:'#27444c',shininess:130,specular:'#9cc',transparent:true,opacity:.86,side:2});
const lampM=(c,e)=>lam({color:c,emissive:e,emissiveIntensity:0});
const headM=lampM('#fffdf2','#fff3cf'),tailM=lampM('#b3261a','#ff2a12'),brakeM=lampM('#b3261a','#ff2a12'),blL=lampM('#ef9a2a','#ff9a10'),blR=lampM('#ef9a2a','#ff9a10'),revM=lampM('#eee','#fff');
const add=(p,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;p.add(o);return o};
function beam(p,a,b,t,m,w=t){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),o=add(p,box(w,t,A.distanceTo(B)),m);o.position.copy(A).add(B).multiplyScalar(.5);o.lookAt(B.clone());return o}
const wheels=[];let bodyMesh,wipers=[],rainTex,rainG,steerW,meterMesh,mirrorMesh,spot,headGlow=[];
(()=>{
  const s=new THREE.Shape();s.moveTo(-1.72,.3);s.lineTo(-1.55,.27);s.absarc(-1.15,.3,.39,Math.PI,0,true);s.lineTo(.77,.27);s.absarc(1.16,.3,.39,Math.PI,0,true);s.lineTo(1.68,.29);s.quadraticCurveTo(1.82,.36,1.82,.58);s.quadraticCurveTo(1.8,.82,1.5,.87);s.quadraticCurveTo(1.15,.92,.82,.935);s.lineTo(-1.4,.94);s.quadraticCurveTo(-1.78,.92,-1.8,.66);s.closePath();
  const g=new THREE.ExtrudeGeometry(s,{depth:1.42,bevelThickness:.07,bevelSize:.05,bevelSegments:4,curveSegments:10});g.translate(0,0,-.71).rotateY(-Math.PI/2);
  bodyMesh=add(body,g,paintM);
  add(body,box(1.2,.42,3),dark,0,.42,0);
  // 屋根と窓
  const B=.68,T=.56,y0=.95,y1=1.43,zf0=.9,zf1=.36,zr0=-1.42,zr1=-1.12,v=[[-B,y0,zf0],[B,y0,zf0],[B,y0,zr0],[-B,y0,zr0],[-T,y1,zf1],[T,y1,zf1],[T,y1,zr1],[-T,y1,zr1]],gg=new THREE.BufferGeometry();
  gg.setAttribute('position',new THREE.Float32BufferAttribute([[0,1,5],[0,5,4],[1,2,6],[1,6,5],[2,3,7],[2,7,6],[3,0,4],[3,4,7]].flat().flatMap(i=>v[i]),3));gg.computeVertexNormals();
  add(kinds[0],gg,glass);
  const rs=new THREE.Shape();rs.moveTo(-1.16,0);rs.lineTo(.38,0);rs.quadraticCurveTo(.3,.1,0,.11);rs.lineTo(-.85,.11);rs.quadraticCurveTo(-1.12,.1,-1.16,0);
  add(kinds[0],new THREE.ExtrudeGeometry(rs,{depth:1.06,bevelThickness:.05,bevelSize:.03,bevelSegments:3}).translate(0,0,-.53).rotateY(-Math.PI/2),cream,0,1.42,0);
  for(const x of[-1,1]){beam(kinds[0],[x*B,y0,zf0],[x*T,y1,zf1],.05,cream);beam(kinds[0],[x*B,y0,zr0],[x*T,y1,zr1],.1,cream);beam(kinds[0],[x*(B+.005),y0,-.42],[x*(T+.01),y1,-.4],.06,cream);
    add(body,box(.03,.03,3.2),chrome,x*.775,.62,0);add(body,box(.012,.5,.015),dark,x*.782,.66,-.45);add(body,box(.012,.5,.015),dark,x*.782,.66,.72);add(body,box(.03,.03,.16),chrome,x*.79,.76,-.3);
    add(body,box(.05,.13,.2),chrome,x*.86,1.03,.62);add(body,box(.14,.03,.04),chrome,x*.78,.98,.62);
    const hl=add(body,cyl(.15,.15,.09,20),chrome,x*.53,.62,1.8,Math.PI/2);add(body,cyl(.125,.125,.1,20),headM,x*.53,.62,1.815,Math.PI/2);
    add(body,box(.17,.07,.06),x>0?blL:blR,x*.55,.42,1.82);add(body,box(.05,.07,.1),x>0?blL:blR,x*.785,.72,1.35);
    add(tail,box(.17,.13,.07),tailM,x*.55,.7,-1.82);add(tail,box(.17,.08,.07),brakeM,x*.55,.59,-1.83);add(tail,box(.1,.13,.07),x>0?blL:blR,x*.7,.7,-1.8);add(tail,box(.09,.07,.06),revM,x*.4,.6,-1.83);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:'#fff0c8',transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));sp.position.set(x*.53,.62,1.95);sp.scale.setScalar(1.3);body.add(sp);headGlow.push(sp);
    const st=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:'#ff3a1c',transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));st.position.set(x*.55,.65,-1.95);st.scale.setScalar(.9);tail.add(st);headGlow.push(st)}
  add(body,box(.72,.17,.05),dark,0,.62,1.82);for(let k=0;k<4;k++)add(body,box(.7,.014,.06),chrome,0,.56+k*.04,1.825);
  add(body,box(1.52,.1,.1),chrome,0,.35,1.86);add(tail,box(1.52,.1,.1),chrome,0,.36,-1.86);
  const pt=tex(256,128,(g,w,h)=>{g.fillStyle='#fdfdf6';g.fillRect(0,0,w,h);g.fillStyle='#1f6b46';g.textAlign='center';g.font='900 34px sans-serif';g.fillText('島めぐり',w/2,42);g.font='900 66px sans-serif';g.fillText('12-24',w/2,106)}),pm=lam({map:pt});
  add(body,new THREE.PlaneGeometry(.36,.18),pm,0,.38,1.92);add(tail,new THREE.PlaneGeometry(.36,.18),pm,0,.44,-1.92,0,Math.PI);
  add(tail,cyl(.035,.035,.2,8),chrome,.5,.24,-1.85,Math.PI/2);
  // 車輪
  for(const[x,z]of[[.66,1.16],[-.66,1.16],[.66,-1.15],[-.66,-1.15]]){const p=new THREE.Group(),r=new THREE.Group();p.position.set(x,.31,z);add(r,cyl(.31,.31,.19,20),dark,0,0,0,0,0,Math.PI/2);add(r,cyl(.2,.2,.2,16),cream,0,0,0,0,0,Math.PI/2);add(r,cyl(.1,.1,.22,12),chrome,0,0,0,0,0,Math.PI/2);for(let k=0;k<5;k++)add(r,box(.205,.045,.045),dark,0,Math.sin(k*1.257)*.145,Math.cos(k*1.257)*.145);p.add(r);car.add(p);wheels.push({p,r,front:z>0})}
  // 車内(運転席視点)
  const dsh=lam({color:'#5b4636'}),top=lam({color:'#2f3b3c'}),trim=lam({color:'#e9dfc8'});
  add(cabin,box(1.38,.1,.42),top,0,.95,.72,.05);add(cabin,box(1.36,.2,.12),dsh,0,.88,.46);add(cabin,box(1.36,.022,.02),chrome,0,.93,.43);
  add(cabin,box(.44,.03,.2),top,-.34,1.125,.55,-.1);add(cabin,box(.42,.2,.05),top,-.34,1.02,.6);{const h=new THREE.Shape();h.moveTo(.78,.5);h.lineTo(1.7,.5);h.quadraticCurveTo(1.82,.5,1.82,.6);h.quadraticCurveTo(1.8,.82,1.5,.87);h.quadraticCurveTo(1.15,.92,.82,.935);h.lineTo(.78,.935);add(cabin,new THREE.ExtrudeGeometry(h,{depth:1.42,bevelThickness:.07,bevelSize:.05,bevelSegments:4,curveSegments:10}).translate(0,0,-.71).rotateY(-Math.PI/2),paintM)}
  add(cabin,box(1.36,.36,.14),dsh,0,.76,.52);for(const x of[-1,1]){add(cabin,box(.05,.42,2.2),trim,x*.735,.76,-.3);add(cabin,box(.02,.05,.5),dsh,x*.7,.84,.1)}add(cabin,box(.5,.14,.5),dsh,-.34,.66,-.3);add(cabin,box(.5,.14,.5),dsh,.34,.66,-.3);
  for(const x of[-1,1]){beam(cabin,[x*.7,.95,.93],[x*.58,1.46,.37],.055,trim,.06);beam(roofIn,[x*.58,1.47,.37],[x*.6,1.47,-1.1],.06,trim);add(cabin,box(.09,.07,1.6),trim,x*.7,.96,-.05);add(cabin,box(.3,.02,.24),dark,x*.35,.62,.2)}
  add(cabin,box(1.22,.07,.1),trim,0,1.475,.36);add(roofIn,box(1.2,.03,1.5),trim,0,1.5,-.4);
  add(cabin,cyl(.03,.03,.02,12),chrome,.1,.87,.43,Math.PI/2);add(cabin,box(.24,.09,.02),dark,.3,.87,.435);
  steerW=new THREE.Group();const sg=new THREE.Group();sg.position.set(-.34,.965,.27);sg.rotation.x=.42;sg.add(steerW);steerW.add(new THREE.Mesh(new THREE.TorusGeometry(.175,.013,8,36),lam({color:'#5a3a24'})));for(const a of[0,2.4,-2.4]){const b=new THREE.Mesh(box(.02,.17,.01),chrome);b.position.set(Math.sin(a)*-.085,Math.cos(a)*-.085,0);b.rotation.z=-a;steerW.add(b)}const hub=new THREE.Mesh(cyl(.036,.036,.03,16),trim);hub.rotation.x=Math.PI/2;steerW.add(hub);cabin.add(sg);
  meterMesh=new THREE.Mesh(new THREE.PlaneGeometry(.35,.15),new THREE.MeshBasicMaterial());meterMesh.position.set(-.34,1.045,.475);meterMesh.rotation.set(.18,Math.PI,0,'YXZ');cabin.add(meterMesh);
  const mr=new THREE.Group();mr.position.set(.02,1.385,.4);mr.rotation.y=.42;cabin.add(mr);add(mr,box(.25,.075,.02),dark);mirrorMesh=new THREE.Mesh(new THREE.PlaneGeometry(.25,.07),new THREE.MeshBasicMaterial({color:'#9fc0cc'}));mirrorMesh.position.z=-.012;mirrorMesh.rotation.y=Math.PI;mirrorMesh.scale.setScalar(.93);mr.add(mirrorMesh);
  // フロントガラスの雨粒とワイパー
  const W=new THREE.Group();W.position.set(0,1.21,.675);W.rotation.x=-.846;body.add(W);
  const rc=canvas(512,252,g=>{rainG=g});rainTex=new THREE.CanvasTexture(rc);rainTex.colorSpace=THREE.SRGBColorSpace;rainTex.generateMipmaps=false;rainTex.minFilter=THREE.LinearFilter;
  const rm=new THREE.Mesh(new THREE.PlaneGeometry(1.34,.66),new THREE.MeshBasicMaterial({map:rainTex,transparent:true,side:2,depthWrite:false}));rm.renderOrder=3;W.add(rm);
  // ガラスの台形に合わせて上辺を狭める
  const rp=rm.geometry.attributes.position;for(let i=0;i<4;i++)if(rp.getY(i)>0)rp.setX(i,rp.getX(i)*.84);
  for(const x of[.52,-.04]){const p=new THREE.Group();p.position.set(x,-.32,.015);const a=new THREE.Mesh(box(.5,.012,.012),dark);a.position.x=-.27;a.castShadow=false;const b=new THREE.Mesh(box(.42,.022,.014),dark);b.position.set(-.31,.012,0);p.add(a,b);W.add(p);wipers.push(p)}
  spot=new THREE.SpotLight('#fff1d0',0,90,.55,.7,1);spot.position.set(0,3.1,2.3);spot.target.position.set(0,-.4,17);car.add(spot,spot.target);
})();
// 雨粒: ワイパーが通った扇形を消す
const RS=512/1.34;let wa=0,wdir=0,wOld=0;
function rainStep(dt,amt,isSnow,wipe){const g=rainG;
  if(amt>0){const n=(isSnow?70:150)*amt*dt,m=Math.floor(n)+(Math.random()<n%1?1:0);for(let i=0;i<m;i++){const x=Math.random()*512,y=Math.random()*252,r=isSnow?3+Math.random()*4:1.4+Math.random()*3.2;
      if(isSnow){g.fillStyle='rgba(248,252,255,.8)';g.beginPath();g.arc(x,y,r,0,7);g.fill()}else{g.fillStyle='rgba(205,226,236,.42)';g.beginPath();g.ellipse(x,y,r*.85,r*1.15,0,0,7);g.fill();g.fillStyle='rgba(20,45,55,.32)';g.beginPath();g.ellipse(x,y+r*.35,r*.7,r*.7,0,0,Math.PI);g.fill();g.fillStyle='rgba(255,255,255,.9)';g.fillRect(x-r*.4,y-r*.5,1.4,1.4)}}}
  else if(Math.random()<dt*8){g.globalCompositeOperation='destination-out';g.fillStyle='rgba(0,0,0,.08)';g.fillRect(0,0,512,252);g.globalCompositeOperation='source-over'}
  if(wipe){g.globalCompositeOperation='destination-out';g.fillStyle='#000';const a0=Math.min(wOld,wa)-.03,a1=Math.max(wOld,wa)+.03;for(const x of[.52,-.04]){const cx=256+x*RS,cy=126+.32*RS;g.beginPath();g.arc(cx,cy,.53*RS,Math.PI+a0,Math.PI+a1);g.arc(cx,cy,.09*RS,Math.PI+a1,Math.PI+a0,true);g.fill()}g.globalCompositeOperation='source-over'}
  wOld=wa;rainTex.needsUpdate=true}
