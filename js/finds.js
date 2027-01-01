// Reasons to wander: 40 hidden keepsakes, 25 views worth a photo, and 15 people who live out there and have work for you.
// Where they all are is fixed, the same in every game. The exact spot is only worked out once the ground around it has been built.
const Finds=(()=>{
  const SETS=[
    {n:'Old hubcaps',one:'Hubcap',perk:'+15 health',l:['Chrome star','Dented moon','Taxi yellow','Police issue','Wedding car','Ice cream van','Race winner','The first one Haven made']},
    {n:'Salt bottles',one:'Bottle',perk:'2 more missiles',l:['Blue medicine','Green soda','Perfume','Ship in a bottle','Message, unread','Hot sauce','Holy water','The last cold beer']},
    {n:'Canyon masks',one:'Mask',perk:'Boost lasts 10% longer',l:['Laughing mask','Crying mask','Bird mask','Goat mask','Welder mask','Clown mask','Sun mask','Mask with no face']},
    {n:'Burnt toys',one:'Toy',perk:'Guns hit 10% harder',l:['One-eyed bear','Tin robot','Melted soldier','Wooden horse','Race car','Music box','Rag doll','Kite with no string']},
    {n:'Lost records',one:'Record',perk:'Bank 10% more scrap',l:['Road songs','Rain sounds','Learn to swim','Wedding waltz','The Ash Runners, live','Night radio','Whale music','A voice saying come home']}];
  const PEOPLE=[['Ines','haul'],['Old Tobias','ore'],['Marigold','bounty'],['Cutter','haul'],['Sister Brine','ore'],['Pepper','race'],['Mister Low','bounty'],['Juniper','haul'],['The Twins','ore'],['Ember','bounty'],['Solder','haul'],['Aunt Cinder','ore'],['Nobody','haul'],['Grey Wanda','bounty'],['The Lamplighter','ore']];
  const COAT=['#3f7f8a','#8a5a9a','#a8423a','#6a8a3a','#c9a24a'],LINE=[
    {haul:'My truck is dead and my customers are not patient. Will you carry a load for me?',ore:'I can build anything, if somebody brings me the parts.',bounty:'Somebody out there took what was mine. I want their car in pieces.',race:'You drive like you have somewhere to be. Show me.'},
    {haul:'You again. Good. Everybody else drops things.',ore:'That last lot was perfect. I need a little more.',bounty:'Word is out that you get things done. There is another one.',race:'Nobody has beaten my gates twice.'},
    {haul:'I tell people you are family. Do not make me a liar.',ore:'Almost finished. One more bag and I can show you.',bounty:'One left. The worst one.',race:'Last time. I moved the gates closer together.'},
    {haul:'Anything for you. And there is always a load.',ore:'My door is open. So is my parts bin.',bounty:'It is quiet here now. Mostly.',race:'Any time, friend.'}];
  const PINK='#ff9ad0',WHITE='#fff6e0',near_=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  // ---- what the save holds: k found keepsakes, p photos, f jobs done for each person, s seen, h keepsakes someone told you about ----
  function D(){let d=save.fd;if(!d||!Array.isArray(d.k))d=save.fd={k:[],p:[],f:[],s:[],h:[]};return d}
  // ---- where everything is ----
  const THINGS=[],VIEWS=[],FOLK=[];
  {const named=new Set(),r=seeded(5150),L=[[],[],[],[],[]];for(const q of PLACES)if(q.id!=='fort'){const d=Math.hypot(q.x,q.z),l=landAt(q.x,q.z);if(EDGE>q.r*1.7+110&&d<(l===4?14800:l?6400:9e9)&&Math.max(Math.abs(q.x),Math.abs(q.z))<HALF-700)L[l].push(q)}
    for(let l=0;l<5;l++){const a=L[l];for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}
      // the first person and the first keepsake are close to home, so nobody has to be told they exist
      const take=near=>{let i=0;if(near){let b=1e9;a.forEach((q,k)=>{const d=Math.hypot(q.x,q.z);if(d<b&&!named.has(q.name)){b=d;i=k}})}else i=Math.max(0,a.findIndex(q=>!named.has(q.name)));const q=a.splice(i,1)[0];named.add(q.name);return q};
      for(let i=0;i<3;i++){const q=take(i===0),[n,job]=PEOPLE[l*3+i];FOLK.push({kind:'f',i:l*3+i,l,n,job,q,x:q.x,z:q.z,seed:r()*1e9|0})}
      for(let i=0;i<8;i++){const q=take(i===0);THINGS.push({kind:'k',i:l*8+i,l,n:SETS[l].l[i],q,x:q.x,z:q.z,seed:r()*1e9|0})}
      for(let i=0;i<5;i++){const q=take(false);VIEWS.push({kind:'p',i:l*5+i,l,q,x:q.x,z:q.z,seed:r()*1e9|0})}}}
  const ALL=[...THINGS,...VIEWS,...FOLK];
  const built=(x,z)=>{const t=tiles.get(tk(Math.round(x/S),Math.round(z/S)));return!!t&&t.done};
  // the exact spot, once the ground is there. Until then it is "at the place"
  function settle(o){
    if(o.ok)return true;const q=o.q,r=seeded(o.seed);let best=null;
    for(let n=0;n<90;n++){const a=r()*TAU;let x,z;
      if(o.kind==='f'){const v=n%2===0,k=Math.round((v?q.x:q.z)/S),t=(v?q.z:q.x)+(r()*2-1)*q.r*1.3,w=roadAt(v,k,t,n%4<2?9.5:-9.5);x=w[0];z=w[1]}
      else{const d=q.r*(o.kind==='p'?1.1+r()*.45:.35+r()*.95);x=q.x+Math.sin(a)*d;z=q.z+Math.cos(a)*d}
      if(!built(x,z))return false;if(slope(x,z)>.32||!free(x,z,o.kind==='k'?2.6:5))continue;const e=roadDist(x,z);if(o.kind!=='f'&&e<(o.kind==='p'?8:13))continue;
      if(o.kind==='p'){// a view needs a clear line to what it looks at
        let bad=false;for(let i=1;i<5;i++)if(terrain(lerp(x,q.x,i*.15),lerp(z,q.z,i*.15))>terrain(x,z)+5)bad=true;if(bad)continue}
      best=[x,z];break}
    if(!best)best=[q.x+q.r*1.2,q.z];o.x=best[0];o.z=best[1];o.y=terrain(o.x,o.z);o.h=Math.atan2(q.x-o.x,q.z-o.z);o.ok=true;return true}
  // ---- what they look like ----
  const TAU2=Math.PI/2,SHAPE_=[
    ()=>build([[C(.75,.75,.14,18),'#c9c4b8',0,0,0,TAU2],[C(.5,.56,.2,18),'#8f8a80',0,0,0,TAU2],[C(.2,.24,.28,10),'#d8a03a',0,0,0,TAU2],...Array.from({length:6},(_,i)=>[B(.12,.52,.2),'#5a564f',Math.sin(i*1.047)*.4,Math.cos(i*1.047)*.4,0,0,0,-i*1.047])],.03),
    ()=>build([[C(.34,.36,1,10),'#4fa9b8',0,-.1],[C(.13,.34,.34,10),'#4fa9b8',0,.56],[C(.13,.13,.34,8),'#7fd0d8',0,.85],[C(.15,.15,.18,8),'#8a5a34',0,1.06],[C(.365,.365,.42,10),'#f0dfb6',0,-.1]],.03),
    ()=>build([[new T.SphereGeometry(.68,10,8,0,Math.PI),'#c2452d',0,0,0,0,0,0],[B(.3,.13,.16),'#1d1614',-.25,.16,.58],[B(.3,.13,.16),'#1d1614',.25,.16,.58],[B(.16,.4,.3),'#f0dfb6',0,-.06,.66],[B(.44,.1,.16),'#1d1614',0,-.36,.54],[new T.ConeGeometry(.14,.6,6),'#e0a03a',-.5,.66,.12,0,0,.4],[new T.ConeGeometry(.14,.6,6),'#e0a03a',.5,.66,.12,0,0,-.4]],.03),
    ()=>build([[new T.IcosahedronGeometry(.48,1),'#7a5234',0,-.25],[new T.IcosahedronGeometry(.36,1),'#8a5f3c',0,.45],[new T.IcosahedronGeometry(.14,0),'#7a5234',-.28,.74],[new T.IcosahedronGeometry(.14,0),'#7a5234',.28,.74],[new T.IcosahedronGeometry(.16,0),'#c9a070',0,.38,.3],[new T.IcosahedronGeometry(.07,0),'#16100e',-.13,.54,.32],[B(.16,.05,.04),'#16100e',.14,.54,.33,0,0,.7],[B(.16,.05,.04),'#16100e',.14,.54,.33,0,0,-.7],[C(.14,.16,.5,7),'#8a5f3c',-.5,-.15,.05,0,0,.8],[C(.14,.16,.5,7),'#8a5f3c',.5,-.15,.05,0,0,-.8]],.05),
    ()=>build([[C(.82,.82,.07,24),'#17131a',0,0,0,TAU2],[C(.6,.6,.085,24),'#2a2430',0,0,0,TAU2],[C(.3,.3,.1,18),'#d8842c',0,0,0,TAU2],[C(.05,.05,.13,8),'#f0dfb6',0,0,0,TAU2]],.02)];
  const mesh=()=>{const m=new T.Mesh(new T.BufferGeometry(),MAT);m.castShadow=true;m.visible=false;scene.add(m);return m};
  const thing=mesh(),view=mesh(),folk=mesh(),camp=mesh(),pole=beam(PINK),flare=beam(WHITE);pole.visible=flare.visible=false;
  // an old camera on three legs, and a painted board
  const camGeo=()=>shapeOf('fdCam',()=>build([[C(.05,.05,1.9,5),'#5a4030',-.42,.9,.24,-.25,0,-.42],[C(.05,.05,1.9,5),'#5a4030',.42,.9,.24,-.25,0,.42],[C(.05,.05,1.9,5),'#5a4030',0,.9,-.44,.45],[B(.72,.56,.6),'#3a2c26',0,2,0],[C(.2,.24,.36,12),'#8f8a80',0,2,.45,TAU2],[C(.15,.15,.05,12),'#9fe3f0',0,2,.64,TAU2],[B(.2,.16,.2),'#c2452d',-.2,2.36],[C(.09,.1,2.2,6),'#5a4030',2.3,1.1],[B(1.7,1,.1),'#ff9ad0',2.3,2.3,.1],[B(1.9,.12,.12),'#5a4030',2.3,2.84,.1],[B(.8,.5,.06),'#fff3d6',2.3,2.3,.18],[C(.15,.15,.08,10),'#2b1a17',2.3,2.3,.22,TAU2]],.03));
  // somebody waving, in their own coat, and the camp they live in
  const manGeo=i=>shapeOf('fdMan'+i,()=>{const c=COAT[i%5];return build([[B(.26,.8,.28),'#2b221d',-.17,.4],[B(.26,.8,.28),'#2b221d',.17,.4],[B(.78,.95,.46),c,0,1.18],[C(.3,.5,.5,8),c,0,.78],[new T.IcosahedronGeometry(.25,1),['#c98f6a','#8a5a3c','#e0b08a'][i%3],0,1.9],...(i%2?[[C(.46,.5,.07,12),'#6a4a30',0,2.07],[C(.24,.27,.26,10),'#6a4a30',0,2.2]]:[[new T.IcosahedronGeometry(.29,1),'#3a2c26',0,1.99,-.07],[B(.5,.12,.2),'#3fb6c8',0,1.97,.17]]),[B(.18,.85,.2),c,-.52,1.95,0,0,0,.35],[new T.IcosahedronGeometry(.11,0),'#c98f6a',-.68,2.42],[B(.18,.75,.2),c,.5,1.2,0,0,0,.2]])});
  const campGeo=i=>shapeOf('fdCamp'+i%5,()=>build([[C(.07,.08,2.9,5),'#5a4030',-2.2,1.4,-2],[C(.07,.08,2.9,5),'#5a4030',2.2,1.4,-2],[C(.07,.08,2,5),'#5a4030',-2.2,1,-5],[C(.07,.08,2,5),'#5a4030',2.2,1,-5],[B(5,.1,3.7),COAT[i%5],0,2.48,-3.5,-.28],[B(5.02,.11,.5),'#f0dfb6',0,2.62,-3,-.28],[B(1.1,.9,1.1),'#8a6238',-1.4,.45,-3.6,0,.2],[B(.9,.7,.9),'#6d5130',-1.3,1.25,-3.6,0,.5],[C(.42,.42,1.1,10),'#b0482c',1.5,.55,-3.7],[B(1.9,.3,.8),'#7a6a5a',.3,.35,-4.4],[C(.45,.5,.2,9),'#3a302b',2.6,.1,-.4],[new T.ConeGeometry(.26,.6,6),'#ffb04a',2.6,.45,-.4],[C(.05,.06,5,5),'#5a4030',-2.9,2.5,-2],[B(.06,.9,1.5),'#fff6e0',-2.9,4.5,-1.2]],.05));
  // ---- driving ----
  let scan=0,T_=null,V_=null,F_=null,ping=0,met=null,cool=0;
  const tip=(k,t,c)=>{const d=D();d.t=d.t||{};if(d.t[k]||G.radio||queue.length)return;d.t[k]=1;store();say(t,c)};
  function clear(){T_=V_=F_=met=null;thing.visible=view.visible=folk.visible=camp.visible=pole.visible=flare.visible=false;run&&(run.load=null)}
  function begin(){clear();D();scan=0;run.finds=[];cool=0}
  function pickNear(l,R,skip){let b=null,bd=R;for(const o of l){const d=near_(o,p);if(d<bd&&!skip(o)){bd=d;b=o}}return b}
  function step(dt){if(focus())return;
    const d=D();if((scan-=dt)<0){scan=.5;const was=[T_,V_,F_];T_=pickNear(THINGS,430,o=>d.k.includes(o.i));V_=pickNear(VIEWS,760,o=>d.p.includes(o.i));F_=pickNear(FOLK,760,()=>false);
      for(const o of[T_,V_,F_])if(o)settle(o);
      for(const o of[V_,F_])if(o&&o.ok&&near_(o,p)<480){const k=o.kind+o.i;if(!d.s.includes(k)){d.s.push(k);store()}}
      const a=T_&&T_.ok,b=V_&&V_.ok,c=F_&&F_.ok;
      if(a&&(was[0]!==T_||!thing.visible)){thing.geometry=shapeOf('fdK'+T_.l,SHAPE_[T_.l]);thing.visible=true}if(!a)thing.visible=false;
      if(b){view.geometry=camGeo();view.visible=true;view.position.set(V_.x,V_.y,V_.z);view.rotation.y=V_.h}else view.visible=false;
      if(c){folk.geometry=manGeo(F_.i);camp.geometry=campGeo(F_.i);folk.visible=camp.visible=true;camp.position.set(F_.x,F_.y,F_.z);const v=roadNear(F_.x,F_.z);camp.rotation.y=v}else folk.visible=camp.visible=false;
      for(const[m,o]of[[pole,b&&V_],[flare,c&&F_]]){const q=o&&near_(o,p);m.visible=!!o&&q<620&&q>24;if(m.visible){m.position.set(o.x,o.y,o.z);const w=clamp(q*.003,.25,1.3);m.scale.set(w,26,w)}}}
    if(p.dead)return;cool-=dt;
    if(thing.visible){const o=T_,q=near_(o,p);thing.position.set(o.x,o.y+1.35+Math.sin(G.t*2.2)*.18,o.z);thing.rotation.y=G.t*1.6;
      if(q<150){if(Math.random()<dt*9)puff(o.x+rr2(1.1),o.y+.6+Math.random()*2,o.z+rr2(1.1),{life:1,vy:1.3,s:.16,s1:.02,a:1,add:1,c:'#ffe9a0',k:2});if((ping-=dt)<0){ping=.35+q/95;Sound.play.chime(clamp(1.15-q/170,.15,1))}if(q<120)tip('k','Hear that chime? Something is hidden here. Faster means closer.',YEL)}
      if(q<4.6&&Math.abs(p.y-o.y)<4)keep(o)}
    if(view.visible){const o=V_,q=near_(o,p);if(q<330)tip('p','Pink light: a good view. Stop there and take a photo.',PINK);if(q<34&&cool<0){G.hint='Stop here for a photo';if(q<11&&p.speed<5)snap(o)}}
    if(folk.visible){const o=F_,q=near_(o,p);folk.rotation.y=Math.atan2(p.x-o.x,p.z-o.z);folk.position.set(o.x,o.y+(q<110?Math.abs(Math.sin(G.t*6))*.13:0),o.z);if(q<700&&Math.random()<dt*5)puff(camp.position.x,o.y+1,camp.position.z,{life:4,vx:1.5+rr2(.5),vy:5,vz:rr2(.5),s:.6,s1:5,a:.28,c:'#f4ead2'});
      if(q<330)tip('f','White light: somebody is waving. Stop beside them.',WHITE);if(q>26)met=null;
      if(q<30&&met!==o&&!(run.load&&run.load.o===o)){G.hint=run.fight?'Lose the raiders first':'Stop and talk to '+o.n;if(q<13&&p.speed<5&&!run.fight)talk(o)}}
  }
  // which way the nearest road is, so the camp faces it
  function roadNear(x,z){let b=0,bd=1e9;for(let i=0;i<12;i++){const a=i*TAU/12,d=roadDist(x+Math.sin(a)*7,z+Math.cos(a)*7);if(d<bd){bd=d;b=a}}return b}
  const clock=n=>{if(!G.free&&!G.homeward)G.time+=n};
  const pop=(n,label,c)=>{n=Math.round(n);G.scrap+=n;run.style+=n;say(label+'  +'+n,c,true);Sound.play.win()};
  const count=(l,set,n)=>set.filter(i=>(i/n|0)===l).length;
  function keep(o){const d=D();d.k.push(o.i);d.h=d.h.filter(i=>i!==o.i);thing.visible=false;T_=null;scan=0;const n=count(o.l,d.k,8),s=SETS[o.l];clock(15);for(let i=0;i<22;i++)puff(o.x+rr2(1),o.y+1.3,o.z+rr2(1),{life:.9,vx:p.vx*.6+rr2(8),vy:3+Math.random()*7,vz:p.vz*.6+rr2(8),s:.3,s1:.05,a:1,add:1,c:'#ffe9a0',k:2});buzz(60);
    (run.finds=run.finds||[]).push(o.n);pop((n===8?600:60)*loot(),n===8?s.n+' complete! '+s.perk+', for good.':s.one+' found: '+o.n+'. '+n+' of 8.',YEL);if(n===8){const f=p.hull>=p.maxHull-1;fitOut();if(f)p.hull=p.maxHull}store()}
  // ---- photos: a real picture of your car in front of the view ----
  const KEY='ash.photos';let album=null;const pics=()=>{if(!album){try{album=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){album={}}}return album};
  function shoot(o){
    const W=hud.clientWidth,H=hud.clientHeight,c=camera,P0=c.position.clone(),Q0=c.quaternion.clone(),f0=c.fov,a0=c.aspect,V0=c.view?{...c.view}:null,px=PU.uPx.value,hide=[pole,flare,view,...cacheMeshes.map(m=>m.beam)].map(m=>[m,m.visible]),out=Chase.on;
    const s=Math.sin(o.h),k=Math.cos(o.h),car_=hero.visible;let pic=null;
    try{for(const[m]of hide)m.visible=false;Chase.pose(Cockpit.L,0,0);
      c.clearViewOffset();c.fov=34;c.aspect=W/H;c.updateProjectionMatrix();
      // stand back from the car on the side away from the view, a little to one side, clear of the ground and anything solid
      let b=null;for(const[d,e]of[[13,2.4],[13,-2.4],[11,0],[9,3],[9,-3],[7,0]]){const x=p.x-s*d+k*e,z=p.z-k*d-s*e;if(free(x,z,.6)){b=[x,z];break}}b=b||[p.x-s*6,p.z-k*6];const y=Math.max(p.y+2.3,terrain(b[0],b[1])+1.6);c.position.set(b[0],y,b[1]);
      const far=near_(o,o.q);c.lookAt(p.x+s*far*.6,p.y+2.6+far*.035,p.z+k*far*.6);c.updateMatrixWorld();sky.position.copy(c.position);renderer.shadowMap.needsUpdate=true;
      renderer.setViewport(0,0,W,H);renderer.clear();renderer.render(scene,c);
      const src=renderer.domElement,w=src.width,h=src.height,cw=Math.min(w,h*1.5),ch=cw/1.5,cv=document.createElement('canvas');cv.width=300;cv.height=200;cv.getContext('2d').drawImage(src,(w-cw)/2,(h-ch)/2,cw,ch,0,0,300,200);pic=cv.toDataURL('image/jpeg',.72)}catch(e){}
    for(const[m,v]of hide)m.visible=v;if(!out){Chase.leave();hero.visible=car_}c.position.copy(P0);c.quaternion.copy(Q0);c.fov=f0;c.aspect=a0;PU.uPx.value=px;if(V0)c.setViewOffset(V0.fullWidth,V0.fullHeight,V0.offsetX,V0.offsetY,V0.width,V0.height);c.updateProjectionMatrix();c.updateMatrixWorld();return pic}
  function snap(o){const d=D();cool=3;const pic=shoot(o);d.p.push(o.i);const n=count(o.l,d.p,5);clock(15);Sound.play.shutter();if(pic){pics()[o.i]=pic;try{localStorage.setItem(KEY,JSON.stringify(album))}catch(e){}}
    const el=document.getElementById('snap');el.innerHTML=(pic?`<img alt="" src="${pic}">`:'')+`<b>${o.q.name}</b>`;el.hidden=false;el.className='';void el.offsetWidth;el.className='go'+(OPT.flash?'':' soft');clearTimeout(snap.t);snap.t=setTimeout(()=>el.hidden=true,3600);
    V_=null;scan=0;view.visible=pole.visible=false;pop((n===5?450:95)*loot(),n===5?'All 5 views of '+LANDS[o.l].replace('The ','the ')+'!':'Lovely. '+n+' of 5 views here.',PINK);store()}
  // ---- people ----
  const MAX=3,bag=o=>{const n=[5,7,9,8][Math.min(3,D().f[o.i]||0)];return o.l===0?n+1:n},have=l=>save.mats[l]+(run.mats?run.mats[l]:0);
  const GOODS=['a generator','drinking water','bed frames','engine blocks','seed bags','a church bell','school desks','roof tin'];
  const ASK={haul:o=>'Pick up a load near here and take it where it needs to go. It is heavy and raiders can hear it, so they will notice you from farther away.',bounty:()=>'Find a gang leader near here and wreck the car. Tough, and never alone.',race:()=>'Seven gates down the road, against the clock.',ore:o=>'Bring me '+bag(o)+' '+['copper','salt','iron','glass','cores'][o.l]+'. You have '+have(o.l)+'.'};
  const fee=o=>Math.round((o.job==='ore'?bag(o)*[14,26,38,52,80][o.l]+60:o.job==='haul'?230:150)*(1+.12*Math.min(MAX,D().f[o.i]||0))*loot()/5)*5;
  let who=null;
  function talk(o){
    met=who=o;const d=D(),n=d.f[o.i]||0;G.mode='shop';touches={};for(const k in keys)keys[k]=false;p.lever=0;p.vx=p.vz=p.speed=0;Sound.drive({speed:0,throttle:0,boost:0,slip:0,storm:0,on:false});Sound.play.squelch();
    const $_=id=>document.getElementById(id),busy=o.job!=='ore'&&(G.job&&G.job.folk?'Finish what you are doing first.':G.homeward?'The storm is coming. Go home, and come back another day.':''),poor=o.job==='ore'&&have(o.l)<bag(o);
    $_('meetName').textContent=o.n;$_('meetSay').textContent='“'+LINE[Math.min(3,n)][o.job]+'”';$_('meetAsk').textContent=busy||ASK[o.job](o);$_('meetPay').innerHTML=busy?'':'Reward: about <b>'+fee(o)+'</b> scrap';
    $_('meetTrust').innerHTML='Trust '+[0,1,2].map(i=>`<i${i<n?' class="on"':''}></i>`).join('')+(n<MAX?' <span>Fill it for a gift</span>':'');$_('meetYes').hidden=!!busy;$_('meetYes').disabled=poor;$_('meetYes').textContent=o.job==='ore'?(poor?'Not enough yet':'Hand them over'):'I will do it';$_('meetNo').textContent=busy||poor?'Drive on':'Not now';show('meet')}
  function accept(){const o=who;if(!o||G.mode!=='shop')return;
    if(o.job==='ore'){let n=bag(o);if(have(o.l)<n)return;const pay_=fee(o);if(run.mats){const a=Math.min(n,run.mats[o.l]);run.mats[o.l]-=a;n-=a}save.mats[o.l]-=n;leaveShop();pop(pay_,'Parts for '+o.n,WHITE);helped(o);return}
    leaveShop();if(G.job){if(G.job.end)G.job.end();Quests.over()}let j=null;for(let n=0;n<5&&!j;n++)j=o.job==='haul'?haul(o):Quests.JOB[o.job]();if(!j){say('Nothing today. Try me later.',WHITE);return}j.kind=o.job;j.folk=o;G.job=j}
  // pick up in one place, deliver in another
  function haul(o){const a=Quests.roadSpot(380,800,9),what=pick(GOODS);if(!a)return null;let b=null;for(let i=0;i<30&&!b;i++){const q=Quests.roadSpot(600,1250,9);if(q&&near_(q,a)>520)b=q}if(!b)return null;const t=q=>Math.round(near_(q,p)/12+70);
    say('Load up '+what+' at the yellow light.',YEL);
    return{...a,title:'Load '+what,t:t(a),beam:true,step(){const d=near_(this,p);if(d>34)return;G.hint=run.load?'Stop to unload':'Stop to load up';if(d>12||p.speed>5)return;
      if(!run.load){run.load={o,hull:p.hull};Object.assign(this,{x:b.x,z:b.z,title:'Deliver '+what,t:t(b)});Sound.play.thunk();say('Loaded. Raiders can hear you now, so go round them.',YEL);p.shake=.3}
      else{const w=clamp(1-(run.load.hull-p.hull)/p.maxHull*.8,.4,1);run.load=null;Quests.reward(fee(o)*w,w>.97?'Delivered without a scratch':'Delivered, '+Math.round(w*100)+'% in one piece');Quests.over()}},end(){run.load=null}}}
  // someone you helped. At full trust they hand over a gift and tell you where something is hidden
  function helped(o){const d=D(),n=d.f[o.i]=(d.f[o.i]||0)+1;if(n===MAX){const k=THINGS.find(q=>q.l===o.l&&!d.k.includes(q.i)&&!d.h.includes(q.i));if(k)d.h.push(k.i);pop(260*loot(),o.n+' gives you a gift'+(k?' and marks something on your map':''),WHITE);Craft.find(o.l)}store()}
  // ---- for the rest of the game ----
  const set=l=>count(l,D().k,8)===8;
  function dirn(o){const a=((Math.atan2(-o.q.x,o.q.z)/TAU*8+8.5)|0)%8;return['north','north-east','east','south-east','south','south-west','west','north-west'][a]}
  // the two pages in the trophy hall. The next few of each set come with a clue
  function page(k){const d=D();
    if(k==='things')return SETS.map((s,l)=>{const n=count(l,d.k,8),open=Biomes.open(l);return`<div class="set"><b>${s.n}</b><em>${n} of 8</em><span>${n===8?'Complete: ':'All 8: '}${s.perk}</span></div>`+(open||n?THINGS.filter(o=>o.l===l).map(o=>{const g=d.k.includes(o.i);return`<div class="who${g?'':' off'}"><i class="star">${g?'★':'☆'}</i><b>${g?o.n:'Near '+o.q.name}</b><span>${g?'Found near '+o.q.name:(Math.hypot(o.q.x,o.q.z)/1000).toFixed(1)+' km '+dirn(o)+' of Haven'}</span></div>`}).join(''):`<div class="who off"><i class="star">☆</i><b>Build the gear for this land first</b><span>${LANDS[l]}</span></div>`)}).join('');
    const P=pics();return VIEWS.map(o=>{const g=d.p.includes(o.i);return`<figure class="${g?'':'off'}">${g&&P[o.i]?`<img alt="" src="${P[o.i]}">`:'<i></i>'}<figcaption>${g?o.q.name:Biomes.open(o.l)?'Near '+o.q.name+', '+(Math.hypot(o.q.x,o.q.z)/1000).toFixed(1)+' km '+dirn(o):LANDS[o.l]}</figcaption></figure>`}).join('')}
  const wipe=()=>{album={};try{localStorage.removeItem(KEY)}catch(e){}};
  const total=()=>D().k.length+D().p.length;
  // what the compass shows: views and people within reach
  const marks=()=>{const a=[];if(V_&&V_.ok&&near_(V_,p)<620)a.push([V_,PINK]);if(F_&&F_.ok&&near_(F_,p)<620)a.push([F_,WHITE]);if(T_&&T_.ok&&Craft.has('lens'))a.push([T_,'#ffe9a0']);return a};
  // and the paper map: everyone you have seen, and what they told you
  const chart=()=>{const d=D();return[...FOLK.filter(o=>d.s.includes('f'+o.i)||Regions.litAt(o.x,o.z)).map(o=>[o,'f',o.n]),...VIEWS.filter(o=>(d.s.includes('p'+o.i)||Regions.litAt(o.x,o.z))&&!d.p.includes(o.i)).map(o=>[o,'p','']),...THINGS.filter(o=>d.h.includes(o.i)||!d.k.includes(o.i)&&Regions.litAt(o.x,o.z)).map(o=>[o,'k',''])]};
  return{begin,clear,step,marks,chart,page,set,total,wipe,helped,accept,talk,snap,settle,D,THINGS,VIEWS,FOLK,SETS,count:()=>({k:D().k.length,p:D().p.length,f:D().f.reduce((a,n)=>a+(n||0),0)})};
})();
