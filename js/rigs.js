// Bodywork of the vehicles that can only be built from blueprints. rides.js hands over its tools and gets the bodies back.
const RIGS=(t)=>{
  const{JUNK,F,box,cyl,ball,donut,cone,turn,tube,spring,plate,sheet,bar,bolt,grade,sum,panel,wheels,axles,flank,lip,lampR,bottles,seats,aerial,guns,tails,motor,grille,rise,clear,dents,paintJob,plates}=t,PI=Math.PI,HP=PI/2;
  // a flat four-cornered panel with some thickness. It always faces away from the middle of the car
  const quad=(a,b,c,d,th=.03)=>{const V=[a,b,c,d].map(v=>new T.Vector3(...v)),n=V[1].clone().sub(V[0]).cross(V[2].clone().sub(V[0]));if(n.lengthSq()<1e-6)n.copy(V[2]).sub(V[0]).cross(V[3].clone().sub(V[0]));n.normalize();const m=V[0].clone().add(V[1]).add(V[2]).add(V[3]).multiplyScalar(.25);if(n.dot(m.sub(new T.Vector3(0,.6,clamp(m.z,-1.4,1.4))))<0){V.reverse();n.negate()}
    const W=V.map(v=>v.clone().addScaledVector(n,-th)),P=[],f=(p,q,r,s)=>{for(const v of[p,q,r,p,r,s])P.push(v.x,v.y,v.z)};f(...V);f(W[3],W[2],W[1],W[0]);for(let i=0;i<4;i++){const j=(i+1)%4;f(V[j],V[i],W[i],W[j])}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();return g};
  const both=(k,g,f)=>{for(const q of[1,-1])k.add(g,typeof f==='function'?f(q):f,0,0,0,0,0,0,q,1,1)};
  return{
    // ---- Billy Goat: a narrow tub slung between four huge wheels, with a cage, a winch and a pair of horns ----
    goat:{Y:1.45,
      hood(k,u){const g=grade(u),[A_,B_,S_]=paintJob(),d=dents(g,3),own=F.paint(panel(u,6,0,A_)),cr=g>2?F.chrome:F.iron;
        k.add(sheet(1.3,1.5,.03,(x,z)=>-.03*Math.pow(x/.65,4)-.03*Math.pow((z+.75)/1.5,2)+d(x,z),16,12),own,0,-.02,1.54);if(g===0)k.add(sheet(.42,.5,.01,(x,z)=>d(x,z),4,4),F.paint(JUNK[2]),.3,.005,1.9,0,.15);
        for(const s of[-1,1]){k.add(box(.07,.05,1.46,.02),F.paint(B_,.7),s*.63,-.0,1.54);for(let i=0;i<5;i++)bolt(k,s*.56,.004,.95+i*.28,.014,0,0);k.add(box(.05,.07,.12,.01),F.steel,s*.66,-.02,2.0);k.add(box(.16,.012,.3,.004),F.dark,s*.34,.012,1.95)}
        if(sum(u)>=9)for(const s of[-1,1])k.add(sheet(.12,1.5,.006,(x,z)=>-.03*Math.pow((z+.75)/1.5,2),2,10),F.paint(S_,.8),s*.17,.004,1.54);motor(k,u,.0,1.42,B_);
        // rope on the drum, and the hook hanging over the nose
        k.add(cyl(.085,.085,.62,16),F.rope,0,-.12,2.52,0,0,HP);for(let i=0;i<9;i++)k.add(donut(.088,.012,5,14),F.rope,-.26+i*.065,-.12,2.52,0,HP);for(const s of[-1,1]){k.add(cyl(.14,.14,.05,16),F.paint('#d99a22',.6),s*.34,-.12,2.52,0,0,HP);k.add(box(.09,.2,.22,.02),F.iron,s*.41,-.16,2.5)}},
      body(k,u){const g=grade(u),[A_,B_,S_]=paintJob(),x=1.02,zs=[1.55,-1.5],s=1.4,Y=this.Y,cg=g>2?F.chrome:g>0?F.paint(B_,.6):F.iron,own=F.paint(panel(u,6,0,A_));wheels(k,u,x,s,zs);k.go(0,rise(u.tires,s),0);axles(k,s,zs,1.9,g);
        for(const q of[-1,1])k.add(box(.11,.16,4.5,.02),F.iron,q*.42,.92,0);k.add(box(1.3,.05,3.2,.02),F.iron,0,1.0,-.5);k.add(box(.9,.05,1.5,.02),F.steel,0,.84,.3);
        // long arms and bright springs: most of what you see between the wheels
        for(const z of zs)for(const q of[-1,1]){bar(k,F.iron,[q*.44,.94,z>0?.55:-.5],[q*.7,.62,z],.07,.07,true);k.go(q*.66,.66,z,0,0,q*.16);k.add(spring(.1,.62,.022,7),F.paint(u.tires>2?'#e8b430':'#c2452d',.2));k.add(cyl(.035,.035,.72,8),F.steel,0,.33,0);k.add(cyl(.075,.075,.05,12),F.iron,0,.64,0);k.out()}
        for(const q of[-1,1]){const L=q<0;
          k.add(plate(c=>{c.moveTo(2.26,1.02);c.lineTo(2.24,Y-.03);c.lineTo(.8,Y-.01);c.lineTo(.8,1.0)},.045),F.paint(panel(u,L?10:3,L?1:4,A_)),q*.64,0,0,0,-HP,0);
          k.add(plate(c=>{c.moveTo(.86,.92);c.lineTo(.84,Y+.02);c.lineTo(.5,Y+.02);c.quadraticCurveTo(.3,1.18,.05,1.18);c.lineTo(-.45,1.18);c.quadraticCurveTo(-.62,1.2,-.66,Y+.04);c.lineTo(-2.0,Y+.04);c.lineTo(-2.08,1.06);c.lineTo(-.9,.92)},.05),F.paint(panel(u,L?6:8,L?2:5,A_)),q*.78,0,0,0,-HP,0);
          k.add(tube([[q*.81,Y+.02,.5],[q*.81,1.2,.24],[q*.81,1.19,-.3],[q*.81,Y+.02,-.62]],.022,6,18),g>2?F.chrome:F.rubber);
          // flat mudguards
          for(const z of zs){const f=F.paint(panel(u,z>0?4:11,L?0:3,B_),.8);k.add(box(.5,.045,.86,.015),f,q*1.0,Y+.06,z);k.add(box(.5,.045,.36,.015),f,q*1.0,Y-.04,z+.56,.5);k.add(box(.5,.045,.36,.015),f,q*1.0,Y-.04,z-.56,-.5);bar(k,F.iron,[q*.7,Y-.1,z],[q*1.1,Y+.04,z],.04,.04,true);for(const a of[-.3,0,.3])bolt(k,q*1.16,Y+.09,z+a,.018,0,0)}
          k.add(tube([[q*.86,.82,.72],[q*.98,.76,.5],[q*.98,.76,-.5],[q*.86,.82,-.72]],.045,8,22),cg);
          // cage
          k.add(tube([[q*.7,Y,.84],[q*.68,1.85,.6],[q*.64,2.26,.3],[q*.64,2.3,0],[q*.64,2.3,-.7],[q*.66,2.1,-1.15],[q*.72,Y+.04,-1.95]],.042,8,44),cg);bar(k,cg,[q*.64,2.29,-.55],[q*.74,Y,-.66],.055,.055,true);bar(k,cg,[q*.66,2.12,-1.1],[q*.74,Y,-.62],.035,.035,true)}
        for(const[z,y]of[[.3,2.26],[-.6,2.3],[-1.15,2.1]])bar(k,cg,[-.64,y,z],[.64,y,z],.05,.05,true);bar(k,cg,[-.68,1.8,-1.55],[.68,1.8,-1.55],.04,.04,true);
        k.add(box(1.5,.05,1.4,.015),F.wood,0,1.12,-1.4);k.add(box(1.56,.42,.05,.02),F.paint(panel(u,9,1,A_)),0,1.28,-2.04);k.add(box(1.5,.34,.06,.02),F.paint(B_,.7),0,Y-.06,.8);
        if(g===0)k.add(sheet(1.24,1.1,.014,(a,b)=>-.06*Math.cos(a*2.4)+.02*Math.sin(b*9),12,8),F.cloth('#8a7350'),0,2.36,-.16);else k.add(sheet(1.26,1.1,.03,(a,b)=>-.05*a*a,8,6),F.paint(panel(u,10,2,A_)),0,2.36,-.16);
        // the roof: a rack, things worth keeping, and the horns
        for(const q of[-1,1])bar(k,F.iron,[q*.6,2.45,.2],[q*.6,2.45,-.72],.03,.03,true);k.add(box(.5,.2,.4,.05),F.cloth('#7d6a45'),-.24,2.5,-.42,0,.2);k.add(cyl(.11,.11,.7,12),F.cloth(S_),.3,2.48,-.5,0,.3,HP);k.add(box(.22,.26,.14,.03),F.paint('#a8321c',.6),.34,2.5,-.1);
        for(const q of[-1,1])k.add(tube([[q*.16,2.36,.34],[q*.34,2.62,.3],[q*.62,2.74,.02],[q*.8,2.6,-.28],[q*.82,2.4,-.26]],.062,8,26),F.bone);for(const q of[-1,1])for(let i=0;i<4;i++)k.add(donut(.066,.012,5,12),F.bone,q*(.27+i*.1),2.53+i*.055,.31-i*.055,0,HP);k.add(box(.4,.14,.12,.03),F.iron,0,2.34,.36);
        if(g>1)for(let i=0;i<4;i++)lampR(k,-.45+i*.3,2.18,.4,.085,g);seats(k,u,1.14,-.16);
        // spare wheel on the tail
        k.go(0,1.52,-2.24,HP);k.add(turn([[.26,-.13],[.5,-.14],[.58,-.08],[.58,.08],[.5,.14],[.26,.13]],26,false),F.rubber);k.add(turn([[.3,-.1],[.24,-.06],[.1,-.07],[.001,-.07]],20),g>2?F.chrome:F.steel);k.out();for(const q of[-1,1])k.add(box(.2,.34,.16,.03),F.paint(q<0?'#5c6b4d':'#a8321c',.7),q*.72,1.34,-2.16);
        k.add(tube([[.72,1.3,1.3],[.8,1.7,1.0],[.78,2.2,.52],[.78,2.44,.44]],.05,8,22),F.dark);k.add(box(.15,.14,.12,.03),F.dark,.78,2.5,.48);
        k.go(0,Y,0);this.hood(k,u);k.out();guns(k,u,Y);k.add(box(1.24,.44,.05,.02),F.paint(panel(u,4,2,B_),.7),0,1.22,2.28);for(let i=0;i<6;i++)k.add(box(.06,.3,.03,.01),F.dark,-.25+i*.1,1.22,2.31);for(const q of g?[-1,1]:[-1])lampR(k,q*.47,1.24,2.34,.12,g);
        k.add(box(1.5,.18,.16,.03),u.armor>3?F.chrome:F.iron,0,.98,2.44);if(u.armor)for(const q of[-1,1]){k.add(tube([[q*.5,1.0,2.5],[q*.46,1.5,2.56],[q*.2,1.62,2.56],[0,1.63,2.56]],.035,8,20),F.iron);k.add(donut(.075,.022,6,14),F.paint('#a8321c',.4),q*.62,.9,2.52)}plates(k,u,.84,1.3,-1.3,.3,.9,B_);if(u.armor>3)k.add(box(1.2,.05,.9,.02),F.steel,0,.78,2.0,.42);
        bottles(k,u,[[-.3,1.28,-1.3],[.3,1.28,-1.3],[-.55,1.28,-1.3],[.55,1.28,-1.3]]);tails(k,.62,1.14,-2.1);aerial(k,-.66,2.1,-1.2,S_);k.out()},
      glass:[[[-.58,2.2,.3],[.58,2.2,.3],[.64,1.52,.76],[-.64,1.52,.76],-.02,0]]},

    // ---- Moth: folded out of flat dark sheets, with black glass and a cold violet light ----
    moth:{Y:.94,
      hood(k,u){const g=grade(u),[A_,B_,S_]=paintJob(),own=F.paint(panel(u,6,0,A_),.5),gl=F.glow('#a98aff',.9),blk=['#15121f',.05,.1,1];
        both(k,quad([0,.05,.8],[0,-.24,2.56],[.5,-.28,2.5],[.52,-.01,.8]),own);both(k,quad([.52,-.01,.8],[.5,-.28,2.5],[.8,-.34,2.3],[.9,-.08,.8]),q=>F.paint(panel(u,q<0?10:3,q<0?1:4,A_),.5));
        both(k,quad([.14,.026,1.0],[.14,-.13,1.95],[.4,-.155,1.9],[.42,.0,1.0],.012),blk);// glass set into the metal
        for(let i=0;i<=u.engine;i++)for(const s of[-1,1])k.add(box(.24,.014,.035,.004),gl,s*.27,.012-i*.0265,1.08+i*.155,.16);
        for(const s of[-1,1]){k.add(box(.5,.02,.04,.006),gl,s*.3,-.262,2.53,0,s*.09);bar(k,F.iron,[s*.52,.0,.82],[s*.5,-.27,2.48],.022,.022)}k.add(box(.03,.03,1.7,.008),g>2?F.chrome:F.iron,0,-.09,1.66,.163)},
      body(k,u){const g=grade(u),[A_,B_,S_]=paintJob(),x=.94,zs=[1.6,-1.52],s=1.06,Y=this.Y,gl=F.glow('#a98aff',.9),blk=['#15121f',.05,.1,1],own=F.paint(panel(u,6,0,A_),.5),two=F.paint(B_,.5);wheels(k,u,x,s,zs);k.go(0,rise(u.tires,s),0);axles(k,s,zs,1.7,g);k.add(box(1.56,.06,4.3,.02),F.dark,0,.42,0);
        for(const q of[-1,1]){const L=q<0;flank(k,F.paint(panel(u,L?10:3,L?1:4,A_),.5),q,.89,[[2.42,.5],[2.3,.62],[.78,.86]],.38,[1.6],s);k.add(plate(c=>{c.moveTo(.74,.38);c.lineTo(.74,.86);c.lineTo(-.64,.92);c.lineTo(-.74,.38)},.05),F.paint(panel(u,L?6:8,L?2:5,A_),.5),q*.9,0,0,0,-HP,0);flank(k,F.paint(panel(u,L?2:13,L?3:0,A_),.5),q,.89,[[-.7,.92],[-2.3,.94],[-2.52,.7]],.38,[-1.52],s);
          k.add(box(.02,.028,1.2,.006),gl,q*.94,.52,.0);k.add(box(.03,.03,.16,.01),F.iron,q*.935,.76,-.4)}
        // folded guards over the wheels: three flat faces each
        for(const z of zs){const P=[[.74,.62],[.36,1.12],[-.36,1.14],[-.8,.7]];for(let i=0;i<3;i++){const[a,b]=P[i],[c,d]=P[i+1];both(k,quad([.84,b+.02,z+a],[1.24,b-.03,z+a],[1.24,d-.03,z+c],[.84,d+.02,z+c]),i===1?own:two)}both(k,quad([1.245,1.07,z+.36],[1.245,1.09,z-.36],[1.25,1.0,z-.4],[1.25,1.0,z+.4],.02),gl)}
        // nose
        both(k,quad([0,.7,2.57],[.5,.66,2.51],[.56,.4,2.3],[0,.4,2.42]),two);both(k,quad([.5,.66,2.51],[.8,.6,2.31],[.88,.4,2.1],[.56,.4,2.3]),q=>F.paint(panel(u,q<0?10:3,1,A_),.5));both(k,quad([.1,.58,2.56],[.42,.56,2.52],[.44,.5,2.47],[.1,.5,2.51],.02),blk);
        // cabin: a low tent with a flat top
        both(k,quad([0,1.44,.0],[.46,1.4,-.04],[.44,1.36,-.92],[0,1.4,-.92]),own);both(k,quad([0,1.4,-.92],[.44,1.36,-.92],[.66,1.0,-2.3],[0,1.03,-2.36]),q=>F.paint(panel(u,q<0?9:12,2,A_),.5));both(k,quad([.44,1.36,-.92],[.86,.93,-.78],[.9,.94,-2.3],[.66,1.0,-2.3]),two);
        for(const q of[-1,1]){bar(k,two,[q*.84,.9,.82],[q*.47,1.4,-.02],.06,.05);bar(k,two,[q*.47,1.39,-.04],[q*.45,1.36,-.92],.05,.05);bar(k,two,[q*.86,.92,-.8],[q*.45,1.35,-.9],.06,.05)}
        // the cells, glowing through slots in the back
        for(let i=0;i<3+u.engine;i++)k.add(box(.5-i*.02,.03,.05,.008),gl,0,1.385-.045*i,-1.06-i*.166,-.255);for(const q of[-1,1])for(let i=0;i<Math.min(3,1+u.cooling);i++)k.add(box(.13,.2,.34,.03),u.cooling>3?F.chrome:blk,q*.68,1.06,-1.15-i*.42,-.1);
        // tail: two blades leaning out, and one line of light
        both(k,quad([.74,.94,-1.75],[.9,1.46,-2.42],[.92,1.44,-2.72],[.8,.94,-2.46],.035),own);both(k,quad([0,1.03,-2.36],[.66,1.0,-2.3],[.86,.94,-2.3],[.8,.46,-2.5]),two);k.add(box(1.56,.5,.06,.02),F.dark,0,.7,-2.44);k.add(box(1.5,.04,.03,.008),F.glow('#d8324c',.8),0,.86,-2.485);k.add(box(.44,.13,.012,.01),F.paint('#d9c9a4',.6),0,.66,-2.48);
        seats(k,u,.58,-.4);k.go(0,Y,0);this.hood(k,u);k.out();guns(k,u,Y-.04);if(u.armor)both(k,quad([.0,.5,2.72],[.9,.5,2.44],[.94,.34,2.4],[0,.34,2.68],.07),u.armor>3?F.chrome:F.iron);if(u.armor>1)both(k,quad([.95,.82,.56],[.95,.86,-.56],[.97,.58,-.62],[.97,.58,.62],.03),u.armor>3?blk:F.steel);k.out()},
      glass:[[[-.44,1.38,.0],[.44,1.38,.0],[.8,.95,.8],[-.8,.95,.8],0,0],[[.48,1.37,-.06],[.465,1.34,-.86],[.85,.95,-.76],[.84,.94,.7],0],[[-.465,1.34,-.86],[-.48,1.37,-.06],[-.84,.94,.7],[-.85,.95,-.76],0]]},

    // ---- Phoenix: a long beak, two jet engines, and a tail of burning feathers ----
    phoenix:{Y:1.1,
      hood(k,u){const g=grade(u),[A_,B_,S_]=paintJob(),d=dents(g,6),own=F.paint(panel(u,6,0,A_)),gold=g>2?['#f0b84a',.08,.2,1]:F.brass,fw=i=>F.paint(['#f0b43a','#e88428','#d8481f','#a82a1a'][i],.5);
        k.add(sheet(1.3,2.0,.03,(x,z)=>{const e=(z+1)/2;return .07*Math.exp(-Math.pow(x/.16,2))-.1*e*e-.09*Math.pow(Math.abs(x)/.65,3)+d(x,z)},22,16),own,0,-.02,1.78);
        for(const s of[-1,1]){k.add(sheet(.34,1.94,.05,(x,z)=>-.14*Math.pow((z+.97)/1.94,2)-.35*Math.max(0,x*s)+.08*Math.exp(-Math.pow((z+.05)/.5,2)),8,16),F.paint(panel(u,s<0?10:3,s<0?1:4,B_),.6),s*.8,-.02,1.75);
          // feathers laid back over the wings
          for(let i=0;i<4;i++)k.add(plate(c=>{c.moveTo(0,-.07);c.quadraticCurveTo(.34,-.1,.52,0);c.quadraticCurveTo(.34,.1,0,.07)},.012,.005),fw(i),s*(.56+i*.025),.05-i*.012,1.12+i*.3,HP,0,HP+s*.16)}
        k.add(plate(c=>{c.moveTo(-.2,0);c.quadraticCurveTo(-.17,.34,0,.72);c.quadraticCurveTo(.17,.34,.2,0)},.05),gold,0,-.05,2.5,HP+.24);k.add(tube([[0,.07,.95],[0,.07,1.6],[0,.02,2.3],[0,-.06,2.8]],.02,7,26),gold);
        const e=u.engine;if(e>1)for(const s of[-1,1]){k.add(cyl(.075,.09,.05,14),gold,s*.27,.035,1.3);k.add(cyl(.06,.06,.012,14),F.glow('#ff7a2a',.8),s*.27,.064,1.3)}if(sum(u)>=9)for(const s of[-1,1])k.add(sheet(.07,1.5,.006,(x,z)=>-.07*Math.pow((z+.75)/1.5,2)-.02,2,10),F.paint(S_,.6),s*.42,.0,1.6);if(e>3)for(let i=0;i<4;i++)k.add(box(.3,.02,.04,.006),F.dark,0,.065,1.1+i*.11)},
      body(k,u){const g=grade(u),[A_,B_,S_]=paintJob(),x=1.0,zs=[1.72,-1.5],s=1.16,Y=this.Y,T_=1.72,gold=g>2?['#f0b84a',.08,.2,1]:F.brass,fw=i=>F.paint(['#f0b43a','#e88428','#d8481f','#a82a1a','#6a1a16'][i],.5),hot=F.glow('#ff8a2e',1);wheels(k,u,x,s,zs);k.go(0,rise(u.tires,s),0);axles(k,s,zs,1.9,g);k.add(box(1.6,.07,4.6,.02),F.iron,0,.54,0);
        for(const q of[-1,1]){const L=q<0;flank(k,F.paint(panel(u,L?10:3,L?1:4,A_)),q,.94,[[2.72,.6],[2.74,.84],[1.8,1.08],[.76,Y]],.5,[1.72],s);k.add(plate(c=>{c.moveTo(.72,.5);c.lineTo(.72,Y);c.lineTo(-.6,Y+.06);c.lineTo(-.66,.5)},.055),F.paint(panel(u,L?6:8,L?2:5,A_)),q*.95,0,0,0,-HP,0);flank(k,F.paint(panel(u,L?2:13,L?3:0,A_)),q,.94,[[-.66,Y+.06],[-2.2,1.14],[-2.6,.9],[-2.6,.62]],.5,[-1.5],s);
          lip(k,F.paint(B_,.5),.96,s,zs,4);k.add(box(.03,.03,.16,.01),g>2?F.chrome:F.iron,q*1.0,1.02,-.4);
          // a wing painted in metal along each side
          for(let r=0;r<2;r++)for(let i=0;i<5;i++)k.add(plate(c=>{c.moveTo(.1,-.06);c.quadraticCurveTo(-.3,-.11,-.62+i*.03,-.02);c.quadraticCurveTo(-.3,.09,.1,.07)},.014,.005),fw(Math.min(4,i+r)),q*(.992+r*.014+i*.003),.99-i*.085-r*.03,.54-r*.34-i*.03,0,-HP,0);
          // jets
          k.go(q*.62,1.42,-1.72);k.add(turn([[.25,-.95],[.34,-.6],[.38,-.1],[.38,.5],[.34,.78],[.3,.8],[.26,.72]],26,false),g>1?F.paint(B_,.4):F.iron,0,0,0,HP);k.add(turn([[.2,-1.02],[.27,-.92],[.25,-.8]],26),F.dark,0,0,0,HP);k.add(cyl(.22,.22,.02,20),hot,0,0,-.9,HP);k.add(cone(.12,.34,14),F.dark,0,0,-.98,-HP);k.add(donut(.325,.035,8,26),gold,0,0,.78);k.add(donut(.385,.016,6,26),F.steel,0,0,.3);k.add(donut(.36,.016,6,26),F.steel,0,0,-.45);
          k.add(cone(.11,.3,14),g>1?F.chrome:F.steel,0,0,.76,HP);k.add(cyl(.28,.28,.02,20),F.dark,0,0,.56,HP);for(let i=0;i<10;i++)k.add(box(.05,.22,.02,.004),F.steel,Math.sin(i*.628)*.17,Math.cos(i*.628)*.17,.6,0,.5,-i*.628);k.out();
          for(const z of[-1.2,-2.1])bar(k,F.iron,[q*.56,1.1,z],[q*.6,1.3,z],.09,.06);k.add(tube([[q*.3,1.3,-1.1],[q*.2,1.5,-1.4],[q*.3,1.56,-1.9]],.03,7,16),F.copper);
          // the tail
          for(let i=0;i<5;i++)k.add(plate(c=>{c.moveTo(-.1,0);c.quadraticCurveTo(-.22,.6,0,1.22-i*.06);c.quadraticCurveTo(.2,.6,.1,0)},.022,.006),fw(i),q*(.1+i*.11),1.2-i*.03,-2.2,-.86-i*.05,0,-q*(.1+i*.27));
          const post=g?F.paint(B_,.7):F.iron;bar(k,post,[q*.8,Y,.8],[q*.64,T_-.03,.16],.06,.06);bar(k,post,[q*.84,Y+.03,-.56],[q*.64,T_-.05,-.6],.08,.07)}
        k.add(sheet(1.36,.96,.04,(a,b)=>-.07*Math.pow(a/.68,2)+dents(g,3)(a,b),12,8),F.paint(panel(u,9,2,A_)),0,T_+.02,-.26);k.add(sheet(.64,1.7,.035,(a,b)=>-.1*a*a,8,8),F.paint(panel(u,11,0,A_)),0,1.42,-1.5,-.3);k.add(box(1.4,.5,.05,.02),F.paint(B_,.7),0,1.32,-.72,-.1);
        // crest
        for(let i=0;i<4;i++)k.add(plate(c=>{c.moveTo(0,0);c.quadraticCurveTo(-.2,.2,-.56,.24-i*.02);c.quadraticCurveTo(-.3,.04,-.24,0)},.02,.005),fw(i),0,T_+.02,.1-i*.17,0,-HP,0);
        k.add(box(1.86,.5,.06,.02),F.paint(panel(u,5,0,A_)),0,.84,-2.6);seats(k,u,.84,-.14);bottles(k,u,[[-.96,.66,-.1],[.96,.66,-.1]]);
        k.go(0,Y,0);this.hood(k,u);k.out();guns(k,u,Y);k.add(box(1.5,.28,.06,.03),F.dark,0,.74,2.74);for(let i=0;i<7;i++)k.add(box(.04,.24,.04,.01),gold,-.45+i*.15,.74,2.77,0,0,(i-3)*.07);for(const q of g?[-1,1]:[-1]){lampR(k,q*.66,.8,2.76,.1,g);k.add(box(.3,.04,.05,.012),gold,q*.66,.93,2.76,0,0,q*.25)}
        if(u.armor){k.add(box(1.96,.14,.18,.04),u.armor>3?gold:F.iron,0,.54,2.82);if(u.armor>1)for(const q of[-1,1])for(let i=0;i<3;i++)k.add(cone(.05,.22,6),u.armor>3?F.chrome:F.steel,q*(.3+i*.26),.56,2.98,HP)}if(u.armor>2)for(const q of[-1,1])k.add(box(.05,.16,1.3,.015),u.armor>3?gold:F.steel,q*.99,.56,.05);
        tails(k,.76,.98,-2.64);aerial(k,-.84,1.12,-2.3,S_);k.out()},
      glass:[[[-.6,1.66,.16],[.6,1.66,.16],[.78,1.14,.8],[-.78,1.14,.8],-.05,0],[[.66,1.65,.12],[.67,1.64,-.52],[.84,1.15,-.5],[.82,1.13,.7],-.02],[[-.67,1.64,-.52],[-.66,1.65,.12],[-.82,1.13,.7],[-.84,1.15,-.5],-.02]]}};
};
