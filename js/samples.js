// Real recordings in place of the synthesised sounds: engines, rain on the car, wind, tyres, guns and crashes.
// They load after the first tap. Until one is ready (or if it cannot be read) the synthesised sound in audio.js plays.
// Who recorded each one, and its licence: sounds/CREDITS.md
const Samples=(()=>{
  // seamless loops and their length in seconds; each file carries a little extra at both ends, so start anywhere inside
  const LOOP=/*LOOPS*/{rain_car:22.0,rain_roof:10.39997,wind:8.0,gravel:5.1,squeal:1.45,rocket_loop:3.9,four_idle:2.45744,four_off_mid:2.22281,four_on_mid:2.67601,four_off_high:1.22007,four_on_high:0.69601,v8_idle:2.83399,v8_low:1.99406,v8_mid:0.59635,v8_high:1.20401,diesel_idle:2.99152,diesel_rev:0.76417,six_idle:2.06084,six_low:1.18376,six_high:2.0054,semi_idle:2.57172,semi_rev:1.50662,boxer_idle:2.4942,boxer_low:0.51531,boxer_mid:1.55288,boxer_high:0.63939,horn:0.28}/*END*/;
  const ONCE='gun1 gun2 gun3 gore1 gore2 gore3 growl1 growl2 roar launch ignite boom1 boom2 boom3 crash1 crash2 crash3 hit1 hit2 hit3 glass ping1 ping2 ricochet thunk1 thunk2 thunder1 thunder2 thunder3 flame squelch wiper click dry clink1 clink2 ratchet tools coins slam'.split(' ');
  // each engine: [recording, the revs it was recorded at]. on = pulling, off = foot off the pedal (left out when one recording does both)
  const ENGINE={
    runner:{idle:900,top:5600,vol:1,on:[['four_idle',1027],['four_on_mid',2555],['four_on_high',6204]],off:[['four_idle',1027],['four_off_mid',2432],['four_off_high',6300]]},// worn-out four
    buggy:{idle:900,top:6300,vol:1,on:[['boxer_idle',722],['boxer_low',2577],['boxer_mid',3561],['boxer_high',6326]]},// rally boxer
    truck:{idle:620,top:2700,vol:1.1,on:[['diesel_idle',602],['diesel_rev',1727]]},// big turbo diesel pickup
    muscle:{idle:780,top:5600,vol:1.15,on:[['v8_idle',805],['v8_low',1443],['v8_mid',2265],['v8_high',6485]]},
    van:{idle:740,top:4700,vol:1,on:[['six_idle',759],['six_low',1419],['six_high',3532]]},
    hauler:{idle:600,top:2050,vol:1.2,on:[['semi_idle',700],['semi_rev',1752]]}};// lorry
  ENGINE.moth={...ENGINE.van,vol:.14};ENGINE.phoenix={...ENGINE.muscle,idle:900,vol:.95};
  const SAME={pickup:'truck',suv:'van'};
  let ax,out,rig,id='runner',R=0,last=0,voices=0;const buf={},bad={},seen={};
  const set=(p,v,t=.06)=>p.setTargetAtTime(v,ax.currentTime,t);
  const gain=(v,to)=>{const g=ax.createGain();g.gain.value=v;g.connect(to);return g};
  const low=(f,to)=>{const b=ax.createBiquadFilter();b.type='lowpass';b.Q.value=.5;b.frequency.value=f;b.connect(to);return b};
  function load(n){if(buf[n]||seen[n])return Promise.resolve();seen[n]=1;
    return fetch('sounds/'+n+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>new Promise((ok,no)=>{const q=ax.decodeAudioData(a,ok,no);if(q&&q.catch)q.catch(no)})).then(b=>{buf[n]=b}).catch(()=>{bad[n]=1})}
  const parts=e=>[...new Set([...e.on,...(e.off||[])].map(x=>x[0]))],have=l=>l.every(n=>buf[n]);
  function start(ctx,to){
    if(ax)return;ax=ctx;out=to;
    const all=[...parts(ENGINE[id]),'rain_car','rain_roof','wind','gun1','gun2','gun3','gravel',...ONCE,...Object.keys(LOOP)].filter((n,i,a)=>a.indexOf(n)===i);
    const next=()=>{const n=all.shift();return n?load(n).then(next):null};
    return Promise.all([next(),next(),next(),next()])}
  function loop(n,to,at=Math.random()){const s=ax.createBufferSource(),d=LOOP[n];s.buffer=buf[n];s.loop=true;s.loopStart=.1;s.loopEnd=.1+d;s.connect(to);s.start(0,.1+at*d*.98);return s}
  // one raining sound, played twice from different moments, left and right: wide, without a stereo download
  function pair(n,to){for(const[at,x]of[[.05,-.65],[.52,.65]]){let t=to;if(ax.createStereoPanner){t=ax.createStereoPanner();t.pan.value=x;t.connect(to)}loop(n,t,at)}}
  function make(k,ns,f){if(!rig[k]&&have(ns))rig[k]=f();return rig[k]}
  function engineOn(){
    const e=ENGINE[id];if(rig.eng&&rig.eng.id===id||!have(parts(e)))return;
    const was=rig.eng;if(was){set(was.g.gain,0,.05);setTimeout(()=>{for(const q of was.on.concat(was.off))q.s.stop();was.g.disconnect()},500)}
    const g=gain(0,out),f=low(900,g),mk=l=>l.map(([n,r])=>{const v=gain(0,f);return{r,v,s:loop(n,v)}});
    rig.eng={id,e,g,f,on:mk(e.on),off:e.off?mk(e.off):[]}}
  // share the sound between the two recordings nearest these revs, and bend each to match them
  function mix(l,rev,w){
    let i=0;while(i<l.length-2&&rev>l[i+1].r)i++;const a=l[i],b=l[i+1],x=Math.log(rev/a.r)/Math.log(b.r/a.r),y=Math.min(1,Math.max(0,(x-.5)*1.7+.5)),z=y*y*(3-2*y);
    l.forEach((q,k)=>{set(q.v.gain,w*(k===i?Math.cos(z*1.5708):k===i+1?Math.sin(z*1.5708):0),.035);set(q.s.playbackRate,rev/q.r,.03)})}
  // called by Sound.drive every frame. Says which synthesised layers to silence.
  const done={};
  function drive(s,rpm){
    if(!ax)return done;rig=rig||{};engineOn();
    const on=s.on?1:0,t=ax.currentTime,dt=Math.min(.1,Math.max(0,t-last)),rn=s.rain||0,v=s.speed||0,load=Math.min(1,Math.abs(s.throttle||0));last=t;
    const E=rig.eng;if(E){const e=E.e,want=(e.idle+(e.top-e.idle)*Math.max(0,(rpm-.28)/.72))*(1+.07*s.boost);
      R=R?R+(want-R)*(1-Math.exp(-dt/.09)):want;const x=Math.max(0,(R-e.idle)/(e.top-e.idle)),pull=Math.min(1,load*1.2);
      if(on){mix(E.on,R,E.off.length?Math.sqrt(pull):1);if(E.off.length)mix(E.off,R,Math.sqrt(1-pull))}
      set(E.f.frequency,750+x*2400+load*1500+s.boost*1800);set(E.g.gain,on*e.vol*(.34+.12*x+.16*load+.1*s.boost),.1);done.eng=1}
    const B=make('boost',['rocket_loop'],()=>{const g=gain(0,out);loop('rocket_loop',g);return g});if(B)set(B.gain,on*(s.boost*.3+(id==='phoenix'?.05+.11*Math.min(1,v/45):0)),.12);
    // the electric one sings instead of roaring
    const V=id==='moth'||rig.ev?make('ev',[],()=>{const g=gain(0,out),f=low(1800,g),l=[['sine',1],['triangle',2.01],['sine',5.03]].map(([y,m],i)=>{const o=ax.createOscillator();o.type=y;o.connect(gain([.6,.25,.1][i],f));o.start();return{o,m}});return{g,l}}):null;
    if(V){set(V.g.gain,id==='moth'?on*(.035+.05*load+.04*s.boost)*Math.min(1,.3+v/12):0,.1);for(const q of V.l)set(q.o.frequency,(95+v*11+load*30)*q.m,.08)}
    const W=make('wind',['wind'],()=>{const g=gain(0,out),f=low(500,g);loop('wind',f);return{g,f}});
    if(W){set(W.g.gain,on?.05+Math.pow(v/52,1.6)*(OPT.rush?.5:.38)+s.storm*.6:s.storm*.2+.03,.2);set(W.f.frequency,350+v*20+s.storm*900);done.wind=1}
    // rain from inside the car: the cabin recording opens up as it gets heavier, and the drumming on the roof joins in
    const C=make('rain',['rain_car','rain_roof'],()=>{const g=gain(0,out),f=low(1500,g),r=gain(0,out);pair('rain_car',f);pair('rain_roof',r);return{g,f,r}});
    if(C){const k=on*(1+.25*Math.min(1,v/55));set(C.g.gain,k*Math.min(1,Math.pow(rn,.8)*1.15)*.62,.5);set(C.f.frequency,1400+rn*3600,.5);set(C.r.gain,k*rn*rn*.5,.6);done.rain=1}
    const K=make('skid',['gravel','squeal'],()=>{const a=gain(0,out),b=gain(0,out);loop('gravel',a);loop('squeal',b);return{a,b}});
    if(K){const q=Math.max(0,s.slip-5);set(K.a.gain,on*Math.min(.5,q*.055));set(K.b.gain,on*Math.min(.09,Math.max(0,s.slip-9)*.012));done.skid=1}
    return done}
  function one(n,v,rate=1,cut=0,wait=0){
    if(!buf[n]||voices>26)return;const s=ax.createBufferSource(),g=gain(v,out);s.buffer=buf[n];s.playbackRate.value=rate;s.connect(cut?low(cut,g):g);voices++;s.onended=()=>{voices--;g.disconnect()};s.start(ax.currentTime+wait)}
  const any=(...l)=>l[Math.random()*l.length|0],about=(x=1,d=.06)=>x*(1+(Math.random()*2-1)*d);
  let wet=-1,snarl=-1;
  const HIT={
    gun:[['gun1','gun2','gun3'],()=>one(any('gun1','gun2','gun3'),G_.gun,about(1,.05))],
    shot:[['gore1'],(v=1)=>one('gore1',.26*v,about(1.9,.12),0)],
    rocket:[['launch','ignite'],()=>one('launch',G_.rocket,about())],
    thunk:[['thunk1','thunk2'],()=>one(any('thunk1','thunk2'),G_.thunk,about())],
    gore:[['gore1','gore2','gore3'],(v=1)=>{if(ax.currentTime-wet<.035)return;wet=ax.currentTime;one(any('gore1','gore2','gore3'),.62*v,about(1,.14))}],
    growl:[['growl1','growl2'],(v=1,x=1)=>{if(ax.currentTime-snarl<.16)return;snarl=ax.currentTime;one(any('growl1','growl2'),.34*v,about(x,.16))}],
    roar:[['roar'],(v=1)=>{one('roar',.72*v,about(.8,.06),v<.5?900:0);one('roar',.4*v,about(.52,.05),700,.05)}],
    flame:[['flame'],()=>one('flame',G_.flame,about())],
    ping:[['ping1','ping2','ricochet'],()=>one(any('ping1','ping2','ricochet'),G_.ping,about(1.05,.12))],
    crash:[['crash1','crash2','crash3','hit2'],(f=1)=>one(f<.35?'hit2':any('crash1','crash2','crash3'),G_.crash*(.45+.55*f),about(1.05-.1*Math.min(1,f)))],
    hurt:[['hit2','slam'],(v=1)=>{one('hit2',G_.crash*v,about(.85));one('slam',G_.crash*.6*v,about(.7),1400)}],
    smash:[['hit1','hit3','glass'],()=>{one(any('hit1','hit3'),G_.smash,about());if(Math.random()<.5)one('glass',G_.smash*.45,about(),0,.03)}],
    boom:[['boom1','boom2','boom3'],(v=1)=>one(v>1.1?'boom3':any('boom1','boom2'),G_.boom*v,about(1.12-.2*Math.min(1.5,v)))],
    pickup:[['coins','ratchet'],()=>{one('ratchet',G_.pickup*.7,1.1);one('coins',G_.pickup,1,0,.09)}],
    scrap:[['clink1','clink2'],()=>one(any('clink1','clink2'),G_.scrap,about(1.1,.1))],
    repair:[['ratchet','tools'],()=>{one('ratchet',G_.repair,about());one('tools',G_.repair,about(),0,.22)}],
    squelch:[['squelch'],()=>one('squelch',G_.squelch)],
    wiper:[['wiper'],()=>one('wiper',G_.wiper,about(1,.04),2600)],
    click:[['click'],()=>one('click',G_.click)],
    buy:[['tools','coins'],()=>{one('tools',G_.buy);one('coins',G_.buy*.8,1,0,.18)}],
    dry:[['dry'],()=>one('dry',G_.dry)],
    deny:[['slam'],()=>one('slam',G_.deny,.8,900)],
    boost:[['ignite'],()=>one('ignite',G_.boost,about(1.1))],
    horn:[['horn'],()=>{const g=gain(0,out),t=ax.currentTime,s=loop('horn',g);s.playbackRate.value=.5;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(G_.horn,t+.05);g.gain.setValueAtTime(G_.horn,t+1.1);g.gain.linearRampToValueAtTime(0,t+1.35);s.stop(t+1.4)}],
    thunder:[['thunder1','thunder2','thunder3'],()=>one(any('thunder1','thunder2','thunder3'),G_.thunder,about(1,.08),2400)]};
  const G_=/*GAINS*/{gun:0.452,shot:0.209,rocket:0.437,thunk:0.182,honk:0.111,flame:0.582,ping:0.162,crash:0.617,smash:0.427,boom:0.813,pickup:0.4,scrap:0.168,repair:0.282,squelch:0.229,wiper:0.106,click:0.495,buy:0.19,dry:0.209,deny:0.25,boost:0.359,horn:0.651,thunder:0.419}/*END*/;
  for(const k in HIT){const was=Sound.play[k],[need,go]=HIT[k];Sound.play[k]=(...a)=>ax&&have(need)?go(...a):was(...a)}
  // which car's engine to play: a ride id from the garage. Anything unknown gets the Runner's.
  Sound.engine=x=>{x=SAME[x]||x;id=ENGINE[x]?x:'runner';return id};
  return{start,drive,LOOP,ONCE,ENGINE,buf,bad,get revs(){return R}}
})();
