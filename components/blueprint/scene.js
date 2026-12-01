// /blueprint · "Blueprint" (concept: design/blueprint/CONCEPT.md). One particle cloud of ~40k points (17k on phones)
// re-forms into a technical drawing for each section, over a faint line layer. Ported from the concept page as is:
// it drives the markup in Blueprint.tsx by id and class, so keep those in sync.
import * as THREE from "three";
import { LAND_B64, GLS_B64, COAST_B64, GED_B64, LENS } from "./data";
import { SKILLS } from "./skills";

export function startBlueprint(root) {
const ac=new AbortController(),{signal}=ac;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// dimension line shown in the Work frame for each case-study drawing
const SCENE_DIM={
  engine:'12 BILLERS · 1 ENGINE',
  hourglass:'3 RELEASES · 0 SPILL',
  events:'CORE → LAYER → 3 APPS',
  bank:'.NET MICROSERVICES · BILLER AGGREGATOR',
  soleui:'TOKENS → REACT + BLAZOR',
  travel:'REQUEST → APPROVAL → FLIGHT',
  contest:'17 COMPETITIONS · 1 PLATFORM'
};

/* ---------- reveal & split ---------- */
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
root.querySelectorAll('.sp').forEach(el=>{
  if(el.dataset.split)return;el.dataset.split='1';
  let n=0;
  const walk=node=>{[...node.childNodes].forEach(c=>{
    if(c.nodeType===3){const parts=c.textContent.split(/([ \t\n\r]+)/);const f=document.createDocumentFragment();
      parts.forEach(p=>{if(!p)return;if(/^[ \t\n\r]+$/.test(p)){f.appendChild(document.createTextNode(' '));return;}
        const w=document.createElement('span');w.className='w';const wi=document.createElement('span');wi.className='wi';wi.style.setProperty('--d',(n++*0.06)+'s');wi.textContent=p;w.appendChild(wi);f.appendChild(w);});
      c.replaceWith(f);}
    else if(c.nodeType===1&&c.tagName!=='BR')walk(c);});};
  walk(el);
});
const countUp=el=>{const to=+el.dataset.count;if(reduce){el.textContent=to;return;}const t0=performance.now();
  const f=now=>{const k=Math.min(1,(now-t0)/1400),e=1-Math.pow(1-k,3);el.textContent=Math.round(to*e);if(k<1)requestAnimationFrame(f);};requestAnimationFrame(f);};
const pend=new Set();
const reveal=el=>{el.classList.add('in');el.querySelectorAll('[data-count]').forEach(countUp);if(el.dataset.count)countUp(el);io.unobserve(el);pend.delete(el);};
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)reveal(e.target);}),{threshold:.15,rootMargin:'0px 0px -8% 0px'});
document.querySelectorAll('.sp,.fd').forEach(el=>{pend.add(el);io.observe(el);});
// the hero is the first screen: show it on load (its own --d delays stagger it), even where a short phone puts the buttons at the fold.
// two frames first, so the freshly split words paint in their hidden state and the slide-up has somewhere to start from
requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!signal.aborted)root.querySelectorAll('#home .sp,#home .fd').forEach(reveal);}));
// a fast jump (anchor link, fling) can skip an element without it ever intersecting; reveal whatever is already above the viewport
const revealPast=()=>pend.forEach(el=>{if(el.getBoundingClientRect().bottom<0)reveal(el);});

/* ---------- three ---------- */
const canvas=document.getElementById('gl');
// section order comes from the markup (content.ts SECTIONS); a drawing belongs to the section its data-scene sits in
const SEC_IDS=[...root.querySelectorAll('main > section')].map(s=>s.id);
const secOf=k=>SEC_IDS.indexOf(root.querySelector('[data-scene="'+k+'"]')?.closest('section')?.id);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
renderer.setClearColor(0x040506,1);
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(38,1,.1,100);camera.position.set(0,0,8);
const halfH=8*Math.tan(19*Math.PI/180);
let W=1,H=1,mobile=false;
const MOB=innerWidth<900||matchMedia('(pointer:coarse)').matches;
const N=MOB?17000:40000, D=MOB?1600:3200, NS=N-D, K=NS/21200;
const n=x=>Math.max(1,Math.round(x*K));
const rnd=Math.random, TAU=Math.PI*2;
const gauss=()=>{let u=0,v=0;while(!u)u=rnd();while(!v)v=rnd();return Math.sqrt(-2*Math.log(u))*Math.cos(TAU*v);};

/* land mask */
const landBits=Uint8Array.from(atob(LAND_B64),c=>c.charCodeAt(0));
const isLand=(lat,lon)=>{let r=Math.round((89-lat)/2),c=Math.round((lon+179)/2);r=Math.max(0,Math.min(89,r));c=((c%180)+180)%180;const i=r*180+c;return (landBits[i>>3]>>(7-(i&7)))&1;};
/* land samples (lat,lon in radians) for the small globes */
const landPts=[];{const M=6000;for(let i=0;i<M;i++){const y=1-2*(i+.5)/M,ph=i*2.399963;const lat=Math.asin(y),lon=((ph*180/Math.PI)%360)-180;if(isLand(lat*180/Math.PI,lon))landPts.push([lat,lon*Math.PI/180]);}}

/* glasses points */
const gRaw=new Int16Array(Uint8Array.from(atob(GLS_B64),c=>c.charCodeAt(0)).buffer);

/* builder */
class B{constructor(){this.p=new Float32Array(N*3);this.m=new Float32Array(N*2);this.i=0;this.mx=null;this.L=[];}
  tf(x,y,z){if(!this.mx)return[x,y,z];const e=this.mx;return[e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]];}
  seg(ax,ay,az,bx,by,bz,g,b){const A=this.tf(ax,ay,az),Bv=this.tf(bx,by,bz);this.L.push(A[0],A[1],A[2],Bv[0],Bv[1],Bv[2],g,b);}
  pl(P,g,b,close){for(let i=0;i<P.length-(close?0:1);i++){const a=P[i],c=P[(i+1)%P.length];this.seg(a[0],a[1],a[2],c[0],c[1],c[2],g,b);}}
  a(x,y,z,g,b){if(this.i>=NS)return;if(this.mx){const e=this.mx,X=x,Y=y,Z=z;x=e[0]*X+e[4]*Y+e[8]*Z+e[12];y=e[1]*X+e[5]*Y+e[9]*Z+e[13];z=e[2]*X+e[6]*Y+e[10]*Z+e[14];}
    const k=this.i++;this.p[k*3]=x;this.p[k*3+1]=y;this.p[k*3+2]=z;this.m[k*2]=g;this.m[k*2+1]=b;}
  ln(ax,ay,az,bx,by,bz,c,g,b,j=.006){this.seg(ax,ay,az,bx,by,bz,g,b);for(let i=0;i<c;i++){const t=rnd();this.a(ax+(bx-ax)*t+gauss()*j,ay+(by-ay)*t+gauss()*j,az+(bz-az)*t+gauss()*j,g,b);}}
  dash(ax,ay,az,bx,by,bz,c,g,b,seg=14){for(let i=0;i<seg;i++){const t0=i/seg,t1=(i+.55)/seg;this.seg(ax+(bx-ax)*t0,ay+(by-ay)*t0,az+(bz-az)*t0,ax+(bx-ax)*t1,ay+(by-ay)*t1,az+(bz-az)*t1,g,b);}for(let i=0;i<c;i++){let t=rnd();t=(Math.floor(t*seg)+rnd()*.55)/seg;this.a(ax+(bx-ax)*t,ay+(by-ay)*t,az+(bz-az)*t,g,b);}}
  ring(cx,cy,cz,r,c,g,b,plane='xz',j=.006,nl=0){const S=nl||Math.max(24,Math.min(96,Math.round(r*40))),P=[];for(let i=0;i<S;i++){const t=i/S*TAU,co=Math.cos(t)*r,si=Math.sin(t)*r;P.push(plane==='xz'?[cx+co,cy,cz+si]:[cx+co,cy+si,cz]);}this.pl(P,g,b,true);for(let i=0;i<c;i++){const t=rnd()*TAU,co=Math.cos(t)*r,si=Math.sin(t)*r;
    if(plane==='xz')this.a(cx+co+gauss()*j,cy+gauss()*j,cz+si+gauss()*j,g,b);else this.a(cx+co+gauss()*j,cy+si+gauss()*j,cz+gauss()*j,g,b);}}
  box(cx,cy,cz,w,h,d,dens,g,b){const x0=cx-w/2,x1=cx+w/2,y0=cy-h/2,y1=cy+h/2,z0=cz-d/2,z1=cz+d/2;
    const E=[[x0,y0,z0,x1,y0,z0],[x0,y1,z0,x1,y1,z0],[x0,y0,z1,x1,y0,z1],[x0,y1,z1,x1,y1,z1],[x0,y0,z0,x0,y1,z0],[x1,y0,z0,x1,y1,z0],[x0,y0,z1,x0,y1,z1],[x1,y0,z1,x1,y1,z1],[x0,y0,z0,x0,y0,z1],[x1,y0,z0,x1,y0,z1],[x0,y1,z0,x0,y1,z1],[x1,y1,z0,x1,y1,z1]];
    E.forEach(e=>{const L=Math.hypot(e[3]-e[0],e[4]-e[1],e[5]-e[2]);this.ln(...e,Math.ceil(L*dens),g,b,.004);});}
  end(meta){while(this.i<NS){const r=4+rnd()*6,t=rnd()*TAU,u=rnd()*2-1,s=Math.sqrt(1-u*u);this.a(Math.cos(t)*s*r,u*r*.7,Math.sin(t)*s*r-2,0,.12);}
    this.mx=null;for(let k=0;k<D;k++){const mm=meta(k);this.m[(NS+k)*2]=mm[0];this.m[(NS+k)*2+1]=mm[1];}
    return this;}
}
const DR=new Float32Array(D*4);for(let i=0;i<D*4;i++)DR[i]=rnd();
const sph=(lat,lon,R)=>[R*Math.cos(lat)*Math.sin(lon),R*Math.sin(lat),R*Math.cos(lat)*Math.cos(lon)];
const d2r=Math.PI/180, JLON=106.8;

/* ---------- lab models (high-detail redesigns) ---------- */
const COAST=new Int16Array(Uint8Array.from(atob(COAST_B64),ch=>ch.charCodeAt(0)).buffer);
class LM{constructor(){this.S=[];this.F=[];this.k=-1;this.d=0;this.g=0;this.mx=null;}
  T(p){if(!this.mx)return p;const v=new THREE.Vector3(p[0],p[1],p[2]).applyMatrix4(this.mx);return[v.x,v.y,v.z];}
  s(a,b,br=.9,g=this.g,sm=1){a=this.T(a);b=this.T(b);this.S.push([a[0],a[1],a[2],b[0],b[1],b[2],g,br,this.k,this.d,sm,this.w||0]);}
  f(p,br=.6,g=this.g){p=this.T(p);this.F.push([p[0],p[1],p[2],g,br,this.k,this.d,this.w||0]);}
  pl(P,br,close,g,sm){for(let i=0;i<P.length-(close?0:1);i++)this.s(P[i],P[(i+1)%P.length],br,g,sm);}
  circ(c,r,plane,n,br,g,sm){const P=[];for(let i=0;i<n;i++){const t=i/n*TAU,a=Math.cos(t)*r,b=Math.sin(t)*r;P.push(plane==='xz'?[c[0]+a,c[1],c[2]+b]:plane==='yz'?[c[0],c[1]+a,c[2]+b]:[c[0]+a,c[1]+b,c[2]]);}this.pl(P,br,true,g,sm);}
  box(c,w,h,d,br=.9,g,sm){const[x,y,z]=c,X0=x-w/2,X1=x+w/2,Y0=y-h/2,Y1=y+h/2,Z0=z-d/2,Z1=z+d/2;
    [[X0,Y0,Z0,X1,Y0,Z0],[X0,Y1,Z0,X1,Y1,Z0],[X0,Y0,Z1,X1,Y0,Z1],[X0,Y1,Z1,X1,Y1,Z1],[X0,Y0,Z0,X0,Y1,Z0],[X1,Y0,Z0,X1,Y1,Z0],[X0,Y0,Z1,X0,Y1,Z1],[X1,Y0,Z1,X1,Y1,Z1],[X0,Y0,Z0,X0,Y0,Z1],[X1,Y0,Z0,X1,Y0,Z1],[X0,Y1,Z0,X0,Y1,Z1],[X1,Y1,Z0,X1,Y1,Z1]].forEach(e=>this.s([e[0],e[1],e[2]],[e[3],e[4],e[5]],br,g,sm));}
  face(c,u,v,n,br){for(let i=0;i<n;i++){const a=rnd()-.5,b=rnd()-.5;this.f([c[0]+u[0]*a+v[0]*b,c[1]+u[1]*a+v[1]*b,c[2]+u[2]*a+v[2]*b],br);}}
}
const bez3=(p,m,q,t)=>{const u=1-t;return[u*u*p[0]+2*u*t*m[0]+t*t*q[0],u*u*p[1]+2*u*t*m[1]+t*t*q[1],u*u*p[2]+2*u*t*m[2]+t*t*q[2]];};

/* ======================= HOW I WORK: blueprint → bricks → launch ======================= */
function mBuild(){const m=new LM();const Y0=-1.0;
  /* the blueprint sheet: always there, drawn in accent (group 3) */
  m.g=3;m.k=-1;const W=3.4,Dp=2.4;
  m.pl([[-W/2,Y0,-Dp/2],[W/2,Y0,-Dp/2],[W/2,Y0,Dp/2],[-W/2,Y0,Dp/2]],.9,true,3);
  for(let i=1;i<17;i++){const x=-W/2+i*W/17;m.s([x,Y0,-Dp/2],[x,Y0,Dp/2],.16,3,0);}for(let i=1;i<12;i++){const z=-Dp/2+i*Dp/12;m.s([-W/2,Y0,z],[W/2,Y0,z],.16,3,0);}
  /* title block */
  const tb=[W/2-.75,Y0,Dp/2-.4];m.pl([[tb[0],Y0,tb[2]],[W/2-.05,Y0,tb[2]],[W/2-.05,Y0,Dp/2-.05],[tb[0],Y0,Dp/2-.05]],.7,true,3);m.s([tb[0],Y0,tb[2]+.12],[W/2-.05,Y0,tb[2]+.12],.5,3);m.s([tb[0]+.3,Y0,tb[2]+.12],[tb[0]+.3,Y0,Dp/2-.05],.5,3);
  /* floor plan, drawn line by line (keys 1..) */
  const BW=1.8,BD=1.2,x0=-BW/2-.2,z0=-BD/2;let key=1;const P=(a,b,br=1)=>{m.k=key++;m.s([a[0],Y0+.002,a[1]],[b[0],Y0+.002,b[1]],br,3);};
  P([x0,z0],[x0+BW,z0]);P([x0+BW,z0],[x0+BW,z0+BD]);P([x0+BW,z0+BD],[x0+BW*.58,z0+BD]);P([x0+BW*.42,z0+BD],[x0,z0+BD]);P([x0,z0+BD],[x0,z0]);
  P([x0+BW*.55,z0],[x0+BW*.55,z0+BD*.62]);P([x0,z0+BD*.5],[x0+BW*.3,z0+BD*.5]);
  /* door swing */
  {const c=[x0+BW*.42,z0+BD],r=BW*.16,pts=[];for(let i=0;i<=10;i++){const t=i/10*Math.PI/2;pts.push([c[0]+Math.cos(t)*r,c[1]-Math.sin(t)*r]);}m.k=key++;for(let i=0;i<10;i++)m.s([pts[i][0],Y0+.002,pts[i][1]],[pts[i+1][0],Y0+.002,pts[i+1][1]],.6,3);}
  /* dimension lines with ticks */
  m.k=key++;m.s([x0,Y0,z0-.22],[x0+BW,Y0,z0-.22],.7,3);m.s([x0,Y0,z0-.3],[x0,Y0,z0-.14],.7,3);m.s([x0+BW,Y0,z0-.3],[x0+BW,Y0,z0-.14],.7,3);
  m.k=key++;m.s([x0-.22,Y0,z0],[x0-.22,Y0,z0+BD],.7,3);m.s([x0-.3,Y0,z0],[x0-.14,Y0,z0],.7,3);m.s([x0-.3,Y0,z0+BD],[x0-.14,Y0,z0+BD],.7,3);
  const PLAN=key;
  /* bricks: running bond, course by course, along the outer walls; door and window gaps */
  m.g=0;const bl=.2,bh=.1,bw=.11,courses=9,walls=[[[x0,z0],[x0+BW,z0]],[[x0+BW,z0],[x0+BW,z0+BD]],[[x0+BW,z0+BD],[x0,z0+BD]],[[x0,z0+BD],[x0,z0]]];
  const bricks=[];
  for(let c=0;c<courses;c++){const y=Y0+bh/2+c*bh;walls.forEach((w,wi)=>{const a=w[0],b=w[1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;
      const off=(c%2)*bl/2;for(let s=-off;s<L-1e-6;s+=bl){const s0=Math.max(0,s),s1=Math.min(L,s+bl);if(s1-s0<.04)continue;const mid=(s0+s1)/2;
        if(wi===2&&c<6&&mid>L*.42&&mid<L*.58)continue;
        if((wi===0||wi===2)&&c>=3&&c<=5&&(Math.abs(mid-L*.2)<.13||Math.abs(mid-L*.8)<.13))continue;
        if(wi===1&&c>=3&&c<=5&&Math.abs(mid-L*.5)<.13)continue;
        bricks.push({c:[a[0]+ux*mid,y,a[1]+uz*mid],len:s1-s0,ux,uz,win:false});}});}
  m.w=1;bricks.forEach((br,i)=>{m.k=PLAN+i;m.d=.9;const l=br.len*.94,h=bh*.9,w=bw;const X=br.ux*l/2,Z=br.uz*l/2,NX=-br.uz*w/2,NZ=br.ux*w/2,[cx,cy,cz]=br.c;
    const C=[[cx-X-NX,cz-Z-NZ],[cx+X-NX,cz+Z-NZ],[cx+X+NX,cz+Z+NZ],[cx-X+NX,cz-Z+NZ]];
    for(const yy of[cy-h/2,cy+h/2])m.pl(C.map(q=>[q[0],yy,q[1]]),.75,true,0);C.forEach(q=>m.s([q[0],cy-h/2,q[1]],[q[0],cy+h/2,q[1]],.75));
    for(let j=0;j<10;j++){const a=rnd()-.5,b=rnd()-.5;m.f([cx+br.ux*l*a-br.uz*w*b,cy+h/2,cz+br.uz*l*a+br.ux*w*b],.3);}});
  const BRK=PLAN+bricks.length,top=Y0+courses*bh;
  /* finished walls (w=2): poured over the bricks on Ship, with window and door openings */
  m.w=2;m.k=-1;m.d=0;m.g=0;{const T=bw/2,dens=MOB?520:1100;
    walls.forEach((w,wi)=>{const a=w[0],b=w[1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,nx=-uz,nz=ux;
      const holes=[];if(wi===0||wi===2)holes.push([L*.2-.13,L*.2+.13,Y0+3*bh,Y0+6*bh],[L*.8-.13,L*.8+.13,Y0+3*bh,Y0+6*bh]);if(wi===1)holes.push([L*.5-.13,L*.5+.13,Y0+3*bh,Y0+6*bh]);if(wi===2)holes.push([L*.5-.16,L*.5+.16,Y0,Y0+6*bh]);
      const at=(s,y,o)=>[a[0]+ux*s+nx*o,y,a[1]+uz*s+nz*o];
      for(const o of[-T,T]){m.s(at(0,Y0,o),at(L,Y0,o),.9);m.s(at(0,top,o),at(L,top,o),.95);m.s(at(0,Y0,o),at(0,top,o),.9);
        holes.forEach(h=>{m.pl([at(h[0],h[2],o),at(h[1],h[2],o),at(h[1],h[3],o),at(h[0],h[3],o)],.85,h[2]>Y0);});
        const n=Math.round(L*(top-Y0)*dens);for(let i=0;i<n;i++){const s=rnd()*L,y=Y0+rnd()*(top-Y0);if(holes.some(h=>s>h[0]&&s<h[1]&&y>h[2]&&y<h[3]))continue;m.f(at(s,y,o),.42);}
        m.s(at(0,Y0+bh*.5,o),at(L,Y0+bh*.5,o),.35,0,0);}
      m.s(at(0,top,-T),at(0,top,T),.9);holes.forEach(h=>{for(const sx of[h[0],h[1]])m.s(at(sx,h[3],-T),at(sx,h[3],T),.6,0,0);});});}
  m.w=0;
  /* window frames + door frame (glow group 2 when lit) */
  m.k=BRK;m.d=.5;
  const winAt=(wi,f)=>{const w=walls[wi],a=w[0],b=w[1];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];};
  [[0,.2],[0,.8],[2,.2],[2,.8],[1,.5]].forEach(([wi,f])=>{const p=winAt(wi,f),w=walls[wi],L=Math.hypot(w[1][0]-w[0][0],w[1][1]-w[0][1]),ux=(w[1][0]-w[0][0])/L*.13,uz=(w[1][1]-w[0][1])/L*.13;
    const y0=Y0+3*bh,y1=Y0+6*bh;m.pl([[p[0]-ux,y0,p[1]-uz],[p[0]+ux,y0,p[1]+uz],[p[0]+ux,y1,p[1]+uz],[p[0]-ux,y1,p[1]-uz]],1,true,2);m.s([p[0],y0,p[1]],[p[0],y1,p[1]],.8,2);m.s([p[0]-ux,(y0+y1)/2,p[1]-uz],[p[0]+ux,(y0+y1)/2,p[1]+uz],.8,2);
    for(let j=0;j<40;j++){const a=rnd()*2-1,b=rnd();m.f([p[0]+ux*a,y0+(y1-y0)*b,p[1]+uz*a],.5,2);}});
  {const p=winAt(2,.5),y1=Y0+6*bh;m.pl([[p[0]-.16,Y0,p[1]],[p[0]-.16,y1,p[1]],[p[0]+.16,y1,p[1]],[p[0]+.16,Y0,p[1]]],1,false,2);}
  /* roof: gable, rafters, ridge (keys after bricks) */
  const R0=top,RH=.62,ov=.1,xa=x0-ov,xb=x0+BW+ov,za=z0-ov,zb=z0+BD+ov,zm=z0+BD/2;let rk=BRK+1;m.d=.9;
  for(let i=0;i<=8;i++){const x=xa+(xb-xa)*i/8;m.k=rk++;m.s([x,R0,za],[x,R0+RH,zm],.85);m.s([x,R0,zb],[x,R0+RH,zm],.85);if(i===0||i===8)m.s([x,R0,za],[x,R0,zb],.85);}
  m.k=rk++;m.s([xa,R0+RH,zm],[xb,R0+RH,zm],1);m.s([xa,R0,za],[xb,R0,za],.9);m.s([xa,R0,zb],[xb,R0,zb],.9);
  for(let j=1;j<5;j++){const t=j/5;m.s([xa,R0+RH*t,za+(zm-za)*t],[xb,R0+RH*t,za+(zm-za)*t],.4);m.s([xa,R0+RH*t,zb+(zm-zb)*t],[xb,R0+RH*t,zb+(zm-zb)*t],.4);}
  /* beacon mast on the ridge (accent, the "launch") */
  m.k=rk++;const bx=x0+BW*.7;m.s([bx,R0+RH,zm],[bx,R0+RH+.5,zm],1,15);m.circ([bx,R0+RH+.5,zm],.05,'xz',16,1,15);
  const ROOF=rk;
  /* tower crane, always standing: lattice mast, jib, counter-jib */
  m.k=-1;m.d=0;m.g=0;const cxm=x0+BW+.75,czm=z0-.15,Hm=2.1,s=.12;
  for(const[a,b] of[[-1,-1],[1,-1],[1,1],[-1,1]])m.s([cxm+a*s/2,Y0,czm+b*s/2],[cxm+a*s/2,Y0+Hm,czm+b*s/2],.9);
  for(let i=0;i<14;i++){const y0=Y0+i*Hm/14,y1=y0+Hm/14;const q=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let k=0;k<4;k++){const a=q[k],b=q[(k+1)%4];m.s([cxm+a[0]*s/2,y0,czm+a[1]*s/2],[cxm+b[0]*s/2,y0,czm+b[1]*s/2],.5);m.s([cxm+a[0]*s/2,i%2?y0:y1,czm+a[1]*s/2],[cxm+b[0]*s/2,i%2?y1:y0,czm+b[1]*s/2],.4);}}
  const JY=Y0+Hm,JL=2.6,CL=.8;
  for(const z of[-s/2,s/2]){m.s([cxm+CL,JY,czm+z],[cxm-JL,JY,czm+z],.9);}m.s([cxm+CL,JY+.12,czm],[cxm-JL,JY+.03,czm],.8);
  for(let i=0;i<26;i++){const x=cxm+CL-i*(JL+CL)/26,x2=x-(JL+CL)/26,yt=JY+.12-(i/26)*.09;m.s([x,JY,czm-s/2],[x2,yt,czm],.4);m.s([x,JY,czm+s/2],[x2,yt,czm],.4);}
  m.s([cxm,JY,czm],[cxm,JY+.45,czm],.9);m.s([cxm,JY+.45,czm],[cxm-JL*.6,JY+.05,czm],.5);m.s([cxm,JY+.45,czm],[cxm+CL,JY+.12,czm],.5);
  m.box([cxm+CL-.15,JY-.1,czm],.25,.2,.22,.9);m.box([cxm+.12,JY-.12,czm],.18,.2,.2,.8);
  m.meta={PLAN,BRK,ROOF,bricks,crane:{x:cxm,z:czm,y:JY,JL},x0,BW,z0,BD,top,RH,bx,zm};
  return m;}

/* ======================= UNIVERSITY: core → middle layer → three apps, separate flows ======================= */
function mFlow(){const m=new LM();
  /* core system: three stacked database cylinders */
  const C=[-1.85,0,0];for(let d=0;d<3;d++){const y=.45-d*.36;m.circ([C[0],y+.13,0],.48,'xz',64,1);m.circ([C[0],y-.13,0],.48,'xz',64,.7);
    for(let i=0;i<20;i++){const a=i/20*TAU;m.s([C[0]+Math.cos(a)*.48,y-.13,Math.sin(a)*.48],[C[0]+Math.cos(a)*.48,y+.13,Math.sin(a)*.48],.35);}
    for(let i=0;i<260;i++){const a=rnd()*TAU;m.f([C[0]+Math.cos(a)*.48,y+(rnd()-.5)*.26,Math.sin(a)*.48],.22);}
    m.circ([C[0],y+.13,0],.3,'xz',40,.35);}
  /* middle layer: hexagonal hub, inner core glows */
  const H=[0,0,0],hex=(r,y)=>{const P=[];for(let i=0;i<6;i++){const a=i/6*TAU+Math.PI/6;P.push([H[0]+Math.cos(a)*r,y,H[2]+Math.sin(a)*r]);}return P;};
  for(const[r,br] of[[.55,1],[.36,.7]]){const A=hex(r,.32),B=hex(r,-.32);m.pl(A,br,true,1);m.pl(B,br,true,1);A.forEach((p,i)=>m.s(p,B[i],br*.8,1));}
  for(let k=0;k<5;k++)m.pl(hex(.55,-.32+k*.16),.25,true,1,0);
  for(let i=0;i<500;i++){const r=.16*Math.cbrt(rnd()),a=rnd()*TAU,u=rnd()*2-1,q=Math.sqrt(1-u*u);m.f([Math.cos(a)*q*r,u*r,Math.sin(a)*q*r],.9,15);}
  m.circ([0,0,0],.75,'xy',72,.35,1,0);m.circ([0,0,0],.75,'yz',72,.25,1,0);
  /* three Azure apps: windows with UI */
  const APPS=[[1.9,.95,-.35],[2.15,0,.25],[1.9,-.95,-.35]];
  APPS.forEach(([x,y,z],i)=>{const w=.78,h=.52;const q=(a,b)=>[x-.02*0+0,y+b,z+a];
    m.pl([[x,y-h/2,z-w/2],[x,y-h/2,z+w/2],[x,y+h/2,z+w/2],[x,y+h/2,z-w/2]],1,true);
    m.pl([[x+.12,y-h/2,z-w/2],[x+.12,y-h/2,z+w/2],[x+.12,y+h/2,z+w/2],[x+.12,y+h/2,z-w/2]],.5,true);
    for(const[a,b] of[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]])m.s([x,y+b,z+a],[x+.12,y+b,z+a],.5);
    m.s([x-.003,y+h/2-.09,z-w/2],[x-.003,y+h/2-.09,z+w/2],.7);for(let d=0;d<3;d++)m.circ([x-.004,y+h/2-.045,z-w/2+.06+d*.05],.015,'yz',8,.8);
    for(let l=0;l<3;l++){const yy=y+h/2-.17-l*.08;m.s([x-.004,yy,z-w/2+.06],[x-.004,yy,z-w/2+.06+(.5-l*.12)],.55);}
    m.pl([[x-.004,y-h/2+.06,z+w/2-.3],[x-.004,y-h/2+.06,z+w/2-.06],[x-.004,y-h/2+.2,z+w/2-.06],[x-.004,y-h/2+.2,z+w/2-.3]],.6,true);
    for(let j=0;j<300;j++)m.f([x-.003,y+(rnd()-.5)*h,z+(rnd()-.5)*w],.12);});
  /* pipes: tube ribs along each route */
  const ROUTES=[[[C[0]+.5,.09,0],[-1.0,.09,0],[-.56,0,0]]].concat(APPS.map(a=>[[.5,a[1]*.25,0],[1.15,a[1]*.95,a[2]*.6],[a[0]-.02,a[1],a[2]]]));
  ROUTES.forEach((r,ri)=>{const N=36;for(let i=0;i<N;i++){const t=i/N,p=bez3(r[0],r[1],r[2],t),q=bez3(r[0],r[1],r[2],(i+1)/N);m.s(p,q,.3,0,0);}
    for(let i=1;i<14;i++){const t=i/14,p=bez3(r[0],r[1],r[2],t),q=bez3(r[0],r[1],r[2],t+.01);const d=new THREE.Vector3(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize();const u=new THREE.Vector3(0,1,0).cross(d).normalize(),v=d.clone().cross(u);
      const P=[];for(let k=0;k<12;k++){const a=k/12*TAU;P.push([p[0]+(u.x*Math.cos(a)+v.x*Math.sin(a))*.05,p[1]+(u.y*Math.cos(a)+v.y*Math.sin(a))*.05,p[2]+(u.z*Math.cos(a)+v.z*Math.sin(a))*.05]);}m.pl(P,.3,true,0,0);}});
  m.circ([0,-1.55,0],2.6,'xz',120,.15,0,0);
  m.meta={ROUTES,APPS,C};return m;}

/* ======================= EXPERIENCE: a spiral stair, one tread per milestone ======================= */
const MS=[['2018 – 2022','BSc Computer Science'],['2021','Freelance web developer'],['2022','Lab assistant'],['2022 – now','Software Engineer, L4'],['2025 – 2026','Freelance full-stack']];
function mStairs(){const m=new LM();const N=20,per=4,rise=.13,span=24*d2r,r0=.2,r1=1.35,th=.05,Yb=-1.45,A0=-1.6;
  const top=Yb+N*rise;
  /* central column */
  for(let i=0;i<16;i++){const a=i/16*TAU;m.s([Math.cos(a)*r0,Yb,Math.sin(a)*r0],[Math.cos(a)*r0,top+.55,Math.sin(a)*r0],.4);}
  for(let k=0;k<=8;k++)m.circ([0,Yb+k*(top+.55-Yb)/8,0],r0,'xz',24,.45);
  for(let i=0;i<N;i++){const g=Math.floor(i/per)+1,a0=A0+i*span,a1=a0+span*.96,y=Yb+(i+1)*rise;
    const arc=(r,yy,n=8)=>{const P=[];for(let k=0;k<=n;k++){const a=a0+(a1-a0)*k/n;P.push([Math.cos(a)*r,yy,Math.sin(a)*r]);}return P;};
    for(const yy of[y,y-th]){const o=arc(r1,yy),n2=arc(r0,yy,3);m.pl(o,.95,false,g);m.pl(n2,.5,false,g);m.s(o[0],n2[0],.95,g);m.s(o[o.length-1],n2[n2.length-1],.95,g);}
    for(const a of[a0,a1])m.s([Math.cos(a)*r1,y,Math.sin(a)*r1],[Math.cos(a)*r1,y-th,Math.sin(a)*r1],.8,g);
    m.s([Math.cos(a0)*r1,y-th,Math.sin(a0)*r1],[Math.cos(a0)*r1,y-rise,Math.sin(a0)*r1],.35,g);
    for(let k=1;k<4;k++)m.pl(arc(r0+(r1-r0)*k/4,y+.001,6),.16,false,g,0);
    for(let j=0;j<220;j++){const r=Math.sqrt(r0*r0+(r1*r1-r0*r0)*rnd()),a=a0+(a1-a0)*rnd();m.f([Math.cos(a)*r,y,Math.sin(a)*r],.38,g);}
    const am=(a0+a1)/2,rb=r1-.05;m.s([Math.cos(am)*rb,y,Math.sin(am)*rb],[Math.cos(am)*rb,y+.72,Math.sin(am)*rb],.55,g);}
  /* handrail and outer stringer: helices */
  const helix=(r,dy,br)=>{const P=[];for(let k=0;k<=240;k++){const t=k/240,a=A0+span*.48+t*(N-1)*span,y=Yb+rise+dy+t*(N-1)*rise;P.push([Math.cos(a)*r,y,Math.sin(a)*r]);}m.pl(P,br,false,0);};
  helix(r1-.05,.72,.9);helix(r1-.05,.68,.35);helix(r1,-.12,.5);
  /* landing at the top: today */
  m.circ([0,top+.02,0],.7,'xz',72,1,15);m.circ([0,top+.02,0],.5,'xz',56,.5,15);for(let i=0;i<300;i++){const r=.7*Math.sqrt(rnd()),a=rnd()*TAU;m.f([Math.cos(a)*r,top+.02,Math.sin(a)*r],.35,15);}
  /* floor: the lab, a round plate with a grid */
  m.circ([0,Yb,0],1.75,'xz',120,.7);m.circ([0,Yb,0],1.62,'xz',120,.25,0,0);
  for(let i=-6;i<=6;i++){const x=i*.26,h=Math.sqrt(Math.max(0,1.62*1.62-x*x));m.s([x,Yb,-h],[x,Yb,h],.12,0,0);m.s([-h,Yb,x],[h,Yb,x],.12,0,0);}
  m.meta={N,per,rise,span,r1,Yb,top,A0};return m;}

/* ======================= SATELLITE: detailed bus, folded arrays, parabolic dish, Earth below ======================= */
function mSat(){const m=new LM();
  m.mx=new THREE.Matrix4().compose(MOB?new THREE.Vector3(0,1.0,0):new THREE.Vector3(1.45,.85,0),new THREE.Quaternion().setFromEuler(new THREE.Euler(.32,-.62,-.18)),new THREE.Vector3(1,1,1).multiplyScalar(MOB?.6:.72));
  /* bus */
  const bw=.8,bh=.9,bd=1.0;m.box([0,0,0],bw,bh,bd,1);m.box([0,bh/2+.04,0],bw*.92,.08,bd*.92,.8);m.box([0,-bh/2-.03,0],bw*.9,.06,bd*.9,.7);
  for(const s of[-1,1]){for(let k=1;k<3;k++){const t=-.5+k/3;m.s([s*bw/2,-bh/2,t*bd],[s*bw/2,bh/2,t*bd],.35);m.s([s*bw/2,t*bh,-bd/2],[s*bw/2,t*bh,bd/2],.35);m.s([t*bw,-bh/2,s*bd/2],[t*bw,bh/2,s*bd/2],.35);m.s([-bw/2,t*bh,s*bd/2],[bw/2,t*bh,s*bd/2],.35);}}
  for(let i=0;i<1400;i++){const f=Math.floor(rnd()*4),a=rnd()-.5,b=rnd()-.5;const p=f<2?[(f?1:-1)*bw/2,a*bh,b*bd]:[a*bw,b*bh,(f===2?1:-1)*bd/2];m.f(p,.2);}
  /* radiator fins on +z */
  for(let i=0;i<7;i++){const x=-bw/2+.1+i*(bw-.2)/6;m.s([x,-bh/2+.12,bd/2+.001],[x,bh/2-.12,bd/2+.001],.6);}
  /* star tracker + helix antenna on top */
  m.circ([.22,bh/2+.08,.25],.07,'xz',20,.9);m.circ([.22,bh/2+.28,.25],.1,'xz',20,.9);for(let i=0;i<6;i++){const a=i/6*TAU;m.s([.22+Math.cos(a)*.07,bh/2+.08,.25+Math.sin(a)*.07],[.22+Math.cos(a)*.1,bh/2+.28,.25+Math.sin(a)*.1],.6);}
  {const P=[];for(let k=0;k<=90;k++){const t=k/90;P.push([-.22+Math.cos(t*TAU*6)*.05,bh/2+.08+t*.42,-.25+Math.sin(t*TAU*6)*.05]);}m.pl(P,.8,false);m.s([-.22,bh/2+.08,-.25],[-.22,bh/2+.55,-.25],.4);}
  /* thrusters: four nozzles under the bus */
  for(const[a,b] of[[-1,-1],[1,-1],[1,1],[-1,1]]){const c=[a*bw*.32,-bh/2-.06,b*bd*.34];m.circ([c[0],c[1],c[2]],.035,'xz',12,.9);m.circ([c[0],c[1]-.1,c[2]],.06,'xz',14,.9);for(let i=0;i<6;i++){const t=i/6*TAU;m.s([c[0]+Math.cos(t)*.035,c[1],c[2]+Math.sin(t)*.035],[c[0]+Math.cos(t)*.06,c[1]-.1,c[2]+Math.sin(t)*.06],.5);}}
  /* solar arrays: yoke + 3 hinged panels each side */
  for(const s of[-1,1]){const x0=s*bw/2;m.s([x0,0,-.12],[x0+s*.38,0,0],.9);m.s([x0,0,.12],[x0+s*.38,0,0],.9);m.circ([x0+s*.4,0,0],.04,'yz',12,.9);
    for(let p=0;p<3;p++){const xa=x0+s*(.44+p*.84),xb=xa+s*.8,za=-.42,zb=.42;
      for(const yy of[.012,-.012])m.pl([[xa,yy,za],[xb,yy,za],[xb,yy,zb],[xa,yy,zb]],.95,true);
      for(const[xx,zz] of[[xa,za],[xb,za],[xb,zb],[xa,zb]])m.s([xx,-.012,zz],[xx,.012,zz],.6);
      for(let k=1;k<8;k++){const x=xa+(xb-xa)*k/8;m.s([x,.013,za],[x,.013,zb],.35,0,0);}for(let k=1;k<6;k++){const z=za+(zb-za)*k/6;m.s([xa,.013,z],[xb,.013,z],.35,0,0);}
      for(let i=0;i<650;i++)m.f([xa+(xb-xa)*rnd(),.013,za+(zb-za)*rnd()],.22);
      if(p<2){m.s([xb,0,-.3],[xb+s*.04,0,-.3],.8);m.s([xb,0,.3],[xb+s*.04,0,.3],.8);}}}
  /* dish: gimbal arm, parabolic reflector, tripod + feed horn */
  const D=[0,-bh/2-.34,.05],R=.62,dep=.22;m.s([0,-bh/2-.06,0],[0,D[1]+.06,.05],.9);m.circ([0,D[1]+.06,.05],.05,'xy',12,.9);
  const dy=r=>D[1]-dep+dep*(r/R)*(r/R);
  for(let k=1;k<=7;k++){const r=R*k/7;m.circ([D[0],dy(r),D[2]],r,'xz',Math.round(24+k*8),k===7?1:.55,15);}
  m.circ([D[0],dy(R)+.02,D[2]],R*1.01,'xz',64,1,15);
  for(let i=0;i<24;i++){const a=i/24*TAU,P=[];for(let k=0;k<=10;k++){const r=R*k/10;P.push([D[0]+Math.cos(a)*r,dy(r),D[2]+Math.sin(a)*r]);}m.pl(P,.4,false,15,0);}
  for(let i=0;i<900;i++){const r=R*Math.sqrt(rnd()),a=rnd()*TAU;m.f([D[0]+Math.cos(a)*r,dy(r),D[2]+Math.sin(a)*r],.3,15);}
  const F=[D[0],D[1]-dep-.42,D[2]];for(let i=0;i<3;i++){const a=i/3*TAU+.4;m.s([D[0]+Math.cos(a)*R,dy(R),D[2]+Math.sin(a)*R],F,.7);}
  m.circ([F[0],F[1]+.04,F[2]],.04,'xz',12,1,15);m.circ([F[0],F[1]-.06,F[2]],.075,'xz',14,1,15);for(let i=0;i<6;i++){const a=i/6*TAU;m.s([F[0]+Math.cos(a)*.04,F[1]+.04,F[2]+Math.sin(a)*.04],[F[0]+Math.cos(a)*.075,F[1]-.06,F[2]+Math.sin(a)*.075],.7,15);}
  const feed=m.T([F[0],F[1]-.06,F[2]]),down=new THREE.Vector3(0,-1,0).transformDirection(m.mx);
  m.mx=null;
  /* Earth below: land particles + coastlines on a big sphere cap, centred on Indonesia */
  const ER=8,cy=-10.4,latc=-2*d2r,lonc=112,rot=latc-Math.PI/2;
  const toV=(la,lo)=>{const L=(lo-lonc)*d2r,a=la*d2r;let x=Math.cos(a)*Math.sin(L),y=Math.sin(a),z=Math.cos(a)*Math.cos(L);const y2=y*Math.cos(rot)-z*Math.sin(rot),z2=y*Math.sin(rot)+z*Math.cos(rot);return[x,y2,z2];};
  const inv=(x,y,z)=>{const y2=y*Math.cos(-rot)-z*Math.sin(-rot),z2=y*Math.sin(-rot)+z*Math.cos(-rot);return[Math.asin(Math.max(-1,Math.min(1,y2)))/d2r,Math.atan2(x,z2)/d2r+lonc];};
  for(let i=0;i<26000;i++){const y=.86+rnd()*.14,ph=rnd()*TAU,rr=Math.sqrt(1-y*y),x=Math.cos(ph)*rr,z=Math.sin(ph)*rr;const[la,lo0]=inv(x,y,z),lo=((lo0+540)%360)-180;
    if(isLand(la,lo))m.f([x*ER,cy+y*ER,z*ER],.75);else if(rnd()<.08)m.f([x*ER,cy+y*ER,z*ER],.18);}
  for(let i=0;i<COAST.length/4;i++){const a=toV(COAST[i*4]/100,COAST[i*4+1]/100),b=toV(COAST[i*4+2]/100,COAST[i*4+3]/100);if(a[1]>.86&&b[1]>.86)m.s([a[0]*ER,cy+a[1]*ER,a[2]*ER],[b[0]*ER,cy+b[1]*ER,b[2]*ER],.8,0,0);}
  for(let la=-30;la<=30;la+=10){const P=[];for(let k=0;k<=160;k++){const v=toV(la,lonc-80+k);if(v[1]>.86)P.push([v[0]*ER,cy+v[1]*ER,v[2]*ER]);}if(P.length>2)m.pl(P,.16,false,0,0);}
  for(let lo=lonc-40;lo<=lonc+40;lo+=10){const P=[];for(let k=0;k<=120;k++){const v=toV(-60+k,lo);if(v[1]>.86)P.push([v[0]*ER,cy+v[1]*ER,v[2]*ER]);}if(P.length>2)m.pl(P,.16,false,0,0);}
  m.meta={feed:new THREE.Vector3(...feed),down,ER,cy};return m;}



/* ======================= GLOBAL BANK: a vault door, half open, payments flowing in ======================= */
const VAULT={hinge:[1.3,0,.2],ang:1.05,R:1.18,TH:.34};
function vaultMx(){const h=VAULT.hinge;return new THREE.Matrix4().makeTranslation(h[0],h[1],h[2]).multiply(new THREE.Matrix4().makeRotationY(VAULT.ang)).multiply(new THREE.Matrix4().makeTranslation(-h[0],-h[1],-h[2]));}
function mVault(){const m=new LM();const R=VAULT.R,TH=VAULT.TH,Z0=.2;
  /* wall frame: thick square slab with a round opening */
  const F=1.75,FZ=0,FD=.5;
  for(const z of[FZ,FZ-FD]){m.pl([[-F,-F,z],[F,-F,z],[F,F,z],[-F,F,z]],.85,true,0);m.circ([0,0,z],1.3,'xy',96,z===FZ?1:.5);}
  for(const[a,b] of[[-1,-1],[1,-1],[1,1],[-1,1]])m.s([a*F,b*F,FZ],[a*F,b*F,FZ-FD],.6);
  for(let i=0;i<32;i++){const a=i/32*TAU;m.s([Math.cos(a)*1.3,Math.sin(a)*1.3,FZ],[Math.cos(a)*1.3,Math.sin(a)*1.3,FZ-FD],.35,0,0);}
  m.circ([0,0,FZ+.01],1.42,'xy',96,.4,0,0);
  for(let i=0;i<2600;i++){const x=(rnd()*2-1)*F,y=(rnd()*2-1)*F;if(Math.hypot(x,y)>1.45)m.f([x,y,FZ],.16);}
  /* inside: a back wall of safe deposit boxes */
  const BZ=-1.15;for(let r=-4;r<=4;r++)for(let c=-4;c<=4;c++){const x=c*.27,y=r*.27;if(Math.hypot(x,y)>1.15)continue;m.pl([[x-.12,y-.12,BZ],[x+.12,y-.12,BZ],[x+.12,y+.12,BZ],[x-.12,y+.12,BZ]],.4,true,(r+c)%5===0?15:0,0);m.circ([x+.07,y,BZ+.005],.018,'xy',6,.6,0,0);}
  m.circ([0,0,BZ],1.3,'xy',96,.3);for(let i=0;i<24;i++){const a=i/24*TAU;m.s([Math.cos(a)*1.3,Math.sin(a)*1.3,FZ-FD],[Math.cos(a)*1.3,Math.sin(a)*1.3,BZ],.18,0,0);}
  /* the door, built closed then swung open on its hinge */
  m.mx=vaultMx();const zf=Z0+TH/2,zb=Z0-TH/2;
  for(const[r,z,b] of[[R,zf,1],[R,zb,.7],[R*.92,zf+.04,.9],[R*.78,zf+.07,.8],[R*.62,zf+.07,.6],[.2,zf+.08,.9]])m.circ([0,0,z],r,'xy',Math.max(24,Math.round(r*90)),b);
  for(let i=0;i<48;i++){const a=i/48*TAU,c=Math.cos(a),s=Math.sin(a);m.s([c*R,s*R,zf],[c*R,s*R,zb],.35,0,0);}
  for(let i=0;i<12;i++){const a=i/12*TAU,c=Math.cos(a),s=Math.sin(a);m.s([c*R*.92,s*R*.92,zf+.04],[c*R*.78,s*R*.78,zf+.07],.35,0,0);}
  /* locking bolts around the rim */
  for(let i=0;i<14;i++){const a=i/14*TAU,c=Math.cos(a),s=Math.sin(a),z=Z0;for(const dz of[-.06,0,.06]){m.s([c*R,s*R,z+dz],[c*(R+.2),s*(R+.2),z+dz],.7,0,0);}m.circ([c*(R+.2),s*(R+.2),z],.06,c*c>.5?'yz':'xz',10,.8,0,0);}
  for(let i=0;i<5200;i++){const r=R*Math.sqrt(rnd()),a=rnd()*TAU;m.f([Math.cos(a)*r,Math.sin(a)*r,zf+(r<R*.62?.07:r<R*.78?.07:r<R*.92?.04:0)],.32);}
  /* hinge barrels */
  const hl=m.mx;m.mx=null;for(const y of[-.7,.7]){const h=VAULT.hinge;m.circ([h[0],h[1]+y-.18,h[2]],.08,'xz',14,.9);m.circ([h[0],h[1]+y+.18,h[2]],.08,'xz',14,.9);for(let i=0;i<8;i++){const a=i/8*TAU;m.s([h[0]+Math.cos(a)*.08,y-.18,h[2]+Math.sin(a)*.08],[h[0]+Math.cos(a)*.08,y+.18,h[2]+Math.sin(a)*.08],.6);}}
  /* floor line */
  m.s([-F-.4,-F,.9],[F+.4,-F,.9],.5);for(let i=0;i<=12;i++){const x=-F+i*F*2/12;m.s([x,-F,FZ],[x,-F,.9],.16,0,0);}
  m.meta={mx:hl,zf};return m;}
/* the spoked wheel, built on its own so it can turn */
function vaultWheel(){const m=new LM();const z=VAULT.hinge[2]+VAULT.TH/2+.16;
  m.circ([0,0,z],.56,'xy',72,1,15);m.circ([0,0,z-.03],.5,'xy',64,.6,15);m.circ([0,0,z],.12,'xy',24,1,15);
  for(let i=0;i<5;i++){const a=i/5*TAU,c=Math.cos(a),s=Math.sin(a);m.s([c*.12,s*.12,z],[c*.72,s*.72,z],.95,15);m.circ([c*.74,s*.74,z],.04,'xy',10,1,15);}
  for(let i=0;i<5;i++){const a=i/5*TAU;m.s([0,0,z-.1],[0,0,z],.6,15);}
  return m;}

/* ======================= SOLEUI: one set of tokens, built twice ======================= */
function mKit(){const m=new LM();
  const rr3=(cx,y,cz,w,d,r,br,g=0,sm=1)=>{const P=[];const seg=6;const cs=[[cx+w/2-r,cz+d/2-r,0],[cx-w/2+r,cz+d/2-r,Math.PI/2],[cx-w/2+r,cz-d/2+r,Math.PI],[cx+w/2-r,cz-d/2+r,Math.PI*1.5]];
    cs.forEach(([x,z,a0])=>{for(let k=0;k<=seg;k++){const a=a0+k/seg*Math.PI/2;P.push([x+Math.cos(a)*r,y,z+Math.sin(a)*r]);}});m.pl(P,br,true,g,sm);};
  const fillR=(cx,y,cz,w,d,n,br,g=0)=>{for(let i=0;i<n;i++)m.f([cx+(rnd()-.5)*w,y,cz+(rnd()-.5)*d],br,g);};
  const bar=(x0,y,z,w,br=.7,g=0)=>{m.s([x0,y,z],[x0+w,y,z],br,g);};
  /* token plate at the bottom */
  const TY=-1.25;rr3(0,TY,0,3.3,1.3,.08,.9);fillR(0,TY,0,3.3,1.3,900,.1);
  const sw=[[-1.35,15],[-1.08,0],[-.81,0],[-.54,0],[-.27,0]];sw.forEach(([x,g],i)=>{rr3(x,TY+.002,-.32,.2,.2,.03,1,g);fillR(x,TY+.003,-.32,.2,.2,g?160:60+i*25,g?.9:.25+i*.12,g);});
  for(let i=0;i<4;i++){const s=.3-i*.06;bar(.25,TY+.002,-.42+i*.12,s,.8);}m.circ([.05,TY+.002,-.3],.08,'xz',20,.8);
  for(let i=0;i<6;i++){const w=.05+i*.05;m.pl([[.9,TY+.002,-.45+i*.1],[.9+w,TY+.002,-.45+i*.1],[.9+w,TY+.002,-.4+i*.1],[.9,TY+.002,-.4+i*.1]],.6,true);}
  bar(-1.45,TY+.002,.4,.7,.6);bar(-1.45,TY+.002,.48,.45,.35);
  /* two exploded stacks: three layers each */
  const meta={layers:[],toggles:[],sliders:[]};
  for(const sx of[-.95,.95]){const L=[-.45,.2,.85];
    L.forEach((y,li)=>{const W=1.5,Dd=1.05;rr3(sx,y,0,W,Dd,.07,.95);fillR(sx,y,0,W,Dd,380,.08);meta.layers.push([sx,y]);
      for(const[a,b] of[[-1,-1],[1,-1],[1,1],[-1,1]]){const yb=li?L[li-1]:TY;const x=sx+a*W/2*.96,z=b*Dd/2*.92;const n=14;for(let k=0;k<n;k+=2){m.s([x,yb+(y-yb)*k/n,z],[x,yb+(y-yb)*(k+1)/n,z],.25,0,0);}}
      const U=(u,v)=>[sx+u,y+.002,v];
      if(li===0){/* primitives: buttons, input, checkbox, toggle, slider */
        rr3(sx-.42,y+.002,-.3,.42,.14,.05,1,15);fillR(sx-.42,y+.003,-.3,.42,.14,140,.85,15);rr3(sx+.06,y+.002,-.3,.42,.14,.05,.9);bar(sx-.06,y+.003,-.3,.24,.7);
        rr3(sx-.2,y+.002,-.05,.92,.14,.03,.8);bar(sx-.6,y+.003,-.05,.3,.4);
        m.pl([U(-.66,.15),U(-.54,.15),U(-.54,.27),U(-.66,.27)],.9,true,15);m.s(U(-.64,.21),U(-.6,.25),.9,15);m.s(U(-.6,.25),U(-.56,.17),.9,15);
        rr3(sx-.22,y+.002,.21,.28,.12,.06,.9);meta.toggles.push([sx-.22,y+.004,.21]);
        m.s(U(.05,.21),U(.6,.21),.7);meta.sliders.push([sx+.05,sx+.6,y+.004,.21]);}
      else if(li===1){/* components: a card and a dialog */
        rr3(sx-.33,y+.002,0,.6,.8,.05,.95);m.pl([U(-.58,-.35),U(-.08,-.35),U(-.08,-.02),U(-.58,-.02)],.5,true);m.s(U(-.58,-.35),U(-.08,-.02),.3,0,0);m.s(U(-.08,-.35),U(-.58,-.02),.3,0,0);
        bar(sx-.58,y+.003,.08,.36,.85);bar(sx-.58,y+.003,.16,.44,.4);bar(sx-.58,y+.003,.22,.3,.4);rr3(sx-.45,y+.002,.31,.22,.08,.04,1,15);
        rr3(sx+.33,y+.002,-.05,.56,.55,.05,.9);bar(sx+.1,y+.003,-.24,.3,.85);bar(sx+.1,y+.003,-.12,.42,.4);bar(sx+.1,y+.003,-.04,.36,.4);rr3(sx+.47,y+.002,.13,.18,.08,.04,1,15);rr3(sx+.25,y+.002,.13,.18,.08,.04,.7);}
      else{/* page: header, sidebar, card grid */
        m.s(U(-.72,-.38),U(.72,-.38),.6);bar(sx-.68,y+.003,-.45,.18,.9);for(let i=0;i<3;i++)bar(sx+.1+i*.18,y+.003,-.45,.12,.5);
        m.s(U(-.42,-.38),U(-.42,.5),.5);for(let i=0;i<5;i++)bar(sx-.68,y+.003,-.28+i*.1,.2,i===1?1:.45,i===1?15:0);
        for(let r=0;r<2;r++)for(let c=0;c<3;c++){const cx=sx-.24+c*.34,cz=-.15+r*.38;rr3(cx,y+.002,cz,.28,.3,.03,.75);bar(cx-.1,y+.003,cz+.06,.16,.5);bar(cx-.1,y+.003,cz-.06,.2,(r+c)%3===0?.9:.35,(r+c)%3===0?15:0);}}});}
  m.meta=meta;return m;}


/* ======================= TRAVEL ORDER: request ticket, map, plane on its route ======================= */
function mTravel(){const m=new LM();const MY=-.9;
  /* map plate with a grid and two pins */
  const MW=3.4,MD=2.2;m.pl([[-MW/2,MY,-MD/2],[MW/2,MY,-MD/2],[MW/2,MY,MD/2],[-MW/2,MY,MD/2]],.8,true);
  for(let i=1;i<17;i++){const x=-MW/2+i*MW/17;m.s([x,MY,-MD/2],[x,MY,MD/2],.12,0,0);}for(let i=1;i<11;i++){const z=-MD/2+i*MD/11;m.s([-MW/2,MY,z],[MW/2,MY,z],.12,0,0);}
  /* islands: a few soft land blobs */
  [[-1,-.2,.5,.28],[.2,.35,.6,.22],[1.05,-.35,.42,.3],[-.2,-.6,.3,.14]].forEach(([x,z,a,b])=>{const P=[];for(let k=0;k<40;k++){const t=k/40*TAU,w=1+.18*Math.sin(t*3+x*5);P.push([x+Math.cos(t)*a*w,MY+.002,z+Math.sin(t)*b*w]);}m.pl(P,.5,true,0,0);for(let i=0;i<500;i++){const t=rnd()*TAU,r=Math.sqrt(rnd());m.f([x+Math.cos(t)*a*r,MY+.002,z+Math.sin(t)*b*r],.28);}});
  const A=[-.95,MY,-.2],B=[1.25,MY,-.35];
  for(const[p,g] of[[A,0],[B,15]]){m.circ([p[0],MY+.002,p[2]],.12,'xz',24,.9,g);m.circ([p[0],MY+.002,p[2]],.22,'xz',30,.4,g,0);
    const top=[p[0],MY+.42,p[2]];m.circ([top[0],top[1],top[2]],.09,'xy',18,1,g);for(let i=0;i<8;i++){const a=i/8*TAU;m.s([top[0]+Math.cos(a)*.09,top[1]+Math.sin(a)*.09,top[2]],[p[0],MY,p[2]],.5,g);}}
  /* the route arc, dashed */
  const mid=[(A[0]+B[0])/2,MY+1.9,(A[2]+B[2])/2];const Pa=[];for(let i=0;i<=60;i++)Pa.push(bez3([A[0],MY+.42,A[2]],mid,[B[0],MY+.42,B[2]],i/60));for(let i=0;i<60;i+=2)m.s(Pa[i],Pa[i+1],.7,15);
  /* boarding pass, standing in front */
  const TZ=.75,TY=-.05,tw=1.5,th=.62,x0=-2.05;const T=(x,y)=>[x0+x,TY+y,TZ];
  m.pl([T(0,0),T(tw,0),T(tw,th),T(0,th)],1,true);m.pl([T(0,0),T(tw,0),T(tw,th),T(0,th)].map(p=>[p[0],p[1],p[2]-.03]),.4,true,0,0);
  for(let i=0;i<14;i+=1)if(i%2===0)m.s(T(1.08,i*th/14),T(1.08,(i+1)*th/14),.6);
  m.s(T(.08,th-.1),T(.32,th-.1),.9);m.s(T(.08,th-.16),T(.22,th-.16),.4);
  /* FROM -> TO */
  m.pl([T(.1,.26),T(.3,.26),T(.3,.38),T(.1,.38)],.8,true);m.pl([T(.72,.26),T(.92,.26),T(.92,.38),T(.72,.38)],.8,true,15);
  m.s(T(.38,.32),T(.64,.32),.7,15);m.s(T(.6,.35),T(.64,.32),.7,15);m.s(T(.6,.29),T(.64,.32),.7,15);
  for(let i=0;i<3;i++){m.s(T(.1+i*.3,.12),T(.28+i*.3,.12),.45);m.s(T(.1+i*.3,.07),T(.22+i*.3,.07),.3,0,0);}
  for(let i=0;i<22;i++){const x=1.16+i*.014,w=i%3===0?.8:.5;m.s(T(x,.1),T(x,.42),w,0,0);}
  /* approved stamp on the stub */
  m.circ([x0+1.3,TY+.5,TZ+.005],.07,'xy',20,.9,15);m.s(T(1.26,.5),T(1.29,.47),.9,15);m.s(T(1.29,.47),T(1.35,.54),.9,15);
  for(let i=0;i<1400;i++)m.f(T(rnd()*tw,rnd()*th),.12);
  m.meta={A:[A[0],MY+.42,A[2]],mid,B:[B[0],MY+.42,B[2]]};return m;}
/* small airliner, built on its own so it can fly the route (nose toward +x) */
function plane(){const m=new LM();const L=.62;
  for(let i=0;i<=8;i++){const x=-L/2+i*L/8,r=.055*Math.sin(Math.min(1,(i+.6)/8.6)*Math.PI)**.5;m.circ([x,0,0],Math.max(.01,r),'yz',14,.85);}
  for(let k=0;k<8;k++){const a=k/8*TAU;const P=[];for(let i=0;i<=8;i++){const x=-L/2+i*L/8,r=.055*Math.sin(Math.min(1,(i+.6)/8.6)*Math.PI)**.5;P.push([x,Math.cos(a)*r,Math.sin(a)*r]);}m.pl(P,.5,false);}
  for(const s of[-1,1]){m.pl([[.06,0,s*.04],[-.06,0,s*.36],[-.12,0,s*.36],[-.06,0,s*.04]],.95,true);m.circ([.0,-.035,s*.15],.022,'yz',10,.8);m.pl([[-.24,0,s*.02],[-.3,0,s*.13],[-.33,0,s*.13],[-.3,0,s*.02]],.8,true);}
  m.pl([[-.22,.03,0],[-.31,.15,0],[-.34,.15,0],[-.31,.03,0]],.95,true);
  for(let i=0;i<5;i++)m.s([.12-i*.06,.03,.05],[.14-i*.06,.03,.05],1,15);
  return m;}
function lmGroup(m){const g=new THREE.Group();g.add(oLines(m.S));const P=m.F.slice();
  m.S.forEach(s=>{const n=Math.ceil(Math.hypot(s[3]-s[0],s[4]-s[1],s[5]-s[2])*110*s[7]+1);for(let i=0;i<n;i++){const t=rnd();P.push([s[0]+(s[3]-s[0])*t,s[1]+(s[4]-s[1])*t,s[2]+(s[5]-s[2])*t,s[6],s[7],-1,0,0]);}});if(P.length)g.add(oPts(P));return g;}

/* ======================= COMPETITION: a laptop with a leaderboard, a trophy above, 17 markers ======================= */
function mContest(){const m=new LM();const BY=-1.0;
  /* laptop base and keyboard */
  const W=2.2,D=1.4;m.pl([[-W/2,BY,0],[W/2,BY,0],[W/2,BY,D],[-W/2,BY,D]],.9,true);m.pl([[-W/2,BY-.05,0],[W/2,BY-.05,0],[W/2,BY-.05,D],[-W/2,BY-.05,D]],.4,true,0,0);
  for(const[x,z] of[[-W/2,0],[W/2,0],[W/2,D],[-W/2,D]])m.s([x,BY,z],[x,BY-.05,z],.5);
  for(let r=0;r<4;r++)for(let c=0;c<12;c++){const x=-W/2+.18+c*.155,z=.15+r*.16;m.pl([[x,BY+.002,z],[x+.12,BY+.002,z],[x+.12,BY+.002,z+.12],[x,BY+.002,z+.12]],.35,true,0,0);}
  m.pl([[-.35,BY+.002,.85],[.35,BY+.002,.85],[.35,BY+.002,1.25],[-.35,BY+.002,1.25]],.5,true,0,0);
  for(let i=0;i<1400;i++)m.f([(rnd()-.5)*W,BY,rnd()*D],.1);
  /* screen, tilted back */
  const ang=.22,SH=1.45;const S=(x,y)=>[x,BY+Math.cos(ang)*y,-Math.sin(ang)*y];
  m.pl([S(-W/2,0),S(W/2,0),S(W/2,SH),S(-W/2,SH)],.95,true);m.pl([S(-W/2+.08,.08),S(W/2-.08,.08),S(W/2-.08,SH-.08),S(-W/2+.08,SH-.08)],.6,true);
  /* leaderboard: rows with rank, name bar, score bar */
  m.s(S(-.95,SH-.22),S(-.45,SH-.22),.9);for(let r=0;r<6;r++){const y=SH-.38-r*.16,g=r===0?15:0;m.circ(S(-.9,y),.035,'xy',10,.8,g);m.s(S(-.8,y),S(-.8+.5-(r%3)*.08,y),.7,g);m.s(S(.1,y),S(.1+.75*(1-r*.13),y),r===0?1:.5,g);}
  for(let i=0;i<1600;i++){const p=S((rnd()-.5)*(W-.16),.08+rnd()*(SH-.16));m.f([p[0],p[1],p[2]-.004],.08);}
  m.meta={top:[0,BY+SH+.75,-.2]};return m;}
/* the trophy, on its own so it can turn */
function trophy(){const m=new LM();const prof=[[.0,.62],[.34,.62],[.36,.55],[.33,.38],[.26,.22],[.16,.1],[.06,.02],[.05,-.1],[.06,-.18],[.14,-.24],[.14,-.3],[.2,-.32],[.2,-.4]];
  const M=20;for(let k=0;k<M;k++){const a=k/M*TAU;const P=prof.slice(1).map(([r,y])=>[Math.cos(a)*r,y,Math.sin(a)*r]);m.pl(P,.55,false,15);}
  prof.slice(1).forEach(([r,y],i)=>m.circ([0,y,0],r,'xz',Math.max(12,Math.round(r*90)),i===0?1:.75,15));
  for(const s of[-1,1]){const P=[];for(let i=0;i<=14;i++){const t=i/14*Math.PI;P.push([s*(.34+Math.sin(t)*.16),.5-t/Math.PI*.32,0]);}m.pl(P,.9,false,15);}
  for(let i=0;i<5;i++){const a=i/5*TAU-Math.PI/2,a2=a+TAU/10;m.s([Math.cos(a)*.1,.32+Math.sin(a)*.1,.3],[Math.cos(a2)*.045,.32+Math.sin(a2)*.045,.3],.9,15);const a3=a+TAU/5;m.s([Math.cos(a2)*.045,.32+Math.sin(a2)*.045,.3],[Math.cos(a3)*.1,.32+Math.sin(a3)*.1,.3],.9,15);}
  return m;}

/* lab model -> morph shape (static parts) + overlay (keyed parts that build in) */
/* ======================= SKILLS: a hub and six solid nodes (from the lab, without the orbit rings) ======================= */
const SKN=[5,7,7,5,4,4];
function mNet(){const m=new LM();const C=[];for(let i=0;i<6;i++){const a=i/6*TAU+.3;C.push([Math.cos(a)*1.85,Math.sin(i*1.7)*.55,Math.sin(a)*1.25]);}
  const shell=(c,r,n,br,g)=>{for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,ph=i*2.399963,rr=Math.sqrt(1-y*y);m.f([c[0]+Math.cos(ph)*rr*r,c[1]+y*r,c[2]+Math.sin(ph)*rr*r],br,g);}};
  shell([0,0,0],.3,1100,.85,15);for(let i=0;i<500;i++){const r=.28*Math.cbrt(rnd()),t=rnd()*TAU,u=rnd()*2-1,q=Math.sqrt(1-u*u);m.f([Math.cos(t)*q*r,u*r,Math.sin(t)*q*r],.5,15);}
  C.forEach((c,i)=>{const g=i+1,r=.2;shell(c,r,650,.8,g);});
  NET.length=0;C.forEach((c,i)=>{NET.push([c,[0,0,0]]);NET.push([c,C[(i+1)%6]]);if(i<3)NET.push([c,C[i+3]]);});
  NET.forEach(([p,q],e)=>{const g=(q[0]===0&&q[1]===0&&q[2]===0)?(C.indexOf(p)+1):0;for(const off of[[0,0,0],[.012,.012,0],[-.012,0,.012]]){const N=30;for(let i=0;i<N;i++){const a=bez(p,q,i/N),b=bez(p,q,(i+1)/N);m.s([a[0]+off[0],a[1]+off[1],a[2]+off[2]],[b[0]+off[0],b[1]+off[1],b[2]+off[2]],off[0]?.25:.5,g,off[0]?0:1);}}});
  NETC.length=0;C.forEach(c=>NETC.push(c));m.meta={C};return m;}
function fromLab(m){const b=new B();let tot=0;
  m.F.forEach(f=>{if(f[5]<0&&!f[7])tot++;});m.S.forEach(q=>{if(q[8]<0&&!q[11]&&q[10])tot+=Math.ceil(Math.hypot(q[3]-q[0],q[4]-q[1],q[5]-q[2])*110*q[7]+1);});
  const pr=Math.min(1,NS*.93/Math.max(1,tot)),ov={S:[],F:[]};
  m.S.forEach(q=>{if(q[8]>=0||q[11]){ov.S.push(q);return;}b.seg(q[0],q[1],q[2],q[3],q[4],q[5],q[6],q[7]);
    if(q[10]){const c=Math.ceil(Math.hypot(q[3]-q[0],q[4]-q[1],q[5]-q[2])*110*q[7]+1);for(let i=0;i<c;i++){if(rnd()>pr)continue;const t=rnd();b.a(q[0]+(q[3]-q[0])*t+gauss()*.004,q[1]+(q[4]-q[1])*t+gauss()*.004,q[2]+(q[5]-q[2])*t+gauss()*.004,q[6],q[7]);}}});
  m.F.forEach(f=>{if(f[5]>=0||f[7]){ov.F.push(f);return;}if(rnd()<=pr)b.a(f[0],f[1],f[2],f[3],f[4]);});
  b.ov=ov;b.meta=m.meta;return b.end(k=>[0,.08]);}
const dust=(t,o)=>{for(let k=0;k<D;k++){const r=5+DR[k*4]*4,a=DR[k*4+1]*TAU,u=DR[k*4+2]*2-1,q=Math.sqrt(1-u*u);o[k*3]=Math.cos(a)*q*r;o[k*3+1]=u*r*.7;o[k*3+2]=Math.sin(a)*q*r-2;}};
const GS=1.9,LZ=.9*GS;
/* lens mask in right-lens units */
const LB={x0:.15,x1:.794,y0:-.254,y1:.245},LMW=128,LMH=100,LMASK=new Uint8Array(LMW*LMH);
function pip(x,y){let c=false;const n=LENS.length/2;for(let i=0,j=n-1;i<n;j=i++){const xi=LENS[i*2],yi=LENS[i*2+1],xj=LENS[j*2],yj=LENS[j*2+1];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c;}return c;}
for(let j=0;j<LMH;j++)for(let i=0;i<LMW;i++)LMASK[j*LMW+i]=pip(LB.x0+(i+.5)/LMW*(LB.x1-LB.x0),LB.y0+(j+.5)/LMH*(LB.y1-LB.y0))?1:0;
/* shrink the mask a touch so points stay inside the rim */
const inLens=(x,y)=>{const i=Math.floor((x-LB.x0)/(LB.x1-LB.x0)*LMW),j=Math.floor((y-LB.y0)/(LB.y1-LB.y0)*LMH);if(i<2||j<2||i>=LMW-2||j>=LMH-2)return false;return LMASK[j*LMW+i]&&LMASK[j*LMW+i-2]&&LMASK[j*LMW+i+2]&&LMASK[(j-2)*LMW+i]&&LMASK[(j+2)*LMW+i];};

/* app screens drawn on a 2D canvas, then sampled into points. layer 0 = scrolls, 1 = fixed */
const ACC='#3a6dff';
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function webApp(){const W=520,VH=400,CH=1060;
  const fx=document.createElement('canvas');fx.width=W;fx.height=VH;const f=fx.getContext('2d');
  /* browser chrome + nav (fixed) */
  f.fillStyle='#2a2a2a';f.fillRect(0,0,W,26);[0,1,2].forEach(i=>{f.fillStyle='#bbb';f.beginPath();f.arc(14+i*13,13,4,0,7);f.fill();});
  f.fillStyle='#555';rr(f,150,6,220,14,7);f.fill();f.fillStyle='#bbb';f.fillRect(166,11,90,4);
  f.strokeStyle='#888';f.lineWidth=1.5;f.beginPath();f.moveTo(0,58);f.lineTo(W,58);f.stroke();
  f.fillStyle='#fff';f.fillRect(22,36,16,12);f.fillRect(44,38,56,8);[0,1,2,3].forEach(i=>{f.fillStyle='#999';f.fillRect(210+i*50,40,34,5);});
  f.strokeStyle=ACC;f.lineWidth=2;rr(f,430,32,70,20,3);f.stroke();f.fillStyle=ACC;f.fillRect(446,40,38,5);
  f.strokeStyle='#666';f.lineWidth=2;f.strokeRect(1,1,W-2,VH-2);
  const sc=document.createElement('canvas');sc.width=W;sc.height=CH;const c=sc.getContext('2d');
  /* hero */
  c.fillStyle='#fff';c.fillRect(30,96,230,22);c.fillRect(30,126,190,22);c.fillStyle=ACC;c.fillRect(30,156,120,22);
  c.fillStyle='#8a8a8a';for(let i=0;i<3;i++)c.fillRect(30,196+i*12,220-i*40,5);
  c.fillStyle=ACC;rr(c,30,244,104,28,3);c.fill();c.fillStyle='#fff';c.fillRect(48,256,66,5);
  c.strokeStyle='#aaa';c.lineWidth=1.5;rr(c,146,244,94,28,3);c.stroke();c.fillStyle='#ccc';c.fillRect(162,256,60,5);
  /* dashboard card with a chart */
  c.strokeStyle='#999';c.lineWidth=1.5;rr(c,286,86,206,196,6);c.stroke();c.fillStyle='#ddd';c.fillRect(302,102,70,6);c.fillStyle='#fff';c.fillRect(302,116,96,16);
  c.strokeStyle='#444';c.lineWidth=1;for(let i=0;i<4;i++){c.beginPath();c.moveTo(302,160+i*28);c.lineTo(476,160+i*28);c.stroke();}
  c.strokeStyle=ACC;c.lineWidth=3;c.beginPath();[[302,230],[328,214],[352,222],[378,190],[404,198],[430,168],[454,176],[476,148]].forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke();
  c.fillStyle=ACC;c.beginPath();c.arc(476,148,5,0,7);c.fill();
  c.fillStyle='#777';for(let i=0;i<6;i++)c.fillRect(306+i*28,252,14,4);
  /* three stat cards */
  for(let i=0;i<3;i++){const x=30+i*158;c.strokeStyle='#888';c.lineWidth=1.5;rr(c,x,316,146,96,6);c.stroke();c.fillStyle=i===1?ACC:'#fff';c.fillRect(x+16,336,i===1?70:58,20);c.fillStyle='#888';c.fillRect(x+16,368,96,5);c.fillRect(x+16,380,70,5);}
  /* table */
  c.fillStyle='#ddd';c.fillRect(30,450,140,10);
  for(let r=0;r<9;r++){const y=480+r*34;c.strokeStyle='#3c3c3c';c.lineWidth=1;c.beginPath();c.moveTo(30,y+26);c.lineTo(490,y+26);c.stroke();
    c.fillStyle='#bbb';c.beginPath();c.arc(44,y+11,8,0,7);c.fill();c.fillStyle='#ccc';c.fillRect(62,y+8,110-(r%3)*18,6);c.fillStyle='#777';c.fillRect(220,y+8,70,6);
    c.fillStyle=r%4===1?ACC:'#999';rr(c,340,y+3,56,16,8);c.fill();c.fillStyle='#ddd';c.fillRect(430,y+8,60-(r%2)*16,6);}
  /* footer */
  c.strokeStyle='#666';c.lineWidth=1.5;c.beginPath();c.moveTo(30,820);c.lineTo(490,820);c.stroke();c.fillStyle='#fff';c.fillRect(30,850,140,14);c.fillStyle=ACC;rr(c,30,880,110,26,3);c.fill();
  c.fillStyle='#777';for(let i=0;i<4;i++)for(let j=0;j<3;j++)c.fillRect(250+i*62,850+j*14,44,5);
  return{W,VH,CH,top:58,fixed:fx,scroll:sc,aspect:W/VH,hFit:1.12,M:[16000,6000]};}
function sampleCanvas(cv,M,layer){const c=cv.getContext('2d'),d=c.getImageData(0,0,cv.width,cv.height).data,cand=[];let sum=0;
  for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++){const i=(y*cv.width+x)*4;if(d[i+3]<20)continue;const r=d[i],g=d[i+1],b=d[i+2],acc=b>r+60;const w=acc?1:Math.max(r,g,b)/255;if(w<.08)continue;cand.push([x,y,w,acc]);sum+=w;}
  const out=[];for(const q of cand){if(rnd()<q[2]*M/sum)out.push({u:q[0]/cv.width,y:q[1],b:.45+.55*q[2],acc:q[3],layer});}return out;}

const BUILD={
earth(){const b=new B(),R=1.5;const M=n(34000);
  for(let i=0;i<M;i++){const y=1-2*(i+.5)/M,ph=i*2.399963,rr=Math.sqrt(1-y*y);const x=Math.cos(ph)*rr,z=Math.sin(ph)*rr;
    const lat=Math.asin(y)/d2r;let lon=Math.atan2(x,z)/d2r+JLON;lon=((lon+540)%360)-180;
    const j=1+gauss()*.004;
    if(isLand(lat,lon))b.a(x*R*j,y*R*j,z*R*j,0,1);else if(rnd()<.04)b.a(x*R,y*R,z*R,0,.16);}
  for(let la=-60;la<=60;la+=30)b.ring(0,R*Math.sin(la*d2r)*1.004,0,R*Math.cos(la*d2r)*1.004,n(320),0,.14,'xz',.003);
  for(let lo=0;lo<180;lo+=30){const P=[];for(let i=0;i<72;i++){const t=i/72*TAU;P.push([Math.cos(t)*R*1.004*Math.sin(lo*d2r),Math.sin(t)*R*1.004,Math.cos(t)*R*1.004*Math.cos(lo*d2r)]);}b.pl(P,0,.14,true);}
  {const c=new Int16Array(Uint8Array.from(atob(COAST_B64),ch=>ch.charCodeAt(0)).buffer);for(let i=0;i<c.length/4;i++){const p=sph(c[i*4]/100*d2r,(c[i*4+1]/100-JLON)*d2r,R*1.002),q=sph(c[i*4+2]/100*d2r,(c[i*4+3]/100-JLON)*d2r,R*1.002);b.seg(p[0],p[1],p[2],q[0],q[1],q[2],0,.9);}}
  for(let lo=0;lo<180;lo+=30){const c=n(380);for(let i=0;i<c;i++){const t=rnd()*TAU;const p=[Math.cos(t)*R*1.004,Math.sin(t)*R*1.004];b.a(p[0]*Math.sin(lo*d2r),p[1],p[0]*Math.cos(lo*d2r),0,.14);}}
  const J=sph(-6.2*d2r,0,R);
  for(let i=0;i<n(320);i++)b.a(J[0]+gauss()*.05,J[1]+gauss()*.05,J[2]+gauss()*.02,15,1);
  for(let i=0;i<n(200);i++){const t=rnd()*.9;b.a(J[0]*(1+t*.6),J[1]*(1+t*.6),J[2]*(1+t*.6),15,.9-t*.6);}
  for(let i=0;i<n(500);i++){const r=R*(1.05+rnd()*.08),t=rnd()*TAU,u=rnd()*2-1,s=Math.sqrt(1-u*u);b.a(Math.cos(t)*s*r,u*r,Math.sin(t)*s*r,0,.1);}
  const orbit=(r,tx,tz,c,bb)=>{const ct=Math.cos(tx),st=Math.sin(tx),cz=Math.cos(tz),sz=Math.sin(tz);{const P=[];for(let i=0;i<120;i++){const t=i/120*TAU,x=Math.cos(t)*r,z=Math.sin(t)*r;const y2=-z*st,z2=z*ct;P.push([x*cz-y2*sz,x*sz+y2*cz,z2]);}b.pl(P,0,bb,true);}for(let i=0;i<c;i++){const t=rnd()*TAU;let x=Math.cos(t)*r+gauss()*.02,y=gauss()*.02,z=Math.sin(t)*r;let y2=y*ct-z*st,z2=y*st+z*ct;let x3=x*cz-y2*sz,y3=x*sz+y2*cz;b.a(x3,y3,z2,rnd()<.035?15:0,bb);}};
  orbit(2.3,.18,.32,n(1800),.45);orbit(2.75,-.12,-.5,n(900),.28);
  return b.end(k=>k<D*.5?[0,.35]:[15,1]);},
glasses(){const b=new B(),S=1.9,G=gRaw.length/3,step=MOB?2:1;
  for(let i=0;i<G;i+=step){const e=i>=9000,z=gRaw[i*3+2]/32767*S,bk=z<.9*S-.35;if(bk&&rnd()<.6)continue;b.a(gRaw[i*3]/32767*S,gRaw[i*3+1]/32767*S,z,0,bk?.22:e?.95:.5);}
  {const ge=new Int16Array(Uint8Array.from(atob(GED_B64),ch=>ch.charCodeAt(0)).buffer);for(let i=0;i<ge.length/6;i++){const q=k=>ge[i*6+k]/32767*S;b.seg(q(0),q(1),q(2),q(3),q(4),q(5),0,.75);}}
  for(const sd of[-1,1]){const P=[];for(let k=0;k<LENS.length;k+=2)P.push([sd*LENS[k]*S,LENS[k+1]*S,.9*S]);b.pl(P,0,1,true);}
  const poly=LENS,lz=.9*S;
  for(const sd of[-1,1]){const c=n(900);for(let i=0;i<c;i++){const k=Math.floor(rnd()*poly.length/2);const k2=(k+1)%(poly.length/2);const t=rnd();
      b.a(sd*(poly[k*2]+(poly[k2*2]-poly[k*2])*t)*S,(poly[k*2+1]+(poly[k2*2+1]-poly[k*2+1])*t)*S,lz,0,1);}
  }
  return b.end(k=>[0,.08]);},
plates(){return fromLab(mBuild());},
engine(){const b=new B();
  b.box(0,0,0,.8,.8,.8,520*K,1,1);b.box(0,0,0,.5,.5,.5,300*K,1,.6);
  for(let i=0;i<n(500);i++){const f=Math.floor(rnd()*3),u=rnd()-.5,v=rnd()-.5,s=rnd()<.5?-.4:.4;const p=f===0?[s,u*.8,v*.8]:f===1?[u*.8,s,v*.8]:[u*.8,v*.8,s];b.a(p[0],p[1],p[2],1,.22);}
  for(let i=0;i<12;i++){const a=i/12*TAU,r=2.0,x=Math.cos(a)*r,z=Math.sin(a)*r,y=(i%2?.35:-.35);b.box(x,y,z,.26,.26,.26,260*K,0,.85);b.dash(x*.88,y*.9,z*.88,x*.22,y*.1,z*.22,n(130),0,.28,16);}
  b.ring(0,-.65,0,2.4,n(900),0,.18,'xz',.01);b.ring(0,-.65,0,1.0,n(400),0,.25,'xz',.006);
  return b.end(k=>[15,1]);},
hourglass(){const b=new B();const Y=1.02;const r=y=>{const u=Math.min(1,Math.abs(y)/Y);return .06+.66*Math.pow(Math.sin(Math.min(1,u*1.12)*Math.PI/2),1.4)*(u>.86?Math.max(.55,1-(u-.86)*2.6):1);};
  for(let k=0;k<15;k++){const y=-Y+k*2*Y/14;b.ring(0,y,0,r(y),n(150),0,.6,'xz',.004);}
  for(let m=0;m<16;m++){const a=m/16*TAU,c=n(170);{const P=[];for(let i=0;i<=30;i++){const y=-Y+i*2*Y/30;P.push([Math.cos(a)*r(y),y,Math.sin(a)*r(y)]);}b.pl(P,0,.5,false);}for(let i=0;i<c;i++){const y=-Y+rnd()*2*Y,rr=r(y);b.a(Math.cos(a)*rr,y,Math.sin(a)*rr,0,.5);}}
  for(const s of[-1,1]){const yc=s*1.12;b.ring(0,yc-.06,0,.95,n(420),0,.9,'xz',.004);b.ring(0,yc+.06,0,.95,n(420),0,.9,'xz',.004);b.ring(0,yc-s*.08,0,.78,n(260),0,.55,'xz',.004);
    for(let m=0;m<20;m++){const a=m/20*TAU;b.ln(Math.cos(a)*.95,yc-.06,Math.sin(a)*.95,Math.cos(a)*.95,yc+.06,Math.sin(a)*.95,n(8),0,.6,.002);}}
  for(let p=0;p<3;p++){const a=p/3*TAU+.5,x=Math.cos(a)*.84,z=Math.sin(a)*.84;for(let q=0;q<4;q++){const t=q/4*TAU;b.seg(x+Math.cos(t)*.035,-1.06,z+Math.sin(t)*.035,x+Math.cos(t)*.035,1.06,z+Math.sin(t)*.035,0,.75);}for(let i=0;i<n(320);i++){const y=-1.06+rnd()*2.12,t=rnd()*TAU;b.a(x+Math.cos(t)*.035,y,z+Math.sin(t)*.035,0,.75);}
    b.ring(x,0,z,.06,n(40),0,.9,'xz',.003);b.ring(x,.7,z,.055,n(30),0,.9,'xz',.003);b.ring(x,-.7,z,.055,n(30),0,.9,'xz',.003);}
  for(let i=0;i<n(2600);i++){const y=.1+rnd()*.56,rr=r(y)*.93*Math.sqrt(rnd()),t=rnd()*TAU;const top=.66-.16*(1-rr/(r(.66)*.93))-.05;if(y<top)b.a(Math.cos(t)*rr,y,Math.sin(t)*rr,1,.8);}
  for(let i=0;i<n(2000);i++){const y=-Y+.02+rnd()*.48,lim=r(y)*.93,rr=lim*Math.sqrt(rnd()),t=rnd()*TAU;if(y<-Y+.02+.46*(1-rr/(r(-Y+.03)*.93)))b.a(Math.cos(t)*rr,y,Math.sin(t)*rr,1,.8);}
  return b.end(k=>k%9===0?[15,1]:[15,.95]);},
events(){return fromLab(mFlow());},
bank(){return fromLab(mVault());},
soleui(){return fromLab(mKit());},
travel(){return fromLab(mTravel());},
contest(){return fromLab(mContest());},
rings(){return fromLab(mStairs());},
network(){return fromLab(mNet());},
sat(){return fromLab(mSat());}
};
const NET=[],NETC=[],SAT={};
function bez(p,q,t){const m=[(p[0]+q[0])/2,(p[1]+q[1])/2+.55,(p[2]+q[2])/2];const u=1-t;return[u*u*p[0]+2*u*t*m[0]+t*t*q[0],u*u*p[1]+2*u*t*m[1]+t*t*q[1],u*u*p[2]+2*u*t*m[2]+t*t*q[2]];}

/* dynamic points per scene: write D*3 floats into o */
const fr=x=>x-Math.floor(x);
const CITIES=[[35.7,139.7],[-33.9,151.2],[52.4,4.9],[37.8,-122.4],[25.2,55.3],[1.35,103.8],[51.5,-.1],[-23.5,-46.6]];
const slerp=(a,b2,t)=>{const d=Math.acos(Math.min(1,a[0]*b2[0]+a[1]*b2[1]+a[2]*b2[2]));const s=Math.sin(d)||1;const k1=Math.sin((1-t)*d)/s,k2=Math.sin(t*d)/s;return[a[0]*k1+b2[0]*k2,a[1]*k1+b2[1]*k2,a[2]*k1+b2[2]*k2,d];};
const JK=sph(-6.2*d2r,0,1),CV=CITIES.map(c=>sph(c[0]*d2r,(c[1]-JLON)*d2r,1));
const DYN={
earth(t,o){for(let k=0;k<D;k++){const c=k%CV.length;let s;const trail=k<D*.5;
    if(trail)s=DR[k*4];else{const j=k%3;s=fr(j/3+DR[c*4+1]+t*.13)+DR[k*4]*.09;if(s>1){s=1;} }
    const p=slerp(JK,CV[c],s);const h=1.5*(1+Math.sin(Math.PI*s)*p[3]*.2)+(trail?gauss()*.0:0);o[k*3]=p[0]*h;o[k*3+1]=p[1]*h;o[k*3+2]=p[2]*h;}},
glasses:dust,
plates:dust,
engine(t,o){for(let k=0;k<D;k++){const i=k%12,j=Math.floor(k/12)%3;const a=i/12*TAU,x=Math.cos(a)*2*.88,z=Math.sin(a)*2*.88,y=(i%2?.35:-.35)*.9;
    const s=fr(j/3+t*.32+i*.07)+DR[k*4]*DR[k*4]*.14;const e=Math.min(1,s);o[k*3]=x+(x*.25-x)*e;o[k*3+1]=y+(y*.11-y)*e;o[k*3+2]=z+(z*.25-z)*e;}},
hourglass(t,o){for(let k=0;k<D;k++){const s=fr(DR[k*4]+t*.55);if(k%3){const a=DR[k*4+1]*TAU,rr=Math.sqrt(DR[k*4+2])*.5,h=Math.max(0,.36*(1-rr/.5));o[k*3]=Math.cos(a)*rr;o[k*3+1]=-1.0+h*DR[k*4+3]+Math.sin(t*1.3+k)*.004;o[k*3+2]=Math.sin(a)*rr;continue;}
    o[k*3]=gauss()*.006;o[k*3+1]=.06-s*.7;o[k*3+2]=gauss()*.006;}},
events:dust,
bank:dust,
soleui:dust,
travel:dust,
contest:dust,
rings:dust,
network(t,o){const L=NET.length;if(!L)return;for(let k=0;k<D;k++){const e=k%L,j=Math.floor(k/L)%2;const s=Math.min(1,fr(j/2+t*.16+e*.137)+DR[k*4]*DR[k*4]*.1);const P=bez(NET[e][0],NET[e][1],e%2?s:1-s);o[k*3]=P[0];o[k*3+1]=P[1];o[k*3+2]=P[2];}},
sat:dust,
};
const cache={};const shape=k=>{if(!cache[k]){cache[k]=BUILD[k]();const tmp=new Float32Array(D*3);DYN[k](0,tmp);cache[k].p.set(tmp,NS*3);}return cache[k];};

/* placement: fx = fraction of half-width, y, scale, rotations, spin, sway */
const PL={
  earth:{fx:.42,y:.05,s:1.25,rx:.12,ry:-.35,spin:.04},
  glasses:{fx:.56,y:-.15,s:.74,rx:.12,ry:-.42,sway:.14},
  plates:{fx:.42,y:-.1,s:.72,rx:.5,ry:-.55,sway:.12},
  engine:{fx:.5,y:0,s:.82,rx:.42,ry:.3,spin:.06},
  hourglass:{fx:.5,y:0,s:1,rx:.16,ry:0,spin:.12},
  events:{fx:.5,y:.05,s:.62,rx:.3,ry:-.35,sway:.12},
  bank:{fx:.48,y:0,s:.62,rx:.15,ry:.45,sway:.12},
  soleui:{fx:.5,y:0,s:.72,rx:.55,ry:-.3,sway:.12},
  travel:{fx:.48,y:-.15,s:.85,rx:.2,ry:-.25,sway:.12},
  contest:{fx:.5,y:-.1,s:.7,rx:.3,ry:-.4,sway:.15},
  rings:{fx:.42,y:-.1,s:.78,rx:.3,ry:-.4,spin:.05},
  network:{fx:.56,y:.05,s:.84,rx:.4,ry:0,spin:.05},
  sat:{fx:0,y:0,s:1,rx:.05,ry:0}
};
const PLM={earth:{y:1.3,s:.74},sat:{y:.95,s:.72},glasses:{y:1.25,s:.5},rings:{y:1.0,s:.5},plates:{y:1.0,s:.5},events:{y:1.0,s:.42},bank:{y:1.0,s:.46},soleui:{y:1.0,s:.48},travel:{y:1.0,s:.48},contest:{y:.95,s:.48}};

/* particles */
const geo=new THREE.BufferGeometry();
const aP0=new THREE.BufferAttribute(new Float32Array(N*3),3),aM0=new THREE.BufferAttribute(new Float32Array(N*2),2);
const first=shape('earth');
const aP1=new THREE.BufferAttribute(first.p,3),aM1=new THREE.BufferAttribute(first.m,2);
aP0.array.set(first.p);aM0.array.set(first.m);
const RR=new Float32Array(N*4);for(let i=0;i<N*4;i++)RR[i]=rnd();
geo.setAttribute('position',aP0);geo.setAttribute('aP1',aP1);geo.setAttribute('aM0',aM0);geo.setAttribute('aM1',aM1);geo.setAttribute('aR',new THREE.BufferAttribute(RR,4));
const U={uT:{value:1},uTime:{value:0},uSize:{value:MOB?15:16},uPix:{value:1},uG:{value:new Array(16).fill(0)},uMouse:{value:new THREE.Vector2(9,9)},uAsp:{value:1},uAcc:{value:new THREE.Vector3(77/255,141/255,1)},uDim:{value:1},uSwirl:{value:reduce?0:1.3},uBack:{value:.15},uRad:{value:1.8}};
U.uG.value[15]=1;
const mat=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
vertexShader:`attribute vec3 aP1;attribute vec2 aM0;attribute vec2 aM1;attribute vec4 aR;
uniform float uT,uTime,uSize,uPix,uAsp,uSwirl,uBack,uRad,uDim;uniform float uG[16];uniform vec2 uMouse;uniform vec3 uAcc;
varying vec3 vC;varying float vA;varying float vG;
void main(){float d=clamp(uT*1.7-aR.x*.7,0.,1.);float e=d*d*(3.-2.*d);
 vec3 p=mix(position,aP1,e)+(aR.yzw-.5)*sin(3.14159*e)*uSwirl;
 p+=.012*vec3(sin(uTime*.7+aR.y*40.),cos(uTime*.6+aR.z*40.),sin(uTime*.5+aR.w*40.));
 float gi=e<.5?aM0.x:aM1.x;float b=mix(aM0.y,aM1.y,e);
 float g=0.;int ig=int(gi+.5);for(int i=0;i<16;i++){if(i==ig)g=uG[i];}
 vec4 mv=modelViewMatrix*vec4(p,1.);vec4 cp=projectionMatrix*mv;vec2 sp=cp.xy/cp.w;vec2 dm=sp-uMouse;dm.x*=uAsp;float md=length(dm);
 float push=smoothstep(.16,0.,md)*step(.2,b);mv.xy+=normalize(dm+1e-4)*push*.22*(-mv.z/8.);
 gl_Position=projectionMatrix*mv;
 float tw=.8+.2*sin(uTime*1.7+aR.x*60.);
 vec4 c0=modelViewMatrix*vec4(0.,0.,0.,1.);float fb=smoothstep(-1.,.25,(mv.z-c0.z)/uRad);
 vG=g;vA=b*mix(tw,1.,g)*(1.+push*.6)*mix(uBack,1.,fb)*uDim;
 vC=mix(vec3(.78,.82,.88),uAcc*1.25+.08,g)+uAcc*push*.8;
 gl_PointSize=uSize*uPix*(.7+b*.8)*(1.+g*1.1+push*.6)/(-mv.z);}`,
fragmentShader:`varying vec3 vC;varying float vA;varying float vG;
void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float core=smoothstep(.45,0.,d);float halo=pow(1.-d,2.2);
 float a=mix(core,core*.8+halo*.55,vG);gl_FragColor=vec4(vC*(.6+core*.7),a*vA);}`});
const pts=new THREE.Points(geo,mat);pts.frustumCulled=false;scene.add(pts);
/* line layer: faint structure under the particles; lines fade out and redraw on section change */
const LV=`attribute vec3 aL;uniform float uDraw,uBack,uRad,uDim;uniform float uG[16];uniform vec3 uAcc;varying vec3 vC;varying float vA;
void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;vec4 c0=modelViewMatrix*vec4(0.,0.,0.,1.);float fb=smoothstep(-1.,.25,(mv.z-c0.z)/uRad);
 float g=0.;int ig=int(aL.x+.5);for(int i=0;i<16;i++){if(i==ig)g=uG[i];}
 vC=mix(vec3(.8,.85,.92),uAcc*1.3+.1,g);vA=aL.y*smoothstep(aL.z,aL.z+.04,uDraw)*mix(uBack,1.,fb)*uDim*(.36+g*.45);}`;
const LF=`uniform float uOp;varying vec3 vC;varying float vA;void main(){gl_FragColor=vec4(vC,vA*uOp);}`;
function lineObj(k){const c=shape(k);if(c.lo)return c.lo;const L=c.L,n=L.length/8,p=new Float32Array(n*6),a=new Float32Array(n*6);
  for(let i=0;i<n;i++){for(let j=0;j<6;j++)p[i*6+j]=L[i*8+j];const o=i/n;a[i*6]=a[i*6+3]=L[i*8+6];a[i*6+1]=a[i*6+4]=L[i*8+7];a[i*6+2]=a[i*6+5]=o;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('aL',new THREE.BufferAttribute(a,3));
  const m=new THREE.ShaderMaterial({uniforms:{uOp:{value:0},uDraw:{value:0},uAcc:U.uAcc,uG:U.uG,uDim:U.uDim,uBack:U.uBack,uRad:U.uRad},vertexShader:LV,fragmentShader:LF,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
  const o=new THREE.LineSegments(g,m);o.frustumCulled=false;return c.lo=o;}
const lines=[];
function linesTo(k){lines.forEach(l=>l.t=0);const o=lineObj(k);let e=lines.find(l=>l.o===o);
  if(!e){e={o,t:1};o.material.uniforms.uDraw.value=reduce?1.1:0;o.material.uniforms.uOp.value=1;pts.add(o);lines.push(e);}else e.t=1;}
function linesFrame(dt){for(let i=lines.length-1;i>=0;i--){const l=lines[i],u=l.o.material.uniforms;
  if(l.t){if(U.uT.value>.35)u.uDraw.value=Math.min(1.1,u.uDraw.value+dt*.75);u.uOp.value+=(1-u.uOp.value)*.1;}
  else{u.uOp.value*=.86;if(u.uOp.value<.01){pts.remove(l.o);lines.splice(i,1);}}}}
linesTo('earth');

/* overlay: parts that build in over time (bricks, roof) plus live extras (packets, signal rings) */
const OVU={uTime:U.uTime,uPix:U.uPix,uSize:U.uSize,uAcc:U.uAcc,uG:U.uG,uDim:U.uDim,uBack:U.uBack,uRad:U.uRad,uK:{value:1e9},uW:{value:0},uWY:{value:new THREE.Vector2(-1,0)}};
const OCOM=`uniform float uTime,uPix,uSize,uK,uOp,uDim,uBack,uRad,uW;uniform vec2 uWY;attribute float aW;
float wf(float y){if(aW<.5)return 1.;float h=(y-uWY.x)/(uWY.y-uWY.x);float r=smoothstep(h,h+.2,uW*1.25);return aW<1.5?1.-r*.94:r;}
uniform float uG[16];uniform vec3 uAcc;
float glow(float gi){float g=0.;int ig=int(gi+.5);for(int i=0;i<16;i++){if(i==ig)g=uG[i];}return g;}
float shown(float k){if(k<0.)return 1.;float s=clamp((uK-k)/3.,0.,1.);return s*s*(3.-2.*s);}
float back(vec4 mv){vec4 c0=modelViewMatrix*vec4(0.,0.,0.,1.);return mix(uBack,1.,smoothstep(-1.,.25,(mv.z-c0.z)/uRad));}`;
const OPV=OCOM+`attribute vec4 aA;attribute vec3 aR;varying vec3 vC;varying float vA,vG;
 void main(){float sh=shown(aA.z);vec3 p=position;p.y+=(1.-sh)*aA.w;p+=.006*vec3(sin(uTime*.7+aR.x*40.),cos(uTime*.6+aR.y*40.),sin(uTime*.5+aR.z*40.));
 vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;float g=glow(aA.x);
 vG=g;vA=aA.y*sh*uOp*uDim*back(mv)*wf(position.y)*mix(.82+.18*sin(uTime*1.7+aR.x*60.),1.,g);vC=mix(vec3(.78,.82,.88),uAcc*1.25+.08,g);
 gl_PointSize=uSize*uPix*(.7+aA.y*.8)*(1.+g*1.1)/(-mv.z);if(sh<=0.)gl_PointSize=0.;}`;
const OPF=`varying vec3 vC;varying float vA,vG;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float c=smoothstep(.45,0.,d),h=pow(1.-d,2.2);gl_FragColor=vec4(vC*(.6+c*.7),mix(c,c*.8+h*.55,vG)*vA);}`;
const OLV=OCOM+`attribute vec4 aA;varying vec3 vC;varying float vA;
 void main(){float sh=shown(aA.z);vec3 p=position;p.y+=(1.-sh)*aA.w;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;float g=glow(aA.x);
 vC=mix(vec3(.8,.85,.92),uAcc*1.3+.1,g);vA=aA.y*sh*uOp*uDim*back(mv)*wf(position.y)*(.36+g*.45);}`;
const OLF=`varying vec3 vC;varying float vA;void main(){gl_FragColor=vec4(vC,vA);}`;
const oMat=(pt)=>new THREE.ShaderMaterial({uniforms:Object.assign({},OVU,{uOp:{value:0}}),vertexShader:pt?OPV:OLV,fragmentShader:pt?OPF:OLF,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
function oPts(arr){const n=arr.length,P=new Float32Array(n*3),A=new Float32Array(n*4),R=new Float32Array(n*3),Wf=new Float32Array(n);
  arr.forEach((q,i)=>{Wf[i]=q[7]||0;P[i*3]=q[0];P[i*3+1]=q[1];P[i*3+2]=q[2];A[i*4]=q[3];A[i*4+1]=q[4];A[i*4+2]=q[5];A[i*4+3]=q[6];R[i*3]=rnd();R[i*3+1]=rnd();R[i*3+2]=rnd();});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('aA',new THREE.BufferAttribute(A,4));g.setAttribute('aR',new THREE.BufferAttribute(R,3));g.setAttribute('aW',new THREE.BufferAttribute(Wf,1));
  const o=new THREE.Points(g,oMat(1));o.frustumCulled=false;return o;}
function oLines(S){const ns=S.length,LP=new Float32Array(ns*6),LA=new Float32Array(ns*8),LW=new Float32Array(ns*2);
  S.forEach((s,i)=>{LW[i*2]=LW[i*2+1]=s[11]||0;for(let j=0;j<6;j++)LP[i*6+j]=s[j];for(let v=0;v<2;v++){LA[i*8+v*4]=s[6];LA[i*8+v*4+1]=s[7];LA[i*8+v*4+2]=s[8];LA[i*8+v*4+3]=s[9];}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(LP,3));g.setAttribute('aA',new THREE.BufferAttribute(LA,4));g.setAttribute('aW',new THREE.BufferAttribute(LW,1));
  const o=new THREE.LineSegments(g,oMat(0));o.frustumCulled=false;return o;}
const oCloud=(n,acc=1)=>oPts(Array.from({length:n},()=>[0,0,0,acc?15:0,1,-1,0]));
function oLoop(seg){const S=[];for(let i=0;i<seg;i++){const a=i/seg*TAU,b=(i+1)/seg*TAU;S.push([Math.cos(a),0,Math.sin(a),Math.cos(b),0,Math.sin(b),15,1,-1,0]);}return oLines(S);}
const upd=o=>{o.geometry.attributes.position.needsUpdate=true;};
const KPL={k:0,target:0,stage:0};
/* per-scene extras: build objects once, then update(t,dt) every frame */
const EXTRA={
network(M,g){const tot=SKN.reduce((a,b)=>a+b,0),per=MOB?18:30,sat=oCloud(tot*per),RN=Float32Array.from({length:4000},rnd);g.add(sat);
  return(t)=>{const a=sat.geometry.attributes.position.array;let j=0;SKN.forEach((c,i)=>{const C=M.C[i];for(let s=0;s<c;s++){const ang=s/c*TAU+t*(.35+i*.04),x=C[0]+Math.cos(ang)*.36,z=C[2]+Math.sin(ang)*.36;for(let k=0;k<per;k++,j++){const r=.028*Math.sqrt(RN[j%4000]),q=RN[(j*3)%4000]*TAU;a[j*3]=x+Math.cos(q)*r;a[j*3+1]=C[1]+Math.sin(q)*r;a[j*3+2]=z+Math.sin(q)*r*.6;}}});upd(sat);};},
travel(M,g){const pl=lmGroup(plane());pl.scale.setScalar(1.7);g.add(pl);const tr=oCloud(MOB?120:200),RN=Float32Array.from({length:200},rnd);g.add(tr);const v=new THREE.Vector3(),q=new THREE.Vector3();
  return(t)=>{const s=(t*.12)%1,e=s<.08?0:s>.92?1:(s-.08)/.84;const p=bez3(M.A,M.mid,M.B,e),p2=bez3(M.A,M.mid,M.B,Math.min(1,e+.01));pl.position.set(p[0],p[1]+.06,p[2]);v.set(p2[0]-p[0],p2[1]-p[1],p2[2]-p[2]);
    if(v.lengthSq()>1e-8){pl.quaternion.setFromUnitVectors(q.set(1,0,0),v.normalize());}
    tr.material._f=s<.04?s/.04:s>.96?(1-s)/.04:1;
    const a=tr.geometry.attributes.position.array,n=a.length/3;for(let k=0;k<n;k++){const u=Math.max(0,e-RN[k%200]*.18),pp=bez3(M.A,M.mid,M.B,u);a[k*3]=pp[0]+gauss()*.008;a[k*3+1]=pp[1]+.06+gauss()*.008;a[k*3+2]=pp[2]+gauss()*.008;}upd(tr);};},
contest(M,g){const tp=lmGroup(trophy());tp.position.set(...M.top);g.add(tp);const n=17,mk=oCloud(n*24),cf=oCloud(MOB?140:240),RN=Float32Array.from({length:600},rnd);g.add(mk,cf);
  return(t)=>{tp.rotation.y=t*.5;tp.position.y=M.top[1]+Math.sin(t*.8)*.04;
    const a=mk.geometry.attributes.position.array;for(let i=0;i<n;i++){const ang=i/n*TAU+t*.12,x=M.top[0]+Math.cos(ang)*.95,z=M.top[2]+Math.sin(ang)*.95,y=M.top[1]-.05;for(let k=0;k<24;k++){const j=i*24+k,r=.03*Math.sqrt(RN[j%600]),q=RN[(j*3)%600]*TAU;a[j*3]=x+Math.cos(q)*r;a[j*3+1]=y+Math.sin(q)*r*.6;a[j*3+2]=z+Math.sin(q)*r;}}upd(mk);
    const c=cf.geometry.attributes.position.array,m=c.length/3;for(let k=0;k<m;k++){const ph=(RN[k%600]+t*.18)%1,ang=RN[(k*7)%600]*TAU,r=.15+RN[(k*13)%600]*.7;c[k*3]=M.top[0]+Math.cos(ang)*r;c[k*3+1]=M.top[1]+.8-ph*2.0;c[k*3+2]=M.top[2]+Math.sin(ang)*r*.6;}upd(cf);};},
bank(M,g){const hold=new THREE.Group();hold.matrixAutoUpdate=false;hold.matrix.copy(M.mx);g.add(hold);const wm=vaultWheel(),wg=new THREE.Group();wg.add(oLines(wm.S));
  const P=wm.F.slice();wm.S.forEach(s=>{const n=Math.ceil(Math.hypot(s[3]-s[0],s[4]-s[1],s[5]-s[2])*110*s[7]+1);for(let i=0;i<n;i++){const t=rnd();P.push([s[0]+(s[3]-s[0])*t,s[1]+(s[4]-s[1])*t,s[2]+(s[5]-s[2])*t,s[6],s[7],-1,0,0]);}});wg.add(oPts(P));hold.add(wg);
  /* payments streaming into the vault */
  const ns=MOB?160:280,st=oCloud(ns*3),RN=Float32Array.from({length:ns*3},rnd);g.add(st);const routes=[[[-3.2,1.2,1.6],[-1.6,.9,1.2],[-.3,.2,-.6]],[[-3.4,-.2,1.4],[-1.8,-.1,1],[-.2,-.1,-.7]],[[-3,-1.4,1.7],[-1.5,-1,1.1],[-.3,-.35,-.6]]];
  return(t)=>{wg.rotation.z=Math.sin(t*.35)*1.2;const a=st.geometry.attributes.position.array;
    for(let r=0;r<3;r++)for(let i=0;i<ns;i++){const k=r*ns+i,s=((i%5)/5+t*.22+r*.13)%1+RN[k]*.03,p=bez3(routes[r][0],routes[r][1],routes[r][2],Math.min(1,s));a[k*3]=p[0]+gauss()*.012;a[k*3+1]=p[1]+gauss()*.012;a[k*3+2]=p[2]+gauss()*.012;}
    upd(st);};},
soleui(M,g){const knobs=M.toggles.map(()=>oCloud(40)),sl=M.sliders.map(()=>oCloud(50)),sync=oCloud(MOB?120:200);g.add(...knobs,...sl,sync);const RN=Float32Array.from({length:400},rnd);
  return(t)=>{const on=(Math.sin(t*.9)>0)?1:0;
    knobs.forEach((c,i)=>{const T=M.toggles[i],a=c.geometry.attributes.position.array;c._x=(c._x||0)+((on?.07:-.07)-(c._x||0))*.15;for(let k=0;k<40;k++){const r=.045*Math.sqrt(RN[k]),q=RN[k+40]*TAU;a[k*3]=T[0]+c._x+Math.cos(q)*r;a[k*3+1]=T[1];a[k*3+2]=T[2]+Math.sin(q)*r;}upd(c);});
    sl.forEach((c,i)=>{const S=M.sliders[i],a=c.geometry.attributes.position.array,x=S[0]+(S[1]-S[0])*(.5+.4*Math.sin(t*.6));for(let k=0;k<50;k++){const r=.04*Math.sqrt(RN[k+80]),q=RN[k+130]*TAU;a[k*3]=x+Math.cos(q)*r;a[k*3+1]=S[2];a[k*3+2]=S[3]+Math.sin(q)*r;}upd(c);});
    /* one change rises from the tokens up both stacks at once */
    const a=sync.geometry.attributes.position.array,n=a.length/3,ph=(t*.35)%1,y=-1.25+ph*2.2;for(let k=0;k<n;k++){const sx=k%2?.95:-.95,u=RN[k%400]-.5,v=RN[(k*7)%400]-.5;a[k*3]=sx+u*1.4;a[k*3+1]=y+gauss()*.01;a[k*3+2]=v*.95;}
    sync.material._f=Math.sin(Math.PI*ph);upd(sync);};},
glasses(M,g){const LC={cx:.472,cy:-.0045},ss=t=>t*t*(3-2*t),D=webApp();if(MOB)D.M=[7500,2800];
  let S=sampleCanvas(D.scroll,D.M[0],0).concat(sampleCanvas(D.fixed,D.M[1],1));
  S=S.concat(Array.from({length:70},()=>{const a=rnd(),b=rnd()*a;return{u:0,y:0,ox:b*12,oy:a*18,b:1,acc:false,layer:2};}));
  const n=S.length,arr=[];for(let L=0;L<2;L++)S.forEach(q=>arr.push([0,1e4,0,q.acc?15:0,q.b,-1,0,0]));const c=oPts(arr);g.add(c);
  const P=c.geometry.attributes.position.array,Hh=(LB.y1-LB.y0)*D.hFit,Ww=Hh*D.aspect;
  return(t)=>{const cyc=16,ph=(t%cyc)/cyc,maxS=D.CH-D.VH+40;const sp=ph<.18?0:ph<.5?ss((ph-.18)/.32):ph<.62?1:ph<.92?1-ss((ph-.62)/.3):0,scr=sp*maxS*.85;
    const cx2=(.58+.22*Math.sin(t*.55))*D.W,cy2=(.45+.25*Math.sin(t*.41+1))*D.VH;
    for(let L=0;L<2;L++){const sd=L?1:-1;for(let i=0;i<n;i++){const q=S[i],k=L*n+i;let sx,sy,ok=true;
      if(q.layer===0){sx=q.u;const y=q.y-scr;ok=y>D.top&&y<D.VH;sy=y/D.VH;}else if(q.layer===1){sx=q.u;sy=q.y/D.VH;}else{sx=(cx2+q.ox)/D.W;sy=(cy2+q.oy)/D.VH;}
      let lx=(.5-sx)*Ww+sd*.025,ly=(.5-sy)*Hh;const nx=lx/.322,ny=ly/.25,r2=nx*nx+ny*ny,f=1-.07*r2;lx*=f;ly*=f;
      if(!ok||!inLens(LC.cx+sd*lx,LC.cy+ly)){P[k*3+1]=1e4;continue;}
      P[k*3]=(sd*LC.cx+lx)*GS;P[k*3+1]=(LC.cy+ly)*GS;P[k*3+2]=LZ+.012+.045*Math.max(0,1-r2);}}
    upd(c);};},
plates(M,g){const hook=oCloud(60),cable=oLines([[0,0,0,0,0,0,0,.8,-1,0]]),pulse=oLoop(48);g.add(hook,cable,pulse);let trolley=M.crane.x-1.2;
  // one continuous build: plan, bricks, walls and roof, then the beacon; the phase follows build progress, not the step in view
  return(t,dt)=>{const end=M.ROOF+2,st=KPL.k<M.PLAN?0:KPL.k<M.BRK?1:KPL.k<end?2:3;KPL.stage=st;
    KPL.k=Math.min(end,KPL.k+dt*(st===0?3.2:st===1?34:8));OVU.uK.value=KPL.k;
    gT[3]=st===0?1:.35;gT[2]=st===3?1:0;OVU.uWY.value.set(-1,M.top);{const wt=st>=2?1:0,u=OVU.uW;u.value+=Math.sign(wt-u.value)*Math.min(Math.abs(wt-u.value),dt*(wt?.55:1.2));}
    const k=KPL.k,bi=Math.max(0,Math.min(M.bricks.length-1,Math.floor(k-M.PLAN+1))),b=M.bricks[bi];const tx=st===1?b.c[0]:M.crane.x-1.2,tz=st===1?b.c[2]:M.crane.z;
    trolley+=(tx-trolley)*.12;const hy=st===1?b.c[1]+.25:M.crane.y-.6;
    const cp=cable.geometry.attributes.position.array;cp[0]=cp[3]=trolley;cp[1]=M.crane.y;cp[4]=hy;cp[2]=cp[5]=tz;upd(cable);
    const hp=hook.geometry.attributes.position.array;for(let i=0;i<60;i++){hp[i*3]=trolley+gauss()*.02;hp[i*3+1]=hy+gauss()*.02;hp[i*3+2]=tz+gauss()*.02;}upd(hook);
    hook.visible=cable.visible=st<=1;
    const s=(t*.5)%1;pulse.visible=st===3;pulse.position.set(M.bx,M.top+M.RH+.5,M.zm);pulse.scale.setScalar(.06+s*1.4);pulse.material._f=Math.pow(1-s,1.6);};},
events(M,g){const n1=MOB?260:420,n2=MOB?150:240,c0=oCloud(n1,0),cs=M.APPS.map(()=>oCloud(n2,1));g.add(c0,...cs);const R=Float32Array.from({length:2000},rnd);
  return(t)=>{gT[1]=.75+.25*Math.sin(t*3);
    const r0=M.ROUTES[0],a0=c0.geometry.attributes.position.array;for(let i=0;i<n1;i++){const s=((i%6/6+t*.32)%1)+R[i]*.025;const p=bez3(r0[0],r0[1],r0[2],Math.min(1,s));a0[i*3]=p[0]+gauss()*.015;a0[i*3+1]=p[1]+gauss()*.015;a0[i*3+2]=p[2]+gauss()*.015;}upd(c0);
    cs.forEach((c,ci)=>{const r=M.ROUTES[ci+1],a=c.geometry.attributes.position.array;for(let i=0;i<n2;i++){const s=((i%4/4+t*.27+ci*.21)%1)+R[i+ci*300]*.03;const p=bez3(r[0],r[1],r[2],Math.min(1,s));a[i*3]=p[0]+gauss()*.014;a[i*3+1]=p[1]+gauss()*.014;a[i*3+2]=p[2]+gauss()*.014;}upd(c);});};},
sat(M,g){
  /* atmosphere: a thin shell over the Earth cap; each point glows by how edge-on it is to the camera (fresnel) */
  const AN=MOB?2600:5200,aa=[],at=[];for(let i=0;i<AN;i++){let y,x,z;do{y=.84+rnd()*.16;const ph=rnd()*TAU,r=Math.sqrt(1-y*y);x=Math.cos(ph)*r;z=Math.sin(ph)*r;}while(false);
    const f=1.006+Math.pow(rnd(),2.2)*.05;at.push([x,y,z,f]);aa.push([x*M.ER*f,M.cy+y*M.ER*f,z*M.ER*f,15,0,-1,0,0]);}
  const atmo=oPts(aa);g.add(atmo);const cam=new THREE.Vector3();
  const upd2=()=>{g.updateMatrixWorld();cam.copy(camera.position);g.worldToLocal(cam);const A=atmo.geometry.attributes.aA.array,P=atmo.geometry.attributes.position.array;
    for(let i=0;i<AN;i++){const[x,y,z,f]=at[i];let vx=cam.x-P[i*3],vy=cam.y-P[i*3+1],vz=cam.z-P[i*3+2];const l=Math.hypot(vx,vy,vz);const nd=Math.abs((x*vx+y*vy+z*vz)/l);
      const fr=Math.pow(1-nd,3.2),hf=1-(f-1.006)/.05;A[i*4+1]=Math.min(1,fr*1.6)*(.25+.75*hf);}
    atmo.geometry.attributes.aA.needsUpdate=true;};
  const rings=[];const up=new THREE.Vector3(0,1,0);for(let w=0;w<5;w++){const r=new THREE.Group(),c=oCloud(MOB?160:260),l=oLoop(80);
    const a=c.geometry.attributes.position.array;for(let i=0;i<a.length/3;i++){const t=rnd()*TAU;a[i*3]=Math.cos(t);a[i*3+1]=gauss()*.01;a[i*3+2]=Math.sin(t);}r.add(c,l);g.add(r);rings.push({r,c,l});}
  return(t)=>{upd2();rings.forEach((o,w)=>{const s=(w/5+t*.16)%1;o.r.position.copy(M.feed).addScaledVector(M.down,.05+s*2.1);o.r.quaternion.setFromUnitVectors(up,M.down);o.r.scale.setScalar(.08+s*1.25);
    const op=Math.min(1,s/.12)*Math.pow(1-s,1.7);o.c.material._f=op;o.l.material._f=op*.9;});};}
};
function ovObj(k){const c=shape(k);if(c.ovr!==undefined)return c.ovr;if(!c.ov&&!EXTRA[k])return c.ovr=null;
  const g=new THREE.Group();if(c.ov){if(c.ov.S.length)g.add(oLines(c.ov.S));if(c.ov.F.length||c.ov.S.some(s=>s[10])){const P=c.ov.F.slice();
    c.ov.S.forEach(s=>{if(!s[10])return;const n=Math.ceil(Math.hypot(s[3]-s[0],s[4]-s[1],s[5]-s[2])*110*s[7]+1);for(let i=0;i<n;i++){const t=rnd();P.push([s[0]+(s[3]-s[0])*t+gauss()*.004,s[1]+(s[4]-s[1])*t+gauss()*.004,s[2]+(s[5]-s[2])*t+gauss()*.004,s[6],s[7],s[8],s[9],s[11]||0]);}});
    if(P.length)g.add(oPts(P));}}
  const u=EXTRA[k]?EXTRA[k](c.meta,g):null;return c.ovr={g,u,op:0,t:0};}
const ovs=[];
function ovTo(k){ovs.forEach(o=>o.t=0);const o=ovObj(k);if(!o)return;o.t=1;if(!ovs.includes(o)){o.op=0;pts.add(o.g);ovs.push(o);}}
function ovFrame(t,dt){for(let i=ovs.length-1;i>=0;i--){const o=ovs[i];
  if(o.t){if(U.uT.value>.55)o.op=Math.min(1,o.op+dt*1.4);if(o.u&&!reduce)o.u(t,dt);else if(o.u&&reduce&&!o.r1){o.u(1,1);o.r1=1;}}
  else{o.op*=.86;if(o.op<.01){pts.remove(o.g);ovs.splice(i,1);continue;}}
  o.g.traverse(m=>{if(m.material&&m.material.uniforms)m.material.uniforms.uOp.value=o.op*(m.material._f!=null?m.material._f:1);});}}


/* stars */
{const c=MOB?700:1400,p=new Float32Array(c*3),r=new Float32Array(c);for(let i=0;i<c;i++){p[i*3]=(rnd()-.5)*26;p[i*3+1]=(rnd()-.5)*80-30;p[i*3+2]=-6-rnd()*18;r[i]=rnd();}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('aR',new THREE.BufferAttribute(r,1));
 var stars=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{uTime:U.uTime,uPix:U.uPix},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
 vertexShader:`attribute float aR;uniform float uTime,uPix;varying float vA;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;vA=(.25+.55*aR)*(.6+.4*sin(uTime*(.5+aR)+aR*50.));gl_PointSize=(1.+aR*1.6)*uPix;}`,
 fragmentShader:`varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.85,.9,1.),(1.-d)*vA);}`}));
 stars.frustumCulled=false;scene.add(stars);}

/* ---------- scene switching ---------- */
let cur='earth',fullUp=false;const rot={x:.3,y:-.35,z:0};const gT=new Array(16).fill(0);gT[15]=1;
const fdim=document.getElementById('fdim'),scanEl=document.getElementById('scan');
const ease=d=>d*d*(3-2*d);
function goScene(k){if(k===cur||!BUILD[k])return;
  const T=U.uT.value,sw=U.uSwirl.value,P0=aP0.array,P1=aP1.array,M0=aM0.array,M1=aM1.array;
  if(T<1){for(let i=0;i<N;i++){const e=ease(Math.min(1,Math.max(0,T*1.7-RR[i*4]*.7))),s=Math.sin(Math.PI*e)*sw;
      for(let c=0;c<3;c++)P0[i*3+c]=P0[i*3+c]+(P1[i*3+c]-P0[i*3+c])*e+(RR[i*4+1+c]-.5)*s;
      M0[i*2]=e<.5?M0[i*2]:M1[i*2];M0[i*2+1]=M0[i*2+1]+(M1[i*2+1]-M0[i*2+1])*e;}}
  else{P0.set(P1);M0.set(M1);}
  const s=shape(k);aP1.array=s.p;aM1.array=s.m;aP0.needsUpdate=aP1.needsUpdate=aM0.needsUpdate=aM1.needsUpdate=true;
  U.uT.value=0;cur=k;fullUp=true;linesTo(k);ovTo(k);if(k==='plates'){KPL.k=0;OVU.uW.value=0;}
  const S={sec:secOf(k)};if(SCENE_DIM[k])fdim.textContent=SCENE_DIM[k];
  scanEl.classList.remove('go');void scanEl.offsetWidth;if(!reduce)scanEl.classList.add('go');
  ticks.forEach((t,i)=>t.classList.toggle('on',i===S.sec));
  document.querySelectorAll('#sideList a').forEach((a,i)=>a.classList.toggle('on',i===S.sec));
  document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+SEC_IDS[S.sec]));
  const pl=place(k);rot.y=wrapNear(rot.y,pl.ry);}
const ticksEl=document.getElementById('ticks');ticksEl.innerHTML='<span></span>'.repeat(SEC_IDS.length);const ticks=[...ticksEl.children];ticks[0].classList.add('on');
const wrapNear=(a,t)=>{while(a-t>Math.PI)a-=TAU;while(t-a>Math.PI)a+=TAU;return a;};
function place(k){const p=PL[k],m=PLM[k]||{};const asp=W/H,halfW=halfH*asp;
  // mobile: the drawing lives in the top third, the 32vh stage above each section's text
  if(mobile)return{x:0,y:(m.y!=null?m.y:1.0)+.3,s:(m.s||p.s*.62)*Math.min(1,asp/.5)*.85,rx:p.rx,ry:p.ry,spin:p.spin,sway:p.sway};
  // narrower desktop screens (below 16:10) push the drawing further right so it clears the text column
  return{x:(p.fx+Math.max(0,1.6-asp)*.3)*halfW,y:p.y,s:p.s*Math.min(1.15,Math.max(.75,asp/1.6)),rx:p.rx,ry:p.ry,spin:p.spin,sway:p.sway};}

/* ---------- tags (3D labels) ---------- */
const tagsEl=document.getElementById('tags');tagsEl.innerHTML='';
const TAGS={earth:[{t:'Jakarta\nUTC+7',p:()=>sph(-6.2*d2r,0,1.5),hi:1}],network:SKILLS.map((s,i)=>({t:s[0],g:i+1,p:()=>NETC[i],dn:i%2,ll:1})),
  sat:[{t:'TX · ready',p:()=>{const M=cache.sat&&cache.sat.meta;return M?[M.feed.x,M.feed.y,M.feed.z]:null;},hi:1},{t:'Indonesia',p:()=>mobile?null:[0,-2.4,0]}],
  plates:[{t:'Blueprint',p:()=>{const M=cache.plates.meta;return KPL.stage===0?[M.x0-.1,-1,M.z0+M.BD+.35]:null;}},
    {t:'Brick',hi:1,p:()=>{const M=cache.plates.meta;if(KPL.stage!==1)return null;const bi=Math.max(0,Math.min(M.bricks.length-1,Math.floor(KPL.k-M.PLAN)));return M.bricks[bi].c;},live:()=>{const M=cache.plates.meta;return 'Brick '+Math.max(0,Math.min(M.bricks.length,Math.floor(KPL.k-M.PLAN)))+' / '+M.bricks.length;}},
    {t:'Walls & roof',hi:1,p:()=>{const M=cache.plates.meta;return KPL.stage===2?[M.x0+M.BW*.3,M.top+M.RH,M.zm]:null;},dir:'l'},
    {t:'Beacon',hi:1,p:()=>{const M=cache.plates.meta;return KPL.stage===3?[M.bx,M.top+M.RH+.5,M.zm]:null;}},
    {t:'Tower crane',p:()=>{const M=cache.plates.meta;return KPL.stage===1?[M.crane.x,M.crane.y,M.crane.z]:null;}}],
  rings:[{t:'',hi:1,p:()=>{const M=cache.rings.meta,st=msStage(),i=st*M.per+1,a=M.A0+(i+.5)*M.span,y=M.Yb+(i+1)*M.rise;return[Math.cos(a)*M.r1,y,Math.sin(a)*M.r1];},live:()=>MS[msStage()][1]},
    {t:'Today',p:()=>[.7,cache.rings.meta.top+.02,0]},{t:'The lab',p:()=>[-1.75,cache.rings.meta.Yb,0],dn:1}],
  glasses:[{t:'Your daily apps',p:()=>[-(.47+.24)*1.9,.17*1.9,.9*1.9],hi:1,dir:'l'}],
  hourglass:[{t:'Work shipped',p:()=>[.15,-.88,.1],hi:1}],engine:[{t:'Shared engine',p:()=>[.4,.4,.4],hi:1}],events:[{t:'Core system',p:()=>[-1.85,.62,.48],dir:'l'},{t:'Middle layer',p:()=>[0,-.32,.55],hi:1,dn:1,dir:'l'}].concat([0,1,2].map(i=>({t:'Azure app '+(i+1),dir:'r',dn:i===2?1:0,p:()=>{const a=cache.events.meta.APPS[i];return[a[0],a[1]+.26,a[2]+.39];}})))};
TAGS.bank=[{t:'Payments in',p:()=>mobile?null:[-1.6,.9,1.2],dir:'l'},{t:'Vault door',hi:1,p:()=>{const v=new THREE.Vector3(0,.6,VAULT.hinge[2]+.4).applyMatrix4(vaultMx());return[v.x,v.y,v.z];}}];
TAGS.soleui=[{t:'Design tokens',p:()=>[-1.4,-1.25,.4],dn:1,dir:'l'},{t:'React',hi:1,p:()=>[-1.6,.85,-.45],dir:'l'},{t:'Blazor',hi:1,p:()=>[.22,.85,-.5],dir:'r',ll:1.5}];
TAGS.travel=[{t:'Approved',hi:1,p:()=>[-.75,.52,.75],dir:'l'},{t:'Flight booked',p:()=>{const M=cache.travel.meta;return M.B;},dir:'r'}];
TAGS.contest=[{t:'Leaderboard',p:()=>[-1.0,-.05,-.2],dir:'l'},{t:'17 competitions',hi:1,p:()=>{const M=cache.contest.meta;return[M.top[0]+.2,M.top[1]+.35,M.top[2]];},dir:'r'}];
const msStage=()=>{const e=document.querySelector('#experience .ms.on');return e?+e.dataset.g-1:0;};
const tagNodes={};Object.keys(TAGS).forEach(k=>{tagNodes[k]=TAGS[k].map(o=>{const d=document.createElement('div');d.className='tag'+(o.hi?' hi':'');d.innerHTML='<svg aria-hidden="true"><polyline/></svg><i class="dot"></i><div class="bx">'+'<span>'+esc(o.t.replace(/\n/g,' · '))+'</span>'+'</div>';tagsEl.appendChild(d);return d;});});
const v3=new THREE.Vector3(),vc=new THREE.Vector3();
function drawTags(){Object.keys(TAGS).forEach(k=>{const show=k===cur&&U.uT.value>=.85&&!(mobile&&k==='network')&&textOver<.3;TAGS[k].forEach((o,i)=>{const el=tagNodes[k][i];
    if(!show){el.style.opacity=0;return;}const p=o.p();if(!p){el.style.opacity=0;return;}if(o.live){const tx=o.live();if(tx!==el._tx){el._tx=tx;el.querySelector('span').textContent=tx;el._l=undefined;}}
    v3.set(p[0],p[1],p[2]).applyMatrix4(pts.matrixWorld);vc.set(0,0,0).applyMatrix4(pts.matrixWorld);
    const facing=k!=='earth'||(v3.z-vc.z)>.2;v3.project(camera);
    const x=(v3.x*.5+.5)*W,y=(-v3.y*.5+.5)*H;el.style.transform=`translate(${x}px,${y}px)`;
    let left=mobile?x>W*.55:o.dir?o.dir==='l':x>W*.8;{const bw=el.querySelector('.bx').offsetWidth,sp=(mobile?36:66)+bw;if(!left&&x+sp>W-24)left=true;else if(left&&x-sp<16)left=false;}if(el._l!==left||el._m!==mobile){el._l=left;el._m=mobile;el.classList.toggle('l',left);const lx=mobile?24:46,ly=(mobile?26:42)*(o.dn?-1:1)*(o.ll||1),lh=mobile?12:20,sg=left?-1:1;el.style.setProperty('--ly',ly+'px');el.querySelector('polyline').setAttribute('points',`0,0 ${sg*lx},${-ly} ${sg*(lx+lh)},${-ly}`);}
    // hide a label whose box would sit on the section's text block (the drawing drifts with scroll)
    let onText=false;if(colRects.length){const bw=el.querySelector('.bx').offsetWidth,off=(mobile?36:66),ly=(mobile?26:42)*(o.dn?-1:1)*(o.ll||1),bl=left?x-off-bw:x+off,bt=y-ly-12;
      onText=colRects.some(r=>bl<r.right&&bl+bw>r.left&&bt<r.bottom&&bt+24>r.top);}
    el.style.opacity=facing&&!onText&&x>0&&x<W?1:0;if(o.g)el.classList.toggle('hi',U.uG.value[o.g]>.5);});});}

/* ---------- scroll ---------- */
const scEls=[...document.querySelectorAll('[data-scene]')];
// footLift: world units the drawing rises so it stays above the footer as the footer scrolls in
const footEl=root.querySelector('footer');let footLift=0;
let scrollY0=0,parY=0,activeEl=scEls[0],hoverG=0;
const topfade=document.getElementById('topfade');
// mobile: the drawing sits in the top third of the screen; fade it while a heading block or story card crosses that band
let textOver=0;
function dimForText(vh){textOver=0;if(mobile)document.querySelectorAll('.bp #home > .lbl,.bp #home h1,.bp .hero-sub,.bp #home .meta,.bp section > .col,.bp .stat,.bp .rows .row,.bp .story .card,.bp .ai2 > div,.bp .work-cta,.bp .step,.bp .ms,.bp .sg').forEach(c=>{const b=c.getBoundingClientRect();
    textOver=Math.max(textOver,Math.min(1,Math.max(0,Math.min(vh*.36-b.top,b.bottom-vh*.08)/(vh*.1))));});
  U.uDim.value=mobile?.7-.6*textOver:1;}
const ai2First=document.querySelector('.ai2');
let colRects=[];
function onScroll(){const vh=innerHeight,y=scrollY;scrollY0=y;{const fr=footEl.getBoundingClientRect();const p=Math.max(0,Math.min(1,(vh-fr.top)/fr.height));footLift=mobile?0:p*(fr.height+vh*.08)/vh*2*halfH;}topfade.classList.toggle('on',y>30);dimForText(vh);revealPast();
  colRects=[...document.querySelectorAll('.bp section > .col')].map(c=>c.getBoundingClientRect()).filter(r=>r.bottom>0&&r.top<vh);
  // mobile lists the "also shipped" items tightly, so only the first one switches the drawing
  let k=scEls[0];for(const el of scEls){if(mobile&&el!==ai2First&&el.classList.contains('ai2'))continue;if(el.getBoundingClientRect().top<vh*.55)k=el;}
  activeEl=k;goScene(k.dataset.scene);document.querySelectorAll('.ai2').forEach(e=>e.classList.toggle('on',e===k));
  const r=k.getBoundingClientRect();parY=Math.max(-1,Math.min(1,((vh*.5)-(r.top+r.height/2))/Math.max(vh,r.height)));
  for(let i=1;i<16;i++)gT[i]=0;
  const sec=k.closest('section')||k;
  if(cur==='engine')gT[1]=1;if(cur==='hourglass')gT[1]=.8;
  const items=[...sec.querySelectorAll('[data-g]')];let on=null;
  items.forEach(el=>{const b=el.getBoundingClientRect();if(b.top<vh*.62)on=el;});
  if(cur==='network'&&hoverG)on=items[hoverG-1];
  items.forEach(el=>el.classList.toggle('on',el===on));
  if(cur==='plates'){/* the build runs on its own clock (EXTRA.plates) */}
  else if(on){gT[+on.dataset.g]=1;if(cur==='rings')for(let i=1;i<+on.dataset.g;i++)gT[i]=.22;}
  if(textOver)for(let i=1;i<16;i++)gT[i]*=1-textOver;}
addEventListener('scroll',onScroll,{passive:true,signal});
document.getElementById('sk').addEventListener('pointerover',e=>{const g=e.target.closest('.sg');hoverG=g?+g.dataset.g:0;onScroll();},{signal});
document.getElementById('sk').addEventListener('pointerleave',()=>{hoverG=0;onScroll();},{signal});

/* ---------- pointer ---------- */
const mouse={x:0,y:0,tx:0,ty:0,in:false};const curEl=document.getElementById('cur'),curT=document.getElementById('curT');
// corner brackets wrap the hovered control; with nothing hovered they sit collapsed around the pointer, hidden
const curB=document.getElementById('curB'),bk=[...curB.querySelectorAll('i')],curL=document.getElementById('curL');let picked=null;
const pick=(a,x,y)=>{picked=a;let l=x-10,t=y-10,r=x+10,b=y+10;
  if(a){const q=a.getBoundingClientRect();l=q.left-6;t=q.top-6;r=q.right+6;b=q.bottom+6;}
  curB.classList.toggle('on',!!a);if(a)curL.textContent=a.dataset.c||'open';curL.style.transform=`translate(${r}px,${b+4}px) translateX(-100%)`;
  [[l,t],[r-8,t],[l,b-8],[r-8,b-8]].forEach(([u,v],i)=>{bk[i].style.transform=`translate(${u}px,${v}px)`;});};
let px=-99,py=-99;
// scrolling moves content under a still pointer, so re-pick from the last pointer position
addEventListener('scroll',()=>{if(!curEl.classList.contains('on'))return;const a=document.elementFromPoint(px,py)?.closest('a,button')||null;
  if(a||picked){curEl.classList.toggle('hov',!!a);if(a)curT.textContent=a.dataset.c||'open';pick(a,px,py);}},{passive:true,signal});
addEventListener('pointermove',e=>{mouse.tx=e.clientX/W*2-1;mouse.ty=-(e.clientY/H*2-1);mouse.in=e.pointerType==='mouse';
  curEl.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;if(mouse.in)curEl.classList.add('on');
  const a=e.target.closest('a,button');curEl.classList.toggle('hov',!!a);px=e.clientX;py=e.clientY;pick(a,px,py);
  curT.textContent=a?(a.dataset.c||'open'):`x ${String(Math.round(e.clientX)).padStart(4,'0')} y ${String(Math.round(e.clientY)).padStart(4,'0')}`;},{passive:true,signal});
document.addEventListener('pointerleave',()=>{mouse.in=false;},{signal});

/* ---------- ui ---------- */
const side=document.getElementById('side'),burger=document.getElementById('burger');
const pn=side.querySelector('.pn'),isOpen=()=>side.classList.contains('open');
// closed menu is inert (out of tab order and the a11y tree); open menu locks page scroll and holds focus
const setMenu=(o,back)=>{side.classList.toggle('open',o);side.inert=!o;burger.setAttribute('aria-expanded',o);document.documentElement.style.overflow=o?'hidden':'';
  if(o)pn.querySelector('.x').focus();else if(back)burger.focus({preventScroll:true});};
burger.onclick=()=>setMenu(true);
side.querySelectorAll('[data-close]').forEach(el=>el.addEventListener('click',()=>setMenu(false,true),{signal}));
side.querySelectorAll('#sideList a,.foot a').forEach(el=>el.addEventListener('click',()=>setMenu(false),{signal}));
addEventListener('keydown',e=>{if(!isOpen())return;
  if(e.key==='Escape')setMenu(false,true);
  else if(e.key==='Tab'){const f=pn.querySelectorAll('a[href],button'),a=f[0],z=f[f.length-1];
    if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}},{signal});
// the system cursor is hidden only while this script draws the crosshair (see .bp.cur in the CSS)
root.classList.add('cur');
signal.addEventListener('abort',()=>{document.documentElement.style.overflow='';root.classList.remove('cur');});
const toast=document.getElementById('toast');
// toast is a live region: clear, then set the text on the next frame so a repeat message is announced again
let toastId;const done=(m,ms=1800)=>{toast.textContent='';requestAnimationFrame(()=>{toast.textContent=m;toast.classList.add('on');clearTimeout(toastId);toastId=setTimeout(()=>toast.classList.remove('on'),ms);});};
const addr=document.getElementById('mailAddr');
// clipboard API needs HTTPS or localhost; otherwise select the address and try the legacy copy, and leave it selected if that fails too
const fallback=()=>{const sel=getSelection(),r=document.createRange();r.selectNodeContents(addr);sel.removeAllRanges();sel.addRange(r);
  let ok=false;try{ok=document.execCommand('copy');}catch(e){}
  if(ok){sel.removeAllRanges();done('Email copied');}else done("Couldn't copy. The address is selected",4000);};
document.getElementById('mail').onclick=()=>{
  try{navigator.clipboard.writeText(addr.textContent).then(()=>done('Email copied'),fallback);}catch(e){fallback();}};
const clock=document.getElementById('clock'),fclock=document.getElementById('fclock');const tick=()=>{const d=new Date(Date.now()+7*3600e3);clock.textContent=fclock.textContent=d.toISOString().slice(11,16);};tick();const clockId=setInterval(tick,30e3);

/* ---------- resize & loop ---------- */
function resize(){W=innerWidth;H=innerHeight;mobile=W<900||W/H<.9;const pr=Math.min(devicePixelRatio||1,MOB?1.5:1.75);
  renderer.setPixelRatio(pr);renderer.setSize(W,H,false);camera.aspect=W/H;camera.updateProjectionMatrix();U.uPix.value=pr*Math.max(.85,H/900)*1.3;U.uAsp.value=W/H;
}
addEventListener('resize',()=>{resize();onScroll();},{signal});resize();onScroll();
let last=performance.now(),tm=0,spinAcc=0;
const tmp=new Float32Array(D*3);
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;tm+=dt;U.uTime.value=tm;
  if(U.uT.value<1)U.uT.value=Math.min(1,U.uT.value+dt/(reduce?.6:1.7));
  const pl=place(cur);
  mouse.x+=(mouse.tx-mouse.x)*.06;mouse.y+=(mouse.ty-mouse.y)*.06;
  U.uMouse.value.set(mouse.in?mouse.tx:9,mouse.in?mouse.ty:9);
  camera.position.x=mouse.x*.32;camera.position.y=mouse.y*.22;camera.lookAt(0,0,0);
  const L=.05;
  pts.position.x+=(pl.x-pts.position.x)*L;pts.position.y+=(pl.y+parY*(mobile?.25:.55)+footLift-pts.position.y)*L;
  const sc=pts.scale.x+(pl.s-pts.scale.x)*L;pts.scale.setScalar(sc);
  if(pl.spin&&!reduce)rot.y+=pl.spin*dt*(.4+.6*Math.min(1,U.uT.value*1.5)),rot.y=wrapNear(rot.y,pl.ry);
  const ty=pl.spin?rot.y:pl.ry+(pl.sway&&!reduce?Math.sin(tm*.3)*pl.sway:0);
  if(pl.spin){pts.rotation.y=wrapNear(pts.rotation.y,ty);pts.rotation.y+=(ty-pts.rotation.y)*.08;}else{pts.rotation.y=wrapNear(pts.rotation.y,ty);pts.rotation.y+=(ty-pts.rotation.y)*L;}
  pts.rotation.x+=(pl.rx+mouse.y*-.06-pts.rotation.x)*L;
  stars.position.y=scrollY0/H*1.1;stars.position.x=-mouse.x*.15;
  U.uBack.value+=((cur==='earth'?.1:cur==='sat'?1:.4)-U.uBack.value)*.05;U.uRad.value=1.6*sc;
  for(let i=0;i<16;i++)U.uG.value[i]+=(gT[i]-U.uG.value[i])*.06;U.uG.value[15]=1-textOver;
  if(!reduce){DYN[cur](tm,tmp);const s=cache[cur].p;s.set(tmp,NS*3);aP1.clearUpdateRanges();if(fullUp)fullUp=false;else aP1.addUpdateRange(NS*3,D*3);aP1.needsUpdate=true;}
  linesFrame(dt);ovFrame(tm,dt);renderer.render(scene,camera);pts.updateMatrixWorld();drawTags();
  raf=requestAnimationFrame(frame);}
let raf=requestAnimationFrame(frame);

return()=>{ac.abort();cancelAnimationFrame(raf);clearInterval(clockId);io.disconnect();renderer.dispose();renderer.forceContextLoss();};
}
