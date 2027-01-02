// The sense of speed. None of this changes how the car drives: a view that opens up as you go faster, a camera that hangs back when you
// floor it, grit that streaks past close to the lens, thin posts that flick by on the roadside, and a fine tremble from the road.
const Rush=(()=>{
  const on=()=>G.cabin&&OPT.rush>0;
  // fast: 0 at a crawl, 1 flat out. It starts early, so ordinary driving already feels quick. surge: how hard the car is pulling away (or braking)
  let fast=0,slow=0,surge=0,boom=0;
  function feel(dt){const v=p.speed,t=Math.pow(clamp((v-9)/40,0,1),1.15)*OPT.rush;fast+=(t-fast)*Math.min(1,4*dt);slow+=(v-slow)*Math.min(1,1.5*dt);if(Math.abs(v-slow)>40)slow=v;surge=clamp((v-slow)*.085,-.7,1.25)*OPT.rush;boom+=(p.b-boom)*Math.min(1,(p.b>boom?7:3)*dt)}
  // how much of the lens is left: less is wider
  const lens_=()=>(1-(OPT.rush?.2*fast+.19*boom:.13*clamp((p.speed-26)/26,0,1)+.22*p.b))*Rampage.lens();
  // the road coming up through the wheels: rougher off it, and nothing in the air
  let rough=0,seenR=0;function shake(){if((seenR-=1)<0){seenR=12;rough=roadDist(p.x,p.z)<7.5?1:1.9}return p.air>0||!OPT.rush?fast*.004:fast*fast*.0075*rough}
  // ---- grit: specks that stand still in the air while you rush past, drawn as long as the eye would smear them ----
  const N=90,X=new Float32Array(N*3),K=new Float32Array(N),pos=new Float32Array(N*12),col=new Float32Array(N*16),idx=[];for(let i=0;i<N;i++){const a=i*4;idx.push(a,a+1,a+2,a+2,a+1,a+3);X[i*3]=1e9}
  const geo=new T.BufferGeometry(),pa=new T.BufferAttribute(pos,3),ca=new T.BufferAttribute(col,4);pa.setUsage(T.DynamicDrawUsage);ca.setUsage(T.DynamicDrawUsage);geo.setAttribute('position',pa);geo.setAttribute('color',ca);geo.setIndex(idx);
  const grit=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,fog:false,toneMapped:false,side:T.DoubleSide}));grit.frustumCulled=false;grit.visible=false;grit.renderOrder=3;scene.add(grit);
  const _w=new T.Color(),c1=new T.Color(),c2=new T.Color();
  function streaks(){
    const v=Math.hypot(p.vx,p.vz),a=clamp((v-15)/26,0,1)*OPT.rush;grit.visible=on()&&a>.01&&!p.dead&&G.mode==='run';if(!grit.visible)return;
    const C=camera.position,fx=p.vx/v,fz=p.vz/v,far=46,len=v*(.045+.035*boom);c1.copy(U.uFogB.value).lerp(_w.set('#fff3da'),.55-.35*(G.dark||0));c2.copy(U.uFogA.value).multiplyScalar(.3);
    for(let i=0;i<N;i++){const q=i*3,low=i%3>0;let dx=X[q]-C.x,dz=X[q+2]-C.z,al=dx*fx+dz*fz,la=dx*fz-dz*fx;
      // passed, or left behind by a turn: it comes back further up the road
      if(al<-1||al>far+6||Math.abs(la)>24){const fresh=al>far+6||al<-60;al=fresh?2+Math.random()*far:far*(.75+Math.random()*.25);la=(Math.random()<.5?-1:1)*(low?2.2+Math.random()*12:2.6+Math.random()*9);
        const x=C.x+fx*al+fz*la,z=C.z+fz*al-fx*la,g=terrain(x,z);X[q]=x;X[q+2]=z;X[q+1]=g+(low?.06+Math.random()*.1:.5+Math.random()*4.5);K[i]=.6+Math.random()*.8}
      const near=clamp(al/5,0,1)*clamp((far-al)/16,0,1)*a*(low?.8:.6)*Math.min(1,K[i]),w=(low?.05:.018)*K[i],L=len*(low?.7:1)*K[i],o=i*12,x=X[q],y=X[q+1],z=X[q+2],wx=fz*w,wz=-fx*w,wy=low?0:w;
      pos[o]=x-wx;pos[o+1]=y-wy;pos[o+2]=z-wz;pos[o+3]=x+wx;pos[o+4]=y+wy;pos[o+5]=z+wz;pos[o+6]=x-wx+fx*L;pos[o+7]=y-wy;pos[o+8]=z-wz+fz*L;pos[o+9]=x+wx+fx*L;pos[o+10]=y+wy;pos[o+11]=z+wz+fz*L;
      const c=low&&i%2?c2:c1;for(let k=0;k<4;k++){const u=i*16+k*4;col[u]=c.r;col[u+1]=c.g;col[u+2]=c.b;col[u+3]=k<2?near:0}}
    pa.needsUpdate=ca.needsUpdate=true}
  // ---- roadside posts: thin, close and evenly spaced, which is what the eye counts. Drive into one and it goes flying ----
  const GAP=24,M=36,B=(w,h,d)=>new T.BoxGeometry(w,h,d),post=new T.InstancedMesh(build([[B(.13,1.15,.1),'#e9e0cc',0,.55],[B(.15,.2,.12),'#c2452d',0,.93]],0),Car.BODY,M);post.frustumCulled=false;post.castShadow=false;post.visible=false;scene.add(post);
  const gone=new Map(),at=[];let scan=0;const m4=new T.Matrix4(),qn=new T.Quaternion(),up=new T.Vector3(0,1,0),one=new T.Vector3(1,1,1),v3=new T.Vector3();
  function plant(){
    at.length=0;const fx=Math.sin(p.h),fz=Math.cos(p.h);for(const v of[true,false]){const k=Math.round((v?p.x:p.z)/S),t0=Math.round((v?p.z:p.x)/GAP);if(Math.abs(k)>RN)continue;if(Math.abs((v?p.x-roadAt(v,k,p.z,0)[0]:p.z-roadAt(v,k,p.x,0)[1]))>60)continue;
      for(let i=-3;i<=8&&at.length<M;i++){const s=(v?fz:fx)>=0?1:-1,n=t0+i*s;for(const e of[-8.7,8.7]){if(at.length>=M)break;const id=(v?1e6:0)+(k+50)*2e3*2+(n+1e3)*2+(e>0?1:0);if(gone.has(id))continue;const[x,z,h]=roadAt(v,k,n*GAP,e);
        // only where there really is a road, clear of crossings and of Haven
        if(Math.abs(roadDist(x,z)-8.7)>.7||Math.hypot(x-HAVEN.x,z-HAVEN.z)<70||!free(x,z,.3))continue;at.push({x,z,h,id,y:terrain(x,z)})}}}
    at.forEach((q,i)=>post.setMatrixAt(i,m4.compose(v3.set(q.x,q.y,q.z),qn.setFromAxisAngle(up,q.h),one)));post.count=at.length;post.instanceMatrix.needsUpdate=true;post.visible=at.length>0}
  function posts(dt){
    if(!G.cabin){post.visible=false;return}if((scan-=dt)<0){scan=.3;plant()}
    if(G.mode!=='run'||p.air>1)return;for(let i=0;i<at.length;i++){const q=at[i],dx=q.x-p.x,dz=q.z-p.z;if(dx*dx+dz*dz<3.2&&p.speed>2){if(gone.size>300)gone.clear();gone.set(q.id,1);debris(q.x,q.y,q.z,2,p.vx,p.vz,.35);at.splice(i,1);Sound.play.thunk();scan=0;break}}}
  function frame(dt){feel(dt);streaks();posts(dt)}
  return{frame,shake,lens:lens_,get fast(){return fast},get surge(){return surge},get grit(){return grit},get posts(){return at}};
})();
