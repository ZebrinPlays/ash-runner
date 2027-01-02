// Teaching: a ring that can sit round any part of the dash, the dash guide, and the driving lesson.
// ---- where each part is on screen: centre and half-size in dash units, scaled the way the cabin scales them ----
const Spot=(()=>{
  const PART={wheel:['wheel',0,0,112,112,1],speed:['speed',0,0,55,55,1],boost:['boost',0,0,29,29,1],radio:['radio',62,-27,68,24],caches:['radio',78,-56,52,12],hull:['hull',74,-11,80,19],storm:['tally',22,-4,26,22],scrap:['tally',73,-4,25,22],shots:['tally',127,-4,31,22],scope:['scope',0,0,39,39,1],pause:['pause',0,4,25,29],tyres:['tyres',0,3,24,31],rev:['rev',3,0,97,32]};
  // the buttons on the glass. 'boost' is the tank gauge, 'boostBtn' the button that uses it
  const BTN={wheel:'wheel',gas:'gas',brake:'brake',fire:'fire',boostBtn:'boost',rev:'brake'};
  function rect(k){
    if(/^pad_/.test(k))return pad()&&OPT.pad!=='hidden'?Pad.rect(k.slice(4)):null;
    if(Pad.on){const b=BTN[k]||k==='shots'&&Chase.on&&OPT.pad==='on'&&'fire';if(b)return Pad.rect(b);if(k==='scope')return null}
    if(Chase.on)return Chase.box(k);
    const L=Cockpit.L;if(k==='comp'){const c=L.comp,q=c.w/232*.9;return{x:c.x-126*q,y:c.y-24*q,w:252*q,h:100*q}}
    const q=PART[k];if(!q)return null;const[n,x,y,w,h,round]=q,[X,Y,s]=L.A[n];
    // parts are measured with y upward, the dash is laid out with y downward
    return{x:L.W/2+(X+(x-w)*s)*L.u,y:L.Y+(Y-(y+h)*s)*L.u,w:w*2*s*L.u,h:h*2*s*L.u,round};
  }
  function place(el,k){const r=k&&rect(k);el.hidden=!r;if(!r)return null;const s=el.style;s.left=r.x+'px';s.top=r.y+'px';s.width=r.w+'px';s.height=r.h+'px';s.borderRadius=r.round?'50%':'12px';return r}
  return{PART,rect,place};
})();

// ---- the dash guide: one part at a time, everything else dimmed. Tap any part to jump to it ----
// instructions are written for steering with the left thumb; swap the words for anyone who has swapped sides
const hands=t=>OPT.swap?t.replace(/\b(left|right)(?= thumb| half| as you go)/g,w=>w==='left'?'right':'left'):t;
const Tour=(()=>{
  const el=document.getElementById('tour'),q=s=>el.querySelector(s),ring=q('.ring'),slip=q('.slip');let list=[],i=0,done=null,last='';
  const str=t=>typeof t==='function'?t():t,KEY_=()=>[['#6fe3f2','Job'],['#9be886','Home'],...(typeof Kit==='undefined'?[['#ff9a3c','Repair shop']]:[]),['#ff4a2c','Raiders']];
  const T_={
    comp:['Compass','Shows where things are, left or right of you. Put the blue mark in the middle and drive at it. The number below is how far.',KEY_],
    pad_wheel:['Steering wheel','Drag it left or right to steer. Let go and it straightens up.'],
    pad_gas:['Gas','Hold it to drive. The longer you hold, the faster you go, up to top speed.'],
    pad_brake:['Brake','Hold it to slow down fast. Turn while you brake to drift. Once you have stopped, keep holding to back up.'],
    pad_boost:['Boost','Hold it for a burst of speed. Ram raiders while boosting to smash them.'],
    pad_gun:['Fire','Hold it to shoot straight ahead. The ring shows how hot the guns are. Too hot, and they stop for a moment. Crack a raider open, then ram it.'],
    pad_fire:['Missile','Fires a missile at the raider in your sights. The next one takes a moment to load.'],
    speed:['Speed',()=>pad()?'The needle is how fast you are going. In the red part, you are boosting.':'The needle is how fast you are going. The orange arrow is how fast you have asked for with your right thumb. In the red part, you are boosting.'],
    boost:['Boost tank',()=>'Empties while you boost and fills again when you stop. Smash a raider to win some back. '+(pad()?'Run it dry and you have to wait for the chime.':'Run it dry and you drop back to normal speed. Wait for the chime, then push up again to boost.')],
    wheel:['Wheel and missile button','Slide your left thumb to steer. Tap the screen, or this red button, to fire a missile. The ring round it fills as the next one loads.'],
    hull:['Health',()=>'How much more damage you can take. At zero you are wrecked and lose half your scrap. '+(typeof Kit!=='undefined'?'Stop and use a repair kit to fill it up.':'Repair kits and repair shops fill it up.')],
    storm:['Storm clock','Time until the ash storm arrives. At zero you can barely see, and a full health bar lasts 20 seconds.'],
    scrap:['Scrap','Your money from this run. It turns green to show what you just earned. Get home to keep it, then buy upgrades in the garage.'],
    shots:['Missiles','How many you have left. Your guns never run out. Missiles do. Wrecked raiders sometimes drop more.'],
    caches:['Caches','One light for every cache you need today. When they are all lit, the compass turns green and points home.'],
    scope:['Radar','You are the arrow in the middle, and up is straight ahead. It shows what is around you, even behind.',KEY_],
    radio:['Radio','Tells you what to do next. News from home breaks in when it matters. Missed one? Pause shows the last few.'],
    tyres:['Tyres',()=>'Green is good, red is nearly gone. A burst tyre pulls you to one side. '+(typeof Kit!=='undefined'?'Stop and fit a spare to fix it.':'Repair shops fix them.')],
    rev:['Reverse','Stuck? Hold this. You brake first, then back up for as long as you hold it.'],
    pause:['Pause','Stops everything and opens the map. This guide is in there too.'],
  },ALL=Object.keys(T_);
  function draw(){
    const k=list[i],[h,t,key]=T_[k];q('h3').textContent=h;q('p').textContent=hands(str(t));q('ul').innerHTML=(key?key():[]).map(([c,n])=>`<li><i style="background:${c}"></i>${n}</li>`).join('');
    q('.dots').textContent=(i+1)+' of '+list.length;const end=i===list.length-1;q('#tourNext').textContent=end?'Done':'Next';q('#tourBack').hidden=!i;q('#tourEnd').hidden=end;lay();
  }
  // the note goes over the glass; for the compass, under it
  function lay(){const r=Spot.place(ring,list[i]),L=Cockpit.L,w=slip.offsetWidth,h=slip.offsetHeight,s=slip.style,m=Math.max(10,L.pad+6);if(!r)return;
    const x=clamp(r.x+r.w/2-w/2,m,L.W-w-m),low=r.y<L.H*.3;s.left=x+'px';s.top=(low?Math.min(r.y+r.h+12,L.H-h-8):Math.max(Math.max(8,L.st+6),r.y-h-14))+'px'}
  const go=n=>{Sound.play.click();if(n>=list.length)return end();i=Math.max(0,n);draw()};
  function open(parts,then){list=parts.filter(Spot.rect);i=0;done=then;show('tour');draw()}
  function close(){list=[];done=null}
  function end(){const f=done;close();if(f)f()}
  q('#tourNext').onclick=()=>go(i+1);q('#tourBack').onclick=()=>go(i-1);q('#tourEnd').onclick=()=>{Sound.play.click();end()};
  el.onclick=e=>{if(e.target!==el)return;let b=-1,bs=1e9;list.forEach((k,n)=>{const r=Spot.rect(k);if(r&&SCR.x(e)>r.x-6&&SCR.x(e)<r.x+r.w+6&&SCR.y(e)>r.y-6&&SCR.y(e)<r.y+r.h+6&&r.w*r.h<bs){bs=r.w*r.h;b=n}});if(b>=0)go(b)};
  addEventListener('resize',()=>setTimeout(()=>{if(list.length)lay()},120));
  return{open,close,ALL,TEXT:T_,get at(){return list[i]}};
})();

// ---- the first drive: one thing at a time, shown with a moving hand, and it only moves on once you have done it. It is the whole game in two minutes: scrap, a fight, the storm, home, a better car ----
const Lesson=(()=>{
  let n=0,s={},won=0,tell='',btn='';const W=Coach.say,far=o=>Math.hypot(o.x-p.x,o.z-p.z),ahead_=o=>{const a=Math.atan2(o.x-p.x,o.z-p.z)-p.h;return Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))};
  // a clear point on the road about d metres in front, or the other way at the edge of the world
  function ahead(d){let h=run.fh;const lim=HALF-500;if(Math.abs(p.x+Math.sin(h)*d)>lim||Math.abs(p.z+Math.cos(h)*d)>lim)h=Math.atan2(-p.x,-p.z);
    const v=Math.abs(Math.cos(h))>Math.abs(Math.sin(h)),k=Math.round((v?p.x:p.z)/S),g=Math.sign(v?Math.cos(h):Math.sin(h))||1,[x,z]=roadAt(v,k,(v?p.z:p.x)+g*d,0);
    if(Math.hypot(x-p.x,z-p.z)<d*1.5)return[x,z];for(let i=0;i<12;i++){const a=h+(i%2?-1:1)*i*.12,X=p.x+Math.sin(a)*d,Z=p.z+Math.cos(a)*d;if(free(X,Z,4))return[X,Z]}return[p.x+Math.sin(h)*d,p.z+Math.cos(h)*d]}
  const bring=(e,d,k)=>{const[x,z]=ahead(d),v=Math.max(14,p.speed*k);Object.assign(e,{x,z,y:terrain(x,z),h:run.fh,vx:Math.sin(run.fh)*v,vz:Math.cos(run.fh)*v,tum:0,flipA:0,loose:0,w:0,guard:false,flee:false,atk:0});s.lost=0};
  // a raider in front of you, where you can see it. Lost it behind you? Another turn brings it round in front again
  function foe(type,hp,d=62){
    if(!s.e){s.e=spawn(type,...ahead(d));s.e.hp=s.e.max=hp;bring(s.e,d,.9);Sound.play.honk(.7)}
    const e=s.e;if(!e.alive)return e;e.guard=false;s.lost=ahead_(e)>1.1||far(e)>130?(s.lost||0)+1/60:0;if(s.lost>2.5&&p.speed>6)bring(e,d,.85);
    G.goal={x:e.x,z:e.z,c:'#ff6a3a'};return e}
  // it went up in flames before the lesson was learned: here comes another. True once that has happened too often
  const again=()=>{s.e=null;return(s.n2=(s.n2||0)+1)>3};
  const word=(t,o)=>{if(tell!==t){tell=t;Coach.shout(t,o)}},RED_='#ff8a5a';
  // wait until the shout is over, then help whoever is stuck. True while it is helping
  const help=(dt,after=3.2)=>{s.t=(s.t||0)+dt;if(s.t>after&&Coach.rescue(dt)){tell='';return true}return false};
  const ALL_=['wheel','gas','brake','boost','gun','fire'];
  // see: the plates there are by then. go: runs every step, true once it has been done
  const B1=['gas'],B2=['gas','wheel'],B3=['gas','wheel','brake'];
  // btn: the buttons there are by then
  const STEPS=[
    {btn:B1,see:[],go(){word(Coach.gas(),{big:0});Coach.hand('gas');return p.speed>12}},
    {btn:B2,see:[],go(dt){if(!help(dt,4)){word(W('Turn the wheel left and right','Slide to steer left and right','A and D to steer'),{big:.5});Coach.hand('wheel')}if(p.speed>5){s.l=(s.l||0)+(p.steer<-.3?dt:0);s.r=(s.r||0)+(p.steer>.3?dt:0)}return s.l>.2&&s.r>.2||s.l+s.r>1.6}},
    {btn:B3,see:[],go(dt){s.t=(s.t||0)+dt;if(p.rev>0&&p.speed>1.5)s.b=(s.b||0)+dt;if(p.speed<2)s.s=1;word(s.s?W('Keep holding to back up','Keep holding to back up','Keep holding S to back up'):W('Hold the brake to stop','Hold reverse to stop','Hold S to stop'),{big:0});Coach.hand('brake');return s.b>.7||s.t>25}},
    {btn:B3,see:['scrap'],go(dt){const T_='Drive through the blue light. It is scrap, and scrap buys upgrades';if(!s.c){const[x,z]=ahead(190);s.c=1;G.caches=[{x,z,got:false,place:'Lesson'}];setCache(0,G.caches[0]);G.goal={x,z,c:CYAN}}
      // missed it by a long way, or still hunting after a good while: it turns up in front again
      else if(!G.got&&(far(G.caches[0])>520||(s.t||0)>45)){const[x,z]=ahead(s.t>45?110:200);s.t=5;G.caches[0].x=x;G.caches[0].z=z;setCache(0,G.caches[0])}
      if(!help(dt,4)){word(T_,{c:'#8ff0ff',big:0});Coach.hand(ahead_(G.caches[0])>.35?'wheel':p.speed<14?'gas':null)}if(G.got&&!s.g){s.g=1;G.scrap=Math.max(G.scrap,120);for(let i=0;i<26;i++)puff(p.x+rr2(2),p.y+1,p.z+rr2(2),{life:1,vx:p.vx*.8+rr2(9),vy:4+Math.random()*8,vz:p.vz*.8+rr2(9),s:.35,s1:.08,a:1,add:1,c:i%2?'#ffd27a':'#6fe3f2',k:2})}return!!s.g}},
    {btn:B3,see:['scrap','hull'],go(dt){if(!s.l){foe('buggy',26,50);s.l=[s.e];for(let i=1;i<8;i++){const[x,z]=ahead(46+i*6),e=spawn(i%3?'buggy':'biker',x+(i%2?-6:6),z);e.hp=e.max=i%3?26:10;e.h=run.fh;e.vx=s.e.vx;e.vz=s.e.vz;s.l.push(e)}}
      s.l=s.l.filter(e=>e.alive);if(!s.l.length)return true;if(!s.e.alive||far(s.e)>130){s.e=s.l.reduce((a,b)=>far(b)<far(a)?b:a);s.lost=0}foe('buggy',26);if(s.t>45){for(const e of s.l)hurtFoe(e,1e5);return true}
      if(!help(dt,3)){word(OPT.auto?'Raiders! Point your car at them. Your guns fire by themselves':'Raiders! Hold Fire and point your car at them',{big:0,c:RED_});Coach.hand(!OPT.auto&&Brawl.heat<.05?'gun':ahead_(s.e)>.35?'wheel':p.speed<14?'gas':null)}return false}},
    {btn:[...B3,'gun','fire'],see:['scrap','hull','shots'],go(dt){if(!s.h){s.h=1;run.fired=false}p.rockets=Math.max(p.rockets,3);run.rk=1;const e=foe('plated',60,48);if(!e.alive)return run.fired?true:again();if(s.shot){if((s.shot-=dt)<=0)s.shot=0;return false}
      if(s.t>60){hurtFoe(e,1e5);return true}const T_=W('This one has armour plates. Bullets bounce off. Fire a missile','This one has armour plates. Bullets bounce off. Tap for a missile','This one has armour plates. Bullets bounce off. Press '+(OPT.auto?'Space':'F'));
      // it is right there: nothing moves until the missile is away
      if(far(e)>13&&far(e)<68&&ahead_(e)<.3&&G.lock&&G.lock.e===e&&(s.w=(s.w||0)+dt)>.8){const q=project(e.x,e.y+1,e.z),L=Cockpit.L;Coach.at(clamp(q.x,L.W*.2,L.W*.8),clamp(q.y,L.H*.3,L.H*.6));word(T_,{big:0,c:RED_});Coach.hand('fire');s.n=p.rockets;s.wait=.01;Coach.halt(1e9)}
      else if(!help(dt,2.5)){word('Get behind the armoured one',{big:0,c:RED_});Coach.hand(ahead_(e)>.35?'wheel':p.speed<14?'gas':null)}return false}},
    {btn:ALL_,see:['hull','scrap','shots','boost'],go(dt){p.tank=Math.max(p.tank,.5);p.spent=false;const e=foe('brute',260,50);if(!e.alive)return s.o?true:again();if(s.t>20&&!s.o)Brawl.crack(e,1);if(s.t>55){hurtFoe(e,1e5);return true}
      if(e.open>0){s.o=1;e.open=99}if(help(dt,3))return false;const turn=ahead_(e)>.35;if(!s.o){word('A big one. Bullets only crack it open, so keep it in front of you',{c:RED_,big:0});Coach.hand(!OPT.auto&&Brawl.heat<.05?'gun':turn?'wheel':p.speed<14?'gas':null)}else{word(W('It is cracked. Hold boost and ram it','It is cracked. Slide all the way up and ram it','It is cracked. Hold Shift and ram it'),{c:'#ffb03a',big:0});Coach.hand(turn?'wheel':p.b>.6?null:'boost')}return false}},
    {btn:ALL_,see:['hull','scrap','shots','boost','storm'],go(dt){if(!s.h){s.h=1;G.homeward=true;G.goal={x:HAVEN.x,z:HAVEN.z,c:GOOD};Coach.hand(null);Sound.play.thunder();
        const say1=()=>{Coach.shout('Ash storm! Nobody survives it. Follow the green house home',{c:WARN,big:1,life:5});U.uFlash.value=1.1;p.shake=.5};
        // a long way out by now: the dust swallows everything, and when it clears home is just up the road
        if(far(HAVEN)>520)Coach.cut(()=>{const z=430,x=roadV(0,z),h=Math.atan2(roadV(0,z-12)-x,-12),v=Math.max(10,Math.min(26,p.speed));Object.assign(p,{x,z,h,y:terrain(x,z),vx:Math.sin(h)*v,vz:Math.cos(h)*v,vy:0,air:0,w:0,loose:0,back:0,jam:0,rev:0,pitch:0,roll:0});run.fh=h;stream(x,z,true);p.y=groundAt(x,z,terrain(x,z)+1);say1()});else say1()}
      help(dt,6);return far(HAVEN)<HAVEN.r+10||Math.hypot(p.x+8,p.z+50)<62}},
  ],LAST=STEPS.length-1;
  const buttons=()=>{if(!pad())return;const l=Coach.helping==='back'?[...new Set([...STEPS[n].btn,'brake'])]:STEPS[n].btn,k=l.join();if(k!==btn){btn=k;Pad.only(l)}};
  function start(){n=0;s={};won=0;tell=btn='';startRun(false,true);run.teach=9;Coach.begin();buttons()}
  // before the rules run: nothing from a normal day may happen
  function pre(){G.time=n===LAST&&s.h?Math.max(7,33-(s.t||0)*.55):150;run.spawn=run.jobT=run.atk=1e6;run.wave=0;p.inv=1;G.homeward=n===LAST&&!!s.h}
  // the world is standing still for the missile: has it been fired? After a while any touch will do
  function waiting(){if(!s.wait)return;s.wait+=1/60;if(p.rockets<s.n||rockets.some(r=>r.on)){s.wait=0;s.w=0;s.shot=2.6;tell='';Coach.at();Coach.hand(null);Coach.halt(0);Coach.quiet()}}
  addEventListener('pointerdown',e=>{if(G.lesson&&G.mode==='run'&&s.wait>6&&e.target.id!=='pauseBtn')setTimeout(()=>{if(s.wait)fireRocket()},60)},true);
  function step(dt){
    queue=[];G.radio=null;G.hint='';if(won>0){won-=dt;if(won<=0){if(++n>=STEPS.length){n=STEPS.length-1;return over()}s={};tell='';Coach.quiet();buttons()}return}
    if(STEPS[n].go(dt)){won=n===LAST?1.5:1;Coach.hand(null);Coach.at();if(n===LAST)Coach.shout('You made it!',{c:GOOD,big:1.5});else Coach.shout(['Good','Nice steering','That is how you back up','Got it','All wrecked','Boom','Smashed'][n]||'Good',{c:GOOD,big:.5});Sound.play.ready();buzz(30)}
    else buttons()}
  function quit(){save.taught=true;save.rk=1;save.met=save.met||{};save.met.raider=save.met.storm=1;setEmpty(false);touches={};for(const k in keys)keys[k]=false;G.lesson=false;Coach.halt(0);if(pad())Pad.only(null);store()}
  // home: the first time, what you carried is yours and there is exactly one thing to spend it on
  function over(){const first=!save.taught;quit();if(first)save.bank+=Math.max(COST[0]+20,Math.round(G.scrap));store();Sound.play.win();Sound.setMode('menu');Town.open()}
  function skip(){const first=!save.taught;quit();if(first)save.bank+=COST[0]+20;store();Sound.setMode('menu');Town.open()}
  return{start,pre,step,skip,waiting,points:()=>n>2,sees:k=>STEPS[n].see.includes(k),STEPS,get n(){return n}};
})();
