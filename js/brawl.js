// The fight. Nothing here happens by itself: you hold the trigger, and the car does the killing.
// Bullets crack a raider open. A cracked one is a wreck waiting for a good hit: ram it, slam it sideways, or throw it into a rock or a friend.
// They flash before they come at you. Get out of the way and they crack themselves. Brake with one on your tail and it shoots past into your sights.
const Brawl=(()=>{
  let heat=0,over=false,cool=0,tgt=null,arm=true,left=0,slam=null,rest=0,wasBrake=false,held=false;const OPEN=7;
  const fwd=()=>[Math.sin(p.h),Math.cos(p.h)],rel=(e,f=fwd())=>{const x=e.x-p.x,z=e.z-p.z;return[x*f[0]+z*f[1],-x*f[1]+z*f[0]]};// metres in front, metres to the right
  const game=e=>e.alive&&!e.K.solo,tip=(k,t,c)=>{save.bt=save.bt||{};const n=save.bt[k]||0;if(n>(k==='open'?1:2)||G.lesson)return;save.bt[k]=n+1;store();Coach.shout(t,{c,big:.6,life:1.3})};
  // the count while they keep dropping
  function killed(e,ram){Rampage.kill(e,ram)}
  function begin(){Rampage.begin();Gore.wash();heat=0;over=held=wasBrake=false;cool=rest=0;tgt=slam=null;arm=true}
  // ---- what the driver does with his hands: a flick of the wheel is a side slam, a stab of the brake is the brake trick ----
  function hands(I,dt){
    held=!!I.gun;rest-=dt;const s=I.s,a=Math.abs(s);if(a<.45){arm=true;left=.24}else{left-=dt;if(arm&&a>.72){arm=false;if(left>0&&rest<=0&&p.speed>9&&p.air<=0&&!p.dead){const d=Math.sign(s),e=beside(d);if(e){slam={e,d,t:.42};rest=1;Sound.play.boost();buzz(18)}}}}
    if(slam){slam.t-=dt;if(slam.t<=0||p.dead||p.air>0)slam=null;else{const[fx,fz]=fwd(),rx=-fz,rz=fx,v=p.vx*rx+p.vz*rz,k=(slam.d*13-v)*Math.min(1,17*dt);p.vx+=rx*k;p.vz+=rz*k;p.loose=Math.max(p.loose,.12);p.w*=Math.exp(-9*dt);if(Math.random()<dt*60)sparks(p.x-rx*slam.d*1.1,p.y+.2,p.z-rz*slam.d*1.1,1,.5)}}
    const b=!!I.brake;if(b&&!wasBrake&&p.speed>14&&!p.dead)for(const e of G.foes)if(game(e)&&!e.guard&&!e.flee&&!(e.dived>G.t)){const[al,la]=rel(e);if(al<-2&&al>-28&&Math.abs(la)<7){e.dived=G.t+4;e.dive=1.7;e.dv=p.speed+12;e.atk=e.tell=0;e.rear=0;e.side=la<0?-1:1;crack(e,.5);tip('brake','It shot past. Open fire!',GOOD)}}
    wasBrake=b}
  function beside(d){let b=null,bd=8.2;for(const e of G.foes)if(game(e)){const[al,la]=rel(e),q=la*d;if(q>.8&&q<bd&&Math.abs(al)<5+e.K.r&&Math.abs(e.y-p.y)<2.5){bd=q;b=e}}return b}
  // ---- cracking ----
  const tiny=e=>e.small&&!e.name&&!e.take;
  function crack(e,n){if(!game(e)||e.open>0)return;if(tiny(e))return hurtFoe(e,e.max*n*.7,true);e.sh=(e.sh||0)+n;e.shT=G.t;if(e.sh<1)return;e.open=OPEN;e.sh=1;if(e.type==='plated'&&!e.bare){e.bare=true;debris(e.x,e.y+1,e.z,8,e.vx,e.vz,1.2)}e.atk=e.tell=0;Sound.play.gore(.7);Gore.spurt(e.x,e.y+1.4,e.z,e.vx,e.vz,16,1.5);tip('open','It is hurt! Now ram it.',AMBER)}
  // the good hit. Bosses and the like lose a big piece of themselves instead
  function finish(e,rv){
    const tough=e.name||e.take;e.open=0;e.sh=0;p.shake=Math.max(p.shake,.55);buzz(110);p.tank=Math.min(1,p.tank+.22);if(p.tank>.05)p.spent=false;const d=Math.hypot(e.x-p.x,e.z-p.z)||1;e.vx+=(e.x-p.x)/d*rv*.7;e.vz+=(e.z-p.z)/d*rv*.7;
    hurtFoe(e,tough?e.max*.24:1e5,true);if(!e.alive){if(!tiny(e))run.slo=.42;run.rams=(run.rams||0)+1;if(!G.lesson)save.st.ram++}else flip(e,8);return true}
  // called when two cars have just met hard. rv: how fast, pf: how squarely your nose was in it. True when it has been dealt with
  function hit(e,rv,pf,tk){
    e.missed=1;if(!game(e))return false;
    if(slam&&slam.e===e){const d=slam.d,[fx,fz]=fwd(),rx=-fz*d,rz=fx*d,k=17/Math.sqrt(e.K.mass);slam=null;e.cd=.5;e.thr=1.1;e.vx+=rx*k;e.vz+=rz*k;e.w+=rr2(2);e.loose=.9;p.vx-=rx*5;p.vz-=rz*5;p.shake=Math.max(p.shake,.4);buzz(60);Sound.play.crash(.9);sparks((p.x+e.x)/2,p.y+.9,(p.z+e.z)/2,18,1.2);debris((p.x+e.x)/2,p.y,(p.z+e.z)/2,3,p.vx,p.vz,.6);e.atk=e.tell=0;
      if(e.open>0||tiny(e))return finish(e,14);hurtFoe(e,(20+G.L*2)*(1+save.up.armor*.15),true);if(e.alive){crack(e,e.type==='plated'?.6:.55/Math.max(.8,Math.sqrt(e.K.mass)));if(e.K.mass<.5)flip(e,8);tip('slam','Side slam!',GOOD)}return true}
    if((e.open>0&&rv>6||squash(e,rv,pf)||tiny(e)&&rv>9)&&(tk||pf>.3))return finish(e,rv);
    if(pf>.3)crack(e,Math.min(.6,rv*.022));return false}
  // is this one about to go under the bumper? Then it costs you no speed
  const squash=(e,rv,pf)=>game(e)&&(tiny(e)||Rampage.on&&!e.name&&!e.take)&&rv>8&&pf>.3;
  // knocks nobody earned leave a raider battered, never wrecked. That is your job
  function bump(e,n,mine){if(!game(e)||mine||G.lesson||tiny(e))return n;if(!(e.guard&&e.pat)&&n>6)crack(e,Math.min(.35,n*.012));return Math.max(0,Math.min(n,e.hp-e.max*.25))}
  // it came at you and you were not there
  function missed(e){if(e.missed||!game(e))return;e.missed=1;if(tiny(e))return;e.loose=.8;e.w+=rr2(3);crack(e,.7);Sound.play.pickup();tip('dodge','Dodged! It is hurt.',GOOD)}
  // ---- guns: hold to fire, straight ahead with a little help, until they glow ----
  const trigger=()=>G.mode==='run'&&!p.dead&&!run.nogun&&(held&&!OPT.auto||(OPT.auto||!Pad.on&&Coach.touch())&&!!tgt&&!(tgt.guard&&tgt.pat));
  function aim(list){tgt=null;let bs=1e9;const r=105+save.up.guns*8;for(const e of list)if(e.alive){const d=Math.hypot(e.x-p.x,e.z-p.z);if(d>r)continue;let a=Math.atan2(e.x-p.x,e.z-p.z)-p.h;a=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));if(a>(OPT.auto?.42:.26)+(e.K.r+1.2)/Math.max(d,2)||a>1)continue;const s=d*(1+a*5);if(s<bs){bs=s;tgt=e}}return tgt}
  function guns(dt){
    if(OPT.auto){heat=0;over=false}
    const on=trigger();cool-=dt;if(cool<0)heat=Math.max(0,heat-dt*.8);if(over&&heat<.3){over=false;Sound.play.ready()}
    if(over&&Math.random()<dt*26){const g=wingGuns[Math.random()*2|0].g.getWorldPosition(_b);puff(g.x+rr2(.1),g.y+.1,g.z+rr2(.1),{life:.7,vx:p.vx*.9,vz:p.vz*.9,vy:2,s:.12,s1:.8,a:.35,c:'#d8d0c4'})}
    if(!on)return false;if(over){if(p.gun<=0){p.gun=.4;Sound.play.dry()}return false}return p.gun<=0}
  function shot(){if(OPT.auto)return;const u=save.up.guns;heat+=.0125*(1-u*.05);cool=.25;if(heat>=1){heat=1;over=true;cool=.7;Sound.play.alarm();tip('heat','Guns too hot. Let them cool.',AMBER)}}
  // a bullet with nobody in front of it still goes somewhere: a red barrel, mostly
  function stray(){const[fx,fz]=fwd();for(let s=5;s<85;s+=2.2){const x=p.x+fx*s,z=p.z+fz*s;if(terrain(x,z)>p.y+1.5+p.pitch*s+1)return[x,z,s];for(const it of near(smashGrid,x,z))if(it.alive&&(it.kind==='barrel'||it.kind==='crate')&&Math.hypot(it.x-x,it.z-z)<1.7){if(Math.random()<.4)smashIt(it,fx*9,fz*9,false);return[it.x,it.z,s]}}return[p.x+fx*85,p.z+fz*85,85]}
  // what one bullet does. Hull damage is small, the crack is what counts. From behind you hit the tank
  function bullet(e,n,plated){if(plated&&!e.K.solo)tip('plate','Armour shell! Use a missile',AMBER);if(e.K.solo)return n*1.15;if(tiny(e))return n;const back=((e.x-p.x)*Math.sin(e.h)+(e.z-p.z)*Math.cos(e.h))/(Math.hypot(e.x-p.x,e.z-p.z)||1);if(!(e.guard&&e.pat))crack(e,.078*(1+save.up.guns*.07)*(plated?0:1)*(back>.6&&!plated?1.35:1)/(Math.sqrt(Math.max(.6,e.K.mass))*(1+G.L*.06)*(e.name?2:1)));if(e.open>0&&G.lesson)return 0;if(e.open>0&&back>.55&&e.sh){e.fuel=(e.fuel||0)+.045;if(Math.random()<.5)puff(e.x-Math.sin(e.h)*e.K.r,e.y+1,e.z-Math.cos(e.h)*e.K.r,{life:.4,s:.5,s1:1.3,a:.9,add:1,c:'#ff8a2a',vy:3,k:2});if(e.fuel>=1&&!e.name&&!e.take){tip('fuel','Right in the guts!',GOOD);const x=e.x,z=e.z;hurtFoe(e,1e5);for(const o of[...G.foes])if(o.alive&&o!==e&&game(o)&&Math.hypot(o.x-x,o.z-z)<11){crack(o,1);flip(o,6)}return 0}return n*.2}if(e.K.mass<.5||e.name||e.take)return n*.6;return Math.max(0,Math.min(n*.5,e.hp-e.max*.3))}
  // ---- every step: cracks heal slowly, thrown cars hit each other ----
  function step(dt){
    for(const e of G.foes)if(game(e)){
      if(e.dive>0&&rel(e)[0]<9){e.vx+=Math.sin(run.fh)*20*dt;e.vz+=Math.cos(run.fh)*20*dt;const la=rel(e)[1];if(Math.abs(la)<3.6){const k=(la<0?-1:1)*8*dt;e.x-=Math.cos(p.h)*k;e.z+=Math.sin(p.h)*k}}
      if(e.open>0){e.open-=dt;e.shoot=Math.max(e.shoot,.5);if(Math.random()<dt*30)Gore.spurt(e.x+rr2(.7),e.y+1.5,e.z+rr2(.7),e.vx,e.vz,1,1.1);if(e.open<=0){e.sh=.35;e.open=0}}else if(e.sh>0&&G.t-e.shT>3)e.sh=Math.max(0,e.sh-dt*.12);
      // about to come at you: lights flashing
      if(e.tell>0){e.tell-=dt;if((e.tell*9|0)%2){const f=Math.sin(e.h),c=Math.cos(e.h);for(const s of[-.6,.6])puff(e.x+f*e.K.r+c*s,e.y+.9,e.z+c*e.K.r-f*s,{life:.06,s:.7,s1:1,a:1,add:1,c:'#ff3a1e',k:3.4})}if(e.tell<=0&&!(e.open>0)){e.atk=e.type==='bomber'?5:2.8;e.missed=0;Sound.play.growl(1)}}
      if(e.thr>0){e.thr-=dt;for(const o of G.foes)if(o!==e&&game(o)&&Math.hypot(o.x-e.x,o.z-e.z)<e.K.r+o.K.r+.7){e.thr=0;Sound.play.crash(.9);sparks((e.x+o.x)/2,e.y+1,(e.z+o.z)/2,20,1.2);o.vx+=e.vx*.3;o.vz+=e.vz*.3;o.loose=.7;crack(o,.7);hurtFoe(o,38+G.L*4,true);if(e.alive)hurtFoe(e,38+G.L*4,true);tip('pile','Into each other!',GOOD);break}}}}
  // ---- marks on the glass: a yellow one over whoever is ripe, a red one over whoever is coming ----
  function draw(g,L){
    if(G.mode!=='run'||p.dead)return;const k=clamp(L.H/393,.85,1.3);g.save();g.textAlign='center';g.lineJoin='round';
    for(const e of G.foes)if(e.alive&&(e.open>0||e.tell>0||e.atk>0&&!e.rear)){const d=Math.hypot(e.x-p.x,e.z-p.z);if(d>110)continue;const s=project(e.x,e.y+e.K.r+1.3,e.z);if(s.behind||s.x<16||s.x>L.W-16)continue;const o=e.open>0,x=s.x,z=k*clamp(26/Math.sqrt(d+8),3.2,6.5),y=Math.max(s.y-4*k-(o?Math.abs(Math.sin(G.t*7))*6*k:0),Chase.on?L.H*.24:L.comp?L.comp.y+62*L.comp.w/232+z*2.5+Math.max(14,z*3.6):L.H*.24);if(o&&e.open<1.6&&G.t*8%2<1)continue;
      g.fillStyle=o?'#ffd23a':'#ff4326';g.strokeStyle='#1d1210';g.lineWidth=3*k;g.beginPath();g.moveTo(x,y);g.lineTo(x-z*1.7,y-z*1.9);g.lineTo(x+z*1.7,y-z*1.9);g.closePath();g.stroke();g.fill();
      g.font=Math.max(14,z*3.6)+'px "Patrick Hand SC",cursive';g.lineWidth=4*k;const t=o?'Ram!':'!';g.strokeText(t,x,y-z*2.5);g.fillText(t,x,y-z*2.5)}
    g.restore()}
  return{begin,squash,killed,hands,hit,bump,missed,aim,guns,shot,stray,bullet,crack,step,draw,get heat(){return heat},get over(){return over},get tgt(){return tgt},get slam(){return slam},OPEN};
})();
