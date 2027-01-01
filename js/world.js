// World: a streamed map. Ground, roads, props and landmarks are made around the car as it drives and dropped behind it.
// Units are metres. Forward for heading h is (sin h, cos h).
const MPH=2.2369;// one unit is one metre, speeds are metres a second
const T=THREE,S=384,RN=39,OLD=19,HALF=(RN+1.5)*S,CELL=6,CS=32,CH=CELL*CS,CN=2*HALF/CH;// roads run on lines -RN..RN; the map is CN x CN ground chunks
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
function seeded(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const R=seeded(90909),hash2=(i,j,k=0)=>Math.imul(i+977,73856093)^Math.imul(j+1409,19349663)^Math.imul(k+7,83492791);

// ---- the five lands ----
// The Open Waste around Haven, three lands side by side around that, the Deadlands outside them all. Cliffs stand on every border.
// landAt answers 0 waste, 1 salt, 2 canyons, 3 cinders, 4 deadlands, and leaves the distance to the nearest border in EDGE. The ground shader does the same sums.
const TAU=Math.PI*2,HWY=4,CLIFF=130;let EDGE=0;// every HWY-th road is a highway: only those cut through the cliffs
const homeR=a=>2450+220*Math.sin(3*a+1)+110*Math.sin(7*a),deadR=a=>9990+330*Math.sin(4*a+.5)+150*Math.sin(9*a);
const cutA=r=>Math.PI/4-.07*Math.sin(r*.0009)-.03*Math.sin(r*.003);
function landAt(x,z){const r=Math.hypot(x,z),a=Math.atan2(x,z),h=r-homeR(a),d=r-deadR(a);if(h<0){EDGE=-h;return 0}if(d>0){EDGE=d;return 4}
  const s=(((a-cutA(r))/TAU*3)%3+3)%3,k=s|0,f=s-k;EDGE=Math.min(h,-d,Math.min(f,1-f)*TAU/3*r);return k===0?1:k===1?3:2}
const edgeAt=(x,z)=>{landAt(x,z);return EDGE};

// ---- places ----
const HAVEN={x:-6,z:-14,r:22};
// type: [how common, radius, names]
const SITES={
  town:[9,190,['Skyline Ruins','Old Meridian','Eastgate','Low Mercy','Halfway','Port Dismal','Saint Rust','Tin Cross','Vesper','New Nowhere','Bellwether','Ashford']],
  harbor:[3,150,['The Dry Harbor','The Mary Celeste','Lost Tanker','Anchor Rest']],bones:[4,140,['Bone Flats','The Big Sleeper','Rib Cathedral','Old Leviathan']],
  plane:[4,130,['Flight 909','Flight 217','The Fallen Wing','Cargo Seven']],refinery:[4,150,['Kestrel Refinery','Black Tooth Works','Pump City','Sulphur Yard']],
  turbines:[4,160,['The Still Turbines','Windless Farm','Broken Fans']],signal:[4,120,['Signal Hill','Radio Mast Nine','The Needle']],
  derricks:[6,130,['Nodding Fields','Last Drop Oil','Derrick Row']],junk:[6,110,['Crusher Yard','Rust Heap','Scrap Alley']],drivein:[4,115,['Starlite Drive-in','The Big Screen','Moonlight Movies']],
  dish:[4,120,['The Listening Ear','Deep Sky Dish','Array Zero']],rocket:[4,115,['Launch Pad 3','The Unfired','Silo Nine']],crater:[5,100,['Skyfall','The Hot Rock','Star Pit']],
  farm:[6,120,['Dust Farm','Harrow Homestead','Empty Barn']],train:[5,140,['The 8:15','Derailed Express','End of the Line']],camp:[6,100,['Caravan Circle','Drifter Camp','Tent Town']],
  motel:[5,110,['No Vacancy','The Sleepy Lizard','Room 13']],stones:[4,100,['The Watchers','Standing Stones','Giant Hands']]};
const PLACES=[
  {id:'harbor',name:'The Dry Harbor',x:576,z:576,r:150},{id:'bones',name:'Bone Flats',x:-576,z:576,r:140},{id:'plane',name:'Flight 909',x:-960,z:-192,r:130},
  {id:'refinery',name:'Kestrel Refinery',x:576,z:-576,r:150},{id:'turbines',name:'The Still Turbines',x:192,z:960,r:160},{id:'signal',name:'Signal Hill',x:-576,z:-576,r:120},
  {id:'town',name:'Skyline Ruins',x:0,z:768,r:200},{id:'town',name:'Old Meridian',x:-1100,z:384,r:185},{id:'town',name:'Eastgate',x:1130,z:0,r:190},{id:'town',name:'Low Mercy',x:-384,z:-1080,r:190},
  {id:'junk',name:'Rust Heap',x:192,z:-576,r:110},{id:'camp',name:'Caravan Circle',x:576,z:192,r:100},{id:'crater',name:'Skyfall',x:-192,z:576,r:100}];
// The middle of the map is laid out exactly as it always was (saves point at places by number); the outer land is added after it with its own dice.
{const ids=Object.keys(SITES),sum=ids.reduce((a,k)=>a+SITES[k][0],0),used={};
  const FN=['Fort Gristle','Bad Teeth','The Kennel','Iron Mercy','Buzzard Keep','Nail Town','The Pit Stop','Fort Regret','Scab Hill','The Butcher Yard','Hog Castle','Spite','Black Flag','The Anvil','Rat King Hall','Last Laugh','Fort Misery','The Boneyard Gate','Tar Barrel','Crow Fort'];let forts=0;
  for(const[r,hi,lo]of[[seeded(4242),OLD,0],[seeded(8191),RN,OLD]]){const inner=(a,b)=>a>=-lo&&a<lo&&b>=-lo&&b<lo,near_=new Map(),key=(x,z)=>Math.floor(x/768)*4096+Math.floor(z/768),note=p=>{const k=key(p.x,p.z);near_.has(k)?near_.get(k).push(p):near_.set(k,[p])};PLACES.forEach(note);
    const tight=(x,z,rad,k)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const p of near_.get(key(x+i*768,z+j*768))||[])if(Math.abs(p.x-x)<520&&Math.abs(p.z-z)<520&&Math.hypot(p.x-x,p.z-z)<(p.r+rad)*k)return true},from=PLACES.length;
    for(let a=-hi;a<hi;a++)for(let b=-hi;b<hi;b++){if(inner(a,b))continue;const x=(a+.5)*S,z=(b+.5)*S,q=r();let k=r()*sum,id=ids[0],nm=r();if(q>.36||Math.hypot(x,z)<300)continue;for(const i of ids)if((k-=SITES[i][0])<=0){id=i;break}
      const rad=SITES[id][1];if(tight(x,z,rad,1.36))continue;const l=SITES[id][2];used[id]=(used[id]??nm*l.length|0)+1;const nm_=l[used[id]%l.length],p={id,name:lo?['Far ','Upper ','Outer ','Lost ','Lower '][(used[id]/l.length|0)%5]+nm_.replace(/^The /,''):nm_,x,z,r:rad};PLACES.push(p);note(p)}
    // raider strongholds fill some of the gaps that are left: two near home, the rest scattered
    for(let a=-hi;a<hi;a++)for(let b=-hi;b<hi;b++){if(inner(a,b))continue;const x=(a+.5)*S,z=(b+.5)*S,q=r(),pick_=!lo&&(a===2&&b===1||a===-3&&b===-2);if(!pick_&&(q>(lo?.11:.16)||Math.hypot(x,z)<1150))continue;if(tight(x,z,78,1.3))continue;const p={id:'fort',x,z,r:78};PLACES.push(p);note(p)}
    // named outwards from Haven; numbered once the names run out
    PLACES.slice(from).filter(p=>p.id==='fort').sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z)).forEach(p=>{const i=forts++,g=i/FN.length|0;p.name=FN[i%FN.length]+(['',' West',' South',' Junior',' Two',' Again',' North',' East',' Max'][g]??' '+(g+1))})}
  PLACES.forEach((p,i)=>p.n=i);
  // nothing may stand in the cliffs: whatever would is moved to the nearest empty spot, and keeps its number
  const c=p=>Math.floor(p.x/S)*4096+Math.floor(p.z/S),full=new Set(PLACES.map(c)),want=p=>p.r*1.3+75;
  for(const p of PLACES){if(edgeAt(p.x,p.z)>want(p))continue;const i=Math.floor(p.x/S),j=Math.floor(p.z/S),L=landAt(p.x,p.z);let b=null,bd=1e9;for(let n=1;n<9;n++){for(let a=-n;a<=n;a++)for(let e=-n;e<=n;e++){const x=(i+a+.5)*S,z=(j+e+.5)*S,d=Math.hypot(a,e);if(d<bd&&!full.has((i+a)*4096+j+e)&&Math.max(Math.abs(x),Math.abs(z))<RN*S&&landAt(x,z)===L&&EDGE>want(p)&&Math.hypot(x,z)>1150){bd=d;b=[x,z]}}if(b)break}
    if(b){full.delete(c(p));[p.x,p.z]=b;full.add(c(p))}}}
// lookups by area, so nothing ever walks the whole list
const bucket=(list,reach)=>{const m=new Map();for(const q of list){const d=reach(q);for(let i=Math.floor((q.x-d)/S);i<=Math.floor((q.x+d)/S);i++)for(let j=Math.floor((q.z-d)/S);j<=Math.floor((q.z+d)/S);j++){const k=i*4096+j;m.has(k)?m.get(k).push(q):m.set(k,[q])}}return m},NONE=[];
const areaOf=(m,x,z)=>m.get(Math.floor(x/S)*4096+Math.floor(z/S))||NONE;
const FORTS=PLACES.filter(p=>p.id==='fort');
const placeMap=bucket(PLACES,p=>p.r*1.3+30),placesOf=new Map();for(const p of PLACES){const k=Math.round(p.x/S)*4096+Math.round(p.z/S);placesOf.set(k,[...(placesOf.get(k)||[]),p])}// placesOf: which tile builds it

// ---- roads and ground ----
const roadV=(k,z)=>k*S+50*Math.sin(z*.005+k*2.1)+18*Math.sin(z*.013+k);
const roadH=(k,x)=>k*S+50*Math.sin(x*.005+k*1.7)+18*Math.sin(x*.013+k*1.3);
function roadDist(x,z,e=edgeAt(x,z)){// e: how far the nearest border is, for callers that know
  const i=clamp(Math.round(x/S),-RN,RN),j=clamp(Math.round(z/S),-RN,RN);
  const di=.25*Math.cos(z*.005+i*2.1)+.234*Math.cos(z*.013+i),dj=.25*Math.cos(x*.005+j*1.7)+.234*Math.cos(x*.013+j*1.3);
  const a=Math.abs(x-roadV(i,z))/Math.sqrt(1+di*di),b=Math.abs(z-roadH(j,x))/Math.sqrt(1+dj*dj);if(e>CLIFF)return Math.min(a,b);
  const k=200*(1-smooth(85,CLIFF,e));return Math.min(a+(i%HWY?k:0),b+(j%HWY?k:0));// small roads fade out before a cliff
}
// how much of each land's own look a spot has: [salt, cinders, canyon, dead]
const regionAt=(x,z)=>{const l=landAt(x,z),f=smooth(15,85,EDGE);return[l===1?f:0,l===3?f:0,l===2?f:0,l===4?f:0]};
// the highway passes: where a highway crosses a border. [x, z, heading, the lands on either side]
const highway=(x,z)=>Math.min(Math.abs(x-roadV(Math.round(x/S/HWY)*HWY,z)),Math.abs(z-roadH(Math.round(z/S/HWY)*HWY,x)));
const PASSES=[];for(let k=-Math.floor(RN/HWY)*HWY;k<=RN;k+=HWY)for(let v=0;v<2;v++){let was=-1;for(let t=-HALF+200;t<HALF-200;t+=16){const o=v?roadV(k,t):roadH(k,t),x=v?o:t,z=v?t:o,l=landAt(x,z);if(was>=0&&l!==was){const d=(v?roadV(k,t+1):roadH(k,t+1))-o,h=v?Math.atan2(d,1):Math.atan2(1,d);if(!PASSES.some(q=>Math.hypot(q.x-x,q.z-z)<260))PASSES.push({x,z,h,a:was,b:l})}was=l}}
// Long swells everywhere, roads included. Landmarks, shops and Haven stand on levelled ground so nothing floats or sinks.
const swell=(x,z)=>11*Math.sin(x*.0043+1)*Math.cos(z*.0037)+6*Math.sin(x*.009+z*.007)+4.5*Math.sin(x*.0172+2)*Math.cos(z*.0157+1);
// repair shops beside the crossroads: a few near home, then scattered over the whole map
const SHOPS=[];for(const[hi,lo]of[[OLD,-1],[RN,OLD]])for(let i=-hi;i<=hi;i++)for(let j=-hi;j<=hi;j++){if(Math.abs(i)<=lo&&Math.abs(j)<=lo)continue;const r=seeded(hash2(i,j,5)),near_=[[-1,0],[1,1],[1,-2],[-2,1],[0,2],[2,-1],[-1,-2],[2,2]].some(q=>q[0]===i&&q[1]===j);if(!near_&&(r()>.2||Math.abs(i)<3&&Math.abs(j)<3))continue;
  const s=r()<.5?1:-1;let x=i*S+s*36,z=j*S+36;x=roadV(i,z)+s*36;z=roadH(j,x)+36;if(areaOf(placeMap,x,z).some(p=>Math.hypot(p.x-x,p.z-z)<p.r*1.3+18))continue;if(edgeAt(x,z)<150)x=z=1e6;SHOPS.push({x,z,ry:s>0?Math.PI/2:-Math.PI/2,i:x<1e6?i:9e3,j,n:SHOPS.length})}// one that would stand in a cliff goes, its number stays
const riverX=z=>205+150*Math.sin(z*.0031+.5)+38*Math.sin(z*.011),RIVER=2304;// dry rivers, one every RIVER metres
// ---- sights: things worth looking at between the places. Where each one stands is worked out here, what it looks like is in sights.js ----
// kind: [room it needs, how common in each land: waste, salt, canyons, cinders, deadlands]. OVER ones stand across a road and you drive through or under them
const SIGHT_={liner:[62,3,6,0,2,1],statue:[36,4,2,3,2,3],ferris:[40,5,2,1,2,3],array:[44,3,4,2,1,2],oasis:[34,6,1,4,0,2],diner:[32,6,2,3,1,0],windfarm:[46,3,4,1,1,0],jet:[36,4,3,2,4,3],
  cooling:[50,1,0,0,7,2],digger:[44,1,3,2,6,1],lighthouse:[24,0,8,0,0,1],whale:[36,1,8,0,0,0],sub:[42,1,7,0,1,1],town:[40,4,0,9,1,0],rocks:[28,2,0,8,1,0],volcano:[50,0,0,0,8,1],mech:[40,2,1,2,4,6],shrooms:[28,0,0,0,0,9],dino:[26,5,1,4,0,1]},
  OVER_={hull:[34,4,4,2,4,2],flyover:[62,6,2,2,5,3],viaduct:[62,3,1,7,2,1],ribs:[38,1,4,2,2,8],platform:[34,1,7,0,2,0],guards:[26,2,1,6,2,2],ring:[30,0,1,0,2,7]};
const SIGHTS=[];
{const grid=new Map(),cell=v=>Math.floor(v/512),note=q=>{const k=cell(q.x)*4096+cell(q.z);grid.has(k)?grid.get(k).push(q):grid.set(k,[q])},
    crowd=(x,z,r,m)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const q of grid.get((cell(x)+i)*4096+cell(z)+j)||NONE)if(Math.hypot(q.x-x,q.z-z)<q.r+r+m)return true;return false},
    shopNear=(x,z,r)=>{for(let i=Math.round(x/S)-1;i<Math.round(x/S)+2;i++)for(let j=Math.round(z/S)-1;j<Math.round(z/S)+2;j++){const q=shopAt.get(i*4096+j);if(q&&Math.hypot(q.x-x,q.z-z)<r+26)return true}return false},shopAt=new Map(SHOPS.filter(q=>q.x<1e6).map(q=>[q.i*4096+q.j,q])),
    ok=(x,z,r,home)=>Math.hypot(x+6,z+45)>home+r&&edgeAt(x,z)>CLIFF+r*.6&&Math.max(Math.abs(x),Math.abs(z))<HALF-420&&!areaOf(placeMap,x,z).some(p=>Math.hypot(p.x-x,p.z-z)<p.r+r*.75)&&!shopNear(x,z,r)&&!crowd(x,z,r,8),
    add=(id,x,z,ry,r,over,o=0)=>{const q={id,x,z,ry,r,over,o,n:SIGHTS.length,l:landAt(x,z)};SIGHTS.push(q);note(q);return q},
    at=(v,k,t,o)=>{const f=u=>v?roadV(k,u):roadH(k,u),c=f(t),d=f(t+1)-c,l=Math.hypot(1,d);return v?[c+o/l,t-o*d/l,Math.atan2(d,1)]:[t-o*d/l,c+o/l,Math.atan2(1,d)]},
    beside=(id,v,k,t,s)=>{const r=SIGHT_[id][0],o=s*(r+(id==='oasis'||id==='dino'||id==='lighthouse'?12:19)),[x,z]=at(v,k,t,o),[a,b]=at(v,k,t,0);return[id,x,z,Math.atan2(a-x,b-z),r,false,s]},
    last=new Map(),choose=(T_,l,r,x,z)=>{let sum=0;const c=Object.keys(T_).map(k=>{let w=T_[k][l+1];if(w)for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const q of grid.get((cell(x)+i*3)*4096+cell(z)+j*3)||NONE)if(q.id===k)w*=.1;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const q of grid.get((cell(x)+i)*4096+cell(z)+j)||NONE)if(q.id===k)w=0;sum+=w;return[k,w]});let n=r()*sum;for(const[k,w]of c)if(w&&(n-=w)<=0)return k;return null};
  // around Haven everything is laid out by hand: this is what every new player sees first. [kind, north-south road?, road, metres along it, side]
  for(const[id,v,k,t,s]of[['ferris',1,0,212,1],['liner',1,0,330,-1],['flyover',1,0,470,0],['diner',0,0,-205,1],['statue',0,0,-250,-1],['dino',0,0,175,-1],['oasis',0,0,455,1],['jet',1,0,-310,-1],['hull',1,0,-590,0],['ribs',0,0,-700,0],['viaduct',0,0,770,0],['windfarm',1,1,-250,1],['array',1,-1,250,-1],
    ['hull',1,1,230,0],['rocks',1,-1,-250,-1],['guards',1,1,1190,0],['platform',0,1,-820,0],['viaduct',1,0,1150,0],['flyover',0,-1,-780,0],['mech',1,1,1480,1],['town',0,0,1480,-1],['ferris',0,0,-1560,1],['oasis',1,0,-880,1],['oasis',1,0,1290,-1],['digger',0,-1,960,-1]]){
    if(s){const q=beside(id,v,k,t,s);if(ok(q[1],q[2],q[4]*.8,95))add(...q)}else{const[x,z,h]=at(v,k,t,0);if(ok(x,z,24,150))add(id,x,z,h,OVER_[id][0],true)}}
  // the bridges: wherever an east-west road crosses a dry river
  for(let j=-RN;j<=RN;j++)for(let n=-7;n<=7;n++){let x=riverX(j*S)+n*RIVER,z=0;for(let i=0;i<4;i++){z=roadH(j,x);x=riverX(z)+n*RIVER}const i=Math.round(x/S);if(j%HWY&&edgeAt(x,z)<CLIFF+60)continue;if(Math.abs(i)<=RN&&Math.abs(x-roadV(i,z))<62||!ok(x,z,40,170))continue;add('bridge',x,z,at(0,j,x,0)[2],44,true)}
  // then the rest of the map, road by road and block by block
  const r=seeded(6161),N_=RN-1;
  for(let v=0;v<2;v++)for(let k=-RN;k<=RN;k++)for(let a=-RN;a<RN;a++){const q=r(),t=(a+.5)*S+(r()-.5)*46,e=r();if(q>.17)continue;const[x,z,h]=at(v,k,t,0);if(k%HWY&&edgeAt(x,z)<CLIFF+110)continue;const id=choose(OVER_,landAt(x,z),()=>e,x,z);if(id&&ok(x,z,24,300))add(id,x,z,h,OVER_[id][0],true)}
  for(let a=-N_;a<N_;a++)for(let b=-N_;b<N_;b++){const q=r(),v=r()<.5,f=r(),s=r()<.5?1:-1,e=r(),X=(a+.5)*S,Z=(b+.5)*S;if(q>.8)continue;if(areaOf(placeMap,X,Z).some(p=>p.x===X&&p.z===Z))continue;const id=choose(SIGHT_,landAt(X,Z),()=>e,X,Z);if(!id)continue;const k=(v?a:b)+(s<0?1:0),c=beside(id,v,k,(v?Z:X)+(f-.5)*90,s);if(ok(c[1],c[2],c[4]*.85,300)&&roadDist(c[1],c[2])>c[4]+8)add(...c)}
}
const sightMap=bucket(SIGHTS,q=>q.r+30),sightsOf=new Map();for(const q of SIGHTS){const k=Math.round(q.x/S)*4096+Math.round(q.z/S);sightsOf.has(k)?sightsOf.get(k).push(q):sightsOf.set(k,[q])}
const PADS=[...PLACES.map(p=>({x:p.x,z:p.z,a:p.r*(p.id==='town'?.9:.75),b:p.r*1.3})),{x:-6,z:-45,a:98,b:165},...SHOPS.map(q=>({x:q.x,z:q.z,a:17,b:46})),...SIGHTS.map(q=>({x:q.x,z:q.z,a:q.id==='bridge'?40:q.over?26:q.r*.8,b:q.id==='bridge'?105:q.over?92:q.r+52,cut:q.id==='bridge',pond:q.id==='oasis'}))].map(q=>({...q,y:swell(q.x,q.z)}));
// neighbours whose ground overlaps share one level
{const m=new Map();for(const q of PADS){const i=Math.floor(q.x/S),j=Math.floor(q.z/S);let hit;for(let a=-1;a<2&&!hit;a++)for(let b=-1;b<2&&!hit;b++)for(const o of m.get((i+a)*4096+j+b)||NONE)if(Math.hypot(o.x-q.x,o.z-q.z)<Math.max(o.b+q.a,o.a+q.b)){hit=o;break}if(hit)q.y=hit.y;const k=i*4096+j;m.has(k)?m.get(k).push(q):m.set(k,[q])}}
const padMap=bucket(PADS,q=>q.b+CH);
const mesa=(x,z,g=regionAt(x,z))=>smooth(.22-.2*g[2],.5-.22*g[2],Math.sin(x*.0062+1.1)*Math.sin(z*.0058+.4))*(1-g[0])*(1-.6*g[3]);// where the high rock is; roads cut canyons through it
// How wild the land is: 0 around Haven, 1 in the far deadlands. Off the road it gets steeper and lumpier, and even the roads start to heave.
const wild=(x,z)=>smooth(1300,10500,Math.hypot(x,z));
function rawHeight(x,z,pads){
  let h=swell(x,z);const g=regionAt(x,z),e=EDGE,rd=roadDist(x,z,e);let w=1;for(const q of pads){const dx=x-q.x,dz=z-q.z;if(dx*dx+dz*dz<q.b*q.b)w*=smooth(q.a,q.b,Math.hypot(dx,dz))}
  const wd=wild(x,z),m=smooth(9,55,rd)*w*(1-.85*g[0]);h+=w*wd*3.2*Math.sin(x*.021+2)*Math.cos(z*.0195+.7);
  h+=m*(1+.9*wd)*(2.2*Math.sin(x*.029+1.5*Math.sin(z*.012))+1.7*Math.sin(z*.033+Math.sin(x*.016))+.35*Math.sin(x*.1)*Math.sin(z*.08));
  const M=mesa(x,z,g);
  h+=m*(1-M)*smooth(.1,.5,Math.sin(x*.0036+4)*Math.cos(z*.0041+1))*(4+3.5*wd)*(1-Math.abs(Math.sin(x*.021+z*.013+1.3*Math.sin(z*.017))));// dunes with crests to hop over
  if(M>0)h+=w*M*(8+4*g[2]+10*wd+1.5*Math.sin(x*.03)*Math.sin(z*.027))*smooth(12,88,rd+3*Math.sin(x*.05)+3*Math.sin(z*.06));// broad hills you can drive straight over
  // the canyons: sheer walls wherever there is high rock, with only the roads and the low ground between them to drive on
  if(g[2]>0&&M>.25)h+=w*g[2]*(24+5*Math.sin(x*.017+z*.011))*smooth(.3,.5,M)*smooth(14,34,rd+2.5*Math.sin(x*.09)+2.5*Math.sin(z*.08));
  // the deadlands: long broken ribs of ground
  if(g[3]>0)h+=m*g[3]*5.5*Math.pow(1-Math.abs(Math.sin(x*.016-z*.021+1.1*Math.sin(x*.011))),2);
  // the border cliffs, open only where a highway goes through
  if(e<75){const q=e+7*Math.sin(x*.043+z*.021)+4*Math.sin(z*.097-x*.05),c=1-smooth(15,45,q);if(c>0)h+=c*(54+9*Math.sin(x*.013)*Math.cos(z*.015)+3*Math.sin(x*.11+z*.07))*smooth(17,42,highway(x,z)+3*Math.sin(x*.07+z*.05))}
  const rx=riverX(z),rz=.465*Math.cos(z*.0031+.5)+.418*Math.cos(z*.011),rv=Math.abs(x-rx-Math.round((x-rx)/RIVER)*RIVER)/Math.sqrt(1+rz*rz);
  if(rv<34)h-=w*(1-M)*2.6*(1-smooth(5,34,rv))*smooth(11,40,rd);// a shallow dry river bed, no banks to fall off
  for(const q of pads){const d=Math.hypot(x-q.x,z-q.z);if(d<q.b){h=lerp(q.y,h,smooth(q.a,q.b,d));if(q.pond&&d<26)h-=2.6*(1-smooth(9,26,d+2*Math.sin(x*.3)*Math.cos(z*.27)))}}
  // under a bridge the river has cut a real gorge; the road stays level on top
  if(rv<30)for(const q of pads)if(q.cut){const d=Math.hypot(x-q.x,z-q.z);if(d<q.b)h-=(1-smooth(50,q.b,d))*10*(1-smooth(6,30,rv))*smooth(8.5,20,rd)}
  const d=Math.max(Math.abs(x),Math.abs(z))+12*Math.sin(x*.02+z*.017);
  return d>HALF-196?h+smooth(HALF-196,HALF,d)*(120+45*Math.sin(x*.013)*Math.cos(z*.011)+20*Math.sin((x+z)*.05)):h;
}
// heights are worked out one chunk at a time, the first time anything asks
const HC=new Array(CN*CN).fill(null);
function heights(ci,cj){const k=cj*CN+ci;let a=HC[k];if(a)return a;a=HC[k]=new Float32Array((CS+1)*(CS+1));const x0=ci*CH-HALF,z0=cj*CH-HALF,pads=areaOf(padMap,x0+CH/2,z0+CH/2);for(let j=0,o=0;j<=CS;j++)for(let i=0;i<=CS;i++)a[o++]=rawHeight(x0+i*CELL,z0+j*CELL,pads);return a}
function gridH(i,j){i=clamp(i,0,CN*CS);j=clamp(j,0,CN*CS);const ci=Math.min(CN-1,i>>5),cj=Math.min(CN-1,j>>5);return heights(ci,cj)[(j-cj*CS)*(CS+1)+i-ci*CS]}
function terrain(x,z){
  const u=clamp((x+HALF)/CELL,0,CN*CS-.001),v=clamp((z+HALF)/CELL,0,CN*CS-.001),i=u|0,j=v|0,fx=u-i,fz=v-j,ci=i>>5,cj=j>>5,H=HC[cj*CN+ci]||heights(ci,cj),o=(j&31)*33+(i&31);
  const a=H[o],b=H[o+1],c=H[o+33],d=H[o+34];
  return fx+fz<1?a+(b-a)*fx+(c-a)*fz:d+(c-d)*(1-fx)+(b-d)*(1-fz);
}

// ---- materials: every surface shares one fog that warms toward the sun ----
const U={uSun:{value:new T.Vector3(0,.2,1)},uFogA:{value:new T.Color()},uFogB:{value:new T.Color()},uDens:{value:.0021},uTime:{value:0},uFlash:{value:0},uWet:{value:0}};
const FOGFN=`uniform vec3 uSun,uFogA,uFogB;uniform float uDens,uFlash;
vec3 fogTint(vec3 d){float s=max(dot(d,uSun),0.);return mix(uFogA,uFogB,s*s*s*.85+.15*s)*(1.+uFlash);}`;
function patch(m,extra){
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRel;').replace('#include <project_vertex>','#include <project_vertex>\nvRel=transpose(mat3(viewMatrix))*mvPosition.xyz;{float dr=smoothstep(780.,1120.,length(vRel.xz))*75.;mvPosition.xyz-=mat3(viewMatrix)*vec3(0.,dr,0.);gl_Position=projectionMatrix*mvPosition;}');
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
float wetK=0.,lava=0.;
{ vec3 w=vRel+cameraPosition;vec2 p=w.xz;float dist=length(vRel);
  float n1=vn(p*.018),n2=vn(p*.13),n3=vn(p*1.7);float near=1.-smoothstep(20.,90.,dist);
  vec3 sand=mix(vec3(.30,.155,.085),vec3(.48,.27,.145),n1*.65+n2*.35);
  sand=mix(sand,vec3(.17,.11,.085),smoothstep(.55,.8,vn(p*.007+9.))*.6);
  // the five lands. Same sums as landAt in the map code
  float R0=length(p),A0=atan(p.x,p.y),hE=R0-(2450.+220.*sin(3.*A0+1.)+110.*sin(7.*A0)),dE=R0-(9990.+330.*sin(4.*A0+.5)+150.*sin(9.*A0));
  float s3=mod((A0-(.785398-.07*sin(R0*.0009)-.03*sin(R0*.003)))/6.283185*3.,3.),k3=floor(s3),f3=s3-k3;
  float eg=hE<0.?-hE:dE>0.?dE:min(min(hE,-dE),min(f3,1.-f3)*2.094395*R0),mid=hE>=0.&&dE<=0.?1.:0.,rf=smoothstep(15.,85.,eg);
  float salt=rf*mid*(k3<.5?1.:0.),cind=rf*mid*(k3>.5&&k3<1.5?1.:0.),redk=rf*mid*(k3>1.5?1.:0.),dead=rf*(dE>0.?1.:0.);
  float cell=smoothstep(.0,.05,abs(vn(p*.16)-.5))*.12+.88;
  sand=mix(sand,vec3(.5,.44,.375)*(.8+.3*n1)*mix(1.,cell,near),salt);sand=mix(sand,vec3(.085,.075,.075)*(.75+.9*n2),cind*(1.-salt));sand=mix(sand,vec3(.46,.15,.07)*(.65+.6*n1),redk*.8*(1.-salt));
  sand=mix(sand,mix(vec3(.155,.15,.085),vec3(.27,.255,.17),n2)*(.7+.5*n1),dead*.92);
  float glowv=cind*(1.-smoothstep(.0,.035,abs(vn(p*.055+3.)-.5)))*smoothstep(.5,.62,vn(p*.021+7.));
  float rip=sin((p.x*.7+p.y*.45)*2.6+n2*7.);sand*=1.+near*(.08*rip+.22*(n3-.5));
  sand*=1.-near*.35*step(.93,vn(p*4.3));
  sand=mix(sand,vec3(.16,.095,.075),smoothstep(50.,95.,w.y)*.8);
  float upk=dot(normalize(vNormal),(viewMatrix*vec4(0.,1.,0.,0.)).xyz),stp=1.-smoothstep(.72,.88,upk);
  float ly=w.y*.55+n1*2.2+n2*.8;vec3 rock=mix(vec3(.36,.15,.075),vec3(.5,.27,.15),smoothstep(.3,.7,vn(vec2(ly,3.))));rock=mix(rock,vec3(.2,.085,.055),step(.8,fract(ly*.5))*.6);rock=mix(rock,vec3(.55,.49,.43)*(.75+.3*fract(ly*.5)),salt);rock=mix(rock,vec3(.1,.085,.085)*(.8+.5*n2),cind);rock=mix(rock,vec3(.23,.22,.15)*(.7+.5*fract(ly*.4)),dead);sand=mix(sand,rock*(.8+.35*n3*near+.15),stp);
  float i=clamp(floor(p.x/384.+.5),-${RN}.,${RN}.),j=clamp(floor(p.y/384.+.5),-${RN}.,${RN}.);
  float ox=p.x-(i*384.+50.*sin(p.y*.005+i*2.1)+18.*sin(p.y*.013+i));
  float oz=p.y-(j*384.+50.*sin(p.x*.005+j*1.7)+18.*sin(p.x*.013+j*1.3));
  float si=.25*cos(p.y*.005+i*2.1)+.234*cos(p.y*.013+i),sj=.25*cos(p.x*.005+j*1.7)+.234*cos(p.x*.013+j*1.3);
  ox/=sqrt(1.+si*si);oz/=sqrt(1.+sj*sj);
  float fade=200.*(1.-smoothstep(85.,130.,eg));ox+=sign(ox)*(mod(abs(i),4.)<.5?0.:fade);oz+=sign(oz)*(mod(abs(j),4.)<.5?0.:fade);
  float rd=min(abs(ox),abs(oz));
  float edge=6.6+(n2-.5)*2.2+(vn(p*.6)-.5)*1.2;
  float road=1.-smoothstep(edge-.35,edge+.35,rd);
  float drift=smoothstep(.62,.78,vn(p*.045+40.));
  vec3 asp=vec3(.125,.108,.1)*(.8+.35*n3*near+.3*n2);
  float crack=(1.-smoothstep(.0,.02,abs(vn(p*.8+vn(p*2.3)*.6)-.5)))*near*step(.45,vn(p*.11+3.));asp*=1.-.5*crack;
  bool vert=abs(ox)<abs(oz);float al=vert?p.y:p.x,off=vert?ox:oz,other=vert?abs(oz):abs(ox);
  float mk=(1.-smoothstep(.13,.2,abs(off)))*step(fract(al/9.),.45)*step(9.,other);
  mk+=(1.-smoothstep(.1,.16,abs(abs(off)-5.4)))*step(9.,other);
  asp=mix(asp,vec3(.62,.50,.33),mk*(.35+.5*vn(p*.9))*step(.3,vn(p*.35)));
  asp=mix(asp,sand*.9,drift*.85);
  float rut=(1.-smoothstep(.1,.5,abs(abs(off)-9.2)))*.25*near;sand*=1.-rut;
  diffuseColor.rgb=mix(sand*(1.-.25*(1.-smoothstep(edge,edge+3.,rd))),asp,road);
  lava=glowv*(1.-road)*(1.-stp)*(1.-smoothstep(150.,420.,dist))*(.75+.25*sin(uTime*1.3+n1*20.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.02),min(1.,lava*1.5)*.6);
  if(uWet>.01){ // soaked ground darkens; puddles and the road pick up the sky
    vec3 vd=vRel/dist;float pud=smoothstep(.56,.66,vn(p*.11+17.))*(1.-smoothstep(120.,220.,dist));float gl=pow(1.-min(1.,abs(vd.y)*1.6),3.);
    diffuseColor.rgb*=1.-uWet*(.34+.3*max(pud,road*.6));wetK=uWet*max(pud*.85,road*.45)*(.18+.82*gl);
    wetK*=.8+.4*vn(p*.9+uTime*.7)*near+.2*(1.-near);}
}`,wet:`outgoingLight+=vec3(1.5,.34,.06)*lava;{vec3 rd2=reflect(vRel/length(vRel),vec3(0.,1.,0.));outgoingLight=mix(outgoingLight,fogTint(rd2)*1.05,clamp(wetK,0.,.8));}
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
function rockGeo(col='#5a382a'){const g=new T.IcosahedronGeometry(1,1),a=g.attributes.position;const k=R()*9;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),f=.78+.3*Math.sin(x*3+k)*Math.cos(z*2.6+k)+.14*Math.sin(y*5+k);a.setXYZ(i,x*f,y*f*.8,z*f)}return build([[g,col,0,.3]],.12)}
// things only one land has. Names start with ro so they are culled like rocks
function crystal(col,col2,n,h,w,lean){const P=[];for(let i=0;i<n;i++){const a=i*2.4,d=i?w*(1.1+.34*i):0,hh=h*(i?.75-.06*i+.25*R():1),g=new T.CylinderGeometry(w*.18,w*(i?.62:.9),hh,5,1);P.push([g,i%2?col2:col,Math.cos(a)*d,hh*.42,Math.sin(a)*d,Math.sin(a)*lean*(i?1:.2),a,-Math.cos(a)*lean*(i?1:.2)])}return build(P,.1)}
function hoodoo(){const P=[],C_=['#a2472a','#7d2f1c','#b8633a','#8a3822'];let y=-1;for(let i=0;i<8;i++){const t=i/7,w=i>5?3.4-.5*(i-6):3.3-1.7*Math.sin(t*2.4)+.5*(i%2),h=1.9+.5*(i%3);const g=new T.CylinderGeometry(w*(.88+.1*R()),w,h,8,1);P.push([g,C_[i%4],.25*Math.sin(i*1.7),y+h/2,.25*Math.cos(i*2.1),0,i*.6]);y+=h*.97}return build(P,.1)}
function columns(){const P=[];for(let i=0;i<19;i++){const r=i?i<7?1.75:3.5:0,a=i<7?i*1.047:(i-7)*.5236,h=(i?i<7?9:5.2:11)*(.72+.5*R());P.push([new T.CylinderGeometry(.98,1.02,h,6,1),i%3?'#2c2728':'#383132',Math.cos(a)*r,h/2-1,Math.sin(a)*r])}return build(P,.12)}
function shards(){const P=[];for(let i=0;i<7;i++){const a=i*.9+.3,d=i?2.2+.5*i:0,h=i?5+3*R():13;P.push([new T.ConeGeometry(i?1:1.9,h,4),i%2?'#4f4d37':'#64604a',Math.cos(a)*d,h*.4,Math.sin(a)*d,.35*Math.sin(a),a,-.5*Math.cos(a)])}return build(P,.14)}
// what each land gives up: wire, salt, iron, glass, and something older
const oreGeo=i=>i===0?build([[new T.TorusGeometry(.62,.2,6,12),'#e07a3a',0,.3,0,1.57],[new T.TorusGeometry(.55,.18,6,12),'#ffa35a',.1,.62,0,1.45],[new T.TorusGeometry(.45,.16,6,12),'#c8622c',-.05,.9,.05,1.65]]):i===1?crystal('#ffffff','#a8e8f0',5,1.9,.42,.5):i===2?build([[new T.IcosahedronGeometry(.75,0),'#ff5a3a',0,.45],[new T.IcosahedronGeometry(.5,0),'#c22a1c',.8,.3,.2],[new T.IcosahedronGeometry(.45,0),'#ff8a5a',-.6,.3,.5]]):i===3?crystal('#7a4cff','#2a1a4a',5,1.8,.4,.7):build([[C(.55,.55,.25,10),'#c9b15a',0,.2],[C(.55,.55,.25,10),'#c9b15a',0,1.5],[C(.36,.36,1.2,10),'#a8ff6a',0,.85],[B(.12,1.3,.12),'#4a4a3a',.5,.85],[B(.12,1.3,.12),'#4a4a3a',-.5,.85]]);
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
  p.push([B(w*.98,5,d*.98),'#3b2d27',0,-2.3]);
  for(let i=0;i<5;i++)p.push([B(.12,3+r()*3,.12),'#1c1412',(r()-.5)*ww*.8,fl*fh+1.5,(r()-.5)*dd*.8,(r()-.5)*.6,0,(r()-.5)*.6]);
  for(let i=0;i<7;i++){const a=r()*6.28;p.push([B(1+r()*3,.8+r(),1+r()*2),'#4a3830',Math.cos(a)*w*.62,.4,Math.sin(a)*d*.62,r()*.6,r()*3,r()*.6])}
  return build(p);
}
// ---- things that happen to lie just right for a jump ----
// Every one shares a hidden slope, 12 long, from 1 under the ground up to 2.5 over it. on() lays a part on that slope, h above it.
function jumpShapes(){
  const TILT=-.2838,at=z=>-1+(z+7)*3.5/12,on=(g,c,x,z,h=0,rx=0,ry=0,rz=0)=>[g,c,x,at(z)+h,z,TILT+rx,ry,rz],SAND='#a07552',HP=Math.PI/2;
  // blown sand: fills in where a thing meets the ground. fn gives its height at x,z
  const sand=(w,z0,z1,fn,nx=8,nz=7)=>{const g=new T.PlaneGeometry(w,z1-z0,nx,nz);g.rotateX(-HP);g.translate(0,0,(z0+z1)/2);const a=g.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,fn(a.getX(i),a.getZ(i)));return g};
  const apron=(w,z=-2.4)=>sand(w*2+5,-8,2.5,(x,q)=>{const e=Math.abs(x),f=Math.max(0,1-Math.max(0,e-w)/2.4);return -.5+(q<z?Math.max(0,at(q)+.56)+.46*smooth(-8,-3.6,q):Math.max(0,.9-(q-z)*.3)*(e<w-.1?0:1))*f});
  const lump=(x,y,z,s,c)=>{const g=new T.IcosahedronGeometry(1,1),a=g.attributes.position;for(let i=0;i<a.count;i++){const f=.8+.28*Math.sin(a.getX(i)*3+x*5)*Math.cos(a.getZ(i)*2.6+z*3);a.setXYZ(i,a.getX(i)*f*s,a.getY(i)*f*s*.75,a.getZ(i)*f*s)}return[g,c,x,y,z]};
  // a van on its roof, nose dug in: you drive up its belly
  const flip=(c,c2)=>build([on(B(3.5,1.5,9.2),c,0,.4,-.85),on(B(3.3,.12,9.2),'#2c2420',0,.4,-.05),on(B(3.1,1.5,4.6),c2,0,2.2,-2.2),on(B(3.16,.8,3.9),'#1a1514',0,2.2,-2.1),on(B(3.56,.2,9.24),c2,0,.4,-.5),
    on(C(.11,.11,7.4,6),'#5b4a3e',.1,.6,.02,HP),on(B(1.5,.16,1.5),'#3f332c',-.6,2.2,.02),on(B(.5,.18,2.4),'#4a3a30',1,-.6,.02),on(C(.1,.1,5,6),'#6e5a48',1.15,2.2,.04,HP),
    ...[-1.9,3.1].flatMap(z=>[on(C(.12,.12,3.9,6),'#4a3c33',0,z,.02,0,0,HP),...[-1,1].flatMap(s=>[on(C(.68,.68,.46,12),'#1c1715',s*1.98,z,-.28,0,0,HP),on(C(.34,.34,.5,8),'#77685a',s*1.99,z,-.28,0,0,HP)])]),
    on(B(3.6,.34,.3),'#8b7d70',0,5,-.34),on(B(.5,.34,.12),'#a3241a',-1.3,5.06,-.95),on(B(.5,.34,.12),'#a3241a',1.3,5.06,-.95),on(B(2.3,.75,.1),'#1a1514',0,5.03,-1.25),
    [apron(1.9),SAND],[B(1.3,.1,.8),c,3.6,.1,2.8,.2,.7,.1],[B(.5,.08,.7),'#1a1514',-3.3,.08,3.4,0,.4,.2]]);
  // a bus that went nose first into the ground: you drive up its roof
  const bus=build([on(B(4,3.1,10),'#c08a2e',0,.1,-1.68),on(B(3.8,.14,10),'#a87424',0,.1,-.07),on(B(4.08,.95,9.3),'#1f1715',0,.1,-1.25),...[-4,-2.4,-.8,.8,2.4,4].map(z=>on(B(4.14,1.1,.24),'#b27f2a',0,z,-1.25)),on(B(4.12,.18,10.04),'#2b1d18',0,.1,-2.2),
    on(B(1.5,.1,1.3),'#8d6220',0,-1.2,.0),on(B(1.5,.1,1.3),'#8d6220',0,2.4,.0),on(B(.1,.12,8.6),'#6b4a1c',-1.85,.2,.03),on(B(.1,.12,8.6),'#6b4a1c',1.85,.2,.03),on(B(2.9,1,.12),'#1f1715',0,5.1,-1.2),on(B(.5,.4,.14),'#a3241a',-1.6,5.1,-2.5),on(B(.5,.4,.14),'#a3241a',1.6,5.1,-2.5),on(B(4.1,.4,.3),'#4a3a30',0,5.1,-3.1),
    ...[-1,1].map(s=>on(C(.75,.75,.5,12),'#1a1311',s*1.9,2.6,-3.1,0,0,HP)),[apron(2.2),SAND],lump(3.2,-.1,-1,1.1,SAND),lump(-3.3,-.1,.2,1.2,SAND)]);
  // a piece of road or bridge deck, one end heaved up
  const slab=build([on(B(7.3,.55,9.4),'#4a403b',0,.3,-.28),on(B(7.5,.5,9),'#6b5f56',.1,.35,-.75),...[-3.2,-.6,2.2].map(z=>on(B(.26,.04,1.5),'#c3a365',0,z,.0)),...[-1,1].map(s=>on(B(.16,.04,8.8),'#a88f5c',s*3.2,.2,.0)),
    on(B(1.9,.5,1.5),'#4a403b',-4,1.4,-.5,.12,.5,.2),on(B(1.4,.5,2),'#564a44',4.1,-.6,-.45,0,-.4,-.18),on(B(2.2,.06,.07),'#1d1715',1.3,1.3,.01,0,.5),on(B(1.7,.06,.07),'#1d1715',-1.6,-.9,.01,0,-.8),
    ...[-3,-2.1,-1,.3,1.2,2.4,3.1].map((x,i)=>on(C(.05,.05,1.2+i%3*.5,4),'#7d4126',x,5.3,-.35-(i%2)*.3,HP+.2*(i%3-1),0,.25*(i%2?1:-1))),
    lump(-1.9,.5,3.6,1.5,'#6b5f56'),lump(1.6,.4,3.9,1.35,'#5d524b'),lump(0,.2,4.9,.8,'#6b5f56'),[B(1.3,.8,1),'#6b5f56',-3.6,.3,4.6,.4,.5,.2],[B(1,.7,1.4),'#564a44',3.5,.2,5.2,.2,.9,.3],[apron(3.7),SAND]]);
  // an advertising board blown flat on its broken legs
  const fallen=build([on(B(7.2,.22,9.3),'#c8a06a',0,.35,-.12),on(B(4,.03,4.4),'#a33a1f',-1,1.6,.0),on(B(1.5,.04,1.5),'#e6d2a4',-1.2,1.9,.01,0,.78),...[[2.2,2.9,1.9],[2.2,2,1.9],[0,-1.9,5],[-.5,-2.8,4]].map(([x,z,w])=>on(B(w,.03,.42),'#33241d',x,z,.0)),
    ...[-3.55,3.55].map(x=>on(B(.2,.3,9.4),'#2c211d',x,.35,-.14)),on(B(7.3,.3,.2),'#2c211d',0,4.95,-.16),...[-2.4,0,2.4].map(x=>on(B(.25,.3,9),'#3a2b24',x,.4,-.38)),
    [C(.2,.24,3.4,6),'#2c211d',-2.7,.9,3.9,.5,0,.15],[C(.2,.24,2.9,6),'#2c211d',2.8,.8,4.2,-.35,0,-.2],[C(.2,.24,4.6,6),'#2c211d',.6,.2,6.6,HP,0,.5],[B(1.6,1.5,1.4),'#80603a',-.6,.7,3.7,0,.3],[B(1.2,1.2,1.2),'#6d5130',1.1,.55,4,0,.8],[apron(3.6),SAND]]);
  // the wing of something that used to fly
  const wing=build([on(B(6.6,.34,9.5),'#b9b2a2',0,.3,-.18),on(B(6.2,.3,9),'#9a9486',0,.2,-.45),...[-2.6,-.4,1.8,3.8].map(z=>on(B(6.5,.03,.07),'#756f64',0,z,.0)),...[-1.6,1.3].map(x=>on(B(.07,.03,9.2),'#756f64',x,.3,.0)),on(B(1.5,.34,8.6),'#8d887b',-3.8,.3,-.3,0,0,.16),on(B(1,.3,7.4),'#a39c8d',3.6,.5,-.3,0,0,-.22),on(B(2,.03,2),'#a33a1f',.1,-.8,.0),on(B(6.4,.5,.14),'#3a332e',0,5,-.3),
    [C(.85,1,3.4,12),'#8a8475',-1.5,.7,3.9,HP-.1],[C(.72,.72,3.5,12),'#241d1a',-1.5,.7,3.95,HP-.1],[B(.3,1.7,1.4),'#756f64',1.8,.8,3.7,0,0,.1],[C(.06,.06,2,4),'#3a332e',2.4,1.5,5,.8,0,.3],[C(.05,.05,1.7,4),'#7d4126',.4,1.7,5.2,1.1,0,-.3],[apron(3.3),SAND]]);
  // a shelf of rock
  const ledge=(()=>{const P=[],rough=(w,h,d,z,y,x=0,c)=>{const g=B(w,h,d),q=new T.BoxGeometry(w,h,d,4,1,5),a=q.attributes.position;g.dispose();for(let i=0;i<a.count;i++){const X=a.getX(i),Y=a.getY(i),Z=a.getZ(i),n=Math.sin(X*2.1+Z*1.7+y*3),e=Math.abs(X)>w/2-.1||Math.abs(Z)>d/2-.1;a.setXYZ(i,X+(e?n*.45:0),Y+(Y<0?n*.2:Y>0&&e?-Math.abs(n)*.12:0),Z+(Math.abs(Z)>d/2-.1?Math.cos(X*1.9+y)*.4:0))}P.push(on(q,c,x,z,y))};
    rough(7.8,.6,9,.3,-.3,0,'#8a5032');rough(8.4,.7,8.2,.6,-.95,.2,'#6d3820');rough(7.6,.8,7,1.1,-1.7,-.2,'#8f5636');rough(8.2,.8,5,2.2,-2.4,.1,'#63351f');
    P.push(lump(-4,-.1,1.5,1.5,'#6d3820'),lump(4.1,-.1,2.6,1.3,'#7a4529'),lump(3.9,-.3,-.9,1,'#8a5032'),lump(-3.9,-.2,4.4,1.1,'#7a4529'),lump(1.8,.1,6.4,.7,'#6d3820'),[apron(3.9),SAND]);return build(P,.1)})();
  // sand banked up against a lost container
  const dune=build([[sand(13,-8.5,5,(x,z)=>{const e=Math.max(0,Math.abs(x)-3.3),f=1-smooth(0,3.1,e);return Math.max(-.7,lerp(-.7,at(z)+.02,f))},12,10),SAND],on(B(5.6,2.8,5),'#8d4226',0,2.7,-1.5),...[-2.2,-1.1,0,1.1,2.2].map(x=>on(B(.16,2.5,.14),'#73341e',x,5.2,-1.5)),on(B(5.7,.16,.16),'#5d2916',0,5.15,-.12),on(C(.06,.06,2.4,5),'#c9b594',.5,5.34,-1.5),on(C(.06,.06,2.4,5),'#c9b594',-.5,5.34,-1.5),lump(-2.6,0,6,.9,SAND),lump(2.4,-.1,6.3,1.1,SAND),[B(1.1,1,1.1),'#80603a',3.4,.3,6.2,.2,.5,.3]]);
  return{jVan:flip('#7c3a24','#c9b48c'),jVanB:flip('#41666a','#d6cbb0'),jBus:bus,jSlab:slab,jBoard:fallen,jWing:wing,jLedge:ledge,jDune:dune};
}
// half the width you can drive on
const JUMPS={jVan:2.3,jVanB:2.3,jBus:2.3,jSlab:3.6,jBoard:3.6,jWing:3.4,jLedge:3.7,jDune:3.6};
const ON_ROAD=['jVan','jSlab','jVanB','jBoard','jBus','jSlab'],OPEN=['jLedge','jVan','jDune','jLedge','jBus','jWing','jVanB','jBoard'],BIG=['jLedge','jBus','jDune','jWing'];
const G3={
  wall:build([[B(8.2,3.4,.3),'#6d4a38',0,1.6],[B(2,3.7,.34),'#7f6a58',-2.4,1.7,.05,0,0,.03],[B(1.7,3,.36),'#8a3a22',1.1,1.5,.06,0,0,-.04],[B(1.5,3.8,.32),'#56625c',3.1,1.8,.04,0,0,.02],[B(8.3,.25,.5),'#2b1f1a',0,.7],[B(8.3,.25,.5),'#2b1f1a',0,2.7],...[-3.4,-1.7,0,1.7,3.4].map(x=>[new T.ConeGeometry(.12,1.3,5),'#b9a48c',x,3.8,0,0,0,x*.06]),[B(.3,3.6,1.6),'#2b1f1a',-3.9,1.4,-.7,-.4],[B(.3,3.6,1.6),'#2b1f1a',3.9,1.4,-.7,-.4]]),
  gate:build([[B(1,6.4,1),'#4a3328',0,3.1],[B(1.3,.5,1.3),'#8a7764',0,5.2],[new T.IcosahedronGeometry(.75,1),'#e6d8bd',0,6.8],[B(.26,.3,.2),'#1a1210',-.26,6.8,.68],[B(.26,.3,.2),'#1a1210',.26,6.8,.68],[C(.05,.12,1.4,5),'#e6d8bd',-.9,7.2,0,0,0,.9],[C(.05,.12,1.4,5),'#e6d8bd',.9,7.2,0,0,0,-.9]]),
  tower:build([...[-1.7,1.7].flatMap(x=>[-1.7,1.7].map(z=>[B(.35,7,.35),'#4a3328',x,3.4,z])),[B(3.6,.3,.3),'#6d4a38',0,2.4,1.7,0,0,.5],[B(3.6,.3,.3),'#6d4a38',0,2.4,-1.7,0,0,-.5],[B(4.4,.35,4.4),'#6d4a38',0,6.9],[B(4.4,1.1,.2),'#7f6a58',0,7.6,2.1],[B(4.4,1.1,.2),'#7f6a58',0,7.6,-2.1],[B(.2,1.1,4.4),'#8a3a22',2.1,7.6],[B(.2,1.1,4.4),'#8a3a22',-2.1,7.6]]),
  rockA:rockGeo(),rockB:rockGeo(),rocS:rockGeo('#cfc4b2'),rocR:rockGeo('#8f3b20'),rocC:rockGeo('#2b2526'),rocD:rockGeo('#5a5741'),
  roundS:crystal('#efe6d8','#cfd8d6',7,9,1.5,.55),roundR:hoodoo(),roundC:columns(),roundD:shards(),ore0:oreGeo(0),ore1:oreGeo(1),ore2:oreGeo(2),ore3:oreGeo(3),ore4:oreGeo(4),
  tree:build([[C(.12,.3,4.2,5),'#2b1d18',0,2.1,0,.08],[C(.04,.13,2.4,4),'#2b1d18',.75,3.6,0,0,0,-.9],[C(.04,.12,2.1,4),'#2b1d18',-.6,4,.3,.3,0,.8],[C(.03,.1,1.7,4),'#2b1d18',.1,4.7,-.5,-.6],[C(.03,.07,1.2,4),'#2b1d18',1.5,4.6,.1,0,0,-.2]]),
  bush:build([0,1,2,3,4,5].map(i=>[C(.01,.06,1.1,3),'#6b4a2c',Math.cos(i)*.25,.45,Math.sin(i)*.25,Math.sin(i)*.7,0,-Math.cos(i)*.7])),
  wreckA:wreckGeo('#6e3320'),wreckB:wreckGeo('#4b5250'),
  barrel:build([[C(.42,.42,1.15,10),'#a8321c',0,.58],[C(.44,.44,.08,10),'#e0a53a',0,.75],[C(.44,.44,.08,10),'#6b1f12',0,.3]]),
  crate:build([[B(1.1,1.1,1.1),'#80603a',0,.55],[B(1.16,.14,1.16),'#4d3820',0,.12],[B(1.16,.14,1.16),'#4d3820',0,1]]),
  sign:build([[C(.06,.06,3.4,5),'#3a3230',0,.9],[B(1.5,.9,.06),'#b8862e',0,2.5,.05,0,0,.09],[B(1.3,.1,.07),'#2b1a10',0,2.6,.06,0,0,.09],[B(.9,.1,.07),'#2b1a10',-.1,2.36,.06,0,0,.09]]),
  pole:build([[C(.14,.22,10.5,6),'#33241d',0,3.75],[B(2.8,.16,.16),'#33241d',0,8.2],[B(1.9,.13,.13),'#33241d',0,7.4]]),
  barrier:build([[B(3,.45,.7),'#8b7a6a',0,.22],[B(3,.6,.34),'#9b8a79',0,.7],[B(.5,.3,.36),'#b0431f',-.8,.75],[B(.5,.3,.36),'#b0431f',.6,.75]]),
  box:build([[B(2.6,2.7,7),'#8d4226',0,1.35],...[-3,-2,-1,0,1,2,3].map(i=>[B(2.72,2.4,.16),'#73341e',0,1.35,i])]),
  boxB:build([[B(2.6,2.7,7),'#3f5a5c',0,1.35],...[-3,-2,-1,0,1,2,3].map(i=>[B(2.72,2.4,.16),'#314849',0,1.35,i])]),
  board:build([[C(.2,.25,11,6),'#2c211d',-3,2.5],[C(.2,.25,11,6),'#2c211d',3,2.5],[B(10,4.4,.3),'#c8a06a',0,8.5],[B(10.3,.25,.5),'#2c211d',0,6.3],[B(10.3,.25,.5),'#2c211d',0,10.7],[B(4.4,2.2,.1),'#a33a1f',-2,8.8,.2],[B(3,.4,.1),'#33241d',2.6,9.3,.2],[B(3,.4,.1),'#33241d',2.6,8.5,.2],[B(2,.4,.1),'#33241d',2.1,7.7,.2]]),
  ...jumpShapes(),
  towA:towerGeo(15,13,6,11),towB:towerGeo(18,15,9,22),towC:towerGeo(13,13,13,33),towD:towerGeo(20,12,4,44),
  cactus:build([[C(.2,.27,3.8,7),'#56713f',0,1.6],[new T.IcosahedronGeometry(.2,1),'#56713f',0,3.5],[C(.13,.13,.7,6),'#4c6638',.42,1.7,0,0,0,1.57],[C(.12,.14,1.3,6),'#5d7a45',.75,2.3],[C(.11,.11,.5,6),'#4c6638',-.36,2.2,0,0,0,1.57],[C(.1,.12,.9,6),'#5d7a45',-.6,2.6]],.14),
  tyres:build([0,1,2,3].flatMap(i=>[[new T.TorusGeometry(.42,.2,6,11),i%2?'#1d1715':'#282120',(i%2)*.08,.2+i*.34,0,1.57]])),
  fence:build([[B(4.2,.32,.08),'#8a6a48',0,1.25,.06,0,0,.03],[B(4.2,.32,.08),'#77583a',0,.72,.06,0,0,-.04],[B(.16,2.2,.16),'#4d3820',-1.7,.6],[B(.16,2.2,.16),'#4d3820',1.7,.6],[B(1.5,.3,.05),'#b0431f',.2,1.26,.12,0,0,.03]]),
  pylon:(()=>{const p=[],c='#5e4a40';for(const a of[-1,1])for(const b of[-1,1])p.push([C(.14,.24,29,4),c,a*1.9,12.5,b*1.9,-b*.11,0,a*.11]);for(let i=0;i<5;i++){const w=6-i*1.15;for(const a of[-1,1])p.push([B(w,.14,.14),c,0,i*5+2.5,a*w/2],[B(.14,.14,w),c,a*w/2,i*5+2.5,0])}for(const[y,w]of[[20,15],[25,11]])p.push([B(w,.35,.35),c,0,y],[C(.12,.12,1.2,5),'#a8988a',-w/2+.3,y-.7],[C(.12,.12,1.2,5),'#a8988a',w/2-.3,y-.7]);return build(p)})(),
  cone:build([[new T.ConeGeometry(.24,.75,8),'#e0602a',0,.42],[B(.55,.07,.55),'#2a1f1b',0,.03],[C(.13,.17,.14,8),'#f0dfb6',0,.45]],.05),
  pipe:build([[C(1.3,1.3,5,12),'#9a8d7c',0,1.15,0,1.57],[C(1.08,1.08,5.06,12),'#1c1512',0,1.15,0,1.57]]),
  caravan:build([[B(2.6,2,6),'#d8c9ae',0,1.7],[B(2.4,.5,5.6),'#d8c9ae',0,2.9],[B(2.64,.5,6.04),'#4c7f7a',0,1.3],[B(.1,.8,1.4),'#241a18',1.3,2.1,1.2],[B(.1,.8,1.4),'#241a18',-1.3,2.1,-.8],[B(.1,1.7,.9),'#7d2f1a',1.3,1.6,-1.6],[C(.4,.4,2.7,9),'#1a1311',0,.4,-.4,0,0,1.57],[B(.2,.2,1.6),'#4a3a34',0,.7,3.7]]),
  bus:build([[B(2.7,2.4,11),'#c08a2e',0,1.9],[B(2.5,.4,10.6),'#a87424',0,3.2],[B(2.76,.9,9.6),'#241a18',0,2.4,-.2],[B(2.74,.18,11.04),'#241a18',0,1.3],[B(2.3,1,1.4),'#c08a2e',0,1.2,6],...[-3.6,3.8].map(z=>[C(.55,.55,2.8,9),'#1a1311',0,.45,z,0,0,1.57])]),
  tent:build([[(()=>{const s=new T.Shape();s.moveTo(-1.7,0);s.lineTo(0,2.1);s.lineTo(1.7,0);const g=new T.ExtrudeGeometry(s,{depth:3.4,bevelEnabled:false});g.translate(0,0,-1.7);return g})(),'#8a7a4e'],[B(.06,2.3,.06),'#2b1d18',0,1.1,1.8],[B(1,1.4,.06),'#3a3222',0,.6,1.72]]),
  skull:build([[new T.IcosahedronGeometry(.75,1),'#d8c9ae',0,.7,0],[B(.7,.6,1.3),'#d8c9ae',0,.5,.9],[C(.08,.2,1.8,5),'#c9b594',1.1,1.2,-.1,0,0,-1.1],[C(.08,.2,1.8,5),'#c9b594',-1.1,1.2,-.1,0,0,1.1],[B(.3,.3,.2),'#1d1311',-.32,.8,.62],[B(.3,.3,.2),'#1d1311',.32,.8,.62]],.07),
  heap:build(Array.from({length:15},(_,i)=>{const a=i*2.4,d=.35+i*.13;return[B(.7+i%3*.5,.5+i%4*.2,1+i%2*.7),['#6e3320','#4b5250','#5a4a40','#8a5a2c','#36605f'][i%5],Math.cos(a)*d,Math.max(.1,1.7-d*.75),Math.sin(a)*d,a*.3,a,a*.2]})),
  stack:build([0,1,2,3].flatMap(i=>[[B(2+i%2*.2,.8,4.4),['#6e3320','#4b5250','#8a5a2c','#36605f'][i],(i%2)*.15,.5+i*1.35,0,0,(i-1.5)*.05],[B(1.6,.5,2),'#1f1715',0,1.12+i*1.35,-.2]])),
  trailer:build([[B(2.7,3,12),'#9a8d7c',0,2.6],[B(2.74,.5,12.04),'#7d2f1a',0,1.4],[B(2.4,.3,12),'#241a18',0,1],...[-4.6,-3.2].map(z=>[C(.5,.5,2.7,9),'#1a1311',0,.5,z,0,0,1.57]),[B(.2,1,.2),'#241a18',-.8,.4,4],[B(.2,1,.2),'#241a18',.8,.4,4]]),
  rails:build([[B(.16,.2,9.1),'#6d5548',-.9,.12],[B(.16,.2,9.1),'#6d5548',.9,.12],...[-4,-2.4,-.8,.8,2.4,4].map(z=>[B(2.8,.14,.5),'#3a2820',0,.02,z])]),
  span:(()=>{const P=[];for(const[x,y]of[[-7.2,18.7],[7.2,18.7],[-5.2,23.7],[5.2,23.7]])for(let i=0;i<6;i++){const a=i/6,b=(i+1)/6,Y=f=>y-11*f*(1-f);const g=B(.1,.1,1/6);const q=g.attributes.position;for(let k=0;k<q.count;k++)q.setY(k,q.getY(k)+Y(q.getZ(k)>0?b:a));P.push([g,'#1c1412',x,0,(a+b)/2])}return build(P,0)})(),
  hut:build([[B(7,3.2,6),'#6b4b3a',0,1.6],[B(7.2,3,6.2),'#3b2d27',0,-1.4],[B(7.8,.3,7),'#3b2a24',0,3.35,0,.06,0,.05],[B(1.4,2.2,.2),'#1c1311',-1,1.1,3],[B(1.6,1,.2),'#1c1311',2,1.9,3],[C(.7,.7,1.6,8),'#5b5a55',2.2,4.2,-1.5]]),
};

// ---- placement: the map is built in tiles, one crossroads each ----
const scene=new T.Scene();
const solids=new Map(),smashGrid=new Map(),rampGrid=new Map(),special=[],broken=new Set();let cur=null;// cur: the tile being built
const hk=(x,z)=>Math.floor(x/16)*4096+Math.floor(z/16);
function addTo(map,o,r){o.t=cur;for(let i=Math.floor((o.x-r)/16);i<=Math.floor((o.x+r)/16);i++)for(let j=Math.floor((o.z-r)/16);j<=Math.floor((o.z+r)/16);j++){const k=i*4096+j;map.has(k)?map.get(k).push(o):map.set(k,[o]);cur.keys.push(map,k)}}
const circle=(x,z,r,h=3)=>addTo(solids,{x,z,r,low:h<1.2,top:terrain(x,z)+h},r+3);
const rect=(x,z,hx,hz,ry=0,h=8)=>addTo(solids,{x,z,hx,hz,co:Math.cos(ry),si:Math.sin(ry),top:terrain(x,z)+h},Math.hypot(hx,hz)+3);
// these lie on the slope they stand on: half-length used to feel it out
const LIES={bush:.7,wreckA:1.8,wreckB:1.8,barrier:1.2,crate:.6,barrel:.5,box:2.6,boxB:2.6,tyres:.5,fence:1.5,cone:.4,pipe:2,caravan:2,bus:3.5,tent:1.6,skull:1.2,heap:2,trailer:3.5};
const slope=(x,z,d=3)=>Math.hypot(terrain(x+d,z)-terrain(x-d,z),terrain(x,z+d)-terrain(x,z-d))/(2*d);
const _p=new T.Vector3(),_k=new T.Vector3(),_r=new T.Quaternion();
function put(type,x,z,ry=0,sc=1,o={}){
  const y=(o.y??terrain(x,z))+(o.dy||0)-(sc>1.4&&type[0]==='r'&&type[1]==='o'&&type[2]==='c'?Math.min(1,slope(x,z))*sc*.4:0);_r.setFromEuler(_e.set(o.rx||0,ry,o.rz||0,'YXZ'));_e.order='XYZ';if(LIES[type]){const d=LIES[type];_v.set(terrain(x-d,z)-terrain(x+d,z),2*d,terrain(x,z-d)-terrain(x,z+d)).normalize();_r.premultiply(_q.setFromUnitVectors(_s.set(0,1,0),_v))}
  const it={type,x,y,z,m:new T.Matrix4().compose(_p.set(x,y,z),_r,_k.set(sc,sc*(o.sy||1),sc)),r:o.r||.8,alive:true,far:0};
  (cur.by[type]||(cur.by[type]=[])).push(it);it.far=type[0]==='r'&&type[1]==='o'&&type[2]==='c'&&sc<3?REACH.rockS:REACH[type]||900;
  if(o.smash){it.kind=o.smash;it.key=(x*8|0)+','+(z*8|0);it.alive=!broken.has(it.key);it.ry=ry;addTo(smashGrid,it,4.5)}
  return it;
}
const near=(map,x,z)=>map.get(hk(x,z))||NONE;
const free=(x,z,r)=>{if(r<=2.7){for(const o of near(solids,x,z))if(Math.hypot(o.x-x,o.z-z)<(o.r||Math.hypot(o.hx,o.hz))+r)return false;return true}
  for(let i=Math.floor((x-r)/16);i<=Math.floor((x+r)/16);i++)for(let j=Math.floor((z-r)/16);j<=Math.floor((z+r)/16);j++){const l=solids.get(i*4096+j);if(l)for(const o of l)if(Math.hypot(o.x-x,o.z-z)<(o.r||Math.hypot(o.hx,o.hz))+r)return false}return true};
// nothing at all within r: no solids, no loose props, no jump or its run-up
const clear=(x,z,r)=>{if(!free(x,z,r))return false;for(let i=Math.floor((x-r)/16);i<=Math.floor((x+r)/16);i++)for(let j=Math.floor((z-r)/16);j<=Math.floor((z+r)/16);j++)for(const o of smashGrid.get(i*4096+j)||NONE)if(Math.hypot(o.x-x,o.z-z)<r+o.r)return false;for(const o of cur.ramps){const dx=x-o.x,dz=z-o.z;if(Math.abs(dx)+Math.abs(dz)<100){const lx=dx*o.co-dz*o.si,lz=dx*o.si+dz*o.co;if(Math.abs(lx)<4.5*o.s+r&&lz>-34&&lz<62)return false}}return true};
const hutAt=(x,z,ry)=>{if(roadDist(x,z)<11)return;put('hut',x,z,ry);rect(x,z,3.6,3.2,ry,4)};
// loose things that ended up inside something solid are left out
function settle(t){for(const k in t.by)for(const it of t.by[k])if(it.kind)for(const s of near(solids,it.x,it.z)){const q=it.r*.7,dx=it.x-s.x,dz=it.z-s.z;if(s.r?Math.hypot(dx,dz)<s.r+q:Math.max(Math.abs(dx*s.co-dz*s.si)-s.hx,Math.abs(dx*s.si+dz*s.co)-s.hz)<q){it.dud=true;it.alive=false}}}
const inPlace=(x,z,k=1)=>areaOf(placeMap,x,z).find(p=>Math.hypot(x-p.x,z-p.z)<p.r*k)||inSight(x,z);
const inSight=(x,z,m=0)=>areaOf(sightMap,x,z).find(q=>Math.hypot(x-q.x,z-q.z)<q.r+m);
const addObj=m=>{scene.add(m);cur.objs.push(m);special.push(m);return m};
const landmark=(geo,x,z,ry=0,dy=0,mat=MAT)=>{const m=new T.Mesh(geo,mat);m.position.set(x,terrain(x,z)+dy,z);m.rotation.y=ry;m.castShadow=mat===MAT;m.receiveShadow=true;m.matrixAutoUpdate=false;m.updateMatrix();return addObj(m)};
const local=(x,z,ry,lx,lz)=>[x+lx*Math.cos(ry)+lz*Math.sin(ry),z-lx*Math.sin(ry)+lz*Math.cos(ry)];
// landmark shapes are built once, the first time one comes into range, and shared by every copy
const shapes={},shapeOf=(k,fn)=>shapes[k]||(shapes[k]=fn());

function haven(){
  const y=terrain(-6,-14);for(const sx of[-1,1])rect(-6+sx*8.5,-14,1.2,1.2,0,9);
  landmark(shapeOf('gate',()=>{const P=[];for(const sx of[-1,1])P.push([B(2.2,9,2.2),'#5a4a3e',sx*8.5,4.5],[B(3,.4,3),'#3a2c26',sx*8.5,9],[C(.5,.5,1.2,8),'#d99a2b',sx*8.5,9.8]);P.push([B(20,1.8,.8),'#7d2f1a',0,8.2],[B(20.4,.25,1),'#2c211d',0,9.2],[B(20.4,.25,1),'#2c211d',0,7.2]);return build(P)}),-6,-14);
  if(!haven.sign){const cv=document.createElement('canvas');cv.width=512;cv.height=64;const q=cv.getContext('2d');const tx=new T.CanvasTexture(cv),ink=()=>{q.clearRect(0,0,512,64);q.fillStyle='#ffd9a0';q.font='400 58px "Saira Stencil One",Impact,sans-serif';q.textAlign='center';q.fillText('H A V E N',256,53);tx.needsUpdate=true};ink();if(document.fonts)document.fonts.load('58px "Saira Stencil One"').then(ink);haven.sign=new T.Mesh(new T.PlaneGeometry(14,1.75),new T.MeshBasicMaterial({map:tx,transparent:true}));haven.sign.position.set(-6,y+8.2,-13.5)}addObj(haven.sign);
  // container wall
  for(let i=0;i<7;i++)for(const s of[-1,1]){const x=-6+s*(13.4+i*7.1);put(i%2?'box':'boxB',x,-14,Math.PI/2);if(i%3)put(i%2?'boxB':'box',x,-14,Math.PI/2,1,{dy:2.7});rect(x,-14,3.6,1.4,0,5)}
  for(let i=0;i<10;i++)for(const s of[-1,1]){const x=-6+s*60,z=-20-i*7.1;put(i%3?'box':'boxB',x,z);if(i%2)put('boxB',x,z,0,1,{dy:2.7});rect(x,z,1.4,3.6,0,5)}
  for(let i=0;i<17;i++){const x=-62+i*7.1;if(Math.abs(x-roadV(0,-92))<12)continue;put(i%2?'box':'boxB',x,-92,Math.PI/2);rect(x,-92,3.6,1.4,0,5)}
  Town.raise();
  landmark(shapeOf('tank',()=>build([[C(.3,.5,16,6),'#3a2c26',0,8],[C(3.4,3.4,4,10),'#6b4a36',0,17],[C(.2,3.6,1.6,10),'#3a2c26',0,19.8]])),36,-80);circle(36,-80,2,16);
}
// ---- landmarks: p is the place, r its own dice ----
const SITE={
  harbor(p,r){const m=landmark(shapeOf('harbor',()=>{const s=new T.Shape();s.moveTo(-9,-3);s.lineTo(-11,12);s.lineTo(11,12);s.lineTo(9,-3);const hull=new T.ExtrudeGeometry(s,{depth:78,bevelEnabled:false});hull.translate(0,0,-46);const bow=new T.CylinderGeometry(11,8,15,3,1);
    return build([[hull,'#6b2b1c'],[bow,'#6b2b1c',0,4.5,34],[B(22.4,1.2,80),'#33231f',0,12.4,-7],[B(16,12,12),'#a08a74',0,18,-36],[B(18,3,8),'#4a3a34',0,24,-34],[C(1.8,2,8,8),'#7d2f1a',0,28,-38],[B(1,16,1),'#33231f',0,20,8],[B(1,14,1),'#33231f',0,19,-10],...[[-5,20],[4,16],[-3,0],[5,-6],[-5,-18]].map(([x,z],i)=>[B(5,5,12),i%2?'#8d4226':'#3f5a5c',x,15.5,z,0,(i-2)*.05])])}),p.x,p.z,.7,-1.5);m.rotation.order='YXZ';m.rotation.z=.12;m.updateMatrix();rect(p.x,p.z,11,46,.7,20);
    for(let i=0;i<16;i++){const a=i*.42+.3,d=62+(i%4)*13,x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d,q=r()*3;if(roadDist(x,z)<14)continue;put(i%2?'box':'boxB',x,z,q);rect(x,z,1.4,3.6,q,2.7)}},
  bones(p){landmark(shapeOf('bones',()=>{const P=[],bone='#cdb491';for(let i=0;i<11;i++){const s=1-Math.abs(i-4)*.09,z=i*8-40;for(const k of[-1,1])P.push([C(1*s,1.3*s,5,6),bone,k*12.6*s,-1.2,z,0,0,k*.28],[C(.7*s,1*s,15*s,6),bone,k*10*s,6.5*s,z,0,0,k*.28],[C(.45*s,.75*s,10*s,6),bone,k*4.6*s,16.8*s,z,0,0,k*.8]);P.push([B(3.4*s,2.2*s,5.4),bone,0,20*s,z],[B(1.7*s,1.3*s,8.6),bone,0,19.7*s,z])}
    P.push([new T.IcosahedronGeometry(9,1),bone,0,5,60],[C(2.5,5,20,6),bone,0,3,74,1.5],[new T.IcosahedronGeometry(2.4,1),'#1d1311',-6,8,66],[new T.IcosahedronGeometry(2.4,1),'#1d1311',6,8,66]);return build(P,.07)}),p.x,p.z,.4);
    for(let i=0;i<11;i++){const s=1-Math.abs(i-4)*.09;for(const k of[-1,1]){const[x,z]=local(p.x,p.z,.4,k*11.6*s,i*8-40);circle(x,z,1.3,12)}}const[x,z]=local(p.x,p.z,.4,0,62);circle(x,z,9.5,14);const q=local(p.x,p.z,.4,0,76);circle(q[0],q[1],5,8)},
  plane(p){landmark(shapeOf('plane',()=>{const w='#a99a88';return build([[C(3.2,3.2,32,12),w,0,3,8,1.57],[C(.8,3.2,9,12),w,0,3.4,28,1.6],[C(3.1,1.2,18,12),w,3,2.6,-24,1.57,0,.2],[C(3.25,3.25,1.4,12),'#8a3420',0,3,14,1.57],[B(30,.7,6),'#8f8272',-17,2.4,6,0,.35,.06],[B(17,.7,6),'#8f8272',14,1.5,-2,0,-.7,-.12],[B(.7,9,6),'#8a3420',4,8,-31,-.3],[C(1.5,1.5,5,9),'#50463f',-13,1.6,12,1.57],[C(1.5,1.5,5,9),'#50463f',24,1.2,18,1.57,.9],[B(4.6,.9,.3),'#1d1614',0,4.6,29.5]])}),p.x,p.z,-.5);
    rect(p.x,p.z,3.4,30,-.5,6);const a=local(p.x,p.z,-.5,-17,6);rect(a[0],a[1],14,2.6,-.5+.35,3);const b=local(p.x,p.z,-.5,24,18);circle(b[0],b[1],2.4,3)},
  refinery(p){const T_=[[-60,0,38],[-66,12,30],[58,-4,44]];landmark(shapeOf('refinery',()=>{const P=[];for(let i=0;i<6;i++){const x=(i%3-1)*34,z=(i>2?1:-1)*24,h=9+i%3*3;P.push([C(11,11,h,16),i%2?'#8a7866':'#7a4a34',x,h/2,z],[C(11.2,11.2,.6,16),'#33251f',x,h*.7,z],[C(1,11,1.5,16),'#5b4a40',x,h+.7,z])}
    for(const[x,z,h]of T_)P.push([C(1.3,2,h,8),'#5b4a40',x,h/2,z],[C(1.7,1.7,1,8),'#a8321c',x,h-2,z]);for(const z of[-6,6])P.push([C(.6,.6,110,6),'#7d5a3a',0,6,z,0,0,1.57]);for(let x=-50;x<=50;x+=20)P.push([B(.6,6,13),'#33251f',x,3]);return build(P)}),p.x,p.z);
    for(let i=0;i<6;i++)circle(p.x+(i%3-1)*34,p.z+(i>2?1:-1)*24,11.3,9+i%3*3);for(const[x,z,h]of T_)circle(p.x+x,p.z+z,2.3,h);for(let x=-50;x<=50;x+=20)rect(p.x+x,p.z,.6,6.5,0,6)},
  turbines(p,r){for(let i=0;i<7;i++){const x=p.x-120+i*40+(r()-.5)*12,z=p.z+(i%2?-46:46)+(r()-.5)*20,f=i==3||i==6;if(roadDist(x,z)<16)continue;
    landmark(shapeOf('turbine'+(f?'F':i%3),()=>{const Q=[[C(.8,1.7,46,8),'#b8a893',0,f?1.4:23,f?22:0,f?1.5:0]];if(!f){Q.push([B(2.4,2.4,6),'#a08f7c',0,46.5,1]);for(let k=0;k<3;k++)if(!(i==1&&k==2)){const a=k*2.094+i;Q.push([B(1.6,22,.4),'#c9baa4',Math.sin(a)*11,46.5+Math.cos(a)*11,4.4,0,0,-a])}}return build(Q)}),x,z);f?rect(x,z+22,1.7,23,0,2.4):circle(x,z,2,40)}},
  signal(p){landmark(shapeOf('signal',()=>{const P=[];for(const sx of[-1,1])for(const sz of[-1,1])P.push([C(.35,.6,64,5),'#8a3420',sx*4.2,31,sz*4.2,-sz*.11,0,sx*.11]);for(let i=0;i<9;i++){const w=14-i*1.4;P.push([B(w,.3,.3),'#b8a893',0,i*6.6+3,w/2],[B(w,.3,.3),'#b8a893',0,i*6.6+3,-w/2],[B(.3,.3,w),'#b8a893',w/2,i*6.6+3,0],[B(.3,.3,w),'#b8a893',-w/2,i*6.6+3,0])}P.push([C(4,.6,2.4,12),'#a99a88',3,44,2,1.2],[C(3,.5,2,12),'#a99a88',-3,34,-1,-1.2],[C(.15,.3,14,5),'#8a3420',0,68]);return build(P)}),p.x,p.z);
    for(const sx of[-1,1])for(const sz of[-1,1])circle(p.x+sx*7.6,p.z+sz*7.6,.9,30);hutAt(p.x+28,p.z+10,.3);landmark(shapeOf('lampR',()=>build([[new T.IcosahedronGeometry(1.1,1),'#ff3018',0,75.5]],0)),p.x,p.z,0,0,GLOW).name='beacon'},
  town(t,r){for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){const x=t.x+i*36+(r()-.5)*9,z=t.z+j*36+(r()-.5)*9,d=Math.hypot(x-t.x,z-t.z);if(d>t.r-12||roadDist(x,z)<21||r()<.16)continue;
    const c=1-d/t.r,k=r()+c*.7,type=k>1.25?'towC':k>.85?'towB':k>.45?'towA':'towD',ry=(r()*4|0)*Math.PI/2+(r()-.5)*.12,q={towA:[15,13,6],towB:[18,15,9],towC:[13,13,13],towD:[20,12,4]}[type];put(type,x,z,ry,1,{dy:-.4,rx:(r()-.5)*.04,rz:(r()-.5)*.05});rect(x,z,q[0]/2,q[1]/2,ry,q[2]*3.6)}},
  derricks(p,r){for(let i=0;i<7;i++){const a=i*.9+r()*.3,d=i?48+(i%2)*32:0,x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d,ry=r()*6;if(roadDist(x,z)<16)continue;
    if(i)landmark(shapeOf('jack'+i%2,()=>{const t=i%2?.22:-.22;return build([[B(3,.5,11),'#4a3a34',0,.1],[B(.5,7,.5),'#8a3420',-1,3.5,0,0,0,-.12],[B(.5,7,.5),'#8a3420',1,3.5,0,0,0,.12],[B(.8,.9,13),'#d99a2b',0,7.1,0,t],[B(1.1,3.2,1.6),'#d99a2b',0,7.1-Math.sin(t)*6.6,6.6,t],[B(.15,6,.15),'#241a18',0,3+(t<0?1:-1),7.2],[C(1.5,1.5,.8,10),'#5b4a40',0,2,-4,0,0,1.57]])}),x,z,ry);
    else landmark(shapeOf('derrick',()=>{const P=[],c='#5e4a40';for(const a of[-1,1])for(const b of[-1,1])P.push([C(.25,.4,36,4),c,a*2.7,17,b*2.7,-b*.1,0,a*.1]);for(let i=0;i<6;i++){const w=8.6-i*1.15;for(const a of[-1,1])P.push([B(w,.3,.3),c,0,i*5.6+3,a*w/2],[B(.3,.3,w),c,a*w/2,i*5.6+3,0])}P.push([B(3,2,3),'#8a3420',0,35],[B(9,1,9),'#3a2c26',0,.4]);return build(P)}),x,z,ry);i?rect(x,z,1.8,5.8,ry,7):rect(x,z,4.6,4.6,ry,34)}},
  junk(p,r){for(let i=0;i<14;i++){const row=i%2?-1:1,[x,z]=local(p.x,p.z,.3,((i>>1)-3)*11,row*13+(i%4>1?row*17:0)),ry=.3+(r()-.5)*.2;put('stack',x,z,ry,1,{dy:-.1});rect(x,z,1.7,2.6,ry,6)}
    landmark(shapeOf('crane',()=>build([[B(4,1.6,6),'#3a302b',0,.8],[B(3,2.6,3.6),'#d99a2b',0,2.9],[B(.7,.7,24),'#d99a2b',0,12,8.6,-.72],[B(.12,13,.12),'#241a18',0,13.2,17.5],[C(1.6,1.6,.7,12),'#4a3a34',0,6.5,17.5],[B(1.9,.7,4),'#6e3320',0,5.5,17.5]])),p.x,p.z,.3+1.57);rect(p.x,p.z,2.3,3.2,.3+1.57,4);for(let i=0;i<7;i++){const a=r()*6.28,d=48+r()*28,x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;if(roadDist(x,z)>14&&free(x,z,5)){put('heap',x,z,r()*6,1+r()*.6);circle(x,z,2.6,2.4)}}},
  drivein(p,r){const ry=.5;landmark(shapeOf('screen',()=>build([[B(34,17,.8),'#e6d6b4',0,13.5],[B(35,1,1.2),'#7d2f1a',0,22.2],[B(35,1,1.2),'#7d2f1a',0,4.8],...[-14,-5,5,14].map(x=>[B(.9,24,.9),'#4a3a34',x,10,-1.2]),...[-14,14].map(x=>[B(.6,17,.6),'#4a3a34',x,7,-5,.5]),[B(9,5,.1),'#7d2f1a',-6,15,.5],[B(5,3,.1),'#36605f',7,12,.5]])),...local(p.x,p.z,ry,0,-55),ry);rect(...local(p.x,p.z,ry,0,-57),17,3,ry,20);
    for(let i=0;i<4;i++)for(let j=-4;j<=4;j++){if(r()<.4)continue;const[x,z]=local(p.x,p.z,ry,j*9,i*15-22);if(roadDist(x,z)>14)put(r()<.5?'wreckA':'wreckB',x,z,ry+Math.PI+(r()-.5)*.2,1,{smash:'wreck',r:1.8})}const[x,z]=local(p.x,p.z,ry,0,48);hutAt(x,z,ry)},
  dish(p,r){landmark(shapeOf('dish',()=>build([[C(9,11,3,14),'#7a6a5c',0,1],[B(3,20,3),'#8d8478',-5,11],[B(3,20,3),'#8d8478',5,11],[C(19,5,9,18,true),'#d8c9ae',0,27,5,.75],[C(5,2,2,18),'#b8a893',0,23.3,1.6,.75],[C(17.5,4.6,8,18),'#a4957f',0,27.4,5.4,.75],[C(.25,.25,15,5),'#4a3a34',0,33,10,.75],[B(1.6,1.6,1.6),'#8a3420',0,38.5,15]])),p.x,p.z,r()*6);circle(p.x,p.z,11,12);
    for(let i=0;i<5;i++){const a=i*1.256+.4,x=p.x+Math.cos(a)*55,z=p.z+Math.sin(a)*55;if(roadDist(x,z)>16){landmark(shapeOf('dishS',()=>build([[C(.5,.9,8,7),'#8d8478',0,3.6],[C(6,1.4,3,12),'#d8c9ae',0,9,1.4,.7],[C(.1,.1,5,4),'#4a3a34',0,11,3,.7]])),x,z,a);circle(x,z,1.2,8)}}},
  rocket(p,r){landmark(shapeOf('rocket',()=>{const P=[[B(24,2,24),'#7a6a5c',0,-.4],[C(2.6,2.6,28,12),'#d8cbb0',0,18],[C(.2,2.6,8,12),'#c2452d',0,36],[C(2.65,2.65,2,12),'#2f2320',0,24],[C(2.65,2.65,1,12),'#c2452d',0,10],[C(1.4,2.2,2.6,10),'#2f2320',0,2.7]];for(let i=0;i<4;i++){const a=i*1.571;P.push([B(.4,7,4),'#c2452d',Math.cos(a)*3.6,6.5,Math.sin(a)*3.6,0,1.571-a])}for(const x of[8.5,11.5])for(const z of[-1.5,1.5])P.push([B(.4,36,.4),'#8a3420',x,18,z]);for(let i=0;i<7;i++)P.push([B(3.4,.3,3.4),'#5e4a40',10,i*5.4+3]);P.push([B(6,.6,1.4),'#5e4a40',6,27],[B(6,.6,1.4),'#5e4a40',6,14]);return build(P)}),p.x,p.z);rect(p.x,p.z,12.4,12.4,0,1.1);rect(p.x+10,p.z,2,2,0,34);circle(p.x,p.z,4,36);
    for(const[a,b]of[[-40,20],[-40,-14],[34,-38]]){if(roadDist(p.x+a,p.z+b)<15)continue;hutAt(p.x+a,p.z+b,.2)}},
  crater(p,r){for(let i=0;i<22;i++){const a=i/22*6.28,x=p.x+Math.cos(a)*(30+r()*5),z=p.z+Math.sin(a)*(30+r()*5),s=2.2+r()*2.6;if(i%6===0)continue;put(r()<.5?'rockA':'rockB',x,z,r()*6,s,{dy:-.3*s});circle(x,z,s*.95,s)}
    landmark(shapeOf('meteor',()=>build([[new T.IcosahedronGeometry(6,1),'#2a2228',0,3],[new T.IcosahedronGeometry(3,1),'#3a2c30',4,1.4,3]],.2)),p.x,p.z);landmark(shapeOf('ember',()=>{const P=[],q=seeded(9);for(let i=0;i<16;i++){const a=q()*6.28,b=q()*1.4;P.push([new T.IcosahedronGeometry(.4+q()*.5,0),q()<.5?'#ff6a2a':'#74e2ee',Math.cos(a)*Math.cos(b)*5.8,3+Math.sin(b)*5.6,Math.sin(a)*Math.cos(b)*5.8])}return build(P,0)}),p.x,p.z,0,0,GLOW);circle(p.x,p.z,6.2,8)},
  farm(p,r){const ry=r()*3;landmark(shapeOf('barn',()=>{const s=new T.Shape();s.moveTo(-8,-3);s.lineTo(-8,7);s.lineTo(-5,11);s.lineTo(0,13);s.lineTo(5,11);s.lineTo(8,7);s.lineTo(8,-3);const g=new T.ExtrudeGeometry(s,{depth:22,bevelEnabled:false});g.translate(0,0,-11);return build([[g,'#8a3422'],[B(5,6,.3),'#2a1a16',0,3,11.1],[B(.5,7,.2),'#e0cfa6',-2.8,3.4,11.2],[B(.5,7,.2),'#e0cfa6',2.8,3.4,11.2],[B(6,.5,.2),'#e0cfa6',0,6.6,11.2],[B(9,.4,23),'#4a3a34',-5,10,0,0,0,.62],[B(9,.4,23),'#4a3a34',5,10,0,0,0,-.62]])}),p.x,p.z,ry);rect(p.x,p.z,8.2,11.3,ry,13);
    let q=local(p.x,p.z,ry,17,-4);landmark(shapeOf('silo',()=>build([[C(4,4,17,12),'#9a8d7c',0,8],[new T.SphereGeometry(4,12,6),'#6d6058',0,16.5],[C(4.1,4.1,.4,12),'#5b4a40',0,5],[C(4.1,4.1,.4,12),'#5b4a40',0,11]])),q[0],q[1]);circle(q[0],q[1],4.2,18);q=local(p.x,p.z,ry,-26,16);landmark(shapeOf('pump',()=>{const P=[];for(const a of[-1,1])for(const b of[-1,1])P.push([B(.25,15,.25),'#5e4a40',a*1.1,7,b*1.1,-b*.09,0,a*.09]);for(let i=0;i<8;i++){const a=i*.785;P.push([B(.9,2.6,.1),'#c9baa4',Math.sin(a)*1.7,14.6+Math.cos(a)*1.7,1.2,0,0,-a])}P.push([B(.1,1.6,2.4),'#8a3420',0,14.6,-2]);return build(P)}),q[0],q[1],1);circle(q[0],q[1],1.8,14);
    for(let i=0;i<5;i++)for(let k=-5;k<=5;k++){const[x,z]=local(p.x,p.z,ry,k*6,34+i*8);if(roadDist(x,z)>12&&Math.hypot(x-p.x,z-p.z)<p.r&&r()<.75)put('bush',x,z,r()*6,.7)}for(let i=-4;i<=4;i++){const[x,z]=local(p.x,p.z,ry,i*4.6,27);if(roadDist(x,z)>12&&r()<.8)put('fence',x,z,ry,1,{smash:'fence',r:1.9})}},
  train(p,r){for(let i=0;i<8;i++){const ry=.35+(i<4?0:(i%2?-1:1)*(i-3)*.3),X=p.x+Math.sin(.35)*(i*19-68)+(i>3?(i%2?-1:1)*(i-3)*1.8:0),Z=p.z+Math.cos(.35)*(i*19-68);if(roadDist(X,Z)<15)continue;
    landmark(i===7?shapeOf('loco',()=>build([[B(3.2,2.8,15),'#8a3422',0,2.6],[B(3.3,1.8,5),'#6a2618',0,4.8,-4],[B(3.4,.5,15.2),'#e0b04a',0,2.2],[B(2.4,.9,.1),'#8fb3b8',0,5,-1.45],[B(3,1.2,16),'#241a18',0,.6],[C(.5,.6,1.4,8),'#241a18',0,4.7,4]])):shapeOf('wagon'+i%2,()=>build([[B(3.1,i%2?3.2:1.8,16),i%2?'#5b4a40':'#36605f',0,i%2?3:2.3],[B(2.8,1.2,16.6),'#241a18',0,.8],...[-5.5,5.5].flatMap(q=>[-1,1].map(s=>[C(.55,.55,.3,9),'#1a1311',s*1.4,.5,q,0,0,1.57])),...(i%2?[[B(3.2,2.6,3.4),'#3a2c26',0,3]]:[[B(2.6,1,15.4),'#4a3024',0,3.1]])])),X,Z,ry);rect(X,Z,1.7,8.2,ry,5)}
    for(let i=-9;i<9;i++){const X=p.x+Math.sin(.35)*i*9,Z=p.z+Math.cos(.35)*i*9;if(roadDist(X,Z)>11&&Math.hypot(X-p.x,Z-p.z)<p.r)put('rails',X,Z,.35)}},
  camp(p,r){const n=8;for(let i=0;i<n;i++){const a=i/n*6.28,x=p.x+Math.cos(a)*26,z=p.z+Math.sin(a)*26;if(i===2)continue;put('caravan',x,z,-a);rect(x,z,1.4,3.4,-a,3)}for(let i=0;i<9;i++){const a=r()*6.28,d=42+r()*30,x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;if(roadDist(x,z)>13&&clear(x,z,3.4))put('tent',x,z,r()*6,1,{smash:'tent',r:2})}
    landmark(shapeOf('fire',()=>build([...[0,1,2,3,4,5,6].map(i=>[new T.IcosahedronGeometry(.4,0),'#5b4a40',Math.cos(i*.9)*1.4,.2,Math.sin(i*.9)*1.4]),[C(.15,.15,2.4,5),'#2b1d18',0,.5,0,1.1],[C(.15,.15,2.4,5),'#2b1d18',0,.5,0,1.1,1.6]])),p.x,p.z);landmark(shapeOf('flame',()=>build([[new T.ConeGeometry(.7,1.9,6),'#ff7a2a',0,1],[new T.ConeGeometry(.4,1.2,6),'#ffd27a',.1,.9,.1]],0)),p.x,p.z,0,0,GLOW).name='beacon'},
  motel(p,r){const ry=.2;landmark(shapeOf('motel',()=>{const P=[[B(44,7,9),'#b08a68',0,2.5],[B(46,.5,13),'#4a3a34',0,6.2,1.6],[B(46,.3,3),'#7a6a5c',0,3.2,5.6]];for(let i=0;i<9;i++)for(const y of[1.3,4.6])P.push([B(1.6,2.4,.2),(i*3+y|0)%4?'#36605f':'#1c1311',i*4.8-20,y,4.6],[B(1.5,1.2,.2),'#241a18',i*4.8-17.8,y+.3,4.6]);for(let i=0;i<10;i++)P.push([B(.25,6,.25),'#4a3a34',i*4.9-22,3,7.4]);return build(P)}),p.x,p.z,ry);rect(p.x,p.z,22.2,4.8,ry,7);
    const q=local(p.x,p.z,ry,-14,34);landmark(shapeOf('motelSign',()=>build([[B(.6,15,.6),'#4a3a34',-2,6.5],[B(.6,15,.6),'#4a3a34',2,6.5],[B(9,4,.7),'#36605f',0,14],[B(7.4,.7,.8),'#f0dfb6',0,14.6],[B(5.4,.6,.8),'#e0803a',0,13.3],[B(5,1.6,.6),'#7d2f1a',0,10.6]])),q[0],q[1],ry);circle(q[0],q[1],2.4,14);for(let i=0;i<6;i++){const[x,z]=local(p.x,p.z,ry,i*7-16,15);if(r()<.6)put(i%2?'wreckA':'wreckB',x,z,ry+(r()-.5)*.2,1,{smash:'wreck',r:1.8})}
    const w=local(p.x,p.z,ry,6,-26);landmark(shapeOf('pool',()=>build([[B(17,1.6,1),'#d8c9ae',0,.1,5],[B(17,1.6,1),'#d8c9ae',0,.1,-5],[B(1,1.6,9),'#d8c9ae',8,.1],[B(1,1.6,9),'#d8c9ae',-8,.1],[B(15,.5,9),'#4c7f7a',0,.05]])),w[0],w[1],ry)},
  stones(p,r){for(let i=0;i<9;i++){const a=i/9*6.28,d=i%3?34:36,x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;landmark(shapeOf('idol'+i%3,()=>build(i%3===0?[[B(5,16,5),'#7a5a44',0,5],[B(6,4,6),'#8a6a50',0,13],[B(4.6,1,.8),'#4a3428',0,14,3],[B(1.2,3,1.2),'#8a6a50',0,12.4,3.2],[B(3,.7,.5),'#4a3428',0,10.4,2.7]]:i%3===1?[[C(1.8,2.8,13,6),'#7a5a44',0,4.5,0,.06]]:[[C(1.6,2.5,9,5),'#8a6a50',0,3,0,-.05,0,.08]],.16)),x,z,Math.atan2(p.x-x,p.z-z));circle(x,z,2.9,12)}
    landmark(shapeOf('altar',()=>build([[C(7,8,1,10),'#6a4e3c',0,.1],[B(4,1.6,2.4),'#8a6a50',0,1.2]])),p.x,p.z);circle(p.x,p.z,2.4,2)},
};
// a raider stronghold: scrap walls with a gate on every side, a gun tower in each corner and a fuel dump in the middle
const FORT_R=36,flagGeo=ours=>shapeOf('flag'+!!ours,()=>build([[C(.18,.26,22,7),'#3a2a22',0,11],[B(6.5,3.6,.12),ours?'#5f8f4a':'#a8321c',3.4,19.6],[C(1.2,1.6,1,8),'#6a5a50',0,.4],...ours?[[B(2.6,.6,.16),'#f0dfb6',3.2,19.6],[B(.6,2.2,.16),'#f0dfb6',3.2,19.6]]:[[B(1.6,1.6,.16),'#f0dfb6',3.2,19.9],[B(.4,.5,.18),'#1a1210',2.8,20],[B(.4,.5,.18),'#1a1210',3.6,20]]]));
SITE.fort=(p,r)=>{const R=FORT_R;
  for(let s=0;s<4;s++){const a=s*Math.PI/2;for(const o of[-28.5,-20.5,-12.5,12.5,20.5,28.5]){const q=local(p.x,p.z,a,o,R);if(roadDist(q[0],q[1])<9)continue;put('wall',q[0],q[1],a,1,{sy:.9+r()*.25});rect(q[0],q[1],4,.5,a,4)}
    const c=local(p.x,p.z,a,R-1,R-1);put('tower',c[0],c[1],a);circle(c[0],c[1],2.6,9);
    for(const o of[-8.6,8.6]){const q=local(p.x,p.z,a,o,R);put('gate',q[0],q[1],a);circle(q[0],q[1],.8,6)}
    const h=local(p.x,p.z,a,r()<.5?-20:20,R-13);if(s%2)hutAt(h[0],h[1],a+Math.PI);else{put('box',h[0],h[1],a);rect(h[0],h[1],3,1.25,a,2.6)}
    const w=local(p.x,p.z,a,(r()-.5)*24,20);if(clear(w[0],w[1],2.8))put(r()<.5?'wreckA':'wreckB',w[0],w[1],r()*6,1,{smash:'wreck',r:1.8});
    const b=local(p.x,p.z,a,(r()<.5?-1:1)*(9+r()*4),14);cluster(b[0],b[1],r)}
  landmark(flagGeo(typeof save!=='undefined'&&save.forts.includes(p.n)),p.x+9,p.z+9).name='flag';circle(p.x+9,p.z+9,1.2,2);
  for(let i=0;i<5;i++){const a=r()*6.28,d=48+r()*22,x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;if(clear(x,z,1.5)&&roadDist(x,z)>12)put('skull',x,z,r()*6,.9)}
};
// clutter inside a place belongs to the place, so tiles never disagree about it
function clutter(p,r){const n=p.r/26|0;for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const x=p.x+(i+r()-.5)*26,z=p.z+(j+r()-.5)*26,k=r(),t=r(),ry=r()*6;if(Math.hypot(x-p.x,z-p.z)>p.r*.95||roadDist(x,z)<13)continue;
  if(k<.12){if(slope(x,z)<.4&&clear(x,z,2.8))put(t>.5?'wreckA':'wreckB',x,z,ry,1,{smash:'wreck',r:1.8})}else if(k<.27)cluster(x,z,r);else if(k<.6&&clear(x,z,.6))put('bush',x,z,ry,.7+t*.9)}}
function cluster(x,z,r){const n=2+(r()*4|0),t=['barrel','crate','crate','tyres','barrel','cone'][r()*6|0];for(let q=0;q<n;q++){const X=x+(q%2)*1.6+r()*.2,Z=z+(q>>1)*1.6;if(slope(X,Z)<.4&&roadDist(X,Z)>7.5&&clear(X,Z,.05))put(t,X,Z,r()*6,1,{smash:t,r:.7})}}
// a point beside road k (v: north-south), t metres along it and o metres to its side: [x, z, heading]
const roadAt=(v,k,t,o)=>{const f=u=>v?roadV(k,u):roadH(k,u),c=f(t),d=f(t+1)-c,l=Math.hypot(1,d);return v?[c+o/l,t-o*d/l,Math.atan2(d,1)]:[t-o*d/l,c+o/l,Math.atan2(1,d)]};
// s: 1 is the usual size, 1.4 a big one. Things to grab float over the far side: what they are is fixed by where the jump stands
function jump(x,z,ry,s=1){if(Math.hypot(x+6,z+45)<150||inPlace(x,z,1.15)||!free(x,z,7*s))return false;const y=terrain(x,z),en=[-3,0,3].map(a=>terrain(...local(x,z,ry,a*s,-7*s))-y),ex=[-3,0,3].map(a=>terrain(...local(x,z,ry,a*s,5*s))-y);if([20,34,48].some(d=>{const q=local(x,z,ry,0,d);return terrain(...q)-y>2.5||!free(q[0],q[1],3)}))return false;if(Math.min(...en)<-1.05||Math.max(...en)>1.2||Math.max(...ex)>1.2||Math.min(...ex)<-2.6)return false;const hs=hash2(x|0,z|0)>>>5,k=hs%100,pale=Math.max(...regionAt(x,z))>.35,L_=s>1?BIG:roadDist(x,z)<9?ON_ROAD:OPEN;let kind_=L_[(hs/100|0)%L_.length];if(pale&&kind_==='jDune')kind_='jLedge';put(kind_,x,z,ry,s,{y});const o={x,z,w:JUMPS[kind_]*s,kind:kind_,co:Math.cos(ry),si:Math.sin(ry),y,s,key:(x|0)+','+(z|0),gift:k<40?'scrap':k<62?'boost':k<82?'rocket':'hull'};cur.ramps.push(o);addTo(rampGrid,o,9*s);return true}
function shop(q){const P=shapeOf('shop',()=>{const P=[];for(const a of[-1,1])for(const b of[-1,1])P.push([B(.6,8,.6),'#6a5a50',a*7.5,1.6,b*3.4]);P.push([B(18,.9,10),'#c2452d',0,5.9],[B(18.4,.3,10.4),'#f0dfb6',0,5.4],[B(13,.06,5.4),'#e0b04a',0,.06],[B(12.2,.08,4.6),'#6a5a50',0,.07],[C(.35,.35,16,7),'#4a3a34',11.5,7,7],[C(2.7,2.7,.5,16),'#f0dfb6',11.5,15.5,7,1.57],[B(.7,3.4,.7),'#c2452d',11.5,15.3,7,0,0,.7],[B(2,.8,.7),'#c2452d',12.6,16.4,7,0,0,.7],[B(.9,1.9,.7),'#4a3a34',6.2,.9,3.4],[B(.9,1.9,.7),'#c2452d',-6.2,.9,3.4]);return build(P)});
  landmark(P,q.x,q.z,q.ry);landmark(shapeOf('shopLight',()=>build([[B(12,.14,.3),'#ffd98a',0,5.2,3],[B(12,.14,.3),'#ffd98a',0,5.2,-3],[C(3,3,.2,16),'#ff9a3c',11.5,15.5,6.8,1.57]],0)),q.x,q.z,q.ry,0,GLOW);
  for(const a of[-1,1])for(const b of[-1,1])rect(...local(q.x,q.z,q.ry,a*7.5,b*3.4),.35,.35,q.ry,5.5);circle(...local(q.x,q.z,q.ry,11.5,7),.6,12);const h=local(q.x,q.z,q.ry,0,-12.5);hutAt(h[0],h[1],q.ry);
  for(const[a,b]of[[-9.5,-8],[-10.8,-8.4],[8,-10]])put('tyres',...local(q.x,q.z,q.ry,a,b),0,1,{smash:'tyres',r:.7})}
// one lonely scene per corner of a tile: something to look at, hit or hide behind
const SCENES=[
  (x,z,r)=>{const ry=r()*6;put('bus',x,z,ry);rect(x,z,1.4,5.6,ry,3.2);cluster(...local(x,z,ry,5,1),r)},
  (x,z,r)=>{const ry=r()*6;put('caravan',x,z,ry);rect(x,z,1.4,3.4,ry,3);const t=local(x,z,ry,7,1);if(clear(t[0],t[1],2.2))put('tent',t[0],t[1],ry+.5,1,{smash:'tent',r:2})},
  (x,z,r)=>{const ry=r()*6;for(let i=0;i<4;i++){const q=local(x,z,ry,i*3.1-4.6,r()*2);put('pipe',q[0],q[1],ry+(r()-.5)*.2);rect(q[0],q[1],1.3,2.6,ry,2.6)}},
  (x,z,r)=>{for(let i=0;i<4;i++){const a=i*1.57+r(),q=[x+Math.cos(a)*5,z+Math.sin(a)*5],s=1+r()*.6;if(clear(q[0],q[1],2.6)){put('heap',q[0],q[1],r()*6,s);circle(q[0],q[1],2.1*s,2.2)}}cluster(x,z,r)},
  (x,z,r)=>{const ry=r()*6;put('skull',x,z,ry,1+r()*.7);circle(x,z,1.1,1);for(let i=0;i<3;i++)put('bush',x+r()*8-4,z+r()*8-4,r()*6,.8)},
  (x,z,r)=>{const ry=r()*6;hutAt(x,z,ry);for(let i=0;i<4;i++){const q=local(x,z,ry,i*4.4-6,9);if(clear(q[0],q[1],1.9))put('fence',q[0],q[1],ry,1,{smash:'fence',r:1.9})}const w=local(x,z,ry,9,-2);if(clear(w[0],w[1],2.6))put('wreckB',w[0],w[1],ry+1,1,{smash:'wreck',r:1.8})},
  (x,z,r)=>{const ry=r()*6;put('trailer',x,z,ry,1);rect(x,z,1.4,6,ry,4);for(let i=0;i<6;i++){const q=local(x,z,ry,3.4+r()*6,-7+r()*8);if(clear(q[0],q[1],.7))put('crate',q[0],q[1],r()*6,1,{smash:'crate',r:.7})}},
  (x,z,r)=>{const ry=r()*6;for(let i=0;i<3;i++){const q=local(x,z,ry,i*3.4-3.4,0);put(i%2?'box':'boxB',q[0],q[1],ry);rect(q[0],q[1],1.4,3.6,ry,2.7)}},
  (x,z,r)=>{put('towD',x,z,r()*6,1,{dy:-.8});circle(x,z,11.4,14)},
];
// Build one tile in small steps so the work can be spread over frames. Everything it places stays inside its own edges.
function*makeTile(t){
  const{i,j}=t,X=i*S,Z=j*S,r=seeded(hash2(i,j)),inside=(x,z,m)=>Math.abs(x-X)<S/2-m&&Math.abs(z-Z)<S/2-m,home=(x,z,d)=>Math.hypot(x+6,z+45)<d;
  if(!i&&!j){haven();yield}
  for(const p of placesOf.get(tk(i,j))||NONE){const q=seeded(p.n*131+7);SITE[p.id](p,q);yield;clutter(p,q);yield}
  for(const q of SHOPS)if(q.i===i&&q.j===j)shop(q);
  const V=Math.abs(i)<=RN,H=Math.abs(j)<=RN;
  const wd=wild(X,Z);
  // the gate at each pass: two piles of stone with a rusty beam across and a lamp on either side
  for(const q of PASSES)if(Math.round(q.x/S)===i&&Math.round(q.z/S)===j){const g=Math.max(q.a,q.b);landmark(shapeOf('pass'+g,()=>{const P=[],c=['','#efe6d8','#c8502c','#4a3a3a','#8a8a5a'][g];for(const s of[-1,1]){for(let k=0;k<5;k++)P.push([new T.CylinderGeometry(1.5-k*.16,1.8-k*.16,2.4,6),k%2?'#5f4636':'#77583f',s*12.5,k*2.2+.4,0,0,k*.7]);P.push([C(.16,.2,7,6),'#3a2a22',s*12.5,13.5],[B(.1,4.2,2.4),c,s*12.5,14.2,1.3])}P.push([B(25,1,.9),'#5b3a2a',0,10.6],[B(25.4,.25,1.1),'#2b1f1a',0,11.2],[B(8,2.4,.3),'#2b1f1a',0,8.8],[B(7.5,1.9,.36),c,0,8.8],[C(.06,.06,1,4),'#2b1f1a',-3,10],[C(.06,.06,1,4),'#2b1f1a',3,10]);for(let k=-2;k<3;k++)P.push([new T.ConeGeometry(.2,1.4,5),'#b9a48c',k*4.6,11.8]);return build(P)}),q.x,q.z,q.h);
    landmark(shapeOf('passLamp',()=>build([-1,1].flatMap(s=>[[new T.IcosahedronGeometry(.55,1),'#ffb04a',s*12.5,11.6]]),0)),q.x,q.z,q.h,0,GLOW);for(const s of[-1,1])circle(...local(q.x,q.z,q.h,s*12.5,0),1.8,12)}
  // the four road arms: an arch, a jump, a barricade or a bit of old roadblock on each
  for(let a=0;a<4;a++){const v=a>1?1:0,k=v?i:j,c=v?Z:X,sg=a%2?1:-1,q=r(),t0=95+r()*42,o=r(),f=r()<.5;if(!(v?V:H))continue;const[x,z,h]=roadAt(v,k,c+sg*t0,0);if(home(x,z,175)||inPlace(x,z,1.15)||edgeAt(x,z)<CLIFF+30)continue;
    if(q<.09){if(!free(x,z,24))continue;const n=r()*3|0;const AL=landAt(x,z),[c1,c2,c3]=[['#7a4529','#69381f','#63351f'],['#d2c8b8','#b9ae9c','#aaa08f'],['#a2472a','#7d2f1c','#742a18'],['#3a3132','#2a2425','#241f20'],['#64604a','#4f4d37','#47452f']][AL];landmark(shapeOf('arch'+n+AL,()=>{const w=seeded(n*77+5),P=[],W=15,HH=15+w()*5;for(let j=0;j<=11;j++){const f=j/11*Math.PI,g=new T.IcosahedronGeometry(1,1);g.scale(4.6+w()*1.6-Math.sin(f)*1.2,4.4+w()*1.4-Math.sin(f)*1.2,4+w()*2);P.push([g,j%2?c1:c2,Math.cos(f)*W,Math.sin(f)*HH-1,(w()-.5)*2,w()*3,w()*3,0])}for(const s of[-1,1]){const g=new T.IcosahedronGeometry(1,1);g.scale(6,7,6);P.push([g,c3,s*(W+.8),0,0])}return build(P,.12)}),x,z,h).name='arch';for(const s of[-1,1])circle(...local(x,z,h,s*15.8,0),5.4,16)}
    else if(q<.42){const w=roadAt(v,k,c+sg*t0,f?3:-3);jump(w[0],w[1],w[2]+(f?Math.PI:0))}
    else if(q<.5+.1*wd){if(!clear(x,z,7))continue;for(const e of[-4.5,0,4.5]){const w=roadAt(v,k,c+sg*t0,e);put('fence',w[0],w[1],w[2],1,{smash:'fence',r:1.9})}for(const e of[-7.6,7.6]){const w=roadAt(v,k,c+sg*t0+.5,e);put('tyres',w[0],w[1],r()*3,1.1,{smash:'tyres',r:.7})}}
    else if(q<.58+.2*wd){if(clear(x,z,5)){for(let e=0;e<2;e++){const w=roadAt(v,k,c+sg*t0,-4+e*3.3);put('barrier',w[0],w[1],w[2],1,{smash:'barrier',r:1.5})}for(let e=0;e<4;e++){const w=roadAt(v,k,c+sg*(t0-7+e*3.4),1.4+e*1.5);if(clear(w[0],w[1],.5))put('cone',w[0],w[1],0,1,{smash:'cone',r:.4})}}}
    else if(q<.62+.32*wd){const w=roadAt(v,k,c+sg*t0,o<.5?-5:5);if(clear(w[0],w[1],4))put(o<.5?'wreckA':'wreckB',w[0],w[1],w[2]+.5,1,{smash:'wreck',r:1.8})}
  }
  yield;
  // jumps off the dry river's banks
  {const z=Z-120+r()*240,s=r()<.5?-1:1,rx=riverX(z),x=rx+Math.round((X-rx)/RIVER)*RIVER+s*27;if(r()<.85&&inside(x,z,16)&&roadDist(x,z)>30&&mesa(x,z)<.1&&slope(x,z)<.3)jump(x,z,Math.atan2(-s,0))}
  // jumps out in the open desert, one in three of them big
  for(let n=0;n<5;n++){const x=X+(r()-.5)*(S-70),z=Z+(r()-.5)*(S-70),ry=r()*6.283,s=r()<.34?1.4:1,e=local(x,z,ry,0,45);if(roadDist(x,z)>24&&roadDist(...e)>12&&mesa(x,z)<.1&&slope(x,z,8)<.16&&clear(x,z,10))jump(x,z,ry,s)}
  yield;
  // the old power line
  if(((j%7)+7)%7===3){const at=n=>{const x=Math.floor(n/2)*S+(n&1?110:-110),z=Z+128+10*Math.sin(n*2.3);return roadDist(x,z)<13||inPlace(x,z,1.05)||home(x,z,130)||slope(x,z)>.6?null:[x,z,Math.PI/2]};
    for(let n=i*2;n<i*2+2;n++){const a=at(n),b=at(n+1);if(!a||!free(a[0],a[1],5))continue;const[x,z,ry]=a;put('pylon',x,z,ry,1,{dy:-.4});for(const e of[-1,1])for(const f of[-1,1])circle(...local(x,z,ry,e*3.2,f*3.2),.5,20);
      if(b){const dx=b[0]-x,dz=b[1]-z,l=Math.hypot(dx,dz),y=terrain(x,z)-.4,it=put('span',x,z,0);it.m.set(dz/l,0,dx,x,0,1,terrain(b[0],b[1])-.4-y,y,-dx/l,0,dz,z,0,0,0,1)}}}
  // poles, signs and billboards
  for(let v=0;v<2;v++)if(v?V:H)for(let n=-3;n<=3;n++){const c=v?Z:X,t1=c+n*46+4,k=v?i:j,q=r(),lean=(r()-.5)*.14;if(Math.abs(n*46+4)<85||edgeAt(...roadAt(v,k,t1,0))<CLIFF&&k%HWY)continue;
    if(v){const[x,z,a]=roadAt(1,k,t1,11);if(!home(x,z,100)&&clear(x,z,1)&&roadDist(x,z)>8&&slope(x,z)<.5)put('pole',x,z,a,1,{smash:'pole',r:.5,rz:lean})}
    if(q<.12){const[x,z,a]=roadAt(v,k,t1+20,-9.5);if(clear(x,z,1.5)&&inside(x,z,3))put('sign',x,z,a+Math.PI,1,{smash:'sign',r:.6})}
    else if(q<.17){const[x,z,a]=roadAt(v,k,t1,-17);if(clear(x,z,7)&&!inPlace(x,z,1.05)&&slope(x,z)<.35&&inside(x,z,9)){put('board',x,z,a+Math.PI+.35);for(const s of[-3,3])circle(...local(x,z,a+Math.PI+.35,s,0),.4,8)}}}
  yield;
  const g=regionAt(X,Z);
  for(let a=0;a<4;a++){const x=X+(a%2?1:-1)*(70+r()*92),z=Z+(a>1?1:-1)*(70+r()*92),q=r(),n=r()*SCENES.length|0;if(q<.72*(1-.4*g[0])&&!home(x,z,150)&&!inPlace(x,z,1.12)&&roadDist(x,z)>24&&slope(x,z,8)<.2&&clear(x,z,12)&&inside(x,z,15))SCENES[n](x,z,r)}
  yield;
  // open country, cell by cell
  const thin=1-.75*g[0]-.25*g[3],burnt=Math.max(g[1],g[3]),own=g[0]>.5?'S':g[1]>.5?'C':g[2]>.5?'R':g[3]>.5?'D':'',land=landAt(X,Z);
  // one or two great landmarks of the land's own, and what can be gathered here
  if(own)for(let a=0;a<7;a++){const x=X+(r()-.5)*(S-50),z=Z+(r()-.5)*(S-50),s=.8+r()*(own==='R'?1.1:1.3),t=r()*6;if(a>1&&r()<.4)continue;if(roadDist(x,z)<15+5*s||home(x,z,200)||inPlace(x,z,1.1)||slope(x,z,6)>.35||!clear(x,z,5*s))continue;put('round'+own,x,z,t,s,{dy:-.5*s});circle(x,z,(own==='R'?3:own==='C'?4.2:3.4)*s,9*s)}
  if(Math.hypot(X,Z)>420)for(let a=0;a<3;a++){const v=r()<.5,o=(r()<.5?-1:1)*(13+r()*34),[x,z]=roadAt(v,v?i:j,(v?Z:X)+(r()-.5)*(S-40),o);if(inside(x,z,3)&&slope(x,z)<.35&&clear(x,z,2)&&!inPlace(x,z,.5))put('ore'+land,x,z,r()*6,1.25,{smash:'ore',r:1.5})}
  for(let a=0;a<64;a++){if(a%12===11)yield;
    const x=X-S/2+((a&7)+r())*48,z=Z-S/2+((a>>3)+r())*48,k=r(),sd=r(),n=1+(r()*3|0),b0=r()*6.28,ry=r()*6,q1=r(),q2=r(),rd=roadDist(x,z);if(home(x,z,112)||inPlace(x,z,1.05))continue;const high=mesa(x,z)>.3;
    if(rd>14&&k<.4*thin*(1+.4*wd)){const s=sd<.12?4+sd*40:.8+sd*2;for(let q=0;q<n;q++){const d=q?s*(1.2+q*.4):0,xx=x+Math.cos(b0+q*2)*d,zz=z+Math.sin(b0+q*2)*d,ss=q?s*.45:s;if(!inside(xx,zz,ss+3)||roadDist(xx,zz)<9.5+ss*1.1||!clear(xx,zz,ss*.9))continue;put(own?'roc'+own:q&1?'rockA':'rockB',xx,zz,ry+q,ss,{dy:-(.22+.75*Math.min(1,slope(xx,zz)))*ss});if(ss>.75)circle(xx,zz,ss*.98,ss)}}
    else if(rd>12&&k<.68*thin+burnt*.3)for(let q=0;q<3+burnt*3;q++){const xx=x+(r()-.5)*26,zz=z+(r()-.5)*26,sc=.8+r()*.7;if(!inside(xx,zz,2)||roadDist(xx,zz)<10)continue;const sl=slope(xx,zz);if(sl<.6&&clear(xx,zz,1.2)){const c=!high&&k<.6&&burnt<.3&&g[0]<.5;put(c?'cactus':'tree',xx,zz,r()*6,sc,{smash:c?'cactus':'tree',r:.5,dy:-.25-sl*.4})}}
    if(q1<.7*thin)for(let q=0;q<3;q++){const xx=x+(r()-.5)*44,zz=z+(r()-.5)*44;if(inside(xx,zz,1)&&roadDist(xx,zz)>8.5&&clear(xx,zz,.6))put('bush',xx,zz,r()*6,.7+r()*.9)}
    if(rd<26&&rd>6&&q2<.3&&inside(x,z,3)&&slope(x,z)<.4&&clear(x,z,2.6))put(q2<.15?'wreckA':'wreckB',x,z,ry,1,{smash:'wreck',r:1.8});else if(q2>.75&&(rd<32||q2>.93)&&inside(x+6,z+4,8))cluster(x+6,z+4,r);
  }
  settle(cur);
}
function rampAt(x,z){const l=rampGrid.get(hk(x,z));if(!l)return null;for(const o of l){const dx=x-o.x,dz=z-o.z,lx=dx*o.co-dz*o.si,lz=dx*o.si+dz*o.co;if(Math.abs(lx)<o.w&&lz>-7*o.s&&lz<5*o.s)return{h:o.y-o.s+(lz+7*o.s)*3.5/12,o}}return null}

// ---- props: one draw call per kind, refilled with whatever is near and in view ----
// metres at which each kind stops mattering on screen
const REACH={rockS:260,roundS:850,roundR:850,roundC:850,roundD:850,ore0:230,ore1:230,ore2:230,ore3:230,ore4:230,cactus:420,tyres:240,fence:420,bush:170,barrel:260,crate:240,cone:150,barrier:360,sign:360,wreckA:420,wreckB:420,tree:460,pole:460,jVan:520,jVanB:520,jBus:560,jSlab:520,jBoard:520,jWing:520,jLedge:520,jDune:520,skull:300,wall:620,gate:620,tower:760,heap:420,pipe:420,tent:380,stack:600,caravan:600,bus:600,trailer:600,box:750,boxB:750,hut:750,rails:260,board:800,span:700,pylon:900};
const kinds={};
function kindOf(type){if(kinds[type])return kinds[type];const k=kinds[type]={n:0,near:0,cap:0,m:null};grow(k,type,32);return k}
function grow(k,type,cap){const old=k.m,m=new T.InstancedMesh(G3[type],MAT,cap);if(old){m.instanceMatrix.array.set(old.instanceMatrix.array);scene.remove(old);old.dispose()}
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.castShadow=type!=='bush'&&type!=='span'&&type!=='rails';m.receiveShadow=true;m.matrixAutoUpdate=false;m.frustumCulled=false;m.onBeforeShadow=()=>{m.count=k.near};m.onAfterShadow=()=>{m.count=k.n};scene.add(m);k.m=m;k.cap=cap}
const lastFill={x:1e9,z:0,dx:0,dz:0,t:0};let dirty=true;
let sightCap=1e9;// nothing past this is drawn: blown sand hides it anyway
function fill(cam,scale,force){
  cam.getWorldDirection(_v);const x=cam.position.x,z=cam.position.z,l=Math.hypot(_v.x,_v.z)||1,dx=_v.x/l,dz=_v.z/l,F=lastFill;
  if(!force&&!dirty&&++F.t<9&&Math.hypot(x-F.x,z-F.z)<9&&dx*F.dx+dz*F.dz>.985)return;
  F.x=x;F.z=z;F.dx=dx;F.dz=dz;F.t=0;dirty=false;for(const t in kinds)kinds[t].n=0;
  // first what can cast a shadow into view, then everything else ahead
  for(let pass=0;pass<2;pass++){
    for(const t of tiles.values()){const tx=t.i*S-x,tz=t.j*S-z,far=Math.max(0,Math.hypot(tx,tz)-272);if(!pass&&far>125)continue;
      if(pass&&far>90&&tx*dx+tz*dz<-272)continue;
      for(const type in t.by){const L=t.by[type],k=kinds[type]||kindOf(type);if(far>L[0].far*scale&&!(type[1]==='o'))continue;
        for(let i=0;i<L.length;i++){const o=L[i];if(!o.alive)continue;const ox=o.x-x,oz=o.z-z,d2=ox*ox+oz*oz;if(d2<15625?pass:!pass)continue;
          if(pass){const r=Math.min(o.far*scale,sightCap);if(d2>r*r)continue;const al=ox*dx+oz*dz;if(al<0||al*al<d2*.075)continue}
          if(k.n>=k.cap)grow(k,type,k.cap*2);const a=k.m.instanceMatrix.array,e=o.m.elements,p=k.n++*16;for(let q=0;q<16;q++)a[p+q]=e[q]}}}
    if(!pass)for(const t in kinds)kinds[t].near=kinds[t].n}
  for(const t in kinds){const k=kinds[t],b=k.m.instanceMatrix;k.m.count=k.n;k.m.visible=k.n>0;if(k.n){b.clearUpdateRanges();b.addUpdateRange(0,k.n*16);b.needsUpdate=true}}
  for(const m of special){const d=Math.hypot(m.position.x-x,m.position.z-z);m.visible=d<1050&&d<sightCap+60;m.castShadow=m.material===MAT&&d<190}
}
function breakItem(it){it.alive=false;broken.add(it.key);dirty=true}
function restoreItems(){broken.clear();for(const t of tiles.values())for(const k in t.by)for(const o of t.by[k])o.alive=!o.dud;dirty=true}

// ---- ground: chunks of 32x32 cells. One set of points, three levels of detail, skirts to hide the seams ----
const LOD=[1,2,4].map(s=>{const W=CS+1,ix=[];for(let j=0;j<CS;j+=s)for(let i=0;i<CS;i+=s){const a=j*W+i,b=a+s,c=a+W*s,d=c+s;ix.push(a,c,b,b,c,d)}
  const G=W*W,edge=[i=>i,i=>CS*W+i,i=>i*W,i=>i*W+CS];edge.forEach((f,e)=>{for(let i=0;i<CS;i+=s){const a=f(i),b=f(i+s),c=G+e*W+i,d=c+s;e===0||e===3?ix.push(a,b,c,b,d,c):ix.push(a,c,b,b,c,d)}});return new T.BufferAttribute(new Uint16Array(ix),1)});
const chunks_=new Map(),spare=[];let VIEW=1150;
function groundMesh(ci,cj){
  const W=CS+1,H=heights(ci,cj);let m=spare.pop();if(!m){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array((W*W+4*W)*3),3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array((W*W+4*W)*3),3,true));g.setIndex(LOD[0]);g.boundingSphere=new T.Sphere();m=new T.Mesh(g,GROUND);m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m)}
  const P=m.geometry.attributes.position,N=m.geometry.attributes.normal,p=P.array,n=N.array,x0=ci*CH-HALF,z0=cj*CH-HALF,gx=ci*CS,gz=cj*CS;let o=0,lo=1e9,hi=-1e9;
  for(let j=0;j<W;j++)for(let i=0;i<W;i++){const h=H[j*W+i],l=i?H[j*W+i-1]:gridH(gx-1,gz+j),r=i<CS?H[j*W+i+1]:gridH(gx+CS+1,gz+j),u=j?H[(j-1)*W+i]:gridH(gx+i,gz-1),d=j<CS?H[(j+1)*W+i]:gridH(gx+i,gz+CS+1),a=l-r,b=u-d,q=127/Math.sqrt(a*a+b*b+4*CELL*CELL);
    p[o]=i*CELL;p[o+1]=h;p[o+2]=j*CELL;n[o]=a*q;n[o+1]=2*CELL*q;n[o+2]=b*q;o+=3;if(h<lo)lo=h;if(h>hi)hi=h}
  for(const f of[i=>i,i=>CS*W+i,i=>i*W,i=>i*W+CS])for(let i=0;i<W;i++){const s=f(i)*3;p[o]=p[s];p[o+1]=p[s+1]-5;p[o+2]=p[s+2];n[o]=n[s];n[o+1]=n[s+1];n[o+2]=n[s+2];o+=3}
  m.position.set(x0,0,z0);m.updateMatrix();m.matrixWorldNeedsUpdate=true;P.needsUpdate=N.needsUpdate=true;m.geometry.boundingSphere.center.set(CH/2,(lo+hi)/2,CH/2);m.geometry.boundingSphere.radius=Math.hypot(CH*.708,(hi-lo)/2+5);m.visible=true;m.cx=x0+CH/2;m.cz=z0+CH/2;return m;
}
// ---- the stream: a to-do list of land and props, nearest first, worked on for a couple of milliseconds each frame ----
const tiles=new Map(),tk=(i,j)=>i*4096+j;let todo=[],job=null,streamKey='';
const newTile=(i,j)=>({i,j,by:{},keys:[],objs:[],ramps:[],done:false});
function runTile(t,until){cur=t;t.gen=t.gen||makeTile(t);let d;do d=t.gen.next().done;while(!d&&performance.now()<until);if(d){t.done=true;t.gen=null;dirty=true}cur=null;return d}
function dropTile(t){for(let i=0;i<t.keys.length;i+=2){const m=t.keys[i],k=t.keys[i+1],l=m.get(k);if(!l)continue;const q=l.filter(o=>o.t!==t);q.length?m.set(k,q):m.delete(k)}for(const o of t.objs){scene.remove(o);const i=special.indexOf(o);if(i>=0)special.splice(i,1)}tiles.delete(tk(t.i,t.j));dirty=true}
function needTile(x,z){const i=Math.round(x/S),j=Math.round(z/S),k=tk(i,j);let t=tiles.get(k);if(!t){t=newTile(i,j);tiles.set(k,t)}if(!t.done)runTile(t,1e15);return t}
function stream(x,z,all){
  const ci=Math.floor((x+HALF)/CH),cj=Math.floor((z+HALF)/CH),key=ci+','+cj+','+VIEW;
  if(key!==streamKey){streamKey=key;todo=[];const R_=Math.ceil(VIEW/CH)+1,M=Math.ceil(HALF/S);
    for(let j=Math.max(0,cj-R_);j<=Math.min(CN-1,cj+R_);j++)for(let i=Math.max(0,ci-R_);i<=Math.min(CN-1,ci+R_);i++){const d=Math.hypot((i+.5)*CH-HALF-x,(j+.5)*CH-HALF-z);if(d<VIEW&&!chunks_.has(j*CN+i))todo.push({d:d-120,c:j*CN+i,i,j})}
    const ti=Math.round(x/S),tj=Math.round(z/S);for(let i=ti-3;i<=ti+3;i++)for(let j=tj-3;j<=tj+3;j++){if(Math.abs(i)>RN+1||Math.abs(j)>RN+1)continue;const d=Math.hypot(Math.max(0,Math.abs(i*S-x)-S/2),Math.max(0,Math.abs(j*S-z)-S/2)),t=tiles.get(tk(i,j));if(d<900&&!(t&&t.done))todo.push({d,i,j})}
    todo.sort((a,b)=>b.d-a.d);
    for(const[k,m]of chunks_)if(Math.hypot(m.cx-x,m.cz-z)>VIEW+CH*1.5){m.visible=false;spare.push(m);chunks_.delete(k)}
    for(const t of[...tiles.values()])if(Math.max(Math.abs(t.i-ti),Math.abs(t.j-tj))>4)dropTile(t);
    for(const m of chunks_.values())lodOf(m,x,z)}
  const end=all?1e15:performance.now()+2.2;
  while(todo.length&&performance.now()<end){const q=todo[todo.length-1];
    if(q.c!==undefined){if(!chunks_.has(q.c)){const m=groundMesh(q.i,q.j);chunks_.set(q.c,m);lodOf(m,x,z)}todo.pop()}
    else{const k=tk(q.i,q.j);let t=tiles.get(k);if(!t){t=newTile(q.i,q.j);tiles.set(k,t)}if(t.done||runTile(t,end))todo.pop()}}
}
function lodOf(m,x,z){const d=Math.hypot(m.cx-x,m.cz-z),l=d<330?0:d<640?1:2;if(m.lod!==l){m.lod=l;m.geometry.setIndex(LOD[l])}}

// ---- sky, light, moods ----
const SKYU={uTop:{value:new T.Color()},uMid:{value:new T.Color()},uDisc:{value:new T.Color()},uStars:{value:0},uStorm:{value:0}};
const sky=new T.Mesh(new T.SphereGeometry(1000,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{...U,...SKYU},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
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
vec2 az=normalize(v.xz+1e-5);float m=.035+.05*n(az*4.+20.)+.022*n(az*13.+50.);if(v.y<m)c=mix(uTop*.55+hz*.18,hz,.55);
c=mix(c,hz,uStorm*(uStorm>.93?uStorm:.93));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);
const sun=new T.DirectionalLight(0xffffff,2),hemi=new T.HemisphereLight(0xffffff,0x553322,1);
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-75,right:75,top:75,bottom:-75,near:10,far:420});sun.shadow.bias=-.0015;sun.shadow.normalBias=.25;
scene.add(sun,sun.target,hemi);
const MOODS=[
  {name:'Ember dusk',sun:[.45,.27,.85],top:'#24182c',mid:'#a3452c',a:'#94492d',b:'#ff9a4a',disc:'#ffb35c',light:'#ffb27a',li:3.2,sky:'#a87a86',ground:'#5c3524',hi:1.5,dens:.0019,stars:.25,lamp:0},
  {name:'Ochre noon',sun:[-.5,.62,.45],top:'#5d7f8c',mid:'#c9a878',a:'#c49a68',b:'#f0cd94',disc:'#fff0cc',light:'#fff0d2',li:3.1,sky:'#c7cfcc',ground:'#8a5c3a',hi:1.6,dens:.0018,stars:0,lamp:0},
  {name:'Blood dawn',sun:[.8,.13,.35],top:'#2b1622',mid:'#86433b',a:'#6f3f38',b:'#ff7a4a',disc:'#ff7a48',light:'#ff8a62',li:3.2,sky:'#a4687a',ground:'#4c2620',hi:1.5,dens:.0023,stars:.3,lamp:.4},
  {name:'Cold moon',sun:[-.35,.4,.75],top:'#0a1220',mid:'#1d2f45',a:'#1c2b3b',b:'#4b6a82',disc:'#cfe4f2',light:'#9dc0dc',li:1.5,sky:'#5d7c9c',ground:'#2a2530',hi:1.25,dens:.0024,stars:1,lamp:1},
];
let mood=MOODS[0];
// each land tints the air, keeping the brightness of the hour. TINT.w is eased by whoever drives through
const TINT={c:['#000','#e2dccb','#c25a34','#54403c','#8c9654'].map(c=>new T.Color(c)),w:[0,0,0,0,0],k:[0,.5,.45,.6,.6],thick:[0,.15,.1,.7,.9],t:new T.Color()},lum_=c=>c.r*.3+c.g*.59+c.b*.11;
function tint(){for(let i=1;i<5;i++){const w=TINT.w[i];if(w<.01)continue;for(const[u,f]of[[U.uFogA,1],[U.uFogB,.75],[SKYU.uMid,.7],[SKYU.uTop,.35]]){const t=TINT.t.copy(TINT.c[i]);t.multiplyScalar(lum_(u.value)/lum_(t));u.value.lerp(t,TINT.k[i]*w*f)}U.uDens.value*=1+TINT.thick[i]*w}}
// blown sand, for each hour of the day
const SAND={'Ember dusk':'#a5683c','Ochre noon':'#d0a468','Blood dawn':'#8d5440','Cold moon':'#2c2d30'};
const SANDSEE=.0096;// hides 97% at 240 m
function setMood(m,storm=0,rain=0,sand=0){
  mood=m;U.uSun.value.set(...m.sun).normalize();
  const dust=_c.set(m.lamp>.8?'#1a1b20':'#5a3320');U.uFogA.value.set(m.a).lerp(dust,storm*.8);U.uFogB.value.set(m.b).lerp(dust,storm*.85);U.uDens.value=m.dens*(1+storm*5.5+rain*.75);if(rain){const w=_c.set(m.lamp>.8?'#1b2530':'#5d5f63');U.uFogA.value.lerp(w,rain*.72);U.uFogB.value.lerp(w,rain*.6)}
  if(sand){const w=_c.set(SAND[m.name]||'#b08050');U.uFogA.value.lerp(w,sand*.85);U.uFogB.value.lerp(w.multiplyScalar(1.18),sand*.8)}
  SKYU.uTop.value.set(m.top);SKYU.uMid.value.set(m.mid);SKYU.uDisc.value.set(m.disc);SKYU.uStars.value=m.stars;SKYU.uStorm.value=Math.max(storm,rain*.5);if(rain){_c.set(m.lamp>.8?'#0e151d':'#3a3b42');SKYU.uTop.value.lerp(_c,rain*.6);SKYU.uMid.value.lerp(_c,rain*.6);SKYU.uDisc.value.multiplyScalar(1-rain*.75)}
  if(sand){_c.copy(U.uFogA.value);SKYU.uMid.value.lerp(_c,sand*.85);SKYU.uTop.value.lerp(_c,sand*.7);SKYU.uDisc.value.multiplyScalar(1-sand*.6);SKYU.uStars.value*=1-sand;SKYU.uStorm.value=Math.max(SKYU.uStorm.value,sand)}
  sun.color.set(m.light);sun.intensity=m.li*(1-storm*.7)*(1-rain*.45);hemi.color.set(m.sky);hemi.groundColor.set(m.ground);hemi.intensity=m.hi*1.55*(1-storm*.25);if(rain){_c.set(m.lamp>.8?'#8fa6b8':'#c9c6c2');sun.color.lerp(_c,rain*.6);hemi.color.lerp(_c,rain*.5);hemi.intensity*=1+rain*.25}
  if(sand){sun.intensity*=1-sand*.45;hemi.color.lerp(U.uFogB.value,sand*.4)}
  tint();
  if(sand&&U.uDens.value<SANDSEE)U.uDens.value=Math.exp(lerp(Math.log(U.uDens.value),Math.log(SANDSEE),sand));
}
