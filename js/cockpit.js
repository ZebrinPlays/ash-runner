// The 2D layer: cabin, dash instruments, hands, windscreen HUD. Dash units: origin bottom-centre, scaled by L.u.
const Cockpit=(()=>{
  const c=document.getElementById('hud'),main=c.getContext('2d'),still=document.createElement('canvas');let g=main,key='';
  const NUM='"Saira Condensed","Arial Narrow",sans-serif';
  const poly=(col,a)=>{g.fillStyle=col;g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.fill()};
  const disc=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,6.2832);g.fill()};
  const line=(x1,y1,x2,y2,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()};
  const rr=(x,y,w,h,r,col)=>{g.fillStyle=col;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
  const words=(t,x,y,size,col,al='center',wt=700)=>{g.fillStyle=col;g.font=wt+' '+size+'px '+NUM;g.textAlign=al;g.fillText(t,x,y)};
  const shade=(y0,y1,...cs)=>{const q=g.createLinearGradient(0,y0,0,y1);cs.forEach((s,i)=>q.addColorStop(i/(cs.length-1),s));return q};
  const probe=document.getElementById('safe');
  const M=36;let wasLand=null,L={},jx=0,jy=0;
  function measure(W,H){
    const land=W>H*1.25,q=getComputedStyle(probe),pad=land?Math.max(parseFloat(q.paddingLeft)||0,parseFloat(q.paddingRight)||0):0;
    const st=parseFloat(q.paddingTop)||0,Y=H-Math.min(parseFloat(q.paddingBottom)||0,H*.06);// Y: where the dash rests, above the home bar
    const u=land?Math.min((W-pad*2)/720,Y/390):Math.min(W/390,Y/750),top=land?-170:-278,flip=land!==wasLand;wasLand=land;
    const dashY=Y+top*u;
    // mirror glass rectangle in css pixels
    const mw=(land?150:136)*u,mh=mw*.29;
    return L={W,H,Y,st,land,pad,u,top,flip,safe:(W/2-pad)/u,dashY,hor:land?(Y+(top-15)*u)*.52:Math.max(H*.36,st+(dashY-st)*.5),f:land?Math.max(H*.95,W*.5):Math.min(W,H)*.92,glH:Math.min(H,Math.ceil(dashY+26*u)),mir:{x:W/2-mw/2,y:land?H*.03+5*u:Math.max(H*.03+5*u,st+6*u),w:mw,h:mh}};
  }
  const group=(x,y,s,fn)=>{g.save();if(L.land){g.translate(x,y);g.scale(s,s)}fn();g.restore()};
  const PANEL=()=>L.land?[45,105]:[0,0];
  function paintStill(d){
    const{W,H,Y,land,u,top,mir}=L,post=land?.05:.085;
    still.width=Math.round((W+M*2)*d);still.height=Math.round((H+M*2)*d);g=still.getContext('2d');g.setTransform(d,0,0,d,M*d,M*d);
    // windscreen edge shading
    const v=g.createRadialGradient(W/2,L.hor,Math.min(W,L.dashY)*.45,W/2,L.hor,Math.max(W,L.dashY)*.75);v.addColorStop(0,'rgba(10,4,2,0)');v.addColorStop(1,'rgba(10,4,2,.55)');g.fillStyle=v;g.fillRect(-M,-M,W+M*2,L.dashY+4+M);
    g.strokeStyle='rgba(255,220,180,.05)';g.lineWidth=14*u;for(const x of[.2,.3,.74]){g.beginPath();g.moveTo(W*x,0);g.lineTo(W*(x-.12),L.dashY);g.stroke()}
    // roof, posts
    poly('#160d0a',[-M,-M,W+M,-M,W+M,H*.05,W,H*.05,W*.5,H*.03,0,H*.05,-M,H*.05]);
    for(const s of[0,1]){const X=x=>s?W-x:x;poly('#160d0a',[X(-M),-M,X(W*.02),-M,X(W*.02),0,X(W*post),Y+(top-2)*u,X(0),Y+(top+8)*u,X(-M),Y+(top+8)*u]);line(X(W*.024),H*.05,X(W*(post+.004)),Y+(top-2)*u,1.5,'#3b2c25');for(let i=1;i<6;i++)disc(X(W*post*.42*(.4+i*.12)),H*.08+(L.dashY-H*.1)*i/6,1.8*u,'#4a3930')}
    // mirror
    rr(W/2-4*u,-M,8*u,mir.y+M,0,'#1d1613');rr(mir.x-5*u,mir.y-5*u,mir.w+10*u,mir.h+10*u,9*u,'#1b1512');g.strokeStyle='#4a3a31';g.lineWidth=1.5*u;g.beginPath();g.roundRect(mir.x-4*u,mir.y-4*u,mir.w+8*u,mir.h+8*u,8*u);g.stroke();
    g.globalCompositeOperation='destination-out';rr(mir.x,mir.y,mir.w,mir.h,5*u,'#000');g.globalCompositeOperation='source-over';
    g.translate(W/2,Y);g.scale(u,u);const half=(W/2+M)/u+20;
    // dash body: worn leather over steel
    g.fillStyle=shade(top-27,top+38,'#5a4438','#241a16');g.beginPath();g.moveTo(-half,top);g.quadraticCurveTo(0,top-(land?24:40),half,top);g.lineTo(half,130);g.lineTo(-half,130);g.fill();
    g.fillStyle=shade(top+23,30,'#352a25','#1c1613','#0e0b0a');g.fillRect(-half,top+28,half*2,120-top);
    const rn=seeded(7);for(let i=0;i<90;i++){const x=(rn()-.5)*2*half,y=top+34+rn()*(-top),l=4+rn()*18;line(x,y,x+l,y+(rn()-.5)*5,.6,rn()>.5?'rgba(255,214,170,.07)':'rgba(0,0,0,.35)')}
    for(let i=0;i<9;i++){const x=(rn()-.5)*2*half,y=top+40+rn()*(-top),r=6+rn()*16,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(150,66,28,.28)');q.addColorStop(1,'rgba(150,66,28,0)');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}
    line(-half,top+26,half,top+26,3,'#a48c78');line(-half,top+29.5,half,top+29.5,1.4,'#060403');
    g.setLineDash([5,4]);line(-half,top+16,half,top+16,1,'rgba(226,176,74,.35)');g.setLineDash([]);
    // instruments
    group(65,105,1,()=>{
      g.beginPath();g.moveTo(-186,-146);g.bezierCurveTo(-190,-292,10,-292,6,-146);g.closePath();g.fillStyle=shade(-256,-146,'#2b211d','#120e0c');g.fill();g.strokeStyle='#5d4a3e';g.lineWidth=3;g.stroke();
      face(-134,-192,40,['C','','H'],'TEMP',15);face(-48,-192,44,['0','40','80','120','160','200'],'MPH',16);
    });
    group(...PANEL(),1,()=>{
      rr(34,-264,150,112,9,'#0a0807');rr(36,-262,146,108,8,'#3a2d27');rr(42,-256,134,96,5,'#07100f');
      for(const[x,y]of[[39,-259],[179,-259],[39,-157],[179,-157]])disc(x,y,1.8,'#8d7867');
      rr(34,-148,150,33,6,'#3a2d27');rr(37,-145,144,27,4,'#07100f');
      if(land)for(const x of[-150,-72]){rr(x,-146,68,30,6,'#5d4a3e');rr(x+3,-143,62,24,4,'#080605');for(let i=0;i<4;i++)line(x+8,-139+i*6,x+60,-139+i*6,2,'#3d302a');rr(x+29,-135,10,8,2,'#a48c78')}
    });
    leverAt(()=>{rr(70,-110,90,132,14,'#0a0807');rr(72,-108,86,128,13,'#241b17');rr(108,-98,12,108,6,'#030202');rr(106,-98,16,108*.2,4,'#a8321c');for(let i=0;i<9;i++)line(124,-96+i*12.8,i%4?129:133,-96+i*12.8,1.2,'#8d7867');words('BOOST',90,-88,10,'#ff8a3a');words('GO',90,-52,10,'#c9b49a');words('BRAKE',90,4,10,'#c9b49a');words('HOLD: REV',94,14,8,'#c9b49a')});
    g=main;
  }
  function face(x,y,r,nums,label,red){
    disc(x,y,r+4,'#a48c78');disc(x,y,r+2,'#2a201c');const q=g.createRadialGradient(x,y-r*.3,0,x,y,r);q.addColorStop(0,'#e9d4a8');q.addColorStop(1,'#bf9f6c');disc(x,y,r,q);
    for(let i=0;i<=20;i++){const a=2.356+i*.2356,co=Math.cos(a),si=Math.sin(a),b=i%4==0;line(x+co*r*(b?.77:.84),y+si*r*(b?.77:.84),x+co*r*.93,y+si*r*.93,b?2:1,i>=red?'#b32414':'#2a1c14')}
    nums.forEach((t,i)=>{const a=2.356+i*4.712/(nums.length-1);words(t,x+Math.cos(a)*r*.58,y+Math.sin(a)*r*.58+3.5,r*.22,'#2a1c14')});words(label,x,y-r*.2,r*.18,'#6b4c34');
  }
  function needle(x,y,r,f){const a=2.356+clamp(f,0,1)*4.712;line(x+1,y+2,x+Math.cos(a)*r*.86+1,y+Math.sin(a)*r*.86+2,2.5,'rgba(0,0,0,.3)');line(x-Math.cos(a)*r*.15,y-Math.sin(a)*r*.15,x+Math.cos(a)*r*.86,y+Math.sin(a)*r*.86,2.5,'#b32414');disc(x,y,5.5,'#2a201c');disc(x,y,2.2,'#a48c78')}
  const leverAt=fn=>group(L.safe-178,-16,1.1,fn);
  function hand(x,y,fx){
    g.strokeStyle='#2a1c16';g.lineCap='round';g.lineWidth=54;g.beginPath();g.moveTo(fx,90);g.lineTo(x,y+28);g.stroke();
    g.strokeStyle='#4d3628';g.lineWidth=44;g.beginPath();g.moveTo(fx*.94+x*.06,78);g.lineTo(x,y+27);g.stroke();
    line(x-19,y+30,x+19,y+30,9,'#7a4a2c');line(x-19,y+30,x+19,y+30,2,'#b58a58');
    line(x,y+18,x,y+8,37,'#1d1410');rr(x-19,y-14,38,32,12,'#33251d');
    for(let k=0;k<4;k++){rr(x-19+k*10,y-22,9,22,4,'#46332700');rr(x-19+k*10,y-22,9,21,4,'#453226');rr(x-17.5+k*10,y-20,3,8,1.5,'rgba(255,205,150,.13)')}
  }
  const CRACKS=(()=>{const r=seeded(5),l=[];for(let k=0;k<4;k++){const cx=[.78,.22,.6,.4][k],cy=[.4,.62,.75,.3][k];for(let i=0;i<9;i++){let a=i*.7+r()*.4,x=cx,y=cy;const p=[[x,y]];for(let s=0;s<4;s++){a+=(r()-.5)*.7;x+=Math.cos(a)*(.03+r()*.05);y+=Math.sin(a)*(.03+r()*.05);p.push([x,y])}l.push({k,p})}}return l})();
  let sway=0,swayV=0;
  const shakeAmp=G=>Math.min(24,(G.p.shake*13+clamp((G.p.speed-40)/35,0,1)*1.1+G.p.b*2)*(G.moving?1:0));
  // one shake per frame, shared by the dash and the bonnet so they move as one piece
  function shake(G){const a=shakeAmp(G);jx=rr2(.5)*a;jy=rr2(.5)*a;return[jx,jy]}
  // G: game state snapshot, see game.js
  function draw(G,dt){
    const W=c.clientWidth,H=c.clientHeight,d=Math.min(devicePixelRatio||1,2),kk=[W,H,d,L.pad,L.Y,L.st,fontsReady].join();
    if(c.width!==Math.round(W*d)||c.height!==Math.round(H*d)){c.width=Math.round(W*d);c.height=Math.round(H*d)}
    if(key!==kk){key=kk;paintStill(d)}
    g=main;g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);if(!G.cabin)return;
    const{Y,u,land,top,mir}=L,p=G.p,fast=clamp((p.speed-40)/35,0,1),amp=shakeAmp(G);
    if(fast+p.b>.05){const Q=Math.max(W,L.dashY)*.62,n=8+p.b*34;for(let i=0;i<n;i++){const an=Math.random()*6.283,r0=Q*(.5+Math.random()*.4),r1=r0*(1.06+p.b*.25);line(W/2+Math.cos(an)*r0,L.hor+Math.sin(an)*r0,W/2+Math.cos(an)*r1,L.hor+Math.sin(an)*r1,1+p.b,'rgba(255,232,205,'+(.05+.17*p.b)*Math.random()+')')}}
    screenHud(G);
    // damage: cracks in the glass
    const dm=1-p.hull/p.maxHull,ck=dm>.8?4:dm>.6?3:dm>.4?2:dm>.22?1:0;g.lineWidth=1.1;for(const l of CRACKS)if(l.k<ck){g.strokeStyle='rgba(255,240,220,.42)';g.beginPath();l.p.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x*W,y*L.dashY));g.stroke()}
    g.drawImage(still,0,0,still.width,still.height,jx-M,jy-M,still.width/d,still.height/d);
    // mirror trinket
    const acc=clamp(-p.steer*Math.min(1,p.speed/20)*1.1,-1,1);swayV+=((acc-sway)*32-swayV*2.6)*dt+rr2(amp*.05);sway=clamp(sway+swayV*dt,-1.3,1.3);
    g.save();g.translate(W/2+jx,mir.y+mir.h+4*u+jy);g.scale(u*(land?.8:1),u*(land?.8:1));g.rotate(sway);line(0,0,0,22,1.2,'#c9b49a');rr(-6,20,12,17,5,'#d8c7ae');disc(-2.6,28,1.9,'#2a1c14');disc(2.6,28,1.9,'#2a1c14');rr(-3,34,6,5,1,'#d8c7ae');line(0,34,0,38,.8,'#2a1c14');g.restore();
    g.save();g.translate(W/2+jx,Y+jy);g.scale(u,u);
    group(65,105,1,()=>{
      needle(-134,-192,40,p.heat);needle(-48,-192,44,p.speed*2.4/200);
      words(p.hot?'TOO HOT':'',-134,-164,10,'#b32414');words(Math.round(p.speed*2.4),-48,-162,14,'#2a1c14');disc(-91,-236,4.5,p.hot&&G.t%.4<.2?'#ff4a2a':'#4a1a10');
    });
    group(...PANEL(),1,()=>radar(G));
    leverAt(()=>{if(p.rev>.18){rr(72,-5,48,23,4,'#a8321c');words('REVERSE',96,10,11,'#ffe9d0')}const ky=-22-p.lever*78+(p.rev>0?6:0);line(114,-4,114,ky,9,'#a48c78');line(112,-4,112,ky,2,'#e0c9ae');rr(92,ky-13,44,26,12,p.lever>.8&&!p.hot?'#a8321c':'#2b211d');rr(98,ky-8,32,6,3,'rgba(255,225,190,.25)');hand(118,ky+4,215+L.pad/u)});
    group(125+90*.95-L.safe,-2,.95,()=>{
      const turn=p.steer*1.05,cx=-90,cy=-32,Q=104;g.save();g.translate(cx,cy);g.rotate(turn);
      g.strokeStyle='#120d0b';g.lineWidth=25;g.beginPath();g.arc(0,0,Q,0,6.2832);g.stroke();g.strokeStyle='#33261f';g.lineWidth=17;g.beginPath();g.arc(0,0,Q,0,6.2832);g.stroke();
      g.strokeStyle='#7a4a2c';g.lineWidth=18;for(const a of[-1.9,-.35,2.2]){g.beginPath();g.arc(0,0,Q,a,a+.55);g.stroke()}g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1.5;for(const a of[-1.9,-.35,2.2])for(let i=1;i<6;i++)line(Math.cos(a+i*.09)*(Q-9),Math.sin(a+i*.09)*(Q-9),Math.cos(a+i*.09+.04)*(Q+9),Math.sin(a+i*.09+.04)*(Q+9),1.3,'rgba(30,14,6,.55)');
      g.strokeStyle='rgba(255,220,180,.2)';g.lineWidth=2.5;g.beginPath();g.arc(0,0,Q+6,3.6-turn,5.6-turn);g.stroke();
      poly('#241b17',[-96,-9,-30,-22,30,-22,96,-9,94,13,34,28,16,96,-16,96,-34,28,-94,13]);for(const x of[-66,66]){disc(x,2,7,'#120d0b');disc(x,2,4,'#5d4a3e')}
      disc(0,3,33,'#5d4a3e');disc(0,3,30,'#1a1310');g.strokeStyle='#d8c7ae';g.lineWidth=2.4;g.beginPath();g.moveTo(-12,14);g.lineTo(0,-13);g.lineTo(12,14);g.moveTo(-7,6);g.lineTo(7,6);g.stroke();
      g.restore();const a=3.5+turn;hand(cx+Math.cos(a)*Q,cy+Math.sin(a)*Q,-215-L.pad/u);
    });
    g.restore();
    // light spilling into the cabin
    if(blast.intensity>30){g.fillStyle='rgba(255,130,50,'+Math.min(.3,blast.intensity/3000)+')';g.fillRect(0,L.dashY,W,H-L.dashY)}
    if(mood.lamp>.5){g.fillStyle='rgba(8,14,30,.38)';g.fillRect(0,L.dashY-20*u,W,H)}
    if(p.flash>0){const q=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,Math.max(W,H)*.7);q.addColorStop(0,'rgba(190,20,0,0)');q.addColorStop(1,'rgba(190,20,0,'+Math.min(.75,p.flash)+')');g.fillStyle=q;g.fillRect(0,0,W,H)}
  }
  const clock=t=>{t=Math.max(0,Math.ceil(t));return(t/60|0)+':'+String(t%60).padStart(2,'0')};
  function radar(G){
    const p=G.p,X=109,Y=-211;g.save();g.beginPath();g.rect(42,-256,134,96);g.clip();
    for(const r of[15,30,44]){g.strokeStyle='rgba(88,190,170,.22)';g.lineWidth=1;g.beginPath();g.arc(X,Y,r,0,6.2832);g.stroke()}
    const sw=G.t*2;g.fillStyle='rgba(88,190,170,.09)';g.beginPath();g.moveTo(X,Y);g.arc(X,Y,44,sw,sw+.7);g.fill();
    const co=Math.cos(p.h),si=Math.sin(p.h),at=(x,z,sc,lim)=>{const dx=x-p.x,dz=z-p.z,rx=(-dx*co+dz*si)/sc,ry=(dx*si+dz*co)/sc,m=lim?Math.max(1,Math.abs(rx)/60,Math.abs(ry)/36):1;return[X+rx/m,Y-ry/m,m>1]};
    for(const k of G.caches)if(!k.got&&!k.boss){const[x,y]=at(k.x,k.z,8.5,true);disc(x,y,4,'#6fe3f2')}
    {const[x,y]=at(HAVEN.x,HAVEN.z,8.5,true);g.strokeStyle='#9be886';g.lineWidth=2;g.strokeRect(x-3.5,y-3.5,7,7);if(G.homeward&&G.t%.8<.5)disc(x,y,2,'#9be886')}
    for(const e of G.foes)if(e.alive){const big=e.type==='rig',[x,y,o]=at(e.x,e.z,8.5,big);if(!o||big)disc(x,y,big?5.5:3,big&&G.t%.6<.3?'#ffb03a':'#ff5230')}
    poly('#ffe2b8',[X,Y-7,X-5,Y+6,X,Y+3,X+5,Y+6]);g.restore();
    words('CACHES '+G.got+'/'+G.caches.length,46,-163.5,11,'#6fe3f2','left');words(G.scrap,166,-163.5,11,'#f0b64a','right');
    // hull and storm clock
    const f=p.hull/p.maxHull,n=10;words('HULL',42,-133,9,'#c9b49a','left');for(let i=0;i<n;i++)rr(42+i*7.6,-129,6,8,1.5,i<Math.ceil(f*n)?(f<.3?(G.t%.4<.25?'#ff5230':'#5a1d10'):f<.6?'#f0b64a':'#9be886'):'#2a211c');
    const late=G.time<30;words(G.time>0?'STORM IN':'STORM',176,-134,9,late?'#ff7a4a':'#c9b49a','right');words(G.time>0?clock(G.time):'HERE',176,-121,15,late?(G.t%.6<.4?'#ff5230':'#7a2a18'):'#ffe2b8','right');
  }
  function glyph(t,x,y,size,col,wide=.8){g.font='800 '+size+'px '+NUM;const mw=L.W*wide,tw=g.measureText(t).width;if(tw>mw){size*=mw/tw;g.font='800 '+size+'px '+NUM}g.textAlign='center';g.lineJoin='round';g.strokeStyle='rgba(20,8,4,.75)';g.lineWidth=size*.2;g.strokeText(t,x,y);g.fillStyle=col;g.fillText(t,x,y)}
  function screenHud(G){
    const{W,u}=L,p=G.p,s=Math.max(.9,Math.min(1.5,u*1.05)),bot=L.dashY-16*u;
    for(const m of G.marks){// objective chevrons
      const x=clamp(m.x,W*.1+14,W*.9-14),y=clamp(m.y,L.mir.y+L.mir.h+40*u,bot-62*u);
      if(m.edge){const dir=m.edge,X=dir<0?W*.1+16:W*.9-16;poly('rgba(20,8,4,.6)',[X-dir*9,y-15,X+dir*13,y,X-dir*9,y+15]);poly(m.c,[X-dir*7,y-11,X+dir*9,y,X-dir*7,y+11]);glyph(m.t,X-dir*4,y+30*s,13*s,m.c)}
      else{poly('rgba(20,8,4,.6)',[x,y+9,x-9,y-5,x+9,y-5]);poly(m.c,[x,y+6,x-6,y-3,x+6,y-3]);glyph(m.t,x,y-10,13*s,m.c)}
    }
    if(G.lock){const k=G.lock,r=Math.max(15,k.r);g.strokeStyle='#ff6a3a';g.lineWidth=2.4;for(let i=0;i<4;i++){const a=i*1.5708+.785+G.t*1.2;g.beginPath();g.arc(k.x,k.y,r,a-.35,a+.35);g.stroke()}rr(k.x-18,k.y-r-11,36,5,2,'rgba(20,8,4,.7)');rr(k.x-17,k.y-r-10,34*clamp(k.f,0,1),3,1,'#ff6a3a')}
    else if(G.foes.length){g.strokeStyle='rgba(255,226,184,.5)';g.lineWidth=1.6;const y=L.hor+4;for(const q of[-1,1])line(W/2+q*7,y,W/2+q*13,y,1.6,'rgba(255,226,184,.5)');disc(W/2,y,1.4,'rgba(255,226,184,.7)')}
    let y=L.mir.y+L.mir.h+(L.land?34:64)*u;
    if(G.hint){y+=20*s;glyph(G.hint,W/2,y,20*s,'#ffe2b8');y+=8*s}
    const tx=L.land?W*.73:W/2,ts=L.land?s*.8:s;if(L.land)y=L.mir.y+12*u;
    G.toasts.forEach(t=>{const a=clamp(t.life*3,0,1)*clamp((t.max-t.life)*8,0,1),k=1+Math.max(0,.15-(t.max-t.life))*3;g.globalAlpha=a;glyph(t.t,tx,y+t.size*ts,t.size*ts*k,t.c,L.land?.3:.8);y+=t.size*ts*1.15;g.globalAlpha=1});
    if(G.combo>1){g.globalAlpha=clamp(G.comboT*2,0,1);glyph('x'+G.combo,W*.88,L.hor+34*s,26*s,'#f0b64a');g.globalAlpha=1}
    if(G.radio){const r=G.radio,fs=14*s,max=L.land?W*.27:Math.min(W*.76,460);g.font='600 '+fs+'px '+NUM;const ls=[];let cur='';for(const w of r.t.split(' ')){const t=cur?cur+' '+w:w;if(g.measureText(t).width>max&&cur){ls.push(cur);cur=w}else cur=t}ls.push(cur);
      const w=Math.max(...ls.map(t=>g.measureText(t).width),70*s)+20,h=ls.length*fs*1.2+fs+12,x=L.land?(r.right?W*.93-L.pad*.5-w:W*.07+L.pad*.5):W/2-w/2,yy=bot-h-(L.land?0:10)*u;g.globalAlpha=clamp(r.life*3,0,1);rr(x,yy,w,h,5,'rgba(16,9,6,.74)');words(r.who,x+10,yy+fs+1,fs*.85,'#f0b64a','left',800);ls.forEach((t,i)=>words(t,x+10,yy+fs*(2.1+i*1.2)+2,fs,'#ffe9d0','left',600));g.globalAlpha=1}
  }
  let fontsReady=0;if(document.fonts)Promise.all([600,700,800].map(w=>document.fonts.load(w+' 16px "Saira Condensed"'))).then(()=>fontsReady=1,()=>{});
  return{measure,draw,shake,clock,canvas:c,get L(){return L},get jolt(){return[jx,jy]}};
})();
