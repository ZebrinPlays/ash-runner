// Weather: rain in the world, water and dust on the windscreen, wipers. Levels run 0..1.
const Weather=(()=>{
  const KINDS=[
    {name:'Showers about',rain:.7},{name:'Dust on the wind',dust:.9},{name:'Heavy rain',rain:1},{name:'Thunderstorms',rain:1,bolt:1},{name:'Drizzle and dust',rain:.45,dust:.55},
  ];
  const S={rain:0,dust:0,wet:0,kind:KINDS[0],t:0,wipe:0,wiping:false,bolt:9,thunder:0};
  const at=day=>KINDS[(day-1)%KINDS.length];
  function start(day){S.kind=at(day);S.t=day===1?-14:(day*37)%22;S.rain=S.dust=S.wet=0;S.wipe=0;S.wiping=false;S.bolt=6;S.thunder=0;drops.length=0;clearGlass()}
  function calm(){S.rain=S.dust=S.wet=0;S.wiping=false;U.uWet.value=0;rain.visible=false}
  // ---- falling rain: line streaks in a box that follows the camera ----
  const N=1500,g=new T.BufferGeometry(),pos=new Float32Array(N*12),end=new Float32Array(N*8),ix=[];
  for(let i=0;i<N;i++){const x=Math.random()*22,y=Math.random()*22,z=Math.random()*22;pos.set([x,y,z,x,y,z,x,y,z,x,y,z],i*12);end.set([0,-1,0,1,1,-1,1,1],i*8);const o=i*4;ix.push(o,o+1,o+2,o+1,o+3,o+2)}g.setIndex(ix);
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('e',new T.BufferAttribute(end,2));
  const RU={uOff:{value:new T.Vector3()},uStreak:{value:new T.Vector3()},uCol:{value:new T.Color()},uA:{value:0}};
  const rain=new T.Mesh(g,new T.ShaderMaterial({uniforms:RU,side:T.DoubleSide,transparent:true,depthWrite:false,
    vertexShader:'attribute vec2 e;uniform vec3 uOff,uStreak;varying float a;void main(){vec3 p=mod(position+uOff-cameraPosition,22.)-11.;float l=length(p);a=smoothstep(1.5,4.,l)*(1.-smoothstep(7.,11.,l))*(1.-e.x*.75);vec3 w=normalize(cross(uStreak,p)+1e-4)*(.003+l*.0017);gl_Position=projectionMatrix*viewMatrix*vec4(p+uStreak*e.x+w*e.y+cameraPosition,1.);}',
    fragmentShader:'uniform vec3 uCol;uniform float uA;varying float a;void main(){gl_FragColor=vec4(uCol,a*uA);}'}));
  rain.frustumCulled=false;rain.renderOrder=6;rain.visible=false;scene.add(rain);
  function step(dt,p,storm){
    S.t+=dt;const on=S.t>0&&S.t%88<60,k=S.kind,goal=on?1:0;
    S.rain+=((k.rain||0)*goal-S.rain)*Math.min(1,dt*.32);S.dust+=((k.dust||0)*goal*(.65+.35*Math.sin(S.t*.7))-S.dust)*Math.min(1,dt*.5);
    S.wet+=clamp((S.rain>.08?1:0)-S.wet,-dt*.03,dt*.09);U.uWet.value=S.wet;
    ashOff.x+=dt*(1.5+(storm+S.dust*.8)*16);ashOff.y-=dt*.9;ashOff.z+=dt*(.7+S.dust*4);
    const wx=3+storm*8,vy=-25,wz=1.5;RU.uOff.value.x+=wx*dt;RU.uOff.value.y+=vy*dt;RU.uOff.value.z+=wz*dt;
    RU.uStreak.value.set((p.vx-wx)*.03,(p.vy-vy)*.03,(p.vz-wz)*.03);RU.uCol.value.copy(U.uFogB.value).lerp(_c.set('#f2f7f8'),.8);RU.uA.value=.6*Math.min(1,S.rain*1.6);
    rain.visible=S.rain>.03;g.setDrawRange(0,6*Math.round(N*Math.min(1,.15+S.rain*.85)));
    // splashes on the ground ahead
    if(S.rain>.15&&Math.random()<S.rain*dt*70){const a=p.h+rr2(.8),d=5+Math.random()*16,x=p.x+Math.sin(a)*d+p.vx*.1,z=p.z+Math.cos(a)*d+p.vz*.1;puff(x,terrain(x,z)+.08,z,{life:.22,s:.06,s1:.38,a:.4,c:'#cfd8da',vy:1})}
    if(S.wet>.4&&p.speed>12&&p.air<=0&&Math.random()<dt*30){const c=Math.cos(p.h),s=Math.sin(p.h),q=Math.random()<.5?-1:1;puff(p.x-s*2+c*q,p.y+.2,p.z-c*2-s*q,{life:.5,s:.3,s1:1.8,a:.25,vy:2.5,c:'#b9bdb8'})}
    // lightning now, thunder when the sound arrives
    if(k.bolt&&S.rain>.5&&(S.bolt-=dt)<0){S.bolt=5+Math.random()*9;U.uFlash.value=1.5;S.thunder=.5+Math.random()*1.6}
    if(S.thunder>0&&(S.thunder-=dt)<=0)Sound.play.thunder();
  }
  // ---- the windscreen ----
  const film=document.createElement('canvas'),f=film.getContext('2d'),SP=[];let fw=0,fh=0;const drops=[];
  function clearGlass(){f.setTransform(1,0,0,1,0,0);f.clearRect(0,0,film.width,film.height)}
  // drop sprites: dark upper rim, bright lower crescent, one glint
  function sprites(){for(const w of[1,.82,.68]){const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d');q.translate(32,32);q.scale(w,1);
    q.beginPath();q.moveTo(0,-27);q.bezierCurveTo(12,-22,25,-6,23,8);q.bezierCurveTo(21,30,-21,30,-23,8);q.bezierCurveTo(-25,-6,-12,-22,0,-27);
    const b=q.createLinearGradient(0,-27,0,28);b.addColorStop(0,'rgba(34,18,16,.5)');b.addColorStop(.45,'rgba(150,120,105,.14)');b.addColorStop(1,'rgba(255,240,222,.5)');q.fillStyle=b;q.fill();q.strokeStyle='rgba(38,22,18,.42)';q.lineWidth=2.5;q.stroke();
    q.strokeStyle='rgba(255,248,236,.85)';q.lineWidth=3.5;q.lineCap='round';q.beginPath();q.arc(0,6,15,.6,2.2);q.stroke();q.fillStyle='rgba(255,255,255,.9)';q.beginPath();q.ellipse(-8,-8,3.6,5.5,.5,0,7);q.fill();SP.push(c)}}
  sprites();
  const blade=(L,i,ph)=>{// tandem pair, parked flat to the left
    const land=L.land,len=land?Math.min(L.W*.36,(L.dashY)*1.42):L.W*.62,x=L.W*(land?[.36,.72][i]:[.4,.86][i]),y=L.dashY+7*L.u,k=(1-Math.cos(ph*6.2832))/2,a=-3.06+k*(land?1.95:1.7);return{x,y,len,a}};
  function glass(g2,L,dt,p,jx,jy){
    const W=Math.round(L.W),H=Math.round(L.dashY)+4,r=S.rain;
    if(fw!==W||fh!==H){fw=film.width=W;fh=film.height=H;drops.length=0}
    const area=W*H/170000,fast=clamp(p.speed/45,0,1);
    // fine spray builds up on the film until a blade clears it
    if(r>.03){let n=r*(95+p.speed*3.5)*area*dt;while(n>Math.random()){n--;const s=1.6+Math.random()*Math.random()*6;f.globalAlpha=.55+Math.random()*.4;f.drawImage(SP[Math.random()*3|0],Math.random()*W-s,Math.random()*H-s,s*2,s*2)}f.globalAlpha=1;
      if(drops.length<70*area&&Math.random()<r*dt*26*area)drops.push({x:Math.random()*W,y:Math.random()*H*.9,r:4+Math.random()*5.5,s:Math.random()*3|0,v:0,h:.15+Math.random()*.9,w:Math.random()*9})}
    if(S.dust>.05&&Math.random()<dt*40*S.dust){f.fillStyle='rgba(196,140,92,'+(.12+Math.random()*.2)+')';f.beginPath();f.arc(Math.random()*W,Math.random()*H,1+Math.random()*2.5,0,7);f.fill()}
    // beads hang, then run: down when slow, up and outward in the airflow
    for(let i=drops.length;i--;){const d=drops[i];if((d.h-=dt)<0){d.v=Math.min(1,d.v+dt*2.2);const up=fast*fast,vx=(d.x-W/2)/W*330*up+Math.sin(d.y*.06+d.w)*12,vy=lerp(46+d.r*9,-190,up)*d.v,ox=d.x,oy=d.y;d.x+=vx*dt;d.y+=vy*dt;d.r-=dt*.7;
        f.strokeStyle='rgba(255,240,224,.17)';f.lineWidth=d.r*.5;f.lineCap='butt';f.beginPath();f.moveTo(ox,oy);f.lineTo(d.x,d.y);f.stroke()}
      if(d.r<1.6||d.y>H+9||d.y<-9||d.x<-9||d.x>W+9)drops.splice(i,1)}
    // wipers run while there is something to clear, and always finish the stroke
    const need=r>.1||S.dust>.35,rate=r>.75?1/1.15:r>.4?1/1.6:1/2.6,was=S.wipe;
    if(need)S.wiping=true;if(S.wiping&&dt>0){S.wipe+=rate*dt;if((was<.5)!==(S.wipe<.5)||was===0)Sound.play.wiper();if(S.wipe>=1){S.wipe=need?S.wipe-1:0;S.wiping=need}}
    for(const i of[0,1]){const b=blade(L,i,S.wipe),o=blade(L,i,was);
      if(S.wiping){const a0=Math.min(b.a,o.a)-.012,a1=Math.max(b.a,o.a)+.012,r0=b.len*.2;
        f.globalCompositeOperation='destination-out';f.fillStyle='rgba(0,0,0,.93)';f.beginPath();f.arc(b.x,b.y,b.len,a0,a1);f.arc(b.x,b.y,r0,a1,a0,true);f.fill();f.globalCompositeOperation='source-over';
        for(let j=drops.length;j--;){const d=drops[j],dx=d.x-b.x,dy=d.y-b.y,q=Math.hypot(dx,dy);if(q<b.len+d.r&&q>r0){const a=Math.atan2(dy,dx);if(a>a0-.03&&a<a1+.03)drops.splice(j,1)}}}}
    if(r<.05&&S.dust<.1&&Math.random()<dt*8){f.globalCompositeOperation='destination-out';f.fillStyle='rgba(0,0,0,.05)';f.fillRect(0,0,W,H);f.globalCompositeOperation='source-over'}
    if(S.wet>.01||S.dust>.02)g2.drawImage(film,0,0,W,H);
    for(const d of drops){const s=d.r;g2.save();g2.translate(d.x,d.y);if(d.v>.1&&fast>.5)g2.rotate(Math.PI+(d.x/W-.5)*1.4);g2.drawImage(SP[d.s],-s,-s*1.1,s*2,s*2.3);g2.restore()}
    g2.lineCap='round';for(const i of[0,1]){const b=blade(L,i,S.wipe),c=Math.cos(b.a),s=Math.sin(b.a),X=b.x+jx,Y=b.y+jy,u=L.u,P=(k,o)=>[X+c*b.len*k-s*o,Y+s*b.len*k+c*o],ln=(k0,o0,k1,o1,w,col)=>{g2.strokeStyle=col;g2.lineWidth=w*u;g2.beginPath();g2.moveTo(...P(k0,o0));g2.lineTo(...P(k1,o1));g2.stroke()};
      ln(0,0,.6,3,5,'#1d1210');ln(.02,-.6,.58,2,1.6,'#7d6a5c');ln(.22,1,1,1,3.6,'#1d1210');ln(.24,-1,.98,-1,1,'rgba(255,230,200,.35)')}
  }
  return{S,at,start,calm,step,glass};
})();
