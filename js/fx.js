// Vehicles, particles, tracers, debris and light beams.
const wheel=(x,z,r=.45,w=.34)=>[[C(r,r,w,10),'#161110',x,r,z,0,0,1.57],[C(r*.5,r*.5,w+.04,6),'#6a5a50',x,r,z,0,0,1.57]];
const spikes=(n,w,y,z)=>Array.from({length:n},(_,i)=>[new T.ConeGeometry(.09,.55,5),'#b9a48c',-w/2+i*w/(n-1),y,z,1.57]);
const CAR={
  buggy:build([[B(1.5,.4,3.2),'#8a2f1a',0,.7],[B(1.1,.35,1.1),'#3a1d16',0,1.05,1],[B(1.2,.5,.9),'#2a1c18',0,1,-1.1],[C(.05,.05,1.6,5),'#c9b49a',-.6,1.35,-.3,.4],[C(.05,.05,1.6,5),'#c9b49a',.6,1.35,-.3,.4],[B(1.3,.08,1.2),'#c9b49a',0,1.95,-.5],[B(.5,.6,.4),'#1a1210',0,1.35,-.2],[new T.IcosahedronGeometry(.2,1),'#d8c7ae',0,1.75,-.2],...wheel(-.95,1.2),...wheel(.95,1.2),...wheel(-.98,-1.2,.55,.42),...wheel(.98,-1.2,.55,.42),...spikes(5,1.3,.7,1.85)]),
  gunner:build([[B(1.8,.6,4.4),'#4c5447',0,.85],[B(1.7,.7,1.3),'#2b2f28',0,1.45,.5],[B(1.6,.4,.1),'#8fb3b8',0,1.5,1.17],[B(1.9,.5,.15),'#6d3a22',0,1.35,-2.1],[B(.12,.5,2),'#6d3a22',-.9,1.35,-1.1],[B(.12,.5,2),'#6d3a22',.9,1.35,-1.1],[C(.09,.09,1,6),'#1a1514',0,1.7,-1],[C(.07,.09,1.7,6),'#1a1514',0,2.25,-.5,1.57],[B(.45,.7,.35),'#8d6a4c',0,1.8,-1.5],[new T.IcosahedronGeometry(.21,1),'#2a1a15',0,2.35,-1.5],...wheel(-1,1.4,.5),...wheel(1,1.4,.5),...wheel(-1,-1.4,.5),...wheel(1,-1.4,.5),[B(2,.3,.3),'#1d1715',0,.75,2.35]]),
  brute:build([[B(2.5,1.1,5.6),'#5a2417',0,1.3],[B(2.3,1.3,1.6),'#3a1a13',0,2.4,.9],[B(2.1,.4,.1),'#ff9a3c',0,2.5,1.73],[B(2.6,.9,2.6),'#6f5a49',0,2.2,-1.5],[C(.16,.16,2,7),'#a8988a',-1.1,3.2,-.1],[C(.16,.16,2,7),'#a8988a',1.1,3.2,-.1],[B(3,1.3,.5),'#8a7764',0,1.1,3.1,-.25],...spikes(7,2.7,1,3.55),...wheel(-1.35,1.8,.75,.55),...wheel(1.35,1.8,.75,.55),...wheel(-1.35,-1.8,.75,.55),...wheel(1.35,-1.8,.75,.55)]),
  biker:build([[B(.3,.4,1.3),'#8a2f1a',0,.8],[C(.14,.14,.7,6),'#1d1614',.2,.55,-.6,1.57],[C(.05,.05,1,5),'#c9b49a',0,1.25,.62,0,0,1.57],[C(.05,.05,.9,5),'#c9b49a',0,.9,.75,-.4],[B(.46,.65,.35),'#4a3a30',0,1.4,-.2,.35],[new T.IcosahedronGeometry(.2,1),'#d8b13c',0,1.88,.02],[B(.13,.13,.6),'#4a3a30',-.27,1.45,.25,.3],[B(.13,.13,.6),'#4a3a30',.27,1.45,.25,.3],[B(.16,.6,.2),'#2b221d',-.25,.85,-.1,-.3],[B(.16,.6,.2),'#2b221d',.25,.85,-.1,-.3],[C(.02,.02,1.7,4),'#c9b49a',0,1.7,-.8],[B(.03,.4,.6),'#c2452d',0,2.3,-1.1],...wheel(0,.85,.42,.18),...wheel(0,-.85,.45,.26)]),
  bomber:build([[B(1.6,.45,3.6),'#6e6a2c',0,.75],[B(1.3,.6,1.1),'#2a2418',0,1.2,.4],[B(1.2,.35,.08),'#ff9a3c',0,1.3,.97],...[[-.4,-.7],[.4,-.7],[-.4,-1.5],[.4,-1.5],[0,-1.1]].flatMap(([x,z],i)=>[[C(.34,.34,.95,9),'#c2351f',x,i===4?2.25:1.45,z],[C(.36,.36,.12,9),'#f0d9a0',x,i===4?2.3:1.5,z]]),...wheel(-.95,1.25),...wheel(.95,1.25),...wheel(-.95,-1.25,.5),...wheel(.95,-1.25,.5),...spikes(5,1.4,.75,2)]),
  flamer:build([[B(2,.7,4.6),'#4a2c22',0,.95],[B(1.8,.85,1.3),'#2a1c18',0,1.7,1],[B(1.6,.35,.08),'#ffb04a',0,1.8,1.67],[C(.55,.55,2,10),'#d07a24',-.5,1.8,-.7,1.57],[C(.55,.55,2,10),'#d07a24',.5,1.8,-.7,1.57],[C(.58,.58,.15,10),'#2a1c18',-.5,1.8,-.3,1.57],[C(.58,.58,.15,10),'#2a1c18',.5,1.8,-.3,1.57],[C(.13,.2,1.2,7),'#1a1514',0,1.35,-2.4,1.57],[C(.24,.24,.2,8),'#8a7764',0,1.35,-3,1.57],...wheel(-1.1,1.5,.58,.42),...wheel(1.1,1.5,.58,.42),...wheel(-1.1,-1.4,.58,.42),...wheel(1.1,-1.4,.58,.42),...spikes(5,1.7,.85,2.5)]),
  plated:build([[B(2.1,.9,4.8),'#5b5f5c',0,1.1],[B(1.8,.8,1.5),'#3a3d3b',0,1.95,.6],[B(1.4,.16,.08),'#ff9a3c',0,2,1.37],[B(3,2.1,.22),'#8d9490',0,1.6,-2.65,.12],[B(.18,2.1,.3),'#4a4e4b',-1,1.6,-2.72,.12],[B(.18,2.1,.3),'#4a4e4b',1,1.6,-2.72,.12],[B(.9,.9,.06),'#c2a23a',0,1.7,-2.82,.12],[B(.7,.16,.08),'#1a1514',0,1.7,-2.86,.12,0,.8],[B(2.4,1,.4),'#8d9490',0,1,2.6,-.2],...wheel(-1.2,1.5,.62,.45),...wheel(1.2,1.5,.62,.45),...wheel(-1.2,-1.5,.62,.45),...wheel(1.2,-1.5,.62,.45)]),
  rig:build([[B(3.4,1.6,6),'#3a1a13',0,1.9,6],[B(3.2,2.2,2.6),'#5a2417',0,3.6,5],[B(2.9,.7,.1),'#ff7a2c',0,3.9,6.33],[B(4.4,2,.7),'#8a7764',0,1.5,9.4,-.22],...spikes(9,4,1.5,10),[C(1.9,1.9,12,12),'#7d6a58',0,3.3,-4.4,1.57],[C(1.95,1.95,.5,12),'#a8321c',0,3.3,-1,1.57],[C(1.95,1.95,.5,12),'#a8321c',0,3.3,-7,1.57],[B(3,.5,14),'#241613',0,1.3,-4],[C(.25,.25,3.6,7),'#b8a893',-1.8,5,3.2],[C(.25,.25,3.6,7),'#b8a893',1.8,5,3.2],[B(1.6,.8,1.6),'#2b1d18',0,5.5,-4],[C(.13,.13,2.4,6),'#15100f',.3,5.7,-2.4,1.57],[C(.13,.13,2.4,6),'#15100f',-.3,5.7,-2.4,1.57],[B(1.2,.6,1.2),'#2b1d18',0,5.4,-8],[C(.1,.1,2,6),'#15100f',0,5.6,-9.4,1.57],...[7.6,4.2,-1.6,-6.4,-8.6].flatMap(z=>[...wheel(-1.9,z,.95,.7),...wheel(1.9,z,.95,.7)])]),
};
function heroGeo(u){// the player's car; upgrades show on the body
  const p=[[B(1.9,.55,4.5),'#a5562c',0,.78],[B(1.7,.12,1.7),'#8a4522',0,1.08,1.35],[B(1.6,.62,1.9),'#2a201d',0,1.35,-.45],[B(1.66,.1,1.6),'#a5562c',0,1.7,-.5],[B(1.45,.45,.08),'#86a6a8',0,1.38,.53,-.45],[B(1.95,.3,.25),'#5b5048',0,.68,2.3],[B(.32,.16,.08),'#ffe2a8',-.65,.88,2.27],[B(.32,.16,.08),'#ffe2a8',.65,.88,2.27],[B(1.92,.12,1),'#e2b04a',0,1.02,-1.7],[B(.3,.08,1.72),'#e2b04a',0,1.12,1.35]];
  const t=u.tires,r=.44+t*.025,w=.32+t*.05;for(const x of[-1,1])for(const z of[1.42,-1.42])p.push(...wheel(x*(.95+t*.02),z,r,w));
  if(u.engine>0)p.push([B(.6,.35,.7),'#a8988a',0,1.3,1.3],[B(.4,.2,.3),'#1d1614',0,1.5,1.5]);if(u.engine>2)for(const x of[-1,1])for(let i=0;i<3;i++)p.push([C(.06,.06,.7,6),'#b8a893',x*.98,1,.9+i*.25,0,0,x*-.7]);
  if(u.armor>0)p.push([B(2.2,.5,.16),'#6d6058',0,.75,2.5,-.2]);if(u.armor>1)p.push([B(.1,.5,2),'#6d6058',-1,1.25,-.4],[B(.1,.5,2),'#6d6058',1,1.25,-.4]);if(u.armor>3)p.push(...spikes(6,1.9,.75,2.8));
  if(u.cooling>0)p.push([C(.2,.2,1.1,8),'#4f8a94',-.45,1.28,-1.75,1.57]);if(u.cooling>2)p.push([C(.2,.2,1.1,8),'#4f8a94',.45,1.28,-1.75,1.57]);
  for(const x of[-.66,.66]){p.push([B(.2,.2,.6),'#2b2420',x,1.2,1.35]);for(const o of u.guns>2?[-.06,.06]:[0])p.push([C(.035+u.guns*.004,.04,1.25,6),'#1a1514',x+o,1.25,2.1,1.57])}
  return build(p,.06);
}
const carMesh=type=>{const m=new T.Mesh(CAR[type],MAT);m.castShadow=true;m.rotation.order='YXZ';m.visible=false;scene.add(m);return m};
const hero=new T.Mesh(heroGeo({engine:0,armor:0,cooling:0,guns:0,tires:0}),MAT);hero.castShadow=hero.receiveShadow=true;hero.rotation.order='YXZ';scene.add(hero);
// bonnet seen through the windscreen
const hood=new T.Group();hood.add(new T.Mesh(build([[B(1.75,.1,1.5),'#a5562c',0,-.05,1.6,.04],[B(.26,.02,1.5),'#e2b04a',0,.01,1.6,.04],[B(1.85,.16,.14),'#5b5048',0,-.02,2.36],[B(.1,.2,1.5),'#8a4522',-.86,-.03,1.6,.04],[B(.1,.2,1.5),'#8a4522',.86,-.03,1.6,.04],[C(.025,.04,.2,6),'#c9b49a',0,.1,2.28],[new T.IcosahedronGeometry(.055,1),'#d8c7ae',0,.21,2.28]],.05),MAT));hood.rotation.order='YXZ';scene.add(hood);
// wing guns: low and wide so the road stays clear; each pivots at its mount
const FLASH=new T.MeshBasicMaterial({color:0xffc765,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
const flashGeo=(()=>{const v=[];for(let i=0;i<7;i++){const a=i/7*6.283,l=i%2?.17:.27;v.push(Math.cos(a-.22)*.04,Math.sin(a-.22)*.04,0,Math.cos(a)*l,Math.sin(a)*l,.06,Math.cos(a+.22)*.04,Math.sin(a+.22)*.04,0);v.push(-.05,0,0,.05,0,0,0,0,.6)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(v,3));return q})();
const GUN_LEN=1.02,wingGuns=[-1,1].map(s=>{const g=new T.Group(),body=new T.Mesh(new T.BufferGeometry(),MAT),fl=new T.Mesh(flashGeo,FLASH);fl.position.z=GUN_LEN+.05;fl.visible=false;g.add(body);body.add(fl);g.position.set(-s*.66,.1,1.62);hood.add(g);return{g,body,fl,kick:0}});// [0] left, [1] right as the driver sees them
function buildGuns(l){const P=[[B(.15,.14,.44),'#3a302b',0,0,0],[B(.17,.03,.3),'#7a4a2c',0,.08,-.02],[B(.05,.12,.12),'#241b17',0,-.1,.05]],r=.024+l*.002;
  for(const o of l>2?[-.042,.042]:[0])P.push([C(r,r,.86,7),'#4a423d',o,.01,.58,1.57],[C(r*1.7,r*1.7,.14,7),'#2a2320',o,.01,.95,1.57],[C(r*1.5,r*1.5,.3,7),'#2a2320',o,.01,.36,1.57]);
  if(l>0)P.push([B(.1,.12,.2),'#b08a3e',.12,-.02,-.05]);for(const w of wingGuns){w.body.geometry.dispose();w.body.geometry=build(P,.06)}}
buildGuns(0);
const lamp=new T.SpotLight(0xffe2b0,0,150,.5,.8,.62);scene.add(lamp,lamp.target);
const blast=new T.PointLight(0xff8a3a,0,70,1.3);scene.add(blast);

// ---- particles ----
const PN=900,P={n:0,x:new Float32Array(PN*3),c:new Float32Array(PN*4),s:new Float32Array(PN*2),d:Array.from({length:PN},()=>({life:0}))};
const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(P.x,3));pg.setAttribute('c',new T.BufferAttribute(P.c,4));pg.setAttribute('s',new T.BufferAttribute(P.s,2));
const PU={uPx:{value:400}};
const pts=new T.Points(pg,new T.ShaderMaterial({uniforms:PU,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  vertexShader:'attribute vec4 c;attribute vec2 s;varying vec4 vc;varying float va;uniform float uPx;void main(){vc=c;va=s.y;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(s.x*uPx/max(-p.z,.5),260.);}',
  fragmentShader:`varying vec4 vc;varying float va;void main(){float r=length(gl_PointCoord-.5)*2.;float a=(1.-smoothstep(.15,1.,r))*vc.a;if(a<.004)discard;gl_FragColor=vec4(vc.rgb,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
gl_FragColor=vec4(gl_FragColor.rgb*a,a*(1.-va));}`}));pts.frustumCulled=false;pts.renderOrder=5;scene.add(pts);
function puff(x,y,z,o){const i=P.n=(P.n+1)%PN,d=P.d[i];d.life=d.max=o.life||1;d.vx=o.vx||0;d.vy=o.vy||0;d.vz=o.vz||0;d.s0=o.s||1;d.s1=o.s1??d.s0*2.5;d.a=o.a??.5;d.g=o.g||0;d.drag=o.drag||0;d.late=o.late||.08;_c.set(o.c||'#a8785a');P.x[i*3]=x;P.x[i*3+1]=y;P.x[i*3+2]=z;P.c[i*4]=_c.r*(o.k||1);P.c[i*4+1]=_c.g*(o.k||1);P.c[i*4+2]=_c.b*(o.k||1);P.s[i*2+1]=o.add||0}
function stepParticles(dt){for(let i=0;i<PN;i++){const d=P.d[i];if(d.life<=0){P.c[i*4+3]=0;continue}d.life-=dt;const t=1-Math.max(0,d.life)/d.max;d.vy-=d.g*dt;const k=1-Math.min(1,d.drag*dt);d.vx*=k;d.vy*=k;d.vz*=k;P.x[i*3]+=d.vx*dt;P.x[i*3+1]+=d.vy*dt;P.x[i*3+2]+=d.vz*dt;P.s[i*2]=lerp(d.s0,d.s1,Math.sqrt(t));P.c[i*4+3]=d.life>0?d.a*(1-t)*Math.min(1,t/d.late+(d.late<.1?.3:0)):0}
  for(const k of['position','c','s'])pg.attributes[k].needsUpdate=true}
const rr2=k=>(Math.random()-.5)*2*k;
function sparks(x,y,z,n=8,k=1){for(let i=0;i<n;i++)puff(x,y,z,{life:.25+Math.random()*.35,vx:rr2(9*k),vy:2+Math.random()*7*k,vz:rr2(9*k),g:20,s:.12,s1:.04,a:1,add:1,c:'#ffc45a',k:3})}
function explode(x,y,z,k=1){
  for(let i=0;i<14;i++)puff(x+rr2(k),y+Math.random()*k,z+rr2(k),{life:.35+Math.random()*.45,vx:rr2(7*k),vy:2+Math.random()*7*k,vz:rr2(7*k),s:1.1*k,s1:3.8*k,a:.72,add:.3,c:i%3?'#ff5a12':'#ffb03a',k:1.7,drag:2});
  for(let i=0;i<9;i++)puff(x+rr2(1.5*k),y+k,z+rr2(1.5*k),{life:1.4+Math.random()*1.4,vx:rr2(3*k),vy:2.5+Math.random()*4,vz:rr2(3*k),s:1.4*k,s1:5.5*k,a:.38,late:.5,c:'#43332b',drag:1});
  sparks(x,y,z,16,1.6);blast.position.set(x,y+3,z);blast.intensity=Math.max(blast.intensity,900*k);
}
// ash on the wind
const AN=260,ag=new T.BufferGeometry();{const a=new Float32Array(AN*3);for(let i=0;i<a.length;i++)a[i]=Math.random()*40;ag.setAttribute('position',new T.BufferAttribute(a,3))}
const ashOff=new T.Vector3(),AU={uOff:{value:ashOff},uTime:U.uTime,uPx:PU.uPx,uCol:{value:new T.Color('#d8b89a')},uStorm:SKYU.uStorm};
const ash=new T.Points(ag,new T.ShaderMaterial({uniforms:AU,transparent:true,depthWrite:false,vertexShader:`uniform vec3 uOff;uniform float uTime,uPx;varying float a;void main(){vec3 p=position+uOff+vec3(0.,sin(uTime+position.x)*.5,0.);p=mod(p-cameraPosition,40.)-20.;float l=length(p);a=(1.-smoothstep(12.,20.,l))*smoothstep(1.,3.,l);vec4 q=viewMatrix*vec4(p+cameraPosition,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(.05*uPx/max(-q.z,1.),1.,9.);}`,
  fragmentShader:'varying float a;uniform vec3 uCol;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(uCol,a*.6*(1.-smoothstep(.2,1.,r)));}'}));ash.frustumCulled=false;ash.renderOrder=6;scene.add(ash);

// ---- tracers and debris ----
const tracers=Array.from({length:28},()=>{const m=new T.Mesh(new T.BoxGeometry(.045,.045,1),new T.MeshBasicMaterial({color:0xffd27a,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));m.visible=false;m.life=0;scene.add(m);return m});let tn=0;
function tracer(a,b,col,vx=0,vz=0){const m=tracers[tn=(tn+1)%tracers.length];m.position.copy(a).lerp(b,.5);m.lookAt(b);m.scale.set(1,1,a.distanceTo(b));m.material.color.set(col);m.life=.07;m.vx=vx;m.vz=vz;m.visible=true}
const DG=[build([[B(.7,.12,.5),'#6b3a26']]),build([[C(.4,.4,.3,8),'#17110f',0,0,0,0,0,1.57]]),build([[B(.9,.08,.12),'#80603a']]),build([[B(.4,.35,.4),'#3a2a24']])];
const chunks=Array.from({length:46},(_,i)=>{const m=new T.Mesh(DG[i%4],MAT);m.visible=false;m.life=0;m.castShadow=true;scene.add(m);return m});let cn=0;
function debris(x,y,z,n,vx=0,vz=0,k=1){for(let i=0;i<n;i++){const m=chunks[cn=(cn+1)%chunks.length];m.position.set(x+rr2(.8),y+.5+Math.random(),z+rr2(.8));m.v=[vx*.6+rr2(8*k),4+Math.random()*9*k,vz*.6+rr2(8*k)];m.w=[rr2(9),rr2(9)];m.life=2.2;m.scale.setScalar(.6+Math.random()*k*.7);m.visible=true}}
// a whole prop knocked flying
const flyers=Array.from({length:10},()=>{const m=new T.Mesh(G3.barrel,MAT);m.visible=false;m.life=0;m.castShadow=true;scene.add(m);return m});let fn=0;
function fling(it,vx,vz){const m=flyers[fn=(fn+1)%flyers.length];m.geometry=G3[it.type];it.m.decompose(m.position,m.quaternion,m.scale);const s=Math.hypot(vx,vz);const hv=it.kind==='wreck'?.6:it.kind==='barrier'?.75:1;m.v=[vx*.8*hv+rr2(3),(3+s*.13)*hv,vz*.8*hv+rr2(3)];m.w=[(rr2(4)+3)*hv,rr2(4)*hv];m.life=2.4;m.visible=true}
function stepFx(dt){
  stepParticles(dt);blast.intensity*=Math.exp(-dt*7);if(blast.intensity<1)blast.intensity=0;
  for(const m of tracers)if(m.visible){m.position.x+=m.vx*dt;m.position.z+=m.vz*dt;if((m.life-=dt)<=0)m.visible=false}
  for(const l of[chunks,flyers])for(const m of l)if(m.visible){if((m.life-=dt)<=0){m.visible=false;continue}m.v[1]-=20*dt;m.position.x+=m.v[0]*dt;m.position.y+=m.v[1]*dt;m.position.z+=m.v[2]*dt;m.rotation.x+=m.w[0]*dt;m.rotation.z+=m.w[1]*dt;const y=terrain(m.position.x,m.position.z)+.15;if(m.position.y<y){m.position.y=y;m.v[1]*=-.35;m.v[0]*=.6;m.v[2]*=.6;m.w[0]*=.5;m.w[1]*=.5}}
}
// ---- beams, caches, pickups ----
const beamGeo=new T.CylinderGeometry(1,1,1,14,1,true);beamGeo.translate(0,.5,0);
function beam(col){const m=new T.Mesh(beamGeo,new T.ShaderMaterial({uniforms:{c:{value:new T.Color(col)},uTime:U.uTime},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'varying vec2 u;varying vec3 n,e;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 u;varying vec3 n,e;uniform vec3 c;uniform float uTime;void main(){float f=pow(abs(dot(normalize(n),normalize(e))),1.6);float a=f*pow(1.-u.y,1.7)*(.62+.14*sin(u.y*60.-uTime*5.));gl_FragColor=vec4(c*a,1.);}'}));m.frustumCulled=false;m.renderOrder=4;scene.add(m);return m}
const cacheGeo=build([[B(2.2,1.1,1.5),'#3f5a5c',0,.55],[B(2.3,.16,1.6),'#2a3c3d',0,1.15],[B(.2,1.24,1.62),'#e2b04a',-.6,.6],[B(.2,1.24,1.62),'#e2b04a',.6,.6],[C(.04,.04,1.4,5),'#c9b49a',.9,1.8]]);
const cacheMeshes=Array.from({length:9},()=>{const g=new T.Group(),b=new T.Mesh(cacheGeo,MAT);b.castShadow=true;g.add(b);scene.add(g);g.visible=false;g.beam=beam('#4fd8ee');return g});
const havenBeam=beam('#8fe07a');
const wrenchGeo=build([[B(1,.7,1),'#d9d0bf',0,0],[B(.7,.2,1.04),'#c23a22'],[B(.2,.55,1.04),'#c23a22']],0),gearGeo=build([[C(.45,.45,.22,8),'#e2a83c',0,0,0,1.57],[B(1.15,.24,.2),'#c98a2c'],[B(.24,1.15,.2),'#c98a2c']],0);
const fuelGeo=build([[B(.95,1.15,.5),'#c2452d',0,0],[B(.5,.16,.3),'#3a1d16',-.1,.68],[C(.1,.1,.34,6),'#e0b04a',.36,.7],[B(.6,.12,.54),'#f0dfb6',0,.05]],0),ammoGeo=build([[B(1.15,.7,.7),'#56713f',0,0],[B(1.2,.14,.74),'#3a4c2c',0,.36],[B(.5,.22,.76),'#e0b04a',0,0]],0);
const pickups=Array.from({length:40},()=>{const m=new T.Mesh(gearGeo,GLOW);m.visible=false;scene.add(m);return m});
