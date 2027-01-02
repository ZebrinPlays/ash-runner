// What hunts you out there. Nothing in this file is a car: pale things with too many teeth that run on legs and burst when they die.
// Each kind is sculpted once per step of its stride and played like a flip book, so a running monster still costs a single draw.
const Beast=(()=>{
  const TAU=6.2832,N=12,ICO=[0,1].map(d=>new T.IcosahedronGeometry(1,d).attributes.position.array);
  let P,K_,seed;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647},col=new T.Color(),sin=Math.sin,cos=Math.cos;
  // ---- clay: everything is made of lumps, limbs and spikes ----
  function tri(a,b,c){if(B){const n=B.p.length/3;for(const q of[a,b,c])dot_(...q,1,q[0]*.6,q[1]*.6,q[2]*.6,1);if(B.first)B.i.push(n,n+1,n+2,n,n+2,n+1);return}P.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);const f=.86+rnd()*.28;for(let i=0;i<3;i++)K_.push(col.r*f,col.g*f,col.b*f)}
  const ink_=(c,k=1)=>{col.set(c);if(k!==1)col.multiplyScalar(k)};
  // ---- flesh: the same lumps, limbs and spikes, but round, muscled and seamless. Every frame of a kind has the same points in the same order, so one pose can melt into the next ----
  let B=null,D=1;const BALL={};
  function ball(d){if(BALL[d])return BALL[d];const q=new T.IcosahedronGeometry(1,d).attributes.position.array,m=new Map(),v=[],ix=[];for(let i=0;i<q.length;i+=3){const k=[q[i],q[i+1],q[i+2]].map(n=>Math.round(n*1e3)).join();let j=m.get(k);if(j===undefined){j=v.length/3;m.set(k,j);v.push(q[i],q[i+1],q[i+2])}ix.push(j)}return BALL[d]={v,ix}}
  // one point: where it is, its colour, where it sits on the skin (so the skin never swims), flesh or bone
  const dot_=(x,y,z,f,u,v,w,m)=>{B.p.push(x,y,z);if(B.first){B.c.push(col.r*f,col.g*f,col.b*f);B.s.push(u+B.o,v+B.o*.37,w,m)}};
  const hard=c=>c===BONE||c==='#120609'||c==='#f0e6d0';
  function lump2(x,y,z,a,b,c,colr,rx,k){ink_(colr,k);B.e.push([x,y,z,a,b,c,rx]);const id=B.l++,R=B.first?B.ref[id]=Math.max(a,b,c):B.ref[id],q=ball(D?R>.9?4:R>.45?3:R>.2?2:1:R>.9?2:R>.2?1:0),n0=B.p.length/3,s=sin(rx),o=cos(rx),w=B.o,am=R>.3?.055:.02,m=hard(colr)||k>1.9?0:1;B.o+=1.7;
    for(let i=0;i<q.v.length;i+=3){const X=q.v[i],Y=q.v[i+1],Z=q.v[i+2],g=1+am*(sin(X*5+w)*sin(Y*6+w*2)+sin(Z*7+w*3)*cos(X*4-w)*.8),f=k>1.9?1:.74+.26*Y+.12*sin(Z*6+w)*sin(X*5),px=X*a*g,py=Y*b*g,pz=Z*c*g;dot_(x+px,y+py*o-pz*s,z+py*s+pz*o,f,px,py,pz,m)}if(B.first)for(const j of q.ix)B.i.push(n0+j)}
  function limb2(a,b,r1,r2,colr,n,k){ink_(colr,k);const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1;for(let i=0;i<3;i++)d[i]/=l;const id=B.l++;if(B.first)B.ref[id]=Math.abs(d[0])<.75?0:1;const u=B.ref[id]?[0,1,0]:[1,0,0],e=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],m=Math.hypot(...e)||1;for(let i=0;i<3;i++)e[i]/=m;const f=[d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]];
    const i2=B.l++,big=B.first?B.ref[i2]=Math.max(r1,r2):B.ref[i2],tip=r2<.02,bone=hard(colr)||tip,S=D?(tip?5:big>.16?8:big>.07?6:5):tip?3:4,T_=D?(tip?3:big>.09?4:2):1,n0=B.p.length/3,bend=tip?l*.13:0,bu=bone?0:big>.09?.3:.12;B.o+=1.3;
    // ends are rounded off; flesh swells in the middle like a muscle, horns curve
    const row=(t,r,g)=>{const q=bend*sin(t*3.14),cx=a[0]+d[0]*l*t,cy=a[1]+d[1]*l*t+(Math.abs(d[1])<.8?q:0),cz=a[2]+d[2]*l*t-(Math.abs(d[1])<.8?0:q);for(let i=0;i<S;i++){const A=i/S*TAU,c_=cos(A),s_=sin(A);dot_(cx+(e[0]*c_+f[0]*s_)*r,cy+(e[1]*c_+f[1]*s_)*r,cz+(e[2]*c_+f[2]*s_)*r,g,c_*r,t*l,s_*r,bone?0:1)}};
    let rows=0;const go=(t,r,g)=>{row(t,r,g);rows++};if(!tip)go(-r1*.75/l,r1*.55,.85);for(let i=0;i<=T_;i++){const t=i/T_,r=r1+(r2-r1)*t;go(t,tip?Math.max(.004,r1*Math.pow(1-t,.8)):r*(1+bu*Math.pow(sin(Math.min(1,t*1.25)*3.14),1)*(t<.8?1:0)),tip?.55+.5*t:.9+.16*sin(t*9+B.o))}if(!tip)go(1+r2*.75/l,r2*.55,.85);
    const c0=B.p.length/3;dot_(a[0]-d[0]*(tip?0:r1),a[1]-d[1]*(tip?0:r1),a[2]-d[2]*(tip?0:r1),.8,0,0,0,bone?0:1);const e1=tip?0:r2;dot_(b[0]+d[0]*e1,b[1]+d[1]*e1,b[2]+d[2]*e1,1,0,l,0,bone?0:1);
    if(B.first){for(let j=0;j<rows-1;j++)for(let i=0;i<S;i++){const q=(i+1)%S,A=n0+j*S+i,b_=n0+j*S+q;B.i.push(A,b_,b_+S,A,b_+S,A+S)}for(let i=0;i<S;i++){const q=(i+1)%S,z=n0+(rows-1)*S;B.i.push(c0,n0+q,n0+i,c0+1,z+i,z+q)}}}
  function lump(x,y,z,a,b,c,colr,rx=0,hi=0,k=1){if(B)return lump2(x,y,z,a,b,c,colr,rx,k);ink_(colr,k);const q=ICO[hi],s=sin(rx),o=cos(rx),v=i=>{const X=q[i]*a,Y=q[i+1]*b,Z=q[i+2]*c;return[x+X,y+Y*o-Z*s,z+Y*s+Z*o]};for(let i=0;i<q.length;i+=9)tri(v(i),v(i+3),v(i+6))}
  function limb(a,b,r1,r2,colr,n=5,k=1){if(B)return limb2(a,b,r1,r2,colr,n,k);ink_(colr,k);const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1;for(let i=0;i<3;i++)d[i]/=l;const u=Math.abs(d[1])>.9?[1,0,0]:[0,1,0],e=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],m=Math.hypot(...e);for(let i=0;i<3;i++)e[i]/=m;const f=[d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]],ring=(o,r)=>Array.from({length:n},(_,i)=>{const t=i/n*TAU;return[0,1,2].map(j=>o[j]+(e[j]*cos(t)+f[j]*sin(t))*r)}),A=ring(a,r1),B_=ring(b,r2);
    for(let i=0;i<n;i++){const j=(i+1)%n;tri(A[i],A[j],B_[j]);if(r2>.02)tri(A[i],B_[j],B_[i])}}
  const spike=(x,y,z,dx,dy,dz,r,c)=>limb([x,y,z],[x+dx,y+dy,z+dz],r,.005,c||BONE,4);
  const BONE='#e6dcc0',SKIN='#b9a6a0',RAW='#8a1a1c',DARK='#2a1a22',GUM='#5a0e14';
  const eye=(x,y,z,r,c='#ffd23a')=>{const s=Math.sign(x)||1;if(B){if(D)lump(x*1.08,y+r*.25,z-r*.5,r*1.9,r*1.35,r*1.7,'#1a070a');lump(x*1.16+s*r*.25,y+r*.2,z+r*.75,r*1.05,r*.5,r*.75,c==='#ffffff'?'#ffd0d8':c,0,0,2.1);if(D){lump(x*1.16+s*r*.3,y+r*.2,z+r*1.4,r*.16,r*.46,r*.2,'#120609');limb([x*.55,y+r*.35,z+r*1.15],[x*1.3+s*r*1.3,y+r*1.75,z-r*.3],r*.62,r*.5,'#3a1a1e',5)}return}lump(x*1.12,y+r*.5,z-r*.7,r*2.1,r*1.9,r*1.6,'#120609');lump(x*1.22+s*r*.3,y+r*.7,z+r*.55,r*1.15,r*.85,r,c,0,0,3.2)};
  // a leg: hip, where in its stride it is, how far it swings, how high it lifts, how far out the foot lands, which way the joint bends
  function foot(f,sw,up){let u=f/TAU%1;if(u<0)u++;const d=.42;if(u<d)return[sw*(1-2*u/d),0,0];const q=(u-d)/(1-d),e=q*q*(3-2*q);return[sw*(2*e-1),up*sin(q*3.1416)*(1.25-.4*q),sin(q*3.1416)]}
  function leg(x,y,z,f,sw,up,out,r,c,bend,claw=.34){const s=Math.sign(x)||1,[fz,fy,tk]=foot(f,sw*1.3,up*1.15),F=[x+s*out,.06+fy,z+fz],b=bend||.12,A=[x+s*out*.95,.06+fy+y*(.2+.1*tk),z+fz-y*(b>0?.17:.13)-tk*.1],H=[x,y,z],J=[x+s*out*.72,(y+A[1])*.5+y*.05*(1+tk),(z+A[2])/2+b*1.15+tk*.12];lump(x*.94,y,z,r*1.35,r*1.5,r*1.6,c,0,1);limb(H,J,r*1.12,r*.64,c);limb(J,A,r*.72,r*.36,c);limb(A,F,r*.38,r*.3,c);lump(F[0],F[1]+.02,F[2]+.06,r*.5,r*.32,r*.75,c);
    for(const q of[-.5,0,.5])spike(F[0]+q*r*.7,F[1]+.03,F[2]+r*.5,q*claw*.8,-.05-.12*tk,claw,r*.24)}
  // a jaw that opens in two: teeth all the way round
  function maw(x,y,z,w,h,l,c,open,n=5){w*=1.35;h*=1.25;l*=1.15;open*=1.2;lump(x,y+h*.35,z,w,h*.6,l,c,-open*.5,0);lump(x,y-h*.3-open*.22,z-l*.05,w*.86,h*.34,l*.92,c,open*.6,0);lump(x,y-open*.06,z+l*.2,w*.7,h*.3+open*.12,l*.6,GUM,0,0,1.3);
    if(B&&D)for(let i=0;i<n-1;i++){const t=((i+.5)/(n-1)-.5)*2,X=x+t*w*.62,Z=z+l*(1-.5*t*t)*.72;spike(X,y+h*.14+open*.1,Z,0,-h*.45-open*.1,.02,w*.075,'#c9b98a');spike(X,y-h*.26-open*.3,Z,0,h*.42+open*.08,.02,w*.075,'#c9b98a')}
    for(let i=0;i<n;i++){const t=(i/(n-1)-.5)*2,X=x+t*w*.8,Z=z+l*(1-.5*t*t)*.9;spike(X,y+h*.12+open*.1,Z,0,-h*.7-open*.16,.08,w*.1);spike(X*.94+x*.06,y-h*.28-open*.34,Z*.99,0,h*.62+open*.12,.06,w*.1)}}
  const ribs=(y,z,w,h,n,gap)=>{for(let i=0;i<n;i++)for(const s of[-1,1]){const Z=z-i*gap;limb([s*w*.25,y+h*.95,Z],[s*w*1.04,y+h*.25,Z+.05],.05,.05,BONE,4);limb([s*w*1.04,y+h*.25,Z+.05],[s*w*.55,y-h*.75,Z+.1],.05,.02,BONE,4)}};
  // how high the back is at a point, so spines grow out of it and ride with it
  const back=(z,y)=>{let h=-9;if(B)for(const[ex,ey,ez,a,b,c,rx]of B.e){const s=sin(rx),o=cos(rx),d=z-ez,k=1-(ex/a)*(ex/a);if(k<=0)continue;const A=o*o/b/b+s*s/c/c,H=d*s*o*(1/b/b-1/c/c),C=d*d*(s*s/b/b+o*o/c/c)-k,q=H*H-A*C;if(q>0)h=Math.max(h,ey+(-H+Math.sqrt(q))/A)}return h>-9?h-.06:y};
  const spine=(y,z0,z1,n,h)=>{for(let i=0;i<n;i++){const t=i/(n-1);spike(0,back(z0+(z1-z0)*t,y+sin(t*3.1)*.12),z0+(z1-z0)*t,0,h*(.6+.5*sin(t*3.1)),-h*.5,.08)}};
  // ---- the kinds. t runs 0..2pi once per stride ----
  const KINDS={
    // Howler: a skinned hound with a face like a split hand
    buggy(t){const b=.12*sin(t),q=.14*sin(t+.6);lump(0,1.18+b,-.95,.42,.44,.62,SKIN,.1,1);lump(0,1.32+b,.25,.5,.56,.95,RAW,-.08,1);ribs(1.3+b,.85,.52,.52,4,.36);spine(1.8+b,1,-1.4,7,.44);
      limb([0,1.5+b,.95],[0,1.7+b-q,1.75],.3,.2,SKIN,6);maw(0,1.68+b-q,2.15,.34,.42,.62,SKIN,.45+.25*sin(t*2));for(const s of[-1,1]){eye(s*.24,1.98+b-q,2.2,.085);eye(s*.3,1.84+b-q,1.98,.055);spike(s*.2,2+b-q,1.8,s*.25,.45,-.5,.09)}
      limb([0,1.3+b,-1.5],[.25*sin(t),1.5,-2.5],.1,.02,SKIN,4);
      leg(.38,1.3+b,.75,t,.85,.5,.22,.16,SKIN,-.35);leg(-.38,1.3+b,.75,t+.7,.85,.5,.22,.16,SKIN,-.35);leg(.34,1.15+b,-1.1,t+3.1,.9,.5,.2,.19,SKIN,.42);leg(-.34,1.15+b,-1.1,t+3.8,.9,.5,.2,.19,SKIN,.42)},
    // Skitter: a pale hand-sized head on far too many legs
    biker(t){const b=.06*sin(t*2);lump(0,.78+b,-.45,.36,.34,.55,'#7d8a4a',0,1,1.1);lump(0,.84+b,.2,.28,.26,.34,SKIN);maw(0,.84+b,.52,.22,.26,.26,SKIN,.5,4);for(const[x,y]of[[.1,1.1],[-.1,1.1],[.2,1.02],[-.2,1.02],[0,1.16]])eye(x,y+b,.45,.045,'#ff4a2a');
      for(let i=0;i<3;i++)for(const s of[-1,1]){const f=t+i*2.1+(s>0?3.14:0),F=[s*(1.15-.1*i),Math.max(.02,.35*sin(f)),.55-i*.62-.42*cos(f)],J=[s*.72,1.35+b,.38-i*.45];limb([s*.18,.82+b,.25-i*.3],J,.07,.05,DARK,4);limb(J,F,.055,.012,BONE,4)}},
    // Spitter: starved, upright, a throat full of acid
    gunner(t){const b=.14*sin(t*2);lump(0,1.35+b,-.75,.5,.5,.7,SKIN,.25,1);lump(0,1.85+b,.1,.46,.62,.62,SKIN,-.5,1);ribs(1.85+b,.6,.48,.5,3,.3);spine(2.35+b,.2,-1.3,6,.55);limb([0,2.25+b,.4],[0,2.75+b,1],.22,.17,SKIN,6);lump(0,2.42+b,.98,.36+.05*sin(t),.44,.36,'#8fe03a',0,1,1.7);maw(0,2.95+b,1.35,.3,.36,.5,SKIN,.55,5);for(const s of[-1,1]){eye(s*.2,3.24+b,1.35,.085,'#c8ff4a');spike(s*.4,2.2+b,-.2,s*.7,.6,-.5,.1)}
      leg(.42,1.9+b,.35,t,.9,.5,.5,.14,SKIN,-.5,.5);leg(-.42,1.9+b,.35,t+3.14,.9,.5,.5,.14,SKIN,-.5,.5);leg(.36,1.3+b,-.9,t+3.5,.85,.4,.25,.19,SKIN,.45);leg(-.36,1.3+b,-.9,t+.4,.85,.4,.25,.19,SKIN,.45)},
    // Bloater: a walking blister
    bomber(t){const b=.1*sin(t*2),g=1+.05*sin(t*2+1);lump(0,1.75+b,-.3,1.02*g,1.05*g,1.15*g,'#c9622a',0,1,1.3);for(const[x,y,z,r,c]of[[.6,2.4,-.2,.45,'#ffb02a'],[-.7,2.1,-.6,.5,'#ff8a1e'],[.2,2.7,-.7,.42,'#ffc23a'],[-.4,2.5,.3,.36,'#ffb02a'],[.75,1.6,.3,.4,'#ff8a1e'],[-.75,1.4,.4,.36,'#ffc23a']])lump(x,y+b,z,r*g,r*g,r*g,c,0,0,2.1);for(const[x,z]of[[.5,.5],[-.5,-.9],[.7,-1]])limb([x*.6,1+b,z*.6],[x*1.5,2.2+b,z*1.1],.05,.03,RAW,4);
      maw(0,1.45+b,.95,.34,.36,.45,SKIN,.6,5);for(const s of[-1,1])eye(s*.2,1.82+b,1.1,.09,'#fff0a0');leg(.6,1.1+b,.5,t,.6,.35,.3,.22,SKIN,-.2);leg(-.6,1.1+b,.5,t+3.14,.6,.35,.3,.22,SKIN,-.2);leg(.6,1.1+b,-.8,t+3.14,.6,.35,.3,.22,SKIN,.25);leg(-.6,1.1+b,-.8,t,.6,.35,.3,.22,SKIN,.25)},
    // Mite: a mouth that learned to run. They come in handfuls
    mite(t){const b=.05*sin(t*2);lump(0,.5+b,-.1,.34,.32,.42,'#a84a4a',0,1,1.1);maw(0,.5+b,.3,.24,.26,.24,'#a84a4a',.6,4);for(const s of[-1,1]){eye(s*.14,.78+b,.25,.06,'#fff0a0');leg(s*.24,.45+b,.05,t+(s>0?3.14:0),.4,.25,.18,.08,DARK,-.1,.16)}limb([0,.5+b,-.4],[.14*sin(t),.75+b,-.95],.07,.01,RAW,4)},
    // Pouncer: all thigh. It crosses the gap in one jump
    leaper(t){const b=.12*sin(t),M='#5f7a4a';lump(0,1.2+b,-.3,.5,.46,.95,M,.25,1);lump(0,1.45+b,.5,.42,.4,.5,M,0,1);spine(1.65+b,.5,-1.2,6,.4);maw(0,1.5+b,1,.42,.34,.42,M,.5+.2*sin(t),6);for(const s of[-1,1]){eye(s*.34,1.9+b,.8,.13,'#ff5a2a');const K=[s*1.15,2.15+b,-.9],F=[s*.95,Math.max(.05,.4*sin(t)),-.35-.6*cos(t)];limb([s*.35,1.1+b,-.8],K,.3,.2,M,6);limb(K,[s*1.05,.75+b*.5,-1.5],.19,.1,M);limb([s*1.05,.75+b*.5,-1.5],F,.1,.06,BONE,4);spike(F[0],F[1]+.05,F[2],0,0,.5,.09);
      const E=[s*.95,1.3+b,1.15],H=[s*.5,.9+b+.2*sin(t),1.9];limb([s*.36,1.4+b,.6],E,.13,.1,M);limb(E,H,.1,.06,BONE,4);spike(...H,-s*.1,-.75,.35,.12)}},
    // Broodmother: a bag of young on legs
    mother(t){const b=.1*sin(t*2),g=1+.05*sin(t*2+1),M='#9a6a74';lump(0,2.2+b,-1.2,1.5*g,1.45*g,1.9*g,'#b85a62',0,1,1.15);for(let i=0;i<9;i++){const a=i*2.4,y=.35+.12*i,r=Math.sqrt(Math.max(.1,1-Math.pow(y-.8,2)));lump(cos(a)*1.3*r,1.5+b+y,-1.2+sin(a)*1.6*r,.36*g,.36*g,.36*g,i%2?'#ffb08a':'#ff8a7a',0,0,2)}lump(0,1.7+b,.9,.75,.7,.9,M,0,1);limb([0,1.9+b,1.5],[0,2.1+b,2],.42,.34,M,6);maw(0,2.1+b,2.5,.5,.5,.65,M,.5+.2*sin(t),6);for(const s of[-1,1]){for(const i of[0,1,2])eye(s*(.16+.15*i),2.55+b-.1*i,2.5-.15*i,.075,'#ffe08a');
      for(let i=0;i<3;i++)leg(s*.75,1.6+b,1.2-i*1.2,t+i*2.1+(s>0?3.14:0),.8,.5,1,.2,DARK,.1,.4)}},
    // Burrower: a throat with armour rings, more under the ground than above it
    worm(t){const M='#8a5a4a';for(let i=0;i<7;i++){const z=1.6-i*.95,x=.38*sin(t-i*.9),y=.85+.22*sin(t-i*.9+1),r=1-.085*i;lump(x,y,z,r*.95,r*.9,.72,i%2?M:'#6a4238',0,1);for(const s of[-1,1])spike(x+s*r*.7,y+r*.4,z,s*.55,.3,-.45,.13)}const x=.38*sin(t+.6);limb([x,1,2],[x,1.25,2.9],.95,1.1,M,9);lump(x,1.25,2.95,.85,.85,.3,GUM,0,1,1.5);for(let i=0;i<11;i++){const a=i/11*TAU,o=.2*sin(t*2);spike(x+cos(a)*1.02,1.25+sin(a)*1.02,2.85,-cos(a)*(.5-o),-sin(a)*(.5-o),.75,.15)}for(let i=0;i<4;i++)spike(x+cos(i*1.57+.8)*1.1,1.25+sin(i*1.57+.8)*1.1,2.6,cos(i*1.57+.8)*.9,sin(i*1.57+.8)*.9,.5,.2)},
    // Wailer: thin as a mast, and the others heal when it screams
    wailer(t){const b=.12*sin(t*2),M='#c9c0c8';lump(0,2.5+b,-.1,.42,.8,.4,M,-.1,1);ribs(2.6+b,.3,.42,.6,4,.14);limb([0,3.2+b,0],[0,4.1+b,.3],.18,.14,M,6);lump(0,4.45+b,.35,.42,.62,.42,M,0,1);lump(0,4.25+b,.7,.25,.45+.08*sin(t*3),.16,'#ff3a6a',0,0,2.6);for(const s of[-1,1]){eye(s*.2,4.75+b,.62,.08,'#ffffff');spike(s*.28,4.9+b,.2,s*.5,.9,-.5,.1);const E=[s*1.35,2.5+b,.5],H=[s*1.1,1+.3*sin(t+(s>0?3.14:0)),1];limb([s*.38,3.1+b,0],E,.13,.09,M);limb(E,H,.09,.05,M);for(const q of[-.16,0,.16])spike(H[0]+q,H[1],H[2],q,-.7,.25,.05);leg(s*.24,1.9+b,-.1,t+(s>0?3.14:0),1,.55,.15,.14,M,-.3,.4)}for(let i=0;i<4;i++)limb([(i-1.5)*.2,3+b,-.35],[(i-1.5)*.34+.1*sin(t+i),.9+b,-1-.2*sin(t+i)],.12,.02,'#4a2a3a',4)},
    // Burner: a charred lizard that breathes fire out of its tail
    flamer(t){const b=.08*sin(t*2),w=.22*sin(t),C_='#1d1517',H='#ff6a1e';lump(0,1.1+b,.3,.72,.62,1.35,C_,0,1);lump(w*.4,1.1+b,-1.1,.58,.54,1,C_,0,1);for(const[x,y,z]of[[.5,1.5,.6],[-.5,1.45,.1],[.45,1.45,-.7],[-.4,1.5,-1.1],[0,1.72,.4],[0,1.66,-.5]])lump(x,y+b,z,.16,.1,.3,H,0,0,3);spine(1.65+b,1.2,-1.6,7,.5);
      limb([w*.5,1.1+b,-1.9],[w*1.6,1.35,-2.6],.34,.28,C_,6);lump(w*1.8,1.35,-2.85,.36,.36,.34,C_);lump(w*1.8,1.35,-3.02,.24,.24,.2,H,0,0,4);for(let i=0;i<5;i++){const a=i/5*TAU;spike(w*1.8+cos(a)*.28,1.35+sin(a)*.28,-3,cos(a)*.12,sin(a)*.12,-.4,.07)}
      limb([0,1.25+b,1.4],[0,1.3+b,2],.4,.3,C_,6);maw(0,1.3+b,2.45,.44,.42,.75,C_,.35+.15*sin(t),7);for(const s of[-1,1])eye(s*.3,1.66+b,2.3,.1,'#ffa02a');for(const[x,z,f]of[[1,.9,0],[-1,.9,3.14],[1,-1,3.14],[-1,-1,0]])leg(x*.55,1.1+b,z,t+f,.75,.35,.75,.2,C_,0,.4)},
    // Brute: a wall of muscle on its knuckles, with no eyes worth the name
    brute(t){const b=.16*sin(t),M='#8d7a80';lump(0,2.5+b,.5,1.35,1.2,1.3,M,-.2,1);lump(0,1.9+b,-1.3,.95,.95,1.3,M,.25,1);lump(0,2.35+b,1.45,.8,.7,.5,RAW,0,0);ribs(2.3+b,1.6,.85,.75,3,.34);spine(3.5+b,1.1,-2.2,8,.95);for(const s of[-1,1]){lump(s*1.25,2.85+b,.75,.72,.7,.72,M);for(const q of[0,1,2])spike(s*(1.3+.2*q),3.2+b-.25*q,.7-.4*q,s*.5,.75,-.2,.16)}
      maw(0,2.35+b,2.35,.62,.72,.75,M,.5+.15*sin(t*2),7);for(const s of[-1,1]){eye(s*.38,2.86+b,2.5,.1,'#ff3a1e');eye(s*.2,2.98+b,2.5,.07,'#ff3a1e');limb([s*.5,2.9+b,2],[s*1.25,3.3+b,2.5],.24,.16,BONE,5);spike(s*1.25,3.3+b,2.5,-s*.1,.3,1,.16)}
      for(const[s,f]of[[1,0],[-1,.9]]){const F=[s*1.5,Math.max(.1,.7*sin(t+f)),1.5-1.3*cos(t+f)],J=[s*1.85,1.5+b,.7-.55*cos(t+f)];limb([s*1.3,2.7+b,.8],J,.46,.36,M,6);limb(J,F,.44,.34,M,6);lump(F[0],F[1]+.2,F[2],.42,.34,.46,RAW);for(const q of[-.24,0,.24])spike(F[0]+q,F[1]+.15,F[2]+.3,0,-.1,.5,.1)}leg(.65,1.8+b,-1.5,t+3.3,.95,.5,.25,.4,M,.5,.5);leg(-.65,1.8+b,-1.5,t+4.2,.95,.5,.25,.4,M,.5,.5)},
    // Shellback: nothing gets through the plates
    plated(t,bare){const b=.07*sin(t*2),S1='#8fa0a6',S2='#5c6b74';if(bare){lump(0,1.55+b,-.3,1.05,.95,1.9,RAW,0,1,1.5);ribs(1.6+b,1.1,1,.85,6,.45);for(const[x,y,z]of[[.5,2.2,.4],[-.4,2.3,-.5],[.3,2.2,-1.2]])lump(x,y+b,z,.3,.22,.34,'#d8484a')}
      else{lump(0,1.5+b,-.3,1.25,1,2,DARK,0,1);for(let i=0;i<5;i++){const z=1.35-i*.8,r=1.3+.22*sin(i*.8+.4);lump(0,1.75+b,z,r*1.06,1.02+.14*sin(i*.8+.3),.56,i%2?S2:S1,-.25,1);for(const s of[-1,0,1])spike(s*r*.72,2.3+b+(s?0:.42),z-.1,s*.35,.5,-.35,.17)}for(const s of[-1,1])lump(s*1.25,1.15+b,-.3,.2,.42,1.9,S1)}
      maw(0,1.25+b,2.15,.5,.5,.6,SKIN,.4,6);for(const s of[-1,1]){eye(s*.34,1.66+b,2.25,.09,'#7ae0ff');limb([s*.6,1.1+b,1.9],[s*1.15,1.1+b+.1*sin(t*2),2.7],.2,.17,S1);spike(s*1.15,1.1+b+.1*sin(t*2),2.7,-s*.75,-.1,.75,.2)}
      for(let i=0;i<3;i++)for(const s of[-1,1])leg(s*.9,1.15+b,1.1-i*1.25,t+i*2.1+(s>0?3.14:0),.6,.35,.75,.2,DARK,0,.35)},
    // Shrieker: skin stretched over fingers
    gyro(t){const f=sin(t),W='#6a2a30';lump(0,0,0,.42,.4,1,SKIN,0,1);ribs(0,.5,.42,.4,3,.3);maw(0,.2,1.15,.34,.4,.5,SKIN,.6,5);for(const s of[-1,1]){eye(s*.22,.52,1.15,.1,'#ff3a5a');spike(s*.2,.5,.9,s*.25,.7,-.3,.12);const a=[s*.35,.25,.5],e=[s*2.1,.5+f*1.1,.9],w=[s*4.3,.3+f*2.1,-.2],q=[s*3.2,.2+f*1.5,-1.5],h=[s*1.5,.1+f*.6,-1.7],z=[s*.3,0,-.8];limb(a,e,.1,.07,BONE,4);limb(e,w,.07,.02,BONE,4);limb(e,q,.05,.02,BONE,4);limb(e,h,.05,.02,BONE,4);ink_(W,1.4);for(const[u,v,o]of[[e,w,q],[e,q,h],[a,e,h],[a,h,z]]){tri(u,v,o);tri(u,o,v)}limb([s*.2,-.2,-.5],[s*.35,-.9,-1],.08,.05,SKIN,4);for(const k of[-.1,.1])spike(s*.35+k,-.9,-1,k,-.35,.15,.05)}limb([0,0,-.9],[.2*cos(t),0,-2.5],.12,.02,SKIN,4)},
    // Lasher: its tail is a tongue with a hook on the end
    harpoon(t){const b=.09*sin(t*2),w=.18*sin(t),M='#9a5a6e';lump(0,1.25+b,.35,.75,.72,1.25,M,0,1);lump(0,1.3+b,-1,.6,.6,.95,M,.1,1);ribs(1.3+b,1,.76,.66,4,.42);spine(1.9+b,1.2,-1.2,6,.5);const Q=[[0,1.5,-1.7],[w,2.5,-2.3],[w*1.6,3.2,-1.9],[w*2,3.3,-2.5],[w*2,2.3,-2.9]];for(let i=0;i<4;i++)limb(Q[i],Q[i+1],.3-i*.045,.26-i*.045,i%2?'#d8788a':'#c8607a',6,1.2);spike(w*2,2.3,-2.9,0,-.7,-.5,.2);spike(w*2,2.3,-2.9,.35,-.2,-.3,.12);spike(w*2,2.3,-2.9,-.35,-.2,-.3,.12);
      limb([0,1.5+b,1.3],[0,1.7+b,1.9],.38,.28,M,6);maw(0,1.7+b,2.4,.5,.55,.7,M,.6+.2*sin(t),7);for(let i=0;i<3;i++)for(const s of[-1,1])eye(s*(.18+.14*i),2.2+b-.12*i,2.45-.2*i,.07,'#ff8aff');for(const[x,z,f]of[[1,.9,0],[-1,.9,.8],[1,-1,3.1],[-1,-1,3.9]])leg(x*.55,1.3+b,z,t+f,.9,.45,.4,.22,M,z>0?-.35:.4,.4)},
    // Hoarder: a thief with its loot sewn to its back
    magpie(t){const b=.13*sin(t),G_='#d8a63a';lump(0,1.15+b,0,.45,.48,1,G_,0,1,1.3);lump(0,1.95+b,-.55,.85,.85,.85,'#7a5638',0,1);for(const[x,y,z,c]of[[.4,2.5,-.3,'#ffe08a'],[-.5,2.3,-.7,'#ffd24a'],[.1,2.75,-.8,'#ffe08a'],[.65,2,-.9,'#8fe0e8'],[-.6,2,-.2,'#ffd24a']])lump(x,y+b,z,.2,.2,.2,c,0,0,2.2);limb([0,1.3+b,.8],[0,1.5+b,1.3],.22,.16,G_);maw(0,1.5+b,1.6,.28,.32,.42,G_,.5,5);for(const s of[-1,1]){eye(s*.18,1.78+b,1.65,.08,'#ffffff');spike(s*.2,1.7+b,1.35,s*.5,.6,-.3,.1)}for(const[x,z,f]of[[1,.6,0],[-1,.6,.7],[1,-.8,3.1],[-1,-.8,3.8]])leg(x*.34,1.15+b,z,t+f,.85,.5,.25,.15,G_,z>0?-.3:.4)},
    // Gorger: a slow giant that has swallowed half a trade caravan
    hauler(t){const b=.1*sin(t*2),M='#6f6a5c';lump(0,2.7+b,2.2,1.5,1.45,2.3,M,0,1);lump(0,2.9+b,-1.4,1.9,1.8,2.9,M,0,1);lump(0,2.5+b,-4.4,1.2,1.2,1.6,M,0,1);lump(0,1.9+b,-1.2,1.6,1.3,2.6,RAW,0,1,1.2);for(let i=0;i<9;i++)spike(0,4.2+b+.5*sin(i*.38),3-i*1,0,1,-.5,.28);for(const s of[-1,1])for(const[y,z,c]of[[3.4,-.5,'#e0b04a'],[2.9,-2.2,'#4f8d86'],[3.5,-2.8,'#c2452d'],[2.6,.3,'#e0b04a']])lump(s*1.6,y+b,z,.5,.5,.5,c,.4,0,1.2);
      limb([0,3+b,3.8],[0,2.9+b,5],.9,.7,M,7);maw(0,2.8+b,5.7,.95,1,1.2,M,.6+.2*sin(t),9);for(const s of[-1,1]){eye(s*.7,3.7+b,5.7,.14,'#ffe08a');eye(s*.85,3.4+b,5.3,.1,'#ffe08a');limb([s*.7,2.5+b,5.2],[s*1.7,2+b,6.4],.26,.16,BONE);spike(s*1.7,2+b,6.4,-s*.6,.5,1,.16)}for(let i=0;i<3;i++)for(const s of[-1,1])leg(s*1.3,2.4+b,3-i*3,t+i*2.1+(s>0?3.14:0),1,.6,.55,.5,M,.2,.6)},
    // the Titan: most of a graveyard, moving
    rig(t){const A='#7b6a70',Z=[6.5,3.2,0,-3.2,-6.4,-9.4];Z.forEach((z,i)=>{const b=.28*sin(t-i*.8),r=i===5?1.5:2.3-.1*Math.abs(i-2),x=.3*sin(t-i*.9);lump(x,3.1+b,z,r,r*.92,2.1,i%2?A:'#5d4d56',0,1);lump(x,3.5+b,z+.3,r*1.1,r*.88,.85,'#cfc3a6',-.3,1,.8);ribs(3+b,z+.4,r*.98,r*.9,2,.8);for(const s of[-1,1]){spike(x+s*r*.8,4.4+b,z,s*1.3,1.5,-.6,.32);const f=t*1+i*1.7+(s>0?3.14:0),F=[x+s*4,Math.max(.05,1.1*sin(f)),z-1.3*cos(f)],J=[x+s*3.5,3.7+b,z+.5*cos(f)];limb([x+s*r*.7,2.8+b,z],J,.5,.36,DARK,6);limb(J,F,.36,.05,BONE,5)}});
      const b=.28*sin(t);limb([0,3.1+b,7.6],[0,3.2+b,9],1.9,1.9,A,9);lump(0,3.2+b,9.3,1.55,1.55,.6,GUM,0,1,1.6);lump(0,3.2+b,9.75,.8,.8,.3,'#ff6a2a',0,0,2.6);for(let i=0;i<14;i++){const a=i/14*TAU,o=.25*sin(t*2);spike(cos(a)*1.85,3.2+b+sin(a)*1.85,9,-cos(a)*(.75-o),-sin(a)*(.75-o),1.5,.24);spike(cos(a)*1.3,3.2+b+sin(a)*1.3,9.4,-cos(a)*.6,-sin(a)*.6,.5,.14)}for(const s of[-1,1])for(let i=0;i<4;i++)eye(s*(1.1+.28*i),4.9+b-.34*i,8.5-.1*i,.2-.02*i,'#ff3a1e');limb([0,3+b,-10.5],[1.2*sin(t),2.4,-13.5],1,.1,A,6)},
    // Spitter nest: throats growing out of a mound
    turret(t){lump(0,.5,0,1.25,.75,1.25,RAW,0,1);lump(.5,.9,-.4,.6,.5,.6,SKIN);for(const[x,h,s]of[[-.45,1.5,0],[.45,1.8,2],[0,2.3,4]]){const w=.14*sin(t+s);limb([x*.7,.8,-.1],[x+w,h,.35],.3,.2,SKIN,6);limb([x+w,h,.35],[x+w*1.4,h+.12,1.1],.22,.24,SKIN,6);lump(x+w*1.4,h+.12,1.25,.24,.24,.2,'#8fe03a',0,0,2.6);for(let i=0;i<5;i++){const a=i/5*TAU;spike(x+w*1.4+cos(a)*.22,h+.12+sin(a)*.22,1.15,cos(a)*.08,sin(a)*.08,.42,.06)}eye(x+w,h+.3,.5,.09,'#c8ff4a')}},
    // the Heart: still beating
    depot(t){const g=1+.07*Math.max(0,sin(t))+.05*Math.max(0,sin(t-.9));lump(0,2.9,0,2.1*g,2.4*g,2*g,'#b0201f',.1,1,1.3);lump(.9,4.3,.2,1*g,1.1*g,1*g,'#8a1a1c',0,1,1.3);lump(-.9,4.5,-.1,.9*g,1*g,.9*g,'#c2352f',0,1,1.3);for(const[x,z]of[[1,.3],[-.8,.5],[.1,-1]])limb([x*.6,5,z*.6],[x*1.6,7,z*1.6],.45,.3,'#6a1a2a',6);for(let i=0;i<7;i++){const a=i/7*TAU;limb([cos(a)*1.9*g,3.4,sin(a)*1.8*g],[cos(a+.3)*1.9*g,1.6,sin(a+.3)*1.8*g],.1,.07,'#ff7a5a',4,1.8);limb([cos(a)*1.3,1.2,sin(a)*1.3],[cos(a)*3.3,.05,sin(a)*3.3],.4,.12,RAW,5)}},
  };
  // ---- poses. A kind has N of them, near and far versions; a mesh shows one on its way to the next, so the stride is smooth at any speed ----
  const made={},base={},geos={};
  function data(k,i,d){const key=k+d,l=made[key]||(made[key]=[]);if(l[i])return l[i];const b0=base[key];seed=4711;D=d;B={p:[],c:[],s:[],i:[],e:[],o:0,l:0,first:!b0,ref:b0?b0.ref:[]};const bare=k==='bare';KINDS[bare?'plated':k](i/N*TAU,bare);const q=B;B=null;
    const g=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(q.p,3);if(!b0){base[key]={ref:q.ref,c:new T.Float32BufferAttribute(q.c,3),s:new T.Float32BufferAttribute(q.s,4),i:new T.Uint16BufferAttribute(q.i,1)}}
    g.setAttribute('position',pos);g.setIndex(base[key].i);g.computeVertexNormals();const n=g.attributes.normal.array,a=new Int8Array(pos.count*4);for(let j=0;j<pos.count;j++)for(let c=0;c<3;c++)a[j*4+c]=Math.round(n[j*3+c]*127);g.computeBoundingSphere();return l[i]={p:pos,n:new T.BufferAttribute(a,4,true),b:g.boundingSphere}}
  function shape(k,i,d=1){const key=k+d,l=geos[key]||(geos[key]=[]);if(l[i])return l[i];const A=data(k,i,d),Z=data(k,(i+1)%N,d),o=base[key],g=new T.BufferGeometry();g.setIndex(o.i);g.setAttribute('position',A.p);g.setAttribute('normal',A.n);g.setAttribute('aP2',Z.p);g.setAttribute('aN2',Z.n);g.setAttribute('color',o.c);g.setAttribute('sk',o.s);g.boundingSphere=A.b.clone();g.boundingSphere.radius*=1.25;return l[i]=g}
  // wet skin: blotches, veins, pores and a sheen. Each monster has its own copy so each can be in its own place in its stride
  const TEX=Car.US.uTex.value;
  function hide_(c){const m=patch(new T.MeshStandardMaterial({vertexColors:true,color:c,metalness:0})),was=m.onBeforeCompile;m.R={uMix:{value:0},uRun:{value:new T.Vector2()}};
    m.onBeforeCompile=(s,r)=>{was.call(m,s,r);Object.assign(s.uniforms,m.R,{uTex:{value:TEX}});
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aP2;attribute vec4 aN2;attribute vec4 sk;uniform float uMix;uniform vec2 uRun;varying vec4 vS;').replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(mix(normal,aN2.xyz,uMix));')
        .replace('#include <begin_vertex>','vec3 transformed=mix(position,aP2,uMix);vS=sk;{float h=smoothstep(.35,1.5,transformed.y);transformed.y+=h*uRun.x*(.16-.05*transformed.z*transformed.z);transformed.z*=1.-uRun.x*.07+uRun.y*.07;transformed.y*=1.-uRun.y*.09*h;}');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vS;uniform sampler2D uTex;').replace('#include <color_fragment>',`#include <color_fragment>
vec3 tA=texture2D(uTex,vS.xy*.55+vS.z*.31).rgb,tB=texture2D(uTex,vS.zy*1.3+vS.x*.47+.3).rgb;float glow_=max(max(vColor.r,vColor.g),vColor.b),fl=vS.w*(1.-smoothstep(1.3,1.8,glow_));
float ve=1.-smoothstep(.0,.05,abs(tA.r-.5)),v2=1.-smoothstep(0.,.045,abs(tB.r-.46));vec3 sk0=diffuseColor.rgb;sk0*=.68+.5*tA.r+.24*(tB.g-.5);sk0=mix(sk0,sk0*vec3(.5,.2,.26),(ve*.75+v2*.4)*fl);sk0=mix(sk0,sk0*vec3(1.15,.62,.58),smoothstep(.62,.9,tB.r)*.6*fl);sk0*=mix(1.-.3*smoothstep(.6,.9,tB.g),1.,fl);diffuseColor.rgb=mix(sk0,diffuseColor.rgb,smoothstep(1.5,2.2,glow_));`)
        .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(mix(.5,.3+.34*tA.r,fl)+(tB.g-.5)*.2,.12,1.);')
        .replace('#include <normal_fragment_maps>','{float hg=(tB.g*.45+tB.r*.35+ve*.5*fl+v2*.25*fl)*(.6+.4*fl);vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float de=dot(sx,r1)*faceDirection;normal=normalize(abs(de)*normal-sign(de)*(dFdx(hg)*r1+dFdy(hg)*r2)*.022*clamp(1.4-length(vViewPosition)*.03,0.,1.));}')
        .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*smoothstep(1.2,2.,glow_)*.3+vColor.rgb*.04;')};
    m.customProgramCacheKey=()=>'beast';Light.skin(m);Car.track(m);return m}
  // made ahead of time, one a tick, so nothing stutters when a new kind turns up
  {const l=[];for(const k of['buggy','biker','mite','leaper','mother','worm','wailer','gunner','bomber','brute','flamer','plated','bare','gyro','harpoon','turret','depot','magpie','hauler','rig'])for(const d of[1,0])for(let i=0;i<N;i++)l.push([k,i,d]);const go=()=>{const q=l.shift();if(q){shape(...q);let ms=12;try{if(G.mode==="run")ms=30}catch(e){}setTimeout(go,ms)}};setTimeout(go,600)}
  const keyOf=e=>e.type==='plated'&&e.bare?'bare':e.type;
  // called once a step for everything alive. Racers are the only ones still in cars
  function pose(e,dt){
    if(e.car){if(e.m.geometry!==CAR[e.type])e.m.geometry=CAR[e.type];return}
    const K=e.K,v=Math.hypot(e.vx,e.vz),st=K.still?.55:K.fly?2.1:K.road?clamp(v/11,.25,1.6):v<.6?0:Math.min(4.3,(.9+v*.062)*(K.r>2?.72:K.r<1.1?1.25:1));e.gp=((e.gp??e.ph)+dt*st)%1;
    const u=e.gp*N,i=Math.min(N-1,u|0),far=Math.hypot(e.x-p.x,e.z-p.z)>(e.m.scale.x*K.r>2.5?75:42)*(G.foes.length>12?.62:1),g=shape(keyOf(e),i,far?0:1),M=e.m.material.R;if(e.m.geometry!==g)e.m.geometry=g;
    // one bound a stride: gathered, then stretched out flat. The faster it goes the lower and longer it runs
    if(M){const q=K.still||K.fly||K.road?0:clamp(v/34,0,1),w=e.gp*TAU;M.uMix.value=u-i;M.uRun.value.set(q*sin(w+.6)+(v<.6&&!K.fly?.35*sin(G.t*2.3+e.ph):0),q*.8);if(q>0&&!(e.tum>0)){e.m.position.y+=q*Math.min(.3,K.r*.12)*(.5+.5*sin(w*1+2.2));e.m.rotation.x+=q*.075*cos(w+.6);e.m.rotation.z-=clamp(e.w||0,-1.5,1.5)*.13*q;
      // a claw full of dirt every time the hind feet hit
      if(w<(e.lw||0)&&!far&&v>12)for(let n=0;n<4;n++)puff(e.x-Math.sin(e.h)*K.r*.7+rr2(.6),e.y+.15,e.z-Math.cos(e.h)*K.r*.7+rr2(.6),{life:.5,vx:e.vx*.45+rr2(3),vz:e.vz*.45+rr2(3),vy:3+Math.random()*3,g:13,s:.16,s1:.3,a:.9,c:'#5d3d2a'});e.lw=w}}
    // clawing out of the ground
    if(e.rise>0){e.rise-=dt;const q=Math.max(0,e.rise)/.5;e.m.position.y-=q*q*(K.r*1.5);if(Math.random()<dt*50)puff(e.x+rr2(1.4),e.y+.3,e.z+rr2(1.4),{life:.8,s:.7,s1:3,a:.6,vy:3+Math.random()*4,g:5,vx:rr2(3),vz:rr2(3),c:'#8a5a3c'})}
    // under the ground: only the dirt it throws up gives it away
    if(e.dig){e.m.position.y-=3.6;if(Math.random()<dt*60)puff(e.x+rr2(1.6),e.y+.2,e.z+rr2(1.6),{life:.9,s:.9,s1:2.6,a:.75,vy:3+Math.random()*3,g:7,vx:rr2(3),vz:rr2(3),c:'#7a4f35'})}
    // a lunge: it leaves the ground to get at you
    if(e.atk>0&&!K.solo&&e.tum<=0){const d=Math.hypot(e.x-p.x,e.z-p.z);if(d<15&&!(e.jmp>0)&&d>5)e.jmp=.5}if(e.jmp>0){e.jmp-=dt;const q=Math.sin(Math.max(0,e.jmp)/.5*3.14);e.m.position.y+=q*1.1;e.m.rotation.x-=q*.35}
    if(v>4&&!K.still&&!K.fly&&e.hp<e.max*.6&&Math.random()<dt*14)puff(e.x+rr2(.5),e.y+1,e.z+rr2(.5),{life:.5,s:.2,s1:.12,a:1,g:16,vy:2,vx:e.vx*.5,vz:e.vz*.5,c:'#a80d10',k:1.4})}
  function clay(f){P=[];K_=[];seed=4711;f({lump,limb,spike,ribs,spine,eye,tri,ink:ink_});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K_,3));g.computeVertexNormals();g.computeBoundingSphere();return g}
  // no two alike: a little bigger or smaller, and skin that suits the land it lives in
  const HIDE=['#ffffff','#f0c89a','#d8e0ff','#ff9a7a','#9a9098','#b8a8ff'];
  function dress(e){if(e.car){e.m.material=MAT;e.m.geometry=CAR[e.type];return}const fixed=e.K.still||e.type==='rig'||e.type==='magpie',m=e.m.skin||(e.m.skin=hide_('#ffffff'));m.color.set(fixed||Math.random()<.35?'#ffffff':HIDE[clamp(landAt(e.x,e.z),0,4)+1]);e.m.material=m;if(!fixed)e.m.scale.setScalar(.86+Math.random()*.34);e.m.geometry=shape(keyOf(e),0)}
  return{clay,pose,dress,shape,KINDS,N};
})();

// ---- what comes out of them ----
const Gore=(()=>{
  const TAU=6.2832,full=()=>OPT.gore!==0,RED_=['#b30d10','#8a080c','#d01a1a','#6a0509'];
  const ico=(r,c,x=0,y=0,z=0,sx=1,sy=1,sz=1)=>{const g=new T.IcosahedronGeometry(r,0);g.scale(sx,sy,sz);return[g,c,x,y,z]},tube=(l,r,c,x=0,y=0,z=0,rx=0,rz=0)=>[C(r,r,l,5),c,x,y,z,rx,0,rz];
  const KIT=[
    build([ico(.34,'#a3161a',0,0,0,1.2,.7,1),ico(.2,'#d8484a',.24,.08,.1),ico(.17,'#6a0a0e',-.22,.05,-.1)],.2),
    build([tube(.9,.07,'#e6dcc0'),ico(.14,'#e6dcc0',.06,.46),ico(.14,'#e6dcc0',-.06,.48),ico(.13,'#d8c8a4',.06,-.46),ico(.15,'#a3161a',0,-.5)],.1),
    build([tube(.8,.06,'#e6dcc0',0,.3,0,1.57),...[-.3,-.1,.1,.3].flatMap(z=>[tube(.55,.035,'#e6dcc0',.24,.12,z,0,.9),tube(.55,.035,'#e6dcc0',-.24,.12,z,0,-.9)]),ico(.24,'#8a1216',0,.08,0,1,.7,1.5)],.1),
    build([0,1,2,3,4,5].map(i=>ico(.13,i%2?'#d8687a':'#b8405a',Math.sin(i*1.3)*.16,Math.cos(i*1.7)*.08,i*.17-.42)),.15),
    build([tube(.65,.13,'#b9a6a0',0,.25),ico(.16,'#a3161a',0,.6),tube(.55,.08,'#b9a6a0',0,-.25,.16,-.6),...[-.1,0,.1].map(x=>[new T.ConeGeometry(.035,.3,4),'#e6dcc0',x,-.5,.42,1.9])],.1),
    build([ico(.2,'#f4ead8'),ico(.11,'#ffcf3a',0,0,.13),ico(.05,'#120808',0,0,.22),tube(.3,.04,'#a3161a',0,0,-.28,1.57)],.05)],M=34;
  const sets=KIT.map(g=>{const m=new T.InstancedMesh(g,MAT,M);m.count=0;m.frustumCulled=false;scene.add(m);return{m,l:[],n:0}}),m4=new T.Matrix4(),q_=new T.Quaternion(),e_=new T.Euler(),v_=new T.Vector3(),s_=new T.Vector3();
  function bit(k,x,y,z,vx,vy,vz,s){const S_=sets[k];let b;if(S_.l.length<M){b={};S_.l.push(b)}else b=S_.l[S_.n=(S_.n+1)%M];Object.assign(b,{x,y,z,vx,vy,vz,s,rx:Math.random()*6,ry:Math.random()*6,wx:rr2(12),wy:rr2(12),t:3.2+Math.random()*1.6,hit:0})}
  // ---- stains: on the ground, where they stay until newer ones need the room ----
  const blot=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=seeded(99);g.fillStyle='#fff';const dot=(x,y,q)=>{g.beginPath();g.arc(x,y,q,0,TAU);g.fill()};g.beginPath();for(let i=0;i<=40;i++){const a=(i%40)/40*TAU,q=23+5*Math.sin(a*3+1)+4*Math.sin(a*5+2)+3*Math.sin(a*9);g[i?'lineTo':'moveTo'](64+Math.cos(a)*q,64+Math.sin(a)*q)}g.fill();
    for(let i=0;i<19;i++){const a=r()*TAU,l=26+r()*r()*40,w=2+r()*5,c_=Math.cos(a),s=Math.sin(a);g.beginPath();g.moveTo(64+c_*16-s*w*1.6,64+s*16+c_*w*1.6);g.quadraticCurveTo(64+c_*l*.6-s*w*.3,64+s*l*.6+c_*w*.3,64+c_*l,64+s*l);g.quadraticCurveTo(64+c_*l*.6+s*w*.3,64+s*l*.6-c_*w*.3,64+c_*16+s*w*1.6,64+s*16-c_*w*1.6);g.fill();if(r()<.6)dot(64+c_*Math.min(61,l+3+r()*6),64+s*Math.min(61,l+3+r()*6),.7+r()*1.8)}
    dot(64,64,22);return c})(),tex=new T.CanvasTexture(blot);
  const SM=()=>patch(new T.MeshLambertMaterial({map:tex,color:'#7c0509',transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8})),flat=new T.PlaneGeometry(1,1);flat.rotateX(-1.5708);
  const SN=90,marks=new T.InstancedMesh(flat,SM(),SN);marks.count=0;marks.frustumCulled=false;marks.renderOrder=1;scene.add(marks);let mn=0;const grow=[],up=new T.Vector3(0,1,0),nrm=new T.Vector3(),spin=new T.Quaternion();
  function lay(q,f){nrm.set(terrain(q.x-.8,q.z)-terrain(q.x+.8,q.z),1.6,terrain(q.x,q.z-.8)-terrain(q.x,q.z+.8)).normalize();q_.setFromUnitVectors(up,nrm).multiply(spin.setFromAxisAngle(up,q.a));marks.setMatrixAt(q.i,m4.compose(v_.set(q.x,terrain(q.x,q.z)+.07,q.z),q_,s_.set(q.w*f,1,q.l*f)));marks.instanceMatrix.needsUpdate=true}
  function stain(x,z,w,l=w,a=Math.random()*TAU){const q={x,z,w,l,a,i:mn,t:0};mn=(mn+1)%SN;marks.count=Math.max(marks.count,q.i+1);for(let i=grow.length-1;i>=0;i--)if(grow[i].i===q.i)grow.splice(i,1);grow.push(q);lay(q,.3)}
  // ---- on your own car ----
  const ON=44,paint_=new T.InstancedMesh(new T.PlaneGeometry(1,1),SM(),ON);paint_.count=0;paint_.frustumCulled=false;hero.add(paint_);let pn=0;const ray=new T.Raycaster(),zed=new T.Vector3(0,0,1),inv=new T.Matrix4();
  function smear(n){if(!full()||!hero.visible)return;hero.updateMatrixWorld();inv.copy(hero.matrixWorld).invert();for(let i=0;i<n;i++){const top=Math.random()<.45,o=v_.set(rr2(.85),top?3:.45+Math.random()*.7,top?.6+Math.random()*1.5:5).applyMatrix4(hero.matrixWorld),d=s_.set(0,top?-1:0,top?0:-1).transformDirection(hero.matrixWorld);ray.set(o,d);ray.far=5;const h=ray.intersectObject(hero,false)[0];if(!h)continue;const pt=h.point.applyMatrix4(inv);nrm.copy(h.face.normal);q_.setFromUnitVectors(zed,nrm).multiply(spin.setFromAxisAngle(zed,Math.random()*6));const s=.3+Math.random()*.5;paint_.setMatrixAt(pn,m4.compose(pt.addScaledVector(nrm,.015),q_,s_.set(s,s*(.7+Math.random()*.9),1)));pn=(pn+1)%ON;paint_.count=Math.max(paint_.count,pn||ON);paint_.instanceMatrix.needsUpdate=true}}
  // ---- on the lens: round the edges, never over the road ahead ----
  let drops=[];const red=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.drawImage(blot,0,0);g.globalCompositeOperation='source-in';const q=g.createRadialGradient(56,52,6,64,64,64);q.addColorStop(0,'#c01414');q.addColorStop(1,'#6a0408');g.fillStyle=q;g.fillRect(0,0,128,128);return c})();
  function splash(n){if(!full())return;if(OPT.view==='seat')return Splat.hit(n*1.5);for(let i=0;i<n;i++){if(drops.length>8)drops.shift();const s=Math.random()<.5?-1:1;drops.push({x:.5+s*(.27+Math.random()*.23),y:.1+Math.random()*.62,r:.05+Math.random()*.1,a:Math.random()*6,t:1.5+Math.random()*.7,f:0})}}
  function lens(g,L){for(const d of drops){const a=Math.min(1,d.t/.9)*.8,r=d.r*L.H*2*Math.min(1,.5+d.f*8),x=d.x*L.W,y=(d.y+d.f*d.f*.03)*L.H;g.globalAlpha=a;g.save();g.translate(x,y);g.rotate(d.a);g.drawImage(red,-r/2,-r/2,r,r);g.restore();const w=r*.03,h=r*.42*Math.min(1,d.f*1.4);g.fillStyle='#8a0a0c';g.beginPath();g.moveTo(x-w,y);g.lineTo(x+w,y);g.lineTo(x+w*.7,y+h);g.arc(x,y+h,w*.9,0,3.14);g.closePath();g.fill()}g.globalAlpha=1}
  // ---- a hit, and a death ----
  function spurt(x,y,z,vx=0,vz=0,n=4,k=1){for(let i=0;i<n;i++)puff(x,y,z,{life:.3+Math.random()*.3,vx:vx*.6+rr2(6*k),vy:2+Math.random()*5*k,vz:vz*.6+rr2(6*k),g:20,s:.24*k,s1:.1,a:1,c:RED_[i%3],k:1.7})}
  // k: size. vx,vz: which way it all goes
  function burst(e,k=1,hit=false){
    const f=full()?1:.4,x=e.x,y=e.y+e.K.r*.55,z=e.z,vx=e.vx*.55+(hit?p.vx*.5:0),vz=e.vz*.55+(hit?p.vz*.5:0),d=Math.hypot(x-p.x,z-p.z),acid=e.type==='bomber';
    puff(x,y,z,{life:.11,s:3.2*k,s1:5*k,a:.9,add:.8,c:'#ff8a70',k:1.8});
    for(let i=0,n=(12+12*k)*f;i<n;i++){const a=Math.random()*TAU,r=(3+Math.random()*9)*Math.sqrt(k);puff(x+rr2(.5*k),y+rr2(.5),z+rr2(.5*k),{life:.55+Math.random()*.6,vx:vx+Math.cos(a)*r,vy:4+Math.random()*11*Math.sqrt(k),vz:vz+Math.sin(a)*r,g:22,s:(.28+Math.random()*.34)*Math.sqrt(k),s1:.1,a:1,c:RED_[i&3],k:1.8})}
    for(let i=0;i<5*f+1;i++)puff(x+rr2(k),y+rr2(.6),z+rr2(k),{life:.5+Math.random()*.45,vx:vx*.7+rr2(4),vy:1+Math.random()*3,vz:vz*.7+rr2(4),s:1.2*k,s1:4.6*k,a:.6,c:i%2?'#8a0d10':'#5a0509',k:1.5,drag:1.5});
    if(acid)for(let i=0;i<18;i++)puff(x+rr2(1),y+rr2(1),z+rr2(1),{life:.6+Math.random()*.5,vx:rr2(13),vy:4+Math.random()*9,vz:rr2(13),g:15,s:.5,s1:1.4,a:.9,add:.5,c:i%2?'#ffb02a':'#ff7a1e',k:1.8});
    if(f===1)for(let i=0,n=Math.round(k<.7?4:5+5*k);i<n;i++){const a=Math.random()*TAU,r=(2+Math.random()*7)*Math.sqrt(k);bit(i<6?i:Math.random()*5|0,x+rr2(.4*k),y+rr2(.4),z+rr2(.4*k),vx*1.1+Math.cos(a)*r,5+Math.random()*9*Math.sqrt(k),vz*1.1+Math.sin(a)*r,(.75+Math.random()*.6)*Math.pow(k,.7))}
    if(d<170&&!e.K.fly){const v=Math.hypot(vx,vz);stain(x+vx*.12,z+vz*.12,(3+Math.random()*1.6)*k*(f===1?1:.5),(3.2+Math.min(5,v*.16))*k*(f===1?1:.5),Math.atan2(vx,vz))}
    if(hit)smear(k>1?9:5);if(d<(hit?12:OPT.view==='seat'?17:9))splash(hit?k>1?5:2.4:d<9?1.3:.8)}
  function step(dt){
    for(const S_ of sets){const l=S_.l;for(let i=l.length-1;i>=0;i--){const b=l[i];if((b.t-=dt)<=0){l[i]=l[l.length-1];l.pop();continue}b.vy-=22*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.rx+=b.wx*dt;b.ry+=b.wy*dt;const y=terrain(b.x,b.z)+.14*b.s;if(b.y<y){b.y=y;if(!b.hit&&b.vy<-4&&Math.random()<.4)stain(b.x,b.z,1+Math.random()*.9);b.hit=1;b.vy*=-.38;b.vx*=.62;b.vz*=.62;b.wx*=.5;b.wy*=.5}}
      l.forEach((b,i)=>S_.m.setMatrixAt(i,m4.compose(v_.set(b.x,b.y,b.z),q_.setFromEuler(e_.set(b.rx,b.ry,0)),s_.setScalar(b.s*1.25*Math.min(1,b.t*2)))));S_.m.count=l.length;S_.m.visible=l.length>0;S_.m.instanceMatrix.needsUpdate=true}
    for(let i=grow.length-1;i>=0;i--){const q=grow[i];q.t+=dt;lay(q,Math.min(1,.3+q.t*6));if(q.t>.13)grow.splice(i,1)}
    for(const d of drops){d.t-=dt;d.f+=dt}drops=drops.filter(d=>d.t>0)}
  function wash(){paint_.count=pn=0;drops=[];for(const S_ of sets){S_.l.length=0;S_.m.count=0}marks.count=mn=0;grow.length=0;Splat.clear()}
  return{blot,burst,spurt,stain,splash,lens,step,wash,get n(){return sets.reduce((a,q)=>a+q.l.length,0)}};
})();

// ---- on the windscreen, from the driver's seat: blood that runs, and pieces that stick until the wipers drag them off ----
const Splat=(()=>{
  const film=document.createElement('canvas'),f=film.getContext('2d'),TAU=6.2832;let W=0,H=0,mess=0,bits=[],wait=0;
  const tint=(a,b)=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.drawImage(Gore.blot,0,0);g.globalCompositeOperation='source-in';const q=g.createRadialGradient(56,50,4,64,64,62);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,0,128,128);return c};
  let RED=null;const reds=()=>RED||(RED=[tint('#b8100f','#5e0306'),tint('#8f0a0c','#4a0205'),tint('#d02018','#7a0608')]);
  // what hits the glass: a slab of meat, a loop of gut, an eye, a splinter of bone, a tooth still in its gum
  const ART=[g=>{blob(g,'#7a1014',20,15,5);blob(g,'#b52a2c',13,9,3,-3,-3);blob(g,'#e0a79c',5,3,2,-7,-5);shine(g,-5,-7)},
    g=>{g.lineCap=g.lineJoin='round';for(const[w,c]of[[13,'#5c0f1c'],[9,'#c05a6c'],[3,'#e8a0a8']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(-20,6);g.bezierCurveTo(-16,-22,0,-14,-2,2);g.bezierCurveTo(-4,18,14,18,12,0);g.bezierCurveTo(10,-12,20,-14,22,-4);g.stroke()}},
    g=>{g.strokeStyle='#8f1216';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(8,8);g.quadraticCurveTo(20,14,18,24);g.stroke();disc(g,'#f0e4cf',14);disc(g,'#d9a51e',7,-2,-1);disc(g,'#120806',3.4,-2,-1);g.strokeStyle='rgba(160,20,20,.7)';g.lineWidth=1;for(let i=0;i<6;i++){const a=i+.4;g.beginPath();g.moveTo(Math.cos(a)*13,Math.sin(a)*13);g.lineTo(Math.cos(a+.2)*8,Math.sin(a+.2)*8);g.stroke()}shine(g,-6,-6)},
    g=>{g.fillStyle='#e6dcc0';g.strokeStyle='#8a7a5a';g.lineWidth=1.4;g.beginPath();g.moveTo(-24,-5);g.lineTo(10,-4);g.lineTo(24,3);g.lineTo(8,5);g.lineTo(-22,6);g.quadraticCurveTo(-30,0,-24,-5);g.fill();g.stroke();blob(g,'#8f1216',9,8,2,-20,1)},
    g=>{blob(g,'#9a2228',15,9,3,0,6);g.fillStyle='#f0e6cc';for(const x of[-9,0,9]){g.beginPath();g.moveTo(x-5,4);g.lineTo(x,-20+Math.abs(x)*.5);g.lineTo(x+5,4);g.fill()}}];
  const disc=(g,c,r,x=0,y=0)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()},shine=(g,x,y)=>{g.fillStyle='rgba(255,240,230,.75)';g.beginPath();g.ellipse(x,y,4,1.8,-.6,0,TAU);g.fill()};
  const blob=(g,c,a,b,k,x=0,y=0)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<=24;i++){const t=i/24*TAU,q=1+Math.sin(t*3+k)*.13+Math.sin(t*5+k*2)*.08;g[i?'lineTo':'moveTo'](x+Math.cos(t)*a*q,y+Math.sin(t)*b*q)}g.fill()};
  const pics=[];const pic=i=>{if(!pics[i]){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.scale(2,2);g.translate(32,32);g.shadowColor='rgba(20,0,0,.55)';g.shadowBlur=7;g.shadowOffsetY=3;ART[i](g);pics[i]=c}return pics[i]};
  function clear(){mess=wait=0;bits=[];f.setTransform(1,0,0,1,0,0);f.clearRect(0,0,film.width,film.height)}
  // n: how much of it. The dirtier the glass already is, the less of it is new
  function hit(n){
    if(!W)return;const k=1/(1+mess*.9);if(mess<.1)wait=.6;mess=Math.min(3,mess+.28*n*k+.1);const m=Math.max(1,Math.round(n*1.6*k)),cx=W*(.5+(Math.random()-.5)*.5),cy=H*(.5+(Math.random()-.5)*.4);
    for(let i=0;i<m+2;i++){const x=i?W*(.06+Math.random()*.88):cx,y=i?H*(.1+Math.random()*.85):cy,s=H*(i?.2+Math.random()*.34:.5+.09*n),a=Math.atan2(y-H*.7,x-W/2);f.save();f.globalAlpha=.86;f.translate(x,y);f.rotate(a);f.scale(1.15+Math.random()*.5,1);const q=reds()[Math.random()*3|0];f.drawImage(q,-s/2,-s/2,s,s);f.drawImage(q,-s/2,-s/2,s,s);f.restore()}
    f.fillStyle='#8a0a0c';for(let i=0;i<n*9*k;i++){f.globalAlpha=.6+Math.random()*.4;f.beginPath();f.arc(Math.random()*W,Math.random()*H,.8+Math.random()*Math.random()*4,0,TAU);f.fill()}f.globalAlpha=1;
    for(let i=0,c=n>1?1+(Math.random()*Math.min(3,n)|0):Math.random()<.55?1:0;i<c&&bits.length<9;i++)bits.push({k:Math.random()*ART.length|0,x:W*(.1+Math.random()*.8),y:H*(.22+Math.random()*.5),s:H*(.15+Math.random()*.13),a:Math.random()*TAU,v:0,w:(Math.random()-.5)*.5,t:6+Math.random()*4,in:0,b:-1})}
  // the blade swept from a0 to a1: wipe what it crossed, and take along whatever was stuck there
  function sweep(i,b,a0,a1,r0,dir){
    if(mess<=0&&!bits.length)return;f.globalCompositeOperation='destination-out';f.fillStyle='rgba(0,0,0,.8)';f.beginPath();f.arc(b.x,b.y,b.len,a0,a1);f.arc(b.x,b.y,r0,a1,a0,true);f.fill();f.globalCompositeOperation='source-over';
    for(const c of bits){if(c.v>90)continue;
      if(c.b===i){if(dir!==c.d){c.b=-1;c.v=120;c.vx=-Math.sin(b.a)*c.d*c.q*1.4;c.vy=Math.cos(b.a)*c.d*c.q*.5;continue}const ox=c.x,oy=c.y,A=b.a+c.d*c.s*.3/c.q;c.x=b.x+Math.cos(A)*c.q;c.y=b.y+Math.sin(A)*c.q;c.a+=c.d*.05;f.strokeStyle='rgba(120,10,12,.5)';f.lineWidth=c.s*.28;f.lineCap='round';f.beginPath();f.moveTo(ox,oy);f.lineTo(c.x-Math.cos(A+1.57*c.d)*c.s*.5,c.y-Math.sin(A+1.57*c.d)*c.s*.5);f.stroke();continue}
      if(c.b>=0||c.in<.2)continue;const q=Math.hypot(c.x-b.x,c.y-b.y),a=Math.atan2(c.y-b.y,c.x-b.x);if(q<b.len&&q>r0&&a>a0-.05&&a<a1+.05){c.b=i;c.q=q;c.d=dir}}}
  // called at each turn of the wipers
  function stroke(){mess*=.42;if(mess<.13)mess=0}
  function draw(g,w,h,dt){
    if(w!==W||h!==H){W=film.width=w;H=film.height=h;bits=[];mess=0}wait-=dt;
    // the corners the blades never reach dry up and flake away
    if(dt>0&&Math.random()<dt*9){f.globalCompositeOperation='destination-out';f.fillStyle='rgba(0,0,0,'+(mess>0?.012:.07)+')';f.fillRect(0,0,W,H);f.globalCompositeOperation='source-over'}
    g.drawImage(film,0,0,W,H);
    for(let i=bits.length;i--;){const c=bits[i];c.in+=dt;c.t-=dt;if(c.v>90){c.vy+=900*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.a+=c.w*12*dt}else if(c.b<0){c.y+=(c.t<0?60:5)*dt;c.a+=c.w*dt*.4;if(Math.random()<dt*14){f.fillStyle='rgba(110,8,10,.35)';f.beginPath();f.arc(c.x,c.y-c.s*.15,c.s*.13,0,TAU);f.fill()}}
      if(c.y>H+c.s||c.x<-c.s||c.x>W+c.s||c.y<-c.s*2){bits.splice(i,1);continue}const z=c.s*(1+1.1*Math.max(0,1-c.in*9))*1.5;g.save();g.translate(c.x,c.y);g.rotate(c.a);g.drawImage(pic(c.k),-z/2,-z/2,z,z);g.restore()}}
  return{hit,sweep,stroke,draw,clear,get need(){return wait<=0&&(mess>0||bits.some(c=>c.v<90))},get mess(){return mess},get bits(){return bits.length}};
})();

// ---- the streak. Every kill rings a note higher than the last, and enough of them sets off a Blood Rush:
// guns at double speed, boost that never runs dry, and nothing small can stop you ----
const Rampage=(()=>{
  const HOLD=5,LONG=8,STEP_=[[10,'Bloodbath!'],[25,'Massacre!'],[50,'Slaughter!'],[75,'Unstoppable!'],[100,'Monster!']];
  let n=0,t=0,pop=0,meter=0,on=0,kick=0,best=0,beat=0,soft=0,rage=0;
  const begin=()=>{n=t=pop=meter=on=kick=best=beat=soft=rage=0};
  function kill(e,ram){
    if(e.K.still&&!e.name&&G.lesson)return;n=t>0?n+1:1;t=HOLD;pop=1;best=Math.max(best,n);const small=e.small&&!e.name;kick=Math.min(1,kick+(small?ram?.4:.14:.8));Sound.play.kill(n);
    if(ram&&small&&G.t-soft>.45){soft=G.t;run.slo=Math.max(run.slo,.05)}
    if(G.lesson)return;if(on>0)on=Math.min(LONG+2,on+.12);else{meter=Math.min(1,meter+(small?.04:.16)+(ram?.015:0));if(meter>=1)rush()}
    const s=STEP_.find(q=>q[0]===n)||(n>100&&n%50===0?[n,n+' dead!']:null);if(s&&on<LONG-1){Coach.shout(s[1],{c:n>=50?'#ff5a3a':'#ffd23a',big:.8,life:1.1});Sound.play.pickup();award(4+n*.3,s[1]);for(let i=0;i<22;i++)puff(p.x+rr2(2),p.y+1.4,p.z+rr2(2),{life:.9,vx:p.vx*.9+rr2(8),vy:5+Math.random()*9,vz:p.vz*.9+rr2(8),g:12,s:.34,s1:.08,a:1,add:1,c:i%2?'#ffd27a':'#ff8a3a',k:2.2})}}
  function rush(){on=LONG;meter=1;kick=1;p.tank=1;p.spent=p.rekey=false;run.slo=Math.max(run.slo,.3);Sound.play.roar(1.1);Sound.play.boost();buzz(200);Coach.shout('Blood rush!',{c:'#ff4a2a',big:1,life:1.5});shockwave_()}
  // everything small close by is thrown off its feet
  function shockwave_(){for(let i=0;i<40;i++){const a=i/40*6.283;puff(p.x+Math.cos(a)*2,p.y+.6,p.z+Math.sin(a)*2,{life:.5,vx:p.vx+Math.cos(a)*36,vz:p.vz+Math.sin(a)*36,vy:.6,s:.5,s1:1.5,a:.55,add:.35,c:'#c81408',k:1.3})}for(const e of[...G.foes])if(e.alive&&e.small&&!e.name&&!e.take&&!(e.guard&&e.pat)&&Math.hypot(e.x-p.x,e.z-p.z)<13)hurtFoe(e,1e5,true)}
  function step(dt){
    pop*=Math.exp(-9*dt);kick*=Math.exp(-5*dt);if(t>0&&(t-=dt)<=0)n=0;if(on>0){on-=dt;beat+=dt*7;p.tank=Math.max(p.tank,.5);p.spent=false;if(!p.dead)p.hull=Math.min(p.maxHull,p.hull+dt*p.maxHull*.03);meter=Math.max(0,on/LONG);if(on<=0){on=0;meter=0}}else if(t<=0)meter=Math.max(0,meter-dt*.025);if(p.dead)on=0;
    const w=p.dead?0:on>0?1:1-Math.exp(-n/21);rage=w>rage?Math.min(w,rage+dt*1.4):Math.max(w,rage-dt*(p.dead?2:.13));Sound.setRage(rage)}
  // one number that jumps with every kill, above the wheel
  function draw(g,L){
    if(G.mode!=='run'||p.dead)return;const k=clamp(L.H/393,.85,1.3);
    if(on>0){const a=(.3+.14*Math.sin(beat))*Math.min(1,on)*(OPT.flash?1:.6),q=g.createRadialGradient(L.W/2,L.H/2,L.H*.5,L.W/2,L.H/2,L.W*.62);q.addColorStop(0,'rgba(255,30,0,0)');q.addColorStop(1,'rgba(255,40,0,'+a+')');g.fillStyle=q;g.fillRect(0,0,L.W,L.H)}
    if(OPT.view==='seat')return;if(n<3&&on<=0)return;const b=Pad.rect('wheel'),in_=false,x=b?b.x+b.w/2:L.W*.14,y=(in_?L.dashY:b?b.y:L.H*.6)-(in_?44:34)*k,c=on>0?'#ff5a2a':n>=50?'#ff6a3a':n>=25?'#ff9a3a':n>=10?'#ffd23a':'#fff6e0',z=(34+Math.min(16,n*.3))*k*(1+.45*pop);
    g.save();g.textAlign='center';g.lineJoin='round';g.translate(x,y);g.rotate(-.06+pop*.05);if(n>=3){g.font=z+'px "Patrick Hand SC",cursive';g.lineWidth=6*k;g.strokeStyle='#1d0a08';g.strokeText('x'+n,0,0);g.fillStyle=c;g.fillText('x'+n,0,0)}
    if(G.lesson){g.restore();return}const w=92*k,h=7*k,f=on>0?on/LONG:meter;g.fillStyle='rgba(29,10,8,.8)';g.fillRect(-w/2-2,8*k-2,w+4,h+4);g.fillStyle=on>0?(G.t*6%1<.5?'#ff5a2a':'#ffb03a'):'#c8201c';g.fillRect(-w/2,8*k,w*Math.min(1,f),h);g.font=13*k+'px "Patrick Hand SC",cursive';g.lineWidth=3*k;g.strokeText('blood rush',0,29*k);g.fillStyle='#ffd8c8';g.fillText('blood rush',0,29*k);g.restore()}
  return{begin,kill,step,draw,rush,lens:()=>1-.05*kick-(on>0?.06*Math.min(1,on):0),get rage(){return rage},get on(){return on>0},get left(){return Math.max(0,on)},get n(){return n},get best(){return best},get meter(){return meter}};
})();

// ---- seeing red: the longer the streak, the more the whole picture drains to blood red, closing in from the edges and throbbing with the music ----
const Redden=(()=>{
  const M=new T.ShaderMaterial({uniforms:{k:{value:0},e:{value:0}},depthTest:false,depthWrite:false,transparent:true,toneMapped:false,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.DstColorFactor,blendDst:T.SrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
    vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
    // what is there, times this: green and blue fade out, red stays and even brightens
    fragmentShader:'varying vec2 v;uniform float k,e;void main(){float d=smoothstep(.35,1.35,length(v*vec2(1.,.85))),a=clamp(k*.42+e*d,0.,.86);gl_FragColor=vec4(a+.22*k*(1.-d*.6)-.1*e*d,a*.1,0.,1.-a);}'}),
    q=new T.Mesh(new T.PlaneGeometry(2,2),M),s=new T.Scene(),c=new T.Camera();q.frustumCulled=false;s.add(q);
  function draw(){const r=G.mode==='run'||G.mode==='pause'?Rampage.rage:0;if(r<.03)return;const soft=OPT.flash?1:.6,b=G.mode==='run'?Sound.throb()*(OPT.flash?1:.3):0;M.uniforms.k.value=r*soft*(1+.1*b);M.uniforms.e.value=r*soft*(.62+.2*b*r);const a=renderer.autoClear;renderer.autoClear=false;renderer.render(s,c);renderer.autoClear=a}
  return{draw}})();
