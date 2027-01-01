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
  el.onclick=e=>{if(e.target!==el)return;let b=-1,bs=1e9;list.forEach((k,n)=>{const r=Spot.rect(k);if(r&&e.clientX>r.x-6&&e.clientX<r.x+r.w+6&&e.clientY>r.y-6&&e.clientY<r.y+r.h+6&&r.w*r.h<bs){bs=r.w*r.h;b=n}});if(b>=0)go(b)};
  addEventListener('resize',()=>setTimeout(()=>{if(list.length)lay()},120));
  return{open,close,ALL,TEXT:T_,get at(){return list[i]}};
})();

// ---- the driving lesson: a quiet road, no storm, and one new thing at a time ----
const Lesson=(()=>{
  const el=document.getElementById('lesson'),q=s=>el.querySelector(s),ring=q('.ring'),slip=q('.slip'),thumb=q('.thumb');
  const touch=()=>navigator.maxTouchPoints>0;let n=0,s={},won=0,placed='';
  // a clear point on the road about d metres in front
  function ahead(d){const h=run.fh,v=Math.abs(Math.cos(h))>Math.abs(Math.sin(h)),k=Math.round((v?p.x:p.z)/S),g=Math.sign(v?Math.cos(h):Math.sin(h))||1,[x,z]=roadAt(v,k,(v?p.z:p.x)+g*d,0);
    if(Math.hypot(x-p.x,z-p.z)<d*1.5)return[x,z];for(let i=0;i<12;i++){const a=h+(i%2?-1:1)*i*.12,X=p.x+Math.sin(a)*d,Z=p.z+Math.cos(a)*d;if(free(X,Z,4))return[X,Z]}return[p.x+Math.sin(h)*d,p.z+Math.cos(h)*d]}
  function foe(type,hp){if(!s.e){s.e=spawnPack(type);if(s.e&&hp)s.e.hp=s.e.max=hp}}
  // title, text for touch, text for keyboard, part to ring, thumb, test. Each test returns true when it has been done
  const STEPS=[
    ['Go','Slide your right thumb up, anywhere on the right half. Higher is faster. Let go and you slow down.','Hold W or the up arrow. Let go and you slow down.','speed','up',()=>p.speed>14],
    ['Steer','Slide your left thumb left and right, anywhere on the left half. Try both ways.','Use A and D, or the left and right arrows. Try both ways.','wheel','side',dt=>{if(p.speed>5){s.l=(s.l||0)+(p.steer<-.3?dt:0);s.r=(s.r||0)+(p.steer>.3?dt:0)}return s.l>.35&&s.r>.35}],
    ['Brake','Slide your right thumb all the way down to stop.','Hold S or the down arrow to stop.','speed','down',()=>p.speed<1.5],
    ['Reverse','Hold the red Reverse button to back up. It gets you out of any mess.','Keep holding S or the down arrow to back up.','rev','hold',dt=>{if(p.vx*Math.sin(p.h)+p.vz*Math.cos(p.h)<-2)s.t=(s.t||0)+dt;return s.t>.8}],
    ['Boost','Slide your right thumb up into the red. Steer with your left as you go. The tank empties as you boost, and fills again when you ease off.','Hold W until the arrow is in the red. The tank empties as you boost, and fills again when you ease off.','boost','up',dt=>{if(p.b>.6)s.t=(s.t||0)+dt;return s.t>1.6}],
    ['Find the cache','The blue mark on the compass is a cache. Turn until it is in the middle, then drive right through the blue light.','','comp','',()=>{if(!s.c){const[x,z]=ahead(260);s.c=1;G.caches=[{x,z,got:false,place:'Lesson'}];setCache(0,G.caches[0])}return G.got>0}],
    ['Raider!','Your guns aim and fire by themselves. Just keep the raider in front of you.','','','',()=>{if(s.e&&!s.e.alive)return true;foe('buggy')}],
    ['Missile','This one is plated and bullets bounce off. Tap the screen to fire a missile. The ring turns red when one is ready.','This one is plated and bullets bounce off. Press space to fire a missile. The ring turns red when one is ready.','shots','tap',dt=>{if(s.e&&!s.e.alive)return true;run.nogun=true;foe('plated',60);p.rockets=Math.max(p.rockets,2);run.rk=Math.min(1,run.rk+dt*.5)}],
    ['Smash','Boost straight into the back of a raider. At full boost you go right through, and win some boost back.','','boost','up',()=>{if(s.e&&!s.e.alive){if(run.rams)return true;s.e=null}run.nogun=true;p.tank=Math.max(p.tank,.5);run.rk=0;foe('buggy',400)}],
    ['Repair','That fight hurt. Drive over the white repair kits on the road to get your health back.','','hull','',()=>{run.nogun=false;if(!s.h){s.h=1;p.hull=p.maxHull*.45}const on=pickups.filter(k=>k.on&&k.fix===true);if(!on.some(k=>Math.hypot(k.position.x-p.x,k.position.z-p.z)<170&&(k.position.x-p.x)*Math.sin(run.fh)+(k.position.z-p.z)*Math.cos(run.fh)>-5)){for(const k of on)k.on=k.visible=false;const X=Math.sin(run.fh),Z=Math.cos(run.fh);for(const d of[85,100,115]){const x=p.x+X*d,z=p.z+Z*d;drop(...(free(x,z,2)?[x,z]:ahead(d)),true)}}return p.hull>p.maxHull*.6}],
  ];
  function start(){n=0;s={};won=0;placed='';startRun(false,true);run.teach=9;pageOn()}
  function pageOn(){const S_=STEPS[n];s={};won=0;q('h3').textContent=S_[0];q('p').textContent=!touch()&&S_[2]||hands(S_[1]);q('.dots').textContent=(n+1)+' of '+STEPS.length;slip.classList.remove('yes');thumb.className='thumb '+S_[4];thumb.hidden=!S_[4]||!touch();placed=''}
  function lay(){const L=Cockpit.L,k=[n,L.W,L.H,L.pad,L.st].join();if(k===placed)return;placed=k;const S_=STEPS[n];Spot.place(ring,S_[3]);const m=L.land?Math.max(L.pad,L.W*.05)+6:12,room=L.land?L.comp.x-L.comp.w*.56-m-8:330;slip.style.width=clamp(room,165,330)+'px';
    slip.style.left=m+'px';slip.style.top=(L.land?Math.max(L.st+6,L.H*.05+5):L.comp.y+L.comp.h+34*L.u)+'px';
    const t=S_[4],r=Spot.rect('rev'),at=t==='side'?[L.W*(OPT.swap?.7:.3),L.H*.74]:t==='tap'?[L.W*.62,L.dashY*.6]:t==='hold'?[r.x+r.w/2,r.y+r.h/2]:[L.W*(OPT.swap?.26:.74),L.H*.62];thumb.style.left=at[0]+'px';thumb.style.top=at[1]+'px'}
  // before the rules run: nothing from a normal day may happen
  function pre(){G.time=150;run.spawn=run.jobT=run.atk=1e6;run.wave=0;p.inv=1;G.homeward=false}
  function step(dt){
    lay();queue=[];G.radio=null;if(won>0){won-=dt;if(won<=0){if(++n>=STEPS.length)return over();pageOn()}return}
    if(STEPS[n][5](dt)){won=.9;slip.classList.add('yes');q('h3').textContent=['Good','That is it','Nice','Got it'][n%4];thumb.hidden=ring.hidden=true;Sound.play.ready();buzz(30)}
  }
  function over(){save.taught=true;store();touches={};for(const k in keys)keys[k]=false;G.mode='pause';Sound.drive({speed:0,throttle:0,boost:0,slip:0,storm:0,on:false});n=STEPS.length-1;for(const k of pickups)k.on=k.visible=false;
    Tour.open(['storm','scrap','caches','scope','tyres','pause'],()=>show('learned'))}
  function skip(){save.taught=true;store();G.lesson=false;leave()}
  // on to the real thing
  function leave(){G.lesson=false;Sound.setMode('menu');if(save.day>1||save.bank)Town.open();else Town.go('board')}
  q('button').onclick=()=>{Sound.play.click();skip()};
  return{start,pre,step,skip,leave,STEPS,get n(){return n}};
})();
