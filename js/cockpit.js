// The cabin: a hand-inked dash that carries every readout. Units: origin bottom-centre of the dash, scaled by L.u.
const Cockpit=(()=>{
  const c=document.getElementById('hud'),main=c.getContext('2d'),still=document.createElement('canvas');let g=main,key='';
  const HAND='"Patrick Hand SC","Chalkboard SE","Marker Felt",cursive',INK='#2b1a17';
  // enamel, leather, paper, brass
  const K={teal:'#4c7f7a',tealD:'#36605f',tealL:'#79a89c',hide:'#8f5636',hideD:'#6a3b27',hideL:'#b87a4c',cream:'#f0dfb6',creamD:'#d9bf8c',brass:'#d3a24c',red:'#c2452d',steel:'#8d8478',dark:'#2f2320',glass:'#17231f',amber:'#ffb84d',cyan:'#74e2ee',green:'#a4e07c'};
  let rn=seeded(3);const j=a=>(rn()-.5)*2*a;
  const poly=(col,a)=>{g.fillStyle=col;g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.fill()};
  const disc=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,6.2832);g.fill()};
  const line=(x1,y1,x2,y2,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()};
  const words=(t,x,y,size,col,al='center')=>{g.fillStyle=col;g.font=size+'px '+HAND;g.textAlign=al;g.fillText(t,x,y)};
  // ---- the pen: closed outlines with a wandering line, drawn twice like a sketch ----
  function trace(pts,a){const q=[];for(let i=0;i<pts.length;i++){const[x,y]=pts[i],[X,Y]=pts[(i+1)%pts.length],n=Math.max(1,Math.round(Math.hypot(X-x,Y-y)/15));for(let k=0;k<n;k++)q.push([x+(X-x)*k/n+j(a),y+(Y-y)*k/n+j(a)])}
    g.beginPath();const m=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],n=q.length;g.moveTo(...m(q[n-1],q[0]));for(let i=0;i<n;i++)g.quadraticCurveTo(...q[i],...m(q[i],q[(i+1)%n]));g.closePath()}
  function shape(pts,fill,w=2,ink=INK,a=.7){trace(pts,a*.6);if(fill){g.fillStyle=fill;g.fill()}if(w){g.lineJoin='round';g.strokeStyle=ink;g.lineWidth=w;g.stroke();g.globalAlpha=.4;trace(pts,a*1.5);g.lineWidth=w*.5;g.stroke();g.globalAlpha=1}}
  const box=(x,y,w,h,r=4)=>{const p=[];for(const[cx,cy,s]of[[x+w-r,y+r,-1.571],[x+w-r,y+h-r,0],[x+r,y+h-r,1.571],[x+r,y+r,3.142]])for(let i=0;i<=3;i++)p.push([cx+Math.cos(s+i*.5236)*r,cy+Math.sin(s+i*.5236)*r]);return p};
  const ring=(x,y,r,n=26)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*6.2832)*r,y+Math.sin(i/n*6.2832)*r]);
  const pen=(x1,y1,x2,y2,w=1.4,col=INK)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x1+j(.5),y1+j(.5));g.quadraticCurveTo((x1+x2)/2+j(1.2),(y1+y2)/2+j(1.2),x2+j(.5),y2+j(.5));g.stroke()};
  const hatch=(x,y,w,h,n,col='rgba(43,26,23,.3)',len=9)=>{for(let i=0;i<n;i++){const X=x+rn()*w,Y=y+rn()*h,l=len*(.5+rn()*.7);pen(X,Y,X-l*.7,Y+l,.9,col)}};
  const blot=(x,y,r,col)=>{const q=g.createRadialGradient(x,y,0,x,y,r),t=col.replace(/[\d.]+\)$/,'0)');q.addColorStop(0,col);q.addColorStop(.7,col);q.addColorStop(1,t);g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};
  const screw=(x,y,r=2.6)=>{shape(ring(x,y,r,9),K.brass,1.1,INK,.25);const a=rn()*3;pen(x-Math.cos(a)*r*.6,y-Math.sin(a)*r*.6,x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.6,.9)};
  const shade=(y0,y1,...cs)=>{const q=g.createLinearGradient(0,y0,0,y1);cs.forEach((s,i)=>q.addColorStop(i/(cs.length-1),s));return q};
  const probe=document.getElementById('safe');
  const M=36;let wasLand=null,L={},jx=0,jy=0,SPR={};
  // where each instrument sits: [x, y, scale]
  const PLACE={
    land:{wheel:[0,-36,.95],speed:[0,-101,1],heat:[-102,-112,1],fuel:[-102,-50,1],radio:[-62,-144,1],hull:[-64,-75,1],tally:[-64,-31,1],scope:[136,-101,1],pause:[128,-31,1],tyres:[175,-30,1],rev:[0,-24,1]},
    port:{wheel:[-90,-32,1],speed:[131,-86,.86],heat:[-146,-200,1.28],fuel:[-68,-200,1.28],radio:[-26,-252,.94],hull:[-28,-187,.94],tally:[-28,-145,.94],scope:[156,-201,.92],pause:[42,-62,1],tyres:[70,-106,.72],rev:[130,-17,.8]}};
  function measure(W,H){
    const land=W>H*1.25,q=getComputedStyle(probe),pad=land?Math.max(parseFloat(q.paddingLeft)||0,parseFloat(q.paddingRight)||0):0;
    const st=parseFloat(q.paddingTop)||0,Y=H-Math.min(parseFloat(q.paddingBottom)||0,H*.06);// Y: where the dash rests, above the home bar
    const u=land?Math.min((W-pad*2)/720,Y/390):Math.min(W/390,Y/750),top=land?-170:-278,flip=land!==wasLand;wasLand=land;
    const dashY=Y+top*u,safe=(W/2-pad)/u,A={...PLACE[land?'land':'port']};if(land){A.wheel=[-safe+118,-36,.95];const e=clamp(safe-354,0,26)*.5;A.speed=[safe-82,-101,1];A.rev=[safe-82,-24,1];A.heat=[-102-e,-112,1];A.fuel=[-102-e,-50,1];A.scope=[136+e,-101,1];A.pause=[128+e,-31,1];A.tyres=[175+e,-30,1]}
    const cw=(land?232:206)*u,ch=40*u,cy=land?H*.02+3*u:Math.max(H*.02+3*u,st+3*u);
    return L={W,H,Y,st,land,pad,u,top,flip,A,safe,dashY,hor:land?(Y+(top-15)*u)*.54:Math.max(H*.36,st+(dashY-st)*.5),f:land?Math.max(H*.95,W*.5):Math.min(W,H)*.92,glH:Math.min(H,Math.ceil(dashY+26*u)),comp:{x:W/2,y:cy,w:cw,h:ch},pause:{x:W/2+A.pause[0]*u,y:Y+A.pause[1]*u,r:Math.max(24,21*u)},rev:{x:W/2+(A.rev[0]-84*A.rev[2])*u,y:Y+(A.rev[1]-27*A.rev[2])*u}};// reverse: from here to the corner of the screen
  }
  const put=(k,fn)=>{const[x,y,s]=L.A[k];g.save();g.translate(x,y);g.scale(s,s);fn();g.restore()};
  const bake=(w,h,s,fn)=>{const q=document.createElement('canvas'),o=g;q.width=Math.ceil(w*s);q.height=Math.ceil(h*s);g=q.getContext('2d');g.scale(s,s);g.translate(w/2,h/2);fn();g=o;return{c:q,w,h}};
  const stamp=(s,x=0,y=0)=>g.drawImage(s.c,x-s.w/2,y-s.h/2,s.w,s.h);

  // ---- everything that never moves, painted once ----
  function paintStill(d){
    rn=seeded(11);const{W,H,Y,land,u,top}=L,post=land?.05:.075,S=d*u;
    still.width=Math.round((W+M*2)*d);still.height=Math.round((H+M*2)*d);g=still.getContext('2d');g.setTransform(d,0,0,d,M*d,M*d);
    const v=g.createRadialGradient(W/2,L.hor,Math.min(W,L.dashY)*.5,W/2,L.hor,Math.max(W,L.dashY)*.78);v.addColorStop(0,'rgba(20,8,6,0)');v.addColorStop(1,'rgba(20,8,6,.5)');g.fillStyle=v;g.fillRect(-M,-M,W+M*2,L.dashY+4+M);
    g.strokeStyle='rgba(255,236,205,.06)';g.lineWidth=13*u;for(const x of[.2,.3,.74]){g.beginPath();g.moveTo(W*x,0);g.lineTo(W*(x-.12),L.dashY);g.stroke()}
    // roof lining and pillars
    const roof=H*(land?.05:.04)+(land?0:L.st*.4),skin='#33211b';
    g.save();g.beginPath();g.moveTo(-M,-M);g.lineTo(W+M,-M);g.lineTo(W+M,roof);g.quadraticCurveTo(W/2,roof*.45,-M,roof);g.closePath();g.fillStyle=skin;g.fill();g.strokeStyle=INK;g.lineWidth=2.4*u;g.stroke();g.restore();
    for(const s of[0,1]){const X=x=>s?W-x:x;shape([[X(-M),-M],[X(W*.02),-M],[X(W*.022),roof*.8],[X(W*post),L.dashY-3*u],[X(W*post),L.dashY+20*u],[X(-M),L.dashY+20*u]],skin,2.4*u);
      for(let i=0;i<9;i++){const k=i/9,x=X(W*(.02+(post-.02)*k)-5*u),y=roof+(L.dashY-roof)*k;pen(x,y+3*u,x,y+11*u,1.4*u,'#b98a5a')}}
    // paint a little light down the pillars' inner edge
    for(const s of[0,1]){const X=x=>s?W-x:x;pen(X(W*.022+1.5*u),roof,X(W*post+1.5*u),L.dashY-3*u,1.3*u,'rgba(255,220,176,.28)')}
    g.save();g.translate(W/2,Y);g.scale(u,u);const half=(W/2+M)/u+14,face=top+26;
    // enamel dash face
    g.fillStyle=shade(face,20,K.tealL,K.teal,K.tealD,'#274746');g.fillRect(-half,face,half*2,170-face);
    for(let i=0;i<46;i++)blot(j(half),face+rn()*-face,14+rn()*44,rn()>.5?'rgba(150,200,184,.07)':'rgba(20,44,46,.09)');
    for(let i=0;i<150;i++){const x=j(half),y=face+4+rn()*-face,l=3+rn()*12;pen(x,y,x+l,y+j(1),.7,rn()>.5?'rgba(226,240,214,.16)':'rgba(22,42,42,.22)')}
    // chipped enamel with rust underneath
    for(let i=0;i<17;i++){const x=j(half),y=face+8+rn()*-face,r=2+rn()*5,n=ring(x,y,r,7).map(([a,b])=>[a+j(r*.5),b+j(r*.4)]);shape(n,rn()>.4?'#8c4a2c':'#5c3426',1,'rgba(240,226,190,.55)',.5);if(rn()>.6)pen(x,y+r*.6,x+j(1),y+r+6+rn()*8,1.3,'rgba(130,66,36,.45)')}
    // leather roll along the top, stitched
    const crown=land?20:34,lip=x=>top-crown*(1-Math.pow(x/half,2))*.62;
    const hide=[];for(let i=0;i<=30;i++){const x=-half+i*half/15;hide.push([x,lip(x)])}hide.push([half,face+3],[-half,face+3]);
    shape(hide,shade(top-crown,face+3,K.hideL,K.hide,K.hideD),2.6);
    g.save();trace(hide,0);g.clip();for(let i=0;i<34;i++)blot(j(half),top+rn()*24-8,8+rn()*26,rn()>.5?'rgba(232,168,104,.12)':'rgba(56,26,16,.14)');hatch(-half,top+6,half*2,16,Math.round(half/2.2),'rgba(56,26,16,.3)',9);for(let i=0;i<9;i++){const x=j(half),y=lip(x);pen(x,y+4,x+j(9),y+20,.9,'rgba(56,26,16,.55)')}g.restore();
    for(let x=-half;x<half;x+=11){const y=lip(x)+7;pen(x,y,x+6,y+(lip(x+6)-lip(x)),1.7,'#f1cf92')}
    pen(-half,face+4.5,half,face+4.5,2.6,K.cream);pen(-half,face+7.5,half,face+7.5,1.2);
    // ends of the dash: speaker grilles
    if(land)for(const s of[-1,1]){const x=s*(L.safe+24);shape(ring(x,-84,34),K.dark,2.2);shape(ring(x,-84,29),'#4a3a33',1.2);for(let a=-24;a<=24;a+=6)for(let b=-24;b<=24;b+=6)if(a*a+b*b<640)disc(x+a,-84+b,1.5,'#1a1110');screw(x-26,-112);screw(x+26,-58)}
    put('speed',()=>dial(48,['0','30','60','90','120','150','180'],'mph',20));put('heat',()=>dial(25,['c','','h'],'heat',14));put('fuel',()=>dial(25,['e','','f'],'fuel',5,true));put('hull',hullBody);put('tyres',tyreBody);
    radioBody();scopeBody();
    put('tally',()=>{plaque(0,45,'storm');plaque(49,46,'scrap');plaque(99,53,'ammo')});
    // pause: a cream push button, the only control with a symbol on it
    put('pause',()=>{shape(ring(0,0,21),K.dark,2.2);shape(ring(0,0,17),K.red,1.8);blot(-4,-6,9,'rgba(255,200,170,.3)');shape(box(-6.5,-7,4.6,14,1.5),K.cream,1.1);shape(box(2,-7,4.6,14,1.5),K.cream,1.1)});
    revBody(0);
    if(land)landExtras(half,face);else portExtras(face);
    g.restore();
    // ---- moving parts, baked as stamps ----
    SPR.wheel=bake(256,256,S*L.A.wheel[2],wheelArt);
    SPR.skull=bake(24,34,S,()=>{shape([[-7,-8],[-3,-13],[4,-13],[8,-7],[7,1],[4,4],[4,9],[-3,9],[-4,4],[-7,1]],K.cream,1.4,INK,.4);disc(-3,-3,2.1,INK);disc(3.4,-3,2.1,INK);pen(0,1,.5,2.5,1.1);for(const x of[-1.6,.6,2.6])pen(x,5.5,x,8.6,.8)});
    SPR.cactus=bake(44,60,S,()=>{shape([[-10,10],[10,10],[8,27],[-8,27]],K.red,1.8);pen(-9,15,9,15,1.6,K.cream);shape([[-6,10],[-7,-14],[-3,-24],[3,-24],[7,-14],[6,10]],'#6f9a55',1.8);shape([[6,-3],[13,-4],[13,-14],[17,-14],[17,1],[6,4]],'#6f9a55',1.5);for(let i=0;i<9;i++)pen(j(4),-18+i*3,j(5),-16+i*3,.8,'#2f4a2a');shape(ring(1,-25,3.4,7),'#ef8f8a',1.2)});
    SPR.note=bake(132,58,S,()=>{shape([[-62,-24],[60,-26],[63,23],[-60,25]],'#f3e3a6',1.6,INK,.5);hatch(-56,10,112,10,8,'rgba(150,110,50,.25)');shape([[-14,-31],[14,-29],[13,-20],[-15,-22]],'rgba(236,222,190,.75)',.8)});
    SPR.dial=bake(24,24,S,()=>{shape(ring(0,0,8.4,9),K.cream,1.6,INK,.9);pen(0,0,0,-7,2.6)});compassBody(d,u);g=main;
  }
  function dial(r,nums,label,red,low){
    shape(ring(0,0,r+5),K.brass,2.2);shape(ring(0,0,r+1),K.dark,1.3);const q=g.createRadialGradient(-r*.2,-r*.3,0,0,0,r);q.addColorStop(0,'#fbeecb');q.addColorStop(1,K.creamD);shape(ring(0,0,r-1),q,1.1);
    blot(r*.35,r*.3,r*.3,'rgba(150,96,48,.13)');const n=r>40?24:10;
    g.strokeStyle='rgba(194,69,45,.75)';g.lineWidth=r*.09;g.beginPath();const A=i=>2.356+i/20*4.712;low?g.arc(0,0,r*.86,A(0),A(red)):g.arc(0,0,r*.86,A(red),A(20));g.stroke();
    for(let i=0;i<=n;i++){const a=2.356+i*4.712/n,co=Math.cos(a),si=Math.sin(a),b=n===24?i%4===0:i%5===0;pen(co*r*(b?.72:.81),si*r*(b?.72:.81),co*r*.92,si*r*.92,b?1.8:1)}
    nums.forEach((t,i)=>{const a=2.356+i*4.712/(nums.length-1);words(t,Math.cos(a)*r*.55,Math.sin(a)*r*.55+r*.09,r>40?12.5:10.5,INK)});words(label,0,r>40?-r*.2:-r*.22,r>40?12:11,'#7a4a30');
  }
  function revBody(on){put('rev',()=>{// one wide pedal of a button, made for a thumb
    shape(box(-76,-22,152,45,10),K.dark,2.4);const o=on?2:0;shape(box(-71,-18+o,142,36,8),on?'#e2583a':K.red,1.8);if(!on)pen(-60,-13,58,-13,2,'rgba(255,214,190,.4)');for(const x of[-56,56])for(let i=0;i<2;i++){const y=-3+i*8+o;pen(x-7,y,x,y+6,3,K.cream);pen(x,y+6,x+7,y,3,K.cream)}
    words('reverse',0,6.5+o,20,K.cream)})}
  function plaque(x,w,label){shape(box(x,-9,w,30,6),K.dark,1.8);shape(box(x+3.5,-5.5,w-7,16,3),K.cream,1.1);hatch(x+6,-3,w-12,8,4,'rgba(150,110,60,.2)');words(label,x+w/2,18.5,10.5,K.creamD)}
  // health: the widest thing on the dash, with a red cross so it cannot be mistaken
  function hullBody(){shape(box(0,0,152,27,8),K.dark,2.4);shape(box(28,4.5,119,18,4),'#4a2a22',1.3);shape(ring(14.5,13.5,10.5,14),K.cream,1.5);shape([[12,6.5],[17,6.5],[17,11],[21.5,11],[21.5,16],[17,16],[17,20.5],[12,20.5],[12,16],[7.5,16],[7.5,11],[12,11]],K.red,1)}
  // a car seen from above; its four tyres are coloured by their own health
  function tyreBody(){shape(box(-19,-22,38,40,7),K.tealD,1.7);shape([[-6,-15],[-3,-18],[3,-18],[6,-15],[7,10],[4,13],[-4,13],[-7,10]],K.cream,1.4);shape(box(-4.4,-7,8.8,5,1.5),K.dark,.8);shape(box(-4.4,3,8.8,4,1.5),K.dark,.8);words('tyres',0,28,10.5,K.cream)}
  function radioBody(){put('radio',()=>{shape(box(0,0,148,64,8),K.hide,2.3);hatch(4,44,140,14,18);shape(box(6,6,136,43,5),K.dark,1.7);g.fillStyle=shade(8,47,'#1b2a24','#101a17');trace(box(9,9,130,37,3),.3);g.fill();
    for(const x of[12,30]){shape(ring(x,56.5,4.6,12),K.cream,1.3);pen(x,56.5,x+2.6,53.6,1.4)}words('caches',62,60,11,K.cream)})}
  function scopeBody(){put('scope',()=>{shape(ring(0,0,42),K.brass,2.3);shape(ring(0,0,37.5),K.dark,1.4);const q=g.createRadialGradient(0,0,0,0,0,35);q.addColorStop(0,'#24423a');q.addColorStop(1,'#13211d');shape(ring(0,0,35),q,1);for(let i=0;i<4;i++){const a=.785+i*1.571;screw(Math.cos(a)*39.8,Math.sin(a)*39.8,2)}
    for(const r of[12,23,33]){g.strokeStyle='rgba(164,224,170,.24)';g.lineWidth=1;trace(ring(0,0,r,18),.4);g.stroke()}pen(-33,0,33,0,.7,'rgba(164,224,170,.18)');pen(0,-33,0,33,.7,'rgba(164,224,170,.18)')})}
  function landExtras(half,face){
    // a family snap and a parts list tucked behind the wheel, vents, stickers, a switch row
    const x0=-L.safe;g.save();g.translate(x0+24,-120);g.rotate(-.12);shape(box(-18,-19,36,42,2),'#efe5cd',1.5);shape(box(-14,-15,28,25,1),'#d98c54',1);disc(5,-7,4,'#f8d98c');poly('#7b4634',[-14,10,-14,2,-5,-4,3,2,14,-1,14,10]);disc(-4,3,2.4,INK);pen(-4,5,-4,10,2.4);words('home',0,20.5,8.5,INK);g.restore();
    const dx=L.A.scope[0]-226,vx=(L.A.scope[0]+42+L.A.speed[0]-53)/2;
    if(L.A.speed[0]-L.A.scope[0]>112)for(let i=0;i<5;i++)pen(vx-6,-130+i*7,vx+6,-130+i*7,2.6,'#24403f');
    // masking tape label
    g.save();g.translate(L.A.pause[0],-4);g.rotate(-.04);shape([[-22,-7],[20,-8],[22,5],[-21,6]],'#e9d6a4',1);words('pause',0,3.5,11,INK);g.restore();
    g.save();g.translate(L.A.fuel[0],-10);shape([[-21,-6],[20,-7],[21,5],[-20,6]],'#e9d6a4',1);words(G.free?'roaming':'day '+save.day,0,3.8,11,INK);g.restore();
  }
  function portExtras(face){
    g.save();g.translate(42,-30);shape([[-20,-7],[19,-7],[20,5],[-19,6]],'#e9d6a4',1);words('pause',0,3.5,11,INK);g.restore();
    for(let i=0;i<2;i++)pen(104,-151+i*7,186,-151+i*7,2.6,'#24403f');
    g.save();g.translate(24,-109);g.rotate(-.04);shape([[-21,-6],[20,-7],[21,5],[-20,6]],'#e9d6a4',1);words('day '+save.day,0,3.8,11,INK);g.restore();
  }
  function wheelArt(){const Q=104;
    // spokes behind a taped rim
    shape([[-98,-10],[-30,-23],[30,-23],[98,-10],[95,14],[34,28],[17,98],[-17,98],[-34,28],[-95,14]],K.steel,2.4);hatch(-88,-8,176,24,34);hatch(-13,34,24,54,14);for(const x of[-66,66]){shape(ring(x,2,7,12),K.dark,1.4)}
    const rim=(r,w,col)=>{g.strokeStyle=col;g.lineWidth=w;trace(ring(0,0,r,34),.8);g.stroke()};rim(Q,25,INK);rim(Q,20.5,K.hideD);rim(Q+2,12,K.hide);rim(Q+5,3,'rgba(255,214,160,.35)');
    for(const a of[-1.9,-.35,2.2,1.1]){g.strokeStyle=INK;g.lineCap='butt';g.lineWidth=25;g.beginPath();g.arc(0,0,Q,a-.02,a+.57);g.stroke();g.strokeStyle=K.cream;g.lineWidth=21;g.beginPath();g.arc(0,0,Q,a,a+.55);g.stroke();for(let i=0;i<7;i++){const b=a+i*.09;pen(Math.cos(b)*(Q-10),Math.sin(b)*(Q-10),Math.cos(b+.05)*(Q+10),Math.sin(b+.05)*(Q+10),1.5,i%2?'rgba(43,26,23,.75)':'rgba(170,110,60,.7)')}}
    for(let i=0;i<34;i++){const a=i/34*6.283;pen(Math.cos(a)*(Q-9),Math.sin(a)*(Q-9),Math.cos(a+.03)*(Q-5),Math.sin(a+.03)*(Q-5),1.1,'#f1cf92')}
    shape(ring(0,3,34),K.brass,2.4);shape(ring(0,3,28),K.red,1.8);blot(-8,-6,14,'rgba(255,200,160,.25)');g.strokeStyle=K.cream;g.lineWidth=3.4;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(-12,15);g.lineTo(0,-13);g.lineTo(12,15);g.moveTo(-7,6);g.lineTo(7,6);g.stroke();
  }
  // ---- roof compass: where home and the goal are, how far, and who is around you ----
  const CS={w:232,h:40,span:1.35},tapeW=196;let tape;
  function compassBody(d,u){const s=L.comp.w/CS.w;
    SPR.comp=bake(CS.w+16,CS.h+56,d*s,()=>{g.translate(0,-22);// origin: centre of the case
      for(const x of[-70,70])shape([[x-5,-60],[x+5,-60],[x+4,-18],[x-4,-18]],K.steel,1.8);
      shape(box(-116,-20,232,40,11),K.hide,2.5);hatch(-110,8,220,9,30);for(let x=-104;x<104;x+=12)pen(x,-15.5,x+6,-15.5,1.5,'#f1cf92');
      shape(box(-99,-12,198,24,5),K.dark,1.9);g.globalCompositeOperation='destination-out';trace(box(-96,-9.5,192,19,3),.2);g.fillStyle='#000';g.fill();g.globalCompositeOperation='source-over';
      for(const x of[-107.5,107.5])shape(ring(x,0,5.6,12),K.dark,1.4);
      shape([[-31,19],[31,19],[27,37],[-27,37]],K.dark,2);shape([[-26,21.5],[26,21.5],[23,33.5],[-23,33.5]],K.cream,1)});
    // printed tape, one full turn plus overlap
    const px=tapeW/(CS.span*2),full=6.2832*px;tape=bake(full+tapeW,20,d*s,()=>{g.fillStyle=K.cream;g.fillRect(-(full+tapeW)/2,-10,full+tapeW,20);const x0=-full/2;
      for(let i=-12;i<=84;i++){const a=i*Math.PI/36,x=x0+a*px;if(Math.abs(x)>(full+tapeW)/2)continue;const m=((i%72)+72)%72,big=m%18===0,mid=m%9===0;pen(x,10,x,big?4:mid?3:6,big?1.8:1);if(big)words('nesw'[m/18],x,2.6,15,m?INK:K.red);else if(mid)words(['ne','se','sw','nw'][(m-9)/18],x,1.5,10,'#7a4a30')}});
  }
  const goal={side:0,x:0};
  function compass(G,dt){
    const p=G.p,s=L.comp.w/CS.w,px=tapeW/(CS.span*2);g.save();g.translate(L.comp.x+jx,L.comp.y+18*s+jy+2*s);g.scale(s,s);
    // the tape shows bearings to the right as clockwise; heading 0 is north
    const b=((-p.h%6.2832)+6.2832)%6.2832,full=6.2832*px,src=b*px;g.save();g.beginPath();g.rect(-97,-10,194,20);g.clip();
    for(const k of[0,1,-1]){const off=(k*full)-src+full/2;if(off-(full+tapeW)/2<98&&off+(full+tapeW)/2>-98){stamp(tape,off,0)}}
    const rel=(x,z)=>{const a=Math.atan2(x-p.x,z-p.z)-p.h;return-Math.atan2(Math.sin(a),Math.cos(a))};
    let l=0,r=0;for(const e of G.foes)if(e.alive&&!e.guard){const dd=Math.hypot(e.x-p.x,e.z-p.z);if(dd>190)continue;const a=rel(e.x,e.z);if(Math.abs(a)<CS.span){const x=a*px,k=e.type==='rig'?5.5:3.8;poly(INK,[x,k+2.4,x-k-2,-k-1,x+k+2,-k-1]);poly(K.red,[x,k,x-k,-k+.4,x+k,-k+.4])}else a<0?l=1:r=1}
    // where the nearest repair shop is, and home while you roam
    const mark=(o,c,fn)=>{const a=rel(o.x,o.z);if(Math.abs(a)<CS.span*.95){const x=a*px;poly(INK,[x-7,-10,x+7,-10,x+7,4,x-7,4]);poly(c,[x-5.4,-8.6,x+5.4,-8.6,x+5.4,2.6,x-5.4,2.6]);fn(x)}};
    if(G.shop)mark(G.shop,'#ff9a3c',x=>{line(x-2.6,.2,x+1.4,-4.4,2.2,INK);disc(x+2,-5.4,2.4,INK);disc(x+3,-6.4,1.2,'#ff9a3c')});if(G.job)mark(G.job,'#ffd84a',x=>{line(x,-6.6,x,-2,2.6,INK);disc(x,.7,1.5,INK)});if(G.free)mark(HAVEN,K.green,x=>{poly(INK,[x,-7,x+4,-3,x+3,-3,x+3,1,x-3,1,x-3,-3,x-4,-3])});
    const q=G.goal;if(q){const a=rel(q.x,q.z),lim=CS.span*.93,A=Math.abs(a);// goal pointer: directly behind either way is as good, so it keeps its side
      if(A<lim)goal.side=0;else if(!goal.side||A<2.5)goal.side=a<0?-1:1;const tx=goal.side?goal.side*lim*px:a*px;goal.x+=(tx-goal.x)*(Math.abs(tx-goal.x)<9?1:Math.min(1,dt*16));
      const x=goal.x;if(goal.side){const D=goal.side;poly(INK,[x+D*8,0,x-D*7,-9,x-D*7,9]);poly(q.c,[x+D*5,0,x-D*5,-6,x-D*5,6])}else{poly(INK,[x,10,x-9,-1.5,x-9,-10,x+9,-10,x+9,-1.5]);poly(q.c,[x,7,x-6.6,-2.4,x-6.6,-8,x+6.6,-8,x+6.6,-2.4])}}
    line(0,-10,0,-4,1.6,K.red);line(0,4,0,10,1.6,K.red);g.restore();
    stamp(SPR.comp,0,22);const bl=G.t%.5<.3;for(const[x,on]of[[-107.5,l],[107.5,r]])if(on&&bl){disc(x,0,9,'rgba(255,80,40,.3)');disc(x,0,4.4,'#ff6a40')}
    if(q){const D=Math.hypot(q.x-p.x,q.z-p.z);words(D>=995?(D/1000).toFixed(1)+' km':Math.round(D/5)*5+' m',0,32,12.5,INK)}
    g.restore();
  }

  const CRACKS=(()=>{const r=seeded(5),l=[];for(let k=0;k<4;k++){const cx=[.78,.22,.6,.4][k],cy=[.4,.62,.75,.3][k];for(let i=0;i<9;i++){let a=i*.7+r()*.4,x=cx,y=cy;const p=[[x,y]];for(let s=0;s<4;s++){a+=(r()-.5)*.7;x+=Math.cos(a)*(.03+r()*.05);y+=Math.sin(a)*(.03+r()*.05);p.push([x,y])}l.push({k,p})}}return l})();
  const sight={e:null,r:0};let sway=0,swayV=0,heatN=0,hullN=1,ghost=1,fuelN=1,roll=0;
  const shakeAmp=G=>Math.min(24,(G.p.shake*13+clamp((G.p.speed-40)/35,0,1)*1.1+G.p.b*2)*(G.moving?1:0));
  // one shake per frame, shared by the dash and the bonnet so they move as one piece
  function shake(G){const a=shakeAmp(G);jx=rr2(.5)*a;jy=rr2(.5)*a;return[jx,jy]}
  const needle=(r,f)=>{const a=2.356+clamp(f,0,1)*4.712,co=Math.cos(a),si=Math.sin(a);line(-co*r*.18,-si*r*.18,co*r*.84,si*r*.84,r>40?4.4:3.4,INK);line(-co*r*.14,-si*r*.14,co*r*.8,si*r*.8,r>40?2.2:1.6,K.red);disc(0,0,r*.13,INK);disc(-.6,-.6,r*.06,K.brass)};
  // G: game state snapshot, see game.js
  function draw(G,dt){
    const W=c.clientWidth,H=c.clientHeight,d=Math.min(devicePixelRatio||1,2),kk=[W,H,d,L.pad,L.Y,L.st,fontsReady,save.day,!!G.free].join();
    if(c.width!==Math.round(W*d)||c.height!==Math.round(H*d)){c.width=Math.round(W*d);c.height=Math.round(H*d)}
    if(key!==kk&&G.cabin){key=kk;paintStill(d)}
    g=main;g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);if(!G.cabin)return;
    const{Y,u,land,top}=L,p=G.p,fast=clamp((p.speed-40)/35,0,1),amp=shakeAmp(G),live=G.mode==='run'?dt:0;
    if(fast+p.b>.05){const Q=Math.max(W,L.dashY)*.62,n=8+p.b*34;for(let i=0;i<n;i++){const an=Math.random()*6.283,r0=Q*(.5+Math.random()*.4),r1=r0*(1.06+p.b*.25);line(W/2+Math.cos(an)*r0,L.hor+Math.sin(an)*r0,W/2+Math.cos(an)*r1,L.hor+Math.sin(an)*r1,1+p.b,'rgba(255,232,205,'+(.05+.17*p.b)*Math.random()+')')}}
    // damage: cracks in the glass, then the weather on it
    const dm=1-p.hull/p.maxHull,ck=dm>.8?4:dm>.6?3:dm>.4?2:dm>.22?1:0;g.lineWidth=1.1;for(const l of CRACKS)if(l.k<ck){g.strokeStyle='rgba(255,240,220,.42)';g.beginPath();l.p.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x*W,y*L.dashY));g.stroke()}
    Weather.glass(g,L,live,p,jx,jy);
    // a gunsight painted on the glass: closes round whatever the guns have found, and fills as it breaks up
    if(G.mode==='run'&&G.lock&&!p.dead&&!G.lock.gone){const k=G.lock,r=clamp(k.r*1.35,13*u,H*.2),new_=sight.e!==k.e;if(new_){sight.e=k.e;sight.r=r*2.2}sight.r+=(r-sight.r)*Math.min(1,dt*14);const R=sight.r,on=run.rk>=1,col=on?'255,96,56':'255,214,140',x=k.x+jx,y=k.y+jy;
      if(y<L.dashY+10){g.lineCap='round';g.lineWidth=2.4*u;g.strokeStyle='rgba(30,14,8,.35)';for(let i=0;i<4;i++){const a=.785+i*1.571;g.beginPath();g.arc(x+1,y+1,R,a-.3,a+.3);g.stroke()}g.strokeStyle='rgba('+col+',.9)';for(let i=0;i<4;i++){const a=.785+i*1.571;g.beginPath();g.arc(x,y,R,a-.3,a+.3);g.stroke()}
        g.lineWidth=3*u;g.strokeStyle='rgba('+col+',.55)';g.beginPath();g.arc(x,y,R+5*u,-1.571,-1.571+6.283*k.f);g.stroke()}}else sight.e=null;
    g.drawImage(still,0,0,still.width,still.height,jx-M,jy-M,still.width/d,still.height/d);
    compass(G,dt);
    const acc=clamp(-p.steer*Math.min(1,p.speed/20)*1.1,-1,1);swayV+=((acc-sway)*32-swayV*2.6)*dt+rr2(amp*.05);sway=clamp(sway+swayV*dt,-1.3,1.3);
    const cs=L.comp.w/CS.w;g.save();g.translate(W/2+jx-62*cs,L.comp.y+39*cs+jy);g.scale(cs,cs);g.rotate(sway);line(0,0,0,15,1.4,'#e6c98f');stamp(SPR.skull,0,26);g.restore();
    if(mood.lamp>.5&&G.dark>.1){g.fillStyle='rgba(10,14,34,.42)';g.fillRect(0,L.dashY-16*u,W,H)}
    g.save();g.translate(W/2+jx,Y+jy);g.scale(u,u);
    if(G.dark>.3){g.globalCompositeOperation='lighter';for(const k of['speed','heat','fuel'])put(k,()=>{const r=k==='speed'?60:33,q=g.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,'rgba(255,170,80,.3)');q.addColorStop(1,'rgba(255,170,80,0)');g.fillStyle=q;g.fillRect(-r,-r,r*2,r*2)});g.globalCompositeOperation='source-over'}
    if(land){g.save();g.translate(L.safe*.62,top-9);g.rotate(sway*.32);stamp(SPR.cactus,0,-27);g.restore()}
    heatN+=(p.heat-heatN)*Math.min(1,dt*9);hullN+=(p.hull/p.maxHull-hullN)*Math.min(1,dt*9);ghost=ghost<hullN?hullN:ghost+(hullN-ghost)*Math.min(1,dt*1.6);fuelN+=(p.fuel-fuelN)*Math.min(1,dt*4);roll+=(G.scrap-roll)*Math.min(1,dt*6);if(Math.abs(G.scrap-roll)<1)roll=G.scrap;if(G.scrap<roll)roll=G.scrap;
    const blink=G.t%.44<.24;
    put('speed',()=>{// red arc: boost. The orange marker is where your thumb has set it, the needle is what the car is doing
      const A=v=>2.356+clamp(v*2.4/180,0,1)*4.712,cr=p.cruise||39,tp=p.top||61,b=p.lever>.8,set=p.rev>0?0:b?tp:clamp((p.lever-.06)/.62,0,1)*cr,a=A(set),hotp=p.hot&&blink;
      g.lineCap='butt';g.lineWidth=5;g.strokeStyle=hotp?'rgba(90,40,30,.5)':K.red;g.beginPath();g.arc(0,0,41.5,A(cr)+.05,A(tp)+.06);g.stroke();if(b&&!p.hot)glow(0,0,56,'255,120,50');
      words(Math.round(p.speed*2.4),0,30,19,INK);words(p.hot?'too hot':b?'boost':'',0,42,10.5,K.red);
      needle(48,p.speed*2.4/180+(p.speed>30?rr2(.004):0));;
      g.save();g.rotate(a);poly(INK,[43,0,60,-8.5,60,8.5]);poly(b?'#ff6a40':'#ffb23e',[46.5,0,57.5,-5.6,57.5,5.6]);g.restore()});
    if(p.revHeld||p.rev>0){revBody(1);if(p.rev>.18)put('rev',()=>{glow(0,0,70,'255,150,90')})}
    put('heat',()=>{if(p.hot)words('too hot',0,18,9,K.red);needle(25,heatN);if(p.hot&&blink)glow(0,0,30,'255,90,40')});put('fuel',()=>{needle(25,fuelN+(p.speed>5?rr2(.004):0));if(p.fuel<.2&&blink)glow(0,0,32,'255,140,40')});
    put('hull',()=>{const w=113,x=31,lo=hullN<.3,c=lo?(blink?'#ff6a4a':K.red):hullN<.6?'#e09a35':'#7fae58';g.save();g.beginPath();g.rect(x-1,6.5,w+2,14);g.clip();g.fillStyle='#f3d9b0';g.fillRect(x,7,w*ghost,13);g.fillStyle=c;g.fillRect(x,7,w*hullN,13);g.fillStyle='rgba(255,255,255,.22)';g.fillRect(x,7,w*hullN,4);
      for(let i=1;i<10;i++)line(x+w*i/10,8,x+w*i/10+.6,19,1.1,'rgba(43,26,23,.4)');g.restore();words('health',x+5,18,14,'#2b1a17','left');words(Math.ceil(p.hull),x+w-4,18,14,'#2b1a17','right');if(lo&&blink)glow(76,13,70,'255,50,30')});
    put('tyres',()=>{for(let i=0;i<4;i++){const t=p.tire[i],x=(i%2?1:-1)*10.5,y=i>1?6:-11,f=t<=0;if(f&&blink)glow(x,y,11,'255,60,30');poly(INK,[x-3.7,y-6,x+3.7,y-6,x+3.7,y+6,x-3.7,y+6]);poly(f?(blink?'#ff5a3a':'#7a2418'):t<.35?'#e2583a':t<.7?'#e8b04a':'#8fc46a',[x-2.4,y-4.7,x+2.4,y-4.7,x+2.4,y+4.7,x-2.4,y+4.7]);if(f)line(x-3,y-5,x+3,y+5,1.6,K.cream)}});
    put('radio',()=>radio(G));put('scope',()=>scope(G));
    put('tally',()=>{const late=G.time<30;words(G.free?'none':G.time>0?clock(G.time):'here!',22.5,7.4,15,late?K.red:INK);if(late&&blink)glow(22,2,30,'255,80,40');words(Math.round(roll),72,7.4,roll>9999?13:15,INK);
      const la=p.ammo<p.maxAmmo*.25;words(p.ammo,119,7.4,15,la?K.red:INK);if(la&&blink)glow(125,2,30,'255,90,40');const n=p.rockets,rc=n?K.red:'#a99a80';poly(rc,[137,-4.5,139.8,-1,139.8,5,141.5,8,132.5,8,134.2,5,134.2,-1]);words(n,145.5,7.4,12,n?INK:K.red)});
    put('radio',()=>{if(G.free)return words(G.got,98,60.5,14,K.cyan);const n=G.caches.length,w=Math.min(9.4,56/n);for(let i=0;i<n;i++){const x=84+w*(i+.5),on=i<G.got;disc(x,56.5,3.9,INK);disc(x,56.5,2.9,on?K.cyan:'#24403f');if(on)glow(x,56.5,7,'116,226,238')}});
    if(G.hint)put('wheel',()=>{const s=1/L.A.wheel[2];g.save();g.translate(land?66:92,land?-128:-268);g.scale(s,s);g.rotate(-.03);stamp(SPR.note);const l=wrap(G.hint,112,13.5);l.forEach((t,i)=>words(t,0,2+(i-(l.length-1)/2)*14+3,13.5,INK));g.restore()});
    put('wheel',()=>{const turn=p.steer*1.05;g.save();g.rotate(turn);stamp(SPR.wheel);const k=clamp(run.rk||0,0,1);if(G.cabin){if(k<1){disc(0,3,27.5,'rgba(38,16,12,'+(.62-.3*k)+')')}g.lineCap='butt';g.lineWidth=5;g.strokeStyle='#2b1a17';g.beginPath();g.arc(0,3,31,0,6.283);g.stroke();g.strokeStyle=k<1?K.amber:'#ff6a40';g.beginPath();g.arc(0,3,31,-1.571,-1.571+6.283*k);g.stroke();if(k>=1)glow(0,3,46,'255,110,60')}g.restore()});
    g.restore();
    // light spilling into the cabin
    if(U.uFlash.value>.15){g.fillStyle='rgba(214,228,255,'+Math.min(.22,U.uFlash.value*.13)+')';g.fillRect(0,0,W,H)}
    if(blast.intensity>30){g.fillStyle='rgba(255,130,50,'+Math.min(.3,blast.intensity/3000)+')';g.fillRect(0,L.dashY,W,H-L.dashY)}
    if(p.flash>0){const q=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,Math.max(W,H)*.7);q.addColorStop(0,'rgba(190,20,0,0)');q.addColorStop(1,'rgba(190,20,0,'+Math.min(.75,p.flash)+')');g.fillStyle=q;g.fillRect(0,0,W,H)}
  }
  function glow(x,y,r,rgb){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba('+rgb+',.5)');q.addColorStop(1,'rgba('+rgb+',0)');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}
  const clock=t=>{t=Math.max(0,Math.ceil(t));return(t/60|0)+':'+String(t%60).padStart(2,'0')};
  function wrap(t,max,size){g.font=size+'px '+HAND;const l=[];let cur='';for(const w of t.split(' ')){const n=cur?cur+' '+w:w;if(cur&&g.measureText(n).width>max){l.push(cur);cur=w}else cur=n}l.push(cur);return l}
  // the radio's lit window: news flashes first, then whoever is talking, then the station
  let said=null,saidL=[];
  function radio(G){
    g.save();g.beginPath();g.rect(9,9,130,37);g.clip();const t=G.toasts[0],r=G.radio;glow(74,27,80,t?'120,150,90':'90,120,70');
    if(t){const a=clamp(t.life*4,0,1);let s=21;g.font=s+'px '+HAND;const w=g.measureText(t.t).width;if(w>122)s*=122/w;g.globalAlpha=a*(t.max-t.life<.5&&G.t%.16<.06?.4:1);words(t.t,74,27.5+s*.32,s,t.c==='#ffe2b8'?K.amber:t.c);g.globalAlpha=1}
    else if(r){// big enough to read at speed: two lines, rolling up as it is spoken
      const S=16.5,h=17;if(said!==r){said=r;saidL=wrap(r.t,123,S)}let left=Math.floor((r.max-r.life)/Math.max(1,r.max-1.9)*r.t.length)+1,at=0,k=0;for(;at<saidL.length-1&&left>saidL[at].length;at++)left-=saidL[at].length+1;
      const first=Math.max(0,at-1);for(let i=first;i<=at;i++)words(i<at?saidL[i]:saidL[i].slice(0,Math.max(0,left)),12,(at?24:32)+(i-first)*h,S,K.amber,'left')}
    else if(G.job){const j=G.job,D=Math.hypot(j.x-G.p.x,j.z-G.p.z);let s=16;g.font=s+'px '+HAND;const w=g.measureText(j.title).width;if(w>122)s*=122/w;words(j.title,74,24.5,s,'#ffd84a');words(D>=995?(D/1000).toFixed(1)+' km':Math.round(D/5)*5+' m',12,41,14.5,K.amber,'left');words(clock(j.t),135,41,14.5,j.t<10&&G.t%.4<.2?'#ff7a4a':K.amber,'right')}
    else{words(Weather.S.kind.name,12,23,12.5,'rgba(255,184,77,.8)','left');for(let i=0;i<24;i++){const h=1.5+Math.abs(Math.sin(G.t*3+i*1.7)*Math.sin(G.t*1.3+i))*8;line(14+i*5.2,39-h*.5,14+i*5.2,39+h*.5,1.6,'rgba(255,184,77,.45)')}if(G.combo>1)words('x'+G.combo,134,23,14,K.amber,'right')}
    for(let y=11;y<46;y+=3)line(9,y,139,y,.6,'rgba(0,0,0,.16)');g.restore();if(r&&G.t%.7<.45)glow(122,56,14,'255,150,60');
  }
  function scope(G){
    const p=G.p,R=33;g.save();g.beginPath();g.arc(0,0,R+1,0,6.2832);g.clip();const sw=G.t*2.2;g.fillStyle='rgba(164,224,170,.1)';g.beginPath();g.moveTo(0,0);g.arc(0,0,R,sw,sw+.8);g.fill();line(0,0,Math.cos(sw+.8)*R,Math.sin(sw+.8)*R,1.2,'rgba(190,244,190,.4)');
    const co=Math.cos(p.h),si=Math.sin(p.h),at=(x,z,lim)=>{const dx=x-p.x,dz=z-p.z,rx=(-dx*co+dz*si)/8.5,ry=(dx*si+dz*co)/8.5,m=Math.hypot(rx,ry)/(R-4);return m>1&&!lim?null:[rx/Math.max(1,m),-ry/Math.max(1,m)]};
    for(const k of G.caches)if(!k.got&&!k.boss)disc(...at(k.x,k.z,true),3.4,K.cyan);
    if(G.shop){const[x,y]=at(G.shop.x,G.shop.z,true);poly('#ff9a3c',[x-3.6,y-3.6,x+3.6,y-3.6,x+3.6,y+3.6,x-3.6,y+3.6]);line(x-1.6,y+1.8,x+1.8,y-1.8,1.6,INK)}
    if(G.job){const[x,y]=at(G.job.x,G.job.z,true);if(G.t%.8<.6)poly('#ffd84a',[x,y-5,x+4.6,y,x,y+5,x-4.6,y])}
    {const[x,y]=at(HAVEN.x,HAVEN.z,true);poly(K.green,[x,y-5,x+4.6,y-.6,x+3.2,y+4,x-3.2,y+4,x-4.6,y-.6])}
    for(const e of G.foes)if(e.alive){const big=e.type==='rig'||e.type==='hauler',q=at(e.x,e.z,big);if(q)disc(...q,big?5:e.type==='biker'?1.8:e.K.mass>1.8?3.6:2.8,(big||e.type==='bomber'&&e.atk>0)&&G.t%.4<.2?'#ffe08a':'#ff6a45')}
    poly(K.cream,[0,-6,-4.4,5,0,2.6,4.4,5]);g.restore();line(-20,-26,-10,-31,2.4,'rgba(255,255,255,.22)');
  }
  let fontsReady=0;if(document.fonts)document.fonts.load('16px "Patrick Hand SC"').then(()=>fontsReady=1,()=>{});
  return{measure,draw,shake,clock,canvas:c,get L(){return L},get jolt(){return[jx,jy]},goal};
})();
