// The ash storm. It builds for thirty seconds (a wall of ash climbs over the horizon), arrives at zero, and closes in within three.
// Inside it you see about twenty metres, and a full health bar lasts twenty seconds.
const Storm=(()=>{
  const LAST=20,SEE=.082,mixed={};// SEE: how thick the ash is; .082 hides nearly everything past 24 m
  let K=0,wallA=0,bolt=3,gust=0,seen=false,ready=0,far0=0;
  // ---- rules: called once per step with the clock already moved on ----
  function step(dt){
    const t=G.time,want=t>30?0:t>0?(30-t)/30*.4:1;storm+=clamp(want-storm,-.3*dt,(t>0?.3:.24)*dt);K=smooth(.4,1,storm);
    if(t<30&&!seen){seen=true;wallA=Math.atan2(HAVEN.x-p.x,HAVEN.z-p.z)+(Math.sin(p.x+p.z)<0?-1.05:1.05)}// it comes in from one side of the way home, so you watch it climb
    if(t>30)seen=false;
    if(t<=0&&!p.dead){
      if(!run.w2){run.w2=true;Sound.play.thunder();say('The storm is here! Get home!',WARN,true);p.shake=Math.max(p.shake,.5);bolt=1.5}
      p.hull-=p.maxHull/LAST*dt;Hits.drain();if(p.hull<=0){p.hull=0;die('Lost to the storm')}
      if((bolt-=dt)<0){bolt=2+Math.random()*4;U.uFlash.value=1.1;Sound.play.thunder()}}
    if(storm>.02){
      Weather.S.rain*=Math.exp(-dt*2.5*K);gust+=dt;
      if(!p.dead)p.shake=Math.max(p.shake,storm*.1+K*.12*(.5+.5*Math.sin(gust*2.1)*Math.sin(gust*3.7)));
      // clouds of ash rolling across the nose
      const w=wind();if(Math.random()<dt*(storm*8+K*16)){const a=p.h+rr2(1),d=6+Math.random()*12,x=p.x+Math.sin(a)*d+p.vx*.5-w[0]*.4,z=p.z+Math.cos(a)*d+p.vz*.5-w[1]*.4;_c.copy(U.uFogB.value).multiplyScalar(.8+Math.random()*.5);puff(x,terrain(x,z)+.5+Math.random()*3,z,{life:1.3,vx:w[0],vz:w[1],vy:rr2(1.5),s:2.5,s1:8,a:.1+.12*K,late:.35,c:'#'+_c.getHexString()})}}
  }
  const wind=()=>[-Math.sin(wallA)*26,-Math.cos(wallA)*26];
  // ---- things that glow are normally drawn clear of the haze. In the storm the ash swallows them too ----
  const uVeil={value:0};
  function veil(m){
    if(m.veiled)return;m.veiled=true;const add=m.blending===T.AdditiveBlending,was=m.onBeforeCompile,key=m.customProgramCacheKey;
    m.onBeforeCompile=(s,r)=>{was.call(m,s,r);Object.assign(s.uniforms,{uVeil,uDensV:U.uDens,uFogV:U.uFogA});
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vVeil;').replace('#include <project_vertex>','#include <project_vertex>\nvVeil=length(mvPosition.xyz);');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vVeil;uniform float uVeil,uDensV;uniform vec3 uFogV;').replace('#include <opaque_fragment>','#include <opaque_fragment>\n{float vf=uVeil*(1.-exp(-pow(vVeil*uDensV*.85,1.5)));gl_FragColor.rgb=mix(gl_FragColor.rgb,'+(add?'vec3(0.)':'uFogV')+',vf);}')};
    m.customProgramCacheKey=()=>key.call(m)+'veil'+(add?1:0);m.needsUpdate=true}
  // particles fade the same way
  Object.assign(PU,{uVeil,uDensV:U.uDens});pts.material.vertexShader=pts.material.vertexShader.replace('uniform float uPx;','uniform float uPx,uVeil,uDensV;').replace('gl_PointSize=','vc.a*=1.-uVeil*(1.-exp(-pow(max(-p.z,0.)*uDensV*.8,1.5)));gl_PointSize=');
  let beams=[],devils=[];
  function collect(){beams=scene.children.filter(m=>m.geometry===beamGeo);for(const b of beams)b.c0=b.c0||b.material.uniforms.c.value.clone();devils=scene.children.filter(m=>m.material&&m.material.uniforms&&m.material.uniforms.uA&&m.material.uniforms.c);scene.traverse(m=>{if(m.isMesh&&m.material.isMeshBasicMaterial&&m.material!==FLASH)veil(m.material)})}
  // ---- the wall: an arc of boiling ash around the far side, closer and taller as the clock runs down ----
  const WU={uTime:U.uTime,uA:{value:0},uC:{value:new T.Color()},uD:{value:new T.Color()},uFlash:U.uFlash};
  const wall=new T.Mesh(new T.CylinderGeometry(1,1,1,40,1,true,-1.75,3.5),new T.ShaderMaterial({uniforms:WU,side:T.BackSide,transparent:true,depthWrite:false,
    vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 u;uniform float uTime,uA,uFlash;uniform vec3 uC,uD;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 q=vec2(u.x*16.,u.y*3.);float b=n(q+vec2(0.,-uTime*.22)),c=n(q*2.3+vec2(uTime*.1,-uTime*.4));float e=smoothstep(0.,.2,u.x)*smoothstep(1.,.8,u.x);
float top=(.5+.42*n(vec2(u.x*9.,uTime*.05))+.16*(b-.5)+.1*(c-.5))*(.35+.65*e);float a=smoothstep(top,top-.09,u.y)*smoothstep(0.,.05,e);if(a*uA<.01)discard;
float l=b*.6+c*.4;vec3 col=mix(uC,uD,smoothstep(.35,.75,l)*(.35+.65*u.y/max(top,.1)));gl_FragColor=vec4(col*(1.+uFlash*l),a*uA);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));wall.visible=false;wall.frustumCulled=false;wall.renderOrder=2;scene.add(wall);
  // ---- the sky inside: nothing but ash, a little brighter toward the sun. Much cheaper than the real one ----
  const clearSky=sky.material,ashSky=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:U,vertexShader:clearSky.vertexShader,fragmentShader:FOGFN+'varying vec3 d;void main(){gl_FragColor=vec4(fogTint(normalize(d)),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
  // ---- ash streaming past the glass: streaks in a box that follows the camera ----
  const N=620,sg=new T.BufferGeometry();{const a=new Float32Array(N*12),e=new Float32Array(N*8),ix=[];for(let i=0;i<N;i++){const v=[Math.random()*22,Math.random()*22,Math.random()*22];for(let k=0;k<4;k++)a.set(v,i*12+k*3);e.set([0,-1,0,1,1,-1,1,1],i*8);const o=i*4;ix.push(o,o+1,o+2,o+1,o+3,o+2)}sg.setIndex(ix);sg.setAttribute('position',new T.BufferAttribute(a,3));sg.setAttribute('e',new T.BufferAttribute(e,2))}
  const GU={uOff:{value:new T.Vector3()},uStreak:{value:new T.Vector3()},uCol:{value:new T.Color()},uA:{value:0}};
  const grit=new T.Mesh(sg,new T.ShaderMaterial({uniforms:GU,side:T.DoubleSide,transparent:true,depthWrite:false,
    vertexShader:'attribute vec2 e;uniform vec3 uOff,uStreak;varying float a;void main(){vec3 p=mod(position+uOff-cameraPosition,22.)-11.;float l=length(p);a=smoothstep(1.5,4.,l)*(1.-smoothstep(7.,11.,l))*(1.-e.x*.8);vec3 w=normalize(cross(uStreak,p)+1e-4)*(.006+l*.0034);gl_Position=projectionMatrix*viewMatrix*vec4(p+uStreak*e.x+w*e.y+cameraPosition,1.);}',
    fragmentShader:'uniform vec3 uCol;uniform float uA;varying float a;void main(){gl_FragColor=vec4(uCol,a*uA);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));grit.frustumCulled=false;grit.renderOrder=6;grit.visible=false;scene.add(grit);
  // ---- headlights you can see in the dust ----
  const coneGeo=new T.CylinderGeometry(.16,2.5,13,18,1,true);coneGeo.rotateX(-Math.PI/2);coneGeo.translate(0,0,6.5);
  const coneMat=new T.ShaderMaterial({uniforms:{uA:{value:0}},side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:'varying vec3 n,e;varying float z;void main(){z=position.z/13.;vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-q.xyz;gl_Position=projectionMatrix*q;}',
    fragmentShader:'varying vec3 n,e;varying float z;uniform float uA;void main(){float f=abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(vec3(1.,.78,.5)*uA*sqrt(f)*pow(1.-z,1.5)*smoothstep(0.,.12,z),1.);}'});
  const cones=[-1,1].map(s=>{const m=new T.Mesh(coneGeo,coneMat);m.visible=false;m.renderOrder=5;m.side=s;m.rotation.order='YXZ';scene.add(m);return m});
  // ---- looks: called each frame after the usual sky and light are set, before drawing ----
  // inside each mood the ash has its own colour: [dust, toward the sun]
  const DUST={'Ember dusk':['#5d3220','#7c4526'],'Ochre noon':['#6f4e33','#8b6540'],'Blood dawn':['#4c2a25','#683629'],'Cold moon':['#15181e','#20262e']};
  const _d=new T.Color();let told=-1;
  function look(inCar,dt){
    if(!far0)far0=camera.far;if(ready<3||storm>0&&told!==run){if(ready++>1||storm>0){collect();ready=3;told=storm>0?run:told}}
    if(storm<=0||!inCar)K=0;const on=inCar&&storm>.005,k=on?K:0,t=G.time;api.reach=lerp(1,.16,k);api.shadows=k<.9;uVeil.value=Math.max(k,inCar?Weather.S.haze*.85:0);
    const plain=inCar&&Weather.S.haze>.985?ashSky:clearSky;// inside blown sand the sky is the same sand, so far hills leave no outline
    if(!on){if(wall.visible||sky.material!==plain||cones[0].visible){wall.visible=grit.visible=cones[0].visible=cones[1].visible=false;sky.material=plain;sky.scale.setScalar(1)}
      if(camera.far!==far0){camera.far=far0;camera.updateProjectionMatrix()}for(const b of beams)b.material.uniforms.c.value.copy(b.c0);return}
    const D=DUST[mood.name]||DUST['Ember dusk'],g=.5+.5*Math.sin(gust*.9)*Math.sin(gust*1.7+1);
    // thicken: even steps in how far you can see, not in density
    if(k>0){U.uDens.value=Math.exp(lerp(Math.log(U.uDens.value),Math.log(SEE*(1.1-.22*g)),k));U.uFogA.value.lerp(_d.set(D[0]),k);U.uFogB.value.lerp(_d.set(D[1]),k);SKYU.uStorm.value=Math.max(SKYU.uStorm.value,k)}
    sun.intensity*=1-.9*k;hemi.intensity*=1-.35*k;if(k>0){hemi.color.lerp(U.uFogB.value,k*.5)}
    // daylight drains out as the wall climbs
    const dim=smooth(0,.4,storm)*.3*(1-k);sun.intensity*=1-dim;
    if(k>.97){if(sky.material!==ashSky)sky.material=ashSky;sky.scale.setScalar(.1)}else if(sky.material!==plain||sky.scale.x<1){sky.material=plain;sky.scale.setScalar(1)}
    const far=k>.97?130:far0;if(camera.far!==far){camera.far=far;camera.updateProjectionMatrix()}
    // the wall
    wall.visible=seen&&k<.97;if(wall.visible){const f=clamp(t/30,0,1),R=t>0?lerp(95,900,Math.pow(f,1.25)):Math.max(14,95*(1+t/2.4)),H=t>0?lerp(300,75,Math.pow(f,1.2)):300;wall.position.set(camera.position.x,terrain(camera.position.x,camera.position.z)-26+H/2,camera.position.z);wall.scale.set(R,H,R);wall.rotation.y=wallA;
      WU.uA.value=smooth(30,25,t)*(1-smooth(.7,.97,k));WU.uC.value.set(D[0]).multiplyScalar(.5).lerp(U.uFogA.value,.12+.5*f);WU.uD.value.set(D[1]).multiplyScalar(1.05).lerp(U.uFogA.value,.5*f)}
    // streaks
    grit.visible=storm>.12;if(grit.visible){const w=wind(),o=GU.uOff.value;o.x+=w[0]*dt;o.z+=w[1]*dt;o.y-=dt*2;GU.uStreak.value.set((p.vx-w[0])*.022,(p.vy||0)*.02+.03,(p.vz-w[1])*.022);GU.uCol.value.copy(U.uFogB.value).multiplyScalar(1.5+U.uFlash.value);GU.uA.value=Math.min(.75,(storm-.12)*1.1);sg.setDrawRange(0,6*Math.round(N*Math.min(1,storm*1.1)))}
    // headlights: the beam itself, and a stronger pool on the ground
    const c_=smooth(.3,1,k)*(.75+.25*g);for(const m of cones){m.visible=c_>.02;if(m.visible){const s=Math.sin(p.h),c=Math.cos(p.h);m.position.set(p.x+s*2.1+c*m.side*.72,p.y+.72,p.z+c*2.1-s*m.side*.72);m.rotation.set(.05+p.pitch*.85,p.h+m.side*.05,0)}}coneMat.uniforms.uA.value=c_*(mood.lamp>.8?.3:.4);lamp.intensity*=1+.5*k;
    if(k>.5)for(const m of devils)m.visible=false;// dust devils are lost in it
    // beams: lost in the ash, except a faint glow over home
    for(const b of beams){const u=b.material.uniforms.c.value.copy(b.c0);if(!k||!b.visible)continue;const dx=b.position.x-camera.position.x,dy=b.position.y-camera.position.y,dz=b.position.z-camera.position.z,d=Math.hypot(dx,dz);u.multiplyScalar(lerp(1,b===havenBeam?.2:Math.exp(-Math.pow(d/26,1.5)),k));
      if(d>100&&far<far0){const q=100/d;b.position.set(camera.position.x+dx*q,camera.position.y+dy*q,camera.position.z+dz*q);b.scale.multiplyScalar(q)}}
  }
  // ---- grit on the windscreen: gathers while the storm blows, kept on its own small canvas ----
  const film=document.createElement('canvas'),f=film.getContext('2d');let fw=0,fh=0,cover=0;
  function glass(g2,L,dt){
    const grime=Math.max(storm,Weather.S.sand*.35);if(grime<=.02){if(cover){cover=0;f.clearRect(0,0,fw,fh)}return}
    const W=Math.round(L.W/2),H=Math.round(L.dashY/2)+2;if(fw!==W||fh!==H){fw=film.width=W;fh=film.height=H;cover=0}
    if(dt>0){let n=dt*(grime*26+K*130)*W*H/42000;cover=Math.min(1,cover+dt*(grime*.03+K*.12));const c=U.uFogB.value;_d.copy(c);
      while(n>Math.random()){n--;const e=Math.random()<.55,x=e?(Math.random()<.5?Math.random()*Math.random()*W*.5:W-Math.random()*Math.random()*W*.5):Math.random()*W,y=Math.random()<.5?H-Math.random()*Math.random()*H:Math.random()*H,r=.3+Math.random()*Math.random()*1.7;f.globalAlpha=.25+Math.random()*.5;f.fillStyle=Math.random()<.6?'#2b1d17':'#b59a80';f.beginPath();f.ellipse(x,y,r,r*(.5+Math.random()*.5),Math.random()*3,0,7);f.fill()}f.globalAlpha=1;
      if(Math.random()<dt*6){f.globalCompositeOperation='destination-out';f.fillStyle='rgba(0,0,0,.045)';f.fillRect(0,0,W,H);f.globalCompositeOperation='source-over'}}
    g2.drawImage(film,0,0,W*2,H*2);
    // dust packed into the corners
    const a=cover*.55;if(a>.01){const key=L.W+'x'+L.dashY;if(mixed.key!==key){mixed.key=key;const q=mixed.g=g2.createRadialGradient(L.W/2,L.dashY*.5,L.dashY*.45,L.W/2,L.dashY*.5,L.W*.56);q.addColorStop(0,'rgba(46,30,22,0)');q.addColorStop(.6,'rgba(46,30,22,.35)');q.addColorStop(1,'rgba(40,26,20,.95)')}g2.globalAlpha=a;g2.fillStyle=mixed.g;g2.fillRect(0,0,L.W,L.dashY);g2.globalAlpha=1}
  }
  const api={step,look,glass,reach:1,shadows:true};return api;
})();
