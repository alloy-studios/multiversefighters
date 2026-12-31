/* =======================================================================
   FIGHT ENGINE — state machine, physics, hit detection, projectiles.
   Directions are in facing space: +1 = toward the opponent.
   ======================================================================= */
const GRAV=2900,ARENA=820,MAXSEP=620,BUF_T=.16;
const CRIT={};   // per-fighter critical hits: CRIT[id](attacker, victim, hit, point) -> damage multiplier, for hits marked crit
let FTR=[],PROJ=[],hitstop=0,gameT=0,slowmo=1;
const WSEGS={bell:[[50,0,90,0,23],[0,0,50,0,6]],odachi:[[4,0,104,-6,8]],daggers:[[4,0,34,-1,8]],hammer:[[48,0,92,0,24],[0,0,48,0,6]],staff:[[-38,0,118,0,9]],
  scythe:[[0,0,74,0,7],[72,4,10,60,11]],spear:[[-40,0,140,0,8]]};
const HD={L:{dmg:40,hs:.3,bs:.2,kb:150,stop:.06,lvl:'mid'},H:{dmg:80,hs:.44,bs:.3,kb:260,stop:.1,lvl:'mid'},
  S:{dmg:70,hs:.45,bs:.3,kb:240,stop:.1,lvl:'mid',chip:1},U:{dmg:60,hs:.6,bs:.3,kb:200,stop:.12,chip:1}};

function mkFighter(ch,side,ctrl){
  const f={ch,side,ctrl,x:side?170:-170,y:0,vx:0,vy:0,ry:0,face:side?-1:1,
    hp:ch.hp,hpMax:ch.hp,red:ch.hp,redT:0,meter:0,st:'idle',t:0,mv:null,mk:'',mt:0,done:{},landed:0,
    ground:1,crouch:0,stun:0,kd:0,jug:0,inv:0,armor:0,thru:0,alpha:1,hot:0,airAtk:0,
    pose:null,from:null,bt:0,bd:1,gait:0,cloth:{},eyeTr:[[],[]],wtr:[],ghosts:[],ghostT:0,
    in:{},prev:{},buf:[],lastTap:{d:0,t:-9},combo:0,comboDmg:0,wins:0,shk:0,flash:0,hurt:'M',
    guard:100,guardT:0,burst:0,exOn:0,ex:0,perfect:0,awayT:-9,wb:0,
    stats:{dmg:0,maxCombo:0}};
  f.P=poseSet(ch);f.M=MOVES[ch.id];f.pose=copyPose(f.P.stance);
  return f;
}
const opp=f=>FTR[0]===f?FTR[1]:FTR[0];
const fwdOf=f=>f.in.r?(f.face>0?1:-1):f.in.l?(f.face>0?-1:1):0;
/* back relative to the attacker, not facing (cross-ups must be blocked the other way) */
const holdAway=(d,a)=>a.x>d.x?(d.in.l&&!d.in.r):(d.in.r&&!d.in.l);

/* ---------------- input buffer ---------------- */
const BTNS=['L','H','S','T','U','D'];
function pollInput(f){
  const i=f.in,p=f.prev;
  for(const b of BTNS)if(i[b]&&!p[b])f.buf.push({b,t:gameT,dir:fwdOf(f),dn:!!i.d,up:!!i.u});
  // double-tap dash
  const hd=i.r&&!p.r?1:i.l&&!p.l?-1:0;
  if(hd){if(f.lastTap.d===hd&&gameT-f.lastTap.t<.22){f.buf.push({b:'D',t:gameT,dir:hd*f.face,tap:1});f.lastTap.t=-9;}else f.lastTap={d:hd,t:gameT};}
  if(i.u&&!p.u)f.buf.push({b:'J',t:gameT});
  while(f.buf.length&&gameT-f.buf[0].t>BUF_T)f.buf.shift();
  // when the guard went up: a guard raised at the last instant is a perfect one
  const o=opp(f),aw=o&&holdAway(f,o);if(aw&&!f.wasAway)f.awayT=gameT;f.wasAway=aw;
  Object.assign(f.prev,i);
}
function take(f,list){for(let k=f.buf.length-1;k>=0;k--){if(list.includes(f.buf[k].b)){const e=f.buf[k];f.buf.splice(k,1);return e;}}return null;}
const hasBuf=(f,b)=>f.buf.some(e=>e.b===b);

/* ---------------- pose blending ---------------- */
function blendTo(f,d){f.from=copyPose(f.pose);f.bt=f.bd=Math.max(.001,d);}
function setSt(f,st,bl){if(f.st!==st){f.st=st;f.t=0;}blendTo(f,bl===undefined?.08:bl);}

/* ---------------- moves ---------------- */
function canAfford(f,m){return m.cls!=='U'||f.meter>=100;}
function doMove(f,key,ex){
  const m=f.M[key];if(!m||!canAfford(f,m))return false;
  if(m.cls==='U'){f.meter-=100;}
  f.exOn=0;if(ex)exStart(f);
  f.st='move';f.t=0;f.mk=key;f.mv=m;f.mt=0;f.done={};f.landed=0;f.rp=[0,0];f.ry=0;f.hitCount=0;f.armorUsed=0;
  f.airAtk=m.air?1:f.airAtk;f.flip=0;
  blendTo(f,m.bl===undefined?.045:m.bl);
  if(!m.air&&!m.keepV)f.vx=0;
  if(m.cls==='U')superFlash(f);
  else if(m.cls==='S'||m.cls==='H')SFX.swing&&SFX.swing(m.cls==='S'?.8:.9);
  else SFX.swing&&SFX.swing(1.25);
  return true;
}
/* choose a move from a buffered press, given state */
function pickMove(f,e,air){
  const M=f.M,d=e.dir,dn=e.dn;
  if(e.b==='U')return M.U&&f.meter>=100?'U':null;
  if(air){if(e.b==='L')return'jL';if(e.b==='H')return'jH';if(e.b==='S')return M.jS?'jS':null;return null;}
  if(e.b==='S')return d<0?'BS':d>0?'FS':'S';
  if(e.b==='H')return dn?'cH':d>0&&M.FH?'FH':'H';
  if(e.b==='L')return dn?'cL':'L1';
  return null;
}
/* ---------------- what meter buys ----------------
   EX special (25): SPECIAL and HEAVY together. Hits harder, reaches further, shrugs off one hit on the way in.
   SHADOW CANCEL (25): DASH the moment any hit lands or is blocked, and you are already moving.
   BURST (50, once a round): ULTIMATE while being hit. Throws them off you. */
const COST={ex:25,cancel:25,burst:50},EXW=.09;
function exStart(f){f.meter-=COST.ex;f.exOn=1;f.ex=.55;hitstop=Math.max(hitstop,.05);const y=f.y+f.ry-105;fx('flare',{x:f.x,y,s:[150,90],c:f.ch.col,l:.26,k:2.6,push:40});ring(f.x,y,f.ch.col,130,14,.2,10);flashLight(f.x,y,f.ch.col,420,4,.3,80);SFX.ex&&SFX.ex();}
/* the two buttons rarely land on the same frame: whichever came first, the pair still counts */
function exUpgrade(f){const m=f.mv;if(f.exOn||f.meter<COST.ex||f.mt>EXW||m.air)return false;
  if(m.cls==='S'&&f.mk!=='CT'&&hasBuf(f,'H')){take(f,['H']);exStart(f);return false;}
  if(m.cls==='H'&&hasBuf(f,'S')){const e=take(f,['S']),k=pickMove(f,{b:'S',dir:fwdOf(f)||e.dir,dn:0},0);if(k&&f.M[k]&&f.M[k].cls==='S'){f.ry=0;return doMove(f,k,1);}}return false;}
const BURSTM={cls:'S',d:.5,burst:1,k:[[0,'tuck'],[.08,'tuck','o'],[.14,'fall','s'],[.5,'fall','o']],hits:[H0_(.09,.2,{seg:'box',box:[-10,-190,10,-20,120],dmg:20,kb:760,lift:420,kd:1,hs:.6,lvl:'unb',stop:.12,fx:'palm'})],inv:[0,.42]};
function H0_(a,b,o){return Object.assign({t:[a,b]},o);}
function doBurst(f){take(f,['U']);f.meter-=COST.burst;f.burst=1;const x=f.x,y=f.y+f.ry-100,col=f.ch.col;f.st='move';f.t=0;f.mk='BU';f.mv=BURSTM;f.mt=0;f.done={};f.landed=0;f.rp=[0,0];f.exOn=0;f.vx=0;f.vy=f.ground?0:-200;f.stun=0;f.kd=0;f.jug=0;f.hitCount=0;f.inv=.45;blendTo(f,.04);const o=opp(f);o.combo=0;o.comboT=0;
  hitstop=Math.max(hitstop,.12);fxText('BURST',f);later(.08,()=>{fx('dome',{x,y,s:[40,230],c:col,l:.45,k:2.4});ring(x,y,'#ffffff',20,300,.42,16);ring(x,-3,col,20,340,.5,20,1);fx('star',{x,y,s:[60,260],c:col,l:.24,k:2.4,push:30,e:1});effs.push({kind:'_bend',t:0,l:.45,x,y,s:[30,380],amt:1.6});sparks(x,y,40,col,1200,undefined,0,4,.5);dust(x,16,0,1.8);flashLight(x,y,col,680,8,.45,90);shake(16);SFX.boom&&SFX.boom(.9);});}
function shadowCancel(f){if(f.meter<COST.cancel||!f.landed||!f.ground&&f.mv.air||f.mv.cls==='U'||f.mv.burst||f.mt<.05||!hasBuf(f,'D'))return false;const e=take(f,['D']);f.meter-=COST.cancel;f.ghosts.push({pose:copyPose(f.pose),x:f.x,y:f.y+f.ry,face:f.face,t:0,l:.5});
  f.ry=0;f.alpha=1;f.exOn=0;f.y=0;f.ground=1;f.mv=null;startDash(f,e.dir<0?-1:1);f.inv=.12;f.sc=1;GAME.sl=.2;const y=f.y-100;fx('smoke',{x:f.x,y,s:[60,130],c:'#0a0610',c2:f.ch.col,add:0,a:[.8,0],l:.4});ring(f.x,y,f.ch.col,12,150,.3,9);flashLight(f.x,y,f.ch.col,400,3,.3);fxText('SHADOW CANCEL',f);SFX.cancel&&SFX.cancel();return true;}
const CHAIN={L1:'L2',L2:'L3'};
function cancelInto(f){
  const m=f.mv,k=f.mk;if(!m.can||!f.landed)return false;
  if(f.mt<m.can[0]||f.mt>m.can[1])return false;
  for(let q=f.buf.length-1;q>=0;q--){const e=f.buf[q];let nk=pickMove(f,e,m.air);if(!nk)continue;
    const nm=f.M[nk];if(!nm)continue;
    const cls=m.cls,ncls=nm.cls;
    let ok=false;
    if(e.b==='L'&&CHAIN[k]&&!e.dn){nk=CHAIN[k];ok=true;}
    else if(cls==='L')ok=ncls==='H'&&nk!==k&&!m.air||ncls==='S'||ncls==='U'||(k==='cL'&&nk==='cL'&&f.hitCount<3);
    else if(cls==='H')ok=ncls==='S'||ncls==='U';
    else if(cls==='S')ok=ncls==='U';
    if(k==='cL'&&nk==='cL')ok=ok&&f.chainCL<2;
    if(ok&&(!m.air||f.M[nk].air||ncls==='U')){f.buf.splice(q,1);f.chainCL=nk==='cL'?(f.chainCL||0)+1:0;return doMove(f,nk);}
  }
  return false;
}

/* ---------------- geometry ---------------- */
function segD(ax,ay,bx,by,cx,cy,dx,dy){
  const ux=bx-ax,uy=by-ay,vx=dx-cx,vy=dy-cy,wx=ax-cx,wy=ay-cy,a=ux*ux+uy*uy,b=ux*vx+uy*vy,c=vx*vx+vy*vy,d=ux*wx+uy*wy,e=vx*wx+vy*wy,D=a*c-b*b;
  let sN,sD=D,tN,tD=D;
  if(D<1e-6){sN=0;sD=1;tN=e;tD=c;}else{sN=b*e-c*d;tN=a*e-b*d;if(sN<0){sN=0;tN=e;tD=c;}else if(sN>sD){sN=sD;tN=e+b;tD=c;}}
  if(tN<0){tN=0;if(-d<0)sN=0;else if(-d>a)sN=sD;else{sN=-d;sD=a;}}else if(tN>tD){tN=tD;if(-d+b<0)sN=0;else if(-d+b>a)sN=sD;else{sN=-d+b;sD=a;}}
  const sc=Math.abs(sN)<1e-6?0:sN/sD,tc=Math.abs(tN)<1e-6?0:tN/tD;
  const px=ax+ux*sc,py=ay+uy*sc,qx=cx+vx*tc,qy=cy+vy*tc;
  return[Math.hypot(px-qx,py-qy),(px+qx)/2,(py+qy)/2];
}
function fSkel(f){const S=f.ch.h;return skel(f.pose,S,f.ch.w,false);}
/* local body point -> world (handles whole-body rotation and facing) */
function toWorld(f,K,p){
  let x=p[0],y=p[1];const r=f.pose.rot||0;
  if(r){const S=f.ch.h,px=K.hip[0],py=K.hip[1]-6*S,c=Math.cos(r),s=Math.sin(r),dx=x-px,dy=y-py;x=px+dx*c-dy*s;y=py+dx*s+dy*c;}
  return[f.x+x*f.face,f.y+f.ry+y];
}
function hurtCaps(f){
  const K=fSkel(f),S=f.ch.h,g=f.ch.w,W=p=>toWorld(f,K,p),caps=[];
  const hip=W(K.hip),nk=W(K.neck),hd=W(K.head);
  caps.push([hip[0],hip[1],nk[0],nk[1],17*S*g],[hd[0],hd[1],hd[0],hd[1]+.1,13*S]);
  for(const L of[K.lF,K.lB]){const a=W(L.h),b=W(L.k),c=W(L.a);caps.push([a[0],a[1],b[0],b[1],10*S*g],[b[0],b[1],c[0],c[1],8*S]);}
  return caps;
}
function atkSegs(f,h){
  const K=fSkel(f),S=f.ch.h,g=f.ch.w,W=p=>toWorld(f,K,p),out=[];
  const sg=h.seg||'w';
  if(sg==='w'||sg==='wb'){const A=sg==='w'?K.aF:K.aB,wa=sg==='w'?f.pose.wa:f.pose.wb,wl=f.pose.wl===undefined?1:f.pose.wl,an=PI/2-wa,c=Math.cos(an),s=Math.sin(an);
    for(const q of WSEGS[f.ch.wep]||[]){const P1=[A.w[0]+(q[0]*wl*c-q[1]*s)*S,A.w[1]+(q[0]*wl*s+q[1]*c)*S],P2=[A.w[0]+(q[2]*wl*c-q[3]*s)*S,A.w[1]+(q[2]*wl*s+q[3]*c)*S];
      const a=W(P1),b=W(P2);out.push([a[0],a[1],b[0],b[1],(h.r||q[4])*S]);}}
  else if(sg==='aF'||sg==='aB'){const A=K[sg],e=W(A.e),hh=W(add2(A.h,dirA(A.A3),5*S));out.push([e[0],e[1],hh[0],hh[1],(h.r||10)*S*g*(f.ch.wep==='gauntlets'?1.3:1)]);}
  else if(sg==='lF'||sg==='lB'){const L=K[sg],k=W(L.k),t=W(L.toe);out.push([k[0],k[1],t[0],t[1],(h.r||9)*S]);}
  else if(sg==='body'){const a=W(K.hip),b=W(K.chest);out.push([a[0],a[1],b[0],b[1],(h.r||26)*S*g]);}
  else if(sg==='box'){const b=h.box;out.push([f.x+b[0]*f.face,f.y+f.ry+b[1],f.x+b[2]*f.face,f.y+f.ry+b[3],b[4]||20]);}
  else if(sg==='path'){const px=f.px===undefined?f.x:f.px;out.push([px,f.y+f.ry-100,f.x+30*f.face,f.y+f.ry-100,h.r||44]);}
  return out;
}
function segsVsCaps(segs,caps){
  let best=null;
  for(const s of segs)for(const c of caps){const r=segD(s[0],s[1],s[2],s[3],c[0],c[1],c[2],c[3]);if(r[0]<s[4]+c[4]&&(!best||r[0]<best[0]))best=r;}
  return best;
}
/* the leading blade/limb segment, for trails */
function trailSeg(f,h){
  const sg=(h&&h.seg)||'w';
  if((sg==='w'||sg==='wb')&&WSEGS[f.ch.wep]){const K=fSkel(f),S=f.ch.h,A=sg==='w'?K.aF:K.aB,wa=sg==='w'?f.pose.wa:f.pose.wb,wl=f.pose.wl===undefined?1:f.pose.wl,an=PI/2-wa,c=Math.cos(an),s=Math.sin(an);
    const q=WSEGS[f.ch.wep][0],L=f.ch.wep==='scythe'?[72,4,20,58]:[q[0]+(f.ch.wep==='staff'?60:0),q[1],q[2],q[3]];
    return[toWorld(f,K,[A.w[0]+(L[0]*wl*c-L[1]*s)*S,A.w[1]+(L[0]*wl*s+L[1]*c)*S]),toWorld(f,K,[A.w[0]+(L[2]*wl*c-L[3]*s)*S,A.w[1]+(L[2]*wl*s+L[3]*c)*S])];}
  const K=fSkel(f),S=f.ch.h;
  if(sg==='lF'||sg==='lB'){const L=K[sg];return[toWorld(f,K,lerp2(L.k,L.a,.5)),toWorld(f,K,L.toe)];}
  if(sg==='wb'||sg==='aB'){const A=K.aB;return[toWorld(f,K,A.w),toWorld(f,K,add2(A.h,dirA(A.A3),4*S))];}
  const A=K.aF;return[toWorld(f,K,A.w),toWorld(f,K,add2(A.h,dirA(A.A3),4*S))];
}

/* ---------------- hits ---------------- */
const H0cls=(h,a)=>h.cls||(a.mv&&a.mv.cls)||'L';
function prorate(n){return Math.max(.3,1-.12*Math.max(0,n-1));}
function isStartup(d){if(d.st!=='move'||!d.mv.hits)return false;const h0=d.mv.hits[0];return d.mt<h0.t[0];}
function canBlockNow(d){return d.ground&&(d.st==='idle'||d.st==='block'||d.st==='land'||(d.st==='dash'&&d.dashDir<0&&d.t>.14));}
function applyHit(a,d,h,pt,proj){
  if(d.inv>0||d.st==='down'||d.st==='ko'||d.st==='getup'&&d.t<.3)return 0;
  if(d.st==='move'&&d.mv.ctr&&d.mt>=d.mv.ctr[0]&&d.mt<d.mv.ctr[1]&&d.mv.onCtr&&H0cls(h,a)!=='U'){d.mv.onCtr(d,a,pt,proj);return 0;}
  const H=Object.assign({},HD[h.cls||(a.mv&&a.mv.cls)||'L'],h);
  const fromX=proj?proj.x-proj.vx*.01:a.x,push=sgn(d.x-fromX)||a.face;
  if(H.lvl!=='unb'&&canBlockNow(d)&&holdAway(d,{x:fromX})&&!(H.lvl==='low'&&!d.in.d)&&!(H.lvl==='ovh'&&d.in.d)){
    const pf=gameT-d.awayT<.135&&d.ctrl==='human'||d.ctrl==='cpu'&&rnd()<(AIL[d.aiLvl||0].perf||0);
    if(pf&&H.cls!=='U'&&!H.multi)return perfectGuard(a,d,H,pt,proj,push);
    d.guard-=(H.dmg*.33+(H.cls==='H'?7:H.cls==='S'?4:1))*(H.multi?.6:1);d.guardT=1.1;
    if(d.guard<=0&&H.cls!=='U')return guardBreak(a,d,H,pt,push);
    if(d.ch.dodge)return uiDodge(a,d,H,pt,proj,push);   // some fighters never block: they are just not there
    const chip=H.chip?Math.round(H.dmg*.12):0;d.hp=Math.max(d.hp>1?1:0,d.hp-chip);
    setSt(d,'block',.03);d.stun=H.bs;d.crouch=d.in.d?1:0;d.vx=push*H.kb*.9;
    if(!proj&&Math.abs(d.x)>ARENA-30)a.vx=-push*H.kb*.6;
    a.meter=Math.min(100,a.meter+H.dmg*.05);d.meter=Math.min(100,d.meter+H.dmg*.08);
    hitstop=Math.max(hitstop,H.stop*.6);d.shk=.12;
    blockFX(pt[0],pt[1],push,d.ch.col,a.ch.col);SFX.block&&SFX.block();
    if(!proj)a.landed=2;return 2;
  }
  if(d.armor>0&&!proj&&H.lvl!=='unb'&&H.cls!=='U'){d.armor=0;d.armorUsed=1;d.hp-=H.dmg*.5;d.flash=.12;hitstop=Math.max(hitstop,.08);burstFX(pt[0],pt[1],-push,'#ffffff',1);SFX.hit&&SFX.hit(.6);if(!proj)a.landed=1;return 1;}
  if(d.ry){d.y+=d.ry;d.ry=0;if(d.y<-1)d.ground=0;}
  const counter=isStartup(d);
  const comboOn=d.st==='hit'||d.st==='thrown'||(!d.ground&&d.st!=='move');
  a.combo=comboOn?a.combo+1:1;if(!comboOn)a.comboDmg=0;
  let dmg=H.dmg*a.ch.pow*prorate(a.combo)*(counter?1.2:1);
  if(a.exOn&&!proj&&H.cls==='S'||proj&&proj.ex)dmg*=1.35;
  if(H.crit&&CRIT[a.ch.id])dmg*=CRIT[a.ch.id](a,d,H,pt);dmg=Math.round(dmg);
  d.hp=Math.max(0,d.hp-dmg);d.redT=.9;a.comboDmg+=dmg;a.stats.dmg+=dmg;a.stats.maxCombo=Math.max(a.stats.maxCombo,a.combo);a.comboT=1.2;
  a.meter=Math.min(100,a.meter+dmg*.09+(H.cine?0:2));d.meter=Math.min(100,d.meter+dmg*.06);
  const air=!d.ground||H.lift||H.kd==='launch';
  d.st='hit';d.t=0;d.stun=H.hs*(counter?1.3:1);d.mv=null;blendTo(d,.015);
  d.vx=push*H.kb*(H.pull?-1:1);
  d.hurt=H.lvl==='low'?'L':pt[1]<d.y+d.ry-140?'H':'M';
  if(air){d.jug++;d.vy=-(H.lift||(d.ground?420:Math.max(280,420-d.jug*50)));d.ground=0;d.kd=1;if(d.jug>5){d.vy=Math.max(d.vy,-150);}}
  if(H.spike&&!d.ground){d.vy=900;d.kd=1;}
  if(a.exOn&&!proj&&H.cls==='S'){d.stun+=.12;d.vx*=1.12;}
  if(H.kd)d.kd=1;
  if(counter){d.flash=.2;fxText&&fxText('COUNTER',a);}
  hitstop=Math.max(hitstop,H.stop*(counter?1.3:1));d.shk=H.stop+.06;
  const pow=H.dmg>=75||H.kd?2:1;
  hitFX(pt[0],pt[1],push,a.ch.col,pow,H.fx||(a.ch.wep==='none'||a.ch.wep==='gauntlets'||a.ch.wep==='hammer'||a.ch.wep==='bell'?'blunt':'slash'));
  shake(pow>1?10:4);if(pow>1)camPunch(.05);
  SFX.hit&&SFX.hit(pow>1?1:.6,H.fx);
  if(!proj)a.landed=1;
  if(d.hp<=0)onKO(a,d,H);
  else if(H.cine&&!proj)startUlt(a,d);
  else if(H.cine&&proj)startUlt(a,d);
  return 1;
}

/* a guard raised in the last eighth of a second: no chip, no push, they stagger, and a shot goes back where it came from */
function perfectGuard(a,d,H,pt,proj,push){d.meter=Math.min(100,d.meter+12);d.guard=Math.min(100,d.guard+25);d.perfect=.22;d.inv=Math.max(d.inv,.12);d.awayT=-9;setSt(d,'block',.02);d.stun=.07;d.crouch=d.in.d?1:0;d.vx=0;
  perfectFX(pt[0],pt[1],push,d.ch.col);fxText('PERFECT',d);hitstop=Math.max(hitstop,.16);GAME.sl=.16;camPunch(.03);SFX.perfect&&SFX.perfect();
  if(proj){if(proj.noclash||!proj.vx){proj.spent=1;return 0;}proj.own=d;proj.vx*=-1.2;proj.vy*=-.5;proj.dir*=-1;proj.t=0;proj.life=Math.max(proj.life,1);proj.hitN=2;proj.x=d.x+push*-40;if(proj.actor){proj.life=0;}return 0;}
  if(a.st==='move'&&a.ground){a.mv=null;a.st='hit';a.t=0;a.stun=.42;a.hurt='H';a.vx=-push*170;a.ry=0;a.hot=0;a.alpha=1;blendTo(a,.05);}return 2;}
/* guard long enough and it shatters */
function guardBreak(a,d,H,at,push){d.guard=70;d.guardT=2;d.st='hit';d.t=0;d.stun=1.05;d.hurt='M';d.mv=null;d.vx=push*230;d.gb=1.05;blendTo(d,.04);hitstop=Math.max(hitstop,.2);shake(12);camPunch(.06);const x=d.x-push*20,y=d.y-110,col=d.ch.col;
  fx('hex',{x,y,z:12,s:[70,170],c:col,l:.6,k:2.4,push:36,prog:1});for(let i=0;i<26;i++){const an=rnd(TAU);pt({x:x+Math.cos(an)*30,y:y+Math.sin(an)*40,vx:Math.cos(an)*rnd(520,160),vy:Math.sin(an)*rnd(520,160)-120,l:rnd(.9,.4),s:rnd(11,5),c:col,t:'rock',g:1100,dr:.6});}ring(x,y,'#ffffff',10,220,.4,12);flashLight(x,y,col,520,6,.35);fxText('GUARD BREAK',a);SFX.crack&&SFX.crack();SFX.boom&&SFX.boom(.5);if(a.st==='move')a.landed=1;return 1;}
/* thrown into the edge of the arena hard enough, a body comes back off it */
function wallBounce(f){const s=sgn(f.x);f.wb=1;f.x=s*(ARENA-2);const v=Math.abs(f.vx);f.vx=-s*Math.min(360,v*.42);f.vy=-460;f.y=Math.min(f.y,-1);f.ground=0;f.kd=1;f.stun+=.4;f.hp=Math.max(1,f.hp-18);f.redT=.9;f.shk=.16;hitstop=Math.max(hitstop,.11);const y=f.y-100,o=opp(f);
  effs.push({kind:'_bend',t:0,l:.4,x:f.x,y,s:[30,260],amt:1.3});fx('ring',{x:f.x+s*20,y,z:0,s:[20,190],c:o.ch.col,l:.4,e:.18,face:[1,0,0],k:2.4});fx('ring',{x:f.x+s*20,y,z:0,s:[10,110],c:'#ffffff',l:.3,e:.2,face:[1,0,0],k:2.4});sparks(f.x,y,24,o.ch.col,860,s>0?PI:0,1.3,4,.45);debris(f.x+s*16,y+30,14,620,9);dust(f.x,10,-s,1.5);shake(13);camPunch(.05);fxText('WALL',o);SFX.boom&&SFX.boom(.7);}

/* ---------------- projectiles ---------------- */
function spawnProj(f,o){
  const p=Object.assign({own:f,x:f.x+(o.dx||60)*f.face,y:f.y+f.ry+(o.dy||-100),vx:(o.v||700)*f.face,vy:0,r:22,life:2,t:0,h:{dmg:60,hs:.45,bs:.28,kb:220,stop:.08,cls:'S'},kind:'orb',hitN:1},o);
  p.dir=f.face;p.sc=1;if(f.exOn&&!p.h.cine){p.ex=1;p.sc=p.actor?1:1.35;p.vx*=1.15;p.r*=1.3;p.hitN=p.kind==='kunai'?1:2;}PROJ.push(p);return p;
}
function updProj(dt){
  for(let i=PROJ.length-1;i>=0;i--){const p=PROJ[i];if(!p)continue;p.t+=dt;p.life-=dt;
    if(p.upd)p.upd(p,dt);
    p.x+=p.vx*dt;p.y+=p.vy*dt;
    let dead=p.life<=0||Math.abs(p.x)>ARENA+400;
    const d=opp(p.own);
    if(!dead&&!p.spent&&(p.t>=(p.delay||0))){const caps=hurtCaps(d),segs=p.seg?p.seg(p):[[p.x-p.vx*dt,p.y,p.x,p.y,p.r]],hit=segsVsCaps(segs,caps);
      if(hit&&d.inv<=0&&d.st!=='down'&&d.st!=='ko'){const r=applyHit(p.own,d,p.h,[hit[1],hit[2]],p);if(CINE)return;if(r){p.hitN--;if(p.hitN<=0){p.spent=1;dead=!p.linger;}else p.h.cool=.1;}}}
    // projectile clash
    if(!dead&&!p.noclash)for(const q of PROJ)if(q!==p&&q.own!==p.own&&!q.noclash&&Math.abs(q.x-p.x)<p.r+q.r&&Math.abs(q.y-p.y)<p.r+q.r+20){
      burstFX((p.x+q.x)/2,(p.y+q.y)/2,1,'#ffffff',2);ring((p.x+q.x)/2,(p.y+q.y)/2,'#ffffff',10,90,.3,5);SFX.boom&&SFX.boom(.5);q.life=0;dead=true;}
    if(dead){if(p.die)p.die(p);PROJ.splice(i,1);}
  }
}

/* ---------------- throws ---------------- */
function tryThrow(f){
  const o=opp(f),dx=Math.abs(o.x-f.x);
  if(dx<80*(f.ch.w+o.ch.w)/2+10&&o.ground&&(o.st==='idle'||o.st==='land'||o.st==='move'&&!o.mv.air||o.st==='dash')&&o.inv<=0&&o.st!=='hit'&&o.st!=='block'&&!(o.st==='move'&&o.mv.cls==='U')){
    setSt(f,'throw',.05);f.thrT=0;f.thrHit=0;f.thrDir=fwdOf(f)<0?-1:1;
    setSt(o,'thrown',.03);o.thrT=0;o.mv=null;o.vx=0;o.face=-f.face;o.tech=0;
    o.thrX=undefined;SFX.grab&&SFX.grab();return true;
  }
  f.st='move';f.t=0;f.mk='Tw';f.mv=THROW_WHIFF;f.mt=0;f.done={};f.landed=0;f.rp=[0,0];f.ry=0;blendTo(f,.04);return false;
}
const THROW_WHIFF={d:.34,cls:'L',k:[[0,'stance'],[.08,'grab','o'],[.2,'grab'],[.34,'stance','io']]};
function updThrow(f,dt){
  const o=opp(f);f.thrT+=dt;o.thrT=f.thrT;const t=f.thrT,dir=f.face;
  // tech window
  if(t<.2&&hasBuf(o,'T')){take(o,['T']);f.st='idle';o.st='idle';f.vx=-dir*380;o.vx=dir*380;blendTo(f,.05);blendTo(o,.05);
    burstFX((f.x+o.x)/2,f.y-110,1,'#ffffff',1);SFX.block&&SFX.block();fxText&&fxText('BREAK',o);return;}
  {const wd=(f.ch.w+o.ch.w)/2,sc=(f.ch.h+1)/2,hold=lerp(lerp(o.thrX===undefined?(o.thrX=Math.abs(o.x-f.x)):o.thrX,(74+10*wd)*sc,E.o(seg01(t,0,.12))),(62+8*wd)*sc,E.io(seg01(t,.2,.42))),u=E.io(seg01(t,.58,.72));
    if(f.thrDir<0){o.x=f.x+dir*lerp(hold,-46,u);o.ry=-Math.sin(seg01(t,.58,.8)*PI)*135;}else o.x=f.x+dir*(hold+26*u);
    // near the edge of the arena it is the one throwing who gives ground
    if(Math.abs(o.x)>ARENA-2&&f.thrDir>0){f.x-=o.x-sgn(o.x)*(ARENA-2);o.x=sgn(o.x)*(ARENA-2);}}
  if(t>.45&&!f.thrHit){f.thrHit=1;const pt=[o.x,o.y-110];o.hp=Math.max(0,o.hp-Math.round(45*f.ch.pow));o.redT=.9;hitstop=.1;o.shk=.15;
    hitFX(pt[0],pt[1],dir,f.ch.col,1,'blunt');shake(6);SFX.hit&&SFX.hit(.8);f.meter=Math.min(100,f.meter+8);}
  if(t>=.72){const back=f.thrDir<0;
    o.st='hit';o.t=0;o.stun=.6;o.kd=1;o.ground=0;o.vy=-560;o.vx=(back?-1:1)*dir*420;o.hurt='H';blendTo(o,.04);
    o.y=Math.min(0,o.ry||0);o.ry=0;o.thrX=undefined;
    const dmg=Math.round(55*f.ch.pow);o.hp=Math.max(0,o.hp-dmg);o.redT=.9;f.stats.dmg+=dmg+45;
    hitFX(o.x,o.y-110,back?-dir:dir,f.ch.col,2,'blunt');shake(10);SFX.hit&&SFX.hit(1);
    setSt(f,'land',.08);f.landT=.18;f.thrHit=0;if(o.hp<=0)onKO(f,o,{});}
}
/* held at arm's length by the collar, a knee, then forward or over the shoulder: at no point do two bodies share a spot */
function throwPose(f){const t=f.thrT,st=f.ch.stance,back=f.thrDir<0;
  const G=Object.assign(Q(st,{fx:[30,-26],y:12,lean:.26,ch:.05,aF:[-.55,1.15,0],aB:[1.62,.05,0],gB:0}),{tw:.5}),H=Object.assign(Q(st,{fx:[24,-26],y:7,lean:.02,ch:-.04,aF:[-.7,1.3,0],aB:[1.72,.35,0],gB:0}),{tw:.4});
  const K1=Object.assign(Q(st,{fx:[30,-22],y:3,lean:-.12,ch:-.08,aF:[-.9,.9,0],aB:[1.7,.45,0],kF:[1.95,-1.75,0],gB:0}),{tw:-.15});
  const T2=back?Object.assign(Q(st,{fx:[26,-34],y:20,lean:-.42,ch:-.2,hd:-.15,aF:[2.6,.5,0],aB:[3.0,.15,0],gB:0}),{tw:.6}):Object.assign(Q(st,{fx:[44,-34],y:22,lean:.5,ch:.12,aF:[1.35,.5,0],aB:[1.7,.03,0],gB:1}),{tw:.8});
  if(t<.12)return mixPose(f.P.stance,G,E.o(t/.12));if(t<.3)return mixPose(G,H,E.io((t-.12)/.18));if(t<.38)return H;if(t<.46)return mixPose(H,K1,E.s((t-.38)/.08));if(t<.56)return K1;return mixPose(K1,T2,E.o((t-.56)/.16));}
function thrownPose(o){const t=o.thrT,held=SP({fx:[3,-11],y:-3,lean:-.2,ch:-.12,hd:-.12,aF:[1.05,1.5,0],aB:[.95,1.6,0]}),gut=SP({fx:[-8,-26],y:4,lean:.2,ch:.32,hd:.42,aF:[.55,.9,0],aB:[.4,1.1,0]});
  if(t<.45)return mixPose(o.P.stance,held,E.o(Math.min(1,t/.12)));if(t<.58)return mixPose(held,gut,E.o(Math.min(1,(t-.45)/.04)));return mixPose(gut,opp(o).thrDir<0?o.P.tumble:o.P.hurtH,E.io(Math.min(1,(t-.58)/.13)));}

/* ---------------- per-fighter update ---------------- */
const WALKF=210,WALKB=165,JV=1060,JX=250;
function ctlOK(f){return f.ctrl!=='none'&&!CINE&&GAME.fighting;}
function updFighter(f,dt){
  const o=opp(f);f.t+=dt;
  if(f.inv>0)f.inv-=dt;if(f.flash>0)f.flash-=dt;if(f.shk>0)f.shk-=dt;if(f.redT>0)f.redT-=dt;else f.red=Math.max(f.hp,f.red-f.hpMax*.6*dt);
  if(f.perfect>0)f.perfect-=dt;if(f.gb>0)f.gb-=dt;if(f.guardT>0)f.guardT-=dt;else if(f.st!=='block')f.guard=Math.min(100,f.guard+15*dt);
  if(f.comboT>0){f.comboT-=dt;if(f.comboT<=0&&o.st!=='hit'){f.combo=0;}}
  if(o.st!=='hit'&&o.st!=='thrown'&&o.ground&&f.combo&&f.comboT<.9)f.comboT=Math.min(f.comboT,.25);
  f.px=f.x;const ctl=ctlOK(f);
  const face=()=>{if(Math.abs(o.x-f.x)>3)f.face=o.x>f.x?1:-1;};
  switch(f.st){
  case 'intro':case 'win':case 'cine':break;
  case 'idle':{
    if(!f.ground){f.st='air';break;}
    face();f.airAtk=0;f.jug=0;f.kd=0;f.wb=0;
    let e;
    if(ctl&&(e=take(f,['U']))&&f.meter>=100&&f.M.U){doMove(f,'U');break;}
    if(ctl&&(e=take(f,['T']))){tryThrow(f);break;}
    if(ctl&&(e=take(f,['S','H','L']))){const k=pickMove(f,{...e,dir:fwdOf(f)||e.dir,dn:f.in.d||e.dn},0),ex=e.b!=='L'&&f.meter>=COST.ex&&hasBuf(f,e.b==='S'?'H':'S');if(ex){take(f,['S','H']);const q=pickMove(f,{b:'S',dir:fwdOf(f)||e.dir,dn:0},0);if(q&&f.M[q]&&f.M[q].cls==='S'&&doMove(f,q,1))break;}if(k&&doMove(f,k))break;}
    if(ctl&&(e=take(f,['D']))){startDash(f,e.dir<0?-1:1);break;}
    if(ctl&&f.in.u){setSt(f,'prejump',.05);f.jdir=fwdOf(f);break;}
    f.crouch=ctl&&f.in.d?1:0;
    const fw=ctl&&!f.crouch?fwdOf(f):0,sp=f.ch.spd;
    f.vx=lerp(f.vx,(fw>0?WALKF*sp:fw<0?-WALKB*sp:0)*f.face,Math.min(1,dt*18));
    break;}
  case 'prejump':
    if(f.t>=.065){f.st='air';f.t=0;f.ground=0;f.vy=-JV*(f.ch.id==='goliath'?.93:1);const d=f.jdir||fwdOf(f);f.flip=f.ch.id==='goliath'?0:d;f.vx=d*JX*f.ch.spd*f.face;blendTo(f,.06);dust(f.x,6,0,.7);SFX.jump&&SFX.jump();}
    break;
  case 'air':{
    let e;
    if(ctl&&!f.airAtk&&(e=take(f,['L','H','S','U']))){const k=pickMove(f,e,1);if(k&&doMove(f,k))break;}
    break;}
  case 'land':f.vx*=Math.pow(.001,dt);if(f.t>=(f.landT||.07)){setSt(f,'idle',.1);f.landT=0;}
    if(ctl&&f.t>.04){const e=take(f,['L','H','S','T','U']);if(e){f.st='idle';f.buf.push(e);}}
    break;
  case 'dash':{
    const D=f.dashDir>0?{d:.3,dist:175}:{d:.32,dist:150},u=f.t/D.d;
    const pu=Math.min(1,(f.t-dt)/D.d),x0=E.o(Math.max(0,pu)),x1=E.o(Math.min(1,u));
    f.x+=(x1-x0)*D.dist*f.dashDir*f.face;f.vx=0;
    if(f.dashDir<0){f.ry=-Math.sin(Math.min(1,u)*PI)*14;}
    if(f.t>.03)f.ghostT=.03;
    if(ctl&&f.t>.12&&f.dashDir>0){const e=take(f,['L','H','S','U','T']);if(e){f.ry=0;f.st='idle';f.buf.push(e);break;}}
    if(u>=1){f.ry=0;setSt(f,'idle',.1);}
    break;}
  case 'move':updMove(f,dt);break;
  case 'hit':
    if(ctl&&f.meter>=COST.burst&&!f.burst&&hasBuf(f,'U')){doBurst(f);break;}
    f.stun-=dt;
    if(f.ground){f.vx*=Math.pow(.004,dt);if(f.stun<=0){setSt(f,f.in.d&&ctl?'idle':'idle',.12);f.jug=0;}}
    break;
  case 'block':f.stun-=dt;f.vx*=Math.pow(.003,dt);if(f.stun<=0)setSt(f,'idle',f.ch.dodge?.14:.08);break;
  case 'down':f.vx*=Math.pow(.0005,dt);f.inv=.2;if(f.t>=(f.downT||.55)&&GAME.fighting&&f.hp>0){setSt(f,'getup',.05);f.inv=.45;}break;
  case 'getup':f.inv=Math.max(f.inv,.05);if(f.t>=.42){setSt(f,'idle',.1);f.kd=0;f.jug=0;face();}break;
  case 'throw':updThrow(f,dt);break;
  case 'frozen':f.stun-=dt;f.vx=0;if(!f.ground){f.vy=0;}if(f.stun<=0){f.frozen=0;if(f.ground)setSt(f,'idle',.1);else{f.st='air';blendTo(f,.1);}}break;
  case 'thrown':break;
  case 'ko':f.vx*=Math.pow(.001,dt);break;
  }
  // ghosts for fast motion
  if(f.ghostT>0){f.ghostT-=dt;f.ghostAcc=(f.ghostAcc||0)+dt;if(f.ghostAcc>.028){f.ghostAcc=0;f.ghosts.push({pose:copyPose(f.pose),x:f.x,y:f.y+f.ry,face:f.face,t:0});}}
  for(let i=f.ghosts.length-1;i>=0;i--){f.ghosts[i].t+=dt;if(f.ghosts[i].t>(f.ghosts[i].l||.26))f.ghosts.splice(i,1);}
  // physics
  if(!f.ground||f.st==='air'){
    const g=f.st==='hit'?GRAV*.92:GRAV;f.vy+=g*dt;f.y+=f.vy*dt;
    if(f.st==='move'&&!f.mv.air&&!f.mv.keepAir){}
    if(f.y>=0){f.y=0;const wasV=f.vy;f.vy=0;f.ground=1;onLand(f,wasV);}
  } else f.y=0;
  f.x+=f.vx*dt;
  if(f.st==='hit'&&!f.wb&&Math.abs(f.x)>=ARENA-1&&Math.abs(f.vx)>400&&f.vx*f.x>0&&f.hp>0)wallBounce(f);
}
function startDash(f,dir){setSt(f,'dash',.04);f.dashDir=dir>0?1:-1;f.vx=0;if(f.dashDir<0)f.inv=.12;dust(f.x,5,-f.face*f.dashDir,.8);SFX.dash&&SFX.dash();}
function onLand(f,v){
  if(f.st==='hit'||f.kd){
    if(f.hp<=0){setSt(f,'ko',.05);f.vx*=.4;dust(f.x,10,0,1.3);shake(5);SFX.land&&SFX.land(1);return;}
    if(v>300&&!f.bounced){f.bounced=1;f.vy=-Math.min(260,v*.3);f.ground=0;f.y=-1;dust(f.x,8,0,1.1);SFX.land&&SFX.land(.8);shake(3);return;}
    f.bounced=0;setSt(f,'down',.05);f.downT=.55;f.inv=.6;f.vx*=.5;dust(f.x,8,0,1);SFX.land&&SFX.land(.7);return;}
  if(f.st==='move'&&f.mv.air){setSt(f,'land',.04);f.landT=.1;f.vx=0;dust(f.x,4,0,.6);return;}
  if(f.st==='move'&&f.mv.landEnd){return;}
  if(f.st==='air'){f.flip=0;setSt(f,'land',.04);f.landT=.06;f.vx=0;dust(f.x,5,0,.7);SFX.land&&SFX.land(.4);}
}
function updMove(f,dt){
  const m=f.mv,t0=f.mt;f.mt+=dt;const t=f.mt;
  // root motion
  if(m.rm){const r=clipRoot(m,Math.min(t,m.d));f.x+=(r[0]-f.rp[0])*f.face;f.ry=r[1];f.rp=r;}
  if(m.vy!==undefined&&t0===0){f.vy=m.vy;f.ground=0;}
  if(m.vx!==undefined&&t0===0)f.vx=m.vx*f.face;
  // windows
  f.inv=m.inv&&t>=m.inv[0]&&t<m.inv[1]?Math.max(f.inv,.02):f.inv;
  f.armor=(m.armor&&t>=m.armor[0]&&t<m.armor[1]||f.exOn&&t<.24)?(f.armorUsed?0:1):0;
  f.thru=m.thru&&t>=m.thru[0]&&t<m.thru[1]?1:0;
  f.alpha=m.ghost&&t>=m.ghost[0]&&t<m.ghost[1]?0:1;
  f.hot=m.hot?(t>=m.hot[0]&&t<m.hot[1]?1:0):(m.hits&&m.hits.some(h=>t>=h.t[0]-.05&&t<h.t[1]+.04)?1:0);
  if(m.after&&t>=m.after[0]&&t<m.after[1])f.ghostT=.03;
  // events
  if(m.on)for(const ev of m.on)if(t0<ev[0]&&t>=ev[0])ev[1](f,opp(f));
  // hits
  const o=opp(f);
  if(m.hits)for(let i=0;i<m.hits.length;i++){const h=m.hits[i];
    if(t<h.t[0]||t0>h.t[1])continue;
    if(f.done[i]&&!(h.multi&&t-f.done[i]>=h.multi))continue;
    if(o.inv>0||o.st==='down'||o.st==='ko'||o.st==='thrown')continue;
    if(h.air===false&&!o.ground)continue;
    const sg=atkSegs(f,h);if(f.exOn)for(const q of sg)q[4]*=1.25;const hit=segsVsCaps(sg,hurtCaps(o));
    if(hit){f.done[i]=t;f.hitCount++;const H=Object.assign({cls:m.cls},h);applyHit(f,o,H,[hit[1],hit[2]]);if(GAME.over||CINE||f.st!=='move')return;}
  }
  if(exUpgrade(f))return;
  if(f.landed&&shadowCancel(f))return;
  if(cancelInto(f))return;
  if(t>=m.d){
    f.ry=0;f.alpha=1;f.hot=0;f.thru=0;
    if(m.flip){f.face=o.x>f.x?1:-1;}
    if(m.air&&!f.ground){f.st='air';blendTo(f,.1);return;}
    if(!f.ground){f.st='air';blendTo(f,.1);return;}
    f.st='idle';f.t=0;f.crouch=m.crouch&&f.in.d?1:0;blendTo(f,m.recBl||.12);
  }
}

/* ---------------- target pose per state ---------------- */
function gaitPose(f,dir,dt){
  const sd=SD[f.ch.stance],P=f.P,sp=Math.abs(f.vx);
  const narrow=Math.abs(sd.fx[0]-sd.fx[1])<40,stride=f.ch.move==='heavy'?13:f.ch.move==='stalk'?12:narrow?13:15;f.gait=(f.gait+sp*dt/(stride*4))%1;
  const step=u=>u<.5?[lerp(-stride,stride,E.ss(u/.5)),Math.sin(u/.5*PI)*(f.ch.move==='heavy'?7:9)]:[lerp(stride,-stride,(u-.5)/.5),0];
  const ph=dir>0?f.gait:1-f.gait,a=step(ph),b=step((ph+.5)%1);
  const o=Object.assign({},sd,{fx:[sd.fx[0]+a[0],sd.fx[1]+b[0]],fy:[a[1],b[1]],y:sd.y+Math.abs(Math.sin(ph*TAU))*2.5,lean:sd.lean+dir*.04});
  const p=SP(o);p.aF=sd.aF.slice();p.aB=sd.aB.slice();const sw=Math.sin(ph*TAU)*.08;p.aF[0]+=sw;p.aB[0]-=sw;p.wa=P.stance.wa+sw*.3;p.wb=P.stance.wb;return p;
}
/* a dash is a real push-off and a stride, not one picture carried across the floor; a back dash is a crouch, a hop and a landing */
function dashPose(f,u){const P=f.P;
  if(f.dashDir>0){const a=copyPose(P.dashF),b=copyPose(P.dashF);a.lF[0]+=.15;a.lB[0]-=.15;b.lF[0]-=1.6;b.lB[0]+=1.75;b.y-=5;b.lean+=.06;
    return clipPose({k:[[0,a],[.42,b,'io'],[1,mixPose(P.dashF,P.stance,.65),'io']]},u,f);}
  const c=copyPose(P.dashB),h=copyPose(P.dashB);c.y+=12;c.lean+=.1;h.lF[1]-=.5;h.lB[1]-=.4;h.lF[0]+=.25;h.aF[0]+=.2;
  return clipPose({k:[[0,c],[.45,h,'o'],[.85,P.land,'i'],[1,mixPose(P.land,P.stance,.5),'o']]},u,f);}
function breathe(f,base){const p=copyPose(base),s=Math.sin(gameT*2.3+f.side*1.7);p.y+=s*1.3;p.ch+=s*.018;p.aF[0]+=s*.03;p.aB[0]-=s*.02;p.hd+=Math.sin(gameT*.7+f.side)*.02;return p;}
function targetPose(f,dt){
  const P=f.P,o=opp(f);
  switch(f.st){
  case 'idle':{
    const threat=o&&(o.st==='move'&&o.mv.hits||PROJ.some(p=>p.own===o))&&Math.abs(o.x-f.x)<420;
    const guard=holdAway(f,o)&&threat;
    if(f.crouch)return guard?(f.ch.dodge?uiWeave(f,dt,1):P.crouchB):breathe(f,P.crouch);
    if(guard)return f.ch.dodge?uiWeave(f,dt):P.block;
    if(Math.abs(f.vx)>20)return gaitPose(f,sgn(f.vx)*f.face,dt);
    if(f.crouch!==1&&f.hp<f.hpMax*.25)return tiredPose(f);
    return breathe(f,P.stance);}
  case 'prejump':return P.prejump;
  case 'air':{let p=f.vy<0?mixPose(P.jump,P.fall,clamp((f.vy+400)/800,0,1)):P.fall;
    if(f.flip&&f.t<.68){const u=clamp((f.t-.04)/.6,0,1);p=mixPose(p,P.tuck,Math.sin(u*PI)*1.1>1?1:Math.sin(u*PI)*1.1);p.rot=E.io(u)*TAU*f.flip;}
    return p;}
  case 'land':return P.land;
  case 'dash':return dashPose(f,clamp(f.t/(f.dashDir>0?.3:.32),0,1));
  case 'move':return clipPose(f.mv,Math.min(f.mt,f.mv.d),f);
  case 'hit':if(!f.ground)return mixPose(P.tumble,P.fall,clamp((f.vy+150)/300,0,1)*.3);return hurtPose(f);
  case 'block':return f.ch.dodge?uiPose(f,dt):f.crouch?P.crouchB:P.block;
  case 'down':case 'ko':return P.down;
  case 'getup':{const u=f.t/.42;return u<.5?mixPose(P.down,P.recover,E.io(u/.5)):mixPose(P.recover,P.stance,E.o((u-.5)/.5));}
  case 'throw':return throwPose(f);
  case 'thrown':return thrownPose(f);
  case 'win':return breathe(f,P.win);
  case 'intro':return f.introPose?f.introPose(f):breathe(f,P.stance);
  case 'cine':return f.pose;
  }
  return P.stance;
}
/* a hit snaps the body one way, the next one the other; then it fights its way back upright before the stun runs out */
function hurtPose(f){const P=f.P,p=copyPose(f.hurt==='H'?P.hurtH:f.hurt==='L'?P.hurtL:P.hurtM),sd=(opp(f).combo||0)%2?1:-1,snap=Math.exp(-f.t*11);
  p.tw=(p.tw||0)+sd*(f.hurt==='H'?.55:.35)*(.55+.45*snap);p.rl=(p.rl||0)+sd*.12*snap;p.hd+=(f.hurt==='H'?-.22:.2)*snap;p.lean+=(f.hurt==='H'?-.12:.08)*snap;p.y+=5*snap;
  if(f.gb>0){p.hd+=Math.sin(gameT*7)*.16;p.lean+=Math.sin(gameT*3.6)*.06;p.rl+=Math.sin(gameT*5)*.05;return p;}
  const back=seg01(.17-Math.max(0,f.stun),0,.17);return back>0?mixPose(p,P.stance,E.io(back)*.6):p;}
/* badly hurt: heavier breaths, head down, a hand to the ribs */
function tiredPose(f){const p=breathe(f,f.P.stance),s=Math.sin(gameT*3.4+f.side);p.lean+=.1+s*.03;p.ch+=.05+s*.035;p.hd+=.14;p.y+=4+s*1.6;return p;}
function animFighter(f,dt){
  if(f.st==='cine'||f.st==='frozen')return;
  let tp=targetPose(f,dt);
  if(f.bt>0){f.bt-=dt;tp=mixPose(f.from,tp,E.o(clamp(1-f.bt/f.bd,0,1)));}
  f.pose=tp;
  const lk=f.st==='hit'||f.st==='thrown'?'hurt':f.st==='down'||f.st==='ko'?'down':f.st==='move'?'move':null;
  if(lk){f.hotNow=f.st==='move'&&f.hot;livePose(f,dt,lk);}else if(f.live){f.live.base=null;f.live.out=null;f.live.spin=0;f.live.held=0;}
}

/* ---------------- world rules ---------------- */
function resolvePush(dt){
  const a=FTR[0],b=FTR[1];
  const vOver=a.y+a.ry>b.y+b.ry-150&&b.y+b.ry>a.y+a.ry-150;
  const minD=36*a.ch.w+36*b.ch.w+(a.st==='hit'||b.st==='hit'?14:0);
  if(vOver&&!a.thru&&!b.thru&&a.st!=='thrown'&&b.st!=='thrown'&&a.st!=='throw'&&b.st!=='throw'&&a.st!=='down'&&b.st!=='down'&&a.st!=='ko'&&b.st!=='ko'){
    let dx=b.x-a.x;if(Math.abs(dx)<.01)dx=a.face>0?.01:-.01;
    if(Math.abs(dx)<minD){const ov=(minD-Math.abs(dx))/2,s=sgn(dx);a.x-=ov*s;b.x+=ov*s;}
  }
  // up close, whoever swings last stands a little nearer the camera, so arms and heads pass beside each other and never through
  {if(a.st==='move'&&a.mt<.05||a.st==='throw')FC.lead=a;else if(b.st==='move'&&b.mt<.05||b.st==='throw')FC.lead=b;
    const n=clamp((170-Math.abs(b.x-a.x))/80,0,1)*(vOver?1:.5),k=1-Math.pow(.0004,dt);
    for(const f of FTR){const L=FC.lead===a||FC.lead===b?FC.lead:a;f.z=lerp(f.z||0,(f===L?17:-17)*n,k);}}
  for(const f of FTR){if(f.x<-ARENA){f.x=-ARENA;if(f.vx<0)f.vx=0;}if(f.x>ARENA){f.x=ARENA;if(f.vx>0)f.vx=0;}}
  // wall pushes the other one if pinned
  if(Math.abs(b.x-a.x)<minD-1){const s=sgn(b.x-a.x)||1;if(Math.abs(a.x)>=ARENA-.5)b.x=a.x+s*minD;else if(Math.abs(b.x)>=ARENA-.5)a.x=b.x-s*minD;}
  const sep=b.x-a.x;
  if(Math.abs(sep)>MAXSEP&&!CINE){const ex=(Math.abs(sep)-MAXSEP),s=sgn(sep);
    const am=Math.abs(a.x-a.px)*(sgn(a.x-a.px)===-s?1:0),bm=Math.abs(b.x-b.px)*(sgn(b.x-b.px)===s?1:0);
    if(am+bm>0){a.x+=s*ex*am/(am+bm);b.x-=s*ex*bm/(am+bm);}else{a.x+=s*ex/2;b.x-=s*ex/2;}}
}
