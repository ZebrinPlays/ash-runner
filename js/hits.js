// Making damage impossible to miss: the edge of the screen goes red on the side the hit came from, acid splashes on the glass,
// the health gauge shows what it cost, and anything that eats health steadily (storm, fire, harpoon) pulses until it stops.
const Hits=(()=>{
  const side=[0,0,0,0];// left, top (ahead), right, bottom (behind): 1 is a hard hit
  let burn=0,beat=0,stars=[],lost=0,lostT=0,quiet=0,low=0;
  const clear=()=>{side.fill(0);burn=beat=lost=lostT=quiet=low=0;stars=[]};
  // n: health lost. at: where it came from, if anywhere. shot: a gob of acid
  function take(n,at,shot){
    const k=clamp(.5+n/p.maxHull*3,.5,1);
    if(at){const dx=at.x-p.x,dz=at.z-p.z,d=Math.hypot(dx,dz)||1,r=(dz*Math.sin(p.h)-dx*Math.cos(p.h))/d,f=(dx*Math.sin(p.h)+dz*Math.cos(p.h))/d;
      [-r,f,r,-f].forEach((v,i)=>{side[i]=Math.max(side[i],v>.35?k:k*.3)});
      if(shot&&f>-.2){if(stars.length>5)stars.shift();stars.push({x:clamp(.5+r*.34+rr2(.1),.1,.9),y:.3+Math.random()*.5,a:Math.random()*6.28,s:.7+Math.random()*.6,t:5})}
    }else for(let i=0;i<4;i++)side[i]=Math.max(side[i],k*.85);
    lost=(lostT>0?lost:0)+n;lostT=1;
    if(quiet<=0){quiet=.14;Sound.play.hurt(clamp(.45+n/p.maxHull*4,.45,1));buzz(40)}
  }
  // health is draining right now. Call it every step for as long as it is
  const drain=()=>{burn=.25};
  function step(dt){for(let i=0;i<4;i++)side[i]=Math.max(0,side[i]-dt*(side[i]>.5?1.1:.9));burn-=dt;quiet-=dt;lostT-=dt;low=p.hull<p.maxHull*.3&&!p.dead?1:0;if(burn>0||low)beat+=dt*(burn>0?7:4.2);else beat=0;for(const s of stars)s.t-=dt;stars=stars.filter(s=>s.t>0)}
  // soft strips of red, painted once and stretched to fit
  const strip=(()=>{const c=document.createElement('canvas');c.width=64;c.height=4;const g=c.getContext('2d'),q=g.createLinearGradient(0,0,64,0);q.addColorStop(0,'rgba(150,0,0,1)');q.addColorStop(.16,'rgba(235,10,0,.9)');q.addColorStop(.5,'rgba(255,25,5,.34)');q.addColorStop(1,'rgba(255,30,5,0)');g.fillStyle=q;g.fillRect(0,0,64,4);return c})();
  function edge(g,i,a,W,H,w){if(a<.02)return;g.save();g.globalAlpha=Math.min(1,a);if(i===1){g.translate(W,0);g.rotate(Math.PI/2);g.drawImage(strip,0,0,w,W)}else if(i===3){g.translate(0,H);g.rotate(-Math.PI/2);g.drawImage(strip,0,0,w,W)}else if(i===2){g.translate(W,H);g.rotate(Math.PI);g.drawImage(strip,0,0,w,H)}else g.drawImage(strip,0,0,w,H);g.restore()}
  // on the windscreen, under the dash
  function glass(g,L){
    // acid: a green splash that eats at the glass, runs down it and bubbles away
    for(const s of stars){const x=s.x*L.W,y=s.y*L.dashY,R=13*L.u*s.s,age=5-s.t,a=Math.min(1,s.t/1.6),pop=Math.min(1,age*9);g.save();g.beginPath();g.rect(0,0,L.W,L.dashY);g.clip();g.translate(x,y);g.globalAlpha=a;
      const blob=(k,o)=>{g.beginPath();for(let i=0;i<=22;i++){const q=i/22*6.283,r=R*k*pop*(.72+.3*Math.sin(q*3+s.a)+.24*Math.sin(q*5+s.a*3));g[i?'lineTo':'moveTo'](Math.cos(q)*r,Math.sin(q)*r+o)}g.closePath()};
      g.fillStyle='rgba(34,58,8,.55)';blob(1.16,1);g.fill();g.fillStyle='rgba(126,196,38,.62)';for(let i=0;i<4;i++){const u=(i-1.5)*R*.42,l=R*(.5+.9*Math.abs(Math.sin(s.a*3+i*2.1)))*Math.min(1.9,age*.75),w=R*(.1+.05*(i%2));g.beginPath();g.moveTo(u-w*1.5,0);g.lineTo(u-w,l);g.arc(u,l,w*1.25,Math.PI,0,true);g.lineTo(u+w*1.5,0);g.fill()}
      blob(1,0);g.fill();g.fillStyle='rgba(206,255,92,.5)';blob(.52,-R*.08);g.fill();
      for(let i=0;i<6;i++){const q=i*1.05+s.a,c=(age*1.5+i*.37)%1,r=R*(.2+.55*Math.abs(Math.sin(i*2.7+s.a)));g.beginPath();g.arc(Math.cos(q)*r,Math.sin(q)*r,R*.15*c,0,6.283);g.lineWidth=1;g.strokeStyle='rgba(240,255,190,'+.8*(1-c)+')';g.stroke()}
      for(let i=0;i<5;i++){const q=i*1.3+s.a*2,r=R*(1.35+.5*Math.sin(i*3+s.a))*pop;g.beginPath();g.arc(Math.cos(q)*r,Math.sin(q)*r,R*.09,0,6.283);g.fillStyle='rgba(126,196,38,.7)';g.fill()}g.restore()}
  }
  // over everything
  function draw(g,W,H){
    if(p.dead)return;const soft=OPT.flash?1:.55,m=Math.min(W,H),wave=.5-.5*Math.cos(beat),b=burn>0?.4+.45*wave:low?.12+.38*wave:0;
    for(let i=0;i<4;i++)edge(g,i,Math.max(side[i],b)*soft,W,H,m*(i%2?.3:.42)*(.75+.5*side[i]))}
  return{take,drain,clear,step,glass,draw,get lost(){return lostT>0?Math.max(1,Math.round(lost)):0},get burning(){return burn>0}};
})();
