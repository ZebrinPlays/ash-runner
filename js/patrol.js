// Monsters live out there now: small patrols drive the roads whether you meet them or not. They can be spotted, avoided, ambushed and shaken off.
// Far away a patrol is only a point moving along a road. Near you it becomes real cars.
const Patrols=(()=>{
  const NEAR=430,FAR=580,SPEED=13,PACE=7,GAP=12;let L=[],wait=0;
  const say_=(k,t,c,u)=>{save.pt=save.pt||{};const n=save.pt[k]||0;if(n>2)return;if(!G.radio||u){save.pt[k]=n+1;store();say(t,c,u)}};
  // ---- roads ----
  // is the stretch of road k (v: north-south) from crossing a to crossing b one you can drive, all inside one land
  function good(v,k,a,b){if(Math.max(Math.abs(k),Math.abs(a),Math.abs(b))>RN)return false;let l=-1;for(let i=0;i<=4;i++){const t=(a+(b-a)*i/4)*S,o=v?roadV(k,t):roadH(k,t),x=v?o:t,z=v?t:o,q=landAt(x,z);if(l<0)l=q;if(q!==l||EDGE<CLIFF+20||Math.hypot(x,z)<460)return false}return true}
  const spot=P=>P.v?[roadV(P.k,P.s),P.s]:[P.s,roadH(P.k,P.s)];
  function turn(P){const j=P.to,k=P.k,o=[];if(good(P.v,k,j,j+P.dir))o.push([P.v,k,P.dir],[P.v,k,P.dir]);for(const d of[-1,1])if(good(!P.v,j,k,k+d))o.push([!P.v,j,d]);if(!o.length){P.dir=-P.dir;P.to=j+P.dir;return}const[x,z]=spot(P);let c=pick(o);
    // they are out looking: at a crossing they mostly take the turn that leads your way
    if(!newbie()&&!P.cars.length&&Math.random()<.65){let bd=1e9;for(const q of o){const u=x+(q[0]?0:q[2]*200),w=z+(q[0]?q[2]*200:0),e=Math.hypot(u-p.x,w-p.z);if(e<bd){bd=e;c=q}}}const[v,n,d]=c;if(v!==P.v)P.s=v?z:x;P.v=v;P.k=n;P.dir=d;P.to=Math.round(P.s/S)+d}
  function drive(P,dt){if(P.ring){const q=P.ring;q.a+=q.d*PACE/q.r*(P.slow?.4:1)*dt;P.x=q.x+Math.sin(q.a)*q.r;P.z=q.z+Math.cos(q.a)*q.r;trail(P);return}if(P.truck){if(!P.truck.alive)P.truck=null;else{P.x=P.truck.x;P.z=P.truck.z;trail(P);return}if(!seat(P,P.x,P.z))P.dead=true;return}
    P.s+=P.dir*SPEED*(P.slow?.35:1)*dt;if((P.s-P.to*S)*P.dir>0)turn(P);[P.x,P.z]=spot(P);trail(P)}
  function trail(P){const t=P.tr,a=t[0];if(!a||Math.hypot(a[0]-P.x,a[1]-P.z)>3){t.unshift([P.x,P.z]);if(t.length>44)t.length=44}}
  const back=(P,m)=>P.tr[Math.min(P.tr.length-1,Math.round(m/3.2))]||[P.x,P.z];
  // put a patrol onto the nearest drivable road
  function seat(P,x,z){let b=null,bd=1e9;for(const v of[true,false])for(const e of[0,-1,1]){const k=Math.round((v?x:z)/S)+e,t=v?z:x,a=Math.floor(t/S);if(!good(v,k,a,a+1))continue;const d=Math.abs((v?roadV(k,t):roadH(k,t))-(v?x:z));if(d<bd){bd=d;b=[v,k,t,a]}}if(!b)return false;const[v,k,t,a]=b,d=Math.random()<.5?-1:1;Object.assign(P,{v,k,s:t,dir:d,to:d>0?a+1:a});[P.x,P.z]=spot(P);P.tr=[];for(let i=0;i<40;i++){const u=t-d*i*3.2;P.tr.push(v?[roadV(k,u),u]:[u,roadH(k,u)])}return true}
  const size=l=>clamp(1.5+l*.2+Math.random()*.8,2,3.4);
  const fresh_=()=>({x:0,z:0,tr:[],cars:[],kinds:null,aware:0,mode:'calm',blind:0,lose:0,n:0,flag:null,slow:false});
  // ---- from the start of a run ----
  function begin(){clear();wait=2;if(G.lesson||newbie()&&!G.free&&save.day===1)return;for(let i=want()+1;i>0;i--)add(480,1400)}
  function clear(){for(const P of L)if(P.flag)P.flag.visible=false;L=[];H=null}
  // how many are about. Few while a job has its own fight going on, and fewer where you have finished exploring
  const busy=()=>G.mission&&!G.homeward&&['sneak','race','hunt','hold','fort','rig','convoy'].includes(G.mission.kind);
  const want=()=>G.lesson||G.mission&&G.mission.kind==='hold'&&G.mission.s===1&&!G.homeward?0:save.day===1&&newbie()?(G.free&&G.got?1:0):busy()?2:newbie()||Regions.calm(p.x,p.z)?3:6+(G.L>2)+(G.L>5);
  function add(lo,hi){for(let i=0;i<12;i++){const a=i<8&&run.driven>60?run.fh+rr2(.95):Math.random()*TAU,d=lo+Math.random()*(hi-lo),x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d;if(Math.max(Math.abs(x),Math.abs(z))>HALF-500||landAt(x,z)!==landAt(p.x,p.z)||Regions.calm(x,z)&&Math.random()<.7||L.some(P=>Math.hypot(P.x-x,P.z-z)<320))continue;const P=fresh_();if(!seat(P,x,z)||Math.hypot(P.x-p.x,P.z-p.z)<lo*.9||Math.hypot(P.x,P.z)<480)continue;const l=G.L;G.L=danger(P.x,P.z);P.kinds=muster(size(G.L)).slice(0,10);G.L=l;if(save.day===1)P.kinds=['buggy','buggy','buggy','biker','biker'];P.kinds=P.kinds.map(k=>k==='gyro'?'gunner':k);L.push(P);return P}}
  // cars that keep a supply truck company
  function escort(truck,n){const P=fresh_();P.truck=truck;P.x=truck.x;P.z=truck.z;const d=truck.dir||1,v=truck.axis;for(let i=0;i<40;i++){const u=truck.s-d*i*3.2;P.tr.push(v?[roadV(truck.k,u),u]:[u,roadH(truck.k,u)])}P.kinds=muster(n).slice(0,5).map(k=>k==='gyro'?'gunner':k);L.push(P);return P}
  // guards going round a camp instead of along a road, until something upsets them
  function ring(x,z,r,a,d,n){const P=fresh_();P.ring={x,z,r,a,d};for(let i=0;i<40;i++){const u=a-d*i*3.2/r;P.tr.push([x+Math.sin(u)*r,z+Math.cos(u)*r])}[P.x,P.z]=P.tr[0];P.kinds=muster(n).slice(0,3).map(k=>k==='gyro'||k==='biker'?'buggy':k);L.push(P);return P}
  const flagG=()=>{const m=new T.Mesh(shapeOf('leadFlag',()=>build([-1,1].flatMap(s=>[[C(.09,.15,1.5,5),'#e6dcc0',s*.35,1.7,0,0,0,-s*.4],[C(.03,.1,1.1,5),'#e6dcc0',s*.85,2.75,0,0,0,-s*.5],[C(.02,.08,.9,5),'#e6dcc0',s*.5,2.5,.3,.7,0,-s*.1],[new T.IcosahedronGeometry(.2,1),'#ff2a12',s*1.12,3.3],[new T.IcosahedronGeometry(.15,1),'#ff2a12',s*.5,2.95,.6]]),.04)),MAT);m.castShadow=false;scene.add(m);return m},flags=[];
  function wake(P){// become cars
    P.cars=P.kinds.map((k,i)=>{const q=back(P,(P.truck?16:0)+i*GAP),r=back(P,(P.truck?16:0)+i*GAP+4),e=spawn(k,q[0],q[1],true);e.h=Math.atan2(q[0]-r[0],q[1]-r[1]);e.vx=Math.sin(e.h)*SPEED;e.vz=Math.cos(e.h)*SPEED;e.pat=P;e.row=i;if(!e.small)e.hp=e.max*=1.5;return e});P.n=P.cars.length;const e=P.cars.reduce((a,b)=>b.K.mass>a.K.mass?b:a);P.lead=e;if(P.n>1){e.lead=true;e.hp=e.max*=1.4;P.flag=flags.find(f=>!f.visible)||(flags.push(flagG()),flags[flags.length-1]);P.flag.visible=true}}
  function rest(P){for(const e of P.cars)if(e.alive){e.alive=false;e.m.visible=false}P.kinds=P.cars.filter(e=>e.hp>0).map(e=>e.type);P.cars=[];if(P.flag)P.flag.visible=false;P.flag=null;P.mode='calm';P.aware=0}
  // ---- being seen ----
  function hidden(e){const n=6,y0=e.y+1.8,y1=p.y+1.4;for(let i=1;i<n;i++){const f=i/n;if(terrain(lerp(e.x,p.x,f),lerp(e.z,p.z,f))>lerp(y0,y1,f)+.3)return true}return false}
  // blown sand works both ways: they spot you from half as far, and you cannot make them out past about 150 m
  const see=m=>m*(1-.55*Weather.S.haze);
  const noise=()=>(Rides.current().id==='moth'?.45:1)*(run.load||run.cargo?1.35:1)*(p.b>.3?260:p.speed>24?175:p.speed>11?105:55)*(newbie()?.75:1)*(mood.lamp>.5?.8:1)*(1-.25*Weather.S.rain)*(1-.5*Weather.S.haze)*(1-.7*Math.min(1,storm));
  function alert(P,why){if(P.mode==='chase')return;P.mode='chase';P.aware=1;P.lose=0;P.bang=G.t;run.met=true;for(const e of P.cars)if(e.alive){e.guard=false;e.lost=0}rouse(P);if(!why){Sound.play.roar(1);say_('seen','They have seen you. Fight, or lose them.',WARN,true)}}
  function calm(P){P.ring=null;P.kills=0;P.help=false;P.mode='calm';P.aware=0;P.blind=7;P.lose=0;const c=P.cars.filter(e=>e.alive),e=P.lead&&P.lead.alive?P.lead:c[0];if(!e||!seat(P,e.x,e.z)){for(const q of c){q.flee=true;q.pat=null}P.dead=true;return}for(const q of c){q.guard=true;q.atk=0;q.duck=0}}
  function look(P,dt){if(p.dead)return;
    let d=1e9,e=null;for(const q of P.cars)if(q.alive){const k=Math.hypot(q.x-p.x,q.z-p.z);if(k<d){d=k;e=q}}if(!e)return;P.d=d;P.slow=P.aware>.3;if((P.blind-=dt)>0&&d>30||d>30&&chasing()>15)return;
    const c=((p.x-e.x)*Math.sin(e.h)+(p.z-e.z)*Math.cos(e.h))/(d||1),R=noise()*(c>.25?1:c>-.4?.75:.5);P.vt=(P.vt||0)-dt;if(P.vt<0){P.vt=.2;P.hid=d<R?hidden(e):false}
    const on=d<R&&!P.hid&&!p.dead;P.aware=clamp(P.aware+(on?dt*(.45+2*(1-d/R)):-dt*.3),0,1);if(d<15&&!P.hid)P.aware=1;
    if(P.aware>=1)alert(P);else if(d<see(330)&&!P.hid){P.known=true;if(!hidden(e))say_('spot','Pack ahead. Slow down or go round, and they may miss you.',AMBER)}}
  // ---- the fight. Whoever sees you first calls for help, and it lasts until every one of them is wrecked or you have really got away ----
  let H=null;const SHAKE=7;
  const chasing=()=>{let n=0;for(const P of L)if(P.mode==='chase')for(const e of P.cars)if(e.alive&&!e.flee)n++;return n};
  const waves=P=>P.truck||P.ring||G.mission&&G.mission.kind==='hold'&&!G.homeward?0:newbie()?(save.day===1?0:1):busy()?1:G.L>4?3:2;
  function rouse(P){if(H){if(H.left<1&&!H.calls)H.left=Math.min(1,waves(P));return}H={who:P,t:4,t0:4,left:waves(P),calls:0,lose:0,pay:0,kills:0,far:0}}
  function flare(e){Sound.play.rocket();for(let i=0;i<46;i++)puff(e.x+rr2(.4),e.y+2+i*.9,e.z+rr2(.4),{life:1.6+i*.03,vy:5,vx:rr2(.7),vz:rr2(.7),s:.5,s1:1.7,a:.95,add:.8,c:i>38?'#ffd0a0':'#ff3a20',k:2.4})}
  function call(){const e=H.who.lead&&H.who.lead.alive?H.who.lead:H.who.cars.find(q=>q.alive);if(!H.calls){if(e)flare(e);Coach.shout('They are howling for more!',{c:WARN,big:1,life:2.2})}
    for(const P of L)if(P.mode==='calm'&&P.cars.length&&!P.truck&&!P.ring&&chasing()<13&&Math.hypot(P.x-p.x,P.z-p.z)<480)alert(P,1);
    const P=fresh_();P.kinds=newbie()?['buggy','buggy','buggy','biker','biker','biker']:muster(clamp(2+G.L*.25+H.calls*.4,2.4,4.5)).slice(0,12).map(k=>k==='gyro'?'gunner':k);P.mode='chase';P.help=true;P.aware=1;P.bang=-9;
    for(const k of P.kinds){if(G.foes.length>=CROWD)break;const q=sideSpot(115+Math.random()*25);if(!q)continue;const c=spawn(k,q[0],q[1]),v=Math.max(22,p.speed*1.1);c.h=run.fh;c.vx=Math.sin(run.fh)*v;c.vz=Math.cos(run.fh)*v;c.pat=P;c.row=P.cars.length;P.cars.push(c)}
    if(!P.cars.length){H.t=1;return}P.n=P.cars.length;P.lead=P.cars[0];P.x=P.lead.x;P.z=P.lead.z;L.push(P);Sound.play.horn();H.calls++;H.left--;H.t=H.t0=14}
  function over_(won){if(won){const n=Math.round(H.pay+(H.calls?45*H.calls*loot():0));if(n){G.scrap+=n;run.style+=n}Sound.play.win();Coach.shout((H.calls?'All dead!':'Pack wiped out!')+(n?'  +'+n:''),{c:GOOD,big:1,life:2});const f=Math.sin(p.h),c=Math.cos(p.h);if(H.calls||p.hull<p.maxHull*.6)drop(p.x+f*34,p.z+c*34,true);if(H.calls){drop(p.x+f*40+c*3,p.z+c*40-f*3,'ammo');drop(p.x+f*40-c*3,p.z+c*40+f*3,'boost')}}
    else{for(const P of L)if(P.mode==='chase')calm(P);if(!p.dead){Sound.play.squelch();Coach.shout('You got away!',{c:GOOD,big:1,life:2})}}H=null;wait=newbie()?14:7}
  function fight(dt){if(!H)return;if(p.dead)return over_(false);const n=chasing();
    if(H.left>0){const e=H.who.lead;if(!H.calls&&(!e||!e.alive)){H.left=0;if(n)say('Got the one that howls. No more are coming!',GOOD,true)}
      else if(H.lose<3){H.t-=dt;if(n<2&&H.calls)H.t=Math.min(H.t,1.5);if(H.t<=0&&n<13&&G.foes.length<CROWD-6)call()}}
    if(!n&&(H.left<1||!H.calls))return over_(true);
    let d=1e9,hid=true;for(const P of L)if(P.mode==='chase')for(const e of P.cars)if(e.alive&&!e.flee){const k=Math.hypot(e.x-p.x,e.z-p.z);if(k>420){e.alive=false;e.m.visible=false;continue}if(k<d)d=k;if(hid&&k<200)hid=hidden(e)}
    const q=1-.35*Weather.S.haze;H.lose=clamp(H.lose+(d>165*q?dt:d>110*q?dt*.55:hid&&d>75*q?dt*.5:-dt*1.3),0,SHAKE);if(H.lose>=SHAKE)over_(false)}
  // the number still after you, and how close you are to shaking them
  function tally(g,K){if(!H||p.dead)return;const n=chasing();if(!n)return;const b=Chase.on&&Chase.box('radio'),s=clamp(K.H/393,.85,1.25),x=b?b.x:Math.max(K.pad||0,8)+6,y=b?b.y+b.h+6*s:58*s,lose=H.lose>.6,call_=H.left>0&&!H.calls,t=lose?'Losing them':call_?'Calling for help':H.left>0?'More coming':'After you',f=lose?H.lose/SHAKE:call_?1-H.t/H.t0:0;
    g.save();g.font=15*s+'px "Patrick Hand SC",cursive';const w=46*s+g.measureText(t).width+8*s,h=24*s;g.fillStyle=lose?'rgba(28,52,26,.85)':'rgba(96,20,12,.85)';g.beginPath();g.rect(x,y,w,h);g.fill();if(f>0){g.fillStyle=lose?'rgba(132,199,92,.55)':'rgba(255,90,50,.5)';g.fillRect(x,y,w*f,h)}g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=1.6;g.strokeRect(x,y,w,h);Meet.icon(g,'raider',x+13*s,y+h/2,7*s,'#ff4326');g.fillStyle='#fff6e0';g.textAlign='left';g.fillText(n,x+25*s,y+h*.72);g.fillText(t,x+44*s,y+h*.72);g.restore()}
  // ---- every step ----
  function step(dt){
    if(G.lesson)return;if((wait-=dt)<0){wait=1.6;L=L.filter(P=>{const far=P.mode!=='chase'&&Math.hypot(P.x-p.x,P.z-p.z)>1450&&!P.truck&&!P.ring||landAt(P.x,P.z)!==run.land&&!P.cars.length&&!P.ring;if(far&&P.cars.length)rest(P);return!far});if(L.filter(P=>!P.truck&&!P.ring&&!P.dead&&!P.help).length<want()&&!H)add(560,1150)}
    for(const P of L){
      const alive=P.cars.filter(e=>e.alive&&!e.flee);
      if(P.cars.length&&!alive.length){P.dead=true;if(P.n>1&&P.kills){const n=Math.round((40+6*P.n)*loot()*Math.min(1,P.kills/P.n+.2));if(H)H.pay+=n*.45;else{G.scrap+=n;run.style+=n;say('Pack wiped out.  +'+n,GOOD)}}}
      if(P.dead){if(P.flag)P.flag.visible=false;P.flag=null;continue}
      if(P.mode==='calm'){const e=P.cars[0]&&alive[0];if(!e||Math.hypot(e.x-P.x,e.z-P.z)<46||P.truck)drive(P,dt)}else{const e=alive.reduce((a,b)=>Math.hypot(b.x-p.x,b.z-p.z)<Math.hypot(a.x-p.x,a.z-p.z)?b:a);P.x=e.x;P.z=e.z}
      const d=Math.hypot(P.x-p.x,P.z-p.z);if(!P.cars.length){if(d<NEAR&&want())wake(P);continue}if(P.mode==='calm'&&d>FAR){rest(P);continue}
      if(P.flag){const e=P.lead;P.flag.visible=e.alive;if(e.alive){P.flag.position.set(e.x-Math.sin(e.h)*1.2,e.y+(e.K.mass>1.8?1.6:.9),e.z-Math.cos(e.h)*1.2);P.flag.rotation.y=e.h+Math.PI+Math.sin(G.t*9+e.ph)*.25}}
      if(P.mode==='calm')look(P,dt);
}
    L=L.filter(P=>!P.dead);fight(dt)}
  // where a car on patrol steers: [x, z, speed]
  function aim(e){const P=e.pat,q=back(P,(P.truck?16:0)+e.row*GAP);const d=Math.hypot(q[0]-e.x,q[1]-e.z);return[q[0],q[1],P.slow?4:clamp((P.ring?PACE:SPEED)+(d-14)*.5,3,24)]}
  // a car of a patrol was wrecked. Without the leader the rest lose their nerve
  function down(e){const P=e.pat;if(!P)return;P.kills=(P.kills||0)+1;if(!e.lead)return;const called=H&&H.calls;Craft.leader(e.x,e.z);drop(e.x+rr2(3),e.z+rr2(3),true);const c=P.cars.filter(q=>q.alive&&q!==e);if(!c.length)return;let n=0;for(const q of c){q.guard=false;if(!called&&(q.hp/q.max<.5||Math.random()<.4)){q.flee=true;n++}}if(P.mode!=='chase')alert(P,1);if(n){say_('lead','Leader down. The others are running!',GOOD,true);award(14*loot())}}
  // hit before they knew you were there
  function surprise(e,n){const P=e.pat;if(P.mode==='chase')return n;alert(P,1);if(!p.dead&&Math.hypot(e.x-p.x,e.z-p.z)<170){award(10*loot());const k=Rides.current().id==='moth'?5:3;run.toast={t:1.8,s:'Ambush! '+k+' times the damage'};Sound.play.pickup();return n*k}return n}
  // ---- on screen: an eye over each patrol you can see, filling up as they notice you ----
  function draw(g,K){
    if(G.lesson||p.dead)return;tally(g,K);g.save();g.lineJoin='round';for(const P of L){const radio=H&&H.who===P&&H.left>0&&!H.calls;const e=P.lead&&P.lead.alive?P.lead:P.cars.find(q=>q.alive);if(!e||!P.known&&P.aware<=0)continue;const ch=P.mode==='chase';if(ch&&G.t-P.bang>1.6&&!radio)continue;const d=Math.hypot(e.x-p.x,e.z-p.z);if(d>see(360))continue;const s=project(e.x,e.y+4.2,e.z);if(s.behind||s.x<20||s.x>K.W-20)continue;
      const r=clamp(1500/(d+60),7,12)*(K.H>500?1.15:1),x=s.x,y=clamp(s.y-r,K.H*.2,K.H*.7),a=radio?1-H.t/H.t0:ch?1:P.aware,c=ch?'#ff4a2a':a>.02?'#ffb84a':'#f0dfb6';
      g.globalAlpha=ch?1:a>.02?.95:.7;g.fillStyle='rgba(30,19,16,.6)';g.beginPath();g.arc(x,y,r*1.45,0,7);g.fill();if(a>.02){g.strokeStyle=c;g.lineWidth=2.6;g.beginPath();g.arc(x,y,r*1.45,-Math.PI/2,-Math.PI/2+TAU*a);g.stroke()}
      if(ch){g.fillStyle=c;g.font=r*2.2+'px "Patrick Hand SC",cursive';g.textAlign='center';g.fillText('!',x,y+r*.75)}else{g.strokeStyle=c;g.lineWidth=1.7;g.beginPath();g.moveTo(x-r,y);g.quadraticCurveTo(x,y-r*1.15,x+r,y);g.quadraticCurveTo(x,y+r*1.15,x-r,y);g.stroke();g.fillStyle=c;g.beginPath();g.arc(x,y,r*.32,0,7);g.fill()}}
    g.restore()}
  const marks=()=>{const far=Craft.has('lens');return L.filter(P=>P.mode==='calm'&&!P.dead&&(far?Math.hypot(P.x-p.x,P.z-p.z)<700:P.known&&P.cars.length&&P.d<see(360)))};
  return{begin,clear,step,aim,down,surprise,draw,escort,ring,marks,alert,get fight(){return H},get list(){return L}};
})();
