// Game rules, driving, camera, input, menus.
const renderer=new T.WebGLRenderer({canvas:document.getElementById('gl'),antialias:true,powerPreference:'high-performance'});
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
const camera=new T.PerspectiveCamera(60,1,.3,1150);camera.rotation.order='YXZ';
let quality=2,avg=16,driveAvg=16.67;try{const q=+localStorage.getItem('ash.q');if(q>=1&&q<=2)quality=Math.min(2,q+.25)}catch(e){}// start near what this phone settled on last time

// ---- save ----
const UP={
  engine:{name:'Engine',d:'Higher top speed and pull'},
  armor:{name:'Hull',d:'Takes more punishment'},
  cooling:{name:'Coolant',d:'Longer boosts'},
  guns:{name:'Shielding',d:'Anomalies hurt less'},
  tires:{name:'Tyres',d:'Grip on road and mud'},
},COST=[200,420,800,1400,2200];
const fresh=()=>({day:1,bank:0,best:0,won:false,up:{engine:0,armor:0,cooling:0,guns:0,tires:0},kills:0,taught:false});
let save=fresh();
try{const s=JSON.parse(localStorage.getItem('ash.save'));if(s&&s.up)save={...save,...s,up:{...save.up,...s.up}}}catch(e){}
const store=()=>{try{localStorage.setItem('ash.save',JSON.stringify(save))}catch(e){}};

// ---- state ----
const G={mode:'title',cabin:false,moving:false,t:0,foes:[],caches:[],marks:[],toasts:[],radio:null,lock:null,scrap:0,got:0,time:99,combo:0,comboT:0,homeward:false,hint:'',p:{x:0,z:0,y:0,h:0,speed:0,steer:0,lever:0,heat:0,hot:false,b:0,shake:0,flash:0,hull:100,maxHull:100}};
const p=G.p,keys={};let touches={},storm=0,run={},queue=[],slow=1,bolt=0;
const toast=(t,c='#ffe2b8',size=20,life=1.7)=>{G.toasts=G.toasts.filter(q=>q.t!==t);G.toasts.unshift({t,c,size,life,max:life});G.toasts.length=Math.min(4,G.toasts.length)};
const say=(t,who='HAVEN RADIO')=>queue.push({t,who,life:2.6+t.length*.06});
const pick=a=>a[Math.random()*a.length|0];
function award(n,label){G.combo=G.comboT>0?Math.min(9,G.combo+1):1;G.comboT=4;n=Math.round(n*(1+(G.combo-1)*.15));G.scrap+=n;run.style+=n;if(label)toast(label+'  +'+n,'#f0b64a',17,1.3)}

const isBoss=d=>d%5===0;
function plan(day){// which caches, how long
  const n=Math.min(2+Math.ceil(day/2),6),r=seeded(day*7919+13),pool=PLACES.map(q=>{for(let i=0;i<60;i++){const a=r()*6.28,d=q.r*(.25+r()*.6),x=q.x+Math.cos(a)*d,z=q.z+Math.sin(a)*d;if(free(x,z,7)&&roadDist(x,z)>9)return{x,z,k:r(),place:q.name}}return{x:q.x+q.r,z:q.z,k:r(),place:q.name}});
  const reach=560+day*170;let l=pool.filter(c=>Math.hypot(c.x,c.z)<Math.max(840,reach)).sort((a,b)=>a.k-b.k);l=l.slice(0,n);
  let x=0,z=0,left=[...l],len=0;while(left.length){left.sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z));const c=left.shift();len+=Math.hypot(c.x-x,c.z-z);x=c.x;z=c.z}len+=Math.hypot(x,z);
  l.sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z));return{caches:l,time:Math.round((len/9.5+80+(isBoss(day)?40:0))/5)*5,mood:MOODS[(day-1)%4]};
}
function startRun(){
  Sound.init();const D=plan(save.day),u=save.up;
  restoreItems();G.goal=null;G.exit=null;G.white=0;G.glitch=0;G.hooked=0;for(const k of pickups){k.visible=false;k.on=false}
  Object.assign(p,{x:roadV(0,6),z:6,h:.12,vx:0,vz:0,vy:0,speed:0,steer:0,lever:0,heat:0,hot:false,b:0,shake:0,flash:0,maxHull:100+u.armor*35,air:0,air0:false,slip:0,gun:0,recoil:0,w:0,loose:0,hop:0,slide:0,drift:false,back:0,jam:0,rev:0,pitch:0,roll:0,susp:0,suspV:0,dead:0,inv:0});
  p.y=terrain(p.x,p.z);p.hull=p.maxHull;touches={};
  G.caches=D.caches.map(c=>({...c,got:false}));
  Object.assign(G,{mode:'run',cabin:true,moving:true,scrap:0,got:0,time:D.time,combo:0,comboT:0,homeward:false,toasts:[],radio:null,lock:null,hint:''});queue=[];
  run={style:0,kills:0,seen:{},phase:'calm',hush:0,met:{},caches:0,total:D.time,D,driven:0,teach:save.taught?9:0,warned:false};storm=0;slow=1;Zone.reset();
  cacheMeshes.forEach((m,i)=>{const c=G.caches[i];m.visible=m.beam.visible=!!c&&!c.boss;if(c&&!c.boss){m.position.set(c.x,terrain(c.x,c.z),c.z);m.rotation.y=i;m.beam.position.copy(m.position);c.m=m}});
  setMood(D.mood);Weather.start(save.day);hero.visible=false;hood.visible=true;show(null);Sound.setMode('run');
  toast('Day '+save.day,'#ffe2b8',34,2.6);
  if(isBoss(save.day))say('The Walker is out there today. Tall as a mast. Stay clear of its feet and it will not mind you.');
  else if(save.day===1)say('Easy does it. Blue on the compass is a core. Bring me every one you find out there.');
  else say(pick(['Scouts marked '+G.caches.length+' cores. No rush. Enjoy the trees.','Morning. The forest moved a little overnight. Mind the new bits.','Quiet on every channel. I like it quiet.','You know how it goes. It is calm right up until you take the last one.']));
}

// ---- salvage and harm ----
function drop(x,z,fix){const m=pickups.find(k=>!k.on);if(!m)return;m.on=true;m.visible=true;m.fix=fix;m.geometry=fix?wrenchGeo:gearGeo;m.position.set(x,terrain(x,z)+.9,z);m.age=0}
function hurt(n,why){if(p.dead||p.inv>0)return;p.hull-=n;p.flash=Math.min(.8,p.flash+.1+n*.018);if(p.hull<=0){p.hull=0;die(why)}else if(p.hull<p.maxHull*.3&&!run.warned){run.warned=true;Sound.play.alarm();say('Your hull is nearly gone. Break open wrecks and crates for repair kits, or find a lull.')}}
function die(why){p.dead=.001;run.why=why;explode(p.x+Math.sin(p.h)*4,p.y+1,p.z+Math.cos(p.h)*4,1.6);Sound.play.boom(1);slow=.35;p.lever=0;Sound.setMode('off');Sound.play.lose()}
// ---- rigid bodies ----
// Each car is a chain of circles along its length with mass m, turning inertia I and yaw rate w,
// so where it gets hit decides how it spins. body(): {offs, rad, m, I}
const MYBODY={offs:[-1.2,1.2],rad:1.05,m:1,I:4.2};
// velocity along n at lever arm (rx,rz), and how strongly n turns the body
const velAt=(b,rx,rz,nx,nz)=>(b.vx+b.w*rz)*nx+(b.vz-b.w*rx)*nz;
function shove(b,B,rx,rz,jx,jz){b.vx+=jx/B.m;b.vz+=jz/B.m;const top=b===p?2.6:4.5;b.w=clamp(b.w+(rz*jx-rx*jz)/B.I,-top,top)}
function wallHit(b,B,rx,rz,nx,nz){
  const vn=velAt(b,rx,rz,nx,nz);if(vn>=0)return 0;
  const c=rz*nx-rx*nz,j=-1.25*vn/(1/B.m+c*c/B.I),vt=velAt(b,rx,rz,-nz,nx),ct=-rz*nz-rx*nx,f=clamp(-vt/(1/B.m+ct*ct/B.I),-.16*j,.16*j);
  shove(b,B,rx,rz,nx*j-nz*f,nz*j+nx*f);b.hx=nx;b.hz=nz;return -vn;
}
// push a body out of solid things; returns impact speed
function collide(b,B){
  let imp=0;
  for(const off of B.offs){
    const rx=Math.sin(b.h)*off,rz=Math.cos(b.h)*off,r=B.rad;
    for(const o of near(solids,b.x+rx,b.z+rz)){
      if(b.y>o.top)continue;let nx,nz,pen;const dx=b.x+rx-o.x,dz=b.z+rz-o.z;
      if(o.r){const d=Math.hypot(dx,dz)||.01;pen=o.r+r-d;if(pen<=0)continue;nx=dx/d;nz=dz/d;
        if(o.low){const s=Math.hypot(b.vx,b.vz);if(s>7){if(!(b.hop>0)&&d<o.r+.5){b.hop=.45;b.y+=.2;b.vy=Math.min(8,2+s*.1);b.vx*=.95;b.vz*=.95;b.w+=(dx*b.vz-dz*b.vx>0?-1:1)*Math.min(.9,s*.018);if(b===p){Sound.play.crash(.25);p.shake=Math.max(p.shake,.22)}}continue}}}
      else{const lx=dx*o.co-dz*o.si,lz=dx*o.si+dz*o.co,cx=clamp(lx,-o.hx,o.hx),cz=clamp(lz,-o.hz,o.hz);let ax=lx-cx,az=lz-cz,d=Math.hypot(ax,az);
        if(d>0){pen=r-d;if(pen<=0)continue;ax/=d;az/=d}else{const px=o.hx-Math.abs(lx),pz=o.hz-Math.abs(lz);if(px<pz){ax=Math.sign(lx)||1;az=0;pen=px+r}else{ax=0;az=Math.sign(lz)||1;pen=pz+r}}
        nx=ax*o.co+az*o.si;nz=-ax*o.si+az*o.co}
      b.x+=nx*pen;b.z+=nz*pen;imp=Math.max(imp,wallHit(b,B,rx-nx*r,rz-nz*r,nx,nz));
    }
  }
  const q=rampAt(b.x,b.z);if(q&&q.h>b.y+1.3){const o=q.o;b.x+=o.si*.6;b.z+=o.co*.6;imp=Math.max(imp,wallHit(b,B,-o.si*1.5,-o.co*1.5,o.si,o.co))}
  const lim=1400;for(const a of['x','z'])if(Math.abs(b[a])>lim){b[a]=Math.sign(b[a])*lim;b['v'+a]*=-.4}
  return imp;
}
// tyres swing the direction of travel toward the nose and keep the speed; low grip = long slide
function tyres(b,dt,grip,limit){
  const fx=Math.sin(b.h),fz=Math.cos(b.h);let vf=b.vx*fx+b.vz*fz,vl=-b.vx*fz+b.vz*fx;
  if(vf>2){const s=Math.hypot(vf,vl);let a=Math.atan2(vl,vf)*Math.exp(-grip*dt);if(limit)a=clamp(a,-limit,limit);b.slide=a;const k=s*(1-.09*Math.abs(Math.sin(a))*dt*3);vf=Math.cos(a)*k;vl=Math.sin(a)*k}
  else{vl*=Math.exp(-Math.max(grip,2.5)*dt);b.slide=0}
  b.vx=fx*vf-fz*vl;b.vz=fz*vf+fx*vl;return vf;
}
function shockwave(x,z,pow){const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz)||1;if(d>14)return;const k=pow*(1-d/14);p.vx+=dx/d*k;p.vz+=dz/d*k;p.w+=rr2(k*.09);p.loose=.6;if(k>5&&p.air<=0){p.y+=.2;p.vy=k*.35}}
const groundAt=(x,z,y)=>{const t=terrain(x,z),q=rampAt(x,z);return q&&q.h>t&&q.h<y+1.3?q.h:t};
const _a=new T.Vector3(),_b=new T.Vector3();

const WEIGHT={tree:.9,pole:.9,crate:.96,sign:.97,barrel:.95,barrier:.84,wreck:.7};// share of speed kept
function smashIt(it,vx,vz,mine){
  breakItem(it);const d=Math.hypot(it.x-p.x,it.z-p.z);
  if(it.kind==='barrel'){explode(it.x,it.y+1,it.z,1.1);if(d<200)Sound.play.boom(clamp(.9-d/200,.1,.8));p.shake=Math.max(p.shake,clamp(.5-d/60,0,.45));
    if(d<8&&!mine)hurt(6,'Caught in a blast');if(mine){hurt(3,'Caught in a blast');award(8,'Boom')}
    shockwave(it.x,it.z,mine?9:17);
    for(const o of near(smashGrid,it.x,it.z))if(o.alive&&o!==it&&Math.hypot(o.x-it.x,o.z-it.z)<5)smashIt(o,rr2(12),rr2(12),false)}
  else{fling(it,vx,vz);debris(it.x,it.y,it.z,3,vx,vz,.6);if(d<60)Sound.play.smash();if(mine){const k=WEIGHT[it.kind],side=-(it.x-p.x)*Math.cos(p.h)+(it.z-p.z)*Math.sin(p.h),s=p.speed;p.shake=Math.max(p.shake,.1+(1-k)*1.4);p.w=clamp(p.w-clamp(side,-1.5,1.5)*s*(1-k)*.12,-3,3);p.vx*=k;p.vz*=k;if(it.kind==='wreck'){p.loose=.35;Sound.play.crash(.6);if(s>15)hurt(2,'Wrecked at speed');for(let q=0;q<3;q++)drop(it.x+vx*.5+rr2(3),it.z+vz*.5+rr2(3),q===0&&Math.random()<.35)}if(it.kind==='crate'){for(let q=0;q<2;q++)drop(it.x+vx*.4+rr2(1.5),it.z+vz*.4+rr2(1.5),q===0&&Math.random()<.2)}if(it.kind!=='tree')award(it.kind==='crate'||it.kind==='wreck'?10:3,null)}}
}

// ---- the player's car ----
function stepPlayer(dt){
  const u=save.up;let st=(keys.right?1:0)-(keys.left?1:0);for(const t of Object.values(touches))if(t.side<0)st=t.s;
  if(p.dead){st=0;p.lever=0}
  st*=.55+.45*Math.abs(st);p.steer+=(st-p.steer)*Math.min(1,11*dt);p.lever=clamp(p.lever+((keys.up?1:0)-(keys.down?1:0))*1.8*dt,0,1);
  if(p.heat>=1&&!p.hot){p.hot=true;Sound.play.alarm();toast('Overheated','#ff7a4a',20)}if(p.heat<.3)p.hot=false;
  const boost=p.lever>.8&&!p.hot&&!p.dead;if(boost&&p.b<.05)Sound.play.boost();p.b+=((boost?1:0)-p.b)*Math.min(1,5*dt);
  p.heat=clamp(p.heat+(boost?.115/(1+u.cooling*.28):-.16-u.cooling*.03)*dt,0,1);
  const road=roadDist(p.x,p.z)<7.5,off=road?1:.8+u.tires*.035,brake=p.lever<.06,cruise=(21+u.engine*1.3)*off,top=(32+u.engine*1.8)*(road?1:.86+u.tires*.02);p.cruise=cruise;p.top=top;
  // held past the bottom of the lever: brake to a stop, then back up
  {const T=Object.values(touches),press=T.some(t=>t.rev);if(press)p.lever=0;p.revHeld=press||!!keys.down;const held=!p.dead&&(press||brake&&(keys.down||T.some(t=>t.side>0&&t.over>10))),f=p.vx*Math.sin(p.h)+p.vz*Math.cos(p.h);p.rev=held&&f<1.5?p.rev+dt:0;if(p.rev>0){p.back=0;p.jam=0;if(p.rev>.18)run.reversed=true}}
  const hill=1-.4*Math.sin(clamp(p.pitch,-.6,.6)),reverse=p.rev>.18,target=reverse?-7.5:p.back>0?-11:(boost?top:brake?0:clamp((p.lever-.06)/.62,0,1)*cruise)*hill;p.hop-=dt;p.loose-=dt;p.back-=dt;
  const ground=p.air<=0;let v=Math.hypot(p.vx,p.vz);
  if(ground){
    const hard=Math.abs(p.steer),flick=brake&&!reverse&&hard>.45&&v>9;
    p.drift=p.back<=0&&(flick||p.b>.5&&hard>.92&&v>23||p.drift&&v>7&&(hard>.6||Math.abs(p.slide)>.3));
    const grip=p.loose>0?2.2:p.drift?(flick?1.5:2.9)+u.tires*.15:(road?9:6.8)+u.tires*.6;
    const vf=tyres(p,dt,grip,p.loose>0?0:.6);v=Math.hypot(p.vx,p.vz);
    // engine and brakes change the speed along the way the car is travelling, so a slide keeps its momentum
    const fx=Math.sin(p.h),fz=Math.cos(p.h);
    if(vf>2&&target>=0){const k=(v+clamp(target-v,-(brake?(flick?8:20):5)*dt,(boost?12.5+u.engine:8.5+u.engine*.7)*(1-.62*Math.min(1,v/top))*dt))/v;p.vx*=k;p.vz*=k}
    else{const d=clamp(target-vf,-(vf>2?20:p.back>0?14:9)*dt,9*dt);p.vx+=fx*d;p.vz+=fz*d}
    const rate=1.42*p.steer*Math.min(1,Math.abs(vf)/7)*(1-.4*Math.min(1,v/38))*(flick?1.6:p.drift?1.15:1)*(vf<-.5?-1:1);
    let want=-rate;if(p.back>0){const a=Math.atan2(p.hx,p.hz)-p.h;want=Math.sign(Math.sin(a)||1)*1.5}
    p.w+=(want-p.w)*Math.min(1,(p.loose>0?2.2:10)*dt);
    if(p.drift&&Math.abs(p.slide)>.16){run.drift=(run.drift||0)+dt;if(Math.random()<dt*40)for(const s of[-1,1])puff(p.x-fx*2-fz*s,p.y+.3,p.z-fz*2+fx*s,{life:1.1,s:.9,s1:4,a:.34,c:'#a8785a',vy:1})}
    else{if(run.drift>.7)award(Math.round(run.drift*9),'Drift '+run.drift.toFixed(1)+'s');run.drift=0}
    // nose against something: back out and swing clear
    p.jam=!brake&&v<2.5&&p.hx!==undefined&&p.back<=0&&run.driven>10?p.jam+dt:0;if(p.jam>.8){p.jam=0;p.back=1}
    if(im0>0)im0-=dt;
  }else p.w+=(-p.steer*.55-p.w)*Math.min(1,.9*dt);
  p.h+=p.w*dt;const fx=Math.sin(p.h),fz=Math.cos(p.h);
  p.slip=ground?Math.abs(Math.sin(p.slide))*v*.8+(brake&&v>9?8:0):0;
  p.x+=p.vx*dt;p.z+=p.vz*dt;p.speed=v;run.driven+=v*dt;p.inv-=dt;
  // height, jumps
  const g0=groundAt(p.x,p.z,p.y);
  if(p.y>g0+.12||p.vy*dt+p.y>g0+.1&&p.vy>1.5){p.vy-=20*dt;p.y+=p.vy*dt;p.air+=dt;if(p.y<=g0){land(g0)}}
  else{p.vy=clamp((g0-p.y)/Math.max(dt,.004),-12,19);p.y=g0;if(p.air>0)land(g0);p.air=0}
  function land(g){const s=(terrain(p.x+p.vx*.05,p.z+p.vz*.05)-terrain(p.x-p.vx*.05,p.z-p.vz*.05))/.1,im=Math.max(0,s-p.vy);p.y=g;if(p.air>.55){award(Math.round(p.air*18),'Airtime '+p.air.toFixed(1)+'s')}if(p.air>.25){p.suspV-=clamp(im*.16,0,2.4);p.shake=Math.max(p.shake,clamp(im/38,0,.5));Sound.play.crash(clamp(im/40,.05,.5));if(im>9){const k=1-Math.min(.22,(im-9)*.018);p.vx*=k;p.vz*=k}if(im>21)hurt((im-21)*1.4*(1-u.armor*.07),'Landed too hard');if(Math.abs(p.w)>.8)p.loose=.35;for(let i=0;i<6;i++)puff(p.x+rr2(2)+fx*3,p.y+.3,p.z+rr2(2)+fz*3,{life:.9,s:1,s1:4,a:.35,vy:2})}p.air=0;p.vy=0}
  p.suspV+=(-p.susp*130-p.suspV*11)*dt;p.susp=clamp(p.susp+p.suspV*dt,-.35,.35);if(ground&&!road)p.suspV+=rr2(p.speed*.9*dt);
  const q=1.7,yf=groundAt(p.x+fx*q,p.z+fz*q,p.y+1),yb=groundAt(p.x-fx*q,p.z-fz*q,p.y+1),yl=terrain(p.x+fz,p.z-fx),yr=terrain(p.x-fz,p.z+fx),air=p.air>.08;
  p.pitch+=((air?clamp(p.vy*.02,-.34,.3):Math.atan2(yf-yb,q*2))-p.pitch)*Math.min(1,(air?1.7:10)*dt);p.roll+=((air?0:Math.atan2(yl-yr,2)*.6)+p.steer*.035*Math.min(1,p.speed/18)-p.roll)*Math.min(1,8*dt);
  const im=collide(p,MYBODY);
  if(im>6&&Math.abs(Math.sin(p.h)*p.hx+Math.cos(p.h)*p.hz)>.6)im0=2.6;if(im>5){p.loose=Math.max(p.loose,clamp(im*.02,.1,.6));sparks(p.x-p.hx*1.3,p.y+1,p.z-p.hz*1.3,Math.min(24,im));Sound.play.crash(clamp(im/30,.1,1));p.shake=Math.max(p.shake,clamp(im/30,.1,.9));if(navigator.vibrate)navigator.vibrate(60+im*4);if(im>9)hurt((im-8)*.6*(1-u.armor*.07),'Wrecked at speed');G.combo=0;}
  for(const it of near(smashGrid,p.x,p.z))if(it.alive&&Math.hypot(it.x-p.x,it.z-p.z)<it.r+1.5&&p.speed>4&&p.y<it.y+2.5)smashIt(it,p.vx,p.vz,true);
  p.shake=Math.max(0,p.shake-dt*1.1);p.flash=Math.max(0,p.flash-dt*1.1);p.recoil*=Math.exp(-14*dt);
}
let im0=0;
function unleash(){// the quiet breaks: a way out opens, and nothing wants you to reach it
  run.phase='break';let best=null;const r=430+Math.min(230,save.day*28);
  for(let i=0;i<80&&!best;i++){const a=p.h+rr2(i<40?1:3.1),d=r*(.9+Math.random()*.25),x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d,k=clamp(Math.round(x/S),-2,2),q=clamp(Math.round(z/S),-2,2),v=roadV(k,z),h=roadH(q,x),e=Math.abs(v-x)<Math.abs(h-z)?{x:v,z}:{x,z:h};if(Math.max(Math.abs(e.x),Math.abs(e.z))<1150&&Math.hypot(e.x-p.x,e.z-p.z)>r*.7&&free(e.x,e.z,5))best=e}
  G.exit=best||{x:HAVEN.x,z:HAVEN.z};G.homeward=true;const d=Math.hypot(G.exit.x-p.x,G.exit.z-p.z);G.time=run.breakTime=Math.round(d/13+16);
  Sound.setMode('run');Sound.setHeat(1);Sound.play.siren();Sound.play.boom(1);Sound.play.heave(1);Sound.play.thunder();U.uFlash.value=1.8;p.shake=1;G.glitch=2.5;p.heat=0;p.hot=false;
  toast('Run','#ff5a4a',34,2.2);say(run.early?'Too late, it is awake! I opened a way out. White light, green on your compass. GO!':'That was the last one and it KNOWS! I opened a way out. White light, green on your compass. GO!');
}
function stepRules(dt){
  // calm, then a held breath, then everything at once
  if(run.phase==='calm'){G.time-=dt;
    if(!run.w1&&G.time<40){run.w1=true;say('The needle is climbing. It will not stay calm much longer, cores or no cores.')}
    if(!p.dead&&(G.got===G.caches.length||G.time<=0)){run.phase='hush';run.hush=4.2;run.early=G.got<G.caches.length;run.spare=Math.max(0,G.time);queue=[];G.radio=null;G.toasts=[];G.goal=null;Sound.setMode('off')}}
  else if(run.phase==='hush'){run.hush-=dt;if(run.hush<0&&!p.dead)unleash()}
  else{G.time-=dt;const T=run.breakTime;Weather.S.chaos=1;if(!run.w3&&G.time<18){run.w3=true;Sound.play.siren();say('It is closing behind you! Do not stop!')}
    if(G.time<=0&&!p.dead){p.hull-=(3+save.day*.25)*dt;p.flash=Math.max(p.flash,.15);if(p.hull<=0){p.hull=0;die('The forest kept you')}}}
  {const want=run.phase==='break'?Math.min(1,.82+.18*(1-G.time/run.breakTime)):0;storm+=(want-storm)*Math.min(1,dt*(run.phase==='break'?1.6:.6))}
  U.uFlash.value*=Math.exp(-7*dt);
  G.comboT-=dt;if(G.comboT<=0)G.combo=0;
  if(!p.dead)for(const c of G.caches)if(!c.got&&!c.boss&&Math.hypot(c.x-p.x,c.z-p.z)<7.5&&p.y<terrain(c.x,c.z)+5&&run.phase==='calm'){c.got=true;c.m.visible=c.m.beam.visible=false;G.got++;const n=170+save.day*32;G.scrap+=n;run.caches+=n;Sound.play.pull();p.shake=.5;G.glitch=1.4;U.uFlash.value=.5;toast('Core '+G.got+' of '+G.caches.length+'  +'+n,'#6fe3f2',26,2.2);for(let i=0;i<20;i++)puff(c.x+rr2(1),p.y+1,c.z+rr2(1),{life:.8,vx:rr2(8),vy:2+Math.random()*8,vz:rr2(8),s:.3,s1:.1,a:1,add:1,c:'#6fe3f2',k:2});
    p.hull=Math.min(p.maxHull,p.hull+p.maxHull*.1);
    if(G.caches.length-G.got===1)say(pick(['One left. The moment it comes loose, be ready to drive.','Last one. Point the car somewhere useful before you take it.']));else if(G.got===1)say('Got it. Feel that? The ground felt it too.')}
  for(const m of pickups)if(m.on){m.age+=dt;m.rotation.y+=dt*3;const dx=p.x-m.position.x,dz=p.z-m.position.z,d=Math.hypot(dx,dz);if(d<11&&!p.dead){const s=dt*(16+p.speed)/d;m.position.x+=dx*s;m.position.z+=dz*s}if(d<3){m.on=m.visible=false;if(m.fix){p.hull=Math.min(p.maxHull,p.hull+p.maxHull*.25);Sound.play.repair();toast('Hull repaired','#9be886',18)}else{G.scrap+=8;run.style+=8;Sound.play.scrap()}}else if(m.age>40)m.on=m.visible=false}
  for(const q of PLACES)if(!run.seen[q.name]&&Math.hypot(q.x-p.x,q.z-p.z)<q.r+20){run.seen[q.name]=1;toast(q.name,'#ffe2b8',28,2.4)}
  if(G.exit&&!p.dead){if(G.white>0){G.white+=dt*1.25;if(G.white>=1.15)finish(true)}else if(Math.hypot(G.exit.x-p.x,G.exit.z-p.z)<13){G.white=.01;p.inv=9;Sound.play.away()}}
  // first-drive prompts
  G.hint=Zone.hook.e?'Hooked! Full boost to tear loose':'';if(im0>0&&p.speed<6&&!p.dead)G.hint=p.rev>.18?'':'Hold REVERSE to back out';
  if(run.teach===0){G.hint='Slide your right thumb up to go';if(p.speed>8){run.teach=1;run.tt=0}}
  else if(run.teach===1){G.hint='Slide your left thumb to steer';run.tt+=(Math.abs(p.steer)+.12)*dt;if(run.tt>1){run.teach=2;run.tt=0}}
  else if(run.teach===2&&p.speed>16){G.hint='Slide up into the red to boost';run.tt+=dt;if(p.b>.8||run.tt>7){run.teach=9;save.taught=true;store()}}
  // markers
  // current goal: home, or the nearest cache. Keep it until another is clearly closer, so the arrow never flits between two
  if(run.phase==='break')G.goal={x:G.exit.x,z:G.exit.z,c:'#a4e07c'};
  else if(run.phase==='calm'){const D=c=>c.got?1e9:Math.hypot(c.x-p.x,c.z-p.z);let b=null,bd=1e9;for(const c of G.caches){const d=D(c);if(d<bd){bd=d;b=c}}
    if(b&&(!run.goal||D(run.goal)*.7>bd))run.goal=b;const g=b&&run.goal;G.goal=g?{x:g.x,z:g.z,c:'#6fe3f2'}:null}
  for(const t of G.toasts)t.life-=dt;G.toasts=G.toasts.filter(t=>t.life>0);
  if(G.toasts.length);else if(G.radio){G.radio.life-=dt;if(G.radio.life<=0)G.radio=null}else if(queue.length){G.radio=queue.shift();G.radio.max=G.radio.life;Sound.play.squelch()}
}
function step(dt){
  dt*=slow;G.t+=dt;U.uTime.value+=dt;stepPlayer(dt);Zone.step(dt);stepRules(dt);Weather.step(dt,p,storm);stepFx(dt);
  if(p.dead&&G.mode==='run'){p.dead+=dt/slow;if(p.dead>2.6)finish(false)}
}

// ---- end of a run ----
const $=id=>document.getElementById(id);
function finish(ok){
  const day=save.day;  G.mode='over';G.moving=false;G.hint='';G.lock=null;slow=1;const rows=[];let total=G.scrap,left=Math.max(0,Math.round(G.time));
  rows.push(['Cores',run.caches],['Salvage and stunts',G.scrap-run.caches]);
  if(ok){const b=120+day*45+Math.round(run.spare)*2;total+=b;rows.push(['Got out alive',b])}else{total=Math.floor(total/2);rows.push(['Lost in the wreck',total-G.scrap])}
  Sound.setMode('menu');Sound.world({on:false,calm:0,threat:0,stat:0,chaos:0});save.bank+=total;let ending=false;
  if(ok){save.best=Math.max(save.best,day);save.day++;if(day===10&&!save.won)ending=save.won=true}store();
  $('rTitle').textContent=ok?(ending?'The forest sleeps':'Day '+day+' survived'):run.why||'Wrecked';
  $('rNote').textContent=ok?(ending?'The deepest core is out and the forest is, for once, asleep. There is a road on the far side that was not there yesterday. You could take it. Or go back in.':isBoss(day)?'The Walker stood at the edge of the light and watched you go.':run.early?'You left cores behind, but you left.':pick(['One breath of white, then gravel, then the garage door. The birds are singing again.','The light spat you out by the pumps. Pine needles in the vents. Quiet again.'])):'We found the car at the tree line, engine still warm. Half the scrap was with it.';
  $('rRows').innerHTML=rows.map(([a,b])=>`<div><span>${a}</span><b>${b<0?'−':'+'}${Math.abs(b)}</b></div>`).join('')+`<div class="sum"><span>Banked</span><b>${total}</b></div>`;
  show('result');
}
// ---- menus ----
function show(id){for(const s of document.querySelectorAll('.screen'))s.hidden=s.id!==id;$('pauseBtn').hidden=!!id;document.body.dataset.screen=id||'run'}
function hub(){G.cabin=false;Weather.calm();hood.visible=false;hero.visible=true;Zone.reset();G.foes=[];G.exit=null;Sound.world({on:false,calm:0,threat:0,stat:0,chaos:0});havenBeam.visible=false;for(const m of cacheMeshes)m.visible=m.beam.visible=false;for(const m of pickups)m.on=m.visible=false;storm=0;hero.geometry.dispose();hero.geometry=heroGeo(save.up)}
function title(){G.mode='title';hub();setMood(MOODS[0]);Sound.setMode('menu');$('go').textContent=save.day>1||save.bank?'Continue, day '+save.day:'Start driving';$('fresh').hidden=!(save.day>1||save.bank);$('best').textContent=save.best?'Best: '+save.best+(save.best>1?' days':' day')+' survived':'The forest is quiet. Get in, get the cores, get out.';show('title')}
function garage(){
  G.mode='garage';hub();const D=plan(save.day);setMood(D.mood);Sound.setMode('menu');$('bank').textContent=save.bank;
  $('brief').innerHTML='<b>Day '+save.day+'</b> '+D.mood.name+', '+Weather.at(save.day).name.toLowerCase()+'. '+D.caches.length+' cores, calm for about '+Math.round(D.time/60)+' minutes'+(isBoss(save.day)?'. <em>The Walker is out.</em>':'.');
  $('ups').innerHTML=Object.entries(UP).map(([k,v])=>{const l=save.up[k],c=COST[l];return`<button class="up" data-k="${k}" ${l>4?'disabled':''} ${c>save.bank?'data-poor':''}><span class="n">${v.name}</span><span class="d">${v.d}</span><span class="pips">${[0,1,2,3,4].map(i=>`<i${i<l?' class="on"':''}></i>`).join('')}</span><span class="c">${l>4?'Max':c}</span></button>`}).join('');
  show('garage');
}
$('ups').onclick=e=>{const b=e.target.closest('.up');if(!b)return;const k=b.dataset.k,l=save.up[k],c=COST[l];if(l>4)return;if(save.bank<c){Sound.play.deny();b.classList.remove('no');void b.offsetWidth;b.classList.add('no');return}save.bank-=c;save.up[k]++;store();Sound.play.buy();garage();const n=document.querySelector(`[data-k=${k}]`);n.classList.add('yes');n.focus({preventScroll:true})};
const tap=(id,fn)=>$(id).onclick=()=>{Sound.init();Sound.play.click();fn()};
tap('go',()=>save.day>1||save.bank?garage():startRun());
tap('drive',startRun);tap('next',garage);tap('again',startRun);tap('resume',resume);tap('quit',()=>{Sound.setMode('menu');garage()});tap('back',title);
tap('fresh',()=>{$('fresh').hidden=true;$('sure').hidden=false});tap('keep',()=>{$('sure').hidden=true;$('fresh').hidden=false});tap('wipe',()=>{save=fresh();store();$('sure').hidden=true;title()});
const muteText=()=>{for(const b of document.querySelectorAll('.mute'))b.textContent=Sound.isMuted()?'Sound off':'Sound on'};for(const b of document.querySelectorAll('.mute'))b.onclick=()=>{Sound.init();Sound.toggle();muteText()};muteText();
// real full screen where the browser allows it (iPhones do not); elsewhere the button stays hidden
const root=document.documentElement,goFull=root.requestFullscreen||root.webkitRequestFullscreen,isFull=()=>document.fullscreenElement||document.webkitFullscreenElement;
function fullText(){for(const b of document.querySelectorAll('.full')){b.hidden=!goFull||!(document.fullscreenEnabled||document.webkitFullscreenEnabled);b.textContent=isFull()?'Leave full screen':'Full screen'}}
for(const b of document.querySelectorAll('.full'))b.onclick=()=>{Sound.init();try{const r=isFull()?(document.exitFullscreen||document.webkitExitFullscreen).call(document):goFull.call(root);if(r&&r.catch)r.catch(()=>{for(const q of document.querySelectorAll('.full'))q.hidden=true})}catch(e){b.hidden=true}};
for(const e of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(e,fullText);fullText();
// is the page boxed in below the app's bar, or running edge to edge?
function fit(){
  const L=Cockpit.L,w=innerWidth,h=innerHeight,a=Math.max(screen.width,screen.height),b=Math.min(screen.width,screen.height),sh=w>h?b:a;
  document.body.classList.toggle('boxed',!L.st&&navigator.maxTouchPoints>0&&sh-h>50);
  $('fit').textContent='Display '+Math.round(w)+' x '+Math.round(h)+' of '+(w>h?a+' x '+b:b+' x '+a)+', top inset '+Math.round(L.st||0)+'. Last drive: '+Math.round(1000/driveAvg)+' fps, sharpness '+quality;
}
setInterval(fit,1000);
function pause(){if(G.mode!=='run')return;G.mode='pause';touches={};for(const k in keys)keys[k]=false;Sound.drive({speed:0,throttle:0,boost:0,slip:0,storm:0,on:false});Sound.world({on:false,threat:0,stat:0});show('paused')}
function resume(){if(G.mode==='pause'){G.mode='run';show(null);last=0;Sound.resume()}}
$('pauseBtn').onclick=pause;document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();Sound.suspend()}else Sound.resume()});

// ---- input ----
// phones only unlock sound on a finished tap, and drop it again after calls or app switches
for(const ev of['pointerup','touchend','click','keydown'])addEventListener(ev,()=>{if(Sound.state()!=='running')Sound.init()},true);
const hud=Cockpit.canvas;
hud.onpointerdown=e=>{e.preventDefault();if(G.mode!=='run')return;Sound.init();const r=hud.getBoundingClientRect(),x=e.clientX-r.left;const y=e.clientY-r.top,b=Cockpit.L.rev,rev=!!b&&x>b.x&&y>b.y;touches[e.pointerId]={side:x<r.width/2?-1:1,x:e.clientX,y:e.clientY,s:0,rev};if(rev&&navigator.vibrate)navigator.vibrate(12);try{hud.setPointerCapture(e.pointerId)}catch(_){}};
hud.onpointermove=e=>{const t=touches[e.pointerId];if(!t||t.rev)return;const W=hud.clientWidth,H=hud.clientHeight,m=Math.min(W,H);
  if(t.side<0){const w=m*.17,d=e.clientX-t.x;if(Math.abs(d)>w)t.x=e.clientX-Math.sign(d)*w;t.s=clamp((e.clientX-t.x)/w,-1,1)}else{const dy=e.clientY-t.y,raw=p.lever-dy/clamp(H*.17,85,135);p.lever=clamp(raw,0,1);t.over=raw<0?Math.min(40,(t.over||0)+dy):0;t.y=e.clientY}};
hud.onpointerup=hud.onpointercancel=e=>{delete touches[e.pointerId]};
const MAP={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',' ':'up'};
addEventListener('keydown',e=>{const k=MAP[e.key]||MAP[e.key.toLowerCase()];if(k&&G.mode==='run'){keys[k]=true;e.preventDefault()}if(e.key==='Escape'||e.key==='p')G.mode==='run'?pause():resume()});
addEventListener('keyup',e=>{const k=MAP[e.key]||MAP[e.key.toLowerCase()];if(k)keys[k]=false});
for(const ev of['touchmove','gesturestart'])document.addEventListener(ev,e=>{if(G.mode==='run')e.preventDefault()},{passive:false});

// ---- camera and drawing ----
function lens(cx,hor,f,W,H){const w=2*Math.max(cx,W-cx),h=2*Math.max(hor,H-hor);camera.fov=2*Math.atan(h/2/f)*57.2958;camera.aspect=w/h;camera.setViewOffset(w,h,w/2-cx,h/2-hor,W,H);PU.uPx.value=f*renderer.getPixelRatio()}
const TURN=new T.Quaternion(0,1,0,0);// half turn about y
let look=0,frame=0,sizeKey='',shown=0,slowAt=0,locked=false;renderer.shadowMap.autoUpdate=false;
function draw(dt){
  const W=hud.clientWidth,H=hud.clientHeight;if(!W||!H)return;const L=Cockpit.measure(W,H);if(L.flip)touches={};
  const inCar=G.cabin,h=inCar?L.glH:H,pr=Math.min(devicePixelRatio||1,quality),sk=[W,h,pr].join();if(sk!==sizeKey){sizeKey=sk;renderer.setPixelRatio(pr);renderer.setSize(W,h,false);const s=renderer.domElement.style;s.width=W+'px';s.height=h+'px';const b=$('pauseBtn').style,q=L.pause;b.left=q.x-q.r+'px';b.top=q.y-q.r+'px';b.width=b.height=q.r*2+'px'}
  setMood(mood,inCar?storm:0,inCar?Weather.S.rain:0,inCar?Weather.S.mist:0);hemi.intensity*=(1+U.uFlash.value)*(inCar?1:1.25+mood.lamp*1.3);
  let fx=p.x,fz=p.z;
  if(inCar){
    const fast=clamp((p.speed-22)/18,0,1),sh=p.shake*.13+fast*.004+p.b*.006,ex=p.x,ez=p.z,si=Math.sin(p.h),co=Math.cos(p.h),dead=p.dead?Math.min(1,p.dead*1.2):0;
    look+=((p.dead||p.speed<3?0:p.slide||0)*.22-look)*Math.min(1,7*dt);// eased, so hops over bumps never snap the view
    camera.position.set(ex+rr2(sh),p.y+1.5+p.susp+rr2(sh)-dead*.7,ez+rr2(sh));
    camera.rotation.set(p.pitch*.85-p.recoil*.002+rr2(sh*.15),p.h+Math.PI-look,-p.roll-p.steer*.012*Math.min(1,p.speed/18)+rr2(sh*.2)+dead*.5,'YXZ');
    const fl=L.f*(1-.09*fast-.2*p.b),[jx,jy]=Cockpit.shake(G);lens(W/2+jx,L.hor+jy,fl,W,h);
    const f=L.f,rise=(L.dashY-L.hor-30*L.u)/f*2.36;const zoom=L.f/fl;// the bonnet is bolted to the view like the dash; zoom cancels the lens widening
    hood.position.set(0,-Math.max(.33,rise)*zoom,0).applyEuler(camera.rotation).add(camera.position);hood.quaternion.copy(camera.quaternion).multiply(TURN);hood.scale.set(zoom,zoom,1);
    {const f=Zone.flick>0?(Math.random()<.5?0:.7):run.phase==='hush'?(run.hush<1.3?0:.35):1;lamp.intensity=(8+72*Math.max(mood.lamp,storm*.75,Weather.S.rain*.4,Weather.S.mist*.35))*f}lamp.position.set(ex+si*3.2,p.y+1.5,ez+co*3.2);lamp.target.position.set(ex+si*30,p.y-.2,ez+co*30);
  }else{
    const land=L.land,a=(G.mode==='garage'||G.mode==='over'?.75:.55)+Math.sin(shown*.12)*.45,x=-5,z=0,y=terrain(x,z),r=G.mode==='title'?9.5:7.6;fx=x;fz=z;
    hero.position.set(x,y,z);hero.rotation.set(0,.12,0);camera.position.set(x+Math.sin(a)*r,y+1.55,z+Math.cos(a)*r);camera.position.y=Math.max(camera.position.y,terrain(camera.position.x,camera.position.z)+.8);camera.lookAt(x,y+.95,z);
    land?lens(W*(G.mode==='title'?.68:.27),H*.56,H*1.05,W,h):lens(W/2,H*(G.mode==='title'?.5:.2),W*(G.mode==='title'?1.15:1),W,h);lamp.intensity=0;
  }
  camera.updateMatrixWorld();sky.position.copy(camera.position);
  const bl=special.find(m=>m.name==='beacon');if(bl)bl.visible=U.uTime.value%1.6<.9;
  for(const b of[havenBeam,...cacheMeshes.map(m=>m.beam)])if(b!==havenBeam?b.visible:true){const o=b===havenBeam?(G.exit||HAVEN):b.position,d=Math.hypot(o.x-camera.position.x,o.z-camera.position.z);if(b===havenBeam){b.visible=inCar&&!!G.exit;b.position.set(o.x,terrain(o.x,o.z)-2,o.z)}const wd=b===havenBeam?Math.max(9,d*.03):Math.max(.5,d*.0035);b.scale.set(wd,b===havenBeam?260:46,wd)}
  const s=U.uSun.value,q=6;sun.target.position.set(Math.round((fx+Math.sin(p.h)*(inCar?45:0))/q)*q,terrain(fx,fz),Math.round((fz+Math.cos(p.h)*(inCar?45:0))/q)*q);sun.position.copy(sun.target.position).addScaledVector(s,200);
  frame++;if(frame%8===1){const c=camera.position;cull(c.x,c.z,quality<1.5?.75:1)}renderer.shadowMap.needsUpdate=true;
  renderer.setViewport(0,0,W,h);renderer.autoClear=true;renderer.render(scene,camera);
  Cockpit.draw(G,dt);
}
let last=0,beat=16.67,owed=0;
// Frame times arrive jittery. Move the world by whole screen refreshes and pay back any difference slowly, so motion stays even.
function pace(raw){
  if(raw>120){owed=0;return Math.min(.05,raw/1000)}
  if(raw>5&&raw<beat*1.4)beat+=(raw-beat)*.02;
  owed+=raw;const n=Math.max(1,Math.round(owed/beat));let ms=n*beat;ms+=clamp((owed-ms)*.1,-1,1);owed-=ms;owed=clamp(owed,-beat,beat);return Math.min(.05,ms/1000);
}
function loop(now){
  requestAnimationFrame(loop);const raw=last?now-last:16;last=now;const dt=pace(raw);shown+=dt;
  if(raw<200&&G.mode==='run')driveAvg+=(raw-driveAvg)*.01;
  if(raw<200){avg+=(raw-avg)*.03;if(!window.__test&&frame>150){if(!locked&&avg>24){slowAt=slowAt||avg;
    if(quality===1.5&&avg>slowAt-2.5&&avg<36){quality=2;locked=true}// sharpness was not the cause (30 fps power saving): keep the good picture
    else if(quality>1.5)quality-=.25;else if(sun.castShadow)sun.castShadow=false;else if(quality>1)quality-=.25;else locked=true;frame=60;avg=18;try{localStorage.setItem('ash.q',quality)}catch(e){}}}}
  if(!window.__test){if(G.mode==='run'){const n=dt>.026?2:1;for(let i=0;i<n;i++)if(G.mode==='run')step(dt/n)}else if(G.mode!=='pause'){U.uTime.value+=dt;stepFx(dt)}}
  Sound.drive({speed:p.speed*1.75,throttle:p.lever,boost:p.b,slip:p.slip||0,storm,rain:Weather.S.rain,on:G.mode==='run'&&!p.dead});
  draw(dt);
}
title();$('load').remove();requestAnimationFrame(loop);
