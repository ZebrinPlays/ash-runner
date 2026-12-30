// All sound is synthesised: engine, weather, the forest and its silences, and a soundtrack that only wakes when things go wrong.
const Sound=(()=>{
  let ax,master,sfx,mus,noise,eng=[],engGain,engF,wind,windF,skid,rainG,roofG,washG,pine,pineF,hum,humO,stat,wet,amb,cricket,step=0,next=0,muted=false,mode='off',heat=0;
  try{muted=localStorage.getItem('ash.mute')==='1'}catch(e){}
  const gainNode=(v,to)=>{const g=ax.createGain();g.gain.value=v;g.connect(to);return g};
  // iPhones mute web audio when the ringer switch is off. Declaring playback, or on older
  // systems keeping a silent media element running, puts the page on the media channel instead.
  let quiet;
  function mediaChannel(){
    try{if(navigator.audioSession){navigator.audioSession.type='playback';return}}catch(e){}
    if(!/iPhone|iPad|iPod/.test(navigator.userAgent)&&!(navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent)))return;
    try{
      if(!quiet){const n=4000,b=new Uint8Array(44+n),v=new DataView(b.buffer),w=(o,s)=>[...s].forEach((c,i)=>b[o+i]=c.charCodeAt(0));
        w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);b.fill(128,44);
        let s='';for(const x of b)s+=String.fromCharCode(x);quiet=new Audio('data:audio/wav;base64,'+btoa(s));quiet.loop=true;quiet.setAttribute('playsinline','')}
      const q=quiet.play();if(q)q.catch(()=>{});
    }catch(e){}
  }
  function init(){
    mediaChannel();
    if(ax){if(ax.state!=='running')ax.resume();return}
    try{
      ax=new(window.AudioContext||window.webkitAudioContext)();
      const comp=ax.createDynamicsCompressor();comp.connect(ax.destination);
      master=gainNode(muted?0:.9,comp);sfx=gainNode(1,master);mus=gainNode(.5,master);
      noise=ax.createBuffer(1,ax.sampleRate*2,ax.sampleRate);const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
      engGain=gainNode(0,sfx);engF=ax.createBiquadFilter();engF.type='lowpass';engF.frequency.value=400;engF.Q.value=2;engF.connect(engGain);
      for(const[t,m,v]of[['sawtooth',1,.5],['square',.5,.35],['sawtooth',1.503,.22]]){const o=ax.createOscillator();o.type=t;o.connect(gainNode(v,engF));o.start();eng.push([o,m])}
      const loop=(type,f,q)=>{const s=ax.createBufferSource();s.buffer=noise;s.loop=true;const b=ax.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const g=gainNode(0,sfx);s.connect(b);b.connect(g);s.start();return[g,b]};
      [wind,windF]=loop('bandpass',500,.6);[skid]=loop('bandpass',1700,3);[washG]=loop('lowpass',300,.3);
      const drops=(secs,rate,big,cut)=>{const s=ax.createBufferSource(),b=ax.createBiquadFilter(),g=gainNode(0,sfx);s.buffer=patter(ax,secs,rate,big);s.loop=true;b.type='lowpass';b.frequency.value=cut;b.Q.value=.4;s.connect(b);b.connect(g);s.start();return g};
      rainG=drops(7.3,34,1,1500);roofG=drops(5.9,95,.45,950);
      // a long, dark room for the forest to ring in
      const ir=ax.createBuffer(2,ax.sampleRate*2.6,ax.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;for(let i=0;i<d.length;i++){lp+=((Math.random()*2-1)-lp)*.35;d[i]=lp*Math.pow(1-i/d.length,2.6)}}
      wet=ax.createConvolver();wet.buffer=ir;wet.connect(gainNode(1.5,master));amb=gainNode(1,master);amb.connect(wet);
      [pine,pineF]=loop('bandpass',420,.5);[stat]=loop('bandpass',2100,.7);
      hum=gainNode(0,sfx);humO=ax.createOscillator();humO.type='sawtooth';humO.frequency.value=52;const hf=ax.createBiquadFilter();hf.type='lowpass';hf.frequency.value=260;humO.connect(hf);hf.connect(hum);humO.start();
      cricket=gainNode(0,amb);const cr=ax.createOscillator(),ca=gainNode(0,cricket),lf=ax.createOscillator(),lg=ax.createGain();cr.frequency.value=4350;lf.type='square';lf.frequency.value=17;lg.gain.value=.5;lf.connect(lg);lg.connect(ca.gain);cr.connect(ca);cr.start();lf.start();
      ax.resume();
    }catch(e){ax=null}
  }
  // a loop of separate raindrops: each one is a short, dull knock on the roof panel, no two alike
  function patter(ctx,secs,rate,big){
    const sr=ctx.sampleRate,n=secs*sr|0,buf=ctx.createBuffer(2,n,sr),L=buf.getChannelData(0),R=buf.getChannelData(1);
    for(let k=secs*rate|0;k>0;k--){
      const at=Math.random()*n|0,size=Math.pow(Math.random(),3.2),v=(.1+.9*size)*big,f=(size>.45?250:430)+Math.random()*(size>.45?230:520),d=(.009+.022*Math.random()+.02*size)*sr,pan=.2+.6*Math.random(),w=6.283*f/sr,w2=w*(1.52+Math.random()*.2),len=d*5|0;let tick=0;
      for(let i=0;i<len;i++){const e=Math.exp(-i/d)*Math.min(1,i/(sr*.0012));tick+=((Math.random()*2-1)-tick)*.3;const y=v*e*(Math.sin(w*i*(1-.08*i/len))*.7+Math.sin(w2*i)*.28+tick*.7*Math.exp(-i/(sr*.003))),j=(at+i)%n;L[j]+=y*(1-pan);R[j]+=y*pan}
    }
    return buf}
  const set=(p,v,t=.06)=>p.setTargetAtTime(v,ax.currentTime,t);
  function drive(s){// s: {speed,throttle,boost,slip,storm,on}
    if(!ax)return;
    const g=[0,13,25,38,52,200];let i=0;while(s.speed>g[i+1])i++;
    const rpm=s.on?.28+.72*Math.min(1,(s.speed-g[i])/(Math.min(g[i+1],78)-g[i]))*(i?.75:1)+(i?.2:0):0;
    for(const[o,m]of eng)set(o.frequency,(34+rpm*78+s.boost*20)*m);
    set(engF.frequency,220+rpm*700+s.throttle*500+s.boost*1500);set(engGain.gain,s.on?.1+.07*s.throttle+.07*s.boost:0,.1);
    set(wind.gain,s.on?.03+Math.pow(s.speed/75,2)*.22+s.storm*.3:s.storm*.1+.015,.2);set(windF.frequency,300+s.speed*9+s.boost*500);
    const rn=s.rain||0;set(rainG.gain,s.on?Math.min(1,rn*1.6)*.34:0,.5);set(roofG.gain,s.on?rn*rn*.34:0,.6);set(washG.gain,s.on?rn*.035:0,.6);
    set(skid.gain,s.on?Math.min(.13,Math.max(0,s.slip-5)*.014):0);
  }
  function hit(dur,f0,f1,vol,type='lowpass',q=1){
    if(!ax)return;const t=ax.currentTime,s=ax.createBufferSource(),f=ax.createBiquadFilter(),g=ax.createGain();
    s.buffer=noise;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(sfx);s.start(t,Math.random()*1.2);s.stop(t+dur);
  }
  function tone(f0,f1,dur,vol,type='sine',at=0,to){
    if(!ax)return;const t=ax.currentTime+at,o=ax.createOscillator(),g=ax.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(to||sfx);o.start(t);o.stop(t+dur+.02);
  }
  const play={
    ping(){tone(1900+Math.random()*1400,900,.08,.05,'triangle')},
    crash(f=1){hit(.45,1400,90,.35+.4*f);tone(110,32,.3,.4*f,'triangle');hit(.2,5200,1800,.14*f,'bandpass',2)},
    smash(){hit(.2,2600,300,.28);hit(.1,5000,2500,.1,'highpass')},
    boom(v=1){hit(1.3,1100,40,.8*v);tone(95,24,.8,.6*v,'sine')},
    pickup(){[523,784,1047,1568].forEach((f,i)=>tone(f,f,.22,.11,'triangle',i*.06))},
    scrap(){tone(1150,1500,.07,.05,'triangle')},
    repair(){tone(420,840,.25,.12,'triangle');tone(630,1260,.25,.08,'triangle',.1)},
    squelch(){hit(.12,2600,1500,.05,'bandpass',2);tone(1250,1250,.05,.035,'square',.1)},
    arc(v=1){hit(.22,7000,1200,.4*v,'highpass');tone(1400,90,.16,.2*v,'sawtooth')},
    charge(v=1){tone(90,760,.7,.09*v,'sawtooth')},
    heave(v=1){hit(1.1,260,40,.8*v);tone(62,26,1,.6*v,'sine')},
    rumble(v=1){hit(1.4,120,60,.5*v)},
    sting(){for(const f of[233,247,262])tone(f,f*.985,1.5,.06,'sawtooth',0,wet)},
    burst(){hit(.35,3400,200,.5);tone(700,60,.4,.25,'square')},
    latch(){hit(.12,2400,700,.4,'bandpass',3);tone(240,190,.4,.2,'square');tone(120,95,.5,.2,'sawtooth')},
    pull(){[330,415,494,659].forEach((f,i)=>tone(f,f*.5,1.8,.1,'sine',i*.07,wet));hit(1.2,200,2400,.2,'bandpass',1.5)},
    siren(){for(let i=0;i<4;i++){tone(310,620,1.1,.12,'sawtooth',i*2.1,wet);tone(620,310,1,.1,'sawtooth',i*2.1+1.05,wet)}},
    call(v=1){tone(58,49,3.4,.34*v,'sawtooth',0,wet);tone(87.5,73,3.2,.2*v,'sawtooth',.1,wet)},
    step(v=1){hit(.6,170,40,.7*v);tone(48,30,.5,.5*v,'sine')},
    away(){[262,330,392,523,784].forEach((f,i)=>tone(f,f*1.01,2.6,.1,'triangle',i*.09,wet))},
    wiper(){hit(.32,300,640,.05,'bandpass',3);tone(92,70,.07,.05,'triangle')},
    click(){tone(330,220,.06,.12,'square')},
    buy(){tone(196,196,.08,.14,'square');tone(392,392,.16,.12,'square',.08);hit(.12,5000,1500,.12)},
    deny(){tone(130,110,.18,.14,'square')},
    alarm(){tone(620,620,.14,.08,'square');tone(465,465,.14,.08,'square',.16)},
    boost(){hit(.6,300,2600,.22,'bandpass',1.2)},
    horn(){tone(98,96,1.3,.2,'sawtooth');tone(147,144,1.3,.16,'sawtooth')},
    thunder(){hit(2.4,500,40,.6)},
    win(){[196,247,294,392].forEach((f,i)=>tone(f,f,1.1,.1,'sawtooth',i*.13))},
    lose(){[220,207,165,110].forEach((f,i)=>tone(f,f*.97,.8,.11,'sawtooth',i*.22))},
  };
  // ---- the forest. It goes quiet before you know why. ----
  const W={calm:1,night:0,rain:0,threat:0,stat:0,chaos:0,on:false};let bird=0,creak=9,tickAt=0,pad=0,pluck=2;
  function world(o){Object.assign(W,o);if(!ax)return;const t=ax.currentTime,quiet=W.on?W.calm*(1-Math.min(1,W.threat*1.4)):0;
    set(pine.gain,W.on?(.05+.03*Math.sin(t*.31)+.02*Math.sin(t*.83))*(.25+.75*W.calm):.02,.5);set(pineF.frequency,380+120*Math.sin(t*.23),.5);
    set(cricket.gain,W.night*quiet*(1-W.rain*.8)*.035*(Math.sin(t*1.9)>-.4?1:0),.2);
    set(hum.gain,W.on?W.threat*W.threat*.13:0,.15);set(humO.frequency,50+W.threat*16+Math.sin(t*9)*3*W.threat,.1);
    set(stat.gain,W.on?W.stat*.04*(.5+Math.random()*.5):0,.03)}
  function voice(f0,f1,d,v,at,pan,type='sine'){const t=ax.currentTime+at,o=ax.createOscillator(),g=ax.createGain(),q=ax.createStereoPanner?ax.createStereoPanner():null;o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d*.25);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);if(q){q.pan.value=pan;g.connect(q);q.connect(amb)}else g.connect(amb);o.start(t);o.stop(t+d+.02)}
  const CALLS=[// each bird has its own phrase
    (v,q)=>{const f=2900+Math.random()*700;for(let i=0;i<3+Math.random()*4;i++)voice(f,f*1.28,.09,v,i*.16,q)},
    (v,q)=>{const f=3600+Math.random()*500;voice(f,f*.72,.34,v,0,q);voice(f*.86,f*.62,.4,v,.42,q)},
    (v,q)=>{for(let i=0;i<9;i++)voice(4600-i*130,4300-i*130,.05,v*.7,i*.07,q)},
    (v,q)=>{const f=1500+Math.random()*250;voice(f,f*1.05,.5,v,0,q);voice(f*1.19,f*1.17,.6,v,.62,q)}];
  function forest(dt){
    if(!ax||!W.on||ax.state!=='running'||mode==='off')return;const quiet=W.calm*(1-Math.min(1,W.threat*1.4));
    if((bird-=dt)<0){bird=.7+Math.random()*3.6;if(quiet>.45&&W.rain<.6&&Math.random()<quiet){const far=.012+Math.random()*.035,q=Math.random()*1.8-.9;if(W.night>.5){if(Math.random()<.22){voice(390,350,.3,far*2.2,0,q);voice(370,330,.75,far*2.4,.55,q)}}else CALLS[Math.random()*4|0](far,q)}}
    if((creak-=dt)<0){creak=9+Math.random()*16;if(W.calm>.3){const f=95+Math.random()*70;voice(f,f*1.5,1.3,.035,0,Math.random()*2-1,'sawtooth')}}
    // the detector under the dash ticks faster the closer you are
    if((tickAt-=dt)<0&&W.threat>.12){tickAt=(.03+Math.random()*.24)/(W.threat*W.threat*5+.4);tone(2600,1700,.012,.05+W.threat*.05,'square')}
    // calm music: a held chord and the odd plucked string, mostly silence
    if(W.calm>.6&&mode==='run'){if((pad-=dt)<0){pad=11;const r=[82.4,73.4,65.4,98][Math.random()*4|0];for(const k of[1,1.5,2.997,3.78])voice(r*k,r*k*1.002,10.5,.016/Math.sqrt(k),0,0,'triangle')}
      if((pluck-=dt)<0){pluck=1.6+Math.random()*5.5;const f=[329.6,392,440,493.9,587.3,659.3][Math.random()*6|0];voice(f,f*.997,1.9,.028,0,.2,'triangle');if(Math.random()<.35)voice(f*1.5,f*1.496,1.7,.018,.28,-.2,'triangle')}}
  }
  // soundtrack: E phrygian, thickens as danger rises
  const BASS=[0,0,12,0,0,1,0,0,0,0,12,0,3,0,1,-2],ROOT=[41.2,41.2,49,43.65],LEAD=[0,null,7,null,8,7,null,3,null,1,null,0,null,null,-2,null];
  function kick(t,v){const o=ax.createOscillator(),g=ax.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(38,t+.12);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g);g.connect(mus);o.start(t);o.stop(t+.25)}
  function tick(t,v,f,d){const s=ax.createBufferSource(),b=ax.createBiquadFilter(),g=ax.createGain();s.buffer=noise;b.type='highpass';b.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b);b.connect(g);g.connect(mus);s.start(t,Math.random());s.stop(t+d)}
  function note(t,f,d,v,cut,type='sawtooth'){const o=ax.createOscillator(),b=ax.createBiquadFilter(),g=ax.createGain();o.type=type;o.frequency.value=f;b.type='lowpass';b.Q.value=5;b.frequency.setValueAtTime(cut,t);b.frequency.exponentialRampToValueAtTime(cut*.3+40,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(b);b.connect(g);g.connect(mus);o.start(t);o.stop(t+d)}
  function music(){
    forest(.05);
    if(!ax||mode==='off'||ax.state!=='running'||mode==='run'&&!W.chaos)return;
    if(next<ax.currentTime-.3)next=ax.currentTime+.05;
    while(next<ax.currentTime+.15){
      const s=step%16,bar=step>>4,r=ROOT[(bar>>1)%4],calm=mode==='menu',L=calm?0:heat;
      if(calm){if(s%8===0)note(next,r*2,1.8,.16,500);if(s===4||s===11)note(next,r*(s===4?6:5.34),1.3,.045,1500,'triangle')}
      else{
        note(next,r*Math.pow(2,BASS[s]/12),.2,.3,300+L*900+(s%4?0:250));
        if(s%4===0)kick(next,.55+.3*L);if(s%8===4&&L>.2)tick(next,.3,1500,.16);
        if(s%2===0||L>.5)tick(next,s%4===2?.12:.05,7500,.05);
        const l=LEAD[(s+(bar%2)*3)%16];if(L>.45&&l!==null&&bar%4>1)note(next,r*8*Math.pow(2,l/12),.24,.07,2200,'square');
      }
      step++;next+=60/(calm?84:148)/4;
    }
  }
  setInterval(music,50);
  return{patter,init,drive,play,world,setMode(m){mode=m},setHeat(h){heat=h},isMuted:()=>muted,toggle(){muted=!muted;if(ax)master.gain.value=muted?0:.9;try{localStorage.setItem('ash.mute',muted?'1':'0')}catch(e){}return muted},
    suspend(){if(ax)ax.suspend();if(quiet)quiet.pause()},resume(){if(ax){ax.resume();if(quiet)quiet.play().catch(()=>{})}},state:()=>ax?ax.state:'none'};
})();
