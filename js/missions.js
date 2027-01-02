// The ten missions: what the board offers each day, and how each one plays from the first line to the drive home.
// A mission is a few stages, M.s. At any moment it wants one thing: G.caches[0] stands where that is, and mark() tells the arrow about it.
const Missions=(()=>{
  const WHO=['Old Gristle','Mother Maw','The Dentist','Slow Agony','Queen Marrow','Lefty Two-Jaws','Granny Sinew','The Pale Baron','Cousin Chew','The Undertaker'];
  // every boss fights in one of five ways
  const TRICK=['bull','guards','miner','shell','guards','double','miner','shell','bull','double'],TELL={bull:'Charges at you, then stalls. Hit it when it stalls.',guards:'Nothing hurts this one while the guards are alive.',miner:'Runs away and drops blisters. Boost to catch up.',shell:'Bullets bounce off. Ram it or use missiles.',double:'Three look the same. Only one is the real one.'};
  const HOLD_R=75,WAVES=4,RED='#ff7a4a',GOLD='#ffd84a',BLUE='#6fe3f2';
  // k: reward against the plain distance, t: seconds allowed on top of the driving, d: added danger, day: first day it is offered
  const KIND_={
    salvage:{k:.6,t:45,d:0,day:1,n:3,title:o=>'Scrap run',text:o=>'Fill up on scrap and beat the storm home.'},
    deliver:{k:1.2,t:45,d:0,day:1,n:2,title:o=>'Bomb run',text:o=>`Pick up a bomb and drop it down the burrow at ${o.stops[1].name}. Hits break it.`},
    cull:{k:1.25,t:80,d:0,day:1,n:1,title:o=>'The cull',text:o=>`They are massing at ${o.place}. Kill them before they reach Haven.`},
    race:{k:1.3,t:40,d:0,day:1,n:1,title:o=>'Death run',text:o=>'Through every gate before time runs out, with a horde behind you.'},
    convoy:{k:1.35,t:95,d:1,day:2,n:1,title:o=>'The Gorger',text:o=>'It swallowed a supply truck. Run it down and cut it open.'},
    grab:{k:1.35,t:80,d:1,day:2,n:1,title:o=>'Egg thief',text:o=>'Snatch the queen egg and outrun them. An egg without a crack pays half as much again.'},
    hunt:{k:1.45,t:100,d:1,day:2,n:1,title:o=>'Wanted: '+o.who,text:o=>TELL[o.trick]},
    hold:{k:1.5,t:165,d:1,day:2,n:1,title:o=>'Hold the line',text:o=>'Guard the water pump through four waves of monsters.'},
    fort:{k:1.75,t:130,d:3,day:3,n:1,title:o=>'Burn '+o.place,text:o=>'Burst the sacs, kill the Heart, get out.'},
    rig:{k:3,t:170,d:5,day:5,n:1,title:o=>o.who,text:o=>'Kill what grows on its back, hurt it, finish it.'},
  };
  // the board deals from this deck in turn, so every kind comes round
  const DECK=['deliver','hunt','race','grab','cull','convoy','hold','fort'];
  // where the day's jobs are: [nearest, farthest, how hard, which land]. Always some at home, the rest in the lands you have the gear for
  // The first days stay close to home, then the drives grow: 0 short, 1 middling, 2 full length
  const LEG=()=>save.day<4?0:save.day<8?1:2;
  const BANDS=day=>{if(day===1)return[[500,1000,0,0],[500,1100,0,0],[650,1250,0,0]];const t=Biomes.top(),H=[[[500,1000,0,0],[650,1250,1,0]],[[600,1200,0,0],[800,1600,1,0]],[[700,1600,0,0],[1000,2300,1,0]]][LEG()],w=l=>l===4?[[10200,12600,3,4],[11500,14600,3,4]]:[[2600,5200,l===1?1:2,l],[4600,9600,l===3?3:2,l]];
    return t?[...H,...w(t),...(t>1?[w(1+day%(t-1))[0]]:[])]:[...H,[[650,1300,1,0],[850,1700,1,0],[1100,2350,1,0]][LEG()],...(day>3?[[850,LEG()<2?1700:2350,1,0]]:[])]};
  const far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),O={x:HAVEN.x,z:HAVEN.z},PACE=26,mul=b=>1+.09*(b-1),TAU_=Math.PI*2;
  let memo=null,sel=0;
  // the places a job visits: one the right distance out, then others close by, each used once
  function chain(r,n,lo,hi,used,ok_=q=>q.id!=='fort',ld=0,deep=0){const ok=q=>ok_(q)&&landAt(q.x,q.z)===ld&&EDGE>deep;
    const c=PLACES.filter(q=>{const d=far(q,O);return d>=lo&&d<=hi&&ok(q)&&!used.has(q.n)});if(!c.length)return null;const l=[c[r()*c.length|0]];
    while(l.length<n){const a=l[l.length-1],m=PLACES.filter(q=>ok(q)&&!l.includes(q)&&!used.has(q.n)&&far(q,a)>(ld||LEG()?330:230)&&far(q,O)<hi*1.15&&far(q,O)>500).map(q=>[far(q,a)+Math.abs(far(q,O)-far(a,O))*(ld?.3:[1,.7,.3][LEG()]),q]).sort((x,y)=>x[0]-y[0]);if(!m.length)break;l.push(m[r()*Math.min(ld?4:[2,3,4][LEG()],m.length)|0][1])}
    return l}
  const trip=l=>{let a=O,d=0;for(const q of l){d+=far(a,q);a=q}return d+far(a,O)};
  // a loop of road for the race: round a block or two from the crossing nearest to a place. One gate in the middle of each stretch, and points for the rivals to steer by
  function loop(r,q,ld){const oi=Math.round(q.x/S),oj=Math.round(q.z/S);for(let n=0;n<14;n++){const a=(r()<.5?-1:1)*(1+(LEG()>1?r()*2|0:0)),b=(r()<.5?-1:1)*((LEG()?2:1)+(r()*2|0)),N=[[0,0]],go=(i,j)=>{let[x,y]=N[N.length-1];while(x!==i||y!==j){x+=Math.sign(i-x);y+=Math.sign(j-y);N.push([x,y])}};go(0,b);go(a,b);go(a,0);go(0,0);
      const gates=[],way=[];let ok=true;for(let k=1;k<N.length&&ok;k++){const[p0,q0]=N[k-1],[p1,q1]=N[k],v=p0===p1,back=(v?q1-q0:p1-p0)<0,at=u=>{const w=roadAt(v,(v?p0+oi:q0+oj),((v?q0+oj:p0+oi)+(back?-u:u))*S,0);return{x:w[0],z:w[1],h:w[2]+(back?Math.PI:0)}};for(const u of[.12,.3,.5,.7,.88]){const w=at(u);if(landAt(w.x,w.z)!==ld||EDGE<CLIFF+30||Math.hypot(w.x+6,w.z+45)<210||Math.max(Math.abs(w.x),Math.abs(w.z))>HALF-420){ok=false;break}w.k=k-1;way.push(w);if(u===.5)gates.push(w)}}
      if(!ok)continue;let d=0;way.forEach((w,i)=>{if(i)d+=far(w,way[i-1]);w.d=d});return{gates,way,len:d}}return null}
  function make(kind,[lo,hi,b,ld=0],r,used){
    const K=KIND_[kind],wi=r()*WHO.length|0,o={kind,b,n:K.n,_l:r()*5|0,who:WHO[wi],trick:TRICK[wi]},l=chain(r,K.n,lo,hi,used,kind==='fort'?q=>q.id==='fort'&&!save.forts.includes(q.n):undefined,ld,kind==='rig'||kind==='convoy'?900:kind==='race'?700:0);if(!l||l.length<K.n&&kind!=='salvage')return null;let run_=0;
    if(kind==='race'){const q=loop(r,l[0],ld);if(!q)return null;o.gates=q.gates;o.way=q.way;run_=q.len;l[0]={...l[0],x:q.way[0].x,z:q.way[0].z}}
    o.stops=l.map(q=>({x:q.x,z:q.z,r:q.r,name:q.name,n:q.n}));o.n=l.length;l.forEach(q=>used.add(q.n));const len=trip(l)+run_;o.place=l[0].name;o.at=l.reduce((a,q)=>far(q,O)>far(a,O)?q:a);
    if(ld&&len>(ld===4?28000:17000))return null;const way=ld?ld===2?1.4:1.3:1;// the roads wind, and there is a pass to find
    o.len=len;o.L=danger(o.at.x,o.at.z);o.time=Math.round((27+len*way/PACE+K.t+(kind==='salvage'||kind==='deliver'||kind==='race'?0:o.L*4))/5)*5;
    o.pay=Math.round(((ld?150:[330,240,150][LEG()])+len*.115)*mul(o.L)*K.k/10)*10;o.risk=clamp(Math.ceil((o.L+K.d)/2.1),1,5);o.title=K.title(o);o.text=K.text(o);return o}
  const rigDue=()=>Math.floor(save.day/5)>save.rigs;
  function list(){
    const day=save.day,key=[day,save.forts.length,save.rigs,Biomes.top(),newbie()].join();if(memo&&memo.key===key)return memo.l;const l=[],r=seeded(day*7919+13),used=new Set(),had=new Set(),EASY=!newbie()?null:day<3?['cull','deliver']:['cull','deliver','race','convoy'],deck=DECK.map((k,i)=>DECK[(i+day*3)%DECK.length]).filter(k=>KIND_[k].day<=day&&(!EASY||EASY.includes(k)));
    BANDS(day).forEach((B,i)=>{if(!i){const o=make('salvage',B,r,used);if(o)return l.push(o)}for(const k of deck)if(!had.has(k)){const o=make(k,k==='fort'&&!B[3]?[1050,LEG()<2?1500:2350,1,0]:B,r,used);if(o){had.add(k);l.push(o);break}}});
    if(rigDue()){const o=make('rig',[[600,1500,1,0],[3500,8600,1,1],[3500,8600,2,2],[3500,8600,2,3],[11200,14000,3,4]][Math.min(save.rigs,Biomes.top())],r,used);if(o){o.who=o.title=BOSS[save.rigs%BOSS.length][0];l.unshift(o)}}
    memo={key,l};sel=0;return l}
  // ---- things the missions put in the world ----
  const prop=()=>{const m=new T.Mesh(new T.BufferGeometry(),MAT);m.castShadow=true;m.visible=false;scene.add(m);return m},thing=prop();
  const zone=new T.Mesh(new T.CylinderGeometry(HOLD_R,HOLD_R,1,48,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'varying float h;void main(){h=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;void main(){gl_FragColor=vec4(vec3(.25,.75,.85)*pow(1.-h,2.)*.5,1.);}'}));zone.scale.y=9;zone.visible=false;scene.add(zone);
  const pumpGeo=()=>shapeOf('msPump',()=>build([[B(5,.5,5),'#6a5a50',0,.1],[C(1.7,1.7,4.2,14),'#3f7f8a',-.6,2.4,-.4],[C(1.75,1.75,.3,14),'#f0dfb6',-.6,3.4,-.4],[new T.ConeGeometry(1.9,1,14),'#2f5f68',-.6,5,-.4],[C(.16,.16,2.6,7),'#c9c0b0',1.5,1.5,1.2],[C(.16,.16,1.8,7),'#c9c0b0',.7,2.7,1.2,0,0,1.57],[C(.6,.6,.12,14),'#c2452d',1.5,2.9,1.2],[B(1.3,1.1,1.3),'#d99a22',1.6,.8,-1.4],[C(.07,.09,8,6),'#4a3328',2.3,4,2.3],[B(2.2,1.3,.06),'#5f8f4a',3.4,7.2,2.3]]));
  // the load is on the back of the car for all to see, and it goes a crate at a time
  const crateGeo=()=>shapeOf('msBomb',()=>build([[C(.27,.27,.62,12),'#c2452d',0,.31],[C(.285,.285,.07,12),'#1d1614',0,.13],[C(.285,.285,.07,12),'#1d1614',0,.5],[C(.06,.06,.12,6),'#f0dfb6',0,.67],[new T.IcosahedronGeometry(.07,0),'#ffd24a',0,.76],[B(.2,.22,.04),'#f0dfb6',0,.32,.27]],.04)),bombGeo=()=>shapeOf('msBombs',()=>{const P=[[B(2.6,.2,2.6),'#6a4a30',0,.1]];for(const[x,z]of[[-.6,-.4],[.6,-.4],[0,.6]])P.push([C(.5,.5,1.5,12),'#c2452d',x,.95,z],[C(.52,.52,.14,12),'#1d1614',x,.6,z],[C(.52,.52,.14,12),'#1d1614',x,1.35,z],[new T.IcosahedronGeometry(.14,0),'#ffd24a',x,1.85,z]);P.push([B(2,.22,1.9),'#1d1614',0,1,.05]);return build(P)}),crates=[0,1,2].map(()=>{const m=new T.Mesh(new T.BufferGeometry(),MAT);m.castShadow=true;m.visible=false;hero.add(m);return m});
  function load(egg){const a=hero.geometry.attributes.position;let y=.8;for(let i=0;i<a.count;i++)if(Math.abs(a.getX(i))<.5&&a.getZ(i)<-1&&a.getZ(i)>-1.8)y=Math.max(y,Math.min(2.3,a.getY(i)));crates.forEach((m,i)=>{m.geometry=egg?Nest.queen():crateGeo();m.scale.setScalar(1);m.position.set(egg?0:i<2?(i?.33:-.33):0,y-.05+(egg||i<2?0:.45),-1.4);m.rotation.y=i*.12-.1;m.visible=!egg||!i});run.cargo=true}
  function shed(n){crates.forEach((m,i)=>{const on=i<n;if(m.visible&&!on){m.visible=false;debris(p.x-Math.sin(p.h)*2,p.y+1,p.z-Math.cos(p.h)*2,4,p.vx*.6,p.vz*.6,.6);Sound.play.smash()}})}
  // ---- while driving ----
  const wave=(n,more=[])=>{if(run.wave>0)return;run.pack=[...more,...muster(Math.max(1,n))].slice(0,16);run.wave=run.pack.length;run.stag=.1;run.spawn=99},hunters=()=>{let n=Math.max(0,run.wave);for(const e of G.foes)if(e.alive&&!e.guard&&!e.flee&&!e.K.solo)n++;return n};
  const ground=()=>{for(let i=0;i<40;i++){const k=kind();if(!KIND[k].solo)return k}return'buggy'},FAKE=()=>({mode:'chase',cars:[]}),dist=c=>Math.hypot(c.x-p.x,c.z-p.z);
  const shout=(t,c,big=.8)=>Coach.shout(t,{c,big,life:big+.8}),sparkle=(x,z,c,n=18)=>{const y=terrain(x,z);for(let i=0;i<n;i++)puff(x+rr2(2),y+1,z+rr2(2),{life:.8,vx:p.vx*.5+rr2(7),vy:3+Math.random()*7,vz:p.vz*.5+rr2(7),s:.3,s1:.1,a:1,add:1,c,k:2})};
  const beamOf=(c,col)=>c.m.beam.material.uniforms.c.value.set(col===BLUE?'#4fd8ee':col);
  const gain=(n,t,c=GOLD)=>{n=Math.round(n);G.scrap+=n;run.style+=n;if(t)say(t+'  +'+n,c,true);Sound.play.win()};
  const move=(c,x,z)=>{c.x=x;c.z=z;if(c.m)c.m.position.set(x,terrain(x,z),z)};
  // the one thing wanted now: where it is, what colour, and the line that says so
  function aim(x,z,col=BLUE,lit=true){const M=G.mission,c=G.caches[0];M.col=col;move(c,x,z);c.m.beam.visible=lit;beamOf(c,col)}
  function stage(s,t,c=AMBER){const M=G.mission;M.s=s;M.t=0;if(t)say(t,c,true)}
  function clear(){const M=G.mission;G.mission=null;if(M&&M.foes)for(const e of M.foes)if(e.alive){e.alive=false;e.m.visible=false}zone.visible=thing.visible=false;for(const m of crates)m.visible=false;for(const m of cacheMeshes)m.beam.material.uniforms.c.value.set('#4fd8ee');if(run)run.cargo=false;Quests.gate()}
  // the day's targets, as a list for G.caches. Only the scrap run has more than one
  function begin(o){o=o.job||o;
    const M=G.mission={...o,job:o,s:0,t:0,done:0,need:1,ok:false,share:1,cargo:1,foes:[],col:BLUE},r=seeded(save.day*131+7),q=o.stops[0];
    if(o.kind==='salvage'){M.need=o.n;const l=o.stops.map(q=>spotIn(q,r));M.sum=M.was=0;M.want=Math.round(l.reduce((a,c)=>a+70+danger(c.x,c.z)*12+fromHome(c.x,c.z)*.04,0)*1.04/10)*10;return l}
    if(o.kind==='rig')return[{x:q.x,z:q.z,got:false,boss:true,place:'Titan'}];
    if(o.kind==='deliver')M.spots=o.stops.map(q=>spotIn(q,r));
    const s=M.spots?M.spots[0]:o.kind==='hunt'||o.kind==='hold'||o.kind==='cull'?spotIn(q,r):o.kind==='grab'?openSpot(q,r):q;return[{x:s.x,z:s.z,place:q.name,n:q.n,got:false,task:true}]}
  // flat empty ground beside a place, for a brood with guards going round it
  function openSpot(q,r){let best=null,bs=-1;for(let n=0;n<40&&bs<16;n++){const a=r()*TAU_,d=q.r*1.25+50+r()*130,x=q.x+Math.sin(a)*d,z=q.z+Math.cos(a)*d;if(landAt(x,z)!==landAt(q.x,q.z)||edgeAt(x,z)<230||roadDist(x,z)<38||slope(x,z,14)>.25)continue;needTile(x,z);if(!free(x,z,13))continue;let s=0;for(let i=0;i<8;i++)for(const R of[28,50]){const u=x+Math.sin(i*TAU_/8)*R,v=z+Math.cos(i*TAU_/8)*R;if(slope(u,v)<.4&&free(u,v,2.5))s++}if(s>bs){bs=s;best={x,z}}}return best||{x:q.x+q.r*1.3,z:q.z}}
  // called once the world is set up: things that need the monsters' pool
  function ready(){const M=G.mission;if(!M)return;const c=G.caches[0];M.hull=p.hull;M.was=G.scrap;
    if(M.kind==='convoy'){const q=M.stops[0],i=clamp(Math.round(q.x/S),3-RN,RN-3),j=clamp(Math.round(q.z/S),3-RN,RN-3),e=M.e=spawn('hauler',roadV(i,j*S+36),j*S+36);Object.assign(e,{ci:i,cj:j,axis:1,k:i,s:j*S+36,dir:-1,last:0,h:Math.PI});e.hp=e.max*=1.5;M.foes.push(e);Patrols.escort(e,clamp(1.5+G.L*.4,2,5))}
    if(M.kind==='hold'){zone.position.set(c.x,terrain(c.x,c.z)+1,c.z);zone.visible=true;thing.geometry=pumpGeo();thing.position.set(c.x,terrain(c.x,c.z),c.z);thing.visible=true;M.safe=1;M.wave=0;M.rest=0}
    const show_=(g,q)=>{thing.geometry=g;thing.position.set(q.x,terrain(q.x,q.z)-.05,q.z);thing.visible=true};if(M.kind==='deliver')show_(bombGeo(),M.spots[0]);
    if(M.kind==='grab'){thing.geometry=Nest.bed();thing.position.set(c.x,terrain(c.x,c.z)-.1,c.z);thing.visible=true;M.cx=c.x;M.cz=c.z;M.rings=[Patrols.ring(c.x,c.z,28,0,1,1),Patrols.ring(c.x,c.z,50,2.6,-1,clamp(1+G.L*.3,1,3))]}}
  const LINE={salvage:M=>'Bring home '+M.want+' scrap.',deliver:M=>'Drive through the bomb to pick it up.',cull:M=>'Head for the horde.',race:M=>'Get to the first gate.',convoy:M=>'Find the Gorger.',grab:M=>'Find the queen egg.',hunt:M=>'Find '+M.who+'.',hold:M=>'Get to the water pump.',fort:M=>'Head for '+M.place+'.',rig:M=>'Find the Titan.'};
  const opening=()=>LINE[G.mission.kind](G.mission);
  // the work is done, or cannot be: from here on it is only the drive home
  function all(msg,c=GOOD){const M=G.mission;if(M&&M.ok)return;G.homeward=true;if(M){M.ok=true;if(M.kind==='salvage')M.share=Math.min(1,M.sum/M.want);zone.visible=false;Quests.gate()}Sound.play.horn();say(msg||'Done! Follow green home.',c,true)}
  function complete(msg,share=1,c=GOOD){const M=G.mission,q=G.caches[0];M.share=share;q.got=true;if(q.m)q.m.visible=q.m.beam.visible=false;G.got=1;M.done=M.need;if(share>0){Sound.play.ready();sparkle(p.x,p.z,'#6fe3f2')}all(msg,c)}
  function step(dt){
    const M=G.mission;if(!M||p.dead)return;const c=G.caches[0];M.t+=dt;
    if(M.kind==='salvage')return salvage(c,M,dt);
    if(M.kind==='hold'){const R=3.4;push(c.hx??(c.hx=c.x),c.hz??(c.hz=c.z),R)}
    if(G.homeward){if(AFTER[M.kind])AFTER[M.kind](M,dt);return}
    if(c.got)return;
    if(G.time<0)return complete('The storm is here. Get home!',M.s>0?.3:0,WARN);
    STEP[M.kind](c,dist(c),M,dt)}
  // nobody drives through the pump
  function push(x,z,r){const q=Math.hypot(p.x-x,p.z-z);if(q<r){const k=r/Math.max(q,.1);p.x=x+(p.x-x)*k;p.z=z+(p.z-z)*k;p.vx*=.3;p.vz*=.3}}
  // ---- 1. scrap run: everything you pick up counts. Full is enough, but there is always one more ----
  function salvage(c,M,dt){
    if(G.scrap>M.was)M.sum+=G.scrap-M.was;M.was=G.scrap;if(G.got>(M.gn||0)){M.gn=G.got;if(!G.homeward&&!M.gold){wave(.8+G.L*.35);if(M.gn===1)say('Monsters want it too!',WARN)}}
    for(const q of G.caches)if(!q.got&&!q.laid&&dist(q)<150){q.laid=1;const a=Math.atan2(p.x-q.x,p.z-q.z);for(let i=0;i<7;i++){const d=8+i*7,x=q.x+Math.sin(a+Math.sin(i)*.22)*d,z=q.z+Math.cos(a+Math.sin(i)*.22)*d;if(free(x,z,1.2))drop(x,z,false)}}
    if(!G.homeward){if(M.sum>=M.want){for(const q of G.caches)if(!q.got){q.got=true;q.m.visible=q.m.beam.visible=false}M.done=M.need;all('Full! Go home, or risk the gold light.');rich(M)}
      else if(G.time<30&&M.sum>0)all('Storm! Take what you have home.',WARN);return}
    const g=M.gold;if(g&&g.got){M.gold=null;M.extra=(M.extra||0)+1;gain((90+G.L*14)*(1+.35*M.extra),'Jackpot!');if(M.extra>1)wave(1+G.L*.3+M.extra*.4);M.again=1.5}
    if(M.again>0&&(M.again-=dt)<=0&&G.time>50)rich(M);if(M.gold&&G.time<25){M.gold.got=true;M.gold.m.visible=M.gold.m.beam.visible=false;M.gold=null}}
  function rich(M){if(G.time<45)return;const l=PLACES.filter(q=>{const d=dist(q);return d>220&&d<1100&&q.id!=='fort'&&landAt(q.x,q.z)===run.land&&!G.caches.some(o=>o.n===q.n)}).sort((a,b)=>dist(a)-dist(b));if(!l.length)return;const i=G.caches.length<cacheMeshes.length?G.caches.length:G.caches.findIndex(q=>q.got);setCache(i,M.gold={...spotIn(l[0],Math.random),got:false});beamOf(M.gold,GOLD)}
  // ---- things bosses and runaways do ----
  // off and away from you, round cliffs, never quite out of reach
  function away(e){const w=e.way||(e.way=[0,0,0]);if(!(e.wt>G.t)){e.wt=G.t+.4;const a=Math.atan2(e.x-p.x,e.z-p.z);let b=a;for(const s of[0,.5,-.5,1,-1,1.7,-1.7,2.6]){const u=a+s*(e.side||1),x=e.x+Math.sin(u)*90,z=e.z+Math.cos(u)*90;if(landAt(x,z)===landAt(e.x,e.z)&&EDGE>110&&Math.max(Math.abs(x),Math.abs(z))<HALF-320&&terrain(x,z)-e.y<26){b=u;break}}e.wa=b}
    const d=dist(e);w[0]=e.x+Math.sin(e.wa+Math.sin(G.t*.9)*.35)*40;w[1]=e.z+Math.cos(e.wa+Math.sin(G.t*.9)*.35)*40;w[2]=d>150?9:d>80?20:Math.max(24,p.speed+(p.b>.5?-9:1));return w}
  const halt=e=>{const w=e.way||(e.way=[0,0,0]);w[0]=e.x+Math.sin(e.h)*9;w[1]=e.z+Math.cos(e.h)*9;w[2]=0;return w};
  function layMine(x,z){const m=mines.find(q=>!q.visible);if(!m)return;m.visible=true;m.fall=0;m.age=0;m.fuse=0;m.scale.setScalar(1);m.position.set(x,terrain(x,z),z);layEgg(m)}
  function bounce(e){if(e.bn>G.t)return;e.bn=G.t+.25;Sound.play.ping();sparks(e.x,e.y+1.6,e.z,6,1)}
  const steam=(e,dt)=>{if(Math.random()<dt*30)puff(e.x+rr2(1),e.y+1.8,e.z+rr2(1),{life:1,vy:5,s:.5,s1:2.6,a:.5,c:'#f0ece0'})};
  // the nearest guard still standing by its boss. One that ran off, or fell a long way behind, no longer counts
  const pal=M=>{let b=null;for(const q of M.pals||[])if(q.alive&&!q.flee&&dist(q)<260&&(!b||dist(q)<dist(b)))b=q;return b};
  const BOSS_={
    bull:{type:'brute',make(e,M){M.ph=0;M.pt=3;e.take=n=>M.ph===3?n*2:n*.35},go(e,M,dt){M.pt-=dt;const d=dist(e);
      if(M.ph===0){if(M.pt<0&&d<75){M.ph=1;M.pt=.9;Sound.play.growl(1);if(!M.told){M.told=1;say('It is charging! Get out of the way.',WARN,true)}}}
      else if(M.ph===1){sparks(e.x,e.y+1,e.z,2,.8);if(M.pt<0){M.ph=2;M.pt=1.5;const q=d||1;M.dx=(p.x-e.x)/q;M.dz=(p.z-e.z)/q;Sound.play.rocket()}}
      else if(M.ph===2){e.vx=p.vx+M.dx*17;e.vz=p.vz+M.dz*17;e.h=Math.atan2(e.vx,e.vz);if(Math.random()<dt*50)puff(e.x,e.y+.5,e.z,{life:.5,s:.8,s1:2.4,a:.7,add:.6,c:'#ff7a2a',k:1.6});if(M.pt<0){M.ph=3;M.pt=3;e.go=halt;shout('Hit it now!',GOLD)}}
      else{steam(e,dt);if(M.pt<0){M.ph=0;M.pt=3.5;e.go=null}}}},
    guards:{type:'gunner',make(e,M){M.pals=M.foes.filter(q=>q!==e);e.take=n=>{if(pal(M)){bounce(e);if(!M.told&&!e.guard){M.told=1;say('Kill its guards first!',WARN,true)}return 0}return n}},go(e,M){if(!M.more&&e.hp<e.max*.5){M.more=1;M.pals=[];for(let i=0;i<Math.min(3,2+G.L*.2|0);i++){const q=spawnPack(ground());if(q){M.pals.push(q);M.foes.push(q)}}if(M.pals.length)say('More guards!',WARN,true)}}},
    miner:{type:'buggy',make(e,M){M.pt=2;e.pat=FAKE();e.go=q=>q.guard?halt(q):away(q)},go(e,M,dt){const d=dist(e);M.pt-=dt;if(M.pt<0&&d<85&&d>7&&(e.x-p.x)*p.vx+(e.z-p.z)*p.vz>0){M.pt=1.5;layMine(e.x-Math.sin(e.h)*4,e.z-Math.cos(e.h)*4)}}},
    shell:{type:'plated',make(e,M){M.pt=0;e.take=(n,ram)=>{if(ram||n>30)return n*1.2;bounce(e);return n*.12}},go(e,M,dt){if((M.pt-=dt)<0){M.pt=11;if(p.rockets<2)drop(p.x+Math.sin(p.h)*45,p.z+Math.cos(p.h)*45,'ammo')}}},
    double:{type:'gunner',make(e,M){M.twins=[e];for(let i=0;i<2;i++){const q=spawn('gunner',e.x+(i?9:-9),e.z+6,true);q.name=M.who;q.hp=q.max=e.max*.5;q.m.scale.setScalar(1.28);M.twins.push(q);M.foes.push(q)}const k=Math.random()*3|0;M.e=M.twins[k];M.e.hp=M.e.max=e.max;if(k)e.hp=e.max*.5},go(e,M){for(const q of M.twins)if(!q.alive&&!q.seen&&q!==e){q.seen=1;say('Wrong one!',WARN,true)}}},
  };
  const STEP={
    // ---- 2. bomb run: grab it on the way past, keep it whole, and drive over the hole ----
    deliver(c,d,M,dt){
      if(!M.s){if(d<8){load();M.hull=p.hull;const b=M.spots[1];M.way=far(c,b);aim(b.x,b.z);thing.geometry=Nest.hole();thing.position.set(b.x,terrain(b.x,b.z)-.05,b.z);Sound.play.thunk();p.shake=.3;stage(1,'Bomb on board. Hits break it!')}return}
      if(M.s===2){M.fuse-=dt;if(Math.random()<dt*30)puff(c.x+rr2(2),terrain(c.x,c.z)+1,c.z+rr2(2),{life:.9,vy:9,s:.5,s1:2.4,a:.7,add:.5,c:'#ff8a3a',k:1.6});if(M.fuse<=0){blast(c.x,c.z,M.cargo);const k=Math.round(M.cargo*100);if(k>97)save.st.whole=(save.st.whole||0)+1;complete(k>97?'Perfect blast! Go home.':'Burrow destroyed. Go home.',M.cargo)}return}
      const lost=M.hull-p.hull;M.hull=p.hull;if(lost>.3){M.cargo=Math.max(0,M.cargo-lost/p.maxHull*1.1);shed(Math.ceil(M.cargo*3-.15));if(M.cargo<=.05){shed(0);run.cargo=false;explode(p.x-Math.sin(p.h)*5,p.y+1,p.z-Math.cos(p.h)*5,1.6);Sound.play.boom(.8);return complete('The bomb is gone. Just get home.',0,WARN)}}
      if(!M.hit&&d<M.way*.6){M.hit=1;wave(1.4+G.L*.35);Sound.play.growl(.8);say('They know what you carry!',WARN,true)}
      if(d<230&&(M.ht=(M.ht||0)-dt)<0&&G.foes.length<20){M.ht=1.7;const a=Math.random()*TAU_,e=spawn(Math.random()<.35?'biker':'buggy',c.x+Math.sin(a)*8,c.z+Math.cos(a)*8);e.rise=.5}
      if(d<9){for(const m of crates)m.visible=false;run.cargo=false;Sound.play.thunk();M.fuse=1.7;aim(c.x,c.z,RED,false);stage(2);say('Bomb away! Go, go, go!',GOLD,true)}},
    // ---- 3. the cull: a horde, and a number ----
    cull(c,d,M,dt){
      if(!M.s){if(d<170){M.k0=run.kills;M.e0=save.st.eggs||0;M.want=M.left=Math.round(22+G.L*4);for(let i=0;i<14;i++){const a=i*2.4,r=8+i*2.6,x=c.x+Math.sin(a)*r,z=c.z+Math.cos(a)*r;if(free(x,z,1.3))Eggs.add(x,z,'cull')}Sound.play.roar(1);wave(3+G.L*.4);stage(1);shout('Kill '+M.want+' of them!',WARN,1.1);c.m.beam.visible=false}return}
      M.left=Math.max(0,M.want-(run.kills-M.k0)-((save.st.eggs||0)-M.e0));
      if(!M.left){Eggs.clear('cull');return complete('That is all of them! Go home.')}
      if(hunters()<7){run.wave=0;wave(Math.min(5,2+G.L*.35))}if(!M.half&&M.left<M.want/2){M.half=1;say('Half of them dead. Keep going!',GOLD,true);drop(p.x+p.vx,p.z+p.vz,'ammo');drop(p.x+p.vx+3,p.z+p.vz,true)}},
    // ---- 4. truck robbery: get past the escort, run it down, take the strongbox ----
    convoy(c,d,M,dt){const e=M.e;
      if(M.s<2&&e.alive){aim(e.x,e.z,M.s?RED:BLUE);const f=e.hp/e.max;
        if(!M.s){if(f<1||d<75){stage(1,'It is running! Keep shooting.',WARN);Sound.play.horn();M.shed=8}return}
        if(Math.abs(e.s-(e.axis?e.cj:e.ci)*S)<1000)e.s+=e.dir*clamp(13-d*.04,3,11)*dt;
        while(f<M.shed/9&&M.shed>0){M.shed--;const x=e.x-Math.sin(e.h)*7,z=e.z-Math.cos(e.h)*7;for(let i=0;i<2;i++)drop(x+rr2(3),z+rr2(3),M.shed===5&&!i?'boost':M.shed===2&&!i?'ammo':false);Gore.burst({...e,x,z,y:e.y+1,K:{r:2}},1.1);Sound.play.gore(.9)}
        if(f<.55&&!M.help){M.help=1;wave(1+G.L*.35);say('It is screaming for help!',WARN,true)}
        if(f<.55&&(M.mt=(M.mt||0)-dt)<0&&d<90){M.mt=3.2;layMine(e.x-Math.sin(e.h)*9,e.z-Math.cos(e.h)*9)}return}
      if(M.s<2){save.st.convoy++;for(let i=0;i<5;i++)drop(e.x+rr2(7),e.z+rr2(7),false);aim(e.x,e.z,GOLD);c.m.visible=true;stage(2,'Grab the strongbox from its belly!',GOLD);return}
      if(d<8){gain(110+G.L*26,'Strongbox!');complete()}},
    // ---- 5. wanted: one boss, one trick to work out, and a number plate to prove it ----
    hunt(c,d,M,dt){const B_=BOSS_[M.trick];
      if(!M.s){if(d<290){const e=M.e=spawn(B_.type,c.x,c.z,true);e.hp=e.max*=M.trick==='miner'?2.2:M.trick==='double'?1.9:2.5;e.name=M.who;e.m.scale.setScalar(1.28);M.foes.push(e);const n=M.trick==='guards'?2+(G.L>3?1:0):M.trick==='double'?0:G.L>2?1:0;for(let i=0;i<n;i++){const q=spawn(ground(),c.x+(i%2?-9:9),c.z+8-i*5,true);M.foes.push(q)}B_.make(e,M);stage(1)}return}
      if(M.s===1){const e=M.e;if(e.alive){const t=M.twins?M.twins.filter(q=>q.alive).reduce((a,q)=>dist(q)<dist(a)?q:a,e):pal(M)||e;aim(t.x,t.z,RED,false);if(!M.met&&(M.twins?M.twins.some(q=>!q.guard):!e.guard)){M.met=1;if(M.twins)for(const q of M.twins)q.guard=false;Sound.play.horn();shout(M.who+'!',WARN,1.1);say(TELL[M.trick],WARN,true)}if(M.met)B_.go(e,M,dt);if(M.met&&!M.mad&&e.hp<e.max*.5&&M.trick!=='guards'&&M.trick!=='double'){M.mad=1;wave(1+G.L*.2)}return}
        save.st.bounty++;for(let i=0;i<5;i++)drop(e.x+rr2(5),e.z+rr2(5),false);drop(e.x+2,e.z,'ammo');if(M.twins)for(const q of M.twins)if(q.alive)q.flee=true;aim(e.x,e.z,GOLD);stage(2,'Dead! Take its skull.',GOLD);return}
      if(d<8){gain(60+G.L*16,'Skull taken!');complete()}},
    // ---- 6. hold the line: four waves, a breath between them, and a brute with a name at the end ----
    hold(c,d,M,dt){M.in=M.s===1&&d<HOLD_R;
      if(!M.s){if(d<HOLD_R*.8){M.in=true;M.rest=3;stage(1,'Stay in the circle. Here they come!',WARN);Sound.play.horn()}return}
      run.spawn=99;if(M.rest>0){if((M.rest-=dt)<=0){M.wave++;M.t=0;const last=M.wave===WAVES;M.boss=null;wave(Math.min(5,.7+G.L*.3+M.wave*.6),last?[G.L>3?'brute':'plated']:[]);shout(last?'Last wave!':'Wave '+M.wave,WARN);Sound.play.growl(1)}}
      else{M.ct=(M.ct||0)-dt;if(M.ct<0){M.ct=.4;let near_=0;M.left=hunters();for(const e of G.foes)if(e.alive&&!e.guard&&!e.K.solo&&!e.flee&&Math.hypot(e.x-c.x,e.z-c.z)<16)near_++;if(M.wave===WAVES&&!M.boss){const e=G.foes.find(q=>q.alive&&!q.guard&&(q.type==='brute'||q.type==='plated'));if(e){M.boss=e;e.hp=e.max*=1.7;e.name='The Butcher';e.m.scale.setScalar(1.3)}}
          M.safe-=(near_*.0014+(M.in||!M.left?0:.006));if(M.safe<=0){explode(c.x,terrain(c.x,c.z)+3,c.z,3);Sound.play.boom(1);thing.visible=false;return complete('They tore down the pump. Get home.',0,WARN)}
          if(!M.left||M.t>(M.wave===WAVES?70:38)){if(M.wave===WAVES){complete('You held! Go home.');return}M.rest=4.5;Sound.play.ready();const x=c.x+Math.sin(G.t)*22,z=c.z+Math.cos(G.t)*22;drop(x,z,true);drop(x+2,z,'ammo');drop(x-2,z,'boost');say('Quick, grab the supplies!',GOOD)}}}
      if(!M.in&&d<400)G.hint='Get back to the pump';if(M.safe<.6&&Math.random()<dt*12)puff(c.x+rr2(1),terrain(c.x,c.z)+4,c.z+rr2(1),{life:1.6,vy:4,s:.8,s1:4,a:.5,c:'#1d1512'})},
    // ---- 7. storm the stronghold: the towers, then the fuel, then run ----
    fort(c,d,M,dt){const F=Quests.fort,q=M.stops[0];
      if(M.s<2){if(save.forts.includes(q.n)){const a=Math.atan2(p.x-q.x,p.z-q.z),h=Math.atan2(-q.x,-q.z),b=Math.hypot(p.x-q.x,p.z-q.z)>14?a:h,x=q.x+Math.sin(b)*190,z=q.z+Math.cos(b)*190;M.fuse=12;aim(x,z,RED);stage(2);say('It is going to blow! Get out!',WARN,true);shout('Get out!',WARN,1);Sound.play.alarm();wave(1+G.L*.25);return}
        if(F.q&&F.q.n===q.n&&F.foes.length){const t=F.foes.filter(e=>e.alive&&e.type==='turret'),core=F.foes.find(e=>e.type==='depot');M.left=t.length;if(!M.s&&d<150)stage(1);if(core&&core.alive){const o=t.length?t.reduce((a,e)=>dist(e)<dist(a)?e:a):core;if(M.s)aim(o.x,o.z,t.length?RED:GOLD,false)}}
        else if(M.s){M.s=0;aim(q.x,q.z)}return}
      M.fuse-=dt;const e=Math.hypot(p.x-q.x,p.z-q.z);if(Math.random()<dt*2.5)explode(q.x+rr2(30),terrain(q.x,q.z)+1,q.z+rr2(30),.9);if(Math.random()<dt*1.2)Sound.play.boom(.4);
      if(M.fuse<=0||e>180){M.bang=2.2;M.at0=[q.x,q.z];if(e<95)hurt(p.maxHull*.4,'Caught in the blast',{x:q.x,z:q.z});if(!p.dead)complete(e<95?'That was close. Go home!':'Boom! Go home.')}},
    // ---- 8. death run: a loop of gates, a clock, and everything in the neighbourhood behind you ----
    race(c,d,M,dt){const W_=M.way;
      if(!M.s){if(d<22){const g=M.gates[0];M.i=0;M.px=p.x;M.pz=p.z;M.cd=M.limit=Math.round(W_[W_.length-1].d/Math.max(24,(p.cruise||29)*.84))+8;stage(1);shout('Go!',GOOD,.9);Sound.play.horn();aim(g.x,g.z);wave(1.6+G.L*.3)}return}
      const q=M.gates[M.i],s=Math.sin(q.h),k=Math.cos(q.h),u=(M.px-q.x)*s+(M.pz-q.z)*k,v=(p.x-q.x)*s+(p.z-q.z)*k,o=Math.abs((p.x-q.x)*k-(p.z-q.z)*s),was=M.cd;M.px=p.x;M.pz=p.z;Quests.gate(q,M.gates[M.i+1]);M.cd-=dt;if(was>0&&M.cd<=0)say('Too slow! Every second costs you now.',WARN,true);else if(M.cd>0&&M.cd<5.1&&Math.ceil(was)!==Math.ceil(M.cd))Sound.play.beep(.7);
      if(u*v<=0&&o<12&&Math.abs(v)<30){M.i++;Sound.play.ready();if(M.i>=M.gates.length){const w=M.cd>=0;if(w)save.st.race++;for(let i=0;i<6;i++)drop(p.x+p.vx*.8+rr2(8),p.z+p.vz*.8+rr2(8),i?false:'boost');return complete(M.cd>M.limit*.14?'What a run! Go home.':w?'Made it! Go home.':'Late, but alive. Go home.',M.cd>M.limit*.14?1.25:w?1:clamp(1+M.cd/45,.3,.9))}
        const g=M.gates[M.i];aim(g.x,g.z);if(M.i%2===0)wave(1.4+G.L*.3)}},
    // ---- 9. egg thief: in at full speed, take the queen egg, and do not let them crack it ----
    grab(c,d,M,dt){const D=Math.hypot(p.x-M.cx,p.z-M.cz),wake=()=>{for(const P of M.rings)if(P.cars.length&&P.mode!=='chase')Patrols.alert(P,1)};
      for(let i=0;i<5;i++){const a=i*TAU_/5+.5;if(D<20)push(M.cx+Math.sin(a)*13,M.cz+Math.cos(a)*13,2.3)}
      if(!M.s){if(D<250){stage(1,'There it is. Grab it and do not stop!',GOLD);c.m.visible=true}return}
      if(M.s===1){if(d<7){load(true);run.cargo=true;M.hull=p.hull;c.m.visible=false;Sound.play.pickup();Sound.play.roar(1.1);p.shake=.5;wake();wave(2.4+G.L*.4);const h=Math.atan2(-M.cx,-M.cz);aim(M.cx+Math.sin(h)*420,M.cz+Math.cos(h)*420,GOOD);stage(2);shout('You have the egg. Run!',WARN,1.1)}return}
      const lost=M.hull-p.hull;M.hull=p.hull;if(lost>.3){const was=M.cargo;M.cargo=Math.max(.2,M.cargo-lost/p.maxHull*.8);if(was>.97)say('The egg is cracking!',WARN,true)}if(hunters()<5&&D<330)wave(1.6+G.L*.3);
      if(D>360){run.cargo=false;const ok=M.cargo>.95;if(ok)save.st.ghost=(save.st.ghost||0)+1;complete(ok?'Not a crack in it! Go home.':'You got the egg out. Go home!',ok?1.5:Math.max(.5,M.cargo))}},
    // ---- 10. war rig: guns off, armour open, fuel tank, finish ----
    rig(c,d,M,dt){const e=M.e||(M.e=G.foes.find(q=>q.type==='rig'));if(!e||!e.alive){for(const q of M.foes)if(q.alive){q.alive=false;q.m.visible=false}if(e&&M.s<5){M.s=5;M.col=GOLD;beamOf(c,GOLD)}return}
      const k=e.m.scale.x,si=Math.sin(e.h),co=Math.cos(e.h),pin=(q,z,y)=>{q.x=e.x+si*z*k;q.z=e.z+co*z*k;q.y=e.y+y*k;q.vx=e.vx;q.vz=e.vz},near_=dist(e);M.col=RED;c.x=e.x;c.z=e.z;
      if(!M.s){e.take=()=>{bounce(e);return 0};M.guns=[-3.6,-8.4].map(z=>{const q=spawn('turret',e.x,e.z);q.hp=q.max*=1.7;q.z0=z;M.foes.push(q);return q});M.s=.5}
      for(const q of M.guns)if(q.alive)pin(q,q.z0,5.7);
      if(M.s===.5){if(near_<170){stage(1,e.boss+'! Kill what grows on its back.',WARN);Sound.play.roar(1.1)}}
      else if(M.s===1){const l=M.guns.filter(q=>q.alive);if(l.length){const q=l.reduce((a,b)=>dist(b)<dist(a)?b:a);c.x=q.x;c.z=q.z}else{e.take=null;stage(2,'Its back is clear. Now hit it!',GOLD)}}
      else if(M.s===2){if(e.hp<e.max*.5){const q=M.tank=spawn('depot',e.x,e.z);q.m.scale.setScalar(.5*k);M.foes.push(q);e.take=()=>{bounce(e);return 0};stage(3,'Burst the sac on its tail!',GOLD);wave(1+G.L*.2)}}
      if(M.s===3){const q=M.tank;if(q.alive){pin(q,-12.4,.6);c.x=q.x;c.z=q.z;M.col=GOLD}else{e.take=null;hurtFoe(e,Math.min(e.hp-1,e.max*.16),false);stage(4,'It is open! Finish it!',GOLD)}}
      if(M.s===4&&Math.random()<dt*20)puff(e.x-si*9+rr2(1),e.y+4,e.z-co*9+rr2(1),{life:1.2,vy:6,s:1,s1:4,a:.6,add:.4,c:'#ff7a2a',k:1.5})},
  };
  // the bomb goes off down there: everything near the hole comes out in pieces
  function blast(x,z,k=1){const y=terrain(x,z);for(let i=0;i<9;i++){const a=i*.7,r=i*2.2;explode(x+Math.sin(a)*r,y+1+i%3,z+Math.cos(a)*r,2.2)}Sound.play.boom(1);p.shake=Math.max(p.shake,.8);buzz(200);for(let i=0;i<5;i++)Gore.burst({x:x+rr2(6),z:z+rr2(6),y:y+2,vx:0,vz:0,h:0,K:{r:2.4},type:'brute'},1.6);for(const e of[...G.foes])if(e.alive&&!e.name&&!e.K.still&&Math.hypot(e.x-x,e.z-z)<30+30*k)hurtFoe(e,999);thing.visible=false}
  // what still goes on behind you once the work is done
  const AFTER={fort(M,dt){if(!(M.bang>0))return;M.bang-=dt;M.bt=(M.bt||0)-dt;if(M.bt<0){M.bt=.14;const[x,z]=M.at0,X=x+rr2(34),Z=z+rr2(34);explode(X,terrain(X,Z)+2,Z,2.4);Sound.play.boom(clamp(1.2-Math.hypot(x-p.x,z-p.z)/320,.3,1));p.shake=Math.max(p.shake,.3)}}};
  const spot_={x:0,z:0,c:BLUE};
  // the one place the arrow points while a mission is on. The scrap run leaves it to the nearest cache
  function mark(){const M=G.mission,c=G.caches[0];if(!M||M.kind==='salvage'||!c||c.got)return null;spot_.x=c.x;spot_.z=c.z;spot_.c=M.col;return spot_}
  // what the radio shows when it is quiet
  function goal(){const M=G.mission;if(!M)return['',''];const B='Follow the blue mark',R_='Follow the red mark';switch(M.kind){
    case'salvage':return['Scrap '+Math.round(M.sum)+' of '+M.want,B,BLUE];
    case'deliver':return M.s>1?['Get clear!','It is about to blow',WARN]:M.s?['Drop the bomb in',Math.round(M.cargo*100)+'% intact',M.cargo>.6?BLUE:WARN]:['Grab the bomb','Drive through it',BLUE];
    case'cull':return M.s?['Kill them all',M.left+' left',WARN]:['Find the horde',B,BLUE];
    case'race':return M.s?['Gate '+(M.i+1)+' of '+M.gates.length,M.cd>0?Math.ceil(M.cd)+' seconds':Math.ceil(-M.cd)+' s late',M.cd>8?GOOD:WARN]:['Go to the start',B,BLUE];
    case'convoy':return M.s>1?['Strongbox','Follow the gold mark',GOLD]:M.s?['Kill the Gorger',Math.ceil(M.e.hp/M.e.max*100)+'% left',WARN]:['Find the Gorger',B,BLUE];
    case'hunt':return M.s>1?['The skull','Follow the gold mark',GOLD]:M.s&&M.met?[M.who,Math.ceil(Math.max(0,M.e.hp/M.e.max)*100)+'% left',WARN]:['Find '+M.who,M.s?R_:B,M.s?WARN:BLUE];
    case'hold':return M.s?[M.rest>0?(M.wave?'Next wave coming':'Get ready'):M.wave===WAVES?'Last wave':'Wave '+M.wave+' of '+WAVES,'Pump: '+Math.ceil(M.safe*100)+'%',M.in&&M.safe>.4?BLUE:WARN]:['Get to the pump',B,BLUE];
    case'fort':return M.s>1?['Get out!',Math.ceil(M.fuse)+' seconds',WARN]:['Burn '+M.place,M.s&&Quests.fort.q?(n=>n?n+(n>1?' sacs':' sac')+' left':'Kill the Heart')(M.left||0):B,M.s?WARN:BLUE];
    case'grab':return M.s>1?['Run!',Math.round(M.cargo*100)+'% intact',M.cargo>.95?GOLD:WARN]:M.s?['Grab the egg','Do not stop',GOLD]:['Find the queen egg',B,BLUE];
    default:return M.s>4?['Grab its cache','Follow the gold mark',GOLD]:M.s>=3?[M.s>3?'Finish the Titan':'Burst the tail sac',M.s>3?Math.ceil((M.e?M.e.hp/M.e.max:1)*100)+'% left':'Follow the gold mark',GOLD]:M.s===2?['Hit the Titan',Math.ceil(M.e.hp/M.e.max*100)+'% left',WARN]:M.s>=1?['Kill what is on its back',M.guns.filter(q=>q.alive).length+' left',WARN]:['Find the Titan',R_,WARN]}}
  const pay=()=>{const M=G.mission;return M&&M.ok?Math.round(M.pay*M.share):0};
  // ---- the board itself ----
  const el=id=>document.getElementById(id),km=m=>(m/1000).toFixed(1)+' km';
  function draw(){const l=list(),o=l[sel]||l[0],L=danger(o.at.x,o.at.z),weak=typeof reach==='function'&&L>reach(),land=landAt(o.at.x,o.at.z);
    el('jobs').innerHTML=l.map((q,i)=>`<button data-j="${i}" class="${q===o?'on':''}"><b>${q.title}</b><span>${q.pay}</span></button>`).join('');
    el('job').innerHTML=`<h3>${o.title}</h3><p>${o.text}</p><dl><dt>Reward</dt><dd class="pay">${o.pay} scrap</dd><dt>Distance</dt><dd>${km(far(o.at,O))}</dd><dt>Danger</dt><dd class="risk">${[1,2,3,4,5].map(i=>`<i${i<=o.risk?' class="on"':''}></i>`).join('')}</dd><dt>Land</dt><dd>${LANDS[land].replace('The ','')}</dd></dl>${weak?'<p class="weak">Too dangerous for the car you have now.</p>':''}`;
    el('boardDay').textContent='Day '+save.day}
  function board(){G.mode='garage';hub();setMood(MOODS[(save.day-1)%4]);Sound.setMode('menu');sel=0;draw();show('board')}
  el('jobs').onclick=e=>{const b=e.target.closest('[data-j]');if(!b)return;sel=+b.dataset.j;Sound.play.click();draw();tighten()};
  return{list,begin,ready,step,clear,mark,goal,pay,all,opening,board,draw,chosen:()=>list()[sel]||list()[0],make,KIND_,DECK,TRICK,WHO};
})();
