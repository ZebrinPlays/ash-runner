// First meetings. The first time something new turns up the world stops, the camera turns to it, and one big card says what it is, what to do,
// and what its mark on the compass looks like. Until then it is not on the compass at all; afterwards it shows only when close.
const Meet=(()=>{
  const INK='#2b1a17',PAPER='#f3e3bf',HAND='"Patrick Hand SC",sans-serif',far=o=>Math.hypot(o.x-p.x,o.z-p.z),TAU_=Math.PI*2;
  // ---- the marks: each one has its own outline, so colour is never the only difference. Drawn one unit in radius round the middle ----
  const pl=(g,a)=>{g.beginPath();for(let i=0;i<a.length;i+=2)g[i?'lineTo':'moveTo'](a[i],a[i+1]);g.closePath()},fs=g=>{g.fill();g.stroke()},dot=(g,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,TAU_)};
  const ICON={
    goal(g){pl(g,[-1,-1,1,-1,1,.25,0,1.2,-1,.25]);fs(g)},
    home(g){pl(g,[0,-1.1,1.15,0,.8,0,.8,.95,-.8,.95,-.8,0,-1.15,0]);fs(g);g.fillStyle=INK;g.fillRect(-.24,.25,.48,.7)},
    ore(g){pl(g,[-.55,-.9,.55,-.9,1.05,-.25,0,1.1,-1.05,-.25]);fs(g);g.lineWidth=.13;g.beginPath();g.moveTo(-1.05,-.25);g.lineTo(1.05,-.25);g.moveTo(-.4,-.25);g.lineTo(0,1);g.lineTo(.4,-.25);g.stroke()},
    fort(g){for(const s of[-1,1]){g.beginPath();g.moveTo(s*.5,1);g.quadraticCurveTo(s*.72,-.3,s*.06,-1.05);g.quadraticCurveTo(s*1.35,-.7,s*1.05,1);g.closePath();fs(g)}g.beginPath();g.ellipse(0,.42,.34,.5,0,0,6.3);fs(g)},
    patrol(g){g.beginPath();g.moveTo(-1.25,0);g.quadraticCurveTo(0,-1.45,1.25,0);g.quadraticCurveTo(0,1.45,-1.25,0);g.closePath();fs(g);g.fillStyle=INK;dot(g,0,0,.38);g.fill()},
    person(g){g.beginPath();g.moveTo(-.95,1);g.quadraticCurveTo(-.95,-.05,0,-.05);g.quadraticCurveTo(.95,-.05,.95,1);g.closePath();fs(g);dot(g,0,-.55,.5);fs(g)},
    photo(g){pl(g,[-1.1,-.55,-.5,-.55,-.3,-.95,.3,-.95,.5,-.55,1.1,-.55,1.1,.8,-1.1,.8]);fs(g);g.fillStyle=INK;dot(g,0,.1,.45);g.fill();g.fillStyle=PAPER;dot(g,0,.1,.2);g.fill()},
    keepsake(g){const a=[];for(let i=0;i<10;i++){const r=i%2?.5:1.15,t=i*Math.PI/5;a.push(Math.sin(t)*r,-Math.cos(t)*r)}pl(g,a);fs(g)},
    job(g){dot(g,0,0,1.02);fs(g);g.fillStyle=INK;g.fillRect(-.16,-.66,.32,.78);dot(g,0,.5,.2);g.fill()},
    outpost(g){pl(g,[0,-1,1.15,.9,-1.15,.9]);fs(g);g.fillStyle=INK;pl(g,[0,-.1,.42,.9,-.42,.9]);g.fill()},
    raider(g){pl(g,[0,-1.15,1.1,.85,0,.35,-1.1,.85]);fs(g)},
    tyre(g,c){g.fillStyle='#2f2724';dot(g,0,0,1);fs(g);g.fillStyle=c;dot(g,0,0,.45);fs(g);g.strokeStyle=c;g.lineWidth=.2;g.beginPath();g.moveTo(.5,-1);g.lineTo(.34,-.66);g.lineTo(.72,-.62);g.lineTo(.5,-.3);g.stroke()},
    hurt(g,c){g.fillStyle='#fff6e0';pl(g,[-1,-.85,1,-.85,1,.95,-1,.95]);fs(g);g.fillStyle=c;g.fillRect(-.2,-.55,.4,1.2);g.fillRect(-.6,-.15,1.2,.4)},
    storm(g){g.beginPath();g.arc(-.55,-.1,.5,Math.PI*.5,Math.PI*1.45);g.arc(.05,-.45,.55,Math.PI*1.1,Math.PI*1.9);g.arc(.65,-.1,.5,Math.PI*1.5,Math.PI*.5);g.closePath();fs(g);g.fillStyle='#ffd84a';pl(g,[.1,.25,-.4,.85,-.05,.85,-.25,1.3,.4,.65,.05,.65,.35,.25]);fs(g)},
    land(g){pl(g,[0,-1.05,1.15,.9,-1.15,.9]);fs(g);g.fillStyle=INK;g.fillRect(-.14,-.4,.28,.75);dot(g,0,.62,.16);g.fill()},
  };
  function icon(g,k,x,y,r,c){const f=typeof k==='function'?k:ICON[k]||ICON.job;g.save();g.translate(x,y);g.scale(r,r);g.fillStyle=c||colour(k);g.strokeStyle=INK;g.lineWidth=.2;g.lineJoin='round';g.lineCap='round';f(g,c||colour(k));g.restore()}
  // ---- everything there is to meet ----
  // see: the thing itself if it is here right now {x,z,y: height of its middle, r: half its size, d: how far back its picture is taken from, e: the car}. used: an older save shows they know it already
  // on: how far off the compass shows it. fight: may come up in the middle of a fight. part: what to ring on the dash. gap: seconds since the last card
  const close=(l,a,b=0)=>{let n=null,nd=a;for(const q of l){const d=far(q);if(d<nd&&d>=b){nd=d;n=q}}return n},D=()=>Finds.D(),
    car=(e,o)=>e&&{x:e.x,z:e.z,y:(e.y||0)-terrain(e.x,e.z)+Math.min(2.4,e.K.r*.7),r:e.K.r*1.5,d:e.K.r*3.2+2,e,...o},
    hunts=e=>e.alive&&!e.guard&&!e.flee&&!e.K.still&&e.type!=='magpie'&&e.type!=='hauler',
    foe=(t,R=105)=>()=>{if(t&&!save.met.raider)return null;return car(close(G.foes.filter(e=>hunts(e)&&!(e.rise>0)&&(t?e.type===t:e.type!=='rig')),R))},
    kit=()=>typeof Kit!=='undefined',T_=(name,text,o)=>({name,text,...o}),RED='#ff4326',raid=(t,name,text)=>({name,text,icon:'raider',color:RED,fight:1,gap:9,see:foe(t),used:()=>save.kills>=60&&!!(save.seen||{})[t]});
  const DEF={
    raider:T_('Monsters','Keep them in front of you and your guns tear them up. Small ones burst if you run them over. Big ones: when it says Ram, drive into it.',{icon:'raider',color:RED,fight:1,gap:5,row:'Red arrows point at them',see:foe('',120),used:()=>save.kills>=10}),
    hurt:T_('Nearly wrecked',()=>kit()?'Get away, then stop for a few seconds to fix the car.':'Look for a white box with a red cross and drive over it.',{icon:'hurt',color:'#d5331c',fight:1,gap:3,part:'hull',see:()=>p.hull>0&&p.hull<p.maxHull*.33&&{}}),
    tyre:T_('Burst tyre',()=>kit()?'Stop for a few seconds and put on a spare.':'The car pulls to one side. Slow down and get it fixed.',{icon:'tyre',color:'#ffb23e',fight:1,gap:3,part:()=>Chase.on?'':'tyres',see:()=>{const i=p.tire.findIndex(t=>t<=0);if(i<0)return null;if(!Chase.on)return{};const f=i<2?1.55:-1.45,s=i%2?1:-1,a=Math.sin(p.h),b=Math.cos(p.h);return{x:p.x+a*f-b*s*1.05,z:p.z+b*f+a*s*1.05,y:p.y-terrain(p.x,p.z)+.45,r:.8,flat:1,stay:1}}}),
    storm:T_('Ash storm','Get home before this clock runs out.',{icon:'storm',color:'#c98a5a',gap:3,part:'storm',see:()=>!G.free&&G.time<36&&G.time>6&&{},used:()=>save.day>4}),
    land:T_('Turn back','',{icon:'land',color:'#ffb23e',gap:3}),
    rig:T_('Titan','Stay close to it and keep shooting.',{icon:'raider',color:RED,fight:1,gap:5,see:foeRig,used:()=>save.rigs>0}),
    raider_mite:raid('mite','Mites','Tiny, and there are lots. Just drive through them.'),raider_leaper:raid('leaper','Pouncer','It jumps at you. Swerve when it leaves the ground.'),raider_mother:raid('mother','Broodmother','Kill it and its young spill out. Run them over.'),raider_worm:raid('worm','Burrower','Nothing hurts it underground. Shoot when it comes up.'),raider_wailer:raid('wailer','Wailer','Its scream heals every monster near it. Kill it first.'),
    raider_biker:raid('biker','Skitter','Weak, but they drop blisters that burst. Keep moving.'),raider_gunner:raid('gunner','Spitter','It spits acid. Swerve, and most of it will miss.'),
    raider_bomber:raid('bomber','Bloater','It runs up to you and bursts. Shoot it before it gets close to you.'),raider_flamer:raid('flamer','Burner','Its tail breathes fire. Do not drive right behind it.'),
    raider_brute:raid('brute','Brute','Shoot it from behind, then ram it. Missiles hurt it too.'),raider_plated:raid('plated','Shellback','Bullets bounce off its shell. Blow it off with a missile, or slam it from the side. Then ram it.'),
    raider_gyro:raid('gyro','Shrieker','It drops blisters that burst. Keep moving.'),raider_harpoon:raid('harpoon','Lasher','If its tongue hooks you, boost to tear free.'),
    job:T_('Side hunt',()=>({bounty:'A named monster is hunting you. Kill it for a big reward.',eggs:'Run over the eggs before they hatch.',slaughter:'Kill as many as it says before the clock runs out.',magpie:'Catch the gold one and kill it.'})[G.job&&G.job.kind]||'Something extra to kill, or ignore it.',{icon:'job',color:'#ffd84a',on:1e9,see:()=>{const j=G.job;return j&&(j.quiet?{}:j.kind==='eggs'?(far(j)<70?{x:j.x,z:j.z,y:1,r:2,d:7}:null):j.e&&j.e.alive?(j.e.rise>0?null:car(j.e)):{x:j.x,z:j.z,y:5,r:6,flat:1})},used:()=>save.st.jobs>0}),
    fort:T_('Nest','Burst the 4 sacs: shoot them or drive through them. Then the cage opens. Kill the Heart.',{icon:'fort',color:'#ff8a5c',on:500,see:()=>{const q=close(forts(),290,70);return q&&{x:q.x,z:q.z,y:9,r:38,d:88,up:26}},used:()=>save.forts.length>0}),
    patrol:T_('Pack','They have not seen you. Keep away, or hit them first.',{icon:'patrol',color:'#ffdf9a',on:360,see:()=>{const P=close(Patrols.list.filter(P=>P.mode==='calm'&&P.known&&P.cars.some(e=>e.alive)),300);return P&&car(P.lead&&P.lead.alive?P.lead:P.cars.find(e=>e.alive))},used:()=>((save.pt||{}).lost||0)>0}),
    ore:T_('Materials','Drive over them. You build new gear out of them.',{icon:'ore',color:'#ffa35a',on:250,see:()=>{const o=Biomes.found;return o&&o.alive&&far(o)<85?{x:o.x,z:o.z,y:.9,r:1.7,d:5.5}:null},used:()=>(save.mats||[]).some(n=>n>0)||(save.gear||[]).length>0}),
    photo:T_('Photo spot','Drive past the camera. Every picture pays.',{icon:'photo',color:'#ff9ad0',on:450,see:()=>{const o=close(Finds.VIEWS.filter(o=>o.ok&&!D().p.includes(o.i)),260,34);return o&&{x:o.x,z:o.z,y:1.5,r:2.6,d:7}},used:()=>D().p.length>0}),
    keepsake:T_('Keepsake','Drive through it. Find all 8 of a set for a prize.',{icon:'keepsake',color:'#ffe36a',on:150,see:()=>{const o=close(lost(),75);return o&&{x:o.x,z:o.z,y:1.4,r:1.6,d:5}},used:()=>D().k.length>0}),
    outpost:T_('Outpost','Drive past and your scrap is banked. It is as safe as home.',{icon:'outpost',color:'#8fe07a',on:500,see:()=>{const q=close(Regions.posts(),260,36);return q&&{x:q.x,z:q.z,y:2.5,r:9,d:20,up:6}}}),
  };
  function foeRig(){return car(close(G.foes.filter(e=>e.alive&&e.type==='rig'),210),{d:24,up:5})}
  const ORDER=Object.keys(DEF),colour=k=>({goal:'#6fe3f2',home:'#9be886'})[k]||(DEF[k]?DEF[k].color:'#ffd84a');
  const forts=()=>FORTS.filter(q=>!save.forts.includes(q.n)),lost=()=>Finds.THINGS.filter(o=>o.ok&&!D().k.includes(o.i));
  // lands you have no gear for each get their own card
  const LAND=[null,['Too hot for this car. Turn back and build a cooling rig.','#ffe0a0'],['Sharp stone is tearing the car. Turn back and build rock skirts.','#ff8a5a'],['The ground burns the car. Turn back and build heat plates.','#ff6a3a'],['The air is poison. Turn back and build an air filter.','#b4e07a']];
  const wrongLand=()=>{const l=run.land;return l>0&&run.harm>.2&&!save.met['land'+l]&&l};
  // ---- what has been met. Older saves start with whatever they have plainly used ----
  function ready(){
    if(save.met&&typeof save.met==='object'&&!Array.isArray(save.met))return save.met;const m=save.met={};
    for(const k of ORDER){let u=false;try{u=!!(DEF[k].used&&DEF[k].used())}catch(e){}if(u)m[k]=1}
    return m}
  // the cards say what the radio used to say about these, so the radio can leave it out
  function hush(){save.tipOre=1;save.st.fortSeen=1;(save.pt=save.pt||{}).spot=9;const d=D();d.t={...d.t,k:1,p:1,f:1};save.seen=save.seen||{};for(const k of ORDER)if(k.startsWith('raider_'))save.seen[k.slice(7)]=1;if(!save.met.raider)run.met=true}
  const knows=k=>!!ready()[k];
  // ---- when ----
  let open=null,was=null,since=0,tick=0,wait=[],ready_=0,shift=0,side=1,lit=[];
  const fighting=()=>run.fight||run.wave>0||G.foes.some(e=>hunts(e)&&far(e)<130);
  const coach=()=>{if(typeof Coach==='undefined')return false;if(Coach.busy!==undefined)return typeof Coach.busy==='function'?Coach.busy():Coach.busy;const q=document.getElementById('shout'),c=document.getElementById('coach');return Coach.helping||!!(q&&q.textContent&&c&&!c.hidden)};
  const can=d=>G.mode==='run'&&!G.lesson&&!p.dead&&p.air<=0&&!G.hook&&!open&&since>(d.gap||(newbie()?24:13))&&(d.fight||!fighting())&&!coach();
  // for the rest of the game: show a card once for this key. False if it has been seen, or cannot come up yet (then it waits for the first good moment)
  function card(q){
    if(!q||!q.k||G.lesson||G.mode!=='run'&&!(open&&open.k!==q.k)||knows(q.k))return false;const d={...DEF[q.k],...q};if(d.fight===undefined)d.fight=q.urgent;
    if(can(d)){show_(q.k,d,d.see?d.see()||{}:{});return true}if(!wait.some(w=>w.k===q.k))wait.push({k:q.k,d,t:G.t});return false}
  // called at the end of every step of the world
  function step(dt){
    if(G.lesson||open||G.mode!=='run')return;if(run!==was){was=run;since=-4;wait=[];ready();hush()}since+=dt;if((tick-=dt)>0)return;tick=.2;look_();if(p.dead)return;
    wait=wait.filter(w=>!save.met[w.k]&&G.t-w.t<25);for(const w of wait)if(can(w.d)){wait=wait.filter(o=>o!==w);return show_(w.k,w.d,w.d.see?w.d.see()||{}:{})}
    const l=wrongLand();if(l){const d={...DEF.land,name:LANDS[l].replace('The ',''),text:LAND[l][0],color:LAND[l][1]};if(can(d))return show_('land'+l,d,{})}
    for(const k of ORDER){if(save.met[k]||k==='land')continue;const t=DEF[k].see();if(t&&can(DEF[k]))return show_(k,DEF[k],t)}}
  // ---- what the compass shows besides where you are going: the nearest of each kind you have met, close by ----
  function look_(){
    lit.length=0;const g=G.goal,lens=Craft.has('lens'),add=(k,o,R=DEF[k].on,c=DEF[k].color)=>{if(!o||!save.met[k])return;const d=far(o);if(d>R||g&&Math.hypot(o.x-g.x,o.z-g.z)<40)return;lit.push({k,o,c,R})};
    if(G.lesson)return;add('fort',close(forts(),500));add('outpost',close(Regions.posts(),500));for(const[o]of Finds.marks())if(o.kind==='p')add('photo',o);
    add('keepsake',close(lost(),lens?430:150),lens?430:150);const ore=Biomes.found;if(ore&&ore.alive)add('ore',ore,250,Biomes.COL[+ore.type[3]]);add('patrol',close(Patrols.marks(),lens?700:360),lens?700:360);
    lit.sort((a,b)=>far(b.o)-far(a.o));if(lit.length>4)lit.splice(0,lit.length-4);if(G.job&&!G.job.quiet)add('job',G.job)}
  // ---- a picture of the thing, taken on the spot ----
  const PW=300,PH=230;
  function shot(t,cv){
    const e=t.e,c=camera,y0=terrain(t.x,t.z),to=Math.atan2(p.x-t.x,p.z-t.z);let b=null,bs=-1e9;
    for(const a of e?[e.h+.7,e.h-.7,e.h+.2,to]:[to,to+.5,to-.5,to+1.1,to-1.1,to+2,to-2,to+Math.PI]){const x=t.x+Math.sin(a)*t.d,z=t.z+Math.cos(a)*t.d,h=terrain(x,z)-y0,s=-Math.abs(h)-(free(x,z,.5)?0:t.d>40?4:30);if(s>bs+.5){bs=s;b=[x,z,Math.max(h+1.1,(t.up||t.y+t.d*.16))]}}
    const hide=scene.children.filter(m=>m.geometry===beamGeo),vis=hide.map(m=>m.visible),hem=hemi.intensity,guns=hood.visible;
    try{for(const m of hide)m.visible=false;hood.visible=false;if(mood.lamp>.5||storm>.3)hemi.intensity*=2.6;else hemi.intensity*=1.15;
      c.clearViewOffset();c.fov=40;c.aspect=PW/PH;c.updateProjectionMatrix();c.position.set(b[0],y0+b[2],b[1]);c.lookAt(t.x,y0+t.y,t.z);c.updateMatrixWorld();sky.position.copy(c.position);fill(c,1,true);renderer.shadowMap.needsUpdate=true;PU.uPx.value=PH/2/Math.tan(.349)*renderer.getPixelRatio();
      renderer.setViewport(0,0,PW,PH);renderer.clear();renderer.render(scene,c);const k=renderer.getPixelRatio(),s=renderer.domElement,g=cv.getContext('2d');g.drawImage(s,0,s.height-PH*k,PW*k,PH*k,0,0,cv.width,cv.height)}catch(q){return false}
    finally{hide.forEach((m,i)=>m.visible=vis[i]);hemi.intensity=hem;hood.visible=guns;dirty=true}return true}
  // ---- the card ----
  const css=document.createElement('style');css.textContent=`
#newthing{padding:0;z-index:9}#newthing .ring{border:5px solid #ffd84a;border-radius:50%;transition:none;box-shadow:0 0 0 3px #1d1210,0 0 0 200vmax #1209066b;animation:none}#newthing .ring.sq{border-radius:14px}#newthing::before{content:"";position:absolute;inset:0;background:#1209066b}#newthing.lit::before{display:none}
#newthing .card{position:absolute;top:50%;right:calc(max(14px,var(--ir))/var(--k));width:min(54cqw/var(--k),452px);max-width:none;min-width:0;max-height:none;overflow:visible;transform:translateY(-50%);padding:12px 16px 16px;gap:10px;animation:meetin .3s cubic-bezier(.2,1.5,.4,1)}#newthing.left .card{right:auto;left:calc(max(14px,var(--il))/var(--k))}@keyframes meetin{0%{transform:translateY(-50%) scale(.6) rotate(-3deg);opacity:0}}
#newthing h2{font-size:58px;line-height:.9;color:#a93620;text-align:center;white-space:nowrap}#newthing .duo{display:flex;gap:14px;align-items:center}#newthing .pic{position:static;flex:none;width:176px;height:135px;border:3px solid var(--ink);border-radius:9px 12px 8px 13px;background:#5a3a2a;transform:rotate(-1.5deg)}#newthing p{font-size:25px;line-height:1.08;flex:1}
#newthing .row{display:flex;align-items:center;gap:12px;font-size:21px;line-height:1}#newthing .row canvas{position:static;flex:none;width:176px;height:42px}#newthing .row span{flex:1}
#newthing .main{position:relative;overflow:hidden;font-size:31px;min-height:58px;width:100%;transition:filter .2s}#newthing .main.wait{filter:saturate(.25) brightness(.8)}#newthing .main i{position:absolute;left:0;top:0;bottom:0;width:100%;background:#fff3d63d;transform-origin:0 50%;animation:meetgo .8s linear both}@keyframes meetgo{0%{transform:scaleX(0)}100%{transform:scaleX(1)}}#newthing .main b{position:relative;font-weight:400}#newthing .main:not(.wait) i{display:none}#newthing.nudge .main:not(.wait){animation:nudge .35s}@keyframes nudge{30%{transform:scale(1.07)}60%{transform:scale(.98)}}
#seen .card{width:min(78%,600px);max-width:600px;overflow:hidden}#seenRows{min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;display:grid;grid-template-columns:1fr 1fr;gap:2px 14px;border-top:2px solid var(--ink)}#seenRows div{display:flex;gap:10px;align-items:center;padding:5px 0;border-bottom:1px dashed #8f563688}#seenRows canvas{position:static;flex:none;width:38px;height:38px}#seenRows b{display:block;font-weight:400;font-size:20px;line-height:1;color:#a93620}#seenRows span{display:block;font-size:16px;line-height:1.05}#seenRows p{grid-column:1/3;padding:14px 0}#seen .acts{flex:none}`;document.head.append(css);
  const el=document.createElement('section');el.id='newthing';el.className='screen';el.hidden=true;el.innerHTML='<div class="ring" hidden></div><div class="card" role="dialog" aria-live="assertive"><h2></h2><div class="duo"><canvas class="pic" width="528" height="405"></canvas><p></p></div><div class="row"><canvas width="528" height="126"></canvas><span></span></div><button class="main"><i></i><b></b></button></div>';
  const book_=document.createElement('section');book_.id='seen';book_.className='screen panel';book_.hidden=true;book_.innerHTML='<div class="card"><h2>What you have met</h2><div id="seenRows"></div><div class="acts"><button class="main">Back</button><button class="text">Explain the dash</button></div></div>';
  document.getElementById('wrap').append(el,book_);const q_=s=>el.querySelector(s),ring=q_('.ring'),btn=q_('.main'),box=q_('.card');
  const strip=(cv,k,c)=>{const g=cv.getContext('2d'),w=cv.width,h=cv.height;g.clearRect(0,0,w,h);g.fillStyle=PAPER;g.strokeStyle=INK;g.lineWidth=8;g.beginPath();g.rect(5,7,w-10,h-14);g.fill();g.stroke();g.fillStyle='rgba(106,74,58,.5)';for(let i=1;i<16;i++)if(Math.abs(i-8)>2)g.fillRect(i*w/16-2,h-32,4,20);g.fillStyle='#6a4a3a';g.font='54px '+HAND;g.textAlign='center';g.fillText('N',w*.16,h/2+19);g.fillText('E',w*.84,h/2+19);icon(g,k,w/2,h/2,43,c)};
  function show_(k,d,t){
    const more=['job','photo','keepsake','fort','ore'].includes(k)&&!G.free,first=more&&!save.met.extra,txt=typeof d.text==='function'?d.text():d.text,extra=first?'This is only extra. Stay out too long and the ash storm gets you.':more&&newbie()?'Only extra. Do it if you have time before the storm.':'';if(first)save.met.extra=1;open={k,d,t,part:typeof d.part==='function'?d.part():d.part,at:performance.now()};G.mode='pause';drop_();
    Sound.drive({speed:0,throttle:0,boost:0,slip:0,storm:0,on:false});Sound.play.ready();buzz(40);
    q_('h2').textContent=d.name||k;q_('p').textContent=txt||'';btn.querySelector('b').textContent=d.verb||'Got it';const pic=q_('.pic'),ok=t.x!==undefined&&t.d&&!t.flat&&shot(t,pic);
    if(!ok){const g=pic.getContext('2d'),q=g.createRadialGradient(264,190,20,264,200,330);q.addColorStop(0,'#c9764a');q.addColorStop(1,'#4a2a22');g.fillStyle=q;g.fillRect(0,0,528,405);icon(g,d.icon||k,264,200,118,d.color)}
    const on=DEF[k]&&DEF[k].on||d.near,row=extra||d.row||(on?'On your compass'+(on<1e8?' when you are near':''):'');q_('.row').hidden=!row;if(row){q_('.row span').textContent=row;const cv=q_('.row canvas');if(on)strip(cv,d.icon||k,d.color);else{const g=cv.getContext('2d');g.clearRect(0,0,528,126);[[264,0],[130,-1.1],[398,1.1]].forEach(([x,a])=>{g.save();g.translate(x,63);g.rotate(a);icon(g,d.icon||k,0,0,44,d.color);g.restore()})}}
    el.classList.remove('nudge');btn.classList.add('wait');const i=btn.querySelector('i');i.style.animation='none';void i.offsetWidth;i.style.animation='';
    // the card goes on the side the thing is not
    const r=open.part&&typeof Spot!=='undefined'&&Spot.rect(open.part);let x=r?r.x+r.w/2:0;if(!r&&t.x!==undefined&&!Chase.on){camera.updateMatrixWorld();const s=seat(t);x=s?s.x:0}side=x>Cockpit.L.W/2?-1:1;el.classList.toggle('left',side<0);
    show('newthing');const h=q_('h2');h.style.fontSize='';const w=h.clientWidth;if(h.scrollWidth>w)h.style.fontSize=Math.floor(58*w/h.scrollWidth)+'px'}
  // nothing stays pressed: fingers and keys that are still down have to be put down again
  function drop_(){touches={};for(const k in keys)keys[k]=false;if(typeof Pad!=='undefined')for(const f of['clear','release','reset'])if(typeof Pad[f]==='function'){Pad[f]();break}}
  function done(){
    if(!open||performance.now()-open.at<800)return false;ready()[open.k]=1;if(open.k.startsWith('land'))save.met.land=1;open=null;since=0;store();drop_();G.mode='run';show(null);last=0;Sound.resume();Sound.play.click();look_();
    p.inv=Math.max(p.inv,1);run.spawn=Math.max(run.spawn,3);if(typeof Coach!=='undefined'&&Coach.halt)Coach.halt(.4);return true}// the camera swings back before the world moves again
  btn.onpointerdown=e=>{e.preventDefault();e.stopPropagation();Sound.init();done()};btn.onclick=e=>{if(e.detail===0)done()};
  for(const n of['touchstart','touchend'])el.addEventListener(n,e=>{if(e.cancelable)e.preventDefault()},{passive:false});
  el.onpointerdown=e=>{e.preventDefault();el.classList.remove('nudge');void btn.offsetWidth;el.classList.add('nudge')};
  // keys: a fresh press of Enter, Space or Escape. Anything held down from driving does nothing
  addEventListener('keydown',e=>{if(!open)return;e.stopImmediatePropagation();e.preventDefault();if(!e.repeat&&(e.key==='Enter'||e.key===' '||e.key==='Escape'))done()},true);
  // where the thing is on screen right now, or null. project() needs the camera as it was last drawn
  function seat(t){const s=project(t.x,terrain(t.x,t.z)+t.y,t.z);return s.behind||s.x<0||s.x>Cockpit.L.W||s.y<0||s.y>(Chase.on?Cockpit.L.H:Cockpit.L.dashY)?null:s}
  // every frame drawn: slide the view clear of the card and keep the ring on the thing
  function frame(dt){
    if(open&&G.mode!=='pause'){open=null;el.hidden=true}const to=open&&Chase.on?-side*.24:0;shift+=(to-shift)*Math.min(1,(open?9:14)*dt);if(Math.abs(shift)<.001)shift=0;if(!open)return;
    if(btn.classList.contains('wait')&&performance.now()-open.at>=800)btn.classList.remove('wait');
    const t=open.t,L=Cockpit.L;let b=null,sq=false;if(open.part&&typeof Spot!=='undefined'){const r=Spot.rect(open.part);if(r){const m=7;b=[r.x-m,r.y-m,r.w+m*2,r.h+m*2];sq=!r.round}}
    else if(t.x!==undefined){const s=seat(t);if(s){const q=Math.hypot(t.x-camera.position.x,t.z-camera.position.z),r=clamp(t.r*L.f/q*1.15,30,L.H*.34);b=[s.x-r,s.y-r,r*2,r*2]}}
    if(b){const c=box.getBoundingClientRect(),w=el.getBoundingClientRect(),x0=c.left-w.left,x1=c.right-w.left,y0=c.top-w.top,y1=c.bottom-w.top,ov=Math.max(0,Math.min(x1,b[0]+b[2])-Math.max(x0,b[0]))*Math.max(0,Math.min(y1,b[1]+b[3])-Math.max(y0,b[1]));if(ov>b[2]*b[3]*.3)b=null}
    const on=!!b;ring.hidden=!on;el.classList.toggle('lit',on);if(on){ring.classList.toggle('sq',sq);const k=1+.05*Math.sin(performance.now()/130),s=ring.style,w=b[2]*k,h=b[3]*k;s.left=b[0]+(b[2]-w)/2+'px';s.top=b[1]+(b[3]-h)/2+'px';s.width=w+'px';s.height=h+'px'}}
  // the camera behind the car turns to face it
  const look=want=>open&&open.t.x!==undefined&&!open.t.stay?Math.atan2(open.t.x-p.x,open.t.z-p.z):want;
  // ---- the pages in the pause menu ----
  function book(){
    const m=ready(),rows=document.getElementById('seenRows');rows.innerHTML='';const l=[];for(const k of ORDER)if(k!=='land'&&m[k])l.push([DEF[k],DEF[k].name,DEF[k].text]);for(let i=1;i<5;i++)if(m['land'+i])l.push([{icon:'land',color:LAND[i][1]},LANDS[i],LAND[i][0]]);
    for(const[d,n,t]of l){const r=document.createElement('div'),c=document.createElement('canvas'),s=document.createElement('span'),b=document.createElement('b');c.width=c.height=114;icon(c.getContext('2d'),d.icon,57,57,42,d.color);b.textContent=n;s.append(b,(d.icon==='job'?'Extra work that turns up as you drive. Go to the yellow light, or ignore it.':typeof t==='function'?t():t));r.append(c,s);rows.append(r)}
    if(!l.length)rows.innerHTML='<p>Nothing yet. Things you come across get a page here.</p>';show('seen')}
  book_.querySelector('.main').onclick=()=>{Sound.play.click();show('paused')};book_.querySelector('.text').onclick=()=>{Sound.play.click();Tour.open(Tour.ALL,()=>show('paused'))};
  // the dash guide talks about the compass as it is now
  if(typeof Tour!=='undefined'&&Tour.TEXT){Tour.TEXT.comp=['Compass','The big mark is where to go. Get it in the middle and drive. The number below is how far. Things you have met show up here when you are close.'];
    Tour.TEXT.scope=['Radar','You are the arrow in the middle, and up is straight ahead. Red dots are monsters after you, even behind.',[['#6fe3f2','Where to go'],['#9be886','Home'],['#ff4a2c','Monsters']]]}
  return{card,knows,step,frame,look,icon,colour,book,done,DEF,ICON,ready,hunts,get open(){return!!open},get at(){return open&&open.k},get marks(){return lit},get shift(){return shift}};
})();
