// the row of lamps under the radio: one for each part of the job, eight at most
const lampsOf=G=>Math.max(1,Math.min(8,G.mission?G.mission.need:G.caches.length));
// The inside of the car, modelled. Everything you read or press is a part bolted to the dash. It is laid out in the same units as Cockpit
// (origin bottom centre, y down, 1 unit = L.u pixels) and pushed back to its true depth, so thumbs find things where they look.
const Cabin=(()=>{
  const{Kit,F,box,slab,cyl,ball,donut,cone,turn,tube,sheet,plate,bar,bolt,grade,sum}=Car;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(50,1,30,3200),fill_=new T.HemisphereLight(0xffffff,0x443322,1),dir=new T.DirectionalLight(0xffffff,2),pt=new T.PointLight(0xffa050,0,0,0);
  dir.castShadow=true;dir.shadow.mapSize.set(1024,1024);Object.assign(dir.shadow.camera,{left:-640,right:640,top:560,bottom:-560,near:10,far:2600});dir.shadow.bias=-.002;dir.shadow.normalBias=2.2;scene.add(fill_,dir,dir.target,pt);for(const l of[fill_,dir,pt])l.layers.enable(2);// layer 0 the fixed dash, 1 glass, 2 whatever moves
  const INK='#2b1a17',K={cream:'#f0dfb6',creamD:'#d9bf8c',red:'#c2452d',amber:'#ffb84d',cyan:'#74e2ee',green:'#a4e07c'},HAND='"Patrick Hand SC","Chalkboard SE","Marker Felt",cursive';
  // ---- pictures: one sheet of printed things, one of lit things ----
  let g=null,rn=seeded(3);const j=a=>(rn()-.5)*2*a;
  const words=(t,x,y,size,col,al='center')=>{g.fillStyle=col;g.font=size+'px '+HAND;g.textAlign=al;g.fillText(t,x,y)},poly=(col,a)=>{g.fillStyle=col;g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.fill()},disc=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,6.2832);g.fill()},line=(x1,y1,x2,y2,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()};
  const sheetOf=(w,h,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return{c,t,g:c.getContext('2d')}};
  const AT=sheetOf(2048,1024),DY=sheetOf(1024,512),SC=sheetOf(256,256),TP=sheetOf(2048,96);DY.t.generateMipmaps=SC.t.generateMipmaps=false;DY.t.minFilter=SC.t.minFilter=T.LinearFilter;TP.t.wrapS=T.RepeatWrapping;
  let ax=0,ay=0,ah=0;const art=(w,h,res,fn)=>{const W=Math.ceil(w*res),H=Math.ceil(h*res);if(ax+W>2046){ax=0;ay+=ah+3;ah=0}const x=ax,y=ay;ax+=W+3;ah=Math.max(ah,H);g=AT.g;g.save();g.beginPath();g.rect(x,y,W,H);g.clip();g.translate(x+W/2,y+H/2);g.scale(res,res);fn(w,h);g.restore();const e=.7;return[(x+e)/2048,1-(y+H-e)/1024,(x+W-e)/2048,1-(y+e)/1024]};
  const DR=(x,y,w,h,s)=>({x,y,w,h,s,k:null,r:[(x+.6)/1024,1-(y+h*s-.6)/512,(x+w*s-.6)/1024,1-(y+.6)/512]}),D={radio:DR(0,0,130,37,4),note:DR(0,152,112,50,4),storm:DR(530,0,38,17,5),scrap:DR(530,90,39,17,5),shots:DR(530,180,24,17,5),hp:DR(530,270,34,17,5),mph:DR(740,0,46,17,5),kills:DR(740,240,54,20,5),dist:DR(740,90,54,14,5),got:DR(740,165,54,12,5)};
  // ---- materials ----
  const METAL=Car.track(Car.material(1.5)),FACE=new T.MeshStandardMaterial({map:AT.t,emissiveMap:AT.t,emissive:0xffffff,emissiveIntensity:0,roughness:.72}),ICON=new T.MeshBasicMaterial({map:AT.t,alphaTest:.5,toneMapped:false}),LCD=new T.MeshBasicMaterial({map:DY.t,toneMapped:false}),TUBE=new T.MeshBasicMaterial({map:SC.t,toneMapped:false}),TAPE=new T.MeshStandardMaterial({map:TP.t,emissiveMap:TP.t,emissive:0xffffff,emissiveIntensity:.25,roughness:.8}),LENS=Car.track(new T.MeshStandardMaterial({color:0xffffff,metalness:1,roughness:.06,transparent:true,opacity:.13,depthWrite:false}));
  const GHOST=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false});// stands in for a moving part when shadows are cast
  const lit=c=>new T.MeshBasicMaterial({color:c,toneMapped:false}),HOT=lit('#ff8c32'),REDL=lit('#d8402a');
  // flat printed pieces, gathered into one mesh
  function Print(){const P=[],N=[],V=[],v=new T.Vector3(),n=new T.Vector3(),put=(M,pts,uv)=>{n.set(0,0,1).transformDirection(M);pts.forEach((q,i)=>{v.set(q[0],q[1],q[2]||0).applyMatrix4(M);P.push(v.x,v.y,v.z);N.push(n.x,n.y,n.z);V.push(uv[i][0],uv[i][1])})};
    const a={quad(M,x,y,z,w,h,r,rz=0){const c=Math.cos(rz),s=Math.sin(rz),q=(X,Y)=>[x+X*c-Y*s,y+X*s+Y*c,z],A=q(-w/2,-h/2),B_=q(w/2,-h/2),C_=q(w/2,h/2),E=q(-w/2,h/2);put(M,[A,B_,C_,A,C_,E],[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[1]],[r[2],r[3]],[r[0],r[3]]]);return a},
      disc(M,x,y,z,R,r,m=36){for(let i=0;i<m;i++){const t=[i,i+1].map(k=>k/m*6.2832),p=t.map(a=>[x+Math.cos(a)*R,y+Math.sin(a)*R,z]),u=t.map(a=>[(r[0]+r[2])/2+Math.cos(a)*(r[2]-r[0])/2,(r[1]+r[3])/2+Math.sin(a)*(r[3]-r[1])/2]);put(M,[[x,y,z],...p],[[(r[0]+r[2])/2,(r[1]+r[3])/2],...u])}return a},
      done(){const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('normal',new T.Float32BufferAttribute(N,3));q.setAttribute('uv',new T.Float32BufferAttribute(V,2));q.computeBoundingSphere();return q}};return a}
  // an arc that can be shown in part: angles run clockwise from the lower left like a dial
  const A0=2.356,AS=4.712,arc=(r0,r1,n=60,a0=A0,as=AS)=>{const P=[];for(let i=0;i<n;i++){const a=-(a0+as*i/n),b=-(a0+as*(i+1)/n),q=(r,t)=>[Math.cos(t)*r,Math.sin(t)*r,0];P.push(...q(r0,a),...q(r0,b),...q(r1,b),...q(r0,a),...q(r1,b),...q(r1,a))}const m=new T.BufferGeometry();m.setAttribute('position',new T.Float32BufferAttribute(P,3));return m},span=(m,a,b,n=60)=>{const s=Math.round(clamp(a,0,1)*n),e=Math.round(clamp(b,0,1)*n);m.geometry.setDrawRange(s*6,Math.max(0,e-s)*6);m.visible=e>s};

  let root=null,W_={},L=null,key='',Zd=400,B0=280,A={},half=400;
  const mesh=(geo,mat,par=root)=>{const m=new T.Mesh(geo,mat);m.castShadow=mat===METAL;m.receiveShadow=mat===METAL||mat===FACE;m.layers.set(2);if(mat===METAL){const s=new T.Mesh(geo,GHOST);s.castShadow=true;m.add(s);m.castShadow=false}par.add(m);return m},still=(geo,mat)=>{const m=new T.Mesh(geo,mat);m.castShadow=mat===METAL;m.receiveShadow=true;root.add(m);return m};
  // screen place (dash units) at depth q (1 = the dash face) to eye space
  const at=(X,Y,q)=>new T.Vector3(X*q,-(B0+Y)*q,-Zd*q);
  let nrm,tilt,plA;
  const on=(X,Y,s=1,lift=0,rz=0,yaw=0)=>{const d=new T.Vector3(X,-(B0+Y),-Zd),q=plA.dot(nrm)/d.dot(nrm),m=new T.Matrix4().makeRotationX(tilt);if(yaw)m.multiply(new T.Matrix4().makeRotationY(yaw));if(rz)m.multiply(new T.Matrix4().makeRotationZ(rz));m.scale(new T.Vector3(s*q,s*q,s*q));m.setPosition(d.multiplyScalar(q).addScaledVector(nrm,lift));return m};
  const grp=M=>{const o=new T.Group();o.matrixAutoUpdate=false;o.matrix.copy(M);root.add(o);return o};

  // ---- a gauge housing: tin can, brass, or chrome ----
  function pod(k,r,sty){const f=[F.steel,F.brass,F.chrome][sty],R90=Math.PI/2;
    if(sty===0){k.add(turn([[r+8,-44],[r+8,9],[r+9.5,9.6],[r+9.5,12],[r+6,12.6],[r+1.5,11],[r+.5,3]],26),f,0,0,0,R90);for(const y of[-4,3])k.add(donut(r+8,1,5,28),F.iron,0,0,y);k.add(box(8,6,9,1.5),F.steel,r+8,2,-1);bolt(k,r+13,2,-1,2.4,0,0);
      k.add(slab(20,7,.6),F.tape,-r*.72,-r*.72,12.4,0,0,-.8);k.add(slab(16,6,.6),F.tape,r*.75,r*.7,12.4,0,0,-.75)}
    else{k.add(turn([[r+9,-44],[r+9,3],[r+8,9],[r+5,11.5],[r+2,10],[r+.6,3]],36,false),f,0,0,0,R90);k.add(donut(r+1.2,1.1,6,36),F.dark,0,0,8);const n=sty>1?6:4;for(let i=0;i<n;i++){const a=(i+.5)/n*6.2832;bolt(k,Math.cos(a)*(r+6),Math.sin(a)*(r+6),11,1.7,R90,0,sty>1?F.steel:F.iron)}
      if(sty>1)k.add(donut(r+8,3.4,7,24,Math.PI*.9),F.hide('#3a221a'),0,0,10,0,0,Math.PI*.05)}
    k.add(cyl(r+2,r+2,2,30),F.dark,0,0,.5,R90)}
  const dialArt=(r,nums,label,red,low,old,seed)=>()=>{rn=seeded(seed);const q=g.createRadialGradient(-r*.2,-r*.3,0,0,0,r);q.addColorStop(0,old?'#efdcae':'#fbf0d2');q.addColorStop(1,old?'#c19f63':'#dcc393');g.fillStyle=q;g.fillRect(-r-1,-r-1,r*2+2,r*2+2);
    if(old)for(let i=0;i<16;i++){const x=j(r),y=j(r),R=r*(.08+rn()*.3),z=g.createRadialGradient(x,y,0,x,y,R);z.addColorStop(0,'rgba(120,70,30,.22)');z.addColorStop(.8,'rgba(120,70,30,.16)');z.addColorStop(1,'rgba(120,70,30,0)');g.fillStyle=z;g.fillRect(x-R,y-R,R*2,R*2)}
    g.strokeStyle='rgba(194,69,45,.85)';g.lineWidth=r*.1;const a_=i=>A0+i/20*AS;g.beginPath();if(low)g.arc(0,0,r*.87,a_(0),a_(red));g.stroke();const n=r>40?36:20;
    for(let i=0;i<=n;i++){const a=A0+i*AS/n,c=Math.cos(a),s=Math.sin(a),b=n===36?i%6===0:i%5===0,m=n===36&&i%3===0;line(c*r*(b?.74:m?.79:.85),s*r*(b?.74:m?.79:.85),c*r*.94,s*r*.94,b?1.9:.9,INK)}
    nums.forEach((t,i)=>{const a=A0+i*AS/(nums.length-1);words(t,Math.cos(a)*r*.57,Math.sin(a)*r*.57+r*.09,r>40?13:10.5,INK)});words(label,0,-r*.21,r>40?11:10,'#7a4a30');
    if(old&&r>40){g.lineJoin='round';for(const[x,y,a]of[[20,-24,.4],[20,-24,2.2],[20,-24,3.7],[20,-24,5.2]]){let X=x,Y=y,b=a;for(let i=0;i<5;i++){const u=X+Math.cos(b)*9,v=Y+Math.sin(b)*9;line(X,Y,u,v,.7,'rgba(255,255,255,.75)');line(X+.6,Y+.6,u+.6,v+.6,.5,'rgba(40,20,10,.45)');X=u;Y=v;b+=j(.6)}}}};
  // embossed tape label, or a stamped plate once things get smart
  const tag=(t,w,h=11,o={})=>art(w,h,5,(w,h)=>{g.fillStyle=o.bg||'#231a18';g.fillRect(-w/2,-h/2,w,h);if(o.paper)for(let i=0;i<14;i++)line(-w/2,j(h/2),w/2,j(h/2),.4,'rgba(120,80,30,.13)');words(t,0,h*.3,h*(o.k||.86),o.c||K.cream)});

  function build(G){
    if(root){scene.remove(root);root.traverse(o=>{if(o.geometry)o.geometry.dispose()})}root=new T.Group();scene.add(root);W_={};
    const u=save.up,gr=grade(u),land=L.land,top=L.top,S=L.safe,k=Kit(1/300,17),pr=Print(),sc=Print(),r=k.r,p=G.p;A=L.A;half=L.W/2/L.u+80;
    Zd=L.f/L.u;B0=(L.Y-L.hor)/L.u;Car.US.uRust.value=Car.wear(u);
    AT.g.fillStyle='#808080';AT.g.fillRect(0,0,2048,1024);ax=ay=ah=0;
    const fTop=top+24,qb=land?.87:.73,fa=at(0,fTop,1),fb=at(0,10,qb);plA=fa;const up_=fa.clone().sub(fb).normalize();nrm=new T.Vector3(0,-up_.z,up_.y);tilt=Math.asin(up_.z);
    const enamel=F.paint(gr<1?'#6f8f84':gr>3?'#3f7d78':'#4c7f7a',.74);

    // ---- the dash shell: pad, lip, face ----
    const loft=(prof,nx,wob,x0=-half,x1=half)=>{const P=[],I=[],n=prof.length,crown=land?7:14;for(let i=0;i<=nx;i++){const X=lerp(x0,x1,i/nx),c=crown*(1-Math.pow(X/half,2))*.8;prof.forEach(([Y,q,e=1],l)=>{const v=at(X,Y-c*e,q);if(wob){v.y+=wob*(Math.sin(X*.05+l)+.7*Math.sin(X*.131+l*2));}P.push(v.x,v.y,v.z)})}
      for(let i=0;i<nx;i++)for(let l=0;l<n-1;l++){const a=i*n+l,b=a+n;I.push(a,a+1,b,b,a+1,b+1)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setIndex(I);q.computeVertexNormals();return q.toNonIndexed()};
    const lip=[[top-11,1.75],[top-10,1.55],[top-8,1.32],[top-4,1.16],[top+1,1.075],[top+6,1.035],[top+14,1.03],[top+20,1.05,.6],[top+22,1.09,.4]];
    const pad=gr<2?F.hide('#5d4331'):gr<4?F.hide('#7d4a2d'):F.hide('#8a4a2b');k.add(loft(lip,60,gr<2?1.3:.25),pad);
    k.add(loft([[fTop-9,1.03,0],[fTop-2,1.0,0],[lerp(fTop,10,.5),(()=>{const Y=lerp(fTop,10,.5),d=new T.Vector3(0,-(B0+Y),-Zd);return plA.dot(nrm)/d.dot(nrm)})(),0],[10,qb,0],[46,qb-.04,0],[52,qb+.03,0]],40,gr<1?.9:.1),enamel);
    const lipAt=(X,Y,q)=>at(X,Y-(land?7:14)*(1-Math.pow(X/half,2))*.8,q);
    // piping, stitches, tears
    const strip=(Y,q,rad,f)=>k.add(tube(Array.from({length:13},(_,i)=>{const X=lerp(-half,half,i/12),v=lipAt(X,Y,q);return[v.x,v.y,v.z]}),rad,6,48),f);
    if(gr>1)strip(top+17,1.022,2.1,gr>2?F.brass:F.iron);else strip(top+18,1.022,1.7,F.rope);
    for(let X=-half+10;X<half;X+=gr>1?12:33){const v=lipAt(X+(gr>1?0:rn()*8),top+5,1.033);k.add(box(gr>1?6.5:3,1.3,1.6,.6),gr>1?F.cloth('#e9cf94'):F.rope,v.x,v.y,v.z,-.6,0,gr>1?0:.9+rn())}
    if(gr<2)for(const[X,w]of[[-half*.42,58],[half*.1,34],[half*.55,70]].slice(0,gr?1:3)){const v=lipAt(X,top-1,1.09);k.go(v.x,v.y+1.2,v.z,.32,0,(rn()-.5)*.1);k.add(sheet(w,20,3,(x,z)=>1.6-2.6*Math.pow(x/(w/2),2)-1.8*Math.pow(z/10,2)+Math.sin(x*.7)*.35,14,5),F.cloth('#d8b155'));for(const s of[-1,1])k.add(slab(8,30,.8),F.tape,s*w*.44,1,0,1.571,0,s*.2);k.out()}
    // vents along the top
    if(gr>0)for(const s of[-1,1]){const v=lipAt(s*half*.36,top-7,1.25);k.go(v.x,v.y+1,v.z,.12);k.add(box(120,2,26,1),F.dark);for(let i=0;i<13;i++)k.add(box(2.4,3,24,.8),F.plastic,-54+i*9,1,0);k.out()}

    // ---- frame: pillars, header, roof over your head ----
    const post=land?.05:.075,roofY=L.H*(land?.05:.04)+(land?0:L.st*.4),Wu=L.W/2/L.u,ry=(roofY-L.Y)/L.u,frame=gr<1?F.iron:gr<3?F.paint('#5a4a40',.8):F.hide('#3b241b');
    for(const s of[-1,1]){const a=at(s*(Wu-post*L.W/L.u+46),top+4,1.3),b=at(s*(Wu-.02*L.W/L.u+46),ry-30,1.12);bar(k,frame,a.toArray(),b.toArray(),112,26);
      const ed=(t,d=0)=>{const q=lerp(1.3,1.12,t);return at(s*(lerp(Wu-post*L.W/L.u,Wu-.02*L.W/L.u,t)+4+d),lerp(top+4,ry-30,t),q-.035)};
      for(let i=1;i<9;i++){const v=ed(i/9,5);gr<3?bolt(k,v.x,v.y,v.z,2.3):k.add(box(1.4,9,1.4,.5),F.cloth('#e9cf94'),v.x,v.y,v.z)}bar(k,gr>2?F.brass:F.rubber,ed(0,-3).toArray(),ed(1,-3).toArray(),4.5,4.5,true);
      if(gr<2&&s<0){const v=ed(.42,2);k.add(slab(46,15,1),F.tape,v.x-6,v.y,v.z+2,0,0,.25);const w=ed(.5,2);k.add(slab(44,13,1),F.tape,w.x-6,w.y,w.z+3,0,0,-.3)}
      if(u.armor>1){const v=ed(.62,14);k.add(box(44,70,6,2),F.steel,v.x+s*8,v.y,v.z+2);for(const y of[-28,28])bolt(k,v.x-6*s+s*8,v.y+y,v.z+6,3)}}
    const hv=at(0,ry,1.05);k.add(box(half*2.3,90,60,9),frame,0,hv.y+45,hv.z);if(gr<2)for(let i=0;i<9;i++)bolt(k,(i-4)*half*.24,hv.y+6,hv.z+30,3);else for(let i=0;i<44;i++)k.add(box(7,1.4,1.4,.5),F.cloth('#e9cf94'),(i-21.5)*half*.05,hv.y+7,hv.z+30);
    if(gr<1){k.add(tube([[-half*.7,hv.y+3,hv.z+31],[-half*.5,hv.y-7,hv.z+32],[-half*.32,hv.y+2,hv.z+31]],1.5,5,18),F.paint('#b8321c',0));k.add(tube([[half*.34,hv.y+3,hv.z+31],[half*.45,hv.y-10,hv.z+32],[half*.62,hv.y+2,hv.z+31]],1.5,5,18),F.paint('#3f6f86',0))}
    // out of sight, but it shapes the light: the roof and the back window
    const roofG=Kit(1/300,3);if(gr<1){for(let i=0;i<7;i++)roofG.add(slab(half*.31,6,820),F.iron,(i-3)*half*.345,hv.y+95+i%2*5,-Zd+420);for(let i=0;i<3;i++)roofG.add(slab(half*2.4,6,130),F.iron,0,hv.y+104,-Zd+60+i*300)}else roofG.add(slab(half*2.6,8,860),F.iron,0,hv.y+100,-Zd+400);roofG.add(slab(half*2.6,260,8),F.iron,0,-250,330).add(slab(half*2.6,90,8),F.iron,0,hv.y+60,330);

    // ---- instruments ----
    const sty=l=>l<1?0:l<3?1:2,FACES={speed:[.62,15],scope:[.55,7],boost:[.5,4],rev:[.22,9],tyres:[.4,4],pause:[.4,4]},inst=n=>{const f=FACES[n]||[0,0];return on(A[n][0],A[n][1],A[n][2],f[1]*(land?1:.2),0,-Math.atan(A[n][0]/Zd)*f[0]*(land?1:.7))},lens=(M,R)=>{const o=mesh(new T.SphereGeometry(R*1.9,20,6,0,6.2832,0,Math.asin(1/1.9)),LENS);o.layers.set(1);o.matrixAutoUpdate=false;o.matrix.copy(M).multiply(new T.Matrix4().makeRotationX(Math.PI/2)).multiply(new T.Matrix4().makeTranslation(0,-R*1.9*.85+7,0));o.castShadow=o.receiveShadow=false};
    const needle=(r_,M)=>{const o=grp(M),i=new T.Group();o.add(i);const n=Kit(1/300,2);n.add(box(r_*.86,r_>40?3:2.4,2,.8),F.glow('#d63a20',.5),r_*.36,0,6);n.add(box(r_*.2,r_>40?5:4,2.4,1),F.dark,-r_*.12,0,6);n.add(cyl(r_*.12,r_*.14,5,18),gr>2?F.chrome:F.brass,0,0,6.5,1.571);mesh(n.done(),METAL,i);return i};
    // speed
    {const M=inst('speed');k.in(M);pod(k,48,sty(u.engine));k.out();pr.disc(M,0,0,2.4,48,art(96,96,4.6,dialArt(48,['0','30','60','90','120','150','180'],'mph',21,false,u.engine<2,21)));sc.quad(M,0,-27.5,3,34,12.5,D.mph.r);
      const o=grp(M);W_.red=mesh(arc(39,45),REDL.clone(),o);W_.red.position.z=3;W_.need=needle(48,M);lens(M,48);const m=grp(M),i=new T.Group();m.add(i);const bk=mesh(cone(9,19,4).clone(),lit(INK),i);W_.mark=mesh(cone(6.4,13.5,4).clone(),lit('#ffb23e'),i);for(const m of[bk,W_.mark]){m.rotation.z=Math.PI/2;m.position.set(56.5,0,m===bk?11:15)}W_.markT=i}
    // boost: a jam jar and a hose, then a real gauge with its bottle
    {const M=inst('boost');k.in(M);pod(k,25,sty(u.cooling));k.out();pr.disc(M,0,0,2.4,25,art(50,50,6.4,dialArt(25,['e','','f'],'boost',4,true,u.cooling<2,22)));const o=grp(M);W_.boost=mesh(arc(17.5,21),HOT.clone(),o);W_.boost.position.z=3.2;W_.bneed=needle(25,M);lens(M,25);
      k.in(M);k.add(tube(land?[[-20,-24,-2],[-26,-42,8],[-6,-50,10],[4,-62,-4]]:[[20,-24,-2],[34,-34,8],[38,-52,6],[26,-66,-4]],u.cooling?2.4:3.2,7,26),u.cooling>2?F.steel:F.rubber);if(!u.cooling){k.add(box(7,4,7,1),F.steel,-22.5,-31,2,0,0,.5)}k.out()}
    // radio: a set out of some truck, wired in by hand
    {const M=inst('radio');k.in(M).go(74,-32,0);const f=gr<1?F.wood:gr<3?F.paint('#6a4a35',.7):F.hide('#5a3324');k.add(box(150,66,24,6),f,0,0,-3);k.add(box(138,45,8,3),F.dark,0,4.5,8);for(const y of[23.4,-15.4])k.add(box(136,4,7,1.5),gr>2?F.chrome:F.iron,0,y,12);for(const x of[-67,67])k.add(box(4,42,7,1.5),gr>2?F.chrome:F.iron,x,4,12);
      for(const x of[-62,-44]){k.add(turn([[5.4,0],[5.4,6],[4.2,8],[.01,8.2]],16),gr>1?F.brass:F.plastic,x,-24.5,9,1.571);k.add(box(1,4,1,.3),F.glow('#f0dfb6',.2),x+1,-22.5,17.4)}
      if(gr<2){for(const s of[-1,1])k.add(slab(12,70,.8),F.tape,s*58,0,16.2,0,0,s*.05);k.add(tube([[70,28,-6],[78,60,-8],[70,96,-30]],1,5,16),F.steel)}for(const s of[-1,1])for(const y of[-28,28])bolt(k,s*70,y,9.4,2);k.out();k.out();
      sc.quad(M,74,-27.5,12.4,130,37,D.radio.r);pr.quad(M,62,-57,9.6,30,9.5,tag(G.mission&&G.mission.kind!=='salvage'?'job':'caches',30,9.5));W_.got=mesh(Print().quad(M,112,-56.8,9.8,54,12,D.got.r).done(),LCD);W_.pips=new T.InstancedMesh(ball(2.9,10),new T.MeshBasicMaterial({toneMapped:false}),8);W_.pips.castShadow=false;const o=grp(M);o.add(W_.pips);const n=lampsOf(G),w=Math.min(9.4,56/n),q=new T.Matrix4();for(let i=0;i<8;i++){W_.pips.setMatrixAt(i,q.makeTranslation(84+w*(i+.5),-56.5,9));W_.pips.setColorAt(i,_c.set('#24403f'))}W_.pips.count=G.free?0:Math.min(8,n);W_.pips.frustumCulled=false}
    // radar: a green tube
    {const M=inst('scope');k.in(M);pod(k,35.5,gr<1?0:gr<3?1:2);if(gr<1)k.add(tube([[-30,-34,0],[-40,-52,10],[-26,-60,8],[-20,-74,-6]],2.4,6,22),F.paint('#d9a628',0));k.out();W_.scope=mesh(Print().disc(M,0,0,3,35.5,[0,0,1,1]).done(),TUBE);lens(M,35.5)}
    // health: a glass pipe of green, red cross at the end of it
    {const M=inst('hull');k.in(M);k.add(box(153,29,18,6),gr<1?F.steel:gr<3?F.paint('#3a2f2a',.7):F.dark,76,-13.5,0);k.add(cyl(11,11.5,5,24),F.paint('#f0dfb6',.5),14,-13.5,10,1.571);for(const[a,b]of[[14.5,5],[5,14.5]])k.add(box(a,b,3,1),F.glow('#c2452d',.5),14,-13.5,13);
      k.add(box(84,16,3,3),F.dark,71,-16.6,8.4);for(const x of[31,111])k.add(cyl(7.8,7.8,6,16),gr>2?F.chrome:gr>0?F.brass:F.steel,x,-16.6,13,0,0,1.571);k.add(box(36,19,6,2),F.dark,133,-14,8);for(const x of[3.5,149])for(const y of[-3,-24])bolt(k,x,y,9.5,1.7);k.out();
      pr.quad(M,51,-5,9.4,38,8.4,tag('health',38,8.4,{k:1.08,c:'#fff1cc'}));sc.quad(M,133,-14,11.4,32,15.5,D.hp.r);const o=grp(M);for(const n of['ghost','fluid']){const m=mesh(cyl(1,1,1,18).clone(),lit(n==='ghost'?'#8a6a4a':'#7fae58'),o);m.rotation.z=-Math.PI/2;m.position.set(71,-16.6,13);W_[n]=m}
      const gl=mesh(cyl(6.6,6.6,78,18).clone(),LENS,o);gl.rotation.z=Math.PI/2;gl.position.set(71,-16.6,13);gl.layers.set(1);gl.castShadow=gl.receiveShadow=false}
    // storm clock, scrap counter, missile cradle
    {const M=inst('tally');[[0,45,'storm','storm'],[49,46,'scrap','scrap'],[99,53,'missiles','shots']].forEach(([x,w,t,d],i)=>{k.in(M);k.add(box(w,21,16,4),[gr>1?F.dark:F.steel,gr>1?F.brass:F.wood,gr>2?F.dark:F.iron][i],x+w/2,0,0);if(i<2)k.add(box(w-5,17,3,1.5),F.dark,x+w/2,0,7.5);else{k.add(box(26,17,3,1.5),F.dark,x+39,0,7.5);for(const y of[-5,5])k.add(box(3,7,7,1),F.steel,x+12,y,9)}k.out();
        i<2?sc.quad(M,x+w/2,0,9.4,w-7,14.5,D[d].r):sc.quad(M,x+39,0,9.4,23,14.5,D[d].r);pr.quad(M,x+w/2,-16,3,w-4,9.6,tag(t,w-4,9.6));k.in(M);k.add(box(w-2,11.4,3,1),F.dark,x+w/2,-16,1);k.out()});
      const o=grp(M.clone().multiply(new T.Matrix4().makeTranslation(111,0,13))),n=Kit(1/300,6);n.add(cyl(3.7,3.7,11,14),F.glow('#e8dcc0',.12),0,-1.5,0);n.add(turn([[3.7,4],[3.2,7],[1.8,9.6],[.01,10.8]],14,false),F.glow('#d63a20',.45),0,0,0);n.add(cyl(2.6,3.4,2,12),F.dark,0,-8);for(let i=0;i<4;i++)n.add(box(4,5,.8,.2),F.glow('#d63a20',.35),Math.cos(i*1.571+.785)*3.6,-5.5,Math.sin(i*1.571+.785)*3.6,0,-(i*1.571+.785));W_.shell=mesh(n.done(),METAL,o)}
    // tyres: a little tin car with four lamps for wheels
    {const M=inst('tyres');k.in(M);k.add(box(41,43,24,5),gr<2?F.steel:F.dark,0,2,-8);k.add(box(33,36,3,3),F.paint('#36605f',.5),0,2,4);k.add(box(12,29,7,3.4),F.paint(paintJob()[0],.5),0,2,8);k.add(box(9.4,11,6,2.6),F.dark,0,.5,11);k.add(box(9.8,3,3,1),F.paint('#8fb3b8',0),0,6,12);for(const s of[-3.6,3.6])k.add(ball(1.3,6),F.glow('#ffe2a8',.8),s,16,9);k.add(box(40,11.4,3,1),F.dark,0,-25,0);k.out();pr.quad(M,0,-25,2,37,9.4,tag('tyres',37,9.4));const o=grp(M);W_.ty=[0,1,2,3].map(i=>{const m=mesh(box(5,10.5,5,1.6).clone(),lit('#8fc46a'),o);m.position.set((i%2?1:-1)*10.6,i>1?-6.5:11,8);return m})}
    // pause
    {const M=inst('pause');k.in(M);k.add(turn([[23,-24],[23,5],[20.5,8],[18.4,8],[18,2]],28),gr>2?F.chrome:gr?F.brass:F.steel,0,0,0,1.571);k.add(cyl(18,18,4,26),F.dark,0,0,0,1.571);k.add(turn([[16.6,0],[16.6,8],[14.4,11],[.01,12.4]],26,false),F.paint('#c2452d',.3),0,0,1,1.571);for(const x of[-4.2,4.2])k.add(box(4.6,14,4,1),F.glow('#f0dfb6',.35),x,0,12.6);k.out()}
    // reverse: a slab of a button that really goes down
    {const M=inst('rev');k.in(M);k.add(box(156,49,40,8),gr<1?F.iron:F.dark,0,-.5,-18);for(const y of[22,-23])k.add(box(154,4,12,1.6),gr>2?F.chrome:F.steel,0,y,3);for(const x of[-76,76])k.add(box(4,46,12,1.6),gr>2?F.chrome:F.steel,x,-.5,3);for(const x of[-76,76])for(const y of[22,-23])bolt(k,x,y,9.6,2.2);k.out();
      const o=grp(M),i=new T.Group();o.add(i);const n=Kit(1/300,9);n.add(box(145,38,12,5),F.paint('#c2452d',gr<1?.55:.25),0,-.5,5);for(const s of[-1,1])for(let q=0;q<2;q++)for(const d of[-1,1])n.add(box(11.5,3.4,2.4,1),F.glow('#f0dfb6',.3),s*56+d*3.6,3.4-q*8.5,11.6,0,0,d*.7);mesh(n.done(),METAL,i);mesh(Print().quad(new T.Matrix4(),0,-.5,11.3,74,22,art(74,22,5,(w,h)=>{g.fillStyle='#bf4029';g.fillRect(-w/2,-h/2,w,h);words('reverse',0,7,23,K.cream)})).done(),FACE,i);W_.rev=i}
    // ---- switches and gear lever: they move by themselves as the car does things ----
    const tape_=(X,Y,t,w,rz,o={})=>{const M=on(X,Y,1,0,rz);k.in(M);k.add(box(w+3,14,1.6,.5),F.cloth('#e0cc98'),0,0,1);k.out();pr.quad(M,0,0,2,w,11.4,tag(t,w,11.4,{bg:'#e9d6a4',c:INK,paper:1,k:.92}))};
    if(land){tape_(A.pause[0],-4,'pause',38,.04);tape_(A.boost[0],-10,G.free?'roaming':'day '+save.day,42,-.03)}else{tape_(42,-30,'pause',36,.03);tape_(24,-109,G.free?'roaming':'day '+save.day,40,.04)}
    W_.sw=[];if(land){const x=(A.wheel[0]+100+A.boost[0]-34)/2,room=A.boost[0]-34-(A.wheel[0]+100);if(room>20){const n=['lamps','wipers','guns'],w=Math.min(34,room-2);n.forEach((t,i)=>{const M=on(x,-134+i*45,1);k.in(M);k.add(box(w,36,7,3),gr<1?F.steel:gr<3?F.dark:F.brass,0,0,0);k.add(cyl(5.4,6,4,6),F.steel,0,3,5,1.571);for(const s of[-1,1])bolt(k,s*(w/2-3.6),14,3.6,1.4);k.out();pr.quad(M,0,-12.6,3.8,w-4,8.4,tag(t,w-4,8.4,{k:.8}));
        const o=grp(M.clone().multiply(new T.Matrix4().makeTranslation(0,3,5))),q=new T.Group();o.add(q);const z=Kit(1/300,8+i);z.add(cyl(1.3,1.9,13,8),F.chrome,0,0,7,1.571);z.add(ball(2.9,10),i===2?F.paint('#c2452d',0):F.chrome,0,0,14);mesh(z.done(),METAL,q);const b=mesh(ball(2.1,8).clone(),lit('#3a1c14'),o);b.position.set(0,11.5,-.5);W_.sw.push({q,b,v:0})})}}
    {const a=A.scope[0]+44,b=A.speed[0]-58,room=b-a;if(land&&room>38){const M=on((a+b)/2,-112,1,5,0,-Math.atan((a+b)/2/Zd)*.55),w=Math.min(56,room-6);k.in(M);k.add(box(w,82,30,6),gr<1?F.steel:F.dark,0,0,-11);k.add(box(9,58,3,2),F.rubber,0,0,4);for(const s of[-1,1])for(const y of[-36,36])bolt(k,s*(w/2-4),y,4,1.8);k.out();[['d',22],['n',0],['r',-22]].forEach(([t,y])=>pr.quad(M,w/2-9,y,4.4,10,12,tag(t,10,12,{k:1})));
        const o=grp(M),q=new T.Group();o.add(q);const z=Kit(1/300,12);z.add(cyl(2.4,3,30,10),F.chrome,0,0,16,1.571);gr<2?z.add(ball(9,14),F.bone,0,0,34):z.add(turn([[4,-8],[8,-4],[9.4,2],[7,8],[.01,10]],18,false),gr>3?F.chrome:F.wood,0,0,33,1.571);if(gr<2)for(const s of[-1,1])z.add(ball(2.4,8),F.dark,s*3.2,1.4,41);mesh(z.done(),METAL,q);W_.gear=q}}

    // ---- between the instruments: what a heap has instead of trim ----
    const busy=[[A.speed,62,62,0,0],[A.boost,54,54,0,0],[A.scope,50,50,0,0],[A.pause,28,28,0,0],[A.tyres,26,34,0,0],[A.rev,88,34,0,0],[A.radio,80*A.radio[2],38,74,32],[A.hull,84,20,76,14],[A.tally,82,24,76,4]].map(([a,w,h,x,y])=>[a[0]+x*a[2],a[1]+y*a[2],w*(a[2]<1?a[2]:1),h*(a[2]<1?a[2]:1)]),clear_=(X,Y,w,h)=>!busy.some(b=>Math.abs(b[0]-X)<b[2]+w&&Math.abs(b[1]-Y)<b[3]+h);
    // ---- pedals and buttons, when they are on the screen: part of the dash like everything else in here ----
    W_.pad={};if(Pad.on&&OPT.pad==='on'&&land&&Pad.rect('gas')){const u_=L.u,iron=gr<1?F.steel:gr<3?F.iron:F.chrome,spot_=b=>[(b.x+b.w/2-L.W/2)/u_,(b.y+b.h/2-L.Y)/u_],fit=(X,Y,s,yaw,loc,pt_)=>{let x=X,y=Y,m=s,M;for(let t=0;t<6;t++){M=on(x,y,m,0,0,yaw);const v=pt_.clone().applyMatrix4(loc).applyMatrix4(M),q=-v.z/Zd,q0=-M.elements[14]/Zd;x+=X-v.x/q;y+=Y-(-v.y/q-B0);m=s*q/q0}return M};/* what sticks out of the dash still has to sit exactly where the finger goes */
      for(const q of['gas','brake']){const b=Pad.rect(q),[X,Y]=spot_(b),w=b.w/u_,h=b.h/u_,up0=-tilt*.75,loc=new T.Matrix4().makeTranslation(0,-h/2,14).multiply(new T.Matrix4().makeRotationX(up0)),M=fit(X,Y,1,-Math.atan(X/Zd)*.75,loc,new T.Vector3(0,h/2,8));// shaped rubber on a cast plate, standing off the dash on an arm that comes up from below
        const o=grp(M),i=new T.Group();i.position.set(0,-h/2,14);o.add(i);const n=Kit(1/300,q==='gas'?31:32),H=h-9;n.add(box(w-2,H,6,5),iron,0,H/2+9,0);n.add(box(w-9,H-7,5,3),F.paint(q==='gas'?'#6f7a52':'#8a4a38',.6),0,H/2+9,3.2);const m=Math.max(4,Math.round((H-28)/10));for(let j=0;j<m;j++)n.add(box(w-19,4.6,4.4,1.8),F.rubber,0,26+(H-25)*j/(m-1)*.94,7.4);for(const s of[-1,1])for(const y of[15,H+3])bolt(n,s*(w/2-5.2),y,4,1.7);
        n.add(box(11,40,7,2.4),iron,0,-4,-7,-.12);n.add(cyl(5.4,5.4,20,12),F.steel,0,12,-7,0,0,1.571);if(gr<1&&q==='brake')n.add(slab(w+1,9,.8),F.tape,0,H*.66,10,0,0,.07);mesh(n.done(),METAL,i);
        mesh(Print().quad(new T.Matrix4(),0,16.5,8.6,w-18,11.5,tag(q,w-18,11.5,{c:q==='gas'?'#b9d67a':'#ff9a7a',bg:'#1a1513',k:1})).done(),FACE,i);i.rotation.x=up0;W_.pad[q]={o,i,h,up0};busy.push([X,Y,w/2+4,h/2+4])}
      const set_=(q,c,t)=>{const b=Pad.rect(q),[X,Y]=spot_(b),s=b.w/u_/50,M=fit(X,Y,s*.94,-Math.atan(X/Zd)*.6,new T.Matrix4(),new T.Vector3(0,0,8));busy.push([X,Y,b.w/u_/2+4,b.w/u_/2+4]);const o=grp(M),n=Kit(1/300,33);
        n.add(turn([[24.6,-20],[24.6,4],[22.4,7.4],[20,7.4],[19.4,2]],32),gr>2?F.chrome:gr?F.brass:F.steel,0,0,0,1.571);n.add(cyl(19.6,19.6,4,28),F.dark,0,0,0,1.571);mesh(n.done(),METAL,o);
        const ring=mesh(arc(17.6,19.6,60,-1.571,6.2832),HOT.clone(),o);ring.position.z=3;const i=new T.Group();o.add(i);const k_=Kit(1/300,34);k_.add(turn([[17,0],[17,8],[14.8,11.4],[.01,12.8]],28,false),F.paint(c,.22),0,0,1,1.571);const W=F.glow('#f6e6bd',.4);
        if(q==='boost')for(const y of[-1.5,6])for(const d of[-1,1])k_.add(box(10.5,3.6,2.4,1),W,d*3.6,y,13.4,0,0,-d*.72);
        else if(q==='fire'){k_.add(box(6.4,11,2.6,2),W,0,2.2,13.2);k_.add(new T.ConeGeometry(3.3,6,14).toNonIndexed(),W,0,10.6,13.2);for(const d of[-1,1])k_.add(box(3.4,6,2,1),W,d*4.6,-1.4,13,0,0,-d*.45)}
        else for(const x of[-6,0,6])k_.add(box(3.4,11,2.6,1.6),W,x,4,13.2);
        mesh(k_.done(),METAL,i);mesh(Print().quad(new T.Matrix4(),0,-8.2,13.6,t.length*4.1+5,7.6,tag(t,t.length*4.1+5,7.6,{bg:c,k:1.05,c:'#fff1cc'})).done(),FACE,i);W_.pad[q]={o,i,ring,c:1}};
      set_('boost','#d9781e','boost');set_('fire','#b8321c','missile');if(!OPT.auto)set_('gun','#7f8a3a','guns')}
    // ---- the kill counter: sunk into the padding above the wheel ----
    if(land){const o=new T.Group();o.position.copy(at(A.wheel[0],top-9,1.06));o.rotation.x=-.16;root.add(o);const n=Kit(1/300,35);n.add(box(86,50,34,9),gr<1?F.iron:gr<3?F.dark:F.hide('#3a221a'),0,-7,-12);n.add(box(74,27,5,3),gr>2?F.chrome:gr?F.brass:F.steel,0,2,4.4);n.add(box(68,21,4,2),F.dark,0,2,6);n.add(box(70,7,4,2),F.dark,0,-16.4,5);mesh(n.done(),METAL,o);mesh(Print().quad(new T.Matrix4(),0,2,8.3,62,18,D.kills.r).done(),LCD,o);const b=mesh(box(1,1,1,.1).clone(),lit('#d0241c'),o);b.position.set(0,-16.4,7.4);W_.rage=b}

    const spots=(n,w,h,fn)=>{for(let t=0,c=0;t<240&&c<n;t++){const X=(r()-.5)*2*(half-60),Y=lerp(fTop+6,0,r());if(clear_(X,Y,w,h)){busy.push([X,Y,w,h]);k.in(on(X,Y,1,0,(r()-.5)*.4));fn(c);k.out();c++}}};
    if(gr<3){spots(gr<1?4:2,20,13,i=>{k.add(box(36,22,1.6,.6),F.paint(Car.JUNK[(i*2+1)%6],1),0,0,1);for(const x of[-14,14])for(const y of[-7.6,7.6])bolt(k,x,y,2,1.7)});
      spots(gr<1?4:1,14,9,()=>{k.add(slab(30,9,.7),F.tape,0,0,1,0,0,.6);k.add(slab(30,9,.7),F.tape,0,0,1.6,0,0,-.5)})}
    if(gr<2)spots(gr<1?5:2,8,8,()=>{k.add(turn([[7.6,0],[5.2,2.4],[3.6,.8],[3,-3]],9),F.steel,0,0,0,1.571);k.add(cyl(3.6,3.6,.6,10),F.rubber,0,0,1,1.571)});// bullet holes
    if(gr>2)for(const Y of[fTop+3])k.add(tube([-1,-.5,0,.5,1].map(x=>{const v=new T.Vector3().setFromMatrixPosition(on(x*half,Y,1,2));return[v.x,v.y,v.z]}),2,6,20),F.chrome);
    // loose wiring, less of it as you go
    const WC=['#b8321c','#d9a628','#2f6f8f','#4f7a3a','#1d1816','#c9b98a'];for(let i=0;i<[60,16,5,0,0][gr];i++){const X=lerp(-half*.8,half*.86,r()),Y=fTop+4,w=(r()-.5)*150,d=18+r()*(land?46:110),hit=[-.05,.2,.4,.6,.8,1,1.15].some(t=>busy.slice(0,9).some(b=>Math.abs(b[0]-X-w*t)<b[2]&&Math.abs(b[1]-Y-d*Math.min(1,Math.sin(clamp(t,0,1.1)/1.1*3.14)*1.1))<b[3])),q=(x,y,l)=>{const v=new T.Vector3().setFromMatrixPosition(on(x,y,1,l));return[v.x,v.y,v.z]};if(hit)continue;k.add(tube([q(X,Y-4,-2),q(X+w*.2,Y+d*.7,5+r()*4),q(X+w*.6,Y+d,7+r()*4),q(X+w,Y+d*.45,4),q(X+w*1.1,Y-4,-2)],1.15,5,26),F.paint(WC[i%6],0));if(i%4===0){const v=q(X+w*.6,Y+d,8);k.add(box(4,5,4,1),F.tape,...v)}}
    // speaker grilles at the ends, a snapshot of home
    if(land)for(const s of[-1,1]){const M=on(s*(S+26),-84,1);k.in(M);k.add(turn([[36,-4],[36,4],[33,6],[30,4]],26),gr>2?F.chrome:F.iron,0,0,0,1.571);k.add(cyl(31,31,2,26),F.dark,0,0,1,1.571);for(let i=-4;i<5;i++)k.add(box(58*Math.sqrt(1-Math.pow(i/5,2)),1.8,2.4,.6),F.iron,0,i*6.4,3);k.out()}
    if(land){const M=on(-S+24,-116,1,0,.12);k.in(M);k.add(box(38,44,1.4,.5),F.cloth('#efe5cd'),0,0,2);k.add(slab(16,7,.5),F.tape,0,21,3.2,0,0,.15);k.out();pr.quad(M,0,3,3,30,28,art(30,28,5,()=>{const q=g.createLinearGradient(0,-14,0,14);q.addColorStop(0,'#e9a869');q.addColorStop(1,'#c26a3c');g.fillStyle=q;g.fillRect(-15,-14,30,28);disc(5,-5,4.4,'#f8d98c');poly('#7b4634',[-15,14,-15,3,-5,-4,3,3,15,-1,15,14]);disc(-4,4,2.4,INK);line(-4,6,-4,11,2.6,INK);disc(2,6,1.7,INK);line(2,8,2,11,1.9,INK)}));pr.quad(M,0,-16.5,3,30,8,tag('home',30,8,{bg:'#efe5cd',c:INK}))}

    // ---- steering wheel ----
    {const[X,Y,s]=A.wheel,q=land?.74:.6,o=new T.Group();o.position.copy(at(X,Y,q));o.rotation.set(land?-.4:-.8,-Math.atan(X/Zd)*(land?.5:.3),0,'YXZ');o.scale.setScalar(s*q);root.add(o);const col=Kit(1/300,14);col.add(cyl(17,23,92,18),gr<2?F.iron:F.plastic,0,0,-58,1.571);col.add(turn([[23,-14],[30,-10],[34,0],[34,6]].map(q=>[q[0],-q[1]]).reverse(),20),F.rubber,0,0,-104,1.571);col.add(donut(25,3,7,24),gr>2?F.chrome:F.steel,0,0,-24);if(land)for(const x of[-1,1])col.add(tube([[x*16,2,-26],[x*48,8,-24],[x*60,10,-22]],2.6,7,12),F.steel).add(ball(5,10),F.plastic,x*61,10,-22);mesh(col.done(),METAL,o);
      const w=new T.Group();o.add(w);const n=Kit(1/300,15),R=104;
      if(gr<1){// a rim off something else, with a length of pipe let in where a piece is missing
        n.add(donut(R,8.5,10,52,5.35),F.iron,0,0,0,0,0,-.95);n.add(donut(R,6,8,12,.95),F.copper,0,0,0,0,0,4.38);for(const a of[4.4,5.33])n.add(donut(9.4,2,6,14),F.steel,Math.cos(a)*R,Math.sin(a)*R,0,1.571,-a,0);
        for(const[a,l]of[[.55,.75],[2.1,.6],[3.5,.5]])for(let i=0;i<l*13;i++){const b=a+i/13;n.add(donut(9.6+rn()*.7,3.1,5,10),F.cloth(i%3?'#cbb78b':'#b39c6d'),Math.cos(b)*R,Math.sin(b)*R,0,1.571+(rn()-.5)*.3,-b,0)}
        n.add(box(76,11,5,2),F.steel,-62,2,-5,0,0,-.06);n.add(box(76,11,5,2),F.steel,62,2,-5,0,0,.06);for(const x of[-84,-44,44,84])bolt(n,x,2,-1,3.6);
        n.add(box(13,72,6,2),F.chrome,0,-54,-5,0,0,.03);n.add(donut(11,4,6,14,4.4),F.chrome,2,-92,-5,0,0,-.6+3.7)}// one spoke is a spanner
      else{const hide=F.hide(gr>3?'#6b3524':'#5a3423');n.add(donut(R,gr>2?10.5:9.5,12,60),hide);for(let i=0;i<(gr>1?72:36);i++){const b=i/(gr>1?72:36)*6.2832;n.add(box(1.5,6,1.5,.5),F.cloth('#e9cf94'),Math.cos(b)*(R-9),Math.sin(b)*(R-9),4.4,0,0,b+.5)}
        for(const a of gr>1?[0,Math.PI,-1.571]:[.12,Math.PI-.12,-1.571]){const c=Math.cos(a),s_=Math.sin(a);n.add(box(74,gr>2?22:15,5,2),gr>2?F.chrome:F.steel,c*62,s_*62,-5,0,0,a);for(const d of[42,61,80])n.add(cyl(gr>2?5.2:4,gr>2?5.2:4,1,14),F.dark,c*d,s_*d,-2.2,1.571)}
        if(gr===1)for(const[a,l]of[[2.2,.5]])for(let i=0;i<l*13;i++){const b=a+i/13;n.add(donut(10.4,3,5,10),F.tape,Math.cos(b)*R,Math.sin(b)*R,0,1.571,-b,0)}if(gr>2)n.add(donut(R,11.2,8,8,.2),F.paint(paintJob()[2],0),0,0,0,0,0,1.471)}
      n.add(turn([[37,-8],[37,2],[33,6],[29.6,6],[29,2]],30),gr<1?F.steel:gr<3?F.brass:F.chrome,0,0,0,1.571);n.add(cyl(29,29,4,28),F.dark,0,0,0,1.571);if(gr<1)for(const a of[.5,2.4,4.2])n.add(slab(26,9,.6),F.tape,Math.cos(a)*36,Math.sin(a)*36,6.6,0,0,a);mesh(n.done(),METAL,w);
      const b=Kit(1/300,16);b.add(turn([[25,0],[25,6],[22,10],[.01,12.5]],30,false),F.glow('#c2452d',.16),0,0,1,1.571);// fire button with a missile on it
      b.add(cyl(4.6,4.6,17,12),F.glow('#f0dfb6',.3),0,-2,12);b.add(cone(4.6,9,12),F.glow('#f0dfb6',.3),0,11,12);for(const s_ of[-1,1])b.add(box(5,8,2,.5),F.glow('#f0dfb6',.3),s_*6.4,-8,12,0,0,s_*.35);W_.fire=mesh(b.done(),METAL,w);
      W_.load=mesh(arc(25.6,28.8,60,-1.571,6.2832),HOT.clone(),w);W_.load.position.z=5;W_.wheel=w}

    // ---- compass on the header ----
    {const c=L.comp,Y=(c.y+20*c.w/232-L.Y)/L.u,q=.84,s=c.w/232/L.u*q,o=new T.Group();o.position.copy(at(0,Y,q));o.rotation.x=Math.atan(-(B0+Y)/Zd)*.8;o.scale.setScalar(s);root.add(o);W_.comp=o;const n=Kit(1/300,19),f=gr<1?F.wood:gr<3?F.brass:F.chrome,f2=gr<1?F.steel:F.hide('#6a3b27');
      for(const x of[-70,70])n.add(box(12,60,6,2),F.steel,x,42,-6);n.add(box(232,40,8,5),F.dark,0,0,-9);for(const y of[15,-15])n.add(box(232,11,22,4),f2,0,y,0);for(const x of[-106.5,106.5])n.add(box(19,40,22,4),f2,x,0,0);for(const y of[9.8,-9.8])n.add(box(196,1.8,4,.6),f,0,y,11);for(const x of[-97,97])n.add(box(1.8,20,4,.6),f,x,0,11);n.add(box(1.6,21,2,.4),F.glow('#d8402a',.6),0,0,11.5);
      if(gr<1){for(const s_ of[-1,1])n.add(slab(16,44,.8),F.tape,s_*88,0,12.6,0,0,s_*.12)}else for(const x of[-111,111])for(const y of[-15,15])bolt(n,x,y,11,1.8);n.add(box(62,19,8,3),F.dark,0,-29,-2);for(const x of[-20,20])n.add(cyl(1,1,10,6),F.steel,x,-20,-2);mesh(n.done(),METAL,o);
      const P=[],V=[],N_=[];for(let i=0;i<16;i++){const q_=[i/16,(i+1)/16].map(t=>[(t-.5)*194,5*(1-Math.pow((t-.5)*2,2))-4]),[a,b]=q_,z=[[a,-10,i/16,0],[b,-10,(i+1)/16,0],[b,10,(i+1)/16,1],[a,-10,i/16,0],[b,10,(i+1)/16,1],[a,10,i/16,1]];for(const[v,y,t,h]of z){P.push(v[0],y,v[1]);V.push(t*SPAN,h);N_.push(0,0,1)}}const tg=new T.BufferGeometry();tg.setAttribute('position',new T.Float32BufferAttribute(P,3));tg.setAttribute('uv',new T.Float32BufferAttribute(V,2));tg.setAttribute('normal',new T.Float32BufferAttribute(N_,3));mesh(tg,TAPE,o);
      mesh(Print().quad(new T.Matrix4(),0,-29,2.6,54,14,D.dist.r).done(),LCD,o);W_.side=[-1,1].map(x=>{const m=mesh(ball(4.4,12).clone(),lit('#3a1c14'),o);m.position.set(x*106.5,0,10);return m});
      const ic=(fn,w=18,h=20)=>{const r_=art(w,h,6,()=>{g.clearRect(-w,-h,w*2,h*2);fn()});return Print().quad(new T.Matrix4(),0,0,0,w,h,r_).done()};
      const mk=(geo,z,c_)=>{const m=mesh(geo,c_?ICON.clone():ICON,o);m.position.z=z;m.visible=false;return m};
      W_.mk={};for(const[i,k]of['home','fort','outpost','photo','person','keepsake','ore','patrol','job'].entries())W_.mk[k]=mk(ic(()=>Meet.icon(g,k,0,0,7.6,k==='ore'?'#fff':undefined)),6.1+i*.05,1);
      W_.mGoal=mk(ic(()=>{poly(INK,[0,10,-9,-1.5,-9,-10,9,-10,9,-1.5]);poly('#fff',[0,7,-6.6,-2.4,-6.6,-8,6.6,-8,6.6,-2.4])}),7.4,1);W_.mSide=mk(ic(()=>{poly(INK,[8,0,-7,-9.6,-7,9.6]);poly('#fff',[5,0,-5,-6,-5,6])}),7.4,1);
      const sw=new T.Group();sw.position.set(-62,-19,2);o.add(sw);const z=Kit(1/300,23);z.add(cyl(.6,.6,16,5),F.rope,0,-8,0);z.add(ball(8,16),F.bone,0,-24,0,0,0,0,1,1.02,1.05);z.add(box(9,7,8,2),F.bone,0,-32,2);for(const s_ of[-1,1])z.add(ball(2.5,9),F.dark,s_*3.1,-24.5,6.3);z.add(cone(1.2,2.6,4),F.dark,0,-28,7.4);for(let i=-1;i<2;i++)z.add(slab(.6,4,.5),F.dark,i*2.1,-33.4,6.2);mesh(z.done(),METAL,sw);W_.skull=sw}
    // something green on the dash
    if(land){const v=lipAt(S*.62,top,1.09),o=new T.Group();o.position.copy(v);root.add(o);const pot=Kit(1/300,24);pot.add(turn([[7,0],[9,14],[10.6,14],[10.6,18],[8.6,18],[8,15]],16),gr<1?F.steel:F.paint('#b0512f',0));mesh(pot.done(),METAL,o);const c=new T.Group();c.position.y=15;o.add(c);const n=Kit(1/300,25),gn=F.cloth('#5f8f4a');n.add(cyl(6,6.4,26,12),gn,0,13);n.add(ball(6,12),gn,0,26);n.add(tube([[5,12,0],[12,12,0],[13,16,0],[13,23,0]],3,8,12),gn).add(ball(3,8),gn,13,23,0);for(let i=0;i<10;i++){const a=i/10*6.2832;n.add(box(.8,25,.8,.2),F.cloth('#456d36'),Math.cos(a)*6.2,13,Math.sin(a)*6.2)}n.add(ball(3.2,8),F.cloth('#ef7f8a'),1,33,1);mesh(n.done(),METAL,c);W_.cactus=c}
    // the note Haven leaves you, first day out
    {const o=new T.Group(),[X,Y]=land?[A.wheel[0]+114,A.wheel[1]-143]:[A.wheel[0]+92,A.wheel[1]-268];o.position.copy(at(X,Y,.9));o.rotation.set(-.25,0,.035);o.scale.setScalar(.9);root.add(o);const n=Kit(1/300,26);n.add(sheet(124,58,.8,()=>0,2,2),F.cloth('#f3e3a6'),0,0,-1,1.571);n.add(slab(30,10,.6),F.tape,0,29,.4,0,0,-.04);mesh(n.done(),METAL,o);mesh(Print().quad(new T.Matrix4(),0,0,.2,112,50,D.note.r).done(),LCD,o);o.visible=false;W_.note=o}

    still(k.done(),METAL);still(pr.done(),FACE);const ls=mesh(sc.done(),LCD);ls.receiveShadow=false;still(roofG.done(),METAL);AT.t.needsUpdate=true;for(const n in D)D[n].k=null;printTape();
    root.updateMatrixWorld(true)}

  // compass ribbon, one full turn: 456 units long, 194 showing
  const PX=196/2.7,FULL=6.2832*PX,SPAN=194/FULL;let taped=0;
  function printTape(){if(taped===Cockpit.fonts+1)return;taped=Cockpit.fonts+1;g=TP.g;const s=2048/FULL;g.setTransform(s,0,0,96/20,0,48);g.fillStyle=K.cream;g.fillRect(0,-10,FULL,20);for(let i=0;i<=72;i++){const x=i/72*FULL,m=i%72,b=m%18===0,h=m%9===0;line(x,10,x,b?4:h?3:6,b?1.8:1,INK);for(const o of i%72?[0]:[0])if(b)words('nesw'[m/18],x+o,2.6,15,m?INK:K.red);else if(h)words(['ne','se','sw','nw'][(m-9)/18],x,1.5,10,'#7a4a30')}TP.t.needsUpdate=true}

  // ---- lit things ----
  const clock=t=>{t=Math.max(0,Math.ceil(t));return(t/60|0)+':'+String(t%60).padStart(2,'0')};
  function wrap(t,max,size){g.font=size+'px '+HAND;const l=[];let cur='';for(const w of t.split(' ')){const n=cur?cur+' '+w:w;if(cur&&g.measureText(n).width>max){l.push(cur);cur=w}else cur=n}l.push(cur);return l}
  // paint one window if what it shows has changed
  function pane(d,k,fn){if(d.k===k)return;d.k=k;g=DY.g;g.save();g.setTransform(d.s,0,0,d.s,d.x,d.y);g.beginPath();g.rect(0,0,d.w,d.h);g.clip();fn(d.w,d.h);g.restore();DY.t.needsUpdate=true}
  const digits=(d,t,size,col,bg='#17120f')=>pane(d,t+col,(w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(0,0,0,.4)');q.addColorStop(.3,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,w,h);words(t,w/2,h/2+size*.32,size,col)});
  const glow=(x,y,r,rgb)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba('+rgb+',.5)');q.addColorStop(1,'rgba('+rgb+',0)');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};
  let said=null,saidL=[],saidS=19,tick=0;
  function radio(G,w,h){
    const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#1b2a24');q.addColorStop(1,'#0f1815');g.fillStyle=q;g.fillRect(0,0,w,h);g.translate(-9,-9);const r=G.radio;glow(74,27,80,r&&r.urgent?'190,90,50':'90,120,70');
    // the whole message at once, as big as fits on two lines
    if(r){if(said!==r){said=r;saidS=19;do saidL=wrap(r.t,124,saidS);while(saidL.length>2&&(saidS-=.5)>12)}const a=clamp(r.life*3,0,1),n=saidL.length,h=saidS*1.02;g.globalAlpha=a*(r.urgent&&r.max-r.life<1.2&&G.t%.3<.1?.45:1);saidL.forEach((l,i)=>words(l,74,27.5+saidS*.32+(i-(n-1)/2)*h,saidS,r.c));g.globalAlpha=1}
    else{const o=G.job,[a,b,c]=o?o.quiet?[o.title,clock(o.t),'#ffd84a']:[o.title,(d=>d>=995?(d/1000).toFixed(1)+' km':Math.round(d/5)*5+' m')(Math.hypot(o.x-G.p.x,o.z-G.p.z)),'#ffd84a']:goalText();let s=17.5;g.font=s+'px '+HAND;const w=g.measureText(a).width;if(w>122)s*=122/w;words(a,74,25,s,c||K.amber);
      if(o){words(b,12,42,14.5,K.amber,'left');words(clock(o.t),136,42,14.5,o.t<10&&G.t%.4<.2?'#ff7a4a':K.amber,'right')}else words(b,74,41.5,13.5,'rgba(255,210,150,.85)')}
    for(let y=11;y<46;y+=3)line(9,y,139,y,.6,'rgba(0,0,0,.16)')}
  function scope(G){
    g=SC.g;const p=G.p,R=33;g.setTransform(1,0,0,1,0,0);g.fillStyle='#13211d';g.fillRect(0,0,256,256);g.setTransform(3.6,0,0,3.6,128,128);const q=g.createRadialGradient(0,0,0,0,0,35);q.addColorStop(0,'#2a4d43');q.addColorStop(1,'#12201c');disc(0,0,36,q);
    for(const r of[12,23,33]){g.strokeStyle='rgba(164,224,170,.3)';g.lineWidth=.8;g.beginPath();g.arc(0,0,r,0,6.3);g.stroke()}line(-33,0,33,0,.6,'rgba(164,224,170,.22)');line(0,-33,0,33,.6,'rgba(164,224,170,.22)');
    const sw=G.t*2.2;for(let i=0;i<8;i++){g.fillStyle='rgba(164,234,170,.045)';g.beginPath();g.moveTo(0,0);g.arc(0,0,R+1,sw+i*.1,sw+.8);g.fill()}line(0,0,Math.cos(sw+.8)*R,Math.sin(sw+.8)*R,1.2,'rgba(190,244,190,.6)');
    const co=Math.cos(p.h),si=Math.sin(p.h),at=(x,z,lim)=>{const dx=x-p.x,dz=z-p.z,rx=(-dx*co+dz*si)/8.5,ry=(dx*si+dz*co)/8.5,m=Math.hypot(rx,ry)/(R-4);return m>1&&!lim?null:[rx/Math.max(1,m),-ry/Math.max(1,m)]};
    for(const k of G.caches)if(!k.got&&!k.boss)disc(...at(k.x,k.z,true),3.4,K.cyan);
    if(G.job&&!G.job.quiet&&Meet.knows('job')){const[x,y]=at(G.job.x,G.job.z,true);if(G.t%.8<.6)poly('#ffd84a',[x,y-5,x+4.6,y,x,y+5,x-4.6,y])}if(!G.lesson){const[x,y]=at(HAVEN.x,HAVEN.z,true);poly(K.green,[x,y-5,x+4.6,y-.6,x+3.2,y+4,x-3.2,y+4,x-4.6,y-.6])}
    for(const e of G.foes)if(Meet.hunts(e)){const big=e.type==='rig'||e.type==='hauler',q=at(e.x,e.z,big);if(q)disc(...q,big?5:e.type==='biker'?1.8:e.K.mass>1.8?3.6:2.8,(big||e.type==='bomber'&&e.atk>0)&&G.t%.4<.2?'#ffe08a':'#ff6a45')}
    poly(K.cream,[0,-6,-4.4,5,0,2.6,4.4,5]);SC.t.needsUpdate=true}

  // ---- every frame: read the car, move the parts ----
  const hq=new T.Quaternion(),S={sway:0,sv:0,hull:1,ghost:1,tank:1,roll:0,side:0,gx:0,fl:0};
  const ease=(a,b,k)=>a+(b-a)*Math.min(1,k),dialA=f=>-(A0+clamp(f,0,1)*AS);
  function update(G,dt,l,view){
    L=l;const u=save.up,ks=[L.W,L.H,L.pad,L.Y,L.st,Cockpit.fonts,Object.values(u).join(''),save.paint,save.day,Pad.on,OPT.pad,OPT.size,OPT.auto,OPT.swap,!!G.free,lampsOf(G),G.mission&&G.mission.kind==='salvage'].join();if(ks!==key){key=ks;build(G)}
    const p=G.p,blink=G.t%.44<.24;
    // the same sun that lights the desert comes through this windscreen
    hq.copy(view.quaternion).invert();dir.target.position.set(0,-140,-Zd);dir.position.copy(U.uSun.value).applyQuaternion(hq).multiplyScalar(1300).add(dir.target.position);dir.color.copy(sun.color);dir.intensity=sun.intensity*1.05;dir.castShadow=sun.castShadow;fill_.color.copy(hemi.color);fill_.groundColor.copy(hemi.groundColor);fill_.intensity=hemi.intensity*.85*(1-.05*G.dark);
    const fire=wingGuns.some(q=>q.kick>.5);S.fl=ease(S.fl,fire?1:0,dt*30);if(blast.intensity>30){pt.color.set('#ff8a3a');pt.intensity=Math.min(5,blast.intensity/170);pt.position.set(0,120,-Zd*1.6)}else if(S.fl>.05){pt.color.set('#ffc765');pt.intensity=S.fl*1.1;pt.position.set(0,40,-Zd*1.8)}else{pt.color.set('#ffa860');pt.intensity=G.dark*1.3;pt.position.set(0,-40,-Zd*.45)}
    FACE.emissiveIntensity=.1+G.dark*.36;TAPE.emissiveIntensity=.18+G.dark*.35;
    for(const k in W_.pad){const q=W_.pad[k],v=Pad.press(k)||0;q.o.visible=Pad.may(k);if(q.h){q.i.rotation.x=q.up0-.2*v;q.i.position.z=14-5*v}else{q.i.position.z=-5*v;const a=k==='boost'?p.tank:k==='gun'?Brawl.heat:clamp(run.rk||0,0,1),off=k==='boost'?p.spent||p.rekey:k==='fire'&&p.rockets<1;span(q.ring,0,off&&k==='fire'?0:a);q.ring.material.color.set(off?(blink?'#ff4a2c':'#5a281e'):v>.4?'#fff0b0':k==='gun'&&a>.7?'#ff3a1e':'#ffb04a')}}
    if(W_.rage){const on=Rampage.left,f=on>0?on/8:Rampage.meter,n=Rampage.n;W_.rage.visible=f>.01;W_.rage.scale.set(Math.max(.1,66*Math.min(1,f)),4,1.4);W_.rage.position.x=-33+33*Math.min(1,f);W_.rage.material.color.set(on>0?(G.t*6%1<.5?'#ff5a2a':'#ffb03a'):'#d0241c');digits(D.kills,n>=3||on>0?'x'+n:'kills',n>=3||on>0?19:13,on>0?'#ff5a2a':n>=25?'#ff8a3a':n>=10?'#ffc23a':n>=3?'#ffe6b0':'#5a4634','#0c0a09')}
    // needles, wheel, buttons
    const cr=p.cruise||29,tp=p.top||43,b=p.lever>.8,set=p.rev>0?0:b?tp:clamp((p.lever-.06)/.62,0,1)*cr,V=v=>v*MPH/180;
    W_.need.rotation.z=dialA(V(p.speed)+(p.speed>30?rr2(.004):0));W_.markT.rotation.z=dialA(V(set));W_.mark.material.color.set(b?'#ff6a40':'#ffb23e');span(W_.red,V(cr),V(tp)+.01);W_.red.material.color.set(p.spent&&blink?'#5a281e':b&&!p.spent?'#ff6a3a':'#c2452d');
    S.tank=ease(S.tank,p.tank,dt*9);W_.bneed.rotation.z=dialA(S.tank+(p.b>.5?rr2(.008):0));span(W_.boost,0,S.tank);W_.boost.material.color.set(p.spent?(blink?'#ff4a2c':'#6a2a1c'):p.b>.4?'#ffc04a':'#f08a34');
    const turn_=p.steer*1.05;W_.wheel.rotation.z=-turn_;const rk=clamp(run.rk||0,0,1);span(W_.load,0,rk);W_.load.material.color.set(p.rockets<1?'#5a281e':rk<1?'#ffb84d':'#ff6a40');W_.fire.visible=W_.load.visible=!Pad.on;W_.fire.position.z=ease(W_.fire.position.z,rk<.12?-5:0,dt*18);
    W_.rev.position.z=ease(W_.rev.position.z,p.revHeld||p.rev>0?-5.5:0,dt*24);if(W_.gear)W_.gear.rotation.x=ease(W_.gear.rotation.x,p.revHeld||p.rev>.05?.5:p.lever>.06||p.speed>2?-.5:0,dt*11);
    const on_=[mood.lamp>.5&&G.dark>.1||G.dark>.3,Weather.S.wiping,!!G.lock];W_.sw.forEach((s,i)=>{s.q.rotation.x=ease(s.q.rotation.x,on_[i]?-.55:.55,dt*20);s.b.material.color.set(on_[i]?i===2?'#ff5a34':'#9be86a':'#3a1c14')});
    // health
    const f=p.hull/p.maxHull;S.hull=ease(S.hull,f,dt*9);S.ghost=S.ghost<S.hull?S.hull:ease(S.ghost,S.hull,dt*1.6);const lo=S.hull<.3,len=(m,v,r)=>{const l=76*clamp(v,.004,1);m.scale.set(r,l,r);m.position.x=33+l/2};len(W_.fluid,S.hull,5.6);len(W_.ghost,S.ghost,5);W_.ghost.material.color.set('#ff3a1e');W_.fluid.material.color.set(Hits.burning&&blink?'#ff5a3a':lo?(blink?'#ff6a4a':'#a8301c'):S.hull<.6?'#e09a35':'#7fbe58');
    W_.ty.forEach((m,i)=>{const t=p.tire[i];m.material.color.set(t<=0?(blink?'#ff5a3a':'#5a1c14'):t<.35?'#e2583a':t<.7?'#e8b04a':'#8fc46a');m.scale.set(1,1,t<=0?.4:1)});
    W_.shell.visible=p.rockets>0;const M_=G.mission,lit=M_?Math.floor(Math.min(1,M_.done/M_.need)*W_.pips.count+.001):G.got;for(let i=0;i<W_.pips.count;i++)W_.pips.setColorAt(i,_c.set(i<lit?K.cyan:'#1f3534'));W_.pips.instanceColor.needsUpdate=true;W_.got.visible=!!G.free;
    // swing
    const acc=clamp(-p.steer*Math.min(1,p.speed/20)*1.1,-1,1);S.sv+=((acc-S.sway)*32-S.sv*2.6)*dt+rr2(p.shake*.4+p.speed*.0006);S.sway=clamp(S.sway+S.sv*dt,-1.3,1.3);W_.skull.rotation.z=-S.sway;W_.skull.rotation.x=clamp(p.pitch*1.4,-.5,.5);if(W_.cactus){W_.cactus.rotation.z=-S.sway*.3;W_.cactus.rotation.x=clamp(p.pitch,-.3,.3)}
    compass(G,dt);
    // windows. Words tick over at about twenty a second, which is as fast as anyone reads
    S.roll=ease(S.roll,G.scrap,dt*6);if(Math.abs(G.scrap-S.roll)<1||G.scrap<S.roll)S.roll=G.scrap;tick+=dt;if(tick>.05){tick=tick%.05;const late=G.time<30;D.radio.k=null;pane(D.radio,1,(w,h)=>radio(G,w,h));
      digits(D.mph,p.spent&&blink?'empty':''+Math.abs(Math.round(p.speed*MPH)),p.spent&&blink?13:16,p.spent?'#ff7a4a':b?'#ffb04a':'#f0dfb6');digits(D.storm,G.free?'none':G.time>0?clock(G.time):'here!',15,late&&!G.free?(blink?'#ff7a4a':'#a83a22'):'#ffb84d');if(G.scrap>S.was){S.gain=(S.gt>0?S.gain:0)+G.scrap-S.was;S.gt=1.3}S.was=G.scrap;S.gt-=.05;const won=S.gt>0&&S.gain>0,sr=won?'+'+Math.round(S.gain):''+Math.round(S.roll);digits(D.scrap,sr,sr.length>4?13:15.5,won?'#1d6b2c':'#2b1a17',won?'#cfe8a8':'#ead6a6');digits(D.shots,''+p.rockets,17,p.rockets?'#ffb84d':blink?'#ff5a34':'#6a2418');{const n=Hits.lost,hot=Hits.burning;digits(D.hp,n?'-'+n:''+Math.ceil(p.hull),16,n||hot&&blink?'#fff4e0':lo?'#ff7a4a':'#c4e89a',n||hot&&blink?'#d0200c':undefined)}if(G.free)digits(D.got,G.got+' found',11,K.cyan);
      const q=G.goal;if(q){const d=Math.hypot(q.x-p.x,q.z-p.z);digits(D.dist,d>=995?(d/1000).toFixed(1)+' km':Math.round(d/5)*5+' m',13,'#2b1a17','#ead6a6')}else digits(D.dist,'',13,'#2b1a17','#ead6a6');
      if(G.hint)pane(D.note,G.hint,(w,h)=>{g.fillStyle='#f3e3a6';g.fillRect(0,0,w,h);const l=wrap(G.hint,106,14);l.forEach((t,i)=>words(t,w/2,h/2+4.6+(i-(l.length-1)/2)*15,14,INK))})}
    W_.note.visible=!!G.hint;if(Math.floor(G.t*20)!==S.sct){S.sct=Math.floor(G.t*20);scope(G)}}
  function compass(G,dt){const p=G.p,b=((-p.h%6.2832)+6.2832)%6.2832;TP.t.offset.x=b/6.2832-SPAN/2;const rel=(x,z)=>{const a=Math.atan2(x-p.x,z-p.z)-p.h;return-Math.atan2(Math.sin(a),Math.cos(a))},put=(m,o)=>{if(!o){m.visible=false;return}const a=rel(o.x,o.z);m.visible=Math.abs(a)<1.28;m.position.x=a*PX};
    for(const k in W_.mk)W_.mk[k].visible=false;const M=Meet.marks,hit=(a,o)=>Math.abs(rel(o.x,o.z)-a)*PX<13,gl=G.goal;
    M.forEach((m,i)=>{const a=rel(m.o.x,m.o.z);if(gl&&hit(a,gl)||Math.hypot(m.o.x-p.x,m.o.z-p.z)>m.R)return;for(let j=i+1;j<M.length;j++)if(hit(a,M[j].o))return;put(W_.mk[m.k],m.o);if(m.k==='ore')W_.mk.ore.material.color.set(m.c)});
    if(!G.lesson&&!(gl&&!gl.pass&&Math.hypot(gl.x-HAVEN.x,gl.z-HAVEN.z)<60)&&!(G.homeward&&!gl?.pass)){const a=rel(HAVEN.x,HAVEN.z),m=W_.mk.home;let h=clamp(a,-1.13,1.13);if(gl){const t=clamp(rel(gl.x,gl.z),-1.24,1.24),w=15/PX;if(Math.abs(t-h)<w)h=Math.abs(a)>1.13?t-Math.sign(a)*w:t+(h<t?-w:w)}m.visible=true;m.position.x=h*PX}const q=G.goal;W_.mGoal.visible=W_.mSide.visible=false;
    if(q){const a=rel(q.x,q.z),lim=1.24,Q=Math.abs(a);if(Q<lim)S.side=0;else if(!S.side||Q<2.5)S.side=a<0?-1:1;const tx=S.side?S.side*lim*PX:a*PX;S.gx+=(tx-S.gx)*(Math.abs(tx-S.gx)<9?1:Math.min(1,dt*16));const m=S.side?W_.mSide:G.homeward&&!q.pass?W_.mk.home:W_.mGoal;m.visible=true;m.position.x=S.gx;m.rotation.z=S.side<0?Math.PI:0;if(m!==W_.mk.home)m.material.color.set(q.c)}
  }
  // ---- drawing. Most of the dash never moves, so it is kept as a picture (with a margin for shake) and only repainted a few times a second,
  // as the sun swings round. Needles, wheel, screens and buttons are drawn fresh every frame in front of it. Depth is split into bands: moving parts, picture, world.
  const M_=16,qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1),QV='varying vec2 v;uniform vec4 r;void main(){v=r.xy+(position.xy*.5+.5)*r.zw;gl_Position=vec4(position.xy,0.,1.);}',qu={t:{value:null},r:{value:new T.Vector4()}},
    qA=new T.ShaderMaterial({uniforms:qu,vertexShader:QV,fragmentShader:'varying vec2 v;uniform sampler2D t;void main(){vec4 c=texture2D(t,v);if(c.a<.996)discard;gl_FragColor=vec4(c.rgb,1.);}',toneMapped:false}),
    qB=new T.ShaderMaterial({uniforms:qu,vertexShader:QV,fragmentShader:'varying vec2 v;uniform sampler2D t;void main(){vec4 c=texture2D(t,v);if(c.a>=.996||c.a<.004)discard;gl_FragColor=c;}',toneMapped:false,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}),quad=new T.Mesh(new T.PlaneGeometry(2,2),qA);quad.frustumCulled=false;qs.add(quad);
  let rt=null,rk='',age=99;const was={d:new T.Vector3(),i:0,p:0,s:0,k:''};
  function view_(x,y,w,h){const cx=L.W/2,W2=2*(L.W/2+M_+20),H2=2*(Math.max(L.hor,L.H-L.hor)+M_+20);cam.fov=2*Math.atan(H2/2/L.f)*57.2958;cam.aspect=W2/H2;cam.setViewOffset(W2,H2,W2/2-cx+x,H2/2-L.hor+y,w,h);cam.updateMatrixWorld()}
  function repaint(rd,pr){
    const w=Math.round((L.W+M_*2)*pr),h=Math.round((L.H+M_*2)*pr),k=w+'x'+h;
    if(k!==rk){rk=k;if(rt)rt.dispose();rt=new T.WebGLRenderTarget(w,h,{samples:4,generateMipmaps:false});rt.isXRRenderTarget=true;rt.texture.colorSpace=T.NoColorSpace;rd.setRenderTarget(rt);rt.texture.colorSpace=T.SRGBColorSpace}// stored exactly as it will be shown
    age=0;was.d.copy(dir.position);was.i=dir.intensity;was.p=pt.intensity;was.s=G.p.steer;was.k=key;
    rd.setRenderTarget(rt);view_(-M_,-M_,L.W+M_*2,L.H+M_*2);cam.layers.set(0);const c=rd.getClearColor(_c).clone(),a=rd.getClearAlpha();rd.setClearColor(0,0);rd.clear();rd.shadowMap.needsUpdate=dir.castShadow;rd.render(scene,cam);rd.setRenderTarget(null);rd.setClearColor(c,a)}
  function solid(rd,jx,jy,pr){const gl=rd.getContext();age++;
    const n=was.d.angleTo(dir.position)*30+Math.abs(was.i-dir.intensity)*2+Math.abs(was.p-pt.intensity)*2+Math.abs(was.s-G.p.steer)*2;if(!rt||key!==was.k||rk!==Math.round((L.W+M_*2)*pr)+'x'+Math.round((L.H+M_*2)*pr)||age>40||age>=5&&n>.12)repaint(rd,pr);
    const W=L.W+M_*2,H=L.H+M_*2;qu.t.value=rt.texture;qu.r.value.set((M_-jx)/W,(M_+jy)/H,L.W/W,L.H/H);
    view_(-jx,-jy,L.W,L.H);cam.layers.set(2);gl.depthRange(0,.02);rd.render(scene,cam);quad.material=qA;gl.depthRange(.03,.03);rd.render(qs,qc);gl.depthRange(.04,1)}
  function glass(rd){const gl=rd.getContext();quad.material=qB;gl.depthRange(.03,.03);rd.setScissor(0,0,L.W,L.glH);rd.setScissorTest(true);rd.render(qs,qc);rd.setScissorTest(false);cam.layers.set(1);gl.depthRange(0,.02);rd.render(scene,cam);gl.depthRange(0,1)}
  return{scene,cam,update,solid,glass,clock,get parts(){return W_},get root(){return root}};
})();
