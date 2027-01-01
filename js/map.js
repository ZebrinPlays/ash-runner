// The paper map: driving uncovers it. Only the ground you have been near is drawn in. Tap it to switch between the area around you and the whole waste.
const Chart=(()=>{
  const INK='#2b1a17',HAND='"Patrick Hand SC",cursive';let wide=false,zoom=0;// 0: around the car, 1: a good part of the country, 2: all of it
  const seen=new Set();let last=NaN;
  function load(){seen.clear();for(const k of save.tiles||[])seen.add(k);last=NaN}
  // remember the tile the car is in and the ones around it. Past the Open Waste the country is open and you see farther
  function visit(x,z){const i=Math.round(x/S),j=Math.round(z/S),k=tk(i,j);if(k===last)return;last=k;let n=0;const R_=landAt(x,z)?2:1;for(let a=-R_;a<=R_;a++)for(let b=-R_;b<=R_;b++)if(Math.abs(a)+Math.abs(b)<=R_&&Math.abs(i+a)<=RN&&Math.abs(j+b)<=RN&&!seen.has(tk(i+a,j+b))){seen.add(tk(i+a,j+b));n++}if(n)save.tiles=[...seen]}
  // driven past, or in a region you have finished
  const known=(i,j)=>seen.has(tk(i,j))||Regions.litAt(i*S,j*S);let sheet=null;
  function draw(cv){
    const w=cv.clientWidth,h=cv.clientHeight,d=Math.min(devicePixelRatio||1,2);if(!w)return;cv.width=w*d;cv.height=h*d;const g=cv.getContext('2d');g.scale(d,d);
    const span=[cv.mid?2700:1500,5600,HALF*1.02][zoom],mid=cv.mid||p,cx=zoom>1?0:clamp(mid.x,-HALF+span,HALF-span),cz=zoom>1?0:clamp(mid.z,-HALF+span,HALF-span),k=Math.min(w,h)/2/span,X=x=>w/2-(x-cx)*k,Y=z=>h/2-(z-cz)*k;sheet={w,h,cx,cz,k};// north (+z) is up, and east is to the right
    const r=seeded(7);g.fillStyle='#e3cf9f';g.fillRect(0,0,w,h);
    // unexplored paper is hatched, explored tiles are washed with the colour of the land
    g.strokeStyle='rgba(110,75,45,.2)';g.lineWidth=1;for(let q=-h;q<w;q+=7){g.beginPath();g.moveTo(q,h);g.lineTo(q+h,0);g.stroke()}
    const i0=Math.max(-RN,Math.floor((cx-w/2/k)/S)),i1=Math.min(RN,Math.ceil((cx+w/2/k)/S)),j0=Math.max(-RN,Math.floor((cz-h/2/k)/S)),j1=Math.min(RN,Math.ceil((cz+h/2/k)/S));
    for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)if(known(i,j)){const[a,b,c,e]=regionAt(i*S,j*S);g.fillStyle=a>.4?'#fbf6ea':b>.4?'#a99b8c':c>.4?'#e0a27a':e>.4?'#c3c48e':'#f0dfb6';const q=S*k;g.fillRect(X(i*S)-q/2-.5,Y(j*S)-q/2-.5,q+1,q+1);
      if(!wide){const e=seeded(hash2(i,j,3));g.strokeStyle='rgba(120,66,40,.75)';g.lineWidth=1.3;for(let a=0;a<16;a++){const x=(i+((a%4)+.2+e()*.6)/4-.5)*S,z=(j+((a>>2)+.2+e()*.6)/4-.5)*S;if(mesa(x,z)>.4&&roadDist(x,z)>38){const u=X(x),v=Y(z),s=3+e()*1.6;g.beginPath();g.moveTo(u-s,v+s*.7);g.lineTo(u,v-s*.7);g.lineTo(u+s,v+s*.7);g.moveTo(u+s*.2,v-s*.3);g.lineTo(u+s*.3,v+s*.5);g.stroke()}}}}
    g.lineCap='round';
    const road=(v,n,m)=>{g.beginPath();for(let s=0;s<=6;s++){const t=(m-.5+s/6)*S,o=v?roadV(n,t):roadH(n,t),x=X(v?o:t),y=Y(v?t:o);s?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()};
    for(const[c,l]of[[INK,zoom>1?.6:wide?1.4:4.6],['#a58a66',wide?0:2.4]])if(l){g.strokeStyle=c;g.lineWidth=l;for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)if(known(i,j)){road(1,i,j);road(0,j,i)}}
    const icons=zoom||cv.mid?Regions.paint(g,X,Y,zoom,cv.id==='bigChart'):null;
    const names=[],dot=(x,y,q,c)=>{g.fillStyle=INK;g.beginPath();g.arc(x,y,q+1.4,0,7);g.fill();g.fillStyle=c;g.beginPath();g.arc(x,y,q,0,7);g.fill()},label=(t,x,y,s=11)=>{if(cv.mid&&s===11&&t!=='?')return;g.font=s+'px '+HAND;g.textAlign='center';g.lineWidth=3;g.strokeStyle='#f0dfb6';g.lineJoin='round';g.strokeText(t,x,y);g.fillStyle=INK;g.fillText(t,x,y)};
    // the cliffs between the lands, with the passes you have driven near, and each land's name
    {const line=(n,f)=>{g.beginPath();for(let a=0;a<=n;a++){const q=f(a/n);a?g.lineTo(X(q[0]),Y(q[1])):g.moveTo(X(q[0]),Y(q[1]))}g.stroke()},pol=(r,a)=>[r*Math.sin(a),r*Math.cos(a)],all=()=>{line(90,t=>pol(homeR(t*TAU),t*TAU));line(160,t=>pol(deadR(t*TAU),t*TAU));for(let c=0;c<3;c++)line(30,t=>{const r0=lerp(homeR(cutA(2450)+c*TAU/3),deadR(cutA(9990)+c*TAU/3),t);return pol(r0,cutA(r0)+c*TAU/3)})};
      g.strokeStyle='rgba(70,35,20,.85)';g.lineWidth=wide?3:7;all();g.strokeStyle='#b0704a';g.lineWidth=wide?1:3;all();
      for(const q of PASSES){const x=X(q.x),y=Y(q.z);if(x<0||y<0||x>w||y>h)continue;const near_=seen.has(tk(Math.round(q.x/S),Math.round(q.z/S)));if(!near_&&zoom>1)continue;const s=wide?2.5:5;g.fillStyle=near_?'#ffd84a':'#e3cf9f';g.beginPath();g.arc(x,y,s,0,7);g.fill();g.lineWidth=1.2;g.strokeStyle=INK;g.stroke()}
      if(zoom)[[0,1500],[1.85,6100],[6.02,6100],[3.95,6100],[2.36,15300]].forEach(([a,r],i)=>{const[x,z]=pol(r,a),open=Biomes.open(i),u=X(x),v=Y(z);if(u<30||v<14||u>w-30||v>h-20)return;names.push([LANDS[i].replace('The ','')+(open?'':' (no gear)'),clamp(u,60,w-60),v])})}
    const on=(x,y)=>x>-9&&y>-9&&x<w+9&&y<h+9,found=new Set(save.found);
    if(zoom<2)for(const q of SHOPS){const x=X(q.x),y=Y(q.z);if(!on(x,y)||!(seen.has(tk(q.i,q.j))||found.has('s'+q.n)))continue;const s=wide?1.7:4;g.fillStyle=INK;g.fillRect(x-s-1.2,y-s-1.2,s*2+2.4,s*2+2.4);g.fillStyle='#ff9a3c';g.fillRect(x-s,y-s,s*2,s*2)}
    for(const q of PLACES){const x=X(q.x),y=Y(q.z);if(!on(x,y))continue;if(q.id==='fort'&&(found.has(q.n)&&zoom<2||Regions.litPlace(q)&&zoom<2||!wide&&seen.has(tk(Math.round(q.x/S),Math.round(q.z/S))))){const o=save.forts.includes(q.n),s=wide?2.2:5;g.fillStyle=INK;g.fillRect(x-s-1.3,y-s-1.3,s*2+2.6,s*2+2.6);g.fillStyle=o?'#7fae58':'#c2452d';g.fillRect(x-s,y-s,s*2,s*2);if(!wide){g.strokeStyle='#f0dfb6';g.lineWidth=1.6;g.strokeRect(x-2,y-2,4,4);label(q.name,clamp(x,38,w-38),y-9)}}
      else if((found.has(q.n)||Regions.litPlace(q))&&zoom<2){dot(x,y,wide?1.9:4,'#8f5636');if(!wide)label(q.name,clamp(x,38,w-38),y-8)}else if(!wide&&q.id!=='fort'&&seen.has(tk(Math.round(q.x/S),Math.round(q.z/S))))label('?',x,y+4,16)}
    for(const c of G.caches)if(!c.got&&!c.boss){let x=X(c.x),y=Y(c.z);x=clamp(x,8,w-8);y=clamp(y,8,h-8);dot(x,y,wide?3:5,'#3fb6c8')}
    {const x=clamp(X(HAVEN.x),9,w-9),y=clamp(Y(HAVEN.z),9,h-9);g.fillStyle=INK;g.beginPath();g.moveTo(x,y-9);g.lineTo(x+8,y-1);g.lineTo(x+6,y+7);g.lineTo(x-6,y+7);g.lineTo(x-8,y-1);g.fill();g.fillStyle='#7fae58';g.beginPath();g.moveTo(x,y-6);g.lineTo(x+5.4,y-.6);g.lineTo(x+4,y+5);g.lineTo(x-4,y+5);g.lineTo(x-5.4,y-.6);g.fill()}
    if(icons)icons();
    for(const q of Regions.posts()){const x=X(q.x),y=Y(q.z);if(on(x,y)){g.fillStyle=INK;g.beginPath();g.moveTo(x,y-9);g.lineTo(x+8,y+5);g.lineTo(x-8,y+5);g.fill();g.fillStyle='#7fd070';g.beginPath();g.moveTo(x,y-5.6);g.lineTo(x+5,y+3.2);g.lineTo(x-5,y+3.2);g.fill()}}
    // people, views and hidden things you know about
    if(zoom<2)for(const[o,t,n]of Finds.chart()){const x=X(o.x),y=Y(o.z);if(!on(x,y))continue;if(t==='k'){label('★',x,y+6,wide?15:22)}else{dot(x,y,wide?2.6:5,t==='p'?'#ff9ad0':'#fff6e0');if(!wide&&n)label(n,clamp(x,38,w-38),y-9)}}
    if(G.job){const x=clamp(X(G.job.x),9,w-9),y=clamp(Y(G.job.z),9,h-9);g.fillStyle=INK;g.beginPath();g.moveTo(x,y-9);g.lineTo(x+9,y);g.lineTo(x,y+9);g.lineTo(x-9,y);g.fill();g.fillStyle='#ffd84a';g.beginPath();g.moveTo(x,y-6);g.lineTo(x+6,y);g.lineTo(x,y+6);g.lineTo(x-6,y);g.fill()}
    g.save();g.translate(X(p.x),Y(p.z));g.rotate(-p.h);g.fillStyle='#fff3d6';g.strokeStyle=INK;g.lineWidth=2.4;g.beginPath();g.moveTo(0,-10);g.lineTo(7,8);g.lineTo(0,4);g.lineTo(-7,8);g.closePath();g.stroke();g.fillStyle='#c2452d';g.fill();g.restore();
    for(const[n,x,y]of names)label(n,x,y,13);
    g.font='12px '+HAND;g.textAlign='left';if(cv.id!=='bigChart')label(Regions.share()+'% explored',46,h-7,12);if(cv.id!=='bigChart')label(zoom>1?'tap to zoom in':zoom?'tap for all':'tap for more',w-42,h-7,12);
  }
  return{draw,visit,load,has:k=>seen.has(k),get size(){return seen.size},view(z){zoom=z;wide=zoom>0},at:(x,y)=>[sheet.cx-(x-sheet.w/2)/sheet.k,sheet.cz+(sheet.h/2-y)/sheet.k],flip(cv){zoom=(zoom+1)%3;wide=zoom>0;draw(cv)}};
})();
