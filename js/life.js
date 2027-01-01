// The world's own moving parts: vultures, tumbleweeds, dust devils and lightning.
const Life=(()=>{
  const m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),s=new T.Vector3(1,1,1);
  // ---- vultures wheel over something ahead of you; closer when you are nearly dead ----
  const NB=9,birdGeo=(()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,.5,0,0,-.6,1.9,.35,-.1, 0,0,.5,-1.9,.35,-.1,0,0,-.6, 0,.05,-.4,.3,0,-1.1,-.3,0,-1.1],3));return g})();
  const birds=new T.InstancedMesh(birdGeo,new T.MeshBasicMaterial({color:'#1a1012',side:T.DoubleSide}),NB);birds.frustumCulled=false;birds.count=0;scene.add(birds);const flock={x:0,z:1e6,y:0};
  // ---- tumbleweeds ----
  const NW=6,weedGeo=build(Array.from({length:9},(_,i)=>[new T.TorusGeometry(.62-i%3*.09,.035,3,9),i%2?'#8a6238':'#6b4a2c',0,0,0,i*.9,i*1.7,i*.4]),.05);
  const weeds=new T.InstancedMesh(weedGeo,MAT,NW);weeds.frustumCulled=false;weeds.castShadow=true;weeds.visible=false;scene.add(weeds);const W=Array.from({length:NW},()=>({on:false,x:0,z:0,y:0,vy:0,r:0,s:1}));
  // ---- dust devils: they throw anything that touches them, raiders included ----
  const devGeo=(()=>{const g=new T.CylinderGeometry(1,.16,1,18,10,true);g.translate(0,.5,0);return g})();
  const devil=()=>{const m=new T.Mesh(devGeo,new T.ShaderMaterial({uniforms:{uTime:U.uTime,uA:{value:0},c:{value:new T.Color('#c98d5c')}},transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:'varying vec2 u;uniform float uTime;varying float f;void main(){u=uv;vec3 p=position;float k=p.y;p.xz+=vec2(sin(k*5.+uTime*2.3),cos(k*4.+uTime*1.9))*.28*k;vec4 q=modelViewMatrix*vec4(p,1.);vec3 n=normalize(normalMatrix*vec3(position.x,0.,position.z));f=abs(dot(n,normalize(-q.xyz)));gl_Position=projectionMatrix*q;}',
    fragmentShader:'varying vec2 u;varying float f;uniform float uTime,uA;uniform vec3 c;float h(vec2 p){p=fract(p*vec2(.13,.17));p+=dot(p,p.yx+33.3);return fract((p.x+p.y)*p.x);}float n(vec2 p){vec2 i=floor(p),g=fract(p);g=g*g*(3.-2.*g);return mix(mix(h(i),h(i+vec2(1,0)),g.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),g.x),g.y);}void main(){float a=n(vec2(mod(u.x*9.+u.y*5.+uTime*3.4,900.),u.y*7.-uTime*1.6));a=smoothstep(.3,.85,a)*smoothstep(0.,.35,f)*(1.-smoothstep(.55,1.,u.y))*smoothstep(0.,.03,u.y);gl_FragColor=vec4(c*(.75+.4*a),a*uA*.85);\n#include <colorspace_fragment>\n}'}));m.visible=false;m.renderOrder=4;m.frustumCulled=false;scene.add(m);return{m,on:false,x:0,z:0,a:0,t:0,cd:0,w:0}};
  const D=[devil(),devil()];
  // ---- lightning: the ground glows first, so there is time to swerve ----
  const boltMat=new T.MeshBasicMaterial({color:'#dfe9ff',transparent:true,blending:T.AdditiveBlending,depthWrite:false}),bolt_=new T.Mesh(new T.BufferGeometry(),boltMat);bolt_.visible=false;bolt_.frustumCulled=false;scene.add(bolt_);
  const mark=new T.Mesh(new T.RingGeometry(.55,1,26),new T.MeshBasicMaterial({color:'#bcd4ff',transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:false}));mark.rotation.x=-Math.PI/2;mark.visible=false;mark.renderOrder=5;scene.add(mark);const L={t:9,warn:0,x:0,z:0,show:0};
  const boltGeo=()=>{const P=[];let x=0,z=0,y=0;for(let i=0;i<13;i++){const X=x+rr2(5),Z=z+rr2(5),Y=y+9;const g=new T.CylinderGeometry(.22,.22,1,4,1,true);v.set(X-x,Y-y,Z-z);const l=v.length();q.setFromUnitVectors(s.set(0,1,0),v.normalize());s.set(1,1,1);m4.compose(v.set((x+X)/2,(y+Y)/2,(z+Z)/2),q,new T.Vector3(1,l,1));g.applyMatrix4(m4);P.push(g);x=X;y=Y;z=Z}
    const n=P.reduce((a,g)=>a+g.index.count,0),out=new Float32Array(n*3);let o=0;for(const g of P){const p=g.attributes.position;for(let i=0;i<g.index.count;i++){const k=g.index.getX(i);out[o++]=p.getX(k);out[o++]=p.getY(k);out[o++]=p.getZ(k)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(out,3));return g};
  function clear(){for(const d of D){d.on=d.m.visible=false}for(const w of W)w.on=false;weeds.visible=false;birds.count=0;bolt_.visible=mark.visible=false;L.t=9;L.warn=L.show=0;flock.z=1e6}
  const wind={x:.8,z:.6};
  function step(dt){
    const dusty=Weather.S.dust;
    // tumbleweeds cross in front of you
    for(const w of W){if(!w.on){if(Math.random()<dt*(p.speed>8?.12:.02)*(1+dusty*2)){const a=run.fh+rr2(.6),d=90+Math.random()*50;w.x=p.x+Math.sin(a)*d-wind.x*40;w.z=p.z+Math.cos(a)*d-wind.z*40;w.y=terrain(w.x,w.z)+.6;w.on=true;w.vy=0;w.r=Math.random()*6;w.s=.8+Math.random()*.7}continue}
      const sp=8+dusty*5;w.x+=wind.x*sp*dt;w.z+=wind.z*sp*dt;w.vy-=12*dt;w.y+=w.vy*dt;const g=terrain(w.x,w.z)+.55*w.s;if(w.y<g){w.y=g;w.vy=1.5+Math.random()*3.2}w.r+=sp*dt*1.5;const d=Math.hypot(w.x-p.x,w.z-p.z);if(d>170||!free(w.x,w.z,.2)){w.on=false;continue}
      if(d<2.1&&Math.abs(w.y-p.y)<2){w.on=false;for(let i=0;i<12;i++)puff(w.x+rr2(.6),w.y+rr2(.5),w.z+rr2(.6),{life:.8,vx:p.vx*.6+rr2(6),vy:2+Math.random()*5,vz:p.vz*.6+rr2(6),g:9,s:.18,s1:.08,a:.9,c:'#8a6238'});Sound.play.thunk()}}
    // dust devils
    for(const d of D){d.t-=dt;if(!d.on){if(d.t<0&&!G.lesson&&(save.day>2||G.free)){d.t=14+Math.random()*22;if(Math.random()<.35+dusty*.6){const a=run.fh+rr2(.7),R=150+Math.random()*60;d.x=p.x+Math.sin(a)*R;d.z=p.z+Math.cos(a)*R;if(Math.hypot(d.x,d.z+30)>190){d.on=true;d.a=0;d.t=26;d.w=Math.random()*6}}}continue}
      d.w+=dt;d.a+=((d.t<2?0:1)-d.a)*Math.min(1,dt*1.2);const go=5+4*Math.sin(d.w*.4);d.x+=(wind.x*go+Math.sin(d.w*.8)*6)*dt;d.z+=(wind.z*go+Math.cos(d.w*.63)*6)*dt;const y=terrain(d.x,d.z),R=Math.hypot(d.x-p.x,d.z-p.z);d.m.visible=true;d.m.position.set(d.x,y-.5,d.z);d.m.scale.set(8,34,8);d.m.material.uniforms.uA.value=d.a*(1-Weather.S.haze*clamp(R/220,0,1));
      if(Math.random()<dt*20&&R<200)puff(d.x+rr2(3),y+.4,d.z+rr2(3),{life:1.2,vx:rr2(7),vy:3,vz:rr2(7),s:1,s1:4,a:.3,c:'#a8785a'});
      if(d.t<0||R>330){d.on=d.m.visible=false;d.t=10+Math.random()*20;continue}
      d.cd-=dt;if(d.a>.6&&d.cd<0&&R<4.6&&!p.dead&&p.air<=0){d.cd=2;p.y+=.4;p.vy=8.5+p.speed*.05;p.air=.01;p.w+=(Math.random()<.5?-1:1)*1.5;p.loose=.5;p.shake=.5;Sound.play.boost();award(20,'Rode the twister');buzz(90)}
      for(const f of G.foes)if(f.alive&&f.K.mass<4&&!f.K.fly&&f.tum<=0&&Math.hypot(f.x-d.x,f.z-d.z)<5){flip(f,11);f.loose=1;f.vx+=rr2(10);f.vz+=rr2(10)}}
    // lightning, in thunderstorms and dry storms
    if(Weather.S.volt>.4){if(L.warn<=0)L.t-=dt;if(L.t<0&&L.warn<=0){const lead=1.15,a=Math.random()<.45;L.x=p.x+p.vx*lead+rr2(a?5:26);L.z=p.z+p.vz*lead+rr2(a?5:26);const f=G.foes.filter(o=>o.alive&&!o.K.still);if(f.length&&Math.random()<.4){const o=pick(f);L.x=o.x+o.vx*lead;L.z=o.z+o.vz*lead}L.warn=lead;L.t=5+Math.random()*7;mark.visible=true;Sound.play.beep(.5)}}
    if(L.warn>0){L.warn-=dt;const k=1-L.warn/1.15;mark.position.set(L.x,terrain(L.x,L.z)+.5,L.z);mark.scale.setScalar(9-5*k);mark.material.opacity=.25+.75*k*(G.t%.12<.07?1:.55);
      if(L.warn<=0){mark.visible=false;L.show=.22;bolt_.geometry.dispose();bolt_.geometry=boltGeo();bolt_.position.set(L.x,terrain(L.x,L.z),L.z);bolt_.visible=true;U.uFlash.value=1.4;Sound.play.thunder();explode(L.x,terrain(L.x,L.z)+.5,L.z,1);shockwave(L.x,L.z,16);const d=Math.hypot(L.x-p.x,L.z-p.z);if(d<5.5)hurt(12+G.L*.4,'Struck by lightning');for(const f of[...G.foes])if(f.alive&&Math.hypot(f.x-L.x,f.z-L.z)<8)hurtFoe(f,120,false)}}
    if(L.show>0){L.show-=dt;boltMat.opacity=Math.min(1,L.show*8)*(Math.random()<.3?.4:1);if(L.show<=0)bolt_.visible=false}
  }
  function draw(){// matrices for the instanced things
    if(!G.cabin){birds.count=0;weeds.visible=false;return}
    const t=U.uTime.value,low=p.hull<p.maxHull*.25;let d=Math.hypot(flock.x-p.x,flock.z-p.z);if(d>520){const a=p.h+rr2(.8);flock.x=p.x+Math.sin(a)*330;flock.z=p.z+Math.cos(a)*330}if(low){flock.x+=(p.x+Math.sin(p.h)*60-flock.x)*.01;flock.z+=(p.z+Math.cos(p.h)*60-flock.z)*.01}
    const base=terrain(flock.x,flock.z)+(low?26:52);for(let i=0;i<NB;i++){const k=t*(.16+i%3*.03)+i*2.1,R=16+i*4.5;v.set(flock.x+Math.sin(k)*R,base+i*2.6+Math.sin(t*.7+i)*2,flock.z+Math.cos(k)*R);const fl=Math.sin(t*(5+i%2)+i*2)*(Math.sin(t*.5+i*1.3)>.2?1:.12);q.setFromEuler(e.set(0,k+Math.PI/2,-.35));birds.setMatrixAt(i,m4.compose(v,q,s.set(1,.4+fl*2.2,1)))}
    birds.count=mood.lamp>.9?0:NB;birds.instanceMatrix.needsUpdate=true;
    let n=0;for(const w of W)if(w.on){q.setFromEuler(e.set(w.r,.6,w.r*.4));weeds.setMatrixAt(n++,m4.compose(v.set(w.x,w.y,w.z),q,s.set(w.s,w.s,w.s)))}s.set(1,1,1);weeds.count=n;weeds.visible=n>0;if(n)weeds.instanceMatrix.needsUpdate=true}
  return{step,draw,clear,D,L,W};
})();
