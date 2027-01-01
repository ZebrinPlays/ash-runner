// The view from behind the car. The real model drives, its wheels turn and steer, and the instruments are a few small painted plates.
const Chase=(()=>{
  const on=()=>G.cabin&&OPT.view==='behind',HAND='"Patrick Hand SC",sans-serif',INK='#2b1a17',PAPER='#f3e3bf',AMB='#ffc266';
  // ---- the car ----
  const car=new T.Group();car.visible=false;car.rotation.order='YXZ';scene.add(car);let wheels=[],key='',spin=0,was=false;
  function dress(){
    const k=[save.ride,save.paint,Object.values(save.up).join('')].join();if(k===key)return;key=k;
    for(const w of wheels){car.remove(w.steer);w.m.geometry.dispose()}wheels=[];
    for(const q of Car.split(()=>Car.dress(hero,save.up))){const m=new T.Mesh(q.geo,Car.BODY),steer=new T.Group();m.castShadow=true;steer.position.copy(q.at);steer.add(m);car.add(steer);wheels.push({m,steer,front:q.at.z>.5,r:q.r})}}
  function leave(){if(!was)return;was=false;car.visible=false;key='';hood.scale.set(1,1,1);for(const w of wingGuns)w.body.visible=true;hoodMesh.visible=true}
  // ---- the camera: swings in behind the way you are travelling, and comes closer when something is in the way ----
  let yaw=0,cy=0,far=8,tilt=0,ox=1e9,oz=0;const turnTo=(a,b)=>{const d=b-a;return Math.atan2(Math.sin(d),Math.cos(d))};
  function pose(L,dt,sh){
    dress();if(!was){was=true;ox=1e9;hoodMesh.visible=false}
    const big=({hauler:1.22,van:1.1,truck:1.1,goat:1.14,phoenix:1.06})[save.ride]||1,v=Math.hypot(p.vx,p.vz),fwd=p.vx*Math.sin(p.h)+p.vz*Math.cos(p.h),want=v>7&&fwd>0?p.h+turnTo(p.h,Math.atan2(p.vx,p.vz))*.55:p.h,jump=Math.hypot(p.x-ox,p.z-oz)>25;ox=p.x;oz=p.z;
    if(jump){yaw=p.h;cy=p.y;far=8*big;tilt=0}
    yaw+=p.dead?dt*.35:turnTo(yaw,want)*Math.min(1,5*dt);cy+=(p.y-cy)*Math.min(1,(p.y<cy?7:11)*dt);tilt+=(p.pitch*.3-tilt)*Math.min(1,3*dt);
    let D=(lerp(9,6.4,Math.min(1,storm))+p.b*.9+(L.land?0:1.2))*big;const si=Math.sin(yaw),co=Math.cos(yaw);
    for(let d=4;d<D;d+=1)if(!free(p.x-si*d,p.z-co*d,.25)&&terrain(p.x-si*d,p.z-co*d)>-1e3){D=Math.max(4,d-.6);break}
    far+=(D-far)*Math.min(1,(D<far?9:2.2)*dt);const x=p.x-si*far,z=p.z-co*far,H=(1.35+far*.17)*Math.sqrt(big);
    camera.position.set(x+rr2(sh),Math.max(cy+H,terrain(x,z)+1.25)+rr2(sh),z+rr2(sh));camera.rotation.set(tilt+rr2(sh*.1),yaw+Math.PI,-p.steer*.014*Math.min(1,v/25)+rr2(sh*.12),'YXZ');
    hero.visible=true;hero.position.set(p.x,p.y+p.susp*.5,p.z);hero.rotation.set(-p.pitch,p.h,p.roll+p.steer*.03*Math.min(1,v/20));car.visible=true;car.position.copy(hero.position);car.rotation.copy(hero.rotation);
    if(G.mode==='run')spin+=fwd*dt;for(const w of wheels){w.m.rotation.x=spin/w.r;w.steer.rotation.y=w.front?-p.steer*.42:0}
    // the guns that aim are the same ones the driver sees; stand them on this bonnet
    const Y=Rides.deck();hood.position.set(0,Y,0).applyEuler(hero.rotation).add(hero.position);hood.quaternion.setFromEuler(hero.rotation);hood.scale.set(1,1,1);
    if(G.mode!=='run'||dt<=0)return;
    const fx=Math.sin(p.h),fz=Math.cos(p.h),dusty=roadDist(p.x,p.z)>7.5;
    if(v>7&&p.air<=0&&Math.random()<dt*(dusty?34:7))for(const s of[-1,1])puff(p.x-fx*1.8-fz*s*.9,p.y+.2,p.z-fz*1.8+fx*s*.9,{life:.9,s:.5,s1:2.8,a:dusty?.26:.1,c:mood.lamp>.5?'#4a4e58':'#a8785a',vy:1,vx:p.vx*.25,vz:p.vz*.25});
    if(p.b>.4&&!p.dead)for(const s of[-.45,.45])if(Math.random()<dt*50)puff(p.x-fx*2.5-fz*s,p.y+.55,p.z-fz*2.5+fx*s,{life:.16,vx:p.vx-fx*7,vz:p.vz-fz*7,vy:0,s:.34,s1:.08,a:.9,add:1,c:Deco.flame()[Math.random()<.5?0:1],k:2.4});
    if(p.hull<p.maxHull*.35&&Math.random()<dt*14)puff(p.x+fx*1.5+rr2(.4),p.y+1.1,p.z+fz*1.5+rr2(.4),{life:1.1,vx:p.vx*.6,vz:p.vz*.6,vy:2.2,s:.35,s1:1.9,a:.4,c:'#2a2422'})}
  // ---- where the plates go ----
  let B={};
  function layout(L){
    const{W,H,Y,st,land}=L,s=land?clamp(H/320,.9,1.4):clamp(W/393,.85,1.4),l=Math.max(land?L.pad:0,8)+4,b=Y-5,box=(x,y,w,h,round)=>({x,y,w,h,round});
    const cw=(land?214:236)*s,top=Math.max(st,0)+6,y2=land?top:top+48*s,half=land?W/2-cw/2-10:W/2-4,pr=land?24*s:24*s;
    B={s,comp:box(W/2-cw/2,top,cw,24*s),radio:box(l,y2,Math.min(half-l,205*s),45*s),pause:box(W-l-pr*2,y2,pr*2,pr*2,1)};
    const tx=land?W/2+cw/2+10:W/2+4,tw=Math.min(W-l-pr*2-7-tx,150*s),c=(tw-5)/2,x0=W-l-pr*2-7-tw;B.storm=box(x0,y2,c,36*s);B.scrap=box(x0+c+5,y2,c,36*s);
    const R=30*s,sw=Math.min(W-l*2-(land?220*s:0),300*s),x1=W/2-sw/2;B.shots=box(x1,b-R*1.56,R*1.5,R*1.5,1);B.speed=box(x1+sw-R*2,b-R*2,R*2,R*2,1);const bx=x1+R*1.5+7*s,bw=sw-R*3.5-14*s;B.hull=box(bx,b-38*s,bw,19*s);B.boost=box(bx,b-16*s,bw,14*s);
    const rw=96*s,rh=34*s;B.rev=box(W-l-rw,land?b-rh:b-R*2-rh-12*s,rw,rh);B.caches=box(B.radio.x,B.radio.y+34*s,B.radio.w,13*s);
    L.comp={x:W/2,y:top+12*s,w:cw,h:24*s};L.pause={x:B.pause.x+pr,y:B.pause.y+pr,r:Math.max(24,pr),box:[B.pause.x-12,0,W-B.pause.x+12,B.pause.y+pr*2+22]};L.rev={x:B.rev.x-8,y:B.rev.y-8,bottom:land?1e9:B.rev.y+rh+8};L.hor=H*(land?.33:.4);L.f=land?Math.max(H*1.05,W*.5):W*.95;L.glH=H;L.dashY=H;return L}
  // ---- painting ----
  let g,A;const text=(t,x,y,z,c,al='center')=>{g.font=z+'px '+HAND;g.textAlign=al;g.fillStyle=c;g.fillText(t,x,y)},fit=(t,w,z)=>{g.font=z+'px '+HAND;const q=g.measureText(t).width;return q>w?z*w/q:z};
  const rr=(x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
  const plate=(b,f='rgba(30,19,16,.74)',e='rgba(0,0,0,.55)')=>{rr(b.x,b.y,b.w,b.h,6*B.s);g.fillStyle=f;g.fill();g.lineWidth=1.6;g.strokeStyle=e;g.stroke()};
  let said=null,lines=[],size=16,shownScrap=0,gain=0,gainT=0,last=0;
  function wrap(t,w,z,max){for(;;z-=.5){g.font=z+'px '+HAND;const o=[];let l='';for(const q of t.split(' ')){const n=l?l+' '+q:q;if(g.measureText(n).width>w&&l){o.push(l);l=q}else l=n}o.push(l);if(o.length<=max||z<9)return[o,z]}}
  const mark=(x,y,r,c,k)=>{g.fillStyle=c;g.strokeStyle=INK;g.lineWidth=1.4;g.beginPath();if(k==='foe'){g.moveTo(x-r,y-r);g.lineTo(x+r,y-r);g.lineTo(x,y+r)}else if(k==='shop')g.rect(x-r*.8,y-r*.8,r*1.6,r*1.6);else if(k==='goal'){g.moveTo(x-r,y-r);g.lineTo(x+r,y-r);g.lineTo(x+r,y+r*.3);g.lineTo(x,y+r*1.3);g.lineTo(x-r,y+r*.3)}else{g.moveTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.lineTo(x-r,y)}g.closePath();g.fill();g.stroke()};
  const metres=d=>d>=995?(d/1000).toFixed(1)+' km':Math.round(d/5)*5+' m';
  function compass(b,s){
    plate(b,PAPER,INK);g.save();rr(b.x+2,b.y+2,b.w-4,b.h-4,4*s);g.clip();const mx=b.x+b.w/2,my=b.y+b.h/2,K=b.w/2.5,rel=(x,z)=>{const a=Math.atan2(x-p.x,z-p.z)-p.h;return-Math.atan2(Math.sin(a),Math.cos(a))};
    for(let i=0;i<24;i++){let a=i*Math.PI/12+p.h;a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)>1.35)continue;const x=mx+a*K,n={0:'N',6:'E',12:'S',18:'W'}[i];if(n)text(n,x,my+5.5*s,16*s,n==='N'?'#c2452d':'#6a4a3a');else{g.fillStyle='rgba(106,74,58,.55)';g.fillRect(x-.6,b.y+b.h-(i%3?6:10)*s,1.3,(i%3?4:8)*s)}}
    const put=(o,c,k,r,always)=>{let a=rel(o.x,o.z),side=Math.abs(a)>1.16;if(side&&!always)return;a=clamp(a,-1.16,1.16);const x=mx+a*K;if(side){g.fillStyle=c;g.strokeStyle=INK;g.lineWidth=1.4;g.beginPath();const d=Math.sign(a);g.moveTo(x+d*7*s,my);g.lineTo(x-d*4*s,my-8*s);g.lineTo(x-d*4*s,my+8*s);g.closePath();g.fill();g.stroke()}else mark(x,my,r*s,c,k)};
    const ore=Biomes.found,N=newbie()&&save.day<3;if(ore&&!G.lesson&&!N)put(ore,Biomes.COL[+ore.type[3]],'job',4);if(!G.lesson&&!N)for(const[o,c]of[...Finds.marks(),...Regions.marks()])put(o,c,'job',5);if(G.shop)put(G.shop,'#ff9a3c','shop',5);if(G.job)put(G.job,'#ffd84a','job',7);if(G.free)put(HAVEN,'#7fd070','job',7);for(const P of Patrols.marks())put(P,P.aware>.05?'#ffb84a':'#b9a48c','foe',5);let l=0,r=0;for(const e of G.foes)if(e.alive&&!e.flee&&!e.guard&&Math.hypot(e.x-p.x,e.z-p.z)<190){const a=rel(e.x,e.z);if(Math.abs(a)>1.16)a<0?l=1:r=1;else put(e,'#e8482c','foe',e.type==='rig'?8:5.5)}
    if(G.goal)put(G.goal,G.goal.c,'goal',8,true);g.restore();
    if(G.t%.5<.3){if(l)mark(b.x-7*s,my,4*s,'#ff5a34','job');if(r)mark(b.x+b.w+7*s,my,4*s,'#ff5a34','job')}
    if(G.goal){const t=metres(Math.hypot(G.goal.x-p.x,G.goal.z-p.z)),w=(G.goal.pass?84:52)*s;plate({x:mx-w/2,y:b.y+b.h+2*s,w,h:16*s});text(G.goal.pass?'pass '+t:t,mx,b.y+b.h+14.5*s,14*s,'#fff1cc')}}
  function radio(b,s){
    plate(b,'rgba(17,29,25,.82)');const r=G.radio,w=b.w-14*s,cx=b.x+b.w/2,n=lampsOf(G),pips=!r&&!G.job&&!G.homeward&&!G.free&&!G.lesson&&n>1;
    if(r){if(said!==r||r.w!==w){said=r;r.w=w;[lines,size]=wrap(r.t,w,18*s,2)}g.globalAlpha=clamp(r.life*3,0,1)*(r.urgent&&r.max-r.life<1.2&&G.t%.3<.1?.45:1);lines.forEach((t,i)=>text(t,cx,b.y+b.h/2+size*.33+(i-(lines.length-1)/2)*size*1.02,size,r.c));g.globalAlpha=1;return}
    const o=G.job,[a,c,col]=o?[o.title,metres(Math.hypot(o.x-p.x,o.z-p.z))+'   '+Cockpit.clock(o.t),'#ffd84a']:goalText();text(a,cx,b.y+19*s,fit(a,w,18*s),col||AMB);
    if(pips){const d=G.mission?G.mission.done:G.got;for(let i=0;i<n;i++){g.beginPath();g.arc(cx+(i-(n-1)/2)*13*s,b.y+32*s,4*s,0,6.3);g.fillStyle=i<d?'#6fe3f2':'rgba(255,255,255,.16)';g.fill();g.lineWidth=1.2;g.strokeStyle='rgba(160,220,225,.6)';g.stroke()}}
    else text(c,cx,b.y+36*s,fit(c,w,14.5*s),'rgba(255,218,165,.9)')}
  const cell=(b,t,n,c,f)=>{plate(b,f);const s=B.s;text(t,b.x+b.w/2,b.y+20*s,fit(t,b.w-8*s,19*s),c);text(n,b.x+b.w/2,b.y+32*s,10.5*s,'rgba(255,232,200,.7)')};
  function bar(b,v,c,back){plate(b,'rgba(24,14,12,.8)');const m=3,w=b.w-m*2;if(back>v){rr(b.x+m,b.y+m,Math.max(6,w*back),b.h-m*2,3);g.fillStyle='#ff3a1e';g.fill()}if(v>.005){rr(b.x+m,b.y+m,Math.max(6,w*v),b.h-m*2,3);g.fillStyle=c;g.fill();g.fillStyle='rgba(255,255,255,.18)';g.fillRect(b.x+m+2,b.y+m+1,Math.max(0,w*v-4),(b.h-m*2)*.32)}}
  let ghost=1;
  function hud(g_,L,dt){
    g=g_;const s=B.s,blink=G.t%.44<.24,see=k=>!G.lesson||Lesson.sees(k);g.save();g.textBaseline='alphabetic';g.lineJoin='round';if(!G.lesson){compass(B.comp,s);radio(B.radio,s)}
    const late=!G.free&&G.time<30;if(see('storm'))cell(B.storm,G.free?'none':G.time>0?Cockpit.clock(G.time):'here!','storm',late?(blink?'#ff7a4a':'#ffb09a'):'#ffb84d',late&&blink?'rgba(120,24,12,.85)':undefined);
    if(G.scrap>last){gain=(gainT>0?gain:0)+G.scrap-last;gainT=1.3}last=G.scrap;gainT-=dt;const won=gainT>0&&gain>0;if(see('scrap'))cell(B.scrap,won?'+'+Math.round(gain):''+Math.round(G.scrap),'scrap',won?'#c8f09a':'#ffe9c4');
    {const b=B.pause,x=b.x+b.w/2,y=b.y+b.h/2,r=b.w/2;g.beginPath();g.arc(x,y,r-1,0,6.3);g.fillStyle='rgba(30,19,16,.74)';g.fill();g.lineWidth=1.6;g.strokeStyle='rgba(0,0,0,.55)';g.stroke();g.fillStyle=PAPER;for(const q of[-1,1])g.fillRect(x+q*r*.28-r*.11,y-r*.36,r*.22,r*.72)}
    // health, with what the last hit took still showing red
    const f=clamp(p.hull/p.maxHull,0,1),lo=f<.3,n=Hits.lost;ghost=ghost<f?f:ghost+(f-ghost)*Math.min(1,dt*1.8);const b=B.hull;if(see('hull')){if(n||Hits.burning&&blink){g.fillStyle='rgba(208,32,12,.9)';rr(b.x-3,b.y-3,b.w+6,b.h+6,8*s);g.fill()}bar(b,f,lo?(blink?'#ff6a4a':'#b8331c'):f<.6?'#e8a03a':'#84c75c',ghost);text('health',b.x+8*s,b.y+b.h-5*s,13*s,'#fff6e0','left');text(n?'-'+n:''+Math.ceil(p.hull),b.x+b.w-8*s,b.y+b.h-4.6*s,15*s,'#fff6e0','right')}
    if(see('boost')){bar(B.boost,p.tank,p.spent?(blink?'#8a4a2a':'#5a2a1a'):'#ff9a3c',0);text(p.spent?'empty':'boost',B.boost.x+8*s,B.boost.y+B.boost.h-3.2*s,11.5*s,'#fff6e0','left')}
    // tyres speak up only when one is going
    const worst=Math.min(...p.tire);if(worst<.4){const t=worst<=0?'tyre burst':'tyres worn';text(t,b.x+b.w/2,b.y-5*s,14*s,worst<=0&&blink?'#ff7a4a':'#ffc266')}
    // missiles: the ring fills as the next one loads
    if(see('shots')){const q=B.shots,x=q.x+q.w/2,y=q.y+q.h/2,r=q.w/2-2,k=clamp(run.rk||0,0,1),ok=p.rockets>0&&k>=1;g.beginPath();g.arc(x,y,r,0,6.3);g.fillStyle=ok?'rgba(178,48,26,.92)':'rgba(40,24,20,.85)';g.fill();g.lineWidth=4*s;g.strokeStyle='rgba(0,0,0,.5)';g.stroke();g.beginPath();g.arc(x,y,r,-1.571,-1.571+6.283*k);g.strokeStyle=ok?'#ffb84d':'#b87a3a';g.lineWidth=3*s;g.stroke();
      g.save();g.translate(x-r*.3,y);g.rotate(.5);g.fillStyle=p.rockets?'#f3e3bf':'#7a6a5a';g.beginPath();g.moveTo(0,-r*.62);g.quadraticCurveTo(r*.24,-r*.25,r*.17,r*.3);g.lineTo(r*.36,r*.52);g.lineTo(-r*.36,r*.52);g.lineTo(-r*.17,r*.3);g.quadraticCurveTo(-r*.24,-r*.25,0,-r*.62);g.fill();g.restore();text(''+p.rockets,x+r*.36,y+7*s,20*s,'#fff6e0')}
    // speed: the band is how fast you are going, the arrow how fast you have asked for, the red part is boost
    {const q=B.speed,x=q.x+q.w/2,y=q.y+q.h/2,r=q.w/2-3*s,cr=p.cruise||29,tp=p.top||43,mx=tp*1.12,a0=2.36,a=v=>a0+4.71*clamp(v/mx,0,1),bst=p.lever>.8,set=p.rev>0?0:bst?tp:clamp((p.lever-.06)/.62,0,1)*cr;g.beginPath();g.arc(x,y,r+2*s,0,6.3);g.fillStyle='rgba(30,19,16,.8)';g.fill();
      const arc=(u,v,c,w)=>{g.beginPath();g.arc(x,y,r-2*s,a(u),a(v));g.lineWidth=w*s;g.strokeStyle=c;g.stroke()};arc(0,cr,'rgba(255,240,210,.22)',5);arc(cr,tp,p.spent?'rgba(120,50,35,.6)':'rgba(226,64,36,.65)',5);if(p.speed>.4)arc(0,p.speed,p.speed>cr*1.06?'#ff6a3a':'#fff0d0',5);
      const t=a(set);g.save();g.translate(x+Math.cos(t)*(r+2*s),y+Math.sin(t)*(r+2*s));g.rotate(t);g.fillStyle='#ffb23e';g.strokeStyle=INK;g.lineWidth=1.2;g.beginPath();g.moveTo(-6*s,0);g.lineTo(4*s,-5*s);g.lineTo(4*s,5*s);g.closePath();g.fill();g.stroke();g.restore();text(''+Math.round(p.speed*MPH),x,y+6*s,21*s,'#fff6e0');text('mph',x,y+17*s,10.5*s,'rgba(255,232,200,.75)')}
    if(see('rev')||Coach.helping){const q=B.rev,d=p.revHeld||p.rev>0;plate(q,d?'rgba(210,64,36,.95)':'rgba(140,40,26,.72)');text('reverse',q.x+q.w/2,q.y+q.h/2+6*s,18*s,'#fff1dc')}
    if(G.hint){const w=Math.min(250*s,L.W*.7),[l,z]=wrap(G.hint,w-20,17*s,2),h=l.length*z*1.05+10*s,y=B.comp.y+B.comp.h+24*s+(L.land?0:54*s);plate({x:L.W/2-w/2,y,w,h},'rgba(243,227,166,.95)',INK);l.forEach((t,i)=>text(t,L.W/2,y+5*s+z*.86+i*z*1.05,z,INK))}
    g.restore()}
  // rain falls past the camera
  function rain(g,L){const r=Weather.S.rain;if(r<.04)return;const n=r*70*L.W*L.H/2.2e5,v=Math.min(1,p.speed/40);g.lineCap='round';g.lineWidth=1.1;g.strokeStyle='rgba(215,226,240,.26)';g.beginPath();for(let i=0;i<n;i++){const x=Math.random()*L.W,y=Math.random()*L.H,l=14+Math.random()*22,dx=(x-L.W/2)/L.W*l*v*1.6;g.moveTo(x,y);g.lineTo(x+dx,y+l)}g.stroke()}
  return{get on(){return on()},pose,leave,layout,hud,rain,box:k=>B[k]||null,reset(){if(on())Cockpit.measure(SCR.w,SCR.h);ox=1e9;last=0;gainT=0;ghost=1}};
})();
