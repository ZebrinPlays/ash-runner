// The game is always wider than tall. On a phone held upright it pauses and asks to be turned (#hold in index.html); nothing is ever laid out tall.
// Everything else asks here for sizes and for where a finger is.
const SCR=(()=>{
  const el=document.documentElement,touch=matchMedia('(pointer:coarse)'),S={upright:false,w:0,h:0,off:0};
  // never squarer than 1.3 to 1: a tall window on a computer gets a wide picture with bars above and below
  S.update=()=>{const w=document.body.clientWidth||innerWidth,h=document.body.clientHeight||innerHeight,up=touch.matches&&h>w;
    if(up!==S.upright){S.upright=up;el.classList.toggle('upright',up);if(up)dispatchEvent(new Event('upright'))}
    if(up&&S.w)return;// keep the sideways layout as it was, behind the message
    const W=up?h:w,full=up?w:h,H=Math.min(full,Math.round(W/1.3)),off=full-H>>1;if(W===S.w&&H===S.h&&off===S.off)return;S.w=W;S.h=H;S.off=off;for(const[k,v]of[['--W',W],['--H',H],['--off',off]])el.style.setProperty(k,v+'px')};
  S.x=e=>e.clientX;S.y=e=>e.clientY-S.off;
  S.rect=q=>{const r=q.getBoundingClientRect();return{left:r.left,top:r.top-S.off,width:r.width,height:r.height}};
  // real landscape, where a browser can do it: installed games and full screen on Android
  S.lock=()=>{try{const r=screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape');if(r&&r.catch)r.catch(()=>{})}catch(e){}};
  S.update();for(const e of['resize','orientationchange'])addEventListener(e,()=>{S.update();setTimeout(S.update,250)});
  return S})();
