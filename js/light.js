// Lighting. Everything here is added inside shaders the game already runs, plus two small additive draws: no extra passes over the screen.
// Levels: 2 full, 1 simple, 0 off (the plain look and cost, shaders untouched). "Automatic" starts full and steps down if the phone struggles.
const Light=(()=>{
  let level=-1,auto=true,tried=false,tick=0,vis=0,expo=1;
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),N_=3;
  const LU={uShade:{value:V(1,1,1)},uSunC:{value:new T.Color()},uBounce:{value:new T.Color()},uLow:{value:0},uAir:{value:1},uGlow:{value:0},uCl:{value:0},uRay:{value:0},uFwd:{value:V(0,0,1)},uHead:{value:new T.Color(0,0,0)},
    uPt:{value:Array.from({length:N_},()=>new T.Vector4(0,-999,0,1))},uPc:{value:Array.from({length:N_},()=>new T.Color(0,0,0))}};
  // how each mood is lit: sun strength, sky strength, colour of the shade, cloud shadow, light shafts, dust lying low
  const LOOK={'Ember dusk':[1.2,.84,[.9,.86,1.24],.34,.9,.4],'Ochre noon':[1.14,.84,[.9,.99,1.2],.36,.35,.28],'Blood dawn':[1.24,.86,[.97,.85,1.2],.3,1,.5],'Cold moon':[1.2,.92,[.82,.96,1.22],.3,.3,.45]},PLAIN=[1,1,[1,1,1],0,0,0];

  // ---- shaders ----
  const TINT='return mix(uFogA,uFogB,s*s*s*.85+.15*s)*(1.+uFlash);',TINT2='float s4=s*s;s4*=s4;return (mix(uFogA,uFogB,s*s*s*.85+.15*s)+uFogB*uGlow*s4*s4)*(1.+uFlash);';
  const HEAD=full=>`
uniform vec3 uShade,uSunC,uBounce,uFwd,uHead;uniform float uLow,uAir,uCl;${full?`uniform float uTime;uniform vec4 uPt[${N_}];uniform vec3 uPc[${N_}];
float shade_(vec2 p){float t=uTime*.02,a=sin(p.x*.0061+1.7*sin(p.y*.0043+t)+t)+sin(p.y*.0071+1.6*sin(p.x*.0052-t));return 1.-uCl*smoothstep(.25,1.25,a);}`:''}
`;
  const BODY=(full,ground)=>`{
  vec3 wn=normalize(vNormal)*mat3(viewMatrix),vd=vRel/length(vRel),dl=reflectedLight.directDiffuse,il=reflectedLight.indirectDiffuse*uShade;
  ${ground?'':'il*=mix(.42,1.,vLow);dl*=mix(.72,1.,vLow);il+=diffuseColor.rgb*uBounce*clamp(.75-wn.y,0.,1.)*(.4+.6*vLow);'}
  ${full?`vec3 wp=vRel+cameraPosition;dl*=shade_(wp.xz);float into=max(dot(vd,uSun),0.);
  ${ground?'float gz=1.-abs(vd.y);gz*=gz;gz*=gz;dl+=diffuseColor.rgb*uSunC*gz*into*into*into*.5;':'float rm=1.-abs(dot(wn,vd));dl+=(diffuseColor.rgb*.6+.1)*uSunC*rm*rm*rm*into*into*.9;'}
  for(int i=0;i<${N_};i++){vec3 q=uPt[i].xyz-wp;float d=length(q),a=max(1.-d/uPt[i].w,0.);dl+=diffuseColor.rgb*uPc[i]*a*a*(.3+.7*max(dot(wn,q/max(d,.01)),0.));}`:''}
  outgoingLight+=dl+il-reflectedLight.directDiffuse-reflectedLight.indirectDiffuse;}
`;
  function wrap(m,ground){const was=m.onBeforeCompile,key=m.customProgramCacheKey;
    m.onBeforeCompile=(s,r)=>{was.call(m,s,r);if(level<1)return;const full=level>1;Object.assign(s.uniforms,LU);let f=s.fragmentShader;
      if(full&&/uniform float uTime,uWet;/.test(f))f=f.replace('uniform float uTime,uWet;','uniform float uWet;');
      f=f.replace('uniform vec3 uSun,uFogA','uniform float uGlow;\nuniform vec3 uSun,uFogA').replace(TINT,TINT2).replace('#include <common>','#include <common>\n'+(ground?'':'varying float vLow;')+HEAD(full));
      f=f.replace('#include <opaque_fragment>',BODY(full,ground)+'#include <opaque_fragment>')
        .replace('pow(fd*uDens,1.5)','pow(fd*uDens*(uAir+uLow*exp(-max(vRel.y+1.5,0.)*.11)),1.5)')
        .replace('fogTint(vRel/fd),ff);}','fogTint(vRel/fd),ff);float hb=max(dot(vRel/fd,uFwd),0.);hb*=hb;hb*=hb;hb*=hb;gl_FragColor.rgb+=uHead*hb*hb*(1.-exp(-fd*.035))*(1.-smoothstep(120.,320.,fd));}');
      s.fragmentShader=f;if(!ground)s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vLow;').replace('#include <project_vertex>','#include <project_vertex>\nvLow=smoothstep(-.35,1.5,position.y);')};
    m.customProgramCacheKey=()=>key.call(m)+'L'+level}
  wrap(MAT,false);wrap(GROUND,true);
  const SKY0=sky.material.fragmentShader;for(const k of['uGlow','uRay'])sky.material.uniforms[k]=LU[k];
  const SKY1=SKY0.replace('uniform vec3 uSun,uFogA','uniform float uGlow;\nuniform vec3 uSun,uFogA').replace(TINT,TINT2);
  // clouds lit from behind, and shafts fanning out from the sun
  const SKY2=SKY1.replace('varying vec3 d;','varying vec3 d;uniform float uRay;').replace('vec2 az=normalize',`float s2=s*s,s8=s2*s2*s2*s2;c+=uDisc*cl*(1.-cl)*s8*1.5*(1.-uStorm);
if(s>.5){vec3 sx=normalize(cross(uSun,vec3(0.,1.,0.)));vec2 r2=vec2(dot(v,sx),dot(v,cross(sx,uSun)));r2/=length(r2)+1e-4;float ry=n(r2*2.6+vec2(uTime*.03,7.))*.6+n(r2*7.+vec2(3.,uTime*.05))*.4;c+=uDisc*uRay*s8*smoothstep(.34,.8,ry)*.42;}
vec2 az=normalize`);

  // ---- the sun in a dusty windscreen: one soft sprite, close to the eye so hills do not cut it ----
  const GU={c:{value:new T.Color()},a:{value:0}},glare=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({uniforms:GU,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 u;uniform vec3 c;uniform float a;void main(){float r=length(u),e=max(1.-r,0.);float st=exp(-abs(u.y)*26.)*max(1.-abs(u.x),0.)*.22;gl_FragColor=vec4(c*a*(e*e*e*.5+exp(-r*9.)*.7+st*e),1.);\n#include <colorspace_fragment>\n}'}));
  glare.frustumCulled=false;glare.renderOrder=7;glare.visible=false;scene.add(glare);

  // ---- halos: one draw for every lamp, sign, flame and blast near you ----
  const HN=48,hp_=new Float32Array(HN*3),hc=new Float32Array(HN*4),hg=new T.BufferGeometry();hg.setAttribute('position',new T.BufferAttribute(hp_,3));hg.setAttribute('k',new T.BufferAttribute(hc,4));
  const halos=new T.Points(hg,new T.ShaderMaterial({uniforms:{uPx:PU.uPx,uDens:U.uDens},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:'attribute vec4 k;varying vec3 c;uniform float uPx,uDens;void main(){vec4 q=modelViewMatrix*vec4(position,1.);float d=length(q.xyz);q.xyz*=1.-min(1.2,d*.2)/d;c=k.rgb*exp(-pow(d*uDens*.55,1.5));gl_Position=projectionMatrix*q;gl_PointSize=min(k.w*uPx/max(-q.z,1.),220.);}',
    fragmentShader:'varying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float e=1.-r;gl_FragColor=vec4(c*(e*e*e*.6+exp(-r*12.)*.9),1.);\n#include <colorspace_fragment>\n}'}));
  halos.frustumCulled=false;halos.renderOrder=6;halos.visible=false;scene.add(halos);let hn=0;
  const halo=(x,y,z,r,g,b,size)=>{if(hn>=HN)return;hp_[hn*3]=x;hp_[hn*3+1]=y;hp_[hn*3+2]=z;hc[hn*4]=r;hc[hn*4+1]=g;hc[hn*4+2]=b;hc[hn++*4+3]=size};
  let signs=[];

  // ---- levels ----
  function go(n){if(n===level)return;level=n;MAT.needsUpdate=GROUND.needsUpdate=true;sky.material.fragmentShader=[SKY0,SKY1,SKY2][n];sky.material.needsUpdate=true;
    lamp.angle=n?.6:.5;lamp.penumbra=n?1:.8;if(!n){renderer.toneMappingExposure=1.15;glare.visible=halos.visible=false}}
  const keep=()=>{try{localStorage.setItem('ash.light',level)}catch(e){}};
  // k: auto, full, simple, off
  function apply(k){const a=k==='auto';if(a){if(!auto||level<0){let n=2;if(level<0)try{const q=localStorage.getItem('ash.light');if(q==='0'||q==='1')n=+q}catch(e){}go(n);tried=n<2}}else go({full:2,simple:1,off:0}[k]??2);auto=a}
  // the picture is slow even at low sharpness: try simple lighting. If that was not the cause either, put it back. True = something changed, look again
  function step(avg,before){if(!auto)return false;if(level===2&&!tried){tried=true;go(1);keep();return true}if(level===1&&avg>before-2.5&&avg<36){go(2);keep()}return false}
  function last(){if(!auto||level<1)return false;go(level-1);keep();return true}

  // ---- every frame, after the mood, the camera and the sun are set and before anything is drawn ----
  const dir_=V(),fw=V();
  function frame(dt,inCar){
    if(level<1)return;const full=level>1,K=LOOK[mood.name]||PLAIN,st=Math.min(1,storm),rain_=inCar?Weather.S.rain:0,calm=1-st,clear_=calm*(1-rain_*.75)*(1-(inCar?Weather.S.haze:0)*.7),soft=!OPT.flash,flash=U.uFlash.value,mix_=(a,k)=>1+(a-1)*k,su=U.uSun.value,dark=inCar?G.dark||0:mood.lamp>.8?1:0;
    sun.intensity*=mix_(K[0],calm);hemi.intensity*=mix_(K[1],calm);LU.uShade.value.set(...K[2].map(a=>mix_(a,calm)));
    // lightning is a light, not just a bright sky
    if(flash>.05){const k=Math.min(1,flash);sun.intensity+=k*(soft?1.2:2.6);sun.color.lerp(_c.set('#cfdcff'),k*.8)}
    LU.uSunC.value.copy(sun.color).multiplyScalar(sun.intensity*.32*clear_);LU.uBounce.value.set(mood.ground).lerp(sun.color,.35).multiplyScalar(sun.intensity*.11*Math.max(.25,su.y+.3)*clear_);
    LU.uLow.value=K[5]*calm;LU.uAir.value=.9+.1*st;LU.uGlow.value=.34*clear_*(1-(inCar?Weather.S.haze:0));LU.uCl.value=K[3]*clear_;LU.uRay.value=K[4]*clear_;
    // the eye gets used to the light: a touch darker into the sun, a touch brighter away from it and at night
    camera.getWorldDirection(fw);const into=Math.max(0,fw.dot(su));expo+=((1.03-.12*into*into*clear_+.07*dark)-expo)*Math.min(1,dt*1.5);renderer.toneMappingExposure=1.15*expo;
    // headlights: wider, and the dust in front of them lights up. A little in the storm, so it stays blinding
    lamp.intensity*=2.4-.9*st;fw.set(Math.sin(p.h),-.085+Math.sin(p.pitch)*.9,Math.cos(p.h)).normalize();LU.uFwd.value.copy(fw);LU.uHead.value.set('#ffdca8').multiplyScalar(inCar&&!p.dead?dark*(.1+.05*Math.max(st,rain_)):0);
    if(!full){glare.visible=halos.visible=false;return}
    tick++;
    // is the sun behind a hill? a few heights along the way to it, now and then
    if(tick%7===1){let v=su.y>-.02?1:0;const c=camera.position;for(let d=12,i=0;v&&i<11;i++,d*=1.5)if(Math.max(Math.abs(c.x+su.x*d),Math.abs(c.z+su.z*d))<HALF-10)v=Math.min(v,clamp((c.y+su.y*d-terrain(c.x+su.x*d,c.z+su.z*d))/(d*.03)+.5,0,1));glare.to=v}
    vis+=((glare.to||0)-vis)*Math.min(1,dt*5);const g=vis*clear_*(mood.lamp>.8?.28:.62)*Math.max(0,clamp(camera.getWorldDirection(dir_).dot(su)*1.6-.25,0,1));glare.visible=g>.01;
    if(glare.visible){GU.c.value.set(mood.disc);GU.a.value=g;glare.position.copy(camera.position).addScaledVector(su,3.4);glare.quaternion.copy(camera.quaternion);glare.scale.setScalar(3.6)}
    // moving lights: your guns, the nearest missile, and a flame truck or the glow of a cache after dark
    const P=LU.uPt.value,C=LU.uPc.value,sn=Math.sin(p.h),cs=Math.cos(p.h),fl=.85+.15*Math.sin(U.uTime.value*47);for(const c of C)c.setRGB(0,0,0);hn=0;
    if(inCar){const kick=Math.max(wingGuns[0].kick,wingGuns[1].kick);if(kick>.25){P[0].set(p.x+sn*3.6,p.y+1.1,p.z+cs*3.6,15);C[0].set('#ffb057').multiplyScalar(kick*(soft?.5:1.5))}
      let b=1e9;for(const r of rockets)if(r.on){const d=Math.hypot(r.x-p.x,r.z-p.z);halo(r.x-r.dx*.9,r.y,r.z-r.dz*.9,1.3*fl,.62*fl,.22,2.6);if(d<b){b=d;P[1].set(r.x-r.dx,r.y+.4,r.z-r.dz,20);C[1].set('#ff9a45').multiplyScalar(1.7*fl)}}
      let q=null;b=130;for(const e of G.foes){if(!e.alive)continue;const d=Math.hypot(e.x-p.x,e.z-p.z);if(e.lit&&d<b){b=d;q=e}
        if(dark>.1&&d<420&&!e.K.still&&!e.K.fly){const r=e.K.mass>10?7:e.K.r*1.05,X=Math.sin(e.h),Z=Math.cos(e.h),f=Math.max(0,(X*(p.x-e.x)+Z*(p.z-e.z))/Math.max(d,1));const s=e.K.mass<.5?0:e.K.r*.36;for(const o of s?[-s,s]:[0])halo(e.x+X*r+Z*o,e.y+.95,e.z+Z*r-X*o,dark*(.2+.75*f),dark*(.16+.58*f),dark*(.08+.3*f),.8+1.5*f);halo(e.x-X*r,e.y+.9,e.z-Z*r,dark*.7,.05,.03,1)}}
      if(q){P[2].set(q.x-Math.sin(q.h)*5,q.y+1.4,q.z-Math.cos(q.h)*5,17);C[2].set('#ff7a2a').multiplyScalar(1.6*fl)}
      else if(dark>.1){b=140;for(const m of cacheMeshes)if(m.visible){const d=Math.hypot(m.position.x-p.x,m.position.z-p.z);if(d<b){b=d;P[2].set(m.position.x,m.position.y+2.5,m.position.z,17);C[2].set('#4fd8ee').multiplyScalar(dark*.8)}}}}
    if(blast.intensity>60)halo(blast.position.x,blast.position.y-1.5,blast.position.z,...[1.1,.5,.17].map(c=>c*Math.min(1,blast.intensity/700)*(soft?.35:1)),15);
    // signs and lanterns after dark
    if(dark>.05){if(tick%40===1||!signs.length){const c=camera.position;signs=[];if(Math.hypot(c.x+6,c.z+14)<600){const y=terrain(-6,-14);for(const s of[-1,1])signs.push([-6+s*8.5,y+9.8,-14,1,.66,.26,4.5])}
        for(const q of SHOPS)if(Math.abs(q.x-c.x)<650&&Math.abs(q.z-c.z)<650){const y=terrain(q.x,q.z),h=local(q.x,q.z,q.ry,11.5,6.8);signs.push([h[0],y+15.5,h[1],1,.5,.16,9]);for(const s of[-4,4]){const o=local(q.x,q.z,q.ry,s,0);signs.push([o[0],y+5,o[1],.8,.6,.3,6])}}}
      for(const s of signs)halo(s[0],s[1],s[2],s[3]*dark,s[4]*dark,s[5]*dark,s[6])}
    halos.visible=hn>0;if(hn){hg.setDrawRange(0,hn);hg.attributes.position.needsUpdate=hg.attributes.k.needsUpdate=true}
  }
  return{frame,apply,step,last,set(n){auto=false;go(n)},get level(){return level},get auto(){return auto},U:LU,glare,halos};
})();
