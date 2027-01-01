// Help for new players who do not read: one huge word at a time, a moving hand that shows what to do, and a big arrow over the car that points where to go.
// Words that matter stop the world for a moment, so they cannot be missed. All of it goes quiet after the third day.
const newbie=()=>!!save.tut&&save.day<4;
const Coach=(()=>{
  const el=document.getElementById('coach'),word=document.getElementById('shout'),track=document.getElementById('track'),hand=document.getElementById('hand'),touch=()=>navigator.maxTouchPoints>0;
  let now='',loud=0,stay=0,spot=null,aim=null,hold=0,want=null,target=null;
  // ---- the word ----
  // c: colour. big: seconds in the middle of the screen with everything else dimmed. life: seconds until it goes away by itself (0: stays)
  function shout(t,{c='#fff0cf',big=1.3,life=0,freeze=0}={}){
    const k=t+c;if(k!==now){now=k;word.textContent=t;word.style.color=c;word.classList.remove('in');void word.offsetWidth;word.classList.add('in');loud=big}
    if(life)stay=Math.max(big,life);else stay=0;if(freeze)hold=Math.max(hold,freeze);el.hidden=false;el.classList.toggle('loud',loud>0)}
  function quiet(){if(now||spot){now='';loud=stay=0;spot=null;word.textContent='';el.classList.remove('loud')}}
  // ---- the hand: up, side, down (a slide), tap, press (on a button of the dash), or on a part of a menu ----
  function show_(k){spot=touch()?k:null}
  const centre=(k,L)=>{const s=OPT.swap;if(k==='up'||k==='top'||k==='down')return[L.W*(s?.17:.83),L.H*.52];if(k==='side')return[L.W*(s?.79:.21),L.H*.6];if(k==='press'){const r=Spot.rect('rev');return r?[r.x+r.w/2,r.y+r.h/2]:null}if(k==='tap')return aim||[L.W*.5,L.H*.42];return null};
  function place(){
    const L=Cockpit.L,k=target&&G.mode!=='run'?'menu':spot;if(k==='menu'){const r=target.getBoundingClientRect(),q=el.getBoundingClientRect();if(!r.width||target.disabled){hand.hidden=true;return}hand.hidden=false;track.hidden=true;hand.className='menu';hand.style.left=r.left-q.left+r.width*(target.dataset.at||.5)+'px';hand.style.top=r.top-q.top+r.height*.62+'px';return}
    const c=k&&L.W&&centre(k,L);hand.hidden=!c;track.hidden=!c||k==='tap'||k==='press';if(!c)return;if(hand.className!==k){hand.className=k;track.className=k}for(const e of[hand,track]){e.style.left=c[0]+'px';e.style.top=c[1]+'px'}}
  // ---- the arrow: always tipped towards you, so it reads at a glance whichever way it points ----
  const S_=new T.Shape();[[0,1.5],[1.15,.15],[.5,.15],[.5,-1.2],[-.5,-1.2],[-.5,.15],[-1.15,.15]].forEach(([x,y],i)=>S_[i?'lineTo':'moveTo'](x,y));
  const geo=new T.ExtrudeGeometry(S_,{depth:.28,bevelEnabled:true,bevelThickness:.06,bevelSize:.06,bevelSegments:1});geo.translate(0,0,-.14);
  const face=new T.MeshBasicMaterial({depthTest:false,transparent:true,fog:false}),edge=new T.MeshBasicMaterial({color:'#1d1210',depthTest:false,transparent:true,fog:false}),arrow=new T.Group(),a1=new T.Mesh(geo,edge),a2=new T.Mesh(geo,face);a1.scale.set(1.2,1.16,1);a1.position.z=-.3;a1.renderOrder=90;a2.renderOrder=91;arrow.add(a1,a2);arrow.visible=false;scene.add(arrow);
  let ang=0,seen=0;const _v=new T.Vector3(),_e=new T.Euler();
  const arrowOn=()=>OPT.arrow==='on'||OPT.arrow==='auto'&&(G.lesson||newbie());
  function point(dt){
    const q=G.goal,far=q?Math.hypot(q.x-p.x,q.z-p.z):0,on=G.cabin&&G.mode==='run'&&!p.dead&&q&&far>14&&arrowOn()&&!(G.lesson&&!Lesson.points());seen+=((on?1:0)-seen)*Math.min(1,8*dt);arrow.visible=seen>.03&&!!q;if(!arrow.visible)return;
    const to=Math.atan2(q.x-p.x,q.z-p.z),cam=camera.rotation.y,d=Math.atan2(Math.sin(to-cam-Math.PI),Math.cos(to-cam-Math.PI));ang+=Math.atan2(Math.sin(d-ang),Math.cos(d-ang))*Math.min(1,9*dt);
    const beat=Math.sin(G.t*5)*.12;if(Chase.on)arrow.position.set(p.x,p.y+3.9+beat,p.z);else{_v.set(0,1.5+beat,-8).applyEuler(_e.set(0,cam,0,'YXZ'));arrow.position.copy(camera.position).add(_v)}
    // lie it back from the camera, then turn it on its own face
    arrow.rotation.set(-.95,cam,0,'YXZ');a1.rotation.z=a2.rotation.z=ang;arrow.scale.setScalar(.72*seen);face.color.set(q.c||'#6fe3f2')}
  // ---- called every frame, whatever is on screen ----
  function frame(dt){
    if(G.mode==='run'){if(loud>0&&(loud-=dt)<=0)el.classList.remove('loud');if(stay>0&&(stay-=dt)<=0)quiet()}
    else if(G.mode==='title'||G.mode==='shop'||G.mode==='garage'&&!el.dataset.menu)quiet();
    el.style.visibility=G.mode==='pause'||G.mode==='shop'?'hidden':'';menu();place();point(dt)}
  // true while the world should stand still
  function still(dt){if(hold>0){hold-=dt;return true}return false}
  // ---- menus: new players get one thing to tap, and nothing else to wonder about ----
  function menu(){
    const s=document.body.dataset.screen,b=document.body.classList,N=newbie();b.toggle('newbie',N);b.toggle('first',!!save.tut&&!save.taught);
    const canBuy=N&&save.bank>=COST[0]&&Object.values(save.up).every(v=>!v),buy=canBuy&&s==='garage';b.toggle('buying',buy);let at=null,t='',k=.5;
    if(s==='title'&&save.tut&&!save.taught)at=$('go');
    else if(s==='town'&&N){const g=NEED();at=$(g?'b_garage':'b_board').firstElementChild;t=g?'Upgrade your car':''}
    else if(buy){at=document.querySelector('#ups [data-k=engine]');k=.9;t='Make it faster'}
    else if(s==='garage'&&N){at=$('drive');t=save.day===1?'Ready? Drive!':''}
    else if(s==='board'&&N){at=$('take');t='Pick a job'}
    else if(s==='result'&&N)at=$('next');
    if(at)at.dataset.at=k;if(want!==at||el.dataset.say!==t){want=at;el.dataset.say=t;if(at){el.hidden=false;el.dataset.menu=1;word.classList.toggle('left',true);if(t)shout(t,{big:0});else{now='';word.textContent=''}}else if(el.dataset.menu){delete el.dataset.menu;word.classList.remove('left');quiet()}}
    target=at}
  const NEED=()=>Object.values(save.up).some(l=>l<5&&COST[l]<=save.bank)&&run.shopDay!==save.day;
  // ---- on a real trip: what to do, and help the moment somebody is stuck ----
  const VERB={salvage:M=>'Grab the '+M.n+' blue lights',courier:M=>'Drive through the blue lights',rescue:M=>'Stop at the blue lights',haul:M=>'Stop at the blue lights',stunt:M=>'Jump and grab things',race:M=>'Drive through the gates',scout:M=>'Drive to the blue lights',hold:M=>'Stay by the blue light',fragile:M=>'Do not crash',hunt:M=>'Wreck the boss',convoy:M=>'Wreck the truck',cull:M=>'Wreck every car there',fort:M=>'Blow up the towers',rig:M=>'Wreck the war rig'};
  let Q={};const unmenu=()=>{delete el.dataset.menu;el.dataset.say='';want=target=null;word.classList.remove('left')};
  function begin(){unmenu();Q={idle:0,away:0,jam:0,d:0};hold=0;quiet();if(!newbie()||G.lesson)return;const M=G.mission;shout(M?VERB[M.kind](M):'Follow the arrow',{c:'#8ff0ff',big:2.2,life:3.4,freeze:1.5})}
  const once=(k,f)=>{save.saw=save.saw||{};if(save.saw[k])return;save.saw[k]=1;store();f()};
  function nag(k,t,h,c){if(Q.nag!==k){Q.nag=k;shout(t,{c,big:.7})}show_(h)}
  function hush(){if(Q.nag){Q.nag='';quiet()}}
  // the three ways to be stuck, for the lesson too: not moving, nose against a wall, driving the wrong way. Answers true while it is helping
  function rescue(dt){
    const push=p.lever>.12,slow_=p.speed<3;
    if(Q.nag==='back'){Q.out=(Q.out||0)+(p.rev>0&&p.speed>2?dt:0);if(Q.out<.9){nag('back',touch()?'Hold reverse':'Hold S to back up','press',WARN);return true}Q.out=0;Q.jam=0;hush();return false}
    Q.jam=push&&slow_&&run.driven>10?Q.jam+dt:0;if(Q.jam>1.6||im0>0&&slow_&&push){nag('back',touch()?'Hold reverse':'Hold S to back up','press',WARN);return true}
    Q.idle=!push&&p.speed<5&&!G.hint&&p.rev<=0?Q.idle+dt:0;if(Q.idle>(G.lesson?1.4:3)||Q.nag==='go'&&p.speed<9&&!G.hint){nag('go',touch()?'Slide up and hold':'Hold W','up');return true}
    const g=G.goal;if(g){const d=Math.hypot(g.x-p.x,g.z-p.z),f=((g.x-p.x)*Math.sin(p.h)+(g.z-p.z)*Math.cos(p.h))/(d||1);Q.away=f<-.35&&d>60&&p.speed>6?Q.away+dt:Math.max(0,Q.away-dt*3);if(Q.away>(Q.nag==='turn'?.2:3.5)){nag('turn','Turn around','side',WARN);return true}}
    hush();return false}
  function step(dt){
    if(!newbie()||p.dead)return;
    if(G.homeward&&!Q.home){Q.home=1;shout('Go home!',{c:GOOD,big:1.6,life:3.2,freeze:.8});return}
    if(!G.free&&G.time<30&&!Q.storm){Q.storm=1;shout('Storm! Hurry home!',{c:WARN,big:1.5,life:3,freeze:.7});if(!G.homeward&&G.got>0)Missions.all('Forget the rest. Get home!');return}
    if(p.hull<p.maxHull*.4&&!Q.kit){Q.kit=1;const x=p.x+p.vx*1.6+Math.sin(p.h)*24,z=p.z+p.vz*1.6+Math.cos(p.h)*24;drop(x,z,true);drop(x+2,z+2,true);shout('Grab the repair kit',{c:'#fff',big:1.2,life:3,freeze:.7});return}
    if(p.spent&&p.tank<.1)once('dry',()=>shout('Boost is empty',{c:AMBER,big:1,life:2}));
    if(stay>0)return;if(rescue(dt))return;
    // the small hint line, said out loud
    if(G.hint){const t=G.hint;Q.h=1;shout(t,{c:CYAN,big:0});if(/^Stop/.test(t))show_(p.speed>6?'down':null);G.hint=''}else if(Q.h){Q.h=0;quiet()}}
  return{shout,quiet,hand:show_,frame,still,begin,step,rescue,once,touch,halt:s=>hold=s,at:(x,y)=>aim=x===undefined?null:[x,y],get target(){return target},get helping(){return!!Q.nag},visited(){if(!document.body.classList.contains('buying'))run.shopDay=save.day}}})();
