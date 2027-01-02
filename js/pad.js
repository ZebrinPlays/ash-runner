// The driving controls on the glass: a steering wheel for one thumb, and gas, brake, boost and missile buttons for the other.
// A finger is kept in the game's own list of touches, so whatever clears that list (pausing, a shop, a card) lets go of every button too.
const Pad=(()=>{
  const INK='#2b1a17',PAPER='#f3e3bf',HAND='"Patrick Hand SC",sans-serif',FEET=['gas','brake','boost','gun','fire'];
  const I={s:0,gas:false,brake:false,boost:false,gun:false,keys:false},press={gas:0,brake:0,boost:0,gun:0,fire:0,wheel:0};
  let R={},L=null,was='',gap=[0,0],allow=null,key=0;
  const on=()=>OPT.pad!=='slide',may=k=>(k!=='gun'||!OPT.auto)&&(!allow||allow.includes(k));
  // ---- where things go: all of it in the lower half, clear of the island at the sides and the home bar underneath ----
  function fit(l){
    L=l;const seat=OPT.view==='seat',k=[L.W,L.H,L.Y,L.pad,seat,OPT.pad,OPT.size,OPT.swap,OPT.auto].join();if(k===was)return;was=k;R={};gap=[0,L.W];if(!on())return;
    const{W,H}=L,z=OPT.size/100,s=clamp(H/393,.86,1.35),edge=L.pad+(L.pad>20?4:10),low=L.Y-(L.Y<H?2:8),room=low-H*.5-2,tall=room*clamp(1+(z-1)*.7,.85,1),space=8*s;
    const d=clamp(66*s*z,60,Math.max(60,tall*.44)),w=clamp((seat?64:72)*s*z,60,seat?66*s:96*s),h=tall-d-space,beside=Math.max(w,d)+space,mid=edge+Math.max(w,d)/2;
    const box=(c,y,w,h,round)=>({x:(OPT.swap?c:W-c)-w/2,y,w,h,round});
    if(seat&&L.land){const a=L.dashY+13*L.u,b=L.H-3,t=b-a,D_=clamp(t*.37*Math.sqrt(z),48,t*.42),g_=t-D_-7*s,w1=clamp(74*s*z,62,84*s),w2=clamp(56*s*z,50,64*s),e_=Math.max(edge,L.pad+12),c1=e_+w2/2,c2=e_+w2+14*s+w1/2;R.gas=box(c1,b-g_,w2,g_);R.brake=box(c2,b-g_,w1,g_*.84);R.boost=box(c1,a,D_,D_,1);R.gun=box(c2,a,D_,D_,1);R.fire=OPT.auto?{...R.gun}:box(c2+w1/2+D_*.55+4,a,D_*.9,D_*.9,1)}else{
    // measured from the outer edge inwards, then turned round for anyone who steers with the right thumb
    R.gas=box(mid,low-h,w,h);R.brake=box(mid+beside,low-h,w,h);R.boost=box(mid,low-h-space-d,d,d,1);R.gun=box(mid+beside,low-h-space-d,d,d,1);{const q=Math.max(50,d*.8);R.fire=box(mid+beside+d/2+space+q/2,low-h-space-d+(d-q)*.35,q,q,1);if(OPT.auto)R.fire={...R.gun}}}
    if(seat){const[X,Y,q]=L.A.wheel,r=112*q*L.u;R.wheel={x:W/2+X*L.u-r,y:L.Y+Y*L.u-r,w:r*2,h:r*2,round:1}}
    else{const r=clamp(150*s*z,112,room)/2,c=edge+r;R.wheel={x:(OPT.swap?W-c:c)-r,y:low-r*2,w:r*2,h:r*2,round:1}}
    const a=OPT.swap?R.brake:R.wheel,b=OPT.swap?R.wheel:R.brake,f=OPT.swap?R.gun:null,e=OPT.swap?null:R.gun;gap=[Math.max(a.x+a.w,f?f.x+f.w:0),Math.min(b.x,e?e.x:W)]}
  // ---- fingers ----
  // how far outside a button a finger is. The screen edge beyond a button counts as the button
  function away(k,x,y){const b=R[k],cx=b.x+b.w/2,cy=b.y+b.h/2,out=k==='gas'||k==='boost'?(OPT.swap?x<cx:x>cx):false;let dx=out?0:Math.abs(x-cx),dy=Math.abs(y-cy);if(b.round)return Math.max(0,Math.hypot(dx,dy)-b.w/2);dx=Math.max(0,dx-b.w/2);dy=y>cy?0:Math.max(0,dy-b.h/2);return Math.hypot(dx,dy)}
  function nearest(x,y,fire){let b=null,bd=16;for(const k of FEET){if(k==='fire'&&!fire||!may(k))continue;const d=away(k,x,y);if(d<bd){bd=d;b=k}}return b}
  const span=()=>clamp(R.wheel.w*.48,54,84)*100/OPT.turn;
  function turn(t,x){
    if(t.slide){const w=span()*.9,d=x-t.x;if(Math.abs(d)>w)t.x=x-Math.sign(d)*w}// the middle follows a thumb that goes too far, so turning back answers at once
    const q=(x-t.x)/span(),dead=t.slide?.05:.09,a=Math.abs(q);t.s=a<dead?0:Math.sign(q)*Math.min(1,(a-dead)/(.95-dead))}
  function down(id,x,y){
    const steer=x<L.W/2===!OPT.swap;
    if(steer){if(!may('wheel'))return;const b=R.wheel,cx=b.x+b.w/2,t=touches[id]={wheel:1,side:-1,s:0,slide:Math.hypot(x-cx,y-b.y-b.h/2)>b.w/2+14,x:cx};if(t.slide)t.x=x;turn(t,x);t.n=++key;return}
    const k=nearest(x,y,true);touches[id]={side:1,k,foot:k!=='fire'};if(k){buzz(k==='fire'?20:9);if(k==='fire')fireRocket()}}
  // a thumb can slide from pedal to pedal. It has to really reach the next one, so gas never creeps into boost, and no slide ever fires a missile
  function move(id,x,y){
    const t=touches[id];if(!t)return;if(t.wheel)return turn(t,x);const k=nearest(x,y,false),c=t.k;if(k===c)return;
    const d=c?away(c,x,y):99;if(k&&(!c||away(k,x,y)<1&&d>3)){t.k=k;t.foot=true;buzz(9)}else if(c&&d>48)t.k=null}
  function lift(id){delete touches[id]}
  // ---- what the driver is asking for right now, fingers and keys together ----
  let ks=0;
  function read(dt){
    let g=false,b=false,o=false,u=!!keys.gun&&may('gun'),s=0,n=-1;for(const i in touches){const t=touches[i];if(t.wheel||t.side<0){if((t.n||0)>n){n=t.n||0;s=t.s}}else if(t.k==='gas')g=true;else if(t.k==='brake')b=true;else if(t.k==='boost')o=true;else if(t.k==='gun')u=true}
    const kg=!!keys.up&&may('gas'),kb=!!keys.down&&may('brake'),ko=!!keys.boost&&may('boost'),want=may('wheel')?(keys.right?1:0)-(keys.left?1:0):0;
    // keys are all or nothing, so they wind the wheel on over a moment: a quick tap is a small correction
    ks=want?(ks*want<0?0:ks)+want*4.2*dt:0;ks=clamp(ks,-1,1);if(want)s=Math.abs(ks)<.35?want*.35:ks;
    I.s=s;I.gas=g||kg;I.brake=b||kb;I.boost=o||ko;I.gun=u;I.keys=kg||kb||ko;return I}
  // ---- painting: each button is drawn once in ink on paper and kept as a picture, because this runs every frame ----
  let art={},artKey='';
  const loop_=(g,P)=>{const n=P.length;g.beginPath();for(let i=0;i<=n;i++){const a=P[i%n],b=P[(i+1)%n],x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;i?g.quadraticCurveTo(a[0],a[1],x,y):g.moveTo(x,y)}g.closePath()};
  const ink=(g,w=2.2)=>{g.lineJoin=g.lineCap='round';g.strokeStyle=INK;g.lineWidth=w;g.stroke()};
  function picture(w,h,d,f){const c=document.createElement('canvas'),m=6;c.width=Math.ceil((w+m*2)*d);c.height=Math.ceil((h+m*2)*d);const g=c.getContext('2d');g.scale(d,d);g.translate(m+w/2,m+h/2);f(g,w,h);c.m=m;c.w_=w+m*2;c.h_=h+m*2;return c}
  // a shape with a slightly unsteady hand: n 2 is a circle, higher is squarer
  function blob(r,w,h,n,thin=0,wob=.8){const P=[],N=n>2?44:30;for(let i=0;i<N;i++){const a=i/N*6.2832,c=Math.cos(a),s=Math.sin(a),y=Math.sign(s)*Math.pow(Math.abs(s),2/n)*h/2;P.push([Math.sign(c)*Math.pow(Math.abs(c),2/n)*w/2*(1-thin*(.5-y/h))+(r()-.5)*wob,y+(r()-.5)*wob])}return P}
  const word=(g,t,y,z,c,back)=>{g.font=z+'px '+HAND;g.textAlign='center';g.lineJoin='round';g.lineWidth=3.4;g.strokeStyle=back;g.strokeText(t,0,y);g.fillStyle=c;g.fillText(t,0,y)};
  const hatch=(g,r,w,h)=>{g.save();g.clip();g.strokeStyle='rgba(43,26,23,.26)';g.lineWidth=1.3;for(let i=0;i<7;i++){const x=w*(.14+i*.07)+r();g.beginPath();g.moveTo(x+h*.2,h*.02+i*h*.03);g.lineTo(x-h*.12,h*.52);g.stroke()}g.restore()};
  const shell=(g,r)=>{g.beginPath();g.moveTo(0,-r*.95);g.quadraticCurveTo(r*.42,-r*.4,r*.28,r*.42);g.lineTo(r*.6,r*.86);g.lineTo(-r*.6,r*.86);g.lineTo(-r*.28,r*.42);g.quadraticCurveTo(-r*.42,-r*.4,0,-r*.95);g.closePath()};
  const flame=(g,r)=>{g.beginPath();g.moveTo(0,-r);g.bezierCurveTo(r*.15,-r*.45,r*.78,-r*.2,r*.62,r*.42);g.bezierCurveTo(r*.5,r*.95,-r*.5,r*.95,-r*.62,r*.42);g.bezierCurveTo(-r*.72,-r*.02,-r*.34,-r*.14,-r*.3,-r*.5);g.bezierCurveTo(-r*.1,-r*.4,-r*.02,-r*.6,0,-r);g.closePath()};
  const FACE={gas:['#c9d19a','#86a84a'],brake:['#e9ab8c','#cf4a2c'],boost:['#f2bd72','#ff8f2e','#b3a58c'],fire:['#8fae5a','#5f7f2e','#a08f7c'],gun:['#d8644a','#a82c18','#b3a58c']};
  function pedal(k,i){return(g,w,h)=>{const r=seeded(k==='gas'?3:8),z=Math.min(21,w*.31);loop_(g,blob(r,w-3,h-3,6,k==='gas'?.1:.04));g.fillStyle=FACE[k][i];g.fill();hatch(g,r,w,h);loop_(g,blob(seeded(k==='gas'?3:8),w-3,h-3,6,k==='gas'?.1:.04));ink(g,2.6);loop_(g,blob(r,w-12,h-12,6,k==='gas'?.1:.04,1.2));ink(g,1);
    // the rubber ribs
    const a=-h/2+15,b=h/2-z*1.35-9,n=Math.max(2,Math.round((b-a)/13));for(let q=0;q<=n;q++){const y=a+(b-a)*q/n;g.beginPath();g.moveTo(-w*.28,y+(r()-.5)*1.6);g.quadraticCurveTo(0,y+(r()-.5)*3,w*.28,y+(r()-.5)*1.6);g.strokeStyle=i?'rgba(43,26,23,.8)':'rgba(43,26,23,.62)';g.lineWidth=4.2;g.lineCap='round';g.stroke()}
    word(g,k,h/2-11,z,i?'#fff6e0':INK,i?INK:FACE[k][i])}}
  function knob(k,i){return(g,w)=>{const r=seeded(k==='fire'?5:11),c=FACE[k][i];loop_(g,blob(r,w-3,w-3,2));g.fillStyle=c;g.fill();hatch(g,r,w,w);loop_(g,blob(r,w-3,w-3,2));ink(g,2.6);loop_(g,blob(r,w-15,w-15,2,0,1.1));ink(g,1);
    if(k==='boost'){g.save();g.translate(0,-w*.14);flame(g,w*.21);g.fillStyle=i===2?'#d8c9a8':'#fff0cf';g.fill();ink(g,1.9);g.translate(0,w*.06);flame(g,w*.09);g.fillStyle=i===2?'#a08f7c':'#c2452d';g.fill();g.restore();word(g,i===2?'empty':'boost',w*.24,w*.27,i===1?'#fff6e0':INK,i===1?INK:c)}
    else if(k==='gun'){g.save();g.translate(0,-w*.12);for(const x of[-.15,0,.15]){const y=Math.abs(x)*w*.35;g.beginPath();g.moveTo(w*(x-.05),y+w*.17);g.lineTo(w*(x-.05),y-w*.06);g.quadraticCurveTo(w*x,y-w*.26,w*(x+.05),y-w*.06);g.lineTo(w*(x+.05),y+w*.17);g.closePath();g.fillStyle='#fff0cf';g.fill();ink(g,1.9)}g.restore();word(g,i===2?'hot':'fire',w*.27,w*.27,i===1?'#fff6e0':INK,i===1?INK:c)}
    else{g.save();g.translate(-w*.11,-w*.01);g.rotate(.42);shell(g,w*.27);g.fillStyle=i===2?'#d0c2a4':'#fff0cf';g.fill();ink(g,1.9);g.restore()}}}
  // a wheel off something old: a taped paper rim, three spokes, and a red mark at the top so you can see it turn
  function rim(g,w){const r=seeded(21),q=w/2-3,t=w*.115;const ring=()=>{loop_(g,blob(seeded(4),q*2,q*2,2,0,1.2))};
    g.beginPath();g.arc(0,0,q-t*.5,0,6.2832);g.strokeStyle=PAPER;g.lineWidth=t;g.stroke();
    for(const a of[.1,3.04,1.571]){g.save();g.rotate(a);g.beginPath();g.moveTo(q*.2,-t*.55);g.lineTo(q-t+1,-t*.36);g.lineTo(q-t+1,t*.36);g.lineTo(q*.2,t*.55);g.closePath();g.fillStyle='#e3cf9f';g.fill();ink(g,1.9);for(const x of[.5,.66]){g.beginPath();g.arc(q*x,0,2,0,6.2832);ink(g,1.3)}g.restore()}
    g.save();g.beginPath();g.arc(0,0,q,0,6.2832);g.arc(0,0,q-t,0,6.2832,true);g.clip();g.fillStyle='#c2452d';g.beginPath();g.moveTo(0,0);g.arc(0,0,q+4,-1.571-.17,-1.571+.17);g.closePath();g.fill();ink(g,1.6);
    for(const[a,n]of[[.55,7],[2.35,8],[4.05,6]])for(let i=0;i<n;i++){const b=a+i*.085+(r()-.5)*.02;g.beginPath();g.moveTo(Math.cos(b)*(q-t),Math.sin(b)*(q-t));g.lineTo(Math.cos(b+.05)*(q+2),Math.sin(b+.05)*(q+2));ink(g,1.4)}g.restore();
    ring();ink(g,2.8);loop_(g,blob(seeded(9),(q-t)*2,(q-t)*2,2,0,1.1));ink(g,2);loop_(g,blob(r,q*.58,q*.58,2));g.fillStyle='#e9d6a4';g.fill();hatch(g,r,q*.58,q*.58);loop_(g,blob(r,q*.58,q*.58,2));ink(g,2.2);loop_(g,blob(r,q*.3,q*.3,2));g.fillStyle='#4c7f7a';g.fill();ink(g,1.6)}
  function paint(){
    const d=Math.min(devicePixelRatio||1,2),k=was+d+Cockpit.fonts;if(k===artKey)return;artKey=k;const b=R.boost,f=R.fire;art={wheel:picture(R.wheel.w,R.wheel.h,d,rim)};
    for(const q of['gas','brake'])art[q]=[0,1].map(i=>picture(R[q].w,R[q].h,d,pedal(q,i)));for(const q of['boost','gun','fire'])art[q]=[0,1,2].map(i=>picture(R[q].w,R[q].h,d,knob(q,i)))}
  function draw(g,dt){
    if(OPT.pad!=='on'||!R.gas||p.dead||G.mode!=='run'&&G.mode!=='pause')return;const held=q=>{for(const i in touches)if(touches[i].k===q)return 1;return 0},down_=k=>held(k)||(k==='gas'?I.gas:k==='brake'?I.brake:k==='boost'?I.boost:k==='gun'?I.gun:0)?1:0;
    // from the driver's seat they are parts of the car, modelled in cabin.js. Here they only learn how far down they are
    if(OPT.view==='seat'){for(const k of FEET)press[k]+=(down_(k)-press[k])*Math.min(1,22*dt);return}
    paint();const clear=1-OPT.see/100,keep=g.globalAlpha;g.save();
    if(OPT.view!=='seat'&&may('wheel')){const b=R.wheel,c=art.wheel;let t=0;for(const i in touches)if(touches[i].wheel)t=1;press.wheel+=(t-press.wheel)*Math.min(1,16*dt);g.globalAlpha=Math.min(1,clear+press.wheel*.16);g.translate(b.x+b.w/2,b.y+b.h/2);g.rotate(p.steer*1.75);g.drawImage(c,-c.w_/2,-c.h_/2,c.w_,c.h_);g.restore();g.save()}
    for(const k of FEET)if(may(k)){const b=R[k],h=down_(k),q=press[k]+=(h-press[k])*Math.min(1,22*dt),none=k==='boost'?p.spent||p.rekey:k==='gun'?Brawl.over:k==='fire'&&p.rockets<=0,c=art[k][none?2:q>.45?1:0],z=1-.07*q,x=b.x+b.w/2,y=b.y+b.h/2+(b.round?0:3*q);
      g.globalAlpha=Math.min(1,clear+q*.25);g.drawImage(c,x-c.w_*z/2,y-c.h_*z/2,c.w_*z,c.h_*z);
      if(b.round){// the ring: boost left in the tank, or how nearly the next missile is loaded
        const v=k==='boost'?p.tank:k==='gun'?Brawl.heat:clamp(run.rk||0,0,1),r=(b.w/2-5.5)*z;g.lineCap='butt';g.lineWidth=4.5;g.strokeStyle='rgba(43,26,23,.35)';g.beginPath();g.arc(x,y,r,0,6.2832);g.stroke();if(v>.01){g.strokeStyle=k==='gun'?(v>.7?'#ff3a1e':'#ffb03a'):k==='boost'?(p.spent?'#8a4a2a':'#fff0cf'):v>=1?'#ffd27a':'#fff0cf';g.beginPath();g.arc(x,y,r,-1.571,-1.571+6.2832*v);g.stroke()}
        if(k==='fire'){g.font=b.w*.36+'px '+HAND;g.textAlign='center';g.lineJoin='round';g.lineWidth=4;g.strokeStyle=INK;g.strokeText(p.rockets,x+b.w*.2,y+b.w*.25);g.fillStyle='#fff6e0';g.fillText(p.rockets,x+b.w*.2,y+b.w*.25)}}}
    g.restore();g.globalAlpha=keep}
  return{fit,down,move,lift,read,draw,get on(){return on()},get gap(){return gap},rect:k=>on()&&R[k]||null,press:k=>press[k],only(l){allow=l||null},may}})();
