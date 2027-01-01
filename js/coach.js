// Help for new players who do not read: one huge word at a time, a moving hand that shows what to do, and a big arrow over the car that points where to go.
// Words that matter stop the world for a moment, so they cannot be missed. All of it goes quiet after the third day.
const newbie=()=>!!save.tut&&save.day<4;
// the on-screen wheel and pedals, when they are the chosen controls. Otherwise thumbs slide on the glass
const pad=()=>typeof Pad!=='undefined'&&!!Pad.on;
const Coach=(()=>{
  const $_=id=>document.getElementById(id),el=$_('coach'),word=$_('shout'),track=$_('track'),hand=$_('hand'),meeting=()=>typeof Meet!=='undefined'&&!!Meet.open;
  let now='',loud=0,stay=0,spot=null,aim=null,hold=0,want=null,target=null,typing=!(navigator.maxTouchPoints>0),low=0;
  // thumbs or keys: whatever was used last decides the words
  addEventListener('keydown',()=>typing=true,true);addEventListener('pointerdown',e=>{if(e.pointerType==='touch')typing=false},true);
  const touch=()=>!typing,say_=(pad_,slide,key)=>!touch()?key:pad()?pad_:slide;
  // ---- the word ----
  // c: colour. big: seconds at full size on a dark band. life: seconds until it goes away by itself (0: stays). freeze: seconds the world stands still
  function shout(t,{c='#fff0cf',big=1.3,life=0,freeze=0}={}){
    const k=t+c;if(k!==now){now=k;word.textContent=t;word.style.color=c;word.style.setProperty('--n',Math.max(6,t.length));word.classList.remove('in');void word.offsetWidth;word.classList.add('in');loud=big}
    stay=life?Math.max(big,life):0;if(freeze)hold=Math.max(hold,freeze);el.hidden=false;el.classList.toggle('loud',loud>0)}
  function quiet(){if(now||spot){now='';loud=stay=0;spot=null;word.textContent='';el.classList.remove('loud')}}
  // ---- the hand. On the buttons: gas, wheel, brake, boost, fire. On the glass: up, top, side, down (slides) and tap. Or on a part of a menu ----
  const SLIDE={gas:'up',boost:'top',wheel:'side',brake:'press',fire:'tap'},HOLD=['wheel','gas','brake','boost','fire'];
  const show_=k=>{spot=k&&touch()?k:null};
  // where it goes: [x, y, radius, kind of movement]
  function centre(k,L){
    if(pad()&&HOLD.includes(k)){const r=Pad.rect(k);return r&&r.w?[r.x+r.w/2,r.y+r.h/2,Math.min(r.w,r.h)/2,k==='wheel'?'wheel':k==='fire'?'tap':'press',r.x+r.w/2>L.W/2]:null}
    const s=OPT.swap,m=SLIDE[k]||k;if(m==='up'||m==='top'||m==='down')return[L.W*(s?.17:.83),L.H*.56,30,m];if(m==='side')return[L.W*(s?.79:.21),L.H*.62,30,m];
    if(m==='press'){const r=Spot.rect('rev');return r?[r.x+r.w/2,r.y+r.h/2,Math.min(r.w,r.h)/2,'press',r.x+r.w/2>L.W/2]:null}if(m==='tap')return[...(aim||[L.W*.5,L.H*.42]),30,'tap'];return null}
  const put=(e,x,y,r)=>{const s=e.style;s.left=x+'px';s.top=y+'px';s.setProperty('--r',r+'px')};
  // older iPhones measure things inside a scaled card in the card's own units
  let zoomed=null;const boxOf=e=>{if(zoomed===null){const q=document.createElement('div');q.style.cssText='position:absolute;width:100px;height:1px;zoom:.5;visibility:hidden';document.body.appendChild(q);zoomed=q.getBoundingClientRect().width>75;q.remove()}
    const r=e.getBoundingClientRect(),c=zoomed&&e.closest('.card'),z=c?parseFloat(getComputedStyle(c).zoom)||1:1;return{x:r.left*z,y:r.top*z,w:r.width*z,h:r.height*z}};
  function place(){
    if(target&&G.mode!=='run'){const r=boxOf(target),q=el.getBoundingClientRect(),ok=r.w&&!target.disabled;track.hidden=true;hand.hidden=!ok;if(!ok)return;const y=r.y-q.top+r.h*.58;hand.className='menu'+(y+66*UI.k>SCR.h?' over':'');put(hand,r.x-q.left+r.w*(+target.dataset.at||.5),y,26);return}
    const L=Cockpit.L,c=spot&&G.mode==='run'&&L.W&&centre(spot,L);hand.hidden=!c;track.hidden=!c||c[3]==='tap'||c[3]==='press';if(!c)return;
    const k=c[3]+(c[4]===undefined?'':c[4]?' over':' over flip');if(hand.className!==k){hand.className=k;track.className=c[3]}put(hand,c[0],c[1],c[2]);put(track,c[0],c[1],c[2])}
  // ---- a cut: the screen fills with dust, something moves, and it clears again ----
  let cutT=0,cutDo=null;function cut(fn){cutT=.9;cutDo=fn;hold=Math.max(hold,.95);el.hidden=false;el.classList.add('cut')}
  // ---- the arrow: always tipped towards you, so it reads at a glance whichever way it points ----
  const S_=new T.Shape();[[0,1.5],[1.15,.15],[.5,.15],[.5,-1.2],[-.5,-1.2],[-.5,.15],[-1.15,.15]].forEach(([x,y],i)=>S_[i?'lineTo':'moveTo'](x,y));
  const geo=new T.ExtrudeGeometry(S_,{depth:.28,bevelEnabled:true,bevelThickness:.06,bevelSize:.06,bevelSegments:1});geo.translate(0,0,-.14);
  const mat=c=>new T.MeshBasicMaterial({color:c,depthTest:false,transparent:true,fog:false,toneMapped:false}),face=mat('#fff'),edge=mat('#1d1210'),arrow=new T.Group(),a1=new T.Mesh(geo,edge),a2=new T.Mesh(geo,face);a1.scale.set(1.2,1.16,1);a1.position.z=-.3;a1.renderOrder=90;a2.renderOrder=91;arrow.add(a1,a2);arrow.visible=false;scene.add(arrow);
  let ang=0,seen=0;const _v=new T.Vector3(),_e=new T.Euler();
  const arrowOn=()=>OPT.arrow==='on'||OPT.arrow==='auto'&&(G.lesson||newbie());
  function point(dt){
    const q=G.goal,far=q?Math.hypot(q.x-p.x,q.z-p.z):0,on=G.cabin&&(G.mode==='run'||G.mode==='pause')&&!p.dead&&q&&far>14&&arrowOn()&&!(G.lesson&&!Lesson.points());seen+=((on?1:0)-seen)*Math.min(1,8*dt);arrow.visible=seen>.03&&!!q;if(!arrow.visible)return;
    const to=Math.atan2(q.x-p.x,q.z-p.z),cam=camera.rotation.y,d=Math.atan2(Math.sin(to-cam-Math.PI),Math.cos(to-cam-Math.PI));ang+=Math.atan2(Math.sin(d-ang),Math.cos(d-ang))*Math.min(1,9*dt);
    const beat=Math.sin(shown*5)*.09;if(Chase.on){const k=camera.position.distanceTo(_v.set(p.x,p.y+2,p.z))/8.5;arrow.position.set(p.x,p.y+2+(1.18+beat)*k,p.z);arrow.scale.setScalar(.56*seen*k)}else{_v.set(0,.95+beat,-8).applyEuler(_e.set(0,cam,0,'YXZ'));arrow.position.copy(camera.position).add(_v);arrow.scale.setScalar(.56*seen)}
    // lie it back from the camera, then turn it on its own face
    arrow.rotation.set(-.95,cam,0,'YXZ');a1.rotation.z=a2.rotation.z=ang;face.color.set(q.c||CYAN)}
  // ---- called every frame, whatever is on screen ----
  function frame(dt){
    const run_=G.mode==='run';if(G.mode==='title'||G.mode==='shop'||G.mode==='garage'&&!el.dataset.menu)quiet();
    const hide=G.mode==='pause'||G.mode==='shop'||G.mode==='over'&&!target||meeting()?'hidden':'';if(el.style.visibility!==hide)el.style.visibility=hide;
    if(!run_)menu();else if(el.dataset.menu||target)unmenu();{const L=Cockpit.L,seat=!Chase.on,d=run_&&!!L.comp&&(!G.lesson||seat);el.classList.toggle('deep',d);if(d){const t=Math.round(seat?L.comp.y+62*L.comp.w/232:L.comp.y+L.comp.h*1.5);if(t!==low)el.style.setProperty('--t',(low=t)+'px')}}place();point(dt)}
  // called first in every step of the world. True while it should stand still
  function still(dt){
    if(loud>0&&(loud-=dt)<=0)el.classList.remove('loud');if(stay>0&&(stay-=dt)<=0)quiet();
    if(cutT>0){const t=cutT;cutT-=dt;if(t>.5&&cutT<=.5&&cutDo){cutDo();cutDo=null}if(cutT<=.35)el.classList.remove('cut')}
    if(hold>0){hold-=dt;return true}return false}
  // ---- menus: new players get one thing to tap, and nothing else to wonder about ----
  const levels=()=>Object.values(save.up).reduce((a,l)=>a+l,0),NEED=()=>Object.values(save.up).some(l=>l<5&&COST[l]<=save.bank)&&run.shopDay!==save.day;
  let fresh_=0;function menu(){
    const s=document.body.dataset.screen,b=document.body.classList,N=newbie(),first=!!save.tut&&!save.taught,buy=N&&s==='garage'&&save.bank>=COST[0]&&Object.values(save.up).every(v=>!v);b.toggle('newbie',N);b.toggle('first',first);b.toggle('buying',buy);let at=null,t='',k=.5;
    if(s==='title'){if(first)at=$('go')}
    else if(s==='town'){// a building that has just opened is pointed out first, for a moment
      const o=Town.fresh;if(o&&!(save.saw&&save.saw[o])){if(!fresh_)fresh_=shown+2.8;if(shown<fresh_){t='New: '+Town.SITE[o].n;if(!$('b_'+o).classList.contains('pop'))$('b_'+o).classList.add('pop')}else{fresh_=0;$('b_'+o).classList.remove('pop');once(o,()=>0)}}
      if(!t&&N){const g=NEED();at=$(g?'b_garage':'b_board').firstElementChild;t=g?'Upgrade your car':save.day===1?'Ready? Drive!':'Pick a job'}}
    else if(buy){at=document.querySelector('#ups [data-k=engine]');k=.9;t='Make it faster'}
    else if(s==='garage'&&N){// something they can afford and have not bought yet, then the way out
      const l=save.up,up=run.lv===levels()&&Object.keys(l).filter(q=>l[q]<5&&COST[l[q]]<=save.bank).sort((a,b)=>l[a]-l[b])[0],q=up&&document.querySelector('#ups [data-k='+up+']');if(q){at=q;k=.9;t='Pick an upgrade'}else{at=$('drive');t=save.day===1?'Ready? Drive!':''}}
    else if(s==='board'&&N)at=$('take');
    else if(s==='result'&&N)at=$('next');
    if(at)at.dataset.at=k;if(want!==at||el.dataset.say!==t){want=at;el.dataset.say=t;if(at||t){el.hidden=false;el.dataset.menu=1;word.classList.add('left');if(t)shout(t,{big:0});else{now='';word.textContent=''}}else if(el.dataset.menu)unmenu()}
    target=at}
  const unmenu=()=>{delete el.dataset.menu;el.dataset.say='';want=target=null;word.classList.remove('left');quiet()};
  // ---- on a real trip: what to do, and help the moment somebody is stuck ----
  const VERB={salvage:M=>'Grab the '+M.n+' blue lights',courier:M=>'Drive through the blue lights',rescue:M=>'Stop at the blue lights',haul:M=>'Stop at the blue lights',stunt:M=>'Jump and grab things',race:M=>'Drive through the gates',scout:M=>'Drive to the blue lights',hold:M=>'Stay by the blue light',fragile:M=>'Do not crash',hunt:M=>'Wreck the boss',convoy:M=>'Wreck the truck',cull:M=>'Wreck every car there',fort:M=>'Blow up the towers',rig:M=>'Wreck the war rig'};
  let Q={};
  function begin(){unmenu();Q={idle:0,away:0,jam:0};hold=cutT=0;cutDo=null;el.classList.remove('cut');if(pad())Pad.only(null);if(!newbie()||G.lesson)return;if(!G.free&&save.day<3){G.time+=save.day===1?70:35;run.total=G.time;run.jobT=1e6}const M=G.mission,v=M&&VERB[M.kind];shout(v?v(M):'Follow the arrow',{c:'#8ff0ff',big:2.2,life:3.6,freeze:1.5})}
  const once=(k,f)=>{save.saw=save.saw||{};if(save.saw[k])return;save.saw[k]=1;store();f()};
  function nag(k,t,h,c){if(Q.nag!==k){Q.nag=k;shout(t,{c,big:.7})}show_(h);return true}
  function hush(){if(Q.nag){Q.nag='';Q.out=0;quiet()}return false}
  const GAS=()=>say_('Hold the gas','Slide up and hold','Hold W'),BACK=()=>say_('Hold the brake to back up','Hold reverse','Hold S to back up');
  // the three ways to be stuck, for the lesson too: nose against a wall, not moving, driving the wrong way. Answers true while it is helping
  function rescue(dt){
    const push=p.lever>.12||!!keys.up||!!p.gas,slow_=p.speed<3;
    if(Q.nag==='back'){// until they have backed up for a moment, or driven clear of it some other way
      Q.out=(Q.out||0)+(p.rev>0&&p.speed>2?dt:p.rev<=0&&p.back<=0&&p.speed>9?dt*.9:0);if(Q.out<.9)return nag('back',BACK(),'brake',WARN);Q.jam=0;im0=0;return hush()}
    Q.jam=push&&slow_&&p.rev<=0&&run.driven>10?Q.jam+dt*(im0>0?2:1):Math.max(0,Q.jam-dt*(p.speed>9?3:.25));if(Q.jam>1.6)return nag('back',BACK(),'brake',WARN);
    Q.idle=!push&&p.speed<5&&!G.hint&&p.rev<=0?Q.idle+dt:0;if(Q.idle>(G.lesson?1.4:3)||Q.nag==='go'&&p.speed<9&&!G.hint)return nag('go',GAS(),'gas');
    const g=G.goal;if(g){const d=Math.hypot(g.x-p.x,g.z-p.z),f=((g.x-p.x)*Math.sin(p.h)+(g.z-p.z)*Math.cos(p.h))/(d||1);Q.away=f<(Q.nag==='turn'?.4:-.35)&&d>60&&p.speed>4?Q.away+dt:Math.max(0,Q.away-dt*3);if(Q.away>(Q.nag==='turn'?.05:3))return nag('turn','Turn around','wheel',WARN)}
    return hush()}
  function step(dt){
    if(!newbie()||p.dead||meeting())return;const kit=typeof Kit!=='undefined';
    if(G.homeward&&!Q.home){Q.home=1;Q.nag='';shout('Go home!',{c:GOOD,big:1.6,life:3.2,freeze:.8});return}
    if(!G.free&&G.time<30&&!Q.storm){Q.storm=1;Q.nag='';shout('Storm! Hurry home!',{c:WARN,big:1.5,life:3,freeze:.7});if(!G.homeward&&G.got>0)Missions.all('Forget the rest. Get home!');return}
    if(p.hull<p.maxHull*.4&&!Q.kit){Q.kit=1;if(!kit){const x=p.x+p.vx*1.6+Math.sin(p.h)*24,z=p.z+p.vz*1.6+Math.cos(p.h)*24;drop(x,z,true);drop(x+2,z+2,true);shout('Grab the repair kit',{big:1.2,life:3,freeze:.7});return}if(Kit.count&&Kit.count()>0){shout('Stop to fix your car',{big:1.2,life:3,freeze:.7});return}}
    if(p.spent&&p.tank<.1&&!stay)once('dry',()=>shout('Boost is empty',{c:AMBER,big:1,life:2}));
    if(stay>0)return;if(rescue(dt)){Q.h='';return}
    // the small hint line, said out loud
    if(G.hint&&im0>0)G.hint='';if(G.hint){const t=G.hint;Q.h=t;shout(t,{c:CYAN,big:0});show_(/^stop/i.test(t)&&p.speed>6?'brake':/fire/i.test(t)?'fire':null);G.hint=''}else if(Q.h){Q.h='';quiet()}}
  return{shout,quiet,hand:show_,frame,still,begin,step,rescue,once,touch,cut,say:say_,gas:GAS,halt:s=>hold=s,at:(x,y)=>aim=x===undefined?null:[x,y],get target(){return target},get helping(){return Q.nag||''},get busy(){return loud>0||hold>0},visited(){if(!document.body.classList.contains('buying')){if(run.shopDay!==save.day)run.lv=levels();run.shopDay=save.day}$('drive').textContent=!newbie()?'Bounty board':save.day===1?'Drive!':'Pick a job'}}})();
