// The bounty board: what there is to do each day, and what each job asks of you while you drive.
// A job's targets live in G.caches, so the compass, the scope, the map and the dash lamps all follow them without knowing what they are.
const Missions=(()=>{
  const WHO=['Rusty Jack','Mother Knuckle','The Dentist','Slow Eddie','Queen Gasket','Lefty Two-Thumbs','Granny Shrapnel','Baron Von Bolt','Cousin Diesel','The Accountant'],LOAD=['glass','eggs','old china','medicine bottles','a stained-glass window'];
  const HOLD_R=75,s_=n=>n===1?'':'s';
  // k: what it pays against the plain distance, t: seconds allowed on top of the driving, at each stop, d: added danger, day: first day it is offered
  const KIND_={
    salvage:{k:.75,t:8,d:0,day:1,n:b=>3+Math.min(2,b),title:o=>'Scrap run',text:o=>`Pick up ${o.n} supply caches. You keep the scrap inside each one on top of the pay.`},
    courier:{k:1,t:6,d:0,day:1,n:b=>3,title:o=>'Mail round',text:o=>`Drop a parcel at ${o.n} places. Drive through each blue light, no need to stop.`},
    rescue:{k:1.15,t:13,d:0,day:1,n:b=>b?3:2,title:o=>'Bring them home',text:o=>`${o.n} people are stranded out there. Stop right beside each one, then drive them all back.`},
    stunt:{k:1.1,t:35,d:0,day:1,n:b=>1,title:o=>'Daredevil',text:o=>`Grab ${o.need} things in mid-air. Wrecks, slabs and ledges all make good jumps.`},
    race:{k:1.35,t:0,d:0,day:1,n:b=>1,title:o=>'Beat the clock',text:o=>`Drive through ${o.need} gates in order, then get back. There is very little time to spare.`},
    scout:{k:.95,t:5,d:0,day:1,n:b=>b>1?3:2,title:o=>'Into the blank',text:o=>`Drive to ${o.n} places, take a good look, and come back to tell us what is there.`},
    haul:{k:1.3,t:14,d:1,day:1,n:b=>3,title:o=>'Heavy load',text:o=>`Stop at ${o.n>2?o.n-1+' places':o.stops[0].name} to load up, then take it all to ${o.stops[o.n-1].name}. Raiders can hear a full truck from farther away.`},
    hold:{k:1.5,t:58,d:1,day:2,n:b=>1,title:o=>'Hold the line',text:o=>`Stay near the light at ${o.place} for ${o.need} seconds while raiders try to move you. Keep driving in circles.`},
    fragile:{k:1.35,t:6,d:0,day:2,n:b=>1,title:o=>'Handle with care',text:o=>`Take ${o.load} to ${o.place}. Every knock breaks some of it and cuts your pay.`},
    hunt:{k:1.4,t:45,d:1,day:2,n:b=>b>1?2:1,title:o=>'Wanted: '+o.who,text:o=>o.n>1?`Find and wreck ${o.n} gang bosses. They are tough and never alone.`:`Find and wreck ${o.who}, last seen near ${o.place}. Tough, and never alone.`},
    convoy:{k:1.35,t:50,d:1,day:2,n:b=>b>1?2:1,title:o=>'Truck robbery',text:o=>o.n>1?`${o.n} supply trucks are on the roads near ${o.place}. Wreck them both. Expect escorts.`:`A supply truck is on the road near ${o.place}. Wreck it. Expect an escort.`},
    cull:{k:1.4,t:40,d:1,day:3,n:b=>b>1?3:2,title:o=>'Clear them out',text:o=>`Raiders have made ${o.n} camps. Wreck every car in all of them.`},
    fort:{k:1.75,t:100,d:3,day:3,n:b=>1,title:o=>'Storm '+o.place,text:o=>`Destroy the 4 gun towers and the fuel in the middle. Once it falls it stays ours.`},
    rig:{k:3,t:120,d:5,day:5,n:b=>1,title:o=>o.who,text:o=>`A war rig owns the roads near ${o.place}. Wreck it, then grab its cache. Repair first and bring every missile you can.`},
  };
  const POOL=[['salvage','courier','rescue','haul','stunt','race','scout','hold'],['salvage','hunt','haul','convoy','rescue','courier','scout','hold','race','fragile','cull','fort'],['hunt','fort','haul','salvage','fragile','scout','convoy','cull','rescue'],['hunt','fort','haul','salvage','cull','convoy','scout','fragile']];
  // where the day's jobs are: [nearest, farthest, how hard, which land]. Always some at home, the rest in the lands you have the gear for
  const BANDS=day=>{if(day===1)return[[650,1400,0,0],[650,1500,0,0],[1000,1900,0,0]];const t=Biomes.top(),H=[[700,1600,0,0],[1000,2300,1,0]],w=l=>l===4?[[10200,12600,3,4],[11500,14600,3,4]]:[[2600,5200,l===1?1:2,l],[4600,9600,l===3?3:2,l]];
    return t?[...H,...w(t),...(t>1?[w(1+day%(t-1))[0]]:[])]:[...H,[1100,2350,1,0],...(day>3?[[900,2350,1,0]]:[])]};
  const far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),O={x:HAVEN.x,z:HAVEN.z},PACE=26,mul=b=>1+.09*(b-1);
  let memo=null,sel=0;
  // the places a job visits: one the right distance out, then others close by, each used once
  function chain(r,n,lo,hi,used,ok_=q=>q.id!=='fort',ld=0,deep=0){const ok=q=>ok_(q)&&landAt(q.x,q.z)===ld&&EDGE>deep;
    const c=PLACES.filter(q=>{const d=far(q,O);return d>=lo&&d<=hi&&ok(q)&&!used.has(q.n)});if(!c.length)return null;const l=[c[r()*c.length|0]];
    while(l.length<n){const a=l[l.length-1],m=PLACES.filter(q=>ok(q)&&!l.includes(q)&&!used.has(q.n)&&far(q,a)>330&&far(q,O)<hi*1.15&&far(q,O)>500).map(q=>[far(q,a)+Math.abs(far(q,O)-far(a,O))*.3,q]).sort((x,y)=>x[0]-y[0]);if(!m.length)break;l.push(m[r()*Math.min(4,m.length)|0][1])}
    return l}
  const trip=l=>{let a=O,d=0;for(const q of l){d+=far(a,q);a=q}return d+far(a,O)};
  // a loop of road for the race: out of the gate, round a block or two and home again, one gate in the middle of each stretch
  function loop(r,big){const a=(r()<.5?-1:1)*(2+(r()*(big?2:1)|0)),b=(r()<.5?-1:1)*(2+(r()*(big?3:2)|0)),N=[[0,0]],go=(i,j)=>{let[x,y]=N[N.length-1];while(x!==i||y!==j){x+=Math.sign(i-x);if(x===i&&y!==j&&N[N.length-1][0]===x)y+=Math.sign(j-y);N.push([x,y])}};
    go(0,b);go(a,b);go(a,0);go(0,0);const out=[];for(let k=1;k<N.length;k++){const[p0,q0]=N[k-1],[p1,q1]=N[k],v=p0===p1,t=((v?q0+q1:p0+p1)/2)*S,w=roadAt(v,v?p0:q0,t,0);if(Math.hypot(w[0]+6,w[1]+45)<165)continue;const back=(v?q1-q0:p1-p0)<0;out.push({x:w[0],z:w[1],h:w[2]+(back?Math.PI:0)})}return out}
  function make(kind,[lo,hi,b,ld=0],r,used){
    const K=KIND_[kind],o={kind,b,n:b>2?Math.min(K.n(b),kind==='salvage'?3:2):K.n(b),load:LOAD[r()*LOAD.length|0],who:WHO[r()*WHO.length|0]};let len;
    if(kind==='race'){o.gates=loop(r,b>0);o.need=o.gates.length;if(o.gates.some(q=>edgeAt(q.x,q.z)<150))return null;o.stops=[];len=trip(o.gates);o.place='the block roads';o.at=o.gates.reduce((a,q)=>far(q,O)>far(a,O)?q:a)}
    else if(kind==='stunt'){o.need=5+b*2;o.stops=[];len=1500+o.need*260;o.place='around Haven';o.at={x:0,z:900}}
    else{const l=chain(r,o.n,lo,hi,used,kind==='fort'?q=>q.id==='fort'&&!save.forts.includes(q.n):kind==='scout'&&r()<.9?q=>q.id!=='fort'&&!save.found.includes(q.n):undefined,ld,kind==='rig'||kind==='convoy'?900:0);if(!l)return null;
      o.stops=l.map(q=>({x:q.x,z:q.z,r:q.r,name:q.name,n:q.n}));o.n=l.length;l.forEach(q=>used.add(q.n));len=trip(l);o.place=l[0].name;o.at=l.reduce((a,q)=>far(q,O)>far(a,O)?q:a)}
    if(ld&&len>(ld===4?25000:13500))return null;const way=ld?ld===2?1.4:1.3:1;// the roads wind, and there is a pass to find
    if(kind==='haul'&&o.n<2)return null;if(kind==='hold')o.need=b>1?60:45;o.len=len;o.L=danger(o.at.x,o.at.z);
    o.time=Math.round((27+(kind==='race'?len/30:len*way/PACE)+K.t*o.n+(kind==='fort'||kind==='hunt'||kind==='cull'?o.L*3*o.n:0))/5)*5;
    o.pay=Math.round((150+len*.115)*mul(o.L)*K.k/10)*10;o.risk=clamp(Math.ceil((o.L+K.d)/2.1),1,5);o.title=K.title(o);o.text=K.text(o);return o}
  const rigDue=()=>Math.floor(save.day/5)>save.rigs;
  function list(){
    const day=save.day,key=[day,save.forts.length,save.rigs,Biomes.top(),newbie()].join();if(memo&&memo.key===key)return memo.l;const l=[],r=seeded(day*7919+13),used=new Set(),had=new Set(),EASY=!newbie()?null:day===1?['salvage']:day===2?['salvage','courier','scout']:null;// new players start with jobs that are only driving and grabbing
    for(const B of BANDS(day)){const pool=POOL[B[2]].filter(k=>!had.has(k)&&KIND_[k].day<=day&&(!EASY||EASY.includes(k)));while(pool.length){const k=pool.splice(r()*pool.length|0,1)[0],o=make(k,B,r,used);if(o){had.add(k);l.push(o);break}}}
    if(rigDue()){const o=make('rig',[[600,1500,1,0],[3500,8600,1,1],[3500,8600,2,2],[3500,8600,2,3],[11200,14000,3,4]][Math.min(save.rigs,Biomes.top())],r,used);if(o){o.who=o.title=BOSS[save.rigs%BOSS.length][0];l.unshift(o)}}
    memo={key,l};sel=0;return l}
  // ---- while driving ----
  const people=[];function person(i){if(!people[i]){const m=new T.Mesh(Quests.person,MAT);m.castShadow=true;m.visible=false;scene.add(m);people[i]=m}return people[i]}
  const zone=new T.Mesh(new T.CylinderGeometry(HOLD_R,HOLD_R,1,48,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'varying float h;void main(){h=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;void main(){gl_FragColor=vec4(vec3(.25,.75,.85)*pow(1.-h,2.)*.5,1.);}'}));zone.scale.y=9;zone.visible=false;scene.add(zone);
  const ground=()=>{for(let i=0;i<40;i++){const k=kind();if(!KIND[k].solo)return k}return'buggy'};
  function clear(){G.mission=null;zone.visible=false;for(const m of people)m.visible=false;Quests.gate()}
  // the day's targets, as a list for G.caches. Plain ones are supply caches you drive through; task ones are judged in step()
  function begin(o){
    const M=G.mission={...o,done:0,ok:false,cargo:1,hull:0,t:0},r=seeded(save.day*131+7),at=q=>spotIn(q,r),task=(q,x={})=>({x:q.x,z:q.z,place:q.name,got:false,task:true,...x});
    if(o.kind==='salvage')return M.need=o.n,o.stops.map(at);
    if(o.kind==='rig')return M.need=1,[{...task(o.stops[0]),task:false,boss:true,place:'War rig'}];
    if(o.kind==='race'){M.i=0;return[task(o.gates[0])]}
    if(o.kind==='stunt')return[task({x:0,z:400})];
    if(o.kind!=='hold')M.need=o.n;
    return o.stops.map((q,i)=>{const c=o.kind==='fort'||o.kind==='scout'?task(q):{...at(q),got:false,task:true};
      if(o.kind==='rescue'){const m=c.who=person(i);m.position.set(c.x,terrain(c.x,c.z),c.z);m.visible=true}
      if(o.kind==='haul'&&i===o.n-1)c.later=true;
      if(o.kind==='convoy'){const i=clamp(Math.round(q.x/S),3-RN,RN-3),j=clamp(Math.round(q.z/S),3-RN,RN-3);c.road=[i,j]}
      if(o.kind==='fort'||o.kind==='scout')c.n=q.n,c.r=q.r;if(o.kind==='hunt')c.boss_=i?WHO[(WHO.indexOf(o.who)+i*3)%WHO.length]:o.who;return c})}
  // called once the world is set up: things that need the raiders' pool
  function ready(){const M=G.mission;if(!M)return;M.hull=p.hull;if(M.kind==='convoy')for(const c of G.caches){const[i,j]=c.road,e=c.e=spawn('hauler',roadV(i,j*S+36),j*S+36);Object.assign(e,{ci:i,cj:j,axis:1,k:i,s:j*S+36,dir:-1,last:0,h:Math.PI})}
    if(M.kind==='hold'){const c=G.caches[0];zone.position.set(c.x,terrain(c.x,c.z)+1,c.z);zone.visible=true}}
  const LINE={haul:M=>'Blue lights: stop at each and load up.',salvage:M=>`Find ${M.n} caches, then get home.`,courier:M=>`${M.n} parcels to drop. Blue lights.`,rescue:M=>`${M.n} people to fetch. Stop beside them.`,stunt:M=>`Catch ${M.need} things in the air.`,race:M=>'Through the gates, fast as you can!',scout:M=>`Go and look at ${M.n} places.`,hold:M=>`Get to ${M.place} and hold it.`,fragile:M=>'Easy now. It breaks.',hunt:M=>`Find ${M.who} and wreck the car.`,convoy:M=>`Find the supply truck${s_(M.n)}.`,cull:M=>`${M.n} raider camps. Clear them all.`,fort:M=>`Head for ${M.place}. Towers first.`,rig:M=>'Find the war rig. It has a cache.'};
  const opening=()=>LINE[G.mission.kind](G.mission);
  function all(msg){const M=G.mission;G.homeward=true;if(M){M.ok=true;zone.visible=false;Quests.gate()}Sound.play.horn();say(msg||'Job done. Follow green home!',GOOD,true)}
  function tick(c,msg){const M=G.mission;c.got=true;c.m.beam.visible=false;G.got++;M.done++;Sound.play.ready();for(let i=0;i<14;i++)puff(p.x+rr2(2),p.y+1,p.z+rr2(2),{life:.8,vx:p.vx*.6+rr2(7),vy:3+Math.random()*7,vz:p.vz*.6+rr2(7),s:.3,s1:.1,a:1,add:1,c:'#6fe3f2',k:2});if(G.caches.every(q=>q.got))all();else if(msg)say(msg,GOOD)}
  const move=(c,x,z)=>{c.x=x;c.z=z;if(c.m){c.m.position.set(x,terrain(x,z),z)}};
  function step(dt){
    const M=G.mission;if(!M||p.dead)return;
    if(M.kind==='fragile'){const lost=M.hull-p.hull;M.hull=p.hull;if(lost>.3&&M.cargo>0&&!M.ok){M.cargo=Math.max(0,M.cargo-lost/p.maxHull*1.1);if(M.cargo<=0){M.ruined=true;for(const c of G.caches){c.got=true;c.m.beam.visible=false}G.homeward=true;say('All of it is broken. Just get home.',WARN,true)}}}
    if(G.homeward)return;
    for(const c of G.caches){if(c.got||!c.task)continue;const d=Math.hypot(c.x-p.x,c.z-p.z);STEP[M.kind]&&STEP[M.kind](c,d,M,dt);if(G.homeward)break}}
  const STEP={
    haul(c,d,M){if(c.later){c.m.beam.visible=false;if(M.done<M.n-1)return;c.later=false;c.m.beam.visible=true;say('All loaded. Take it to '+c.place+', quietly.',CYAN)}if(d<34){const last=M.done>=M.n-1;G.hint=last?'Stop to unload':'Stop to load up';if(d<13&&p.speed<5){Sound.play.thunk();run.load=last?null:{};tick(c,last?'':'Loaded.')}}},
    courier(c,d){if(d<13)tick(c,c.place+': delivered.')},
    fragile(c,d,M){if(d<13){const k=Math.round(M.cargo*100);tick(c);if(k<100)say(k+'% of it arrived whole.',k>60?GOOD:AMBER)}},
    scout(c,d){if(d<Math.max(45,c.r*.55))tick(c,c.place+': seen.')},
    rescue(c,d,M,dt){const m=c.who;m.rotation.y=Math.atan2(p.x-c.x,p.z-c.z);m.position.y=terrain(c.x,c.z)+Math.abs(Math.sin(G.t*7+c.x))*.14;if(d<700&&Math.random()<dt*14)puff(c.x+.6,m.position.y+2.8,c.z,{life:3.2,vx:2,vy:7,vz:rr2(.6),s:.8,s1:6,a:.5,c:'#e0402a',k:1.5});if(d<30)G.hint='Stop beside them';
      if(d<9&&p.speed<5){m.visible=false;Sound.play.repair();const l=CREW.filter(q=>!has(q.id));if(!M.done&&l.length&&!run.aboard){run.aboard=pick(l);tick(c,run.aboard.n+' is aboard.')}else tick(c,'Got them.')}},
    hunt(c,d,M){if(!c.e&&d<290){const e=c.e=spawn(pick(['buggy','gunner','brute','flamer','plated'].filter((k,i)=>G.L>=[1,1,3,3,4][i])),c.x,c.z,true);e.hp=e.max*=2.6;e.name=c.boss_;e.m.scale.setScalar(1.28);for(let i=0;i<Math.min(4,1+G.L*.4|0);i++)spawn(ground(),c.x+rr2(16),c.z+rr2(16),true)}
      if(c.e){move(c,c.e.x,c.e.z);if(!c.e.guard&&!c.seen){c.seen=1;Sound.play.horn();say(c.boss_+'!',WARN,true)}if(!c.e.alive){save.st.bounty++;for(let i=0;i<5;i++)drop(c.x+rr2(5),c.z+rr2(5),false);drop(c.x,c.z,'ammo');tick(c,c.boss_+' is finished.')}}},
    convoy(c,d){const e=c.e;move(c,e.x,e.z);if(!c.met){c.met=1;Patrols.escort(e,clamp(1.5+G.L*.4,2,5))}if(!e.alive){save.st.convoy++;for(let i=0;i<9;i++)drop(e.x+rr2(6),e.z+rr2(6),false);drop(e.x+2,e.z,'boost');drop(e.x-2,e.z,'ammo');tick(c,'Truck emptied.')}},
    cull(c,d){if(!c.foes&&d<300){c.cx=c.x;c.cz=c.z;c.foes=[];const n=Math.min(7,2+G.L*.55|0);for(let i=0;i<n;i++){const a=i/n*6.28;c.foes.push(spawn(ground(),c.x+Math.cos(a)*11,c.z+Math.sin(a)*11,true))}}
      if(c.foes){const l=c.foes.filter(e=>e.alive);c.left=l.length;if(!l.length)return tick(c,'Camp cleared.');const e=l.reduce((a,q)=>Math.hypot(q.x-p.x,q.z-p.z)<Math.hypot(a.x-p.x,a.z-p.z)?q:a);move(c,e.x,e.z)}},
    fort(c){if(save.forts.includes(c.n))tick(c)},
    hold(c,d,M,dt){M.in=d<HOLD_R;if(M.in){if(!M.t)say('Hold here. Keep moving!',WARN,true);M.t+=dt;M.done=Math.min(M.need,Math.floor(M.t));run.spawn=Math.min(run.spawn,2.5);if(M.t>=M.need){M.done=M.need-1;tick(c)}}else if(M.t&&d<300)G.hint='Get back to the light'},
    race(c,d,M){const q=M.gates[M.i],s=Math.sin(q.h),k=Math.cos(q.h),a=((M.px??p.x)-q.x)*s+((M.pz??p.z)-q.z)*k,b=(p.x-q.x)*s+(p.z-q.z)*k,o=Math.abs((p.x-q.x)*k-(p.z-q.z)*s);M.px=p.x;M.pz=p.z;Quests.gate(q,M.gates[M.i+1]);
      if(a*b<=0&&o<11&&Math.abs(b)<30){M.i++;if(M.i>=M.gates.length){save.st.race++;tick(c);return}M.done++;Sound.play.ready();move(c,M.gates[M.i].x,M.gates[M.i].z)}},
    stunt(c,d,M,dt){const n=run.air?run.air.size:0;if(n>M.done){M.done=Math.min(n,M.need);if(n>=M.need){M.done--;return tick(c)}}
      if((M.look=(M.look||0)-dt)<0){M.look=.4;let b=null,bd=1e9;for(const t of tiles.values())for(const o of t.ramps){if(run.air&&[0,1,2].every(i=>run.air.has(o.key+i)))continue;const e=Math.hypot(o.x-p.x,o.z-p.z)*(o===M.at_?.6:1);if(e<bd){bd=e;b=o}}if(b){M.at_=b;move(c,b.x-b.si*4,b.z-b.co*4)}}},
  };
  // what the radio shows when it is quiet
  function goal(){const M=G.mission;if(!M)return['',''];const n=M.need,i=Math.min(n,M.done+1),B='Follow the blue mark',c=G.caches.find(q=>!q.got&&q.foes&&q.left);switch(M.kind){
    case'salvage':return['Cache '+i+' of '+n,B,CYAN];case'haul':return M.done<M.n-1?['Load '+i+' of '+(n-1),'Stop at the blue mark',CYAN]:['Deliver the load','Stop at the blue mark',CYAN];case'courier':return['Parcel '+i+' of '+n,B,CYAN];case'rescue':return['Person '+i+' of '+n,'Stop by the red flare',CYAN];case'scout':return['Place '+i+' of '+n,B,CYAN];
    case'race':return['Gate '+i+' of '+n,B,CYAN];case'stunt':return['Caught '+M.done+' of '+n,'Blue mark: next jump',CYAN];case'hold':return M.t?[(n-M.done)+' seconds left',M.in?'Stay near the light':'Get back to the light',M.in?CYAN:WARN]:['Hold '+M.place,B,CYAN];
    case'fragile':return['Deliver '+M.load,Math.round(M.cargo*100)+'% still whole',M.cargo>.6?CYAN:WARN];case'hunt':return['Wanted: '+(n>1?i+' of '+n:M.who),B,CYAN];case'convoy':return['Truck '+i+' of '+n,B,CYAN];
    case'cull':return c?['Clear the camp',c.left+(c.left===1?' car left':' cars left'),WARN]:['Camp '+i+' of '+n,B,CYAN];case'fort':return['Storm '+M.place,B,CYAN];default:return['Wreck the war rig','Follow the red mark',WARN]}}
  // what it pays: all of it, or what the cargo is worth
  const pay=()=>{const M=G.mission;return M&&M.ok?Math.round(M.pay*(M.kind==='fragile'?M.cargo:1)):0};
  // ---- the board itself ----
  const el=id=>document.getElementById(id),km=m=>(m/1000).toFixed(1)+' km';
  function draw(){const l=list(),o=l[sel]||l[0],L=danger(o.at.x,o.at.z),weak=typeof reach==='function'&&L>reach();
    el('jobs').innerHTML=l.map((q,i)=>`<button data-j="${i}" class="${q===o?'on':''}"><b>${q.title}</b><span>${q.pay}</span></button>`).join('');
    el('job').innerHTML=`<h3>${o.title}</h3><p>${o.text}</p><dl><dt>Reward</dt><dd class="pay">${o.pay} scrap</dd><dt>Storm in</dt><dd>${Cockpit.clock(o.time)}</dd><dt>Trip</dt><dd>${km(o.len)}</dd><dt>Land</dt><dd>${LANDS[landAt(o.at.x,o.at.z)].replace('The ','')}</dd><dt>Danger</dt><dd class="risk">${[1,2,3,4,5].map(i=>`<i${i<=o.risk?' class="on"':''}></i>`).join('')}</dd></dl>${weak?'<p class="weak">Too dangerous for the car you have now.</p>':''}`;
    el('boardDay').textContent='Day '+save.day}
  function board(){G.mode='garage';hub();setMood(MOODS[(save.day-1)%4]);Sound.setMode('menu');sel=0;draw();show('board')}
  el('jobs').onclick=e=>{const b=e.target.closest('[data-j]');if(!b)return;sel=+b.dataset.j;Sound.play.click();draw();tighten()};
  return{list,begin,ready,step,clear,goal,pay,all,opening,board,draw,chosen:()=>list()[sel]||list()[0],make,KIND_};
})();
