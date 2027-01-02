// Nests: what the monsters built. Ribs, flesh and eggs, open on every side so you can go through at full speed.
// Also the eggs themselves, which turn up in trails on the road too. Run one over and it pops.
const Nest=(()=>{
  const TAU=6.2832,sin=Math.sin,cos=Math.cos,BONE='#e6dcc0',ASH='#2a2422',COAL='#171212';
  const made=(k,f)=>shapeOf(k,()=>Beast.clay(f));
  // a rib, or anything else that curves: points joined by ever thinner limbs, with a knuckle at each joint
  const curve=(q,P,r0,r1,c,n=6,k=1)=>{for(let i=1;i<P.length;i++){const a=(i-1)/(P.length-1),b=i/(P.length-1),u=r0+(r1-r0)*a,v=r0+(r1-r0)*b;q.limb(P[i-1],P[i],u,v,c,n,k);if(i<P.length-1)q.lump(...P[i],v*1.25,v*1.1,v*1.25,c,0,0,k)}};
  const sac=(q,x,y,z,r,c='#8fe03a',k=2)=>{q.lump(x,y,z,r,r*1.35,r,c,0,1,k);q.limb([x,y+r*1.1,z],[x,y+r*2.2,z],r*.22,r*.4,'#8a1a1c',4);for(let i=0;i<4;i++){const a=i/4*TAU;q.limb([x+cos(a)*r*.5,y+r*1.1,z+sin(a)*r*.5],[x+cos(a+.5)*r*1.02,y-r*.4,z+sin(a+.5)*r*1.02],r*.09,r*.05,'#5a0e14',4)}};
  // the thing you see from far off: a backbone standing on end, as tall as an eight-storey house, hung with eggs
  const spire=burnt=>made('nsSpire'+!!burnt,q=>{const B_=burnt?ASH:BONE,R_=burnt?COAL:'#8a1a1c',at=t=>[sin(t*3.4)*2.6*(1-t*.3),t*25,sin(t*2.1)*1.6],n=burnt?9:13;
    for(let i=0;i<7;i++){const a=i/7*TAU;q.limb([cos(a)*.6,2.6,sin(a)*.6],[cos(a)*4.6,-.4,sin(a)*4.6],.9,.25,R_,6)}q.lump(0,1,0,2.4,2,2.4,R_,0,1);
    for(let i=0;i<n;i++){const t=i/12,a=at(t),b=at(t+.083),s=1.25*(1-t*.62);q.limb(a,b,s*.62,s*.55,R_,6);q.lump(a[0],a[1]+.5,a[2],s*1.05,.62,s*1.05,B_,0,1);for(const k of[0,1,2,3]){const u=k*1.571+i*.5;q.spike(a[0]+cos(u)*s*.8,a[1]+.5,a[2]+sin(u)*s*.8,cos(u)*s*1.9,s*.9,sin(u)*s*1.9,s*.24,B_)}}
    if(!burnt){for(const[t,x,z,r]of[[.3,1.9,.8,.75],[.42,-1.7,1.1,.9],[.55,1.5,-1.2,.8],[.68,-1.3,-.8,.65],[.82,1,.7,.55]]){const a=at(t);sac(q,a[0]+x,a[1]-1,a[2]+z,r,'#c8ff4a',2.6);q.limb([a[0],a[1]+.6,a[2]],[a[0]+x,a[1]+r*1.1-1+r,a[2]+z],.18,.12,R_,4)}
      const a=at(1.05);for(let i=0;i<5;i++){const u=i/5*TAU;curve(q,[[a[0],a[1]-.6,a[2]],[a[0]+cos(u)*1.5,a[1]+.8,a[2]+sin(u)*1.5],[a[0]+cos(u)*1.1,a[1]+2.9,a[2]+sin(u)*1.1]],.3,.03,BONE)}q.lump(a[0],a[1]+.8,a[2],.95,1.15,.95,'#ff4a2a',0,1,3)}});
  // two ribs that meet overhead. Wide enough to drive under without lifting off
  const arch=(burnt,v)=>made('nsArch'+!!burnt+v,q=>{const c=burnt?ASH:BONE,R_=burnt?COAL:'#8a1a1c';for(const s of[-1,1]){curve(q,[[s*9.2,-.6,0],[s*10.4,4,.4],[s*9,8.6,.3],[s*5.4,12,0],[s*(burnt?3.4:.6),burnt?12.6:13.8,-.3]],1.05,.14,c,7);q.lump(s*9.2,.2,0,1.9,1.1,1.7,R_,0,1);for(const[y,x]of[[3.2,10.4],[7.4,9.6]])q.spike(s*x,y,0,s*2,1.5,(v?-1:1)*.8,.34,c)}
    if(!burnt){for(const[x,y,d]of[[-4.6,12,2.4],[1.4,13.3,3.2],[5.4,11.6,2]]){q.limb([x,y,0],[x,y-d,0],.12,.07,R_,4);sac(q,x,y-d-.9,0,.55,v?'#ff8a2a':'#a8e84a',2.2)}for(let i=0;i<5;i++){const x=-5+i*2.5;q.limb([x,12.9-Math.abs(x)*.22,0],[x+.9,9.7+(i%2),.3],.09,.01,R_,4)}}});
  const claw=burnt=>made('nsClaw'+!!burnt,q=>{const c=burnt?ASH:BONE;curve(q,[[0,-.6,0],[0,2.6,.9],[0,5,2.5],[0,6.3,4.8]],.8,.05,c,6);q.lump(0,.1,0,1.5,.7,1.5,burnt?COAL:'#8a1a1c',0,1)});
  // flesh over the ground, laid on the hills as they are, with veins running in to the middle
  function creep(p,burnt){return shapeOf('nsCreep'+p.n+!!burnt,()=>Beast.clay(q=>{const r=seeded(p.n*91+5),A=44,Rn=18,y0=terrain(p.x,p.z),edge=Array.from({length:A},(_,i)=>.72+.18*sin(i*.94+p.n)+.14*sin(i*2.5)+r()*.16),at=(i,j)=>{const a=(i%A)/A*TAU,t=j/Rn,R=50*t*(1-t*t*(1-edge[i%A])),x=cos(a)*R,z=sin(a)*R;return[x,terrain(p.x+x,p.z+z)-y0+(j===Rn?-2.6:j===Rn-1?.05:.16+.2*Math.abs(sin(i*1.7+j*2.3))*(1-t*.6)),z]};
    const C1=burnt?['#1d1716','#26201d','#151010']:['#6a1418','#7d1c1e','#541014','#8a2a28'];for(let j=0;j<Rn;j++)for(let i=0;i<A;i++){q.ink(C1[(i*7+j*5)%C1.length],1-.25*j/Rn);const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1);if(j)q.tri(a,b,c);q.tri(a,c,d)}
    for(let i=0;i<11;i++){let a=i/11*TAU+r()*.3,l=null;for(let j=1;j<11;j++){const R=4+j*3.7;a+=(r()-.5)*.24;const x=cos(a)*R,z=sin(a)*R,o=[x,terrain(p.x+x,p.z+z)-y0+.34,z];if(l)q.limb(l,o,.42-j*.03,.39-j*.03,burnt?COAL:i%2?'#c8404a':'#a82a5a',4,burnt?1:1.25);l=o}}}))}
  // the cage round the Heart. Each rib swings out on its own foot once the sacs are dead
  const cage=new T.Group(),bars=[];cage.visible=false;scene.add(cage);let swing=0;
  function bars_(){if(bars.length)return;const g=made('nsBar',q=>curve(q,[[0,-.5,0],[0,3.4,1.4],[0,6.6,.9],[0,8.9,-1.4],[0,9.7,-3.7]],.62,.06,BONE,6));for(let i=0;i<8;i++){const o=new T.Group(),m=new T.Mesh(g,MAT);m.castShadow=true;const a=i/8*TAU;o.position.set(sin(a)*4.5,0,cos(a)*4.5);o.rotation.y=a;o.add(m);cage.add(o);bars.push(m)}}
  function lock(x,z){bars_();cage.position.set(x,terrain(x,z),z);cage.visible=true;swing=0;for(const m of bars)m.rotation.x=0}
  function step(dt,open){if(!cage.visible)return;if(open&&swing<1){swing=Math.min(1,swing+dt*1.6);const k=swing*swing*(3-2*swing);bars.forEach((m,i)=>m.rotation.x=k*(1.15+.18*sin(i*2.4)))}}
  const gone=()=>{cage.visible=false};
  // ---- what stands on the map ----
  SITE.fort=(p,r)=>{const burnt=typeof save!=='undefined'&&save.forts.includes(p.n),mark=(m,n)=>{m.name=n;return m};
    const c=mark(landmark(creep(p,burnt),p.x,p.z),'creep');c.castShadow=false;
    const a0=r()*TAU;mark(landmark(spire(burnt),p.x+13,p.z+13,a0),'spire');circle(p.x+13,p.z+13,2.2,20);
    for(let i=0;i<6;i++){const a=i*TAU/6+.26,x=p.x+sin(a)*35,z=p.z+cos(a)*35,F=[-9.2,9.2].map(o=>local(x,z,a,o,0));if(F.some(q=>roadDist(q[0],q[1])<7.5))continue;mark(landmark(arch(burnt,i%2),x,z,a),'arch'+i%2);for(const q of F)circle(q[0],q[1],1.3,9)}
    for(let i=0;i<13;i++){const a=i*TAU/13+r()*.3,d=45+r()*15,x=p.x+sin(a)*d,z=p.z+cos(a)*d;if(roadDist(x,z)<9||!clear(x,z,2))continue;const m=mark(landmark(claw(burnt),x,z,a),'claw');m.scale.setScalar(.6+r()*.55);m.updateMatrix();circle(x,z,.8,4)}
    for(let i=0;i<7;i++){const a=r()*TAU,d=30+r()*34,x=p.x+cos(a)*d,z=p.z+sin(a)*d;if(clear(x,z,1.5)&&roadDist(x,z)>10)put('skull',x,z,r()*6,.9)}};
  // burned out: everything that stood there turns to coal
  function burn(q){for(const m of special)if(m.name&&Math.hypot(m.position.x-q.x,m.position.z-q.z)<75){const n=m.name;if(n==='creep')m.geometry=creep(q,true);else if(n==='spire')m.geometry=spire(true);else if(n==='claw')m.geometry=claw(true);else if(n.startsWith('arch'))m.geometry=arch(true,+n[4])}}
  // a hole in the ground with teeth, for the bomb run, and the bed a queen egg lies in
  const hole=()=>made('nsHole',q=>{q.lump(0,-.1,0,5.2,.32,5.2,'#050203',0,1);for(let i=0;i<14;i++){const a=i/14*TAU,x=sin(a),z=cos(a);q.lump(x*6.1,.05,z*6.1,1.7,.75+.25*(i%2),1.5,i%3?'#8a1a1c':'#b9a6a0',0,1);q.spike(x*5.3,.4,z*5.3,-x*1.7,1.3,-z*1.7,.36,BONE);if(i%2)q.limb([x*7,.3,z*7],[x*11.5,-.1,z*11.5],.5,.1,'#6a1418',5)}});
  const bed=()=>made('nsBed',q=>{for(let i=0;i<5;i++){const a=i*TAU/5+.5,x=sin(a)*13,z=cos(a)*13;q.lump(x,.8,z,2.5,1.7,2.5,i%2?'#8a1a1c':'#6a1418',0,1);sac(q,x,2.7,z,.7,'#c8ff4a',2.2);for(const s of[-1,1])curve(q,[[x+s*1.6,0,z],[x*.86+s*1.5,4,z*.86],[x*.5+s*.5,6.6,z*.5]],.38,.05,BONE)}for(let i=0;i<9;i++){const a=i/9*TAU;q.limb([sin(a)*2,.1,cos(a)*2],[sin(a)*12,-.1,cos(a)*12],.5,.25,'#7d1c1e',5)}q.lump(0,0,0,3.2,.5,3.2,'#541014',0,1)});
  const blister=()=>made('nsBlister',q=>{q.lump(0,.1,0,1.15,.22,1.05,'#3a0c22',0,1);q.lump(0,.6,0,.74,.68,.7,'#5a1440',0,1,1.3);for(const[x,y,z,r]of[[.3,.95,.2,.36],[-.38,.72,.25,.3],[.05,.78,-.45,.34],[.5,.45,-.15,.24],[-.3,1,-.18,.25]])q.lump(x,y,z,r,r,r,'#a8f02a',0,1,2.6);for(let i=0;i<7;i++){const a=i/7*TAU;q.limb([cos(a)*.5,.5,sin(a)*.5],[cos(a+.3)*1.5,.02,sin(a+.3)*1.5],.11,.03,'#7a1c3c',4)}});
  const queen=()=>made('nsQueen',q=>{q.lump(0,.62,0,.52,.72,.52,'#ffb02a',0,1,2);for(let i=0;i<5;i++){const a=i/5*TAU;q.limb([cos(a)*.2,1.2,sin(a)*.2],[cos(a+.6)*.54,.45,sin(a+.6)*.54],.06,.04,'#8a1a1c',4)}q.lump(0,.05,0,.6,.16,.6,'#6a1418')});
  return{blister,lock,step,gone,burn,hole,bed,queen,creep,spire,arch};
})();

// ---- eggs: small, soft and worth something. tag says who laid them ----
const Eggs=(()=>{
  const M=64;let m=null,l=[];const m4=new T.Matrix4(),q_=new T.Quaternion(),v_=new T.Vector3(),s_=new T.Vector3(),e_=new T.Euler();
  function mesh(){if(m)return;m=new T.InstancedMesh(Beast.clay(q=>{q.lump(0,.72,0,.62,.86,.62,'#d8b06a',0,1,1.25);q.lump(.1,.9,.38,.3,.36,.3,'#ff6a2a',0,1,2.6);for(let i=0;i<5;i++){const a=i/5*6.2832;q.limb([Math.cos(a)*.2,1.5,Math.sin(a)*.2],[Math.cos(a+.7)*.66,.5,Math.sin(a+.7)*.66],.06,.05,'#7a1418',4);q.limb([Math.cos(a)*.4,.1,Math.sin(a)*.4],[Math.cos(a)*1.1,0,Math.sin(a)*1.1],.14,.03,'#8a1a1c',4)}}),MAT,M);m.count=0;m.frustumCulled=false;m.castShadow=true;scene.add(m)}
  function add(x,z,tag,f){if(l.length>=M)return null;mesh();const o={x,z,y:terrain(x,z),tag,f,ph:Math.random()*6,s:.85+Math.random()*.4};l.push(o);return o}
  const clear=tag=>{l=tag?l.filter(o=>o.tag!==tag):[];if(!l.length&&m)m.count=0};
  function pop(o,quiet){l.splice(l.indexOf(o),1);save.st.eggs=(save.st.eggs||0)+1;for(let i=0;i<(quiet?5:12);i++)puff(o.x+rr2(.5),o.y+.6,o.z+rr2(.5),{life:.55,vx:p.vx*.6+rr2(7),vy:2+Math.random()*6,vz:p.vz*.6+rr2(7),s:.34,s1:.1,a:1,g:16,c:i%3?'#a80d10':'#ffb04a',k:1.6});Gore.stain(o.x,o.z,1.5);if(!quiet){Gore.splash(.5);Sound.play.gore(.45);buzz(12);award(4,null)}if(o.f)o.f(o)}
  function step(dt){if(!l.length||!m){if(m)m.count=0;return}const fx=Math.sin(p.h),fz=Math.cos(p.h);
    for(let i=l.length;i--;){const o=l[i];if(!o)continue;const dx=o.x-p.x,dz=o.z-p.z,a=dx*fx+dz*fz,b=Math.abs(dx*fz-dz*fx);if(Math.abs(a)<2.9&&b<1.9&&Math.abs(p.y-o.y)<2.2)pop(o)}
    l.forEach((o,i)=>{const k=1+.06*Math.sin(G.t*4+o.ph);m.setMatrixAt(i,m4.compose(v_.set(o.x,o.y,o.z),q_.setFromEuler(e_.set(0,o.ph,.05*Math.sin(G.t*3+o.ph))),s_.set(o.s*k,o.s*(2-k),o.s*k)))});m.count=l.length;m.instanceMatrix.needsUpdate=true}
  return{add,clear,pop,step,of:tag=>l.filter(o=>o.tag===tag),get n(){return l.length}};
})();
