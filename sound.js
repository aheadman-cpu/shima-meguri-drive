'use strict';
// ===== 音はすべてその場で合成 =====
const STATIONS=['ラジオ','のんびり','ボサノバ','夜のジャズ'];
const snd=(()=>{let ac,out,on=true,E,HE,TE,PE,rainG,wind,wave,tyre,fall,bus,radio=0,nextN=0,step=0,horn,h1,h2,kind=0,nb;
  // 車種ごとの音: 回転の高さ, こもり具合, 音量, 排気のざらつき, ホーン2音
  const CAR=[{m:1,c:1,g:1,x:.5,h:[392,494]},{m:1.3,c:1.55,g:1.05,x:.75,h:[466,587]},{m:.82,c:.8,g:1.1,x:.45,h:[330,415]},{m:1.12,c:1.15,g:.9,x:1,h:[523,622]},{m:.6,c:.72,g:1.25,x:.8,h:[294,370]},{m:.9,c:.85,g:.85,x:.4,h:[415,523]}];
  const g=(v,to)=>{const n=ac.createGain();n.gain.value=v;n.connect(to);return n};
  const osc=(t,f,to)=>{const o=ac.createOscillator();o.type=t;o.frequency.value=f;o.connect(to);o.start();return o};
  const nz=(type,f,q,v,dst=out)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=g(v,dst);s.buffer=nb;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;s.connect(b);b.connect(a);s.start(0,Math.random()*2);return{a,b}};
  const to=(p,v,t=.08)=>p.setTargetAtTime(v,ac.currentTime,t);
  function blip(f,d,v,type='sine',f2=f){if(!ac)return;const a=g(0,out),o=osc(type,f,a),t=ac.currentTime;o.frequency.exponentialRampToValueAtTime(f2,t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.stop(t+d+.02)}
  function burst(type,f,q,t,d,v,dst,rise=.004){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=g(0,dst);s.buffer=nb;b.type=type;b.frequency.value=f;b.Q.value=q;s.connect(b);b.connect(a);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v,t+rise);a.gain.exponentialRampToValueAtTime(.0001,t+d);s.start(t,Math.random()*2);s.stop(t+d+.05)}
  const hz=m=>440*2**((m-69)/12),R=Math.random;
  function note(m,t,d,v,type,cut){const a=ac.createGain(),o=ac.createOscillator();let dst=bus;if(cut){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(cut,t);f.frequency.exponentialRampToValueAtTime(cut*.35,t+d);f.connect(bus);dst=f}a.connect(dst);o.type=type;o.frequency.value=hz(m);o.connect(a);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v,t+(d>1.8?.35:.01));a.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d+.05)}
  const epiano=(m,t,d,v)=>{note(m,t,d,v,'sine');note(m+12,t,d*.5,v*.28,'triangle')};
  const PLAY=[null,
    [()=>.27,(b,k,t)=>{const c=[[57,60,64,67],[53,57,60,64],[48,55,59,64],[55,59,62,64]][k%4];if(b===0)c.forEach(m=>note(m,t,4.6,.05,'triangle'));if(b%8===0)note(c[0]-12,t,1.6,.13,'sine');if(b%2===0&&R()<.62)note([72,74,76,79,81,84][R()*6|0],t,.95,.065,'sine')}],
    [()=>.2,(b,k,t)=>{const c=[[50,57,60,64,65],[43,53,59,62,64],[48,55,59,62,64],[45,55,58,61,64]][k%4];if([0,3,6,10,13].includes(b))c.slice(1).forEach((m,i)=>note(m,t+i*.008,.42,.06,'triangle',1800));if(b===0||b===8)note(c[0]-(b?5:0),t,.6,.17,'sine');if(b===6||b===14)note(c[0],t,.3,.1,'sine');burst('highpass',6500,.5,t,.05,b%4===2?.05:.022,bus);if([0,4,7,10,14].includes(b)&&R()<.55)epiano([72,74,76,77,79,81,83][R()*7|0],t,.8,.07)}],
    [s=>s%2?.17:.31,(b,k,t)=>{const c=[[50,53,57,60,64],[43,53,57,59,64],[48,52,55,59,62],[45,49,55,58,60]][k%4];if(b%4===0)note([c[0],c[0]+4,c[0]+7,c[0]+(R()<.5?9:5)][b/4]-12,t,.5,.17,'triangle',700);if(b%4===0||b%8===7)burst('highpass',7500,.7,t,b%4?.06:.16,.03,bus);if(b%8===4)burst('bandpass',2600,.6,t,.22,.03,bus,.05);if(b===3||b===10)c.slice(1).forEach(m=>epiano(m,t,.9,.035));if(R()<.4)epiano([69,72,74,75,76,79,81][R()*7|0],t,.6,.075)}]];
  return{
    init(){if(ac){ac.resume();return}const K=window.AudioContext||window.webkitAudioContext;if(!K)return;ac=new K();const cp=ac.createDynamicsCompressor();cp.connect(ac.destination);out=g(on?.8:0,cp);
      nb=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1;
      // エンジン: 3つの倍音 + 爆発のリズムで震える排気音
      const a=g(0,out),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=300;f.Q.value=1.4;f.connect(a);const o1=osc('sawtooth',40,f),mg=g(.5,f),o2=osc('square',20,mg),mg3=g(.35,f),o3=osc('triangle',80,mg3),xa=g(0,a),x=nz('bandpass',240,.8,1,xa),xd=g(0,xa.gain),o4=osc('sawtooth',40,xd);E={a,f,o1,o2,o3,o4,xa,xd,x};
      {const a=g(0,out),n=nz('lowpass',420,.8,.5,a),d=g(.5,n.a.gain),o=osc('sawtooth',12,d),tg=g(0,a),t=osc('triangle',190,tg);HE={a,o,t,tg,n}}{const a=g(0,out),n=nz('lowpass',240,.6,1,a),mg=g(.05,a),m=osc('triangle',120,mg);TE={a,n,m,mg}}{const a=g(0,out),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=700;f.connect(a);const o=osc('sawtooth',55,g(.5,f)),o2=osc('square',82,g(.22,f)),n=nz('bandpass',500,.5,.3,a),j=nz('lowpass',900,.3,0);PE={a,f,o,o2,n,j}}wind=nz('lowpass',500,.3,0);rainG=nz('highpass',1800,.3,0);wave=nz('lowpass',480,.4,0);tyre=nz('bandpass',700,.5,0);fall=nz('lowpass',1500,.2,0);
      bus=g(0,out);const dl=ac.createDelay(1),fb=g(.3,dl);dl.delayTime.value=.42;const sd=g(.45,dl);bus.connect(sd);dl.connect(fb);dl.connect(out);
      const hf=ac.createBiquadFilter();hf.type='lowpass';hf.frequency.value=2400;horn=g(0,out);hf.connect(horn);h1=osc('square',392,g(.35,hf));h2=osc('square',494,g(.3,hf));this.car(kind);this.radio(radio)},
    car(k){kind=k;if(ac){h1.frequency.value=CAR[k].h[0];h2.frequency.value=CAR[k].h[1]}},
    set(v){on=v;if(ac)to(out.gain,v?.8:0)},radio(v){radio=v;step=0;if(ac){to(bus.gain,v?.6:0,.2);nextN=ac.currentTime+.15}},horn(v){if(ac)to(horn.gain,v?.16:0,.012)},
    crank(){if(!ac)return;for(let i=0;i<7;i++)setTimeout(()=>blip(95+i%2*22,.11,.22,'sawtooth',62),i*125)},
    tick(hi){blip(hi?1500:1050,.03,.16,'square',hi?900:700)},step(k){if(!ac)return;const t=ac.currentTime,L=[['bandpass',900,.09,.05],['lowpass',420,.07,.13],['bandpass',1300,.2,.09],['lowpass',260,.1,.16],['highpass',2200,.12,.03]][k];burst(L[0],L[1]*(.85+R()*.3),.7,t,L[2],L[3],out,.006)},click(){blip(700,.03,.1,'square',300)},wipe(){if(ac)burst('bandpass',900,1.2,ac.currentTime,.42,.07,out,.13)},stop(){blip(70,.5,.25,'triangle',28)},
    heli(v,vy,ins){if(!ac)return;to(HE.a.gain,v*(ins?.3:.42),.12);to(HE.o.frequency,3+v*10.5+vy*.12,.1);to(HE.t.frequency,60+v*150+vy*3,.12);to(HE.tg.gain,.07*v,.1);to(HE.n.b.frequency,260+v*260+vy*10,.15)},
    train(v,s,ins){if(!ac)return;to(TE.a.gain,v*(ins?.3:.5),.15);to(TE.n.b.frequency,130+s*17,.2);to(TE.m.frequency,90+s*24,.15);to(TE.mg.gain,.03+.05*Math.min(1,s/12),.2);if(v>.15&&s>4){const t=ac.currentTime;if(t>(TE.nx||0)){TE.nx=t+20/s;for(const d of[0,2.1/s])burst('lowpass',330,.9,t+d,.09,.2*v,out,.005)}}},
    bell(v){if(!ac)return;blip(740,.3,.1*v,'triangle');blip(1110,.22,.05*v)},
    plane(v,s,ins,jet){if(!ac)return;to(PE.a.gain,v*(ins?.16:.2),.12);to(PE.o.frequency,42+v*30+s*.5,.15);to(PE.o2.frequency,63+v*45+s*.75,.15);to(PE.f.frequency,420+s*8,.2);to(PE.j.a.gain,jet*.3,.3)},
    boom(v){if(!ac)return;const t=ac.currentTime;burst('lowpass',190,.8,t,1.5,.75*v,out,.01);blip(74,.7,.4*v,'sine',30);for(let i=0;i<9;i++)burst('highpass',2600,.5,t+.45+R()*.9,.07,.035*v,out)},
    chime(){[[988,0],[784,.42]].forEach(([f,t])=>setTimeout(()=>{blip(f,1,.13);blip(f*2,.5,.03)},t*1000))},door(){if(!ac)return;burst('highpass',2400,.5,ac.currentTime,.55,.12,out,.03);setTimeout(()=>blip(120,.12,.2,'triangle',70),430)},coin(){blip(1320,.09,.06);setTimeout(()=>blip(1760,.18,.06),80)},good(){[784,988,1175,1568].forEach((f,i)=>setTimeout(()=>blip(f,.4,.09,'triangle'),i*110))},
    chirp(){const f=2600+R()*1500;for(let i=0;i<3;i++)setTimeout(()=>blip(f,.09,.025,'sine',f*(1.1+R()*.3)),i*130)},cricket(){for(let i=0;i<5;i++)setTimeout(()=>blip(4300,.035,.012,'sine'),i*60)},
    update(s){if(!ac)return;const c=CAR[kind],id=s.v<.5&&s.v>-.5?1+Math.sin(s.t*7.3)*.018+Math.sin(s.t*11.9)*.013:1,r=s.rpm/60*c.m*id;to(E.o1.frequency,r*2,.05);to(E.o2.frequency,r,.05);to(E.o3.frequency,r*4,.05);to(E.o4.frequency,r*2,.05);to(E.f.frequency,(170+s.rpm*.16+s.thr*420)*c.c,.08);to(E.x.b.frequency,(180+s.rpm*.13)*c.c,.08);const x=c.x*(.35+s.thr*.75);to(E.xa.gain,x*.5,.1);to(E.xd.gain,x*.5,.1);to(E.a.gain,s.on?(.085+s.thr*.065)*c.g*(s.inside?.72:1):0,.09);
      const v=Math.abs(s.v),op=s.open&&s.inside?1.5:s.inside?.6:1;to(wind.a.gain,Math.min(.2,v*.0052)*op);to(wind.b.frequency,280+v*22);to(tyre.a.gain,s.wet?Math.min(.13,v*.012):s.off?Math.min(.12,v*.011):Math.min(.035,v*.0014)*(1+s.damp*1.6));to(tyre.b.frequency,s.wet?1500:s.off?520:650+s.damp*1500,.2);
      to(rainG.a.gain,s.rain*(s.inside?.05:.075),.5);to(wave.a.gain,s.sea*(.075+.055*Math.sin(s.t*.7)),.4);to(fall.a.gain,s.fall*.2,.3);
      if(radio){if(nextN<ac.currentTime-.5)nextN=ac.currentTime+.05;const[p,f]=PLAY[radio];while(nextN<ac.currentTime+.4){f(step%16,step>>4,nextN);nextN+=p(step);step++}}}}
})();
