// The vehicles you can own. Each has its own bodywork, its own view over the bonnet, its own numbers and one trick of its own.
// Upgrades and paint are shared: whatever you have bought is fitted to whichever one you drive.
const Rides=(()=>{
  const{Kit,F,box,slab,cyl,ball,donut,cone,turn,tube,spring,plate,sheet,bar,bolt,grade,sum,wear,tyreR,knob,JUNK,wheel,gunParts,engineBlock,panel,glassMat}=Car,PI=Math.PI,HP=PI/2;
  // reach: the danger level it can stand up to (1 at Haven, 9 and more at the edge of the map). built says the same in words
  // speed: top, boosted speed; cruise, speed without boost; pull, how fast it gets there. dirt: speed kept off the road. tank: how long boost lasts
  const LIST=[
    {id:'runner',name:'Runner',price:0,reach:5.5,built:'the Canyons at most',line:'The old scrap car. Good at everything.',trick:'Scrap magnet: loose scrap and repair kits fly to you from far away.'},
    {id:'buggy',name:'Sand Flea',price:1500,reach:6,built:'the Canyons',line:'Light and quick, happiest off the road. Breaks easily.',trick:'Leap: press the missile button with nobody in your sights to jump. Land near raiders to slam them.',top:1.06,cruise:1.1,pull:1.35,grip:1.1,dirt:1.2,turn:1.2,hp:.7,mass:.7,missiles:-2,tank:1.1,eye:-.14},
    {id:'truck',name:'Old Ox',price:4000,reach:7.5,built:'the Cinders',line:'A tall, tough farm truck. Shrugs off rams.',trick:'Rear gunner: a friend in the back shoots raiders on every side, even behind you.',top:1.03,cruise:1.04,pull:.92,grip:.97,dirt:1.08,turn:.93,hp:1.3,mass:1.6,missiles:0,tank:1,eye:.24},
    {id:'muscle',name:'Brimstone',price:6000,reach:6.5,built:'the near Cinders',line:'The fastest thing on tarmac. Slides a lot, hates sand.',trick:'Shock ram: hit a raider at full boost and the blast throws everyone near it.',top:1.3,cruise:1.26,pull:1.5,grip:.84,dirt:.9,turn:1.02,hp:.9,mass:1.1,missiles:-1,tank:.85,eye:-.12},
    {id:'van',name:'Hornet',price:13000,reach:10,built:'the Deadlands',line:'A heavy van with a missile rack on the roof.',trick:'Swarm: one press fires ten small missiles at everyone in front of you.',top:1.04,cruise:1.06,pull:.88,grip:.95,dirt:.98,turn:.9,hp:1.5,mass:1.8,missiles:-1,tank:1,reload:.85,eye:.18},
    {id:'hauler',name:'Thunderhead',price:24000,reach:12,built:'the Deadlands, right to the edge',line:'Six wheels of armour. Slow, and very hard to stop.',trick:'Storm coil: lightning jumps to any raider that gets close.',top:1,cruise:1,pull:.78,grip:1,dirt:1.05,turn:.84,hp:2.2,mass:3,missiles:2,tank:.95,eye:.32},
    // these three cannot be bought: craft.js builds them from blueprints
    {id:'goat',name:'Billy Goat',price:Infinity,bp:true,reach:8.5,built:'the near Deadlands',line:'Huge wheels on long springs. Happiest where there is no road.',trick:'Climber: drives straight up hills and cliffs that stop everything else.',top:1,cruise:1.08,pull:1.3,grip:1.14,dirt:1.25,turn:1.12,hp:1.3,mass:1.5,missiles:0,tank:1.1,eye:.26},
    {id:'moth',name:'Moth',price:Infinity,bp:true,reach:9.5,built:'the Deadlands',line:'Electric, quick and nearly silent.',trick:'Silent: raiders notice you from less than half as far, and ambushes hit five times as hard.',top:1.24,cruise:1.22,pull:1.7,grip:1.08,dirt:1,turn:1.12,hp:1.05,mass:1,missiles:0,tank:1.3,eye:-.12},
    {id:'phoenix',name:'Phoenix',price:Infinity,bp:true,reach:13,built:'anywhere',line:'Two jet engines and nothing to prove. The best there is.',trick:'Reborn: boosting leaves a trail of fire. Once a trip, it rises again after a wreck.',top:1.42,cruise:1.34,pull:1.7,grip:1.12,dirt:1.14,turn:1.06,hp:1.9,mass:2,missiles:2,tank:1.4,reload:1.3,eye:.08},
  ],BASE={top:1,cruise:1,pull:1,grip:1,dirt:1,turn:1,hp:1,mass:1,missiles:0,tank:1,reload:1,eye:0};
  for(const r of LIST)for(const k in BASE)r[k]??=BASE[k];
  const byId=id=>LIST.find(r=>r.id===id),owned=()=>{if(!Array.isArray(save.rides))save.rides=['runner'];if(!save.rides.includes('runner'))save.rides.unshift('runner');return save.rides},owns=id=>owned().includes(id);
  let view=null;// one being looked at in the car lot, not necessarily owned
  const current=()=>typeof save!=='undefined'&&owns(save.ride)&&byId(save.ride)||LIST[0],shown_=()=>view||current();

  // the free paint leaves each one in the colours it was found in; any other paint covers them all
  const FOUND={buggy:['#d9a032','#a87420','#2b2f3a'],truck:['#5d7a5a','#435c43','#e6d2a4'],muscle:['#a8281c','#26201f','#f0dfb6'],van:['#5f8795','#3f5f6c','#e0793a'],hauler:['#7a7455','#55513c','#d99a22'],goat:['#b85a2a','#4a4038','#f0dfb6'],moth:['#343148','#211e30','#a98aff'],phoenix:['#e6d8b8','#8e2a1c','#e8882a']};
  let now='runner';const paintJob=()=>save.paint==='rust'&&FOUND[now]||PAINT[save.paint]||PAINT.rust;

  // ---- parts every body shares ----
  const clear=s=>.6*s+.035,rise=(t,s)=>(tyreR(t)-.43)*s;// wheel arch radius, and how far bigger tyres lift the body
  // wheels of any size, at x,z
  const wheels=(k,u,x,s,zs)=>{const t=u.tires,g=grade(u);zs.forEach((z,i)=>{for(const sd of[-1,1]){k.go(0,0,0,0,0,0,s);wheel(k,sd*x/s,z/s,t,Math.min(3,i*2+(sd>0?1:0)),g);k.out()}});tyres_={n:k.n,x,s,zs}};let tyres_=null;
  const axles=(k,s,zs,w,g)=>{const y=.43*s;for(const z of zs){k.add(cyl(.05,.05,w,8),F.iron,0,y,z,0,0,HP);k.add(ball(.15*s,10),F.iron,.07,y,z);for(const q of[-1,1])k.add(spring(.07,.34,.015,5),g>2?F.paint('#c2452d',.2):F.iron,q*w*.34,y+.03,z)}};
  // one side of a body cut from a sheet: along the top from nose to tail, back underneath around the wheels
  const flank=(k,f,sd,x,top,y0,zs,s,th=.05)=>{const A=clear(s),ay=.43*s,dz=Math.sqrt(Math.max(.01,A*A-(y0-ay)**2)),an=Math.asin(clamp((y0-ay)/A,-1,1));
    k.add(plate(q=>{q.moveTo(top[0][0],y0);for(const[z,y]of top)q.lineTo(z,y);q.lineTo(top[top.length-1][0],y0);for(const z of[...zs].sort((a,b)=>a-b)){q.lineTo(z-dz,y0);q.absarc(z,ay,A,PI-an,an,true)}q.lineTo(top[0][0],y0)},th,.016),f,sd*x,0,0,0,-HP,0)};
  const lip=(k,f,x,s,zs,w=3)=>{for(const z of zs)for(const sd of[-1,1])k.add(donut(clear(s)+.03,.035,6,18,PI),f,sd*x,.43*s,z,0,HP,0,1,1,w)};
  const rivets=(k,sd,x,l,r=.016)=>{for(const[z,y]of l)bolt(k,sd*x,y,z,r,0,0)};
  const lampR=(k,x,y,z,r,g)=>{k.add(turn([[.001,-.12],[r*.7,-.1],[r,-.02],[r*1.05,.03]],16,false),g>2?F.chrome:F.iron,x,y,z,HP);k.add(cyl(r*.92,r*.92,.014,16),F.glow('#ffe2a8',.55),x,y,z+.035,HP);k.add(donut(r,.011,6,18),g>1?F.chrome:F.iron,x,y,z+.04)};
  const bottle=(k,u,x,y,z,ry=0)=>{const c=u.cooling>3?F.chrome:F.paint('#3f86a0',.6);k.go(x,y,z,HP,0,ry);k.add(turn([[.001,-.42],[.09,-.42],[.115,-.38],[.115,.3],[.06,.4],[.035,.42],[.001,.42]],16,false),c);k.add(cyl(.03,.03,.07,10),F.brass,0,.45,0);for(const q of[-.2,.15])k.add(donut(.12,.012,5,18),F.iron,0,q,0,HP);k.out()};
  const bottles=(k,u,at)=>at.slice(0,[0,1,1,2,2,Math.min(at.length,4)][u.cooling]).forEach(q=>bottle(k,u,...q));
  const seats=(k,u,y,z)=>{const g=grade(u),c=g>2?F.hide('#6a3322'):F.cloth('#6d5a42');for(const s of[-1,1]){k.add(box(.5,.12,.5,.05),c,s*.34,y,z);k.add(box(.5,.62,.13,.05),c,s*.34,y+.33,z-.27,-.15)}k.add(donut(.17,.017,7,20),F.hide('#3b2219'),-.36,y+.44,z+.62,-.5);k.add(box(1.3,.16,.2,.05),F.hide(g>2?'#5a2f20':'#4b4038'),0,y+.36,z+.9)};
  const aerial=(k,x,y,z,S_)=>{k.add(cyl(.007,.011,1.2,5),F.steel,x,y+.6,z,.1);k.add(sheet(.22,.28,.004,(a,b)=>.03*Math.sin(b*18),4,8),F.cloth(S_),x,y+1.05,z-.2,0,0,HP)};
  const guns=(k,u,Y)=>{for(const x of[-.66,.66]){k.go(x,Y+.1,1.62);gunParts(k,u.guns);k.out()}};
  const tails=(k,x,y,z)=>{for(const s of[-1,1])k.add(box(.16,.09,.04,.01),F.glow('#d8321c',.35),s*x,y,z);k.add(box(.44,.14,.012,.01),F.paint('#d9c9a4',.6),0,y-.12,z-.02)};
  const bars=(k,u,x,y,z)=>{const a=u.armor;if(!a){k.add(box(x*2,.15,.07,.015),F.wood,0,y,z,0,0,.02);for(const s of[-.6,.6])k.add(donut(.1,.014,5,14),F.rope,s,y,z,0,HP);return}const f=a>3?F.chrome:F.iron;k.add(box(x*2.05,.16,.12,.035),f,0,y,z);if(a>1){k.add(tube([[-.55,y,z+.06],[-.5,y+.46,z+.06],[.5,y+.46,z+.06],[.55,y,z+.06]],.035,8,24),f);k.add(cyl(.03,.03,.96,8),F.iron,0,y+.24,z+.06,0,0,HP)}};
  const plates=(k,u,x,y,z,h,l,B_)=>{if(u.armor>1)for(const s of[-1,1]){k.add(box(.05,h,l,.015),u.armor>3?F.paint(B_,.5):F.steel,s*x,y,z);for(const a of[-.42,0,.42])for(const b of[-.38,.38])bolt(k,s*(x+.03),y+b*h,z+a*l,.02,0,0)}};
  const pipes=(k,u,x,y,z0,z1)=>{const c=u.engine>2?F.chrome:F.iron;if(u.engine<1)return k.add(tube([[.4,y,z0],[x-.05,y-.03,lerp(z0,z1,.4)],[x+.02,y,z1]],.045,8,20),F.iron);for(const s of[-1,1]){k.add(cyl(.06,.06,z0-z1,12),c,s*x,y,(z0+z1)/2,HP);k.add(cyl(.08,.06,.14,12),F.dark,s*x,y,z1-.05,HP)}};
  // what sticks out of the bonnet grows with the engine. y is the metal it stands on
  const motor=(k,u,y,z,B_)=>{const e=u.engine;if(e===0){k.add(box(.5,.02,.42,.006),F.dark,.12,y+.008,z);k.add(cyl(.16,.16,.06,20),F.steel,.12,y+.045,z);k.add(cyl(.17,.17,.014,20),F.brass,.12,y+.08,z);k.add(tube([[.3,y,z+.35],[.36,y+.06,z+.15],[.3,y+.03,z-.15]],.025,7,16),F.rubber)}
    else if(e===1){k.add(cyl(.15,.15,.07,20),F.steel,0,y+.04,z);k.add(cyl(.165,.165,.014,20),F.chrome,0,y+.08,z)}
    else if(e<4){k.add(sheet(.46,.62,.02,(x,q)=>.075*(1-Math.pow(x/.23,4))*clamp((q+.31)/.5,.1,1),12,10),F.paint(B_,.7),0,y+.015,z);k.add(box(.36,.05,.02,.005),F.dark,0,y+.045,z+.32)}
    else{k.add(box(.3,.1,.5,.03),e>4?F.chrome:F.steel,0,y+.05,z);for(let i=0;i<6;i++)k.add(box(.31,.012,.03,.004),F.dark,0,y+.105,z-.18+i*.07);if(e>4)for(const s of[-1,1]){k.add(cyl(.06,.052,.06,16),F.chrome,s*.075,y+.125,z-.03,.5);k.add(cyl(.05,.05,.006,14),F.paint('#a8321c',0),s*.075,y+.15,z-.014,.5)}}};
  const dents=(g,s)=>{const a=g===0?.02:g===1?.01:.002;return(x,z)=>a*(Math.sin(x*9+s)*Math.cos(z*7+s*2)+.6*Math.sin(x*17+z*13+s))};
  const grille=(k,g,w,h,y,z,n=9)=>{k.add(box(w,h,.05,.02),F.dark,0,y,z);for(let i=0;i<n;i++)if(g>0||i%3!==2)k.add(box(.03,h-.03,.04,.01),g>2?F.chrome:F.steel,(i/(n-1)-.5)*(w-.14),y,z+.04,0,0,g?0:Math.sin(i*7)*.1)};

  // ---- the bodies. hood() is all the driver sees: y 0 is the metal in front of the screen, z runs forward from .8 ----
  const BODY_={
    // a cage on big wheels, nothing wasted
    buggy:{Y:.98,
      hood(k,u){const g=grade(u),[A_,B_,S_]=paintJob(),tr=g>2?F.chrome:g>0?F.paint(B_,.7):F.iron,d=dents(g,2);
        k.add(sheet(.86,1.3,.022,(x,z)=>.03-.22*x*x-.05*Math.pow((z+.65)/1.3,2)+d(x,z),12,12),F.paint(panel(u,4,0,A_)),0,-.05,1.45,.05);if(sum(u)>=9)for(const s of[-1,1])k.add(sheet(.09,1.28,.006,(x,z)=>.03-.05*Math.pow((z+.65)/1.3,2)-.22*(x+s*.16)**2,3,12),F.paint(S_,.8),s*.16,-.034,1.45,.05);
        for(const s of[-1,1]){k.add(tube([[s*.72,.06,.8],[s*.6,.03,1.4],[s*.46,-.04,2.06],[s*.3,-.14,2.3]],.03,8,26),tr);k.add(tube([[s*.8,-.2,.84],[s*.7,-.17,1.5],[s*.34,-.16,2.24]],.028,8,20),tr);bar(k,tr,[s*.66,.04,1.15],[s*.82,-.19,1.15],.035,.035,true);
          k.go(s*.76,-.34,1.42,0,0,s*.3);k.add(spring(.065,.38,.016,6),F.paint(u.tires>2?'#d99a22':'#c2452d',.2));k.add(cyl(.025,.025,.46,8),F.steel,0,.2,0);k.add(cyl(.05,.05,.04,10),F.iron,0,.42,0);k.out();bar(k,tr,[s*.62,.02,1.42],[s*.72,.04,1.42],.04,.04,true)}
        bar(k,tr,[-.5,-.02,1.9],[.5,-.02,1.9],.035,.035,true);motor(k,u,.0,1.3,B_);
        for(const s of g?[-1,1]:[-1])lampR(k,s*.34,-.04,2.16,.07,g);if(g===0)k.add(slab(.5,.02,.1),F.tape,.1,.0,1.75,.05,.4);
        k.add(cyl(.018,.03,.1,8),F.iron,0,0,2.06);k.add(ball(.03,10),g>1?F.bone:F.paint('#c2452d',0),0,.05,2.06)},
      body(k,u){const g=grade(u),[A_,B_,S_]=paintJob(),x=.98,zs=[1.42,-1.35],s=1.18,tr=g>2?F.chrome:g>0?F.paint(B_,.7):F.iron;wheels(k,u,x,s,zs);k.go(0,rise(u.tires,s),0);axles(k,s,zs,1.8,g);
        k.add(box(1.12,.06,2.5,.02),F.iron,0,.5,-.1);for(const q of[-1,1]){k.add(plate(c=>{c.moveTo(1.0,.5);c.lineTo(.95,.9);c.lineTo(.3,.74);c.lineTo(-.6,.78);c.lineTo(-.72,.5)},.04),F.paint(panel(u,q<0?6:8,q<0?2:4,A_)),q*.58,0,0,0,-HP,0);k.add(box(.1,.1,3.3,.02),F.iron,q*.4,.46,0);
          k.add(tube([[q*.62,.86,.86],[q*.6,1.62,.34],[q*.58,1.7,0],[q*.58,1.66,-.55],[q*.56,1.2,-1.3],[q*.5,.7,-1.85]],.035,8,40),tr);k.add(tube([[q*.64,.92,.84],[q*.72,.9,.2],[q*.68,1.0,-.55],[q*.54,1.1,-1.35]],.03,8,26),tr);bar(k,tr,[q*.58,1.66,-.55],[q*.6,.55,-.66],.045,.045,true);bar(k,tr,[q*.56,1.2,-1.3],[q*.66,.96,-.5],.03,.03,true);
          // mudguards ride with the wheels
          for(const z of zs)k.add(donut(clear(s)+.02,.02,5,14,1.7),F.paint(panel(u,z>0?3:10,q<0?1:3,A_)),q*1.1,.43*s,z,0,HP,0,1,1,7)}
        for(const[z,y]of[[.34,1.62],[-.55,1.66],[-1.3,1.2]])bar(k,tr,[-.58,y,z],[.58,y,z],.04,.04,true);
        if(g===0)k.add(sheet(1.2,.95,.012,(a,b)=>-.05*Math.cos(a*2.4)+.02*Math.sin(b*9),12,8),F.cloth('#8a7350'),0,1.72,-.1);else k.add(sheet(1.18,.95,.025,(a,b)=>-.06*a*a,8,6),F.paint(panel(u,10,2,A_)),0,1.73,-.1);if(sum(u)>=9)k.add(sheet(.22,.95,.006,()=>0,2,2),F.paint(S_,.6),0,1.748,-.1);
        if(g>2)for(let i=0;i<5;i++)lampR(k,-.44+i*.22,1.83,.36,.075,g);seats(k,u,.66,-.22);
        // engine hangs out of the back
        const hot=u.engine>2?F.chrome:F.iron;k.add(box(.56,.36,.5,.05),u.engine>3?F.paint('#a8321c',.3):F.iron,0,.74,-1.25);for(const q of[-1,1])for(let i=0;i<3;i++)k.add(tube([[q*.26,.82,-1.1-i*.14],[q*.46,.86,-1.2-i*.14],[q*(.36-.03*i),1.1+.04*i,-1.75],[q*(.34-.03*i),1.28+.05*i,-2.05]],.032,7,18),hot);k.add(cyl(.17,.17,.13,18),u.engine?F.chrome:F.steel,0,1.0,-1.22);k.add(donut(.2,.02,6,18),F.rubber,0,.74,-1.53);
        bottles(k,u,[[-.64,1.06,-.98],[.64,1.06,-.98],[-.64,.82,-.98],[.64,.82,-.98]]);
        k.go(0,this.Y,0);this.hood(k,u);k.out();guns(k,u,this.Y);bars(k,u,.5,.6,2.36);if(u.armor>1)for(const q of[-1,1])k.add(box(.04,.32,1.1,.015),u.armor>3?F.paint(B_,.5):F.steel,q*.64,.68,.15);if(u.armor>3)k.add(box(1,.05,.7,.02),F.steel,0,.52,1.9,.3);
        tails(k,.4,.86,-1.9);bar(k,tr,[-.5,.72,-1.85],[.5,.72,-1.85],.05,.05,true);aerial(k,-.55,1.25,-1.3,S_);k.out()},
      glass:[[[-.56,1.58,.36],[.56,1.58,.36],[.58,1.02,.78],[-.58,1.02,.78],0]]},

    // a tall square farm truck with a gun nest in the bed
    truck:{Y:1.3,
      hood(k,u){const g=grade(u),[A_,B_,S_]=paintJob(),d=dents(g,5),own=F.paint(panel(u,7,0,A_)),oth=F.paint(panel(u,4,3,A_)),cr=g>2?F.chrome:F.iron;
        // flat and square, with a raised middle and a ridge down each edge
        for(const s of[-1,1])k.add(sheet(.56,1.5,.024,(x,z)=>-.02*Math.pow((z+.75)/1.5,2)+d(x+s*.5,z),8,12),s<0?own:oth,s*.58,-.03,1.56);k.add(sheet(.62,1.5,.03,(x,z)=>.045*Math.min(1,(.31-Math.abs(x))*14)-.02*Math.pow((z+.75)/1.5,2)+d(x,z),12,12),own,0,-.02,1.56);
        for(const s of[-1,1]){k.add(box(.1,.07,1.5,.02),F.paint(B_,.8),s*.9,-.01,1.56);for(let i=0;i<6;i++)bolt(k,s*.44,.004,.95+i*.24,.013,0,0);k.add(box(.05,.05,.1,.01),F.steel,s*.36,.04,1.98);k.add(tube([[s*.96,-.04,2.28],[s*.98,.02,2.26],[s*.98,.06,2.2]],.012,6,8),F.steel)}
        if(sum(u)>=9)k.add(sheet(.3,1.5,.006,(x,z)=>-.02*Math.pow((z+.75)/1.5,2),2,10),F.paint(S_,.8),0,.044,1.56);motor(k,u,.03,1.42,B_);
        k.add(box(2,.09,.09,.02),cr,0,-.05,2.34);for(const s of g?[-1,1]:[-1]){k.add(box(.3,.2,.1,.03),cr,s*.76,.0,2.34);k.add(box(.24,.14,.03,.02),F.glow('#ffe2a8',.55),s*.76,.0,2.395)}if(!g)k.add(box(.26,.16,.03,.01),F.wood,.76,-.01,2.37,0,0,.1);
        // bull bar and a pair of horns
        k.add(tube([[-.66,-.34,2.5],[-.6,.0,2.52],[.6,.0,2.52],[.66,-.34,2.5]],.032,8,28),cr);if(g>0)for(const s of[-1,1])k.add(tube([[s*.05,.01,2.56],[s*.18,.03,2.57],[s*.3,.05,2.56],[s*.35,.1,2.54]],.018,7,14),F.bone);k.add(ball(.045,10),g>0?F.bone:F.iron,0,.01,2.56)},
      body(k,u){const g=grade(u),[A_,B_,S_]=paintJob(),x=1.0,zs=[1.5,-1.62],s=1.24,Y=this.Y;wheels(k,u,x,s,zs);k.go(0,rise(u.tires,s),0);axles(k,s,zs,1.9,g);
        for(const q of[-1,1]){k.add(box(.12,.16,4.8,.02),F.iron,q*.46,.68,-.1);const L=q<0;
          flank(k,F.paint(panel(u,L?11:3,L?1:4,A_)),q,.94,[[2.32,1.0],[2.3,Y-.03],[.74,Y-.02]],.74,[1.5],s);
          if(g>0||!L){k.add(plate(c=>{c.moveTo(.7,.74);c.lineTo(.7,Y);c.lineTo(-.5,Y+.02);c.lineTo(-.5,.74)},.05),F.paint(panel(u,L?6:8,L?2:5,A_)),q*.95,0,0,0,-HP,0);k.add(box(.03,.03,.16,.01),g>2?F.chrome:F.iron,q*.99,1.14,-.34)}else for(const y of[.9,1.15])k.add(box(.04,.14,1.24,.01),F.wood,q*.95,y,.1,0,0,.04);
          flank(k,g===0?F.wood:F.paint(panel(u,L?2:13,L?3:0,A_)),q,.96,[[-.58,1.2],[-2.62,1.2]],.78,[-1.62],s);
          lip(k,g>2?F.paint(B_,.4):F.iron,.98,s,zs,4);k.add(box(.28,.05,1.3,.02),F.steel,q*1.04,.62,.1);
          if(g<2)for(const z of[-.7,-1.62,-2.54])k.add(box(.06,z===-1.62?.26:.4,.07,.01),F.wood,q*.97,z===-1.62?1.47:1.4,z);if(g<2)k.add(box(.05,.12,1.95,.01),F.wood,q*.97,1.5,-1.62)
          ;if(g>1)k.add(tube([[q*.96,1.2,-.62],[q*.96,1.36,-.75],[q*.96,1.36,-2.45],[q*.96,1.2,-2.58]],.03,7,20),g>2?F.chrome:F.iron)}
        k.add(box(1.74,.05,2.1,.02),F.wood,0,1.02,-1.6);k.add(box(1.9,.46,.06,.02),F.paint(panel(u,9,1,A_)),0,1.0,-2.62);k.add(box(1.8,.06,1.5,.02),F.iron,0,.78,.1);k.add(box(1.8,.9,.06,.02),F.paint(B_,.8),0,1.25,-.54);
        // cab
        const post=g>1?F.paint(B_,.7):F.iron,T_=2.06;for(const q of[-1,1]){bar(k,post,[q*.86,Y,.74],[q*.8,T_,.5],.08,.08);bar(k,post,[q*.86,Y,-.5],[q*.8,T_,-.46],.1,.1)}
        k.add(sheet(1.74,1.14,.05,(a,b)=>-.05*Math.pow(a/.87,4)+dents(g,3)(a,b),12,8),F.paint(panel(u,10,2,A_)),0,T_+.03,.02);k.add(box(1.76,.06,.3,.02),post,0,T_-.02,.62,.25);if(sum(u)>=9)k.add(box(.3,.012,1.1,.004),F.paint(S_,.7),0,T_+.06,0);
        if(g>2)for(let i=0;i<4;i++)lampR(k,-.54+i*.36,T_+.14,.36,.1,g);seats(k,u,.98,-.12);
        // the gunner: post, shield, twin gun, sandbags, and the friend
        k.go(0,1,-1.5);k.add(cyl(.06,.09,.74,10),F.iron,0,.37,0);k.go(0,.86,0,0,.5,0);for(const q of[-.06,.06]){k.add(cyl(.032,.032,1.15,10),F.dark,q,.02,.62,HP);k.add(cyl(.045,.045,.34,10),F.steel,q,.02,.3,HP)}k.add(box(.24,.17,.5,.03),F.iron,0,0,-.05);k.add(box(.2,.2,.2,.02),F.paint('#7d7a3a',.7),.22,-.04,0);k.add(plate(c=>{c.moveTo(-.42,-.25);c.lineTo(.42,-.25);c.lineTo(.36,.34);c.lineTo(.12,.36);c.lineTo(.12,.05);c.lineTo(-.12,.05);c.lineTo(-.12,.36);c.lineTo(-.36,.34)},.03),u.armor>3?F.paint(B_,.5):F.steel,0,.02,.26,-.12);
        const coat=F.cloth('#5a4a38');k.add(box(.42,.56,.26,.09),coat,0,-.1,-.5);k.add(box(.34,.5,.24,.06),F.cloth('#3a3430'),0,-.56,-.5);k.add(ball(.135,12),F.hide('#b07a58'),0,.33,-.48);k.add(ball(.15,12),F.cloth(S_),0,.37,-.5,0,0,0,1,.75,1);k.add(box(.24,.07,.06,.02),F.dark,0,.34,-.37);for(const q of[-1,1])k.add(tube([[q*.2,.1,-.48],[q*.26,-.05,-.3],[q*.07,.0,-.2]],.055,7,10),coat);k.out();k.out();
        for(let i=0;i<9;i++){const a=i/9*6.283;k.add(box(.44,.18,.24,.08),F.cloth(i%2?'#a08a62':'#8f7a56'),Math.sin(a)*.66,1.1,-1.5+Math.cos(a)*.66,0,a)}
        bottles(k,u,[[-.66,1.18,-2.2],[.66,1.18,-2.2],[-.66,1.18,-1],[.66,1.18,-1]]);pipes(k,u,1.06,.5,.7,-.6);if(u.engine>1)for(const q of[-1,1])k.add(cyl(.05,.05,1.25,10),u.engine>2?F.chrome:F.iron,q*.88,1.8,-.64);
        k.go(0,Y,0);this.hood(k,u);k.out();guns(k,u,Y);grille(k,g,1.15,.38,1.02,2.3);bars(k,u,1,.72,2.44);plates(k,u,1.0,1.02,.1,.4,1.05,B_);if(u.armor>3)k.add(box(1.5,.3,.05,.02),F.steel,0,.56,2.4,-.3);
        tails(k,.78,1.06,-2.67);aerial(k,-.88,1.3,-2.5,S_);k.out()},
      glass:[[[-.76,2.02,.5],[.76,2.02,.5],[.82,1.32,.76],[-.82,1.32,.76],-.03,0],[[.82,2.02,.46],[.82,2.02,-.42],[.88,1.32,-.44],[.88,1.32,.72],-.02],[[-.82,2.02,-.42],[-.82,2.02,.46],[-.88,1.32,.72],[-.88,1.32,-.44],-.02],[[.72,2.0,-.52],[-.72,2.0,-.52],[-.72,1.66,-.58],[.72,1.66,-.58],0]]},

    // long bonnet, short tail, low roof
    muscle:{Y:.95,
      hood(k,u){const g=grade(u),[A_,B_,S_]=paintJob(),d=dents(g,7),own=F.paint(panel(u,6,0,A_)),cr=g>2?F.chrome:F.iron,sk=(x,z)=>-.05*Math.pow(x/.85,4)-.06*Math.pow((z+.95)/1.9,2)+.03*Math.exp(-Math.pow((Math.abs(x)-.3)/.06,2))+d(x,z);
        k.add(sheet(1.62,1.95,.022,sk,26,18),own,0,-.02,1.76);if(g===0)k.add(sheet(.5,.7,.012,(x,z)=>sk(x+.5,z-.3)+.012,8,8),F.paint(JUNK[3]),.5,-.02,1.46);
        if(sum(u)>=5)for(const s of[-1,1])k.add(sheet(.19,1.95,.005,(x,z)=>sk(x+s*.14,z)+.014,6,18),F.paint(S_,.7),s*.14,-.02,1.76);
        // knife-edge wings
        for(const s of[-1,1]){const c=F.paint(panel(u,s<0?10:3,s<0?1:4,A_));k.add(sheet(.24,1.98,.05,(x,z)=>.06*clamp((x*s+.1)/.16,0,1)*(1-.5*Math.pow((z+1)/2,3))-.07*Math.pow((z+1)/2,2)-.5*Math.max(0,x*s-.08)+.17*Math.exp(-Math.pow((z+.14)/.42,2))*clamp((x*s+.12)/.08,0,1),6,18),c,s*.9,-.03,1.76)}
        // scoop, then a blower through the bonnet
        const e=u.engine;if(e<3){k.add(sheet(.5,.7,.02,(x,z)=>.085*(1-Math.pow(Math.abs(x)/.25,4))*clamp((z+.35)/.6,.05,1),12,10),e?F.paint(B_,.7):F.dark,0,.0,1.5);k.add(box(.4,.06,.02,.005),F.dark,0,.04,1.86)}else motor(k,{engine:Math.max(4,e)},-.01,1.5,B_);if(e===1||e===2)for(const s of[-1,1])k.add(cyl(.018,.018,.02,8),F.chrome,s*.55,.0,2.5);
        k.add(box(1.86,.07,.08,.03),cr,0,-.11,2.74);for(const s of[-1,1]){const on=g>0||s<0;k.add(box(.4,.13,.06,.02),on?F.dark:F.wood,s*.68,-.13,2.72);if(on)for(const a of[-.09,.09])k.add(cyl(.055,.055,.02,14),F.glow('#ffe2a8',.55),s*.68+a,-.13,2.76,HP)}
        k.add(cyl(.014,.014,.05,6),F.iron,0,-.06,2.66);k.add(cone(.04,.16,4),g>1?F.chrome:F.iron,0,-.03,2.7,HP)},
      body(k,u){const g=grade(u),[A_,B_,S_]=paintJob(),x=.93,zs=[1.62,-1.42],s=1,Y=this.Y;wheels(k,u,x,s,zs);k.go(0,rise(u.tires,s),0);axles(k,s,zs,1.6,g);k.add(box(1.5,.05,4.2,.02),F.iron,0,.46,0);
        for(const q of[-1,1]){const L=q<0;flank(k,F.paint(panel(u,L?10:3,L?1:4,A_)),q,.9,[[2.42,.43],[2.7,.66],[2.7,.84],[2.2,.9],[.72,Y]],.42,[1.62],s);k.add(plate(c=>{c.moveTo(.68,.42);c.lineTo(.68,Y);c.lineTo(-.52,Y+.01);c.lineTo(-.6,.42)},.05),F.paint(panel(u,L?6:8,L?2:5,A_)),q*.905,0,0,0,-HP,0);
          flank(k,F.paint(panel(u,L?2:13,L?3:0,A_)),q,.9,[[-.58,Y+.01],[-1.0,1.06],[-1.9,1.04],[-2.42,.92],[-2.46,.62],[-2.25,.43]],.42,[-1.42],s);lip(k,F.paint(B_,.5),.92,s,zs,2);k.add(box(.03,.03,.15,.01),g>2?F.chrome:F.iron,q*.945,.84,-.38);if(sum(u)>=7)k.add(box(.014,.05,1.5,.005),F.paint(S_,.7),q*.94,.76,.06);
          // thick pillar sweeping down to the tail
          k.add(plate(c=>{c.moveTo(-.46,Y);c.lineTo(-.5,1.4);c.lineTo(-.75,1.4);c.quadraticCurveTo(-1.5,1.28,-1.9,1.04);c.lineTo(-.9,1.0)},.05),F.paint(panel(u,12,1,A_)),q*.74,0,0,q*0,-HP,0)}
        const post=F.paint(B_,.7);for(const q of[-1,1])bar(k,g?post:F.iron,[q*.78,Y,.8],[q*.66,1.4,.16],.05,.05);
        k.add(sheet(1.42,.86,.035,(a,b)=>-.05*Math.pow(a/.7,4)+dents(g,3)(a,b),12,8),F.paint(panel(u,9,2,A_)),0,1.43,-.26);k.add(sheet(1.42,1.3,.03,(a,b)=>-.04*Math.pow(a/.7,4),8,8),F.paint(panel(u,9,2,A_)),0,1.24,-1.3,-.3);k.add(sheet(1.66,.72,.03,(a,b)=>-.03*Math.pow(a/.83,4),8,6),F.paint(panel(u,5,0,A_)),0,1.02,-2.1,-.08);
        if(sum(u)>=5)for(const q of[-.14,.14]){k.add(box(.19,.008,.84,.003),F.paint(S_,.6),q,1.452,-.26);k.add(box(.19,.008,1.26,.003),F.paint(S_,.6),q,1.262,-1.3,-.3);k.add(box(.19,.008,.7,.003),F.paint(S_,.6),q,1.04,-2.1,-.08)}
        for(let i=0;i<5;i++)k.add(box(.9,.025,.07,.008),F.dark,0,1.33-i*.07,-1.0-i*.17,-.1);
        if(g>1){k.add(sheet(1.7,.26,.03,(a,b)=>-b*.3,6,4),F.paint(B_,.5),0,1.12,-2.42);if(g>3){for(const q of[-1,1])k.add(box(.03,.3,.3,.01),F.paint(A_,.4),q*.8,1.25,-2.3);k.add(box(1.72,.03,.34,.012),F.paint(A_,.3),0,1.4,-2.34,.1)}}
        k.add(box(1.72,.5,.05,.02),F.paint(panel(u,5,0,A_)),0,.74,-2.46);k.add(box(1.5,.15,.03,.01),F.dark,0,.84,-2.5);for(let i=0;i<6;i++)k.add(box(.17,.09,.03,.01),F.glow('#d8321c',.4),(i<3?-1:1)*(.28+i%3*.2),.84,-2.515);k.add(box(.44,.13,.012,.01),F.paint('#d9c9a4',.6),0,.66,-2.5);k.add(box(1.84,.13,.1,.03),g>2?F.chrome:F.iron,0,.5,-2.5);
        // fat side pipes: where the noise comes from
        const c=u.engine>2?F.chrome:F.iron;for(const q of u.engine?[-1,1]:[1]){for(let i=0;i<4;i++)k.add(tube([[q*.8,.62,1.0-i*.13],[q*.98,.56,.92-i*.13],[q*1.02,.4,.8-i*.13]],.032,7,10),c);k.add(cyl(.075,.075,1.2,14),c,q*1.02,.38,.16,HP);k.add(cyl(.1,.075,.12,14),F.dark,q*1.02,.38,-.49,HP)}
        seats(k,u,.6,-.34);bottles(k,u,[[-.3,1.12,-1.95],[.3,1.12,-1.95],[-.56,1.12,-1.95],[.56,1.12,-1.95]]);k.go(0,Y,0);this.hood(k,u);k.out();guns(k,u,Y);grille(k,g,.94,.2,.76,2.7,13);if(u.armor){k.add(box(1.9,.13,.16,.04),u.armor>3?F.chrome:F.iron,0,.5,2.78);if(u.armor>2)for(let i=0;i<7;i++)k.add(cone(.035,.2,8),F.steel,-.75+i*.25,.5,2.94,HP)}else k.add(box(1.7,.12,.06,.015),F.wood,0,.5,2.76,0,0,.02);plates(k,u,.95,.64,.06,.3,1.0,B_);aerial(k,-.7,1.05,-2.1,S_);k.out()},
      glass:[[[-.64,1.39,.18],[.64,1.39,.18],[.76,.97,.8],[-.76,.97,.8],-.04,0],[[.68,1.38,.12],[.7,1.38,-.46],[.8,.98,-.44],[.8,.97,.7],-.02],[[-.7,1.38,-.46],[-.68,1.38,.12],[-.8,.97,.7],[-.8,.98,-.44],-.02]]},

    // a flat-faced van under a rack of missiles
    van:{Y:1.22,
      hood(k,u){const g=grade(u),[A_,B_,S_]=paintJob(),d=dents(g,4),own=F.paint(panel(u,7,0,A_)),cr=g>2?F.chrome:F.iron;
        // a stub of a nose that drops away quickly, with the spare wheel lying on it
        k.add(sheet(1.86,1.34,.024,(x,z)=>-.03*Math.pow(x/.93,4)-.24*Math.pow(clamp((z+.1)/.77,0,1),2)+d(x,z),20,14),own,0,-.03,1.45);if(g===0)k.add(sheet(.6,.5,.01,(x,z)=>d(x,z),4,4),F.paint(JUNK[4]),-.5,-.005,1.1,0,.1);
        if(sum(u)>=9)for(const s of[-1,1])k.add(sheet(.26,1.32,.006,(x,z)=>-.24*Math.pow(clamp((z+.1)/.77,0,1),2)-.006,2,12),F.paint(S_,.7),s*.62,-.01,1.45);
        k.go(0,.05,1.24,.04);k.add(turn([[.17,-.075],[.3,-.08],[.35,-.04],[.35,.04],[.3,.08],[.17,.075]],24,false),F.rubber);k.add(turn([[.19,.05],[.15,.02],[.07,.03],[.06,.07],[.001,.075]].reverse(),18),u.tires>3?F.chrome:F.steel);for(let q=0;q<5;q++)bolt(k,Math.sin(q*1.257)*.11,.05,Math.cos(q*1.257)*.11,.014,0,0);k.add(box(.06,.02,.74,.006),F.hide('#3b2219'),0,.085,0,0,.7);k.out();
        for(const s of[-1,1]){k.add(box(.3,.03,.16,.01),F.dark,s*.64,.0,.98);for(let i=0;i<3;i++)k.add(box(.28,.014,.02,.004),cr,s*.64,.018,.93+i*.05);k.add(box(.05,.05,.12,.01),F.glow('#ff9a3c',.5),s*.86,-.0,1.56)}
        k.add(box(1.9,.08,.08,.03),cr,0,-.28,2.12)},
      body(k,u){const g=grade(u),[A_,B_,S_]=paintJob(),x=.94,zs=[1.38,-1.55],s=1.1,Y=this.Y,T_=2.1;wheels(k,u,x,s,zs);k.go(0,rise(u.tires,s),0);axles(k,s,zs,1.7,g);k.add(box(1.7,.06,4.2,.02),F.iron,0,.58,-.3);for(const q of[-1,1])k.add(box(.12,.14,4.3,.02),F.iron,q*.44,.5,-.3);
        for(const q of[-1,1]){const L=q<0;flank(k,F.paint(panel(u,L?10:3,L?1:4,A_)),q,.95,[[2.12,.72],[2.1,.96],[1.62,1.14],[.68,Y]],.54,[1.38],s);k.add(plate(c=>{c.moveTo(.64,.54);c.lineTo(.64,Y);c.lineTo(-.24,Y);c.lineTo(-.24,.54)},.05),F.paint(panel(u,L?6:8,L?2:5,A_)),q*.955,0,0,0,-HP,0);
          flank(k,F.paint(panel(u,L?2:12,L?3:0,A_)),q,.95,[[-.28,2.0],[-.36,T_],[-2.46,T_],[-2.52,2.0],[-2.52,.7]],.54,[-1.55],s);lip(k,g>2?F.paint(B_,.4):F.iron,.96,s,zs,3);k.add(box(.03,.03,.16,.01),g>2?F.chrome:F.iron,q*1.0,1.1,-.14);
          k.add(box(.02,.16,2.1,.006),F.paint(S_,.8),q*.985,1.34,-1.4);k.add(box(.02,.05,2.1,.006),F.paint(B_,.7),q*.985,1.2,-1.4);k.add(box(.04,.03,2.0,.01),F.iron,q*.985,1.52,-1.4);// sliding door rail
          k.add(donut(.2,.02,6,20),g>2?F.chrome:F.iron,q*.98,1.78,-.85,0,HP);k.add(cyl(.19,.19,.02,20),F.dark,q*.978,1.78,-.85,0,0,HP);
          for(const[z,y]of[[-.4,1.98],[-1.4,1.98],[-2.4,1.98],[-2.4,1.0],[-.4,1.0],[-.4,.7]])bolt(k,q*.985,y,z,.016,0,0)}
        k.add(box(1.9,1.5,.06,.02),F.paint(panel(u,9,1,A_)),0,1.34,-2.52);k.add(box(.03,1.4,.03,.008),F.dark,0,1.34,-2.56);for(const q of[-1,1])k.add(box(.05,.2,.04,.01),F.iron,q*.1,1.2,-2.57);
        k.add(sheet(1.9,2.2,.05,(a,b)=>-.04*Math.pow(a/.95,4)+dents(g,3)(a,b)*.6,12,10),F.paint(panel(u,9,2,A_)),0,T_+.01,-1.42);k.add(sheet(1.86,.74,.05,(a,b)=>-.04*Math.pow(a/.93,4)-.08*Math.pow(clamp(b/.37,0,1),2),12,6),F.paint(panel(u,11,0,A_)),0,T_,.02);
        const post=g?F.paint(B_,.7):F.iron;for(const q of[-1,1]){bar(k,post,[q*.9,Y,.78],[q*.86,2.05,.34],.08,.08);bar(k,post,[q*.9,Y,-.26],[q*.88,2.06,-.28],.09,.09)}seats(k,u,.92,-.0);
        // the rack: two boxes of tubes that tilt forward. More tubes are loaded as the weapons improve
        const load=[6,8,10,12,14,16][u.guns],rk=u.guns>3?F.paint(B_,.5):u.guns>1?F.paint('#5c6b4d',.8):F.iron;let n=0;for(const q of[-1,1])k.add(box(.1,.16,1.5,.02),F.iron,q*.5,T_+.1,-1.1);k.add(cyl(.05,.05,1.5,10),F.steel,0,T_+.2,-1.2,0,0,HP);
        for(const q of[-1,1]){k.go(q*.47,T_+.5,-1.05,-.14);k.add(box(.86,.05,1.3,.015),rk,0,.24,0);k.add(box(.86,.05,1.3,.015),rk,0,-.24,0);for(const a of[-1,1])k.add(box(.05,.5,1.3,.015),rk,a*.42,0,0);k.add(box(.8,.46,.05,.01),F.dark,0,0,-.5);for(let r=0;r<2;r++)for(let c=0;c<4;c++){const X=-.29+c*.193,Y_=-.11+r*.22;k.add(cyl(.085,.085,1.22,12),F.dark,X,Y_,.02,HP);k.add(donut(.084,.012,5,14),F.steel,X,Y_,.64);if(n++%16<load){k.add(cyl(.062,.062,.3,10),F.paint('#e9dcc0',.2),X,Y_,.56,HP);k.add(cone(.064,.17,10),F.paint('#c2452d',.15),X,Y_,.79,HP)}}k.out()}
        bottles(k,u,[[-.98,.82,-.4],[.98,.82,-.4],[-.98,.82,-.4],[.98,.82,-.4]].slice(0,2));pipes(k,u,1.0,.46,.6,-.7);
        for(const q of[-.3,.3])bar(k,F.steel,[q+.55,.95,-2.6],[q+.55,T_+.02,-2.6],.03,.03,true);for(let i=0;i<5;i++)bar(k,F.steel,[.25,1.05+i*.22,-2.6],[.85,1.05+i*.22,-2.6],.026,.026,true);
        k.go(0,Y,0);this.hood(k,u);k.out();guns(k,u,Y);grille(k,g,1.1,.26,.8,2.12);for(const q of g?[-1,1]:[-1])lampR(k,q*.74,.82,2.12,.12,g);bars(k,u,.98,.56,2.26);plates(k,u,1.0,.84,.22,.4,.8,B_);if(u.armor>3)for(const q of[-1,1])k.add(box(.05,.5,1.9,.015),F.steel,q*.99,1.76,-1.45);
        tails(k,.8,.8,-2.56);aerial(k,-.86,2.1,-2.3,S_);k.out()},
      glass:[[[-.8,2.02,.38],[.8,2.02,.38],[.86,1.25,.8],[-.86,1.25,.8],-.05,0],[[.88,2.0,.32],[.9,2.0,-.22],[.93,1.26,-.22],[.93,1.26,.72],-.02],[[-.9,2.0,-.22],[-.88,2.0,.32],[-.93,1.26,.72],[-.93,1.26,-.22],-.02]]},

    // six wheels, slab armour, a lightning coil on the back
    hauler:{Y:1.42,
      hood(k,u){const g=grade(u),[A_,B_,S_]=paintJob(),own=F.paint(panel(u,6,0,A_)),oth=F.paint(panel(u,4,5,A_)),cr=g>2?F.chrome:F.iron;
        // folded armour plate: a flat middle and two slopes
        k.add(box(.84,.05,1.7,.012),own,0,-.03,1.64);for(const s of[-1,1]){k.add(box(.66,.05,1.7,.012),s<0?oth:own,s*.7,-.1,1.64,0,0,-s*.24);for(let i=0;i<7;i++){bolt(k,s*.38,.0,.9+i*.24,.02,0,0,g>2?F.brass:F.steel);bolt(k,s*.94,-.13,.9+i*.24,.02,0,0,g>2?F.brass:F.steel)}for(let i=0;i<5;i++)k.add(box(.3,.03,.05,.008),F.dark,s*.68,-.055,1.15+i*.13,.3,0,-s*.24);
          // small coils at the corners
          k.add(cyl(.05,.06,.05,10),F.iron,s*.9,-.08,2.3);for(let i=0;i<4;i++)k.add(donut(.045-i*.005,.014,6,14),F.copper,s*.9,-.03+i*.032,2.3,HP);k.add(ball(.034,10),F.glow('#9fd4ff',.9),s*.9,.11,2.3)}
        if(g===0){k.add(box(.5,.02,.4,.006),F.paint(JUNK[1]),.1,.0,1.95,0,.2);k.add(box(.7,.02,.16,.006),F.wood,-.1,.005,1.1,0,-.1)}if(sum(u)>=9)for(let i=0;i<5;i++)k.add(slab(.12,.004,.24),F.paint(i%2?S_:'#1d1614',.6),-.24+i*.12,-.002,2.32,0,.5);
        motor(k,u,-.005,1.5,B_);k.add(tube([[.86,-.06,2.2],[.6,.0,1.7],[.5,.0,1.0],[.56,.0,.8]],.016,6,24),F.copper);k.add(tube([[-.86,-.06,2.2],[-.6,.0,1.7],[-.5,.0,1.0],[-.56,.0,.8]],.016,6,24),F.copper);
        k.add(box(2.1,.1,.1,.02),cr,0,-.1,2.52);// top edge of the plough
        for(let i=0;i<9;i++)k.add(cone(.04,.15,6),u.armor>1?F.steel:F.iron,-.96+i*.24,-.03,2.56,.5)},
      body(k,u){const g=grade(u),[A_,B_,S_]=paintJob(),x=1.04,s=1.22,zs=[1.6,-.62,-2.18],Y=this.Y,T_=2.18,own=F.paint(panel(u,6,0,A_));wheels(k,u,x,s,zs);k.go(0,rise(u.tires,s),0);axles(k,s,zs,1.9,g);k.add(box(1.7,.1,5,.02),F.iron,0,.72,-.3);for(const q of[-1,1])k.add(box(.14,.2,5.1,.02),F.iron,q*.5,.64,-.3);
        for(const q of[-1,1]){const L=q<0;flank(k,F.paint(panel(u,L?10:3,L?1:4,A_)),q,1.03,[[2.5,1.05],[2.48,1.26],[.74,1.3]],.8,[1.6],s,.07);flank(k,F.paint(panel(u,L?6:8,L?2:5,A_)),q,1.03,[[.68,1.34],[-2.86,1.34],[-2.95,.95]],.8,[-.62,-2.18],s,.07);
          // upper hull leans in
          k.add(plate(c=>{c.moveTo(.7,0);c.lineTo(.36,.82);c.lineTo(-.62,.86);c.lineTo(-.62,0)},.06),F.paint(panel(u,L?2:13,L?3:0,A_)),q*.97,1.34,0,0,-HP,0);k.add(plate(c=>{c.moveTo(-.66,0);c.lineTo(-.66,.62);c.lineTo(-2.5,.62);c.lineTo(-2.86,0)},.06),F.paint(panel(u,L?11:7,L?4:1,A_)),q*.97,1.34,0,0,-HP,0);
          for(let i=0;i<8;i++)bolt(k,q*1.08,1.27,-2.7+i*.48,.022,0,0);for(const z of[-.8,-1.5,-2.2])for(const y of[1.44,1.86])bolt(k,q*1.01,y,z,.022,0,0);k.add(box(.03,.16,.4,.01),F.dark,q*1.005,1.72,-1.5);lip(k,F.iron,1.05,s,zs,3);k.add(box(.03,.05,.18,.01),g>2?F.chrome:F.iron,q*1.01,1.5,-.4)}
        k.add(box(1.96,.06,1.0,.015),own,0,T_+.01,-.12);k.add(box(1.96,.06,1.86,.015),F.paint(panel(u,9,1,A_)),0,1.98,-1.58);k.add(box(1.96,.72,.07,.015),F.paint(panel(u,9,1,A_)),0,1.64,-2.68,.5);k.add(box(1.96,.5,.07,.015),F.paint(panel(u,5,3,A_)),0,1.1,-2.92);k.add(box(1.94,.24,.06,.015),F.paint(B_,.7),0,2.08,-.62);
        // screen: armour with a wide slit, and a visor
        k.add(box(1.94,.1,.07,.015),own,0,2.12,.38,-.38);k.add(box(1.96,.06,.3,.015),F.paint(B_,.7),0,2.2,.5,.12);for(const q of[-1,0,1])bar(k,own,[q*.93,1.42,.72],[q*.93,2.14,.38],q?.1:.05,.07);seats(k,u,1.1,-.05);
        if(g>2)for(let i=0;i<4;i++)lampR(k,-.6+i*.4,2.32,.3,.1,g);
        // the coil
        k.go(0,2.0,-1.62);k.add(cyl(.36,.44,.14,20),F.iron,0,.07,0);k.add(cyl(.15,.19,1.0,18),F.paint('#3a2f2a',.3),0,.62,0);for(let i=0;i<16;i++)k.add(donut(.2-i*.003,.022,6,22),F.copper,0,.2+i*.05,0,HP);k.add(donut(.34,.09,10,30),g>1?F.chrome:F.steel,0,1.2,0,HP);k.add(ball(.13,14),F.glow('#9fd4ff',.9),0,1.32,0);for(let i=0;i<4;i++){const a=i*HP+.78;bar(k,F.iron,[Math.cos(a)*.56,.0,Math.sin(a)*.5],[Math.cos(a)*.2,.5,Math.sin(a)*.2],.035,.035,true)}
        for(const q of[-1,1])k.add(tube([[q*.2,.16,0],[q*.5,.1,.1],[q*.74,.1,.5],[q*.8,.14,.9]],.03,7,18),F.copper);k.out();
        bottles(k,u,[[-.7,2.13,-2.0],[.7,2.13,-2.0],[-.7,2.13,-1.1],[.7,2.13,-1.1]]);for(const q of u.engine>1?[-1,1]:[1]){k.add(cyl(.07,.07,1.0,12),u.engine>2?F.chrome:F.iron,q*.78,2.45,-.8);k.add(cyl(.09,.07,.1,12),F.dark,q*.78,2.98,-.8)}
        k.go(0,Y,0);this.hood(k,u);k.out();guns(k,u,Y);grille(k,g,1.2,.3,1.14,2.5,11);for(const q of g?[-1,1]:[-1])lampR(k,q*.84,1.12,2.52,.12,g);
        // plough: two blades meeting in front
        for(const q of[-1,1]){k.add(box(1.22,.62,.07,.015),u.armor>3?F.paint(B_,.5):u.armor?F.steel:F.paint(JUNK[2]),q*.56,.82,2.76,-.12,q*.34);for(let i=0;i<4;i++)if(sum(u)>=5)k.add(box(.12,.6,.012,.004),F.paint(i%2?'#1d1614':'#d99a22',.8),q*(.2+i*.25),.82,2.86-(.2+i*.25-.0)*.345,-.12,q*.34,.5);bar(k,F.iron,[q*.5,.74,2.1],[q*.56,.8,2.72],.1,.1)}
        if(u.armor>1)for(const q of[-1,1]){k.add(box(.05,.4,.56,.015),u.armor>3?F.paint(B_,.4):F.steel,q*1.09,1.06,.48);k.add(box(.05,.34,.7,.015),u.armor>3?F.paint(B_,.4):F.steel,q*1.01,1.66,-2.1)}
        tails(k,.8,1.14,-2.98);aerial(k,-.88,2.0,-2.4,S_);k.out()},
      glass:[[[-.86,2.06,.44],[-.04,2.06,.44],[-.04,1.5,.73],[-.88,1.5,.73],0,0],[[.04,2.06,.44],[.86,2.06,.44],[.88,1.5,.73],[.04,1.5,.73],0],[[1.01,2.04,.3],[1.01,2.04,-.4],[1.01,1.62,-.4],[1.01,1.62,.48],0],[[-1.01,2.04,-.4],[-1.01,2.04,.3],[-1.01,1.62,.48],[-1.01,1.62,-.4],0]]},
  };
  Object.assign(BODY_,RIGS({JUNK,F,box,cyl,ball,donut,cone,turn,tube,spring,plate,sheet,bar,bolt,grade,sum,panel,wheels,axles,flank,lip,lampR,bottles,seats,aerial,guns,tails,motor,grille,rise,clear,dents,paintJob,plates}));
  // windows, cut for each body: corners go top left, top right, bottom right, bottom left
  const paneGeo=l=>{const P=[],V=[],I=[];for(const[a,b,c,d,bow,half=1]of l){const A=[a,b,c,d].map(v=>new T.Vector3(...v)),n=A[1].clone().sub(A[0]).cross(A[3].clone().sub(A[0])).normalize(),o=P.length/3,N=6;for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const u=i/N,v=j/N,q=A[0].clone().lerp(A[1],u).lerp(A[3].clone().lerp(A[2],u),v).addScaledVector(n,bow*(1-(2*u-1)**2)*(1-(2*v-1)**4));P.push(q.x,q.y,q.z);V.push((u+half)*.5,1-v);if(i<N&&j<N){const k=o+j*(N+1)+i;I.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2)}}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(V,2));g.setIndex(I);g.computeVertexNormals();return g};
  const SIZE={buggy:1.18,truck:1.24,muscle:1,van:1.1,hauler:1.22,goat:1.4,moth:1.06,phoenix:1.16};
  const bodyGeo=(u,id)=>{now=id;Car.US.uRust.value=wear(u);const k=Kit(.95,31);BODY_[id].body(k,u);return k.done()};

  // the rest of the game asks Car for the garage model and the bonnet; answer for whichever one is out
  const old={dress:Car.dress,hoodGeo:Car.hoodGeo,heroGeo:Car.heroGeo};let glass=null,stock=null,hoodOf='';
  Car.dress=(hero,u)=>{const id=shown_().id;if(id==='runner'){old.dress(hero,u);stock=stock||hero.children.find(c=>c!==glass&&!c.deco);stock.visible=true;if(glass)glass.visible=false;return}
    if(stock)stock.visible=false;hero.geometry.dispose();hero.geometry=bodyGeo(u,id);if(!glass){glass=new T.Mesh(new T.BufferGeometry(),glassMat(0));glass.renderOrder=3;hero.add(glass)}const b=BODY_[id];glass.geometry=b.panes=b.panes||paneGeo(b.glass);glass.material=glassMat(grade(u));glass.position.y=rise(u.tires,SIZE[id]);glass.visible=true};
  Car.hoodGeo=u=>{const id=current().id;now=hoodOf=id;if(id==='runner')return old.hoodGeo(u);Car.US.uRust.value=wear(u);const k=Kit(.95,31);BODY_[id].hood(k,u);return k.done()};
  Car.heroGeo=u=>{const id=shown_().id;return id==='runner'?old.heroGeo(u):bodyGeo(u,id)};

  // ---- numbers: called by fitOut, so at the start of a run and after every upgrade ----
  function fit(){view=null;if(!run.driven)flames.length=0;const r=current(),full=p.hull>=p.maxHull-.01,u=save.up;p.maxRockets=Math.max(3,6+u.guns+r.missiles)+(Finds.set(1)?2:0);p.rockets=Math.min(p.rockets,p.maxRockets);p.maxHull=Math.round((100+u.armor*35)*r.hp)+(Finds.set(0)?15:0);p.hull=full?p.maxHull:Math.min(p.hull,p.maxHull);MYBODY.m=r.mass;MYBODY.I=4.2*r.mass;const s=R_;Object.assign(s,{charge:0,hop:0,air:0,gun:0,queue:[],said:0,t:0});for(const m of swarm)m.on=m.m.visible=false;for(const b of bolts)b.visible=false;if(hoodOf!==r.id)paintHood()}
  const R_={charge:0,hop:0,air:0,gun:0,queue:[],said:0,t:0};

  // ---- tricks ----
  const swarm=Array.from({length:20},()=>{const m=new T.Mesh(build([[C(.07,.07,.6,7),'#e9dcc0',0,0,0,HP],[new T.ConeGeometry(.08,.22,7),'#c2452d',0,0,.41,HP],[B(.3,.03,.16),'#3a302b',0,0,-.26],[B(.03,.3,.16),'#3a302b',0,0,-.26]],.05),MAT);m.visible=false;scene.add(m);return{m,on:false}});
  const boltMat=new T.MeshBasicMaterial({color:'#cfe4ff',transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}),bolts=Array.from({length:4},()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(10*2*18),3));const m=new T.Mesh(g,boltMat);m.visible=false;m.frustumCulled=false;m.life=0;scene.add(m);return m});let bn=0;
  // a jagged streak of light from a to b
  function zap(a,b,w=.1){const m=bolts[bn=(bn+1)%bolts.length],q=m.geometry.attributes.position,d=b.clone().sub(a),L=d.length(),x=new T.Vector3(0,1,0).cross(d).normalize(),y=d.clone().cross(x).normalize(),pt=i=>{const e=Math.sin(i/10*PI)*L*.06;return a.clone().addScaledVector(d,i/10).addScaledVector(x,rr2(e)).addScaledVector(y,rr2(e))};let o=0,A=a.clone();
    for(let i=1;i<=10;i++){const Bq=i<10?pt(i):b.clone();for(const n of[x,y]){const v=[A.clone().addScaledVector(n,w),A.clone().addScaledVector(n,-w),Bq.clone().addScaledVector(n,w),Bq.clone().addScaledVector(n,-w)];for(const j of[0,1,2,2,1,3])q.setXYZ(o++,v[j].x,v[j].y,v[j].z)}A=Bq}q.needsUpdate=true;m.visible=true;m.life=.2}
  const gap=(e,x=p.x,z=p.z)=>Math.hypot(e.x-x,e.z-z),high=e=>e.y+(e.type==='rig'?3.2:e.type==='gyro'?.3:1.2);
  // the tap on the glass. undefined: the ordinary missile
  function fire(){const r=current();if(G.mode!=='run'||p.dead)return;
    if(r.id==='buggy'&&!G.lock&&!G.lesson){if(p.air>0||R_.hop>0)return false;R_.hop=.5;p.y+=.25;p.vy=Math.max(p.vy,0)+13;Sound.play.boost();buzz(30);for(let i=0;i<8;i++)puff(p.x+rr2(1.6),p.y,p.z+rr2(1.6),{life:.7,s:.6,s1:2.6,a:.35,vy:1,vx:p.vx*.5,vz:p.vz*.5});return true}
    if(r.id==='van'){if(run.rk<1)return false;if(p.rockets<=0){Sound.play.dry();return false}run.rk=0;p.rockets--;run.fired=true;if(!save.rk){save.rk=1;store()}
      const l=G.foes.filter(e=>{if(!e.alive)return false;const d=gap(e);let a=Math.atan2(e.x-p.x,e.z-p.z)-p.h;a=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));return d<140&&a<(d<20?1.4:.95)}).sort((a,b)=>gap(a)-gap(b));if(G.lock){const i=l.indexOf(G.lock.e);if(i>0){l.splice(i,1);l.unshift(G.lock.e)}}
      for(let i=0;i<10;i++)R_.queue.push({t:i*.075,e:l.length?l[i%Math.min(l.length,5)]:null,s:i%2?1:-1,f:(i-4.5)*.075});p.shake=Math.max(p.shake,.35);p.recoil=2;buzz(60);return true}}
  function launch(q){const r=swarm.find(r=>!r.on);if(!r)return;const fx=Math.sin(p.h),fz=Math.cos(p.h);r.on=r.m.visible=true;r.t=0;r.e=q.e&&q.e.alive?q.e:null;r.x=p.x+fx*2.6+fz*-q.s*.8;r.z=p.z+fz*2.6+fx*q.s*.8;r.y=p.y+2.15;r.v=Math.max(26,p.speed+18);const a=p.h+q.f*1.6;r.dx=Math.sin(a);r.dz=Math.cos(a);r.dy=.16;r.ph=Math.random()*6.3;const l=Math.hypot(r.dx,r.dy,r.dz);r.dx/=l;r.dy/=l;r.dz/=l;Sound.play.shot(.9);if(!q.t||Math.random()<.35)Sound.play.rocket();puff(r.x,r.y,r.z,{life:.3,vx:p.vx,vz:p.vz,s:.3,s1:1.1,a:.28,c:'#b8a898'})}
  function fly(dt){const u=save.up.guns;for(const r of swarm)if(r.on){r.t+=dt;r.v=Math.min(115,r.v+95*dt);if(r.e&&!r.e.alive)r.e=G.foes.filter(e=>e.alive&&gap(e,r.x,r.z)<45).sort((a,b)=>gap(a,r.x,r.z)-gap(b,r.x,r.z))[0]||null;
      if(r.e&&r.t>.12){const e=r.e,X=e.x+e.vx*.06-r.x,Y=high(e)-r.y,Z=e.z+e.vz*.06-r.z,D=Math.hypot(X,Y,Z)||1,k=Math.min(1,(3+r.t*20)*dt),w=Math.min(.35,D/90),s=Math.sin(r.t*13+r.ph)*w,c=Math.cos(r.t*11+r.ph)*w*.6;r.dx+=(X/D+Z/D*s-r.dx)*k;r.dy+=(Y/D+c-r.dy)*k;r.dz+=(Z/D-X/D*s-r.dz)*k;const l=Math.hypot(r.dx,r.dy,r.dz)||1;r.dx/=l;r.dy/=l;r.dz/=l}else if(r.t>.12)r.dy-=.3*dt;
      let hit=false;for(let i=0;i<4&&!hit;i++){r.x+=r.dx*r.v*dt/4;r.y+=r.dy*r.v*dt/4;r.z+=r.dz*r.v*dt/4;for(const o of G.foes)if(o.alive&&gap(o,r.x,r.z)<o.K.r+.9&&r.y<o.y+(o.type==='rig'?8:3.5)){hit=true;break}if(r.y<terrain(r.x,r.z)+.1||r.t>.15&&!free(r.x,r.z,.1)&&r.y<terrain(r.x,r.z)+3)hit=true}
      r.m.position.set(r.x,r.y,r.z);r.m.lookAt(r.x+r.dx,r.y+r.dy,r.z+r.dz);if(r.t>.06){puff(r.x-r.dx*.5,r.y,r.z-r.dz*.5,{life:.5,s:.12,s1:.6,a:.24,c:'#b3a698'});puff(r.x-r.dx*.4,r.y,r.z-r.dz*.4,{life:.09,s:.5,s1:.2,a:1,add:1,c:'#ffb04a',k:3})}
      if(hit||r.t>2.3){r.on=r.m.visible=false;for(let i=0;i<5;i++)puff(r.x+rr2(.5),r.y+rr2(.5),r.z+rr2(.5),{life:.3+Math.random()*.25,vx:rr2(5),vy:1+Math.random()*4,vz:rr2(5),s:.7,s1:2.3,a:.7,add:.35,c:i%2?'#ff5a12':'#ffb03a',k:1.7});sparks(r.x,r.y,r.z,5,1);const d=gap(p,r.x,r.z);Sound.play.boom(clamp(.5-d/260,.12,.4));blast.position.set(r.x,r.y+2,r.z);blast.intensity=Math.max(blast.intensity,380);p.shake=Math.max(p.shake,clamp(.3-d/90,0,.25));
        for(const o of[...G.foes])if(o.alive){const q=gap(o,r.x,r.z);if(q<4.5+o.K.r)hurtFoe(o,(38+u*9)*(1-Math.max(0,q-o.K.r)/8),true)}}}}
  // everything within R is hit and thrown clear
  function slam(x,z,R,dmg,pow,skip){for(const e of[...G.foes])if(e.alive&&e!==skip){const d=gap(e,x,z);if(d>R+e.K.r)continue;const k=1-.6*Math.min(1,d/R),m=Math.sqrt(e.K.mass),dx=(e.x-x)/(d||1),dz=(e.z-z)/(d||1);e.vx+=dx*pow*k/m;e.vz+=dz*pow*k/m;e.loose=.6;hurtFoe(e,dmg*k,true);if(e.alive&&e.K.mass<=2&&!e.K.solo)flip(e,8*k)}
    for(let i=0;i<22;i++){const a=i/22*6.283;puff(x+Math.sin(a)*2,terrain(x,z)+.5,z+Math.cos(a)*2,{life:.75,vx:Math.sin(a)*R*1.6+p.vx*.4,vz:Math.cos(a)*R*1.6+p.vz*.4,vy:1.5,drag:2.2,s:1,s1:4,a:.42,c:i%3?'#a8785a':'#d9b48a'})}}
  // one call a frame, between the guns and the missiles
  function step(dt){
    for(const b of bolts)if(b.visible&&(b.life-=dt)<=0)b.visible=false;for(const q of R_.queue)if((q.t-=dt)<=0){q.t=0;q.go=1;if(!p.dead)launch(q)}R_.queue=R_.queue.filter(q=>!q.go);fly(dt);
    if(p.dead||G.lesson)return;const r=current(),u=save.up;R_.t+=dt;burn(dt);
    if(!R_.said&&R_.t>7&&!G.radio&&!queue.length){R_.said=1;save.rideTips=save.rideTips||{};if(!save.rideTips[r.id]&&r.id!=='runner'){save.rideTips[r.id]=1;store();say(TIP[r.id])}}
    if(r.id==='runner'){for(const m of pickups)if(m.on){const dx=p.x-m.position.x,dz=p.z-m.position.z,d=Math.hypot(dx,dz);if(d<32&&d>10){const s=dt*(20+p.speed)/d;m.position.x+=dx*s;m.position.z+=dz*s;m.position.y+=(terrain(m.position.x,m.position.z)+.9-m.position.y)*Math.min(1,9*dt);if(Math.random()<dt*9)puff(m.position.x,m.position.y,m.position.z,{life:.35,s:.2,s1:.05,a:.9,add:1,c:'#ffd27a',k:2})}}}
    else if(r.id==='buggy'){R_.hop-=dt;if(p.air>0){p.inv=Math.max(p.inv,.05);R_.air=Math.max(R_.air,p.air)}else if(R_.air>0){if(R_.air>.5){const big=Math.min(1.6,.7+R_.air*.45);slam(p.x+p.vx*.05,p.z+p.vz*.05,15*big,(48+u.guns*12+u.armor*8)*big,17,null);Sound.play.boom(.6);p.shake=Math.max(p.shake,.4);buzz(70)}R_.air=0}}
    else if(r.id==='truck'){R_.gun-=dt;if(R_.gun<=0){let b=null,bs=1e9;const first=G.lock&&G.lock.e;for(const e of G.foes)if(e.alive&&!e.guard){const d=gap(e);if(d>75)continue;const s=d+(e===first?60:0);if(s<bs){bs=s;b=e}}
        if(b){R_.gun=.17-u.guns*.008;const A=new T.Vector3(p.x-Math.sin(p.h)*.4+rr2(.15),p.y+2.9,p.z-Math.cos(p.h)*.4+rr2(.15)),Bb=new T.Vector3(b.x+rr2(.8),high(b)+rr2(.5),b.z+rr2(.8));tracer(A,Bb,0xffb45a,p.vx,p.vz);sparks(Bb.x,Bb.y,Bb.z,3,.7);Sound.play.shot(.55);hurtFoe(b,(5.5+u.guns*2)*(has('guns')?1.2:1))}else R_.gun=.1}}
    else if(r.id==='muscle'){for(const e of G.foes)if(e.tk&&!e.boomed){e.boomed=1;const x=e.x,z=e.z;explode(x,p.y+1,z,1.5);slam(x,z,17,70+u.armor*14+u.engine*8,20,e);Sound.play.boom(.85);p.tank=Math.min(1,p.tank+.06)}if(p.b>.6&&p.air<=0)for(const s of[-1,1])if(Math.random()<dt*50)puff(p.x-Math.sin(p.h)*.6+Math.cos(p.h)*s*1.3,p.y+.5,p.z-Math.cos(p.h)*.6-Math.sin(p.h)*s*1.3,{life:.25,vx:p.vx*.7,vz:p.vz*.7,s:.35,s1:1.1,a:.8,add:.8,c:'#ff7a2a',k:2})}
    else if(r.id==='hauler'){R_.charge+=dt/(1.9-u.guns*.14);if(R_.charge>=1){const l=G.foes.filter(e=>e.alive&&!e.guard&&gap(e)<30+e.K.r).sort((a,b)=>gap(a)-gap(b)).slice(0,u.guns>2?4:3);if(l.length){R_.charge=0;hood.updateWorldMatrix(true,false);const near=s=>hood.localToWorld(new T.Vector3(s*.9,.11,2.3)),c=near(1),d=near(-1),f=l[0];let A=Math.hypot(c.x-f.x,c.z-f.z)<Math.hypot(d.x-f.x,d.z-f.z)?c:d;l.forEach((e,i)=>{const Bb=new T.Vector3(e.x,high(e),e.z);zap(A,Bb,i?.07:.035);A=Bb;sparks(Bb.x,Bb.y,Bb.z,9,1.2);e.loose=Math.max(e.loose,.7);e.w+=rr2(2.5)/Math.sqrt(e.K.mass);if(e.K.mass<10){e.vx*=.72;e.vz*=.72}e.atk=Math.min(e.atk,0);hurtFoe(e,(56+u.guns*18)*(1-i*.15),true)});blast.position.copy(A).y+=2;blast.intensity=Math.max(blast.intensity,300);Sound.play.smash();Sound.play.ping();Sound.play.shot(1)}else R_.charge=1}}
  }
  // ---- Phoenix: fire on the ground behind you, and one more life ----
  const flames=[];let drip=0,bite=0;
  function burn(dt){drip-=dt;if(current().id==='phoenix'&&p.b>.6&&p.air<=0&&p.speed>14&&drip<0){drip=.11;flames.push({x:p.x-Math.sin(p.h)*3,z:p.z-Math.cos(p.h)*3,t:3.2});if(flames.length>32)flames.shift()}
    for(const f of flames){f.t-=dt;if(Math.random()<dt*7*Math.min(1,f.t))puff(f.x+rr2(1.3),terrain(f.x,f.z)+.3,f.z+rr2(1.3),{life:.55,vy:4,s:.9,s1:.3,a:.85,add:.9,c:Math.random()<.5?'#ff7a2a':'#ffb03a',k:1.8})}
    if(current().id==='phoenix'&&p.b>.3)for(const s of[-1,1])if(Math.random()<dt*45)puff(p.x-Math.sin(p.h)*3+Math.cos(p.h)*s*.62,p.y+1.45,p.z-Math.cos(p.h)*3-Math.sin(p.h)*s*.62,{life:.18,vx:p.vx*.8,vz:p.vz*.8,s:.5,s1:.15,a:.9,add:1,c:'#ffa04a',k:2});
    while(flames.length&&flames[0].t<=0)flames.shift();if((bite-=dt)<0){bite=.25;if(flames.length)for(const e of[...G.foes])if(e.alive&&!e.K.fly&&flames.some(f=>gap(e,f.x,f.z)<3+e.K.r))hurtFoe(e,20+u_()*4)}}
  const u_=()=>save.up.guns;
  function reborn(){if(current().id!=='phoenix'||run.reborn||G.lesson)return false;run.reborn=1;p.hull=p.maxHull*.5;p.inv=3;p.tank=1;p.spent=false;G.hook=null;explode(p.x,p.y+1,p.z,1.6);slam(p.x,p.z,22,150+u_()*20,24,null);for(let i=0;i<30;i++){const a=i/30*6.283;puff(p.x+Math.sin(a)*2,p.y+1,p.z+Math.cos(a)*2,{life:1,vx:p.vx+Math.sin(a)*16,vz:p.vz+Math.cos(a)*16,vy:6,s:1.2,s1:.3,a:1,add:1,c:i%2?'#ff7a2a':'#ffd06a',k:2})}Sound.play.boom(1);Sound.play.win();buzz(120);say('Reborn! That only works once a trip.','#ffb04a',true);return true}
  const climbs=()=>current().id==='goat';
  const TIP={goat:'Forget the road. Point it at a cliff and keep going.',moth:'They will not hear you coming. Hit them first.',phoenix:'Boost past them and leave them the fire.',buggy:'Nobody in your sights? Press the missile button to leap.',truck:'Your gunner is in the back. They cover every side.',muscle:'Ram a raider at full boost. The blast throws the rest.',van:'Press the missile button to let the whole rack go.',hauler:'The coil is live. Let them come close.'};

  // ---- the car lot ----
  const css=document.createElement('style');css.textContent='.ride{align-items:stretch;min-height:max-content!important;flex:none!important;padding:5px 4px!important}.ride .n{display:flex;flex-direction:column;justify-content:center;gap:1px}.ride .t{display:block;font-size:15px;line-height:1.05;color:#a93620}.ride .w{display:block;font-size:15px;line-height:1.05;color:#4f6b2c}.ride .s{display:none;gap:3px 9px;flex-wrap:wrap;margin-top:3px;font-size:14px;line-height:1;color:var(--soft)}.ride .s span{display:flex;align-items:center;gap:4px}.ride .s b{display:block;width:26px;height:9px;border:1.5px solid var(--ink);border-radius:4px;background:#dcc391;overflow:hidden}.ride .s b u{display:block;height:100%;background:#e0803a}.ride.sel{background:#e2b04a40}.ride.sel .s{display:flex}.ride .t{display:none}.ride.sel .t{display:block}.ride .c{align-self:center;min-width:64px}.ride.sel .c{background:#c2452d;color:#fff3d6}.ride.out .c{background:#8fae6d;color:var(--ink)}';document.head.append(css);
  let sel=null;
  const gauge=(n,v)=>`<span>${n}<b><u style="width:${Math.round(clamp(v,.06,1)*100)}%"></u></b></span>`;
  // fills el with one row per vehicle. First tap shows it, second tap buys it or takes it out. changed(id) runs after either
  function draw(el,changed){sel=sel||current().id;const cur=current().id;
    el.innerHTML=LIST.map(r=>{const own=owns(r.id),out=r.id===cur,s=r.id===sel;return`<button class="up ride${s?' sel':''}${out?' out':''}" data-ride="${r.id}" ${!own&&(r.bp||r.price>save.bank)?'data-poor':''}><span class="n">${r.name}<span class="d">${r.line}</span><span class="w">${r.bp&&!own?'Only from a blueprint, in the garage':'Built for: '+r.built}</span><span class="t">${r.trick}</span><span class="s">${gauge('Speed',(r.top-.8)/.52)}${gauge('Health',r.hp/2.2)}${gauge('Grip',(r.grip-.7)/.42)}${gauge('Sand',(r.dirt-.8)/.42)}${gauge('Missiles',(6+r.missiles)/8)}</span></span><span class="c">${out?'In use':own?(s?'Drive':'Yours'):r.bp?Craft.note(r.id):s?'Buy '+r.price:r.price}</span></button>`}).join('');
    el.onclick=e=>{const b=e.target.closest('[data-ride]');if(!b)return;const id=b.dataset.ride;if(id!==sel){sel=id;Sound.play.click();preview(id)}else if(id!==current().id){const r=owns(id)?select(id):buy(id);if(!r){Sound.play.deny();b.classList.remove('no');void b.offsetWidth;b.classList.add('no');return}Sound.play.buy();if(changed)changed(id)}else return;const y=el.scrollTop;draw(el,changed);el.scrollTop=y;const q=el.querySelector('.sel');if(q)q.scrollIntoView({block:'nearest'})}}
  function preview(id){view=byId(id)||null;if(view===current())view=null;Car.dress(hero,save.up)}
  function select(id){if(!owns(id))return false;save.ride=id;view=null;store();Car.dress(hero,save.up);paintHood();return true}
  function buy(id){const r=byId(id);if(!r||r.bp||owns(id)||save.bank<r.price)return false;save.bank-=r.price;save.rides.push(id);return select(id)}
  // call when the lot closes, so the stage goes back to the one you drive
  function leave(){sel=null;if(view){view=null;Car.dress(hero,save.up)}}
  // the car lot's own card, opened from the town
  const el_=i=>document.getElementById(i),till=()=>{el_('lotBank').textContent=save.bank};
  function open(){till();draw(el_('lotRows'),till);show('carlot');const q=el_('lotRows').querySelector('.sel');if(q)q.scrollIntoView({block:'nearest'});save.lotSeen=Math.max(save.lotSeen||0,save.bank);store()}
  const news=()=>LIST.some(r=>!r.bp&&!owns(r.id)&&r.price<=save.bank&&r.price>(save.lotSeen||0));
  // how high the bonnet stands, for the guns in the view from behind
  const deck=()=>{const id=current().id;return id==='runner'?Car.deck(save.up):BODY_[id].Y+rise(save.up.tires,SIZE[id])};
  return{reborn,climbs,open,news,deck,LIST,reach:()=>current().reach,get stat(){return current()},current,owns,buy,select,preview,draw,leave,fit,fire,step,get tyres(){return tyres_}};
})();
