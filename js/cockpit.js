// Layout of the cabin, and everything painted on the windscreen. Units: origin bottom-centre of the dash, scaled by L.u.
const Cockpit=(()=>{
  const c=document.getElementById('hud'),g=c.getContext('2d');
  const line=(x1,y1,x2,y2,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()};
  const probe=document.getElementById('safe');
  let wasLand=null,L={},jx=0,jy=0;
  // where each instrument sits: [x, y, scale]
  const PLACE={
    land:{wheel:[0,-36,.95],speed:[0,-101,1],boost:[-103,-85,1.42],radio:[-62,-144,1],hull:[-64,-75,1],tally:[-64,-31,1],scope:[136,-101,1],pause:[128,-31,1],tyres:[175,-30,1],rev:[0,-24,1]},
    port:{wheel:[-96,-30,.84],speed:[134,-88,.72],boost:[-107,-200,1.75],radio:[-26,-252,.94],hull:[-28,-187,.94],tally:[-28,-145,.94],scope:[156,-201,.92],pause:[42,-60,.95],tyres:[72,-104,.72],rev:[124,-15,.74]}};
  function measure(W,H){
    const land=W>H*1.25,q=getComputedStyle(probe),pad=land?Math.max(parseFloat(q.paddingLeft)||0,parseFloat(q.paddingRight)||0):0;
    const st=parseFloat(q.paddingTop)||0,Y=H-Math.min(parseFloat(q.paddingBottom)||0,H*.06);// Y: where the dash rests, above the home bar
    const u=land?Math.min((W-pad*2)/720,Y/390):Math.min(W/390,Y/750),top=land?-170:-278,flip=land!==wasLand;wasLand=land;
    const dashY=Y+top*u,safe=(W/2-pad)/u,A={...PLACE[land?'land':'port']};if(land){A.wheel=[-safe+118,-36,.95];const e=clamp(safe-354,0,26)*.5;A.speed=[safe-90,-101,.97];A.rev=[safe-92,-24,.9];A.boost=[-103-e,-85,1.42];A.scope=[136+e,-101,1];A.pause=[128+e,-36,.88];A.tyres=[175+e,-32,.92]}
    const cw=(land?232:206)*u,ch=40*u,cy=land?H*.02+3*u:Math.max(H*.02+3*u,st+3*u);
    L={W,H,Y,st,land,pad,u,top,flip,A,safe,dashY,hor:land?(Y+(top-15)*u)*.54:Math.max(H*.36,st+(dashY-st)*.5),f:land?Math.max(H*.95,W*.5):Math.min(W,H)*.92,glH:Math.min(H,Math.ceil(dashY+26*u)),comp:{x:W/2,y:cy,w:cw,h:ch},pause:{x:W/2+A.pause[0]*u,y:Y+A.pause[1]*u,r:Math.max(24,21*u)},rev:{x:W/2+(A.rev[0]-84*A.rev[2])*u,y:Y+(A.rev[1]-27*A.rev[2])*u}};// reverse: from here to the corner of the screen
    // with the buttons on, the right end of the dash belongs to the pedals: the speedometer takes the radar's place, and there is no reverse slab
    if(Pad.on&&land){A.speed=[132,-103,.8];A.scope=[1e3,300,1];A.rev=[1e3,300,1];if(OPT.swap){for(const k of['wheel','speed','boost','pause','tyres'])A[k]=[-A[k][0],A[k][1],A[k][2]];A.radio=[-86,-144,1];A.hull=[-89,-75,1];A.tally=[-88,-31,1]}}L.pause.x=W/2+A.pause[0]*u;L.pause.box=[L.pause.x-40,L.pause.y-40,80,Math.min(80,H-L.pause.y+40)];Pad.fit(L);
    return Chase.on?Chase.layout(L):L
  }
  const CRACKS=(()=>{const r=seeded(5),l=[];for(let k=0;k<4;k++){const cx=[.78,.22,.6,.4][k],cy=[.4,.62,.75,.3][k];for(let i=0;i<9;i++){let a=i*.7+r()*.4,x=cx,y=cy;const p=[[x,y]];for(let s=0;s<4;s++){a+=(r()-.5)*.7;x+=Math.cos(a)*(.03+r()*.05);y+=Math.sin(a)*(.03+r()*.05);p.push([x,y])}l.push({k,p})}}return l})();
  const sight={e:null,r:0};
  const shakeAmp=G=>OPT.shake*Math.min(24,(G.p.shake*13+clamp((G.p.speed-26)/26,0,1)*1.1+G.p.b*2)*(G.moving?1:0));
  // one shake per frame, shared by the dash and the bonnet so they move as one piece
  function shake(G){const a=shakeAmp(G);jx=rr2(.5)*a;jy=rr2(.5)*a;return[jx,jy]}
  // G: game state snapshot, see game.js
  // the edge of the glass, minus what hangs in front of it
  function pane(){const{W,H,u,land,dashY,top}=L,post=land?.05:.075,roof=H*(land?.05:.04)+(land?0:L.st*.4),c=L.comp,k=c.w/232;g.beginPath();g.moveTo(W*.02+jx,roof+jy);g.lineTo(W*.98+jx,roof+jy);g.lineTo(W*(1-post)+jx,dashY-9*u+jy);g.quadraticCurveTo(W/2+jx,dashY-(land?17:31)*u+jy,W*post+jx,dashY-9*u+jy);g.closePath();
    g.rect(c.x-116*k+jx,c.y-60*k+jy,232*k,100*k);g.rect(c.x-31*k+jx,c.y+40*k+jy,62*k,19*k);g.clip('evenodd')}
  // what is on the windscreen: speed, rain, cracks, the gunsight. The car itself is modelled in cabin.js
  function draw(G,dt){
    const W=c.clientWidth,H=c.clientHeight,d=Math.min(devicePixelRatio||1,2);if(c.width!==Math.round(W*d)||c.height!==Math.round(H*d)){c.width=Math.round(W*d);c.height=Math.round(H*d)}
    g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);if(!G.cabin)return;
    const{u}=L,p=G.p,fast=clamp((p.speed-26)/26,0,1),live=G.mode==='run'?dt:0,out=Chase.on;g.save();if(!out)pane();
    if(fast+p.b>.05){const Q=Math.max(W,L.dashY)*.62,n=8+p.b*34;for(let i=0;i<n;i++){const an=Math.random()*6.283,r0=Q*(.5+Math.random()*.4),r1=r0*(1.06+p.b*.25);line(W/2+Math.cos(an)*r0,L.hor+Math.sin(an)*r0,W/2+Math.cos(an)*r1,L.hor+Math.sin(an)*r1,1+p.b,'rgba(255,232,205,'+(.05+.17*p.b)*Math.random()+')')}}
    if(out)Chase.rain(g,L);else{
    g.strokeStyle='rgba(255,236,205,.045)';g.lineWidth=13*u;for(const x of[.2,.3,.74]){g.beginPath();g.moveTo(W*x,0);g.lineTo(W*(x-.12),L.dashY);g.stroke()}
    const dm=1-p.hull/p.maxHull,ck=dm>.8?4:dm>.6?3:dm>.4?2:dm>.22?1:0;g.lineWidth=1.1;for(const l of CRACKS)if(l.k<ck){g.strokeStyle='rgba(255,240,220,.42)';g.beginPath();l.p.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x*W,y*L.dashY));g.stroke()}
    Weather.glass(g,L,live,p,jx,jy);Storm.glass(g,L,live);Hits.glass(g,L)}
    // the sight closes round whatever the guns have found, and fills as it breaks up
    if(G.mode==='run'&&G.lock&&!p.dead&&!G.lock.gone){const k=G.lock,r=clamp(k.r*1.35,13*u,H*.2),new_=sight.e!==k.e;if(new_){sight.e=k.e;sight.r=r*2.2}sight.r+=(r-sight.r)*Math.min(1,dt*14);const R=sight.r,on=run.rk>=1,col=on?'255,96,56':'255,214,140',x=k.x+jx,y=k.y+jy;
      if(y<L.dashY+10){g.lineCap='round';g.lineWidth=2.4*u;g.strokeStyle='rgba(30,14,8,.35)';for(let i=0;i<4;i++){const a=.785+i*1.571;g.beginPath();g.arc(x+1,y+1,R,a-.3,a+.3);g.stroke()}g.strokeStyle='rgba('+col+',.9)';for(let i=0;i<4;i++){const a=.785+i*1.571;g.beginPath();g.arc(x,y,R,a-.3,a+.3);g.stroke()}
        g.lineWidth=3*u;g.strokeStyle='rgba('+col+',.55)';g.beginPath();g.arc(x,y,R+5*u,-1.571,-1.571+6.283*k.f);g.stroke();const sh=k.e.open>0?1:k.e.sh||0;if(sh>.02){g.lineWidth=4*u;g.strokeStyle='rgba(255,210,58,.95)';g.beginPath();g.arc(x,y,R+10*u,-1.571,-1.571+6.283*Math.min(1,sh));g.stroke()}}}else sight.e=null;
    if(G.mode==='run'||G.mode==='pause')Gore.lens(g,L);if(G.mode==='run'){Patrols.draw(g,L);Brawl.draw(g,L);Rampage.draw(g,L)}if(!out)Threat.glass(g,L,live);g.restore();
    if(U.uFlash.value>.15){g.fillStyle='rgba(214,228,255,'+Math.min(.22,U.uFlash.value*.13)+')';g.fillRect(0,0,W,H)}
    Hits.draw(g,W,H);if(G.mode!=='over'){if(out)Chase.hud(g,L,dt);Pad.draw(g,dt)}
  }
  let fontsReady=0;if(document.fonts)document.fonts.load('16px "Patrick Hand SC"').then(()=>fontsReady=1,()=>{});
  return{measure,draw,shake,clock:t=>Cabin.clock(t),get fonts(){return fontsReady},canvas:c,get L(){return L},get jolt(){return[jx,jy]}};
})();
