// The game is always wider than tall. Phones cannot be forced to turn (iPhones ignore the request), so when one is held upright the whole game is drawn on its side instead.
// Everything else asks here for sizes and for where a finger is, in the game's own directions.
const SCR=(()=>{
  const el=document.documentElement,touch=matchMedia('(pointer:coarse)'),S={turned:false,w:0,h:0,off:0};
  // never squarer than 1.3 to 1: a tall window on a computer gets a wide picture with bars above and below
  S.update=()=>{const w=document.body.clientWidth||innerWidth,h=document.body.clientHeight||innerHeight,t=touch.matches&&h>w,W=t?h:w,full=t?w:h,H=Math.min(full,Math.round(W/1.3)),off=full-H>>1;if(t===S.turned&&W===S.w&&H===S.h&&off===S.off)return;S.turned=t;S.w=W;S.h=H;S.off=off;el.classList.toggle('turned',t);for(const[k,v]of[['--W',W],['--H',H],['--off',off]])el.style.setProperty(k,v+'px')};
  S.x=e=>S.turned?e.clientY:e.clientX;S.y=e=>(S.turned?S.h+S.off-e.clientX:e.clientY-S.off);
  S.rect=q=>{const r=q.getBoundingClientRect();return S.turned?{left:r.top,top:S.h+S.off-r.right,width:r.height,height:r.width}:{left:r.left,top:r.top-S.off,width:r.width,height:r.height}};
  // real landscape, where a browser can do it: installed games and full screen on Android
  S.lock=()=>{try{const r=screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape');if(r&&r.catch)r.catch(()=>{})}catch(e){}};
  S.update();for(const e of['resize','orientationchange'])addEventListener(e,()=>{S.update();setTimeout(S.update,250)});
  // sliders drawn on their side: browsers still read the finger along the phone's own width, so work out the value here
  let bar=null;const slide=e=>{const r=S.rect(bar),lo=+bar.min,hi=+bar.max,st=+bar.step||1,f=Math.max(0,Math.min(1,(S.x(e)-r.left-13)/(r.width-26)));const v=String(lo+Math.round(f*(hi-lo)/st)*st);if(v!==bar.value){bar.value=v;bar.dispatchEvent(new Event('input',{bubbles:true}))}};
  addEventListener('pointerdown',e=>{if(!S.turned||!e.target.closest)return;const l=e.target.closest('label'),b=l&&l.querySelector('input[type=range]');if(!b)return;const r=S.rect(b),x=S.x(e);if(x<r.left-10||x>r.left+r.width+10)return;bar=b;slide(e)},true);
  addEventListener('pointermove',e=>{if(bar)slide(e)},true);for(const k of['pointerup','pointercancel'])addEventListener(k,()=>{if(bar){const b=bar;bar=null;b.dispatchEvent(new Event('change',{bubbles:true}))}},true);
  return S})();
