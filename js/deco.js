// Things to put on the car. They sit on whatever you drive: each finds the top of the roof, the nose or the tail of the body under it.
const Deco=(()=>{
  const H_=Math.PI/2,ITEMS=[
    {id:'f_skull',s:'flag',n:'Skull flag',c:'#1d1614'},{id:'f_sun',s:'flag',n:'Sun flag',c:'#e0a03a'},{id:'f_race',s:'flag',n:'Race flag',c:'#f4efe2'},{id:'f_haven',s:'flag',n:'Haven flag',c:'#5f8f4a'},
    {id:'t_duck',s:'top',n:'Rubber duck',c:'#ffd23a'},{id:'t_cactus',s:'top',n:'Cactus',c:'#4f9a48'},{id:'t_board',s:'top',n:'Surfboard',c:'#3fb6c8'},{id:'t_sofa',s:'top',n:'Sofa',c:'#a8423a'},{id:'t_siren',s:'top',n:'Siren lights',c:'#3a6ad8'},
    {id:'n_skull',s:'nose',n:'Bull skull',c:'#e2d5b4'},{id:'n_eagle',s:'nose',n:'Brass eagle',c:'#d0a04a'},{id:'n_star',s:'nose',n:'Sheriff star',c:'#e8c04a'},
    {id:'b_blue',s:'flame',n:'Blue boost',c:'#4ab4ff'},{id:'b_green',s:'flame',n:'Green boost',c:'#7dff5a'},{id:'b_pink',s:'flame',n:'Pink boost',c:'#ff6ac8'}],byId=id=>ITEMS.find(q=>q.id===id);
  const SLOT={flag:'Flag',top:'Roof',nose:'Nose',flame:'Boost flame'},ball=(r,d=1)=>new T.IcosahedronGeometry(r,d),cone=(r,h,n=8)=>new T.ConeGeometry(r,h,n);
  const flag=(c,l)=>[[C(.022,.03,1.9,5),'#5a4030',0,.95],[B(.04,.52,.86),c,0,1.6,-.45,0,.08],...l];
  const MAKE={
    f_skull:()=>flag('#1d1614',[[ball(.14),'#f0e6cc',0,1.66,-.45,0,0,0],[B(.14,.12,.16),'#f0e6cc',0,1.52,-.45],[B(.3,.05,.05),'#1d1614',0,1.67,-.4],[B(.3,.05,.05),'#1d1614',0,1.67,-.52]]),
    f_sun:()=>flag('#a8321c',[[C(.15,.15,.09,14),'#ffc83a',0,1.6,-.45,0,0,H_],...[0,1,2,3].map(i=>[B(.07,.04,.46),'#ffc83a',0,1.6,-.45,i*.785])]),
    f_race:()=>flag('#f4efe2',Array.from({length:12},(_,i)=>[B(.055,.13,.14),'#1d1614',0,1.41+(i/4|0)*.13+(i%2)*0,-.12-(i%4)*.215-((i/4|0)%2)*.1])),
    f_haven:()=>flag('#5f8f4a',[[B(.06,.1,.4),'#fff3d6',0,1.6,-.45],[B(.06,.34,.1),'#fff3d6',0,1.6,-.45]]),
    t_duck:()=>[[ball(.36,2),'#ffd23a',0,.3,-.06],[ball(.24,2),'#ffd23a',0,.72,.16],[B(.2,.07,.2),'#f0802a',0,.68,.42],[ball(.04),'#16100e',-.12,.8,.34],[ball(.04),'#16100e',.12,.8,.34],[cone(.16,.34),'#ffd23a',0,.48,-.42,-1],[B(.1,.2,.34),'#f2bd22',-.33,.34,-.08,.2],[B(.1,.2,.34),'#f2bd22',.33,.34,-.08,.2]],
    t_cactus:()=>[[C(.24,.17,.3,10),'#b0562f',0,.15],[C(.26,.26,.07,10),'#c46a3c',0,.31],[C(.13,.14,.8,8),'#4f9a48',0,.7],[ball(.13),'#4f9a48',0,1.1],[C(.07,.07,.26,7),'#4f9a48',.2,.7,0,0,0,H_],[C(.07,.07,.3,7),'#4f9a48',.31,.84],[C(.07,.07,.22,7),'#4f9a48',-.19,.85,0,0,0,H_],[C(.07,.07,.24,7),'#4f9a48',-.28,.96],[ball(.07),'#ff6a9a',0,1.24]],
    t_board:()=>{const q=new T.SphereGeometry(1,14,8);q.scale(.3,.05,1.25);return[[q,'#3fb6c8',0,.2],[B(.07,.03,2.1),'#fff3d6',0,.245],[cone(.1,.2,4),'#ff8a3a',0,.1,-.95,Math.PI],[B(.9,.07,.07),'#3a302b',0,.1,.4],[B(.9,.07,.07),'#3a302b',0,.1,-.45]]},
    t_sofa:()=>[[B(1.2,.24,.5),'#a8423a',0,.2],[B(1.2,.46,.16),'#96382f',0,.44,-.28,-.12],[B(.18,.4,.56),'#96382f',-.6,.28],[B(.18,.4,.56),'#96382f',.6,.28],[B(.48,.1,.42),'#c25a4e',-.26,.36,.03],[B(.48,.1,.42),'#c25a4e',.26,.36,.03],[B(.26,.24,.1),'#e2b04a',.34,.5,-.12,-.3,0,.3]],
    t_siren:()=>[[B(1.05,.09,.26),'#2b2725',0,.06],[C(.12,.15,.2,10),'#ff3a2a',-.38,.2],[C(.12,.15,.2,10),'#3a7aff',.38,.2],[B(.34,.14,.2),'#d9d0bf',0,.17]],
    n_skull:()=>[[B(.17,.2,.26),'#e2d5b4',0,.16,.02,.5],[B(.11,.12,.22),'#e2d5b4',0,.06,.16,.6],[B(.05,.06,.06),'#1d1614',-.07,.2,.13],[B(.05,.06,.06),'#1d1614',.07,.2,.13],[cone(.05,.38,6),'#f4ecd2',-.24,.3,0,0,0,1.1],[cone(.05,.38,6),'#f4ecd2',.24,.3,0,0,0,-1.1]],
    n_eagle:()=>[[C(.07,.1,.08,10),'#8a6a2a',0,.04],[ball(.1),'#d0a04a',0,.2],[ball(.065),'#d0a04a',0,.33,.06],[cone(.03,.1,6),'#f4ecd2',0,.32,.15,H_],[B(.34,.035,.16),'#e0b45a',-.22,.3,-.04,0,.3,-.5],[B(.34,.035,.16),'#e0b45a',.22,.3,-.04,0,-.3,.5],[B(.12,.03,.18),'#b8883a',0,.17,-.15,.3]],
    n_star:()=>[[C(.03,.05,.14,8),'#8a6a2a',0,.07],[C(.1,.1,.05,10),'#e8c04a',0,.3,0,H_],...[0,1,2,3,4].map(i=>[cone(.07,.18,4),'#e8c04a',Math.sin(i*TAU/5)*.14,.3+Math.cos(i*TAU/5)*.14,0,0,0,-i*TAU/5])]};
  const geo=id=>shapeOf('dc_'+id,()=>build(MAKE[id](),.02)),M={};
  // the highest point of the body inside a small area
  function top(g,x0,x1,z0,z1){const q=g.attributes.position;let y=-1;for(let i=0;i<q.count;i++){const x=q.getX(i),z=q.getZ(i);if(x>=x0&&x<=x1&&z>=z0&&z<=z1)y=Math.max(y,q.getY(i))}return y}
  const worn=()=>save.rg&&save.rg.w||{};let view=null;
  function fit(h){const w={...worn()};if(view)w[byId(view).s]=view;const g=h.geometry;let box=null;
    for(const s of['flag','top','nose']){let m=M[s];const id=w[s];if(!id||!MAKE[id]){if(m)m.visible=false;continue}if(!m){m=M[s]=new T.Mesh(new T.BufferGeometry(),MAT);m.castShadow=true;m.deco=true;h.add(m)}m.geometry=geo(id);m.visible=true;if(!box){g.computeBoundingBox();box=g.boundingBox}
      if(s==='top'){const y=top(g,-.5,.5,-.75,.2);m.position.set(0,y-.02-(h.geometry===g&&Rides.current&&Rides.current().id==='phoenix'?.3:0),-.28)}
      else if(s==='nose'){const z=Math.min(box.max.z-.42,2.3);let y=top(g,-.3,.3,z-.22,z+.22);if(y<.3)y=top(g,-.5,.5,z-.5,z+.3);m.position.set(0,y-.03,z);m.scale.setScalar(1.25)}
      else{const z=Math.max(box.min.z+.35,-2.3);let y=top(g,.45,.95,z-.3,z+.3);if(y<.3)y=1;m.position.set(.68,Math.min(y,2)-.1,z)}}}
  const was=Car.dress;Car.dress=(h,u)=>{was(h,u);fit(h)};
  const FLAME={b_blue:['#4ab4ff','#a8e0ff'],b_green:['#7dff5a','#d8ffb0'],b_pink:['#ff6ac8','#ffc0ea']};
  const flame=()=>FLAME[worn().flame]||['#ff8a2a','#8fd0ff'];
  // the page in the paint shop
  const own=id=>Regions.R().c.includes(id);
  function page(){const w=worn();return ITEMS.map(q=>{const o=own(q.id),on=w[q.s]===q.id;return`<button data-d="${q.id}" ${o?'':'disabled'} class="${on?'sel':''}"><i style="background:${q.c}"></i><b>${q.n}</b><span>${o?(on?'On the car':SLOT[q.s]):'In '+Regions.whereIs(q.id)}</span></button>`}).join('')}
  function wear(id){if(!own(id))return;const w=Regions.R().w,s=byId(id).s;w[s]=w[s]===id?undefined:id;store();Car.dress(hero,save.up)}
  return{ITEMS,byId,page,wear,flame,top,fit};
})();
