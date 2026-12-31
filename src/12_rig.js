
/* =======================================================================
   RIG — from a side-on fight pose to a body with depth.
   The fight thinks in one plane: where the hips, hands, feet and blade are.
   Those stay exactly where the fight put them (hits are decided there).
   Everything the plane can't say is worked out here: the chest and hips turn
   against each other as a hand goes out, elbows and knees find their own
   way, hands close round what they hold, a cut travels on a tilted arc.
   Model space: +x forward, +y up, +z the fighter's right (toward us).
   F = the near, right side (+z). B = the far, left side (-z).
   ======================================================================= */
const NB=40;
const BN={pel:0,spi:1,che:2,nek:3,hed:4,uaF:5,faF:6,haF:7,uaB:8,faB:9,haB:10,thF:11,shF:12,ftF:13,thB:14,shB:15,ftB:16,fgF:17,fgB:26,wpF:35,wpB:36};
const AD=[0,-.766,.643];   // how the arms hang in the rest pose
/* rest pose joints, for shoulder width w */
function restJ(w){w=w||1;const J={hip:[0,97,0],wai:[0,119,0],che:[0,147,0],nek:[0,150,0],hed:[0,166,0]},s=16.5*w,hz=8.6*w;
  for(const[k,q]of[['F',1],['B',-1]]){const d=[AD[0],AD[1],AD[2]*q],sh=[-1,143,s*q],el=vadd(sh,d,31),wr=vadd(el,d,29);J['sh'+k]=sh;J['el'+k]=el;J['wr'+k]=wr;J['hn'+k]=vadd(wr,d,9);J['hj'+k]=[0,94.1,hz*q];J['kn'+k]=[0,50.55,(hz+6.3)*q];J['an'+k]=[0,7,(hz+12.6)*q];}
  return J;}
/* a frame: origin + three axes, stored [ox,oy,oz, xx,xy,xz, yx,yy,yz, zx,zy,zz] */
const fr=(o,x,y,z)=>[o[0],o[1],o[2],x[0],x[1],x[2],y[0],y[1],y[2],z[0],z[1],z[2]];
/* y along the bone, x as close as possible to 'front' */
function frY(o,y,front){let x=vsub(front,vmul(y,vdot(front,y)));if(vlen(x)<1e-3)x=vcross(y,[0,0,1]);x=vnorm(x);return fr(o,x,y,vcross(x,y));}
function frX(o,x,upish){let y=vsub(upish,vmul(x,vdot(upish,x)));if(vlen(y)<1e-3)y=vcross([0,0,1],x);y=vnorm(y);return fr(o,x,y,vcross(x,y));}
const FING=[[3.4,9.4,8.2,1.55],[1.2,9.9,8.8,1.6],[-1.1,9.6,8.4,1.5],[-3.3,8.8,6.6,1.35]];   // per finger: across the palm, knuckle, length, radius
function restFrames(w){const J=restJ(w),R=[];const id=o=>fr(o,[1,0,0],[0,1,0],[0,0,1]);
  R[0]=id(J.hip);R[1]=id(J.hip);R[2]=id(J.wai);R[3]=id(J.che);R[4]=id(J.nek);
  for(const[k,q,a,t,f]of[['F',1,5,11,17],['B',-1,8,14,26]]){const d=[0,AD[1],AD[2]*q],lg=y=>vnorm(y);
    R[a]=frY(J['sh'+k],d,[1,0,0]);R[a+1]=frY(J['el'+k],d,[1,0,0]);const h=R[a+2]=frY(J['wr'+k],d,[1,0,0]);
    R[t]=frY(J['hj'+k],lg(vsub(J['kn'+k],J['hj'+k])),[1,0,0]);R[t+1]=frY(J['kn'+k],lg(vsub(J['an'+k],J['kn'+k])),[1,0,0]);R[t+2]=id(J['an'+k]);
    const hp=(x,y,z)=>[h[0]+h[3]*x+h[6]*y+h[9]*z,h[1]+h[4]*x+h[7]*y+h[10]*z,h[2]+h[5]*x+h[8]*y+h[11]*z];
    FING.forEach((g,i)=>{const o1=hp(g[0],g[1],0),o2=hp(g[0],g[1]+g[2]*.5,0);R[f+i*2]=fr(o1,h.slice(3,6),h.slice(6,9),h.slice(9,12));R[f+i*2+1]=fr(o2,h.slice(3,6),h.slice(6,9),h.slice(9,12));});
    R[f+8]=fr(hp(3.6,3,1.2*q),h.slice(3,6),h.slice(6,9),h.slice(9,12));}
  R[35]=id([0,0,0]);R[36]=id([0,0,0]);for(let i=37;i<NB;i++)R[i]=id([0,0,0]);
  return R;}
const _rest={};const restOf=w=>_rest[w]||(_rest[w]=restFrames(w));

/* ---------------- state kept per body between frames ---------------- */
function mkRig(ch){return{ch,m:new Float32Array(NB*12),fr:null,yc:null,yp:0,yh:0,cu:[[0,0],[0,0]],ph:hash(ch.id.length*3.7+ch.h*91)*9,cloth:null,x:0,y:0,face:1,S:ch.h,off:0,t:0,blink:0,bt:2,mouth:0};}
const HANDC={0:[1.45,1.6,1.0],1:[.12,.2,.2],2:[.28,.35,.35],3:[1.3,1.45,.9]};   // finger curl: knuckle, middle joint, thumb
const _q=(a,b,k)=>a+(b-a)*k;
/* 2-bone IK in space: returns the elbow, and the hand actually reached */
function ik3(a,t,la,lb,pole){let d=vsub(t,a),L=vlen(d);const mx=(la+lb)*.998;if(L>mx){t=vadd(a,d,mx/L);d=vsub(t,a);L=mx;}if(L<Math.abs(la-lb)+.5)L=Math.abs(la-lb)+.5;
  const n=vmul(d,1/(vlen(d)||1)),c=clamp((la*la+L*L-lb*lb)/(2*la*L),-1,1),s=Math.sqrt(1-c*c);let p=vsub(pole,vmul(n,vdot(pole,n)));if(vlen(p)<1e-3)p=vcross(n,[0,1,.01]);p=vnorm(p);
  return[vadd(vadd(a,n,la*c),p,la*s),t,p];}
/* f: fighter or puppet {ch,pose,x,y,ry,face,...}. dt 0 = no smoothing. o: {plant,snap,look:[yaw,pitch]} */
function solveRig(R,f,dt,o){
  o=o||{};const ch=f.ch,po=f.pose,S=ch.h,w=ch.rw||1,K=skel(po,S,ch.w,o.plant),rest=restOf(w),u2=p=>[p[0],-p[1],0],F=[];R.S=S;R.w=w;
  const k=o.snap||R.yc===null?1:dt>0?1-Math.exp(-dt*26):0;
  const le=po.lean,l2=K.lt,ha=K.ha,fx=K.fw[0],fy=K.fw[1],rel=h=>((h[0]-K.chest[0])*fx+(h[1]-K.chest[1])*fy)/(60*S);
  // how far the chest and hips are turned toward us
  const kick=K.lF.a[1]<-34*S||K.lB.a[1]<-34*S,base=(ch.yaw0===undefined?.42:ch.yaw0)+.26;
  let yc=clamp(base-.62*(rel(K.aF.w)-rel(K.aB.w)),-.95,1.25)+(po.tw||0),yp=clamp(base*.55-.42*(K.lF.a[0]-K.lB.a[0])/(52*S),-.95,.95)*(kick?1.1:1)+(po.tw||0)*.45;
  const lk=f.look||o.look,yh=lk?lk[0]:clamp(.6+yc*.2,.2,.95)+(po.hy||0);
  if(R.yc===null){R.yc=yc;R.yp=yp;R.yh=yh;}R.yc=_q(R.yc,yc,k);R.yp=_q(R.yp,yp,k);R.yh=_q(R.yh,yh,k);
  yc=R.yc;yp=R.yp;
  const up=(l)=>[Math.sin(l),Math.cos(l),0],tf=(o3,l,y,rl)=>{const u=up(l),f0=[Math.cos(l),-Math.sin(l),0],c=Math.cos(y),s=Math.sin(y);let fw=[f0[0]*c,f0[1]*c,s],rt=[-f0[0]*s,-f0[1]*s,c],uu=u;
      if(rl){const cr=Math.cos(rl),sr=Math.sin(rl);uu=vadd(vmul(u,cr),rt,sr);rt=vadd(vmul(rt,cr),u,-sr);}return fr(o3,fw,uu,rt);};
  const hip=u2(K.hip),wai=u2(K.waist),che=u2(K.chest),nek=u2(K.neck);
  F[0]=tf(hip,le*.45,yp);F[1]=tf(hip,le,_q(yp,yc,.45));F[2]=tf(wai,l2,yc,clamp((K.aB.w[1]-K.aF.w[1])/(70*S),-1,1)*.1);
  F[3]=tf(che,(l2+ha)*.5,_q(yc,R.yh,.5));F[4]=tf(nek,ha+(lk&&lk[1]||0),R.yh);
  const at=(b,p)=>{const q=F[b],r=rest[b],x=(p[0]-r[0])*S,y=(p[1]-r[1])*S,z=(p[2]-r[2])*S;return[q[0]+q[3]*x+q[6]*y+q[9]*z,q[1]+q[4]*x+q[7]*y+q[10]*z,q[2]+q[5]*x+q[8]*y+q[11]*z];},J=restJ(w);
  // blades and shafts: the fight's angle in the plane, tipped so a cut travels across depth as well
  const wdir=(wa,wl,sg)=>{wl=wl===undefined?1:clamp(wl,-1,1);const d=[Math.sin(wa),-Math.cos(wa),0],z=Math.sqrt(Math.max(0,1-wl*wl))*sg;let v=[d[0]*wl,d[1]*wl,z];const t=(ch.tilt===undefined?.2:ch.tilt)*sg,c=Math.cos(t),s=Math.sin(t);return vnorm([v[0],v[1]*c-v[2]*s,v[1]*s+v[2]*c]);};
  const armed=ch.wep!=='none'&&ch.wep!=='gauntlets',two=!!ch.two;let wF=null,wB=null;
  const hands={};
  for(const[s,A,sg]of[['F',K.aF,1],['B',K.aB,-1]]){
    let sh=at(2,J['sh'+s]);const w2=u2(A.w),s2=u2(A.s),ext=clamp(dist2(A.w,A.s)/(60*S),0,1);
    let t=[w2[0],w2[1],sg*lerp(17.5,ch.wep==='none'?3:6,E.ss(clamp((ext-.5)/.48,0,1)))*S*(ch.rw>1?1+(ch.rw-1)*.6:1)+(s==='F'?po.zF||0:po.zB||0)*S];
    if(ch.pockets){const dx=(A.w[0]-A.s[0])/S-20,dy=(A.w[1]-A.s[1])/S-50,q=E.ss(clamp((17-Math.hypot(dx,dy))/8,0,1));if(q>0){t=vlerp(t,at(0,[3.2,93.5,sg*14.2]),q);hands['p'+s]=q;}}
    // hands held close in front of the body sit on its centre line, not inside it
    const fwd=vsub(t,sh);sh=vadd(sh,vnorm(fwd),2.6*S*ext);
    hands[s]={sh,t,A,sg,ext,s2};}
  if(armed){const a=hands.F;wF=wdir(po.wa,po.wl,1);
    if(two){const b=hands.B,d2=[wF[0],-wF[1]],rx=(b.A.w[0]-a.A.w[0]),ry=(b.A.w[1]-a.A.w[1]),L=(rx*d2[0]+ry*d2[1])/S,g=ch.two,q=clamp(L,g[0],g[1]),dx=rx-d2[0]*q*S,dy=ry-d2[1]*q*S,wt=E.ss(clamp((40-Math.hypot(dx,dy)/S)/18,0,1));
      a.t[2]=_q(a.t[2],7*S,wt);b.t=vlerp(b.t,vadd(a.t,wF,q*S),wt);b.on=wt;}
    if(ch.wep==='daggers')wB=wdir(po.wb,1,-1);}
  for(const[s,a0]of[['F',5],['B',8]]){const h=hands[s],A=h.A,sg=h.sg,e2=u2(A.e),m=[(h.s2[0]+A.w[0])/2,(h.s2[1]-A.w[1])/2,0];let d=vsub(e2,m);const st=clamp(vlen(d)/(17*S),0,1);d=vnorm(d);
    const pole=[d[0]*st*1.1-.12,d[1]*st*1.1-.42,sg*(.95-.35*st)+(hands['p'+s]||0)*sg*1.4],q=ik3(h.sh,h.t,31*S,29*S,pole),el=q[0],wr=q[1],front=vmul(q[2],-1);
    F[a0]=frY(h.sh,vnorm(vsub(el,h.sh)),front);const fd=vnorm(vsub(wr,el));F[a0+1]=frY(el,fd,front);
    // the hand
    const wd=s==='F'?wF:wB,holds=wd&&(s==='F'||wB)||(h.on>.5);let hf;const grip=s==='F'?po.gF:po.gB;
    const A3=A.A3-A.A2,hd=vnorm(vadd(vmul(fd,Math.cos(A3)),front,Math.sin(A3)));
    if(holds){let ax=wd||wF;if(ch.revgrip&&s==='F'||ch.revgrip&&wB&&s==='B')ax=vmul(ax,-1);let y=vsub(hd,vmul(ax,vdot(hd,ax)));if(vlen(y)<.25)y=vadd(y,vadd(vmul(front,.6),[0,-.5,-.3*sg]));y=vsub(y,vmul(ax,vdot(y,ax)));y=vnorm(y);hf=fr(wr,ax,y,vcross(ax,y));}
    else hf=frY(wr,hd,vadd(vmul(front,1),[0,.25,-.35*sg]));
    F[a0+2]=hf;
    // fingers
    const tgt=holds?HANDC[0]:HANDC[grip]||HANDC[0],cu=R.cu[s==='F'?0:1];cu[0]=_q(cu[0],tgt[0],o.snap?1:Math.min(1,k*1.2));cu[1]=_q(cu[1],tgt[1],o.snap?1:Math.min(1,k*1.2));
    const fb=s==='F'?17:26,hx3=hf.slice(3,6),hy3=hf.slice(6,9),hz3=vmul(hf.slice(9,12),sg);   // hz3: out of the palm
    const hp=(x,y,z)=>[wr[0]+(hx3[0]*x+hy3[0]*y+hz3[0]*z)*S,wr[1]+(hx3[1]*x+hy3[1]*y+hz3[1]*z)*S,wr[2]+(hx3[2]*x+hy3[2]*y+hz3[2]*z)*S];
    FING.forEach((g,i)=>{let c1=cu[0],c2=cu[1];if(!holds){if(grip===2&&ch.sign&&i>1){c1=1.45;c2=1.6;}else if(grip===2&&ch.sign){c1=.02;c2=.05;}if(grip===1)c1+=(1.5-i)*.05;}
      const y1=vadd(vmul(hy3,Math.cos(c1)),hz3,Math.sin(c1)),z1=vadd(vmul(hz3,Math.cos(c1)),hy3,-Math.sin(c1)),sp=grip===1&&!holds?(1.5-i)*.09:0,y1s=vnorm(vadd(y1,hx3,sp)),o1=hp(g[0],g[1],0),o2=vadd(o1,y1s,g[2]*.5*S),y2=vadd(vmul(y1s,Math.cos(c2)),z1,Math.sin(c2)),z2=vadd(vmul(z1,Math.cos(c2)),y1s,-Math.sin(c2));
      F[fb+i*2]=fr(o1,hx3,y1s,vmul(z1,sg));F[fb+i*2+1]=fr(o2,hx3,y2,vmul(z2,sg));});
    {const c=holds||grip===0||grip===3?1.1:grip===2?.5:.25,y=vnorm(vadd(vadd(vmul(hy3,.75),hx3,.65-c*.55),hz3,c*.62)),x=vnorm(vsub(hx3,vmul(y,vdot(hx3,y))));F[fb+8]=fr(hp(3.6,3,1.2),x,y,vcross(x,y));}
    if(s==='F'&&wF){const g=hp(0,8.2,2.6);let y=[-wF[1],wF[0],0];F[35]=frX(g,wF,y);}
    if(s==='B'&&wB){const g=hp(0,8.2,2.6);F[36]=frX(g,wB,[-wB[1],wB[0],0]);}
  }
  if(!F[35])F[35]=F[7];if(!F[36])F[36]=F[10];
  if(f.stow)F[35]=[F[35][0],F[35][1],F[35][2],0,0,0,0,0,0,0,0,0];   // put away: for a camera that would look straight through it
  for(const[s,L,t0,sg]of[['F',K.lF,11,1],['B',K.lB,14,-1]]){const hj=at(0,J['hj'+s]),hi=clamp((-L.a[1]/S-26)/34,0,1),a=u2(L.a);a[2]=sg*lerp(ch.wide||11.5,3.5,hi)*S+(s==='F'?po.lzF||0:po.lzB||0)*S;
    const kn=u2(L.k),m=[(hj[0]+a[0])/2,(hj[1]+a[1])/2,0],d=vsub(kn,m),st=clamp(vlen(d)/(16*S),0,1),dn=vnorm(d),pole=[dn[0]*st+.35*(1-st)+.02,dn[1]*st,sg*(.24+.1*(1-hi))],q=ik3(hj,a,44*S,44*S,pole),front=q[2];
    F[t0]=frY(hj,vnorm(vsub(q[0],hj)),front);F[t0+1]=frY(q[0],vnorm(vsub(q[1],q[0])),front);
    const fa=L.fa,out=(L.plant?(sg>0?.3:-.42):sg*.12),toe=[Math.cos(fa)*Math.cos(out),-Math.sin(fa)*Math.cos(out),Math.sin(out)],upv=[Math.sin(fa),Math.cos(fa),0];F[t0+2]=frX(q[1],toe,upv);}
  for(let i=37;i<NB;i++)F[i]=F[2];
  // spin the whole body (a roll, a flip, a turning kick), then stand it in the world
  const rz=-(po.rot||0),ry=po.yw||0,rl=po.rl||0,px=hip[0],py=hip[1]+6*S,cz=Math.cos(rz),sz=Math.sin(rz),cy=Math.cos(ry),sy=Math.sin(ry),cl=Math.cos(rl),sl=Math.sin(rl),spin=rz||ry||rl;
  const rv=v=>{let x=v[0],y=v[1],z=v[2];if(ry){const a=x*cy-z*sy;z=x*sy+z*cy;x=a;}if(rl){const b=y*cl-z*sl;z=y*sl+z*cl;y=b;}if(rz){const a=x*cz-y*sz;y=x*sz+y*cz;x=a;}return[x,y,z];};
  const face=f.face||1,wx=f.x+(o.dx||0),wy=-(f.y+(f.ry||0)),wz=f.z||0,M=R.m;R.x=wx;R.y=wy;R.z=wz;R.face=face;R.spin=spin;
  for(let i=0;i<NB;i++){let q=F[i];if(spin){const p=rv([q[0]-px,q[1]-py,q[2]]);const a=rv([q[3],q[4],q[5]]),b=rv([q[6],q[7],q[8]]),c=rv([q[9],q[10],q[11]]);q=F[i]=[p[0]+px,p[1]+py,p[2],a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]];}
    const r=rest[i],n=i*12;for(let j=0;j<3;j++){const m0=(q[3+j]*r[3]+q[6+j]*r[6]+q[9+j]*r[9])*S,m1=(q[3+j]*r[4]+q[6+j]*r[7]+q[9+j]*r[10])*S,m2=(q[3+j]*r[5]+q[6+j]*r[8]+q[9+j]*r[11])*S,t=q[j]-(m0*r[0]+m1*r[1]+m2*r[2]),g=j===0?face:1;
        M[n+j*4]=m0*g;M[n+j*4+1]=m1*g;M[n+j*4+2]=m2*g;M[n+j*4+3]=t*g+(j===0?wx:j===1?wy:wz);}}
  R.F=F;R.ok=1;return R;}
/* a point fixed to a bone (rest-pose coordinates) -> world, y up */
function bonePt(R,b,p){const M=R.m,n=b*12;return[M[n]*p[0]+M[n+1]*p[1]+M[n+2]*p[2]+M[n+3],M[n+4]*p[0]+M[n+5]*p[1]+M[n+6]*p[2]+M[n+7],M[n+8]*p[0]+M[n+9]*p[1]+M[n+10]*p[2]+M[n+11]];}
function boneDir(R,b,p){const M=R.m,n=b*12,S=R.S;return[(M[n]*p[0]+M[n+1]*p[1]+M[n+2]*p[2])/S,(M[n+4]*p[0]+M[n+5]*p[1]+M[n+6]*p[2])/S,(M[n+8]*p[0]+M[n+9]*p[1]+M[n+10]*p[2])/S];}
/* where a hand is in space, in fight coordinates (y down) plus depth */
function hand3(R,s,fwd){const b=s==='B'?10:7,r=restOf(R.w)[b],p=[r[0]+r[6]*(8+(fwd||0)),r[1]+r[7]*(8+(fwd||0)),r[2]+r[8]*(8+(fwd||0))],q=bonePt(R,b,p);return[q[0],-q[1],q[2]];}
function head3(R){const q=bonePt(R,4,[1,166,0]);return[q[0],-q[1],q[2]];}
