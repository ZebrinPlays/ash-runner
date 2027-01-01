// Making damage impossible to miss: the edge of the screen goes red on the side the hit came from, bullets star the glass,
// the health gauge shows what it cost, and anything that eats health steadily (storm, fire, harpoon) pulses until it stops.
const Hits=(()=>{
  const side=[0,0,0,0];// left, top (ahead), right, bottom (behind): 1 is a hard hit
  let burn=0,beat=0,stars=[],lost=0,lostT=0,quiet=0,low=0;
  const clear=()=>{side.fill(0);burn=beat=lost=lostT=quiet=low=0;stars=[]};
  // n: health lost. at: where it came from, if anywhere. shot: a bullet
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
    for(const s of stars){const x=s.x*L.W,y=s.y*L.dashY,R=15*L.u*s.s,a=Math.min(1,s.t/1.5);g.save();g.translate(x,y);g.rotate(s.a);g.strokeStyle='rgba(255,250,238,'+.85*a+')';g.lineWidth=1.3;g.beginPath();for(let i=0;i<11;i++){const q=i*.571+.3*Math.sin(i*7+s.a*9),r=R*(.7+.9*Math.abs(Math.sin(i*5.3+s.a*5)));g.moveTo(Math.cos(q)*R*.16,Math.sin(q)*R*.16);g.lineTo(Math.cos(q+.12)*r*.55,Math.sin(q+.12)*r*.55);g.lineTo(Math.cos(q)*r,Math.sin(q)*r);if(i%3===0){g.moveTo(Math.cos(q)*R*.45,Math.sin(q)*R*.45);g.lineTo(Math.cos(q+.5)*R*.5,Math.sin(q+.5)*R*.5)}}g.stroke();g.fillStyle='rgba(20,10,8,'+.85*a+')';g.beginPath();g.arc(0,0,R*.2,0,6.283);g.fill();g.restore()}
  }
  // over everything
  function draw(g,W,H){
    if(p.dead)return;const soft=OPT.flash?1:.55,m=Math.min(W,H),wave=.5-.5*Math.cos(beat),b=burn>0?.4+.45*wave:low?.12+.38*wave:0;
    for(let i=0;i<4;i++)edge(g,i,Math.max(side[i],b)*soft,W,H,m*(i%2?.3:.42)*(.75+.5*side[i]))}
  return{take,drain,clear,step,glass,draw,get lost(){return lostT>0?Math.max(1,Math.round(lost)):0},get burning(){return burn>0}};
})();
