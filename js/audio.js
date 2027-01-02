// Synthesised sound and the sequenced soundtrack. Real recordings (samples.js) take over the effects once they have loaded.
const Sound=(()=>{
  let ax,master,sfx,mus,echo,musV=.5,noise,eng=[],engGain,engF,wind,windF,skid,rainG,roofG,washG,step=0,next=0,vol=.9,sfxV=1,mode='off',heat=0;
  const gainNode=(v,to)=>{const g=ax.createGain();g.gain.value=v;g.connect(to);return g};
  // iPhones mute web audio when the ringer switch is off. A silent clip on repeat puts the page on the media channel instead.
  // Do not use navigator.audioSession 'playback' for this: iOS then treats the game as a music player and stretches the Dynamic Island over the screen.
  // Safari only leaves clips out of that when they last under 0.95 seconds, so this one is half a second.
  let quiet;
  function mediaChannel(){
    if(!/iPhone|iPad|iPod/.test(navigator.userAgent)&&!(navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent)))return;
    try{
      if(!quiet){const n=4000,b=new Uint8Array(44+n),v=new DataView(b.buffer),w=(o,s)=>[...s].forEach((c,i)=>b[o+i]=c.charCodeAt(0));
        w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);b.fill(128,44);
        let s='';for(const x of b)s+=String.fromCharCode(x);quiet=new Audio('data:audio/wav;base64,'+btoa(s));quiet.loop=true;quiet.setAttribute('playsinline','');quiet.disableRemotePlayback=true}
      if(quiet.paused){const q=quiet.play();if(q)q.catch(()=>{})}
    }catch(e){}
  }
  function init(){
    mediaChannel();
    if(ax){if(ax.state!=='running')ax.resume();return}
    try{
      ax=new(window.AudioContext||window.webkitAudioContext)();
      const comp=ax.createDynamicsCompressor();comp.connect(ax.destination);
      master=gainNode(vol,comp);sfx=gainNode(sfxV,master);mus=gainNode(musV,master);echo=gainNode(1,mus);{const d=ax.createDelay(1),fb=gainNode(.34,d),w=gainNode(.45,mus);d.delayTime.value=.37;echo.connect(d);d.connect(fb);d.connect(w)}
      noise=ax.createBuffer(1,ax.sampleRate*2,ax.sampleRate);const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
      engGain=gainNode(0,sfx);engF=ax.createBiquadFilter();engF.type='lowpass';engF.frequency.value=400;engF.Q.value=2;engF.connect(engGain);
      for(const[t,m,v]of[['sawtooth',1,.5],['square',.5,.35],['sawtooth',1.503,.22]]){const o=ax.createOscillator();o.type=t;o.connect(gainNode(v,engF));o.start();eng.push([o,m])}
      const loop=(type,f,q)=>{const s=ax.createBufferSource();s.buffer=noise;s.loop=true;const b=ax.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const g=gainNode(0,sfx);s.connect(b);b.connect(g);s.start();return[g,b]};
      [wind,windF]=loop('bandpass',500,.6);[skid]=loop('bandpass',1700,3);[washG]=loop('lowpass',300,.3);
      const drops=(secs,rate,big,cut)=>{const s=ax.createBufferSource(),b=ax.createBiquadFilter(),g=gainNode(0,sfx);s.buffer=patter(ax,secs,rate,big);s.loop=true;b.type='lowpass';b.frequency.value=cut;b.Q.value=.4;s.connect(b);b.connect(g);s.start();return g};
      rainG=drops(7.3,34,1,1500);roofG=drops(5.9,95,.45,950);
      Metal.start(ax,mus);ax.resume();if(typeof Samples!=='undefined')Samples.start(ax,sfx);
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
    const g=[0,9,18,28,38,200];let i=0;while(s.speed>g[i+1])i++;
    const rpm=s.on?.28+.72*Math.min(1,(s.speed-g[i])/(Math.min(g[i+1],58)-g[i]))*(i?.75:1)+(i?.2:0):0;
    const real=typeof Samples==='undefined'?{}:Samples.drive(s,rpm);// layers a recording has taken over
    for(const[o,m]of eng)set(o.frequency,(34+rpm*78+s.boost*20)*m);
    set(engF.frequency,220+rpm*700+s.throttle*500+s.boost*1500);set(engGain.gain,s.on&&!real.eng?.1+.07*s.throttle+.07*s.boost:0,.1);
    set(wind.gain,real.wind?0:s.on?.03+Math.pow(s.speed/55,2)*.22+s.storm*.3:s.storm*.1+.015,.2);set(windF.frequency,300+s.speed*9+s.boost*500);
    const rn=real.rain?0:s.rain||0;set(rainG.gain,s.on?Math.min(1,rn*1.6)*.34:0,.5);set(roofG.gain,s.on?rn*rn*.34:0,.6);set(washG.gain,s.on?rn*.035:0,.6);
    set(skid.gain,s.on&&!real.skid?Math.min(.13,Math.max(0,s.slip-5)*.014):0);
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
    gun(){hit(.09,3800,500,.2);tone(190,60,.07,.16,'square')},
    shot(v=1){hit(.1,1800,300,.16*v)},
    rocket(){hit(.9,2600,220,.42,'bandpass',.8);tone(160,55,.35,.25,'sawtooth')},
    thunk(){hit(.05,2600,900,.16,'bandpass',2);tone(420,210,.04,.07,'square')},
    growl(v=1){tone(105,58,.5,.14*v,'sawtooth');hit(.4,700,160,.16*v)},
    roar(v=1){tone(82,44,1.1,.2*v,'sawtooth');hit(1,520,90,.3*v)},
    gore(v=1){hit(.26,1300,110,.5*v);tone(120,40,.2,.35*v)},
    // one note higher for every kill in the row, up a scale that never sounds wrong
    kill(n=1){const i=Math.min(n-1,n>17?14+(n-15)%3:16),f=330*Math.pow(2,(12*(i/5|0)+[0,3,5,7,10][i%5])/12);tone(f,f,.2,.1,'triangle',.02);tone(f*2,f*2,.14,.045,'sine',.02);tone(150,42,.13,.3,'sine')},
    beep(v=1){tone(1250,1250,.05,.12*v,'square')},
    flame(){hit(1.5,900,260,.34,'bandpass',.6)},
    chime(v=1){tone(1568,1568,.09,.045*v,'sine');tone(2349,2349,.22,.035*v,'sine',.07)},
    shutter(){tone(2200,900,.03,.1,'square');tone(700,1500,.04,.08,'square',.09)},
    ready(){tone(660,660,.07,.07,'triangle');tone(990,990,.12,.07,'triangle',.08)},
    ping(){tone(1900+Math.random()*1400,900,.08,.05,'triangle')},
    crash(f=1){hit(.45,1400,90,.35+.4*f);tone(110,32,.3,.4*f,'triangle');hit(.2,5200,1800,.14*f,'bandpass',2)},
    hurt(v=1){hit(.16,900,120,.5*v);tone(150,48,.18,.4*v,'triangle')},
    smash(){hit(.2,2600,300,.28);hit(.1,5000,2500,.1,'highpass')},
    boom(v=1){hit(1.3,1100,40,.8*v);tone(95,24,.8,.6*v,'sine')},
    pickup(){[523,784,1047,1568].forEach((f,i)=>tone(f,f,.22,.11,'triangle',i*.06))},
    scrap(){tone(1150,1500,.07,.05,'triangle')},
    repair(){tone(420,840,.25,.12,'triangle');tone(630,1260,.25,.08,'triangle',.1)},
    squelch(){hit(.12,2600,1500,.05,'bandpass',2);tone(1250,1250,.05,.035,'square',.1)},
    wiper(){hit(.32,300,640,.05,'bandpass',3);tone(92,70,.07,.05,'triangle')},
    click(){tone(330,220,.06,.12,'square')},
    buy(){tone(196,196,.08,.14,'square');tone(392,392,.16,.12,'square',.08);hit(.12,5000,1500,.12)},
    dry(){hit(.03,3200,1800,.16,'highpass')},
    deny(){tone(130,110,.18,.14,'square')},
    alarm(){tone(620,620,.14,.08,'square');tone(465,465,.14,.08,'square',.16)},
    boost(){hit(.6,300,2600,.22,'bandpass',1.2)},
    horn(){tone(98,96,1.3,.2,'sawtooth');tone(147,144,1.3,.16,'sawtooth')},
    thunder(){hit(2.4,500,40,.6)},
    win(){[196,247,294,392].forEach((f,i)=>tone(f,f,1.1,.1,'sawtooth',i*.13))},
    lose(){[220,207,165,110].forEach((f,i)=>tone(f,f*.97,.8,.11,'sawtooth',i*.22))},
  };
  // soundtrack: E phrygian, thickens as danger rises
  const BASS_=[[0,0,12,0,0,1,0,0,0,0,12,0,3,0,1,-2],[0,null,0,12,0,null,1,0,0,null,0,12,-2,null,3,1],[0,0,0,0,7,0,0,8,0,0,0,0,7,0,12,10]],ROOT=[41.2,41.2,49,43.65],LEAD=[0,null,7,null,8,7,null,3,null,1,null,0,null,null,-2,null];
  function kick(t,v){const o=ax.createOscillator(),g=ax.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(38,t+.12);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g);g.connect(mus);o.start(t);o.stop(t+.25)}
  function tick(t,v,f,d){const s=ax.createBufferSource(),b=ax.createBiquadFilter(),g=ax.createGain();s.buffer=noise;b.type='highpass';b.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b);b.connect(g);g.connect(mus);s.start(t,Math.random());s.stop(t+d)}
  function note(t,f,d,v,cut,type='sawtooth'){const o=ax.createOscillator(),b=ax.createBiquadFilter(),g=ax.createGain();o.type=type;o.frequency.value=f;b.type='lowpass';b.Q.value=5;b.frequency.setValueAtTime(cut,t);b.frequency.exponentialRampToValueAtTime(cut*.3+40,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(b);b.connect(g);g.connect(mus);o.start(t);o.stop(t+d)}
  // a plucked steel string, a little out of tune, for the quiet miles
  function pluck(t,f,v,d=1.6){const o=ax.createOscillator(),o2=ax.createOscillator(),b=ax.createBiquadFilter(),g=ax.createGain();o.type='sawtooth';o2.type='triangle';o.frequency.setValueAtTime(f*1.012,t);o.frequency.exponentialRampToValueAtTime(f,t+.09);o2.frequency.value=f*2.004;b.type='lowpass';b.Q.value=2;b.frequency.setValueAtTime(2600,t);b.frequency.exponentialRampToValueAtTime(320,t+d*.6);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(b);o2.connect(b);b.connect(g);g.connect(echo);o.start(t);o2.start(t);o.stop(t+d);o2.stop(t+d)}
  function pad(t,f,d,v){for(const k of[1,1.498,2.003]){const o=ax.createOscillator(),b=ax.createBiquadFilter(),g=ax.createGain();o.type='sawtooth';o.frequency.value=f*k;b.type='lowpass';b.frequency.value=260;b.Q.value=1;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v/k,t+d*.4);g.gain.linearRampToValueAtTime(.0001,t+d);o.connect(b);b.connect(g);g.connect(mus);o.start(t);o.stop(t+d+.05)}}
  const SCALE=[0,1,4,5,7,8,10,12,13,16,17,19];let deg=4,tune=0,warm=0,rage=0,beats=[];
  function music(){
    if(!ax||mode==='off'||ax.state!=='running')return;
    if(next<ax.currentTime-.3)next=ax.currentTime+.05;
    while(next<ax.currentTime+.15){
      warm+=(heat-warm)*.06;const s=step%16,bar=step>>4,r=ROOT[(bar>>1)%4],calm=mode==='menu',L=calm?0:warm,BASS=BASS_[tune%3];
      const bpm=calm?84:104+22*Math.min(1,Math.max(0,(L-.15)*2.5)),fast=calm||mode==='off'?0:rage,pace=Math.max(bpm,Metal.level?128+66*fast:0),m=fast>.02||Metal.level?Metal.play(next,s,bar,tune,fast,15/pace):0;
      if(s%4===0){beats.push(next);if(beats.length>6)beats.shift()}
      if(m){if(Metal.low!==null)note(next,41.2*Math.pow(2,Metal.low/12),.17,.2,320)}// the band has taken over
      else if(calm||L<.24){// open road: a low drone, a slow pulse and a wandering guitar
        if(s===0&&bar%2===0)pad(next,r*2,60/(calm?84:104)*8,.075);if(s===0||s===10)note(next,r*2,1.2,calm?.12:.17,420);
        if(!calm&&s%4===0)kick(next,.16);if(!calm&&s%4===2)tick(next,.03,8200,.04);
        const on=[0,3,6,8,11,14].includes(s)&&Math.random()<(bar%4===3?.25:.62);if(on){deg=Math.max(0,Math.min(SCALE.length-1,deg+(Math.random()*5|0)-2));pluck(next,82.4*Math.pow(2,SCALE[deg]/12)*(Math.random()<.12?2:1),.085+Math.random()*.05,1.2+Math.random())}}
      else{
        if(BASS[s]!==null)note(next,r*Math.pow(2,BASS[s]/12),.2,.3,300+L*900+(s%4?0:250));if(L>.6&&(s===6||s===14))kick(next,.4);if(s===0&&bar%2===0)pad(next,r*4,2.2,.03*L);
        if(s%4===0)kick(next,.55+.3*L);if(s%8===4&&L>.2)tick(next,.3,1500,.16);
        if(s%2===0||L>.5)tick(next,s%4===2?.12:.05,7500,.05);
        const l=LEAD[(s+(bar%2)*3)%16];if(L>.45&&l!==null&&bar%4>1)note(next,r*8*Math.pow(2,l/12),.24,.07,2200,'square');
      }
      step++;next+=15/pace;
    }
  }
  setInterval(music,50);
  return{patter,init,drive,play,levels(v,s,m){const c=k=>Math.pow(k/100,1.6);vol=c(v)*.9;sfxV=c(s);musV=c(m)*.8;if(!ax)return;const t=ax.currentTime;for(const[g,x]of[[master,vol],[sfx,sfxV],[mus,musV]]){g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(x,t,.03)}},setTune(k){tune=k},setMode(m){mode=m},setHeat(h){heat=h},setRage(r){rage=r},
    // how hard the last beat is still ringing, 1 to 0: the picture throbs in time
    throb(){if(!ax)return 0;const t=ax.currentTime;let d=9;for(const b of beats)if(b<=t)d=Math.min(d,t-b);return Math.exp(-7*d)},
    suspend(){if(ax)ax.suspend();if(quiet)quiet.pause()},resume(){if(ax){ax.resume();if(quiet)quiet.play().catch(()=>{})}},state:()=>ax?ax.state:'none'};
})();
