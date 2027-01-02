// The map as a goal: 40 regions, 8 to a land. Driving uncovers the ground around you. Uncover enough of a region and the rest is filled in, and it pays its own prize.
const Regions=(()=>{
  const CLR='#ffd27a',POST='#7fd070',N_=40,MID=5600,SLOT=[0,0,2,1,0];// where each land sits in the ring around the Open Waste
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
  // the middle of each region, beside a road and clear of places and cliffs. px, pz: where an outpost stands, if it has one
  for(const o of LIST){const k=o.i&7,l=o.l;let a,r;if(l===0){r=k===0?800:k%2?1550:1250;a=(k+.5)/8*TAU}else if(l===4){r=12300;a=(k+.5)/8*TAU}else{r=k<3?4050:7750;a=cutA(r)+(SLOT[l]+(k<3?(k+.5)/3:(k-2.5)/5))*TAU/3}
    const[X,Z]=pol(r,a);let b=null,bd=1e9;const i0=Math.round(X/S),j0=Math.round(Z/S);
    for(let i=i0-3;i<=i0+3;i++)for(let j=j0-3;j<=j0+3;j++)for(const v of[1,0])for(const t of[-130,-90,90,130])for(const e of[17,-17]){const c=(v?j:i)*S+t,[x,z]=roadAt(v,v?i:j,c,e),d=Math.hypot(x-X,z-Z);if(d>=bd||of(x,z)!==o.i||edgeAt(x,z)<300||roadDist(x,z)<12||slope(x,z)>.3)continue;const w=roadAt(v,v?i:j,c-Math.sign(t)*34,e);if(areaOf(placeMap,x,z).some(q=>Math.hypot(q.x-x,q.z-z)<q.r+55)||SHOPS.some(q=>Math.abs(q.x-x)<90&&Math.abs(q.z-z)<90))continue;bd=d;b={x,z,v,k:v?i:j,t:c,px:w[0],pz:w[1],pt:c-Math.sign(t)*34}}
    Object.assign(o,b||{x:X,z:Z,px:X+30,pz:Z,v:1,k:i0,t:Z,pt:Z})}
  // two outposts in every land but the first: they are there from the start, you only have to drive up to one
  const SITES_=[9,13,17,21,25,29,33,37];
  // ---- how much of each region has been seen. Only ground you can reach counts, so not the cliffs. Past the Open Waste you see farther, and the Deadlands are so big that a quarter will do ----
  const CELLS=LIST.map(()=>[]),NEED=[.85,.8,.8,.8,.3],cnt=new Array(N_).fill(0);let told=-1;
  for(let i=-RN;i<=RN;i++)for(let j=-RN;j<=RN;j++){const q=of(i*S,j*S);if(EDGE>CLIFF)CELLS[q].push([i,j,tk(i,j)])}
  const sync=()=>{if(Chart.size===told)return;told=Chart.size;CELLS.forEach((c,i)=>{let n=0;for(const q of c)if(Chart.has(q[2]))n++;cnt[i]=n})};
  const progress=i=>{if(done(i)||lit(i))return 1;sync();return Math.min(1,cnt[i]/Math.ceil(CELLS[i].length*NEED[i>>3]))},pct=i=>Math.floor(progress(i)*100+1e-6),share=()=>{let n=0;for(let i=0;i<N_;i++)n+=progress(i);return Math.floor(n/N_*100+1e-6)};
  // ---- prizes: every paint and decoration in the game is out here, one to a region ----
  const PRIZE=[];{const P=PAINTS.map(q=>q[0]).filter(k=>k!=='rust'&&k!=='gold'),D=Deco.ITEMS.map(q=>q.id),r=seeded(97);for(const a of[P,D])for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}
    for(let l=0;l<5;l++){const m=['paint','deco','paint','plan','deco','stash','paint','deco'];for(let k=0;k<8;k++){const t=m[(k+l*3)%8];PRIZE.push({t,id:t==='paint'?P.pop():t==='deco'?D.pop():null})}}}
  const paintName=id=>(PAINTS.find(q=>q[0]===id)||['',''])[1];
  const prize=i=>{const q=PRIZE[i];return q.t==='paint'?paintName(q.id)+' paint':q.t==='deco'?Deco.byId(q.id).n:q.t==='plan'?'A blueprint piece':'A stash of scrap and '+['copper','salt','iron','glass','cores'][i>>3]};
  const whereIs=id=>{const i=PRIZE.findIndex(q=>q.id===id);return i<0?'':NAMES[i]};
  // ---- the save. d: finished, op: outposts found, t: the region you marked, p: paints, c: decorations, w: what is on the car. l and o are from when there were radio towers: a region that was lit counts as explored ----
  function R(){let r=save.rg;if(!r||!Array.isArray(r.l)||!Array.isArray(r.d)){r=save.rg={l:[],d:[],o:{},t:-1,p:[],c:[],w:{}};for(const q of PAINTS)if(q[0]==='rust'||q[3]()||q[0]===save.paint)r.p.push(q[0])}if(!Array.isArray(r.op))r.op=[...new Set(Object.values(r.o||{}))].filter(i=>LIST[i]);return r}
  const lit=i=>!!save.rg&&save.rg.l.includes(i),done=i=>!!save.rg&&save.rg.d.includes(i),shown=i=>lit(i)||done(i),litAt=(x,z)=>!!save.rg&&save.rg.l.length+save.rg.d.length>0&&shown(of(x,z)),calm=(x,z)=>!!save.rg&&save.rg.d.length>0&&done(of(x,z)),litPlace=q=>shown(home_.get(q.n));
  const whole=i=>progress(i)>=1,at_=i=>({i,x:LIST[i].px,z:LIST[i].pz,n:NAMES[i],l:i>>3}),posts=()=>R().op.map(at_);
  const far=(o,x=p.x,z=p.z)=>Math.hypot(o.x-x,o.z-z);
  // the region you marked on the map, and the nearest corner of it you have not seen
  const target=()=>{const r=R();return r.t>=0&&!done(r.t)?r.t:-1};
  const nearest=()=>{let b=-1,bd=1e9;for(const o of LIST)if(!done(o.i)&&Biomes.open(o.l)&&far(o)<bd){bd=far(o);b=o.i}return b};
  let next_=null;
  function objective(i){let b=null,bd=1e9;for(const q of CELLS[i])if(!Chart.has(q[2])){const x=q[0]*S,z=q[1]*S,d=Math.hypot(x-p.x,z-p.z)*(next_&&next_.k===q[2]?.75:1);if(d<bd){bd=d;b=q}}if(!b)return null;const z0=b[1]*S,x0=roadV(b[0],z0);return{x:x0,z:roadH(b[1],x0),k:b[2]}}
  // ---- models ----
  const camp=new T.Mesh(new T.BufferGeometry(),MAT);camp.castShadow=true;camp.visible=false;scene.add(camp);
  // an old army bunker with nobody in it: a steel lid, a chute for the scrap, and a lamp on a mast
  const postGeo=()=>shapeOf('rgPost',()=>{const P=[[B(9,2.6,6),'#6f6a5c',0,1.2,-2],[B(10.2,.6,7.2),'#4e5a44',0,2.7,-2],[C(1.5,1.7,.7,12),'#3f4a38',-2.2,3.2,-2],[C(1.2,1.2,.16,12),'#8fa07a',-2.2,3.6,-2],[B(3.2,2.2,.3),'#2b2622',1.4,1.2,1.05],[B(2.6,1.6,.2),'#c9a24a',1.4,1.2,1.2],[B(2.2,.22,.1),'#1a1513',1.4,1.5,1.34],[B(.7,.7,.12),'#8fe07a',-2.6,1.6,1.1],[C(.1,.14,11,7),'#4a423a',3.6,7,-3.4],[new T.IcosahedronGeometry(.5,1),'#8fe07a',3.6,12.7,-3.4],[B(2.4,.1,.1),'#4a423a',3.6,10.4,-3.4],[B(1.5,.1,.1),'#4a423a',3.6,11.4,-3.4]];
    for(const s of[-1,1])for(let i=0;i<4;i++)P.push([B(1.7,.62,.9),i%2?'#a08f6a':'#8f7f5c',s*(5.6+i%2*.3),.3+(i>>1)*.58,-3.6+i%2*1.9,0,.1*i]);for(const x of[-6.4,6.4])P.push([new T.ConeGeometry(.3,1.9,5),'#8a5a3c',x,.9,2.4,.9]);return build(P)});
  // ---- driving ----
  let scan=0,V=null,met=null;// V: the outpost in sight
  function clear(){V=met=next_=null;camp.visible=false}
  // regions that count as explored when the trip starts are old ones from the days of the towers: paid now, once, with a single message
  function begin(){clear();R();scan=0;const n=[];for(const o of LIST)if(!done(o.i)&&whole(o.i)){n.push(o.n);finish_(o.i,true)}if(n.length)say(n.length===1?n[0]+' is explored. The prize is yours!':n.length+' regions are explored. The prizes are yours!',GOOD,true)}
  const built=(x,z)=>{const t=tiles.get(tk(Math.round(x/S),Math.round(z/S)));return!!t&&t.done};
  // slide the camp along the road until nothing is in the way. Only possible once the ground there has been built
  function settle(o){if(o.ok||!built(o.px,o.pz))return o.ok;for(let n=0;n<40;n++){const e=(n%2?-1:1)*(n>>1)*5,s=o.v?Math.sign(o.px-roadV(o.k,o.pz)):Math.sign(o.pz-roadH(o.k,o.px)),w=roadAt(o.v,o.k,o.pt+e,(s||1)*19);if(!built(w[0],w[1]))continue;if(free(w[0],w[1],9)&&slope(w[0],w[1])<.4){o.px=w[0];o.pz=w[1];break}}
    o.ok=true;return true}
  const fizz=c=>{for(let i=0;i<34;i++)puff(p.x+rr2(3),p.y+1+Math.random()*3,p.z+rr2(3),{life:1.3,vx:p.vx*.8+rr2(9),vy:5+Math.random()*9,vz:p.vz*.8+rr2(9),s:.35,s1:.05,a:1,add:1,c:i%2?c:'#fff0c0',k:2})};
  const cheer=(t,c)=>{Sound.play.win();buzz(160);fizz(c);Coach.shout(t,{c,big:1.1,life:2.6})};
  // enough of a region has been seen: the rest of it is filled in, the prize is yours and its roads are quieter from now on
  function finish_(i,quiet){const r=R(),q=PRIZE[i],l=i>>3,o=LIST[i];r.d.push(i);if(r.t===i)r.t=-1;let t=prize(i);
    if(q.t==='paint'&&!r.p.includes(q.id))r.p.push(q.id);else if(q.t==='deco'&&!r.c.includes(q.id))r.c.push(q.id);else if(q.t==='plan'&&Craft.find(l)){}else{const n=Math.round(450*(1+.12*(LEVEL[l][0]-1)));G.scrap+=n;run.style+=n;Biomes.gain(l,10);t=n+' scrap and 10 '+['copper','salt','iron','glass','cores'][l]}
    (run.finds=run.finds||[]).push(o.n+' explored: '+t);if(!quiet){cheer(o.n+' explored!',GOOD);say('Prize: '+t+'.',GOOD,true)}if(r.d.length===N_)say('You have seen every corner of the wasteland.',GOOD,true);store()}
  function found(i){const r=R();if(r.op.includes(i))return;r.op.push(i);store();if(!(typeof Meet!=='undefined'&&Meet.card({k:'outpost',name:'Outpost',text:'Drive past and your scrap is banked. You can start trips from here too.',icon:'outpost',color:POST,verb:'Drive past it'})))cheer('Outpost found!',POST);say('Trips can start from here now.',POST,true)}
  function bankIt(){const n=G.scrap;save.bank+=n;run.banked=(run.banked||0)+n;G.scrap=0;if(run.mats){run.mats.forEach((m,i)=>save.mats[i]+=m);run.mats=[0,0,0,0,0]}store();return n}
  function visit(q){met=q.i;G.mode='shop';touches={};for(const k in keys)keys[k]=false;p.lever=0;p.vx=p.vz=p.speed=0;Sound.drive({speed:0,throttle:0,boost:0,slip:0,storm:0,on:false});Sound.play.buy();card(q);show('post')}
  const el=id=>document.getElementById(id);
  function card(q){const m=run.mats?run.mats.reduce((a,n)=>a+n,0):0;el('postName').textContent=q?q.n+' outpost':el('postName').textContent;el('postTill').textContent=save.bank;el('postBank').innerHTML='<span class="n">Bank what you carry<span class="d">'+(G.scrap||m?G.scrap+' scrap'+(m?' and '+m+' materials':''):'Nothing on board right now')+'</span></span>';el('postBank').disabled=!(G.scrap||m);el('postEnd').hidden=!G.free;Kit.post()}
  function step(dt){
    if(G.lesson||p.dead)return;
    if((scan-=dt)<0){scan=.5;const i=of(p.x,p.z),r=R();V=null;let bd=900;for(const k of[...SITES_,...r.op]){const d=far(at_(k));if(d<bd){bd=d;V=LIST[k]}}
      if(V)settle(V);camp.visible=!!V;if(V){camp.geometry=postGeo();camp.position.set(V.px,terrain(V.px,V.pz)-.1,V.pz);let b=0,m=1e9;for(let a=0;a<TAU;a+=TAU/12){const d=roadDist(V.px+Math.sin(a)*7,V.pz+Math.cos(a)*7);if(d<m){m=d;b=a}}camp.rotation.y=b}
      if(run.rgAt!==i){const was=run.rgAt;run.rgAt=i;if(was!==undefined&&!done(i)&&Biomes.open(i>>3)&&!run.fight&&!newbie())run.toast={t:3,s:NAMES[i]+', '+pct(i)+'% explored'}}
      for(let k=0;k<N_;k++)if(!done(k)&&whole(k)){finish_(k);break}
      const t=G.free?target():-1;next_=t<0?null:objective(t)}
    if(V){const q=Math.hypot(V.px-p.x,V.pz-p.z),new_=!R().op.includes(V.i);if(Math.random()<dt*7)puff(V.px,camp.position.y+2,V.pz,{life:5,vx:1.5+rr2(.5),vy:7,vz:rr2(.5),s:.8,s1:7,a:.3,c:'#e8f0d8'});if(new_&&q<60)found(V.i);if(q>34)met=null;else{if(q<26&&run.chute!==V.i&&(G.scrap>0||run.mats&&run.mats.some(n=>n>0))){run.chute=V.i;const n=bankIt();Sound.play.buy();fizz(POST);say(n+' scrap banked!',GOOD,true)}if(met!==V.i&&!G.homeward&&!run.fight&&q<24&&p.speed<3)visit({i:V.i,n:V.n})}if(q>90&&run.chute===V.i)run.chute=-1}
  }
  // what a job uncovered is paid out when it is over, not in the middle of it
  function wrap(){for(let k=0;k<N_;k++)if(!done(k)&&whole(k))finish_(k,true)}
  // the nearest place that counts as home: Haven or an outpost
  const shelter=()=>{let b=HAVEN,bd=Math.hypot(HAVEN.x-p.x,HAVEN.z-p.z);for(const q of posts()){const d=Math.hypot(q.x-p.x,q.z-p.z);if(d<bd){bd=d;b=q}}return b},safe=()=>G.homeward&&posts().some(q=>Math.hypot(q.x-p.x,q.z-p.z)<26);
  // where the arrow points: what the mission wants, or in free roam the region you marked
  const goal=()=>G.lesson?null:!G.free?Missions.mark():next_&&{x:next_.x,z:next_.z,c:CLR};
  function text(){if(!G.free||!next_)return null;const t=target();return t<0?null:[NAMES[t],pct(t)+'% explored',CLR]}
  const marks=()=>{const a=[];if(V)a.push([{x:V.px,z:V.pz},POST]);for(const i of R().op)if(!V||V.i!==i){const q=at_(i);if(far(q)<2500)a.push([q,POST])}return a};
  // ---- the map room: tap a region to read about it, and choose where to go ----
  let sel=-1;const km=(x,z)=>{const d=Math.hypot(x,z),a=((Math.atan2(-x,z)/TAU*8+8.5)|0)%8;return(d/1000).toFixed(1)+' km '+['north','north-east','east','south-east','south','south-west','west','north-west'][a]};
  function info(){const i=sel,o=LIST[i],r=R(),ok=Biomes.open(o.l),n=pct(i),tick=(y,t)=>`<li class="${y?'y':''}"><i>${y?'✓':''}</i>${t}</li>`,post=SITES_.includes(i)||r.op.includes(i),has=r.op.includes(i);
    el('mapName').textContent=o.n;el('mapLand').textContent=LANDS[o.l]+', '+km(o.x,o.z)+' of Haven';
    el('mapNote').innerHTML=tick(done(i),n+'% explored')+(post?tick(has,has?'Outpost found':'An outpost is hidden here'):'');
    el('mapPrize').innerHTML=(done(i)?'Prize won: ':'Explore it to win: ')+'<b>'+prize(i)+'</b>'+(ok?'':'<br>Build the travel gear for this land first.');
    el('mapTotal').textContent=share()+'% of the map explored';el('mapGo').hidden=done(i);el('mapGo').textContent=r.t===i?'Marked':'Go here'}
  function room(){const c=el('bigChart');sel=target();if(sel<0)sel=nearest();if(sel<0)sel=0;zoom_(sel<8)}
  let near_=false;function zoom_(on){const c=el('bigChart'),o=LIST[sel];near_=on;c.mid=on?sel<8?HAVEN:o:null;Chart.view(on?sel<8?0:1:2);el('mapZoom').textContent=on?'Whole map':'Zoom in';Chart.draw(c);info()}
  function tapMap(e){const c=el('bigChart'),b=SCR.rect(c),q=Chart.at((SCR.x(e)-b.left)*c.clientWidth/b.width,(SCR.y(e)-b.top)*c.clientHeight/b.height);if(Math.max(Math.abs(q[0]),Math.abs(q[1]))>HALF)return;sel=of(q[0],q[1]);Sound.play.click();Chart.draw(c);info();tighten()}
  function mark(){const r=R();r.t=r.t===sel?-1:sel;store();Sound.play.buy();info();Chart.draw(el('bigChart'))}
  // drawn by the paper map, under its names and dots
  function paint(g,X,Y,zoom,here){const r=R(),t=target(),paths=LIST.map(o=>{const P=new Path2D();outline(o.i).forEach(([x,z],j)=>j?P.lineTo(X(x),Y(z)):P.moveTo(X(x),Y(z)));P.closePath();return P});
    LIST.forEach((o,i)=>{g.fillStyle=done(i)?'rgba(110,165,80,.34)':'rgba(58,34,26,'+(.38-.28*progress(i)).toFixed(2)+')';g.fill(paths[i]);g.lineWidth=1;g.strokeStyle='rgba(60,32,22,.55)';g.stroke(paths[i])});if(here&&sel>=0){g.lineWidth=3;g.strokeStyle='#c2452d';g.stroke(paths[sel])}
    return()=>LIST.forEach((o,i)=>{const x=X(o.x),y=Y(o.z),q=PRIZE[i],s=zoom>1?5:7;if(i===t){g.lineWidth=2.4;g.strokeStyle='#c2452d';g.beginPath();g.arc(x,y,s+4.5,0,7);g.stroke()}g.lineWidth=1.5;g.strokeStyle='#2b1a17';g.beginPath();
      if(done(i)){g.fillStyle='#7fae58';g.arc(x,y,s*.8,0,7);g.fill();g.stroke();g.strokeStyle='#fff3d6';g.beginPath();g.moveTo(x-s*.4,y);g.lineTo(x-s*.1,y+s*.35);g.lineTo(x+s*.45,y-s*.35);g.stroke();return}
      if(q.t==='paint'){g.fillStyle=PAINT[q.id][0];g.moveTo(x,y-s*1.25);g.quadraticCurveTo(x+s*1.5,y+s*.9,x,y+s);g.quadraticCurveTo(x-s*1.5,y+s*.9,x,y-s*1.25)}else if(q.t==='deco'){g.fillStyle='#ffd84a';for(let j=0;j<10;j++){const a=j*Math.PI/5,e=j%2?s*.5:s*1.2;j?g.lineTo(x+Math.sin(a)*e,y-Math.cos(a)*e):g.moveTo(x,y-e)}g.closePath()}else if(q.t==='plan'){g.fillStyle='#8fd0ff';g.rect(x-s,y-s*.75,s*2,s*1.5)}else{g.fillStyle='#ff9a3c';g.arc(x,y,s*.85,0,7)}g.fill();g.stroke()})}
  // where a free drive can start
  function outs(){const l=posts();if(!l.length)return startRun(true);el('outRows').innerHTML=[{i:-1,n:'Haven',d:'The main gate'},...l.map(q=>({i:q.i,n:q.n+' outpost',d:LANDS[q.l]+', '+km(q.x,q.z)}))].map(q=>`<button class="up" data-o="${q.i}"><span class="n">${q.n}<span class="d">${q.d}</span></span><span class="c">Drive</span></button>`).join('');show('outs')}
  function from(i){const o=LIST[i];if(!o)return null;const w=roadAt(o.v,o.k,o.pt-26,0);return{x:w[0],z:w[1],h:Math.atan2(o.px-w[0],o.pz-w[1]),i}}
  const has_=id=>R().p.includes(id),count=()=>({d:R().d.length});
  return{zoom:()=>{zoom_(!near_);tighten()},LIST,NAMES,PRIZE,CELLS,SITES:SITES_,of,outline,R,done,litAt,litPlace,calm,target,objective,settle,begin,wrap,clear,step,goal,text,marks,shelter,safe,posts,room,tapMap,mark,paint,outs,from,bankIt,card,prize,whereIs,has:has_,count,share,pct,progress,finish:finish_,near:()=>met};
})();
