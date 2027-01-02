// Things to do besides the missions: strongholds, small jobs on a free drive, survivors who join the crew, badges and paint.
const YEL='#ffd84a';
const CREW=[
  {id:'wrench',n:'Nan Wrench',d:'Kits and spares cost a quarter less',c:'#4c7f7a',say:'Get me to a workshop and I will fix anything with wheels.'},
  {id:'guns',n:'Dutch',d:'Your guns hit 20% harder',c:'#7a3a28',say:'Your guns are timed all wrong. I can hear it from here.'},
  {id:'fuel',n:'Juno',d:'Your boost refills a third faster',c:'#c98a2c',say:'I can make fuel out of boot leather. Nearly.'},
  {id:'medic',n:'Doc Marrow',d:'Repair kits mend half as much again',c:'#d9d0bf',say:'I patch people. Cars are easier, they complain less.'},
  {id:'tread',n:'Old Mose',d:'Tyres last twice as long',c:'#4a3a30',say:'Drive on the smooth bits, child. That is the whole secret.'},
  {id:'radio',n:'Sparks',d:'Side hunts come twice as often',c:'#5d8fb0',say:'I hear everything out here. Everything.'},
  {id:'rocket',n:'Bishop',d:'Missiles reload a third faster',c:'#8f2418',say:'Bless this tube and all who are in front of it.'},
  {id:'boost',n:'Kit',d:'Your boost lasts a quarter longer',c:'#e0793a',say:'You lift too early. I would never lift that early.'},
  {id:'trade',n:'Ada Coin',d:'Everything you bank is worth 15% more',c:'#5f7340',say:'You have been selling scrap at what price? Oh, darling.'},
];
const has=id=>save.crew.includes(id);
const BADGES=[
  ['First blood','Kill 10 monsters',()=>save.kills>=10],['Road menace','Kill 250 monsters',()=>save.kills>=250],['Extinction','Kill 1000 monsters',()=>save.kills>=1000],
  ['Gate crasher','Burn out a nest',()=>save.forts.length>=1],['Warlord','Burn out 8 nests',()=>save.forts.length>=8],['Sightseer','Find 10 places',()=>places()>=10],['Cartographer','Find 60 places',()=>places()>=60],
  ['Good company','Have 3 people in your crew',()=>save.crew.length>=3],['Full house','Have everyone in your crew',()=>save.crew.length>=CREW.length],['Side dish','Finish 5 side hunts',()=>save.st.jobs>=5],['Second helping','Finish 30 side hunts',()=>save.st.jobs>=30],
  ['Against the clock','Beat the clock on a death run',()=>save.st.race>=1],['Egg thief','Steal a queen egg without a crack',()=>save.st.ghost>=1],['Steady hands','Drop a bomb that took no hits',()=>save.st.whole>=1],
  ['Titan slayer','Kill a Titan',()=>save.st.rig>=1],['Ten days','Survive ten days',()=>save.day>10],['Long haul','Drive 100 km',()=>save.st.km>=100],['Unscathed','Finish a day above 90% health',()=>save.st.clean>=1],
  ['Battering ram','Run over 30 monsters',()=>save.st.ram>=30],
  ['Hoarder eye','Find 10 keepsakes',()=>Finds.count().k>=10],['Whole set','Complete a set of keepsakes',()=>[0,1,2,3,4].some(Finds.set)],['Shutterbug','Take 10 photos',()=>Finds.count().p>=10],['Scrambled','Crush 200 eggs',()=>(save.st.eggs||0)>=200],
  ['Trailblazer','Explore a whole region',()=>Regions.count().d>=1],['Wanderer','Explore 10 regions',()=>Regions.count().d>=10],['Home from home','Find an outpost',()=>Regions.posts().length>=1],['Every corner','Explore 20 regions',()=>Regions.count().d>=20],
];
const places=()=>save.found.reduce((a,q)=>a+(typeof q==='number'?1:0),0);
// the conditions only matter for saves from before the regions: every paint is now a prize somewhere on the map
const PAINTS=[['rust','Rust','',()=>true],['teal','Harbour teal','Survive 3 days',()=>save.best>=3],['bone','Bone','Find 12 places',()=>places()>=12],['moss','Moss','Crew of 2',()=>save.crew.length>=2],['night','Night shift','Survive 8 days',()=>save.best>=8],
  ['blood','Blood road','Kill 150 monsters',()=>save.kills>=150],['sky','Old sky','Win 3 death runs',()=>save.st.race>=3],['hazard','Hazard','Burn 4 nests',()=>save.forts.length>=4],['ghost','Salt ghost','Drive 60 km',()=>save.st.km>=60],['gold','Gold tooth','Earn 12 badges',()=>save.badges.length>=12],['coral','Coral','',()=>false],['lime','Battery lime','',()=>false],['plum','Plum night','',()=>false],['milk','Cream','',()=>false],['mint','Old mint','',()=>false],['royal','Royal blue','',()=>false],['ember','Hot coals','',()=>false]];

const Quests=(()=>{
  const F={t:0,q:null,foes:[]},jobBeam=beam(YEL);jobBeam.visible=false;
  // ---- race gates ----
  const gateGeo=build([[C(.16,.2,7,7),'#3a302b',-7.5,3.5],[C(.16,.2,7,7),'#3a302b',7.5,3.5],...Array.from({length:20},(_,i)=>[B(.76,.75,.12),(i%10+(i/10|0))%2?'#f0dfb6':'#1d1614',-6.84+(i%10)*1.52,6.2+(i/10|0)*.75]).flatMap((q,i)=>[q,[B(.76,.75,.12),(i%10+(i/10|0))%2?'#1d1614':'#f0dfb6',q[2]+.76,q[3]]])],0);
  const gates=[0,1].map(()=>{const m=new T.Mesh(gateGeo,GLOW);m.visible=false;scene.add(m);return m});
  // ---- harpoon cable ----
  const cable=new T.Mesh(new T.BoxGeometry(.2,.16,1),new T.MeshLambertMaterial({color:'#c8506a'}));cable.visible=false;scene.add(cable);

  // mission races borrow the gates: the next one, and a smaller one after it
  const gate=(a,b)=>[a,b].forEach((q,k)=>{const m=gates[k];if(!q){if(!(G.job&&G.job.kind==='race'))m.visible=false;return}m.visible=true;m.position.set(q.x,terrain(q.x,q.z)-.3,q.z);m.rotation.y=q.h;m.scale.setScalar(k?.82:1)});
  function clear(){G.job=null;G.hook=null;F.q=null;F.foes=[];F.t=0;Eggs.clear();Nest.gone();cable.visible=jobBeam.visible=false;for(const m of gates)m.visible=false}
  function begin(){clear();run.jobT=G.free?14:22;run.day0=p.hull}
  // a spot beside a road between lo and hi metres away
  function roadSpot(lo,hi,off=8){for(let i=0;i<40;i++){const a=Math.random()*6.28,d=lo+Math.random()*(hi-lo),v=Math.random()<.5,X=p.x+Math.sin(a)*d,Z=p.z+Math.cos(a)*d;if(Math.max(Math.abs(X),Math.abs(Z))>HALF-420||Math.hypot(X,Z+30)<260||landAt(X,Z)!==landAt(p.x,p.z)||EDGE<170)continue;const k=Math.round((v?X:Z)/S);needTile(X,Z);const[x,z,h]=roadAt(v,k,v?Z:X,off);if(free(x,z,4)&&slope(x,z)<.4&&!inPlace(x,z,1))return{x,z,h,v,k,t:v?Z:X}}}
  const LEAD=['Old Gristle','Mother Maw','The Dentist','Slow Agony','Queen Marrow','Lefty Two-Jaws','Granny Sinew','The Pale Baron','Cousin Chew','The Undertaker'];
  const reward=(n,label)=>{n=Math.round(n);G.scrap+=n;run.style+=n;say(label+'  +'+n+(!G.free&&!G.homeward?'. Storm slowed 20s.':''),YEL);Sound.play.win();save.st.jobs++;store();if(!G.free&&!G.homeward){G.time+=20}for(let i=0;i<16;i++)puff(p.x+rr2(2),p.y+1,p.z+rr2(2),{life:.9,vx:p.vx*.7+rr2(8),vy:3+Math.random()*8,vz:p.vz*.7+rr2(8),s:.3,s1:.1,a:1,add:1,c:YEL,k:2})};
  const over=(msg)=>{if(msg)say(msg,WARN);const j=G.job;if(j&&j.e&&j.e.alive){if(j.e.type==='magpie'){j.e.alive=false;j.e.m.visible=false}else j.e.flee=true}Eggs.clear('trail');G.job=null;for(const m of gates)m.visible=false;run.jobT=(G.free?14:22)+Math.random()*14};
  // ---- side hunts. All of them happen around you while you drive: nothing out here is worth stopping for. Ignore one and it goes away ----
  const JOB={
    // something big with a name has picked up your smell
    bounty(){const q=sideSpot(95)||frontSpot();if(!q)return;const n=pick(LEAD),type=pick(['buggy','gunner','brute','flamer','plated'].filter((k,i)=>G.L>=[1,2,3.5,4,5][i])),e=spawn(type,q[0],q[1]);e.hp=e.max*=2.6;e.name=n;e.m.scale.setScalar(1.28);e.rise=.5;Sound.play.roar(.9);Coach.shout(n+' is hunting you!',{c:WARN,big:1,life:2.2});let lost=0;
      return{e,x:e.x,z:e.z,title:n,t:100,step(dt){this.x=e.x;this.z=e.z;if(!e.alive){save.st.bounty++;reward(150+G.L*22,n+' is dead');for(let i=0;i<7;i++)drop(e.x+rr2(5),e.z+rr2(5),false);drop(e.x,e.z,'ammo');if(save.st.bounty%2)Craft.find(landAt(e.x,e.z));return over()}lost=Math.hypot(e.x-p.x,e.z-p.z)>240?lost+dt:0;if(lost>7)over(n+' lost your trail')}}},
    magpie(){const q=sideSpot(46);if(!q)return;const e=spawn('magpie',q[0],q[1]),v=p.speed+10;e.h=run.fh;e.vx=Math.sin(e.h)*v;e.vz=Math.cos(e.h)*v;Sound.play.pickup();say('A Hoarder! Catch the gold one.',YEL,true);
      return{e,x:e.x,z:e.z,title:'Catch the Hoarder',t:36,step(){this.x=e.x;this.z=e.z;if(!e.alive){reward(90+G.L*12,'Hoarder gutted');for(let i=0;i<9;i++)drop(e.x+rr2(6),e.z+rr2(6),false);drop(e.x,e.z,true);over()}}}},
    // a line of eggs down the road ahead
    eggs(){const v=Math.abs(Math.cos(run.fh))>.7,k=Math.round((v?p.x:p.z)/S),u=v?p.z:p.x,dir=(v?Math.cos(run.fh):Math.sin(run.fh))>0?1:-1,w=roadAt(v,k,u,0);if(Math.hypot(w[0]-p.x,w[1]-p.z)>130)return;const N=18,L_=[];for(let i=0;i<N;i++){const t=u+dir*(120+i*14);if(Math.abs(t)>HALF-260)return;const q=roadAt(v,k,t,Math.sin(i*.55)*3.2);if(landAt(q[0],q[1])!==landAt(p.x,p.z)||Math.hypot(q[0]+6,q[1]+45)<170)return;needTile(q[0],q[1]);if(free(q[0],q[1],1.4))L_.push([q[0],q[1],t])}if(L_.length<12)return;
      let hit=0;const l=L_.map(q=>{const o=Eggs.add(q[0],q[1],'trail',()=>{hit++;Sound.play.kill(hit)});if(o)o.t_=q[2];return o}).filter(Boolean),end=L_[L_.length-1][2];say('Eggs on the road! Run them over.',YEL,true);
      return{x:l[0].x,z:l[0].z,title:'Egg trail',t:34,step(){const r=Eggs.of('trail').filter(o=>(o.t_-(v?p.z:p.x))*dir>-4);this.title='Eggs: '+hit+' of '+l.length;if(r.length){this.x=r[0].x;this.z=r[0].z}
        if(!r.length||((v?p.z:p.x)-end)*dir>8){const all=hit>=l.length-1;if(hit>l.length*.5)reward(hit*(5+G.L*.5)+(all?60+G.L*8:0),all?'Every last egg!':hit+' eggs crushed');over(hit>l.length*.5?'':'The eggs hatched')}}}},
    // as many as you can, as fast as you can
    slaughter(){const n=Math.round(14+G.L*2),k0=run.kills;call(2.2+G.L*.4);Sound.play.roar(.8);Coach.shout('Kill '+n+' before time runs out!',{c:YEL,big:1,life:2.4});
      return{x:p.x,z:p.z,quiet:1,title:'Slaughter',t:45,step(){const d=run.kills-k0;this.x=p.x;this.z=p.z;this.title='Kills: '+d+' of '+n;if(d>=n){reward(n*(7+G.L*.7),'Slaughter!');for(let i=0;i<6;i++)drop(p.x+p.vx*.7+rr2(9),p.z+p.vz*.7+rr2(9),i?false:'ammo');return over()}if(run.wave<=0&&G.foes.filter(e=>e.alive&&!e.guard&&!e.K.solo).length<5)call(1.8+G.L*.35)}}},
  };
  const call=n=>{run.pack=muster(n);run.wave=run.size=run.pack.length;run.stag=0;run.spawn=12};
  const DECK=['bounty','eggs','slaughter','magpie'];let deck=[];
  function offer(){const M=G.mission;for(let n=0;n<4;n++){if(!deck.length)deck=[...DECK].sort(()=>Math.random()-.5);const k=deck.pop();/* never two of the same at once */if(M&&(k==='bounty'&&M.kind==='hunt'||k==='slaughter'&&M.kind==='cull'||M.kind==='hold'&&M.s))continue;if(newbie()&&save.day<3&&k==='bounty')continue;const j=JOB[k]();if(j){G.job=j;j.kind=k;Sound.play.squelch();return}}run.jobT=8}
  const ground=()=>{for(;;){const k=kind();if(!KIND[k].solo)return k}};
  // ---- nests: four sacs, a caged Heart, and hatchlings for as long as anything in there is alive ----
  function fort(dt){
    if((F.t-=dt)<0){F.t=.5;let b=null,bd=1e9;for(const q of FORTS){const d=Math.hypot(q.x-p.x,q.z-p.z);if(d<bd){bd=d;b=q}}
      if(F.q&&(F.q!==b||bd>430)){for(const e of F.foes)if(e.alive){e.alive=false;e.m.visible=false}F.q=null;F.foes=[];Eggs.clear('nest');Nest.gone()}
      if(!F.q&&b&&bd<330&&!save.forts.includes(b.n)){F.q=b;F.said=F.open=false;F.hatch=1;F.foes=[];for(let s=0;s<4;s++){const c=local(b.x,b.z,s*Math.PI/2,0,22),e=spawn('turret',c[0],c[1]);e.soft=1;e.m.scale.setScalar(1.75);e.shoot=1+s*.7;F.foes.push(e)}
        const h=spawn('depot',b.x,b.z);h.soft=1;h.take=()=>{if(!(F.ping>G.t)){F.ping=G.t+.3;Sound.play.ping();sparks(b.x+rr2(3),h.y+3+Math.random()*3,b.z+rr2(3),5,1)}return 0};F.foes.push(h);Nest.lock(b.x,b.z);
        const r=seeded(b.n*17+3);for(let i=0;i<30;i++){const a=r()*6.28,d=10+r()*32,x=b.x+Math.cos(a)*d,z=b.z+Math.sin(a)*d;if(free(x,z,1.2)&&F.foes.every(e=>Math.hypot(e.x-x,e.z-z)>4))Eggs.add(x,z,'nest')}
        for(let i=0;i<Math.min(4,1+G.L/3|0);i++){const a=Math.random()*6.28;spawn(ground(),b.x+Math.cos(a)*20,b.z+Math.sin(a)*20,true)}}
      if(F.q&&bd<115){run.spawn=Math.max(run.spawn,6);if(!F.said){F.said=true;Sound.play.roar(.8);say(save.st.fortSeen?'A nest! Burst the sacs.':'A nest. Burst its 4 sacs, then kill the Heart.',WARN,!!save.st.fortSeen);save.st.fortSeen=1}}}
    if(!F.q||!F.foes.length)return;const q=F.q,alive=F.foes.filter(e=>e.alive),left=F.left=alive.length,sacs=alive.filter(e=>e.type==='turret'),heart=F.foes[4],D_=Math.hypot(q.x-p.x,q.z-p.z);
    // drive straight through them: soft things burst, and hardly slow you down
    if(!p.dead&&p.speed>8)for(const e of alive){const d=Math.hypot(e.x-p.x,e.z-p.z);if(d<(e===heart?4.6:3.7)&&!(e.rt>G.t)){e.rt=G.t+.7;if(e===heart&&sacs.length)continue;p.vx*=.86;p.vz*=.86;p.shake=Math.max(p.shake,.45);buzz(50);Gore.burst({...e,y:e.y+1.5},1.2);Gore.splash(2);hurtFoe(e,e===heart?70+p.speed*3.2:60+p.speed*9,true)}}
    if(!sacs.length&&heart.alive&&!F.open){F.open=true;heart.take=null;Sound.play.smash();Sound.play.roar();for(let i=0;i<14;i++)puff(q.x+rr2(5),heart.y+1+Math.random()*5,q.z+rr2(5),{life:1.2,vx:rr2(5),vy:3,vz:rr2(5),s:.8,s1:3,a:.6,c:'#a80d10'});say('The Heart is open! Kill it!',YEL,true)}
    if(F.open&&heart.alive&&D_<120)hurtFoe(heart,heart.max*.03*dt,false);// torn open, it bleeds: going round and round it still ends
    Nest.step(dt,F.open);
    if(left&&D_<150&&!p.dead&&(F.hatch-=dt)<0){F.hatch=Math.max(.9,2.1-G.L*.1);if(G.foes.length<CROWD-4){const e=pick(alive),a=Math.random()*6.28,f=spawn(Math.random()<.4?'biker':'buggy',e.x+Math.cos(a)*5,e.z+Math.sin(a)*5);f.rise=.5;Gore.spurt(f.x,f.y+.6,f.z,0,0,8);if(D_<80)Sound.play.growl(.3)}}
    if(D_<300&&Math.random()<dt*9){const a=Math.random()*6.28,d=Math.random()*36;puff(q.x+Math.cos(a)*d,terrain(q.x,q.z)+1,q.z+Math.sin(a)*d,{life:4,vx:1+rr2(.6),vy:1.6,vz:rr2(.6),s:.12,s1:.3,a:.8,add:1,c:Math.random()<.5?'#c8ff4a':'#ff6a3a',k:1.6})}
    if(!left){const n=Math.round(170+G.L*40);save.forts.push(q.n);run.fortAt=landAt(q.x,q.z);F.q=null;F.foes=[];F.left=undefined;G.scrap+=n;run.style+=n;Sound.play.win();say('Nest burned out!  +'+n,GOOD,true);Craft.find(run.fortAt);if(!G.free&&!G.homeward)G.time+=30;
      Nest.gone();Nest.burn(q);for(const o of Eggs.of('nest'))Eggs.pop(o,true);for(let i=0;i<5;i++){const a=i*1.26;explode(q.x+Math.cos(a)*18,terrain(q.x,q.z)+2,q.z+Math.sin(a)*18,1.6)}Sound.play.boom(1);p.shake=Math.max(p.shake,.5);
      for(let i=0;i<8;i++)drop(p.x+rr2(12)+Math.sin(p.h)*14,p.z+rr2(12)+Math.cos(p.h)*14,i===0?true:i===1?'boost':i<4?'ammo':false);store()}
  }
  // ---- harpoon ----
  function hook(e,dt,dist){
    if(e.guard||p.dead)return;e.hk=(e.hk??3+Math.random()*3)-dt;const al=(e.x-p.x)*Math.sin(p.h)+(e.z-p.z)*Math.cos(p.h);
    if(e.wind>0){e.wind-=dt;if(Math.random()<dt*40)Gore.spurt(e.x-Math.sin(e.h)*2,e.y+2.2,e.z-Math.cos(e.h)*2,0,0,1);if(e.wind<=0&&!G.hook&&dist<44&&al>2){G.hook={e,t:7,b:0};Sound.play.gore(1);Sound.play.growl(1.2);p.shake=Math.max(p.shake,.35);say('Its tongue has you! Boost to break free.',WARN,true);buzz(80)}return}
    if(e.hk<0&&dist<36&&al>7&&!G.hook){e.hk=9+Math.random()*4;e.wind=.8;Sound.play.roar(.7)}
  }
  function stepHook(dt){const h=G.hook;if(!h){cable.visible=false;return}const e=h.e,dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz)||1;h.t-=dt;
    if(!e.alive||p.dead||h.t<0||d>75){G.hook=null;cable.visible=false;return}
    if(p.b>.7){h.b+=dt;if(h.b>.75){G.hook=null;cable.visible=false;award(15,'Tongue torn off');Sound.play.gore(1.2);Gore.spurt(p.x+Math.sin(p.h)*2,p.y+1,p.z+Math.cos(p.h)*2,p.vx,p.vz,14);return}}
    G.hint='Boost to tear the tongue off';if(d>9){const k=(h.b>0?5:11)*dt;p.vx+=dx/d*k*.5;p.vz+=dz/d*k*.5;const s=1-.32*dt;p.vx*=s;p.vz*=s;p.w+=Math.sin(G.t*2.6)*2.1*dt}hurt(2.2*dt,'Dragged off by a Lasher',h.e,true);
    _a.set(p.x+Math.sin(p.h)*2.5,p.y+.95,p.z+Math.cos(p.h)*2.5);_b.set(e.x-Math.sin(e.h)*2.6,e.y+2.1,e.z-Math.cos(e.h)*2.6);cable.position.copy(_a).lerp(_b,.5);cable.lookAt(_b);cable.scale.set(1,1,_a.distanceTo(_b));cable.visible=true}
  // ---- fliers and fixed guns move by their own rules ----
  function solo(e,dt,dist){
    const K=e.K;if(K.still){if(e.type==='turret'){let a=Math.atan2(p.x-e.x,p.z-e.z)-e.h;a=Math.atan2(Math.sin(a),Math.cos(a));e.h+=clamp(a,-1.6*dt,1.6*dt)}else e.h=0;e.m.position.set(e.x,e.y,e.z);e.m.rotation.set(0,e.h,0);return}
    e.ph+=dt;const Fx=Math.sin(run.fh),Fz=Math.cos(run.fh),ahead=30+7*Math.sin(e.ph*.7),lat=13*Math.sin(e.ph*.55+e.side),tx=p.x+Fx*ahead-Fz*lat,tz=p.z+Fz*ahead+Fx*lat,k=Math.min(1,2.4*dt);
    if(dist>190){const q=sideSpot(60);if(q){e.x=q[0];e.z=q[1];e.vx=p.vx;e.vz=p.vz}}
    const ax=(p.vx+(tx-e.x)*1.1-e.vx)*k,az=(p.vz+(tz-e.z)*1.1-e.vz)*k;e.vx+=ax;e.vz+=az;const v=Math.hypot(e.vx,e.vz);if(v>85){e.vx*=85/v;e.vz*=85/v}e.x+=e.vx*dt;e.z+=e.vz*dt;
    const g=Math.max(terrain(e.x,e.z),terrain(e.x+e.vx*.6,e.z+e.vz*.6))+7.5+Math.sin(e.ph*1.9)*.8;e.y+=(g-e.y)*Math.min(1,3*dt);let a=(v>4?Math.atan2(e.vx,e.vz):run.fh)-e.h;a=Math.atan2(Math.sin(a),Math.cos(a));e.h+=a*Math.min(1,4*dt);
    e.roll+=(clamp(-(ax*Math.cos(e.h)-az*Math.sin(e.h))/dt*.03,-.5,.5)-e.roll)*Math.min(1,5*dt);e.m.position.set(e.x,e.y,e.z);e.m.rotation.set(.12,e.h,e.roll);
    if(e.guard)e.guard=false;if(e.hp<e.max*.6&&Math.random()<dt*18)puff(e.x,e.y+.6,e.z,{life:1.1,s:.5,s1:2.4,a:.45,c:'#1d1512',vy:1});
    e.shoot-=dt;const al=(e.x-p.x)*Fx+(e.z-p.z)*Fz;if(e.shoot<0&&al>14&&al<48&&!p.dead){e.shoot=2.6+Math.random()*1.6;const m=mines.find(q=>!q.visible);if(m){m.visible=true;m.age=0;m.fuse=.8;m.fall=1;m.vy=-2;m.scale.setScalar(.75);m.position.set(e.x+rr2(2),e.y-.8,e.z+rr2(2));layEgg(m)}}
  }
  function step(dt){
    fort(dt);Eggs.step(dt);stepHook(dt);
    if(!p.dead){const j=G.job;if(j){j.t-=dt;j.step(dt);if(G.job===j&&(j.t<0||G.homeward&&!j.e)){over(j.t<0?(j.kind==='bounty'?j.e.name+' gave up on you':'Too slow'):'')}}
      else if((save.day>1||G.free)&&!G.homeward&&G.time>45){run.jobT-=dt*(has('radio')?2:1);if(run.jobT<0&&!F.q&&!G.radio&&!queue.length)offer()}}
    const j=G.job;jobBeam.visible=!!j&&!j.quiet;if(j){const dx=j.x-camera.position.x,dz=j.z-camera.position.z,d=Math.hypot(dx,dz),f=Math.min(1,900/d),w=Math.max(.7,Math.min(d,900)*.004);jobBeam.position.set(camera.position.x+dx*f,f<1?camera.position.y-30:terrain(j.x,j.z),camera.position.z+dz*f);jobBeam.scale.set(w,j.e?34:70,w)}
    if((run.bt=(run.bt||0)-dt)<0){run.bt=1.5;for(let i=0;i<BADGES.length;i++)if(!save.badges.includes(i)&&BADGES[i][2]()){save.badges.push(i);G.scrap+=60;run.style+=60;(run.badges=run.badges||[]).push(BADGES[i][0]);store();break}}
  }
  // nobody lives outside the walls. The crew are people of Haven, and they join whoever gives them a reason to: kills, side hunts, bosses and nests all count
  const FAME=[3,8,15,24,35,48,64,82,105],fame=()=>save.kills/30+save.st.jobs+(save.st.bounty||0)*2+save.forts.length*3+save.rigs*5;
  function home(){save.st.km+=run.driven/1000;const n=save.crew.length,l=CREW.filter(c=>!has(c.id));if(!l.length||fame()<FAME[n])return'';const c=pick(l);save.crew.push(c.id);return c.n+' joined your crew. '+c.d+'.</b><br>“'+c.say+'”<b>'}
  return{roadSpot,reward,gate,begin,clear,step,home,solo,hook,JOB,offer,fort:F,over,call};
})();

// ---- the Haven notebook: crew, paint and badges ----
const Book=(()=>{let tab='crew';
  function draw(){const el=document.getElementById('bookBody');for(const b of document.querySelectorAll('#haven [data-tab]'))b.classList.toggle('on',b.dataset.tab===tab);
    el.className=tab==='deco'?'paint':tab;el.scrollTop=0;
    if(tab==='crew')el.innerHTML=CREW.map(c=>{const h=has(c.id);return`<div class="who${h?'':' off'}"><i style="background:${h?c.c:'#cdb98c'}"></i><b>${h?c.n:'Not convinced yet'}</b><span>${h?c.d:'Kill monsters, take bosses and burn nests'}</span></div>`}).join('');
    else if(tab==='paint')el.innerHTML=PAINTS.map(([id,n])=>{const o=Regions.has(id),c=PAINT[id],need=id==='gold'?'All 40 regions':'In '+Regions.whereIs(id);return`<button data-p="${id}" ${o?'':'disabled'} class="${save.paint===id?'sel':''}"><i style="background:linear-gradient(90deg,${c[0]} 0 38%,${c[2]} 38% 62%,${c[0]} 62%)"></i><b>${n}</b><span>${o?(save.paint===id?'On the car':'Tap to spray'):need}</span></button>`}).join('');
    else if(tab==='deco')el.innerHTML=Deco.page();else if(tab==='things'||tab==='photos')el.innerHTML=Finds.page(tab);
    else el.innerHTML=BADGES.map(([n,d],i)=>`<div class="who${save.badges.includes(i)?'':' off'}"><i class="star">${save.badges.includes(i)?'★':'☆'}</i><b>${n}</b><span>${d}</span></div>`).join('')}
  return{draw,set(t){tab=t;draw()}};
})();
