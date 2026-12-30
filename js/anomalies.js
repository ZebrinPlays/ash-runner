// What lives in the forest. Nothing here can be fought, only understood:
//   heave    a ring of cracked earth that throws whatever lingers over it. Cross it fast or go around.
//   watchers pale figures that move only when nobody is looking. Keep them in view, do not touch.
//   arc      a dead tree that stores lightning. It hums, then reaches. Do not linger.
//   tug      a drifting knot of scrap that hooks the car and drags it. Boost to tear loose.
//   rot      a low green fog that eats steel. Get out of it.
//   lull     a pocket where gravity rests. Harmless. It even mends things.
// And the Walker, which does not notice you, mostly.
const Zone=(()=>{
  const glowMat=(c,o=.9)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false});
  const rim=(c,pw=2.2)=>new T.ShaderMaterial({uniforms:{c:{value:new T.Color(c)},k:{value:1},uTime:U.uTime},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    vertexShader:'varying vec3 n,e;varying float y;void main(){vec4 q=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-q.xyz);y=position.y;gl_Position=projectionMatrix*q;}',
    fragmentShader:'varying vec3 n,e;varying float y;uniform vec3 c;uniform float k,uTime;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(e))),'+pw.toFixed(1)+');gl_FragColor=vec4(c*f*k*(.8+.2*sin(y*7.-uTime*2.)),1.);}'});
  const sph=(r,d=1)=>new T.IcosahedronGeometry(r,d);
  const GEO={
    watcher:build([[C(.1,.13,.95,5),'#8f897d',-.13,.47],[C(.1,.13,.95,5),'#8f897d',.13,.47],[C(.24,.17,.75,7),'#a7a093',0,1.25],[C(.05,.06,.85,5),'#a7a093',-.31,1.18,.04,.06,0,-.08],[C(.05,.06,.85,5),'#a7a093',.31,1.18,-.03,-.05,0,.1],[C(.06,.07,.18,5),'#a7a093',0,1.7],[sph(.17),'#bdb6a8',.03,1.88,0,0,0,.25]],.05),
    mound:build(Array.from({length:13},(_,i)=>{const a=i/13*6.283,q=3.6+(i%3)*.5;return[B(1.5+(i%2)*.8,.55+(i%4)*.22,1),i%2?'#3a3022':'#4b3d2a',Math.cos(a)*q,.12,Math.sin(a)*q,(i%3-1)*.3,-a,.35]}),.2),
    cracks:(()=>{const v=[];for(let i=0;i<9;i++){let a=i*.698,x=0,z=0;for(let s=0;s<4;s++){const b=a+(R()-.5)*.9,l=.95,X=x+Math.cos(b)*l,Z=z+Math.sin(b)*l,w=.13*(1-s*.2),nx=-Math.sin(b)*w,nz=Math.cos(b)*w;v.push(x+nx,.14,z+nz,X+nx*.7,.14,Z+nz*.7,x-nx,.14,z-nz,x-nx,.14,z-nz,X+nx*.7,.14,Z+nz*.7,X-nx*.7,.14,Z-nz*.7);x=X;z=Z}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));return g})(),
    arc:build([[C(.18,.5,8,6),'#120f10',0,4,0,.05],[C(.05,.2,4,5),'#120f10',1.2,6.3,0,0,0,-.8],[C(.05,.18,3.6,5),'#120f10',-1,7,.4,.3,0,.75],[C(.04,.16,3,5),'#120f10',.2,8,-1,-.6],[C(.04,.12,2.4,5),'#120f10',2.6,7.9,.2,0,0,-.1],...[0,1,2,3,4].map(i=>[B(.9,.4,.6),'#241d1c',Math.cos(i*1.3)*1,.1,Math.sin(i*1.3)*1,.3,i,.4])]),
    tug:build([[sph(1.1),'#4a3b32'],[B(2.6,.3,.5),'#6e3320',.2,.2,.1,.4,.5,.2],[B(.4,2.2,.4),'#3a4a4a',-.3,0,.4,.3,.2,.5],[C(.55,.55,.35,9),'#17110f',.8,-.4,-.5,.8,.3],[C(.55,.55,.35,9),'#17110f',-.9,.5,.2,.2,.3,1.2],[B(1.5,.08,1),'#8a7a5c',0,.9,-.4,.4,0,.3],[C(.05,.05,3,5),'#2a2420',.3,1.9,0,.1],[C(.03,.03,2.6,5),'#2a2420',0,-2.1],[B(.5,.12,.12),'#b8a893',.12,-3.4],[B(.12,.5,.12),'#b8a893',.35,-3.2]],.2),
    rocks:build(Array.from({length:12},(_,i)=>{const a=i*2.4,q=3+i*.75;return[sph(.35+R()*.8),i%3?'#59645a':'#6f7a68',Math.cos(a)*q,2+R()*8,Math.sin(a)*q,R()*3,R()*3]}),.2),
    leg:(()=>{const g=new T.CylinderGeometry(.5,.8,1,6,1);g.translate(0,.5,0);return build([[g,'#14161a']],.05)})(),
    body:build([[sph(5,1),'#15171b',0,0],[C(1.5,4,9,7),'#15171b',0,6,0,.1],[sph(2.2,1),'#15171b',.6,11.5,1.4],[C(.12,.3,10,5),'#15171b',2,13,-1,.3,0,-.4],[C(.12,.3,8,5),'#15171b',-1.6,13,-1,.4,0,.4]],.05),
  };
  const mesh=(g,m=MAT,sh=true)=>{const q=new T.Mesh(g,m);q.castShadow=sh;return q};
  const MAKE={
    heave(){const g=new T.Group();g.add(mesh(GEO.mound));g.hot=mesh(GEO.cracks,glowMat('#ff7a2a',.5),false);g.add(g.hot);return g},
    watcher(){return mesh(GEO.watcher)},
    arc(){const g=new T.Group();g.add(mesh(GEO.arc));g.orb=mesh(sph(.7,2),rim('#8fd0ff',1.4),false);g.orb.position.set(0,8.6,0);g.add(g.orb);g.ring=mesh(new T.RingGeometry(18.6,19,48).rotateX(-1.5708),glowMat('#7fc4ff',.0),false);g.ring.position.y=.4;g.add(g.ring);return g},
    tug(){const g=new T.Group();g.add(mesh(GEO.tug));g.eye=mesh(sph(.34,1),glowMat('#ffcf70',1),false);g.eye.position.set(0,-.9,0);g.add(g.eye);return g},
    lull(){const g=new T.Group();g.orb=mesh(sph(14,3),rim('#6fe0c8',2.6),false);g.add(g.orb);g.rocks=mesh(GEO.rocks);g.add(g.rocks);return g},
    rot(){return new T.Group()},
  };
  const pool={},live=[],SIZE={heave:5,watcher:.5,arc:1.2,tug:1.4,lull:14,rot:15};
  function add(type,x,z){const l=pool[type]||(pool[type]=[]);let m=l.find(q=>!q.visible);if(!m){m=MAKE[type]();scene.add(m);l.push(m)}m.visible=true;const y=terrain(x,z),e={type,x,z,y,m,alive:true,guard:type==='lull',t:Math.random()*2,h:Math.random()*6.28,s:0,cd:1+Math.random()};m.position.set(x,y,z);m.rotation.set(0,e.h,0);if(type!=='lull'&&type!=='rot')m.scale.setScalar(type==='watcher'?.95+Math.random()*.2:1);live.push(e);return e}
  function remove(e){e.alive=false;e.m.visible=false;if(hook.e===e)hook.e=null}
  const hook={e:null,t:0,fight:0};
  // ---- jagged light ----
  const bolts=Array.from({length:40},()=>{const m=new T.Mesh(new T.BoxGeometry(1,1,1),glowMat('#bfe4ff',1));m.visible=false;m.life=0;scene.add(m);return m});let bn=0;const _p=new T.Vector3(),_n=new T.Vector3();
  function bolt(a,b,w=.12,col='#bfe4ff',n=7,j=1.1){_p.copy(a);for(let i=1;i<=n;i++){_n.copy(a).lerp(b,i/n);if(i<n){_n.x+=rr2(j);_n.y+=rr2(j);_n.z+=rr2(j)}const m=bolts[bn=(bn+1)%bolts.length];m.position.copy(_p).lerp(_n,.5);m.lookAt(_n);m.scale.set(w,w,_p.distanceTo(_n));m.material.color.set(col);m.life=.12;m.visible=true;_p.copy(_n)}}
  const A=new T.Vector3(),Bv=new T.Vector3();
  // ---- things worth saying once ----
  const LORE={
    heave:'See the cracked ring glowing? The ground kicks there. Hit it fast or go round.',
    watcher:'Do not touch the people in the road. They are not people. And do not look away from them.',
    arc:'That dead tree is humming. If it can reach you it will. Keep moving.',
    tug:'Something is on the air above you. If it hooks the car, boost to shake it off.',
    rot:'Green fog eats steel. Straight through, no sightseeing.',
    lull:'Oh, that is a lull. Gravity forgets itself in there. Stay a moment, it is good for the car.',
    walker:'There. Tall, in the fog. Do not honk. It has never once looked down, and I would like to keep it that way.'};
  function meet(k){if(run.met[k]||p.dead)return;run.met[k]=1;save.lore=save.lore||{};if(!save.lore[k]&&run.phase==='calm'){save.lore[k]=1;store();say(LORE[k])}}
  const kinds=()=>{const d=save.day;return['heave','watcher','lull',...(d>1?['arc','heave']:[]),...(d>2?['tug','arc']:[]),...(d>3?['rot','tug']:[]),...(d>5?['arc','watcher','rot']:[])]};
  const DEATH={heave:'Thrown by the ground',watcher:'You touched one',arc:'Struck from the dark',tug:'Dragged off',rot:'Eaten by the rot',sky:'Struck from the dark',walker:'It stepped on you'};
  const harm=(n,k)=>hurt(n*(1-save.up.guns*.11),DEATH[k]);

  let spawnT=0,strikes=[],T0=0,flick=0,eventT=30,threat=0;
  function reset(){for(const e of live)remove(e);live.length=0;hook.e=null;strikes=[];spawnT=2;T0=0;flick=0;threat=0;eventT=26+Math.random()*10;walker.on=false;walker.g.visible=false;for(const b of bolts)b.visible=false}
  function place(){// somewhere ahead, still inside the fog
    const all=kinds(),brk=run.phase==='break';let type=pick(all);if(brk&&type==='lull')type='heave';
    if(type==='lull'&&live.some(e=>e.type==='lull'))type='heave';
    for(let i=0;i<10;i++){const a=p.h+rr2(i<6?.75:1.5),d=(brk?95:150)+Math.random()*60;let x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d;
      if((type==='heave'||type==='watcher')&&Math.random()<.7){const k=clamp(Math.round(x/S),-3,3),q=clamp(Math.round(z/S),-3,3),v=roadV(k,z),h=roadH(q,x);if(Math.abs(v-x)<Math.abs(h-z)){if(Math.abs(v-x)<70)x=v+rr2(3.5)}else if(Math.abs(h-z)<70)z=h+rr2(3.5)}
      if(Math.max(Math.abs(x),Math.abs(z))>1280||Math.hypot(x+6,z+45)<130||Math.hypot(x-p.x,z-p.z)<75||!free(x,z,type==='lull'||type==='rot'?1:SIZE[type]+.5)||live.some(e=>Math.hypot(e.x-x,e.z-z)<(e.type===type?60:26)))continue;
      if(G.caches.some(c=>!c.got&&Math.hypot(c.x-x,c.z-z)<SIZE[type]+20))continue;
      if(G.exit&&Math.hypot(G.exit.x-x,G.exit.z-z)<30)continue;
      if(type==='watcher'){const n=2+Math.random()*3+(brk?2:0)|0;for(let k=0;k<n;k++){const X=x+rr2(5),Z=z+rr2(6);if(free(X,Z,.8))add('watcher',X,Z)}}else add(type,x,z);return}
  }
  const angTo=e=>{const a=Math.atan2(e.x-p.x,e.z-p.z)-p.h;return Math.atan2(Math.sin(a),Math.cos(a))};
  function step(dt){
    const brk=run.phase==='break',calm=run.phase==='calm',night=mood.lamp>.5;T0+=dt;flick=Math.max(0,flick-dt);G.glitch=Math.max(0,(G.glitch||0)-dt);
    for(const b of bolts)if(b.visible&&(b.life-=dt)<=0)b.visible=false;
    // how many strange things share the fog with you
    const unrest=G.got/Math.max(1,G.caches.length)*.6+(1-G.time/run.total)*.3+save.day*.05,groups=live.filter(e=>e.type!=='watcher').length+live.filter(e=>e.type==='watcher').length*.35,cap=brk?9+save.day*.4:calm?2.2+unrest*4:0;
    if((spawnT-=dt)<0&&run.driven>(save.day===1?260:120)){spawnT=brk?.35:1.1;if(groups<cap)place()}
    let near_=0;
    for(let i=live.length;i--;){const e=live[i];if(e.alive){const d=Math.hypot(e.x-p.x,e.z-p.z);if(d>330){remove(e)}else{TICK[e.type](e,dt,d,brk);if(e.type!=='lull')near_=Math.max(near_,clamp(1-(d-SIZE[e.type])/62,0,1))}}if(!e.alive)live.splice(i,1)}
    if(brk)near_=Math.max(near_,.55);threat+=(near_-threat)*Math.min(1,dt*2.2);
    G.foes=live;pull(dt);stalk(dt);if(brk)rage(dt);else if(calm)omens(dt);
    // fireflies on dark, dry nights; seeds drifting by day
    if(calm&&threat<.4&&Weather.S.rain<.3&&Math.random()<dt*(night?7:0)){const a=p.h+rr2(.9),d=12+Math.random()*35,x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d;puff(x,terrain(x,z)+.6+Math.random()*2.2,z,{life:2.6,vx:rr2(.7),vy:rr2(.4),vz:rr2(.7),s:.1,s1:.16,a:1,add:1,c:'#c8f070',k:2.4,late:.4})}
    Sound.world({calm:calm?1:0,night:night?1:0,rain:Weather.S.rain,threat:p.dead?0:threat*(run.phase==='hush'?0:1),stat:clamp((threat-.6)*.6+(G.glitch>0?.8:0),0,1),chaos:brk?1:0,on:!p.dead});
  }
  const TICK={
    heave(e,dt,d){e.t+=dt;const m=e.m.hot.material;if(d<70)meet('heave');
      if(e.s===0){m.opacity=.28+.18*Math.sin(e.t*2.4);if(d<7.5&&p.y<e.y+3){e.s=1;e.cd=.95;Sound.play.rumble(1)}else if(d<60&&Math.random()<dt*5)puff(e.x+rr2(3),e.y+.3,e.z+rr2(3),{life:1.3,vy:2.4,s:.3,s1:1.6,a:.3,c:'#8c7a64'})}
      else if(e.s===1){e.cd-=dt;m.opacity=1;p.shake=Math.max(p.shake,clamp(.35-d/60,0,.3));e.m.position.y=e.y+Math.random()*.25;if(e.cd<0){e.s=2;e.cd=6;e.m.position.y=e.y;Sound.play.heave(clamp(1.1-d/90,.2,1));for(let i=0;i<22;i++)puff(e.x+rr2(3),e.y+.5,e.z+rr2(3),{life:1+Math.random(),vx:rr2(6),vy:7+Math.random()*13,vz:rr2(6),g:12,s:.8,s1:2.6,a:.6,c:i%3?'#5a4a36':'#8c7a64'});debris(e.x,e.y,e.z,9,0,0,1.5);
          if(d<9.5&&!p.dead){const k=1-d/14;p.vy=7+7*k;p.y+=.4;p.air=.01;p.w+=rr2(1.6*k);p.loose=.5;p.shake=.7;harm(5+7*k,'heave')}}}
      else{m.opacity=.08;if((e.cd-=dt)<0)e.s=0}},
    watcher(e,dt,d,brk){const a=Math.abs(angTo(e)),seen=d<140&&a<(Cockpit.L.land?.92:.5)&&!(G.glitch>1.2);if(d<75&&seen)meet('watcher');
      if(!seen&&!p.dead){const v=(brk?12:4.5+save.day*.22)*Math.min(1,d/6),x=e.x+(p.x-e.x)/d*v*dt,z=e.z+(p.z-e.z)/d*v*dt;if(free(x,z,.3)){e.x=x;e.z=z}else{e.x+=(p.z-e.z)/d*v*dt;e.z-=(p.x-e.x)/d*v*dt}e.moved=(e.moved||0)+v*dt}
      else{if((e.moved||0)>7&&d<26){Sound.play.sting();p.shake=Math.max(p.shake,.12)}e.moved=0}
      e.y=terrain(e.x,e.z);e.m.position.set(e.x,e.y,e.z);e.m.rotation.y=Math.atan2(p.x-e.x,p.z-e.z);
      if(d<2.5&&p.y<e.y+2&&!p.dead){remove(e);Sound.play.burst();U.uFlash.value=1.1;for(let i=0;i<22;i++)puff(e.x,e.y+1.2,e.z,{life:.5+Math.random()*.8,vx:rr2(10),vy:rr2(7)+3,vz:rr2(10),s:.4,s1:1.8,a:.8,c:i%2?'#e6e0d2':'#26201e'});p.shake=.6;p.vx*=.72;p.vz*=.72;p.loose=.3;G.glitch=3.5;flick=3.5;harm(9,'watcher')}},
    arc(e,dt,d){if(d<60)meet('arc');const R0=19,m=e.m;e.cd-=dt*(d<R0?1:.35);m.orb.material.uniforms.k.value=e.s?2.6+Math.random():.7+.3*Math.sin(T0*3);m.orb.scale.setScalar(e.s?1.5+Math.random()*.5:1);m.ring.material.opacity=d<55?(e.s?.5:.16):0;
      if(Math.random()<dt*(d<80?3:0)){A.set(e.x+rr2(.4),e.y+8.4,e.z+rr2(.4));Bv.set(e.x+rr2(3),e.y+4+Math.random()*3,e.z+rr2(3));bolt(A,Bv,.05,'#8fc8ff',4,.6)}
      if(!e.s&&e.cd<0){if(d<R0+3){e.s=1;e.cd=.75;Sound.play.charge(1)}else e.cd=1}
      else if(e.s&&e.cd<0){e.s=0;e.cd=2+Math.random();A.set(e.x,e.y+8.6,e.z);const hit=d<R0&&!p.dead;if(hit)Bv.set(p.x+Math.sin(p.h)*2,p.y+1,p.z+Math.cos(p.h)*2);else{Bv.set(e.x+rr2(12),0,e.z+rr2(12));Bv.y=terrain(Bv.x,Bv.z)}bolt(A,Bv,.2,'#d6ecff',10,1.6);bolt(A,Bv,.09,'#8fc8ff',8,2.4);Sound.play.arc(clamp(1-d/90,.15,1));sparks(Bv.x,Bv.y,Bv.z,12,1);blast.position.copy(Bv);blast.color.set('#8fc8ff');blast.intensity=Math.max(blast.intensity,350);
        if(hit){harm(8,'arc');G.glitch=2.4;flick=1.6;p.heat=Math.min(1,p.heat+.22);p.shake=.45}}},
    tug(e,dt,d){e.t+=dt;if(d<80)meet('tug');const H=7+Math.sin(e.t*1.2)*.8;if(hook.e!==e){e.cd-=dt;const v=e.cd>0?2:d<120?7.5:2.5,tx=p.x+p.vx*.5,tz=p.z+p.vz*.5,D=Math.hypot(tx-e.x,tz-e.z)||1;e.x+=(tx-e.x)/D*v*dt;e.z+=(tz-e.z)/D*v*dt;
        if(d<8&&e.cd<0&&!hook.e&&!p.dead&&p.y<e.y+5){hook.e=e;hook.t=6.5;hook.fight=0;Sound.play.latch();G.glitch=.5;p.shake=.4;G.hint='';if(run.phase==='calm')toast('Hooked!','#ffb84d',26,1.6)}}
      else{e.h+=dt*.5;const o=run.side;e.x+=(p.x+Math.cos(p.h)*-o*5-e.x)*Math.min(1,5*dt);e.z+=(p.z+Math.sin(p.h)*o*5-e.z)*Math.min(1,5*dt)}
      e.y+=(terrain(e.x,e.z)+(hook.e===e?5.5:H)-e.y)*Math.min(1,3*dt);e.m.position.set(e.x,e.y,e.z);e.m.rotation.set(Math.sin(e.t)*.2,e.t*.4,Math.cos(e.t*.8)*.2);e.m.eye.scale.setScalar(1+.3*Math.sin(e.t*9))},
    lull(e,dt,d){e.t+=dt;e.m.rocks.rotation.y=e.t*.12;e.m.rocks.position.y=Math.sin(e.t*.5)*.7;e.m.orb.position.y=2;if(d<60)meet('lull');if(d<13.5&&!p.dead){if(p.y<terrain(p.x,p.z)+3.2){p.vy=Math.min(2.6,p.vy+(20+5)*dt);p.y+=.06;p.air=Math.max(p.air,.09)}p.hull=Math.min(p.maxHull,p.hull+p.maxHull*.07*dt);if(!e.in){e.in=1;Sound.play.pull()}p.vx+=Math.sin(p.h)*(1.5+p.lever*4)*dt;p.vz+=Math.cos(p.h)*(1.5+p.lever*4)*dt;if(Math.random()<dt*9)puff(e.x+rr2(9),e.y+Math.random()*2,e.z+rr2(9),{life:2.4,vy:1.8,s:.09,s1:.14,a:1,add:1,c:'#9ff0dc',k:2,late:.3})}},
    rot(e,dt,d){if(d<70)meet('rot');if(d<130&&Math.random()<dt*22){const a=Math.random()*6.28,q=Math.sqrt(Math.random())*15,x=e.x+Math.cos(a)*q,z=e.z+Math.sin(a)*q;puff(x,terrain(x,z)+.8,z,{life:3.4,vx:rr2(.8),vy:.25,vz:rr2(.8),s:3,s1:7.5,a:.3,c:Math.random()<.5?'#8fa83a':'#5f7a2c',late:.35})}
      if(d<15&&p.y<e.y+4&&!p.dead){harm(5.5*dt,'rot');p.flash=Math.min(p.flash,.16);p.heat=Math.min(1,p.heat+.12*dt);if(Math.random()<dt*7)sparks(p.x+Math.sin(p.h)*2+rr2(1),p.y+.9,p.z+Math.cos(p.h)*2+rr2(1),2,.4)}},
  };
  function pull(dt){// hooked: a sideways drag that the tyres must fight, broken by boosting
    G.hooked=hook.e?hook.fight:0;if(!hook.e){run.side=run.side||(Math.random()<.5?-1:1);return}const e=hook.e,o=run.side;hook.t-=dt;p.vx+=-Math.cos(p.h)*o*8*dt*(1+.4*Math.sin(T0*7));p.vz+=Math.sin(p.h)*o*8*dt*(1+.4*Math.sin(T0*7));p.w+=-o*.9*dt;p.loose=Math.max(p.loose,.05);p.shake=Math.max(p.shake,.14);
    if(p.b>.5)hook.fight+=dt;A.set(e.x,e.y-3,e.z);Bv.set(p.x,p.y+1.6,p.z);if(Math.random()<.7)bolt(A,Bv,.05,'#ffd08a',3,.25);harm(1.3*dt,'tug');p.flash=Math.min(p.flash,.2);
    if(hook.fight>.75||hook.t<0||p.dead){const won=hook.fight>.75;hook.e=null;e.cd=9;run.side=0;Sound.play.latch();if(won){award(25,'Tore loose');debris(e.x,e.y-2,e.z,5,p.vx,p.vz);remove(e)}}}
  // ---- the break ----
  function rage(dt){
    p.shake=Math.max(p.shake,.05+.05*Math.sin(T0*3));
    if((spawnT*0+(rage.t=(rage.t||0)-dt))<0){rage.t=.55+Math.random()*.6;const lead=.9+Math.random()*.9,x=p.x+p.vx*lead+rr2(17),z=p.z+p.vz*lead+rr2(17);strikes.push({x,z,y:terrain(x,z),t:.85})}
    for(let i=strikes.length;i--;){const s=strikes[i];s.t-=dt;if(Math.random()<dt*50){const a=Math.random()*6.28;puff(s.x+Math.cos(a)*4.4*s.t,s.y+.3,s.z+Math.sin(a)*4.4*s.t,{life:.25,vy:3,s:.35,s1:.1,a:1,add:1,c:'#ff5a4a',k:2.4})}
      if(s.t<0){strikes.splice(i,1);A.set(s.x+rr2(16),s.y+90,s.z+rr2(16));Bv.set(s.x,s.y,s.z);bolt(A,Bv,.26,'#ffd6d0',11,5);bolt(A,Bv,.1,'#ff8a7a',9,8);const d=Math.hypot(s.x-p.x,s.z-p.z);blast.color.set('#ff9a7a');explode(s.x,s.y,s.z,.7);Sound.play.arc(clamp(1.1-d/70,.15,1));if(Math.random()<.5)Sound.play.boom(clamp(.8-d/110,.1,.7));U.uFlash.value=Math.max(U.uFlash.value,.55);if(d<5.5&&!p.dead){harm(11,'sky');G.glitch=1;p.shake=.6;shockwave(s.x,s.z,10)}}}
    // the forest comes up by the roots
    if(Math.random()<dt*5){const a=p.h+rr2(1),d=18+Math.random()*45,l=near(smashGrid,p.x+Math.sin(a)*d,p.z+Math.cos(a)*d);const it=l[Math.random()*l.length|0];if(it&&it.alive){breakItem(it);fling(it,rr2(7),rr2(7));const m=flyers[fn];m.v[1]=13+Math.random()*9;for(let i=0;i<6;i++)puff(it.x+rr2(1),it.y+.4,it.z+rr2(1),{life:1,vy:5,vx:rr2(3),vz:rr2(3),s:.6,s1:2.4,a:.5,c:'#4a3d2c'})}}
  }
  // ---- small wrongnesses while it is still calm ----
  function omens(dt){if((eventT-=dt)>0||p.dead)return;eventT=24+Math.random()*22-G.got*2;const k=Math.random();
    if(k<.34&&!walker.on&&save.day>1)rise(125+Math.random()*45);
    else if(k<.5){flick=1.7;G.glitch=1.2;Sound.play.charge(.35)}
    else if(k<.66)Sound.play.call(.35);
    else if(k<.8){Sound.play.rumble(.6);p.shake=.16}
    else if(!G.radio&&!queue.length)say(pick(['Quiet out there today. I keep checking the line is still open.','You hear that? No? Good. Forget it.','I used to camp near there. There was a lake. There is no lake on the map now.','Birds are good. When the birds stop, that is when you should worry.','Take your time. Until you cannot.','My clock just ran backwards for a second. Yours all right?']))}
  // ---- the Walker ----
  const walker={on:false,g:new T.Group(),legs:[],x:0,z:0,h:0,t:0,life:0};{walker.g.visible=false;walker.b=mesh(GEO.body,MAT,false);walker.g.add(walker.b);for(let i=0;i<3;i++){const up=mesh(GEO.leg,MAT,false),lo=mesh(GEO.leg,MAT,false);walker.g.add(up,lo);walker.legs.push({up,lo,x:0,z:0,y:0,fx:0,fz:0,tx:0,tz:0,k:1})}scene.add(walker.g)}
  function rise(d,close){const a=p.h+(Math.random()<.5?-1:1)*(.2+Math.random()*.35);walker.on=true;walker.g.visible=true;walker.x=p.x+Math.sin(a)*d;walker.z=p.z+Math.cos(a)*d;walker.h=a+(Math.random()<.5?1.35:-1.35);walker.life=close?1e9:40;walker.n=0;walker.close=close;walker.legs.forEach((l,i)=>{const b=i*2.09;l.x=l.tx=walker.x+Math.cos(b)*13;l.z=l.tz=walker.z+Math.sin(b)*13;l.k=1});Sound.play.call(.8)}
  const _u=new T.Vector3(0,1,0),_w=new T.Vector3();
  const limb=(m,a,b,w)=>{_w.copy(b).sub(a);const l=_w.length();m.position.copy(a);m.quaternion.setFromUnitVectors(_u,_w.normalize());m.scale.set(w,l,w)};
  function stalk(dt){
    const w=walker;if(!w.on){if(isBoss(save.day)&&run.phase!=='hush'&&run.driven>200)rise(150,true);return}
    const d=Math.hypot(w.x-p.x,w.z-p.z);if(d<210)meet('walker');w.life-=dt;w.t+=dt;if(w.close){let a=Math.atan2(p.x+p.vx*3-w.x,p.z+p.vz*3-w.z)-w.h;a=Math.atan2(Math.sin(a),Math.cos(a));w.h+=clamp(a,-.35*dt,.35*dt);if(d>300){w.on=false;return}}else if(w.life<0||d>420){w.on=false;w.g.visible=false;return}
    const v=w.close?(run.phase==='break'?10:6):6;w.x+=Math.sin(w.h)*v*dt;w.z+=Math.cos(w.h)*v*dt;const gy=terrain(clamp(w.x,-1500,1500),clamp(w.z,-1500,1500)),by=gy+21+Math.sin(w.t*1.4)*1.1;w.b.position.set(w.x,by,w.z);w.b.rotation.set(Math.sin(w.t*.7)*.08,w.h,Math.sin(w.t*.9)*.1);
    if(Math.random()<dt*.07)Sound.play.call(clamp(1.1-d/260,.15,.9));
    w.legs.forEach((l,i)=>{const b=w.h+i*2.094,hx=w.x+Math.sin(b)*12,hz=w.z+Math.cos(b)*12;
      if(l.k>=1&&Math.hypot(l.tx-hx,l.tz-hz)>17&&w.legs.every(q=>q.k>=1)){l.fx=l.x;l.fz=l.z;l.tx=hx+Math.sin(w.h)*15;l.tz=hz+Math.cos(w.h)*15;l.k=0}
      if(l.k<1){l.k=Math.min(1,l.k+dt/1.15);const s=l.k*l.k*(3-2*l.k);l.x=lerp(l.fx,l.tx,s);l.z=lerp(l.fz,l.tz,s);l.lift=Math.sin(l.k*3.1416)*9;if(l.k>=1){l.lift=0;const q=Math.hypot(l.x-p.x,l.z-p.z);Sound.play.step(clamp(1.1-q/190,.08,1));p.shake=Math.max(p.shake,clamp(.6-q/130,0,.6));const gy2=terrain(l.x,l.z);if(q<130)for(let n=0;n<12;n++)puff(l.x+rr2(2),gy2+.4,l.z+rr2(2),{life:1.4,vx:rr2(6),vy:2+Math.random()*4,vz:rr2(6),s:1,s1:4,a:.45,c:'#6a6455'});if(q<13&&!p.dead){shockwave(l.x,l.z,18);if(q<4.5)harm(45,'walker');else harm(8,'walker')}for(const it of near(smashGrid,l.x,l.z))if(it.alive&&Math.hypot(it.x-l.x,it.z-l.z)<5)smashIt(it,rr2(6),rr2(6),false)}}
      const y=terrain(clamp(l.x,-1500,1500),clamp(l.z,-1500,1500))+(l.lift||0)-.5;A.set(w.x+Math.sin(b)*3,by-2,w.z+Math.cos(b)*3);Bv.set((A.x+l.x)/2+Math.sin(b)*9,by*.6+y*.4+6,(A.z+l.z)/2+Math.cos(b)*9);limb(l.up,A,Bv,1.35);_n.set(l.x,y,l.z);limb(l.lo,Bv,_n,1.05)});
  }
  return{step,reset,GEO,live,add,bolt,LORE,rise,walker,hook,get flick(){return flick},get threat(){return threat}};
})();
