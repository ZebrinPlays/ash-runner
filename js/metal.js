// The band that turns up when you are on a killing streak: two down-tuned guitars, bass, double kick, snare, cymbals.
// The instruments are worked out once, a little at a time, and then played from audio.js note by note, so the speed can follow the streak.
const Metal=(()=>{
  // ---- instruments ----
  const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
  // a plucked string: a burst of noise going round and round a loop, a little duller each time
  function string(out,hz,sr,len,damp,bright,seed,v){const r=rng(seed),N=sr/hz,n=Math.floor(N-.5),fr=N-.5-n,b=new Float32Array(n+1);let l=0,i=0,z=0;for(let k=0;k<=n;k++){l+=((r()*2-1)-l)*bright;b[k]=l*.45+(1-2*k/(n+1))*.8}
    const m=n+1,pick=Math.max(1,n*.13|0),c=b.slice();for(let k=0;k<m;k++)b[k]=c[k]-.8*c[(k+m-pick)%m];
    for(let t=0;t<len;t++){const a=b[i],j=i+1===m?0:i+1,x=a*(1-fr)+b[j]*fr,y=(x+z)*.5*damp;z=x;b[i]=y;i=j;out[t]+=x*v}}
  const biq=(x,type,f,sr,q=.7,db=0)=>{const w=6.28319*f/sr,c=Math.cos(w),a=Math.sin(w)/2/q,A=Math.pow(10,db/40);let b0,b1,b2,a0,a1,a2;if(type==='lp'){b1=1-c;b0=b2=b1/2;a0=1+a;a1=-2*c;a2=1-a}else if(type==='hp'){b0=b2=(1+c)/2;b1=-1-c;a0=1+a;a1=-2*c;a2=1-a}else{b0=1+a*A;b1=-2*c;b2=1-a*A;a0=1+a/A;a1=-2*c;a2=1-a/A}
    let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<x.length;i++){const s=x[i],y=(b0*s+b1*x1+b2*x2-a1*y1-a2*y2)/a0;x2=x1;x1=s;y2=y1;y1=y;x[i]=y}return x};
  const level=(x,v)=>{let m=0;for(const s of x)m=Math.max(m,Math.abs(s));if(m)for(let i=0;i<x.length;i++)x[i]*=v/m;return x};
  // strings into a screaming amplifier and out of a big speaker box. Worked at twice the rate so the distortion stays clean of whistles
  function guitar(sr,{f,tones,secs,damp,bright,gain,fade,seed}){
    const S=sr*2,x=new Float32Array(secs*S|0);tones.forEach((t,i)=>string(x,f*t,S,x.length,damp,bright,seed+i*977,i?.8:1));
    biq(x,'hp',80,S);biq(x,'pk',650,S,.5,4);level(x,1);for(let i=0;i<x.length;i++){const e=1+2*Math.min(1,i/S);x[i]=Math.tanh(x[i]*gain*e+.12)}biq(x,'hp',60,S);for(let i=0;i<x.length;i++)x[i]=Math.tanh(x[i]*2.2);
    biq(x,'hp',70,S);biq(x,'pk',140,S,.8,2);biq(x,'pk',800,S,.7,-3);biq(x,'pk',2400,S,.8,6);biq(x,'lp',4700,S,.8);biq(x,'lp',5600,S,.7);
    const y=new Float32Array(x.length>>1),n=y.length,o=fade*sr;for(let i=0;i<n;i++)y[i]=(x[i*2]+x[i*2+1])*.5*Math.min(1,i/30)*(i>n-o?Math.pow((n-i)/o,1.5):1);return level(y,.8)}
  const E2=82.41;
  const MAKE={
    mute:(sr,k)=>guitar(sr,{f:E2*(k?1.0025:1),tones:[1,1.495],secs:.3,damp:.965,bright:.5,gain:22,fade:.22,seed:k?311:127}),
    ring:(sr,k)=>guitar(sr,{f:E2*(k?1.0025:1),tones:[1,1.4955,2.007],secs:2,damp:.9985,bright:.75,gain:26,fade:.9,seed:k?733:419}),
    lead:sr=>guitar(sr,{f:E2*4,tones:[1,1.004],secs:.7,damp:.9992,bright:.9,gain:20,fade:.3,seed:881}),
    kick(sr){const x=new Float32Array(sr*.26|0),r=rng(5);let a=0;for(let i=0;i<x.length;i++){const t=i/sr;a+=6.28319*(46+190*Math.exp(-t*60))/sr;x[i]=Math.sin(a)*Math.exp(-t*15)+(r()*2-1)*.7*Math.exp(-t*260)+Math.sin(t*6.28*2900)*.8*Math.exp(-t*190)}return level(x,.95)},
    snare(sr){const x=new Float32Array(sr*.3|0),r=rng(9);for(let i=0;i<x.length;i++)x[i]=r()*2-1;biq(x,'hp',900,sr);biq(x,'pk',3800,sr,.8,6);level(x,1);for(let i=0;i<x.length;i++){const t=i/sr;x[i]=Math.tanh(1.6*(x[i]*(.75*Math.exp(-t*19)+.5*Math.exp(-t*90))+.6*Math.sin(6.28*(188*t+1.2*(1-Math.exp(-t*50))))*Math.exp(-t*24)))}return level(x,.9)},
    crash(sr){const x=new Float32Array(sr*1.7|0),r=rng(13),h=[3170,4210,5330,6470,7790,9110];for(let i=0;i<x.length;i++){const t=i/sr;let m=0;for(const f of h)m+=Math.sin(6.28319*f*t+2*Math.sin(6.28319*f*.731*t));x[i]=(r()*2-1)*.8+m*.13}biq(x,'hp',2600,sr);for(let i=0;i<x.length;i++){const t=i/sr;x[i]*=Math.exp(-t*2.7)*(1+Math.exp(-t*40))*Math.min(1,(x.length-i)/2000)}return level(x,.8)},
    hat(sr){const x=new Float32Array(sr*.07|0),r=rng(17);for(let i=0;i<x.length;i++)x[i]=r()*2-1;biq(x,'hp',7000,sr);for(let i=0;i<x.length;i++)x[i]*=Math.exp(-i/sr*62);return level(x,.7)}};
  // ---- what they play. x: a choked chug, O: let it ring, followed by how many half steps up. Two bars each ----
  const P=s=>s.trim().split(/\s+/).map(q=>q==='.'?null:[q[0]==='O',+q.slice(1)||0]);
  const RIFF=[
    [P('x . x x . x x . x x . x O1 . . . x . x x . x x . x x . x O3 . O1 .'),P('x x . x x . x x . x x . O3 . O1 . x x . x x . x x . x x . O6 . O5 .'),P('x . . x x . . x x . x . O1 . O0 . x . . x x . . x x . x . O5 . O3 .')],
    [P('O0 . x x O1 . x x O3 . x x O1 . O0 . O0 . x x O1 . x x O6 . O5 . O3 . O1 .'),P('O0 . . x x x O3 . . x x x O1 . x x O0 . . x x x O6 . . x x x O5 . O1 .'),P('O0 x x O1 x x O0 x x O3 x x O1 . O3 . O0 x x O1 x x O0 x x O7 x x O6 . O5 .')],
    [P('x x x x x x x x x1 x1 x1 x1 x x x x x3 x3 x3 x3 x1 x1 x1 x1 O6 . x x O5 . x x'),P('x x x x O1 x x x x x x x O3 x O1 x x x x x O1 x x x x x x x O6 x O5 x'),P('O0 x x x O0 x x x O1 x x x O3 x O1 x O0 x x x O0 x x x O6 x x x O5 x O3 x')]];
  const UP=[0,0,3,1],TUNE=[0,null,1,null,0,null,7,null,8,null,7,null,3,null,1,null,0,null,3,null,5,null,6,null,7,null,6,null,5,1,3,1];
  const K=[[0,3,6,8,11],[0,2,3,6,8,10,11,14],[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]];
  // ---- playing it ----
  let ax,bus,L,R,C,b={},made=0,last=null,level_=0,fresh=false,low=null;
  function start(ctx,to){ax=ctx;const g=(v,t)=>{const q=ax.createGain();q.gain.value=v;q.connect(t);return q},pan=x=>{const q=g(1,bus);if(!ax.createStereoPanner)return q;const s=ax.createStereoPanner();s.pan.value=x;s.connect(bus);return s};bus=g(1,to);L=pan(-.75);R=pan(.75);C=bus;
    const sr=ax.sampleRate,l=[['kick'],['snare'],['hat'],['mute',0],['mute',1],['crash'],['lead'],['ring',0],['ring',1]],go=()=>{const q=l.shift();if(!q){made=1;return}const d=MAKE[q[0]](sr,q[1]),a=ax.createBuffer(1,d.length,sr);a.getChannelData(0).set(d);b[q[0]+(q[1]??'')]=a;setTimeout(go,60)};setTimeout(go,1500)}
  function hit(n,t,v,to,rate=1,len){const s=ax.createBufferSource(),g=ax.createGain();s.buffer=b[n];s.playbackRate.value=rate;g.gain.setValueAtTime(v,t);if(len)g.gain.setTargetAtTime(0,t+len,.018);s.connect(g);g.connect(to);s.start(t);if(len)s.stop(t+len+.15);return g}
  // how hard they are going, from the streak: 0 not at all, then 1, 2, 3. It only eases off well below the point where it kicked in
  const AT=[.17,.42,.7];function want(rage){let w=level_;while(w<3&&rage>=AT[w])w++;while(w>0&&rage<AT[w-1]-.1)w--;return w}
  // one sixteenth of a bar at time t. bar counts up, tune picks the riff. Says whether it played
  function play(t,s,bar,tune,rage,dur){
    if(!made)return 0;
    if(s%4===0){const w=want(rage);if(w>level_||w<level_&&s===0){fresh=w>level_;level_=w}}
    if(!level_){last=null;return 0}
    const k=level_-1,i=(bar%2)*16+s,half=2**(1/12),up=UP[(bar>>1)%4],v=[.2,.25,.28][k],q=RIFF[k][tune%3][i];
    if(fresh){fresh=false;hit('crash',t,.34,C);hit('kick',t,.6,C);hit('snare',t,.3,C);if(!(q&&q[0]))chord(t,[true,0],up,v,half,dur*3)}
    low=q?q[1]+up:null;
    if(q){let l=1;const r=RIFF[k][tune%3];while(l<8&&!r[(i+l)%32])l++;chord(t,q,up,v,half,l*dur)}
    if(K[k].includes(s))hit('kick',t,k===2&&s%2?.36:.55,C);
    if(k<2?s%8===4:s%4===2||s===4||s===12)hit('snare',t,k===2&&s%4===2?.3:.46,C);
    if(k===1?s%2===0:s%4===0)hit('hat',t,s%4?.07:.12,C);if(s===0&&bar%(k===2?1:2)===0)hit('crash',t,k===2?.2:.17,C,k===2&&bar%2?1.12:1);
    if(bar%4===3&&s>=12)hit('snare',t,.16+.07*(s-12),C);
    if(k===2&&bar%8>3){const n=TUNE[i];if(n!==null)for(const d of[0,.5])hit('lead',t+d*dur,.075,d?R:L,Math.pow(half,n+up),dur*.9)}
    return level_}
  function chord(t,q,up,v,half,len){if(last){last.forEach(g=>{g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(v,t);g.gain.setTargetAtTime(0,t,.006)});last=null}const r=Math.pow(half,q[1]+up),n=q[0]?'ring':'mute';const a=[hit(n+0,t,v,L,r,q[0]?len:0),hit(n+1,t+.006,v,R,r,q[0]?len:0)];if(q[0])last=a}
  return{start,play,get low(){return low},MAKE,RIFF,get level(){return level_},get ready(){return !!made},off(){level_=0;last=null}};
})();
