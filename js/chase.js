// The view from behind the car. The real model drives, its wheels turn and steer, and the instruments are a few small painted plates.
const Chase=(()=>{
  const on=()=>G.cabin&&OPT.view==='behind',HAND='"Patrick Hand SC",sans-serif',INK='#2b1a17',PAPER='#f3e3bf',AMB='#ffc266';
  // ---- the car ----
  const car=new T.Group();car.visible=false;car.rotation.order='YXZ';scene.add(car);let wheels=[],key='',spin=0,was=false;
  function dress(){
    const k=[save.ride,save.paint,Object.values(save.up).join('')].join();if(k===key)return;key=k;
    for(const w of wheels){car.remove(w.steer);w.m.geometry.dispose()}wheels=[];
    for(const q of Car.split(()=>Car.dress(hero,save.up))){const m=new T.Mesh(q.geo,Car.BODY),steer=new T.Group();m.castShadow=true;steer.position.copy(q.at);steer.add(m);car.add(steer);wheels.push({m,steer,front:q.at.z>.5,i:(q.at.z>.5?0:2)+(q.at.x>0?0:1),y:q.at.y,r:q.r})}}
  function leave(){if(!was)return;was=false;car.visible=false;key='';hood.scale.set(1,1,1);for(const w of wingGuns)w.body.visible=true;hoodMesh.visible=true}
  // ---- the camera: swings in behind the way you are travelling, and comes closer when something is in the way ----
  let yaw=0,cy=0,far=8,tilt=0,ox=1e9,oz=0;const turnTo=(a,b)=>{const d=b-a;return Math.atan2(Math.sin(d),Math.cos(d))};
  function pose(L,dt,sh){
    dress();if(!was){was=true;ox=1e9;hoodMesh.visible=false}
    const big=({hauler:1.22,van:1.1,truck:1.1,goat:1.14,phoenix:1.06})[save.ride]||1,v=Math.hypot(p.vx,p.vz),fwd=p.vx*Math.sin(p.h)+p.vz*Math.cos(p.h),want=v>7&&fwd>0?p.h+turnTo(p.h,Math.atan2(p.vx,p.vz))*.55:p.h,jump=Math.hypot(p.x-ox,p.z-oz)>25,face=Meet.look(want);ox=p.x;oz=p.z;
    if(jump){yaw=p.h;cy=p.y;far=8*big;tilt=0}
    yaw+=p.dead?dt*.35:turnTo(yaw,face)*Math.min(1,(Meet.open||Meet.shift?9:5)*dt);cy+=(p.y-cy)*Math.min(1,(p.y<cy?7:11)*dt);tilt+=(p.pitch*.3-tilt)*Math.min(1,3*dt);
    let D=(lerp(9,6.4,Math.min(1,storm))+(OPT.rush?Rush.surge-Rush.fast*1.3+p.b*.1:p.b*.9)+(L.land?0:1.2))*big;const si=Math.sin(yaw),co=Math.cos(yaw);
    for(let d=4;d<D;d+=1)if(!free(p.x-si*d,p.z-co*d,.25)&&terrain(p.x-si*d,p.z-co*d)>-1e3){D=Math.max(4,d-.6);break}
    far+=(D-far)*Math.min(1,(D<far?9:3)*dt);const x=p.x-si*far,z=p.z-co*far,H=(1.35+far*.17)*Math.sqrt(big);
    camera.position.set(x+rr2(sh),Math.max(cy+H,terrain(x,z)+1.25)+rr2(sh),z+rr2(sh));camera.rotation.set(tilt+rr2(sh*.1),yaw+Math.PI,-p.steer*.014*Math.min(1,v/25)+rr2(sh*.12),'YXZ');
    hero.visible=true;hero.position.set(p.x,p.y+p.susp*.5,p.z);hero.rotation.set(-p.pitch,p.h,p.roll+p.steer*.03*Math.min(1,v/20));car.visible=true;car.position.copy(hero.position);car.rotation.copy(hero.rotation);
    if(G.mode==='run')spin+=fwd*dt;for(const w of wheels){w.m.rotation.x=spin/w.r;w.steer.rotation.y=w.front?-p.steer*.42:0;const k=p.tire[w.i]<=0?.74:1;w.m.scale.setScalar(k);w.steer.position.y=w.y-w.r*(1-k)}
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
    const cw=(land?214:236)*s,top=Math.max(st,0)+6,y2=land?top:top+48*s,half=land?W/2-cw/2-10:W/2-4,pr=27*s;
    B={s,comp:box(W/2-cw/2,top,cw,24*s),radio:box(l,y2,Math.min(half-l,205*s),45*s),pause:box(W-l-pr*2,y2,pr*2,pr*2,1)};
    const tx=land?W/2+cw/2+10:W/2+4,tw=Math.min(W-l-pr*2-7-tx,150*s),c=(tw-5)/2,x0=W-l-pr*2-7-tw;B.storm=box(x0,y2,c,36*s);B.scrap=box(x0+c+5,y2,c,36*s);
    // with the buttons on, all of this keeps between the wheel and the pedals, and the missile button does the counting
    const[g0,g1]=Pad.gap,in_=g1-g0-20*s,pads=Pad.on,R=pads?Math.min(30*s,in_*.12):30*s,sw=Math.min(pads?in_:W-l*2-(land?220*s:0),300*s),x1=pads?clamp(W/2-sw/2,g0+10*s,g1-10*s-sw):W/2-sw/2,shot=OPT.pad!=='on',lead=shot?R*1.5+7*s:0;B.shots=shot?box(x1,b-R*1.56,R*1.5,R*1.5,1):null;B.speed=box(x1+sw-R*2,b-R*2,R*2,R*2,1);const bx=x1+lead,bw=sw-R*2-7*s-lead;B.hull=box(bx,b-38*s,bw,19*s);B.boost=box(bx,b-16*s,bw,14*s);
    const rw=96*s,rh=34*s;B.rev=pads?null:box(W-l-rw,land?b-rh:b-R*2-rh-12*s,rw,rh);B.caches=box(B.radio.x,B.radio.y+34*s,B.radio.w,13*s);
    L.comp={x:W/2,y:top+12*s,w:cw,h:24*s};L.pause={x:B.pause.x+pr,y:B.pause.y+pr,r:Math.max(24,pr),box:[B.pause.x-12,0,W-B.pause.x+12,B.pause.y+pr*2+22]};L.rev=B.rev&&{x:B.rev.x-8,y:B.rev.y-8,bottom:land?1e9:B.rev.y+rh+8};L.hor=H*(land?.33:.4);L.f=land?Math.max(H*1.05,W*.5):W*.95;L.glH=H;L.dashY=H;return L}
  // ---- painting ----
  let g,A;const text=(t,x,y,z,c,al='center')=>{g.font=z+'px '+HAND;g.textAlign=al;g.fillStyle=c;g.fillText(t,x,y)},fit=(t,w,z)=>{g.font=z+'px '+HAND;const q=g.measureText(t).width;return q>w?z*w/q:z};
  const rr=(x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
  const plate=(b,f='rgba(30,19,16,.74)',e='rgba(0,0,0,.55)')=>{rr(b.x,b.y,b.w,b.h,6*B.s);g.fillStyle=f;g.fill();g.lineWidth=1.6;g.strokeStyle=e;g.stroke()};
  let said=null,lines=[],size=16,shownScrap=0,gain=0,gainT=0,last=0;
  function wrap(t,w,z,max){for(;;z-=.5){g.font=z+'px '+HAND;const o=[];let l='';for(const q of t.split(' ')){const n=l?l+' '+q:q;if(g.measureText(n).width>w&&l){o.push(l);l=q}else l=n}o.push(l);if(o.length<=max||z<9)return[o,z]}}
  const metres=d=>d>=995?(d/1000).toFixed(1)+' km':Math.round(d/5)*5+' m';
  function compass(b,s){
    plate(b,PAPER,INK);g.save();rr(b.x+2,b.y+2,b.w-4,b.h-4,4*s);g.clip();const mx=b.x+b.w/2,my=b.y+b.h/2,K=b.w/2.5,rel=(x,z)=>{const a=Math.atan2(x-p.x,z-p.z)-p.h;return-Math.atan2(Math.sin(a),Math.cos(a))};
    for(let i=0;i<24;i++){let a=i*Math.PI/12+p.h;a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)>1.35)continue;const x=mx+a*K,n={0:'N',6:'E',12:'S',18:'W'}[i];if(n)text(n,x,my+5.5*s,16*s,n==='N'?'#c2452d':'#6a4a3a');else{g.fillStyle='rgba(106,74,58,.55)';g.fillRect(x-.6,b.y+b.h-(i%3?6:10)*s,1.3,(i%3?4:8)*s)}}
    // where you are going, home when you need it, and whatever you have met that is close. Nearer and more important things are drawn last, and hide what they would cover
    const put=(o,c,k,r,al=1,side_)=>{let a=rel(o.x,o.z);const side=Math.abs(a)>1.16;if(side&&!side_)return;a=clamp(a,-1.16,1.16);const x=mx+a*K;if(side){const d=Math.sign(a);g.fillStyle=c;g.strokeStyle=INK;g.lineWidth=1.4;g.beginPath();g.moveTo(x+d*7*s,my);g.lineTo(x-d*4*s,my-8*s);g.lineTo(x-d*4*s,my+8*s);g.closePath();g.fill();g.stroke()}else if(al>.03){g.globalAlpha=al;Meet.icon(g,k,x,my,r*s,c);g.globalAlpha=1}};
    const q=G.goal,l=Meet.marks,top=[];if(q)top.push(q);const hb=!G.lesson&&!(q&&!q.pass&&Math.hypot(q.x-HAVEN.x,q.z-HAVEN.z)<60);let ha=0,hs=0;if(hb){top.push(HAVEN);const a=rel(HAVEN.x,HAVEN.z);hs=Math.abs(a)>1.1?Math.sign(a):0;ha=clamp(a,-1.1,1.1);if(q){const t=clamp(rel(q.x,q.z),-1.16,1.16),w=17*s/K;if(Math.abs(t-ha)<w)ha=hs?t-hs*w*1.15:t+(ha<t?-w:w)}}// Haven never leaves the compass: behind you it waits at the edge, and it steps aside for the goal
    l.forEach((m,i)=>{const a=rel(m.o.x,m.o.z),d=Math.hypot(m.o.x-p.x,m.o.z-p.z);let al=m.R<1e8?clamp((m.R-d)/(m.R*.12),0,1):1;const over=o=>{const w=Math.abs(clamp(rel(o.x,o.z),-1.16,1.16)-a)*K/(15*s);al=Math.min(al,clamp((w-.55)/.35,0,1))};for(const o of top)over(o);for(let j=i+1;j<l.length;j++)over(l[j].o);put(m.o,m.c,m.k,7.6,al)});
    if(hb){const x=mx+ha*K;Meet.icon(g,'home',x,my,7.6*s,'#9be886');if(hs){g.fillStyle='#4f8f45';g.beginPath();g.moveTo(x+hs*14*s,my);g.lineTo(x+hs*9.5*s,my-4.5*s);g.lineTo(x+hs*9.5*s,my+4.5*s);g.closePath();g.fill()}}if(q)put(q,q.c,G.homeward&&!q.pass?'home':'goal',G.homeward&&!q.pass?9:8.4,1,true);g.restore();
    if(q){const t=metres(Math.hypot(q.x-p.x,q.z-p.z)),w=(q.pass?84:52)*s;plate({x:mx-w/2,y:b.y+b.h+2*s,w,h:16*s});text(q.pass?'pass '+t:t,mx,b.y+b.h+14.5*s,14*s,'#fff1cc')}}
  function radio(b,s){
    const r=G.radio,w=b.w-14*s,cx=b.x+b.w/2,n=lampsOf(G),pips=!r&&!G.job&&!G.homeward&&!G.free&&!G.lesson&&n>1,o=G.job,[a,c,col]=r?[]:o?[o.title,(o.quiet?'':metres(Math.hypot(o.x-p.x,o.z-p.z))+'   ')+Cockpit.clock(o.t),'#ffd84a']:goalText(),bare=!r&&!pips&&(!c||/^Follow the/.test(c));// the compass says that already
    plate(bare?{x:b.x,y:b.y,w:b.w,h:28*s}:b,'rgba(17,29,25,.82)');
    if(r){if(said!==r||r.w!==w){said=r;r.w=w;[lines,size]=wrap(r.t,w,18*s,2)}g.globalAlpha=clamp(r.life*3,0,1)*(r.urgent&&r.max-r.life<1.2&&G.t%.3<.1?.45:1);lines.forEach((t,i)=>text(t,cx,b.y+b.h/2+size*.33+(i-(lines.length-1)/2)*size*1.02,size,r.c));g.globalAlpha=1;return}
    text(a,cx,b.y+19*s,fit(a,w,18*s),col||AMB);
    if(pips){const d=G.mission?G.mission.done:G.got;for(let i=0;i<n;i++){g.beginPath();g.arc(cx+(i-(n-1)/2)*13*s,b.y+32*s,4*s,0,6.3);g.fillStyle=i<d?'#6fe3f2':'rgba(255,255,255,.16)';g.fill();g.lineWidth=1.2;g.strokeStyle='rgba(160,220,225,.6)';g.stroke()}}
    else if(!bare)text(c,cx,b.y+36*s,fit(c,w,14.5*s),'rgba(255,218,165,.9)')}
  const cell=(b,t,n,c,f)=>{plate(b,f);const s=B.s;text(t,b.x+b.w/2,b.y+20*s,fit(t,b.w-8*s,19*s),c);text(n,b.x+b.w/2,b.y+32*s,10.5*s,'rgba(255,232,200,.7)')};
  function bar(b,v,c,back){plate(b,'rgba(24,14,12,.8)');const m=3,w=b.w-m*2;if(back>v){rr(b.x+m,b.y+m,Math.max(6,w*back),b.h-m*2,3);g.fillStyle='#ff3a1e';g.fill()}if(v>.005){rr(b.x+m,b.y+m,Math.max(6,w*v),b.h-m*2,3);g.fillStyle=c;g.fill();g.fillStyle='rgba(255,255,255,.18)';g.fillRect(b.x+m+2,b.y+m+1,Math.max(0,w*v-4),(b.h-m*2)*.32)}}
  let ghost=1;
  function hud(g_,L,dt){
    g=g_;const s=B.s,blink=G.t%.44<.24,see=k=>!G.lesson||Lesson.sees(k);g.save();g.textBaseline='alphabetic';g.lineJoin='round';Threat.ring(g,L,G.mode==='run'?dt:0);if(!G.lesson||Lesson.points())compass(B.comp,s);if(!G.lesson)radio(B.radio,s)
    const late=!G.free&&G.time<30;if(see('storm')&&!G.free)cell(B.storm,G.free?'none':G.time>0?Cockpit.clock(G.time):'here!','storm',late?(blink?'#ff7a4a':'#ffb09a'):'#ffb84d',late&&blink?'rgba(120,24,12,.85)':undefined);
    if(G.scrap>last){gain=(gainT>0?gain:0)+G.scrap-last;gainT=1.3}last=G.scrap;gainT-=dt;const won=gainT>0&&gain>0;if(see('scrap'))cell(B.scrap,won?'+'+Math.round(gain):''+Math.round(G.scrap),'scrap',won?'#c8f09a':'#ffe9c4');
    {const b=B.pause,x=b.x+b.w/2,y=b.y+b.h/2,r=b.w/2;g.beginPath();g.arc(x,y,r-1,0,6.3);g.fillStyle='rgba(30,19,16,.74)';g.fill();g.lineWidth=1.6;g.strokeStyle='rgba(0,0,0,.55)';g.stroke();g.fillStyle=PAPER;for(const q of[-1,1])g.fillRect(x+q*r*.28-r*.11,y-r*.36,r*.22,r*.72)}
    // health, with what the last hit took still showing red
    const f=clamp(p.hull/p.maxHull,0,1),lo=f<.3,n=Hits.lost;ghost=ghost<f?f:ghost+(f-ghost)*Math.min(1,dt*1.8);const b=B.hull;if(see('hull')){if(n||Hits.burning&&blink){g.fillStyle='rgba(208,32,12,.9)';rr(b.x-3,b.y-3,b.w+6,b.h+6,8*s);g.fill()}bar(b,f,lo?(blink?'#ff6a4a':'#b8331c'):f<.6?'#e8a03a':'#84c75c',ghost);text('health',b.x+8*s,b.y+b.h-5*s,13*s,'#fff6e0','left');text(n?'-'+n:''+Math.ceil(p.hull),b.x+b.w-8*s,b.y+b.h-4.6*s,15*s,'#fff6e0','right')}
    if(see('boost')){bar(B.boost,p.tank,p.spent?(blink?'#8a4a2a':'#5a2a1a'):'#ff9a3c',0);text(p.spent?'empty':'boost',B.boost.x+8*s,B.boost.y+B.boost.h-3.2*s,11.5*s,'#fff6e0','left')}
    // missiles: the ring fills as the next one loads
    if(B.shots&&see('shots')){const q=B.shots,x=q.x+q.w/2,y=q.y+q.h/2,r=q.w/2-2,k=clamp(run.rk||0,0,1),ok=p.rockets>0&&k>=1;g.beginPath();g.arc(x,y,r,0,6.3);g.fillStyle=ok?'rgba(178,48,26,.92)':'rgba(40,24,20,.85)';g.fill();g.lineWidth=4*s;g.strokeStyle='rgba(0,0,0,.5)';g.stroke();g.beginPath();g.arc(x,y,r,-1.571,-1.571+6.283*k);g.strokeStyle=ok?'#ffb84d':'#b87a3a';g.lineWidth=3*s;g.stroke();
      g.save();g.translate(x-r*.3,y);g.rotate(.5);g.fillStyle=p.rockets?'#f3e3bf':'#7a6a5a';g.beginPath();g.moveTo(0,-r*.62);g.quadraticCurveTo(r*.24,-r*.25,r*.17,r*.3);g.lineTo(r*.36,r*.52);g.lineTo(-r*.36,r*.52);g.lineTo(-r*.17,r*.3);g.quadraticCurveTo(-r*.24,-r*.25,0,-r*.62);g.fill();g.restore();text(''+p.rockets,x+r*.36,y+7*s,20*s,'#fff6e0')}
    // speed: the band is how fast you are going, the arrow how fast you have asked for, the red part is boost
    {const q=B.speed,x=q.x+q.w/2,y=q.y+q.h/2,r=q.w/2-3*s,cr=p.cruise||29,tp=p.top||43,mx=tp*1.12,a0=2.36,a=v=>a0+4.71*clamp(v/mx,0,1),bst=p.lever>.8,set=p.rev>0?0:bst?tp:clamp((p.lever-.06)/.62,0,1)*cr;g.beginPath();g.arc(x,y,r+2*s,0,6.3);g.fillStyle='rgba(30,19,16,.8)';g.fill();
      const arc=(u,v,c,w)=>{g.beginPath();g.arc(x,y,r-2*s,a(u),a(v));g.lineWidth=w*s;g.strokeStyle=c;g.stroke()};arc(0,cr,'rgba(255,240,210,.22)',5);arc(cr,tp,p.spent?'rgba(120,50,35,.6)':'rgba(226,64,36,.65)',5);if(p.speed>.4)arc(0,p.speed,p.speed>cr*1.06?'#ff6a3a':'#fff0d0',5);
      if(!Pad.on){const t=a(set);g.save();g.translate(x+Math.cos(t)*(r+2*s),y+Math.sin(t)*(r+2*s));g.rotate(t);g.fillStyle='#ffb23e';g.strokeStyle=INK;g.lineWidth=1.2;g.beginPath();g.moveTo(-6*s,0);g.lineTo(4*s,-5*s);g.lineTo(4*s,5*s);g.closePath();g.fill();g.stroke();g.restore()}text(''+Math.round(p.speed*MPH),x,y+6*s,21*s,'#fff6e0');text('mph',x,y+17*s,10.5*s,'rgba(255,232,200,.75)')}
    if(B.rev&&(see('rev')||Coach.helping)){const q=B.rev,d=p.revHeld||p.rev>0;plate(q,d?'rgba(210,64,36,.95)':'rgba(140,40,26,.72)');text('reverse',q.x+q.w/2,q.y+q.h/2+6*s,18*s,'#fff1dc')}
    if(G.hint&&!Coach.words){const q_=L.land&&B.radio,w=q_?Math.min(210*s,B.radio.w):Math.min(250*s,L.W*.7),[l,z]=wrap(G.hint,w-20,17*s,2),h=l.length*z*1.05+10*s,y=q_?q_.y+q_.h+6*s:B.comp.y+B.comp.h+78*s,cx_=q_?q_.x+w/2:L.W/2;plate({x:cx_-w/2,y,w,h},'rgba(243,227,166,.95)',INK);l.forEach((t,i)=>text(t,cx_,y+5*s+z*.86+i*z*1.05,z,INK))}
    g.restore()}
  // rain falls past the camera
  function rain(g,L){const r=Weather.S.rain;if(r<.04)return;const n=r*70*L.W*L.H/2.2e5,v=Math.min(1,p.speed/40);g.lineCap='round';g.lineWidth=1.1;g.strokeStyle='rgba(215,226,240,.26)';g.beginPath();for(let i=0;i<n;i++){const x=Math.random()*L.W,y=Math.random()*L.H,l=14+Math.random()*22,dx=(x-L.W/2)/L.W*l*v*1.6;g.moveTo(x,y);g.lineTo(x+dx,y+l)}g.stroke()}
  return{get on(){return on()},pose,leave,layout,hud,rain,box:k=>B[k]||null,reset(){if(on())Cockpit.measure(SCR.w,SCR.h);ox=1e9;last=0;gainT=0;ghost=1}};
})();

// Where attackers come from: small red arrows round the car, or at the edge of the glass from the driver's seat. Only monsters that are after you,
// the nearest three, and none for one you can plainly see ahead.
const Threat=(()=>{
  const v=new T.Vector3(),OUT='#2b0a06';let n=0;const near=[null,null,null],nd=[0,0,0];
  // refresh who counts, and ease each arrow in or out
  function pick_(dt){
    n=0;for(const e of G.foes){if(!Meet.hunts(e)||G.lesson||p.dead){e.ar=0;continue}const d=Math.hypot(e.x-p.x,e.z-p.z);e.ad=d;if(d>175)continue;let i=n<3?n++:d<nd[2]?2:-1;if(i<0)continue;while(i>0&&nd[i-1]>d){near[i]=near[i-1];nd[i]=nd[i-1];i--}near[i]=e;nd[i]=d}
    for(const e of G.foes){let w=0;if(e.alive&&!G.lesson)for(let i=0;i<n;i++)if(near[i]===e){w=1;const a=turn(Math.atan2(e.x-p.x,e.z-p.z)-p.h);e.aa=a;if(Math.abs(a)<.5&&seen(e))w=0;for(let j=0;j<i;j++)if(w&&near[j].ar>.1&&Math.abs(turn(near[j].aa-a))<.3)w=0}
      e.ar=(e.ar||0)+(w-(e.ar||0))*Math.min(1,dt*9)}}
  const turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
  const seen=e=>{if(e.ad>120)return false;const s=project(e.x,e.y+1.2,e.z),L=Cockpit.L;if(s.behind||s.x<L.W*.06||s.x>L.W*.94)return false;const y0=camera.position.y,y1=e.y+1.5;for(let i=1;i<4;i++){const f=i/4;if(terrain(lerp(camera.position.x,e.x,f),lerp(camera.position.z,e.z,f))>lerp(y0,y1,f)+.4)return false}return true};
  const hot=e=>e.ad<20||e.atk>0||e.wind>0;
  function arrow(g,x,y,dx,dy,z,al,h){const k=Math.hypot(dx,dy)||1;dx/=k;dy/=k;const q=h?1.12+.2*Math.sin(G.t*14):1,s=z*q;g.save();g.globalAlpha=al;g.transform(-dy*s,dx*s,-dx*s,-dy*s,x,y);g.beginPath();g.moveTo(0,-1.1);g.lineTo(1,.8);g.lineTo(0,.34);g.lineTo(-1,.8);g.closePath();g.lineJoin='round';g.lineWidth=.72;g.strokeStyle=OUT;g.stroke();g.lineWidth=.34;g.strokeStyle='#ffe9c8';g.stroke();g.fillStyle=h&&Math.sin(G.t*14)>0?'#ff7a4a':'#ff2f16';g.fill();g.restore()}
  const at=(a,r)=>{v.set(p.x+Math.sin(a)*r,p.y+.9,p.z+Math.cos(a)*r);return project(v.x,v.y,v.z)};
  function ring(g,L,dt){pick_(dt);if(G.mode!=='run')return;for(const e of G.foes)if(e.ar>.04){const a=Math.atan2(e.x-p.x,e.z-p.z),q=at(a,3.5);if(q.behind)continue;const x=q.x,y=q.y,o=at(a,4.5);if(o.behind)continue;arrow(g,x,y,o.x-x,o.y-y,L.H*clamp(.05-e.ad*.00009,.034,.05),e.ar,hot(e))}}
  function glass(g,L,dt){pick_(dt);if(G.mode!=='run')return;for(const e of G.foes)if(e.ar>.04){const a=turn(Math.atan2(e.x-p.x,e.z-p.z)-p.h),s=a<0?1:-1,f=clamp((Math.abs(a)-.4)/(Math.PI-.4),0,1),z=L.H*clamp(.042-e.ad*.00007,.03,.042),x=L.W/2+s*(L.W/2-Math.max(L.pad,10)-L.W*.05-z),y=lerp(L.dashY*.34,L.dashY-z*1.9,f);arrow(g,x,y,s*Math.sin(Math.abs(a)>1.57?Math.PI-Math.abs(a):1.57)+s*.25,Math.abs(a)>1.57?-Math.cos(a):0,z,e.ar,hot(e))}}
  return{ring,glass}})();
