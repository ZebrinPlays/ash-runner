// Raiders live out there now: small patrols drive the roads whether you meet them or not. They can be spotted, avoided, ambushed and shaken off.
// Far away a patrol is only a point moving along a road. Near you it becomes real cars.
const Patrols=(()=>{
  const NEAR=430,FAR=580,SPEED=13,PACE=7,GAP=12;let L=[],wait=0;
  const say_=(k,t,c,u)=>{save.pt=save.pt||{};const n=save.pt[k]||0;if(n>2)return;if(!G.radio||u){save.pt[k]=n+1;store();say(t,c,u)}};
  // ---- roads ----
  // is the stretch of road k (v: north-south) from crossing a to crossing b one you can drive, all inside one land
  function good(v,k,a,b){if(Math.max(Math.abs(k),Math.abs(a),Math.abs(b))>RN)return false;let l=-1;for(let i=0;i<=4;i++){const t=(a+(b-a)*i/4)*S,o=v?roadV(k,t):roadH(k,t),x=v?o:t,z=v?t:o,q=landAt(x,z);if(l<0)l=q;if(q!==l||EDGE<CLIFF+20||Math.hypot(x,z)<460)return false}return true}
  const spot=P=>P.v?[roadV(P.k,P.s),P.s]:[P.s,roadH(P.k,P.s)];
  function turn(P){const j=P.to,k=P.k,o=[];if(good(P.v,k,j,j+P.dir))o.push([P.v,k,P.dir],[P.v,k,P.dir]);for(const d of[-1,1])if(good(!P.v,j,k,k+d))o.push([!P.v,j,d]);if(!o.length){P.dir=-P.dir;P.to=j+P.dir;return}const[x,z]=spot(P),[v,n,d]=pick(o);if(v!==P.v)P.s=v?z:x;P.v=v;P.k=n;P.dir=d;P.to=Math.round(P.s/S)+d}
  function drive(P,dt){if(P.ring){const q=P.ring;q.a+=q.d*PACE/q.r*(P.slow?.4:1)*dt;P.x=q.x+Math.sin(q.a)*q.r;P.z=q.z+Math.cos(q.a)*q.r;trail(P);return}if(P.truck){if(!P.truck.alive)P.truck=null;else{P.x=P.truck.x;P.z=P.truck.z;trail(P);return}if(!seat(P,P.x,P.z))P.dead=true;return}
    P.s+=P.dir*SPEED*(P.slow?.35:1)*dt;if((P.s-P.to*S)*P.dir>0)turn(P);[P.x,P.z]=spot(P);trail(P)}
  function trail(P){const t=P.tr,a=t[0];if(!a||Math.hypot(a[0]-P.x,a[1]-P.z)>3){t.unshift([P.x,P.z]);if(t.length>44)t.length=44}}
  const back=(P,m)=>P.tr[Math.min(P.tr.length-1,Math.round(m/3.2))]||[P.x,P.z];
  // put a patrol onto the nearest drivable road
  function seat(P,x,z){let b=null,bd=1e9;for(const v of[true,false])for(const e of[0,-1,1]){const k=Math.round((v?x:z)/S)+e,t=v?z:x,a=Math.floor(t/S);if(!good(v,k,a,a+1))continue;const d=Math.abs((v?roadV(k,t):roadH(k,t))-(v?x:z));if(d<bd){bd=d;b=[v,k,t,a]}}if(!b)return false;const[v,k,t,a]=b,d=Math.random()<.5?-1:1;Object.assign(P,{v,k,s:t,dir:d,to:d>0?a+1:a});[P.x,P.z]=spot(P);P.tr=[];for(let i=0;i<40;i++){const u=t-d*i*3.2;P.tr.push(v?[roadV(k,u),u]:[u,roadH(k,u)])}return true}
  const size=l=>clamp(1.5+l*.26+Math.random()*.8,2,4);
  const fresh_=()=>({x:0,z:0,tr:[],cars:[],kinds:null,aware:0,mode:'calm',blind:0,lose:0,n:0,flag:null,slow:false});
  // ---- from the start of a run ----
  function begin(){clear();wait=0;if(G.lesson)return;for(let i=0;i<7;i++)add(520,1500)}
  function clear(){for(const P of L)if(P.flag)P.flag.visible=false;L=[]}
  const want=()=>G.lesson||save.day===1&&!G.free&&G.got<1?0:Regions.calm(p.x,p.z)?1:G.L<1.5?2:3;// finished regions are quieter
  function add(lo,hi){for(let i=0;i<12;i++){const a=Math.random()*TAU,d=lo+Math.random()*(hi-lo),x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d;if(Math.max(Math.abs(x),Math.abs(z))>HALF-500||landAt(x,z)!==landAt(p.x,p.z)||Regions.calm(x,z)&&Math.random()<.7||L.some(P=>Math.hypot(P.x-x,P.z-z)<430))continue;const P=fresh_();if(!seat(P,x,z)||Math.hypot(P.x-p.x,P.z-p.z)<lo*.9||Math.hypot(P.x,P.z)<480)continue;const l=G.L;G.L=danger(P.x,P.z);P.kinds=muster(size(G.L)).slice(0,5);G.L=l;if(save.day===1)P.kinds=['buggy','buggy'];P.kinds=P.kinds.map(k=>k==='gyro'?'gunner':k);L.push(P);return P}}
  // cars that keep a supply truck company
  function escort(truck,n){const P=fresh_();P.truck=truck;P.x=truck.x;P.z=truck.z;const d=truck.dir||1,v=truck.axis;for(let i=0;i<40;i++){const u=truck.s-d*i*3.2;P.tr.push(v?[roadV(truck.k,u),u]:[u,roadH(truck.k,u)])}P.kinds=muster(n).slice(0,5).map(k=>k==='gyro'?'gunner':k);L.push(P);return P}
  // guards going round a camp instead of along a road, until something upsets them
  function ring(x,z,r,a,d,n){const P=fresh_();P.ring={x,z,r,a,d};for(let i=0;i<40;i++){const u=a-d*i*3.2/r;P.tr.push([x+Math.sin(u)*r,z+Math.cos(u)*r])}[P.x,P.z]=P.tr[0];P.kinds=muster(n).slice(0,3).map(k=>k==='gyro'||k==='biker'?'buggy':k);L.push(P);return P}
  const flagG=()=>{const m=new T.Mesh(shapeOf('leadFlag',()=>build([[C(.05,.06,3.6,5),'#2b1f1a',0,1.8],[B(.06,.95,1.5),'#d8341c',0,3.1,.8],[B(.07,.3,.5),'#f0dfb6',0,3.1,.8]],.04)),MAT);m.castShadow=false;scene.add(m);return m},flags=[];
  function wake(P){// become cars
    P.cars=P.kinds.map((k,i)=>{const q=back(P,(P.truck?16:0)+i*GAP),r=back(P,(P.truck?16:0)+i*GAP+4),e=spawn(k,q[0],q[1],true);e.h=Math.atan2(q[0]-r[0],q[1]-r[1]);e.vx=Math.sin(e.h)*SPEED;e.vz=Math.cos(e.h)*SPEED;e.pat=P;e.row=i;e.hp=e.max*=1.5;return e});P.n=P.cars.length;const e=P.cars.reduce((a,b)=>b.K.mass>a.K.mass?b:a);P.lead=e;if(P.n>1){e.lead=true;e.hp=e.max*=1.4;P.flag=flags.find(f=>!f.visible)||(flags.push(flagG()),flags[flags.length-1]);P.flag.visible=true}}
  function rest(P){for(const e of P.cars)if(e.alive){e.alive=false;e.m.visible=false}P.kinds=P.cars.filter(e=>e.hp>0).map(e=>e.type);P.cars=[];if(P.flag)P.flag.visible=false;P.flag=null;P.mode='calm';P.aware=0}
  // ---- being seen ----
  function hidden(e){const n=6,y0=e.y+1.8,y1=p.y+1.4;for(let i=1;i<n;i++){const f=i/n;if(terrain(lerp(e.x,p.x,f),lerp(e.z,p.z,f))>lerp(y0,y1,f)+.3)return true}return false}
  // blown sand works both ways: they spot you from half as far, and you cannot make them out past about 150 m
  const see=m=>m*(1-.55*Weather.S.haze);
  const noise=()=>(Rides.current().id==='moth'?.45:1)*(run.load||run.cargo?1.35:1)*(p.b>.3?200:p.speed>24?135:p.speed>11?95:55)*(mood.lamp>.5?.8:1)*(1-.25*Weather.S.rain)*(1-.5*Weather.S.haze)*(1-.7*Math.min(1,storm));
  function alert(P,why){if(P.mode==='chase')return;P.mode='chase';P.aware=1;P.lose=0;P.bang=G.t;run.met=true;for(const e of P.cars)if(e.alive){e.guard=false;e.lost=0}if(!why){Sound.play.honk(1);say_('seen','They have seen you. Fight, or lose them.',WARN,true)}}
  function calm(P){P.ring=null;P.mode='calm';P.aware=0;P.blind=7;P.lose=0;const c=P.cars.filter(e=>e.alive),e=P.lead&&P.lead.alive?P.lead:c[0];if(!e||!seat(P,e.x,e.z)){for(const q of c){q.flee=true;q.pat=null}P.dead=true;return}for(const q of c){q.guard=true;q.atk=0;q.duck=0}if(p.dead)return;Sound.play.squelch();say_('lost','You lost them.',GOOD)}
  function look(P,dt){if(p.dead)return;
    let d=1e9,e=null;for(const q of P.cars)if(q.alive){const k=Math.hypot(q.x-p.x,q.z-p.z);if(k<d){d=k;e=q}}if(!e)return;P.d=d;P.slow=P.aware>.3;if((P.blind-=dt)>0&&d>30)return;
    const c=((p.x-e.x)*Math.sin(e.h)+(p.z-e.z)*Math.cos(e.h))/(d||1),R=noise()*(c>.25?1:c>-.4?.75:.5);P.vt=(P.vt||0)-dt;if(P.vt<0){P.vt=.2;P.hid=d<R?hidden(e):false}
    const on=d<R&&!P.hid&&!p.dead;P.aware=clamp(P.aware+(on?dt*(.45+2*(1-d/R)):-dt*.3),0,1);if(d<15&&!P.hid)P.aware=1;
    if(P.aware>=1)alert(P);else if(d<see(330)&&!P.hid){P.known=true;if(!hidden(e))say_('spot','Patrol ahead. Slow down or go round, and they may miss you.',AMBER)}}
  // ---- every step ----
  function step(dt){
    if(G.lesson)return;if((wait-=dt)<0){wait=2.5;L=L.filter(P=>{const far=Math.hypot(P.x-p.x,P.z-p.z)>1750&&!P.truck&&!P.ring||landAt(P.x,P.z)!==run.land&&!P.cars.length&&!P.ring;if(far&&P.cars.length)rest(P);return!far});if(L.filter(P=>!P.truck&&!P.ring&&!P.dead).length<want())add(720,1350)}
    for(const P of L){
      const alive=P.cars.filter(e=>e.alive&&!e.flee);
      if(P.cars.length&&!alive.length){P.dead=true;if(P.n>1&&P.kills){const n=Math.round((45+38*P.n)*loot()*Math.min(1,P.kills/P.n+.2));G.scrap+=n;run.style+=n;say('Patrol beaten.  +'+n,GOOD)}}
      if(P.dead){if(P.flag)P.flag.visible=false;P.flag=null;continue}
      if(P.mode==='calm'){const e=P.cars[0]&&alive[0];if(!e||Math.hypot(e.x-P.x,e.z-P.z)<46||P.truck)drive(P,dt)}else{const e=alive.reduce((a,b)=>Math.hypot(b.x-p.x,b.z-p.z)<Math.hypot(a.x-p.x,a.z-p.z)?b:a);P.x=e.x;P.z=e.z}
      const d=Math.hypot(P.x-p.x,P.z-p.z);if(!P.cars.length){if(d<NEAR&&want())wake(P);continue}if(P.mode==='calm'&&d>FAR){rest(P);continue}
      if(P.flag){const e=P.lead;P.flag.visible=e.alive;if(e.alive){P.flag.position.set(e.x-Math.sin(e.h)*1.2,e.y+(e.K.mass>1.8?1.6:.9),e.z-Math.cos(e.h)*1.2);P.flag.rotation.y=e.h+Math.PI+Math.sin(G.t*9+e.ph)*.25}}
      if(P.mode==='calm')look(P,dt);
      else{const hid=alive.every(e=>hidden(e));const q=1-.35*Weather.S.haze;P.lose+=d>150*q||hid&&d>55*q?dt:d>90*q?dt*.6:d>62*q?dt*.2:-dt*.8;P.lose=Math.max(0,P.lose);if(P.lose>4.5||p.dead)calm(P)}}
    L=L.filter(P=>!P.dead)}
  // where a car on patrol steers: [x, z, speed]
  function aim(e){const P=e.pat,q=back(P,(P.truck?16:0)+e.row*GAP);const d=Math.hypot(q[0]-e.x,q[1]-e.z);return[q[0],q[1],P.slow?4:clamp((P.ring?PACE:SPEED)+(d-14)*.5,3,24)]}
  // a car of a patrol was wrecked. Without the leader the rest lose their nerve
  function down(e){const P=e.pat;if(!P)return;P.kills=(P.kills||0)+1;if(!e.lead)return;Craft.leader(e.x,e.z);drop(e.x+rr2(3),e.z+rr2(3),true);const c=P.cars.filter(q=>q.alive&&q!==e);if(!c.length)return;let n=0;for(const q of c){q.guard=false;if(q.hp/q.max<.5||Math.random()<.7){q.flee=true;n++}}if(P.mode!=='chase')alert(P,1);if(n){say_('lead','Leader down. The others are running!',GOOD,true);award(14*loot())}}
  // hit before they knew you were there
  function surprise(e,n){const P=e.pat;if(P.mode==='chase')return n;alert(P,1);if(!p.dead&&Math.hypot(e.x-p.x,e.z-p.z)<170){award(10*loot());const k=Rides.current().id==='moth'?5:3;run.toast={t:1.8,s:'Ambush! '+k+' times the damage'};Sound.play.pickup();return n*k}return n}
  // ---- on screen: an eye over each patrol you can see, filling up as they notice you ----
  function draw(g,K){
    if(G.lesson||p.dead)return;g.save();g.lineJoin='round';for(const P of L){const e=P.lead&&P.lead.alive?P.lead:P.cars.find(q=>q.alive);if(!e||!P.known&&P.aware<=0)continue;const ch=P.mode==='chase';if(ch&&G.t-P.bang>1.6)continue;const d=Math.hypot(e.x-p.x,e.z-p.z);if(d>see(360))continue;const s=project(e.x,e.y+4.2,e.z);if(s.behind||s.x<20||s.x>K.W-20)continue;
      const r=clamp(1500/(d+60),7,12)*(K.H>500?1.15:1),x=s.x,y=clamp(s.y-r,K.H*.2,K.H*.7),a=ch?1:P.aware,c=ch?'#ff4a2a':a>.02?'#ffb84a':'#f0dfb6';
      g.globalAlpha=ch?1:a>.02?.95:.7;g.fillStyle='rgba(30,19,16,.6)';g.beginPath();g.arc(x,y,r*1.45,0,7);g.fill();if(a>.02){g.strokeStyle=c;g.lineWidth=2.6;g.beginPath();g.arc(x,y,r*1.45,-Math.PI/2,-Math.PI/2+TAU*a);g.stroke()}
      if(ch){g.fillStyle=c;g.font=r*2.2+'px "Patrick Hand SC",cursive';g.textAlign='center';g.fillText('!',x,y+r*.75)}else{g.strokeStyle=c;g.lineWidth=1.7;g.beginPath();g.moveTo(x-r,y);g.quadraticCurveTo(x,y-r*1.15,x+r,y);g.quadraticCurveTo(x,y+r*1.15,x-r,y);g.stroke();g.fillStyle=c;g.beginPath();g.arc(x,y,r*.32,0,7);g.fill()}}
    g.restore()}
  const marks=()=>{const far=Craft.has('lens');return L.filter(P=>P.mode==='calm'&&!P.dead&&(far?Math.hypot(P.x-p.x,P.z-p.z)<700:P.known&&P.cars.length&&P.d<see(360)))};
  return{begin,clear,step,aim,down,surprise,draw,escort,ring,marks,alert,get list(){return L}};
})();
