// Blueprints: eight things that cannot be bought. Find every piece of a plan, bring home what the lands give up, and let the garage build it.
const Craft=(()=>{
  // at: the land each piece is hidden in. need: amounts by land (copper, salt, iron, glass, cores). h: hours to build, for the finished game
  const LIST=[
    {id:'goat',ride:1,n:'Billy Goat',at:[0,1,2],need:{0:30,1:30,2:30},cash:5000,h:6},
    {id:'moth',ride:1,n:'Moth',at:[1,2,3],need:{1:25,2:35,3:40},cash:10000,h:8},
    {id:'phoenix',ride:1,n:'Phoenix',at:[0,1,2,3,4],need:{2:40,3:50,4:40},cash:22000,h:72},
    {id:'mend',n:'Mending foam',d:'Slowly repairs the car when nobody has hit you for a while',at:[0],need:{0:18},cash:400,h:.5},
    {id:'rack',n:'Supply rack',d:'Room for a second spare tyre and two more repair kits',at:[0],need:{0:14},cash:350,h:.5},
    {id:'flat',n:'Solid tyres',d:'Your tyres never wear out or burst',at:[1],need:{0:12,1:18},cash:900,h:1},
    {id:'spike',n:'Ram spikes',d:'Ramming does half as much damage again',at:[2],need:{1:10,2:20},cash:1600,h:2},
    {id:'lens',n:'Spotting glass',d:'The compass shows hidden keepsakes, and patrols from far away',at:[3],need:{2:12,3:22},cash:2800,h:4},
    {id:'over',n:'Core charger',d:'Missiles reload much faster',at:[4],need:{3:16,4:16},cash:4500,h:6}];
  // what turns up first in each land: its part, then the easier vehicles
  const ORDER=['mend','rack','flat','spike','lens','over','goat','moth','phoenix'],SHORT=['copper','salt','iron','glass','cores'];
  const byId=id=>LIST.find(q=>q.id===id),the=l=>LANDS[l].replace('The ','the ');
  // got: pieces found, as id:land. own: parts built. m: leaders beaten since the last piece
  function D(){let d=save.bp;if(!d||!Array.isArray(d.got)||!Array.isArray(d.own)){d=save.bp={got:[],own:[],m:0};
      // whoever took strongholds before blueprints existed is paid now
      for(const n of save.forts||[]){const q=FORTS.find(q=>q.n===n),o=q&&next(landAt(q.x,q.z));if(o)d.got.push(o)}}return d}
  const next=l=>{const d=save.bp;for(const id of ORDER)if(byId(id).at.includes(l)&&!d.got.includes(id+':'+l))return id+':'+l;return null};
  const pieces=q=>q.at.filter(l=>D().got.includes(q.id+':'+l)).length,whole=q=>pieces(q)===q.at.length;
  const own=q=>q.ride?Rides.owns(q.id):D().own.includes(q.id),has=id=>!!save.bp&&save.bp.own.includes(id);
  const can=q=>save.bank>=q.cash&&Object.entries(q.need).every(([k,n])=>save.mats[k]>=n);
  // ---- finding ----
  function find(l){const d=D(),o=next(l);if(!o||G.lesson)return false;d.got.push(o);d.m=0;const q=byId(o.split(':')[0]),n=pieces(q),all=n===q.at.length;
    (run.finds=run.finds||[]).push(q.n+' blueprint'+(q.at.length>1?' '+n+' of '+q.at.length:''));Sound.play.win();buzz(60);
    for(let i=0;i<20;i++)puff(p.x+Math.sin(p.h)*5+rr2(2),p.y+2,p.z+Math.cos(p.h)*5+rr2(2),{life:1,vx:p.vx+rr2(6),vy:3+Math.random()*5,vz:p.vz+rr2(6),s:.25,s1:.05,a:1,add:1,c:'#8fd0ff',k:2});
    say(q.at.length>1?'Blueprint piece: '+q.n+', '+n+' of '+q.at.length+'.'+(all?' We can build it!':''):'Blueprint found: '+q.n+'. We can build it at home.','#8fd0ff',true);store();return true}
  // the leader of a patrol carries one now and then, and more surely the longer it has been
  function leader(x,z){const d=D();if(!next(landAt(x,z)))return;if(Math.random()<.2+.16*d.m)find(landAt(x,z));else{d.m++;store()}}
  // ---- building ----
  function done(id){const q=byId(id);if(!q)return;if(q.ride){if(!Rides.owns(id))save.rides.push(id)}else if(!D().own.includes(id))D().own.push(id)}
  const waiting=q=>!!save.build&&save.build.id===q.id;
  // what must not be sold: everything for plans you hold a piece of
  function keeps(a){for(const q of LIST)if(!own(q)&&!waiting(q)&&pieces(q))for(const k in q.need)a[k]+=q.need[k];return a}
  const bill=q=>Object.entries(q.need).map(([k,n])=>`<span style="white-space:nowrap${save.mats[k]<n?';color:#a8321c':''}">${Math.min(save.mats[k],n)}/${n} ${SHORT[k]}</span>`).join(', ');
  const where=q=>{const l=q.at.filter(l=>!D().got.includes(q.id+':'+l)).map(the);return l.length>1?l.slice(0,-1).join(', ')+' and '+l[l.length-1]:l[0]};
  let sel=null;
  function html(){Biomes.ready();D();return LIST.map(q=>{const o=own(q),w=whole(q),n=pieces(q),mk=waiting(q),s=q.ride&&sel===q.id,r=q.ride&&Rides.LIST.find(r=>r.id===q.id),out=o&&q.ride&&save.ride===q.id;
      const note=o?(q.ride?(out?'You are driving it':'Parked outside'):'Fitted. '+q.d):mk?'Being built. You can drive in the meantime':w?(q.ride?'':q.d+'. ')+bill(q):(q.ride?'':q.d+'. ')+(q.at.length>1?'Missing from '+where(q):'Plan hidden in '+where(q));
      const c=o?(q.ride?(out?'In use':s?'Drive':'Yours'):'Done'):mk?Biomes.left():w?(s?'Build '+q.cash:q.cash):q.at.length>1?n+' of '+q.at.length:'Not found';
      return`<button class="up bp${s?' sel':''}${o||w||mk?'':' lost'}" data-b="${q.id}" ${!q.ride&&(o||mk)?'disabled':''} ${w&&!o&&!mk&&(save.build||!can(q))?'data-poor':''}><span class="n">${q.n}<span class="d">${note}</span>${s?`<span class="t">${r.trick}</span>`:''}</span><span class="c"${mk?' id="buildT"':''}>${c}</span></button>`}).join('')+'<p class="cap">Strongholds always hold a piece. Patrol leaders sometimes carry one, and so do people who trust you.</p>'}
  // a tap on a row. Vehicles are shown first and built on the second tap. false: not possible
  function tap(id){const q=byId(id);if(!q)return false;Biomes.ready();if(q.ride&&sel!==id){sel=id;Rides.preview(id);return'look'}
    if(own(q))return q.ride&&save.ride!==id?Rides.select(id):false;if(save.build||!whole(q)||!can(q))return false;
    save.bank-=q.cash;for(const k in q.need)save.mats[k]-=q.need[k];save.build={id,end:Date.now()+Biomes.time(q.h)*1000};store();return true}
  const leave=()=>{sel=null;Rides.leave()};
  const ready=()=>{Biomes.ready();return!save.build&&LIST.some(q=>!own(q)&&whole(q)&&can(q))};
  // ---- on the road ----
  let was=0,calm=0,look=0;
  function begin(){D();was=p.hull;calm=0;look=1}
  function step(dt){if(G.lesson||p.dead)return;
    if(p.hull<was-.01)calm=0;else calm+=dt;if(has('mend')&&calm>8&&p.hull<p.maxHull){p.hull=Math.min(p.maxHull,p.hull+p.maxHull/110*dt);if(Math.random()<dt*3)puff(p.x+rr2(1.2),p.y+1.4,p.z+rr2(1.2),{life:.7,vx:p.vx,vz:p.vz,vy:1.5,s:.14,s1:.02,a:1,add:1,c:'#9fe08a',k:2})}was=p.hull;
    if((look-=dt)<0){look=1;const b=save.build;if(b&&Date.now()>=b.end){const q=byId(b.id)||Biomes.GEAR.find(g=>g.id===b.id);Biomes.ready();if(q)say(q.n+' is finished. It is waiting at home.','#8fd0ff')}}}
  const count=()=>D().got.length;
  return{LIST,D,has,find,leader,next,begin,step,html,tap,leave,done,keeps,ready,pieces,count,total:LIST.reduce((a,q)=>a+q.at.length,0),note:id=>{const q=byId(id);return waiting(q)?'Building':whole(q)?'Build it':pieces(q)+' of '+q.at.length}};
})();
