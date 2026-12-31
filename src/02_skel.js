/* =======================================================================
   SKELETON + POSES + CLIPS
   Pose angles: 0 = straight down, + = toward the facing direction.
   aF/aB = [shoulder, elbow, wrist] (in the chest frame)   lF/lB = [hip, knee, foot]
   Knees flex backward (<=0), elbows forward (>=0). y pushes the hips down (crouch).
   ======================================================================= */
const SK={THIGH:44,SHIN:44,ANK:6,SP1:22,SP2:28,NECK:9,HR:11,UA:31,FA:29,HAND:9,HIP:92};
// in depth: tw torso twist, yw whole body turned, rl rolled, hy head turned; zF zB hands and lzF lzB feet toward us
const _PKEYS=['x','y','lean','ch','hd','pt','tw','yw','rl','hy','zF','zB','lzF','lzB'],_ANG=['rot','wa','wb'];
function P(o){return Object.assign({x:0,y:0,lean:0,ch:0,hd:0,rot:0,wa:0,wb:0,wl:1,pt:0,gF:0,gB:0,
  aF:[.3,.4,0],aB:[.2,.45,0],lF:[-.15,-.1,0],lB:[.15,-.2,0]},o);}
/* two-bone IK in the pose convention, knee pointing forward */
function ik2(hx,hy,tx,ty,a,b){
  const dx=tx-hx,dy=ty-hy,d=clamp(Math.hypot(dx,dy),Math.abs(a-b)+.01,(a+b)*.9995);
  const phi=Math.atan2(dx,dy),al=Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1)),th=phi+al;
  const kx=hx+Math.sin(th)*a,ky=hy+Math.cos(th)*a;return[th,Math.atan2(tx-kx,ty-ky)-th];
}
/* author grounded poses by where the feet stand: fx=[frontX,backX] */
function SP(o){
  const p=P(o);
  if(o.fx){const hy=-SK.HIP+p.y,ay=-SK.ANK,x0=p.x||0,fy=o.fy||[0,0];
    const f=ik2(x0+4.5,hy,o.fx[0],ay-fy[0],SK.THIGH,SK.SHIN),b=ik2(x0-4.5,hy,o.fx[1],ay-fy[1],SK.THIGH,SK.SHIN);
    p.lF=[f[0],f[1],p.lF[2]];p.lB=[b[0],b[1],p.lB[2]];}
  return p;
}
function copyPose(p){const o=Object.assign({},p);o.aF=p.aF.slice();o.aB=p.aB.slice();o.lF=p.lF.slice();o.lB=p.lB.slice();return o;}
function mixPose(a,b,t){
  const o={};
  for(const k of _PKEYS){const v=lerp(a[k]||0,b[k]||0,t);if(v||k in a)o[k]=v;}
  // angles that spin (weapon, whole body) take the short way unless a key steps > 1.25 half-turns
  for(const k of _ANG){const A=a[k]||0;let d=(b[k]||0)-A;while(d>3.93)d-=TAU;while(d<-3.93)d+=TAU;o[k]=A+d*t;}
  for(const k of['aF','aB','lF','lB']){const A=a[k],B=b[k];o[k]=[lerp(A[0],B[0],t),lerp(A[1],B[1],t),lerp(A[2]||0,B[2]||0,t)];}
  o.wl=lerp(a.wl===undefined?1:a.wl,b.wl===undefined?1:b.wl,t);
  const d=t<.5?a:b;o.gF=d.gF;o.gB=d.gB;
  return o;
}
function withP(p,ov){return Object.assign(copyPose(p),ov);}

/* ---------------- skeleton ---------------- */
function skel(po,S,gw,plant){
  const K={S};gw=gw||1;
  const hy=(-SK.HIP+po.y)*S,hx=(po.x||0)*S;
  const le=po.lean,l2=le+po.ch;
  K.hip=[hx,hy];K.le=le;K.lt=l2;
  K.waist=add2(K.hip,[Math.sin(le),-Math.cos(le)],SK.SP1*S);
  K.chest=add2(K.waist,[Math.sin(l2),-Math.cos(l2)],SK.SP2*S);
  K.fw=[Math.cos(l2),Math.sin(l2)];K.up=[Math.sin(l2),-Math.cos(l2)];
  K.neck=add2(K.chest,K.up,3*S);
  K.ha=l2+po.hd;
  K.head=add2(K.neck,[Math.sin(K.ha),-Math.cos(K.ha)],(SK.NECK+SK.HR*.55)*S);
  const shF=add2(add2(K.chest,K.fw,2*S*gw),K.up,-4*S),shB=add2(add2(K.chest,K.fw,-4.5*S*gw),K.up,-3.5*S);
  const arm=(sp,a)=>{const A1=a[0]-l2,e=add2(sp,dirA(A1),SK.UA*S),A2=A1+a[1],w=add2(e,dirA(A2),SK.FA*S),A3=A2+(a[2]||0),h=add2(w,dirA(A3),SK.HAND*S);
    return{s:sp,e,w,h,A1,A2,A3};};
  K.aF=arm(shF,po.aF);K.aB=arm(shB,po.aB);
  const leg=(hj,l)=>{const k=add2(hj,dirA(l[0]),SK.THIGH*S),A2=l[0]+l[1],a=add2(k,dirA(A2),SK.SHIN*S);return{h:hj,k,a,A1:l[0],A2,f:l[2]||0,plant:0};};
  const hjF=[hx+3.4*S*gw,hy+1.5*S],hjB=[hx-3.4*S*gw,hy];
  K.lF=leg(hjF,po.lF);K.lB=leg(hjB,po.lB);
  if(plant&&Math.abs(po.rot||0)<.2){
    for(const L of[K.lF,K.lB]){const gy=-SK.ANK*S;
      if(L.a[1]>gy-12*S){const r=ik2(L.h[0],L.h[1],L.a[0],gy,SK.THIGH*S,SK.SHIN*S);
        L.A1=r[0];L.A2=r[0]+r[1];L.k=add2(L.h,dirA(L.A1),SK.THIGH*S);L.a=add2(L.k,dirA(L.A2),SK.SHIN*S);L.plant=1;}}
  }
  // foot: flat when planted, otherwise perpendicular to the shin and pointed by pt
  for(const L of[K.lF,K.lB]){L.fa=L.plant?0:(-L.A2+lerp(.2,1.25,po.pt||0))+L.f;
    L.toe=add2(L.a,[Math.cos(L.fa),Math.sin(L.fa)],15*S);L.heel=add2(L.a,[Math.cos(L.fa),Math.sin(L.fa)],-4*S);}
  return K;
}

/* ---------------- clips ----------------
   clip: {d, k:[[t,pose|name,ease],...], rm:[[t,dx,dy?,ease]...] root motion (units, facing space)}
   ease on a key shapes the segment arriving at that key.                         */
let POSEFN=null;          // resolver for named poses (set by the pose library)
function clipPose(clip,t,f){
  const K=clip.k,rp=v=>typeof v==='string'?POSEFN(v,f):v;
  if(t<=K[0][0])return rp(K[0][1]);
  for(let i=1;i<K.length;i++){const b=K[i];if(t<=b[0]){const a=K[i-1];
    return mixPose(rp(a[1]),rp(b[1]),ez(b[2]||'io')((t-a[0])/((b[0]-a[0])||1)));}}
  return rp(K[K.length-1][1]);
}
function clipRoot(clip,t){
  if(!clip.rm)return[0,0];const R=clip.rm;
  if(t<=R[0][0])return[R[0][1],R[0][2]||0];
  for(let i=1;i<R.length;i++){const b=R[i];if(t<=b[0]){const a=R[i-1],u=ez(b[3]||'io')((t-a[0])/((b[0]-a[0])||1));
    return[lerp(a[1],b[1],u),lerp(a[2]||0,b[2]||0,u)];}}
  const e=R[R.length-1];return[e[1],e[2]||0];
}
