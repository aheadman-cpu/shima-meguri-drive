'use strict';
// ===== 島を一周する電車(線路・駅・踏切) =====
// RW: 線路。道と同じ形なので at() や ribbon() がそのまま使える。電車の位置は時刻表どおりに決まる
const RW={s:[],n:0,ds:4,id:9,TN:0,len:0,st:[],cx:[]},TR={list:[],off:0,T:1,leg:[],k:0,car:1,res:false,out:false,said:'',look:0,pit:0};
const TDG=new Float32Array(G*G).fill(999),TIG=new Int32Array(G*G).fill(-1),riding=()=>WK.on&&WK.st===8;
const rmod=s=>((s%RW.len)+RW.len)%RW.len;
function rp(s,lat=0,y=0){const f=rmod(s)/RW.ds,i=Math.floor(f),u=f-i,a=RW.s[i],b=RW.s[i+1]||RW.s[0],tx=lerp(a.tx,b.tx,u),tz=lerp(a.tz,b.tz,u);return{x:lerp(a.x,b.x,u)-tz*lat,y:lerp(a.y,b.y,u)+y,z:lerp(a.z,b.z,u)+tx*lat,tx,tz}}
function railNear(x,z){const u=Math.round((x+HALF)/CELL),v=Math.round((z+HALF)/CELL);if(u<0||v<0||u>N||v>N)return null;const c=TIG[v*G+u];if(c<0)return null;let b=0,bd=1e9;for(let k=-7;k<=7;k++){const i=((c+k)%RW.TN+RW.TN)%RW.TN,q=RW.s[i],d=(q.x-x)**2+(q.z-z)**2;if(d<bd){bd=d;b=i}}const q=RW.s[b],dx=x-q.x,dz=z-q.z,al=dx*q.tx+dz*q.tz;return{i:b,d:Math.sqrt(bd),s:rmod(b*RW.ds+al),lat:-dx*q.tz+dz*q.tx,y:rp(b*RW.ds+al).y}}
const railD=(x,z)=>{const r=railNear(x,z);return r?r.d:999};

function railSites(){
  // 道の内側で、見どころ・建物・湖・急な斜面をよける通り道をさがす
  const st=5,M=Math.floor(road.n/st),L=[];for(let l=24;l<=136;l+=4)L.push(l);const K=L.length,C0=[];
  for(let m=0;m<M;m++){const i=m*st,ry=road.s[i].y,br=road.s[i].br;C0.push(L.map(l=>{const q=at(i,l),g=ground(q.x,q.z);let c=Math.abs(l-38)*.12+Math.abs(g-ry)*(br?0:.9);const rd=RDat(q.x,q.z);if(rd<22)c+=60+(22-rd)*12;if(!br&&rd<l-4)c+=(l-4-rd)*2;if(!br&&g<3)c+=25;const lk=Math.hypot(q.x-LAKE.x,q.z-LAKE.z);if(lk<LAKE.r+38)c+=60+(LAKE.r+38-lk)*2;const sd=sideDist(q.x,q.z);if(sd<20)c+=6;for(const e of EXCL){const r=Math.sqrt(e[2])+7,d=Math.hypot(e[0]-q.x,e[1]-q.z);if(d<r)c+=120+(r-d)*8}return c}))}
  let best=null;for(let k0=0;k0<K;k0+=2){let V=L.map((_,k)=>k===k0?0:1e9);const B=[];for(let m=0;m<M;m++){const W=[],b=[];for(let k=0;k<K;k++){let bv=1e9,bi=k;for(let e=-3;e<=3;e++){const p=k+e;if(p<0||p>=K)continue;const c=V[p]+e*e*1.6;if(c<bv){bv=c;bi=p}}W.push(bv+C0[m][k]);b.push(bi)}V=W;B.push(b)}if(!best||V[k0]<best.v)best={v:V[k0],k0,B}}
  let k=best.k0;const l=[];for(let m=M-1;m>=0;m--){l[m]=L[k];k=best.B[m][k]}
  // なめらかにしながら、よける場所からは押し出す
  let P=l.map((v,m)=>{const q=at(m*st,v);return[q.x,q.z]});const ob=[...EXCL.filter(e=>e[2]>300).map(e=>[e[0],e[1],Math.sqrt(e[2])+7]),[LAKE.x,LAKE.z,LAKE.r+34]];
  for(let r=0;r<60;r++){P=P.map((p,i)=>{const a=P[(i+P.length-1)%P.length],b=P[(i+1)%P.length];return[(a[0]+2*p[0]+b[0])/4,(a[1]+2*p[1]+b[1])/4]});for(const p of P){for(const[x,z,R]of ob){const d=Math.hypot(p[0]-x,p[1]-z);if(d<R){const f=(R-d)/d*.9;p[0]+=(p[0]-x)*f;p[1]+=(p[1]-z)*f}}const nr=nearRoad(p[0],p[1]);if(nr.d<25&&nr.lat>0){const q=road.s[nr.i],f=(25-nr.d)*.8;p[0]-=q.tz*f;p[1]+=q.tx*f}}
    if(r%6===5){const n=P.length,D=[0];for(let i=1;i<=n;i++)D.push(D[i-1]+Math.hypot(P[i%n][0]-P[i-1][0],P[i%n][1]-P[i-1][1]));let a=0;P=Array.from({length:n},(_,i)=>{const t=i/n*D[n];while(D[a+1]<t)a++;const u=(t-D[a])/(D[a+1]-D[a]),p=P[a],q=P[(a+1)%n];return[lerp(p[0],q[0],u),lerp(p[1],q[1],u)]})}}
  const c=new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(p[0],0,p[1])),true,'centripetal');c.arcLengthDivisions=4000;const len=c.getLength(),n=Math.round(len/4),p=c.getSpacedPoints(n).slice(0,n);RW.TN=n;RW.len=len;RW.ds=len/n;
  const s=RW.s=p.map((q,i)=>{const a=p[(i+n-1)%n],b=p[(i+1)%n],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);return{x:q.x,z:q.z,y:ground(q.x,q.z),tx:dx/l,tz:dz/l,k:0,br:chan(q.x,q.z)<152}}),w=i=>((i%n)+n)%n;
  s.forEach((q,i)=>{const a=s[w(i-4)],b=s[w(i+4)];q.k=(a.tx*b.tz-a.tz*b.tx)/(8*RW.ds)});
  // 高さ: 橋は両岸をまっすぐ結び、横道とは同じ高さで交わり、駅は平ら
  const bi=s.findIndex((q,i)=>q.br&&!s[w(i-1)].br);let be=bi;while(s[w(be)].br)be++;const y0=Math.max(13,s[w(bi-3)].y),y1=Math.max(13,s[w(be+3)].y);for(let i=bi-3;i<=be+3;i++)s[w(i)].y=lerp(y0,y1,(i-bi+3)/(be-bi+6));
  const blur=(r,N)=>{for(let t=0;t<N;t++){const y=s.map(q=>q.y);s.forEach((q,i)=>{let a=0;for(let e=-r;e<=r;e++)a+=y[w(i+e)];q.y=a/(2*r+1)})}};blur(9,3);
  {const g=.072*RW.ds,y=s.map(q=>q.y),U=y.slice(),D=y.slice();for(let t=0;t<2;t++){for(let i=0;i<n;i++){U[i]=Math.min(U[i],U[w(i-1)]+g);D[i]=Math.max(D[i],D[w(i-1)]-g)}for(let i=n-1;i>=0;i--){U[i]=Math.min(U[i],U[w(i+1)]+g);D[i]=Math.max(D[i],D[w(i+1)]-g)}}s.forEach((q,i)=>q.y=(U[i]+D[i])/2)}blur(5,2);
  RW.cx=[];for(const R of ROADS.slice(1)){let o=null;R.s.forEach((q,i)=>{let b=0,bd=1e9;for(let j=0;j<n;j++){const d=(s[j].x-q.x)**2+(s[j].z-q.z)**2;if(d<bd){bd=d;b=j}}const t=s[b],lat=-(q.x-t.x)*t.tz+(q.z-t.z)*t.tx;if(bd<400&&o!==null&&o*lat<=0)RW.cx.push({R,i,j:b,x:q.x,z:q.z,y:q.y,tx:q.tx,tz:q.tz,a:0,on:false,bell:0});o=bd<400?lat:null})}
  for(const c of RW.cx)s.forEach((q,i)=>{const d=Math.max(0,Math.min(w(i-c.j),w(c.j-i))-3)*RW.ds*.075;q.y=clamp(q.y,c.y+.02-d,c.y+.02+d)});blur(3,1);
  const pin=(i,y,f,r)=>{for(const g of[-1,1]){const o=y-s[w(i+g*f)].y;for(let e=f+1;e<=r;e++)s[w(i+g*e)].y+=o*sstep(r,f,e)}for(let e=-f;e<=f;e++)s[w(i+e)].y=y};
  for(const[nm,ri]of[['海岸通り',95],['棚田の里',420],['瓦屋根',632],['鏡の湖',770],['しぶきの滝',1005],['峠の見晴らし',1185],['花の丘',1490],['灯台岬',1705]]){let b=0,bs=1e9;for(let e=-32;e<=32;e+=2){const q=at(ri+e,38);let j=0,jd=1e9;for(let t=0;t<n;t++){const d=(s[t].x-q.x)**2+(s[t].z-q.z)**2;if(d<jd){jd=d;j=t}}
      let kk=0,sp=0;for(let t=-9;t<=9;t++){kk=Math.max(kk,Math.abs(s[w(j+t)].k));sp=Math.max(sp,Math.abs(s[w(j+t)].y-s[j].y))}const near=RW.cx.some(c=>Math.min(w(c.j-j),w(j-c.j))<20)||s[w(j-14)].br||s[w(j+14)].br,ex=EXCL.some(e=>Math.hypot(e[0]-s[j].x,e[1]-s[j].z)<Math.sqrt(e[2])+12);const v=kk*900+sp*2+Math.abs(e)*.03+(near?60:0)+(ex?8:0)+RDat(s[j].x,s[j].z)*.03;if(v<bs){bs=v;b=j}}
    RW.st.push({n:nm,i:b,s:b*RW.ds,ri:nearIdx(s[b].x,s[b].z)})}
  RW.st.sort((a,b)=>a.s-b.s);
  for(const q of RW.st){let y=0;for(let e=-8;e<=8;e++)y+=s[w(q.i+e)].y/17;pin(q.i,y,8,66)}for(const c of RW.cx)pin(c.j,c.y+.02,2,34);blur(2,1);
  s.push({...s[0]});RW.n=s.length;
  // 線路のまわりの地面をならす
  for(let i=0;i<n;i++){const q=s[i],ci=Math.round((q.x+HALF)/CELL),cj=Math.round((q.z+HALF)/CELL);for(let b=Math.max(0,cj-4);b<=Math.min(N,cj+4);b++)for(let a=Math.max(0,ci-4);a<=Math.min(N,ci+4);a++){const o=b*G+a,d=Math.hypot(a*CELL-HALF-q.x,b*CELL-HALF-q.z);if(d<TDG[o]){TDG[o]=d;TIG[o]=i}}}
  for(let o=0;o<G*G;o++)if(TIG[o]>=0){const q=s[TIG[o]];if(q.br)continue;const x=o%G*CELL-HALF,z=(o/G|0)*CELL-HALF,pd=Math.min(99,...HL.pads.map(p=>Math.hypot(p.x-x,p.z-z)));H[o]=lerp(H[o],lerp(q.y-.42,H[o],sstep(17,46,TDG[o])),sstep(11,20,RD[o])*sstep(9,18,SDG[o])*sstep(20,36,pd));if(TDG[o]<15&&RD[o]>12&&SDG[o]>11)H[o]=Math.min(H[o],q.y-.3)}
  // 時刻表
  const a=1.25,vm=25,dw=16;let t=0;RW.st.forEach((q,j)=>{const nx=RW.st[(j+1)%RW.st.length],D=rmod(nx.s-q.s),v=Math.min(vm,Math.sqrt(a*D)),ta=v/a,tc=(D-v*ta)/v;TR.leg.push({t,s:q.s,j,D,v,ta,tc,run:2*ta+tc});t+=dw+2*ta+tc});TR.T=t;TR.dw=dw;TR.a=a;for(let k=0;k<4;k++)TR.list.push({k,s:0,v:0})}

// 時刻 t の電車の位置
function sched(t){t=((t%TR.T)+TR.T)%TR.T;let j=TR.leg.length-1;while(j&&TR.leg[j].t>t)j--;const g=TR.leg[j],nj=(j+1)%RW.st.length;let u=t-g.t;if(u<TR.dw)return{s:g.s,v:0,at:j,next:nj,left:TR.dw-u};u-=TR.dw;const left=g.run-u,a=TR.a;let d,v;if(u<g.ta){d=a*u*u/2;v=a*u}else if(u<g.ta+g.tc){d=g.v*g.ta/2+g.v*(u-g.ta);v=g.v}else{d=g.D-a*left*left/2;v=a*left}return{s:rmod(g.s+d),v,at:-1,next:nj,left}}
const trT=k=>U.time.value+TR.off+k*TR.T/TR.list.length;
// 駅jに次の電車が来るまでの秒数(停車中は0)
function waitAt(j){let b=1e9;const g=TR.leg[j];for(const q of TR.list){const t=((trT(q.k)%TR.T)+TR.T)%TR.T,d=((g.t-t)%TR.T+TR.T)%TR.T;if(t>=g.t&&t<g.t+TR.dw-1.5)return 0;b=Math.min(b,d)}return b}

// 近くにある同じ材質の帯を1つにまとめ、遠くでは描かない
function packRail(n0){const M=new Map();for(const m of scene.children.slice(n0)){if(!m.isMesh||m.isInstancedMesh||m.type!=='Mesh'||m.geometry.type!=='BufferGeometry'||m.position.lengthSq()||m.castShadow||Array.isArray(m.material))continue;m.geometry.computeBoundingSphere();const c=m.geometry.boundingSphere.center,k=m.material.uuid+Math.floor(c.x/300)+','+Math.floor(c.z/300);M.has(k)?M.get(k).push(m):M.set(k,[m])}
  for(const L of M.values()){const P=[],N=[],U_=[],I=[];for(const m of L){const a=m.geometry.attributes,b=P.length/3;for(const v of a.position.array)P.push(v);for(const v of a.normal.array)N.push(v);for(const v of a.uv.array)U_.push(v);for(const v of m.geometry.index.array)I.push(v+b);scene.remove(m);m.geometry.dispose()}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U_,2));g.setIndex(I);g.computeBoundingSphere();const q=new THREE.Mesh(g,L[0].material);q.receiveShadow=L[0].receiveShadow;q.matrixAutoUpdate=false;scene.add(q);cells.push({q,far:L[0].material.side===2&&L[0].material.isMeshBasicMaterial?450:900,c:g.boundingSphere.center,r:g.boundingSphere.radius})}}
function buildRail(){const n0=scene.children.length;
  const bal=tex(128,256,(g,w,h)=>{g.fillStyle='#8f897d';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){const v=100+rnd()*85|0;g.fillStyle=`rgb(${v},${v-4},${v-12})`;g.fillRect(rnd()*w,rnd()*h,3,3)}for(let k=0;k<4;k++){g.fillStyle='#c9c4b8';g.fillRect(16,k*64+18,96,24);g.fillStyle='#0002';g.fillRect(16,k*64+40,96,4)}},{rep:1,an:8}),bm=lam({map:bal}),side=lam({color:'#9b9486',map:grainTex}),steel=lam({color:'#8d8078',side:2}),shine=new THREE.MeshPhongMaterial({color:'#b9b6b0',shininess:80,specular:'#888',side:2}),wire=new THREE.MeshBasicMaterial({color:'#3a4242',side:2}),deck=lam({color:'#3f8f88',side:2}),con=lam({color:'#c9c5b8',map:grainTex,side:2}),n=RW.TN,poles=[],piers=[];
  const hit=i=>RW.cx.some(c=>Math.abs(c.j-i)<1.5);
  for(let i=0;i<n;i+=64){const e=Math.min(n,i+64),o={R:RW};ribbon(i,e,()=>[[-1.7,.02],[1.7,.02]],bm,{...o,vlen:2.4});for(const x of[-.55,.55]){ribbon(i,e,()=>[[x-.045,.13],[x+.045,.13]],shine,{...o,vlen:4});ribbon(i,e,()=>[[x-.04,.02],[x-.04,.13]],steel,o);ribbon(i,e,()=>[[x+.04,.13],[x+.04,.02]],steel,o)}
    ribbon(i,e,()=>[[0,5.36],[0,5.4]],wire,o);ribbon(i,e,(t,j)=>[[0,6.05-.4*(1-((j%10)/5-1)**2)],[0,6.09-.4*(1-((j%10)/5-1)**2)]],wire,o)}
  // 両わきの砂利(踏切は開ける)、橋げた
  let a=0;for(let i=1;i<=n;i++){const kd=j=>RW.s[j].br?2:hit(j)?1:0;if(i===n||kd(i)!==kd(a)){const k=kd(a);if(!k)for(let b=a;b<i;b+=64){const e=Math.min(i,b+64);ribbon(b,e,()=>[[-2.9,-.6,0],[-1.7,.02,.4]],side,{R:RW,vlen:5});ribbon(b,e,()=>[[1.7,.02,0],[2.9,-.6,.4]],side,{R:RW,vlen:5})}
      if(k===2){ribbon(a-1,i+1,()=>[[-2.6,.9],[-2.6,-1.6],[2.6,-1.6],[2.6,.9]],deck,{R:RW,cast:true});ribbon(a-1,i+1,()=>[[-2.6,-.02],[2.6,-.02]],con,{R:RW});for(let b=a+3;b<i-1;b+=9)piers.push({...at(b,0,-13.5,RW),ry:Math.atan2(RW.s[b].tx,RW.s[b].tz)})}a=i}}
  inst(box(4.4,24,2.4),con,piers,{cast:true,clr:0});
  for(let i=4;i<n;i+=10){if(hit(i)||hit(i+1)||RW.st.some(q=>Math.abs(q.i-i)<2))continue;const q=at(i,2.7,-.5,RW);poles.push({x:q.x,y:q.y,z:q.z,ry:Math.atan2(q.tx,q.tz)})}
  inst(merge([[cyl(.11,.15,7.2,8),'#a9a79f',M4(0,3.4,0)],[box(3.1,.07,.07),'#77807f',M4(1.5,6.5,0)],[box(2.7,.05,.05),'#77807f',M4(1.4,6,0,0,0,.14)],[cyl(.06,.06,.3,6),'#6b4632',M4(2.7,5.65,0)]]),vlam(),poles,{cast:true,far:800,clr:0});
  // 駅
  const lm=lam({color:'#fff8e0',emissive:'#ffe2a8',emissiveIntensity:0});nightMats.push([lm,1.5]);const roof=lam({color:'#2f7f7a',side:2}),plat=lam({color:'#c8c3b5',map:grainTex}),yel=lam({color:'#f0c02a'}),pst=[],ben=[],lam_=[];
  for(const q of RW.st){const i0=q.i-7,i1=q.i+7,o={R:RW};ribbon(i0,i1,()=>[[-5.6,.42],[-1.72,.42]],plat,{...o,vlen:4});ribbon(i0,i1,()=>[[-1.72,.42],[-1.72,-.5]],plat,o);ribbon(i0,i1,()=>[[-5.6,-.7],[-5.6,.42]],plat,o);ribbon(i0,i1,()=>[[-2.5,.435],[-2.2,.435]],yel,o);
    ribbon(q.i-4,q.i+4,()=>[[-6,3.5],[-3.8,3.85],[-1.6,3.5]],roof,{...o,cast:true});for(const e of[-3.5,-1.2,1.2,3.5]){const p=rp(q.s+e*4,-4.6,.42);pst.push({...p,ry:Math.atan2(p.tx,p.tz)});const l=rp(q.s+e*4,-3.8,3.6);lam_.push({...l,ry:Math.atan2(l.tx,l.tz)})}for(const e of[-2.2,2.2]){const p=rp(q.s+e*4,-5.1,.42);ben.push({...p,ry:Math.atan2(p.tx,p.tz)})}
    for(const e of[-1,1]){const p=rp(q.s+e*29.6,-3.66,-.05),r=new THREE.Mesh(box(3.88,.1,4.2),plat);r.position.set(p.x,p.y,p.z);r.rotation.set(e*.23,Math.atan2(p.tx,p.tz),0,'YXZ');r.receiveShadow=true;scene.add(r)}
    const nx=RW.st[(RW.st.indexOf(q)+1)%RW.st.length].n,t=tex(512,224,(g,w,h)=>{g.fillStyle='#fffdf4';g.fillRect(0,0,w,h);g.fillStyle='#2f9c95';g.fillRect(0,132,w,24);g.fillStyle='#17383b';g.textAlign='center';g.textBaseline='middle';g.font='900 74px "Zen Maru Gothic","Hiragino Sans",sans-serif';g.fillText(q.n,w/2,72,w-40);g.font='700 32px "Zen Maru Gothic","Hiragino Sans",sans-serif';g.textAlign='right';g.fillText('つぎは '+nx+' ▶',w-22,190)}),sm=lam({map:t,emissiveMap:t,emissive:'#fff',emissiveIntensity:.05});nightMats.push([sm,.65]);
    for(const e of[-5.4,0,5.4]){const p=rp(q.s+e*4,-5.35,1.75),h=Math.atan2(-p.tz,p.tx);const g=new THREE.Group();g.position.set(p.x,p.y,p.z);g.rotation.y=h;for(const r of[0,Math.PI]){const b=new THREE.Mesh(new THREE.PlaneGeometry(2.3,1),sm);b.position.z=r?-.04:.04;b.rotation.y=r;g.add(b)}for(const x of[-1,1])add(g,cyl(.05,.05,1.9,6),steel,x*1.05,-.4,0);scene.add(g)}}
  inst(cyl(.08,.08,3.2,8).translate(0,1.6,0),steel,pst,{clr:0});inst(box(.18,.08,2.6),lm,lam_,{clr:0});inst(merge([[box(.5,.08,2.2),'#c98a4b',M4(0,.42,0)],[box(.06,.5,2.2),'#c98a4b',M4(-.26,.7,0)],[box(.4,.4,.08),'#5a6566',M4(0,.2,.9)],[box(.4,.4,.08),'#5a6566',M4(0,.2,-.9)]]),vlam(),ben,{clr:0,cast:true});
  // 踏切
  const blk=lam({color:'#23292b'}),pan=lam({color:'#6b6a66',map:grainTex}),stripe=tex(256,16,(g,w,h)=>{for(let k=0;k<12;k++){g.fillStyle=k%2?'#1b1f20':'#ffc21a';g.fillRect(k*w/12,0,w/12+1,h)}}),sm=lam({map:stripe});
  for(const c of RW.cx){const q=RW.s[c.j%n],p=new THREE.Mesh(box(1.02,.1,8.6),pan);const h=Math.atan2(q.tx,q.tz);p.position.set(q.x,q.y+.065,q.z);p.rotation.y=h;p.receiveShadow=true;scene.add(p);for(const s of[-1,1]){const o=at(c.j,s*1.15,.06,RW),b=new THREE.Mesh(box(1.05,.1,8.6),pan);b.position.set(o.x,o.y,o.z);b.rotation.y=h;b.receiveShadow=true;scene.add(b)}
    c.m=[0,1].map(()=>lam({color:'#5a1712',emissive:'#ff3020',emissiveIntensity:0}));c.bar=[];for(const e of[-1,1]){const g=new THREE.Group(),b=at(c.i-e*1.45,-e*4.6,0,c.R);g.position.set(b.x,c.y-.05,b.z);g.rotation.y=Math.atan2(c.tx*e,c.tz*e)+Math.PI;const L=[[cyl(.08,.1,4,8),'#f2efe4',M4(0,2,0)],...[-1,1].map(s=>[box(1.25,.17,.05),'#ffc21a',M4(0,3.7,.1,0,0,s*.75)]),[box(1.05,.36,.12),'#23292b',M4(0,2.75,.08)],[box(.5,.9,.4),'#4a5557',M4(0,.45,.45)]],m=new THREE.Mesh(merge(L),vlam());m.castShadow=true;g.add(m);c.m.forEach((mt,k)=>{for(const z of[.17,-.02]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,.05,14).rotateX(Math.PI/2),mt);l.position.set(k?.32:-.32,2.75,z);g.add(l)}});const a=new THREE.Group();a.position.set(0,1,.45);add(a,box(7.6,.11,.07),sm,-3.8);add(a,box(.6,.25,.12),blk,.35);g.add(a);c.bar.push(a);scene.add(g)}}
  packRail(n0);buildTrain()}

function buildTrain(){
  const cr='#fff3d6',tl='#1f8a83',or='#f08a3c',dk='#39474a',fl='#b98d5e',seat='#c8452f',W=1.36,L=7.9,gm=new THREE.MeshPhongMaterial({color:'#9fc0c8',transparent:true,opacity:.26,shininess:120,specular:'#fff',side:2,depthWrite:false}),bm=new THREE.MeshPhongMaterial({vertexColors:true,shininess:40,specular:'#333'}),lm=TR.lm=lam({color:'#fff6da',emissive:'#ffe6b0',emissiveIntensity:0}),hm=TR.hm=lam({color:'#fff8e0',emissive:'#fff0c0',emissiveIntensity:.5}),rm=lam({color:'#a02418',emissive:'#ff3020',emissiveIntensity:.7});
  const car=(hd)=>{const b=[[box(W*2,.12,L*2),fl,M4(0,.98,0)],[box(W*2-.1,.5,L*2-.5),dk,M4(0,.7,0)],[box(W*2,.1,L*2),cr,M4(0,3.42,0)],[new THREE.CylinderGeometry(W,W,L*2,16,1,false,0,Math.PI).rotateZ(Math.PI/2).rotateY(Math.PI/2).scale(1,.24,1),'#9fb0b0',M4(0,3.46,0)],[box(1.5,.28,3),'#8c9a9a',M4(0,3.85,hd?-2.5:2.5)]],gl=[];
    for(const s of[-1,1]){b.push([box(.08,.72,L*2),tl,M4(s*W,1.36,0)],[box(.085,.13,L*2),or,M4(s*W,1.74,0)],[box(.08,.2,L*2),cr,M4(s*W,1.9,0)],[box(.08,.42,L*2),cr,M4(s*W,3.21,0)]);
      for(const z of[-7.7,-5.4,-3.9,-1.3,1.3,3.9,5.4,7.7])b.push([box(.085,1.02,Math.abs(z)>7?.4:.16),cr,M4(s*W,2.5,z)]);const g=box(.02,1.02,L*2-.2);gl.push(g.translate(s*W,2.5,0));
      for(const z of[-4.65,4.65])b.push([box(.1,1.95,1.34),'#f7e6bd',M4(s*(W+.005),1.0+.35,z,0,0,0,1,.45,1)],[box(.11,.05,1.34),dk,M4(s*W,3.02,z)],[box(.112,1.9,.03),dk,M4(s*W,2.05,z)]);
      for(const z of[-6.6,-2.6,0,2.6,6.6]){if(hd&&z>6)continue;b.push([box(.5,.14,z?1.7:1.9),seat,M4(s*1.02,1.42,z)],[box(.12,.5,z?1.7:1.9),seat,M4(s*1.26,1.7,z)],[box(.42,.32,z?1.6:1.8),dk,M4(s*1.02,1.2,z)])}
      for(const z of[-5.6,5.6])b.push([box(.16,.55,2.6),dk,M4(s*.8,.42,z)]);for(const z of[-6.5,-4.7,4.7,6.5])b.push([new THREE.CylinderGeometry(.4,.4,.14,14).rotateZ(Math.PI/2),'#6d6a66',M4(s*.6,.52,z)])}
    for(const z of[-L,L]){const f=hd&&z>0;b.push([box(W*2,1.02,.09),tl,M4(0,1.45,z)],[box(W*2,.14,.1),or,M4(0,1.98,z)],[box(W*2,.4,.09),cr,M4(0,3.22,z)]);for(const x of f?[-1.27,1.27]:[-1.27,-.45,.45,1.27])b.push([box(f?.16:.3,1.05,.09),cr,M4(x,2.52,z)]);if(!f)for(const x of[-.86,.86])b.push([box(.6,1.05,.07),cr,M4(x,2.52,z)]);gl.push(box(W*2-.3,1.02,.02).translate(0,2.52,z))}
    if(hd){b.push([box(1.9,.5,.4),dk,M4(0,1.75,L-.35,-.25)],[box(2.2,.4,.3),dk,M4(0,.72,L-.05)],[box(1.1,.3,.06),'#17383b',M4(0,3.22,L+.05)]);for(const s of[-1,1])b.push([box(.42,.26,.06),cr,M4(s*.92,1.5,L+.05)])}
    // パンタグラフ
    if(!hd)for(const s of[-1,1])b.push([box(.05,.05,1.5),dk,M4(s*.45,4.32,.5,.62)],[box(.05,.05,1.35),dk,M4(s*.45,4.78,.5,-.62)],[box(1.5,.05,.1),dk,M4(0,5.2,.5+s*.12)]);
    let nn=0;const G0=merge(gl.map(g=>[g,'#fff'])),lt=merge([-.55,.55].map(x=>[box(.14,.05,L*2-2),'#fff',M4(x,3.35,0)]));return{b:merge(b),g:G0,l:lt}};
  const A=car(true),B=car(false),hl=merge([-1,1].map(s=>[new THREE.CylinderGeometry(.13,.13,.05,14).rotateX(Math.PI/2),'#fff',M4(s*.98,1.5,7.99)]));
  for(const q of TR.list){q.g=new THREE.Group();q.c=[A,B,A].map((m,k)=>{const g=new THREE.Group(),o=new THREE.Mesh(m.b,bm),w=new THREE.Mesh(m.g,gm);o.castShadow=o.receiveShadow=true;w.renderOrder=2;g.add(o,w,new THREE.Mesh(m.l,lm));if(k!==1)g.add(new THREE.Mesh(hl,k?rm:hm));q.g.add(g);return g});scene.add(q.g)}}

const CARL=16.3;
function trainPose(q){q.c.forEach((g,k)=>{const s=q.s+(1-k)*CARL,a=rp(s+5.6),b=rp(s-5.6);g.position.set((a.x+b.x)/2,(a.y+b.y)/2+.08,(a.z+b.z)/2);g.rotation.set(-Math.atan2(a.y-b.y,11.2)*(k===2?-1:1),Math.atan2(a.x-b.x,a.z-b.z)+(k===2?Math.PI:0),0,'YXZ')})}
// 乗れる駅: ホームの上か、すぐそばにいるとき
function platAt(){const r=railNear(WK.x,WK.z);if(!r||r.lat>0||r.lat<-9)return -1;return RW.st.findIndex(q=>Math.abs(q.s-r.s)<33)}
function railTick(dt){let near=1e9,nv=0;const c=cam.position;
  for(const q of TR.list){Object.assign(q,sched(trT(q.k)));const p=rp(q.s),d=Math.hypot(p.x-c.x,p.z-c.z);q.d=d;q.g.visible=d<1100;if(q.g.visible)trainPose(q);if(d<near){near=d;nv=q.v}}
  TR.lm.emissiveIntensity=.35+night*.9;TR.hm.emissiveIntensity=.5+night;
  const f=F();for(const c of RW.cx){const s0=c.j*RW.ds;c.on=TR.list.some(q=>{const a=rmod(s0-q.s);return RW.len-a<33||(q.at>=0?q.left<4&&a<190:a<q.v*6.5+34)});c.a=lerp(c.a,c.on?1:0,1-Math.exp(-dt*1.6));c.bar.forEach(b=>b.rotation.z=-1.42*(1-c.a));const b=U.time.value%.9<.45;c.m.forEach((m,k)=>m.emissiveIntensity=c.on&&(k===1)===b?1.8:0);if(c.on&&S.started&&(c.bell-=dt)<=0){c.bell=.45;const d=Math.hypot(c.x-f.x,c.z-f.z);if(d<130)snd.bell(1-d/130)}}
  snd.train(S.started?Math.max(0,1-(riding()?0:near)/120)*Math.min(1,nv/9):0,nv,riding()&&S.cam!==0);
  if(WK.on&&WK.st===2&&TR.res){const k=platAt();if(k<0)TR.res=false;else if(waitAt(k)===0)trainOn(k)}
  if(riding())trainRide(dt)}
// 踏切が閉まっているとき、手助け「しっかり」とおまかせでは手前で止まる
function railCap(){if(!(S.auto||S.help===2)||LC.on)return 99;let b=99;for(const c of RW.cx){if(!c.on)continue;const dx=c.x-S.x,dz=c.z-S.z,d=dx*Math.sin(S.h)+dz*Math.cos(S.h)-9,l=Math.abs(dx*Math.cos(S.h)-dz*Math.sin(S.h));if(d>-1.5&&d<70&&l<7+d*.35)b=Math.min(b,d<.35?0:Math.sqrt(3*(d-.2)))}return b}

// ---- 乗り降り ----
function trainBtn(){const k=platAt();if(k<0)return false;if(waitAt(k)===0){trainOn(k);return true}TR.res=!TR.res;toast(TR.res?'電車が来たら、自動で乗ります':'乗るのをやめました');return true}
function trainOn(k){const q=TR.list.find(q=>q.at===k);if(!q)return;TR.res=false;TR.k=q.k;TR.out=false;const r=railNear(WK.x,WK.z),e=clamp(wrapS(r.s-q.s),-18,18),d=[-20.95,-11.65,-4.65,4.65,11.65,20.95].sort((a,b)=>Math.abs(a-e)-Math.abs(b-e))[0],p=rp(q.s+d,-1.1);TR.car=clamp(1-Math.round(d/CARL),0,2);WK.hl=3;WK.st=3;WK.t=0;WK.a={x:WK.x,z:WK.z};WK.b={x:p.x,z:p.z};WK.dur=clamp(Math.hypot(p.x-WK.x,p.z-WK.z)/4.2,.35,6);WK.up=WK.vy=0}
const wrapS=d=>{d=rmod(d);return d>RW.len/2?d-RW.len:d};
function trainIn(){mixCam();Object.assign(WK,{st:8,hl:0,v:0,up:0});WK.g.visible=false;TR.look=look.y=look.p=0;TR.said='';TR.out=false;TR.stay=TR.list[TR.k].at;snd.chime();hudWalk();toast('電車にのりました。画面をなぞると見まわせます')}
function trainOut(){const q=TR.list[TR.k];if(q.at<0)return;const e=(1-TR.car)*CARL+4.65,a=rp(q.s+e,-1.1),p=rp(q.s+e,-3.3);mixCam();setW({x:p.x,z:p.z,...foot(p.x,p.z)});WK.a={x:a.x,z:a.z};WK.b={x:p.x,z:p.z};WK.st=1;WK.hl=3;WK.t=0;WK.h=Math.atan2(p.x-a.x,p.z-a.z);WK.eh=WK.cy=WK.h;WK.g.visible=true;WK.g.add(spot,spot.target);TR.out=false;hudWalk();toast(RW.st[q.at].n+'駅です')}
function rideBtn(){const q=TR.list[TR.k];if(q.at>=0){trainOut();return}TR.out=!TR.out;toast(TR.out?`つぎの ${RW.st[q.next].n}駅でおります`:'このまま乗っていきます')}
function trainRide(dt){const q=TR.list[TR.k],g=q.c[TR.car].position,f=nearRoad(g.x,g.z,-1),a=rp(q.s);Object.assign(WK,{x:g.x,z:g.z,y:g.y,gy:g.y,h:Math.atan2(a.tx,a.tz),v:q.v,wet:0,nr:f,side:sideDist(g.x,g.z),idx:f.i});spot.intensity=0;
  const key=q.at>=0?'a'+q.at:q.left<11?'n'+q.next:q.at<0&&q.left>11?'r'+q.next:'';if(key!==TR.said){const o=TR.said;TR.said=key;if(key[0]==='a'){if(TR.out){trainOut();return}if(o){snd.chime();toast(RW.st[q.at].n+'駅です')}}else if(key[0]==='n')toast('まもなく '+RW.st[q.next].n+'駅です');else if(o){snd.bell(.5);toast('つぎは '+RW.st[q.next].n+'駅です')}}
  if(fr%6===0){const b=$('bRide');b.textContent=q.at>=0?'電車をおりる':TR.out?'つぎで降ります':'つぎで降りる';b.dataset.d=q.at>=0?`あと${Math.ceil(q.left)}秒で発車`:'';$('flyI').textContent=q.at>=0?RW.st[q.at].n+'駅':`つぎは ${RW.st[q.next].n}　約${Math.max(5,Math.ceil(q.left/5)*5)}秒　${Math.round(q.v*3.6)}km/h`}}
function goStation(k){const q=RW.st[k];goSpot(road,q.ri,()=>{const p=rp(q.s+7.5,-4);return{...p,h:Math.atan2(-p.tx-p.tz*.25,-p.tz+p.tx*.25)}},q.n+'駅です。電車を待ちましょう');if(!WK.on)return;const w=waitAt(k);if(w>9)TR.off+=w-9;TR.res=false}
// 車を近くの道に置き、人をその場所に立たせる
function goSpot(R,i,f,msg){if(WK.on)rideLeave();else S.auto=false;WK.call=1;placeOn(R,R.id?clamp(i,3,R.n-4):i,1);WK.call=0;if(!WK.on)outNow();if(!WK.on)return;const p=f();WK.idx=nearRoad(p.x,p.z).i;setW({x:p.x,z:p.z,...foot(p.x,p.z)});WK.st=2;WK.hl=0;WK.h=WK.cy=p.h;WK.g.add(spot,spot.target);WK.mix=1;camInit=true;hudWalk();toast(msg)}

// ---- 電車のカメラ ---- 0:外から 1:窓から 2:先頭から
function trainCam(dt){const asp=innerWidth/innerHeight,q=TR.list[TR.k];TR.look=wrap(TR.look+look.y);look.y=0;if(look.t>0)look.t-=dt;else if(S.cam!==1){const e=Math.exp(-dt*1.1);TR.look*=e;look.p*=e}look.p=clamp(look.p,-.6,1);cam.up.set(0,1,0);
  if(S.cam===0){cam.near=.5;cam.fov=asp<1?70:56;const h=WK.h+TR.look+.42;if(camInit)TR.ch=h;TR.ch=wrap((TR.ch??h)+wrap(h-(TR.ch??h))*(1-Math.exp(-dt*2.2)));const D=30,p=clamp(.3+look.p,.02,1.3);tv.set(WK.x-Math.sin(TR.ch)*Math.cos(p)*D,WK.y+2+Math.sin(p)*D,WK.z-Math.cos(TR.ch)*Math.cos(p)*D);tv.y=Math.max(tv.y,lvl(foot(tv.x,tv.z,-1))+1.5);cam.position.copy(tv);cam.lookAt(WK.x+Math.sin(WK.h)*7,WK.y+2,WK.z+Math.cos(WK.h)*7)}
  else{cam.near=.12;const hd=S.cam===2,g=q.c[hd?0:TR.car];g.updateWorldMatrix(true,false);cam.fov=asp<1?82:hd?66:70;const fl=!hd&&TR.car===2?-1:1,b=hd?0:Math.PI/2*fl,x=hd?-.35:-.25*fl,z=hd?6.9:0,y=hd?2.55:2.42,h=b+TR.look,p=-.05-look.p;tv.set(x,y,z);g.localToWorld(tv);cam.position.copy(tv);tw.set(x+Math.sin(h)*Math.cos(p),y+Math.sin(p),z+Math.cos(h)*Math.cos(p));g.localToWorld(tw);cam.lookAt(tw)}
  cam.setViewOffset(innerWidth,innerHeight,0,innerHeight*.03,innerWidth,innerHeight)}
