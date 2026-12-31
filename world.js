'use strict';
// ===== 島の地形・道路・風景 =====
const $=id=>document.getElementById(id), clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const sstep=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
let seed=20261224;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const C=h=>new THREE.Color(h);
const hash=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
function noise(x,y){const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);
  return lerp(lerp(hash(i,j),hash(i+1,j),u),lerp(hash(i,j+1),hash(i+1,j+1),u),v)*2-1}
const fbm=(x,y)=>noise(x,y)*.55+noise(x*2.1+7,y*2.1)*.28+noise(x*4.3,y*4.3+9)*.17;

const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0xbfe0ef,.0003);
const U={time:{value:0}};                       // 全体で共有する時間
const LAKE={x:-550,z:-250,r:230,y:50};

// ---- 道路(閉じた一周コース) x,z,高さ ----
const P=[[350,1240,6],[-50,1185,5],[-500,1235,5],[-900,1140,7],[-1190,800,13],[-960,450,24],[-1110,90,38],[-850,-240,56],[-960,-600,80],[-700,-900,112],[-350,-960,138],[-50,-800,130],[250,-1000,106],[650,-850,72],[900,-500,38],[830,-150,24],[1150,110,15],[1180,500,10],[1010,850,15],[690,1100,15]];
const road=(()=>{
  const c=new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(p[0],p[2],p[1])),true,'centripetal');c.arcLengthDivisions=3000;
  const len=c.getLength(),n=Math.round(len/4),pts=c.getSpacedPoints(n).slice(0,n),s=[];
  for(let i=0;i<n;i++){const a=pts[(i+n-1)%n],b=pts[(i+1)%n],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);
    s.push({x:pts[i].x,y:pts[i].y,z:pts[i].z,tx:dx/l,tz:dz/l})}
  for(let i=0;i<n;i++){const a=s[(i+n-3)%n],b=s[(i+3)%n];s[i].k=(a.tx*b.tz-a.tz*b.tx)/(6*len/n);s[i].br=chan(s[i].x,s[i].z)<150}
  const at=P.map(p=>{let bi=0,bd=1e9;s.forEach((q,i)=>{const d=(q.x-p[0])**2+(q.z-p[1])**2;if(d<bd){bd=d;bi=i}});return bi});
  return{s,n,ds:len/n,len,at}})();
function chan(x,z){const ax=600,az=655,bx=1300,bz=1550,dx=bx-ax,dz=bz-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(x-ax-dx*t,z-az-dz*t)}
const at=(i,lat=0,y=0,R=road)=>{const q=R.s[R===road?((Math.round(i)%R.n)+R.n)%R.n:clamp(Math.round(i),0,R.n-1)];return{x:q.x-q.tz*lat,y:q.y+y,z:q.z+q.tx*lat,tx:q.tx,tz:q.tz,br:q.br,k:q.k}};
const A=road.at, mix=(a,b,t)=>Math.round(lerp(A[a],b>=P.length?road.n:A[b],t));
const ZONES=[ // 開始サンプル番号, 名前, 一言
  [0,'海岸通り','椰子の並木と観覧車'],[mix(3,4,.35),'棚田の里','水田が段々に広がります'],[mix(5,6,.1),'瓦屋根の集落','桜並木の静かな通り'],
  [mix(6,7,.55),'鏡の湖','水に立つ赤い鳥居'],[mix(8,9,.1),'杉の峠道','島でいちばん高い道'],[mix(13,14,.2),'花の丘','風車がゆっくり回ります'],
  [mix(15,16,.75),'灯台岬','白い灯台と水平線'],[mix(18,19,-.05),'あかね大橋','入り江をまたぐ赤い橋'],[mix(18,19,1.05),'海岸通り','椰子の並木と観覧車']];
const zoneOf=i=>{let z=0;ZONES.forEach((q,k)=>{if(i>=q[0])z=k});return z===8?0:z};

// ---- 地形グリッド ----
const N=300,CELL=12,HALF=1800,G=N+1,H=new Float32Array(G*G),RD=new Float32Array(G*G).fill(999),RI=new Int32Array(G*G).fill(-1);
const coast=(()=>{const B=180,m=new Float32Array(B);for(const q of road.s){const r=Math.hypot(q.x,q.z),b=Math.floor((Math.atan2(q.z,q.x)/Math.PI/2+1)%1*B);for(let k=-5;k<=5;k++){const j=(b+k+B)%B;m[j]=Math.max(m[j],r)}}
  let a=Array.from(m);for(let p=0;p<3;p++)a=a.map((_,i)=>{let t=0;for(let k=-3;k<=3;k++)t+=a[(i+k+B)%B];return t/7});
  return th=>{const f=(th/Math.PI/2+1)%1*B,i=Math.floor(f);let d=Math.abs(th*180/Math.PI-65);if(d>180)d=360-d;return lerp(a[i%B],a[(i+1)%B],f-i)+lerp(48,360,sstep(65,125,d))}})();
const ga=(x,z,cx,cz,h,s)=>h*Math.exp(-((x-cx)**2+(z-cz)**2)/(2*s*s));
function natural(x,z){
  const e=coast(Math.atan2(z,x))+fbm(x/160,z/160)*28-Math.hypot(x,z);let h;
  if(e<0)h=Math.max(e*.09,-22);else{
    const m=ga(x,z,60,-420,330,250)+ga(x,z,-600,-350,66,420)+ga(x,z,-100,-1350,190,380)+ga(x,z,700,-600,40,300)+ga(x,z,-1500,-200,120,260);
    h=Math.min(e*.065,8)+(m+(fbm(x/210,z/210)+.25)*(13+m*.2)+Math.abs(noise(x/70,z/70))*m*.09)*sstep(0,220,e)}
  h=Math.max(h,ga(x,z,1300,310,17,48)-3);
  h=lerp(h,-9,sstep(135,75,chan(x,z)));
  const l=Math.hypot(x-LAKE.x,z-LAKE.z)+fbm(x/90,z/90)*25;if(l<330)h=lerp(lerp(LAKE.y-12,LAKE.y+3.6+(h-LAKE.y)*.06,sstep(LAKE.r-55,LAKE.r+15,l)),h,sstep(250,330,l));
  return h}
function buildHeights(){
  makeNet();
  for(let i=0;i<road.n;i++){const q=road.s[i];if(q.br)continue;const R=14,ci=Math.round((q.x+HALF)/CELL),cj=Math.round((q.z+HALF)/CELL);
    for(let j=Math.max(0,cj-R);j<=Math.min(N,cj+R);j++)for(let k=Math.max(0,ci-R);k<=Math.min(N,ci+R);k++){const d=Math.hypot(k*CELL-HALF-q.x,j*CELL-HALF-q.z),o=j*G+k;if(d<RD[o]){RD[o]=d;RI[o]=i}}}
  for(let j=0;j<G;j++)for(let i=0;i<G;i++){const o=j*G+i;let h=natural(i*CELL-HALF,j*CELL-HALF);
    if(RI[o]>=0){const q=road.s[RI[o]],y=q.y,X=i*CELL-HALF,Z=j*CELL-HALF;if(y<17&&-(X-q.x)*q.tz+(Z-q.z)*q.tx<0&&(RI[o]<A[3]||RI[o]>A[16]-20)&&Math.hypot(X-1300,Z-310)>95)h=Math.min(h,y-1.2-RD[o]*.055);h=lerp(y-.5,h,sstep(22,lerp(62,165,sstep(12,60,y)),RD[o]))}H[o]=h}
  flattenSide()}
function ground(x,z){const u=(x+HALF)/CELL,v=(z+HALF)/CELL,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=N||j>=N)return-22;
  const a=u-i,b=v-j,o=j*G+i;return a+b<1?H[o]+(H[o+1]-H[o])*a+(H[o+G]-H[o])*b:H[o+G+1]+(H[o+G]-H[o+G+1])*(1-a)+(H[o+1]-H[o+G+1])*(1-b)}
// 最寄りの道路: hintがあれば近傍だけ探索
function nearRoad(x,z,hint=-1){let bi=-1,bd=1e9;const t=i=>{const q=road.s[i],d=(q.x-x)**2+(q.z-z)**2;if(d<bd){bd=d;bi=i}};
  if(hint>=0){for(let k=-14;k<=14;k++)t((hint+k+road.n)%road.n);if(bd>1600)hint=-1}
  if(hint<0){bd=1e9;for(let i=0;i<road.n;i++)t(i)}
  const q=road.s[bi],dx=x-q.x,dz=z-q.z,al=dx*q.tx+dz*q.tz,nb=road.s[(bi+(al>0?1:-1)+road.n)%road.n];
  return{i:bi,lat:-dx*q.tz+dz*q.tx,d:Math.sqrt(bd),y:lerp(q.y,nb.y,clamp(Math.abs(al)/road.ds,0,1)),br:q.br}}
function surface(x,z,nr){const y=surfMain(x,z,nr);let b=nr.br?0:sstep(4.2,7,Math.abs(nr.lat)),r=y;if(b<=0||sideDist(x,z)>9)return y;const g=Math.max(ground(x,z),0);for(let k=1;k<ROADS.length;k++){const n=nearOn(ROADS[k],x,z),w=sstep(4.2,7,Math.abs(n.lat));if(n.d<9&&w<b){b=w;r=lerp(n.y,g,w)}}return r}
function surfMain(x,z,nr){let g=Math.max(ground(x,z),0);if((x-LAKE.x)**2+(z-LAKE.z)**2<(LAKE.r+30)**2)g=Math.max(g,LAKE.y);
  if(nr.d>30)return g;const l=Math.abs(nr.lat);return nr.br?(l<5.4?nr.y:g):lerp(nr.y,g,sstep(4.2,7,l))}

// ---- テクスチャ ----
function canvas(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return c}
function tex(w,h,fn,o={}){const t=new THREE.CanvasTexture(canvas(w,h,fn));t.colorSpace=o.raw?THREE.NoColorSpace:THREE.SRGBColorSpace;if(o.rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=o.an||1;return t}
const noiseTex=tex(256,256,(g,w)=>{const d=g.createImageData(w,w),L=(x,y,f)=>{const i=Math.floor(x*f),j=Math.floor(y*f);let u=x*f-i,v=y*f-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const h=(a,b)=>hash((a%f)+f*7,(b%f)+f*13);return lerp(lerp(h(i,j),h(i+1,j),u),lerp(h(i,j+1),h(i+1,j+1),u),v)};
  for(let y=0;y<w;y++)for(let x=0;x<w;x++){const o=(y*w+x)*4,a=x/w,b=y/w;let s=0,m=.5;for(const f of[4,8,16,32,64]){s+=L(a,b,f)*m;m*=.5}
    d.data[o]=s*262;let q=0;m=.5;for(const f of[8,16,32,64,128]){q+=L(b,a,f)*m;m*=.5}d.data[o+1]=q*262;d.data[o+2]=L(a,b,128)*255;d.data[o+3]=255}g.putImageData(d,0,0)},{rep:1,raw:1});
const grainTex=tex(256,256,(g,w)=>{g.fillStyle='#e6e6e6';g.fillRect(0,0,w,w);for(let i=0;i<5200;i++){const v=205+rnd()*50|0;g.fillStyle=`rgba(${v},${v},${v-6},.6)`;g.fillRect(rnd()*w,rnd()*w,1+rnd()*4,1+rnd()*4)}},{rep:1,an:4});
const roadTex=tex(256,512,(g,w,h)=>{g.fillStyle='#6d7072';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=88+rnd()*46|0;g.fillStyle=`rgba(${v},${v},${v+3},.5)`;g.fillRect(rnd()*w,rnd()*h,1.5,2.5)}
  g.fillStyle='#0001';g.fillRect(48,0,26,h);g.fillRect(w-74,0,26,h);g.fillRect(92,0,16,h);
  g.fillStyle='#f3f1e6';g.fillRect(13,0,6,h);g.fillRect(w-19,0,6,h);g.fillRect(w/2-3,0,6,h*.5)},{rep:1,an:8});
const glowTex=tex(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.25,'#ffffff88');r.addColorStop(1,'#ffffff00');g.fillStyle=r;g.fillRect(0,0,64,64)});
function plant(kind){return tex(256,192,(g,w,h)=>{for(let i=0;i<(kind==='grass'?46:kind==='himawari'?5:26);i++){const x=14+rnd()*(w-28),top=kind==='himawari'?26+rnd()*40:kind==='grass'?60+rnd()*90:30+rnd()*80,b=x+(rnd()-.5)*26;
  g.strokeStyle=kind==='grass'?`hsl(0 0% ${62+rnd()*36}%)`:`hsl(${92+rnd()*22} 45% ${28+rnd()*14}%)`;g.lineWidth=kind==='himawari'?6:3.4;g.beginPath();g.moveTo(b,h);g.quadraticCurveTo(b,(h+top)/2,x,top);g.stroke();
  if(kind==='himawari'){g.fillStyle='#4d8a35';for(let k=0;k<3;k++){g.beginPath();g.ellipse(b+(k%2?16:-16),h-26-k*28,18,9,k%2?-.5:.5,0,7);g.fill()}
    for(let k=0;k<15;k++){g.save();g.translate(x,top);g.rotate(k*.42);g.fillStyle=k%2?'#ffc820':'#f7ad0f';g.beginPath();g.ellipse(18,0,11,5,0,0,7);g.fill();g.restore()}g.fillStyle='#5b3514';g.beginPath();g.arc(x,top,12,0,7);g.fill()}
  if(kind==='nanohana'){for(let k=0;k<14;k++){g.fillStyle=k%3?'#ffe02e':'#f2c70c';g.beginPath();g.arc(x+(rnd()-.5)*24,top+rnd()*30-4,4.4,0,7);g.fill()}}
  if(kind==='cosmos'){const c=['#f28fb8','#e0559a','#fbe3ee'][i%3];for(let k=0;k<8;k++){g.save();g.translate(x,top);g.rotate(k*.785);g.fillStyle=c;g.beginPath();g.ellipse(9,0,7.5,4.4,0,0,7);g.fill();g.restore()}g.fillStyle='#f2c12e';g.beginPath();g.arc(x,top,4,0,7);g.fill()}}},{an:2})}

// ---- 形状ユーティリティ ----
function merge(list){let n=0;const gs=list.map(([g,c,m])=>{g=g.index?g.toNonIndexed():g.clone();if(m)g.applyMatrix4(m);n+=g.attributes.position.count;return[g,C(c)]});
  const p=new Float32Array(n*3),q=new Float32Array(n*3),r=new Float32Array(n*3);let o=0;
  for(const[g,c]of gs){p.set(g.attributes.position.array,o*3);q.set(g.attributes.normal.array,o*3);for(let i=0;i<g.attributes.position.count;i++)c.toArray(r,(o+i)*3);o+=g.attributes.position.count}
  const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.BufferAttribute(p,3));b.setAttribute('normal',new THREE.BufferAttribute(q,3));b.setAttribute('color',new THREE.BufferAttribute(r,3));return b}
const M4=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz));
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d), cyl=(a,b,h,s=8)=>new THREE.CylinderGeometry(a,b,h,s);
const lam=(o={})=>new THREE.MeshLambertMaterial(o), vlam=(o={})=>lam({vertexColors:true,...o});
function blob(r,x,y,z,s=.18){const g=new THREE.IcosahedronGeometry(r,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),k=1+(hash(Math.round(X*50),Math.round(Y*50+Z*77))-.5)*s*2;p.setXYZ(i,X*k,Y*k*.88,Z*k)}g.translate(x,y,z);return g}
const cells=[];// 距離による表示切替
const tmpC=new THREE.Color();
function inst(geo,mat,items,{cell=450,far=1e9,cast=false,recv=false,clr=7}={}){const m={},out=[];if(clr)items=items.filter(t=>sideDist(t.x,t.z)>=clr&&!blocked(t.x,t.z,clr));for(const t of items){const k=Math.floor(t.x/cell)+','+Math.floor(t.z/cell);(m[k]=m[k]||[]).push(t)}
  for(const k in m){const a=m[k],q=new THREE.InstancedMesh(geo,mat,a.length);a.forEach((t,i)=>q.setMatrixAt(i,M4(t.x,t.y,t.z,t.rx||0,t.ry||0,t.rz||0,t.s||1,t.sy||t.s||1,t.sz||t.s||1)));
    q.items=a;q.castShadow=cast;q.receiveShadow=recv;q.matrixAutoUpdate=false;q.computeBoundingSphere();scene.add(q);out.push(q);if(far<1e9)cells.push({q,far,c:q.boundingSphere.center,r:q.boundingSphere.radius})}
  return out}
function paint(meshes,fn){for(const q of meshes){q.items.forEach((t,i)=>q.setColorAt(i,fn(t,tmpC)));q.instanceColor.needsUpdate=true}}
// 道に沿った帯: prof(t,i)が[横,高さ]の列を返す
function ribbon(i0,i1,prof,mat,{vlen=12,cast=false,recv=true,step=1,R=road}={}){const pos=[],uv=[],idx=[],rows=Math.ceil((i1-i0)/step);let w=0;
  for(let r=0;r<=rows;r++){const i=Math.min(i0+r*step,i1),pr=prof((i-i0)/(i1-i0),i);w=pr.length;for(let k=0;k<w;k++){const q=at(i,pr[k][0],pr[k][1],R);pos.push(q.x,q.y,q.z);uv.push(pr[k][2]??k/(w-1),i*R.ds/vlen)}
    if(r<rows)for(let k=0;k<w-1;k++){const a=r*w+k;idx.push(a,a+1,a+w,a+1,a+w+1,a+w)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat);m.castShadow=cast;m.receiveShadow=recv;scene.add(m);return m}

// ---- 空・海 ----
const SKY={top:{value:C('#2f7fd0')},hor:{value:C('#bfe0ef')},sun:{value:new THREE.Vector3(0,1,0)},sunC:{value:C('#fff')},moon:{value:new THREE.Vector3(-.45,.55,-.7).normalize()},night:{value:0},cover:{value:.3},cloudC:{value:C('#fff')},nt:{value:noiseTex},time:U.time};
const sky=new THREE.Mesh(new THREE.SphereGeometry(5000,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:SKY,
 vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 d;uniform vec3 top,hor,sun,sunC,moon,cloudC;uniform float night,cover,time;uniform sampler2D nt;
 float h3(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
 void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,pow(y,.52));float s=max(dot(v,sun),0.);
 c+=sunC*(pow(s,6.)*.16+pow(s,90.)*.35)*(1.-cover*.8);
 float st=0.;if(night>.05){vec3 p=v*210.;vec3 f=floor(p);float r=h3(f);st=step(.9965,r)*smoothstep(.5,.1,length(fract(p)-.5))*night*(.5+.5*sin(time*2.+r*900.));}
 float disc=smoothstep(.99955,.9998,s);float mn=smoothstep(.9994,.9996,dot(v,moon))*night;
 c+=vec3(st)*smoothstep(.02,.25,y);c=mix(c,vec3(1.,.97,.85),max(disc*(1.-night),mn));
 if(v.y>.01){vec2 u=v.xz/(v.y+.18)*.11+time*.0007;float n=texture2D(nt,u).r*.62+texture2D(nt,u*2.7+.3).g*.38;
  float e=mix(.66,.22,cover),k=smoothstep(e,e+.2,n)*smoothstep(.01,.16,v.y);float n2=texture2D(nt,u+sun.xz*.012).r;
  vec3 cc=mix(cloudC*.78,cloudC,smoothstep(-.12,.12,n-n2+.05));c=mix(c,mix(hor,cc,smoothstep(.0,.3,y)),k*mix(.85,.97,cover));}
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}));sky.renderOrder=-1;sky.frustumCulled=false;scene.add(sky);
let shoreTex;
const seaU={...SKY,fogD:{value:.0003},light:{value:1},wind:{value:1}};
function waterMat(isSea){return new THREE.ShaderMaterial({uniforms:{...seaU,shore:{value:shoreTex}},defines:isSea?{SEA:1}:{},
 vertexShader:`varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`varying vec3 w;uniform vec3 top,hor,sun,sunC,moon;uniform float time,fogD,night,light,cover;uniform sampler2D nt,shore;
 void main(){vec3 v=cameraPosition-w;float D=length(v);v/=D;float near=exp(-D*.0022);
 vec2 a=texture2D(nt,w.xz*.021+time*vec2(.011,.007)).rg-.5,b=texture2D(nt,w.xz*.0057-time*vec2(.004,.006)).rg-.5;
 vec2 e=(texture2D(nt,w.zx*.11+time*vec2(.03,-.021)).rg-.5)*exp(-D*.018)*.7;
 vec3 n=normalize(vec3((a.x*near+b.x+e.x)*.42,1.,(a.y*near+b.y+e.y)*.42));float f=pow(1.-max(dot(n,v),0.),4.);f=clamp(.06+f*.85,0.,1.);
 vec3 deep=vec3(.012,.13,.21),shal=vec3(.09,.46,.47);float foam=0.;vec3 base=mix(deep,shal,.25);
 #ifdef SEA
 vec2 u=(w.xz+1800.)/3600.;float h=texture2D(shore,u).r*40.-20.;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)h=-20.;
 float dep=clamp(-h/7.,0.,1.);base=mix(shal,deep,dep);float wv=sin(h*2.6+time*.9+a.x*5.);foam=smoothstep(.55,.95,wv)*smoothstep(-3.4,-.5,h)*(.5+a.y)+smoothstep(-.55,-.1,h)*.6;
 #endif
 vec3 r=reflect(-v,n);vec3 c=mix(base*light,mix(hor,top,pow(max(r.y,0.),.6)),f);
 vec3 L=night>.6?moon:sun;float g=pow(max(dot(r,L),0.),160.);c+=sunC*g*1.2*(1.-cover);
 c=mix(c,vec3(.95)*max(light,.1),clamp(foam,0.,.85));
 float fg=1.-exp(-fogD*fogD*D*D);c=mix(c,hor,fg);gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`})}

// ---- 季節 ----
const SEASON=[
 {n:'春',grass:['#93b956','#6d9c45'],wild:['#5f8a42','#7c9a55'],snow:255,paddy:'#7fb4c4',tuft:'#a9cf62',flower:'nanohana'},
 {n:'夏',grass:['#6fae45','#4d8f3a'],wild:['#437a37','#5d8c41'],snow:420,paddy:'#6fbf45',tuft:'#86c24a',flower:'himawari'},
 {n:'秋',grass:['#c0a652','#9d9148'],wild:['#a0733a','#8d8344'],snow:285,paddy:'#e0b545',tuft:'#d9bd6a',flower:'cosmos'},
 {n:'冬',grass:['#eef3f5','#dfe7ea'],wild:['#cfd9dc','#e8eef0'],snow:4,paddy:'#edf3f6',tuft:'#d8d3bd',flower:null}];
const terr=[],set={};let tCol;
const PICK={con(t,c,s){return s===3?c.set('#4c6b5f').lerp(C('#f4f8fa'),.45+t.r*.4):c.setHSL(.36+t.r*.05,.36,.2+t.r*.1)},
 broad(t,c,s){return s===0?c.setHSL(.22+t.r*.07,.5,.4+t.r*.1):s===1?c.setHSL(.27+t.r*.06,.46,.28+t.r*.09):s===2?c.setHSL(.015+t.r*.115,.76,.42+t.r*.1):c.set('#e3eaed').lerp(C('#9a8f86'),t.r*.4)},
 cherry(t,c,s){return s===0?c.setHSL(.945,.9,.79+t.r*.08):s===1?c.setHSL(.29,.42,.33+t.r*.07):s===2?c.setHSL(.02+t.r*.05,.72,.45):c.set('#eef3f5')}};
function applySeason(s){const S=SEASON[s],g1=C(S.grass[0]),g2=C(S.grass[1]),w1=C(S.wild[0]),w2=C(S.wild[1]),sand=C(s===3?'#ece7da':'#ead7a6'),wet=C('#b79f74'),rock=C(s===3?'#a9aaa8':'#8f8a7b'),sn=C('#f6fafc'),c=new THREE.Color();
  for(let j=0;j<G;j++)for(let i=0;i<G;i++){const o=j*G+i,x=i*CELL-HALF,z=j*CELL-HALF,h=H[o],n=noise(x/55,z/55)*.5+.5,gx=(H[o+(i<N?1:0)]-H[o-(i>0?1:0)])/24,gz=(H[o+(j<N?G:0)]-H[o-(j>0?G:0)])/24,sl=Math.hypot(gx,gz);
    c.copy(g1).lerp(g2,n);const wd=sstep(35,120,RD[o])*sstep(10,40,h);tmpC.copy(w1).lerp(w2,n);c.lerp(tmpC,wd);
    c.lerp(rock,sstep(.62,1.05,sl));if(h<4)c.lerp(sand,sstep(4,2.4,h));if(h<.3)c.lerp(wet,sstep(.4,-2,h));
    c.lerp(sn,sstep(S.snow-20,S.snow+45,h+n*40)*sstep(1.3,.7,sl)*(s===3?.8:1));c.toArray(tCol.array,o*3)}
  tCol.needsUpdate=true;terr.forEach(t=>{const a=t.geometry.attributes.color,m=t.map;for(let k=0;k<m.length;k++){a.array[k*3]=tCol.array[m[k]*3];a.array[k*3+1]=tCol.array[m[k]*3+1];a.array[k*3+2]=tCol.array[m[k]*3+2]}a.needsUpdate=true});
  for(const k in PICK)paint(set[k],(t,c)=>PICK[k](t,c,s));
  set.paddyM.color.set(S.paddy);set.paddyM.shininess=s===0?90:8;set.paddyM.specular.set(s===0?'#8fa9b0':'#111');set.paddyM.map=s===0?null:set.rowTex;set.paddyM.needsUpdate=true;
  set.tuftM.color.set(S.tuft);set.flowers.forEach(q=>q.off=!S.flower);if(S.flower){set.flowerM.map=set.fT[S.flower];set.flowerM.needsUpdate=true}
  set.edgeM.color.set(S.grass[1]);seasonX(s);paint(set.roof,(t,c)=>c.set(s===3?'#eef3f6':['#4a5f70','#3f4d57','#9a4f38','#56707a'][t.r*4|0]));}

// ---- 風景の組み立て ----
const lampPts=[],spin=[],drift=[],nightMats=[];
function build(){
  sites();
  // 地形
  tCol=new THREE.BufferAttribute(new Float32Array(G*G*3),3);
  const tm=vlam({map:grainTex}),K=30;
  for(let cj=0;cj<N/K;cj++)for(let ci=0;ci<N/K;ci++){const pos=[],nor=[],uv=[],map=[],idx=[],w=K+1;let mx=-99;
    for(let j=0;j<w;j++)for(let i=0;i<w;i++){const a=ci*K+i,b=cj*K+j,o=b*G+a,x=a*CELL-HALF,z=b*CELL-HALF;mx=Math.max(mx,H[o]);pos.push(x,H[o],z);map.push(o);uv.push(x/15,z/15);
      const gx=(H[o+(a<N?1:0)]-H[o-(a>0?1:0)])/24,gz=(H[o+(b<N?G:0)]-H[o-(b>0?G:0)])/24,l=Math.hypot(gx,gz,1);nor.push(-gx/l,1/l,-gz/l);
      if(i<K&&j<K){const q=j*w+i;idx.push(q,q+w,q+1,q+1,q+w,q+w+1)}}
    if(mx<-6)continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(pos.length),3));g.setIndex(idx);
    const m=new THREE.Mesh(g,tm);m.map=map;m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m);terr.push(m)}
  // 水
  const sd=new Uint8Array(G*G*4);for(let o=0;o<G*G;o++){sd[o*4]=clamp((H[o]+20)/40*255,0,255);sd[o*4+3]=255}
  shoreTex=new THREE.DataTexture(sd,G,G);shoreTex.magFilter=shoreTex.minFilter=THREE.LinearFilter;shoreTex.needsUpdate=true;
  const sea=new THREE.Mesh(new THREE.CircleGeometry(5200,48),waterMat(true));sea.rotation.x=-Math.PI/2;sea.frustumCulled=false;scene.add(sea);set.sea=sea;
  const lk=new THREE.Mesh(new THREE.CircleGeometry(LAKE.r+45,48),waterMat(false));lk.rotation.x=-Math.PI/2;lk.position.set(LAKE.x,LAKE.y,LAKE.z);scene.add(lk);
  // 道路
  set.roadM=new THREE.MeshPhongMaterial({map:roadTex,shininess:4,specular:'#000'});set.edgeM=lam({map:grainTex});
  for(let i=0;i<road.n;i+=80)ribbon(i,Math.min(i+80,road.n),()=>[[-3.9,0,0],[3.9,0,1]],set.roadM);
  const dirt=lam({color:'#b9b09a',map:grainTex});
  let a=0;const segs=[];for(let i=1;i<=road.n;i++)if(i===road.n||road.s[i].br!==road.s[a].br){segs.push([a,i,road.s[a].br]);a=i}
  const [b0,b1]=segs.find(q=>q[2]);
  for(const[p,q,br]of segs)if(!br)for(const s of[-1,1]){const o=(x,y,u)=>[x*s,y,u];ribbon(p,q,()=>s>0?[o(3.9,0,0),o(4.7,-.05,.1)]:[o(4.7,-.05,.1),o(3.9,0,0)],dirt,{vlen:4});ribbon(p,q,()=>s>0?[o(4.7,-.05,0),o(8.5,-1.1,.5)]:[o(8.5,-1.1,.5),o(4.7,-.05,0)],set.edgeM,{vlen:8,step:2})}
  // ガードレール
  const railM=lam({color:'#f2f1ea',side:2}),posts=[];
  const rail=(i0,i1,l)=>{if(i1-i0<2)return;for(const s of[...BUS.stops,{i:AIR.i}])if(l<0&&s.i>i0-3&&s.i<i1+3){rail(i0,s.i-3,l);rail(s.i+3,i1,l);return}ribbon(i0,i1,()=>[[l,.42],[l,.6],[l,.78]],railM,{cast:true});for(let i=i0;i<=i1;i++)posts.push({...at(i,l,.3),ry:0})};
  for(const[p,q]of[[0,A[3]],[A[9],mix(10,11,.2)],[mix(10,11,.62),A[13]],[A[16],b0-1],[b1+1,road.n]])rail(p,q,-4.6);
  inst(cyl(.06,.06,.95,5),railM,posts,{far:260});
  // あかね大橋
  const red=lam({color:'#d8432b',side:2}),con=lam({color:'#cfcabd',side:2}),bl=b1-b0,hang=[],pier=[];
  ribbon(b0,b1,()=>[[-6.2,.35],[-6.2,-1.3],[6.2,-1.3],[6.2,.35],[5.3,.35],[5.3,0],[3.8,-.03]],con,{cast:true});ribbon(b0,b1,()=>[[-3.8,-.03],[-5.3,0],[-5.3,.35],[-6.2,.35]],con);
  for(const l of[-5.8,5.8]){const y=t=>-5+44*4*t*(1-t);ribbon(b0,b1,t=>[[l-.55,y(t)],[l+.55,y(t)],[l+.55,y(t)+1.7],[l-.55,y(t)+1.7],[l-.55,y(t)]],red,{cast:true});
    ribbon(b0,b1,()=>[[l,.35],[l,1.15],[l+.12,1.15],[l+.12,.35]],red);
    for(let i=b0+4;i<b1-3;i+=3){const t=(i-b0)/bl,h=y(t);if(h>2)hang.push({...at(i,l,h/2),s:1,sy:h,sz:1})}}
  for(let i=b0+8;i<b1-7;i+=6){const t=(i-b0)/bl,h=-5+176*t*(1-t);if(h>9){const q=at(i,0,h+1);hang.push({...q,rz:0,beam:1})}}
  inst(box(.14,1,.14),red,hang.filter(q=>!q.beam));inst(box(11.6,.7,.7),red,hang.filter(q=>q.beam).map(q=>({...q,ry:Math.atan2(q.tx,q.tz)})));
  for(const f of[.03,.97]){const q=at(b0+bl*f,0,-13);pier.push({...q,ry:Math.atan2(q.tx,q.tz)})}inst(box(13,24,5),con,pier);
  // 洞門
  const g0=mix(10,11,.22),g1=mix(10,11,.6),gm=lam({color:'#c4c0b3',side:2}),pil=[];
  ribbon(g0,g1,()=>[[-5.6,5.4],[5.4,5.6],[5.4,-1]],gm,{cast:true});ribbon(g0,g1,()=>[[-6,5.3],[-6,6.3],[9,7.2]],set.edgeM,{cast:true});
  for(let i=g0;i<=g1;i+=2)pil.push({...at(i,-5.4,2.2),ry:Math.atan2(at(i).tx,at(i).tz)});inst(box(.6,6.6,.8),gm,pil,{cast:true});
  // 木
  const inF=(x,z,i,d)=>{const k=zoneOf(i);return(k===5&&d<92)||(k===1&&d<100)||(k===2&&d<60)};
  const con_=[],bro=[],che=[],rocks=[],palms=[];
  const tryTree=(x,z,big)=>{const u=Math.round((x+HALF)/CELL),v=Math.round((z+HALF)/CELL);if(u<1||v<1||u>=N||v>=N)return;const o=v*G+u,h=ground(x,z);if(h<3.4||RD[o]<16)return;
    if(Math.hypot(x-LAKE.x,z-LAKE.z)<LAKE.r+22||h<LAKE.y+1.5&&Math.hypot(x-LAKE.x,z-LAKE.z)<LAKE.r+60)return;if(chan(x,z)<120)return;if(RI[o]>=0&&inF(x,z,RI[o],RD[o]))return;if(Math.abs(x-1300)<60&&Math.abs(z-310)<60)return;if(h>250+rnd()*40)return;if(sideDist(x,z)<11)return;for(const e of EXCL)if((x-e[0])**2+(z-e[1])**2<e[2])return;
    const t={x,y:h-.3,z,ry:rnd()*6.3,s:(big?1.15:.85)+rnd()*.6,r:rnd()},p=sstep(28,78,h)*.85+noise(x/120,z/120)*.35;t.sy=t.s*(.9+rnd()*.35);t.sz=t.s;(rnd()<p?con_:bro).push(t)};
  for(let i=0;i<9000;i++){const q=at(rnd()*road.n,(rnd()<.5?-1:1)*(16+Math.pow(rnd(),1.5)*190));if(q.br)continue;const ni=nearIdx(q.x,q.z),z=zoneOf(ni),qq=road.s[ni],sea=-(q.x-qq.x)*qq.tz+(q.z-qq.z)*qq.tx<0;if((z===0||z===6)&&(sea||rnd()<.62))continue;if(z===3&&!sea&&Math.hypot(q.x-LAKE.x,q.z-LAKE.z)<LAKE.r+125&&rnd()<.88)continue;tryTree(q.x,q.z)}
  for(let i=0;i<4200;i++)tryTree((rnd()-.5)*3000,(rnd()-.5)*3000,1);
  const row=(i0,i1,st,l,f)=>{for(let i=i0;i<i1;i+=st)for(const s of l){const q=at(i,s);if(!q.br)f({x:q.x,y:ground(q.x,q.z)-.2,z:q.z,ry:rnd()*6.3,s:.95+rnd()*.3,r:rnd()})}};
  row(ZONES[2][0],mix(7,8,.7),6,[-9.5,9.5],t=>che.push(t));row(mix(4,5,.2),ZONES[2][0],14,[-9.5],t=>che.push(t));row(mix(14,15,.7),A[16],9,[9.5],t=>che.push(t));
  row(0,A[3],8,[9],t=>palms.push(t));row(b1+6,road.n,8,[9],t=>palms.push(t));row(A[16],b0-6,10,[9],t=>palms.push(t));
  const tr=lam({color:'#6b4f3a'}),lf=lam({});
  const cg=merge([[new THREE.ConeGeometry(2.5,5,8),'#fff',M4(0,4.3,0)],[new THREE.ConeGeometry(1.95,4.4,8),'#fff',M4(0,6.9,0,0,.4)],[new THREE.ConeGeometry(1.25,3.6,7),'#fff',M4(0,9.3,0)]]);
  set.con=inst(cg,lf,con_,{cast:true});inst(cyl(.22,.34,3,5).translate(0,1,0),tr,con_,{far:380});
  set.broad=inst(merge([[blob(2.5,0,4.9,0),'#fff'],[blob(1.8,1.5,3.9,.6),'#eee'],[blob(1.6,-1.4,4.1,-.7),'#f4f4f4']]),lf,bro,{cast:true});inst(cyl(.2,.34,3.6,5).translate(0,1.5,0),tr,bro,{far:380});
  set.cherry=inst(merge([[blob(2.2,0,4.6,0,.24),'#fff'],[blob(1.7,1.7,4,.7,.24),'#f6f0f2'],[blob(1.7,-1.6,4.2,-.6,.24),'#fff'],[blob(1.3,.3,4,-1.8,.24),'#f3eaee'],[blob(1.3,-.4,3.9,1.7,.24),'#fff']]),lf,che,{cast:true});
  inst(merge([[cyl(.16,.3,3,6),'#5a4038',M4(0,1.4,0)],[cyl(.09,.14,2,5),'#5a4038',M4(.7,3,.3,0,0,-.8)],[cyl(.09,.14,2,5),'#5a4038',M4(-.7,3,-.3,0,0,.8)]]),vlam(),che,{cast:true,far:700});
  const fr=[];for(let k=0;k<9;k++){const g=new THREE.PlaneGeometry(.95,3.7,2,4),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),r=p.getY(i)+1.85,w=Math.sin(Math.min(1,r/3.7+.12)*3.0)*X;p.setXYZ(i,w,.55*r-.22*r*r-Math.abs(w)*.5,r*.92)}g.computeVertexNormals();fr.push([g,k%2?'#4f9a48':'#3d8540',M4(.55,7.6,0,0,k*.698)])}
  const tk=[];for(let k=0;k<5;k++)tk.push([cyl(.17,.22,1.65,6),k%2?'#a88a66':'#97795a',M4(.015*k*k*1.6,.8+k*1.55,0,0,0,-.03*k)]);
  inst(merge([...tk,...fr]),vlam({side:2}),palms,{cast:true});
  for(let i=0;i<700;i++){const q=at(rnd()*road.n,(rnd()<.5?-1:1)*(14+rnd()*110));if(q.br)continue;const h=ground(q.x,q.z);if(h<-1.5||h>9&&h<60&&rnd()<.75||RDat(q.x,q.z)<13)continue;rocks.push({x:q.x,y:h,z:q.z,ry:rnd()*6,s:.5+rnd()*rnd()*2.6})}
  inst(new THREE.DodecahedronGeometry(1,0),lam({color:'#97938a',flatShading:true}),rocks,{cast:true,far:800});
  // 草と花畑
  const sway=m=>{m.onBeforeCompile=s=>{s.uniforms.time=U.time;s.vertexShader='uniform float time;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x+=sin(time*1.7+instanceMatrix[3].x*.21+instanceMatrix[3].z*.17)*.09*position.y;')};return m};
  const cross=(w,h,k=2)=>{const l=[];for(let i=0;i<k;i++)l.push(new THREE.PlaneGeometry(w,h).translate(0,h/2,0).rotateY(i*Math.PI/k));const p=[],n=[],u=[];l.forEach(g=>{g=g.toNonIndexed();p.push(...g.attributes.position.array);u.push(...g.attributes.uv.array);for(let i=0;i<g.attributes.position.count;i++)n.push(0,1,0)});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));return g};
  // 両面とも上向き法線で照らすため、裏面反転を無効にする
  const flat=m=>{const f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};return m};
  set.tuftM=flat(sway(lam({map:plant('grass'),alphaTest:.45,side:2})));const tuft=[];
  for(let i=0;i<8500;i++){const q=at(rnd()*road.n,(rnd()<.5?-1:1)*(6.6+Math.pow(rnd(),1.4)*24));if(q.br)continue;const h=ground(q.x,q.z);if(h<3.3||RDat(q.x,q.z)<5.5)continue;tuft.push({x:q.x,y:h-.12,z:q.z,ry:rnd()*3,s:.7+rnd()*.7})}
  inst(cross(1.5,.8),set.tuftM,tuft,{cell:150,far:190,recv:true});
  set.fT={nanohana:plant('nanohana'),himawari:plant('himawari'),cosmos:plant('cosmos')};set.flowerM=flat(sway(lam({map:set.fT.nanohana,alphaTest:.4,side:2})));const fl=[];
  for(let i=ZONES[5][0]+6;i<ZONES[6][0]-2;i++)for(const s of[-1,1])for(let l=10.5;l<78;l+=2.6+l*.018){if(s>0&&i>mix(14,15,.65)&&l<13)continue;const q=at(i+(rnd()-.5)*.8,s*(l+rnd()*1.2)),h=ground(q.x,q.z);if(h<4||RDat(q.x,q.z)<9||noise(q.x/40,q.z/40)<-.62)continue;fl.push({x:q.x,y:h-.1,z:q.z,ry:rnd()*3,s:1.05+rnd()*.45})}
  set.flowers=inst(cross(2.6,1.7),set.flowerM,fl,{cell:150,far:520,recv:true});
  // 棚田
  set.rowTex=tex(128,128,(g,w)=>{g.fillStyle='#cfcfcf';g.fillRect(0,0,w,w);for(let i=0;i<16;i++)for(let k=0;k<70;k++){const v=200+rnd()*55|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(i*8+1+rnd()*4,rnd()*w,2.5,5)}},{an:4});set.rowTex.wrapS=set.rowTex.wrapT=THREE.RepeatWrapping;set.rowTex.repeat.set(3,3);
  set.paddyM=new THREE.MeshPhongMaterial({color:'#7fb4c4'});const pd=[],bank=[];
  for(let i=ZONES[1][0];i<ZONES[2][0]-4;i+=9)for(const s of[-1,1])for(let r=0;r<4;r++){const w=30,l=15+w/2+r*(w+3),q=at(i,s*l),d=RDat(q.x,q.z);if(d<l-6)continue;let y=-9,lo=99;for(const[p,o]of[[-15,-15],[15,-15],[-15,15],[15,15],[0,0]]){const h=ground(q.x+q.tx*p-q.tz*o,q.z+q.tz*p+q.tx*o);y=Math.max(y,h);lo=Math.min(lo,h)}if(y-lo>11||lo<3)continue;
    const ry=Math.atan2(q.tx,q.tz);bank.push({x:q.x,y:y-5.6,z:q.z,ry,s:w+1.6,sy:12,sz:33.5});pd.push({x:q.x,y:y+.42,z:q.z,ry,s:w,sy:1,sz:32})}
  cull(bank,25);cull(pd,25);inst(box(1,1,1),set.edgeM,bank,{recv:true});inst(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),set.paddyM,pd,{recv:true});
  // 集落
  const hs=[];for(let i=ZONES[2][0]+3;i<ZONES[3][0]-2;i+=7)for(const s of[-1,1])for(const l of[20,45]){if(rnd()<(l>30?.45:.12))continue;const q=at(i+rnd()*2,s*(l+rnd()*4));if(RDat(q.x,q.z)<l-7)continue;const y=ground(q.x,q.z);hs.push({x:q.x,y,z:q.z,ry:Math.atan2(q.tz*s,-q.tx*s)+(rnd()-.5)*.1,s:1+rnd()*.2,r:rnd(),k:rnd()})}
  for(const[x,z]of[[-820,560],[-1180,560],[-1060,-330],[-780,1020],[980,-60],[1080,330]])hs.push({x,y:ground(x,z),z,ry:rnd()*6,s:1.1,r:rnd(),k:rnd()});
  hs.push(...townHouses());cull(hs,12.5);
  const gable=(w,h,d)=>{const s=new THREE.Shape([new THREE.Vector2(-d/2,0),new THREE.Vector2(d/2,0),new THREE.Vector2(0,h)]);return new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:false}).translate(0,0,-w/2).rotateY(Math.PI/2)};
  const wall=inst(merge([[box(9,3.2,7),'#fff',M4(0,1.6,0)],[box(6,2.4,5.4),'#fff',M4(-.8,4.6,0)],[box(9.1,.7,7.1),'#8a6d52',M4(0,.35,0)],[box(9.4,3,7.4),'#9a958a',M4(0,-1.5,0)],[box(1.5,2.2,.1),'#7a5a40',M4(2.2,1.3,3.55)]]),vlam(),hs,{cast:true});paint(wall,(t,c)=>c.set(['#fbf5e6','#f0e4cb','#e9ecea','#f4e9d8'][t.k*4|0]));
  set.roofM=vlam();const roof=inst(merge([[gable(10.4,1.7,9),'#fff',M4(0,3.1,0)],[gable(7.2,2,7.2),'#fff',M4(-.8,5.7,0)],[box(7.4,.3,.4),'#aaa',M4(-.8,7.7,0)]]),set.roofM,hs,{cast:true});paint(roof,(t,c)=>c.set(['#4a5f70','#3f4d57','#9a4f38','#56707a'][t.r*4|0]));set.roof=roof;
  const win=lam({color:'#56707c',emissive:'#ffc56b',emissiveIntensity:0});nightMats.push([win,1.15]);
  inst(merge([[box(2.4,1.3,.08),'#fff',M4(-1.6,1.9,3.54)],[box(1.6,1.1,.08),'#fff',M4(-2,4.7,2.74)],[box(1.6,1.1,.08),'#fff',M4(.6,4.7,2.74)],[box(.08,1.2,2),'#fff',M4(4.54,1.9,0)],[box(.08,1.2,2),'#fff',M4(-4.54,1.9,.6)],[box(3,1.2,.08),'#fff',M4(0,1.9,-3.54)]]),win,hs);
  // 自動販売機
  const vt=tex(64,128,(g)=>{g.fillStyle='#d9412b';g.fillRect(0,0,64,128);g.fillStyle='#f6fbff';g.fillRect(5,8,54,66);['#2c8f5a','#e8a21c','#2f6fb5','#b03a4e','#6b4a2f'].forEach((c,i)=>{for(let r=0;r<3;r++){g.fillStyle=['#2c8f5a','#e8a21c','#2f6fb5','#b03a4e','#6b4a2f'][(i+r)%5];g.fillRect(9+i*10,13+r*20,6,13)}});g.fillStyle='#222';g.fillRect(8,96,48,18)});
  const vm=lam({map:vt,emissiveMap:vt,emissive:'#fff',emissiveIntensity:.05});nightMats.push([vm,.95]);const vend=[];for(const i of[40,170,ZONES[2][0]+22,ZONES[2][0]+60,A[7]+10,A[17]]){const q=at(i,7.6);vend.push({x:q.x,y:Math.max(ground(q.x,q.z),q.y-.6)+.95,z:q.z,ry:Math.atan2(q.tz,-q.tx)})}inst(box(1.05,1.9,.8),vm,vend,{cast:true});
  // 街灯
  const lp=[];for(let i=0;i<road.n;i+=11){const z=zoneOf(i);if(![0,2,3,6,7].includes(z))continue;const br=road.s[i].br,l=br?-5.9:-5.4,q=at(i,l);lp.push({x:q.x,y:q.y-.4,z:q.z,ry:Math.atan2(-q.tz,q.tx)-Math.PI/2+Math.PI,q});const h=at(i,-3.2,6.35);lampPts.push([h.x,h.y,h.z,1,.82,.55])}
  // 腕は道路側へ向ける
  lp.forEach(t=>{t.ry=Math.atan2(-(t.q.tx),(-t.q.tz))});
  const lampHead=lam({color:'#fff8e0',emissive:'#ffd58a',emissiveIntensity:0});nightMats.push([lampHead,1.4]);
  inst(merge([[cyl(.07,.11,6.8,6),'#35504f',M4(0,3.4,0)],[box(2.3,.1,.1),'#35504f',M4(1.1,6.8,0)]]),vlam(),lp,{cast:true,far:900});inst(box(.75,.14,.3).translate(2,6.7,0),lampHead,lp,{far:900});
  set.poolM=new THREE.MeshBasicMaterial({map:glowTex,color:'#ffc878',transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  set.pools=inst(new THREE.PlaneGeometry(13,13).rotateX(-Math.PI/2),set.poolM,lp.map(t=>{const i=nearIdx(t.q.x,t.q.z),p=at(i,-2,.07),a=at(i-1),b=at(i+1),s=(b.y-a.y)/(2*road.ds),l=Math.hypot(s,1);return{x:p.x,y:p.y,z:p.z,rx:Math.atan2(-s*p.tz,1),rz:Math.asin(s*p.tx/l)}}),{far:420});
  // 電柱と電線
  const pol=[],wire=[];let prev;for(let i=ZONES[1][0]+6;i<A[7]-4;i+=9){const q=at(i,7),g=ground(q.x,q.z),t={x:q.x,y:g,z:q.z,ry:Math.atan2(q.tx,q.tz)};pol.push(t);const w=[-.8,0,.8].map(k=>{const p=at(i,7+k);return[p.x,g+8.2,p.z]});
    if(prev)w.forEach((e,k)=>{const s=prev[k];for(let n=0;n<6;n++)for(const u of[n/6,(n+1)/6])wire.push(lerp(s[0],e[0],u),lerp(s[1],e[1],u)-2.8*u*(1-u),lerp(s[2],e[2],u))});prev=w}
  inst(merge([[cyl(.13,.19,9,6),'#a8a49a',M4(0,4.5,0)],[box(2,.12,.12),'#8a8578',M4(0,8.1,0)],[box(1.3,.12,.12),'#8a8578',M4(0,7.4,0)],[cyl(.24,.24,.7,7),'#8c9290',M4(.4,6.7,0)]]),vlam(),pol,{cast:true,far:900});
  const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(wire,3));scene.add(new THREE.LineSegments(wg,new THREE.LineBasicMaterial({color:'#2f3a3c',transparent:true,opacity:.6})));
  // 案内標識
  ZONES.slice(0,8).forEach((z,k)=>{const n=z[1],t=tex(512,200,(g,w,h)=>{g.fillStyle='#1c5fae';g.beginPath();g.roundRect(0,0,w,h,22);g.fill();g.strokeStyle='#fff';g.lineWidth=8;g.beginPath();g.roundRect(12,12,w-24,h-24,14);g.stroke();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='900 '+(n.length>5?66:84)+'px "Zen Maru Gothic","Yu Gothic",sans-serif';g.fillText(n,w/2,h/2+4)},{an:4});
    const i=k===7?b0-10:z[0]+(k?0:5),q=at(i,-6.6),g=new THREE.Group(),b=new THREE.Mesh(new THREE.PlaneGeometry(3.4,1.33),lam({map:t}));b.position.y=4;const bk=new THREE.Mesh(box(3.4,1.33,.05),lam({color:'#9aa3a4'}));bk.position.set(0,4,-.04);const p=new THREE.Mesh(cyl(.07,.07,5,6),lam({color:'#b9bfbf'}));p.position.set(0,2,-.12);b.castShadow=p.castShadow=true;g.add(b,bk,p);g.position.set(q.x,q.y-.5,q.z);g.rotation.y=Math.atan2(-q.tx,-q.tz)-.12;scene.add(g)});
  // 灯台
  {const g=new THREE.Group(),y=ground(1300,310);g.position.set(1300,y-1,310);const m=new THREE.Mesh(merge([[cyl(2.6,3.9,20,16),'#fdfdf8',M4(0,10,0)],[cyl(3.6,3.3,.6,16),'#d8432b',M4(0,20.2,0)],[cyl(3.02,3.25,3.5,16),'#d8432b',M4(0,14.5,0)],[new THREE.ConeGeometry(2.4,2.2,16),'#d8432b',M4(0,24.6,0)],[box(8,3.4,6),'#fdfdf8',M4(6,1.7,0)],[box(8.6,.5,6.6),'#d8432b',M4(6,3.6,0)]]),vlam());m.castShadow=true;
   const lm=lam({color:'#fffbe8',emissive:'#fff0b8',emissiveIntensity:0});nightMats.push([lm,2]);const l=new THREE.Mesh(cyl(1.6,1.6,3,12),lm);l.position.y=22;g.add(m,l);
   set.beamM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,blending:THREE.AdditiveBlending,uniforms:{o:{value:0}},vertexShader:'varying float r;void main(){r=position.z/260.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float r;uniform float o;void main(){gl_FragColor=vec4(vec3(1.,.93,.7)*o*pow(1.-r,1.6),1.);}'});
   const b=new THREE.Group();for(const s of[1,-1]){const c=new THREE.Mesh(new THREE.CylinderGeometry(16,1,260,14,1,true).rotateX(Math.PI/2).translate(0,0,130),set.beamM);c.scale.z=s;b.add(c)}b.position.y=22;g.add(b);spin.push([b,'y',.5]);set.beam=b;scene.add(g)}
  // 風力発電
  for(const[x,z]of[[620,-90],[690,-330],[560,150],[735,75],[1010,-330]]){const y=ground(x,z),g=new THREE.Group(),w=lam({color:'#fbfbf7'});g.position.set(x,y-2,z);const t=new THREE.Mesh(cyl(.8,1.7,46,10),w);t.position.y=23;const n=new THREE.Mesh(box(2,2,5),w);n.position.set(0,46.5,.6);const h=new THREE.Group();h.position.set(0,46.5,3.6);for(let k=0;k<3;k++){const b=new THREE.Mesh(merge([[box(1.5,20,.25),'#fff',M4(0,11,0,0,0,.02)],[box(.8,6,.24),'#fff',M4(0,22,0)]]),vlam());b.rotation.z=k*2.094;b.castShadow=true;h.add(b)}h.add(new THREE.Mesh(new THREE.SphereGeometry(1.2,10,8),w));t.castShadow=true;g.add(t,n,h);g.rotation.y=.9;scene.add(g);spin.push([h,'z',-.9-rnd()*.3])}
  // 観覧車
  {const q=at(mix(1,2,.45),78),y=ground(q.x,q.z),g=new THREE.Group(),R=27,w=new THREE.Group(),st=lam({color:'#fdf8ee'}),rd=lam({color:'#e2492f'});g.position.set(q.x,y,q.z);w.position.y=R+6;
   for(const z of[-1.6,1.6]){const t=new THREE.Mesh(new THREE.TorusGeometry(R,.32,6,56),st);t.position.z=z;w.add(t);const t2=new THREE.Mesh(new THREE.TorusGeometry(R*.62,.2,5,40),rd);t2.position.z=z;w.add(t2)}
   const sp=[];for(let k=0;k<16;k++)for(const z of[-1.6,1.6])sp.push([box(.18,R,.18),'#fdf8ee',M4(Math.sin(k*.3927)*R/2,Math.cos(k*.3927)*R/2,z,0,0,-k*.3927)]);w.add(new THREE.Mesh(merge(sp),vlam()));
   const cg=merge([[cyl(1.35,1.2,1.1,10),'#fff',M4(0,-2.5,0)],[cyl(1.35,1.35,1,10),'#bfe2ea',M4(0,-1.45,0)],[new THREE.ConeGeometry(1.6,.8,10),'#fff',M4(0,-.6,0)]]),cc=['#e2492f','#f4b62c','#2f9c95','#f28fb0'];set.gond=[];for(let k=0;k<16;k++){const c=new THREE.Mesh(cg,vlam({color:cc[k%4],emissive:cc[k%4],emissiveIntensity:0}));nightMats.push([c.material,.75]);c.position.set(Math.sin(k*.3927)*R,Math.cos(k*.3927)*R,0);w.add(c);set.gond.push(c)}
   const lg=[];for(const x of[-1,1])for(const z of[-3,3])lg.push([box(.8,R+8.5,.8),'#0f6b6b',M4(x*6.6,(R+6)/2,z,0,0,x*.4)]);const L=new THREE.Mesh(merge([...lg,[cyl(.9,.9,7,10),'#0f6b6b',M4(0,R+6,0,Math.PI/2)],[cyl(12,12.5,1.2,24),'#e8dfca',M4(0,-.1,0)]]),vlam());L.castShadow=true;g.add(w,L);g.rotation.y=Math.atan2(-q.tz,q.tx)+.5;scene.add(g);set.wheel=w;w.traverse(o=>{if(o.isMesh)o.castShadow=true});spin.push([w,'z',.07])}
  // 鳥居
  {const g=new THREE.Mesh(merge([[cyl(.5,.6,11,10),'#d8432b',M4(-4,4.5,0,0,0,-.03)],[cyl(.5,.6,11,10),'#d8432b',M4(4,4.5,0,0,0,.03)],[box(11,.7,.8),'#d8432b',M4(0,7.6,0)],[box(13.4,.7,1.1),'#d8432b',M4(0,10,0)],[box(14.4,.45,1.5),'#2a2f33',M4(0,10.6,0)],[box(.7,1.8,.5),'#2a2f33',M4(0,8.8,0)]]),vlam());g.position.set(-705,50,-262);g.rotation.y=Math.PI/2+.1;g.castShadow=true;scene.add(g);
   const f=[];for(let k=0;k<7;k++){const a=k*.9;f.push({x:-560+Math.cos(a)*110,y:50.1,z:-250+Math.sin(a*1.7)*90,ry:a,s:1})}}
  // 気球・ヨット・遠くの島・かもめ
  const bal=(x,y,z,c)=>{const s=new THREE.SphereGeometry(7,16,12),p=s.attributes.position,col=[];const q=c.map(C);for(let i=0;i<p.count;i++){const Y=p.getY(i);if(Y<0){const k=1-(Y/7)**2*.55;p.setXYZ(i,p.getX(i)*k,Y*1.28,p.getZ(i)*k)}}const g=s.toNonIndexed();for(let i=0;i<g.attributes.position.count;i+=3){let X=0,Z=0;for(let k=0;k<3;k++){X+=g.attributes.position.getX(i+k);Z+=g.attributes.position.getZ(i+k)}const k=q[Math.floor((Math.atan2(Z,X)/6.2832+1)*8)%q.length];for(let j=0;j<3;j++)col.push(k.r,k.g,k.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
    const G0=new THREE.Group();G0.add(new THREE.Mesh(g,vlam({side:2})),new THREE.Mesh(merge([[box(1.7,1.3,1.7),'#9b6d3f',M4(0,-12.5,0)],[cyl(.03,.03,4,4),'#543',M4(.8,-10.3,.8)],[cyl(.03,.03,4,4),'#543',M4(-.8,-10.3,-.8)]]),vlam()));G0.position.set(x,y,z);scene.add(G0);drift.push([G0,x,y,z,rnd()*6])};
  bal(-560,150,-120,['#e2492f','#fff5e0']);bal(-690,125,60,['#2f9c95','#f4d35e']);bal(760,120,-420,['#f4b62c','#fff5e0','#e2492f']);bal(980,105,-180,['#f28fb0','#fff5e0']);bal(-250,120,1420,['#3b7fc4','#fff5e0']);
  const sail=[];for(const[x,z,a]of[[150,1560,.4],[-420,1650,1.2],[-800,1500,2],[1500,700,.2],[1620,250,1.4],[620,1750,2.6]])sail.push({x,y:.3,z,ry:a,s:1.5});
  const tri=(a,b,c)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([...a,...b,...c],3));g.computeVertexNormals();return g};
  inst(merge([[box(1.8,.9,6),'#fff',M4(0,.3,0)],[cyl(.07,.07,9,5),'#8a6d52',M4(0,5,.4)],[tri([0,1.4,.2],[0,1.4,-3.4],[0,9.2,.2]),'#fff'],[tri([0,1.4,.7],[0,1.4,3.2],[0,8,.6]),'#e2492f']]),vlam({side:2}),sail);
  const isl=[];for(const[x,z,s,y]of[[2600,2600,420,.32],[3200,1500,300,.4],[-1600,3300,520,.25],[900,3700,360,.45],[-3300,900,480,.3],[-2900,-2100,520,.4],[2500,-2600,560,.36]])isl.push({x,y:-20,z,s,sy:s*y,ry:rnd()*6});
  inst(blob(1,0,0,0,.28),lam({color:'#5f8a5c'}),isl,{cell:9000});
  set.gulls=[];const wm=lam({color:'#fff',side:2,emissive:'#888'});for(let i=0;i<9;i++){const g=new THREE.Group();for(const s of[-1,1]){const w=new THREE.Mesh(tri([0,0,.35],[0,0,-.3],[1.5*s,.12,-.15]),wm);g.add(w)}g.add(new THREE.Mesh(new THREE.ConeGeometry(.14,1.1,5).rotateX(Math.PI/2),wm));g.u=[rnd()*6.3,18+rnd()*40,11+rnd()*16,.12+rnd()*.14];scene.add(g);set.gulls.push(g)}
  // 夜の光の粒
  for(let k=0;k<90;k++){}const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(lampPts.flatMap(p=>p.slice(0,3)),3));pg.setAttribute('color',new THREE.Float32BufferAttribute(lampPts.flatMap(p=>p.slice(3)),3));
  set.glowM=new THREE.PointsMaterial({map:glowTex,size:5,vertexColors:true,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});scene.add(new THREE.Points(pg,set.glowM));
}
function RDat(x,z){const u=Math.round((x+HALF)/CELL),v=Math.round((z+HALF)/CELL);if(u<0||v<0||u>N||v>N)return 999;const i=RI[v*G+u];if(i<0)return 999;let b=1e9;for(let k=-10;k<=10;k++){const q=road.s[(i+k+road.n)%road.n];b=Math.min(b,(q.x-x)**2+(q.z-z)**2)}return Math.sqrt(b)}
function nearIdx(x,z){const u=clamp(Math.round((x+HALF)/CELL),0,N),v=clamp(Math.round((z+HALF)/CELL),0,N),i=RI[v*G+u];return i<0?0:i}
// ---- 雨と雪 ----
const fallU={cam:{value:new THREE.Vector3()},time:U.time,amt:{value:0},lum:{value:1},col:{value:C('#fff')},siz:{value:90},vel:{value:new THREE.Vector3()}};
const rain=(()=>{const n=1500,p=[],e=[];for(let i=0;i<n;i++){const a=[Math.random(),Math.random(),Math.random()];p.push(...a,...a);e.push(0,1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('e',new THREE.Float32BufferAttribute(e,1));
  const m=new THREE.LineSegments(g,new THREE.ShaderMaterial({uniforms:fallU,transparent:true,depthWrite:false,vertexShader:`attribute float e;uniform vec3 cam,vel;uniform float time;varying float a;void main(){vec3 B=vec3(34.,22.,34.);vec3 q=position*B+vec3(1.5,-26.,0.)*time;q=mod(q-cam,B)-B*.5+cam;q-=normalize(vec3(1.5,-26.,0.)-vel)*e*.75;float d=length(q-cam);a=smoothstep(2.5,5.,d)*(1.-e*.8);gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,fragmentShader:`varying float a;uniform float amt,lum;void main(){gl_FragColor=vec4(vec3(.85,.92,1.)*lum,a*.5*amt);}`}));m.frustumCulled=false;m.visible=false;scene.add(m);return m})();
const snow=(()=>{const n=1700,p=[];for(let i=0;i<n*3;i++)p.push(Math.random());const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  const m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:fallU,transparent:true,depthWrite:false,vertexShader:`uniform vec3 cam;uniform float time,siz;varying float a;void main(){vec3 B=vec3(36.,22.,36.);vec3 q=position*B+vec3(.7,-2.2,.3)*time+vec3(sin(time+position.y*30.),0.,cos(time*.8+position.x*30.))*.5;q=mod(q-cam,B)-B*.5+cam;float d=length(q-cam);a=smoothstep(1.6,3.,d);vec4 v=viewMatrix*vec4(q,1.);gl_PointSize=clamp(siz/-v.z,1.5,16.);gl_Position=projectionMatrix*v;}`,fragmentShader:`varying float a;uniform float amt,lum;uniform vec3 col;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(col*lum,smoothstep(.5,.2,r)*a*.9*amt);}`}));m.frustumCulled=false;m.visible=false;scene.add(m);return m})();
