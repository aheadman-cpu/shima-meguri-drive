'use strict';
// ===== 内陸の道・交差点・信号・道案内 =====
// ROADS[0]は一周道路。[1]は町を東西に、[2]は南北に抜ける道。どちらも両端が一周道路につながる
const ROADS=[road],NET={J:[],cur:0,turn:null,next:null,plan:null,route:null,rt:0,viol:0,said:null,pd:null};road.id=0;
const SDG=new Float32Array(G*G).fill(999); // 内陸の道までのおおまかな距離
const idxOn=(R,i)=>R.id?clamp(Math.round(i),0,R.n-1):((Math.round(i)%R.n)+R.n)%R.n;
function nearOn(R,x,z){let bi=0,bd=1e9;for(let i=0;i<R.n;i++){const q=R.s[i],d=(q.x-x)**2+(q.z-z)**2;if(d<bd){bd=d;bi=i}}
  const q=R.s[bi],dx=x-q.x,dz=z-q.z,al=dx*q.tx+dz*q.tz,nb=R.s[idxOn(R,bi+(al>0?1:-1))];return{i:bi,lat:-dx*q.tz+dz*q.tx,d:Math.sqrt(bd),y:lerp(q.y,nb.y,clamp(Math.abs(al)/R.ds,0,1)),br:false,R}}
function sideDist(x,z){const u=clamp(Math.round((x+HALF)/CELL),0,N),v=clamp(Math.round((z+HALF)/CELL),0,N);if(SDG[v*G+u]>45)return 99;let b=1e9;for(let k=1;k<ROADS.length;k++)for(const q of ROADS[k].s)b=Math.min(b,(q.x-x)**2+(q.z-z)**2);return Math.sqrt(b)}
const cull=(a,r)=>{for(let i=a.length-1;i>=0;i--)if(sideDist(a[i].x,a[i].z)<r||railD(a[i].x,a[i].z)<r)a.splice(i,1)};
const jNear=i=>Math.min(999,...NET.J.filter(j=>j.m!==undefined).map(j=>{const d=(((i-j.m)%road.n)+road.n)%road.n;return Math.min(d,road.n-d)}));
function makeNet(){
  const site=c=>{let b=c,bs=1e9;for(let i=c-32;i<=c+32;i++){const m=idxOn(road,i),q=road.s[m];if(at(i+9).br||at(i-9).br)continue;let k=0;for(let e=-6;e<=6;e+=2)k=Math.max(k,Math.abs(at(i+e).k));const s=k*170+Math.abs(at(i+3).y-at(i-3).y)*.5+Math.abs(i-c)*.02+(ZONES.some((z,n)=>Math.abs(z[0]+(n?0:5)-m)<6)?5:0);if(s<bs){bs=s;b=m}}return b};
  const m1=site(mix(2,3,.3)),m2=site(mix(4,5,.45)),m3=site(A[15]),m5=site(mix(6,7,.45)),X0=-100,Z0=400,in_=(m,l)=>{const q=at(m,l);return[q.x,q.z]};
  const line=(pts,id)=>{const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal');c.arcLengthDivisions=2000;const n=Math.round(c.getLength()/4)+1,p=c.getSpacedPoints(n-1),s=[];
    for(let i=0;i<n;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);s.push({x:p[i].x,z:p[i].z,y:Math.max(6,natural(p[i].x,p[i].z)),tx:dx/l,tz:dz/l,k:0,br:false})}
    for(let i=0;i<n;i++){const a=s[Math.max(0,i-3)],b=s[Math.min(n-1,i+3)];s[i].k=(a.tx*b.tz-a.tz*b.tx)/24}
    for(let r=0;r<4;r++){const y=s.map(q=>q.y);s.forEach((q,i)=>{let t=0,w=0;for(let e=-16;e<=16;e++){const v=y[i+e];if(v!==undefined){t+=v;w++}}q.y=t/w})}const R={s,n,ds:c.getLength()/(n-1),len:c.getLength(),id};ROADS.push(R);return R};
  // 高さ: 交差点では相手の道とぴったり合わせる
  const fit=(R,an)=>{const e=an.map(a=>[a[0],a[1]-R.s[a[0]].y]);R.s.forEach((q,i)=>{let k=0;while(k<e.length-2&&i>e[k+1][0])k++;q.y+=lerp(e[k][1],e[k+1][1],clamp((i-e[k][0])/(e[k+1][0]-e[k][0]),0,1))});
    for(const[i,,O]of an)if(O)for(const q of R.s){const d=Math.hypot(q.x-R.s[i].x,q.z-R.s[i].z);if(d<34)q.y=lerp(nearOn(O,q.x,q.z).y,q.y,sstep(9,34,d))}};
  const C1=line([in_(m2,0),in_(m2,50),[-760,480],[-420,415],[X0-110,Z0],[X0,Z0],[X0+110,Z0],[290,340],[450,60],[650,5],in_(m3,60),in_(m3,0)],1),B1=line([in_(m1,0),in_(m1,60),[-400,900],[-160,660],[X0,Z0+110],[X0,Z0],[X0,Z0-110],[-330,150],[-700,40],in_(m5,60),in_(m5,0)],2);
  const c4=nearOn(C1,X0,Z0).i,b4=nearOn(B1,X0,Z0).i;fit(C1,[[0,road.s[m2].y,road],[C1.n-1,road.s[m3].y,road]]);fit(B1,[[0,road.s[m1].y,road],[b4,C1.s[c4].y,C1],[B1.n-1,road.s[m5].y,road]]);
  const J=(name,m,R,i,off)=>NET.J.push({n:name,m,x:road.s[m].x,z:road.s[m].z,y:road.s[m].y,off,arms:[{r:0,i:m,dirs:[1,-1],g:0},{r:R.id,i,dirs:[i?-1:1],g:1}]});
  J('浜辺入口',m1,B1,0,0);J('棚田入口',m2,C1,0,7);J('湖入口',m5,B1,B1.n-1,13);J('花の丘入口',m3,C1,C1.n-1,4);
  NET.J.push({n:'まんなか町',x:X0,z:Z0,y:C1.s[c4].y,off:9,arms:[{r:1,i:c4,dirs:[1,-1],g:0},{r:2,i:b4,dirs:[1,-1],g:1}]});NET.J.forEach((j,k)=>j.k=k);
  for(const R of[C1,B1])for(const q of R.s){const ci=Math.round((q.x+HALF)/CELL),cj=Math.round((q.z+HALF)/CELL);for(let j=Math.max(0,cj-7);j<=Math.min(N,cj+7);j++)for(let k=Math.max(0,ci-7);k<=Math.min(N,ci+7);k++){const d=Math.hypot(k*CELL-HALF-q.x,j*CELL-HALF-q.z),o=j*G+k;if(d<SDG[o]){SDG[o]=d;NET.sy=NET.sy||new Float32Array(G*G);NET.sy[o]=q.y}}}}
function flattenSide(){for(let o=0;o<G*G;o++)if(SDG[o]<80)H[o]=lerp(H[o],lerp(NET.sy[o]-.55,H[o],sstep(20,76,SDG[o])),sstep(10,24,RD[o]))}

// ---- 信号 ---- 0:青 1:黄 2:赤
const CYC=22.5;
function sig(j,g,t=U.time.value){t=(((t+j.off)%CYC)+CYC)%CYC;return g?(t>=13&&t<19?0:t>=19&&t<21?1:2):t<9?0:t<11.5?1:2}
const armHead=(a,d)=>{const q=ROADS[a.r].s[a.i];return[q.tx*d,q.tz*d]};
function buildNet(){
  const plain=set.plainM=new THREE.MeshPhongMaterial({color:'#6d7072',map:grainTex,shininess:4,specular:'#000',polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),dirt=lam({color:'#b9b09a',map:grainTex}),white=NET.white=new THREE.MeshBasicMaterial({color:'#f3f1e6',polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-4});
  for(const R of ROADS.slice(1)){const gap=R.id===2?NET.J[4].arms[1].i:-99,segs=gap>0?[[2,gap-2],[gap+2,R.n-3]]:[[2,R.n-3]];
    for(const[a,b]of segs){for(let i=a;i<b;i+=80)ribbon(i,Math.min(i+80,b),()=>[[-3.9,0,0],[3.9,0,1]],set.roadM,{R});
      for(const s of[-1,1]){const o=(x,y,u)=>[x*s,y,u],f=L=>()=>s>0?L:[...L].reverse();ribbon(a,b,f([o(3.9,0,0),o(4.7,-.05,.1)]),dirt,{vlen:4,R});ribbon(a,b,f([o(4.7,-.05,0),o(8.5,-1.1,.5)]),set.edgeM,{vlen:8,step:2,R})}}}
  const bars=[],stops=[],heads=[];
  for(const j of NET.J){j.mat=[0,1].map(()=>['#2ee6a0','#ffc62e','#ff4a34'].map(c=>{const m=new THREE.MeshBasicMaterial({color:c});m.on=C(c);m.off=C(c).multiplyScalar(.1);return m}));
    const pl=tex(320,72,(g,w,h)=>{g.fillStyle='#fdfdf8';g.fillRect(0,0,w,h);g.strokeStyle='#1c5fae';g.lineWidth=5;g.strokeRect(4,4,w-8,h-8);g.fillStyle='#1c5fae';g.textAlign='center';g.textBaseline='middle';g.font='900 42px "Zen Maru Gothic","Hiragino Sans",sans-serif';g.fillText(j.n,w/2,h/2+3)}),pm=lam({map:pl,emissiveMap:pl,emissive:'#fff',emissiveIntensity:.05});nightMats.push([pm,.55]);
    for(const a of j.arms){const R=ROADS[a.r];ribbon(R.id?Math.max(0,a.i-3):a.i-3,R.id?Math.min(R.n-1,a.i+3):a.i+3,()=>[[-3.95,.02+a.g*.006],[3.95,.02+a.g*.006]],plain,{vlen:7,R});
      for(const d of[1,-1]){if(!a.dirs.includes(-d))continue; // dの向きで交差点へ入ってくる側
        const P=(m,l)=>{const f=a.i-d*m/R.ds,i=Math.floor(f),p=at(i,l,.05,R),q=at(i+1,l,.05,R),u=f-i;return{x:lerp(p.x,q.x,u),y:lerp(p.y,q.y,u),z:lerp(p.z,q.z,u),ry:Math.atan2(p.tx,p.tz)}};
        for(let l=-3.3;l<=3.4;l+=.94)bars.push(P(7.6,l));stops.push(P(10.6,-1.9*d));
        const[hx,hz]=armHead(a,d),g=new THREE.Group();g.position.set(j.x+hx*7.4+hz*5.3,j.y-.4,j.z+hz*7.4-hx*5.3);g.rotation.y=Math.atan2(-hx,-hz); // 手前(+z)が運転者側、-xが道路の反対側
        add(g,cyl(.1,.15,6.3,8),lam({color:'#8d9794'}),0,3.1,0);const arm=add(g,box(3.9,.1,.1),lam({color:'#8d9794'}),1.9,5.95,0);add(g,box(1.75,.56,.26),lam({color:'#39474a'}),3.1,5.65,.06);
        [0,1,2].forEach(k=>{const m=new THREE.Mesh(new THREE.CircleGeometry(.215,20),j.mat[a.g][k]);m.position.set(2.56+k*.54,5.65,.2);g.add(m);add(g,box(.46,.05,.2),lam({color:'#39474a'}),2.56+k*.54,5.9,.28)});
        const p=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.43),pm);p.position.set(1.1,5.2,.09);g.add(p);const bk=add(g,box(1.9,.43,.04),lam({color:'#9aa3a4'}),1.1,5.2,.06);scene.add(g)}}}
  const flat=(w,d)=>new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2);inst(flat(.46,2.5),white,bars,{clr:0});inst(flat(3.2,.36),white,stops,{clr:0});
  // まんなか町の店と街灯
  const J4=NET.J[4],shop=['パンや','花や','本や','喫茶店','八百屋','ゆうびん局','おもちゃや','氷や'],col=['#e2492f','#e88fae','#2f79c2','#8a5a3a','#5f9a45','#d8402c','#f3b52c','#2f9c95'];let n=0;
  for(const a of J4.arms)for(const e of[-1,1])for(const s of[-1,1]){const R=ROADS[a.r],q=at(a.i+e*(a.g?5.4:6),s*13.5,0,R),g=new THREE.Group(),c=col[n],t=shop[n++];g.position.set(q.x,Math.max(ground(q.x,q.z),q.y-.6),q.z);g.rotation.y=Math.atan2(q.tz*s,-q.tx*s);
    const st=tex(512,96,(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);x.fillStyle='#fffaf0';x.textAlign='center';x.textBaseline='middle';x.font='900 62px "Zen Maru Gothic","Hiragino Sans",sans-serif';x.fillText(t,w/2,h/2+4)}),sm=lam({map:st,emissiveMap:st,emissive:'#fff',emissiveIntensity:0});nightMats.push([sm,.7]);
    const L=[[box(9,5.6,7),n%2?'#f7efdc':'#efe6e0',M4(0,2.3,0)],[box(9.4,.35,7.4),'#6b7a7c',M4(0,5.2,0)],[box(9.02,.5,7.02),'#9a8c78',M4(0,.2,0)],[box(1.3,2.3,.08),'#6f4d35',M4(2.9,1.5,3.52)]];for(let k=0;k<9;k++)L.push([box(1,.08,1.5),k%2?'#fffaf0':c,M4(-4+k,3,4.1,.32)]);
    const m=new THREE.Mesh(merge(L),vlam());m.castShadow=m.receiveShadow=true;g.add(m);const w=lam({color:'#6f8f98',emissive:'#ffcf80',emissiveIntensity:0});nightMats.push([w,1.1]);add(g,box(4.8,1.7,.08),w,-1.4,1.6,3.53);for(const x of[-2.6,0,2.6])add(g,box(1.2,.75,.08),w,x,4.6,3.53);const b=new THREE.Mesh(new THREE.PlaneGeometry(6,1),sm);b.position.set(0,3.78,3.58);g.add(b);scene.add(g)}
  const lp=[],pool=[],hm=lam({color:'#fff8e0',emissive:'#ffd58a',emissiveIntensity:0});nightMats.push([hm,1.4]);
  for(const R of ROADS.slice(1))for(let i=8;i<R.n-8;i+=13){const s=(i/13|0)%2?1:-1,q=at(i,5.6*s,-.3,R),o=at(i,0,0,R);if(NET.J.some(j=>Math.hypot(j.x-o.x,j.z-o.z)<19))continue;lp.push({x:q.x,y:q.y,z:q.z});pool.push({...at(i,3*s,.07,R)})}
  inst(merge([[cyl(.06,.1,4.2,7),'#35504f',M4(0,2.1,0)],[cyl(.3,.1,.16,10),'#35504f',M4(0,4.55,0)]]),vlam(),lp,{cast:true,far:700,clr:0});inst(new THREE.SphereGeometry(.23,10,8).translate(0,4.32,0),hm,lp,{far:900,clr:0});set.pools.push(...inst(flat(9,9),set.poolM,pool,{far:420,clr:0}))}
function townHouses(){const L=[];for(const a of NET.J[4].arms){const R=ROADS[a.r];for(const e of[-1,1])for(let k=11;k<34;k+=5)for(const s of[-1,1]){const i=a.i+e*k,h=hash(i,s*7+a.r);if(h<.14||a.r===1&&e===1&&s===-1&&(k===21||k===26))continue;const q=at(i,s*(17+h*5),0,R);L.push({x:q.x,y:ground(q.x,q.z),z:q.z,ry:Math.atan2(q.tz*s,-q.tx*s),s:1+h*.15,r:hash(i,3+s),k:hash(i,9+s)})}}return L}

// ---- 進む道の判断 ----
const headDot=(R,i)=>{const q=R.s[i];return Math.sin(S.h)*q.tx+Math.cos(S.h)*q.tz};
function pick(mr,dt){const c=ROADS.map(R=>R.id?nearOn(R,S.x,S.z):{...mr,R:road});
  if(NET.turn){const T=NET.turn,n=c[T.r];T.t+=dt;NET.cur=T.r;const j=NET.J[T.j];if(headDot(n.R,n.i)*T.dir>.95&&Math.abs(n.lat+1.9*T.dir)<1.3||T.t>16||Math.hypot(j.x-S.x,j.z-S.z)>34){NET.turn=null;if(S.bl===T.side)blink(T.side);NET.rt=0}return n}
  let b=-1,bs=1e9;c.forEach((n,k)=>{if(n.d>14)return;const s=Math.abs(n.lat)+(1-Math.abs(headDot(n.R,n.i)))*17-(k===NET.cur?3:0);if(s<bs){bs=s;b=k}});if(b<0)c.forEach((n,k)=>{if(n.d<bs){bs=n.d;b=k}});if(b!==NET.cur){NET.cur=b;NET.rt=0}return c[b]}
const steps=(R,i,to,dir)=>R.id?(to-i)*dir:((((to-i)*dir)%R.n)+R.n)%R.n;
function ahead_(R,i,dir,x,z){let b=null;for(const j of NET.J)for(const a of j.arms)if(a.r===R.id){let n=steps(R,i,a.i,dir),m=n*R.ds;const w=Math.min(Math.abs(n),R.id?1e9:R.n-n);if(w<7&&x!==undefined){const[hx,hz]=armHead(a,dir);m=(j.x-x)*hx+(j.z-z)*hz;if(m<0)m=R.id?-1:R.len+m}else if(n<=0)continue;if(m>0&&(!b||m<b.d))b={j,a,d:m}}return b}
function exits(j,a,dir){const[hx,hz]=armHead(a,dir),L=[];for(const b of j.arms)for(const d of b.dirs){const[ox,oz]=armHead(b,d),c=hx*ox+hz*oz;if(c<-.7)continue;L.push({r:b.r,i:b.i,dir:d,side:c>.7?0:ox*hz-oz*hx>0?-1:1})}return L}
function findRoute(R,i,dir,ti,fd,x,z,tr=0){let best=null;const go=(R,i,dir,m,segs,turns,x,z)=>{if(segs.length>6||best&&m>best.dist)return;const n=ahead_(R,i,dir,x,z),ts=steps(R,i,ti,dir)*R.ds,td=R.id!==tr||ts<0?1e9:ts;
    if(td<=(n?n.d:1e9)&&(!fd||fd===dir)&&td<1e8){if(!best||m+td<best.dist)best={dist:m+td,segs:[...segs,[R,i,ti,dir]],turns,sg:dir};return}if(!n)return;
    for(const e of exits(n.j,n.a,dir))go(ROADS[e.r],e.i,e.dir,m+n.d,[...segs,[R,i,n.a.i,dir]],[...turns,{j:n.j,side:e.side,r:e.r,dir:e.dir}])};go(R,i,dir,0,[],[],x,z);return best}
function reroute(nr,sg){const t=target();if(!t){NET.route=null;return}const T=NET.turn;if(BUS.on&&!NET.cur&&!T&&sg>0){NET.route={dist:steps(road,nr.i,t.i,1)*road.ds,segs:[[road,nr.i,t.i,1]],turns:[],sg:1};return}
  NET.route=T?findRoute(ROADS[T.r],nr.i,T.dir,t.i,t.fd||0,undefined,undefined,t.r||0):findRoute(nr.R,nr.i,sg,t.i,t.fd||0,S.x,S.z,t.r||0)}
const lineGap=()=>isBus()?13.9:12.8;
function plan(nr,sg,dt){NET.nj=Math.min(...NET.J.map(j=>Math.hypot(j.x-S.x,j.z-S.z)));if((NET.rt-=dt)<=0){NET.rt=.4;reroute(nr,sg)}
  if(NET.turn){NET.next=NET.plan=null;return}const n=nr.d<13?ahead_(nr.R,nr.i,sg,S.x,S.z):null;if(!n||n.d>130){NET.next=NET.plan=null;NET.said=null;NET.pd=null;return}
  const L=exits(n.j,n.a,sg),auto=S.auto||S.help===2,rt=NET.route&&NET.route.turns[0],byR=rt&&rt.j===n.j?rt.side:null,str=L.find(e=>!e.side);let w=str?0:-1;if(auto&&byR!==null)w=byR;else if(Math.abs(S.bl)===1&&n.d<60)w=S.bl;let e=L.find(e=>e.side===w)||str||L[0];
  NET.next=n;NET.plan=e;const key=n.j.k+'/'+sg+nr.R.id;
  if(NET.said!==key&&n.d<115&&S.started&&!WK.on){NET.said=key;NET.viaT=0;if(byR)toast(`${n.j.n}の信号を${byR<0?'左':'右'}へ曲がります`),say(`つぎの信号を、${byR<0?'左':'右'}です`);else if(!str)toast('つきあたりです。ウインカーで左右を選べます')}
  if(e.side&&(S.help||S.auto)){if(auto&&n.d<50&&S.bl!==e.side)blink(e.side);if(n.d<(e.side<0?isBus()?10.5:8.8:5.2)){NET.turn={r:e.r,dir:e.dir,side:e.side,j:n.j.k,t:0};NET.rt=0}}
  // 赤信号で停止線を越えたか
  const d=n.d-lineGap()+2;if(NET.pd&&NET.pd.k===key&&NET.pd.d>0&&d<=0&&S.v>1.2&&sig(n.j,n.a.g)===2&&sig(n.j,n.a.g,U.time.value-.5)===2){NET.viol++;toast('赤信号でした。つぎは停止線で止まりましょう')}NET.pd={k:key,d}}
function netCap(){let c=99;if(NET.turn)return isBus()?4.4:5;const n=NET.next,e=NET.plan;if(!n)return c;if(e&&e.side&&(S.help||S.auto))c=Math.sqrt(25+4.4*Math.max(0,n.d-10));
  if(S.auto||S.help===2){const d=n.d-lineGap(),s=sig(n.j,n.a.g);if(d>-2.4&&d<115&&(s===2||d>.5&&sig(n.j,n.a.g,U.time.value+d/Math.max(S.v,4)+.3)===2))c=Math.min(c,d<.35?0:Math.sqrt(3*(d-.2)))}return c}
function netTick(){const l=lerp(1,.32,night);NET.white.color.set('#f3f1e6').multiplyScalar(l);for(const j of NET.J)for(const g of[0,1]){const s=sig(j,g);j.mat[g].forEach((m,k)=>m.color.copy(k===s?m.on:m.off))}
  set.plainM.color.set('#6d7072').multiplyScalar(lerp(1,.62,wetness));set.plainM.specular.setScalar(wetness*.42);set.plainM.shininess=lerp(4,60,wetness)}
function placeOn(R,i,dir=1){const q=at(i,-1.9*dir,0,R);S.x=q.x;S.z=q.z;S.h=Math.atan2(q.tx*dir,q.tz*dir);S.v=S.hv=0;S.yaw=0;S.y=q.y;S.idx=nearRoad(S.x,S.z).i;NET.cur=R.id;NET.turn=null;NET.rt=0;NET.said=null;camInit=true;walkMoved()}
function nearAny(){return ROADS.map(R=>nearOn(R,S.x,S.z)).sort((a,b)=>a.d-b.d)[0]}
