// The map as a goal: 40 regions, 8 to a land, each with a dead radio tower. Light it, take a stronghold, look around, and the region pays its own prize.
const Regions=(()=>{
  const VIO='#c9a6ff',N_=40,MID=5600,SLOT=[0,0,2,1,0];// where each land sits in the ring around the Open Waste
  const NAMES=['Gatelands','Tin Mile','Low Fields','Old Toll','Rust Flats','Dog Creek','Nine Poles','Windy End','White Mile','Mirror Flat','Brine Yard','Blind Shore','Salt Teeth','The Glare','Dry Tide','Bottle Bay','Red Stair','Echo Cut','Goat Shelf','Long Shadow','Broken Jaw','Hanging Road','Rattle Gulch','The Narrows','Soot Hollow','Ember Row','Kiln Road','Black Orchard','Smoke Market','Ash Garden','Furnace Hill','Last Match','Grave Shore','No Return','Hollow Crown','The Quiet','Bone Sea','World Edge','Widow Plain','Forgotten Mile'];
  // ---- which region a point is in, and its outline ----
  function of(x,z){const l=landAt(x,z),r=Math.hypot(x,z),a=Math.atan2(x,z);if(l===0||l===4)return l*8+(((a/TAU*8)%8+8)%8|0);const s=(((a-cutA(r))/TAU*3)%3+3)%3,f=s-Math.floor(s);return l*8+(r<MID?Math.min(2,f*3|0):3+Math.min(4,f*5|0))}
  const pol=(r,a)=>[r*Math.sin(a),r*Math.cos(a)];
  function outline(i){const l=i>>3,k=i&7,P=[],n=10;if(l===0||l===4){const a0=k/8*TAU,a1=(k+1)/8*TAU;if(l)for(let j=0;j<=n;j++){const a=lerp(a1,a0,j/n);P.push(pol(deadR(a),a))}else P.push([0,0]);for(let j=0;j<=n;j++){const a=lerp(a0,a1,j/n);P.push(pol(l?23000:homeR(a),a))}return P}
    const q=k<3?3:5,b=k<3?k:k-3,at=(r,f)=>{const a=cutA(r)+(SLOT[l]+f)*TAU/3;return[r,a]},R=(f,out)=>{if(out?k<3:k>2)return MID;const a=cutA(out?9990:2450)+(SLOT[l]+f)*TAU/3;return out?deadR(a):homeR(a)},f0=b/q,f1=(b+1)/q;
    for(let j=0;j<=n;j++){const f=lerp(f0,f1,j/n);P.push(pol(...at(R(f,0),f)))}for(let j=1;j<n;j++)P.push(pol(...at(lerp(R(f1,0),R(f1,1),j/n),f1)));for(let j=0;j<=n;j++){const f=lerp(f1,f0,j/n);P.push(pol(...at(R(f,1),f)))}for(let j=1;j<n;j++)P.push(pol(...at(lerp(R(f0,1),R(f0,0),j/n),f0)));return P}
  // ---- what is in each one ----
  const LIST=NAMES.map((n,i)=>({i,l:i>>3,n,forts:[],places:[]})),home_=new Map();
  for(const q of PLACES){const i=of(q.x,q.z);home_.set(q.n,i);LIST[i][q.id==='fort'?'forts':'places'].push(q)}
  // the tower stands beside a road near the middle of its region, clear of places, shops and cliffs. The outpost goes a little further along
  for(const o of LIST){const k=o.i&7,l=o.l;let a,r;if(l===0){r=k===0?800:k%2?1550:1250;a=(k+.5)/8*TAU}else if(l===4){r=12300;a=(k+.5)/8*TAU}else{r=k<3?4050:7750;a=cutA(r)+(SLOT[l]+(k<3?(k+.5)/3:(k-2.5)/5))*TAU/3}
    const[X,Z]=pol(r,a);let b=null,bd=1e9;const i0=Math.round(X/S),j0=Math.round(Z/S);
    for(let i=i0-3;i<=i0+3;i++)for(let j=j0-3;j<=j0+3;j++)for(const v of[1,0])for(const t of[-130,-90,90,130])for(const e of[17,-17]){const c=(v?j:i)*S+t,[x,z]=roadAt(v,v?i:j,c,e),d=Math.hypot(x-X,z-Z);if(d>=bd||of(x,z)!==o.i||edgeAt(x,z)<300||roadDist(x,z)<12||slope(x,z)>.3)continue;const w=roadAt(v,v?i:j,c-Math.sign(t)*34,e);if(areaOf(placeMap,x,z).some(q=>Math.hypot(q.x-x,q.z-z)<q.r+55)||SHOPS.some(q=>Math.abs(q.x-x)<90&&Math.abs(q.z-z)<90))continue;bd=d;b={x,z,v,k:v?i:j,t:c,px:w[0],pz:w[1],pt:c-Math.sign(t)*34}}
    Object.assign(o,b||{x:X,z:Z,px:X+30,pz:Z,v:1,k:i0,t:Z,pt:Z});o.task=o.i===0?'guard':['guard','parts','hold'][(o.i*5+l)%3]}
  // ---- prizes: every paint and decoration in the game is out here, one to a region ----
  const PRIZE=[];{const P=PAINTS.map(q=>q[0]).filter(k=>k!=='rust'&&k!=='gold'),D=Deco.ITEMS.map(q=>q.id),r=seeded(97);for(const a of[P,D])for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}
    for(let l=0;l<5;l++){const m=['paint','deco','paint','plan','deco','stash','paint','deco'];for(let k=0;k<8;k++){const t=m[(k+l*3)%8];PRIZE.push({t,id:t==='paint'?P.pop():t==='deco'?D.pop():null})}}}
  const paintName=id=>(PAINTS.find(q=>q[0]===id)||['',''])[1];
  const prize=i=>{const q=PRIZE[i];return q.t==='paint'?paintName(q.id)+' paint':q.t==='deco'?Deco.byId(q.id).n:q.t==='plan'?'A blueprint piece':'A stash of scrap and '+['copper','salt','iron','glass','cores'][i>>3]};
  const whereIs=id=>{const i=PRIZE.findIndex(q=>q.id===id);return i<0?'':NAMES[i]};
  // ---- the save. l: towers lit, d: finished, o: outposts (land: region), t: where you are headed, p: paints, c: decorations, w: what is on the car ----
  function R(){let r=save.rg;if(!r||!Array.isArray(r.l)||!Array.isArray(r.d)){r=save.rg={l:[],d:[],o:{},t:-1,p:[],c:[],w:{}};for(const q of PAINTS)if(q[0]==='rust'||q[3]()||q[0]===save.paint)r.p.push(q[0])}return r}
  const lit=i=>!!save.rg&&save.rg.l.includes(i),done=i=>!!save.rg&&save.rg.d.includes(i),litAt=(x,z)=>!!save.rg&&save.rg.l.length>0&&lit(of(x,z)),calm=(x,z)=>!!save.rg&&save.rg.d.length>0&&done(of(x,z)),litPlace=q=>lit(home_.get(q.n));
  const SEE=3,state=i=>{const o=LIST[i];return{tower:lit(i),fort:Math.min(1,o.forts.filter(q=>save.forts.includes(q.n)).length),forts:Math.min(1,o.forts.length),seen:Math.min(SEE,o.places.filter(q=>save.found.includes(q.n)).length),need:Math.min(SEE,o.places.length)}};
  const whole=i=>{const s=state(i);return s.tower&&s.fort>=s.forts&&s.seen>=s.need};
  const posts=()=>Object.values(R().o).map(i=>({i,x:LIST[i].px,z:LIST[i].pz,n:NAMES[i],l:i>>3}));
  const far=(o,x=p.x,z=p.z)=>Math.hypot(o.x-x,o.z-z);
  // where to go next: the region you chose, or else the nearest unfinished one you have the gear for
  let auto=-1;
  function target(){const r=R();if(r.t>=0&&!done(r.t))return r.t;if(auto>=0&&!done(auto)&&Biomes.open(auto>>3))return auto;let b=-1,bd=1e9;for(const o of LIST)if(!done(o.i)&&Biomes.open(o.l)){const d=far(o)*(lit(o.i)?.6:1);if(d<bd){bd=d;b=o.i}}return auto=b}
  function objective(i){const o=LIST[i],s=state(i);if(!s.tower)return W&&W.o===o&&W.part?{x:W.part.x,z:W.part.z,s:'Fetch the battery'}:{x:o.x,z:o.z,s:'Fix the radio tower'};const near_=l=>l.reduce((a,q)=>!a||far(q)<far(a)?q:a,null);
    if(s.fort<s.forts){const q=near_(o.forts);return q&&{x:q.x,z:q.z,s:'Take a stronghold'}}const q=near_(o.places.filter(q=>!save.found.includes(q.n)));return q&&s.seen<s.need?{x:q.x,z:q.z,s:'Find places: '+s.seen+' of '+s.need}:null}
  // ---- models ----
  const mesh=()=>{const m=new T.Mesh(new T.BufferGeometry(),MAT);m.castShadow=true;m.visible=false;scene.add(m);return m},tower=mesh(),camp=mesh(),cell=mesh(),pole=beam(VIO),spark=beam(YEL);pole.visible=spark.visible=false;
  // solid rather than glowing, so it still shows against a bright noon sky
  {const m=pole.material;m.blending=T.NormalBlending;m.uniforms.c.value.set('#9a4dff');m.fragmentShader=m.fragmentShader.replace('gl_FragColor=vec4(c*a,1.)','gl_FragColor=vec4(c*(.9+.5*a),min(.92,a*1.9))')}
  const lampM=new T.MeshBasicMaterial({color:'#ff4a30'}),lamp=new T.Mesh(new T.SphereGeometry(.55,10,8),lampM);lamp.visible=false;scene.add(lamp);
  const towerGeo=()=>shapeOf('rgTower',()=>{const P=[],st='#7a5a46',H=20,w=y=>lerp(1.7,.35,y/H);for(const a of[-1,1])for(const b of[-1,1]){P.push([C(.09,.14,H+.1,5),st,a*1.02,H/2,b*1.02,-b*.0674,0,a*.0674])}
    for(let i=0;i<6;i++){const y=1.2+i*3.3,q=w(y),y2=y+3,q2=w(y2);for(const s of[-1,1]){P.push([B(q*2,.1,.1),st,0,y,s*q],[B(.1,.1,q*2),st,s*q,y,0]);const L=Math.hypot(q+q2,3),e=Math.atan2(q+q2,3)*(i%2?1:-1);P.push([B(.07,L,.07),'#94705a',0,y+1.5,s*(q+q2)/2,0,0,e],[B(.07,L,.07),'#94705a',s*(q+q2)/2,y+1.5,0,-e])}}
    P.push([C(.05,.09,4,5),'#c9c0b0',0,H+2],[B(2.2,.12,2.2),'#4a3a30',0,13.2],[C(.02,1.1,.6,12),'#d9d0bf',1.1,14.6,.5,1.2,0,-.9],[C(.02,.8,.45,12),'#d9d0bf',-.9,16.4,-.4,-1.2,0,.9],[C(.02,.65,.4,12),'#d9d0bf',.3,11,1.3,1.5]);
    P.push([B(3.2,2.4,2.6),'#5f7f86',4.2,1.2,0],[B(3.6,.18,3),'#a8482c',4.2,2.5,0,0,0,.06],[B(.9,1.7,.1),'#3a2c26',3.6,.9,1.34],[B(.8,.6,.1),'#ffd27a',4.9,1.5,1.34],[B(.5,.9,.5),'#d99a22',2.2,.45,1.3],[C(.05,.05,4.4,5),'#2b221d',2.3,2.9,.2,0,0,1.1],[C(.9,1.1,.3,10),'#6a5a50',0,.1]);return build(P)});
  const postGeo=()=>shapeOf('rgPost',()=>{const P=[],wood='#6a4a30';for(const[x,z,c,a]of[[-5,-4,'#3f7f7a',.2],[5,-4.5,'#c9a24a',-.25]])P.push([new T.ConeGeometry(3.2,3.4,4),c,x,1.7,z,0,a+.78],[B(.9,1.7,.2),'#2b1a17',x,.85,z+2.3,0,a]);
    P.push([C(.09,.12,8,6),wood,0,4,-5],[B(3.2,1.9,.08),'#5f8f4a',1.7,7,-5],[B(1.5,.4,.12),'#f0dfb6',1.7,7,-5],[B(.35,1.2,.12),'#f0dfb6',1.7,7,-5]);for(const s of[-1,1]){P.push([C(.1,.12,3.4,6),wood,s*3.4,1.7,2.2],[B(1.5,1.1,1.1),s>0?'#8a6238':'#a8482c',s*6.6,.55,1,0,s*.3],[C(.42,.42,1.1,10),s>0?'#3f6f8a':'#d99a22',s*8,.55,-1.4])}P.push([B(7.4,.9,.14),'#a8321c',0,3.5,2.2],[B(6.6,.16,.18),'#f0dfb6',0,3.5,2.2],[B(3,.9,1),wood,0,.45,-1.6],[B(2.6,.1,1.2),'#c9a070',0,.95,-1.6],[C(.5,.6,.3,9),'#3a302b',-2.6,.15,1],[new T.ConeGeometry(.3,.7,6),'#ffb04a',-2.6,.55,1]);return build(P)});
  const cellGeo=()=>shapeOf('rgCell',()=>build([[B(1.5,1,1),'#d99a22',0,.5],[B(1.56,.24,1.06),'#2b221d',0,.5],[C(.13,.13,.3,8),'#c9c0b0',-.45,1.1],[C(.13,.13,.3,8),'#c2452d',.45,1.1],[B(.16,.5,.06),'#fff3d6',0,.55,.53,0,0,.4]]));
  // ---- driving ----
  let scan=0,O=null,A=null,W=null,V=null,met=null;// O: tower in sight, A: nearest dark one, W: the job at hand, V: outpost in sight
  const ground=()=>{for(let i=0;i<40;i++){const k=kind();if(!KIND[k].solo)return k}return'buggy'};
  const tip=(k,t,c)=>{const r=R();r.s=r.s||{};if(r.s[k]||G.radio||queue.length)return;r.s[k]=1;store();say(t,c)};
  function drop_(){if(W){if(W.foes)for(const e of W.foes)if(e.alive&&e.guard){e.alive=false;e.m.visible=false}W=null}cell.visible=spark.visible=false;run&&(run.hold=false)}
  function clear(){drop_();O=A=V=met=null;tower.visible=camp.visible=lamp.visible=pole.visible=false}
  function begin(){clear();R();auto=-1;scan=0;for(const o of LIST)if(!done(o.i)&&whole(o.i))finish_(o.i,true)}
  const built=(x,z)=>{const t=tiles.get(tk(Math.round(x/S),Math.round(z/S)));return!!t&&t.done};
  // slide along the road until nothing is in the way. Only possible once the ground there has been built
  function settle(o){if(o.ok||!built(o.x,o.z))return o.ok;for(const[X,Z,t0,r]of[['x','z','t',4.5],['px','pz','pt',9]])for(let n=0;n<40;n++){const e=(n%2?-1:1)*(n>>1)*5,s=Math.sign(o.x-(o.v?roadV(o.k,o.z):o.x))||Math.sign(o.z-roadH(o.k,o.x))||1,w=roadAt(o.v,o.k,o[t0]+e,(o.v?Math.sign(o.x-roadV(o.k,o.z)):Math.sign(o.z-roadH(o.k,o.x)))*(r>5?19:16));if(!built(w[0],w[1]))continue;if(free(w[0],w[1],r)&&slope(w[0],w[1])<.4&&(r<5||Math.hypot(w[0]-o.x,w[1]-o.z)>22)){o[X]=w[0];o[Z]=w[1];o.h=w[2];break}}
    o.ok=true;return true}
  const clock=n=>{if(!G.free&&!G.homeward)G.time+=n},pop=(n,t,c)=>{n=Math.round(n);G.scrap+=n;run.style+=n;say(t+(n?'  +'+n:''),c,true)};
  const fizz=(x,z,c,n=18)=>{for(let i=0;i<n;i++)puff(x+rr2(2),terrain(x,z)+1+Math.random()*18,z+rr2(2),{life:1.2,vx:rr2(5),vy:3+Math.random()*6,vz:rr2(5),s:.35,s1:.05,a:1,add:1,c,k:2})};
  function light(o){const r=R();drop_();r.l.push(o.i);store();Sound.play.win();Sound.play.horn();buzz(120);fizz(o.x,o.z,VIO,34);clock(45);(run.finds=run.finds||[]).push(o.n+' tower');pop(150*loot(),o.n+' is on the air! Your map shows what is here.',VIO);scan=0;if(whole(o.i))finish_(o.i)}
  // the whole region is finished: the prize, quieter roads, and the third one in a land opens an outpost
  function finish_(i,quiet){const r=R(),q=PRIZE[i],l=i>>3,o=LIST[i];r.d.push(i);if(r.t===i)r.t=-1;if(auto===i)auto=-1;let t=prize(i);
    if(q.t==='paint'&&!r.p.includes(q.id))r.p.push(q.id);else if(q.t==='deco'&&!r.c.includes(q.id))r.c.push(q.id);else if(q.t==='plan'&&Craft.find(l)){}else{const n=Math.round(450*(1+.12*(LEVEL[l][0]-1)));G.scrap+=n;run.style+=n;Biomes.gain(l,10);t=n+' scrap and 10 '+['copper','salt','iron','glass','cores'][l]}
    (run.finds=run.finds||[]).push(o.n+' finished: '+t);Sound.play.win();buzz(160);say(o.n+' is finished! Prize: '+t+'.',GOOD,true);if(l&&r.o[l]===undefined&&r.d.filter(k=>k>>3===l).length>=3){r.o[l]=i;say('An outpost is opening at '+o.n+'. Trips can start from there now.',GOOD,true)}if(r.d.length===N_)say('Every light in the wasteland is on. You did that.',GOOD,true);store()}
  const waves=()=>G.foes.filter(e=>e.alive&&!e.guard&&!e.flee&&!e.K.solo).length;
  function work(dt){const o=W.o,d=far(o);if(d>700&&!(W.part&&far(W.part)<700)){const t=W.t;drop_();if(t)say('You left the tower. Come back to try again.',AMBER);return}
    if(W.foes&&!W.clear){const n=W.foes.filter(e=>e.alive).length;W.left=n;if(!n){W.clear=true;say('That is all of them. Stop by the tower.',GOOD)}}
    if(W.part){const q=far(W.part);if(!W.got){cell.visible=spark.visible=true;cell.position.set(W.part.x,terrain(W.part.x,W.part.z)+.3+Math.sin(G.t*2)*.15,W.part.z);cell.rotation.y=G.t;spark.position.copy(cell.position);const w=clamp(q*.003,.3,1.3);spark.scale.set(w,26,w);if(q<7){W.got=true;W.part=null;cell.visible=spark.visible=false;Sound.play.repair();fizz(p.x,p.z,YEL,10);say('Got it. Take it back to the tower.',YEL)}}}
    if(W.hold){if(d<45){W.t+=dt;if((W.w-=dt)<0&&waves()<clamp(1.5+G.L*.45,2,5)){W.w=4.5;spawnPack(ground())}if(Math.random()<dt*6)puff(o.x+rr2(.6),terrain(o.x,o.z)+Math.random()*20,o.z+rr2(.6),{life:.5,s:.3,s1:.05,a:1,add:1,c:VIO,k:2});if(W.t>=W.hold)return light(o)}else G.hint='Get back to the tower'}
    else if(d<32&&!(W.foes&&!W.clear)&&!W.part){G.hint='Stop by the tower';if(d<17&&p.speed<5)light(o)}}
  function start(o){const k=o.task,n=Math.round(clamp(1.4+danger(o.x,o.z)*.38,2,5));
    if(k==='guard'){W={o,foes:[]};for(let i=0;i<n;i++){const a=i/n*TAU+.4;let x=o.x+Math.sin(a)*13,z=o.z+Math.cos(a)*13;if(!free(x,z,2.4)){x=o.x+Math.sin(a)*8;z=o.z+Math.cos(a)*8}W.foes.push(spawn(ground(),x,z,true))}W.left=n}
    else W={o,wait:true}}
  // the first stop at a tower that needs more than a switch
  function ask(o){if(o.task==='hold'){W={o,hold:Math.round(18+danger(o.x,o.z)*1.5),t:0,w:3};Sound.play.thunk();say('It is starting up, and everyone can hear it. Stay close!',WARN,true);return}
    const l=o.places.filter(q=>{const d=far(q,o.x,o.z);return d>240&&d<2200}).sort((a,b)=>far(a,o.x,o.z)-far(b,o.x,o.z)),q=l[0]&&spotIn(l[0],Math.random);if(!q)return light(o);W={o,part:q};Sound.play.squelch();say('The battery is gone. There is one at '+q.place+': yellow light.',YEL,true);if(danger(q.x,q.z)>1.6)for(let i=0;i<2;i++)spawn(ground(),q.x+rr2(18),q.z+rr2(18),true)}
  function bankIt(){const n=G.scrap;save.bank+=n;run.banked=(run.banked||0)+n;G.scrap=0;if(run.mats){run.mats.forEach((m,i)=>save.mats[i]+=m);run.mats=[0,0,0,0,0]}store();return n}
  function visit(q){met=q.i;G.mode='shop';touches={};for(const k in keys)keys[k]=false;p.lever=0;p.vx=p.vz=p.speed=0;Sound.drive({speed:0,throttle:0,boost:0,slip:0,storm:0,on:false});Sound.play.buy();card(q);show('post')}
  const el=id=>document.getElementById(id);
  function card(q){const m=run.mats?run.mats.reduce((a,n)=>a+n,0):0;el('postName').textContent=q?q.n+' outpost':el('postName').textContent;el('postTill').textContent=save.bank;el('postBank').innerHTML='<span class="n">Bank what you carry<span class="d">'+(G.scrap||m?G.scrap+' scrap'+(m?' and '+m+' materials':''):'Nothing on board right now')+'</span></span>';el('postBank').disabled=!(G.scrap||m);el('postEnd').hidden=!G.free;Kit.post()}
  function step(dt){
    if(G.lesson||p.dead){if(p.dead)run.hold=false;return}
    if((scan-=dt)<0){scan=.5;const i=of(p.x,p.z);O=A=V=null;let bd=1900,od=950;for(const o of LIST){const d=far(o);if(d<od){od=d;O=o}if(d<bd&&!lit(o.i)){bd=d;A=o}}for(const q of posts())if(Math.hypot(q.x-p.x,q.z-p.z)<900)V=LIST[q.i];
      if(O)settle(O);if(V)settle(V);tower.visible=lamp.visible=!!O;if(O){tower.geometry=towerGeo();tower.position.set(O.x,terrain(O.x,O.z)-.2,O.z);tower.rotation.y=(O.h||0)+Math.PI/2;lamp.position.set(O.x,tower.position.y+24.3,O.z)}camp.visible=!!V;if(V){camp.geometry=postGeo();camp.position.set(V.px,terrain(V.px,V.pz)-.1,V.pz);const r=o=>{let b=0,m=1e9;for(let a=0;a<TAU;a+=TAU/12){const d=roadDist(V.px+Math.sin(a)*7,V.pz+Math.cos(a)*7);if(d<m){m=d;b=a}}return b};camp.rotation.y=r()}
      if(run.rgAt!==i){const was=run.rgAt;run.rgAt=i;if(was!==undefined&&!done(i)&&Biomes.open(i>>3)&&!run.fight&&!newbie())run.toast={t:3,s:NAMES[i]+'. Prize: '+prize(i)}}
      if(!done(i)&&whole(i))finish_(i);if(!W&&O&&!lit(O.i)&&O.ok&&far(O)<330)start(O)}
    pole.visible=!!A&&far(A)>26;if(pole.visible){const q=far(A),w=clamp(q*.0075,.4,9);pole.position.set(A.x,terrain(A.x,A.z),A.z);pole.scale.set(w,clamp(q*.14,34,150),w)}
    if(O){const on=lit(O.i),q=far(O);lampM.color.set(on?'#b8ff9a':G.t%1.6<.5?'#ff4a30':'#40130c');lamp.scale.setScalar(on?1.3:1);if(q<2.6){const k=2.6/Math.max(q,.1);p.x=O.x+(p.x-O.x)*k;p.z=O.z+(p.z-O.z)*k;p.vx*=.3;p.vz*=.3}if(!on&&q<700)tip('t','Violet light: a dead radio tower. Fix it to light up this part of the map.',VIO)}
    if(W){if(W.wait){const d=far(W.o);if(d>700)W=null;else if(d<32){G.hint=run.fight?'Lose the raiders first':'Stop by the tower';if(d<17&&p.speed<5&&!run.fight)ask(W.o)}}else work(dt)}
    if(V){const q=Math.hypot(V.px-p.x,V.pz-p.z);if(q>34)met=null;else if(met!==V.i&&!G.homeward){G.hint=run.fight?'Lose the raiders first':'Stop at the outpost';if(q<24&&p.speed<5&&!run.fight)visit({i:V.i,n:V.n})}}
  }
  // the nearest place that counts as home: Haven or an outpost
  const shelter=()=>{let b=HAVEN,bd=Math.hypot(HAVEN.x-p.x,HAVEN.z-p.z);for(const q of posts()){const d=Math.hypot(q.x-p.x,q.z-p.z);if(d<bd){bd=d;b=q}}return b},safe=()=>G.homeward&&posts().some(q=>Math.hypot(q.x-p.x,q.z-p.z)<22)&&p.speed<7;
  function goal(){if(!G.free||G.lesson)return null;const t=target();if(t<0)return null;const q=objective(t);return q&&{x:q.x,z:q.z,c:VIO}}
  function text(){if(W&&!W.wait){const n=W.o.n;if(W.hold)return[n+' tower',far(W.o)<45?'Stay close: '+Math.ceil(W.hold-W.t)+'s':'Get back to the tower',VIO];if(W.part)return[n+' tower','Fetch the battery',YEL];if(W.foes&&!W.clear)return[n+' tower',W.left+(W.left===1?' guard left':' guards left'),WARN];return[n+' tower','Stop by the tower',VIO]}
    if(!G.free)return null;const t=target();if(t<0)return null;const q=objective(t);return q&&[NAMES[t],q.s,VIO]}
  const marks=()=>{const a=[];if(A&&far(A)<1900)a.push([A,VIO]);if(W&&W.part)a.push([W.part,YEL]);for(const q of posts())if(Math.hypot(q.x-p.x,q.z-p.z)<4000)a.push([q,'#7fd070']);return a};
  // ---- the map room: tap a region to read about it, and choose where to go ----
  let sel=-1;const km=(x,z)=>{const d=Math.hypot(x,z),a=((Math.atan2(-x,z)/TAU*8+8.5)|0)%8;return(d/1000).toFixed(1)+' km '+['north','north-east','east','south-east','south','south-west','west','north-west'][a]};
  function info(){const i=sel,o=LIST[i],s=state(i),r=R(),ok=Biomes.open(o.l),tick=(y,t)=>`<li class="${y?'y':''}"><i>${y?'✓':''}</i>${t}</li>`;
    el('mapName').textContent=o.n;el('mapLand').textContent=LANDS[o.l]+', '+km(o.x,o.z)+' of Haven';
    el('mapNote').innerHTML=tick(s.tower,'Fix the radio tower')+(s.forts?tick(s.fort,'Take a stronghold'):'')+tick(s.seen>=s.need,'Find places: '+s.seen+' of '+s.need);
    el('mapPrize').innerHTML=(done(i)?'Prize won: ':'Prize: ')+'<b>'+prize(i)+'</b>'+(r.o[o.l]===i?'<br>Your outpost is here.':!ok?'<br>Build the travel gear for this land first.':'');
    el('mapTotal').textContent=r.l.length+' of 40 towers lit, '+r.d.length+' finished';el('mapGo').hidden=done(i);el('mapGo').textContent=r.t===i?'Marked':'Go here'}
  function room(){const c=el('bigChart');auto=-1;sel=target();if(sel<0)sel=0;zoom_(sel<8)}
  let near_=false;function zoom_(on){const c=el('bigChart'),o=LIST[sel];near_=on;c.mid=on?sel<8?HAVEN:o:null;Chart.view(on?sel<8?0:1:2);el('mapZoom').textContent=on?'Whole map':'Zoom in';Chart.draw(c);info()}
  function tapMap(e){const c=el('bigChart'),b=SCR.rect(c),q=Chart.at((SCR.x(e)-b.left)*c.clientWidth/b.width,(SCR.y(e)-b.top)*c.clientHeight/b.height);if(Math.max(Math.abs(q[0]),Math.abs(q[1]))>HALF)return;sel=of(q[0],q[1]);Sound.play.click();Chart.draw(c);info();tighten()}
  function mark(){const r=R();r.t=r.t===sel?-1:sel;store();Sound.play.buy();info();Chart.draw(el('bigChart'))}
  // drawn by the paper map, under its names and dots
  function paint(g,X,Y,zoom,here){const r=R(),t=target(),paths=LIST.map(o=>{const P=new Path2D();outline(o.i).forEach(([x,z],j)=>j?P.lineTo(X(x),Y(z)):P.moveTo(X(x),Y(z)));P.closePath();return P});
    LIST.forEach((o,i)=>{g.fillStyle=done(i)?'rgba(110,165,80,.34)':lit(i)?'rgba(255,240,190,.12)':'rgba(58,34,26,.36)';g.fill(paths[i]);g.lineWidth=1;g.strokeStyle='rgba(60,32,22,.55)';g.stroke(paths[i])});if(here&&sel>=0){g.lineWidth=3;g.strokeStyle='#c2452d';g.stroke(paths[sel])}
    return()=>LIST.forEach((o,i)=>{const x=X(o.x),y=Y(o.z),q=PRIZE[i],s=zoom>1?5:7;if(i===t){g.lineWidth=2.4;g.strokeStyle='#c2452d';g.beginPath();g.arc(x,y,s+4.5,0,7);g.stroke()}g.lineWidth=1.5;g.strokeStyle='#2b1a17';g.beginPath();
      if(done(i)){g.fillStyle='#7fae58';g.arc(x,y,s*.8,0,7);g.fill();g.stroke();g.strokeStyle='#fff3d6';g.beginPath();g.moveTo(x-s*.4,y);g.lineTo(x-s*.1,y+s*.35);g.lineTo(x+s*.45,y-s*.35);g.stroke();return}
      if(q.t==='paint'){g.fillStyle=PAINT[q.id][0];g.moveTo(x,y-s*1.25);g.quadraticCurveTo(x+s*1.5,y+s*.9,x,y+s);g.quadraticCurveTo(x-s*1.5,y+s*.9,x,y-s*1.25)}else if(q.t==='deco'){g.fillStyle='#ffd84a';for(let j=0;j<10;j++){const a=j*Math.PI/5,e=j%2?s*.5:s*1.2;j?g.lineTo(x+Math.sin(a)*e,y-Math.cos(a)*e):g.moveTo(x,y-e)}g.closePath()}else if(q.t==='plan'){g.fillStyle='#8fd0ff';g.rect(x-s,y-s*.75,s*2,s*1.5)}else{g.fillStyle='#ff9a3c';g.arc(x,y,s*.85,0,7)}g.fill();g.stroke()})}
  // where a free drive can start
  function outs(){const l=posts();if(!l.length)return startRun(true);el('outRows').innerHTML=[{i:-1,n:'Haven',d:'The main gate'},...l.map(q=>({i:q.i,n:q.n+' outpost',d:LANDS[q.l]+', '+km(q.x,q.z)}))].map(q=>`<button class="up" data-o="${q.i}"><span class="n">${q.n}<span class="d">${q.d}</span></span><span class="c">Drive</span></button>`).join('');show('outs')}
  function from(i){const o=LIST[i];if(!o)return null;const w=roadAt(o.v,o.k,o.pt-26,0);return{x:w[0],z:w[1],h:Math.atan2(o.px-w[0],o.pz-w[1]),i}}
  const has_=id=>R().p.includes(id),count=()=>({l:R().l.length,d:R().d.length});
  return{zoom:()=>{zoom_(!near_);tighten()},LIST,NAMES,PRIZE,of,outline,R,lit,done,litAt,litPlace,calm,state,target,objective,settle,begin,clear,step,goal,text,marks,shelter,safe,posts,room,tapMap,mark,paint,outs,from,bankIt,card,prize,whereIs,has:has_,count,light,finish:finish_,start,get work(){return W},near:()=>met};
})();
