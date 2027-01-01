// Things to do besides the caches: strongholds, radio jobs, survivors who join the crew, badges and paint.
const YEL='#ffd84a';
const CREW=[
  {id:'wrench',n:'Nan Wrench',d:'Kits and spares cost a quarter less',c:'#4c7f7a',say:'Get me to a workshop and I will fix anything with wheels.'},
  {id:'guns',n:'Dutch',d:'Your guns hit 20% harder',c:'#7a3a28',say:'Your guns are timed all wrong. I can hear it from here.'},
  {id:'fuel',n:'Juno',d:'Your boost refills a third faster',c:'#c98a2c',say:'I can make fuel out of boot leather. Nearly.'},
  {id:'medic',n:'Doc Marrow',d:'Repair kits mend half as much again',c:'#d9d0bf',say:'I patch people. Cars are easier, they complain less.'},
  {id:'tread',n:'Old Mose',d:'Tyres last twice as long',c:'#4a3a30',say:'Drive on the smooth bits, child. That is the whole secret.'},
  {id:'radio',n:'Sparks',d:'Radio jobs come twice as often',c:'#5d8fb0',say:'I hear everything out here. Everything.'},
  {id:'rocket',n:'Bishop',d:'Missiles reload a third faster',c:'#8f2418',say:'Bless this tube and all who are in front of it.'},
  {id:'boost',n:'Kit',d:'Your boost lasts a quarter longer',c:'#e0793a',say:'You lift too early. I would never lift that early.'},
  {id:'trade',n:'Ada Coin',d:'Everything you bank is worth 15% more',c:'#5f7340',say:'You have been selling scrap at what price? Oh, darling.'},
];
const has=id=>save.crew.includes(id);
const BADGES=[
  ['First blood','Wreck 10 raiders',()=>save.kills>=10],['Road menace','Wreck 250 raiders',()=>save.kills>=250],['Extinction','Wreck 1000 raiders',()=>save.kills>=1000],
  ['Gate crasher','Take a stronghold',()=>save.forts.length>=1],['Warlord','Take 8 strongholds',()=>save.forts.length>=8],['Sightseer','Find 10 places',()=>places()>=10],['Cartographer','Find 60 places',()=>places()>=60],
  ['Good company','Bring home 3 survivors',()=>save.crew.length>=3],['Full house','Bring home every survivor',()=>save.crew.length>=CREW.length],['Odd jobs','Finish 5 radio jobs',()=>save.st.jobs>=5],['Reliable','Finish 30 radio jobs',()=>save.st.jobs>=30],
  ['Flag to flag','Win a road race',()=>save.st.race>=1],['Frequent flyer','Stay airborne for 2.5 seconds',()=>save.st.air>=2.5],['Sideways','Hold a drift for 4 seconds',()=>save.st.drift>=4],
  ['Rig breaker','Destroy a war rig',()=>save.st.rig>=1],['Ten days','Survive ten days',()=>save.day>10],['Long haul','Drive 100 km',()=>save.st.km>=100],['Unscathed','Finish a day above 90% health',()=>save.st.clean>=1],
  ['Battering ram','Smash 30 raiders while boosting',()=>save.st.ram>=30],
  ['Magpie eye','Find 10 keepsakes',()=>Finds.count().k>=10],['Whole set','Complete a set of keepsakes',()=>[0,1,2,3,4].some(Finds.set)],['Shutterbug','Take 10 photos',()=>Finds.count().p>=10],['Friend of the road','Do 10 jobs for people you meet',()=>Finds.count().f>=10],
  ['On the air','Fix a radio tower',()=>Regions.count().l>=1],['Night light','Fix 10 radio towers',()=>Regions.count().l>=10],['Home from home','Open an outpost',()=>Regions.posts().length>=1],['Every corner','Finish 20 regions',()=>Regions.count().d>=20],
];
const places=()=>save.found.reduce((a,q)=>a+(typeof q==='number'?1:0),0);
// the conditions only matter for saves from before the regions: every paint is now a prize somewhere on the map
const PAINTS=[['rust','Rust','',()=>true],['teal','Harbour teal','Survive 3 days',()=>save.best>=3],['bone','Bone','Find 12 places',()=>places()>=12],['moss','Moss','Bring home 2 survivors',()=>save.crew.length>=2],['night','Night shift','Survive 8 days',()=>save.best>=8],
  ['blood','Blood road','Wreck 150 cars',()=>save.kills>=150],['sky','Old sky','Win 3 races',()=>save.st.race>=3],['hazard','Hazard','Take 4 forts',()=>save.forts.length>=4],['ghost','Salt ghost','Drive 60 km',()=>save.st.km>=60],['gold','Gold tooth','Earn 12 badges',()=>save.badges.length>=12],['coral','Coral','',()=>false],['lime','Battery lime','',()=>false],['plum','Plum night','',()=>false],['milk','Cream','',()=>false],['mint','Old mint','',()=>false],['royal','Royal blue','',()=>false],['ember','Hot coals','',()=>false]];

const Quests=(()=>{
  const F={t:0,q:null,foes:[]},jobBeam=beam(YEL);jobBeam.visible=false;
  // ---- people ----
  const person=new T.Mesh(build([[B(.26,.8,.28),'#2b221d',-.17,.4],[B(.26,.8,.28),'#2b221d',.17,.4],[B(.75,.85,.42),'#d99a22',0,1.2],[new T.IcosahedronGeometry(.25,1),'#c98f6a',0,1.88],[B(.56,.12,.56),'#4a3a30',0,2.06],[B(.18,.8,.2),'#d99a22',-.5,1.95,0,0,0,.35],[B(.18,.75,.2),'#d99a22',.48,1.2,0,0,0,.2],[C(.05,.05,.5,5),'#c2351f',-.66,2.5]]),MAT);person.castShadow=true;person.visible=false;scene.add(person);
  // ---- race gates ----
  const gateGeo=build([[C(.16,.2,7,7),'#3a302b',-7.5,3.5],[C(.16,.2,7,7),'#3a302b',7.5,3.5],...Array.from({length:20},(_,i)=>[B(.76,.75,.12),(i%10+(i/10|0))%2?'#f0dfb6':'#1d1614',-6.84+(i%10)*1.52,6.2+(i/10|0)*.75]).flatMap((q,i)=>[q,[B(.76,.75,.12),(i%10+(i/10|0))%2?'#1d1614':'#f0dfb6',q[2]+.76,q[3]]])],0);
  const gates=[0,1].map(()=>{const m=new T.Mesh(gateGeo,GLOW);m.visible=false;scene.add(m);return m});
  // ---- harpoon cable ----
  const cable=new T.Mesh(new T.BoxGeometry(.07,.07,1),new T.MeshBasicMaterial({color:'#1a1210'}));cable.visible=false;scene.add(cable);

  // mission races borrow the gates: the next one, and a smaller one after it
  const gate=(a,b)=>[a,b].forEach((q,k)=>{const m=gates[k];if(!q){if(!(G.job&&G.job.kind==='race'))m.visible=false;return}m.visible=true;m.position.set(q.x,terrain(q.x,q.z)-.3,q.z);m.rotation.y=q.h;m.scale.setScalar(k?.82:1)});
  function clear(){G.job=null;G.hook=null;run.aboard=null;F.q=null;F.foes=[];F.t=0;person.visible=cable.visible=jobBeam.visible=false;for(const m of gates)m.visible=false}
  function begin(){clear();run.jobT=G.free?14:30;run.day0=p.hull}
  // a spot beside a road between lo and hi metres away
  function roadSpot(lo,hi,off=8){for(let i=0;i<40;i++){const a=Math.random()*6.28,d=lo+Math.random()*(hi-lo),v=Math.random()<.5,X=p.x+Math.sin(a)*d,Z=p.z+Math.cos(a)*d;if(Math.max(Math.abs(X),Math.abs(Z))>HALF-420||Math.hypot(X,Z+30)<260||landAt(X,Z)!==landAt(p.x,p.z)||EDGE<170)continue;const k=Math.round((v?X:Z)/S);needTile(X,Z);const[x,z,h]=roadAt(v,k,v?Z:X,off);if(free(x,z,4)&&slope(x,z)<.4&&!inPlace(x,z,1))return{x,z,h,v,k,t:v?Z:X}}}
  const LEAD=['Rusty Jack','Mother Knuckle','The Dentist','Slow Eddie','Queen Gasket','Lefty Two-Thumbs','Granny Shrapnel','Baron Von Bolt','Cousin Diesel','The Accountant'];
  const reward=(n,label)=>{const folk=G.job&&G.job.folk;if(folk&&G.job.kind!=='haul')n*=1.35;n=Math.round(n);G.scrap+=n;run.style+=n;say(label+'  +'+n+(!G.free&&!G.homeward?'. Storm slowed 20s.':''),YEL);Sound.play.win();save.st.jobs++;store();if(folk)Finds.helped(folk);if(!G.free&&!G.homeward){G.time+=20}for(let i=0;i<16;i++)puff(p.x+rr2(2),p.y+1,p.z+rr2(2),{life:.9,vx:p.vx*.7+rr2(8),vy:3+Math.random()*8,vz:p.vz*.7+rr2(8),s:.3,s1:.1,a:1,add:1,c:YEL,k:2})};
  const over=(msg)=>{if(msg)say(msg,WARN);const j=G.job;if(j&&j.kind==='haul')run.load=null;if(j&&j.e&&j.e.alive&&j.e.type==='magpie'){j.e.alive=false;j.e.m.visible=false}G.job=null;person.visible=false;for(const m of gates)m.visible=false;run.jobT=(G.free?16:34)+Math.random()*18};
  // ---- the jobs. Every one is optional: ignore it and it goes away ----
  const JOB={
    rescue(){const s=roadSpot(260,560,9),l=CREW.filter(c=>!has(c.id));if(!s||run.aboard)return;const who=l.length?pick(l):null;person.position.set(s.x,terrain(s.x,s.z),s.z);person.visible=true;say((who?who.n:'A traveller')+' is stranded. Stop by the red flare.',YEL);
      return{...s,title:'Rescue',t:150,step(dt){const d=Math.hypot(s.x-p.x,s.z-p.z);person.rotation.y=Math.atan2(p.x-s.x,p.z-s.z);person.position.y=terrain(s.x,s.z)+Math.abs(Math.sin(G.t*7))*.14;if(d<700&&Math.random()<dt*16)puff(s.x+.6,person.position.y+2.8,s.z,{life:3.4,vx:2+rr2(.5),vy:7,vz:rr2(.6),s:.8,s1:6,a:.5,c:'#e0402a',k:1.5});
        if(d<26)G.hint='Stop beside them';if(d<9&&p.speed<5){person.visible=false;if(who){run.aboard=who;reward(60,who.n+' is aboard')}else reward(110,'Traveller thanked');Sound.play.repair();over()}}}},
    bounty(){const s=roadSpot(300,600,26);if(!s)return;const n=pick(LEAD),type=pick(['buggy','gunner','brute','flamer','plated'].filter((k,i)=>G.L>=[1,2,4,4,5][i]));say('Bounty: find and wreck '+n+'.',YEL);let e=null;
      return{...s,title:'Bounty: '+n,t:170,step(){const d=Math.hypot(this.x-p.x,this.z-p.z);if(!e&&d<290){e=this.e=spawn(type,s.x,s.z,true);e.hp=e.max*=2.6;e.name=n;e.m.scale.setScalar(1.28);for(let i=0;i<Math.min(3,G.L/2|0);i++)spawn(ground(),s.x+rr2(16),s.z+rr2(16),true)}
        if(e){this.x=e.x;this.z=e.z;if(!e.guard&&!this.seen){this.seen=1;Sound.play.horn()}if(!e.alive){save.st.bounty++;reward(150+G.L*22,'Bounty paid');for(let i=0;i<5;i++)drop(e.x+rr2(5),e.z+rr2(5),false);drop(e.x,e.z,'ammo');over()}}}}},
    convoy(){const i=clamp(Math.round(p.x/S)+pick([-1,1]),3-RN,RN-3),j=clamp(Math.round(p.z/S)+pick([-1,1]),3-RN,RN-3);if(Math.abs(i)+Math.abs(j)<2||edgeAt(i*S,j*S)<1300)return;say('Supply truck nearby. Wreck it for scrap.',YEL);const e=spawn('hauler',0,0);Object.assign(e,{ci:i,cj:j,axis:1,k:i,s:j*S+36,dir:-1,last:0});e.x=roadV(i,e.s);e.z=e.s;e.h=Math.PI;let met=false;
      return{e,x:e.x,z:e.z,title:'Supply truck',t:170,step(){this.x=e.x;this.z=e.z;const d=Math.hypot(e.x-p.x,e.z-p.z);if(!met){met=true;Patrols.escort(e,clamp(1.3+G.L*.35,1,4))}if(!e.alive){save.st.convoy++;reward(130+G.L*20,'Truck emptied');for(let i=0;i<9;i++)drop(e.x+rr2(6),e.z+rr2(6),false);drop(e.x+2,e.z,'boost');drop(e.x-2,e.z,'ammo');over()}},end(){if(e.alive){e.alive=false;e.m.visible=false}}}},
    magpie(){const q=sideSpot(46);if(!q||run.fight||run.wave>0)return;const e=spawn('magpie',q[0],q[1]),v=p.speed+10;e.h=run.fh;e.vx=Math.sin(e.h)*v;e.vz=Math.cos(e.h)*v;Sound.play.pickup();say('Magpie! Catch the gold car.',YEL,true);
      return{e,x:e.x,z:e.z,title:'Catch the Magpie',t:36,step(){this.x=e.x;this.z=e.z;if(!e.alive){reward(90+G.L*12,'Magpie plucked');for(let i=0;i<9;i++)drop(e.x+rr2(6),e.z+rr2(6),false);drop(e.x,e.z,true);over()}}}},
    race(){const s=roadSpot(140,380,0);if(!s)return;const n=7,gap=120,dir=(s.v?p.z-s.t:p.x-s.t)>0?-1:1,G_=[];for(let i=0;i<n;i++){const t=s.t+dir*gap*i;if(Math.abs(t)>HALF-260)return;const[x,z,h]=roadAt(s.v,s.k,t,0);if(edgeAt(x,z)<150)return;G_.push({x,z,h})}let i=0,limit=0;
      say('Road race. Go through the first gate.',YEL);const pose=()=>gates.forEach((m,k)=>{const q=G_[i+k];m.visible=!!q;if(q){m.position.set(q.x,terrain(q.x,q.z)-.3,q.z);m.rotation.y=q.h;m.scale.setScalar(k?.82:1)}});pose();let px=p.x,pz=p.z;
      return{x:G_[0].x,z:G_[0].z,title:'Road race',t:120,step(){const q=G_[i],s_=Math.sin(q.h),c_=Math.cos(q.h),a=(px-q.x)*s_+(pz-q.z)*c_,b=(p.x-q.x)*s_+(p.z-q.z)*c_,o=Math.abs((p.x-q.x)*c_-(p.z-q.z)*s_);px=p.x;pz=p.z;
        if(a*b<=0&&o<10&&Math.abs(b)<30){Sound.play.ready();if(!i)this.t=limit=gap*(n-1)/(24+Math.min(G.L,10)*.7);i++;if(i>=n){save.st.race++;reward(80+G.L*10+Math.ceil(this.t)*12,'Race won');return over()}this.title='Race: gate '+(i+1)+' of '+n;this.x=G_[i].x;this.z=G_[i].z;pose()}}}},
    parcel(){const s=roadSpot(480,900,8);if(!s)return;const d=Math.hypot(s.x-p.x,s.z-p.z),t=Math.round(d/21+14),what=pick(['medicine','live chickens','a wedding cake','an old piano','water filters']);say('Deliver '+what+' to the yellow light.',YEL);
      return{...s,title:'Delivery',t,beam:true,step(){if(Math.hypot(s.x-p.x,s.z-p.z)<13){reward(70+G.L*8+Math.ceil(this.t)*4,'Delivered');over()}}}},
  };
  const DECK=['rescue','bounty','race','magpie','rescue','convoy','parcel'];let deck=[];
  function offer(){for(let n=0;n<4;n++){if(!deck.length)deck=[...DECK].sort(()=>Math.random()-.5);const k=deck.pop(),M=G.mission;if(M&&(k==='race'&&(M.kind==='race'||M.kind==='stunt')||k==='rescue'&&M.kind==='rescue'||k==='convoy'&&M.kind==='convoy'))continue;const j=JOB[k]();if(j){G.job=j;j.kind=k;Sound.play.squelch();return}}run.jobT=8}
  const ground=()=>{for(;;){const k=kind();if(!KIND[k].solo)return k}};
  // ---- strongholds ----
  function fort(dt){
    if((F.t-=dt)<0){F.t=.5;let b=null,bd=1e9;for(const q of FORTS){const d=Math.hypot(q.x-p.x,q.z-p.z);if(d<bd){bd=d;b=q}}
      if(F.q&&(F.q!==b||bd>430)){for(const e of F.foes)if(e.alive){e.alive=false;e.m.visible=false}F.q=null;F.foes=[]}
      if(!F.q&&b&&bd<330&&!save.forts.includes(b.n)){F.q=b;F.said=false;F.foes=[];for(let s=0;s<4;s++){const c=local(b.x,b.z,s*Math.PI/2,FORT_R-1,FORT_R-1),e=spawn('turret',c[0],c[1]);e.y=terrain(c[0],c[1])+7.1;e.shoot=1+s*.7;F.foes.push(e)}F.foes.push(spawn('depot',b.x,b.z));for(let i=0;i<Math.min(4,1+G.L/3|0);i++){const a=Math.random()*6.28;spawn(ground(),b.x+Math.cos(a)*20,b.z+Math.sin(a)*20,true)}}
      if(F.q&&bd<115){run.spawn=Math.max(run.spawn,6);if(!F.said){F.said=true;if(!save.st.fortSeen){save.st.fortSeen=1;say('Stronghold. Wreck 4 towers and the fuel.',WARN)}}}}
    if(F.q&&F.foes.length){const left=F.foes.filter(e=>e.alive).length;F.left=left;
      if(!left){const q=F.q,n=Math.round(170+G.L*40);save.forts.push(q.n);run.fortAt=landAt(q.x,q.z);F.q=null;F.foes=[];F.left=undefined;G.scrap+=n;run.style+=n;Sound.play.win();say('Stronghold taken!  +'+n,GOOD,true);Craft.find(run.fortAt);if(!G.free&&!G.homeward)G.time+=30;for(const m of special)if(m.name==='flag'&&Math.hypot(m.position.x-q.x,m.position.z-q.z)<30)m.geometry=flagGeo(true);for(let i=0;i<8;i++)drop(p.x+rr2(12)+Math.sin(p.h)*14,p.z+rr2(12)+Math.cos(p.h)*14,i===0?true:i===1?'boost':i<4?'ammo':false);store()}}
  }
  // ---- harpoon ----
  function hook(e,dt,dist){
    if(e.guard||p.dead)return;e.hk=(e.hk??3+Math.random()*3)-dt;const al=(e.x-p.x)*Math.sin(p.h)+(e.z-p.z)*Math.cos(p.h);
    if(e.wind>0){e.wind-=dt;if(Math.random()<dt*40)sparks(e.x-Math.sin(e.h)*2,e.y+2.2,e.z-Math.cos(e.h)*2,1,.4);if(e.wind<=0&&!G.hook&&dist<44&&al>2){G.hook={e,t:7,b:0};Sound.play.rocket();Sound.play.crash(.4);p.shake=Math.max(p.shake,.35);say('Harpooned! Boost to break free.',WARN,true);buzz(80)}return}
    if(e.hk<0&&dist<36&&al>7&&!G.hook){e.hk=9+Math.random()*4;e.wind=.8;Sound.play.alarm()}
  }
  function stepHook(dt){const h=G.hook;if(!h){cable.visible=false;return}const e=h.e,dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz)||1;h.t-=dt;
    if(!e.alive||p.dead||h.t<0||d>75){G.hook=null;cable.visible=false;return}
    if(p.b>.7){h.b+=dt;if(h.b>.75){G.hook=null;cable.visible=false;award(15,'Cable snapped');Sound.play.smash();sparks(p.x+Math.sin(p.h)*2,p.y+1,p.z+Math.cos(p.h)*2,14);return}}
    G.hint='Boost to snap the cable';if(d>9){const k=(h.b>0?5:11)*dt;p.vx+=dx/d*k*.5;p.vz+=dz/d*k*.5;const s=1-.32*dt;p.vx*=s;p.vz*=s;p.w+=Math.sin(G.t*2.6)*2.1*dt}hurt(2.2*dt,'Dragged by a harpoon',h.e,true);
    _a.set(p.x+Math.sin(p.h)*2.5,p.y+.95,p.z+Math.cos(p.h)*2.5);_b.set(e.x-Math.sin(e.h)*2.6,e.y+2.1,e.z-Math.cos(e.h)*2.6);cable.position.copy(_a).lerp(_b,.5);cable.lookAt(_b);cable.scale.set(1,1,_a.distanceTo(_b));cable.visible=true}
  // ---- fliers and fixed guns move by their own rules ----
  function solo(e,dt,dist){
    const K=e.K;if(K.still){if(e.type==='turret'){let a=Math.atan2(p.x-e.x,p.z-e.z)-e.h;a=Math.atan2(Math.sin(a),Math.cos(a));e.h+=clamp(a,-1.6*dt,1.6*dt)}else e.h=0;e.m.position.set(e.x,e.y,e.z);e.m.rotation.set(0,e.h,0);return}
    e.ph+=dt;const Fx=Math.sin(run.fh),Fz=Math.cos(run.fh),ahead=30+7*Math.sin(e.ph*.7),lat=13*Math.sin(e.ph*.55+e.side),tx=p.x+Fx*ahead-Fz*lat,tz=p.z+Fz*ahead+Fx*lat,k=Math.min(1,2.4*dt);
    if(dist>190){const q=sideSpot(60);if(q){e.x=q[0];e.z=q[1];e.vx=p.vx;e.vz=p.vz}}
    const ax=(p.vx+(tx-e.x)*1.1-e.vx)*k,az=(p.vz+(tz-e.z)*1.1-e.vz)*k;e.vx+=ax;e.vz+=az;const v=Math.hypot(e.vx,e.vz);if(v>85){e.vx*=85/v;e.vz*=85/v}e.x+=e.vx*dt;e.z+=e.vz*dt;
    const g=Math.max(terrain(e.x,e.z),terrain(e.x+e.vx*.6,e.z+e.vz*.6))+7.5+Math.sin(e.ph*1.9)*.8;e.y+=(g-e.y)*Math.min(1,3*dt);let a=(v>4?Math.atan2(e.vx,e.vz):run.fh)-e.h;a=Math.atan2(Math.sin(a),Math.cos(a));e.h+=a*Math.min(1,4*dt);
    e.roll+=(clamp(-(ax*Math.cos(e.h)-az*Math.sin(e.h))/dt*.03,-.5,.5)-e.roll)*Math.min(1,5*dt);e.m.position.set(e.x,e.y,e.z);e.m.rotation.set(.12,e.h,e.roll);e.m.rotor.rotation.y+=26*dt;
    if(e.guard)e.guard=false;if(e.hp<e.max*.6&&Math.random()<dt*18)puff(e.x,e.y+.6,e.z,{life:1.1,s:.5,s1:2.4,a:.45,c:'#1d1512',vy:1});
    e.shoot-=dt;const al=(e.x-p.x)*Fx+(e.z-p.z)*Fz;if(e.shoot<0&&al>14&&al<48&&!p.dead){e.shoot=2.6+Math.random()*1.6;const m=mines.find(q=>!q.visible);if(m){m.visible=true;m.age=0;m.fuse=.8;m.fall=1;m.vy=-2;m.scale.setScalar(.75);m.position.set(e.x+rr2(2),e.y-.8,e.z+rr2(2));Sound.play.thunk()}}
  }
  function step(dt){
    fort(dt);stepHook(dt);const st=save.st;if(run.drift>st.drift)st.drift=run.drift;if(p.air>st.air)st.air=p.air;
    if(!p.dead){const j=G.job;if(j){j.t-=dt;j.step(dt);if(G.job===j&&(j.t<0||G.homeward&&!j.e)){if(j.end)j.end();over(j.t<0?(j.kind==='rescue'?'They walked off':'Too late for that job'):'')}}
      else if((save.day>1||G.free)&&!G.homeward&&G.time>45){run.jobT-=dt*(has('radio')?2:1);if(run.jobT<0&&!run.fight&&!F.q&&!G.radio&&!queue.length)offer()}}
    const j=G.job;jobBeam.visible=!!j;if(j){const dx=j.x-camera.position.x,dz=j.z-camera.position.z,d=Math.hypot(dx,dz),f=Math.min(1,900/d),w=Math.max(.7,Math.min(d,900)*.004);jobBeam.position.set(camera.position.x+dx*f,f<1?camera.position.y-30:terrain(j.x,j.z),camera.position.z+dz*f);jobBeam.scale.set(w,j.e?34:70,w)}
    if((run.bt=(run.bt||0)-dt)<0){run.bt=1.5;for(let i=0;i<BADGES.length;i++)if(!save.badges.includes(i)&&BADGES[i][2]()){save.badges.push(i);G.scrap+=60;run.style+=60;(run.badges=run.badges||[]).push(BADGES[i][0]);store();break}}
  }
  // called when a run ends well: whoever is in the back seat moves in
  function home(){save.st.km+=run.driven/1000;let t='';if(run.aboard&&!has(run.aboard.id)){save.crew.push(run.aboard.id);t=run.aboard.n+' joined the crew. '+run.aboard.d+'.</b><br>“'+run.aboard.say+'”<b>'}run.aboard=null;return t}
  return{roadSpot,reward,person:person.geometry,gate,begin,clear,step,home,solo,hook,JOB,offer,fort:F,over};
})();

// ---- the Haven notebook: crew, paint and badges ----
const Book=(()=>{let tab='crew';
  function draw(){const el=document.getElementById('bookBody');for(const b of document.querySelectorAll('#haven [data-tab]'))b.classList.toggle('on',b.dataset.tab===tab);
    el.className=tab==='deco'?'paint':tab;el.scrollTop=0;
    if(tab==='crew')el.innerHTML=CREW.map(c=>{const h=has(c.id);return`<div class="who${h?'':' off'}"><i style="background:${h?c.c:'#cdb98c'}"></i><b>${h?c.n:'Still out there'}</b><span>${h?c.d:'Answer rescue calls on the radio'}</span></div>`}).join('');
    else if(tab==='paint')el.innerHTML=PAINTS.map(([id,n])=>{const o=Regions.has(id),c=PAINT[id],need=id==='gold'?'All 40 regions':'In '+Regions.whereIs(id);return`<button data-p="${id}" ${o?'':'disabled'} class="${save.paint===id?'sel':''}"><i style="background:linear-gradient(90deg,${c[0]} 0 38%,${c[2]} 38% 62%,${c[0]} 62%)"></i><b>${n}</b><span>${o?(save.paint===id?'On the car':'Tap to spray'):need}</span></button>`}).join('');
    else if(tab==='deco')el.innerHTML=Deco.page();else if(tab==='things'||tab==='photos')el.innerHTML=Finds.page(tab);
    else el.innerHTML=BADGES.map(([n,d],i)=>`<div class="who${save.badges.includes(i)?'':' off'}"><i class="star">${save.badges.includes(i)?'★':'☆'}</i><b>${n}</b><span>${d}</span></div>`).join('')}
  return{draw,set(t){tab=t;draw()}};
})();
