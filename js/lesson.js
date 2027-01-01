// Teaching: a ring that can sit round any part of the dash, the dash guide, and the driving lesson.
// ---- where each part is on screen: centre and half-size in dash units, scaled the way the cabin scales them ----
const Spot=(()=>{
  const PART={wheel:['wheel',0,0,112,112,1],speed:['speed',0,0,55,55,1],boost:['boost',0,0,29,29,1],radio:['radio',62,-27,68,24],caches:['radio',78,-56,52,12],hull:['hull',74,-11,80,19],storm:['tally',22,-4,26,22],scrap:['tally',73,-4,25,22],shots:['tally',127,-4,31,22],scope:['scope',0,0,39,39,1],pause:['pause',0,4,25,29],tyres:['tyres',0,3,24,31],rev:['rev',3,0,97,32]};
  function rect(k){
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
  const T_={
    comp:['Compass','Shows where things are, left or right of you. Put the blue mark in the middle and drive at it. The number below is how far.',[['#6fe3f2','Cache'],['#9be886','Home'],['#ff9a3c','Repair shop'],['#ffd84a','Radio job'],['#ff4a2c','Raiders']]],
    speed:['Speed','The needle is how fast you are going. The orange arrow is how fast you have asked for with your right thumb. In the red part, you are boosting.'],
    boost:['Boost tank','Empties while you boost and fills again when you ease off. Ram raiders while boosting to smash them and win some back. Run it dry and you drop back to normal speed. Wait for the chime, then push up again to boost.'],
    wheel:['Wheel and missile button','Slide your left thumb to steer. Tap the screen, or this red button, to fire a missile. The ring round it fills as the next one loads.'],
    hull:['Health','How much more damage you can take. At zero you are wrecked and lose half your scrap. Repair kits and repair shops fill it up.'],
    storm:['Storm clock','Time until the ash storm arrives. At zero you can barely see, and a full health bar lasts 20 seconds.'],
    scrap:['Scrap','Your money from this run. It turns green to show what you just earned. Get home to keep it, then buy upgrades in the garage.'],
    shots:['Missiles','How many you have left. Your guns never run out, missiles do. Wrecked raiders sometimes drop more.'],
    caches:['Caches','One light for every cache you need today. When they are all lit, the compass turns green and points home.'],
    scope:['Radar','You are the arrow in the middle, and up is straight ahead. It shows what is around you, even behind.',[['#6fe3f2','Cache'],['#9be886','Home'],['#ff9a3c','Repair shop'],['#ffd84a','Radio job'],['#ff4a2c','Raiders']]],
    radio:['Radio','Tells you what to do next. News from home breaks in when it matters. Missed one? Pause shows the last few.'],
    tyres:['Tyres','Green is good, red is nearly gone. A burst tyre pulls you to one side. Repair shops fix them.'],
    rev:['Reverse','Stuck? Hold this. You brake first, then back up for as long as you hold it.'],
    pause:['Pause','Stops everything and opens the map. This guide is in there too.'],
  },ALL=Object.keys(T_);
  function draw(){
    const k=list[i],[h,t,key]=T_[k];q('h3').textContent=h;q('p').textContent=hands(t);q('ul').innerHTML=(key||[]).map(([c,n])=>`<li><i style="background:${c}"></i>${n}</li>`).join('');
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
  let n=0,s={},won=0,tell='';const T_=(a,b)=>Coach.touch()?a:b,far=o=>Math.hypot(o.x-p.x,o.z-p.z),ahead_=o=>{const a=Math.atan2(o.x-p.x,o.z-p.z)-p.h;return Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))};
  // a clear point on the road about d metres in front
  function ahead(d){const h=run.fh,v=Math.abs(Math.cos(h))>Math.abs(Math.sin(h)),k=Math.round((v?p.x:p.z)/S),g=Math.sign(v?Math.cos(h):Math.sin(h))||1,[x,z]=roadAt(v,k,(v?p.z:p.x)+g*d,0);
    if(Math.hypot(x-p.x,z-p.z)<d*1.5)return[x,z];for(let i=0;i<12;i++){const a=h+(i%2?-1:1)*i*.12,X=p.x+Math.sin(a)*d,Z=p.z+Math.cos(a)*d;if(free(X,Z,4))return[X,Z]}return[p.x+Math.sin(h)*d,p.z+Math.cos(h)*d]}
  // a raider in front of you, where you can see it. Lost it behind you? Another turn brings it round in front again
  function foe(type,hp,d=62){
    if(!s.e){const[x,z]=ahead(d);s.e=spawn(type,x,z);s.e.hp=s.e.max=hp;s.lost=0;const e=s.e;e.h=run.fh;e.vx=Math.sin(run.fh)*Math.max(16,p.speed*.9);e.vz=Math.cos(run.fh)*Math.max(16,p.speed*.9);Sound.play.honk(.7)}
    const e=s.e;if(!e.alive)return e;s.lost=ahead_(e)>1.1||far(e)>130?(s.lost||0)+1/60:0;if(s.lost>3&&p.speed>6){const[x,z]=ahead(d);Object.assign(e,{x,z,y:terrain(x,z),h:run.fh,vx:Math.sin(run.fh)*p.speed*.85,vz:Math.cos(run.fh)*p.speed*.85,tum:0,flipA:0,loose:0});s.lost=0;s.again=(s.again||0)+1}
    G.goal={x:e.x,z:e.z,c:'#ff5a34'};return e}
  const word=(t,o)=>{if(tell!==t){tell=t;Coach.shout(t,o)}};
  // see: the parts of the screen that are there by then. go: runs every step, true once it has been done
  const STEPS=[
    {see:[],go(){word(T_('Slide up to go','Hold W to go'),{big:.1});Coach.hand('up');return p.speed>12}},
    {see:[],go(dt){word(T_('Steer','A and D to steer'),{big:.8});if(!Coach.rescue(dt))Coach.hand('side');else tell='';if(p.speed>5){s.l=(s.l||0)+(p.steer<-.3?dt:0);s.r=(s.r||0)+(p.steer>.3?dt:0)}return s.l>.25&&s.r>.25}},
    {see:['scrap'],go(dt){if(!s.c){const[x,z]=ahead(210);s.c=1;G.caches=[{x,z,got:false,place:'Lesson'}];setCache(0,G.caches[0]);Coach.shout('Follow the arrow',{c:'#8ff0ff',big:1.7,life:4,freeze:1});Coach.hand(null)}
      else if(!G.got&&far(G.caches[0])>520){const[x,z]=ahead(200);G.caches[0].x=x;G.caches[0].z=z;setCache(0,G.caches[0])}
      if((s.t=(s.t||0)+dt)>4)Coach.rescue(dt);if(G.got&&!s.g){s.g=1;G.scrap=Math.max(G.scrap,120);for(let i=0;i<26;i++)puff(p.x+rr2(2),p.y+1,p.z+rr2(2),{life:1,vx:p.vx*.8+rr2(9),vy:4+Math.random()*8,vz:p.vz*.8+rr2(9),s:.35,s1:.08,a:1,add:1,c:i%2?'#ffd27a':'#6fe3f2',k:2})}return!!s.g}},
    {see:['scrap','hull'],go(dt){if(!s.e){foe('buggy',46);Coach.shout('Raider! Chase it',{c:'#ff8a5a',big:1.6,life:3.4,freeze:.9});Coach.hand(null)}if((s.t=(s.t||0)+dt)>4)Coach.rescue(dt);return!foe().alive}},
    {see:['scrap','hull','shots'],go(dt){run.nogun=true;p.rockets=Math.max(p.rockets,3);run.rk=1;const e=foe('plated',60,48);if(!e.alive)return true;if(s.shot){if((s.shot-=dt)<=0)s.shot=0;return false}
      // it is right there: nothing moves until the missile is away
      if(far(e)>13&&far(e)<68&&ahead_(e)<.3&&G.lock){const q=project(e.x,e.y+1,e.z);Coach.at(clamp(q.x,Cockpit.L.W*.2,Cockpit.L.W*.8),clamp(q.y,Cockpit.L.H*.25,Cockpit.L.H*.6));word(T_('Tap to fire','Space to fire'),{big:99,c:'#ff8a5a'});Coach.hand('tap');s.n=p.rockets;s.wait=1;Coach.halt(1e9)}
      else{word('Get behind it',{big:0,c:'#ff8a5a'});Coach.hand(null);if((s.t=(s.t||0)+dt)>4&&Coach.rescue(dt))tell=''}return false}},
    {see:['hull','scrap','shots','boost'],go(dt){p.tank=Math.max(p.tank,.5);p.spent=false;run.nogun=!(s.again>2);run.rk=0;const e=foe('buggy',300,50);if(!e.alive)return true;if(!s.h){s.h=1;Coach.shout(T_('Slide all the way up','Hold W all the way'),{c:'#ffb03a',big:1.5,freeze:.9});tell='x'}
      if((s.t=(s.t||0)+dt)>1){if(p.b>.6){word('Smash it!',{c:'#ff8a5a',big:0});Coach.hand(null)}else if(!Coach.rescue(dt))word(T_('Slide all the way up','Hold W all the way'),{c:'#ffb03a',big:0});else tell=''}if(!Coach.helping)Coach.hand(p.b>.6?null:'top');return false}},
    {see:['hull','scrap','shots','boost','storm'],go(dt){if(!s.h){s.h=1;G.homeward=true;run.nogun=false;G.goal={x:HAVEN.x,z:HAVEN.z,c:GOOD};Coach.hand(null);Coach.shout('Storm! Get home!',{c:WARN,big:2,life:4,freeze:1.3});Sound.play.thunder();U.uFlash.value=1.1;p.shake=.5}
      if((s.t=(s.t||0)+dt)>4)Coach.rescue(dt);return far(HAVEN)<HAVEN.r+10||Math.hypot(p.x+8,p.z+50)<62}},
  ];
  const GOODJOB=['Go!','Nice','Got it!','Wrecked!','Boom!','Smashed!','You made it!'];
  function start(){n=0;s={};won=0;tell='';startRun(false,true);run.teach=9;Coach.begin()}
  // before the rules run: nothing from a normal day may happen
  function pre(){const T=STEPS[n];G.time=n===6&&s.h?Math.max(7,33-(s.t||0)*.55):150;run.spawn=run.jobT=run.atk=1e6;run.wave=0;p.inv=1;G.homeward=n===6}
  // the world is standing still for the missile: has it been fired?
  function waiting(){if(!s.wait)return;if(p.rockets<s.n||rockets.some(r=>r.on)){s.wait=0;s.shot=2.6;tell='';Coach.at();Coach.halt(0);Coach.quiet()}}
  function step(dt){
    queue=[];G.radio=null;G.hint='';if(won>0){won-=dt;if(won<=0){if(++n>=STEPS.length){n=STEPS.length-1;return over()}s={};tell='';Coach.quiet()}return}
    if(STEPS[n].go(dt)){won=n===6?1.5:n?1:.5;Coach.hand(null);Coach.at();run.nogun=false;Coach.shout(GOODJOB[n],{c:GOOD,big:n===6?1.5:.6,freeze:n===6?1.4:0});Sound.play.ready();buzz(30)}
  }
  function quit(){save.taught=true;touches={};for(const k in keys)keys[k]=false;G.lesson=false;store()}
  // home: the first time, what you carried is yours and there is exactly one thing to spend it on
  function over(){const first=!save.taught;quit();if(first)save.bank+=Math.max(COST[0]+20,Math.round(G.scrap));store();Sound.play.win();Sound.setMode('menu');Town.open();if(first)Town.go('garage')}
  function skip(){const first=!save.taught;quit();if(first)save.bank+=COST[0]+20;store();Sound.setMode('menu');Town.open()}
  return{start,pre,step,skip,waiting,points:()=>n>1,sees:k=>STEPS[n].see.includes(k),STEPS,get n(){return n}};
})();
