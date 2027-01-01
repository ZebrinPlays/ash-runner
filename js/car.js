// The car: one metal-and-rust material, a small modelling kit, and the bodywork. She starts as a heap and is rebuilt part by part as you upgrade.
// paint jobs: body, darker body, stripe
const PAINT={rust:['#a5562c','#8a4522','#e2b04a'],teal:['#3f7f7a','#2f625f','#f0dfb6'],bone:['#d9c9a4','#b5a37c','#a8321c'],night:['#2b2f3a','#1d2029','#e0793a'],blood:['#8f2418','#6d190f','#f0dfb6'],moss:['#5f7340','#475830','#e2b04a'],sky:['#5d8fb0','#46718e','#f3e6c8'],hazard:['#d99a22','#b07a16','#1d1614'],ghost:['#c9d4d2','#9fb0ae','#3fb6c8'],gold:['#e8bb45','#c2932a','#fff3d0'],coral:['#e0705a','#b84f40','#fff0d8'],lime:['#a4b83a','#7c8c28','#2b2f3a'],plum:['#6a3f6e','#4c2b52','#e8b0c8'],milk:['#efe3c8','#7a4a2c','#c2452d'],mint:['#8fc9a8','#5f9a7e','#fff6e0'],royal:['#2f4a9a','#20346e','#e8bb45'],ember:['#e0641e','#2a201d','#ffc83a']};
const paintJob=()=>PAINT[typeof save==='undefined'?'rust':save.paint]||PAINT.rust;
const Car=(()=>{
  // ---- detail texture: R blotches (evenly spread 0..1, so a threshold is a coverage), G fine grain, B scratches ----
  const N=256,tex=(()=>{
    const r=seeded(77),fbm=(o0,o1)=>{const a=new Float32Array(N*N);let amp=1;for(let n=o0;n<=o1;n*=2,amp*=.56){const l=Array.from({length:n*n},r),s=N/n;for(let y=0;y<N;y++){const v=y/s,j=v|0,fy=v-j,ty=fy*fy*(3-2*fy),j1=(j+1)%n;for(let x=0;x<N;x++){const u=x/s,i=u|0,fx=u-i,tx=fx*fx*(3-2*fx),i1=(i+1)%n,p=l[j*n+i],q=l[j*n+i1],c=l[j1*n+i],d=l[j1*n+i1];a[y*N+x]+=amp*(p+(q-p)*tx+(c-p+(d-c-q+p)*tx)*ty)}}}return a};
    const even=a=>{const ix=Uint32Array.from(a,(_,i)=>i).sort((x,y)=>a[x]-a[y]),o=new Uint8Array(a.length);ix.forEach((k,i)=>o[k]=i/a.length*255);return o};
    const A=even(fbm(2,64)),Bb=even(fbm(32,128)),c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#000';g.fillRect(0,0,N,N);
    for(let i=0;i<150;i++){const x=r()*N,y=r()*N,a=r()<.6?rr(r,.35):r()*6.3,l=8+r()*60;g.strokeStyle='rgba(255,255,255,'+(.15+r()*.75)+')';g.lineWidth=.5+r();for(const ox of[0,N,-N])for(const oy of[0,N,-N]){g.beginPath();g.moveTo(x+ox,y+oy);g.lineTo(x+ox+Math.cos(a)*l,y+oy+Math.sin(a)*l);g.stroke()}}
    const S_=g.getImageData(0,0,N,N).data,d=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++){d[i*4]=A[i];d[i*4+1]=Bb[i];d[i*4+2]=S_[i*4];d[i*4+3]=255}
    const t=new T.DataTexture(d,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})();
  function rr(r,k){return(r()-.5)*2*k}
  // uRust: how much of the paint is gone, 0..1. Shared by the body, the bonnet and the cabin
  const US={uTex:{value:tex},uRust:{value:.6},uGlow:{value:1}};
  // vertex data kk: how readily it rusts, roughness, metalness, glow
  function material(bump,o={}){const m=new T.MeshStandardMaterial({vertexColors:true,...o}),UB={uBump:{value:bump}};
    m.onBeforeCompile=s=>{Object.assign(s.uniforms,US,UB);
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 duv;attribute vec4 kk;varying vec2 vD;varying vec4 vK;').replace('#include <begin_vertex>','#include <begin_vertex>\nvD=duv;vK=kk;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vD;varying vec4 vK;uniform sampler2D uTex;uniform float uRust,uGlow,uBump;')
        .replace('#include <color_fragment>',`#include <color_fragment>
vec3 dA=texture2D(uTex,vD).rgb,dB=texture2D(uTex,mat2(2.1,1.7,-1.7,2.1)*vD+.37).rgb;float blot=dA.r*.6+dB.r*.4,cov=vK.x*uRust;
float ru=smoothstep(-.02,.05,cov-blot),chip=smoothstep(-.09,-.05,cov-blot)*(1.-ru);
vec3 own=diffuseColor.rgb*(.84+.22*dB.g+.1*dA.r);own=mix(own,own*.55+vec3(.16,.13,.1),chip*.75);
own*=1.-.4*min(1.,vK.x)*uRust*smoothstep(.45,.95,dB.r);
float scr=dA.b*min(1.,vK.x+.25)*(.12+.6*uRust);own=mix(own,vec3(.3,.27,.24),scr*.55);
vec3 rust=mix(vec3(.095,.032,.016),vec3(.34,.13,.047),smoothstep(.15,.9,dB.g*.6+dB.r*.4));rust=mix(rust,vec3(.2,.1,.06),smoothstep(.7,.95,dA.g)*.6);
diffuseColor.rgb=mix(own,rust,ru);`)
        .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(mix(vK.y+(dB.g-.5)*.14-scr*.15,.93,ru),.05,1.);')
        .replace('#include <metalnessmap_fragment>','float metalnessFactor=mix(vK.z,.12,ru);')
        .replace('#include <normal_fragment_maps>',`{float hg=(dB.g*.5+dB.r*.5)*(.12+ru*.9)*(vK.z>.02||vK.x>.02?1.:.7)-chip*.25;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float de=dot(sx,r1)*faceDirection;normal=normalize(abs(de)*normal-sign(de)*(dFdx(hg)*r1+dFdy(hg)*r2)*uBump);}`)
        .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vColor.rgb*vK.w*uGlow;')};
    m.customProgramCacheKey=()=>'car';return m}
  const BODY=material(.0045);
  // what chrome reflects: a small painted sky and ground in the colours of the day
  let envRT=null,envKey='',pm=null;const mats=[BODY],track=m=>(mats.push(m),m.envMap=envRT&&envRT.texture,m);
  function env(m){if(envKey===m.name)return;envKey=m.name;const sc=new T.Scene(),c=v=>new T.Color(v),g=new T.SphereGeometry(10,24,16),p=g.attributes.position,a=[],sky_=U.uFogA.value.clone().lerp(c(m.sky),.35),hz=U.uFogB.value.clone(),gr=c(m.ground).multiplyScalar(.45),t=c(0),su=U.uSun.value;
    for(let i=0;i<p.count;i++){const y=p.getY(i)/10;y>0?t.copy(hz).lerp(sky_,Math.min(1,y*1.9)):t.copy(gr).multiplyScalar(1-.45*Math.min(1,-y*2));a.push(t.r,t.g,t.b)}g.setAttribute('color',new T.Float32BufferAttribute(a,3));
    sc.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,toneMapped:false})));const s=new T.Mesh(new T.SphereGeometry(1.5,10,8),new T.MeshBasicMaterial({color:c(m.light).multiplyScalar(Math.max(.6,m.li)*2.2),toneMapped:false}));s.position.copy(su).normalize().multiplyScalar(8);sc.add(s);
    pm=pm||new T.PMREMGenerator(renderer);const n=pm.fromScene(sc,.03);if(envRT)envRT.dispose();envRT=n;for(const q of mats){q.envMap=n.texture;q.envMapIntensity=.85;q.needsUpdate=true}g.dispose()}
  // ---- the workshop: shapes go in with a finish, one mesh comes out ----
  // finishes: [colour, rusts, roughness, metal, glow]
  const F={paint:(c,k=1)=>[c,k,.4,.2],steel:['#8f8a82',.75,.4,.85],iron:['#4a4541',.9,.6,.6],dark:['#24201e',.35,.6,.4],chrome:['#ece9e2',.12,.13,1],brass:['#d0a04a',.2,.28,1],copper:['#b8683a',.1,.35,1],rubber:['#1b1816',0,.88,0],plastic:['#2b2725',0,.5,0],hide:c=>[c||'#7c4a2e',0,.62,0],cloth:c=>[c,0,.95,0],wood:['#80552f',0,.75,0],tape:['#a3a39d',0,.5,.25],rope:['#b99a68',0,.95,0],bone:['#e2d5b4',0,.6,0],glow:(c,k=1)=>[c,0,.4,0,k]};
  function Kit(ts,seed=5){
    const P=[],Q=[],Cc=[],D=[],K=[],r=seeded(seed),col=new T.Color(),m=new T.Matrix4(),nm=new T.Matrix3(),q=new T.Quaternion(),e=new T.Euler(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),n=[new T.Vector3(),new T.Vector3(),new T.Vector3()];let st=[new T.Matrix4()];
    const top=()=>st[st.length-1],api={
      get n(){return P.length/3},get at(){return top().clone()},r,
      in(M){st.push(top().clone().multiply(M));return api},out(){st.pop();return api},
      go(x,y,z,rx=0,ry=0,rz=0,s=1){return api.in(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(s,s,s)))},
      add(g0,f,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){
        const g=g0.index?g0.toNonIndexed():g0;m.compose(a.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),b.set(sx,sy,sz)).premultiply(top());nm.getNormalMatrix(m);const flip=m.determinant()<0;
        const p=g.attributes.position,o=g.attributes.normal,tone=1+rr(r,.05),ox=r(),oy=r(),wear=f[1]*(.72+r()*.56);col.set(f[0]);
        for(let i=0;i<p.count;i+=3){const t=[a,b,c],id=flip?[i,i+2,i+1]:[i,i+1,i+2];for(let k=0;k<3;k++){t[k].fromBufferAttribute(p,id[k]).applyMatrix4(m);n[k].fromBufferAttribute(o,id[k]).applyMatrix3(nm).normalize()}
          const X=Math.abs(n[0].x+n[1].x+n[2].x),Y=Math.abs(n[0].y+n[1].y+n[2].y),Z=Math.abs(n[0].z+n[1].z+n[2].z);
          for(let k=0;k<3;k++){const v=t[k];P.push(v.x,v.y,v.z);Q.push(n[k].x,n[k].y,n[k].z);Cc.push(col.r*tone,col.g*tone,col.b*tone);K.push(wear,f[2],f[3],f[4]||0);X>Y&&X>Z?D.push(v.z*ts+ox,v.y*ts+oy):Y>Z?D.push(v.x*ts+ox,v.z*ts+oy):D.push(v.x*ts+ox,v.y*ts+oy)}}
        return api},
      done(){const g=new T.BufferGeometry(),s=(k,v,n)=>g.setAttribute(k,new T.Float32BufferAttribute(v,n));s('position',P,3);s('normal',Q,3);s('color',Cc,3);s('duv',D,2);s('kk',K,4);g.computeBoundingSphere();return g}};
    return api}
  // ---- shapes ----
  const memo=new Map(),keep=(k,fn)=>memo.get(k)||(memo.set(k,fn()),memo.get(k));
  // box with rounded edges
  const box=(w,h,d,r=Math.min(w,h,d)*.18)=>keep('b'+[w,h,d,r],()=>{r=Math.min(r,w/2,h/2,d/2);const g=new T.BoxGeometry(1,1,1,3,3,3).toNonIndexed(),p=g.attributes.position,o=g.attributes.normal,v=new T.Vector3(),n=new T.Vector3(),hs=.5/3;
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);n.copy(v);n.x-=Math.sign(n.x)*hs;n.y-=Math.sign(n.y)*hs;n.z-=Math.sign(n.z)*hs;n.normalize();p.setXYZ(i,(w/2-r)*Math.sign(v.x)+n.x*r,(h/2-r)*Math.sign(v.y)+n.y*r,(d/2-r)*Math.sign(v.z)+n.z*r);o.setXYZ(i,n.x,n.y,n.z)}return g});
  const slab=(w,h,d)=>keep('s'+[w,h,d],()=>new T.BoxGeometry(w,h,d).toNonIndexed());
  const cyl=(a,b,h,n=14)=>keep('c'+[a,b,h,n],()=>new T.CylinderGeometry(a,b,h,n).toNonIndexed());
  const ball=(r,n=12)=>keep('o'+[r,n],()=>new T.SphereGeometry(r,n,Math.max(6,n*.7|0)).toNonIndexed());
  const donut=(R,r,n=8,m=28,arc=6.2832)=>keep('d'+[R,r,n,m,arc],()=>new T.TorusGeometry(R,r,n,m,arc).toNonIndexed());
  const cone=(r,h,n=10)=>keep('k'+[r,h,n],()=>new T.ConeGeometry(r,h,n).toNonIndexed());
  // turned on a lathe about y; hard=true keeps each step crisp
  const turn=(pts,n=24,hard=true)=>{if(!hard)return new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),n).toNonIndexed();const l=[];for(let i=0;i<pts.length-1;i++)l.push(new T.LatheGeometry([pts[i],pts[i+1]].map(p=>new T.Vector2(p[0],p[1])),n).toNonIndexed());return weld(l)};
  const weld=l=>{const g=new T.BufferGeometry();for(const k of['position','normal']){const a=[];for(const q of l)for(const v of q.attributes[k].array)a.push(v);g.setAttribute(k,new T.Float32BufferAttribute(a,3))}return g};
  const tube=(pts,r,n=7,seg=pts.length*6)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),seg,r,n).toNonIndexed();
  const spring=(R,h,r,t=6)=>tube(Array.from({length:t*8+1},(_,i)=>[Math.cos(i*.785)*R,i/(t*8)*h,Math.sin(i*.785)*R]),r,5,t*12);
  // cut from plate: outline in x,y, thickness along z
  const plate=(draw,d,bev=.012)=>{const s=new T.Shape();draw(s);const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev,bevelSegments:2,curveSegments:14});g.translate(0,0,-d/2);return g.index?g.toNonIndexed():g};
  // pressed sheet: a panel bent by a height function
  const sheet=(w,l,t,fn,nx=10,nz=10)=>{const g=new T.BoxGeometry(w,t,l,nx,1,nz),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+fn(p.getX(i),p.getZ(i)));g.computeVertexNormals();return g.toNonIndexed()};
  // a bar between two points
  const bar=(k,f,a,b,w,d=w,round=false)=>{const A=new T.Vector3(...a),Bb=new T.Vector3(...b),dir=Bb.clone().sub(A),l=dir.length();const y=dir.clone().normalize(),x=new T.Vector3(1,0,0).addScaledVector(y,-y.x);if(x.lengthSq()<.01)x.set(0,0,1).addScaledVector(y,-y.z);x.normalize();const z=x.clone().cross(y);k.in(new T.Matrix4().makeBasis(x,y,z).setPosition(A.add(Bb).multiplyScalar(.5)));k.add(round?cyl(w/2,w/2,l,10):box(w,l,d,Math.min(w,d)*.22),f);k.out()};
  const bolt=(k,x,y,z,r=.022,rx=1.571,ry=0,f=F.steel)=>k.add(cyl(r,r*1.1,r*.9,6),f,x,y,z,rx,ry);

  // ---- how far along is she? ----
  const sum=u=>u.engine+u.armor+u.cooling+u.guns+u.tires,grade=u=>{const s=sum(u);return s<4?0:s<9?1:s<15?2:s<21?3:4};// 0 heap, 1 runner, 2 solid, 3 smart, 4 finished
  const wear=u=>clamp(.62-sum(u)*.026,0,1);
  // panels scavenged from other cars get painted to match one at a time
  const JUNK=['#8c8a80','#6f8f94','#b0893a','#5c6b4d','#a35a45','#7a7168'],panel=(u,at,i,own)=>sum(u)>=at?own:JUNK[i%JUNK.length];

  const knob=(t,g=1,i=0)=>t>1?.034+t*.004:g===0&&i>1?0:.012,tyreR=t=>.43+t*.022,
    lift=u=>{const t=u.tires,R=tyreR(t)+(grade(u)===0?.05:0);return Math.max(0,R*2+knob(t)-.93)},archR=t=>.6+t*.015,ARCH=.45;
  let apart=null;// while set, wheels are listed instead of built in, and the guns are left off
  const split=fn=>{apart=[];fn();const l=apart;apart=null;return l.map(([M,...a])=>{const k=Kit(1.4,9);k.in(M);wheel(k,...a);const geo=k.done();geo.computeBoundingBox();const at=geo.boundingBox.getCenter(new T.Vector3()),r=(geo.boundingBox.max.y-geo.boundingBox.min.y)/2;geo.translate(-at.x,-at.y,-at.z);geo.computeBoundingSphere();return{geo,at,r}})};
  function wheel(k,x,z,t,i,g){if(apart)return void apart.push([k.at,x,z,t,i,g]);// tyre, rim, nuts. Four odd ones at first
    const odd=g===0?[0,.035,-.02,.05][i]:0,R_=tyreR(t)+odd,w=(.26+t*.032)*(g===0&&i===1?.75:1),s=Math.sign(x);k.go(x+s*(w/2-.08+t*.005),R_,z,0,0,s*1.571);// local +y points inboard
    const o=-1;k.add(turn([[R_*.6,-w/2],[R_*.86,-w/2-.012],[R_*.965,-w*.38],[R_,-w*.2],[R_,w*.2],[R_*.965,w*.38],[R_*.86,w/2+.012],[R_*.6,w/2]],26,false),F.rubber);
    const nb=t>3?18:t>1?22:26,kn=knob(t,g,i);if(kn)for(let q=0;q<nb;q++)for(const sd of[-1,1]){const a=(q+(sd>0?.5:0))/nb*6.2832;k.add(slab(R_*4.1/nb,w*.42,kn*2),F.rubber,Math.sin(a)*R_,sd*w*.27,Math.cos(a)*R_,0,a,sd*.22)}
    const rim=t>3?F.chrome:t>1?['#5a5550',.5,.45,.7]:g===0?[['#b7b0a0',.9,.5,.4],['#7d2f22',1,.5,.2],['#3c4a50',1,.5,.3],['#c9b98a',1,.5,.2]][i]:F.steel;
    k.add(turn([[R_*.64,o*w*.5],[R_*.66,o*w*.42],[R_*.58,o*w*.34],[R_*.5,o*w*.12],[R_*.22,o*w*.2],[R_*.2,o*w*.36],[.001,o*w*.38]].reverse(),20),rim);k.add(turn([[.05,.1],[R_*.5,.1],[R_*.62,w*.5]],14),F.dark);
    if(t>1)for(let q=0;q<(t>3?8:5);q++){const a=q/(t>3?8:5)*6.2832;k.add(box(R_*.1,w*.1,R_*.44,.01),rim,Math.sin(a)*R_*.38,o*w*.26,Math.cos(a)*R_*.38,o*-.18*0,a)}
    if(t>4)for(let q=0;q<16;q++){const a=q/16*6.2832;k.add(cyl(.011,.011,.02,6),F.brass,Math.sin(a)*R_*.62,o*w*.48,Math.cos(a)*R_*.62)}
    const nuts=g===0?[5,3,4,2][i]:5;for(let q=0;q<nuts;q++){const a=q/5*6.2832;k.add(cyl(.016,.016,.03,6),F.steel,Math.sin(a)*R_*.29,o*w*.24,Math.cos(a)*R_*.29)}
    k.out()}

  const engineBlock=(k,u,y)=>{const e=u.engine;// sits under and through the bonnet
    k.add(box(.5,.3,.72,.04),e>3?F.paint('#a8321c',.3):F.iron,0,y-.2,1.45);for(const s of[-1,1]){k.add(box(.17,.1,.66,.03),e>2?F.chrome:F.paint('#8a5a2a'),s*.2,y-.05,1.45,0,0,s*-.5);for(let i=0;i<4;i++)k.add(tube([[s*.24,y-.1,1.2+i*.17],[s*.38,y-.12,1.2+i*.17],[s*.46,y-.24,1.16+i*.15]],.026,6,8),e>2?F.chrome:F.iron)}
    k.add(cyl(.1,.1,.04,16),F.iron,0,y-.14,1.86,1.571);k.add(donut(.12,.014,5,18),F.rubber,0,y-.14,1.885)};

  // the bonnet, fenders and everything standing on them. y0 is the height of the metal; z runs .8 at the screen to 2.35 at the nose
  function bonnet(k,u,cab){const g=grade(u),[A_,B_,S_]=paintJob(),e=u.engine,cr=k.r,dent=g===0?.022:g===1?.011:.002;
    const skin=(seed,amp)=>(x,z)=>.03-.045*Math.pow(x/.85,2)*1.2-.03*Math.pow((z+.75)/1.5,2)+amp*(Math.sin(x*9+seed)*Math.cos(z*7+seed*2)+.6*Math.sin(x*17+z*13+seed));
    const own=F.paint(panel(u,7,0,A_)),oth=F.paint(panel(u,5,3,A_));
    if(e===0){// half a bonnet; the other side is open to the weather
      k.add(sheet(.86,1.48,.022,(x,z)=>skin(1,dent)(x-.41,z),12,14),own,-.41,-.02,1.58,.04);k.add(sheet(.3,.62,.02,(x,z)=>skin(4,.02)(x+.7,z)+.012,6,8),F.paint(JUNK[1]),.68,-.02,1.22,.04,.06);
      engineBlock(k,u,.02);k.add(cyl(.17,.17,.075,22),F.steel,.12,.06,1.5);k.add(cyl(.185,.185,.016,22),F.brass,.12,.105,1.5);k.add(cyl(.02,.02,.03,6),F.steel,.12,.125,1.5);
      k.add(tube([[.3,.0,1.95],[.38,.07,1.7],[.34,.05,1.4],[.42,-.02,1.05]],.03,8,18),F.rubber);k.add(tube([[.22,.0,1.9],[.24,.06,1.74],[.2,.03,1.56]],.014,6,12),F.paint('#b8321c',0));k.add(tube([[-.8,.03,1.3],[-.3,.05,1.33],[.2,.035,1.3],[.8,.02,1.27]],.013,5,20),F.rope);
      k.add(sheet(.2,.1,.004,()=>0,2,2),F.tape,-.02,.018,1.98,.05,.5);
    }else{
      const full=e>1;if(full)k.add(sheet(1.7,1.5,.022,skin(2,dent),18,16),own,0,-.02,1.58,.04);
      else{k.add(sheet(.86,1.48,.022,(x,z)=>skin(1,dent)(x-.41,z),12,14),own,-.41,-.02,1.58,.04);k.add(sheet(.82,1.48,.022,(x,z)=>skin(3,dent*1.4)(x+.43,z),12,14),oth,.43,-.018,1.58,.045);for(let i=0;i<9;i++)bolt(k,.03,.035-i*.003,.92+i*.16,.014,0,0)}
      if(g<2)k.add(plate(s=>{s.moveTo(0,.2);s.lineTo(.2,0);s.lineTo(0,-.2);s.lineTo(-.2,0)},.006,.004),['#d9a628',.45,.5,.2],-.45,.034,1.35,-1.53,0,.3);// a road sign over the worst hole
      if(sum(u)>=9){k.add(sheet(.26,1.46,.006,(x,z)=>skin(2,dent)(x,z),4,14),F.paint(S_,.8),0,-.003,1.58,.04);}
      if(e===1){k.add(cyl(.15,.15,.07,20),F.steel,0,.06,1.5);k.add(cyl(.165,.165,.014,20),F.chrome,0,.1,1.5)}
      if(e===2||e===3){k.add(sheet(.46,.62,.02,(x,z)=>.07*(1-Math.pow(x/.23,4))*clamp((z+.31)/.5,.1,1),12,10),F.paint(B_,.7),0,.03,1.5);k.add(box(.36,.05,.02,.005),F.dark,0,.06,1.82)}
      if(e>2)for(const s of[-1,1])for(let i=0;i<6;i++)k.add(box(.2,.014,.05,.006),F.paint(B_,.6),s*.48,.022-i*.002,1.2+i*.1,-.35);
      if(e>3){k.add(box(.3,.1,.5,.03),e>4?F.chrome:F.steel,0,.05,1.45);for(let i=0;i<6;i++)k.add(box(.31,.012,.03,.004),F.dark,0,.105,1.27+i*.075);k.add(cyl(.05,.05,.05,14),F.steel,0,.06,1.74,1.571);
        if(e>4)for(const s of[-1,1]){k.add(cyl(.06,.052,.07,16),F.chrome,s*.075,.13,1.42,.5);k.add(cyl(.05,.05,.006,14),F.paint('#a8321c',0),s*.075,.158,1.436,.5)}}
      for(const s of[-1,1]){k.add(cyl(.022,.022,.012,12),F.chrome,s*.62,.02,2.2);k.add(tube([[s*.62,.03,2.2],[s*.6,.05,2.16],[s*.62,.035,2.12]],.005,5,8),F.steel)}
    }
    // fender tops
    for(const s of[-1,1]){const c=s<0?panel(u,11,1,A_):panel(u,3,4,A_);k.add(sheet(.2,1.56,.05,(x,z)=>-.03*Math.pow((x*s-.02)/.1,2)-.05*Math.pow(Math.max(0,z)/.78,3)+dent*.8*Math.sin(z*11+s),5,14),F.paint(c),s*.92,-.03,1.56);for(let i=0;i<6;i++)bolt(k,s*.835,.0,.95+i*.24,.011,0,0)}
    // nose rail and lamps. One lamp is only a hole with wires in it until she is patched up
    k.add(box(1.84,.07,.07,.025),g>2?F.chrome:F.iron,0,-.035,2.36);
    for(const s of[-1,1]){const has_=s<0||g>0;k.go(s*.72,-.03,2.36);if(has_){k.add(turn([[.001,-.16],[.06,-.15],[.105,-.06],[.112,.03],[.1,.035]],18,false),g>2?F.chrome:s<0?F.steel:F.paint(JUNK[1]),0,.06,.04,1.571);k.add(cyl(.098,.098,.012,18),F.glow('#ffe2a8',.55),0,.06,.075,1.571);k.add(donut(.106,.01,6,20),g>1?F.chrome:F.iron,0,.06,.08);if(g===0){k.add(slab(.23,.018,.004),F.tape,0,.07,.09,0,0,.6);k.add(slab(.23,.018,.004),F.tape,0,.05,.092,0,0,-.5)}}
      else{k.add(donut(.1,.014,6,18),F.iron,0,.03,.03);for(let i=0;i<3;i++)k.add(tube([[i*.02-.02,.02,0],[i*.05-.05,.09+i*.01,.05],[i*.07-.03,.05-i*.03,.1]],.006,5,10),F.paint(['#b8321c','#d9a628','#2f6f8f'][i],0))}k.out()}
    if(g>1){k.add(cyl(.018,.03,.12,8),F.chrome,0,.04,2.32);k.add(ball(.034,12),F.bone,0,.12,2.32);k.add(box(.036,.02,.03,.008),F.bone,0,.092,2.336)}else if(g===1){k.add(cyl(.012,.02,.1,7),F.iron,0,.03,2.32);k.add(ball(.032,10),F.paint('#c2452d',0),0,.1,2.32)}
    if(u.armor>2)for(let i=0;i<7;i++)k.add(cone(.028,.17,8),F.steel,-.75+i*.25,-.01,2.46,1.45);
  }

  function heroGeo(u){US.uRust.value=wear(u);
    const k=Kit(.95,31),g=grade(u),[A_,B_,S_]=paintJob(),t=u.tires,Y=1.06,L=lift(u),ar=archR(t),ax=tyreR(t)-L,ae=ar*.984;
    for(let i=0;i<4;i++)wheel(k,(i%2?1:-1)*.9,i<2?1.42:-1.42,t,i,g);
    k.in(new T.Matrix4().makeTranslation(0,L,0));// everything but the wheels rides on the springs
    // chassis: rails, axles, springs, floor
    for(const s of[-1,1]){k.add(box(.1,.13,4.1,.02),F.iron,s*.42,.5,0);for(const z of[1.42,-1.42]){k.add(spring(.07,.3+.45-ax,.014,5),g>2?F.paint('#c2452d',.2):F.iron,s*.55,ax+.03,z-.02);k.add(cyl(.028,.028,.34,8),F.steel,s*.55,.63,z-.02)}}
    for(const z of[1.42,-1.42]){k.add(cyl(.045,.045,1.6,10),F.iron,0,ax,z,0,0,1.571);k.add(ball(.15,10),F.iron,.08,ax,z)}k.add(cyl(.035,.035,2.6,8),F.steel,.05,.46,0,1.571);
    k.add(box(1.5,.05,2.7,.02),F.iron,0,.56,-.55);k.add(box(1.5,.52,.05,.02),F.iron,0,.82,.76);
    // sides: fender, door, quarter panel, each cut from its own sheet
    const side=(fn,c,sd,x=.88,bump=F.paint(c))=>k.add(plate(fn,.05,.018),bump,sd*x,0,0,0,-Math.PI/2,0);
    for(const sd of[-1,1]){const L_=sd<0;
      side(s=>{s.moveTo(.72,.5);s.lineTo(.72,1.0);s.lineTo(1.4,1.03);s.lineTo(2.1,.98);s.quadraticCurveTo(2.3,.94,2.3,.7);s.lineTo(2.26,.56);s.lineTo(1.42+ae,.56);s.absellipse(1.42,ARCH,ar,.57,.18,Math.PI-.18,false,0);s.lineTo(.72,.5)},L_?panel(u,11,1,A_):panel(u,3,4,A_),sd);
      const gone=g===0&&L_;// no driver's door to begin with, only a chain
      if(!gone){side(s=>{s.moveTo(.68,.5);s.lineTo(.68,1.06);s.lineTo(-.52,1.08);s.lineTo(-.56,.5);s.lineTo(.68,.5)},L_?panel(u,6,2,A_):panel(u,8,5,A_),sd,.885);k.add(box(.03,.03,.16,.01),g>2?F.chrome:F.iron,sd*.925,.95,-.4);k.add(box(.02,.02,1.12,.008),F.paint(S_,.8),sd*.92,.84,.08)}
      else k.add(tube([[-.88,.98,.7],[-.93,.84,.3],[-.93,.82,-.1],[-.88,.98,-.52]],.016,6,24),F.steel);
      side(s=>{s.moveTo(-.6,.5);s.lineTo(-.56,1.08);s.lineTo(-1.2,1.1);s.lineTo(-2.2,1.06);s.lineTo(-2.26,.7);s.lineTo(-2.2,.56);s.lineTo(-1.42-ae,.56);s.absellipse(-1.42,ARCH,ar,.6,Math.PI-.18,.18,true,0);s.lineTo(-.6,.5)},L_?panel(u,2,3,A_):panel(u,13,0,A_),sd);
      for(const z of[1.42,-1.42])if(g>0||!(sd>0&&z>0))k.add(donut(.62,.045,7,18,Math.PI),g>2?F.paint(B_,.4):F.iron,sd*.93,ARCH,z,0,1.571,0,(ar+.02)/.62,.97,1+t*.3);
      for(const[z,y]of[[2.17,.64],[2.17,.9],[.84,.96],[-.66,.62],[-.66,.94],[-.86,1.03],[-2.16,.66],[-2.16,.96]])bolt(k,sd*.925,y,z,.014,0,0);
      k.add(box(.09,.09,1.5,.02),F.iron,sd*.86,.5,0);
    }
    k.in(new T.Matrix4().makeTranslation(0,Y,0));bonnet(k,u);k.out();
    // face: grille, bumper
    k.add(box(1.1,.34,.05,.02),F.dark,0,.76,2.27);const bars=g===0?[0,1,3,4,8]:[0,1,2,3,4,5,6,7,8];for(const i of bars)k.add(box(.03,.3,.04,.01),g>2?F.chrome:F.steel,-.44+i*.11,.76,2.31,0,0,g===0?rr(k.r,.12):0);
    if(u.armor===0){k.add(box(1.8,.16,.07,.015),F.wood,0,.5,2.42,0,0,.03);for(const x of[-.6,.6])k.add(donut(.1,.014,5,14),F.rope,x,.52,2.42,0,1.571)}
    else{k.add(box(1.96,.16,.12,.035),u.armor>3?F.chrome:F.iron,0,.52,2.44);if(u.armor>1){k.add(tube([[-.55,.5,2.5],[-.5,.98,2.5],[.5,.98,2.5],[.55,.5,2.5]],.035,8,24),u.armor>3?F.chrome:F.iron);k.add(cyl(.03,.03,.96,8),F.iron,0,.76,2.5,0,0,1.571)}}
    // plates
    if(u.armor>1)for(const s of[-1,1]){k.add(box(.05,.36,1.1,.015),u.armor>3?F.paint(B_,.5):F.steel,s*.95,.74,.08);for(const z of[-.4,.08,.56])for(const y of[.6,.88])bolt(k,s*.98,y,z,.02,0,0)}
    if(u.armor>3)for(const s of[-1,1])k.add(box(.05,.09,1.5,.015),F.paint(B_,.5),s*.94,1.1,-1.42);
    // cab: posts, screen frame, roof, seat, wheel
    const post=g>1?F.paint(B_,.7):F.iron;for(const s of[-1,1]){bar(k,post,[s*.8,1.03,.72],[s*.68,1.66,.28],.06,.06);bar(k,post,[s*.68,1.66,.28],[s*.68,1.64,-.62],.055,.055);if(g>0||s>0)bar(k,post,[s*.68,1.64,-.62],[s*.8,1.06,-.8],.06,.06);else bar(k,F.wood,[s*.68,1.64,-.62],[s*.8,1.06,-.8],.05,.04)}
    bar(k,post,[-.68,1.66,.28],[.68,1.66,.28],.06,.06);bar(k,post,[-.68,1.64,-.62],[.68,1.64,-.62],.055,.055);
    if(g===0){// corrugated scrap lashed on for shade
      k.add(sheet(.92,1,.012,(x,z)=>.018*Math.sin(x*42),40,3),F.steel,.2,1.7,-.16,0,.06,.02);for(const x of[-.15,.55])k.add(donut(.045,.012,5,12),F.rope,x,1.66,.28)}
    else k.add(sheet(1.44,1,.03,(x,z)=>.04-.05*Math.pow(x/.72,2)*1.2+(g===1?.012*Math.sin(x*9)*Math.cos(z*8):0),12,8),F.paint(panel(u,10,2,A_)),0,1.68,-.17);
    if(g>2){k.add(box(1.1,.05,.08,.02),F.iron,0,1.78,.24);for(let i=0;i<4;i++){k.add(cyl(.07,.06,.08,14),F.dark,-.42+i*.28,1.84,.26,1.571);k.add(cyl(.06,.06,.01,14),F.glow('#fff0c8',.5),-.42+i*.28,1.84,.305,1.571)}}
    k.add(box(1.3,.12,.5,.05),g>2?F.hide('#6a3322'):F.cloth('#6d5a42'),0,.68,-.3);k.add(box(1.3,.58,.14,.05),g>2?F.hide('#6a3322'):F.cloth('#6d5a42'),0,.98,-.55,-.15);if(g===0)for(let i=0;i<4;i++)k.add(box(.2+k.r()*.1,.05,.012,.004),F.tape,-.45+i*.28,.9+k.r()*.2,-.47,-.15,0,rr(k.r,.8));
    k.add(donut(.17,.017,7,22),F.hide('#3b2219'),-.36,1.1,.36,-.5);k.add(cyl(.02,.02,.4,8),F.iron,-.36,1.02,.5,1.05);k.add(box(1.4,.16,.2,.05),F.hide(g>2?'#5a2f20':'#4b4038'),0,1.02,.62);
    for(const s of g===0?[1]:[-1,1]){bar(k,F.iron,[s*.86,1.08,.62],[s*1.04,1.18,.6],.02);k.add(box(.17,.11,.035,.02),g>2?F.chrome:F.iron,s*1.08,1.22,.6)}
    // bed
    k.add(box(1.62,.4,.05,.015),F.paint(panel(u,9,1,A_)),0,.86,-2.2);k.add(box(1.6,.04,1.4,.01),F.wood,0,.74,-1.5);for(let i=0;i<6;i++)k.add(box(.24,.02,1.38,.004),F.wood,-.66+i*.265,.765,-1.5);
    if(g<3){k.add(box(.44,.34,.4,.02),F.wood,.46,.94,-1.05,0,.2);for(const y of[.84,1.04])k.add(box(.46,.05,.42,.01),F.wood,.46,y,-1.05,0,.2);k.add(turn([[.16,0],[.4,.02],[.43,.09],[.43,.13],[.4,.2],[.16,.22]],22,false),F.rubber,-.2,.8,-1.75,.15);k.add(tube([[-.8,1.08,-1.1],[-.2,1.15,-1.5],[.4,1.16,-1.4],[.8,1.08,-1.8]],.013,5,20),F.rope);k.add(cyl(.17,.17,.5,14),F.paint('#3f6f86'),.5,1.02,-1.75);for(const y of[-.17,0,.17])k.add(donut(.172,.01,5,18),F.iron,.5,1.02+y,-1.75,1.571)}
    else{k.add(sheet(1.6,1.36,.04,(x,z)=>.05-.04*Math.pow(x/.8,2),8,4),F.paint(g>3?A_:B_,.6),0,1.06,-1.5);if(g>3)k.add(sheet(.26,1.36,.01,()=>.05,3,3),F.paint(S_,.5),0,1.085,-1.5)}
    if(g>1)k.add(tube([[-.72,.78,-.95],[-.7,1.62,-.92],[-.55,1.82,-.9],[.55,1.82,-.9],[.7,1.62,-.92],[.72,.78,-.95]],.036,9,40),g>2?F.chrome:F.iron);
    if(g>3){for(const s of[-1,1])bar(k,F.iron,[s*.6,1.08,-2.05],[s*.62,1.42,-2.2],.04);k.add(sheet(1.7,.34,.03,(x,z)=>.03*z,6,3),F.paint(A_,.3),0,1.45,-2.22,.16);for(const s of[-1,1])k.add(box(.02,.16,.4,.01),F.paint(S_,.3),s*.86,1.45,-2.22)}
    // boost bottles
    const bot=u.cooling;const btl=(x,z,c)=>{k.go(x,1.24,z,1.571);k.add(turn([[.001,-.42],[.09,-.42],[.115,-.38],[.115,.3],[.06,.4],[.035,.42],[.001,.42]],16,false),c);k.add(cyl(.03,.03,.07,10),F.brass,0,.45,0);for(const y of[-.2,.15])k.add(donut(.12,.012,5,18),F.iron,0,y,0,1.571);k.out()};if(bot>0)btl(-.4,-1.35,bot>3?F.chrome:F.paint('#3f86a0',.6));if(bot>2)btl(.4,-1.35,bot>3?F.chrome:F.paint('#3f86a0',.6));if(bot===0)k.add(box(.26,.36,.16,.03),F.paint('#a8321c'),-.5,.96,-1.05);
    // exhaust: a hose and a tin can, side pipes, then stacks
    if(u.engine<2)k.add(tube([[.4,.45,.9],[.7,.42,.3],[.72,.4,-.5],[.97,.42,-.7]],.045,8,20),F.iron);else for(const s of[-1,1]){for(let i=0;i<4;i++)k.add(tube([[s*.8,.42,.56-i*.13],[s*.97,.44,.53-i*.13],[s*1.03,.56,.46-i*.13]],.03,7,10),u.engine>2?F.chrome:F.iron);k.add(cyl(.07,.07,1.2,14),u.engine>2?F.chrome:F.iron,s*1.03,.56,-.02,1.571);k.add(cyl(.085,.07,.12,14),F.dark,s*1.03,.56,-.66,1.571)}
    // aerial with a rag on it
    k.add(cyl(.007,.011,1.3,5),F.steel,-.78,1.7,-2,.12);k.add(sheet(.24,.3,.004,(x,z)=>.03*Math.sin(z*18),4,8),F.cloth(S_),-.78,2.2,-2.24,0,0,1.571);
    // guns
    for(const x of[-.66,.66]){k.go(x,Y+.1,1.62);gunParts(k,u.guns);k.out()}
    for(const s of[-1,1]){k.add(box(.05,.12,.04,.01),F.glow('#d8321c',.35),s*.76,.86,-2.235);}
    k.add(box(.44,.14,.012,.01),F.paint('#d9c9a4',.6),.1,.62,-2.25,0,0,g===0?.14:0);
    if(g===0)bar(k,F.iron,[-.82,1.04,.7],[-.82,1.05,-.78],.045);// a sill for the window over the missing door
    k.out();return k.done()}
  // ---- windows: smoked glass with the sky painted on it. Dusty and cracked on a heap, dark and clean once she is done ----
  const GLASS={};
  function glassMat(g){const k=g<1?0:g<3?1:2;if(GLASS[k])return GLASS[k];
    const c=document.createElement('canvas');c.width=1024;c.height=256;const q=c.getContext('2d'),r=seeded(21+k),W=512,H=256;
    for(const side of[0,1]){q.save();q.beginPath();q.rect(side*W,0,W,H);q.clip();q.translate(side*W,0);
    const b=q.createLinearGradient(0,0,0,H);[['#8f8878','#4a443d','#6d5c48'],['#7f95a0','#2f3a40','#4d463d'],['#8fb0bd','#1d2b33','#20282c']][k].forEach((v,i)=>b.addColorStop(i/2,v));q.globalAlpha=[.74,.72,.78][k];q.fillStyle=b;q.fillRect(0,0,W,H);
    // broad slanting reflections
    q.globalAlpha=1;for(const[x,w,a]of[[90,70,.26],[185,18,.2],[370,42,.16]]){q.fillStyle='rgba(255,236,205,'+a*(k?1:.6)+')';q.beginPath();q.moveTo(x+70,0);q.lineTo(x+70+w,0);q.lineTo(x-50+w,H);q.lineTo(x-50,H);q.fill()}
    // dust: thick in the corners, with a wiped patch in the middle
    const dust=[.95,.5,.14][k];for(let i=0;i<900;i++){const x=r()*W,y=r()*H,e=Math.min(1,Math.pow(Math.hypot((x-W/2)/(W*.5),(y-H*.42)/(H*.62)),3));q.fillStyle='rgba(190,140,92,'+dust*e*.13+')';q.beginPath();q.arc(x,y,5+r()*17,0,7);q.fill()}
    if(k===0&&!side){q.lineCap='round';const ox=165,oy=105;for(let i=0;i<11;i++){let a=i/11*6.283+r()*.4,x=ox,y=oy;q.strokeStyle='rgba(245,235,215,.75)';q.lineWidth=2.2;q.beginPath();q.moveTo(x,y);for(let j=0;j<5;j++){a+=(r()-.5)*.5;const l=12+r()*26;x+=Math.cos(a)*l;y+=Math.sin(a)*l;q.lineTo(x,y)}q.stroke()}
      for(const R of[16,34]){q.lineWidth=1.4;q.beginPath();for(let i=0;i<=11;i++){const a=i/11*6.283,d=R*(.8+r()*.4);q.lineTo(ox+Math.cos(a)*d,oy+Math.sin(a)*d)}q.stroke()}
      q.save();q.translate(330,120);q.rotate(.5);q.fillStyle='rgba(176,172,160,.96)';q.fillRect(-95,-9,190,18);q.restore()}
    // rubber seal
    q.strokeStyle='rgba(24,18,16,.95)';q.lineWidth=12;q.strokeRect(3,3,W-6,H-6);q.restore()}
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
    return GLASS[k]=track(new T.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,side:T.DoubleSide,roughness:[.5,.22,.08][k],metalness:.35}))}
  const glassGeo=(()=>{let g=null;return()=>{if(g)return g;const P=[],V=[],I=[],pane=(a,b,c,d,bow,half=1)=>{// corners: top left, top right, bottom right, bottom left
      const A=[a,b,c,d].map(v=>new T.Vector3(...v)),n=A[1].clone().sub(A[0]).cross(A[3].clone().sub(A[0])).normalize(),o=P.length/3,N=8;
      for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const u=i/N,v=j/N,p=A[0].clone().lerp(A[1],u).lerp(A[3].clone().lerp(A[2],u),v).addScaledVector(n,bow*(1-(2*u-1)**2)*(1-(2*v-1)**4));P.push(p.x,p.y,p.z);V.push((u+half)*.5,1-v);if(i<N&&j<N){const q=o+j*(N+1)+i;I.push(q,q+N+1,q+1,q+1,q+N+1,q+N+2)}}};
    pane([-.66,1.645,.28],[.66,1.645,.28],[.78,1.05,.71],[-.78,1.05,.71],-.05,0);pane([.66,1.63,-.63],[-.66,1.63,-.63],[-.78,1.08,-.8],[.78,1.08,-.8],-.02);
    pane([.685,1.645,.27],[.685,1.63,-.61],[.81,1.07,-.79],[.81,1.06,.7],-.02);pane([-.685,1.63,-.61],[-.685,1.645,.27],[-.81,1.06,.7],[-.81,1.07,-.79],-.02);
    g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(V,2));g.setIndex(I);g.computeVertexNormals();return g}})();
  let panes=null;
  // put her together again after anything changes
  function dress(hero,u){hero.geometry.dispose();hero.geometry=heroGeo(u);if(!panes){panes=new T.Mesh(glassGeo(),glassMat(grade(u)));panes.renderOrder=3;hero.add(panes)}panes.material=glassMat(grade(u));panes.position.y=lift(u)}
  function gunParts(k,l){if(apart)return;const r=.024+l*.002,o=l>2?[-.042,.042]:[0],m=l>3?F.steel:l>1?F.dark:F.iron;
    k.add(box(.13,.1,.42,.02),l>3?F.paint(paintJob()[1],.3):F.iron,0,0,0);k.add(box(.12,.014,.26,.005),l?F.steel:F.wood,0,.055,-.02);k.add(cyl(.045,.06,.12,10),F.dark,0,-.1,.05);for(const z of[-.15,.12])for(const s of[-1,1])bolt(k,s*.066,.01,z,.01,0,1.571);
    for(const x of o){k.add(cyl(r,r,.86,10),m,x,.01,.58,1.571);k.add(turn([[r*1.05,-.07],[r*1.7,-.06],[r*1.7,.07],[r*1.05,.075]],10),F.dark,x,.01,.95,1.571);k.add(cyl(r*1.55,r*1.55,.32,10),F.dark,x,.01,.36,1.571);if(l>1)for(let i=0;i<5;i++)k.add(donut(r*1.6,.004,4,10),F.steel,x,.01,.24+i*.06)}
    if(l===0){for(const z of[-.08,.05])k.add(box(.14,.112,.03,.01),F.tape,0,0,z);k.add(tube([[-.08,.04,-.2],[-.12,.08,-.1],[-.1,.0,.12]],.008,5,10),F.paint('#b8321c',0))}
    if(l>0){k.add(box(.08,.09,.18,.02),F.paint('#7d7a3a',.7),.11,-.02,-.05);for(let i=0;i<5;i++)k.add(cyl(.011,.011,.09,7),F.brass,.1-i*.004,.05-i*.012,.08+i*.024,0,0,1.571)}
    if(l>4)k.add(box(.026,.022,.07,.006),F.glow('#e0321c',.3),0,.07,.12)}
  const gunGeo=l=>{const k=Kit(1.4,7);gunParts(k,l);return k.done()};
  const hoodGeo=u=>{US.uRust.value=wear(u);const k=Kit(.95,31);bonnet(k,u,true);return k.done()};
  return{BODY,material,track,env,US,Kit,F,box,slab,cyl,ball,donut,cone,turn,weld,tube,spring,plate,sheet,bar,bolt,grade,sum,wear,heroGeo,dress,lift,tyreR,archR,knob,hoodGeo,gunGeo,JUNK,wheel,split,deck:u=>1.06+lift(u),gunParts,engineBlock,panel,glassMat};
})();
