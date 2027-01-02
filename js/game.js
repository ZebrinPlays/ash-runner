// Game rules, driving, monsters, camera, input, menus.
const renderer=new T.WebGLRenderer({canvas:document.getElementById('gl'),antialias:true,powerPreference:'high-performance'});
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
const camera=new T.PerspectiveCamera(60,1,.3,1150);camera.rotation.order='YXZ';
let quality=2,avg=16,driveAvg=16.67;try{const q=+localStorage.getItem('ash.q');if(q>=1&&q<=2)quality=Math.min(2,q+.25)}catch(e){}// start near what this phone settled on last time

// ---- save ----
const UP={
  engine:{name:'Engine',d:'Higher top speed and pull'},
  armor:{name:'Armour',d:'More hull, harder rams'},
  cooling:{name:'Boost',d:'Bigger tank, quicker refill'},
  guns:{name:'Weapons',d:'Harder guns, more missiles'},
  tires:{name:'Tyres',d:'Grip, and harder to burst'},
},COST=[200,500,1150,2400,4400];
const fresh=()=>({day:1,bank:0,best:0,won:false,up:{engine:0,armor:0,cooling:0,guns:0,tires:0},kills:0,taught:false,found:[],tiles:[],forts:[],crew:[],badges:[],rigs:0,paint:'rust',kit:{fix:1,spare:1},st:{jobs:0,race:0,bounty:0,convoy:0,rig:0,air:0,drift:0,km:0,clean:0,ram:0},tut:1});
let save=fresh();
try{const s=JSON.parse(localStorage.getItem('ash.save'));if(s&&s.up)save={...save,...s,kit:s.kit||null,tut:s.tut??(s.taught||s.day>1||s.bank>0?0:1),rigs:s.rigs??Math.floor((s.day-1)/5),up:{...save.up,...s.up},st:{...save.st,...s.st}}}catch(e){}
// ---- settings: kept apart from the save, so a new game does not reset them ----
const DEFAULTS={view:'seat',coast:1,auto:1,gore:1,pad:'on',see:30,size:100,vol:100,sfx:100,mus:75,turn:100,push:100,swap:0,buzz:1,shake:1,flash:1,pic:'auto',light:'auto',rush:1,arrow:'off',hard:1,radio:1},OPT={...DEFAULTS};
try{const o=JSON.parse(localStorage.getItem('ash.opt'))||{};if(o.arrow==='auto')delete o.arrow;
  // settings saved before there were sliders
  if(o.mus===undefined&&o.music!==undefined)o.mus=[0,50,75,100][o.music];if(o.turn===undefined&&o.steer)o.turn=Math.round(o.steer*20)*5;if(o.vol===undefined&&localStorage.getItem('ash.mute')==='1')o.vol=0;
  for(const k in DEFAULTS)if(typeof o[k]===typeof DEFAULTS[k])OPT[k]=o[k];if(!o.cab)OPT.view='seat'}catch(e){}OPT.cab=1;
const HARD=[{n:'Easy',hurt:.6,pay:1},{n:'Normal',hurt:1,pay:1},{n:'Hard',hurt:1.45,pay:1.25}],buzz=ms=>{if(OPT.buzz&&navigator.vibrate)navigator.vibrate(ms)};
const store=()=>{try{localStorage.setItem('ash.save',JSON.stringify(save))}catch(e){}};

// ---- state ----
let seat_=false,side_=false;
const G={mode:'title',cabin:false,moving:false,t:0,foes:[],caches:[],marks:[],radio:null,lock:null,scrap:0,got:0,time:99,combo:0,comboT:0,homeward:false,hint:'',L:1,p:{x:0,z:0,y:0,h:0,speed:0,steer:0,lever:0,tank:1,spent:false,b:0,shake:0,hull:100,maxHull:100,rockets:6,maxRockets:6,tire:[1,1,1,1]}};
const p=G.p,keys={};let touches={},storm=0,run={},queue=[],slow=1;
// The radio says one short thing at a time, whole, for long enough to read. Only things you need to act on or chose to do.
// urgent ones cut in, and whatever they interrupted comes back afterwards. Anything that has waited too long is dropped.
const AMBER='#ffc266',WARN='#ff8a5a',GOOD='#9be886',CYAN='#6fe3f2';
function say(t,c=AMBER,urgent=false){
  if(G.lesson||!urgent&&newbie()&&save.day<3||G.radio&&G.radio.t===t||queue.some(q=>q.t===t))return;const m={t,c,urgent,max:Math.max(3,1.7+t.length*.085)*OPT.radio,born:G.t};m.life=m.max;
  if(urgent){const o=G.radio;if(o&&!o.urgent&&o.life>o.max*.35){o.life=o.max;queue.unshift(o)}G.radio=null;queue.unshift(m)}else queue.push(m);
  if(queue.length>3)queue.length=3}
function stepRadio(dt){
  if(G.radio){G.radio.life-=dt;if(G.radio.life<=0){G.radio=null;G.quiet=.35}}else if((G.quiet=(G.quiet||0)-dt)<=0){while(queue.length&&!queue[0].urgent&&G.t-queue[0].born>14)queue.shift();
    if(queue.length){G.radio=queue.shift();Sound.play.squelch();run.log=[G.radio,...(run.log||[]).filter(q=>q.t!==G.radio.t)].slice(0,4)}}}
// what the radio shows when nobody is talking: the one thing to do next
function goalText(){
  if(G.lesson)return['',''];const q=Quests.fort;if(q.q&&q.said&&q.foes.length){const n=q.foes.filter(e=>e.alive).length;return['Nest',n>1?n-1+(n===2?' sac':' sacs')+' left':'Kill the Heart',WARN]}
  if(G.homeward)return['Go home','Follow the green mark',GOOD];{const q=Regions.text();if(q)return q}if(G.free)return['Free roam',G.got+(G.got===1?' cache found':' caches found')];
  return Missions.goal()}
const pick=a=>a[Math.random()*a.length|0];
function award(n,label){G.combo=G.comboT>0?Math.min(9,G.combo+1):1;G.comboT=4;n=Math.round(n*.45*(1+(G.combo-1)*.15));G.scrap+=n;run.style+=n}

// a clear spot inside a place
function spotIn(q,r){const t=needTile(q.x,q.z);for(let i=0;i<60;i++){const a=r()*6.28,d=q.r*(.25+r()*.6),x=q.x+Math.cos(a)*d,z=q.z+Math.sin(a)*d;if(free(x,z,7)&&roadDist(x,z)>9)return{x,z,place:q.name,n:q.n}}return{x:q.x+q.r,z:q.z,place:q.name,n:q.n}}
// free roam: five caches somewhere out there, a new one for every one you take, no storm on your back
function wildCache(x,z,lo,hi){const c=PLACES.filter(q=>{const d=Math.hypot(q.x-x,q.z-z);return d>lo&&d<hi&&landAt(q.x,q.z)===landAt(x,z)&&!G.caches.some(o=>o.n===q.n&&!o.got)});return c.length?spotIn(pick(c),Math.random):null}
// what Haven has to say for itself, day by day
const TALE={2:'Morning. Three caches out there, same as ever. The well is down to mud, so bring back anything that holds water.',3:'I found a map under the old town hall. There is green country marked north of the salt. Real green. Do not tell the others yet.',4:'Told the others. They want to go, all of them. We will need parts for forty wagons. No pressure.',
  6:'With the Collector dead the toll road is open. The others have noticed. They have started hunting together, which is new.',7:'Fourteen wagons ready. The children painted yours on the wall. They got the wheels wrong.',8:'There is a second Titan, bigger than the first. We call it Leviathan. It sleeps across the only pass north.',9:'Last run before we find out if you are as good as I have been telling everyone.',
  11:'Half the town left for the green this morning. The other half says somebody has to keep the light on. So here we are.',12:'First letter back from the green. It rains there on purpose, apparently.',13:'New things in from the east. They scream at night. Nobody is sleeping.',14:'You know they tell stories about you now? You are nine feet tall in most of them.',16:'Quiet night. I left the gate light on anyway.',17:'If you see a strongpoint with our flag on it, that was you. Good work.',18:'Something very large is digging its way up out there.',19:'Sleep well? Good. Tomorrow is the big one.'};
const BOSS=[['The Toll Collector','Titan on the roads. We call it the Toll Collector.'],['Leviathan','There it is. Leviathan. Get past that and the road north is ours.'],['Mother of Smoke','Mother of Smoke has come out of the Cinders. She does not travel alone.'],['The Last Word','We named it the Last Word. I would like you to have it instead.']];
// o: the job taken from the bounty board
const tale=()=>{const d=save.day;return d===6&&save.rigs<1?'The Collector still sits on the toll road. That job is on the board whenever you are ready.':d>10&&!save.won?(d%3?'':'Leviathan is still parked across the pass north. Nobody else is going to move it.'):TALE[d]||''};
function startRun(roam,lesson,o,from){
  Sound.init();roam=roam===true;lesson=lesson===true;const job=roam||lesson?null:o&&o.kind?o:Missions.chosen(),big=!!job&&job.kind==='rig',D=lesson?{caches:[],time:150,mood:MOODS[0]}:roam?{caches:[],time:Infinity,mood:pick(MOODS)}:{time:job.time,mood:MOODS[(save.day-1)%4]},u=save.up;Missions.clear();G.free=roam;G.lesson=lesson;
  setEmpty(lesson);restoreItems();G.goal=null;for(const e of G.foes)e.m.visible=false;G.foes=[];clearArms();for(const k of pickups){k.visible=false;k.on=false}
  Object.assign(p,{x:roadV(0,6),z:6,h:.12,vx:0,vz:0,vy:0,speed:0,steer:0,lever:0,tank:1,spent:false,b:0,shake:0,maxHull:100+u.armor*35,air:0,air0:false,slip:0,gun:0,recoil:0,w:0,loose:0,hop:0,slide:0,drift:false,back:0,jam:0,rev:0,pitch:0,roll:0,susp:0,suspV:0,dead:0,inv:0});
  if(roam&&from){Object.assign(p,{x:from.x,z:from.z,h:from.h});stream(p.x,p.z,true)}else from=null;
  if(lesson){const z=1500,x=roadV(0,z);Object.assign(p,{x,z,h:Math.atan2(roadV(0,z+12)-x,12)});stream(x,z,true)}
  p.y=terrain(p.x,p.z);p.hull=p.maxHull;touches={};fitOut();Object.assign(p,{rockets:p.maxRockets,tire:[1,1,1,1]});
  if(roam){G.caches=[];for(let i=0;i<5;i++){const c=wildCache(from?p.x:0,from?p.z:0,450,1500);if(c)G.caches.push(c)}}else G.caches=job?Missions.begin(job):[];
  for(const c of G.caches)c.got=false;
  Object.assign(G,{mode:'run',cabin:true,moving:true,scrap:0,got:0,time:D.time,combo:0,comboT:0,homeward:false,radio:null,lock:null,hint:''});queue=[];
  run={fh:0,rk:1,atk:3,wave:0,stag:0,slo:0,style:0,kills:0,seen:{},spawn:5,caches:0,total:D.time,D,driven:0,teach:save.taught?9:0,warned:false};storm=0;slow=1;
  cacheMeshes.forEach((m,i)=>{const c=G.caches[i];m.visible=!!c&&!c.boss&&!c.task;m.beam.visible=!!c&&!c.boss;if(c&&!c.boss){m.position.set(c.x,terrain(c.x,c.z),c.z);m.rotation.y=i;m.beam.position.copy(m.position);c.m=m}});
  Biomes.begin();G.L=danger(p.x,p.z);Quests.begin();Hits.clear();Chase.reset();Life.clear();setMood(D.mood);Weather.start(lesson?1:roam?1+Math.random()*9|0:save.day);hero.visible=false;hood.visible=true;buildGuns(u.guns);show(null);Sound.setMode('run');Sound.setTune(save.day);
  Patrols.begin();Finds.begin();Craft.begin();Kit.begin();Brawl.begin();Regions.begin();run.from=from;Missions.ready();if(big)spawnRig();else for(const c of G.caches)if(!c.task)if(Math.random()<Math.min(.9,danger(c.x,c.z)*.2-.1))spawn(kind({gyro:9}),c.x+rr2(25),c.z+rr2(25),true);
  if(lesson)return;Coach.begin();
  if(roam)say(from?'No storm out here. Drive past an outpost to bank scrap.':'No storm. Drive home to bank your scrap.');else say(Missions.opening(),big?WARN:AMBER);
  
}

// ---- monsters ----
const KIND={buggy:{hp:42,r:1.7,mass:.7,top:47,turn:2,pay:11},gunner:{hp:62,r:1.9,mass:1,top:44,turn:1.7,pay:18},brute:{hp:150,r:2.6,mass:2.6,top:40,turn:1.25,pay:48},
  biker:{hp:13,r:1,mass:.3,top:54,turn:2.7,pay:4},bomber:{hp:46,r:1.8,mass:.9,top:46,turn:1.8,pay:15},flamer:{hp:125,r:2.1,mass:1.5,top:43,turn:1.6,pay:30},plated:{hp:115,r:2.3,mass:2,top:42,turn:1.4,pay:40},rig:{hp:520,r:4,mass:40,top:19,turn:1,pay:450,solo:1,free:1,road:1,gun:[95,7,1.5,5.6,1]},
  harpoon:{hp:95,r:2.1,mass:1.5,top:45,turn:1.6,pay:34},gyro:{hp:36,r:1.7,mass:1,top:80,turn:2,pay:26,solo:1,fly:1},magpie:{hp:80,r:1.8,mass:.8,top:60,turn:2.3,pay:20,solo:1,free:1},
  hauler:{hp:300,r:3.4,mass:12,top:14,turn:1,pay:60,solo:1,free:1,road:1,body:{offs:[-3.8,0,3.8],rad:1.6,m:12,I:300}},
  mite:{hp:7,r:.8,mass:.2,top:55,turn:3,pay:2},leaper:{hp:34,r:1.5,mass:.6,top:48,turn:2.3,pay:13},mother:{hp:120,r:2.3,mass:2.1,top:41,turn:1.3,pay:38},worm:{hp:88,r:1.9,mass:1.9,top:46,turn:2,pay:36},wailer:{hp:60,r:1.4,mass:.9,top:45,turn:1.8,pay:32},
  turret:{hp:58,r:1.9,mass:40,top:0,turn:0,pay:22,solo:1,free:1,still:1,gun:[88,3,2.8,1.3,.62],body:{offs:[0],rad:1,m:40,I:1e4}},depot:{hp:150,r:3.2,mass:40,top:0,turn:0,pay:50,solo:1,free:1,still:1,blow:20,body:{offs:[0],rad:2.7,m:40,I:1e4}}};
KIND.gunner.gun=[62,4,2.3,2.2,1];KIND.bomber.blow=14;KIND.flamer.blow=9;
const poolCars={buggy:[],gunner:[],brute:[],biker:[],bomber:[],flamer:[],plated:[],rig:[],harpoon:[],mite:[],leaper:[],mother:[],worm:[],wailer:[],gyro:[],magpie:[],hauler:[],turret:[],depot:[]};
// [type, first day it shows up, how common, most in one pack]
const ROSTER=[['buggy',1,3,99],['mite',1,1.6,3],['leaper',2,2,4],['mother',3,1.2,1],['worm',4,1.3,2],['wailer',5,1.1,1],['biker',2,2.2,3],['gunner',2,2,3],['bomber',3,1.5,2],['flamer',4,1.4,2],['brute',4,1,2],['plated',5,1.2,2],['gyro',6,1.1,2],['harpoon',7,1.2,1]];
const INTRO={mite:'Mites. Just drive through them.',leaper:'Pouncer. It jumps. Swerve when it leaves the ground.',mother:'Broodmother. Kill it and the young spill out.',worm:'Burrower. Watch the moving dirt.',wailer:'Wailer. Its scream heals the others. Kill it first!',biker:'Skitters. Weak, but they drop acid blisters.',gunner:'Spitter. Keep weaving and it will miss.',bomber:'Bloater! Shoot it before it gets close.',flamer:'Burner. Do not sit behind it.',brute:'Brute. Ram it or use missiles.',gyro:'Shrieker above. It drops blisters.',harpoon:'Lasher. If its tongue hooks you, boost.',plated:'Shellback. Bullets bounce off. Use a missile.'};
function kind(have={}){const L=Math.floor(G.L),l=ROSTER.filter(q=>L>=q[1]&&(have[q[0]]||0)<q[3]);let r=Math.random()*l.reduce((a,q)=>a+q[2]*(q[1]===L&&q[1]>1&&!have[q[0]]?4:1),0);for(const q of l)if((r-=q[2]*(q[1]===L&&q[1]>1&&!have[q[0]]?4:1))<=0)return q[0];return'buggy'}
const SMALL={mite:1,leaper:1,buggy:1,gunner:1,biker:1,bomber:1},CROWD=28;
// a swarm: mostly small ones the guns chew through, with a big one in it now and then
function muster(n){const have={},out=[];n*=2.8;let big=Math.floor(n/7);while(n>0){let k=kind(have);if(!SMALL[k]){if(big>0)big--;else k=Math.random()<.35&&G.L>=2?'biker':'buggy'}have[k]=(have[k]||0)+1;if(k==='mite'){out.push(k,k,k,k);n-=1.6}else if(k==='biker'){out.push(k,k);n-=1.5}else{out.push(k);n--}}return out}
function spawn(type,x,z,guard=false){
  let m=poolCars[type].find(q=>!q.visible);if(!m){m=carMesh(type);poolCars[type].push(m)}m.visible=true;m.scale.setScalar(1);m.rotation.x=m.rotation.z=0;
  const K=KIND[type],small=!!SMALL[type],hp=K.hp*(small?.85:1.9)*(1+danger(x,z)*.15),e={type,K,small,m,x,z,y:terrain(x,z),h:Math.atan2(p.x-x,p.z-z),vx:0,vz:0,hp,max:hp,alive:true,guard,side:Math.random()<.5?-1:1,shoot:2+Math.random()*2,cd:0,stuck:0,pitch:0,roll:0,w:0,vy:0,tum:0,flipA:0,loose:0,hop:0,back:0,ph:Math.random()*6.3,atk:0,lost:0};
  m.position.set(x,e.y,z);Beast.dress(e);G.foes.push(e);return e;
}
// the rig prowls the road grid around the day's first cache
function spawnRig(){const e=spawn('rig',0,0),c=G.caches[0]||{x:0,z:0};e.hp=e.max=KIND.rig.hp+275*(1+save.rigs);e.boss=BOSS[save.rigs%BOSS.length][0];e.phase=0;e.m.scale.setScalar(1+Math.min(3,save.rigs)*.07);e.ci=clamp(Math.round(c.x/S),2-RN,RN-2);e.cj=clamp(Math.round(c.z/S),2-RN,RN-2);if(!e.ci&&!e.cj)e.ci=1;e.axis=1;e.k=e.ci;e.s=e.cj*S+36;e.dir=-1;e.last=0;e.x=roadV(e.k,e.s);e.z=e.s}
// Monsters pull in from the side, just outside the windscreen, already at speed. The fight happens in front of you.
function sideSpot(d){for(let i=0;i<14;i++){const a=run.fh+(i%2?-1:1)*(i<8?.95+Math.random()*.25:1.2+Math.random()*1.4),x=p.x+p.vx*.6+Math.sin(a)*d,z=p.z+p.vz*.6+Math.cos(a)*d;if(Math.max(Math.abs(x),Math.abs(z))<HALF-206&&landAt(x,z)===landAt(p.x,p.z)&&free(x,z,4)&&Math.abs(terrain(x,z)-p.y)<9&&Math.hypot(x+6,z+45)>120)return[x,z]}}
function frontSpot(){for(let i=0;i<8;i++){const a=run.fh+rr2(.2+i*.03),d=(G.lesson?70:115)+Math.random()*45,x=p.x+p.vx*.5+Math.sin(a)*d,z=p.z+p.vz*.5+Math.cos(a)*d;if(Math.max(Math.abs(x),Math.abs(z))<HALF-206&&landAt(x,z)===landAt(p.x,p.z)&&free(x,z,3)&&Math.abs(terrain(x,z)-p.y)<14&&Math.hypot(x+6,z+45)>150)return[x,z]}}
function spawnPack(type){const head=SMALL[type]&&!run.siege&&p.speed>9&&Math.random()<.6&&frontSpot(),q=head||sideSpot(G.lesson?52+Math.random()*18:100+Math.random()*25);if(!q)return;if(G.foes.length>=CROWD)return;const e=spawn(type,q[0],q[1]),v=Math.max(20,p.speed*1.1);e.rise=.5;if(head){e.rush=9;e.h=Math.atan2(p.x-e.x,p.z-e.z);e.vx=Math.sin(e.h)*12;e.vz=Math.cos(e.h)*12}else{e.h=run.fh;e.vx=Math.sin(run.fh)*v;e.vz=Math.cos(run.fh)*v}Sound.play.growl(type==='biker'?.3:.55);save.seen=save.seen||{};if(!G.lesson&&INTRO[type]&&!save.seen[type]&&!queue.length&&G.t-(run.introT||-99)>22){run.introT=G.t;save.seen[type]=1;store();say(INTRO[type])}return e}
function hurtFoe(e,n,byRam){
  if(!e.alive||e.dig)return;if(e.take)n=e.take(n,byRam);if(e.guard&&e.pat)n=Patrols.surprise(e,n);if(e.guard)for(const o of G.foes)if(o.guard&&!o.pat&&Math.hypot(o.x-e.x,o.z-e.z)<60)o.guard=false;if(e.type==='magpie'&&(e.hp/e.max*7|0)!==(Math.max(0,e.hp-n)/e.max*7|0))drop(e.x+rr2(2),e.z+rr2(2),false);e.hp-=n;e.guard=false;if(e.type==='rig'&&e.hp>0){const ph=e.hp<e.max*.33?2:e.hp<e.max*.66?1:0;if(!e.phase&&!e.met){e.met=1;say(e.boss+'! Stay close and keep firing.',WARN,true);Sound.play.roar()}if(ph>e.phase){e.phase=ph;Sound.play.roar();say(ph>1?'It is bleeding out. Finish it!':'It is calling Shriekers!',WARN,true);for(let i=0;i<Math.min(3,ph+(save.rigs?1:0));i++){const g=spawn('gyro',e.x+rr2(5),e.z+rr2(5));g.y=e.y+7}Gore.burst({...e,y:e.y+3},1.8);Sound.play.gore(1);drop(e.x+rr2(8),e.z+rr2(8),'ammo');drop(e.x+rr2(8),e.z+rr2(8),true)}}if(e.hp>0)return;
  e.alive=false;e.m.visible=false;run.kills++;if(!G.lesson)save.kills++;const big=e.type==='rig',k=big?2.6:e.type==='depot'?3.2:e.type==='brute'||e.type==='hauler'?1.6:e.type==='biker'?.6:e.type==='mite'?.45:e.type==='mother'?1.7:e.small?.85:1,tiny=e.small&&!e.name&&!e.take;if(big)save.st.rig++;
  const d=Math.hypot(e.x-p.x,e.z-p.z);if(e.car){explode(e.x,e.y+1,e.z,k);debris(e.x,e.y,e.z,9,e.vx,e.vz,k);Sound.play.boom(clamp(1.1-d/160,.2,1))}
  else{Gore.burst(e,k,!!byRam&&d<14);if(big)for(let i=-2;i<3;i++)Gore.burst({...e,x:e.x+Math.sin(e.h)*i*4,z:e.z+Math.cos(e.h)*i*4,y:e.y+2},1.8);Sound.play.gore(clamp(1.15-d/150,.25,1)*(tiny?.85:1.1));if(!tiny)Sound.play.growl(clamp(1-d/150,.2,1),.7)}p.shake=Math.max(p.shake,clamp(.6-d/50,0,.5)*Math.min(1.4,k));
  run.rk=Math.min(1,run.rk+(tiny?.08:.3));if(d<80&&(byRam&&!tiny||big||!e.K.still&&G.foes.filter(o=>o.alive&&!o.guard).length===0))run.slo=big?.7:.3;
  if(e.type==='mother')for(let i=0;i<6&&G.foes.length<CROWD+6;i++){const a=i*1.05,o=spawn('mite',e.x+Math.sin(a)*2.2,e.z+Math.cos(a)*2.2);o.h=a;o.vx=e.vx*.7+Math.sin(a)*9;o.vz=e.vz*.7+Math.cos(a)*9;o.y+=1;o.vy=5;o.ph=i}
  if(e.K.blow){// its cargo goes up and takes its neighbours along
    const R=e.K.blow;explode(e.x,e.y+1.5,e.z,e.type==='bomber'?1.1:1.7);Sound.play.boom(clamp(.9-d/160,.15,.8));shockwave(e.x,e.z,17);if(d<R*.65)hurt((R>10?13:7)+G.L*.6,'Caught in a blast',e);for(const o of[...G.foes])if(o.alive&&o!==e){const q=Math.hypot(o.x-e.x,o.z-e.z);if(q<R)hurtFoe(o,(95+G.L*12)*(1-q/(R*1.5)),false)}}
  // the blast of a small one shakes up whoever is right next to it
  else if(tiny)for(const o of[...G.foes])if(o.alive&&o!==e&&o.small&&!o.name&&!o.take&&!(o.guard&&o.pat)&&Math.hypot(o.x-e.x,o.z-e.z)<8)hurtFoe(o,o.max*.4,false);
  award(e.K.pay*loot()*(tiny?.18:e.pat?2:1));Patrols.down(e);Brawl.killed(e,byRam);
  for(let i=0;i<(big?9:tiny&&Math.random()<.83?0:1);i++)drop(e.x+rr2(3*k),e.z+rr2(3*k),false);const lk=tiny?.24:1;if(Math.random()<Kit.luck()*lk||big||e.type==='brute')drop(e.x,e.z,true);if(!G.lesson&&Math.random()<lk)Kit.spoils(e);p.tank=Math.min(1,p.tank+(tiny?.035:.07));if(Math.random()<(p.rockets<2?.5:.2)*lk||big)drop(e.x+rr2(3),e.z+rr2(3),'ammo');if(Math.random()<.16*lk||big)drop(e.x+rr2(3),e.z+rr2(3),'boost');
  if(big){const c=G.caches.find(c=>c.boss);c.boss=false;c.x=e.x;c.z=e.z;const m=cacheMeshes[G.caches.indexOf(c)];m.position.set(c.x,terrain(c.x,c.z),c.z);m.beam.position.copy(m.position);m.visible=m.beam.visible=true;c.m=m;say('Titan down! Grab what it swallowed.',GOOD)}
}
// a boosted ram: you go through them, not into them. Light ones are finished, heavy ones lose a big bite. Either way some boost comes back
function takedown(e,rv){
  const light=e.small&&!e.name&&!e.take;e.vx+=Math.sin(p.h)*rv*.6;e.vz+=Math.cos(p.h)*rv*.6;p.shake=Math.max(p.shake,.45);buzz(90);if(!e.tk){e.tk=1;p.tank=Math.min(1,p.tank+.1)}for(let i=0;i<10;i++)puff(p.x+Math.sin(p.h)*3+rr2(1.6),p.y+.8+rr2(.8),p.z+Math.cos(p.h)*3+rr2(1.6),{life:.5,vx:p.vx*.8+rr2(9),vy:2+Math.random()*6,vz:p.vz*.8+rr2(9),g:12,s:.16,s1:.05,a:1,add:.8,c:'#ffc06a',k:2.4});
  hurtFoe(e,light?1e5:((e.K.solo?110:42)+rv*(e.K.solo?5:2.6)+G.L*(e.K.solo?14:6))*(1+save.up.armor*.18),true);if(!e.alive){run.rams=(run.rams||0)+1;if(!G.lesson)save.st.ram++;p.tank=Math.min(1,p.tank+.12);if(p.tank>.05)p.spent=false}
  else{Brawl.crack(e,.6);if(e.K.mass<=2)flip(e,9+rv*.2)}
  return true}
function drop(x,z,fix){// false scrap, true repair kit, 'spare' (tyre), 'boost', 'ammo' (missiles), 'm0' to 'm4' a material
  const m=pickups.find(k=>!k.on);if(!m)return;m.on=true;m.visible=true;m.fix=fix;m.keep=false;const o=fix&&fix[0]==='m'?+fix[1]:-1;m.geometry=o>=0?G3['ore'+o]:fix==='spare'?spareGeo:fix==='boost'?fuelGeo:fix==='ammo'?ammoGeo:fix?wrenchGeo:gearGeo;wear(m,o>=0?Biomes.skin(o):skinOf(...(k=>[k,...PICK[k]])(fix==='boost'||fix==='ammo'||fix==='spare'?fix:fix?'fix':'scrap')));m.scale.setScalar(o>=0?.8:1.25);m.position.set(x,terrain(x,z)+1.4,z);m.age=0;m.ph=Math.random()*6;return m}
function hurt(n,why,at,slow_){if(p.dead||p.inv>0)return;n*=(Rampage.on?.5:1)*HARD[OPT.hard].hurt*strain()*(newbie()?[0,.4,.6,.8][save.day]:1);p.hull-=n;if(slow_)Hits.drain();else Hits.take(n,at,why==='Melted by acid');if(p.hull<=0){p.hull=0;die(why)}else if(p.hull<p.maxHull*.3&&!run.warned){run.warned=true;Sound.play.alarm();Kit.low()}}
// four tyres, each with its own health. Front left, front right, rear left, rear right
const fitOut=()=>{Sound.engine(Rides.current().id);Rides.fit()};
function hurtTire(i,n){if(p.dead||Craft.has('flat'))return;const a=p.tire[i];if(a<=0)return;p.tire[i]=Math.max(0,a-n*(1-save.up.tires*.1)*(has('tread')?.5:1));if(p.tire[i]<=0){Sound.play.boom(.35);p.w+=(i%2?-1:1)*.7;p.shake=Math.max(p.shake,.3);Kit.burst()}}
function die(why){if(Rides.reborn())return;p.dead=.001;run.why=why;explode(p.x+Math.sin(p.h)*4,p.y+1,p.z+Math.cos(p.h)*4,1.6);Sound.play.boom(1);slow=.35;p.lever=0;Sound.setMode('off');Sound.play.lose()}
// ---- rigid bodies ----
// Each car is a chain of circles along its length with mass m, turning inertia I and yaw rate w,
// so where it gets hit decides how it spins. body(): {offs, rad, m, I}
const MYBODY={offs:[-1.2,1.2],rad:1.05,m:1,I:4.2};
const bodyOf=K=>K.body||(K.body=K.mass>10?{offs:[-8,-4,0,4,8],rad:2.1,m:K.mass,I:K.mass*40}:{offs:[-K.r*.65,K.r*.65],rad:K.r*.62,m:K.mass,I:K.mass*K.r*K.r*.75});
const BACK=.25;// seconds the brake is held at a standstill before the car backs up
const CRUISE=.68;// the lever setting for full speed without boost; the red starts at .8
// velocity along n at lever arm (rx,rz), and how strongly n turns the body
const velAt=(b,rx,rz,nx,nz)=>(b.vx+b.w*rz)*nx+(b.vz-b.w*rx)*nz;
function shove(b,B,rx,rz,jx,jz){b.vx+=jx/B.m;b.vz+=jz/B.m;const top=b===p?2.6:4.5;b.w=clamp(b.w+(rz*jx-rx*jz)/B.I,-top,top)}
function wallHit(b,B,rx,rz,nx,nz){
  const vn=velAt(b,rx,rz,nx,nz);if(vn>=0)return 0;
  const c=rz*nx-rx*nz,j=-(b===p?1.03:1.25)*vn/(1/B.m+c*c/B.I),vt=velAt(b,rx,rz,-nz,nx),ct=-rz*nz-rx*nx,f=clamp(-vt/(1/B.m+ct*ct/B.I),-.16*j,.16*j);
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
      b.x+=nx*pen;b.z+=nz*pen;const hit_=wallHit(b,B,rx-nx*r,rz-nz*r,nx,nz);imp=Math.max(imp,hit_);
      // a boulder turns you aside and lets you keep most of your speed
      if(b===p&&o.r&&o.r<4&&hit_>3){const fx=Math.sin(b.h),fz=Math.cos(b.h),s=-nz*fx+nx*fz>=0?1:-1;b.vx-=nz*s*hit_*.55;b.vz+=nx*s*hit_*.55}
    }
  }
  const q=rampAt(b.x,b.z);if(q&&q.h>b.y+1.3){const o=q.o;b.x+=o.si*.6;b.z+=o.co*.6;imp=Math.max(imp,wallHit(b,B,-o.si*1.5,-o.co*1.5,o.si,o.co))}
  const lim=HALF-136;for(const a of['x','z'])if(Math.abs(b[a])>lim){b[a]=Math.sign(b[a])*lim;b['v'+a]*=-.4}
  return imp;
}
// tyres swing the direction of travel toward the nose and keep the speed; low grip = long slide
function tyres(b,dt,grip,limit){
  const fx=Math.sin(b.h),fz=Math.cos(b.h);let vf=b.vx*fx+b.vz*fz,vl=-b.vx*fz+b.vz*fx;
  if(vf>2){const s=Math.hypot(vf,vl);let a=Math.atan2(vl,vf)*Math.exp(-grip*dt);if(limit)a=clamp(a,-limit,limit);b.slide=a;const k=s*(1-.09*Math.abs(Math.sin(a))*dt*3);vf=Math.cos(a)*k;vl=Math.sin(a)*k}
  else{vl*=Math.exp(-Math.max(grip,2.5)*dt);b.slide=0}
  b.vx=fx*vf-fz*vl;b.vz=fz*vf+fx*vl;return vf;
}
function flip(e,up){if(e.K.solo&&e.type!=='magpie'||!e.alive)return;e.tum=1.1;e.y+=.3;e.vy=Math.max(e.vy||0,up/Math.sqrt(e.K.mass));e.rr=(Math.random()<.5?-1:1)*(4+Math.random()*4)/Math.sqrt(e.K.mass)}
// cliffs are too steep to climb: gravity wins and slides you back down
function steep(b,dt){const climb=b===p&&Rides.climbs(),gx=(terrain(b.x+2.5,b.z)-terrain(b.x-2.5,b.z))/5,gz=(terrain(b.x,b.z+2.5)-terrain(b.x,b.z-2.5))/5,s=Math.hypot(gx,gz);if(s>.5){const k=(climb?3:34)*smooth(.5,1,s)*(1+1.3*clamp(s-1,0,1.4))*dt;b.vx-=gx*k;b.vz-=gz*k;if(s>.95&&b.vy>3&&!climb)b.vy=3}}
function shockwave(x,z,pow){
  for(const b of[p,...G.foes]){if(b!==p&&(!b.alive||b.K.mass>10||b.K.fly))continue;const dx=b.x-x,dz=b.z-z,d=Math.hypot(dx,dz)||1;if(d>14)continue;const m=b===p?1:b.K.mass,k=pow*(1-d/14)/m;b.vx+=dx/d*k;b.vz+=dz/d*k;b.w+=rr2(k*.09);b.loose=.6;if(b===p){if(k>5&&p.air<=0){p.y+=.2;p.vy=k*.35}}else if(k>7)flip(b,k*.7)}
}
const groundAt=(x,z,y)=>{const t=terrain(x,z),q=rampAt(x,z);return q&&q.h>t&&q.h<y+1.3?q.h:t};
const _a=new T.Vector3(),_b=new T.Vector3();

// You have stopped, so they stop racing and close in: guns park in a ring round you and keep firing, everyone else lines up and takes turns
// ramming you at full tilt, straight through and round again. Gives where to steer and how fast, or null while you are on the move.
const MAXRAM=()=>newbie()?1:G.L>4?4:G.L>1.5?3:2;
function besiege(e,dt,dist){
  if(!(run.still>1)||G.lesson||e.K.solo||p.dead||e.open>0){e.ram=0;return null}
  const s=e.bg||(e.bg=[0,0,0]),b=Math.atan2(e.x-p.x,e.z-p.z),at=(a,r,v)=>{s[0]=p.x+Math.sin(a)*r;s[1]=p.z+Math.cos(a)*r;s[2]=v;return s};
  if(e.K.gun||e.type==='harpoon'||e.name&&!e.K.still&&e.type==='gunner'){e.ram=0;if(dist<34&&dist>11)return at(b,20,Math.hypot(e.vx,e.vz)<2&&Math.abs(Math.sin((b+Math.PI-e.h)/2))<.25?0:5);return at(b+(e.side||1)*.25,dist<=11?28:24,dist>45?30:14)}
  e.rt=(e.rt||0)-dt;const top=e.K.mass>1.8?20:27;
  if(e.ram===1){// coming in
    if(e.type==='bomber'){e.tick=(e.tick||0)-dt;if(e.tick<0){e.tick=clamp(dist/70,.07,.5);Sound.play.growl(clamp(.9-dist/70,.15,.7),1.7);puff(e.x,e.y+2.9,e.z,{life:.12,s:1.6,s1:1,a:1,add:1,c:'#ff3a20',k:3})}if(dist<4.6){hurtFoe(e,1e4,false);return null}}
    if(e.type==='biker'&&dist<15&&!e.threw){e.threw=1;const m=mines.find(q=>!q.visible);if(m){m.visible=true;m.fall=0;m.age=0;m.fuse=1.1;m.scale.setScalar(.6);const x=p.x+rr2(2.5),z=p.z+rr2(2.5);m.position.set(x,terrain(x,z),z)}}
    if(Math.random()<dt*24)puff(e.x-Math.sin(e.h)*1.5,e.y+.3,e.z-Math.cos(e.h)*1.5,{life:.6,s:.5,s1:2,a:.5,vy:2,c:'#a8785a'});
    if(e.cd>0||e.rt<0||dist<5&&(p.x-e.x)*Math.sin(e.h)+(p.z-e.z)*Math.cos(e.h)<0){e.ram=2;e.rt=2.4;e.ra=e.h+rr2(.5);e.threw=0}
    else{const side=e.type==='biker'?4:0;s[0]=p.x+p.vx*.3+Math.cos(b)*side;s[1]=p.z+p.vz*.3-Math.sin(b)*side;s[2]=top;return s}}
  if(e.ram===2){if(e.rt<0||dist>38){e.ram=0;e.rt=.3+Math.random()*.7}else{s[0]=e.x+Math.sin(e.ra)*40;s[1]=e.z+Math.cos(e.ra)*40;s[2]=24;return s}}
  // nose towards you, wheels spinning, waiting for a turn
  const face=Math.abs(Math.atan2(Math.sin(b+Math.PI-e.h),Math.cos(b+Math.PI-e.h)));let n=0;for(const o of G.foes)if(o.alive&&o.ram===1)n++;
  if(e.rt<0&&n<MAXRAM()&&!(run.ramT>G.t)&&dist>16&&dist<75&&face<.5){e.ram=1;e.rt=5;run.ramT=G.t+(newbie()?2.6:Math.max(.9,1.7-G.L*.08));Sound.play.growl(e.type==='biker'?.35:1);return at(b,0,top)}
  if(dist<20)return at(b,44,18);if(dist<46)return at(b,8,face<.45?(n<MAXRAM()&&e.rt<0?8:0):7);return at(b,30,32)}
function stepFoe(e,dt){
  if(e.car){const f=e.hp/e.max;if(f<.66&&Math.random()<dt*(f<.33?26:11))puff(e.x+rr2(.5),e.y+1.5,e.z+rr2(.5),{life:1.1,vx:e.vx*.4,vz:e.vz*.4,vy:3,s:.6,s1:2.8,a:f<.33?.5:.32,c:f<.33?'#2a2220':'#8a7a6c'});if(f<.33&&Math.random()<dt*14)puff(e.x+rr2(.4),e.y+1.4,e.z+rr2(.4),{life:.35,vx:e.vx*.8,vz:e.vz*.8,vy:3,s:.5,s1:1,a:.7,add:.6,c:'#ff7a2a',k:1.6})}
  const K=e.K,dx=p.x-e.x,dz=p.z-e.z,dist=Math.hypot(dx,dz);if(!e.guard&&!e.flee&&!p.dead){
    if(e.type==='leaper'){e.lp=(e.lp??.2+Math.random()*.7)-dt;if(e.lp<0&&dist>9&&dist<48&&e.y<=groundAt(e.x,e.z,e.y)+.15&&e.tum<=0){e.lp=2+Math.random()*1.8;e.y+=.4;e.vy=8.5;const d=Math.max(1,dist),k=5;e.vx+=dx/d*k;e.vz+=dz/d*k;Sound.play.growl(.5,1.6)}}
    else if(e.type==='worm'){e.dg=(e.dg??1.5)-dt;if(e.dig?e.dg<0||dist<8:e.dg<0&&dist>14){e.dig=e.dig?0:1;e.dg=e.dig?2.8:4;if(!e.dig){e.rise=.5;if(dist<90){Sound.play.roar(.6);p.shake=Math.max(p.shake,.35-dist/300)}for(let i=0;i<12;i++)puff(e.x+rr2(2),e.y+.4,e.z+rr2(2),{life:1,s:1,s1:3.4,a:.7,vy:5+Math.random()*6,g:10,vx:rr2(6),vz:rr2(6),c:'#7a4f35'})}}}
    else if(e.type==='wailer'){e.wl=(e.wl??3)-dt;if(e.wl<0&&dist<110){e.wl=5.5;Sound.play.roar(.9);for(let i=0;i<20;i++){const a=i*.314;puff(e.x,e.y+4.2,e.z,{life:.7,vx:e.vx+Math.sin(a)*26,vz:e.vz+Math.cos(a)*26,s:.5,s1:1.6,a:.8,add:1,c:'#ff4a7a',k:2})}for(const o of G.foes)if(o.alive&&o!==e&&!o.K.still&&o.type!=='rig'&&Math.hypot(o.x-e.x,o.z-e.z)<45&&o.hp<o.max){o.hp=Math.min(o.max,o.hp+o.max*.4);puff(o.x,o.y+2,o.z,{life:.5,s:1.4,s1:.4,a:.9,add:1,c:'#ff4a7a',k:2})}}}}
  e.cd-=dt;e.hop-=dt;e.loose-=dt;let airborne=false;
  if(K.still||K.fly)Quests.solo(e,dt,dist);
  else if(K.road){// follows the roads, turning at crossings
    if(e.hit>0)e.hit-=dt;e.s+=e.dir*K.top*dt;e.last-=dt;const o=e.axis?roadV(e.k,e.s):roadH(e.k,e.s),x=e.axis?o:e.s,z=e.axis?e.s:o;
    const mid=e.axis?e.cj:e.ci,side_=e.axis?e.ci:e.cj,j=clamp(Math.round(e.s/S),mid-2,mid+2),cr=e.axis?z-roadH(j,x):x-roadV(j,z);
    if(e.last<0&&Math.abs(cr)<2){e.last=6;const t=Math.random(),k0=e.k;if(t<.5||Math.abs(j-mid)===2){e.k=j;e.s=e.axis?x:z;e.axis^=1;e.dir=Math.abs(k0-side_)===2?-Math.sign(k0-side_):t<.25?1:-1}}
    if(Math.abs(e.s-mid*S)>1100)e.dir=-Math.sign(e.s-mid*S);
    e.vx=(x-e.x)/dt;e.vz=(z-e.z)/dt;const v=Math.hypot(e.vx,e.vz);if(v>60){e.vx*=20/v;e.vz*=20/v}
    let a=Math.atan2(e.vx,e.vz)-e.h;a=Math.atan2(Math.sin(a),Math.cos(a));e.h+=clamp(a,-1.4*dt,1.4*dt);e.x=x;e.z=z;
  }else{
    // The pack drives ahead of you in loose lanes. One at a time drops back to slam or lays a mine; anyone left behind races past.
    const Fx=Math.sin(run.fh),Fz=Math.cos(run.fh),al=-dx*Fx-dz*Fz,lat=dx*Fz-dz*Fx,cruise=Math.max(p.speed,7),n=run.lead||1,i=e.slot||0;
    let ta,tl,want;e.ph+=dt;
    let go=null;
    if(e.flee){go=[e.x-dx,e.z-dz];ta=al;tl=lat;want=K.top*.92;if(dist>210){e.alive=false;e.m.visible=false;return}}
    else if(e.go){go=e.go(e);ta=al;tl=lat;want=go[2]}// a mission is at the wheel
    else if(e.guard&&e.pat){go=Patrols.aim(e);ta=al;tl=lat;want=go[2]}
    else if(e.guard){if(dist<115*(1-.45*Weather.S.haze)&&!(e.rest>G.t&&dist>40)){for(const o of G.foes)if(o.guard&&Math.hypot(o.x-e.x,o.z-e.z)<60)o.guard=false;run.met=true}ta=al;tl=lat;want=0}
    else if(go=besiege(e,dt,dist)){ta=al;tl=lat;want=go[2];e.atk=0}
    else if(e.rush>0){// straight at you. Miss it, and it turns round or gives up
      e.rush-=dt;const q=Math.min(1.1,dist/70);go=[p.x+p.vx*q,p.z+p.vz*q];ta=al;tl=lat;want=15+G.L*.5+(dist<30?5:0);e.lost=0;if(al<-4)e.rush=0;if(e.rush<=0)e.past=1}
    else if(e.past&&al<-65&&!e.pat&&!e.name&&!(G.mission&&G.mission.foes&&G.mission.foes.includes(e))){e.alive=false;e.m.visible=false;return}
    else if(e.type==='magpie'){ta=al+24;tl=Math.sin(e.ph*1.3)*13;want=Math.min(62,cruise+clamp((36-al)*.7,-9,17)+(al<4?14:0))}
    else if(e.duck>0&&run.idle>20){e.duck-=dt;ta=tl=0;want=Math.max(26,p.speed+13);if(e.cd>0)e.duck=0}
    else if(e.atk>0&&e.type==='bomber'){// runs straight at you, ticking faster as it closes
      e.atk-=dt;ta=al-14;tl=0;want=al>0?p.speed-17:p.speed+20;want=Math.max(want,3);e.tick=(e.tick||0)-dt;if(e.tick<0){e.tick=clamp(dist/70,.07,.5);Sound.play.growl(clamp(.9-dist/70,.15,.7),1.7);puff(e.x,e.y+2.9,e.z,{life:.12,s:1.6,s1:1,a:1,add:1,c:'#ff3a20',k:3})}
      if(dist<4.6){hurtFoe(e,1e4,false);return}}
    else if(e.dive>0){e.dive-=dt;ta=al+30;tl=e.side*4.6;want=Math.max(e.dv||0,p.speed+15);if(al>20)e.dive=0}// you braked, it could not
    else if(e.open>0){ta=al+22;tl=lat*.7+Math.sin(G.t*5+e.ph)*5;want=Math.max(9,p.speed*.72)}// cracked: wobbling, smoking, slowing down
    else if(e.atk>0&&e.rear){// from behind, straight into your bumper
      e.atk-=dt;ta=6;tl=0;want=p.speed+(K.mass>1.8?8:11);if(al>3){e.atk=0;e.rear=0;Brawl.missed(e)}if(Math.random()<dt*30)puff(e.x-Math.sin(e.h)*1.5,e.y+.3,e.z-Math.cos(e.h)*1.5,{life:.6,s:.5,s1:2,a:.5,vy:2,c:'#a8785a'})}
    else if(e.tail&&!e.atk&&p.speed>12){ta=al+16;tl=Math.sin(e.ph*.8)*3.5;want=cruise+clamp((-15-al)*.8,-13,17)}// sits on your tail
    else if(e.atk>0){e.atk-=dt;ta=al>4?al-12:al+14;tl=al>7?0:-Math.sign(lat||1)*2;want=al>5?p.speed-(K.mass>1.8?11:14):p.speed+2;want=Math.max(want,al>5?3:9);if(al<-6){e.atk=0;if(Math.abs(lat)>1.5)Brawl.missed(e)}
      if(Math.random()<dt*30)puff(e.x-Math.sin(e.h)*1.5,e.y+.3,e.z-Math.cos(e.h)*1.5,{life:.6,s:.5,s1:2,a:.5,vy:2,c:'#a8785a'})}
    else{const C=n>11?6:4,row=i/C|0,cols=Math.min(C,n-row*C),da=(e.type==='flamer'?15:K.mass>1.8?20:24)+row*(C>4?9:11)+(i%2)*5;
      if(al<9){tl=Math.sign(lat||e.side)*(7.5+K.r);ta=al+24;want=cruise+(al<-20?24:16)}
      else{tl=(i%C-(cols-1)/2)*(C>4?6.2:7.5)+(row%2)*3.5+Math.sin(e.ph*(e.type==='biker'?1.7:.95))*(e.type==='biker'?8:5);ta=al+17;want=cruise+clamp((da-al)*.8,-14,15)+Math.min(8,Math.abs(tl-lat)*.25)}}
    // you are bearing down on this one at full boost: it panics, holds its line and cannot pull away
    const prey=p.b>.5&&!p.dead&&!e.guard&&al>2&&al<70&&Math.abs(lat)<4+al*.3&&e.type!=='magpie'&&!(e.rush>0);if(prey&&e.atk<=0)tl=lat*.2;
    const tx=go?go[0]:e.guard?p.x:p.x+Fx*ta-Fz*tl,tz=go?go[1]:e.guard?p.z:p.z+Fz*ta+Fx*tl;want=clamp(want,0,e.dive>0?70:e.small&&!e.guard&&!e.flee&&!G.lesson&&dist<170?Math.max(K.top*.8,p.speed+(al<9?17:6)):!G.lesson?K.top*(e.pat&&e.pat.mode==='chase'&&dist>45&&!newbie()?.92:.7+.02*G.L):82);if(prey)want=Math.min(want,Math.max(p.speed-(K.mass>1.8?15:13),8));
    // lost you: quietly rejoin from the side
    if(!e.guard&&!e.pat&&!e.flee){e.lost=(al<-9||dist>95)&&!(al>0&&Math.abs(lat)<al)?e.lost+dt:0;if(e.lost>(G.lesson?1.9:6)||dist>220){const q=(G.lesson||run.siege)&&sideSpot(48);if(!G.lesson&&!run.siege){e.guard=true;e.atk=0;e.rest=G.t+8}// you lost them: they stop and go back to watching
      if(q){[e.x,e.z]=q;e.y=terrain(e.x,e.z);e.h=run.fh;const v=Math.max(18,p.speed*1.12);e.vx=Fx*v;e.vz=Fz*v;e.w=0;e.stuck=0;e.flipA=e.tum=0}e.lost=0}}
    if(e.back>0&&e.atk<=0)want*=.8;
    let want_h=Math.atan2(tx-e.x,tz-e.z);const v=Math.hypot(e.vx,e.vz);
    if(!e.guard||go){const look=6+v*.4;for(const s of[0,.35,-.35,.7,-.7]){const a=want_h+s*1.4;let ok=true;for(const f of[.5,1]){const x=e.x+Math.sin(a)*look*f,z=e.z+Math.cos(a)*look*f;if((!free(x,z,K.r-.4)||terrain(x,z)-e.y>look*f*.6)&&Math.hypot(x-p.x,z-p.z)>5){ok=false;break}}if(ok){want_h=a;break}}}
    let a=want_h-e.h;a=Math.atan2(Math.sin(a),Math.cos(a));e.back-=dt;airborne=e.y>groundAt(e.x,e.z,e.y)+.25;
    const ctl=!airborne&&e.tum<=0;if(ctl)e.w+=(clamp(a*3,-K.turn,K.turn)*Math.min(1,v/7+.25)-e.w)*Math.min(1,(e.loose>0?2:8)*dt);e.h+=e.w*dt;if(Math.abs(a)>1.2)want*=.7;
    const fx=Math.sin(e.h),fz=Math.cos(e.h);if(ctl){const vf=tyres(e,dt,e.loose>0?1.2:Math.abs(a)>.5&&v>18?3:5.5,1),d=clamp(want-vf,-26*dt,(26+G.L*.4)*dt);e.vx+=fx*d;e.vz+=fz*d}else if(!airborne){const k=Math.exp(-1.3*dt);e.vx*=k;e.vz*=k;e.w*=k}
    for(const o of G.foes)if(o!==e&&o.alive){const ox=e.x-o.x,oz=e.z-o.z,d=Math.hypot(ox,oz),m=K.r+o.K.r;if(d<m&&d>0){e.x+=ox/d*(m-d)*.5;e.z+=oz/d*(m-d)*.5;e.vx+=ox/d*4*dt*10;e.vz+=oz/d*4*dt*10}}
    if(!airborne)steep(e,dt);e.x+=e.vx*dt;e.z+=e.vz*dt;const im=collide(e,bodyOf(K));if(im>9)e.loose=.5;if(im>24&&K.mass<2)flip(e,im*.22);if(im>13){if(e.car)sparks(e.x,e.y+1,e.z,8);else Gore.spurt(e.x,e.y+1,e.z,0,0,6);if(dist<120)Sound.play.smash();hurtFoe(e,Brawl.bump(e,(im-10)*(e.thr>0?6:2.4),e.thr>0||e.open>0));if(!e.alive)return}
    e.stuck=!e.guard&&v<3&&!(go&&go[2]<3)?e.stuck+dt:0;if(e.stuck>1.6){e.stuck=0;e.h+=rr2(2.4);e.vx=-Math.sin(e.h)*6;e.vz=-Math.cos(e.h)*6}
    for(const it of near(smashGrid,e.x,e.z))if(it.alive&&touching(it,e,K.r*.55,K.r*1.2))smashIt(it,e.vx,e.vz,false);
    if(v>8&&Math.random()<dt*22&&dist<190)puff(e.x-fx*2,e.y+.4,e.z-fz*2,{life:1.1,s:1,s1:4.5,a:.32,c:mood.lamp>.5?'#4a4e58':'#a8785a',vy:1.2,vx:e.vx*.2,vz:e.vz*.2});
  }
  // pose
  const fx=Math.sin(e.h),fz=Math.cos(e.h);if(!K.still&&!K.fly){
  const gy=groundAt(e.x,e.z,e.y);if(gy<e.y-.15&&!K.road){e.vy=(e.vy||0)-20*dt;e.y=e.y+e.vy*dt;if(e.y<=gy){e.y=gy;const im=-e.vy;if(e.tum>0){hurtFoe(e,im*2.2);if(e.car)debris(e.x,e.y,e.z,2,e.vx,e.vz,.5);else Gore.spurt(e.x,e.y+.5,e.z,e.vx,e.vz,4);if(dist<120)Sound.play.crash(.25);if(!e.alive)return;if(im>6){e.y+=.25;e.vy=im*.32}}}}else{e.vy=clamp((gy-e.y)/Math.max(dt,.004),-9,18);e.y=gy}
  const q=e.type==='rig'?7:e.type==='hauler'?4:1.8,yf=terrain(e.x+fx*q,e.z+fz*q),yb=terrain(e.x-fx*q,e.z-fz*q),yl=terrain(e.x+fz*1.4,e.z-fx*1.4),yr=terrain(e.x-fz*1.4,e.z+fx*1.4);
  e.pitch+=(Math.atan2(yb-yf,q*2)-e.pitch)*Math.min(1,9*dt);e.roll+=(Math.atan2(yl-yr,2.8)-e.roll)*Math.min(1,9*dt);
  e.m.position.set(e.x,K.road?(yf+yb)/2:e.y,e.z);if(e.tum>0){e.tum-=dt;e.flipA+=e.rr*dt}else if(e.flipA){e.flipA=Math.atan2(Math.sin(e.flipA),Math.cos(e.flipA));e.flipA*=Math.exp(-7*dt);if(Math.abs(e.flipA)<.02)e.flipA=0}
  e.m.position.y+=Math.abs(Math.sin(e.flipA/2))*1.5;e.m.rotation.set(e.pitch,e.h,e.roll+e.flipA);
  if(e.car&&e.hp<e.max*.45&&Math.random()<dt*12)puff(e.x,e.y+1.6,e.z,{life:1.2,s:.8,s1:3,a:.5,c:'#1d1512',vy:3});}
  if(e.type==='harpoon')Quests.hook(e,dt,dist);
  // flame truck: a jet out of the back, on and off
  if(e.type==='flamer'&&!e.guard&&!p.dead){const F=Math.sin(e.h),Z=Math.cos(e.h),rx=p.x-e.x,rz=p.z-e.z,bk=-(rx*F+rz*Z),sd=Math.abs(rx*Z-rz*F);e.jet=(e.jet??1.5)-dt;const on=e.jet<0;if(e.jet<-1.7)e.jet=1.9+Math.random();
    if(on&&bk>-4&&bk<48&&sd<16){if(!e.lit)Sound.play.flame();e.lit=true;if(Math.random()<dt*62)puff(e.x-F*3.2,e.y+1.3,e.z-Z*3.2,{life:.55,vx:e.vx-F*24+rr2(3),vz:e.vz-Z*24+rr2(3),vy:rr2(1),s:.35,s1:1.5,a:.6,add:.55,c:Math.random()<.65?'#ff5a1a':'#ffa63a',k:1.15});
      if(bk>1&&bk<19&&sd<3.1&&Math.abs(e.y-p.y)<3){hurt((9+G.L*.8)*dt,'Cooked by a Burner',e,true);p.tank=Math.max(0,p.tank-.2*dt)}}else e.lit=false}
  // guns
  const U_=K.gun||e.name&&KIND.gunner.gun;if(!e.guard&&!e.flee&&U_&&!p.dead){e.shoot-=dt;if(e.shoot<0&&!K.still&&!e.burst&&e.type!=='rig'){if(run.gunT>G.t)e.shoot=.2;else if(dist<U_[0])run.gunT=G.t+(run.still>1&&!newbie()?.55:Patrols.fight&&Patrols.fight.calls&&!newbie()?1.1:2.2)}// one car fires at a time
    if(e.shoot<0&&dist<U_[0]){
    if(e.phase>1&&Math.random()<.12){const m=mines.find(q=>!q.visible);if(m){m.visible=true;m.fall=0;m.age=0;m.fuse=0;m.scale.setScalar(1);const x=e.x-Math.sin(e.h)*11,z=e.z-Math.cos(e.h)*11;m.position.set(x,terrain(x,z),z)}}e.burst=(e.burst||U_[1])-1;e.shoot=e.burst>0?.11:U_[2];if(e.burst<=0)e.burst=0;
    _a.set(e.x,e.y+U_[3],e.z);const hit=Math.random()<clamp(.78-dist/130-Math.abs(p.steer)*.38,.08,.62)*U_[4],w=hit?.6:2.6;_b.set(p.x+Math.sin(p.h)*2+rr2(w),p.y+1.1+rr2(w*.4),p.z+Math.cos(p.h)*2+rr2(w));for(let i=0;i<5;i++){const t=.2+i*.02;puff(_a.x,_a.y,_a.z,{life:t,vx:(_b.x-_a.x)/t,vy:(_b.y-_a.y)/t,vz:(_b.z-_a.z)/t,s:.42-i*.06,s1:.3-i*.04,a:1,add:.3,c:i%2?'#6fb81e':'#b4ff4a',k:1.8})}puff(_a.x,_a.y,_a.z,{life:.1,s:.9,s1:1.5,a:1,add:.8,c:'#9dff3a',k:2.4});for(let i=0;i<3;i++)puff(_b.x,_b.y,_b.z,{life:.5,s:.3,s1:.9,a:.8,add:.4,g:9,vx:p.vx+rr2(5),vz:p.vz+rr2(5),vy:3,c:'#8fe03a',k:1.6});
    Sound.play.shot(clamp(1-dist/90,.2,1));if(hit){hurt(4+G.L*.55+G.L*G.L*.035,'Melted by acid',e);if(Math.random()<.14)hurtTire(Math.random()*4|0,.2);Sound.play.gore(.4);p.shake=Math.max(p.shake,.12)}else puff(_b.x,terrain(_b.x,_b.z)+.2,_b.z,{life:.5,s:.4,s1:1.6,a:.5,vy:3})}}
  // contact with the player
  if(!e.dig&&Math.abs(e.y-p.y)<2.4&&!p.dead&&dist<(e.type==='rig'?15:K.r+5)){
    const B=bodyOf(K),px=Math.sin(p.h),pz=Math.cos(p.h);let best=0,nx,nz,ax,az,bx,bz;
    for(const s of MYBODY.offs)for(const q of B.offs){const ox=e.x+fx*q-p.x-px*s,oz=e.z+fz*q-p.z-pz*s,d=Math.hypot(ox,oz)||.01,pen=MYBODY.rad+B.rad-d;
      if(pen>best){best=pen;nx=ox/d;nz=oz/d;ax=px*s+nx*MYBODY.rad;az=pz*s+nz*MYBODY.rad;bx=fx*q-nx*B.rad;bz=fz*q-nz*B.rad}}
    if(best>0){
      const rig=K.mass>10,tot=1+K.mass;p.x-=nx*best*K.mass/tot;p.z-=nz*best*K.mass/tot;if(!rig){e.x+=nx*best/tot;e.z+=nz*best/tot}
      const rv=velAt(p,ax,az,nx,nz)-velAt(e,bx,bz,nx,nz);
      if(rv>0){const c1=az*nx-ax*nz,c2=bz*nx-bx*nz,j=1.3*rv/(1+c1*c1/MYBODY.I+1/B.m+c2*c2/B.I),tk=!rig&&p.b>.5&&px*nx+pz*nz>.4&&rv>5,q=Brawl.squash(e,rv,px*nx+pz*nz)?.035:tk?.22:1;shove(p,MYBODY,ax,az,-nx*j*q,-nz*j*q);if(!rig)shove(e,B,bx,bz,nx*j,nz*j);
        if(rv>6){e.loose=Math.min(1,rv*.035);if(!tk)p.loose=Math.min(.6,rv*.018*Math.min(2,K.mass))}
        if(rv>3&&(e.cd<=0||Brawl.slam&&Brawl.slam.e===e)){if(Brawl.hit(e,rv,Math.max(0,px*nx+pz*nz),tk))return;e.cd=.35;e.back=.8;const pf=Math.max(0,px*nx+pz*nz),ef=Math.max(0,-(fx*nx+fz*nz)),mx=p.x+ax,mz=p.z+az;
          if(rv*pf>17&&K.mass<2)flip(e,rv*.24);
          if(e.car){sparks(mx,p.y+1,mz,14);debris(mx,p.y,mz,2,p.vx,p.vz,.6)}else{Gore.spurt(mx,p.y+1,mz,p.vx,p.vz,9,1.2);Sound.play.growl(.6)}Sound.play.crash(clamp(rv/25,.2,1)*(e.car?1:.6));p.shake=Math.max(p.shake,clamp(rv/28,.15,.8));if(OPT.buzz&&navigator.vibrate)navigator.vibrate(60);
          hurt(rv*(.4+.5*ef+(e.atk>0?.5+G.L*.05:e.ram===1?.2+G.L*.04:0))*Math.min(1.7,.7+K.mass*.3)*(1-save.up.armor*.05)*(tk?.12:1)*(e.small?.55:1),'Torn apart',e);e.atk=0;if(tk&&takedown(e,rv))return;hurtFoe(e,Brawl.bump(e,rv*(.7+2.3*pf+(G.lesson?2.4:e.K.solo?3.8:0)*(1-pf)*Math.min(1,Math.abs(p.steer)*1.5))*(1+save.up.armor*.12)*(p.b>.5?1.5:1)*(Craft.has('spike')?1.5:1),pf>.5&&rv>11),true)}}}}
}
// exact shapes: loose props are one or more small circles, cars are oriented boxes. Paint has to touch paint.
const SHAPE={ore:[1.7,0,[0]],rock:[1,0,[0]],cone:[.25,0,[0]],tent:[1.4,0,[0]],barrel:[.42,0,[0]],crate:[.58,0,[0]],sign:[.15,0,[0]],pole:[.2,0,[0]],tree:[.28,0,[0]],cactus:[.3,0,[0]],tyres:[.58,0,[0]],barrier:[.36,1,[-1.15,0,1.15]],fence:[.12,1,[-1.9,-.95,0,.95,1.9]],wreck:[.85,2,[-1.25,0,1.25]]};
function touching(it,b,hw,hl){const[r_,ax,pts]=SHAPE[it.kind],r=it.kind==='rock'?it.r:r_,s=Math.sin(b.h),c=Math.cos(b.h);for(const q of pts){const[x,z]=ax?local(it.x,it.z,it.ry,ax===1?q:0,ax===2?q:0):[it.x,it.z],dx=x-b.x,dz=z-b.z,lx=Math.abs(dx*c-dz*s)-hw,lz=Math.abs(dx*s+dz*c)-hl;if(Math.max(lx,0)**2+Math.max(lz,0)**2<r*r)return true}return false}
const WEIGHT={cone:.997,tent:.97,cactus:.94,tyres:.95,fence:.96,tree:.9,pole:.9,crate:.96,sign:.97,barrel:.95,barrier:.84,wreck:.7,rock:.97};// share of speed kept
function smashIt(it,vx,vz,mine){
  if(it.kind==='ore'){if(mine){breakItem(it);Biomes.take(it)}return}
  breakItem(it);const d=Math.hypot(it.x-p.x,it.z-p.z);
  if(it.kind==='barrel'){explode(it.x,it.y+1,it.z,1.1);if(d<200)Sound.play.boom(clamp(.9-d/200,.1,.8));p.shake=Math.max(p.shake,clamp(.5-d/60,0,.45));
    for(const e of G.foes)if(e.alive){const q=Math.hypot(e.x-it.x,e.z-it.z);if(q<13)hurtFoe(e,75*(1-q/16))}if(d<5&&!mine)hurt(5*(1-d/7),'Caught in a blast',it);if(mine){hurt(4,'Caught in a blast');award(8,'Boom')}
    shockwave(it.x,it.z,mine?9:17);
    for(const o of near(smashGrid,it.x,it.z))if(o.alive&&o!==it&&Math.hypot(o.x-it.x,o.z-it.z)<3.2)smashIt(o,rr2(12),rr2(12),false)}
  else{fling(it,vx,vz);debris(it.x,it.y,it.z,3,vx,vz,.6);if(d<60)Sound.play.smash();if(mine){const k=WEIGHT[it.kind],side=-(it.x-p.x)*Math.cos(p.h)+(it.z-p.z)*Math.sin(p.h),s=p.speed;p.shake=Math.max(p.shake,.1+(1-k)*1.4);p.w=clamp(p.w-clamp(side,-1.5,1.5)*s*(1-k)*.12,-3,3);p.vx*=k;p.vz*=k;if(k<.965&&Math.random()<.5)hurtTire(Math.random()*2|0,(1-k)*.22);if(it.kind==='wreck'){p.loose=.35;Sound.play.crash(.6);if(s>22)hurt(3,'Wrecked at speed')}if(it.kind==='crate'){const q=Math.random();drop(it.x+vx*.4,it.z+vz*.4,q<.1?true:q<.17?'boost':q<.25?'ammo':q<.28?'spare':false)}award(it.kind==='crate'?5:2,null)}}
}

// ---- the player's car ----
function stepPlayer(dt){
  const u=save.up,C_=Rides.stat,I=(i=>{Brawl.hands(i,dt);return i})(Pad.read(dt)),slide=!Pad.on&&!I.keys;let st=I.s,boost=false,stop=false,coast=false;
  if(p.dead){st=0;p.lever=0}
  // steering: gentle near the middle, eased on more slowly the faster you go, and always quick to come back straight
  st*=.5+.5*Math.abs(st);const more=Math.abs(st)>Math.abs(p.steer)&&st*p.steer>=0;p.steer+=(st-p.steer)*Math.min(1,(more?lerp(11,6.5,Math.min(1,p.speed/42)):15)*dt);
  // the boost tank empties while you boost and fills again on its own. Run it dry and it stays off until you let go and press again
  if(p.tank<=0&&!p.spent){p.spent=true;Sound.play.alarm()}if(p.spent&&p.tank>.22){p.spent=false;Sound.play.ready()}
  if(slide){
    // the old thumb slide: a lever that stays where you push it, with boost at the top. Let go and after a moment it falls away
    const held=!OPT.coast||Object.values(touches).some(t=>t.side>0||t.rev);p.idle=held?0:(p.idle||0)+dt;coast=p.idle>.22;if(coast)p.lever=Math.max(0,p.lever-2.6*dt);if(p.spent)p.lever=Math.max(Math.min(p.lever,CRUISE),p.lever-2*dt);p.lever=clamp(p.lever,0,1);
    boost=p.lever>.8&&!p.spent&&!p.dead;p.rekey=false;stop=p.lever<.06&&!coast}
  else{
    // pedals: gas is full normal speed and never more, boost only while its own button is down, and the brake beats both
    p.idle=0;if(!I.boost)p.rekey=false;else if(p.spent)p.rekey=true;stop=I.brake&&!p.dead;const go=(I.gas||I.boost||I.gun&&p.speed>6)&&!stop&&!p.dead;boost=go&&I.boost&&!p.spent&&!p.rekey;
    if(stop)p.lever=0;else if(boost)p.lever=Math.min(1,Math.max(p.lever,CRUISE)+5*dt);else if(go)p.lever+=clamp(CRUISE-p.lever,-3*dt,6*dt);else if(OPT.coast||p.dead)p.lever=Math.max(0,p.lever-5*dt);else p.lever=Math.min(p.lever,CRUISE);coast=!go&&!stop&&!!OPT.coast}
  if(boost&&p.b<.05)Sound.play.boost();p.b+=((boost?1:0)-p.b)*Math.min(1,(boost?5:8)*dt);
  p.tank=clamp(p.tank+(boost?-.17*(has('boost')?.75:1)*(Finds.set(2)?.9:1)/(1+u.cooling*.26)/C_.tank:(.055+u.cooling*.007)*(has('fuel')?1.35:1))*dt,0,1);
  const K_=p.tire,flats=(K_[0]<=0)+(K_[1]<=0)+(K_[2]<=0)+(K_[3]<=0),tread=(K_[0]+K_[1]+K_[2]+K_[3])/4,limp=1-flats*.1;if(flats&&p.speed>4&&!p.dead)p.steer=clamp(p.steer+((K_[1]<=0)*.8+(K_[3]<=0)*.5-(K_[0]<=0)*.8-(K_[2]<=0)*.5)*.9*dt,-1,1);
  const road=roadDist(p.x,p.z)<7.5,off=(road?1:Math.min(1.02,(.8+u.tires*.035)*C_.dirt))*limp,brake=stop,cruise=(34+u.engine*1.2)*off*C_.cruise,top=(49+u.engine*1.6)*(road?1:Math.min(1.02,(.88+u.tires*.02)*C_.dirt))*limp*C_.top;
  if(p.speed>2&&p.air<=0){const n=p.speed*dt*(road?9e-6:2.4e-5)+(p.drift?.022*dt:0);for(let i=0;i<4;i++)if(K_[i]>0)hurtTire(i,n*(i>1?1.3:1))}p.cruise=cruise;p.top=top;
  // the brake held once you have stopped: back up
  {const T=Object.values(touches),press=slide&&T.some(t=>t.rev);if(press)p.lever=0;const held=!p.dead&&(slide?press||stop&&T.some(t=>t.side>0&&t.over>10):stop),f=p.vx*Math.sin(p.h)+p.vz*Math.cos(p.h);p.revHeld=slide?press:held;p.rev=held&&f<1.5&&(p.rev>0||p.speed<3)?p.rev+dt:0;if(p.rev>0){p.back=0;p.jam=0;if(p.rev>BACK)run.reversed=true}}
  const hill=Math.min(1,1-(Rides.climbs()?.12:.4)*Math.sin(clamp(p.pitch,-.6,.6))),reverse=p.rev>BACK,target=reverse?-11:p.back>0?-11:(boost?top:brake||coast?0:clamp((p.lever-.06)/.62,0,1)*cruise)*hill;p.hop-=dt;p.loose-=dt;p.back-=dt;
  const ground=p.air<=0;let v=Math.hypot(p.vx,p.vz);
  if(ground){
    const hard=Math.abs(p.steer),flick=brake&&!reverse&&hard>.35&&v>11;
    // brake and turn starts a slide. It lasts while you keep turning, and the gas pulls you out of it
    p.drift=p.back<=0&&(flick||p.drift&&v>9&&(hard>.5||Math.abs(p.slide)>.22));
    const grip=p.loose>0?2.2:p.drift?(flick?1.5:2.9)+u.tires*.15:((road?9:6.8)+u.tires*.6)*C_.grip*(.62+.38*Math.min(1,tread*1.25));
    const vf=tyres(p,dt,grip,p.loose>0?0:.6);v=Math.hypot(p.vx,p.vz);
    // engine and brakes change the speed along the way the car is travelling, so a slide keeps its momentum
    const fx=Math.sin(p.h),fz=Math.cos(p.h);
    if(vf>2&&target>=0){const k=(v+clamp(target-v,-(brake?(flick?11:32):coast?4.5+v*.06:7)*dt,(boost?27:20+u.engine*1.1)*C_.pull*dt))/v;p.vx*=k;p.vz*=k}
    else{const d=clamp(target-vf,-(coast?6:vf>2?32:14)*dt,18*dt);p.vx+=fx*d;p.vz+=fz*d}
    const rate=1.62*C_.turn*p.steer*Math.min(1,Math.abs(vf)/6)*(1-.5*Math.min(1,v/50))*(flick?1.6:p.drift?1.15:1)*(vf<-.5?-1:1);
    let want=-rate;if(p.back>0){const a=Math.atan2(p.hx,p.hz)-p.h;want=Math.sign(Math.sin(a)||1)*1.5}
    p.w+=(want-p.w)*Math.min(1,(p.loose>0?2.2:10)*dt);
    if(p.drift&&Math.abs(p.slide)>.16){if(Math.random()<dt*40)for(const s of[-1,1])puff(p.x-fx*2-fz*s,p.y+.3,p.z-fz*2+fx*s,{life:1.1,s:.9,s1:4,a:.34,c:'#a8785a',vy:1})}
    // nose against something: back out and swing clear
    p.jam=!brake&&p.lever>.1&&v<2.5&&p.hx!==undefined&&p.back<=0&&run.driven>10?p.jam+dt:0;if(p.jam>.8){p.jam=0;p.back=1}
    if(im0>0)im0-=dt;
  }else p.w+=(-p.steer*.55-p.w)*Math.min(1,.9*dt);
  p.h+=p.w*dt;const fx=Math.sin(p.h),fz=Math.cos(p.h);
  p.slip=ground?Math.abs(Math.sin(p.slide))*v*.8+(brake&&v>12?8:0):0;
  p.x+=p.vx*dt;p.z+=p.vz*dt;p.speed=v;run.driven+=v*dt;p.inv-=dt;
  // height, jumps
  const g0=groundAt(p.x,p.z,p.y);
  if(p.y>g0+.12||p.vy*dt+p.y>g0+.1&&p.vy>1.5){p.vy-=20*dt;p.y+=p.vy*dt;p.air+=dt;if(p.y<=g0){land(g0)}}
  else{p.vy=clamp((g0-p.y)/Math.max(dt,.004),-12,19);p.y=g0;if(p.air>0)land(g0);p.air=0}
  function land(g){const s=(terrain(p.x+p.vx*.05,p.z+p.vz*.05)-terrain(p.x-p.vx*.05,p.z-p.vz*.05))/.1,im=Math.max(0,s-p.vy);p.y=g;if(p.air>.25){p.suspV-=clamp(im*.16,0,2.4);p.shake=Math.max(p.shake,clamp(im/38,0,.5));Sound.play.crash(clamp(im/40,.05,.5));if(im>18)for(let i=0;i<4;i++)hurtTire(i,(im-18)*.004);if(im>9){const k=1-Math.min(.22,(im-9)*.018);p.vx*=k;p.vz*=k}if(im>26&&p.hull>3)hurt(Math.min(p.hull-2,10,(im-26)*.8*(1-u.armor*.07)),'Landed too hard');if(Math.abs(p.w)>.8)p.loose=.35;for(let i=0;i<6;i++)puff(p.x+rr2(2)+fx*3,p.y+.3,p.z+rr2(2)+fz*3,{life:.9,s:1,s1:4,a:.35,vy:2})}p.air=0;p.vy=0}
  p.suspV+=(-p.susp*130-p.suspV*11)*dt;p.susp=clamp(p.susp+p.suspV*dt,-.35,.35);if(ground&&!road)p.suspV+=rr2(p.speed*.9*dt);
  const q=1.7,yf=groundAt(p.x+fx*q,p.z+fz*q,p.y+1),yb=groundAt(p.x-fx*q,p.z-fz*q,p.y+1),yl=terrain(p.x+fz,p.z-fx),yr=terrain(p.x-fz,p.z+fx),air=p.air>.08;
  p.pitch+=((air?clamp(p.vy*.02,-.34,.3):Math.atan2(yf-yb,q*2))-p.pitch)*Math.min(1,(air?1.7:10)*dt);p.roll+=((air?0:Math.atan2(yl-yr,2)*.6)+p.steer*.035*Math.min(1,p.speed/30)-p.roll)*Math.min(1,8*dt);
  if(ground)steep(p,dt);
  const im=collide(p,MYBODY);
  if(im>6&&Math.abs(Math.sin(p.h)*p.hx+Math.cos(p.h)*p.hz)>.6)im0=2.6;if(im>5){p.loose=Math.max(p.loose,clamp(im*.02,.1,.6));sparks(p.x-p.hx*1.3,p.y+1,p.z-p.hz*1.3,Math.min(24,im));Sound.play.crash(clamp(im/30,.1,1));p.shake=Math.max(p.shake,clamp(im/30,.1,.9));if(OPT.buzz&&navigator.vibrate)navigator.vibrate(60+im*4);if(im>12){hurt((im-11)*.6*(1-u.armor*.07),'Wrecked at speed');hurtTire(Math.random()*2|0,(im-11)*.008)}G.combo=0;}
  for(const it of near(smashGrid,p.x,p.z))if(it.alive&&p.speed>3&&p.y<it.y+(it.kind==='barrel'||it.kind==='crate'?1.1:2.2)&&touching(it,p,1,2.35))smashIt(it,p.vx,p.vz,true);
  p.shake=Math.max(0,p.shake-dt*1.1);Hits.step(dt);p.recoil*=Math.exp(-14*dt);
}
function project(x,y,z){const behind=_a.set(x,y,z).applyMatrix4(camera.matrixWorldInverse).z>-1;_a.applyMatrix4(camera.projectionMatrix);const L=Cockpit.L;return{x:(_a.x+1)/2*L.W,y:(1-_a.y)/2*L.glH,behind}}
function stepGun(dt){
  p.gun-=dt;G.lock=null;if(p.dead)return;const u=save.up.guns,range=120+u*10,cone=.4+u*.025;let best=null,bs=1e9;
  for(const e of G.foes)if(e.alive&&!e.dig){const dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz);if(d>range)continue;let a=Math.atan2(dx,dz)-p.h;a=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));const c=cone+Math.min(.5,3/d);if(a>c)continue;const s=d*(1+a*3);if(s<bs){bs=s;best=e}}
  const hot=Brawl.aim(G.foes.filter(e=>!e.dig)),shoot=Brawl.guns(dt),H_=e=>e.type==='rig'?3.4:e.type==='gyro'?.3:e.K.mass>1.8?1.8:1.2;
  if(best){const e=best,h=e.type==='rig'?3.4:e.type==='gyro'?.3:e.K.mass>1.8?1.8:1.2,s=project(e.x,e.y+h,e.z),d=Math.hypot(e.x-p.x,e.z-p.z);G.lock={e,w:[e.x,e.y+h,e.z],x:s.x,y:s.y,r:Math.min(90,e.K.r*Cockpit.L.f/d),f:e.hp/e.max}}
  // swing both guns onto whoever is in front of them, then fire them in turn for as long as the trigger is held
  const e=hot,h=e?H_(e):0,d=e?Math.hypot(e.x-p.x,e.z-p.z):0;if(e){_b.set(e.x,e.y+h,e.z).sub(hood.position).applyQuaternion(_q.copy(hood.quaternion).invert());aimY=Math.atan2(_b.x,_b.z);aimX=-Math.atan2(_b.y,Math.hypot(_b.x,_b.z))}
  if(shoot){const loose=e?null:Brawl.stray();Brawl.shot();p.gun=(.1-u*.005)*(Rampage.on?.5:1);p.recoil=1;const w=wingGuns[side^=1];w.kick=1;w.fl.rotation.z=Math.random()*6;
    const A=new T.Vector3(0,.01,GUN_LEN+.45).applyEuler(w.g.rotation).add(w.g.position).multiply(hood.scale).applyQuaternion(hood.quaternion).add(hood.position),Bb=e?new T.Vector3(e.x+rr2(.7),e.y+h+rr2(.5),e.z+rr2(.7)):new T.Vector3(loose[0]+rr2(1),terrain(loose[0],loose[1])+.4+Math.random(),loose[1]+rr2(1));A.x+=p.vx*dt;A.z+=p.vz*dt;
    tracer(A,Bb,0xffd27a,p.vx,p.vz);if(e&&!e.car){Gore.spurt(Bb.x,Bb.y,Bb.z,e.vx,e.vz,3);if(e.small)e.w+=rr2(.25)}else if(e)sparks(Bb.x,Bb.y,Bb.z,4,.8);else puff(Bb.x,Bb.y,Bb.z,{life:.5,s:.3,s1:1.5,a:.4,vy:3});if(e)Sound.play.thunk();puff(A.x,A.y+.05,A.z,{life:.35,vx:p.vx*.9,vz:p.vz*.9,vy:1,s:.12,s1:.5,a:.22,c:'#8a7a6c'});Sound.play.gun();if(!e)return;const pl=e.type==='plated'&&!e.bare;if(pl&&Math.random()<.5){Sound.play.ping();sparks(Bb.x,Bb.y+.3,Bb.z,5,1.2)}const far=(e.K.still||e.type==='rig')&&d>82;if(far){if(Math.random()<.4)Sound.play.ping();if(!run.farSaid&&(run.farN=(run.farN||0)+1)>12){run.farSaid=1;say('Too far away. Get closer to hurt it.')}}hurtFoe(e,Brawl.bullet(e,4.6+u*2,pl)*(pl?.2:1)*(far?.08:1)*(has('guns')?1.2:1)*(Finds.set(3)?1.1:1))}
}
let im0=0,side=0,aimY=0,aimX=0;
// ---- rockets: the missile button. One in the tube, reloads by itself, faster when you kill ----
const rockets=Array.from({length:4},()=>{const m=new T.Mesh(build([[C(.09,.09,.8,7),'#d8cbb0',0,0,0,1.57],[new T.ConeGeometry(.1,.28,7),'#c2452d',0,0,.54,1.57],[B(.42,.03,.2),'#3a302b',0,0,-.34],[B(.03,.42,.2),'#3a302b',0,0,-.34]],.05),MAT);m.visible=false;scene.add(m);return{m,on:false}});
const mines=Array.from({length:10},()=>{const g=new T.Group();g.b=new T.Mesh(new T.BufferGeometry(),MAT);g.add(g.b);g.visible=false;scene.add(g);return g});
// what a monster leaves behind: a sac of acid. It swells, and it bursts
function burst_(m,k){const{x,y,z}=m.position;m.visible=false;for(let i=0;i<26*k;i++)puff(x+rr2(.7),y+.5,z+rr2(.7),{life:.5+Math.random()*.4,vx:rr2(11*k),vy:3+Math.random()*9*k,vz:rr2(11*k),g:20,s:.42,s1:.12,a:1,add:i%3?0:.5,c:i%4===0?'#8a1030':i%2?'#7cc81e':'#c8ff4a',k:1.7});for(let i=0;i<5;i++)puff(x+rr2(1),y+.8,z+rr2(1),{life:1.1,vy:1.6,vx:rr2(2),vz:rr2(2),s:1,s1:3.4,a:.45,c:'#6f9a2a'});const d=Math.hypot(x-p.x,z-p.z);Sound.play.gore(clamp(1.4-d/50,.2,1.3))}
const layEgg=m=>{const{x,y,z}=m.position;Gore.spurt(x,y+.5,z,0,0,5);Sound.play.gore(.4)};
function clearArms(){for(const r of rockets)r.on=r.m.visible=false;for(const m of mines)m.visible=false}
function fireRocket(){
  {const own=Rides.fire();if(own!==undefined)return own}
  if(G.mode!=='run'||p.dead||run.rk<1)return false;if(p.rockets<=0){Sound.play.dry();return false}const r=rockets.find(q=>!q.on);if(!r)return false;run.rk=0;p.rockets--;run.fired=true;if(!save.rk){save.rk=1;store()}
  const fx=Math.sin(p.h),fz=Math.cos(p.h);r.on=r.m.visible=true;r.t=0;r.e=G.lock?G.lock.e:null;r.x=p.x+fx*3.2+fz*.9;r.z=p.z+fz*3.2-fx*.9;r.y=p.y+1.05;r.v=Math.max(30,p.speed+22);r.dx=fx;r.dz=fz;r.dy=.05;
  p.shake=Math.max(p.shake,.3);p.recoil=2;Sound.play.rocket();if(OPT.buzz&&navigator.vibrate)navigator.vibrate(35);for(let i=0;i<4;i++)puff(r.x,r.y,r.z,{life:.35,vx:p.vx+rr2(3),vz:p.vz+rr2(3),vy:-.5,s:.15,s1:.7,a:.2,c:'#8a7d70'});return true}
function stepArms(dt){
  const u=save.up.guns;if(run.rk<1){run.rk+=dt/(8.5-u*.8)*Rides.stat.reload*(has('rocket')?1.4:1)*(Craft.has('over')?1.6:1);if(run.rk>=1){run.rk=1;Sound.play.ready()}}
  for(const r of rockets)if(r.on){r.t+=dt;r.v=Math.min(125,r.v+90*dt);let e=r.e;if(e&&!e.alive)e=r.e=null;
    if(e){const h=e.type==='rig'?3:1.1,X=e.x+e.vx*.06-r.x,Y=e.y+h-r.y,Z=e.z+e.vz*.06-r.z,D=Math.hypot(X,Y,Z)||1,k=Math.min(1,(4+r.t*22)*dt);r.dx+=(X/D-r.dx)*k;r.dy+=(Y/D-r.dy)*k;r.dz+=(Z/D-r.dz)*k;const l=Math.hypot(r.dx,r.dy,r.dz);r.dx/=l;r.dy/=l;r.dz/=l}else r.dy-=.12*dt;
    let hit=false;const n=4;for(let i=0;i<n&&!hit;i++){r.x+=r.dx*r.v*dt/n;r.y+=r.dy*r.v*dt/n;r.z+=r.dz*r.v*dt/n;for(const o of G.foes)if(o.alive&&Math.hypot(o.x-r.x,o.z-r.z)<o.K.r+.9&&r.y<o.y+(o.type==='rig'?8:3.5)){hit=true;break}if(r.y<terrain(r.x,r.z)+.1||r.t>.12&&!free(r.x,r.z,.1)&&r.y<terrain(r.x,r.z)+3)hit=true}
    r.m.position.set(r.x,r.y,r.z);r.m.lookAt(r.x+r.dx,r.y+r.dy,r.z+r.dz);puff(r.x-r.dx*.6,r.y,r.z-r.dz*.6,{life:.7,s:.15,s1:.8,a:r.t<.12?0:.3,c:'#9a8d80'});puff(r.x-r.dx*.5,r.y,r.z-r.dz*.5,{life:.1,s:.7,s1:.3,a:1,add:1,c:'#ffb04a',k:3});
    if(hit||r.t>2.4){r.on=r.m.visible=false;explode(r.x,r.y,r.z,1.3);const d=Math.hypot(r.x-p.x,r.z-p.z);Sound.play.boom(clamp(1.1-d/150,.3,1));p.shake=Math.max(p.shake,clamp(.6-d/70,0,.5));for(const o of[...G.foes])if(o.alive){const q=Math.hypot(o.x-r.x,o.z-r.z);if(q<9+o.K.r&&q<o.K.r+4)Brawl.crack(o,1);if(q<9+o.K.r)hurtFoe(o,(85+u*16)*(1-Math.max(0,q-o.K.r)/12),true)}shockwave(r.x,r.z,15)}}
  for(const m of mines)if(m.visible){m.age+=dt;if(m.fall){m.vy-=20*dt;m.position.y+=m.vy*dt;const g=terrain(m.position.x,m.position.z);m.age=0;if(m.position.y<=g){m.position.y=g;m.fall=0}else continue}if(!m.ok){m.ok=1;m.b.geometry=Nest.blister()}{const q=1+.13*Math.sin(m.age*(m.fuse?9+m.age*9:7)),w=Math.min(1,.3+m.age*2.4);m.b.scale.set(q*w,(2-q)*w,q*w)}const d=Math.hypot(m.position.x-p.x,m.position.z-p.z);if(m.age>16||d>150&&m.age>4){m.visible=false;continue}
    if(m.fuse&&m.age>m.fuse&&!(d<2.5&&p.y<m.position.y+1.6)){burst_(m,.8);if(d<6.5&&!p.dead){hurt(5+G.L*.3,'Burned by a blister',m.position);hurtTire(Math.random()*4|0,.3);p.shake=.4}continue}
    if(m.age>(m.fuse?.2:.5)&&d<2.5&&p.y<m.position.y+1.6&&!p.dead){burst_(m,1.2);hurt(8+G.L*.3,'Drove over a blister');hurtTire(Math.random()*2|0,.6);p.shake=.6;shockwave(m.position.x+rr2(2),m.position.z+rr2(2),12)}}
}
function packBrain(dt){
  {const v=p.speed>6?Math.atan2(p.vx,p.vz):p.h,a=Math.atan2(Math.sin(v-run.fh),Math.cos(v-run.fh));run.fh+=a*Math.min(1,2.4*dt)}
  const act=G.foes.filter(e=>e.alive&&!e.guard&&!e.flee&&!e.K.solo);const rank={wailer:6,worm:2,mother:2,leaper:3,mite:4,harpoon:0,flamer:0,plated:1,brute:2,bomber:3,buggy:4,biker:5,gunner:6};act.sort((a,b)=>rank[a.type]-rank[b.type]);run.lead=act.length;act.forEach((e,i)=>{e.slot=i;e.tail=!G.lesson&&act.length>1&&i%5===1&&!e.K.gun&&e.type!=='flamer'&&e.type!=='bomber'&&!e.name});
  // parked, or going round and round on one spot: they stop circling and take turns driving into you
  if(!run.at||Math.hypot(p.x-run.at[0],p.z-run.at[1])>190){run.at=[p.x,p.z];run.idle=0}run.still=p.speed<8&&!p.dead?Math.min(2,(run.still||0)+dt):Math.max(0,(run.still||0)-dt*3);run.idle=!G.lesson&&!p.dead&&act.length?run.idle+dt*(p.speed<7?4:1):0;const duck=run.idle>20;if(duck&&!run.duckSaid){run.duckSaid=1;say('Keep moving! They eat what sits still.',WARN,true)}
  if(duck){run.duckT=(run.duckT||0)-dt;if(run.duckT<0){run.duckT=1.6;const e=act.filter(e=>!(e.duck>0)&&Math.hypot(e.x-p.x,e.z-p.z)<90).sort((a,b)=>Math.hypot(b.x-p.x,b.z-p.z)-Math.hypot(a.x-p.x,a.z-p.z))[0];if(e){e.duck=4;Sound.play.growl(1)}}}
  // one attack at a time, always announced
  run.atk-=dt;if(run.atk<0&&act.length&&!p.dead){const c=act.filter(e=>e.atk<=0&&!(e.rush>0||e.tell>0||e.open>0||e.dive>0)&&e.type!=='gunner'&&e.type!=='flamer'&&e.type!=='harpoon'&&Math.hypot(e.x-p.x,e.z-p.z)<60&&(e.x-p.x)*Math.sin(run.fh)+(e.z-p.z)*Math.cos(run.fh)>(e.tail?-30:3));run.atk=1;
    if(c.length){const e=pick(c);run.atk=(Math.max(1.7,3.9-G.L*.2)+Math.random()*1.2)/(1+clamp(act.length-3,0,10)*.1);
      if(e.type==='biker'||G.L>1.8&&e.type==='buggy'&&Math.random()<.45){const m=mines.find(q=>!q.visible);if(m){m.visible=true;m.fall=0;m.age=0;m.fuse=e.type==='biker'?1.5:0;m.scale.setScalar(m.fuse?.6:1);const x=e.x-Math.sin(e.h)*3,z=e.z-Math.cos(e.h)*3;m.position.set(x,terrain(x,z),z);layEgg(m)}}
      else{e.rear=e.tail&&(e.x-p.x)*Math.sin(run.fh)+(e.z-p.z)*Math.cos(run.fh)<-4?1:0;e.tell=newbie()?1.1:.8;Sound.play.growl(1.3,1.45)}}}
}

function poseGuns(dt){for(const w of wingGuns){w.kick*=Math.exp(-17*dt);w.body.position.z=-w.kick*.13;w.fl.visible=w.kick>.5;const k=Math.min(1,14*dt);w.g.rotation.y+=(clamp(aimY,-.52,.52)-w.g.rotation.y)*k;w.g.rotation.x+=(clamp(aimX,-.16,.1)-w.g.rotation.x)*k}if(!Brawl.tgt){aimY*=Math.exp(-5*dt);aimX*=Math.exp(-5*dt)}}
// swarms turn up wherever you drive, except where a job needs the quiet or brings its own
const roam=()=>{const M=G.mission&&!G.homeward&&G.mission.kind;if(G.lesson||M==='race'||M==='cull'||M==='hold'||run.driven<120)return false;if(Math.hypot(HAVEN.x-p.x,HAVEN.z-p.z)<230)return false;for(const e of G.foes)if(e.alive&&Math.hypot(e.x-p.x,e.z-p.z)<240)return false;return true};
function stepRules(dt){
  run.pay=Math.min(run.pay??9,HARD[OPT.hard].pay);
  stepZone();if(G.lesson)Lesson.pre();
  G.time-=dt;Storm.step(dt);
  if(G.time<30&&!run.w1){run.w1=true;Sound.play.alarm();say('Storm coming. Head home now!',WARN,true)}
  U.uFlash.value*=Math.exp(-7*dt);
  G.comboT-=dt;if(G.comboT<=0)G.combo=0;
  if(!p.dead)for(const c of G.caches)if(!c.got&&!c.boss&&!c.task&&Math.hypot(c.x-p.x,c.z-p.z)<7.5&&p.y<terrain(c.x,c.z)+5){c.got=true;c.m.visible=c.m.beam.visible=false;G.got++;if(G.mission)G.mission.done++;const n=Math.round(70+G.L*12+fromHome(c.x,c.z)*.04);G.scrap+=n;run.caches+=n;Biomes.gain(landAt(c.x,c.z),2);Sound.play.pickup();for(let i=0;i<20;i++)puff(c.x+rr2(1),p.y+1,c.z+rr2(1),{life:.8,vx:rr2(8),vy:2+Math.random()*8,vz:rr2(8),s:.3,s1:.1,a:1,add:1,c:'#6fe3f2',k:2});
    p.hull=Math.min(p.maxHull,p.hull+p.maxHull*.08);if(!G.lesson)p.rockets=Math.min(p.maxRockets,p.rockets+2);run.spawn=Math.min(run.spawn,save.day>1?1.5:5);
    if(G.lesson);else if(G.free){const w=wildCache(p.x,p.z,500,2400);if(w)setCache(G.caches.indexOf(c),{...w,got:false})}
    else if(G.got===G.caches.length)Missions.all()}
  for(const m of pickups)if(m.on){m.age+=dt;m.rotation.y+=dt*3;const dx=p.x-m.position.x,dz=p.z-m.position.z,d=Math.hypot(dx,dz),pull=d<24&&!p.dead,ty=pull?p.y+1:terrain(m.position.x,m.position.z)+1.5+Math.sin(G.t*2.6+m.ph)*.28;m.position.y+=(ty-m.position.y)*Math.min(1,10*dt);m.halo.material.rotation=G.t*.6;
    // close enough and it flies to you, faster and faster
    if(pull){const s=Math.min(1,dt*(18+p.speed*1.25+(24-d)*1.2)/Math.max(d,.1));m.position.x+=dx*s;m.position.z+=dz*s;if(Math.random()<dt*14)puff(m.position.x,m.position.y,m.position.z,{life:.3,s:.2,s1:.04,a:.9,add:1,c:'#ffd27a',k:2})}if(d<3&&!p.dead){m.on=m.visible=false;if(m.fix&&m.fix[0]==='m'){Biomes.got(+m.fix[1]);continue}if(m.fix==='boost'){p.tank=Math.min(1,p.tank+.45);Sound.play.repair();}else if(m.fix==='ammo'){p.rockets=Math.min(p.maxRockets,p.rockets+2);Sound.play.repair();}else if(m.fix)Kit.take(m.fix);else{const n=Math.round(6+G.L*1.6);G.scrap+=n;run.style+=n;Sound.play.scrap()}}else if(m.age>40&&!m.keep)m.on=m.visible=false}
  // monsters keep coming
  const alive=G.foes.filter(e=>e.alive&&!e.guard&&!e.flee&&!e.K.free).length,siege=run.siege=G.mission&&G.mission.kind==='hold'&&G.mission.in&&!G.homeward;
  if(run.wave>0){run.stag-=dt;if(run.stag<0&&!p.dead){run.stag=run.pack[run.wave-1]==='biker'?.07:.14;if(spawnPack(run.pack[run.wave-1])){run.wave--;if(!run.met){run.met=true;}}}}
  else if(alive){if(!run.fight)run.fk=run.kills;run.fight=true;run.fightT=(run.fightT||0)+dt;
    // the next wave pulls in before the last of this one is gone
    if(run.more>0&&alive<10&&!p.dead&&!Patrols.fight&&(run.moreT=(run.moreT||0)-dt)<0){run.more--;run.moreT=2;run.pack=muster(run.msize);run.wave=run.pack.length;run.stag=0}}
  else if(run.fight){run.fight=false;run.packs=(run.packs||0)+1;const n=run.kills-(run.fk||0);if(!p.dead&&n>0){award((12+Math.min(n,20)*1.1)*loot());Biomes.gain(landAt(p.x,p.z),1+(n>2?1:0));if(p.hull<p.maxHull*.65)drop(p.x+Math.sin(p.h)*26,p.z+Math.cos(p.h)*26,true);if(!G.lesson&&Kit.flat()&&!save.kit.spare&&Math.random()<.6)drop(p.x+Math.sin(p.h)*30,p.z+Math.cos(p.h)*30,'spare')}run.more=0;run.spawn=(newbie()?4:1)+Math.random()*2}
  else if(siege){run.spawn-=dt;if(run.spawn<0&&!p.dead){run.pack=muster(Math.min(6,1.5+G.L*.5));run.wave=run.pack.length;run.size=run.wave;run.stag=0;run.spawn=12}}
  else if(roam()){run.spawn-=dt;if(run.spawn<0&&!p.dead){const war=(run.packs||0)%4===3;run.pack=muster(Math.min(8,save.day===1&&newbie()?1.7+G.got*.5:(3.2+G.L*.45)*(war?1.35:1)*(newbie()?.75:1)*(Regions.calm(p.x,p.z)?.6:1)));run.more=save.day===1&&newbie()?1:war?5:newbie()?2:3;run.msize=Math.min(7,(2.4+G.L*.4)*(newbie()?.8:1));run.moreT=2.5;run.wave=run.pack.length;run.size=run.wave;run.stag=0;run.spawn=12;run.met=true;if(!(war&&run.more>1))Sound.play.roar(.3);if(war&&run.more>1){Sound.play.roar();Coach.shout('They smell you!',{c:WARN,big:.6,life:1.6})}}}
  G.foes=G.foes.filter(e=>e.alive);
  for(const q of areaOf(placeMap,p.x,p.z))if(!run.seen[q.n]&&Math.hypot(q.x-p.x,q.z-p.z)<q.r+20){run.seen[q.n]=1;const first=!save.found.includes(q.n);if(first){save.found.push(q.n);store();G.scrap+=25;run.style+=25;run.places=(run.places||0)+1}}
  Chart.visit(p.x,p.z);
  const dh=Math.hypot(HAVEN.x-p.x,HAVEN.z-p.z),inTown=dh<HAVEN.r||Math.hypot(p.x+8,p.z+50)<62;// any side of the town wall is home
  if((G.homeward&&!G.lesson||G.free&&run.driven>400)&&inTown&&!p.dead||Regions.safe()&&!p.dead)return finish(true);
  // giving up: stop at the gate and keep what you found
  if(!G.homeward&&!G.free&&!G.lesson&&run.driven>600&&(inTown||dh<HAVEN.r+14)&&!p.dead){if(p.speed<4&&inTown)return finish(true,true);run.quit=1}else run.quit=0;
  // first-drive prompts
  G.hint='';if(!G.lesson&&!save.rk&&G.lock&&!G.lock.e.small&&run.rk>=1&&run.fight)G.hint=!Coach.touch()?(OPT.auto?'Press Space':'Press F')+' to fire a missile':Pad.on?'Press the missile button':'Tap the screen to fire a missile';if(im0>0&&p.speed<6&&!p.dead)G.hint=p.rev>BACK?'':!Coach.touch()?'Hold S to back out':Pad.on?'Hold BRAKE to back out':'Hold REVERSE to back out';
  Biomes.step(dt);Patrols.step(dt);if(run.quit)G.hint='Stop here to give up the job';if(!G.lesson){Quests.step(dt);Missions.step(dt);if(G.mode==='run'){Finds.step(dt);Craft.step(dt)}if(G.mode==='run')Regions.step(dt);if(G.mode!=='run')return}Life.step(dt);Kit.step(dt);if(G.mode!=='run')return;
  if(run.teach===0){G.hint=!Coach.touch()?'Hold W to go':Pad.on?'Hold GAS to go':'Slide your right thumb up to go';if(p.speed>12){run.teach=1;run.tt=0}}
  else if(run.teach===1){G.hint=!Coach.touch()?'A and D to steer':Pad.on?'Turn the wheel to steer':'Slide your left thumb to steer';run.tt+=(Math.abs(p.steer)+.12)*dt;if(run.tt>1){run.teach=2;run.tt=0}}
  else if(run.teach===2&&p.speed>22){G.hint=!Coach.touch()?'Hold Shift to boost':Pad.on?'Hold BOOST to go faster':'Slide up into the red to boost';run.tt+=dt;if(p.b>.8||run.tt>7){run.teach=9;save.taught=true;store()}}
  // markers
  // current goal: home, or the nearest cache. Keep it until another is clearly closer, so the arrow never flits between two
  if(G.homeward){const h=Regions.shelter();G.goal={x:h.x,z:h.z,c:'#9be886'}}
  else{const at=c=>c.boss?G.foes.find(f=>f.type==='rig'):c,D=c=>{const e=!c.got&&!c.later&&at(c);return e?Math.hypot(e.x-p.x,e.z-p.z):1e9};let b=null,bd=1e9;for(const c of G.caches){const d=D(c);if(d<bd){bd=d;b=c}}
    if(b&&(!run.goal||D(run.goal)*.7>bd))run.goal=b;const g=b&&run.goal,e=g&&at(g);G.goal=e?{x:e.x,z:e.z,c:g.boss?'#ff7a4a':'#6fe3f2'}:null}
  if(!G.homeward){const q=Regions.goal();if(q)G.goal=q}
  Biomes.guide(dt);if(G.lesson)Lesson.step(dt);else if(!Kit.busy)Coach.step(dt);
  stepRadio(dt);
  let near_=0;for(const e of G.foes)if(!e.guard&&Math.hypot(e.x-p.x,e.z-p.z)<110)near_++;Sound.setHeat(clamp(near_*.35+(G.homeward?.4:0)+(storm>.1?.3:0)+(Quests.fort.q&&Quests.fort.said?.3:0),.1,1));
}
function step(dt){
  if(G.lesson)Lesson.waiting();if(Coach.still(dt))return;if(run.slo>0){run.slo-=dt;dt*=.32}dt*=slow;G.t+=dt;U.uTime.value+=dt;stepPlayer(dt);packBrain(dt);for(const e of G.foes)if(e.alive){stepFoe(e,dt);if(e.alive)Beast.pose(e,dt)}Gore.step(dt);Rampage.step(dt);Brawl.step(dt);stepGun(dt);Rides.step(dt);stepArms(dt);poseGuns(dt);stepRules(dt);Weather.step(dt,p,storm);stepFx(dt);if(G.mode==='run')Meet.step(dt);
  if(p.dead&&G.mode==='run'){p.dead+=dt/slow;if(p.dead>2.6)finish(false)}
}

function setCache(i,c){const m=cacheMeshes[i];G.caches[i]=c;m.position.set(c.x,terrain(c.x,c.z),c.z);m.visible=m.beam.visible=true;c.m=m}
// ---- scrap spent on the road: what you carry first, then the bank ----
const cash=()=>G.scrap+save.bank,pay=n=>{const a=Math.min(n,G.scrap);G.scrap-=a;run.spent=(run.spent||0)+a;save.bank-=n-a;store()};
// drive on from any card that stopped the car: people, outposts, field repairs
function leaveShop(){if(G.mode!=='shop')return;G.mode='run';p.inv=2.5;show(null);last=0;run.spawn=Math.max(run.spawn,5);Sound.resume()}
// ---- end of a run ----
const $=id=>document.getElementById(id);
// bail: came home without doing the job. The scrap is kept, but there is no pay and the day is not over
function finish(ok,bail){
  if(ok&&!G.free)Regions.wrap();
  G.mode='over';G.moving=false;G.hint='';G.lock=null;slow=1;const M=G.mission,pay=ok&&!bail?Missions.pay():0,rows=[];let total=G.scrap,left=G.free||bail?0:Math.max(0,Math.round(G.time));
  const bd=run.badges||[];if(pay){total+=pay;rows.push([M.title,pay])}if(run.caches)rows.push(['Caches',run.caches]);rows.push(['Monsters and salvage',G.scrap+(run.spent||0)+(run.banked||0)-run.caches-bd.length*60-(run.places||0)*25]);if(run.places)rows.push(['New places found: '+run.places,run.places*25]);if(bd.length)rows.push([(bd.length>1?'Badges: ':'Badge: ')+bd.join(', '),bd.length*60]);if(run.spent)rows.push(['Spent on supplies',-run.spent]);if(run.banked)rows.push(['Banked at an outpost',-run.banked]);
  if(ok){if(!G.free&&!bail){const b=left*2;total+=b;rows.push(['Time to spare, '+Cockpit.clock(left),b])}Sound.play.win()}else{total=Math.floor(total/2);rows.push(['Lost in the wreck',total-G.scrap])}
  if(ok&&has('trade')){const b=Math.round(total*.15);total+=b;rows.push(['Ada\'s prices',b])}if(ok&&Finds.set(4)){const b=Math.round(total*.1);total+=b;rows.push(['Lost records',b])}if(run.finds&&run.finds.length)rows.push(['Found: '+run.finds.join(', '),'★']);if(ok&&!G.free&&p.hull>p.maxHull*.9)save.st.clean++;const joined=ok?Quests.home():'';Quests.clear();Missions.clear();
  if(ok&&run.pay>1&&run.pay<9){const b=Math.round(total*(run.pay-1));total+=b;rows.push(['Hard road bonus',b])}
  const ores=Biomes.home(ok);Sound.setMode('menu');const day=save.day;save.bank+=total;let ending=false;
  const big=M&&M.kind==='rig';if(ok&&!G.free&&!bail){save.best=Math.max(save.best,day);if(big&&++save.rigs>1&&!save.won)ending=save.won=true;save.day++}store();run.again=ok?null:M;$('again').textContent=G.free?'Straight back out':ok?'Next job':'Try that again';
  $('rTitle').textContent=ok?(G.free?'Back in Haven':bail?'Job left undone':ending?'The road is open':'Day '+day+' survived'):run.why||'Wrecked';
  $('rNote').textContent=ok?(G.free?(run.driven/1000).toFixed(1)+' km driven, '+G.got+(G.got===1?' cache':' caches')+' found, '+run.kills+' monsters killed.':bail?'The scrap is yours. The job is still on the board.':ending?'Two war rigs burned, '+day+' storms beaten. Haven has enough to move the whole town to green country, and you drove every mile of it. The wastes go on if you want more.':big?M.who+' is smoking in a ditch. '+tale():tale()||'The gate shut behind you with the ash already falling.'):'Haven dragged you back. Half the scrap made it.';if(joined)$('rNote').innerHTML='<b>'+joined+'</b>';
  $('rRows').innerHTML=rows.map(([a,b])=>`<div><span>${a}</span><b>${b==='★'?b:(b<0?'−':'+')+Math.abs(b)}</b></div>`).join('')+ores+`<div class="sum"><span>Banked</span><b>${total}</b></div>`;
  show('result');
}
// ---- menus ----
function show(id){for(const s of document.querySelectorAll('.screen'))s.hidden=s.id!==id;$('pauseBtn').hidden=!!id;document.body.dataset.screen=id||'run';Promise.resolve().then(tighten)}
// last resort before anything scrolls or clips: if this phone draws the text bigger than expected, shrink this one card a little
function tighten(){const c=document.querySelector('.screen:not([hidden]) .card');if(!c)return;c.style.removeProperty('--k');if(SCR.w<SCR.h*1.25)return;const L=[c,...c.querySelectorAll('.rows:not(.long),#rRows,.up,.paint button')].filter(e=>e.offsetParent),over=()=>L.some(e=>e.scrollHeight>e.clientHeight+3);for(let k=UI.k,n=0;n<9&&over();n++)c.style.setProperty('--k',(k*=.965).toFixed(3))}
addEventListener('resize',()=>setTimeout(tighten,60));document.fonts&&document.fonts.ready.then(tighten);
function hub(){Biomes.hide();TINT.w.fill(0);Patrols.clear();Finds.clear();Regions.clear();G.cabin=false;G.lesson=false;Tour.close();Weather.calm();hood.visible=false;hero.visible=true;for(const e of G.foes)e.m.visible=false;G.foes=[];clearArms();for(const m of cacheMeshes)m.visible=m.beam.visible=false;for(const m of pickups)m.on=m.visible=false;storm=0;Quests.clear();Missions.clear();Life.clear();Car.dress(hero,save.up);paintHood()}
function title(){G.mode='title';hub();setMood(MOODS[0]);Sound.setMode('menu');$('go').textContent=save.day>1||save.bank?'Continue, day '+save.day:save.tut&&!save.taught?'Play':'Start driving';$('fresh').hidden=!(save.day>1||save.bank);$('best').textContent=save.best?'Best: '+save.best+(save.best>1?' days':' day')+' survived, '+save.kills+' monsters killed'+(Regions.share()?', '+Regions.share()+'% explored':''):'Ten days. Two war rigs. One way out.';News.badge();show('title')}
let bay='ups';
function garage(){
  Coach.visited();G.mode='garage';hub();setMood(MOODS[(save.day-1)%4]);Sound.setMode('menu');$('bank').textContent=save.bank;
  $('brief').textContent='';
  $('ups').innerHTML=bay==='gear'?Biomes.html():bay==='plans'?Craft.html():bay==='kit'?Kit.html():upsHtml(save.bank);$('ups').classList.toggle('long',bay==='plans');for(const b of document.querySelectorAll('#garage nav button')){b.classList.toggle('on',b.dataset.bay===bay);b.classList.toggle('new',b.dataset.bay==='gear'?Biomes.can():b.dataset.bay==='plans'&&Craft.ready())}show('garage');
}
const GIVES={
  engine:l=>'Top speed '+mph(l)+(l>4?'':' to '+mph(l+1))+' mph',
  armor:l=>'Health '+Math.round((100+l*35)*Rides.stat.hp)+(l>4?'':' to '+Math.round((135+l*35)*Rides.stat.hp)+', harder rams'),
  cooling:l=>'Boost lasts '+lasts(l)+(l>4?'':' to '+lasts(l+1))+' seconds',
  guns:l=>l>4?'Full power, '+(6+l+Rides.stat.missiles)+' missiles':'Guns '+Math.round(200/(4.6+l*2))+'% stronger, '+(7+l+Rides.stat.missiles)+' missiles',
  tires:l=>l>4?'Best grip, hard to burst':'More grip, harder to burst'},mph=l=>Math.round((43+l*2.4)*MPH*Rides.stat.top),lasts=l=>((1+l*.26)/.17*Rides.stat.tank/(has('boost')?.75:1)).toFixed(0);
function upsHtml(cash){return Object.entries(UP).map(([k,v])=>{const l=save.up[k],c=COST[l];return`<button class="up" data-k="${k}" ${l>4?'disabled':''} ${c>cash?'data-poor':''}><span class="n">${v.name}<span class="d">${GIVES[k](l)}</span></span><span class="pips">${[0,1,2,3,4].map(i=>`<i${i<l?' class="on"':''}></i>`).join('')}</span><span class="c">${l>4?'Max':c}</span></button>`}).join('')}
setInterval(()=>{if(G.mode==='garage'&&Biomes.building&&!$('garage').hidden){Biomes.ready();if(!save.build){Sound.play.win();const y=$('ups').scrollTop;garage();$('ups').scrollTop=y}else{const q=$('buildT');if(q)q.textContent=Biomes.left()}}},500);
for(const b of document.querySelectorAll('#garage nav button'))b.onclick=()=>{Sound.play.click();Craft.leave();bay=b.dataset.bay;garage();$('ups').scrollTop=0};
$('ups').onclick=e=>{const b=e.target.closest('.up');if(!b)return;if(b.dataset.kit){if(Kit.tapRow(b)){const k=b.dataset.kit;garage();const q=document.querySelector(`#ups [data-kit=${k}]`);if(q)q.classList.add('yes')}return}if(b.dataset.b){const id=b.dataset.b,r=Craft.tap(id);if(!r){Sound.play.deny();b.classList.remove('no');void b.offsetWidth;b.classList.add('no');return}Sound.play[r==='look'?'click':'buy']();const y=$('ups').scrollTop;garage();$('ups').scrollTop=y;const q=document.querySelector(`[data-b="${id}"]`);q.scrollIntoView({block:'nearest'});if(r!=='look')q.classList.add('yes');return}if(b.dataset.g){const g=b.dataset.g;if(!Biomes.buy(g)){Sound.play.deny();b.classList.remove('no');void b.offsetWidth;b.classList.add('no');return}Sound.play.buy();garage();document.querySelector(`[data-g="${g}"]`).classList.add('yes');return}const k=b.dataset.k,l=save.up[k],c=COST[l];if(l>4)return;if(save.bank<c){Sound.play.deny();b.classList.remove('no');void b.offsetWidth;b.classList.add('no');return}save.bank-=c;save.up[k]++;store();Sound.play.buy();garage();const n=document.querySelector(`[data-k=${k}]`);n.classList.add('yes');n.focus({preventScroll:true})};
const tap=(id,fn)=>$(id).onclick=()=>{Sound.init();Sound.play.click();fn()};
tap('go',()=>save.day>1||save.bank?Town.open():save.taught?Town.go('board'):Lesson.start());tap('learn',()=>Lesson.start());tap('guide',()=>Meet.book());
tap('drive',()=>{Craft.leave();Town.go('board')});tap('next',Town.open);tap('townOut',Town.back);tap('mapBack',Town.back);tap('again',()=>G.free?Kit.go(()=>startRun(true,false,null,run.from)):run.again?Kit.go(()=>startRun(false,false,run.again)):Town.go('board'));tap('take',()=>Kit.go(()=>startRun(false,false,Missions.chosen())));tap('boardBack',Town.back);tap('lotBack',Town.back);tap('resume',resume);tap('view',()=>{OPT.view=OPT.view==='behind'?'seat':'behind';keepOpt();resume()});tap('quit',()=>{if(G.lesson)return Lesson.skip();Sound.setMode('menu');Town.open()});tap('back',title);tap('bookBack',Town.back);
for(const b of document.querySelectorAll('#haven [data-tab]'))b.onclick=()=>{Sound.play.click();Book.set(b.dataset.tab)};
$('bookBody').onclick=e=>{const d=e.target.closest('[data-d]');if(d){const y=$('bookBody').scrollTop;Deco.wear(d.dataset.d);Sound.play.buy();Book.draw();$('bookBody').scrollTop=y;return}const b=e.target.closest('[data-p]');if(!b)return;save.paint=b.dataset.p;store();Sound.play.buy();Car.dress(hero,save.up);paintHood();Book.draw()};for(const b of document.querySelectorAll('#haven [data-tab]'))b.onclick=()=>{Sound.play.click();Book.set(b.dataset.tab);tighten()};
tap('fresh',()=>{$('fresh').hidden=true;$('sure').hidden=false});tap('keep',()=>{$('sure').hidden=true;$('fresh').hidden=false});tap('wipe',()=>{save=fresh();Finds.wipe();Chart.load();store();$('sure').hidden=true;title()});
$('bigChart').onclick=Regions.tapMap;tap('mapGo',Regions.mark);tap('mapZoom',Regions.zoom);tap('outBack',Town.back);$('outRows').onclick=e=>{const b=e.target.closest('[data-o]');if(b){Sound.init();Sound.play.click();Kit.go(()=>startRun(true,false,null,Regions.from(+b.dataset.o)))}};tap('postGo',leaveShop);tap('postBank',()=>{Regions.bankIt();Sound.play.buy();Regions.card()});tap('postFix',Kit.service);Kit.wire();tap('postEnd',()=>{G.mode='run';finish(true)});$('chart').onclick=()=>{Sound.play.click();Chart.flip($('chart'))};Chart.load();
// ---- settings: four tabs. Sliders act as you drag them; the other rows step to their next value when tapped ----
const keepOpt=()=>{try{localStorage.setItem('ash.opt',JSON.stringify(OPT))}catch(e){}},pct=v=>v?v+'%':'Off',applyOpt=()=>{Sound.levels(OPT.vol,OPT.sfx,OPT.mus);setPicture();Light.apply(OPT.light)};
const slide=(k,n,lo,hi,say_=pct)=>({k,n,lo,hi,say:say_}),step_=(k,n,opts)=>({k,n,opts}),rate=v=>v+'%';
const SET={
  sound:[slide('vol','Volume',0,100),slide('sfx','Engine and effects',0,100),slide('mus','Music',0,100)],
  controls:[step_('pad','Buttons',[['on','Shown'],['hidden','Hidden'],['slide','Off, slide thumbs']]),{...slide('see','See-through',0,85),when:()=>OPT.pad==='on'},{...slide('size','Button size',80,130,rate),when:()=>Pad.on},step_('auto','Guns',[[1,'Fire by themselves'],[0,'Hold a Fire button']]),step_('coast','Let go to slow down',[[1,'On'],[0,'Off']]),slide('turn','Steering speed',50,170,rate),{...slide('push','Speed slide',50,170,rate),when:()=>!Pad.on},step_('swap','Steer with',[[0,'Left thumb'],[1,'Right thumb']]),step_('buzz','Vibration',[[1,'On'],[0,'Off']])],
  screen:[step_('view','View',[['seat','Driver\'s seat'],['behind','Behind the car']]),step_('gore','Gore',[[1,'Full'],[0,'Less']]),step_('shake','Camera shake',[[1,'Full'],[.4,'Less'],[0,'None']]),step_('rush','Speed effects',[[1,'Full'],[.5,'Less'],[0,'Off']]),step_('flash','Bright flashes',[[1,'Full'],[0,'Softer']]),step_('pic','Picture',[['auto','Automatic'],['sharp','Sharpest'],['smooth','Smoothest']]),step_('light','Lighting',[['auto','Automatic'],['full','Full'],['simple','Simple'],['off','Off']])],
  game:[step_('hard','Monsters',[[0,'Easy'],[1,'Normal'],[2,'Hard']]),step_('radio','Radio messages',[[1,'Normal'],[1.7,'Stay longer']]),step_('arrow','Arrow over the car',[['off','Off'],['on','On']])]};
let optBack='title',optTab='sound';
function optDraw(){for(const b of document.querySelectorAll('[data-opt]'))b.classList.toggle('on',b.dataset.opt===optTab);$('fit').hidden=optTab!=='screen';$('creds').hidden=optTab!=='sound';
  $('optRows').innerHTML=SET[optTab].map((o,i)=>o.when&&!o.when()?'':o.opts?o.k==='buzz'&&!navigator.vibrate?'':`<button data-o="${i}"><span>${o.n}</span><b>${(o.opts.find(q=>q[0]===OPT[o.k])||o.opts[0])[1]}</b></button>`:
    `<label><span>${o.n}</span><input type="range" data-s="${i}" min="${o.lo}" max="${o.hi}" step="5" value="${OPT[o.k]}" style="--f:${(OPT[o.k]-o.lo)/(o.hi-o.lo)}"><b>${o.say(OPT[o.k])}</b></label>`).join('')+(optTab==='game'?'<button data-o="reset"><span>Put every setting back</span><b>Reset</b></button>':'')}
function options(from){optBack=from;optDraw();show('options');fullText()}
for(const b of document.querySelectorAll('[data-opt]'))b.onclick=()=>{Sound.init();Sound.play.click();optTab=b.dataset.opt;optDraw();tighten()};
$('optRows').oninput=e=>{const t=e.target,o=SET[optTab][t.dataset.s];if(!o)return;Sound.init();OPT[o.k]=+t.value;t.style.setProperty('--f',(OPT[o.k]-o.lo)/(o.hi-o.lo));t.nextElementSibling.textContent=o.say(OPT[o.k]);applyOpt();keepOpt()};
$('optRows').onchange=e=>{const o=SET[optTab][e.target.dataset.s];if(o)Sound.play[o.k==='vol'||o.k==='sfx'?'ready':'click']()};// let go of a slider: hear how loud it is now
$('optRows').onclick=e=>{const b=e.target.closest('[data-o]');if(!b)return;Sound.init();if(b.dataset.o==='reset')Object.assign(OPT,DEFAULTS);else{const o=SET[optTab][b.dataset.o],i=o.opts.findIndex(q=>q[0]===OPT[o.k]);OPT[o.k]=o.opts[(i+1)%o.opts.length][0];if(o.k==='buzz')buzz(40)}applyOpt();Sound.play.click();keepOpt();optDraw();tighten()};
tap('newsBtn',News.open);tap('newsBack',title);tap('optBack',()=>optBack==='paused'?show('paused'):optBack==='town'?Town.open():title());for(const b of document.querySelectorAll('.opts'))b.onclick=()=>{Sound.init();Sound.play.click();options(b.closest('.screen').id)};
// real full screen where the browser allows it (iPhones do not); elsewhere the button stays hidden
const root=document.documentElement,goFull=root.requestFullscreen||root.webkitRequestFullscreen,isFull=()=>document.fullscreenElement||document.webkitFullscreenElement;
function fullText(){for(const b of document.querySelectorAll('.full')){b.hidden=!goFull||!(document.fullscreenEnabled||document.webkitFullscreenEnabled);b.textContent=isFull()?'Leave full screen':'Full screen'}}
for(const b of document.querySelectorAll('.full'))b.onclick=()=>{Sound.init();try{const r=isFull()?(document.exitFullscreen||document.webkitExitFullscreen).call(document):goFull.call(root);if(r&&r.then&&!isFull())r.then(SCR.lock,()=>{});if(r&&r.catch)r.catch(()=>{for(const q of document.querySelectorAll('.full'))q.hidden=true})}catch(e){b.hidden=true}};
for(const e of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(e,fullText);fullText();
// menus are drawn for a phone 393 points tall on its side; shorter screens (small phones, Display Zoom) get the same layout, scaled
const UI={k:1};function scaleMenus(){const k=SCR.w>SCR.h*1.25?clamp(SCR.h/393,.7,1):1;if(k!==UI.k){UI.k=k;root.style.setProperty('--k',k.toFixed(3))}}scaleMenus();addEventListener('resize',scaleMenus);
// is the page boxed in below the app's bar, or running edge to edge?
function fit(){
  SCR.update();scaleMenus();
  const L=Cockpit.L,w=SCR.w,h=SCR.h,a=Math.max(screen.width,screen.height),b=Math.min(screen.width,screen.height),sh=w>h?b:a;
  document.body.classList.toggle('boxed',!L.st&&navigator.maxTouchPoints>0&&sh-h>50);
  $('fit').textContent='Display '+Math.round(w)+' x '+Math.round(h)+' of '+(w>h?a+' x '+b:b+' x '+a)+', top inset '+Math.round(L.st||0)+'. Last drive: '+Math.round(1000/driveAvg)+' fps, sharpness '+quality;
}
setInterval(fit,1000);
function pause(){if(G.mode!=='run')return;$('quit').textContent=G.lesson?'Skip the lesson':'Abandon run';$('pTitle').textContent=G.lesson?'Driving lesson':G.free?'Free roam':G.mission?G.mission.title:'Day '+save.day;$('pJob').textContent=G.mission?G.mission.text:'';G.mode='pause';touches={};for(const k in keys)keys[k]=false;Sound.drive({speed:0,throttle:0,boost:0,slip:0,storm:0,on:false});store();$('log').innerHTML=(run.log||[]).slice(0,3).map(m=>'<li>'+m.t+'</li>').join('')||'<li>Nothing yet.</li>';show('paused');Chart.draw($('chart'))}
function resume(){if(G.mode==='pause'){G.mode='run';show(null);last=0;Sound.resume()}}
// pause as soon as a finger lands: iPhones send no click while another finger is down, and while driving one always is
$('pauseBtn').onclick=pause;$('pauseBtn').onpointerdown=e=>{e.preventDefault();Sound.init();pause();Sound.play.click()};for(const ev of['touchstart','touchend'])$('pauseBtn').addEventListener(ev,e=>e.preventDefault(),{passive:false});
addEventListener('upright',()=>pause());
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();Sound.suspend()}else Sound.resume()});

// ---- input ----
// phones only unlock sound on a finished tap, and drop it again after calls or app switches
for(const ev of['pointerup','touchend','click','keydown'])addEventListener(ev,()=>{if(Sound.state()!=='running')Sound.init()},true);
const hud=Cockpit.canvas;
hud.onpointerdown=e=>{e.preventDefault();if(G.mode!=='run')return;Sound.init();const r=SCR.rect(hud),x=SCR.x(e)-r.left,y=SCR.y(e)-r.top;if(Pad.on){Pad.down(e.pointerId,x,y);try{hud.setPointerCapture(e.pointerId)}catch(_){}return}const b=Cockpit.L.rev,rev=!!b&&x>b.x&&y>b.y&&y<(b.bottom||1e9);if(OPT.coast&&!rev&&x<r.width/2===!!OPT.swap&&!p.spent)p.lever=Math.max(p.lever,Math.min(CRUISE,p.speed/(p.cruise||29)*.62+(p.speed>2?.06:0)));touches[e.pointerId]={side:x<r.width/2===!OPT.swap?-1:1,x:SCR.x(e),y:SCR.y(e),s:0,rev,t0:performance.now(),x0:SCR.x(e),y0:SCR.y(e)};if(rev&&OPT.buzz&&navigator.vibrate)navigator.vibrate(12);try{hud.setPointerCapture(e.pointerId)}catch(_){}};
hud.onpointermove=e=>{const t=touches[e.pointerId];if(!t||t.rev)return;if(Pad.on){const r=SCR.rect(hud);return Pad.move(e.pointerId,SCR.x(e)-r.left,SCR.y(e)-r.top)}const W=hud.clientWidth,H=hud.clientHeight,m=Math.min(W,H);
  if(t.side<0){const w=m*.17/(OPT.turn/100),d=SCR.x(e)-t.x;if(Math.abs(d)>w)t.x=SCR.x(e)-Math.sign(d)*w;t.s=clamp((SCR.x(e)-t.x)/w,-1,1)}else{const dy=SCR.y(e)-t.y,raw=p.lever-dy*OPT.push/100/clamp(H*.17,85,135);p.lever=clamp(raw,0,p.spent?Math.max(CRUISE,p.lever):1);t.over=raw<0?Math.min(40,(t.over||0)+dy):0;t.y=SCR.y(e)}};
hud.onpointerup=e=>{const t=touches[e.pointerId];if(!Pad.on&&t&&!t.rev&&performance.now()-t.t0<280&&Math.hypot(SCR.x(e)-t.x0,SCR.y(e)-t.y0)<14){const L=Cockpit.L,r=SCR.rect(hud),x=SCR.x(e)-r.left,y=SCR.y(e)-r.top;if(y<L.dashY+8*L.u||Math.hypot(x-L.W/2-L.A.wheel[0]*L.u,y-L.Y-L.A.wheel[1]*L.u)<40*L.u)fireRocket()}delete touches[e.pointerId]};hud.onpointercancel=hud.onlostpointercapture=e=>{delete touches[e.pointerId]};
// no finger on the glass means no button is down, whatever the browser forgot to say
for(const ev of['touchend','touchcancel'])document.addEventListener(ev,e=>{if(!e.touches.length)touches={}});
addEventListener('blur',()=>{touches={};for(const k in keys)keys[k]=false});
const MAP={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',Shift:'boost',' ':'gun'};
addEventListener('keydown',e=>{const k=MAP[e.key]||MAP[e.key.toLowerCase()];if(k&&G.mode==='run'){keys[k]=true;e.preventDefault()}if((e.key==='f'||e.key==='F'||e.key==='e'||e.key===' '&&OPT.auto)&&G.mode==='run'&&!e.repeat)fireRocket();if(e.key==='Escape'||e.key==='p')G.mode==='run'?pause():resume()});
addEventListener('keyup',e=>{const k=MAP[e.key]||MAP[e.key.toLowerCase()];if(k)keys[k]=false});
for(const ev of['touchmove','gesturestart'])document.addEventListener(ev,e=>{if(G.mode==='run')e.preventDefault()},{passive:false});

// ---- camera and drawing ----
function lens(cx,hor,f,W,H){const w=2*Math.max(cx,W-cx),h=2*Math.max(hor,H-hor);camera.fov=2*Math.atan(h/2/f)*57.2958;camera.aspect=w/h;camera.setViewOffset(w,h,w/2-cx,h/2-hor,W,H);PU.uPx.value=f*renderer.getPixelRatio()}
const TURN=new T.Quaternion(0,1,0,0);// half turn about y
let look=0,frame=0,sizeKey='',shown=0,slowAt=0,locked=false;renderer.shadowMap.autoUpdate=false;
function draw(dt){
  const W=hud.clientWidth,H=hud.clientHeight;if(!W||!H)return;const L=Cockpit.measure(W,H);if(L.flip)touches={};
  const inCar=G.cabin,h=inCar?L.glH:H,pr=Math.min(devicePixelRatio||1,quality),pz=L.pause,pb=pz.box||[pz.x-pz.r-6,pz.y-pz.r-6,pz.r*2+12,pz.r*2+12],sk=[W,H,L.Y,pr,inCar&&OPT.view,...pb].join();if(sk!==sizeKey){sizeKey=sk;renderer.setPixelRatio(pr);renderer.setSize(W,H,false);const s=renderer.domElement.style;s.width=W+'px';s.height=H+'px';const b=$('pauseBtn').style;b.left=pb[0]+'px';b.top=pb[1]+'px';b.width=pb[2]+'px';b.height=pb[3]+'px'}
  if(!OPT.flash){U.uFlash.value=Math.min(U.uFlash.value,.14)}
  Car.env(mood);
  setMood(mood,Math.max(storm,inCar?Weather.S.dust*.3:0),inCar?Weather.S.rain:0,inCar?Weather.S.haze:0);hemi.intensity*=(1+U.uFlash.value)*(inCar?1:1.25+mood.lamp*1.3);
  let fx=p.x,fz=p.z;
  if(inCar){
    const sh=(p.shake*.13+Rush.shake()+p.b*.006)*OPT.shake,ex=p.x,ez=p.z,si=Math.sin(p.h),co=Math.cos(p.h),dead=p.dead?Math.min(1,p.dead*1.2):0;
    if(Chase.on){Chase.pose(L,dt,sh);const[jx,jy]=Cockpit.shake(G);lens(W*(.5+Meet.shift)+jx*.5,L.hor+jy*.5,L.f*Rush.lens(),W,h)}else{Chase.leave();
    look+=((p.dead||p.speed<3?0:p.slide||0)*.22-look)*Math.min(1,7*dt);// eased, so hops over bumps never snap the view
    camera.position.set(ex+rr2(sh),p.y+1.5+Rides.stat.eye+p.susp+rr2(sh)-dead*.7,ez+rr2(sh));
    camera.rotation.set(p.pitch*.85-p.recoil*.002+rr2(sh*.15),p.h+Math.PI-look,-p.roll-p.steer*.012*Math.min(1,p.speed/30)+rr2(sh*.2)+dead*.5,'YXZ');
    const fl=L.f*Rush.lens(),[jx,jy]=Cockpit.shake(G);lens(W/2+jx,L.hor+jy,fl,W,h);
    const f=L.f,rise=(L.dashY-L.hor-43*L.u)/f*2.36;const zoom=L.f/fl;// the bonnet is bolted to the view like the dash; zoom cancels the lens widening
    hood.position.set(0,-Math.max(.33,rise)*zoom,0).applyEuler(camera.rotation).add(camera.position);hood.quaternion.copy(camera.quaternion).multiply(TURN);hood.scale.set(zoom,zoom,1);hero.visible=false}
    G.dark=clamp((G.dark||0)+(mood.lamp>.8||storm>.55?1:-1)*.03,0,1);lamp.intensity=G.dark*(Car.grade(save.up)?28:19);lamp.position.set(ex+si*3.2,p.y+1.5,ez+co*3.2);lamp.target.position.set(ex+si*30,p.y-1,ez+co*30);
  }else if(Chase.leave(),Town.pose(W,H)){fx=Town.x;fz=Town.z;lamp.intensity=0}
  else{
    const land=L.land,a=(G.mode==='garage'||G.mode==='over'?.75:.55)+Math.sin(shown*.12)*.45,x=-5,z=0,y=terrain(x,z),r=G.mode==='title'?8:L.land?5.9:7;fx=x;fz=z;
    hero.position.set(x,y,z);hero.rotation.set(0,.12,0);camera.position.set(x+Math.sin(a)*r,y+2.1,z+Math.cos(a)*r);camera.position.y=Math.max(camera.position.y,terrain(camera.position.x,camera.position.z)+.8);camera.lookAt(x,y+.85,z);
    land?lens(W*(G.mode==='title'?.68:.27),H*.56,H*1.05,W,h):lens(W/2,H*(G.mode==='title'?.5:.2),W*(G.mode==='title'?1.15:1),W,h);lamp.intensity=0;
  }
  camera.updateMatrixWorld();sky.position.copy(camera.position);
  for(const m of[null,...cacheMeshes])if(!m||m.beam.visible){const b=m?m.beam:havenBeam,o=m?m.position:HAVEN,cx=o.x-camera.position.x,cz=o.z-camera.position.z,d=Math.hypot(cx,cz),far=Math.min(1,900/d);if(b===havenBeam)b.visible=inCar&&(G.homeward||!!G.free);b.position.set(camera.position.x+cx*far,far<1?camera.position.y-30:terrain(o.x,o.z),camera.position.z+cz*far);const w=Math.max(1.1,Math.min(d,900)*.006);b.scale.set(w,110,w)}
  const s=U.uSun.value,q=6;sun.target.position.set(Math.round((fx+Math.sin(p.h)*(inCar?45:0))/q)*q,terrain(fx,fz),Math.round((fz+Math.cos(p.h)*(inCar?45:0))/q)*q);sun.position.copy(sun.target.position).addScaledVector(s,200);
  Life.draw();frame++;{const c=camera.position,jump=Math.hypot(c.x-lastFill.x,c.z-lastFill.z)>300;stream(c.x,c.z,jump);Storm.look(inCar,dt);sightCap=inCar&&Weather.S.haze>.99?330:1e9;fill(camera,Storm.reach*(quality<1.5?.75:1),jump);for(const m of special)if(m.name==='beacon'&&U.uTime.value%1.6>.9)m.visible=false}
  {const q=!G.lesson||OPT.view==='seat';if(side_!==q){side_=q;$('coach').classList.toggle('side',q)}}
  if(seat_!==inCar){seat_=inCar;document.body.classList.toggle('seat',inCar&&!Chase.on)}
  Coach.frame(dt);Meet.frame(dt);Kit.frame(dt);Rush.frame(dt);Light.frame(dt,inCar);
  renderer.autoClear=false;renderer.setViewport(0,0,W,H);renderer.clear();if(inCar&&!Chase.on){const[jx,jy]=Cockpit.jolt;Cabin.update(G,dt,L,camera);Cabin.solid(renderer,jx,jy,pr)}
  renderer.shadowMap.needsUpdate=Storm.shadows;renderer.setViewport(0,H-h,W,h);renderer.render(scene,camera);renderer.setViewport(0,0,W,H);if(inCar&&!Chase.on)Cabin.glass(renderer);Redden.draw();
  Cockpit.draw(G,dt);
}
let last=0,beat=16.67,owed=0;
// Frame times arrive jittery. Move the world by whole screen refreshes and pay back any difference slowly, so motion stays even.
function pace(raw){
  if(raw>120){owed=0;return Math.min(.05,raw/1000)}
  if(raw>5&&raw<beat*1.4)beat+=(raw-beat)*.02;
  owed+=raw;const n=Math.max(1,Math.round(owed/beat));let ms=n*beat;ms+=clamp((owed-ms)*.1,-1,1);owed-=ms;owed=clamp(owed,-beat,beat);return Math.min(.05,ms/1000);
}
// Picture: automatic starts sharp and steps down if the phone struggles; the other two stay put
function setPicture(){const k=OPT.pic;if(k===setPicture.was)return;if(k==='auto'){if(setPicture.was){quality=2;locked=false;slowAt=0;avg=16;frame=0;sun.castShadow=true}}else{locked=true;quality=k==='sharp'?3:1.25;sun.castShadow=k==='sharp'}setPicture.was=k;renderer.shadowMap.needsUpdate=true}
function loop(now){
  requestAnimationFrame(loop);if(SCR.upright){last=0;return}const raw=last?now-last:16;last=now;const dt=pace(raw);shown+=dt;
  if(raw<200&&G.mode==='run')driveAvg+=(raw-driveAvg)*.01;
  if(raw<200){avg+=(raw-avg)*.03;if(!window.__test&&frame>150){if(!locked&&avg>24){slowAt=slowAt||avg;
    if(quality===1.5&&Light.step(avg,slowAt)){}// maybe it was the lighting: look again with less of it
    else if(quality===1.5&&avg>slowAt-2.5&&avg<36){quality=2;locked=true}// sharpness was not the cause (30 fps power saving): keep the good picture
    else if(quality>1.5)quality-=.25;else if(sun.castShadow)sun.castShadow=false;else if(quality>1)quality-=.25;else if(!Light.last())locked=true;frame=60;avg=18;try{localStorage.setItem('ash.q',quality)}catch(e){}}}}
  if(!window.__test){if(G.mode==='run'){const n=dt>.026?2:1;for(let i=0;i<n;i++)if(G.mode==='run')step(dt/n)}else if(G.mode!=='pause'){U.uTime.value+=dt;stepFx(dt)}}
  Sound.drive({speed:p.speed,throttle:p.lever,boost:p.b,slip:p.slip||0,storm:Math.max(storm,G.cabin?Weather.S.sand*.45:0),rain:Weather.S.rain,on:G.mode==='run'&&!p.dead});
  draw(dt);
}
applyOpt();title();$('load').remove();requestAnimationFrame(loop);
