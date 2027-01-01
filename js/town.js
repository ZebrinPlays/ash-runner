// Haven itself: a small town behind the gate. It stands at true size on the ground, so it can be driven (and one day walked) through.
// Between runs it is the main menu: tap a building, the view glides over to it and its card opens.
const Town=(()=>{
  const HP=Math.PI/2,CAM={x:-18,y:12.5,z:-13};// the overview camera looks straight down -z
  const GOLD='#ffc870',road=z=>roadV(0,z);
  // x,z: middle of the front; w,h,d: size; eye: [angle, distance, height, look-at height] of the close view
  const SITE_={
    garage:{n:'Garage',x:-42.5,z:-51,w:14,h:7.2,d:10,car:[-41.6,-44.6,.5]},
    board:{n:'Bounty board',x:-8.6,z:-40,w:8,h:6.2,d:1.4,eye:[.3,9.5,2.6,3]},
    crew:{n:'Bunkhouse',x:-18,z:-74,w:14,h:7.4,d:5,eye:[.3,15,3,3.4]},
    paint:{n:'Paint shop',x:13,z:-60,w:13,h:6.4,d:9,car:[10.6,-54.2,.35]},
    map:{n:'Map room',x:21,z:-79,w:7,h:16.5,y0:8.6,d:7,eye:[-.62,15.5,9.5,11]},
    badges:{n:'Trophy hall',x:5.5,z:-76,w:11,h:10.5,d:10,eye:[-.3,16,3,4.6]},
    lot:{n:'Car lot',x:4.6,z:-45.5,w:10.5,h:3.6,d:5,car:[6,-39.5,.45]},
    roam:{n:'Open road',x:road(-88),z:-88,w:21,h:8.6,d:2,eye:[.1,26,3,4]}};
  const FAR=['roam','map','crew','badges','paint','garage','lot','board'];// drawn and tapped back to front

  // ---- the buildings. Every one is a list of parts, front facing +z, standing on the ground at the middle of its front ----
  const pane=(w,h)=>B(w,h,.12),prism=(w,h,d)=>{const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(0,h);s.lineTo(w/2,0);const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d);return g};
  const S_={
    garage(P,L){// an old aircraft shelter, half round, one end open
      P.push([C(7,7,10,20),'#7d6b5c',0,-.1,-5,HP]);for(const z of[-.2,-2.6,-5,-7.4,-9.8])P.push([C(7.14,7.14,.34,20),'#5c4c41',0,-.1,z,HP]);
      P.push([B(14.6,1,10.4),'#4a3d35',0,-.1,-5],[B(8.6,4.9,.5),'#17100e',0,2.45,.02],[B(9.4,.55,.7),'#a93620',0,5.1,.25],[B(9.1,.5,.5),'#8c2b1b',0,4.65,.2]);for(const s of[-1,1])P.push([B(.5,5,.6),'#c78f34',s*4.5,2.5,.25],...[.6,1.8,3,4.2].map(y=>[B(.54,.45,.64),'#241a17',s*4.5,y,.25,0,0,.3]));
      // inside: a bench, a shelf and a hoist, lit from above
      P.push([B(6,.2,1),'#6d5038',-.6,1.3,.35],[B(.2,1.3,.7),'#4a3626',-3.2,.65,.35],[B(.2,1.3,.7),'#4a3626',2,.65,.35],...[-2.6,-1.7,-.6,.5,1.4].map((x,i)=>[B(.5,.35+i%3*.2,.5),['#a93620','#4c7f7a','#c78f34'][i%3],x,1.6,.35]),[B(7,.14,.5),'#5c4c41',0,3.1,.4],...[-2.9,-2.1,-1.2,.1,1,2.2].map((x,i)=>[C(.24,.24,.5,7),['#8b7d70','#5b6b60','#8d4226'][i%3],x,3.45,.4]));
      L.push([B(5,.16,.2),GOLD,0,4.3,.45],[C(.5,.5,.14,12),GOLD,0,6,.12,HP]);P.push([C(.66,.66,.1,12),'#2b1a17',0,6,.08,HP]);
      // wrench over the door, lean-to, tyres, hoist, drums
      P.push([B(.34,.34,4),'#d8c9ae',-1.9,6.5,.3,0,HP,.05]);
      P.push([B(3.6,3.2,5),'#6b4b3a',-8.4,1.6,-5.4],[B(4.1,.25,5.6),'#8b7d70',-8.5,3.4,-5.3,0,0,.14],[B(1.3,2.2,.1),'#1c1311',-8.2,1.1,-2.86]);
      for(const[x,z,n]of[[5.9,.9,4],[7,.3,3],[-6.3,1,2]])for(let i=0;i<n;i++)P.push([new T.TorusGeometry(.5,.22,6,12),i%2?'#1d1715':'#2c2420',x+(i%2)*.1,.22+i*.4,z,HP]);
      P.push([C(.1,.1,4.4,6),'#c78f34',-5.9,2.2,2.6],[B(2.6,.18,.18),'#c78f34',-4.8,4.4,2.6],[C(.03,.03,1.5,4),'#2b1d18',-3.7,3.6,2.6],[B(.9,.8,.7),'#4b5250',-3.7,2.5,2.6,.1,.4],[C(.42,.42,1.15,10),'#a8321c',6.6,.58,2],[C(.42,.42,1.15,10),'#4c7f7a',7.5,.58,1.5]);
      P.push([C(.2,.2,3,7),'#3a2f29',3.4,7.2,-6],[C(.34,.2,.3,7),'#3a2f29',3.4,8.8,-6])},
    board(P,L){// big planks under a little roof, thick with paper
      for(const s of[-1,1])P.push([C(.2,.28,6,7),'#4a3328',s*3.7,2.7,-.3],[B(.9,.5,.9),'#5c4c41',s*3.7,.1,-.3],[B(.16,.16,2.4),'#4a3328',s*3.7,1.1,-1.2,.7]);
      for(let i=0;i<5;i++)P.push([B(7.4,.78,.2),['#80603a','#6d5130','#8a6a48'][i%3],(i%2)*.1,1.5+i*.8,-.2,0,0,(i%3-1)*.008]);P.push([B(8.6,.22,2),'#8c2b1b',0,5.95,.45,.34],[B(8.6,.22,1.4),'#a93620',0,5.95,-.9,-.4],[B(8.7,.2,.2),'#2b1a17',0,6.3,-.35]);
      const r=seeded(77);for(let i=0;i<19;i++){const x=-3+(i%7)*1+(r()-.5)*.3,y=1.75+(i/7|0)*1.2+(r()-.5)*.3,w=.6+r()*.3,h=.75+r()*.25,t=(r()-.5)*.24;P.push([B(w,h,.04),['#f0dfb6','#e6cf96','#f6ecd2','#dcb878'][i%4],x,y,-.05+r()*.03,0,0,t],[B(w*.7,.09,.05),i%5===2?'#a93620':'#5a4334',x,y+h*.28,-.02,0,0,t],[B(w*.55,.26,.05),i%3?'#8f7a5c':'#4c3a33',x,y-.05,-.02,0,0,t])}
      P.push([new T.IcosahedronGeometry(.42,1),'#e6d8bd',0,5.35,.2],[B(.16,.18,.1),'#1a1210',-.15,5.36,.58],[B(.16,.18,.1),'#1a1210',.15,5.36,.58],[C(.04,.1,1.1,5),'#e6d8bd',-.75,5.6,.1,0,0,1],[C(.04,.1,1.1,5),'#e6d8bd',.75,5.6,.1,0,0,-1]);
      for(const s of[-1,1]){P.push([C(.03,.03,.5,4),'#2b1a17',s*3.2,5.1,.9],[C(.2,.24,.1,8),'#2b1a17',s*3.2,4.84,.9]);L.push([C(.15,.18,.36,8),GOLD,s*3.2,4.6,.9])}
      P.push([B(1.7,.14,.6),'#6d5130',2.6,.55,1.8],[B(.12,.5,.5),'#4a3328',2,.25,1.8],[B(.12,.5,.5),'#4a3328',3.2,.25,1.8])},
    crew(P,L){// a bus with a caravan on its roof
      P.push([B(13,3,3.6),'#c08a2e',0,2,-2],[B(13.1,.35,3.7),'#7d4a1c',0,1,-2],[B(12.7,.2,3.5),'#a87424',0,3.56,-2],[B(12,1.05,.1),'#2a1d18',0,2.55,-.19]);for(const x of[-4.6,4.4])P.push([C(.75,.75,.4,11),'#1a1311',x,.7,-.25,HP],[C(.34,.34,.44,8),'#77685a',x,.7,-.22,HP]);P.push([B(1.3,2.5,.12),'#4c3a33',.2,1.75,-.15]);
      for(let i=0;i<6;i++){const x=-5.2+i*1.95+(i>2?.5:0);(i===1||i===4?P:L).push([pane(1.35,.8),i===1||i===4?'#8a5a4a':GOLD,x,2.55,-.12]);P.push([B(.4,.85,.1),['#a93620','#4c7f7a','#d8c9ae'][i%3],x-.5,2.55,-.06])}
      P.push([B(8.4,2.5,3.3),'#4c7f7a',-1.6,5,-2.1],[B(8.5,.5,3.4),'#d8c9ae',-1.6,4.1,-2.1],[B(8,.35,3),'#d8c9ae',-1.6,6.4,-2.1],[B(1,1.8,.1),'#7d2f1a',1.7,4.8,-.42]);for(const x of[-4.4,-2.4,-.4])L.push([pane(1.2,.85),GOLD,x,5.3,-.4]);
      // porch, rail, stairs, stove pipe, flower tubs
      P.push([B(4.4,.18,3),'#80603a',4.6,3.75,-1.9],...[2.6,4.5,6.5].map(x=>[B(.12,1.1,.12),'#4a3328',x,4.3,-.5]),[B(4.2,.12,.12),'#4a3328',4.6,4.85,-.5],[B(.9,.2,4.6),'#6d5130',7.1,1.9,.6,.95],[C(.14,.14,2.2,6),'#2b211d',-4.6,7.4,-2.6],[C(.24,.14,.25,6),'#2b211d',-4.6,8.6,-2.6],[B(1.2,.45,.5),'#8a5a4a',-2.6,.25,.4],[B(1.2,.45,.5),'#8a5a4a',2.6,.25,.4],...[-3,-2.6,-2.2,2.2,2.6,3].map(x=>[new T.IcosahedronGeometry(.24,0),'#6c8442',x,.6,.4]),[B(2.6,.1,1.1),'#a93620',.2,3.25,.4,.25])},
    paint(P,L){// every wall a colour somebody was testing
      P.push([B(13,5.2,9),'#cbb58c',0,2.6,-4.5],[B(13.5,.3,9.5),'#4a3d35',0,5.3,-4.5],[B(13.4,.9,.3),'#4c7f7a',0,5.75,.1],[B(6.6,4,.3),'#17100e',-2.4,2,.02],[B(7.1,.35,.5),'#4a3d35',-2.4,4.15,.1]);
      const c=['#a93620','#e0803a','#ffc24a','#6c8442','#4c7f7a','#5d8fb0','#7a4a6a'];c.forEach((q,i)=>{P.push([B(.62,5.1,.1),q,1.75+i*.66,2.6,.04],[B(.3,.5+i%3*.5,.12),q,1.7+i*.66,.1-.02,.05],[C(.4,.4,1,10),q,1.9+i*.72,.5,1.2+(i%2)*.5],[C(.36,.36,.06,10),'#f0dfb6',1.9+i*.72,1.02,1.2+(i%2)*.5],[B(.95,.95,.2),q,-5.8+i*1.9,5.75,.2,0,0,.785])});
      for(let i=0;i<8;i++)P.push([B(.84,.1,2),i%2?'#f0dfb6':'#a93620',-5.35+i*.84,4.1,1,.35]);P.push([B(.1,4,.1),'#4a3328',-5.6,2,1.9],[B(.1,4,.1),'#4a3328',.9,2,1.9]);
      L.push([B(5,.14,.2),'#fff0c8',-2.4,3.6,.25],[B(.14,3,.14),'#fff0c8',-5.4,1.9,.2]);P.push([B(1.6,1.6,.1),'#e0803a',-3.6,1.5,.2,0,0,.1],[B(1.2,1.2,.1),'#4c7f7a',-1.4,1.3,.2,0,0,-.1],[C(.5,.5,2.2,9),'#77685a',4,6.4,-5],[C(.7,.5,.4,9),'#77685a',4,7.6,-5])},
    map(P,L){// a lookout on legs with a wireless mast
      for(const a of[-1,1])for(const b of[-1,1])P.push([B(.45,10,.45),'#5a4334',a*2.5,4.9,b*2.5-3.2,b*.05,0,-a*.05]);for(const y of[2.4,5.6])for(const b of[-1,1])P.push([B(6.2,.22,.22),'#6d5130',0,y,b*2.6-3.2,0,0,y>3?.55:-.55],[B(.22,.22,6.2),'#6d5130',b*2.6,y,-3.2,y>3?.55:-.55]);
      P.push([B(7,.35,7),'#6d5130',0,9.7,-3.2],[B(5.2,3.2,5.2),'#8f5636',0,11.4,-3.2],[B(5.3,.4,5.3),'#4a3328',0,10.1,-3.2],[new T.ConeGeometry(4.7,2.2,4),'#4c6a66',0,14.1,-3.2,0,.785],[B(3.4,.1,1.2),'#f0dfb6',0,13.05,-.2,.5]);
      for(const a of[-1,1])P.push([B(.12,1,.12),'#4a3328',a*3.4,10.3,.2],[B(.12,.12,6.8),'#4a3328',a*3.4,10.8,-3.2]);P.push([B(6.9,.12,.12),'#4a3328',0,10.8,.2]);L.push([pane(1.6,1.3),GOLD,-1.3,11.7,-.56],[pane(1.6,1.3),GOLD,1.3,11.7,-.56],[B(.12,1.3,3),GOLD,-2.64,11.7,-3.2]);
      P.push([C(.07,.12,5.5,5),'#3a2f29',1.2,16.6,-3.2],[C(.03,.03,2.2,4),'#3a2f29',1.2,18,-3.2,0,0,HP],[C(1.3,.3,.5,12),'#d8c9ae',-1.8,14.9,-2.2,1,0,.3],[B(.9,.1,.1),'#6d5130',0,1,-.2],...Array.from({length:12},(_,i)=>[B(1,.1,.1),'#6d5130',0,.6+i*.8,-.35]),[B(.1,10,.1),'#4a3328',-.55,4.9,-.35],[B(.1,10,.1),'#4a3328',.55,4.9,-.35]);L.push([new T.IcosahedronGeometry(.22,0),'#ff5a34',1.2,19.4,-3.2]);
      P.push([B(3.6,2.3,3.4),'#6b4b3a',.2,1.1,-3.4],[B(4.2,.2,4),'#8b7d70',.2,2.4,-3.3,.08])},
    badges(P,L){// an old chapel, now full of hubcaps and horns
      P.push([B(10,5.6,10),'#b09a78',0,2.8,-5],[prism(11.4,3.6,11),'#5d3226',0,5.6,.5],[prism(9.8,3,.3),'#b09a78',0,5.6,.62],[B(10.3,.5,10.3),'#5c4c41',0,.2,-5],[B(2.6,3.6,.3),'#5d3226',0,1.8,.1],[B(.1,3.4,.34),'#2b1a17',0,1.7,.12],[B(3.2,.4,.6),'#5c4c41',0,3.8,.2],[B(4,.3,1.4),'#7d6b5c',0,.1,1]);
      P.push([B(2.4,3,2.4),'#8f7a5c',0,9.4,-3],[new T.ConeGeometry(2,2.6,4),'#5d3226',0,12.1,-3,0,.785],[B(1.3,1.6,.1),'#241a17',0,9.5,-1.78],[C(.36,.5,.6,8),'#c78f34',0,9.4,-1.9]);
      for(const s of[-1,1]){L.push([pane(1.1,2.1),'#ffb85a',s*3.2,2.9,.06]);P.push([B(1.3,.14,.2),'#5d3226',s*3.2,2.9,.12],[B(.14,2.2,.2),'#5d3226',s*3.2,2.9,.12],[B(1,.16,.16),'#5c4c41',s*4.9,4.9,.2])}
      // the big star, a row of hubcaps and a skull with horns
      for(let i=0;i<5;i++){const a=i*Math.PI*2/5;P.push([new T.ConeGeometry(.42,1.1,4),'#ffc24a',Math.sin(a)*.6,7+Math.cos(a)*.6,.85,0,0,-a])}P.push([C(.42,.42,.2,5),'#ffc24a',0,7,.82,HP],...[-4.1,-2,2,4.1].map(x=>[C(.48,.48,.14,12),'#c9c0ae',x,4.9,.15,HP]),...[-4.1,-2,2,4.1].map(x=>[C(.2,.2,.18,8),'#77685a',x,4.9,.17,HP]),[new T.IcosahedronGeometry(.5,1),'#e6d8bd',0,4.6,.4],[C(.05,.14,1.6,5),'#c9b594',-1,5,.35,0,0,1.1],[C(.05,.14,1.6,5),'#c9b594',1,5,.35,0,0,-1.1])},
    lot(P,L){// cars under tarps, flags overhead
      const tarp=(x,c,w,h,l,cab)=>{P.push([B(w,h*.62,l),c,x,h*.34,-2.4],[B(w*.84,h*.5,l*cab),c,x,h*.8,-2.7],[B(w+.14,.14,l+.14),'#3a2f29',x,.12,-2.4],[B(w+.06,.08,.08),'#d8c9ae',x,h*.5,-2.4+l/2]);for(const s of[-1,1])for(const z of[-1,1])P.push([C(.44,.44,.3,9),'#1a1311',x+s*(w/2-.1),.42,-2.4+z*l*.3,0,0,HP])};
      tarp(-3.5,'#5b6b60',2.1,1.7,4.6,.45);tarp(0,'#8a6a48',2.3,2.3,4.8,.66);tarp(3.5,'#7a3a28',2.1,1.5,4.9,.4);
      for(const x of[-5.2,5.2])P.push([C(.1,.14,4,6),'#4a3328',x,1.9,.4],[B(.5,.4,.5),'#5c4c41',x,.15,.4]);P.push([B(10.4,.05,.05),'#2b1a17',0,3.7,.4]);for(let i=0;i<11;i++)P.push([new T.ConeGeometry(.26,.6,3),['#a93620','#ffc24a','#4c7f7a','#f0dfb6'][i%4],-4.8+i*.96,3.4,.4,Math.PI,.5])},
    roam(P,L){// the way out at the back of town
      for(const s of[-1,1]){P.push([B(1.6,7.4,1.6),'#6d4a38',s*9.4,3.6,0],[B(2,.4,2),'#2b1f1a',s*9.4,7.4,0]);for(let i=0;i<5;i++)P.push([new T.TorusGeometry(.95,.36,6,12),i%2?'#1d1715':'#2c2420',s*9.4,.36+i*.66,1.4,HP]);P.push([C(.04,.04,.6,4),'#2b1a17',s*6.6,6.1,0]);L.push([C(.26,.3,.6,8),GOLD,s*6.6,5.6,0])}
      P.push([B(20,.5,.5),'#4a3328',0,6.6,0],[B(20,.3,.4),'#4a3328',0,8.5,0],[B(13,1.7,.3),'#4c7f7a',-.6,7.55,.1],[B(.3,1.7,.34),'#f0dfb6',-4.6,7.55,.14],[B(6.4,.42,.2),'#f0dfb6',-.8,7.55,.3],[B(1.9,.42,.2),'#f0dfb6',2.1,7.98,.3,0,0,-.6],[B(1.9,.42,.2),'#f0dfb6',2.1,7.12,.3,0,0,.6])}};
  // one person: coat, trousers, skin, hat; arm 1 waves, 2 works
  const figure=(P,x,z,ry,coat,hat='#4a3a30',arm=0,skin='#c98f6a',s=1)=>{const c=Math.cos(ry),q=Math.sin(ry),at=(g,k,a,y,b,rx=0,rz=0)=>{g.scale(s,s,s);P.push([g,k,x+(a*c+b*q)*s,y*s,z+(-a*q+b*c)*s,rx*c,ry,rz])};
    at(B(.24,.8,.27),'#2b221d',-.16,.4,0);at(B(.24,.8,.27),'#3a2f29',.16,.4,0);at(B(.7,.84,.4),coat,0,1.2,0);at(B(.72,.14,.42),'#2b1a17',0,.84,0);at(new T.IcosahedronGeometry(.24,1),skin,0,1.84,0);at(B(.52,.12,.52),hat,0,2.02,0);at(B(.32,.18,.32),hat,0,2.14,0);at(B(.17,.75,.19),coat,-.44,arm===1?1.95:1.2,0,0,arm===1?.35:-.12);at(B(.17,.75,.19),coat,.44,1.2,arm===2?.25:0,arm===2?-.9:0,.12)};

  // ---- yard: lamps, a fire, washing, a market stall and the people who are always about ----
  const LAMPS=[[road(-47)-8.2,-47],[road(-62)+8.4,-62],[road(-79)-8,-79],[-1.5,-57],[22,-47]],FIRE=[-5,-61];
  function yard(){const P=[],L=[];
    for(const[x,z]of LAMPS){P.push([C(.09,.14,5.2,6),'#3a2f29',x,2.5,z],[B(1,.1,.1),'#3a2f29',x+.4,5,z],[C(.1,.34,.3,8),'#2b1a17',x+.85,4.9,z]);L.push([C(.2,.24,.28,8),GOLD,x+.85,4.65,z])}
    const[fx,fz]=FIRE;for(let i=0;i<7;i++){const a=i*.9;P.push([B(.45,.35,.4),'#5c4c41',fx+Math.cos(a)*.95,.12,fz+Math.sin(a)*.95,.1,a,.1])}for(let i=0;i<4;i++)P.push([C(.1,.12,1.3,5),'#2b1d18',fx,.3,fz,1.1,i*1.57,0]);L.push([new T.ConeGeometry(.4,1,6),'#ff8a2a',fx,.7,fz],[new T.ConeGeometry(.22,.8,5),'#ffd27a',fx+.1,.7,fz+.1]);
    for(const a of[.5,2.3,4.2])P.push([C(.26,.26,2,7),'#5a4334',fx+Math.cos(a)*2.7,.25,fz+Math.sin(a)*2.7,HP,0,-a]);
    figure(P,fx-2.3,fz-1.1,1.1,'#7a3a28','#3a2f29',2);figure(P,fx+2.2,fz+1.3,-2,'#5f7340','#8a5a2c');figure(P,fx+.6,fz+2.6,Math.PI,'#8a6a48','#4a3a30',0,'#8f5f42',.72);
    // washing: bunkhouse to a pole, and a second line by the trophy hall
    for(const[x0,x1,z,y]of[[-10.6,-2.2,-72.4,3.4],[11.4,17.6,-71,3.2]]){for(const x of[x0,x1])P.push([C(.07,.1,y+.3,5),'#4a3328',x,y/2,z]);P.push([B(x1-x0,.04,.04),'#2b1a17',(x0+x1)/2,y,z]);const n=(x1-x0)/1.25|0;for(let i=0;i<n;i++){const h=.8+(i*7%4)*.22;P.push([B(.85,h,.05),['#f0dfb6','#a93620','#5d8fb0','#d8c9ae','#c78f34','#6c8442'][(i*5+(x0|0)+60)%6],x0+.9+i*1.2,y-h/2,z,.06*(i%3-1),0,.03*(i%2?1:-1)])}}
    // market stall with jars and roots, and its keeper
    {const x=-1,z=-50.5;for(const a of[-1.7,1.7])for(const b of[-.8,.8])P.push([B(.12,2.6+(b<0?.4:0),.12),'#4a3328',x+a,1.3,z+b]);for(let i=0;i<7;i++)P.push([B(.56,.08,2.3),i%2?'#f0dfb6':'#4c7f7a',x-1.68+i*.56,2.8,z,.18]);P.push([B(3.6,.9,.9),'#80603a',x,.45,z+.5]);for(let i=0;i<8;i++)P.push([i%2?C(.15,.15,.34,7):new T.IcosahedronGeometry(.18,0),['#6c8442','#c78f34','#a93620','#8b7d70'][i%4],x-1.5+i*.42,1.07,z+.5]);figure(P,x+.3,z-.5,0,'#a06a8a','#d8c9ae')}
    // clutter, kept off the road
    for(const[x,z,c]of[[-31.4,-37,'#a8321c'],[-32.4,-37.6,'#4c7f7a'],[19.4,-58.4,'#c78f34'],[-3.4,-41.2,'#5b6b60']])P.push([C(.42,.42,1.15,10),c,x,.58,z]);for(const[x,z,s,a]of[[-1.6,-41.4,1.2,.3],[-.5,-41.9,.9,.8],[-26.6,-75.6,1.3,.2],[-26.4,-75.4,.9,.5],[-50,-44,1.4,.4],[12,-44.2,1.1,.3],[20,-50,1.3,.2]])P.push([B(s,s,s),'#80603a',x,s/2+(s===.9&&x<-20?1.3:0),z,0,a]);
    figure(P,-45.8,-47.6,.7,'#3f5a5c','#a93620',2);figure(P,-10.6,-37.6,2.9,'#8f5636','#3a2f29');figure(P,7.2,-58,.2,'#d8c9ae','#4c7f7a',2);figure(P,-29,-40,.5,'#b0431f','#4a3a30',1);figure(P,-30.1,-40.7,.3,'#c9a24a','#4a3a30',0,'#c98f6a',.62);figure(P,3.6,-40.6,-2.4,'#5a4a6a','#2b1a17');
    return[P,L]}
  const build2=(P,L)=>[build(P,.07),build(L,0)];
  const halo=new T.ShaderMaterial({uniforms:{k:{value:1}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float k;void main(){float d=length(u-.5)*2.;float a=pow(max(0.,1.-d),2.);gl_FragColor=vec4(vec3(1.,.55,.2)*a*k,1.);}'});
  // warm pools of light on the ground under every lamp, all in one mesh
  function pools(){const pos=[],uv=[];const add=(x,z,r)=>{for(const[a,b]of[[-1,-1],[-1,1],[1,1],[-1,-1],[1,1],[1,-1]]){pos.push(x+a*r,.12,z+b*r);uv.push((a+1)/2,(b+1)/2)}};for(const[x,z]of LAMPS)add(x+.85,z,7);add(...FIRE,8);add(-42.5,-47,9);add(-8.6,-37,7);add(10.6,-56,8);add(5.5,-72.5,7);add(-18,-71,9);add(road(-88),-86,9);
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeBoundingSphere();return g}
  // called while Haven's piece of the map is being built
  function raise(){
    for(const k in SITE_){const q=SITE_[k],[a,b]=shapeOf('town_'+k,()=>{const P=[],L=[];S_[k](P,L);return build2(P,L.length?L:[[B(.01,.01,.01),GOLD,0,-1,0]])});landmark(a,q.x,q.z);landmark(b,q.x,q.z,0,0,GLOW)}
    const y=terrain(-6,-45),[a,b]=shapeOf('town_yard',()=>build2(...yard()));for(const[g,m]of[[a,MAT],[b,GLOW],[shapeOf('town_pools',pools),halo]]){const o=landmark(g,0,0,0,0,m);o.position.y=y;o.updateMatrix()}
    // what stops a car
    rect(-42.5,-56,7.1,5.1,0,6);rect(-51,-56.4,1.9,2.6,0,3);for(const s of[-3.7,3.7])circle(-8.6+s,-40.3,.4,6);rect(-8.6,-40.2,3.7,.3,0,6);rect(-18,-76,6.6,2,0,6);rect(13,-64.5,6.5,4.5,0,5);rect(21,-82.3,3,3,0,10);rect(5.5,-81,5.2,5.1,0,8);
    for(const x of[-3.5,0,3.5])rect(4.6+x,-47.9,1.1,2.4,0,2);const rx=road(-88);for(const s of[-9.4,9.4])circle(rx+s,-87.4,1.5,8);for(const[x,z]of LAMPS)circle(x,z,.2,5);circle(...FIRE,1.1,1);rect(-1,-50,1.8,.9,0,3)}
  // rescued crew stand around town, one mesh rebuilt when somebody new moves in
  const SPOT={wrench:[-37.2,-49.2,.5],guns:[-12.6,-38.2,2.6],fuel:[-34.9,-52.6,1.2],medic:[-14.6,-71.4,.2],tread:[-47.6,-49,.3],radio:[17.4,-77,-.3],rocket:[2.6,-73.4,.4],boost:[1.6,-43.6,-.5],trade:[1.8,-51,-.6]};
  let folk=null,folkKey='';
  function crowd(){const k=save.crew.join();if(k===folkKey&&folk)return;folkKey=k;if(folk){scene.remove(folk);folk.geometry.dispose();folk=null}const P=[];CREW.forEach((c,i)=>{if(!save.crew.includes(c.id))return;const[x,z,r]=SPOT[c.id]||[-14+i,-66,0];figure(P,x,z,r,c.c,c.c==='#4a3a30'?'#8a6a48':'#4a3a30',i%3===0?1:i%3,i%2?'#c98f6a':'#8f5f42',1.06)});if(!P.length)return;folk=new T.Mesh(build(P,.05),MAT);folk.position.y=terrain(-6,-45);folk.castShadow=folk.receiveShadow=true;scene.add(folk)}

  // ---- the view ----
  let at='',pan=0,t0=0,from=null,now_=null,key='';
  const home=(W,H)=>{const f=Math.max(W*.52,H*.46),lim=Math.max(0,318*f/360-W/2);pan=clamp(pan,-lim,lim);return{x:CAM.x,y:terrain(-6,-45)+CAM.y,z:CAM.z,yaw:0,pitch:0,cx:W/2+pan,hor:H*(W>H?.225:.34),f}};
  function shotOf(k,W,H){const q=SITE_[k],y=terrain(-6,-45),land=W>H*1.25,o={};let tx,ty,tz,a,r,h;
    if(q.car){a=(k==='paint'?.5:.62)+Math.sin(shown*.12)*.32;r=land?5.9:7;[tx,tz]=q.car;ty=.85;h=2.1}else{let e=q.eye;[a,r,h,ty]=e;tx=q.x;tz=q.z;a+=Math.sin(shown*.15)*.05;if(!land)r*=1.25}
    o.x=tx+Math.sin(a)*r;o.z=tz+Math.cos(a)*r;o.y=y+h;const dx=tx-o.x,dz=tz-o.z;o.yaw=Math.atan2(-dx,-dz);o.pitch=Math.atan2(ty-h,Math.hypot(dx,dz));o.cx=W*(land?.24:.5);o.hor=H*(land?.56:.21);o.f=land?H*(q.car?1.05:.95):W*.95;return o}
  // one line in draw() calls this. Answers false when Haven is not what is on screen
  function pose(W,H){
    if(G.mode!=='garage'){at='';now_=null;return false}
    const y=terrain(-6,-45),goal=at?shotOf(at,W,H):home(W,H),c=(at==='paint'||at==='lot'?SITE_[at]:SITE_.garage).car;let s=goal;
    if(from){const k=Math.min(1,(performance.now()-t0)/520),e=k*k*(3-2*k);s={};for(const i in goal)s[i]=lerp(from[i],goal[i],e);if(k>=1)from=null}
    now_=s;hero.position.set(c[0],y,c[1]);hero.rotation.set(0,c[2],0);camera.position.set(s.x,s.y,s.z);camera.rotation.set(s.pitch,s.yaw,0,'YXZ');lens(s.cx,s.hor,s.f,W,H);
    halo.uniforms.k.value=(mood.lamp>.8?.62:mood.lamp>.2?.4:mood===MOODS[1]?.07:.26)*(.95+.05*Math.sin(shown*9));
    if(Math.random()<.14){const[x,sy,z]=pick([[-39.1,9,-57],[-22.6,8.8,-76.6],[17,7.8,-65],[FIRE[0],1.4,FIRE[1]]]);puff(x,y+sy,z,{life:4.5,vx:.5+rr2(.2),vy:1.2,vz:rr2(.2),s:.3,s1:2.2,a:.28,c:mood.lamp>.5?'#4a4a55':'#8a7a70'})}if(Math.random()<.2)puff(FIRE[0]+rr2(.3),y+.8,FIRE[1]+rr2(.3),{life:.9,vx:rr2(.4),vy:2,vz:rr2(.4),s:.06,s1:.02,a:.9,add:1,c:'#ffb04a',k:2});
    if(document.body.dataset.screen==='town'){const k=[W,H,pan|0,UI.k,$('town').dataset.v].join();if(k!==key){key=k;signs(W,H)}}
    return true}
  // ---- signs: each button covers its whole building, the name hangs on top ----
  const NEWS={garage:()=>Biomes.can()||Craft.ready()||Object.keys(UP).some(k=>save.up[k]<5&&COST[save.up[k]]<=save.bank),paint:()=>paints()>(save.seen.paint??1),crew:()=>save.crew.length>(save.seen.crew??0),badges:()=>tro()>(save.seen.badges??0),lot:()=>lot()&&!!(Rides.news&&Rides.news())};
  const tro=()=>save.badges.length+Finds.total(),paints=()=>Regions.R().p.length+Regions.R().c.length,lot=()=>typeof Rides!=='undefined'&&!!Rides.open;
  function signs(W,H){const s=home(W,H),el=$('town'),cs=getComputedStyle(el),L=parseFloat(cs.paddingLeft),R=W-parseFloat(cs.paddingRight),y=CAM.y,put=[];
    for(const k of FAR){const q=SITE_[k],b=$('b_'+k);b.hidden=k==='lot'&&!lot()||!opened(k);if(b.hidden)continue;const d=CAM.z-q.z,m=s.f/d,top=s.hor-(q.h-y)*m,bot=s.hor+(y-(q.y0||0))*m;let x0=s.cx+(q.x-q.w/2-s.x)*m,x1=s.cx+(q.x+q.w/2-s.x)*m,y0=Math.min(top,bot-46),y1=bot;if(x1-x0<64){const c=(x0+x1)/2;x0=c-32;x1=c+32}
      const st=b.style;st.left=x0+'px';st.top=y0+'px';st.width=x1-x0+'px';st.height=y1-y0+'px';b.classList.toggle('new',!!(NEWS[k]&&NEWS[k]()));
      const tag=b.firstElementChild;tag.style.transform='';const w=tag.offsetWidth,h=tag.offsetHeight,c=(x0+x1)/2;let tx=clamp(c-w/2,pan?-1e4:L,pan?1e4:R-w),ty=Math.max(4,y0-h*.72);put.push({tag,x:tx,y:ty,w,h,x0,y0})}
    // names never sit on top of each other: the one further back moves up
    for(let n=0;n<12;n++){let hit=false;for(let i=0;i<put.length;i++)for(let j=i+1;j<put.length;j++){const a=put[i],b=put[j];if(a.x<b.x+b.w+3&&b.x<a.x+a.w+3&&a.y<b.y+b.h+2&&b.y<a.y+a.h+2){hit=true;const up=b.y-a.h-3;up>4?a.y=up:b.y=a.y+a.h+3}}if(!hit)break}
    for(const q of put){q.tag.style.left=q.x-q.x0+'px';q.tag.style.top=q.y-q.y0+'px'}}
  function plate(){const w=Weather.at(save.day).name;$('townDay').textContent='Day '+save.day;$('townSky').textContent=w;$('townBank').textContent=save.bank}
  const seen=(k,n)=>{save.seen[k]=n;store()};
  function glide(k){from=now_;t0=performance.now();at=k}
  function open(){const fresh_=G.mode!=='garage';if(typeof Rides!=='undefined')Rides.leave();hub();G.mode='garage';setMood(MOODS[(save.day-1)%4]);Sound.setMode('menu');if(!save.seen){save.seen={paint:paints(),crew:save.crew.length,badges:tro()};store()}crowd();plate();if(fresh_){from=now_=null;at='';pan=0}else glide('');$('town').dataset.v=(+$('town').dataset.v||0)+1;show('town')}
  // a brand new player's town opens one building at a time, sooner if there is already something inside. Everyone else sees all of it
  const OPENS={garage:1,board:1,map:2,paint:3,roam:4,lot:5,crew:6,badges:7},opened=k=>!save.tut||save.day>=OPENS[k]||k==='crew'&&save.crew.length>0||k==='badges'&&tro()>0||k==='lot'&&save.bank>=3000||k==='paint'&&!!save.seen&&paints()>save.seen.paint;
  // the building that opened today
  const fresh_name=()=>{if(!save.tut||save.day<2)return'';const k=FAR.find(k=>OPENS[k]===save.day);return k||''};
  let busy=0;
  function go(k){if(performance.now()<busy)return;if(G.mode!=='garage'&&k!=='roam')open();busy=performance.now()+250;
    const wait=(fn)=>{glide(k);$('town').hidden=true;setTimeout(()=>{if(G.mode==='garage'&&at===k)fn()},330)};
    if(k==='garage')wait(garage);else if(k==='board'&&newbie()&&save.day===1){const o=Missions.list().find(q=>q.kind==='salvage')||Missions.list()[0];startRun(false,false,o)}else if(k==='board')typeof Missions!=='undefined'?wait(()=>Missions.board()):startRun();else if(k==='lot')wait(()=>Rides.open());else if(k==='roam')Regions.posts().length?wait(()=>Regions.outs()):Kit.go(()=>startRun(true));
    else if(k==='map')wait(()=>{show('maproom');p.x=HAVEN.x;p.z=HAVEN.z;p.h=Math.PI;Regions.room()});
    else wait(()=>{seen(k,k==='paint'?paints():k==='crew'?save.crew.length:tro());$('bookTitle').textContent=SITE_[k].n;$('haven').dataset.b=k;Book.set(k);show('haven')})}
  // the signs and the yard are wired up once; dragging looks around when the town is wider than the screen
  {const el=document.getElementById('town');el.insertAdjacentHTML('afterbegin',FAR.map(k=>`<button class="bld" id="b_${k}"><span>${SITE_[k].n}</span></button>`).join(''));let d=null,moved=0;
    el.addEventListener('pointerdown',e=>{d=SCR.x(e);moved=0});el.addEventListener('pointermove',e=>{if(d===null)return;const m=SCR.x(e)-d;moved+=Math.abs(m);pan+=m;d=SCR.x(e)});for(const v of['pointerup','pointercancel'])el.addEventListener(v,()=>d=null);
    el.addEventListener('click',e=>{const b=e.target.closest('.bld');if(!b||moved>14)return;Sound.init();Sound.play.click();go(b.id.slice(2))})}
  return{open,back:open,go,look:glide,pose,raise,get at(){return at},get fresh(){return fresh_name()},x:-14,z:-55,SITE:SITE_};
})();
