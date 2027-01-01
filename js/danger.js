// How dangerous the land is, and how well it pays. Easy around Haven, worse and richer the farther out you go.
const ZONES=[{d:0,n:'Home ground'},{d:1900,n:'Raider country'},{d:5000,n:'The Badlands'},{d:9500,n:'The Deadlands'}];
const fromHome=(x,z)=>Math.hypot(x-HAVEN.x,z-HAVEN.z);
// 1 at home, about 9 at the edge of the map, plus a touch as the days go by; where you are matters far more than when
const danger=(x,z)=>1+8*Math.pow(clamp((fromHome(x,z)-1200)/10300,0,1),.95)+Math.min(.8,(save.day-1)*.08);
const zoneAt=(x,z)=>{const d=fromHome(x,z);let i=ZONES.length-1;while(i&&d<ZONES[i].d)i--;return i};
// how much richer everything is at the current danger
const loot=()=>1+.12*(G.L-1);
const ZONE_SAY=['','Raider country. Tougher cars, better scrap.','The Badlands. Bigger packs, richer pickings.','The Deadlands. Worst raiders, best scrap.'];
// what the car you drive is built for, on the same scale. The first car belongs at home and in Raider country
const reach=()=>typeof Rides!=='undefined'&&Rides.reach?Rides.reach():5.5;
// beyond that, everything that hits it does more and more harm
const strain=()=>{const o=G.lesson?0:G.L-reach();return o>0?1+.8*Math.pow(o,1.2):1};
// every rules step: keep G.L up to date, and say so the first time ever a new zone is entered
function stepZone(){
  G.L=danger(p.x,p.z);if(G.lesson||p.dead)return;
  if(!run.far&&G.L>reach()){run.far=1;say('This car will not last out here. Turn back.',WARN,true)}
  const z=zoneAt(p.x,p.z);if(z<=(save.zone||0))return;
  save.zone=z;store();say(ZONE_SAY[z],z>1?WARN:AMBER);
}
