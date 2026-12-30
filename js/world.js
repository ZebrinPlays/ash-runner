// World: terrain, roads, props, landmarks, sky. Units are metres. Forward for heading h is (sin h, cos h).
const T=THREE,S=384,HALF=1536,CELL=6,GN=512;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
function seeded(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const R=seeded(90909);

// ---- places ----
const PLACES=[
  {id:'harbor',name:'The Dry Harbor',x:576,z:576,r:150},
  {id:'bones',name:'Bone Flats',x:-576,z:576,r:140},
  {id:'plane',name:'Flight 909',x:-960,z:-192,r:130},
  {id:'refinery',name:'Kestrel Refinery',x:576,z:-576,r:150},
  {id:'turbines',name:'The Still Turbines',x:192,z:960,r:170},
  {id:'signal',name:'Signal Hill',x:-576,z:-576,r:120},
  {id:'town',name:'Skyline Ruins',x:0,z:768,r:215},
  {id:'town',name:'Old Meridian',x:-1100,z:384,r:190},
  {id:'town',name:'Eastgate',x:1130,z:0,r:200},
  {id:'town',name:'Low Mercy',x:-384,z:-1080,r:190},
];
const HAVEN={x:-6,z:-14,r:22};

// ---- roads and ground ----
const roadV=(k,z)=>k*S+50*Math.sin(z*.005+k*2.1)+18*Math.sin(z*.013+k);
const roadH=(k,x)=>k*S+50*Math.sin(x*.005+k*1.7)+18*Math.sin(x*.013+k*1.3);
function roadDist(x,z){
  const i=clamp(Math.round(x/S),-3,3),j=clamp(Math.round(z/S),-3,3);
  const di=.25*Math.cos(z*.005+i*2.1)+.234*Math.cos(z*.013+i),dj=.25*Math.cos(x*.005+j*1.7)+.234*Math.cos(x*.013+j*1.3);
  return Math.min(Math.abs(x-roadV(i,z))/Math.sqrt(1+di*di),Math.abs(z-roadH(j,x))/Math.sqrt(1+dj*dj));
}
function rawHeight(x,z){
  let h=11*Math.sin(x*.0043+1)*Math.cos(z*.0037)+6*Math.sin(x*.009+z*.007);
  let m=smooth(9,55,roadDist(x,z));
  for(const p of PLACES)m*=.12+.88*smooth(p.r*.6,p.r*1.15,Math.hypot(x-p.x,z-p.z));
  m*=smooth(70,140,Math.hypot(x+15,z+45));
  h+=m*(3.4*Math.sin(x*.035+1.8*Math.sin(z*.014))+2.5*Math.sin(z*.041+1.2*Math.sin(x*.019))+.7*Math.sin(x*.11)*Math.sin(z*.09));
  const d=Math.max(Math.abs(x),Math.abs(z))+12*Math.sin(x*.02+z*.017);
  return h+smooth(1340,1536,d)*(120+45*Math.sin(x*.013)*Math.cos(z*.011)+20*Math.sin((x+z)*.05));
}
const HG=new Float32Array((GN+1)*(GN+1));
for(let j=0;j<=GN;j++)for(let i=0;i<=GN;i++)HG[j*(GN+1)+i]=rawHeight(i*CELL-HALF,j*CELL-HALF);
function terrain(x,z){
  const u=clamp((x+HALF)/CELL,0,GN-.001),v=clamp((z+HALF)/CELL,0,GN-.001),i=u|0,j=v|0,fx=u-i,fz=v-j,o=j*(GN+1)+i;
  const a=HG[o],b=HG[o+1],c=HG[o+GN+1],d=HG[o+GN+2];
  return fx+fz<1?a+(b-a)*fx+(c-a)*fz:d+(c-d)*(1-fx)+(b-d)*(1-fz);
}

// ---- materials: every surface shares one fog that warms toward the sun ----
const U={uSun:{value:new T.Vector3(0,.2,1)},uFogA:{value:new T.Color()},uFogB:{value:new T.Color()},uDens:{value:.0021},uTime:{value:0},uFlash:{value:0},uWet:{value:0}};
const FOGFN=`uniform vec3 uSun,uFogA,uFogB;uniform float uDens,uFlash;
vec3 fogTint(vec3 d){float s=max(dot(d,uSun),0.);return mix(uFogA,uFogB,s*s*s*.85+.15*s)*(1.+uFlash);}`;
function patch(m,extra){
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRel;').replace('#include <project_vertex>','#include <project_vertex>\nvRel=transpose(mat3(viewMatrix))*mvPosition.xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vRel;\n'+FOGFN+(extra?extra.head:'')).replace('#include <color_fragment>','#include <color_fragment>\n'+(extra?extra.color:''))
      .replace('#include <opaque_fragment>',(extra?extra.wet:'')+'#include <opaque_fragment>')
      .replace('#include <opaque_fragment>','#include <opaque_fragment>\n{float fd=length(vRel);float ff=1.-exp(-pow(fd*uDens,1.5));gl_FragColor.rgb=mix(gl_FragColor.rgb,fogTint(vRel/fd),ff);}');
  };
  m.customProgramCacheKey=()=>extra?'ground':'std';
  return m;
}
const MAT=patch(new T.MeshLambertMaterial({vertexColors:true}));
const GLOW=new T.MeshBasicMaterial({vertexColors:true});
const GROUND=patch(new T.MeshLambertMaterial({color:0xffffff}),{head:`
uniform float uTime,uWet;
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
`,color:`
float wetK=0.;
{ vec3 w=vRel+cameraPosition;vec2 p=w.xz;float dist=length(vRel);
  float n1=vn(p*.018),n2=vn(p*.13),n3=vn(p*1.7);float near=1.-smoothstep(20.,90.,dist);
  vec3 sand=mix(vec3(.075,.085,.04),vec3(.17,.145,.075),n1*.55+n2*.45);sand=mix(sand,vec3(.06,.105,.035),smoothstep(.5,.72,vn(p*.06+31.))*.8);
  sand=mix(sand,vec3(.09,.062,.04),smoothstep(.55,.8,vn(p*.02+9.))*.6);
  sand*=1.+near*(.5*(n3-.5)+.3*(vn(p*5.3)-.5));
  sand*=1.-near*.35*step(.93,vn(p*4.3));
  sand=mix(sand,vec3(.07,.085,.07),smoothstep(24.,70.,w.y)*.8);
  float i=clamp(floor(p.x/384.+.5),-3.,3.),j=clamp(floor(p.y/384.+.5),-3.,3.);
  float ox=p.x-(i*384.+50.*sin(p.y*.005+i*2.1)+18.*sin(p.y*.013+i));
  float oz=p.y-(j*384.+50.*sin(p.x*.005+j*1.7)+18.*sin(p.x*.013+j*1.3));
  float si=.25*cos(p.y*.005+i*2.1)+.234*cos(p.y*.013+i),sj=.25*cos(p.x*.005+j*1.7)+.234*cos(p.x*.013+j*1.3);
  ox/=sqrt(1.+si*si);oz/=sqrt(1.+sj*sj);
  float rd=min(abs(ox),abs(oz));
  float edge=6.6+(n2-.5)*2.2+(vn(p*.6)-.5)*1.2;
  float road=1.-smoothstep(edge-.35,edge+.35,rd);
  float drift=smoothstep(.62,.78,vn(p*.045+40.));
  vec3 asp=vec3(.092,.094,.096)*(.8+.35*n3*near+.3*n2);
  float crack=(1.-smoothstep(.0,.02,abs(vn(p*.8+vn(p*2.3)*.6)-.5)))*near*step(.45,vn(p*.11+3.));asp*=1.-.5*crack;
  bool vert=abs(ox)<abs(oz);float al=vert?p.y:p.x,off=vert?ox:oz,other=vert?abs(oz):abs(ox);
  float mk=(1.-smoothstep(.13,.2,abs(off)))*step(fract(al/9.),.45)*step(9.,other);
  mk+=(1.-smoothstep(.1,.16,abs(abs(off)-5.4)))*step(9.,other);
  asp=mix(asp,vec3(.62,.56,.40),mk*(.35+.5*vn(p*.9))*step(.3,vn(p*.35)));
  asp=mix(asp,sand*.9,drift*.85);
  float rut=(1.-smoothstep(.1,.5,abs(abs(off)-9.2)))*.25*near;sand*=1.-rut;
  diffuseColor.rgb=mix(sand*(1.-.25*(1.-smoothstep(edge,edge+3.,rd))),asp,road);
  if(uWet>.01){ // soaked ground darkens; puddles and the road pick up the sky
    vec3 vd=vRel/dist;float pud=smoothstep(.56,.66,vn(p*.11+17.))*(1.-smoothstep(120.,220.,dist));float gl=pow(1.-min(1.,abs(vd.y)*1.6),3.);
    diffuseColor.rgb*=1.-uWet*(.34+.3*max(pud,road*.6));wetK=uWet*max(pud*.85,road*.45)*(.18+.82*gl);
    wetK*=.8+.4*vn(p*.9+uTime*.7)*near+.2*(1.-near);}
}`,wet:`{vec3 rd2=reflect(vRel/length(vRel),vec3(0.,1.,0.));outgoingLight=mix(outgoingLight,fogTint(rd2)*1.05,clamp(wetK,0.,.8));}
`});

// ---- geometry kit ----
const _c=new T.Color(),_m=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(),_v=new T.Vector3(),_s=new T.Vector3();
// part: [geometry, color, x,y,z, rx,ry,rz]
function build(parts,jitter=.1){
  const pos=[],col=[];
  for(const[g0,c,x=0,y=0,z=0,rx=0,ry=0,rz=0]of parts){
    const g=g0.index?g0.toNonIndexed():g0.clone();
    g.applyMatrix4(_m.compose(_v.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),_s.set(1,1,1)));
    const a=g.attributes.position.array;_c.set(c).multiplyScalar(1+(R()-.5)*jitter*2);
    for(let i=0;i<a.length;i+=9){const f=1+(R()-.5)*jitter;for(let k=0;k<9;k++)pos.push(a[i+k]);for(let k=0;k<3;k++)col.push(_c.r*f,_c.g*f,_c.b*f)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();g.computeBoundingSphere();return g;
}
const B=(w,h,d)=>new T.BoxGeometry(w,h,d),C=(a,b,h,n=8,open=false)=>new T.CylinderGeometry(a,b,h,n,1,open);
function rockGeo(){const g=new T.IcosahedronGeometry(1,1),a=g.attributes.position;const k=R()*9;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),f=.78+.3*Math.sin(x*3+k)*Math.cos(z*2.6+k)+.14*Math.sin(y*5+k);a.setXYZ(i,x*f,y*f*.8,z*f)}return build([[g,'#4b5148',0,.3]],.14)}
function wreckGeo(c){return build([[B(1.8,.6,4.2),c,0,.55],[B(1.6,.55,1.9),'#231a18',0,1.1,-.2],[B(1.7,.12,2),c,0,1.42,-.2,0,.05,.06],[B(1.7,.1,1.2),c,.1,1.15,1.6,-.6],[C(.36,.36,.3,8),'#1a1413',-.9,.36,1.3,0,0,1.57],[C(.36,.36,.3,8),'#1a1413',.9,.36,-1.3,0,0,1.57]])}
function towerGeo(w,d,fl,seed){
  const r=seeded(seed),p=[],c='#5d4a41',dark='#241a18',fh=3.6;let ww=w,dd=d;
  for(let f=0;f<fl;f++){
    const y=f*fh,broken=f>fl-3;
    p.push([B(ww,.5,dd),c,0,y+fh,0,broken?(r()-.5)*.12:0,0,broken?(r()-.5)*.12:0]);
    p.push([B(ww*.72,fh,dd*.72),dark,0,y+fh/2]);
    for(const sx of[-1,1])for(const sz of[-1,1])if(!broken||r()>.35)p.push([B(1,fh,1),c,sx*(ww/2-.6),y+fh/2,sz*(dd/2-.6)]);
    for(let s=0;s<4;s++)if(r()>(broken?.7:.38)){const on=s<2,len=(on?ww:dd)*(.3+r()*.55),o=(r()-.5)*((on?ww:dd)-len)*.8,ht=fh*(.35+r()*.5);
      p.push([on?B(len,ht,.35):B(.35,ht,len),r()>.5?'#6d5548':'#4c3a33',on?o:(s==2?1:-1)*(ww/2-.2),y+ht/2+.2,on?(s?1:-1)*(dd/2-.2):o])}
    if(f==fl-3){ww*=.8;dd*=.85}
  }
  for(let i=0;i<5;i++)p.push([B(.12,3+r()*3,.12),'#1c1412',(r()-.5)*ww*.8,fl*fh+1.5,(r()-.5)*dd*.8,(r()-.5)*.6,0,(r()-.5)*.6]);
  for(let i=0;i<7;i++){const a=r()*6.28;p.push([B(1+r()*3,.8+r(),1+r()*2),'#4a3830',Math.cos(a)*w*.62,.4,Math.sin(a)*d*.62,r()*.6,r()*3,r()*.6])}
  return build(p);
}
function pineGeo(h,r,n,col){// a conifer: trunk and drooping skirts, darker toward the bottom
  const p=[[C(h*.012,h*.026,h,5,true),'#2c211b',0,h/2]];for(let i=0;i<n;i++){const k=i/n,y=h*(.24+k*.7),rr=r*(1-k*.82),hh=h*.3*(1-k*.35);_c.set(col).multiplyScalar(.7+k*.6);p.push([new T.ConeGeometry(rr,hh,7,1,true),'#'+_c.getHexString(),(R()-.5)*.25,y+hh*.25,(R()-.5)*.25,(R()-.5)*.1,R()*3,(R()-.5)*.1])}
  return build(p,.16);
}
const G3={
  rockA:rockGeo(),rockB:rockGeo(),
  tree:build([[C(.12,.3,4.2,5),'#2b1d18',0,2.1,0,.08],[C(.04,.13,2.4,4),'#2b1d18',.75,3.6,0,0,0,-.9],[C(.04,.12,2.1,4),'#2b1d18',-.6,4,.3,.3,0,.8],[C(.03,.1,1.7,4),'#2b1d18',.1,4.7,-.5,-.6],[C(.03,.07,1.2,4),'#2b1d18',1.5,4.6,.1,0,0,-.2]]),
  pineA:pineGeo(14,2.9,6,'#26402f'),pineB:pineGeo(10,2.5,5,'#2e4a30'),pineC:pineGeo(4.2,1.35,4,'#3c5c36'),
  bush:build([0,1,2,3,4,5].map(i=>[C(0,.17,1.15,3),i%2?'#4c6a35':'#5f7b3c',Math.cos(i)*.38,.38,Math.sin(i)*.38,Math.sin(i)*1.0,0,-Math.cos(i)*1.0])),
  wreckA:wreckGeo('#6e3320'),wreckB:wreckGeo('#4b5250'),
  barrel:build([[C(.42,.42,1.15,10),'#a8321c',0,.58],[C(.44,.44,.08,10),'#e0a53a',0,.75],[C(.44,.44,.08,10),'#6b1f12',0,.3]]),
  crate:build([[B(1.1,1.1,1.1),'#80603a',0,.55],[B(1.16,.14,1.16),'#4d3820',0,.12],[B(1.16,.14,1.16),'#4d3820',0,1]]),
  sign:build([[C(.06,.06,2.6,5),'#3a3230',0,1.3],[B(1.5,.9,.06),'#b8862e',0,2.5,.05,0,0,.09],[B(1.3,.1,.07),'#2b1a10',0,2.6,.06,0,0,.09],[B(.9,.1,.07),'#2b1a10',-.1,2.36,.06,0,0,.09]]),
  pole:build([[C(.14,.2,9,6),'#33241d',0,4.5],[B(2.8,.16,.16),'#33241d',0,8.2],[B(1.9,.13,.13),'#33241d',0,7.4]]),
  barrier:build([[B(3,.45,.7),'#8b7a6a',0,.22],[B(3,.6,.34),'#9b8a79',0,.7],[B(.5,.3,.36),'#b0431f',-.8,.75],[B(.5,.3,.36),'#b0431f',.6,.75]]),
  box:build([[B(2.6,2.7,7),'#8d4226',0,1.35],...[-3,-2,-1,0,1,2,3].map(i=>[B(2.72,2.4,.16),'#73341e',0,1.35,i])]),
  boxB:build([[B(2.6,2.7,7),'#3f5a5c',0,1.35],...[-3,-2,-1,0,1,2,3].map(i=>[B(2.72,2.4,.16),'#314849',0,1.35,i])]),
  board:build([[C(.2,.25,8,6),'#2c211d',-3,4],[C(.2,.25,8,6),'#2c211d',3,4],[B(10,4.4,.3),'#c8a06a',0,8.5],[B(10.3,.25,.5),'#2c211d',0,6.3],[B(10.3,.25,.5),'#2c211d',0,10.7],[B(4.4,2.2,.1),'#a33a1f',-2,8.8,.2],[B(3,.4,.1),'#33241d',2.6,9.3,.2],[B(3,.4,.1),'#33241d',2.6,8.5,.2],[B(2,.4,.1),'#33241d',2.1,7.7,.2]]),
  ramp:(()=>{const s=new T.Shape();s.moveTo(-7,-1);s.lineTo(5,2.5);s.lineTo(5,-1);const g=new T.ExtrudeGeometry(s,{depth:7,bevelEnabled:false});g.translate(0,0,-3.5);g.rotateY(-Math.PI/2);
    return build([[g,'#6b5546'],[B(.35,.1,12.4),'#d99a2b',-2.9,.78,-1,-.284],[B(.35,.1,12.4),'#d99a2b',2.9,.78,-1,-.284]])})(),
  towA:towerGeo(15,13,6,11),towB:towerGeo(18,15,9,22),towC:towerGeo(13,13,13,33),towD:towerGeo(20,12,4,44),
  hut:build([[B(7,3.2,6),'#6b4b3a',0,1.6],[B(7.8,.3,7),'#3b2a24',0,3.35,0,.06,0,.05],[B(1.4,2.2,.2),'#1c1311',-1,1.1,3],[B(1.6,1,.2),'#1c1311',2,1.9,3],[C(.7,.7,1.6,8),'#5b5a55',2.2,4.2,-1.5]]),
};

// ---- placement ----
const scene=new T.Scene();
const items={},solids=new Map(),smash=[],ramps=[],smashGrid=new Map(),rampGrid=new Map();
const hk=(x,z)=>Math.floor(x/16)*4096+Math.floor(z/16);
function addTo(map,o,r){for(let i=Math.floor((o.x-r)/16);i<=Math.floor((o.x+r)/16);i++)for(let j=Math.floor((o.z-r)/16);j<=Math.floor((o.z+r)/16);j++){const k=i*4096+j;map.has(k)?map.get(k).push(o):map.set(k,[o])}}
const circle=(x,z,r,h=3)=>addTo(solids,{x,z,r,low:h<1.2,top:terrain(x,z)+h},r+2);
const rect=(x,z,hx,hz,ry=0,h=8)=>addTo(solids,{x,z,hx,hz,co:Math.cos(ry),si:Math.sin(ry),top:terrain(x,z)+h},Math.hypot(hx,hz)+2);
function put(type,x,z,ry=0,sc=1,o={}){
  const y=(o.y??terrain(x,z))+(o.dy||0),m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(o.rx||0,ry,o.rz||0,'YXZ')),new T.Vector3(sc,sc*(o.sy||1),sc));
  const it={type,x,y,z,m,r:o.r||.8,alive:true};(items[type]||(items[type]=[])).push(it);
  if(o.smash){it.kind=o.smash;smash.push(it);addTo(smashGrid,it,2)}
  return it;
}
const free=(x,z,r)=>{for(const o of near(solids,x,z))if(Math.hypot(o.x-x,o.z-z)<(o.r||Math.hypot(o.hx,o.hz))+r)return false;return true};
const near=(map,x,z)=>map.get(hk(x,z))||[];
const inPlace=(x,z,k=1)=>PLACES.find(p=>Math.hypot(x-p.x,z-p.z)<p.r*k);
const special=[];// one-off landmark meshes
const landmark=(geo,x,z,ry=0,dy=0,mat=MAT)=>{const m=new T.Mesh(geo,mat);m.position.set(x,terrain(x,z)+dy,z);m.rotation.y=ry;m.castShadow=mat===MAT;m.receiveShadow=true;m.matrixAutoUpdate=false;m.updateMatrix();scene.add(m);special.push(m);return m};
const local=(x,z,ry,lx,lz)=>[x+lx*Math.cos(ry)+lz*Math.sin(ry),z-lx*Math.sin(ry)+lz*Math.cos(ry)];

(function haven(){
  const y=terrain(-6,-14),P=[];
  for(const sx of[-1,1]){P.push([B(2.2,9,2.2),'#5a4a3e',sx*8.5,4.5],[B(3,.4,3),'#3a2c26',sx*8.5,9],[C(.5,.5,1.2,8),'#d99a2b',sx*8.5,9.8]);rect(-6+sx*8.5,-14,1.2,1.2,0,9)}
  P.push([B(20,1.8,.8),'#7d2f1a',0,8.2],[B(20.4,.25,1),'#2c211d',0,9.2],[B(20.4,.25,1),'#2c211d',0,7.2]);
  landmark(build(P),-6,-14);
  // sign
  const cv=document.createElement('canvas');cv.width=512;cv.height=64;const q=cv.getContext('2d');const tx=new T.CanvasTexture(cv),ink=()=>{q.clearRect(0,0,512,64);q.fillStyle='#ffd9a0';q.font='400 58px "Saira Stencil One",Impact,sans-serif';q.textAlign='center';q.fillText('H A V E N',256,53);tx.needsUpdate=true};ink();if(document.fonts)document.fonts.load('58px "Saira Stencil One"').then(ink);const sg=new T.Mesh(new T.PlaneGeometry(14,1.75),new T.MeshBasicMaterial({map:tx,transparent:true}));sg.position.set(-6,y+8.2,-13.5);scene.add(sg);
  // container wall
  for(let i=0;i<7;i++)for(const s of[-1,1]){const x=-6+s*(13.4+i*7.1);put(i%2?'box':'boxB',x,-14,Math.PI/2);if(i%3)put(i%2?'boxB':'box',x,-14,Math.PI/2,1,{dy:2.7});rect(x,-14,3.6,1.4,0,5)}
  for(let i=0;i<10;i++)for(const s of[-1,1]){const x=-6+s*60,z=-20-i*7.1;put(i%3?'box':'boxB',x,z);if(i%2)put('boxB',x,z,0,1,{dy:2.7});rect(x,z,1.4,3.6,0,5)}
  for(let i=0;i<17;i++){const x=-62+i*7.1;if(Math.abs(x-roadV(0,-92))<12)continue;put(i%2?'box':'boxB',x,-92,Math.PI/2);rect(x,-92,3.6,1.4,0,5)}
  for(const[x,z,r]of[[-40,-40,.4],[-42,-62,1.4],[25,-38,-.5],[30,-60,2],[-22,-78,0],[14,-80,.2]]){put('hut',x,z,r);rect(x,z,3.6,3.2,r,4)}
  landmark(build([[C(.3,.5,16,6),'#3a2c26',0,8],[C(3.4,3.4,4,10),'#6b4a36',0,17],[C(.2,3.6,1.6,10),'#3a2c26',0,19.8]]),36,-80);circle(36,-80,2,16);
})();
(function landmarks(){
  const at=id=>PLACES.find(p=>p.id===id);let p=at('harbor');
  { // stranded cargo ship
    const s=new T.Shape();s.moveTo(-9,-3);s.lineTo(-11,12);s.lineTo(11,12);s.lineTo(9,-3);const hull=new T.ExtrudeGeometry(s,{depth:78,bevelEnabled:false});hull.translate(0,0,-46);
    const bow=new T.CylinderGeometry(11,8,15,3,1);
    landmark(build([[hull,'#6b2b1c'],[bow,'#6b2b1c',0,4.5,34],[B(22.4,1.2,80),'#33231f',0,12.4,-7],[B(16,12,12),'#a08a74',0,18,-36],[B(18,3,8),'#4a3a34',0,24,-34],[C(1.8,2,8,8),'#7d2f1a',0,28,-38],[B(1,16,1),'#33231f',0,20,8],[B(1,14,1),'#33231f',0,19,-10],...[[-5,20],[4,16],[-3,0],[5,-6],[-5,-18]].map(([x,z],i)=>[B(5,5,12),i%2?'#8d4226':'#3f5a5c',x,15.5,z,0,(i-2)*.05])]),p.x,p.z,.7,-1.5).rotation.z=.12;
    special.at(-1).rotation.order='YXZ';special.at(-1).updateMatrix();rect(p.x,p.z,11,46,.7,20);
    for(let i=0;i<16;i++){const a=i*.42+.3,d=62+(i%4)*13,x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d,r=R()*3;if(roadDist(x,z)<14)continue;put(i%2?'box':'boxB',x,z,r);rect(x,z,1.4,3.6,r,2.7)}
  }
  p=at('bones');{const P=[],bone='#cdb491';
    for(let i=0;i<11;i++){const s=1-Math.abs(i-4)*.09,z=i*8-40;for(const k of[-1,1]){P.push([C(.7*s,1*s,15*s,6),bone,k*10*s,6.5*s,z,0,0,k*.28],[C(.3*s,.7*s,11*s,6),bone,k*7.6*s,17.5*s,z,0,0,k*1.0]);const[x,zz]=local(p.x,p.z,.4,k*10.8*s,z);circle(x,zz,1.3,12)}P.push([B(3*s,2*s,5),bone,0,20.5*s,z])}
    P.push([new T.IcosahedronGeometry(9,1),bone,0,5,60],[C(2.5,5,20,6),bone,0,3,74,1.5],[new T.IcosahedronGeometry(2.4,1),'#1d1311',-6,8,66],[new T.IcosahedronGeometry(2.4,1),'#1d1311',6,8,66]);
    landmark(build(P,.07),p.x,p.z,.4);const[x,z]=local(p.x,p.z,.4,0,62);circle(x,z,9.5,14);const q=local(p.x,p.z,.4,0,76);circle(q[0],q[1],5,8)}
  p=at('plane');{const w='#a99a88';
    landmark(build([[C(3.2,3.2,32,12),w,0,3,8,1.57],[C(.8,3.2,9,12),w,0,3.4,28,1.6],[C(3.1,1.2,18,12),w,3,2.6,-24,1.57,0,.2],[C(3.25,3.25,1.4,12),'#8a3420',0,3,14,1.57],[B(30,.7,6),'#8f8272',-17,2.4,6,0,.35,.06],[B(17,.7,6),'#8f8272',14,1.5,-2,0,-.7,-.12],[B(.7,9,6),'#8a3420',4,8,-31,-.3],[C(1.5,1.5,5,9),'#50463f',-13,1.6,12,1.57],[C(1.5,1.5,5,9),'#50463f',24,1.2,18,1.57,.9],[B(4.6,.9,.3),'#1d1614',0,4.6,29.5]]),p.x,p.z,-.5);
    rect(p.x,p.z,3.4,30,-.5,6);const a=local(p.x,p.z,-.5,-17,6);rect(a[0],a[1],14,2.6,-.5+.35,3);const b=local(p.x,p.z,-.5,24,18);circle(b[0],b[1],2.4,3)}
  p=at('refinery');{const P=[];
    for(let i=0;i<6;i++){const x=(i%3-1)*34,z=(i>2?1:-1)*24,h=9+i%3*3;P.push([C(11,11,h,16),i%2?'#8a7866':'#7a4a34',x,h/2,z],[C(11.2,11.2,.6,16),'#33251f',x,h*.7,z],[C(1,11,1.5,16),'#5b4a40',x,h+.7,z]);circle(p.x+x,p.z+z,11.3,h)}
    for(const[x,z,h]of[[-60,0,38],[-66,12,30],[58,-4,44]]){P.push([C(1.3,2,h,8),'#5b4a40',x,h/2,z],[C(1.7,1.7,1,8),'#a8321c',x,h-2,z]);circle(p.x+x,p.z+z,2.3,h)}
    for(const z of[-6,6])P.push([C(.6,.6,110,6),'#7d5a3a',0,6,z,0,0,1.57]);for(let x=-50;x<=50;x+=20)P.push([B(.6,6,13),'#33251f',x,3]);
    landmark(build(P),p.x,p.z);for(let x=-50;x<=50;x+=20)rect(p.x+x,p.z,.6,6.5,0,6)}
  p=at('turbines');for(let i=0;i<7;i++){const x=p.x-120+i*40+(R()-.5)*12,z=p.z+(i%2?-46:46)+(R()-.5)*20,f=i==3||i==6;if(roadDist(x,z)<16)continue;const Q=[[C(.8,1.7,46,8),'#b8a893',0,f?1.4:23,f?22:0,f?1.5:0]];if(!f){Q.push([B(2.4,2.4,6),'#a08f7c',0,46.5,1]);for(let k=0;k<3;k++)if(!(i==1&&k==2)){const a=k*2.094+i;Q.push([B(1.6,22,.4),'#c9baa4',Math.sin(a)*11,46.5+Math.cos(a)*11,4.4,0,0,-a])}circle(x,z,2,40)}else rect(x,z+22,1.7,23,0,2.4);landmark(build(Q),x,z)}
  p=at('signal');{const P=[];for(const sx of[-1,1])for(const sz of[-1,1])P.push([C(.35,.6,64,5),'#8a3420',sx*4.2,31,sz*4.2,-sz*.11,0,sx*.11]);for(let i=0;i<9;i++){const w=14-i*1.4;P.push([B(w,.3,.3),'#b8a893',0,i*6.6+3,w/2],[B(w,.3,.3),'#b8a893',0,i*6.6+3,-w/2],[B(.3,.3,w),'#b8a893',w/2,i*6.6+3,0],[B(.3,.3,w),'#b8a893',-w/2,i*6.6+3,0])}P.push([C(4,.6,2.4,12),'#a99a88',3,44,2,1.2],[C(3,.5,2,12),'#a99a88',-3,34,-1,-1.2],[C(.15,.3,14,5),'#8a3420',0,68]);
    landmark(build(P),p.x,p.z);for(const sx of[-1,1])for(const sz of[-1,1])circle(p.x+sx*7.6,p.z+sz*7.6,.9,30);put('hut',p.x+28,p.z+10,.3);rect(p.x+28,p.z+10,3.6,3.2,.3,4);
    const l=landmark(build([[new T.IcosahedronGeometry(1.1,1),'#ff3018',0,75.5]],0),p.x,p.z,0,0,GLOW);l.name='beacon'}
  // ruined towns
  for(const t of PLACES)if(t.id==='town')for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
    const x=t.x+i*36+(R()-.5)*9,z=t.z+j*36+(R()-.5)*9,d=Math.hypot(x-t.x,z-t.z);if(d>t.r||roadDist(x,z)<21||R()<.16)continue;
    const c=1-d/t.r,k=R()+c*.7,type=k>1.25?'towC':k>.85?'towB':k>.45?'towA':'towD',ry=(R()*4|0)*Math.PI/2+(R()-.5)*.12,q={towA:[15,13,6],towB:[18,15,9],towC:[13,13,13],towD:[20,12,4]}[type];
    put(type,x,z,ry,1,{dy:-.4,rx:(R()-.5)*.04,rz:(R()-.5)*.05});rect(x,z,q[0]/2,q[1]/2,ry,q[2]*3.6)}
})();
(function scatter(){
  for(let i=-28;i<28;i++)for(let j=-28;j<28;j++){
    const x=(i+R())*48,z=(j+R())*48,rd=roadDist(x,z),pl=inPlace(x,z,1.05),k=R();
    if(Math.hypot(x+6,z+45)<100)continue;
    if(!pl&&rd>14&&k<.42){const s=k<.05?4+R()*5:.8+R()*2,n=1+(R()*3|0);for(let q=0;q<n;q++){const a=q?s*(1+R()):0,b=R()*6.28,xx=x+Math.cos(b)*a,zz=z+Math.sin(b)*a,ss=q?s*.5:s;if(roadDist(xx,zz)<9+ss)continue;put(R()>.5?'rockA':'rockB',xx,zz,R()*6,ss,{dy:-.15*ss});if(ss>.75)circle(xx,zz,ss*.88,ss)}}
    else if(!pl&&rd>12&&k<.6){for(let q=0;q<2;q++){const xx=x+(R()-.5)*20,zz=z+(R()-.5)*20;if(roadDist(xx,zz)>10&&free(xx,zz,2))put('tree',xx,zz,R()*6,.8+R()*.7,{smash:'tree',r:.5})}}
    if(R()<.7)for(let q=0;q<3;q++){const xx=x+(R()-.5)*44,zz=z+(R()-.5)*44;if(roadDist(xx,zz)>8.5)put('bush',xx,zz,R()*6,.7+R()*.9)}
    if((pl||rd<26)&&rd>3&&R()<.34){const type=R()>.5?'wreckA':'wreckB',ry=R()*6;if(free(x,z,3)&&rd>4)put(type,x,z,ry,1,{smash:'wreck',r:1.5})}
    if((pl||rd<30)&&R()<.38){const n=2+(R()*4|0),t=R()<.5?'barrel':'crate',x2=x+12,z2=z+7;for(let q=0;q<n;q++){const xx=x2+(q%2)*1.5+R()*.3,zz=z2+(q>>1)*1.5;if(free(xx,zz,1.2))put(t,xx,zz,R()*6,1,{smash:t,r:.7})}}
  }
  // along the roads
  for(let k=-3;k<=3;k++)for(let v=0;v<2;v++)for(let t=-1290;t<1290;t+=46){
    const at=(t,o)=>{const c=v?roadV(k,t):roadH(k,t),d=((v?roadV(k,t+1):roadH(k,t+1))-c),l=Math.hypot(1,d);return v?[c+o/l,t-o*d/l,Math.atan2(d,1)]:[t-o*d/l,c+o/l,Math.atan2(1,d)]};
    const cross=Math.abs(t-Math.round(t/S)*S)<85;
    if(v&&!cross){const[x,z,a]=at(t,11);if(!(Math.hypot(x+6,z+45)<100)&&free(x,z,1)&&roadDist(x,z)>8)put('pole',x,z,a,1,{smash:'pole',r:.5,rz:(R()-.5)*.14})}
    const r=R();if(cross)continue;
    if(r<.1){const[x,z,a]=at(t+20,-9.5);if(free(x,z,1.5))put('sign',x,z,a+Math.PI,1,{smash:'sign',r:.6})}
    else if(r<.17){const[x,z,a]=at(t+10,(R()-.5)*7);if(free(x,z,4)&&!(Math.hypot(x,z)<120))for(let q=0;q<2;q++){const[x2,z2,a2]=at(t+10,-4+q*3.3);put('barrier',x2,z2,a2,1,{smash:'barrier',r:1.5})}}
    else if(r<.2){const[x,z,a]=at(t,-17);if(free(x,z,6)&&!inPlace(x,z)){put('board',x,z,a+Math.PI+.35);for(const s of[-3,3]){const l=local(x,z,a+Math.PI+.35,s,0);circle(l[0],l[1],.4,8)}}}
    else if(r<.245&&!inPlace(...at(t,0).slice(0,2),.8)&&Math.hypot(...at(t,0).slice(0,2))>200){const f=R()>.5?Math.PI:0,[x,z,a]=at(t,f?3:-3),ry=a+f,y=terrain(x,z);put('ramp',x,z,ry,1,{y});const o={x,z,co:Math.cos(ry),si:Math.sin(ry),y};ramps.push(o);addTo(rampGrid,o,9)}
  }
})();
(function forest(){// thick along the roads, opening into glades; big trunks are solid, saplings snap
  const r=seeded(4141),lim=1330;for(let i=-lim;i<lim;i+=15)for(let j=-lim;j<lim;j+=15){
    const x=i+r()*15,z=j+r()*15,k=r(),q=r(),rd=roadDist(x,z);if(rd<10.5||Math.hypot(x+6,z+45)<96)continue;
    const n=Math.sin(x*.011+2)*Math.sin(z*.013)+.4*Math.sin(x*.031+z*.027),edge=rd<30?.25:0,pl=inPlace(x,z,1);let dens=clamp(.62+n*.55+edge,.08,.9);if(pl)dens*=Math.hypot(x-pl.x,z-pl.z)<pl.r*.75?.1:.35;
    if(k>dens||!free(x,z,2.4)||rampAt(x,z))continue;
    if(q<.6){const s=.8+r()*.65;put(q<.33?'pineA':'pineB',x,z,r()*6,s,{dy:-.3,rx:(r()-.5)*.07,rz:(r()-.5)*.07});circle(x,z,.42*s,14)}
    else put('pineC',x,z,r()*6,.6+r()*.7,{smash:'tree',r:.6});
  }
})();
function rampAt(x,z){const l=rampGrid.get(hk(x,z));if(!l)return null;for(const o of l){const dx=x-o.x,dz=z-o.z,lx=dx*o.co-dz*o.si,lz=dx*o.si+dz*o.co;if(Math.abs(lx)<3.5&&lz>-7&&lz<5)return{h:o.y-1+(lz+7)*3.5/12,o}}return null}

// ---- meshes ----
// small clutter is only drawn near the car: metres at which each kind stops mattering on screen
const REACH={pineA:330,pineB:330,pineC:210,bush:130,barrel:260,crate:260,barrier:360,sign:360,wreckA:400,wreckB:400,tree:460,pole:460,ramp:460,rockS:260},culled=[];
function cull(x,z,scale){for(const m of culled)m.visible=Math.hypot(m.cx-x,m.cz-z)-m.cr<m.reach*scale}
(function meshes(){
  const idx=[],W=33;for(let j=0;j<32;j++)for(let i=0;i<32;i++){const a=j*W+i,b=a+1,c=a+W,d=c+1;idx.push(a,c,b,b,c,d)}
  const at=(i,j)=>HG[clamp(j,0,GN)*(GN+1)+clamp(i,0,GN)];
  for(let cj=0;cj<16;cj++)for(let ci=0;ci<16;ci++){
    const p=new Float32Array(W*W*3),n=new Float32Array(W*W*3);let o=0;
    for(let j=0;j<W;j++)for(let i=0;i<W;i++){const gi=ci*32+i,gj=cj*32+j;p[o]=gi*CELL-HALF;p[o+1]=at(gi,gj);p[o+2]=gj*CELL-HALF;_v.set(at(gi-1,gj)-at(gi+1,gj),2*CELL,at(gi,gj-1)-at(gi,gj+1)).normalize();n[o]=_v.x;n[o+1]=_v.y;n[o+2]=_v.z;o+=3}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,3));g.setIndex(idx);
    const m=new T.Mesh(g,GROUND);m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m);
  }
  for(const type in items){const reg={},rock=type.startsWith('rock');for(const it of items[type]){const small=rock&&it.m.getMaxScaleOnAxis()<3,far=REACH[type]||(small?REACH.rockS:0),q=far?128:384,k=(small?'s':'')+Math.floor(it.x/q)+','+Math.floor(it.z/q);(reg[k]||(reg[k]=[])).push(it)}
    for(const k in reg){const l=reg[k],m=new T.InstancedMesh(G3[type],MAT,l.length);l.forEach((it,i)=>{m.setMatrixAt(i,it.m);it.mesh=m;it.i=i});m.castShadow=type!=='bush'&&type!=='pineC';m.receiveShadow=true;m.matrixAutoUpdate=false;m.computeBoundingSphere();scene.add(m);const far=REACH[type]||(k[0]==='s'?REACH.rockS:0);if(far){m.reach=far;m.cx=m.boundingSphere.center.x;m.cz=m.boundingSphere.center.z;m.cr=m.boundingSphere.radius;culled.push(m)}}}
})();
const ZERO=new T.Matrix4().makeScale(0,0,0);
function breakItem(it){it.alive=false;it.mesh.setMatrixAt(it.i,ZERO);it.mesh.instanceMatrix.needsUpdate=true}
function restoreItems(){for(const it of smash)if(!it.alive){it.alive=true;it.mesh.setMatrixAt(it.i,it.m);it.mesh.instanceMatrix.needsUpdate=true}}

// ---- sky, light, moods ----
const SKYU={uTop:{value:new T.Color()},uMid:{value:new T.Color()},uDisc:{value:new T.Color()},uStars:{value:0},uStorm:{value:0}};
const sky=new T.Mesh(new T.SphereGeometry(1000,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:{...U,...SKYU},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:FOGFN+`varying vec3 d;uniform vec3 uTop,uMid,uDisc;uniform float uTime,uStars,uStorm;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.5+n(p*2.1+3.)*.28+n(p*4.3+7.)*.15+n(p*9.1)*.07;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 hz=fogTint(v);
vec3 c=mix(hz,uMid,smoothstep(.0,.22,y));c=mix(c,uTop,smoothstep(.15,.7,y));
float s=max(dot(v,uSun),0.);c+=uDisc*(pow(s,900.)*3.+pow(s,60.)*.35+pow(s,8.)*.16);
float st=step(.9985,h(floor(v.xz/(v.y+.25)*190.)));c+=uStars*st*smoothstep(.1,.4,y);
vec2 q=v.xz/(y+.12);float cl=smoothstep(.45,.8,fb(q*vec2(.9,1.7)+uTime*.012))*smoothstep(.015,.14,y);
vec3 cc=mix(uTop*.7,hz*1.25+uDisc*pow(s,6.)*.5,.35+.5*fb(q*2.3+4.));c=mix(c,cc,cl*.75);
float az=atan(v.x,v.z);float m=.035+.05*n(vec2(az*4.+20.,1.))+.022*n(vec2(az*13.+50.,2.));if(v.y<m)c=mix(uTop*.55+hz*.18,hz,.55);
c=mix(c,hz,uStorm*.93);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);
const sun=new T.DirectionalLight(0xffffff,2),hemi=new T.HemisphereLight(0xffffff,0x553322,1);
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-75,right:75,top:75,bottom:-75,near:10,far:420});sun.shadow.bias=-.0015;sun.shadow.normalBias=.25;
scene.add(sun,sun.target,hemi);
const MOODS=[
  {name:'Grey morning',sun:[.45,.3,.85],top:'#5f7379',mid:'#93a2a0',a:'#687a79',b:'#b7beb0',disc:'#fff0d0',light:'#ffe6c4',li:2,sky:'#a9b9b8',ground:'#39422f',hi:1.5,dens:.0046,stars:0,lamp:.12},
  {name:'Amber evening',sun:[-.5,.16,.62],top:'#3c4258',mid:'#b98560',a:'#84695c',b:'#f0a45c',disc:'#ffc27a',light:'#ffb070',li:3.4,sky:'#b59c98',ground:'#4a3f2a',hi:1.75,dens:.0042,stars:.1,lamp:.3},
  {name:'Blue night',sun:[-.35,.4,.75],top:'#060b14',mid:'#101d2b',a:'#0d1822',b:'#263e50',disc:'#cfe4f2',light:'#8fb4d2',li:1.3,sky:'#5c7c98',ground:'#1e2826',hi:1.5,dens:.0052,stars:1,lamp:1},
  {name:'Green noon',sun:[.3,.62,.45],top:'#547873',mid:'#9db79f',a:'#6b8576',b:'#ccd6a8',disc:'#fff6d0',light:'#fff2cc',li:2.7,sky:'#b4c8b4',ground:'#46532f',hi:1.5,dens:.004,stars:0,lamp:0},
];
let mood=MOODS[0];
const _f=new T.Color();
function setMood(m,storm=0,rain=0,mist=0){
  const wet=rain;rain*=1-storm*.9;// when the forest breaks, red wins over grey
  mood=m;U.uSun.value.set(...m.sun).normalize();
  const dust=_c.set('#6a160e');U.uFogA.value.set(m.a).lerp(dust,storm*.92);U.uFogB.value.set(m.b).lerp(_f.set('#c23a1e'),storm*.95);U.uDens.value=m.dens*(1+storm*.7+wet*.25+mist*1.15);if(rain){const w=_c.set(m.lamp>.8?'#1b2530':'#5d5f63');U.uFogA.value.lerp(w,rain*.72);U.uFogB.value.lerp(w,rain*.6)}
  SKYU.uTop.value.set(m.top).lerp(_f.set('#1c0508'),storm*.9);SKYU.uMid.value.set(m.mid).lerp(_f.set('#8c1e14'),storm*.9);SKYU.uDisc.value.set(m.disc);SKYU.uStars.value=m.stars;SKYU.uStorm.value=Math.max(storm*.3,rain*.5);if(rain){_c.set(m.lamp>.8?'#0e151d':'#3a3b42');SKYU.uTop.value.lerp(_c,rain*.6);SKYU.uMid.value.lerp(_c,rain*.6);SKYU.uDisc.value.multiplyScalar(1-rain*.75)}
  sun.color.set(m.light).lerp(_f.set('#ff5a3a'),storm*.85);sun.intensity=m.li*(1-storm*.7)*(1-rain*.45);hemi.color.set(m.sky).lerp(_f.set('#a8463a'),storm*.8);hemi.groundColor.set(m.ground);hemi.intensity=m.hi*1.55*(1-storm*.25);if(rain){_c.set(m.lamp>.8?'#8fa6b8':'#c9c6c2');sun.color.lerp(_c,rain*.6);hemi.color.lerp(_c,rain*.5);hemi.intensity*=1+rain*.25}
}
