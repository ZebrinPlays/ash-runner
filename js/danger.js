// How dangerous the land is, and how well it pays. Each of the five lands has its own level; going deeper into one adds a little.
const LANDS=['The Open Waste','The Salt Pan','The Canyons','The Cinders','The Deadlands'];
const fromHome=(x,z)=>Math.hypot(x-HAVEN.x,z-HAVEN.z);
const regionName=(x,z)=>LANDS[landAt(x,z)];
// 1 at home, 9 and more in the far Deadlands, plus a touch as the days go by
const LEVEL=[[1,1.3,0,2450],[3,1,2450,7500],[4.3,1.1,2450,7500],[5.9,1.3,2450,7500],[8,1.7,10000,7000]];
const danger=(x,z)=>{const l=LEVEL[landAt(x,z)];return l[0]+l[1]*clamp((fromHome(x,z)-l[2])/l[3],0,1)+Math.min(.6,(save.day-1)*.06)};
// how much richer everything is at the current danger
const loot=()=>1+.12*(G.L-1);
// what the car you drive is built for, on the same scale
const reach=()=>typeof Rides!=='undefined'&&Rides.reach?Rides.reach():5.5;
// beyond that, everything that hits it does more and more harm
const strain=()=>{const o=G.lesson?0:G.L-reach();return o>0?1+.8*Math.pow(o,1.2):1};
// every rules step: keep G.L up to date
function stepZone(){
  G.L=danger(p.x,p.z);if(G.lesson||p.dead)return;
  if(!run.far&&G.L>reach()&&Biomes.open(landAt(p.x,p.z))){run.far=1;say('This car will not last out here. Turn back.',WARN,true)}
}
// ---- the lands as a journey: each one harms you until you have built the gear for it, out of what the land before it gives up ----
const Biomes=(()=>{
  const ORE=['Copper wire','Salt crystal','Red iron','Black glass','Old core'],SHORT=['copper','salt','iron','glass','cores'],WORTH=[8,16,24,36,60],COL=['#ffa35a','#d8f4f6','#ff6a48','#a98aff','#b4ff7a'];
  const GEAR=[
    {id:'cooler',land:1,n:'Cooling rig',d:'Keeps the engine alive in the heat of the Salt Pan',need:{0:15},cash:250},
    {id:'skirts',land:2,n:'Rock skirts',d:'Keeps the razor stone of the Canyons off your car',need:{0:8,1:18},cash:600},
    {id:'plates',land:3,n:'Heat plates',d:'Stops the burning ground of the Cinders',need:{1:12,2:22},cash:1200},
    {id:'filter',land:4,n:'Air filter',d:'Makes the air of the Deadlands safe to breathe',need:{2:16,3:26},cash:2200}];
  // how long each piece takes to build, in hours. While the game is being tested everything takes TEST seconds; set TEST to 0 for the real times
  const HOURS=[.5,2,4,8],TEST=10,time=h=>TEST||h*3600,secs=i=>time(HOURS[i]);
  const HARM=[null,['The heat is boiling your engine! Turn back.','Cooked in the Salt Pan'],['Razor stone is tearing the car up! Turn back.','Shredded in the Canyons'],['The ground is burning the car! Turn back.','Burned up in the Cinders'],['The air is poison! Turn back.','Choked in the Deadlands']];
  const FIRST=['','The Salt Pan. White, flat and very hot.','The Canyons. No way through but the roads.','The Cinders. Burnt ground, angry people.','The Deadlands. Nobody comes back from here. You might.'];
  const LAST=55;// seconds a full health bar lasts in a land you have no gear for
  // saves from before the lands existed get gear for about how far they had been
  function ready(){if(!Array.isArray(save.gear)){save.gear=[];for(let i=0;i<Math.min(2,(save.zone||0)-1);i++)save.gear.push(GEAR[i].id)}if(!Array.isArray(save.mats)||save.mats.length<5)save.mats=[0,0,0,0,0];if(!Array.isArray(save.lands))save.lands=[0];const b=save.build;if(b&&Date.now()>=b.end){if(!GEAR.some(q=>q.id===b.id))Craft.done(b.id);else if(!save.gear.includes(b.id))save.gear.push(b.id);save.build=null;store()}}
  const left=()=>{const n=save.build?Math.max(0,Math.ceil((save.build.end-Date.now())/1000)):0,h=n/3600|0;return h?h+'h '+(n/60%60|0)+'m':(n/60|0)+':'+('0'+n%60).slice(-2)};
  const gear=l=>{const q=GEAR.find(q=>q.land===l);return!q||(ready(),save.gear.includes(q.id))},open=l=>{for(let i=1;i<=l;i++)if(!gear(i))return false;return true},top=()=>{let t=0;while(t<4&&gear(t+1))t++;return t};
  const next=()=>{const t=top();return GEAR[t]||null};
  const can=q=>save.bank>=q.cash&&Object.entries(q.need).every(([k,n])=>save.mats[k]>=n);
  // ---- driving ----
  let found=null,look=0,pass=null,gt=0,key='';
  function begin(){ready();run.mats=[0,0,0,0,0];run.harm=0;run.told=-99;pass=null;gt=0;key='';found=null;for(let i=1;i<5;i++)TINT.w[i]=0}
  function gain(l,n){if(G.lesson||!run.mats||!n)return;run.mats[l]+=n;if(!newbie())run.toast={t:2.6,s:'+'+n+' '+ORE[l]+'  ('+(save.mats[l]+run.mats[l])+')'};Sound.play.scrap()}
  const skin=l=>skinOf('m'+l,COL[l],gemArt),got=l=>{gain(l,1);for(let i=0;i<7;i++)puff(p.x+rr2(1),p.y+1.4,p.z+rr2(1),{life:.5,vx:p.vx*.8+rr2(5),vy:2+Math.random()*4,vz:p.vz*.8+rr2(5),s:.22,s1:.05,a:1,add:.8,c:COL[l],k:1.6})};
  // materials on the ground: a glow and a badge over the nearest few, and they come to you when you pass
  const signs=Array.from({length:6},()=>{const m=new T.Group();glowOn(m);m.visible=false;scene.add(m);return m});let lying=[];
  function sign(){for(let i=0;i<signs.length;i++){const m=signs[i],o=lying[i];m.visible=!!o&&o.alive&&!G.lesson;if(!m.visible)continue;const d=Math.hypot(o.x-p.x,o.z-p.z);wear(m,skin(+o.type[3]));m.position.set(o.x,o.y+1.1+Math.sin(G.t*2.6+i)*.25,o.z);if(d<16&&!p.dead&&run.mats&&drop(o.x,o.z,'m'+o.type[3])){breakItem(o);m.visible=false}}}
  function take(it){const l=+it.type[3];gain(l,1);for(let i=0;i<9;i++)puff(it.x+rr2(.6),it.y+.8,it.z+rr2(.6),{life:.6,vx:p.vx*.7+rr2(6),vy:2+Math.random()*6,vz:p.vz*.7+rr2(6),s:.25,s1:.05,a:1,add:.8,c:COL[l],k:1.6})}
  function step(dt){
    if(G.lesson)return;const l=run.land=landAt(p.x,p.z),e=EDGE;for(let i=1;i<5;i++){const w=i===l?smooth(0,160,e):0;TINT.w[i]+=clamp(w-TINT.w[i],-dt*.5,dt*.5)}
    if(!save.lands.includes(l)&&e>60){save.lands.push(l);store();if(open(l))say(FIRST[l],CYAN)}
    if(!gear(l)&&!p.dead){run.harm+=dt;if(G.t-run.told>(run.told<0?0:13)){run.told=G.t;Sound.play.alarm();say(HARM[l][0],WARN,true)}
      if(run.harm>3){p.hull-=p.maxHull/LAST*dt;Hits.drain();if(Math.random()<dt*14)puff(p.x+rr2(1),p.y+1.2,p.z+rr2(1),{life:1,vx:p.vx*.6,vz:p.vz*.6,vy:3,s:.5,s1:2.4,a:.35,c:['','#f4f0e6','#b8633a','#ff7a2a','#9fb04a'][l]});if(p.hull<=0){p.hull=0;die(HARM[l][1])}}}
    else run.harm=Math.max(0,run.harm-dt);
    // the nearest thing worth picking up, for the compass and a glint in the air
    if((look-=dt)<0){look=.3;found=null;lying=[];let bd=230;for(const t of tiles.values()){if(Math.abs(t.i*S-p.x)>440||Math.abs(t.j*S-p.z)>440)continue;for(let i=0;i<5;i++)for(const o of t.by['ore'+i]||NONE)if(o.alive){const d=Math.hypot(o.x-p.x,o.z-p.z);if(d<bd){bd=d;found=o}if(d<170){o.pd=d;lying.push(o)}if(d<150&&Math.random()<.5)puff(o.x+rr2(.8),o.y+.6+Math.random(),o.z+rr2(.8),{life:.9,vy:1.6,s:.14,s1:.02,a:1,add:1,c:COL[i],k:2})}}
      lying.sort((a,b)=>a.pd-b.pd);lying.length=Math.min(lying.length,6);
      if(found&&!focus()&&!save.tipOre&&bd<130&&!G.radio&&!queue.length){save.tipOre=1;store();say('See that shine? Drive over it. We can use it.')}}
    sign();
    if(run.toast&&(run.toast.t-=dt)>0&&!G.hint)G.hint=run.toast.s;
  }
  // when the target is in another land, point at the pass that leads there
  function guide(dt){
    const q=G.goal;if(!q||G.lesson)return;const a=landAt(p.x,p.z),b=landAt(q.x,q.z);if(a===b){pass=null;return}
    const k=a+','+b+','+(q.x/200|0)+','+(q.z/200|0);if((gt-=dt)<0||k!==key){gt=.5;key=k;let bd=1e9,was=pass;pass=null;const d2=(x,z,u,v)=>Math.hypot(x-u,z-v);
      const via=a+b===4&&a*b===0?[1,2,3].filter(open):null,mids=via&&!via.length?[1,2,3]:via;
      for(const o of PASSES){let c;if(mids){const m=o.a===a?o.b:o.b===a?o.a:-1;if(!mids.includes(m))continue;c=d2(o.x,o.z,p.x,p.z)+d2(o.x,o.z,q.x,q.z)}else{if(!(o.a===a&&o.b===b||o.a===b&&o.b===a))continue;c=d2(o.x,o.z,p.x,p.z)+d2(o.x,o.z,q.x,q.z)}if(o===was)c-=140;if(c<bd){bd=c;pass=o}}}
    if(pass)G.goal={x:pass.x,z:pass.z,c:q.c,pass:true}}
  // home again: everything is kept, or half of it after a wreck. Rows for the result card
  function home(ok){if(!run.mats)return'';ready();let h='';run.mats.forEach((n,i)=>{const k=ok?n:n>>1;if(k){save.mats[i]+=k;h+=`<div><span>${ORE[i]}</span><b>+${k}</b></div>`}});run.mats=null;return h}
  // ---- the workshop: gear in the garage ----
  const bill=q=>Object.entries(q.need).map(([k,n])=>`<span style="white-space:nowrap${save.mats[k]<n?';color:#a8321c':''}">${Math.min(save.mats[k],n)}/${n} ${SHORT[k]}</span>`).join(', ');
  const spare=()=>{const n=next(),keep=[0,0,0,0,0];for(const q of GEAR)if(!gear(q.land))for(const k in q.need)if(!(save.build&&save.build.id===q.id))keep[k]+=q.need[k];Craft.keeps(keep);return save.mats.map((m,i)=>Math.max(0,m-keep[i]))};
  function html(){ready();const t=next(),sp=spare(),worth=sp.reduce((a,n,i)=>a+n*WORTH[i],0);return GEAR.map((q,i)=>{const own=gear(q.land),mk=!own&&save.build&&save.build.id===q.id,lock=!own&&!mk&&q!==t;if(mk)return`<button class="up" data-g="${i}" disabled><span class="n">${q.n}<span class="d">Being built. You can drive in the meantime</span></span><span class="c" id="buildT">${left()}</span></button>`;return`<button class="up" data-g="${i}" ${own||lock?'disabled':''} ${!own&&(save.build||!can(q))?'data-poor':''}><span class="n">${q.n}<span class="d">${own?'Fitted. '+LANDS[q.land]+' '+(q.land===1?'is':'are')+' open to you':lock?'Build the '+GEAR[i-1].n.toLowerCase()+' first':(save.build?'The workshop is busy. ':q.d+'. ')+bill(q)}</span></span><span class="c">${own?'Done':q.cash}</span></button>`}).join('')+`<button class="up" data-g="sell" ${worth?'':'disabled'}><span class="n">Sell spares<span class="d">${worth?sp.map((n,i)=>n?n+' '+SHORT[i]:'').filter(Boolean).join(', ')+' you have no use for':'What you need for gear and blueprints is always kept'}</span></span><span class="c">${worth?'+'+worth:'None'}</span></button>`}
  function buy(k){ready();if(k==='sell'){const sp=spare();sp.forEach((n,i)=>{save.mats[i]-=n;save.bank+=n*WORTH[i]});store();return true}const q=GEAR[k];if(!q||save.build||q!==next()||!can(q))return false;save.bank-=q.cash;for(const m in q.need)save.mats[m]-=q.need[m];save.build={id:q.id,end:Date.now()+secs(k)*1000};store();return true}
  return{begin,step,guide,take,skin,got,hide(){lying=[];for(const m of signs)m.visible=false},gain,home,html,buy,open,top,next,can:()=>{ready();const q=next();return!!q&&!save.build&&can(q)},left,get building(){return!!save.build},LANDS,COL,ORE,get found(){return found},ready,time,GEAR};
})();
