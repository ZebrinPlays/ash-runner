// What you carry instead of repair shops: repair kits and spare tyres. Packed in town, seen on the car, used by stopping for a moment anywhere.
const Kit=(()=>{
  const el=id=>document.getElementById(id),T_=['fix','spare'],NAME={fix:'Repair kit',spare:'Spare tyre'},SIDE=['Front left','Front right','Rear left','Rear right'];
  // how many [kits, spares] each vehicle has room for. The supply rack (a blueprint) adds two kits and one spare
  const ROOM={runner:[2,1],buggy:[2,1],muscle:[2,1],moth:[3,1],goat:[3,2],phoenix:[3,2],truck:[4,2],van:[4,2],hauler:[5,2]};
  const roomOf=(id,t)=>{const r=ROOM[id]||ROOM.runner,x=Craft.has('rack');return t==='fix'?r[0]+(x?2:0):Craft.has('flat')?0:Math.min(2,r[1]+(x?1:0))},room=t=>roomOf(Rides.current().id,t);
  // ---- the save: fix and spare are on the car, home is what did not fit and waits in the garage ----
  const num=v=>Math.max(0,Math.min(99,Math.floor(+v)||0));let ok=null;
  function K(){let k=save.kit;if(k&&k===ok)return k;if(!k||typeof k!=='object')k=save.kit={fix:room('fix'),spare:room('spare')};// saves from the days of repair shops start fully packed
    const h=k.home||{};k.fix=num(k.fix);k.spare=num(k.spare);k.home={fix:num(h.fix),spare:num(h.spare)};return ok=k}
  function stow(){const k=K();for(const t of T_){const all=k[t]+k.home[t];k[t]=Math.min(all,room(t));k.home[t]=all-k[t]}}
  const count=()=>{const k=K();return{fix:k.fix,spare:k.spare,maxFix:room('fix'),maxSpare:room('spare')}},full=()=>T_.every(t=>K()[t]>=room(t));
  // ---- buying, in town and at outposts. Prices creep up with the days, like everything else ----
  const price=t=>Math.round((t==='fix'?40:55)*(1+.06*Math.min(25,save.day-1))*(has('wrench')?.75:1)/5)*5;
  // what a purse of n scrap would pack: one of each first, then the rest
  function plan(n){const k=K(),o={fix:0,spare:0,cost:0,all:true},add=t=>{if(k[t]+o[t]>=room(t))return false;if(o.cost+price(t)>n){o.all=false;return false}o[t]++;o.cost+=price(t);return true};for(const t of T_)if(!k[t])add(t);for(const t of['spare','fix'])while(add(t));return o}
  function buy(t,purse,take_){const k=K(),o=t==='all'?plan(purse):k[t]<room(t)&&price(t)<=purse?{fix:0,spare:0,[t]:1,cost:price(t)}:null;if(!o||!o.cost)return false;take_(o.cost);for(const q of T_)k[q]+=o[q];store();return true}
  const fromBank=n=>{save.bank-=n};
  // nobody is ever stuck without: new players and anyone who is broke gets one of each
  function gift(){const k=K();for(const t of T_)if(!k[t]&&room(t)&&(newbie()||save.bank<price(t)))k[t]=1}
  // ---- little pictures ----
  const CASE='<svg viewBox="0 0 40 34" aria-hidden="true"><path d="M14 8V4h12v4" fill="none" stroke="#2b1a17" stroke-width="3"/><rect x="3" y="8" width="34" height="23" rx="4" fill="#f4ecd8" stroke="#2b1a17" stroke-width="2.5"/><path d="M17 12h6v5h5v6h-5v5h-6v-5h-5v-6h5z" fill="#c2452d"/></svg>',
    WHEEL='<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="#2b2320" stroke="#2b1a17" stroke-width="2"/><circle cx="20" cy="20" r="14.500" fill="none" stroke="#5d504a" stroke-width="2.500" stroke-dasharray="4 3"/><circle cx="20" cy="20" r="9" fill="#cfc6b2" stroke="#2b1a17" stroke-width="2"/><circle cx="20" cy="20" r="3" fill="#2b1a17"/></svg>',
    CAR='<svg viewBox="0 0 44 60" aria-hidden="true"><path d="M13 12q1-9 9-9t9 9l1 36q0 8-10 8t-10-8z"/><path class="g" d="M15 24q7-4 14 0l-2 6H17zM17 44h10l2 5H15z"/>'+[[2,10],[34,10],[2,38],[34,38]].map(([x,y])=>`<rect class="w" x="${x}" y="${y}" width="8" height="14" rx="3"/>`).join('')+'</svg>',ICON={fix:CASE,spare:WHEEL};
  const pips=(t,n,m)=>{let s='';for(let i=0;i<m;i++)s+=`<i class="${i<n?'on':''}">${ICON[t]}</i>`;return`<span class="slots">${s}</span>`};
  // ---- packing: rows for the garage page and for the card that comes up before you leave ----
  function rows(purse){const k=K(),D={fix:'Mends half the car, anywhere',spare:'Swap it for a burst tyre'};return T_.map(t=>{const m=room(t),n=k[t],c=price(t),f=n>=m,note=t==='spare'&&!m?'Solid tyres never burst. No spare needed':D[t];return`<button class="up sup" data-kit="${t}" ${f?'disabled':''} ${!f&&c>purse?'data-poor':''}><span class="n">${NAME[t]}<span class="d">${note}</span></span>${pips(t,n,m)}<span class="c">${f?m?'Full':'None':c}</span></button>`}).join('')}
  const packText=purse=>{const o=plan(purse);return o.cost?(o.all?'Pack full, ':'Pack what you can, ')+o.cost:''};
  function html(){stow();const t=packText(save.bank),k=K().home,n=k.fix+k.spare;return rows(save.bank)+(t?`<button class="up" data-kit="all"><span class="n">${t.split(',')[0]}<span class="d">Everything in one tap</span></span><span class="c">${plan(save.bank).cost}</span></button>`:'')+`<p class="cap">Out there, stop and stay still to repair. Missiles are loaded for free here, and caches hold more.${n?' '+n+' more that did not fit '+(n===1?'waits':'wait')+' in the garage.':''}</p>`}
  let after=null;
  function packDraw(say_){const t=packText(save.bank);el('packBank').textContent=save.bank;el('packRows').innerHTML=rows(save.bank);el('packAll').hidden=!t;el('packAll').textContent=t;el('packGo').className=t?'main alt':'main';el('packBack').hidden=G.mode!=='garage';if(say_){const q=document.querySelector('#packRows [data-kit="'+say_+'"]');if(q)q.classList.add('yes')}Promise.resolve().then(tighten)}
  // every way out of town goes through here. fn drives off. New players are packed for free and never see the card
  function go(fn){stow();gift();store();if(newbie()||!plan(save.bank).cost)return fn();after=fn;if(G.mode==='garage')Town.look('garage');packDraw();show('pack')}
  const nope=b=>{Sound.play.deny();b.classList.remove('no');void b.offsetWidth;b.classList.add('no')};
  function tapRow(b){const t=b.dataset.kit;if(!buy(t,save.bank,fromBank)){nope(b);return false}Sound.play.buy();return true}
  // ---- outposts: free work and missiles, supplies at the town price ----
  const worn=()=>p.hull<p.maxHull-.5||p.rockets<p.maxRockets||p.tire.some(t=>t<.995);
  function post(){const c=plan(cash()).cost,w=worn(),b=el('postFix');b.disabled=!c&&!w;b.innerHTML='<span class="n">Repair and resupply<span class="d">'+(c||w?'Repairs and missiles are free here'+(c?'. Kits and spares cost scrap':''):'Nothing to fix. You are fully packed')+'</span></span>'+(c?'<span class="c">'+c+'</span>':'')}
  function service(){p.hull=p.maxHull;p.rockets=p.maxRockets;for(let i=0;i<4;i++)p.tire[i]=1;calm();buy('all',cash(),pay);Sound.play.repair();post();el('postTill').textContent=save.bank}
  // ---- what shows on the car. Places are on the body, before bigger tyres lift it. v: on its edge at the tail, f: lying flat ----
  // [x, y, z, how it lies, size]. kits: a place for each box. A height under 1 is measured from whatever bodywork is below it
  const AT={
    runner:{one:[0,1.3,-2.42,'v',.86],two:[[-.47,1.3,-2.42,'v',.86],[.47,1.3,-2.42,'v',.86]],kits:[[-.35,1.1,-1.2],[.2,1.1,-1.2],[-.35,1.1,-1.6],[.2,1.1,-1.6],[-.35,1.36,-1.2],[.2,1.36,-1.2],[-.1,1.36,-1.6]]},
    buggy:{one:[0,1.3,-2,'t',.86],two:[[-.5,1.3,-2,'v',.86],[.5,1.3,-2,'v',.86]],kits:[[-.3,1.48,-1.02],[.3,1.48,-1.02],[-.3,1.73,-1.02],[.3,1.73,-1.02]]},
    truck:{one:[0,1.3,-2.6,'v',.9],two:[[-.5,1.3,-2.6,'v',.9],[.5,1.3,-2.6,'v',.9]],kits:[[.62,1.0,-1.35,1.57],[.62,1.0,-1.85,1.57],[.62,1.25,-1.35,1.57],[.62,1.25,-1.85,1.57],[-.62,1.0,-1.35,1.57],[-.62,1.0,-1.85,1.57]]},
    muscle:{one:[0,1.2,-2.6,'t',.8],two:[[-.45,1.2,-2.6,'t',.8],[.45,1.2,-2.6,'t',.8]],kits:[[-.26,0,-1.5],[.26,0,-1.5],[-.26,.25,-1.5],[.26,.25,-1.5]]},
    van:{one:null,two:[null,[0,1.3,-2.6,'v',.9]],kits:[[-.6,0,-2.3],[-.1,0,-2.3],[.4,0,-2.3],[-.6,.25,-2.3],[-.1,.25,-2.3],[.4,.25,-2.3]]},
    hauler:{one:[0,1.4,-3.1,'v',.9],two:[[-.5,1.4,-3.1,'v',.9],[.5,1.4,-3.1,'v',.9]],kits:[[-.23,2.2,-2.36],[.23,2.2,-2.36],[-.23,2.45,-2.36],[.23,2.45,-2.36],[0,2.7,-2.36],[-.69,2.2,-2.36],[.69,2.2,-2.36]]},
    goat:{one:[0,1.52,-2.3,'v',1.1],two:[[-.5,1.52,-2.3,'v',1],[.5,1.52,-2.3,'v',1]],kits:[[-.3,1.15,-1.72],[.3,1.15,-1.72],[0,1.4,-1.72],[-.3,1.15,-1.05],[.3,1.15,-1.05]]},
    moth:{one:[0,1.2,-2.5,'t',.8],two:[[-.45,1.2,-2.5,'t',.8],[.45,1.2,-2.5,'t',.8]],kits:[[-.25,0,-1.75],[.25,0,-1.75],[0,.25,-1.75],[-.6,0,-1.75],[.6,0,-1.75]]},
    phoenix:{one:[0,1.2,-2.8,'v',.8],two:[[-.45,1.2,-2.8,'v',.8],[.45,1.2,-2.8,'v',.8]],kits:[[0,1.62,-1.02],[0,1.62,-1.32],[0,1.62,-1.62],[0,1.87,-1.17],[0,1.87,-1.47]]}};
  const load=new T.Mesh(new T.BufferGeometry(),Car.BODY),nose=new T.Mesh(new T.BufferGeometry(),Car.BODY);load.castShadow=true;load.deco=true;load.visible=nose.visible=false;hero.add(load);hood.add(nose);
  function wheelAt(k,u,[x,y,z,lie,s=.8]){const t=u.tires,F=Car.F,w=.26+t*.032,R=Car.tyreR(t);if(lie==='f')k.go(x,y,z,0,0,Math.PI/2,s);else if(lie==='s')k.go(x,y,z,0,x<0?Math.PI:0,0,s);else k.go(x,y,z,lie==='t'?.16:0,Math.PI/2,0,s);k.go(-(.9+w/2-.08+t*.005),-R,0);Car.wheel(k,.9,0,t,0,Math.max(1,Car.grade(u)));k.out();
    k.add(Car.cyl(.05,.05,w*1.1,8),F.iron,0,0,0,0,0,Math.PI/2);k.add(Car.cyl(.1,.1,.04,6),F.paint('#c2452d',.2),w*.3,0,0,0,0,Math.PI/2);k.out()}
  function caseAt(k,x,y,z,ry=0){const F=Car.F,b=Car.box;k.go(x,y,z,0,ry);k.add(b(.42,.24,.26,.03),F.paint('#efe6d2',.25),0,.12,0);k.add(b(.43,.03,.27,.008),F.iron,0,.17,0);k.add(b(.14,.03,.04,.01),F.dark,0,.255,0);for(const s of[-1,1]){k.add(b(.15,.05,.012,.004),F.paint('#c2301c',0),0,.1,s*.132);k.add(b(.05,.15,.012,.004),F.paint('#c2301c',0),0,.1,s*.132)}k.add(b(.15,.012,.05,.004),F.paint('#c2301c',0),0,.243,.07);k.out()}
  const seen={id:'',t:-1,g:-1,s:-1,f:-1};
  function look(id=Rides.shown.id,s=Math.min(K().spare+(G.cabin?0:K().home.spare),roomOf(id,'spare')),f=Math.min(K().fix+(G.cabin?0:K().home.fix),roomOf(id,'fix'))){
    const u=save.up,t=u.tires,g=Car.grade(u);if(seen.id!==id||seen.t!==t||seen.g!==g||seen.s!==s||seen.f!==f){Object.assign(seen,{id,t,g,s,f});const A=AT[id],k=Car.Kit(1.1,9),L=id==='runner'?Car.lift(u):Rides.rise(id),sp=roomOf(id,'spare')>1||s>1?A.two:[A.one];
      k.go(0,L,0);for(let i=0;i<s&&i<sp.length;i++){if(id==='van'&&!i)continue;wheelAt(k,u,sp[i])}for(let i=0;i<f&&i<A.kits.length;i++){const[x,y,z,ry]=A.kits[i];caseAt(k,x,y>.9?y:y+Deco.top(hero.geometry,x-.14,x+.14,z-.16,z+.16)-L-.01,z,ry)}k.out();
      load.geometry.dispose();load.geometry=k.done();load.visible=s+f>0;
      // the van wears its first spare on the nose, where the driver sees it too
      const n=Car.Kit(1.1,9);if(id==='van'&&s>0){wheelAt(n,u,[0,.1,1.24,'f',.66]);const q=n.done();nose.geometry.dispose();nose.geometry=q}}
    nose.visible=seen.id==='van'&&seen.s>0&&G.cabin&&!Chase.on}
  // ---- on the road ----
  let at=0,bar=0,busy=false,asked=false,off=null,was=0,cut=0,key='',scan=0,tick=0;const loot=[];
  const flat=()=>{for(let i=0;i<4;i++)if(p.tire[i]<=0)return true;return false},worst=()=>{let b=0;for(let i=1;i<4;i++)if(p.tire[i]<p.tire[b])b=i;return b};
  const calm=()=>{run.warned=p.hull<p.maxHull*.3;run.wt=flat()?1:0};
  function begin(){at=bar=cut=scan=0;busy=asked=false;off=null;was=p.hull;loot.length=0;K();for(const t of T_){const k=K(),m=room(t);if(k[t]>m){k.home[t]+=k[t]-m;k[t]=m}}}
  // the first time each of these happens, the world stops and somebody explains
  const meet=(k,o)=>typeof Meet!=='undefined'&&Meet.card({k,icon:k,...o});
  function burst(){const k=K();off=null;if(!meet('tyre',{name:'Burst tyre',text:'You can still drive, but slower, and the car pulls to one side. Stop, stay still, and change it for a spare.',color:'#ff5a3a',verb:'Stop to fix'})&&!run.wt)say(k.spare?'Tyre burst! Stop and change it.':k.fix?'Tyre burst, and no spare. Stop and patch it.':'Tyre burst, and no spare. Take it easy.',WARN);run.wt=1}
  function low(){off=null;if(!meet('hurt',{name:'Nearly wrecked',text:'At zero you lose half your scrap. Get clear of the raiders, stop, stay still, and use a repair kit.',color:'#ff5a3a',verb:'Stop to fix'}))say(K().fix?'Nearly wrecked! Get clear, then stop to repair.':'Nearly wrecked, and no repair kits! Look for white boxes.',WARN,true)}
  const mendBy=f=>{p.hull=Math.min(p.maxHull,p.hull+p.maxHull*f);calm()},power=()=>has('medic')?.8:.55;
  const toast=s=>{run.toast={t:2.4,s}};
  // something you drove over. A box goes straight into the bodywork when you need it now, and into the car when you do not
  function take(t){const k=K(),h=p.hull/p.maxHull;
    if(t==='spare'){if(k.spare<room('spare')){k.spare++;store();toast('Spare tyre packed')}else{G.scrap+=20;toast('No room for the tyre. 20 scrap')}Sound.play.repair();return}
    if(h>=.6&&k.fix<room('fix')){k.fix++;store();toast('Repair kit packed')}else if(h<.995){mendBy(has('medic')?.45:.3);toast('Car patched up')}else{G.scrap+=15;toast('No room for the kit. 15 scrap')}Sound.play.repair()}
  // how likely a wreck leaves a kit: more when you are in trouble. Heavy ones carry a spare now and then
  const luck=()=>p.hull<p.maxHull*.5?.22:.1;
  function spoils(e){if(e.K.mass>=1.5&&Math.random()<(flat()&&!K().spare?.4:.12)&&!Craft.has('flat'))drop(e.x+rr2(3),e.z+rr2(3),'spare')}
  // abandoned garages: something useful still lies under the roof, a different thing every day
  function search(){if(typeof SHOPS==='undefined'||G.lesson)return;for(const q of SHOPS)if(Math.abs(q.x-p.x)<170&&Math.abs(q.z-p.z)<170&&!loot.includes(q.n)){const r=seeded(q.n*31+save.day*7)();const kind=r<.42?true:r<.66&&!Craft.has('flat')?'spare':r<.9?'ammo':'boost',n=pickups.filter(m=>m.on).length;drop(q.x,q.z,kind);if(pickups.filter(m=>m.on).length>n){loot.push(q.n);const m=pickups.find(m=>m.on&&m.age===0&&m.position.x===q.x);if(m)m.keep=true}}}
  // ---- the plate by the health bar: what is wrong, then the bar that fills while you stay still ----
  const css=document.createElement('style');css.textContent=`
#mend{position:absolute;z-index:3;display:flex;align-items:center;gap:calc(9px*var(--k));min-height:calc(46px*var(--k));padding:calc(3px*var(--k)) calc(15px*var(--k)) calc(3px*var(--k)) calc(8px*var(--k));transform:translate(-50%,-100%);color:#fff3d6;background:#3a1510ee;border:2.5px solid #1d1210;border-radius:12px 8px 13px 7px;text-align:left;line-height:1;pointer-events:none;white-space:nowrap;touch-action:none;overflow:hidden}
#mend svg{height:calc(40px*var(--k));width:auto;flex:none;fill:#8f8577;stroke:#1d1210;stroke-width:2}#mend .g{fill:#3b3532}#mend .w{fill:#cfc6b2}#mend .w.mid{fill:#ffb03a}#mend .w.bad{fill:#ff3a1e;animation:mblink .5s steps(2) infinite}#mend.body path:first-child{fill:#ff3a1e}
@keyframes mblink{50%{fill:#7a1a0e}}#mend b{display:block;font-weight:400;font-size:calc(20px*var(--k))}#mend span span{display:block;font-size:calc(17px*var(--k));color:#ffd08a;margin-top:2px}#mend span span:empty{display:none}
#mend.tap{pointer-events:auto;background:#2f5f5aee}#mend.tap:active{background:#4c7f7a}#mend.busy{background:#1f2c20ee}#mend u{position:absolute;left:0;top:0;bottom:0;width:100%;transform-origin:0 50%;transform:scaleX(0);background:#5f9a48;z-index:-1;border-radius:0}
.slots{flex:none;display:flex;gap:3px}.slots i,.up .slots i{width:27px;height:27px;border:0;transform:none!important;background:none!important;opacity:.2;filter:grayscale(1)}.slots i.on,.up .slots i.on{opacity:1;filter:none}.slots svg{display:block;width:100%;height:100%}
#pack .card{max-width:440px}#packRows .up,#ups .sup{min-height:50px}
#field{background:#160d0aa8;align-items:center;justify-content:center}#field .card{width:min(94%,620px);max-width:620px;display:grid;grid-template-columns:200px minmax(0,1fr);gap:0 16px;padding:10px 14px;overflow:hidden}
#fixTop{position:relative;width:200px;height:calc((100cqh - var(--pt) - var(--pb))/var(--k) - 28px);max-height:350px;min-height:250px;border:2.5px solid var(--ink);border-radius:12px 8px 14px 7px;background:#35505a;background-image:linear-gradient(#ffffff14 1px,#0000 1px),linear-gradient(90deg,#ffffff14 1px,#0000 1px);background-size:20px 20px}#fixTop canvas{position:static;display:block;width:100%;height:100%}
#fixTop button{position:absolute;min-height:0;padding:0;width:62px;height:27%;transform:translate(-50%,-50%);display:grid;place-items:center}#fixTop button i{position:absolute;border:2.5px solid #16100e;border-radius:7px;background:#7cbf55;box-shadow:inset 0 0 0 2px #ffffff30}#fixTop .mid i{background:#ffb03a}#fixTop .bad i{background:#ff3a1e;animation:tyre .55s steps(2) infinite}#fixTop .new i{animation:tnew .7s}
@keyframes tyre{50%{background:#8a1a0c}}@keyframes tnew{0%{background:#fff;transform:scale(1.7)}}#fixTop em{position:absolute;font-style:normal;font-size:15px;line-height:1;color:#fff3d6;background:#a3200e;border:1.5px solid #16100e;border-radius:6px;padding:1px 5px 2px;top:calc(50% + 30px);white-space:nowrap}
#fixSide{display:flex;flex-direction:column;gap:7px;min-width:0;justify-content:space-between}#fixHull{position:relative;height:30px;border:2.5px solid var(--ink);border-radius:9px 6px 10px 6px;background:#dcc391;overflow:hidden;flex:none}#fixHull i{position:absolute;left:0;top:0;bottom:0;background:#6f9a55;transition:width .45s}#fixHull i+i{transition:none;background:repeating-linear-gradient(115deg,#6f9a5577 0 6px,#6f9a5533 6px 12px)}#fixHull.mid i:first-child{background:#d99a2b}#fixHull.bad i:first-child{background:#c2301c}#fixHull b{position:absolute;inset:0;padding:0 9px;display:flex;justify-content:space-between;align-items:center;font-weight:400;font-size:20px;line-height:1;color:var(--ink);text-shadow:0 0 4px #f0dfb6,0 0 4px #f0dfb6}
.fixb{position:relative;display:flex;align-items:center;gap:11px;width:100%;min-height:62px;padding:5px 12px 6px 10px;text-align:left;color:#fff3d6;background:var(--teal);border:3px solid var(--ink);border-radius:14px 9px 16px 8px;box-shadow:inset 0 3px 0 #79a89c,inset 0 -4px 0 #2f5550,2px 3px 0 #2b1a1755;line-height:1}.fixb svg{width:40px;height:40px;flex:none}.fixb span{flex:1;min-width:0;font-size:24px}.fixb small{display:block;font-size:17px;line-height:1.05;margin-top:2px;color:#ffe2a8}.fixb b{flex:none;font-weight:400;font-size:30px}
.fixb:active{transform:translate(1px,2px)}.fixb.need{background:var(--red);box-shadow:inset 0 3px 0 #e5795a,inset 0 -4px 0 #8c2b1b,2px 3px 0 #2b1a1755}.fixb[data-off]{background:#cdb88a;color:#5d4a3a;box-shadow:none;border-color:#8f5636}.fixb[data-off] small{color:#5d4a3a}.fixb[data-off] svg{opacity:.45;filter:grayscale(1)}.fixb.no{animation:no .3s}#fixGo{width:100%;min-height:50px}#fixNote{font-size:19px;line-height:1.05;min-height:20px;color:#a93620}#fixNote.good{color:#3f6b2c}#field header h2{font-size:28px}
@container (max-aspect-ratio:5/4){#field .card{grid-template-columns:150px minmax(0,1fr)}#fixTop{width:150px}}@media(prefers-reduced-motion:reduce){#mend .w.bad,#fixTop .bad i{animation:none}}`;document.head.append(css);
  const wrap=document.getElementById('wrap'),add=h=>{wrap.insertAdjacentHTML('beforeend',h);return wrap.lastElementChild},chip=add('<button id="mend" hidden tabindex="-1"><u></u>'+CAR+'<span><b></b><span></span></span></button>'),fill=chip.querySelector('u'),cT=chip.querySelector('b'),cS=chip.querySelector('span span'),cW=chip.querySelectorAll('.w');
  add(`<section id="pack" class="screen panel" hidden><div class="card"><header><h2>Pack for the trip</h2><p class="scrap"><b id="packBank">0</b> scrap</p></header><p class="cap">There are no repair shops out there. What you carry is what you have.</p><div id="packRows" class="rows"></div><div class="acts"><button id="packAll" class="main"></button><button id="packGo" class="main alt">Drive out</button><button id="packBack" class="text">Back</button></div></div></section>`);
  add(`<section id="field" class="screen" hidden><div class="card"><div id="fixTop"><canvas></canvas></div><div id="fixSide"><header><h2>Field repair</h2></header><div id="fixHull"><i></i><i></i><b><span>Health</span><span id="fixPct"></span></b></div><p id="fixNote" aria-live="polite"></p><button id="fixKit" class="fixb">${CASE}<span>Use repair kit<small></small></span><b></b></button><button id="fixTyre" class="fixb">${WHEEL}<span><q></q><small></small></span><b></b></button><button id="fixGo" class="main">Drive on</button></div></div></section>`);
  const top_=el('fixTop'),cv=top_.querySelector('canvas');el('fixTyre').querySelector('q').style.quotes='none';
  // sits right above the health bar, wherever that is in either view
  function place(){const L=Cockpit.L,r=Spot.rect('hull');if(!r)return;const x=Chase.on?r.x+r.w/2:L.W/2,y=(Chase.on?r.y:Math.min(r.y,L.dashY))-9*UI.k,k=[x|0,y|0].join();if(k!==place.was){place.was=k;chip.style.left=x+'px';chip.style.top=y+'px'}}
  function say_(title,sub,cls){const k=title+sub+cls+(p.tire[0]<=0)+(p.tire[1]<=0)+(p.tire[2]<=0)+(p.tire[3]<=0)+(p.tire[worst()]<.3);if(k!==key){key=k;cT.textContent=title;cS.textContent=sub;chip.className=cls;cW.forEach((w,i)=>w.setAttribute('class','w'+(p.tire[i]<=0?' bad':p.tire[i]<.3?' mid':'')))}if(chip.hidden)chip.hidden=false;place()}
  const hide=()=>{if(!chip.hidden){chip.hidden=true;key=''}};
  const NEED=3,BUSY=/^(Stop|Stay|Hold|Get back|Fetch|Lose)/;
  function step(dt){busy=false;if(G.lesson||p.dead||G.mode!=='run'){hide();return}if((scan-=dt)<0){scan=.6;search()}
    const k=K(),f=flat(),h=p.hull/p.maxHull,thin=p.tire[worst()]<.3,hit=was-p.hull>.8;was=p.hull;if(cut>0)cut-=dt;
    const canTyre=(f||thin)&&(k.spare>0||f&&k.fix>0),canHull=h<.6&&k.fix>0,wrong=f||p.tire[worst()]<.65||h<.9;
    const still=p.speed<1.4&&p.air<=0;at=still?at+dt:0;if(off&&Math.hypot(p.x-off.x,p.z-off.z)>20)off=null;
    // a job that wants you to stand here comes first
    const job=BUSY.test(G.hint)||run.quit||inGate();
    if(!still||hit){if(bar>.25)cut=1;bar=0;asked=false;at=hit?Math.min(at,0)-.4:0}
    const go=still&&!job&&at>.8&&(asked||!off&&(canTyre||canHull));
    if(go){busy=true;bar+=dt;if((tick-=dt)<0){tick=.62;Sound.play.ping();sparks(p.x+rr2(1.6),p.y+.7,p.z+rr2(1.6),4,.5)}fill.style.transform='scaleX('+Math.min(1,bar/NEED).toFixed(3)+')';say_('Getting the tools out','Stay still','busy');if(bar>=NEED)open();return}
    fill.style.transform='scaleX(0)';
    if(cut>0)return say_('Interrupted','Get clear and try again',h<.35?'body':'');
    if(still&&!job&&at>.9&&wrong)return say_('Repair the car','Tap here','tap'+(h<.35?' body':''));
    if(f)say_('Burst tyre',k.spare||k.fix?'Stop to fix':'No spare left',h<.35?'body':'');else if(h<.35)say_('Nearly wrecked',k.fix?'Stop to fix':'No repair kits','body');else if(thin&&k.spare)say_('Tyre nearly gone','Stop to fix','');else hide()}
  const inGate=()=>G.homeward&&Math.hypot(HAVEN.x-p.x,HAVEN.z-p.z)<HAVEN.r+14;
  chip.onpointerdown=e=>{e.preventDefault();if(!chip.classList.contains('tap'))return;Sound.init();Sound.play.click();asked=true;at=Math.max(at,1)};
  // ---- the field repair menu. The world waits while it is open ----
  // G.mode 'shop' is what every card on the road uses: the world stands still until leaveShop() lets it go on
  function open(){if(G.mode!=='run'||p.dead)return false;G.mode='shop';bar=0;busy=asked=false;hide();touches={};for(const k in keys)keys[k]=false;p.lever=0;p.vx=p.vz=p.speed=0;Sound.drive({speed:0,throttle:0,boost:0,slip:0,storm:0,on:false});Sound.play.repair();note(flat()?'Tap the red tyre to change it.':'');show('field');draw();return true}
  function close(){off={x:p.x,z:p.z};at=0;was=p.hull;leaveShop()}
  const note=(t,good)=>{const n=el('fixNote');n.textContent=t;n.className=good?'good':''};
  const shade=f=>f<.3?'bad':f<.65?'mid':'';
  function draw(fresh_=-1){const k=K(),h=clamp(p.hull/p.maxHull,0,1),q=el('fixHull'),hurt_=h<.995,w=worst(),t=p.tire[w],able=k.spare>0||k.fix>0&&t<.4;q.className=shade(h);q.children[0].style.width=h*100+'%';q.children[1].style.left=h*100+'%';q.children[1].style.width=(k.fix?Math.min(1-h,power()):0)*100+'%';el('fixPct').textContent=Math.ceil(h*100)+'%';
    const b=(id,on,need,title,sub,n)=>{const e=el(id),s=e.querySelector('span');e.toggleAttribute('data-off',!on);e.classList.toggle('need',!!(on&&need));(e.querySelector('q')||s.firstChild)[e.querySelector('q')?'textContent':'data']=title;e.querySelector('small').textContent=sub;e.querySelector('b').textContent=n};
    b('fixKit',k.fix&&hurt_,h<.65,'Use repair kit',!hurt_?'The body is fine':k.fix?'Health up to '+Math.min(100,Math.ceil((h+power())*100))+'%':'None left','×'+k.fix);
    const patch=!k.spare&&k.fix>0&&t<.4;b('fixTyre',t<.9&&able,t<.3,patch?'Patch tyre':'Change tyre',t>=.9?'All four are fine':!able?'No spare left':SIDE[w]+(t<=0?' is burst':t<.3?' is nearly gone':' is worn')+(patch?'. Uses a kit':''),'×'+(patch?k.fix:k.spare));
    el('fixGo').className=(h>=.65&&t>=.3)||!(k.fix&&hurt_||t<.9&&able)?'main':'main alt';
    picture();tyres(fresh_);tighten()}
  // tyres on the picture: one button each, coloured by what is left of it
  let view=null;
  function tyres(fresh_){for(const b of top_.querySelectorAll('button'))b.remove();const id=Rides.current().id,r=id==='runner'?{x:.9,zs:[1.42,-1.42],s:1}:Rides.tyres,V=view;if(!r||!V)return;const back=r.zs.slice(1),W=top_.clientWidth,M=W/V.w;
    for(let i=0;i<4;i++){const t=p.tire[i],b=document.createElement('button'),zs=i<2?[r.zs[0]]:back,z=zs.reduce((a,q)=>a+q,0)/zs.length,span=(zs[0]-zs[zs.length-1])*M;b.className=(t<=0?'bad':t<.3?'bad':t<.65?'mid':'')+(i===fresh_?' new':'');b.setAttribute('aria-label',SIDE[i]+' tyre');b.style.left=50+(i%2?1:-1)*(r.x+.16)/V.w*100+'%';b.style.top=50-(z-V.z)/V.h*100+'%';
      for(const q of zs){const e=document.createElement('i'),w=Math.max(17,.36*r.s*M),l=.98*r.s*M;e.style.cssText=`width:${w}px;height:${l}px;left:calc(50% - ${w/2}px);top:calc(50% - ${l/2+(q-z)*M}px)`;b.append(e)}if(span)b.style.height='38%';
      if(t<.3){const e=document.createElement('em');e.textContent=t<=0?'Burst':'Bad';b.append(e)}b.onclick=()=>swap(i);top_.append(b)}}
  // the real car, photographed from straight above and tinted by its health
  let rt=null,cam=null,buf=null,img=null;const PW=260,PH=440;
  function picture(){const d=2,w=top_.clientWidth,h=top_.clientHeight;if(!w||!h)return;const P0=hero.position.clone(),R0=hero.rotation.clone(),V0=hero.visible,c0=renderer.getClearColor(new T.Color()).clone(),a0=renderer.getClearAlpha();
    hero.geometry.computeBoundingBox();const b=hero.geometry.boundingBox,z=(b.min.z+b.max.z)/2-.1,H=Math.max(b.max.z-b.min.z+.75,2.95*h/w),W=H*w/h;view={w:W,h:H,z};
    if(!rt){rt=new T.WebGLRenderTarget(PW,PH,{samples:4});cam=new T.OrthographicCamera(-1,1,1,-1,.1,40);cam.layers.set(5);buf=new Uint8Array(PW*PH*4);img=document.createElement('canvas');img.width=PW;img.height=PH}
    scene.traverse(o=>{if(o.isLight)o.layers.enable(5)});hero.traverse(o=>o.layers.enable(5));
    hero.visible=true;hero.position.set(p.x,p.y+60,p.z);hero.rotation.set(0,0,0);Object.assign(cam,{left:-W/2,right:W/2,top:H/2,bottom:-H/2});cam.updateProjectionMatrix();cam.position.set(p.x,p.y+80,p.z+z);cam.up.set(0,0,1);cam.lookAt(p.x,p.y+60,p.z+z);
    const ac=renderer.autoClear,su=renderer.shadowMap.needsUpdate;renderer.shadowMap.needsUpdate=false;renderer.setRenderTarget(rt);renderer.setClearColor(0,0);renderer.clear();renderer.autoClear=false;renderer.render(scene,cam);renderer.readRenderTargetPixels(rt,0,0,PW,PH,buf);renderer.setRenderTarget(null);renderer.autoClear=ac;renderer.shadowMap.needsUpdate=su;renderer.setClearColor(c0,a0);hero.position.copy(P0);hero.rotation.copy(R0);hero.visible=V0;
    let sum=0,n=0;for(let i=0;i<buf.length;i+=16)if(buf[i+3]>200){sum+=buf[i]+buf[i+1]+buf[i+2];n+=3}const gain=clamp(62/Math.max(1,sum/Math.max(1,n)),.6,9),lut=new Uint8Array(256);for(let i=0;i<256;i++)lut[i]=Math.min(255,255*Math.pow(Math.min(1,i/255*gain),1/2.2));
    const g=img.getContext('2d'),D=g.createImageData(PW,PH);for(let y=0;y<PH;y++)for(let x=0;x<PW;x++){const a=((PH-1-y)*PW+x)*4,o=(y*PW+x)*4;D.data[o]=lut[buf[a]];D.data[o+1]=lut[buf[a+1]];D.data[o+2]=lut[buf[a+2]];D.data[o+3]=buf[a+3]}g.globalCompositeOperation='source-over';g.putImageData(D,0,0);
    const f=p.hull/p.maxHull;g.globalCompositeOperation='source-atop';g.globalAlpha=f<.3?.5:f<.65?.42:.3;g.fillStyle=f<.3?'#ff2a12':f<.65?'#ffae20':'#6fd05a';g.fillRect(0,0,PW,PH);g.globalAlpha=1;
    cv.width=w*d;cv.height=h*d;const q=cv.getContext('2d');q.shadowColor=f<.3?'#ff4a2a':f<.65?'#ffbe50':'#9be886';q.shadowBlur=14;q.drawImage(img,0,0,w*d,h*d)}
  function use(){const k=K();if(!k.fix||p.hull>=p.maxHull*.995){note(k.fix?'The body is fine.':'No repair kits left.');nope(el('fixKit'));return false}k.fix--;run.kits=(run.kits||0)+1;mendBy(power());store();Sound.play.repair();buzz(40);note('Patched up. That is better.',true);draw();return true}
  function swap(i=worst()){const k=K(),t=p.tire[i],b=el('fixTyre'),patch=!k.spare&&k.fix>0&&t<.4;if(t>=.9||!k.spare&&!patch){note(t>=.9?SIDE[i]+' tyre is fine.':'No spare left.');nope(b);return false}
    if(patch){k.fix--;p.tire[i]=.5}else{k.spare--;p.tire[i]=1}calm();store();look();Sound.play.repair();buzz(40);note(SIDE[i]+(patch?' tyre patched. It will not last forever.':' tyre changed.'),true);draw(i);return true}
  // ---- every frame, whatever is on screen ----
  function frame(dt){look();if(G.mode!=='run')return hide();if(!G.cabin||p.dead)return;if(p.speed>5&&p.air<=0)for(let i=0;i<4;i++)if(p.tire[i]<=0&&Math.random()<dt*26){const a=Math.sin(p.h),c=Math.cos(p.h),x=i%2?-.95:.95,z=i<2?1.5:-1.5;sparks(p.x+c*x+a*z,p.y+.12,p.z-a*x+c*z,2,.5)}}
  addEventListener('resize',()=>setTimeout(()=>{if(!el('field').hidden)draw()},140));
  function wire(){tap('packGo',()=>{const f=after;after=null;if(f)f()});tap('packAll',()=>{buy('all',save.bank,fromBank);Sound.play.buy();packDraw()});tap('packBack',()=>{after=null;Town.back()});el('packRows').onclick=e=>{const b=e.target.closest('[data-kit]');if(b&&tapRow(b))packDraw(b.dataset.kit)};tap('fixGo',close);el('fixKit').onclick=()=>use();el('fixTyre').onclick=()=>swap()}
  return{AT,ROOM,count,room,price,plan,stow,go,html,tapRow,post,service,begin,step,frame,look,burst,low,take,luck,spoils,flat,open,close,use,swap,wire,get busy(){return busy},get bar(){return bar/NEED}};
})();
