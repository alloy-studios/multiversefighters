/* =======================================================================
   ULTIMATES — each one a short film on the real set. The camera is free,
   so every blow is shot from where it hurts most. Nobody ever slides:
   bodies hit keys, overshoot, breathe, or they are not in the frame.
   A cut returns {title, pre?, dmg, hits, shots}. Damage lands when it ends.
   Every cut runs longer than 5.5 s of real time (the save checks in
   alloy/validator.js count on it).
   ======================================================================= */
const night=(a,c)=>{POST.back=a;POST.backC=c||'#000000';};
const NOW=S=>gameT-S;
/* stand somewhere on a circle round the victim, mid-strike, facing them */
function around(A,D,th,r,y,clip,mt){const c=Math.cos(th),s=Math.sin(th);A.x=D.x+c*r;A.z=(D.z||0)+s*r;A.y=y||0;A.face=c>0?-1:1;CU.clip(A,clip,mt);A.pose=Object.assign(copyPose(A.pose),{yw:Math.asin(clamp(-s,-1,1))});}
function launch(D,vx,vy,vz){D.vx=vx;D.vy=vy;D.vz=vz||0;D.y=Math.min(D.y,-1);}
function flying(D,dt,g){fly(D,dt,g||2600,1);D.pose=D.y<-5?D.P.tumble:D.P.down;}
/* a wide, slow end to a cut: the bars open on the way out */
const letOut=(u,a)=>{POST.letter=1-seg01(u,a||.82,1);};
const pull=(o,n,col)=>{if(rnd()<n){const a=rnd(TAU),r=rnd(150,70),z=rnd(60,-60);pt({x:o[0]+Math.cos(a)*r,y:o[1]+Math.sin(a)*r,z:(o[2]||0)+z,vx:-Math.cos(a)*r*3,vy:-Math.sin(a)*r*3,vz:-z*3,l:.3,s:rnd(3,1.4),c:rnd()<.7?col:'#ffffff',t:'spark',g:0,dr:.5});}};
const hot3=(f,s,w)=>CU.hand3(f,s||'F',w||0);

/* ---------------- ASHEN — Crimson Requiem ----------------
   the eyes ignite -> he is gone -> the world drains to grey and he is on
   every side of them at once, each cut left hanging in the air -> he
   stands with his back turned -> the blade clicks and every cut opens    */
CUTS.ashen=(A,D)=>{const col=A.ch.col,T=[.1,.23,.34,.44,.53,.61,.68,.75],TH=[PI,.35,2.2,-.7,PI*1.08,1.2,-1.9,0],CL=[['L1',.13],['L2',.12],['H',.26],['L3',.16],['cH',.2],['H',.26],['FS',.2],['L3',.16]];
 const low=Q('blade',{fx:[34,-42],y:42,lean:.62,hd:.35,aF:[-.5,1.2,0],wa:-1.45,aB:[.9,.8]}),low2=Q('blade',{fx:[36,-46],y:50,lean:.7,hd:-.05,aF:[-.6,1.3,0],wa:-1.55,aB:[1,.8]});
 const dash=Q('blade',{fx:[64,-52],y:32,lean:.62,aF:[1.7,0,0],wa:1.85,aB:[-1.4,.3]}),done=Q('blade',{fx:[18,-22],y:6,lean:.05,hd:.3,aF:[.15,.2,0],wa:-1.0,aB:[-.25,.3]}),click=Q('blade',{fx:[18,-22],y:9,lean:.09,hd:.42,aF:[.1,.15,0],wa:-1.5,aB:[-.25,.3]});
 return{title:'CRIMSON REQUIEM',dmg:340,hits:9,shots:[
  {d:1.15,enter(){CU.at(A,-110,0,1);CU.at(D,130,0,-1);A.pose=low;D.pose=D.P.hurtM;A.hot=1;POST.letter=1;},
   upd(u,t){night(.72,'#160003');CU.keys(A,t,[[0,low],[.4,low],[.75,low2,'io'],[1.15,low2]]);A.look=[lerp(.2,.75,E.io(seg01(u,.2,.65))),0];D.pose=breathe(D,D.P.hurtM);const h=CU.head(A);
     CU.glide([[h[0]+4,h[1]+6,0],104,1.05,-.08,.5,-.12],[[h[0]+8,h[1]+1,0],62,.72,.0,.42,.05],E.io(u));if(rnd()<.6)embers(h[0]+rnd(80,-80),h[1]+50,1,col,120);},
   fx(S,t){eyeFlare(A,clamp((t-.5)*4,0,1)*clamp((1.15-t)*6,0,1)*.8,34);},ev:[[.05,()=>SFX.heart()],[.5,()=>SFX.slash(.5)],[.62,()=>SFX.heart()]]},
  // over their shoulder: he comes straight down the lens, and is gone
  {d:.5,enter(){A.pose=low2;A.hot=1;},
   upd(u,t){night(.6,'#160003');const k=E.i2(seg01(u,.14,.8));A.x=lerp(-110,300,k);A.z=26*Math.sin(k*PI);A.pose=mixPose(low2,dash,E.s(seg01(u,.1,.3)));A.alpha=A.x<120?1:0;A.ghostT=.03;D.pose=D.P.hurtM;
     CU.eye([D.x+92,-128,58],[lerp(-60,40,k),-86,0],.66,-.09+.05*u);POST.speed=.7*Math.sin(u*PI);POST.speedC=col;POST.radial=.12*k;},
   fx(S,t,u){streaks([20,-90,0],[1,0,0],col,.6*Math.sin(u*PI),34,{r:150,v:5});},ev:[[.07,()=>SFX.dash()]]},
  // the grey world: he only exists in the instant of each cut
  {d:1.0,enter(S){CU.at(D,130,0,-1);D.pose=D.P.hurtH;A.alpha=0;S.cuts=[];S.v=-1;A.hot=1;},
   upd(u,t,S){POST.sat=.12;night(.42,'#404040');CU.orb([130,-92,0],lerp(350,275,E.io(u)),lerp(-.75,1.15,u),lerp(.02,.2,u),.52,lerp(-.1,.08,u));let v=-1;for(let i=0;i<T.length;i++)if(t>=T[i]&&t<T[i]+.06)v=i;
     if(v>=0){A.alpha=1;around(A,D,TH[v],96,v%3===2?-64:0,CL[v][0],CL[v][1]+(t-T[v])*.7);if(S.v!==v){S.v=v;resettle(A);A.ghosts.push({pose:copyPose(A.pose),x:A.x,y:A.y,z:A.z,face:A.face,t:0,l:.34});}}else A.alpha=0;},
   fx(S){drawCuts(S,col,0);},
   ev:T.map((s,i)=>[s,S=>{const c=CU.chest(D),th=TH[i];S.cuts.push({x:c[0]+rnd(26,-26),y:c[1]+rnd(56,-46),z:Math.sin(th)*20,an:rnd(PI),dz:rnd(.8,-.8),len:rnd(130,86),t:gameT});SFX.slash(1+i*.05);sparks(c[0],c[1],12,col,760,undefined,0,2.6,.3);ink(c[0],c[1],6,A.face,400);D.pose=D.P[HURTS[i%3]];D.flash=.05;D.shk=.05;}])},
  // his back is to them. Nothing moves but the cuts.
  {d:.42,speed:[[0,.3]],enter(){A.alpha=1;A.hot=.6;CU.at(A,330,0,1);A.pose=done;CU.at(D,130,0,-1);D.pose=D.P.hurtH;},
   upd(u,t){POST.sat=.12;night(.5,'#303030');CU.keys(A,t,[[0,done],[.26,done],[.32,click,'s'],[.42,click]]);A.look=[.5,0];D.pose=Object.assign(copyPose(D.P.hurtH),{y:D.P.hurtH.y+Math.sin(gameT*4)*2});
     const h=CU.head(A);CU.glide([[h[0]-34,h[1]+26,-20],205,.98,-.02,.6,-.09],[[h[0]-22,h[1]+14,-20],142,.55,-.05,.6,.0],E.ss(u));},
   fx(S,t){drawCuts(S,col,0);if(t>.29&&t<.36){const p=tipOf(A);card('flare',{x:p[0],y:p[1],z:p[2],s:60,c:'#ffffff',k:2,e:1,push:10,a:.8});}},ev:[[.29,()=>SFX.crack()]]},
  // and every cut opens
  {d:1.75,speed:[[0,.12],[.12,.12],[.34,1,'i'],[1.75,1]],impCol:col,imp:[[0,.012,'w'],[.012,.024,'b'],[.024,.036,'a']],
   enter(S){SFX.impact();shake(24);for(const c of S.cuts){fx('star',{x:c.x,y:c.y,z:c.z,s:[30,130],c:col,l:.2,k:2.4,push:20});sparks(c.x,c.y,10,col,1000,undefined,0,3.2,.6);}const c=CU.chest(D);ring(c[0],c[1],col,20,330,.7,14);ink(D.x,-110,40,1,760);flashLight(c[0],c[1],col,700,9,.5,80);A.pose=click;S.fl=gameT;S.go=0;},
   upd(u,t,S,dt){POST.sat=lerp(.2,1,seg01(t,.1,.3));night(.45*(1-seg01(t,.2,.9)),'#200004');if(t>.12&&!S.go){S.go=1;launch(D,-90,-860,130);}if(S.go)flying(D,dt);
     CU.keys(A,t,[[0,click],[.9,click],[1.5,'stance','io']]);const h=CU.head(A);CU.glide([[h[0]-46,h[1]+22,-20],176,.55,-.05,.62,-.0],[[196,-88,20],560,.1,.1,.58,0],E.io(seg01(u,.12,.9)));letOut(u);},
   fx(S){drawCuts(S,col,Math.min(1,NOW(S.fl)*1.7));}},
 ]};};

/* ---------------- VEX — Moonless Night ----------------
   the light goes out until only her eyes are left -> they weave closer ->
   the cuts light the victim one frame at a time -> a moon comes up behind
   her, blades crossed -> and falls                                       */
CUTS.vex=(A,D)=>{const col=A.ch.col,T=[.1,.22,.32,.41,.49,.56,.63,.70],TH=[PI,.5,2.4,-.6,PI*1.1,1.4,-2.0,.1],CL=[['L1',.09],['jL',.09],['L3',.14],['L2',.1],['jH',.14],['H',.2],['L3',.14],['H',.25]];
 const low=Q('assassin',{fx:[30,-40],y:44,lean:.8,aF:[-.8,1.2,0],aB:[-1,1,0]}),low2=Q('assassin',{fx:[32,-44],y:52,lean:.88,hd:-.15,aF:[-.95,1.2,0],aB:[-1.15,1,0]}),leap=Q('air',{lean:.6,ch:.1,aF:[-.4,1.7,0],aB:[2.0,1.4,0],lF:[1.7,-2.0,0],lB:[-.2,-1.5,0]});
 const cross=Q('assassin',{fx:[30,-36],y:40,lean:.5,hd:.0,aF:[1.5,.9,0],wa:2.6,aB:[1.3,1.1,0],wb:.6}),open=Q('assassin',{fx:[34,-40],y:46,lean:.62,hd:.1,aF:[-.6,.1,0],wa:-1.2,aB:[-.9,.2,0],wb:-1.7});
 const path=[[-260,-60,-160],[-90,-150,120],[40,-60,-140],[150,-170,150],[10,-70,240],[70,-120,120]];
 return{title:'MOONLESS NIGHT',dmg:320,hits:10,shots:[
  {d:1.1,enter(){CU.at(A,-120,0,1);CU.at(D,120,0,-1);A.pose=low;D.pose=D.P.hurtM;POST.letter=1;A.hot=1;},
   upd(u,t){POST.tint=E.io(seg01(u,.3,.94))*.99;POST.tintC='#00040a';night(.5*u,'#00060c');CU.keys(A,t,[[0,low],[1.1,low2,'io']]);A.look=[lerp(.3,.7,u),0];const h=CU.head(A);CU.glide([[-30,-96,0],340,.25,.02,.56,0],[[h[0]+8,h[1]+2,0],82,.78,.0,.44,.06],E.io(u));},
   ev:[[.1,()=>SFX.heart()],[.6,()=>SFX.heart()]]},
  // two lines of light in the dark, coming closer
  {d:.8,bg:{k:'black'},enter(){A.alpha=.002;A.noShadow=1;D.alpha=0;A.eyeTr=[[],[]];},
   upd(u){const k=u*(path.length-1),i=Math.min(path.length-2,k|0),v=E.ss(k-i),a=path[i],b=path[i+1];A.x=lerp(a[0],b[0],v);A.y=lerp(a[1],b[1],v)+150;A.z=lerp(a[2],b[2],v);A.face=b[0]>a[0]?1:-1;A.pose=copyPose(A.P.dashF);A.pose.yw=clamp((b[2]-a[2])/200,-1,1);CU.eye([30,-120,430],[20,-110,0],.7,.05*Math.sin(u*6));},
   fx(){eyeFlare(A,.5,26);},ev:[[.02,()=>SFX.dash()],[.22,()=>SFX.dash()],[.45,()=>SFX.dash()],[.62,()=>SFX.dash()]]},
  // each cut is the only light there is
  {d:.95,bg:{k:'black'},imp:T.map(t=>[t,t+.026,'ai']),
   enter(S){CU.at(D,120,0,-1);D.alpha=1;D.noShadow=1;A.noShadow=1;D.pose=D.P.hurtM;S.cuts=[];S.v=-1;S.fl=-9;},
   upd(u,t,S){CU.orb([118,-94,0],lerp(330,240,u),lerp(.9,-.85,u),lerp(.12,-.03,u),.5,lerp(.08,-.08,u));let v=-1;for(let i=0;i<T.length;i++)if(t>=T[i]&&t<T[i]+.06)v=i;
     if(v>=0){A.alpha=1;around(A,D,TH[v],84,v%2?-58:0,CL[v][0],CL[v][1]+(t-T[v])*.8);if(S.v!==v){S.v=v;resettle(A);}}else A.alpha=0;
     const k=Math.max(0,1-NOW(S.fl)*7);D.tintC='#000206';D.tintK=.94-.8*k;},
   fx(S){drawCuts(S,col,0);},
   ev:T.map((s,i)=>[s,S=>{const c=CU.chest(D);S.fl=gameT;S.cuts.push({x:c[0]+rnd(28,-28),y:c[1]+rnd(56,-46),z:Math.sin(TH[i])*18,an:rnd(PI),dz:rnd(.8,-.8),len:rnd(104,66),t:gameT});SFX.slash(1.3);ink(c[0],c[1],8,A.face,420);sparks(c[0],c[1],8,col,700,undefined,0,2.4,.28);D.pose=D.P[HURTS[i%3]];}])},
  // the moon was there all along
  {d:.62,speed:[[0,.7],[.2,.3,'o'],[.62,.26]],bg:{k:'grad',c:'#010409',c2:'#06222c',floor:1},
   enter(){D.tintC=null;D.tintK=0;A.alpha=1;CU.at(D,150,0,-1);D.pose=D.P.hurtH;CU.at(A,40,-250,1);A.pose=leap;A.hot=1;},
   upd(u,t){const k=E.o(clamp(u*1.2,0,1));A.y=lerp(-70,-150,k);A.x=lerp(-30,18,k);A.pose=mixPose(leap,Object.assign(copyPose(leap),{aF:[1.9,1.2,0],aB:[2.2,1.0,0],hd:.35}),E.io(u));CU.glide([[40,-210,0],440,-.12,-.34,.6,.04],[[34,-236,0],360,.1,-.4,.58,-.03],E.o2(u));},
   fx(S,t,u){card('glow',{x:70,y:-430,z:-560,s:300,c:'#7ff0ff',c2:'#eaffff',k:1.5,a:.9});card('ring',{x:70,y:-430,z:-556,s:215,c:'#b8f8ff',k:1.3,a:.7,e:.05,sd:.2,t:.2});card('glow',{x:70,y:-430,z:-556,s:560,c:'#0f6a80',k:.7,a:.7});eyeFlare(A,.6*u,30);drawCuts(S,col,0);},ev:[[.03,()=>SFX.rise(.7)]]},
  // down
  {d:1.7,speed:[[0,.13],[.13,.13],[.36,1,'i'],[1.7,1]],impCol:col,imp:[[0,.014,'w'],[.014,.028,'ai'],[.028,.04,'w']],
   enter(S){CU.at(A,196,0,1);A.pose=open;A.alpha=1;A.hot=1;CU.at(D,120,0,-1);D.pose=D.P.hurtH;SFX.impact();shake(20);const c=CU.chest(D);S.fl=gameT;S.go=0;
     for(const a of[-.8,.8]){fx('spark',{x:c[0],y:c[1],z:14,d0:[Math.cos(a)*620,Math.sin(a)*620,0],mid:1,sy:22,c:col,l:.62,e:1,k:3.2,push:24});fx('spark',{x:c[0],y:c[1],z:16,d0:[Math.cos(a)*480,Math.sin(a)*480,0],mid:1,sy:8,c:'#ffffff',l:.5,e:1,k:3,push:28});}
     ring(c[0],c[1],col,14,320,.7,12);sparks(c[0],c[1],50,col,1100,undefined,0,3.4,.7);ink(c[0],c[1],40,-1,820);flashLight(c[0],c[1],col,700,9,.5,80);},
   upd(u,t,S,dt){night(.6*(1-seg01(t,.3,1)),'#00060a');if(t>.13&&!S.go){S.go=1;launch(D,-420,-820,-120);}if(S.go)flying(D,dt);CU.keys(A,t,[[0,open],[.8,open],[1.2,cross,'io'],[1.65,'stance','io']]);A.look=[.7,0];
     CU.glide([[176,-74,0],240,.72,-.04,.62,-.09],[[60,-92,0],500,.05,.08,.56,0],E.io(seg01(u,.1,.85)));letOut(u);},
   fx(S){drawCuts(S,col,Math.min(1,NOW(S.fl)*1.6));}},
 ]};};

/* ---------------- GOLIATH — Forgefall ----------------
   he lifts them by the throat -> drives them into the floor -> the ground
   runs molten as the hammer goes up -> everything he hits becomes a forge */
CUTS.goliath=(A,D)=>{const col=A.ch.col,Hh=o=>Q('heavy',o),grab=Hh({fx:[36,-30],y:16,lean:.18,ch:.05,aF:[1.55,.25,0],gF:1,aB:[.4,1.4,0],wa:-2.4}),lift=Hh({fx:[30,-30],y:8,lean:-.1,aF:[2.5,.3,0],gF:1,aB:[.4,1.4,0],wa:-2.4}),lift2=Hh({fx:[30,-30],y:6,lean:-.16,ch:-.06,hd:-.08,aF:[2.62,.25,0],gF:1,aB:[.5,1.3,0],wa:-2.4});
 const slam=Hh({fx:[52,-34],y:42,lean:.85,ch:.2,hd:.4,aF:[.9,.1,0],gF:1,aB:[.3,1.2,0],wa:-2.0}),slam2=Hh({fx:[54,-34],y:48,lean:.92,ch:.24,hd:.5,aF:[.85,.05,0],gF:1,aB:[.2,1.1,0],wa:-2.0});
 const raise0=Hh({fx:[40,-32],y:30,lean:.35,ch:.05,hd:.1,aF:[2.0,.6,0],wa:2.8,aB:[1.9,.7]}),raise=Hh({fx:[34,-30],y:10,lean:-.2,ch:-.12,hd:-.05,aF:[3.0,.5,0],wa:3.95,aB:[2.8,.6]}),raise2=Hh({fx:[34,-30],y:12,lean:-.28,ch:-.16,hd:-.02,aF:[3.1,.45,0],wa:4.1,aB:[2.9,.55]});
 const smash=Hh({fx:[58,-36],y:46,lean:.85,ch:.15,hd:.3,aF:[1.0,.08,0],wa:.62,aB:[.95,.3]}),smashD=Hh({fx:[60,-36],y:52,lean:.92,ch:.2,hd:.42,aF:[.92,.05,0],wa:.55,aB:[.9,.25]}),smashUp=Hh({fx:[46,-34],y:30,lean:.45,ch:.06,hd:.1,aF:[1.2,.3,0],wa:.9,aB:[1.05,.5]});
 const hang=t=>{const p=copyPose(D.P.hurtH);p.lF[0]+=Math.sin(t*11)*.35;p.lB[0]+=Math.sin(t*11+2.1)*.35;p.lF[1]+=Math.sin(t*9)*.3;p.aF[0]=2.4+Math.sin(t*7)*.2;p.aB[0]=2.2+Math.sin(t*6+1)*.25;p.hd-=.2;return p;};
 const atHand=()=>{const h=CU.hand(A),hd=CU.head(D);D.x+=h[0]+8*A.face-hd[0];D.y=Math.min(0,D.y+h[1]+16-hd[1]);};
 const V=Array.from({length:14},(_,i)=>{const a=i*2.4,r=60+i*17;return[Math.cos(a)*r*1.35,Math.sin(a)*r*.75,.03+i*.022];});
 return{title:'FORGEFALL',dmg:360,hits:4,shots:[
  {d:1.2,enter(){CU.at(A,-60,0,1);CU.at(D,20,0,-1);A.pose=grab;D.pose=D.P.hurtH;POST.letter=1;A.hot=1;},
   upd(u,t){night(.5,'#140500');CU.keys(A,t,[[0,grab],[.12,grab],[.55,lift,'io'],[1.2,lift2,'io']]);A.look=[.35,.1];D.pose=t<.12?D.P.hurtH:hang(gameT);if(t>=.12)atHand();
     CU.glide([[-10,-112,0],380,.85,-.1,.62,.08],[[-6,-216,0],330,.5,-.4,.7,-.08],E.io(u));},
   fx(S,t){eyeFlare(A,clamp((t-.6)*4,0,1)*.6,40);},ev:[[.12,()=>{SFX.grab();SFX.hit(.7);D.shk=.12;}],[.65,()=>SFX.heart()],[1.0,()=>SFX.heart()]]},
  // into the floor, from above
  {d:.7,speed:[[0,1],[.2,.2,'o'],[.42,.2],[.7,1,'i']],imp:[[.2,.214,'w'],[.214,.224,'a']],
   upd(u,t,S){night(.5,'#140500');const k=E.i2(seg01(t,0,.2));A.pose=k<1?mixPose(lift2,slam,k):clipPose({k:[[.2,slam],[.42,slam2,'o'],[.7,slam2]]},t,A);const an=lerp(-.3,1.35,k);
     if(k<1){D.x=A.x+Math.sin(an)*95;D.y=Math.min(-4,-Math.cos(an)*95-40);D.pose=D.P.tumble;}else{D.x=A.x+95;D.y=-Math.max(0,Math.sin(seg01(t,.2,.44)*PI))*18;D.pose=D.P.down;}
     CU.glide([[4,-170,0],400,-.5,.3,.66,.1],[[24,-24,0],290,-.25,.74,.6,-.06],E.o(seg01(u,.1,.9)));},
   ev:[[.2,()=>{D.shk=.14;SFX.impact();shake(22);quakeFX(A.x+95,col,1.4);crack(A.x+60,1.3,col,0);debris(A.x+95,-4,26,900,8);}]]},
  // from the floor, looking up at it
  {d:.5,fresh:1,speed:[[0,.36]],enter(){A.pose=slam2;A.hot=1;CU.at(D,A.x+95,0,-1);D.pose=D.P.down;},
   upd(u,t){night(.55,'#1a0600');CU.keys(A,t,[[0,slam2],[.14,raise0,'io'],[.36,raise,'o'],[.5,raise2,'io']]);A.look=[.3,-.15];const p=copyPose(D.P.down);p.aF[0]+=.3+Math.sin(gameT*3)*.25;p.hd+=Math.sin(gameT*2)*.1;D.pose=p;CU.eye([A.x+lerp(150,132,u),-12,lerp(205,186,u)],[A.x+lerp(26,4,u),lerp(-110,-168,E.o(u)),0],.92,lerp(-.14,-.06,u));if(rnd()<.8)embers(A.x+rnd(260,-160),-8,1,col,200);},
   fx(S,t,u){for(const v of V){const x=A.x+95+v[0],z=v[1];card('glow',{x,y:-4,z,s:46,face:'g',c:col,k:1.7,a:.9*u});card('flame',{x,y:-26*u,z,sx:15,sy:26*u,face:'up',c:col,c2:'#ffe0a0',k:1.6,a:u,sd:v[2]*9});}glowLight(A.x+95,-10,col,420,3*u,20);},
   ev:[[.02,()=>SFX.charge(.9)],[.28,()=>SFX.rise(.5)]]},
  // the forge
  {d:2.15,speed:[[0,.13],[.15,.13],[.36,1,'i'],[2.15,1]],impCol:col,imp:[[0,.012,'w'],[.012,.024,'b'],[.024,.036,'a'],[.036,.048,'b']],
   enter(S){A.pose=smash;CU.at(D,A.x+95,0,-1);D.pose=D.P.down;SFX.impact();shake(30);quakeFX(A.x+95,col,2.3);debris(A.x+95,-4,50,1500,12);S.f={};for(let i=0;i<3;i++)crack(A.x+95+(i-1)*190,1.7,col,0);S.b=0;S.b2=0;},
   upd(u,t,S,dt){night(.45*(1-seg01(t,1,1.8)),'#1a0600');CU.keys(A,t,[[0,smash],[.15,smashD,'o'],[.4,smash,'io'],[.95,smashUp,'io'],[1.7,'stance','io']]);
     V.forEach((v,i)=>{if(!S.f[i]&&t>v[2]){S.f[i]=gameT;sparks(A.x+95+v[0],-4,16,col,1300,-PI/2,.25,3.6,.8);debris(A.x+95+v[0],-2,5,900,6);if(i%3===0)SFX.boom(.35);}});
     if(t>.16&&!S.b){S.b=1;launch(D,170,-1050,60);}if(S.b)flying(D,dt);CU.glide([[A.x+80,-60,0],260,-.2,-.02,.72,.1],[[A.x+80,-130,0],590,.22,.1,.6,0],E.o(seg01(u,.06,.75)));letOut(u);},
   fx(S){V.forEach((v,i)=>{if(!S.f[i])return;const g=NOW(S.f[i]),a=Math.max(0,1-g*.95);if(a<=0)return;const h=lerp(60,330-i*8,E.o(Math.min(1,g*4)))*(i%2?1:.72);card('pillar',{x:A.x+95+v[0],y:-h/2,z:v[1],sx:26*a+8,sy:h/2,face:'up',c:col,c2:'#ffb060',k:1.5,a,sd:i*.37});card('flame',{x:A.x+95+v[0],y:-h*.32,z:v[1]+6,sx:40,sy:h*.34,face:'up',c:col,c2:'#ffb458',k:1.25,a:a*.8,sd:i});card('glow',{x:A.x+95+v[0],y:-6,z:v[1],s:90,face:'g',c:col,k:1.5,a});});const q=S.f[0]?Math.max(0,1-NOW(S.f[0])*.9):0;glowLight(A.x+95,-90,col,800,7*q,60);}},
 ]};};

/* ---------------- SOL — Hundred Suns ----------------
   stillness, and arms of light opening behind him -> a hundred palms -> he
   draws a sun out of the air -> and gives it to them                      */
CUTS.sol=(A,D)=>{const col=A.ch.col,M=o=>Q('monk',o);
 const med=M({fx:[8,-8],y:6,lean:0,hd:.1,aF:[.9,1.9,.3],aB:[.9,1.9,.3],gF:2,gB:2}),med2=M({fx:[8,-8],y:2,lean:-.04,ch:-.05,hd:-.02,aF:[.95,1.95,.3],aB:[.95,1.95,.3],gF:2,gB:2});
 const draw=M({fx:[30,-44],y:34,lean:-.1,hd:.05,aF:[-.6,1.9,0],aB:[-.7,1.8,0],gF:1,gB:1}),draw2=M({fx:[28,-48],y:44,lean:-.16,ch:-.06,hd:.1,aF:[-.8,2.0,0],aB:[-.9,1.9,0],gF:1,gB:1});
 const push=M({fx:[62,-40],y:30,lean:.5,ch:.1,aF:[1.52,0,0],aB:[1.62,0,0],gF:1,gB:1}),push2=M({fx:[64,-40],y:32,lean:.56,ch:.12,hd:.05,aF:[1.5,0,0],aB:[1.6,0,0],gF:1,gB:1}),after=M({fx:[48,-36],y:22,lean:.2,ch:0,hd:.15,aF:[.7,.9,0],aB:[.6,1.0,0],gF:1,gB:1}),bow=M({fx:[16,-14],y:6,lean:.08,hd:.22,aF:[.9,1.9,.3],aB:[.9,1.9,.3],gF:2,gB:2});
 // one hand, then the other, never at the same height twice
 const palm=(i,e)=>{const a=hash(i*5.3)*2-1,f=i%2===0;e=e||0;return Object.assign(M({fx:[46,-34],y:24+5*a+3*e,lean:.42+.07*a+.07*e,ch:.08+.04*a+.03*e,hd:.04*a,aF:f?[1.55+.3*a,0,0]:[.35,1.9,0],aB:f?[.25,1.9,0]:[1.6+.3*a,0,0],gF:1,gB:1}),{tw:f?-.35:.35});};
 const cham=i=>{const a=hash(i*5.3)*2-1;return M({fx:[42,-34],y:26,lean:.3,ch:.04,aF:[.7+.2*a,1.5,0],aB:[.6-.2*a,1.6,0],gF:1,gB:1});};
 // arms of light in a fan behind him
 const halo=(a,sp,n)=>{const c=CU.chest(A);for(let i=0;i<n;i++){const s=i%2?1:-1,k=(i>>1)+1,an=-PI/2+s*k*.27*sp,L=70+k*4,x0=c[0]-6*A.face,y0=c[1]-8,z0=s*4,dx=Math.sin(an+PI/2)*L*.25*0,z1=z0+Math.cos(an)*L,y1=y0+Math.sin(an)*L*1.0;
     card('spark',{x:x0,y:y0,z:z0,d:[-10*A.face,y1-y0,z1-z0],sy:9,c:col,k:1.5,a:a*.75,e:.2});card('star',{x:x0-10*A.face,y:y1,z:z1,s:20,c:col,c2:'#fff6d0',k:1.7,a,sd:i*.13,e:.3,an:gameT*.4+i});}
   card('ring',{x:c[0]-26*A.face,y:c[1]-30,z:0,s:92*sp,face:[1,0,0],c:col,k:1.5,a:a*.8,e:.05,t:.3,sd:1});card('sigil',{x:c[0]-28*A.face,y:c[1]-30,z:0,s:74*sp,face:[1,0,0],c:col,k:1,a:a*.6,an:gameT*.3});glowLight(c[0]-20*A.face,c[1]-20,col,360,2.4*a,0);};
 const sun=(o,r,a)=>{card('ki',{x:o[0],y:o[1],z:o[2],s:r*2.4,c:col,c2:'#ffffff',k:2.4,a});card('glow',{x:o[0],y:o[1],z:o[2],s:r*5,c:col,k:.9,a});card('star',{x:o[0],y:o[1],z:o[2],s:r*3.4,c:col,k:1.3,a:a*.7,an:gameT*.8,sd:.3,e:.8});glowLight(o[0],o[1],col,r*14,5*a,(o[2]||0)+30);};
 return{title:'HUNDRED SUNS',dmg:330,hits:18,shots:[
  {d:1.25,enter(){CU.at(A,-90,0,1);CU.at(D,110,0,-1);D.hide=1;A.pose=med;D.pose=D.P.hurtM;POST.letter=1;},
   upd(u,t){night(.66,'#0c0600');CU.keys(A,t,[[0,med],[.7,med2,'io'],[1.25,med,'io']]);A.faceSet=t<.62?'shut':'open';D.pose=breathe(D,D.P.hurtM);const h=CU.head(A);CU.glide([[h[0]+4,h[1]+16,0],140,1.3,-.02,.6,0],[[h[0]-4,h[1]+34,0],260,1.5,-.08,.62,0],E.io(u));pull([h[0],h[1]+44,0],.6,col);},
   fx(S,t){halo(E.o(clamp((t-.62)*3,0,1)),E.s(clamp((t-.62)*2,0,1)),8);eyeFlare(A,clamp((t-.62)*5,0,1)*clamp((1.05-t)*5,0,1)*.6,34);},ev:[[.05,()=>SFX.charge(.8)],[.62,()=>{SFX.bell();POST.flash=.3;POST.flashC=col;}]]},
  {d:1.25,enter(){D.hide=0;CU.at(A,-20,0,1);CU.at(D,74,0,-1);A.hot=1;},
   upd(u,t){night(.6,'#140a00');const per=.062,i=Math.max(0,((t-.02)/per)|0),ph=clamp((t-.02-i*per)/per,0,1);A.pose=clipPose({k:[[0,palm(i-1)],[.3,cham(i),'o'],[.6,palm(i),'s'],[1,palm(i,1)]]},ph,A);A.ghostT=.03;A.faceSet='shout';A.x=lerp(-26,2,u);D.x=lerp(74,106,u);
     const s=u<.5?0:1;if(s)CU.orb([lerp(30,46,u),-104,0],lerp(270,225,u),lerp(-1.05,-.7,u),.05,.62,-.05);else CU.orb([20,-100,0],lerp(300,260,u),lerp(.35,.8,u),lerp(.12,.02,u),.6,.06*Math.sin(t*6));if(s!==CINE.S.cs){CINE.S.cs=s;}POST.speed=.35;POST.speedC=col;},
   fx(S,t){halo(1,1,8);const c=CU.chest(A);for(let i=0;i<4;i++){const q=(t*7+i*.25)%1,h1=hash(i+((t*7+i*.25)|0)*3.1),h2=hash(i*2.7+((t*7+i*.25)|0)*1.7);card('star',{x:lerp(c[0]+30,D.x-10,E.o(q)),y:c[1]+(h1-.5)*110,z:(h2-.5)*90,s:14+20*q,c:col,k:2,a:1-q*q,sd:h1,e:.3});card('spark',{x:c[0]+10,y:c[1]+(h1-.5)*60,z:(h2-.5)*60,d:[(D.x-c[0]-20)*E.o(q),(h1-.5)*50,(h2-.5)*30],sy:7,c:col,k:1.4,a:.6*(1-q),e:.5});}},
   ev:Array.from({length:18},(_,i)=>[.05+i*.064,()=>{const c=CU.chest(D),x=c[0]+rnd(20,-20),y=c[1]+rnd(46,-40);sparks(x,y,7,col,560,PI,.9,2.4,.25);if(i%3===0)ring(x,y,col,6,52,.18,3);ink(x,y,3,1,300);SFX.hit(.4);D.pose=D.P[HURTS[i%2]];if(i%2===0)D.shk=.05;}])},
  {d:.55,speed:[[0,.4]],enter(S){CU.at(A,-60,0,1);A.pose=draw;A.hot=1;CU.at(D,110,0,-1);D.pose=D.P.hurtH;},
   upd(u,t,S){night(.74,'#0c0600');CU.keys(A,t,[[0,draw],[.55,draw2,'io']]);D.y=-Math.sin(u*PI)*5;const a=hot3(A,'F',8),b=hot3(A,'B',8);S.orb=vlerp(a,b,.5);S.orb[0]+=8;S.R=lerp(3,21,E.io(u));pull(S.orb,.9,col);CU.glide([[A.x+14,-100,0],260,.95,-.05,.6,.1],[[S.orb[0]+4,S.orb[1]-30,0],180,.5,.02,.58,.02],E.io(u));},
   fx(S){if(S.orb)sun(S.orb,S.R,1);halo(.5,1,8);},ev:[[.02,()=>SFX.charge(1)],[.3,()=>SFX.rise(.6)]]},
  {d:2.0,speed:[[0,.13],[.13,.13],[.32,1,'i'],[2,1]],impCol:col,imp:[[0,.012,'w'],[.012,.024,'a'],[.024,.036,'b']],
   enter(S){A.pose=push;A.x=-40;A.hot=1;const c=CU.chest(D);SFX.impact();SFX.beam();shake(26);S.bt=gameT;S.go=0;D.x=70;fx('star',{x:c[0],y:c[1],s:[40,190],c:col,l:.3,k:2.6,push:30});ring(c[0],c[1],col,14,340,.7,14);flashLight(c[0],c[1],col,900,9,.6,80);},
   upd(u,t,S,dt){night(.6*(1-seg01(t,.9,1.5)),'#140a00');CU.keys(A,t,[[0,push],[.35,push2,'o'],[.95,after,'io'],[1.4,bow,'io'],[2,bow]]);A.x=-40+16*E.o(seg01(t,.12,.4));if(t>.13&&!S.go){S.go=1;launch(D,1250,-250,-60);}if(S.go){D.vx*=Math.pow(.22,dt);flying(D,dt,2100);if(D.y>=0&&D.vx>60&&rnd()<.5)dust(D.x,2,1,.9);}
     const k=E.io(seg01(u,.12,.6));CU.glide([[70,-96,0],300,-.72,-.03,.72,-.06],[[190,-104,0],620,.16,.07,.58,0],k);letOut(u);},
   fx(S){const g=NOW(S.bt),a=Math.max(0,1-g*1.15);if(a>0){const h=vlerp(hot3(A,'F',10),hot3(A,'B',10),.5),L=1500*E.o(Math.min(1,g*5));card('beam',{x:h[0],y:h[1],z:h[2],d:[L,0,0],sy:62*a+8,c:col,c2:'#ffffff',k:2.4,a,e:7,t:1,sd:.2});card('beam',{x:h[0],y:h[1],z:h[2]+4,d:[L,0,0],sy:26*a,c:'#fff4c8',k:2.6,a,e:9,t:1,sd:.7});sun(h,26*a+4,a);bend(h[0]+160,h[1],120,.5*a,0,.6);glowLight(h[0]+300,h[1],col,900,6*a,80);}else halo(Math.max(0,1-(g-1)*1.4)*.6,1,8);}},
 ]};};

/* ---------------- MORROW — Hollow Grasp ----------------
   the hex holds them up -> hands climb out of the ground around them -> and
   close -> the circle they were standing on opens                         */
CUTS.morrow=(A,D)=>{const col=A.ch.col,C=o=>Q('caster',o),X0=130;
 const point=C({fx:[34,-22],y:12,lean:.35,aF:[1.57,0,0],wa:1.62,aB:[-1,.5],gB:1}),point2=C({fx:[36,-22],y:14,lean:.4,ch:.04,aF:[1.66,0,0],wa:1.75,aB:[-1.1,.4],gB:1}),cast=C({fx:[20,-20],y:6,lean:-.15,aF:[2.9,.2,0],wa:3.1,aB:[-.6,1.2,0],gB:1}),cast2=C({fx:[20,-20],y:2,lean:-.22,ch:-.06,hd:-.1,aF:[3.0,.15,0],wa:3.2,aB:[-.8,1.0,0],gB:1});
 const clench=C({fx:[26,-24],y:14,lean:.3,aF:[1.2,.3,0],wa:1.4,aB:[1.5,1.9,0],gB:0}),clench2=C({fx:[28,-24],y:18,lean:.38,hd:.1,aF:[1.0,.4,0],wa:1.2,aB:[1.2,2.2,0],gB:0});
 const HN=[[0,1.0],[1.05,1.15],[2.1,.95],[3.14,1.2],[4.2,1.0],[5.25,1.1]];
 const hands=(up,cl)=>{HN.forEach(([a,s],i)=>{const k=E.o(clamp(up*1.6-i*.1,0,1));if(k<=0)return;const r=lerp(118,60,cl),fr=Math.sin(a)>.4?.5:1,x=X0+Math.cos(a)*r,z=Math.sin(a)*r,h=lerp(-300,fr<1?-6:-24,k)*s+Math.sin(gameT*2+i)*4,lean=lerp(.1,.5,cl);
     prop('hand',M4.mul(M4.trs(x,h,z,0,PI/2-a+PI,0,s*fr),M4.trs(0,0,0,lean,Math.sin(gameT*1.7+i)*.12,0)));card('glow',{x,y:-2,z,s:40,face:'g',c:col,k:1.3,a:.8*k});if(rnd()<.12*k)smoke(x,-6,1,{c:'#0c0614',c2:'#3a1a5a',s:26,r:10,l:.9,spd:30,z,a:.8});});};
 const circle=(a,s)=>{card('sigil',{x:X0,y:-1.4,z:0,s:170*s,face:'g',c:col,k:1.8,a,an:gameT*.5});card('sigil',{x:X0,y:-1.6,z:0,s:96*s,face:'g',c:'#e0b0ff',k:1.5,a:a*.8,an:-gameT*.8});card('glow',{x:X0,y:-1.2,z:0,s:260*s,face:'g',c:col,k:.8,a});glowLight(X0,-20,col,420,2.6*a,0);};
 return{title:'HOLLOW GRASP',dmg:320,hits:6,shots:[
  {d:1.1,enter(){CU.at(A,-160,0,1);CU.at(D,X0,0,-1);A.pose=point;D.pose=D.P.hurtH;POST.letter=1;A.hot=1;},
   upd(u,t){night(.6,'#06000e');CU.keys(A,t,[[0,point],[1.1,point2,'io']]);D.y=-E.o(u)*44;D.pose=Object.assign(copyPose(D.P.hurtH),{hd:D.P.hurtH.hd+Math.sin(gameT*9)*.06});D.pose.lF=D.pose.lF.slice();D.pose.lF[0]+=Math.sin(gameT*7)*.2;const h=CU.head(A);
     CU.eye([lerp(-214,-206,u),-158,lerp(74,58,u)],[lerp(20,60,u),lerp(-104,-118,u),0],.62,-.05);if(rnd()<.5){const c=CU.chest(D);bolt(c[0]+rnd(50,-50),c[1]+rnd(80,-80),c[0]+rnd(50,-50),c[1]+rnd(80,-80),col,.5);}},
   fx(){const t=tipOf(A),c=CU.chest(D);card('beam',{x:t[0],y:t[1],z:t[2],d:[c[0]-t[0],c[1]-t[1],-t[2]],sy:11,c:col,k:1.8,e:5,t:0,sd:.4});card('dome',{x:c[0],y:c[1]+8,z:0,s:112,c:col,k:1.1,a:.55});},ev:[[.05,()=>SFX.beam()],[.6,()=>SFX.hex()]]},
  // they come up all around
  {d:1.35,enter(){CU.at(A,-160,0,1);A.pose=cast;A.hot=1;SFX.hex();},
   upd(u,t,S){night(.8,'#04000a');CU.keys(A,t,[[0,cast],[1.35,cast2,'io']]);D.y=-44+Math.sin(t*6)*4;const p=copyPose(D.P.hurtH);p.lF[0]+=Math.sin(gameT*10)*.3;p.lB[0]+=Math.sin(gameT*10+2)*.3;p.aF[0]+=Math.sin(gameT*8)*.25;D.pose=p;S.hu=u;CU.orb([X0,lerp(-70,-116,u),0],lerp(380,470,u),lerp(-.5,.4,E.io(u)),lerp(-.1,.2,u),.68,.04);},
   fx(S,t,u){circle(E.o(u),E.o(Math.min(1,u*2)));hands(u*1.1,0);},ev:[[.12,()=>SFX.boom(.4)],[.4,()=>SFX.boom(.4)],[.75,()=>SFX.boom(.5)]]},
  // and close
  {d:1.05,enter(){A.pose=clench;A.hot=1;SFX.grab();},
   upd(u,t,S){night(.84,'#04000a');CU.keys(A,t,[[0,clench],[.4,clench2,'s'],[1.05,clench2]]);const k=E.i2(u);D.y=lerp(-44,6,k);D.x=X0;D.shk=.04;D.pose=D.P.hurtM;S.dr=k;CU.glide([[X0,-90,0],400,.4,.35,.6,-.05],[[X0,-60,0],350,.8,.8,.6,.12],E.io(u));POST.radial=.08*k;},
   fx(S,t,u){circle(1,1);hands(2,E.io(u));const c=CU.chest(D);pull([c[0],-30,0],.9,col);},ev:[[.35,()=>SFX.crack()],[.6,()=>SFX.rise(.5)]]},
  {d:1.9,speed:[[0,.13],[.13,.13],[.34,1,'i'],[1.9,1]],impCol:col,imp:[[0,.012,'w'],[.012,.024,'a'],[.024,.036,'b']],
   enter(S){SFX.impact();SFX.boom(1.2);shake(26);S.p=gameT;S.out=0;CU.at(D,X0,-20,-1);D.pose=D.P.hurtH;A.pose=clench2;ring(X0,-4,col,16,380,.7,14,1);ring(X0,-4,'#ffffff',10,220,.5,8,1);sparks(X0,-10,70,col,1500,-PI/2,.35,4,.9);quakeFX(X0,col,1.7);},
   upd(u,t,S,dt){night(.7*(1-seg01(t,.7,1.4)),'#06000e');if(t>.14&&!S.out){S.out=1;launch(D,70,-1220,90);}if(S.out)flying(D,dt);CU.keys(A,t,[[0,clench2],[.5,cast,'o'],[1.0,'win','io'],[1.9,'win']]);CU.glide([[X0-10,-110,0],420,.5,-.22,.72,.05],[[60,-116,0],600,0,.09,.58,0],E.io(seg01(u,.12,.8)));letOut(u);},
   fx(S){const g=NOW(S.p),a=Math.max(0,1-g*1.05);if(a<=0)return;card('pillar',{x:X0,y:-520,z:0,sx:95*(.5+a*.5),sy:520,face:'up',c:col,c2:'#f4e0ff',k:2.6,a});card('pillar',{x:X0,y:-520,z:4,sx:34*a+4,sy:520,face:'up',c:'#ffffff',k:2.6,a});card('glow',{x:X0,y:-60,z:0,s:300,c:col,k:1.1,a});circle(a,1+g*.5);if(g<.3)hands(2,1);glowLight(X0,-120,col,900,8*a,60);}},
 ]};};

/* ---------------- GRIM — The Last Gate ----------------
   a bell -> the gate grows out of the ground -> it opens and its chains find
   them -> the scythe -> what comes out goes in, and the gate shuts        */
PROPB.gate=(B,mt)=>{const st=vc('#1a221d'),br=vc('#0d1210'),bn=vc('#b9bda6');for(const d of[-1,1]){B.put(GEO.box(46,300,52,5),M4.trs(d*150,150,0),st,mt(.15));B.put(GEO.box(62,20,68,4),M4.trs(d*150,10,0),br,mt(.2));B.put(GEO.box(62,18,68,4),M4.trs(d*150,304,0),br,mt(.2));B.put(GEO.sphere(17,10),M4.trs(d*150,332,0),bn,mt(.2));for(const e of[-1,1])B.put(GEO.sphere(4.6,6),M4.trs(d*150+e*6,333,14),vc('#5dff7a',1),mt(0));B.put(GEO.box(9,8,10,1),M4.trs(d*150,318,8),bn,mt(.2));
   for(let i=0;i<3;i++)B.put(GEO.lathe([[7,0],[.2,44]],6),M4.trs(d*(176+i*2),220-i*70,0,0,0,-d*(1.0+i*.12)),br,mt(.3));}B.put(GEO.box(380,24,56,5),M4.trs(0,292,0),st,mt(.15));B.put(GEO.tube([[-168,318,0,9],[-90,372,0,9],[0,396,0,10],[90,372,0,9],[168,318,0,9]],8),null,br,mt(.3));for(let i=-3;i<=3;i++)B.put(GEO.lathe([[6,0],[.2,52-Math.abs(i)*7]],6),M4.trs(i*44,392-i*i*7,0),br,mt(.4));B.put(GEO.sphere(24,12),M4.trs(0,344,6),bn,mt(.2));for(const e of[-1,1])B.put(GEO.sphere(6.4,7),M4.trs(e*8.6,346,26),vc('#5dff7a',1),mt(0));};
PROPB.gdoor=(B,mt)=>{const br=vc('#0f1613');for(let j=0;j<7;j++){const x=6+j*19;B.put(GEO.tube([[x,4,0,3],[x,268,0,3]],7),null,br,mt(.6));B.put(GEO.lathe([[5.4,0],[.2,22]],6),M4.trs(x,266,0),br,mt(.6));}for(const y of[30,150,236])B.put(GEO.box(124,8,7,1),M4.trs(63,y,0),br,mt(.5));};
CUTS.grim=(A,D)=>{const col=A.ch.col,R=o=>Q('reaper',o),GX=210,GZ=-60;
 const stalk=R({fx:[40,-30],y:26,lean:.2,aF:[.6,1.2,0],wa:2.2,aB:[.3,1.2]}),stalk2=R({fx:[44,-30],y:30,lean:.32,hd:.1,aF:[.8,1.0,0],wa:2.5,aB:[.4,1.1]}),raise0=R({fx:[30,-26],y:14,lean:-.05,aF:[2.4,.5,0],wa:3.3,aB:[2.0,.6],hd:-.05}),raise=R({fx:[24,-24],y:4,lean:-.25,ch:-.1,aF:[3.1,.2,0],wa:4.1,aB:[2.7,.4],hd:-.1}),raise2=R({fx:[22,-24],y:2,lean:-.32,ch:-.14,aF:[3.2,.15,0],wa:4.4,aB:[2.8,.35],hd:-.12});
 const reap=R({fx:[56,-30],y:38,lean:.78,hd:.3,aF:[1.1,.1,0],wa:.7,aB:[.9,.4]}),reapD=R({fx:[57,-30],y:41,lean:.84,ch:.05,hd:.36,aF:[.9,.1,0],wa:.4,aB:[.75,.4]}),reap2=R({fx:[58,-30],y:42,lean:.86,ch:.08,hd:.4,aF:[.6,.1,0],wa:-.2,aB:[.5,.4]}),reapUp=R({fx:[40,-28],y:20,lean:.3,hd:.1,aF:[.5,.6,0],wa:.4,aB:[.4,.9]});
 // h: how far it has risen; o: how far it is open. The gate faces the fight, turned a little toward us.
 const GY=-.5,gate=(h,o,li)=>{const G=M4.trs(GX,-420*(1-h),GZ,0,GY,0);prop('gate',G);for(const d of[-1,1]){const L=d<0?M4.trs(-127,0,0,0,-o*1.45,0):M4.mul(M4.trs(127,0,0,0,o*1.45,0),M4.trs(0,0,0,0,PI,0));prop('gdoor',M4.mul(G,L));}
   if(li>0){const n=[Math.sin(GY),0,Math.cos(GY)],y=-140+420*(1-h);card('gate',{x:GX-n[0]*14,y,z:GZ-n[2]*14,sx:128,sy:142,face:n,c:col,c2:'#c8ffb0',k:.8,a:li,sd:.2});for(let i=0;i<7;i++){const a=(i-3)*.2+Math.sin(gameT*.7+i)*.05;card('spark',{x:GX,y:y+20,z:GZ,d:[Math.sin(GY+a)*640,-60+i*12,Math.cos(GY+a)*640],sy:60,c:col,k:.3,a:li*.1,e:0});}card('glow',{x:GX+n[0]*60,y:y+30,z:GZ+n[2]*60,s:300,c:col,k:.3,a:li});glowLight(GX+n[0]*90,y,col,800,3.2*li,GZ+n[2]*90);if(rnd()<.7)pt({x:GX+rnd(120,-120),y:-rnd(260,10),z:GZ,vx:n[0]*rnd(260,60),vy:-rnd(90,10),vz:n[2]*rnd(260,60),l:rnd(1.4,.6),s:rnd(3.4,1.4),c:col,t:'ember',g:-20});}};
 const chains=k=>{const c=CU.chest(D);for(let i=0;i<4;i++){const p=[],s=[GX+(i-1.5)*56*Math.cos(GY),-70-i*48,GZ+(i-1.5)*-56*Math.sin(GY)],e=[c[0]+(i%2?10:-10),c[1]-20+i*16,0],n=16;for(let j=0;j<=n;j++){const u=j/n;if(u>k)break;p.push([lerp(s[0],e[0],u),lerp(s[1],e[1],u)+Math.sin(u*PI)*(26*(1-k)+6)+Math.sin(u*14+gameT*16+i)*3,lerp(s[2],e[2],u)]);}
     if(p.length>1){ribLine(p,col,5,1.1,.9,0);for(let j=0;j<p.length;j++)card('ring',{x:p[j][0],y:p[j][1],z:p[j][2],sx:8,sy:5,an:j*1.3,c:'#d8ffe0',k:1.3,a:.9,e:.3,t:.2});}}};
 return{title:'THE LAST GATE',dmg:340,hits:4,shots:[
  {d:1.1,enter(){CU.at(A,-150,0,1);CU.at(D,60,0,-1);A.pose=stalk;D.pose=D.P.hurtM;POST.letter=1;A.hot=1;},
   upd(u,t){night(.72,'#000a03');CU.keys(A,t,[[0,stalk],[1.1,stalk2,'io']]);A.x=-150+12*E.io(u);A.look=[lerp(.15,.7,E.io(u)),0];const h=CU.head(A);CU.glide([[h[0]+4,h[1]+8,0],120,.95,-.12,.52,.08],[[h[0]+6,h[1]+2,0],72,.7,-.02,.46,-.03],E.o2(u));if(rnd()<.4)smoke(h[0]+rnd(60,-60),h[1]+60,1,{c:'#07110a',c2:'#1c4a28',s:34,r:30,l:1.2,spd:24,a:.6,z:rnd(30,-40)});},
   fx(S,t){eyeFlare(A,clamp((t-.45)*3,0,1)*.7,36);},ev:[[.1,()=>SFX.bell()],[.75,()=>SFX.heart()]]},
  {d:1.25,enter(S){CU.at(D,60,0,-1);D.pose=D.P.hurtH;S.gh=0;A.pose=stalk2;},
   upd(u,t,S){night(.78,'#000a03');S.gh=E.o(seg01(u,.04,.85));D.pose=breathe(D,D.P.hurtH);D.look=[.5,0];CU.glide([[120,-60,-20],420,-.5,-.1,.7,.05],[[150,-150,-20],560,-.28,-.13,.68,0],E.io(u));if(rnd()<.8)debris(GX+rnd(180,-180),-2,1,620,8);if(rnd()<.6)dust(GX+rnd(180,-180),2,0,1.6);shake(3);},
   fx(S){gate(S.gh,0,.25);},ev:[[.05,()=>{SFX.boom(1);shake(14);crack(GX,2,col,0);}],[.95,()=>{SFX.boom(.6);shake(12);}]]},
  {d:1.2,enter(){SFX.bell();},
   upd(u,t,S){night(.8,'#000a03');S.go=E.io(seg01(u,.04,.45));S.ck=E.o(seg01(u,.34,.55));const k=E.i2(seg01(u,.55,1));D.x=lerp(60,150,k);D.z=lerp(0,-14,k);D.y=-E.o(seg01(u,.55,1))*52;D.pose=u<.5?D.P.hurtM:Object.assign(copyPose(D.P.tumble),{hd:Math.sin(gameT*8)*.1-.4});CU.glide([[GX-60,-130,-30],520,-.34,-.05,.66,-.06],[[140,-122,-20],400,-.1,.03,.64,.05],E.io(u));},
   fx(S){gate(1,S.go,S.go);if(S.ck>0)chains(S.ck);},ev:[[.06,()=>SFX.rise(.6)],[.42,()=>SFX.throwK&&SFX.throwK()],[.6,()=>{SFX.grab();D.shk=.1;}]]},
  // against its light
  {d:.55,speed:[[0,.36]],enter(){CU.at(A,20,0,1);A.pose=raise0;A.hot=1;D.x=150;D.z=-14;D.y=-52;D.pose=D.P.tumble;},
   upd(u,t){night(.86,'#000a03');CU.keys(A,t,[[0,raise0],[.24,raise,'o'],[.55,raise2,'io']]);D.y=-52-Math.sin(t*7)*4;CU.glide([[70,-150,0],330,-.72,-.18,.7,-.12],[[66,-160,0],290,-.6,-.22,.7,-.06],E.o2(u));},
   fx(){gate(1,1,1);chains(1);},ev:[[.02,()=>SFX.charge(.7)]]},
  {d:1.25,speed:[[0,.13],[.12,.13],[.3,1,'i'],[1.25,1]],impCol:col,imp:[[0,.012,'w'],[.012,.024,'a'],[.024,.036,'b']],
   enter(S){CU.at(A,40,0,1);A.pose=reap;A.hot=1;SFX.impact();shake(22);const c=CU.chest(D);cutArc(c[0]-10,c[1],{s:230,c:col,e:3.6,l:.7,an:-.2,k:3,z:14});fx('spark',{x:c[0],y:c[1],z:16,d0:[-420,-560,40],mid:1,sy:24,c:col,l:.6,e:1,k:3.2,push:24});sparks(c[0],c[1],40,col,1000,undefined,0,3.2,.6);S.soul={x:D.x,y:D.y,z:D.z,face:D.face,pose:copyPose(D.P.hurtH),t:0,l:1,s:1};},
   upd(u,t,S,dt){night(.8,'#000a03');const s=S.soul,k=E.i2(seg01(u,.14,.92));s.x=lerp(D.x,GX,k);s.y=lerp(-52,-96,E.io(k));s.z=lerp(-14,GZ-20,k);s.s=1-seg01(u,.8,.97);s.t=1-s.s;s.pose=Object.assign(copyPose(D.P.tumble),{rot:-t*1.6});D.ghosts=s.s>.02?[s]:[];D.y=lerp(-52,0,E.i2(seg01(t,.12,.4)));D.pose=t<.4?D.P.hurtM:D.P.kneel||D.P.hurtM;CU.keys(A,t,[[0,reap],[.12,reapD,'o'],[.34,reap2,'o'],[1.2,reapUp,'io']]);CU.glide([[110,-104,0],340,.12,.02,.66,.1],[[150,-124,-20],480,-.12,.05,.64,0],E.io(seg01(u,.1,1)));},
   fx(S){gate(1,1,1);const s=S.soul,c=[s.x,s.y-96,s.z];card('glow',{x:c[0],y:c[1],z:s.z,s:90,c:'#ffffff',k:.8,a:s.s*.6});pull(c,.5*s.s,col);}},
  {d:1.4,speed:[[0,.5],[.1,.5],[.2,1],[1.4,1]],impCol:col,imp:[[0,.02,'b'],[.02,.04,'w']],
   enter(S){SFX.boom(1.3);SFX.bell();shake(26);debris(GX,-4,36,1000,10);dust(GX,22,0,2.2);D.ghosts.length=0;D.z=0;launch(D,70,-400,210);A.pose=reapUp;},
   upd(u,t,S,dt){night(.7*(1-seg01(u,.4,.9)),'#000a03');flying(D,dt);CU.keys(A,t,[[0,reapUp],[.6,'stance','io'],[1.4,'stance']]);CU.glide([[150,-130,-20],470,.1,.02,.64,.04],[[90,-110,0],580,0,.08,.58,0],E.io(u));letOut(u,.76);},
   fx(S,t,u){gate(1-E.i2(seg01(u,.32,1)),1-E.s(clamp(t*14,0,1)),.35*(1-u));}},
 ]};};

/* ---------------- BOLT — Stormbreaker ----------------
   lightning in his fists -> a highlight reel, every punch from a different
   seat -> a hook -> the sky answers his fist -> and he puts it through them */
CUTS.bolt=(A,D)=>{const col=A.ch.col,B=o=>Q('boxer',o);
 const coil=B({fx:[20,-36],y:24,lean:.3,aF:[.5,2.4,0],aB:[.4,2.4,0]}),coil2=B({fx:[22,-38],y:30,lean:.38,ch:.08,hd:.1,aF:[.4,2.55,0],aB:[.3,2.5,0]}),callLow=B({fx:[24,-28],y:16,lean:.05,hd:-.2,aF:[1.9,1.2,0],aB:[.5,2.2,0]}),call=B({fx:[26,-26],y:10,lean:-.2,hd:-.4,aF:[3.1,.1,0],aB:[.6,2.2,0]}),call2=B({fx:[28,-28],y:14,lean:-.28,ch:-.1,hd:-.45,aF:[3.15,.05,0],aB:[.7,2.1,0]});
 const rush=B({fx:[20,-40],y:30,lean:.5,aF:[-.5,1.8,0],aB:[.7,2.3]}),drive=Object.assign(B({fx:[60,-40],y:26,lean:.7,ch:.15,aF:[1.6,0,0],aB:[.3,2.3]}),{tw:-.5}),drive2=Object.assign(B({fx:[64,-40],y:30,lean:.8,ch:.2,hd:.1,aF:[1.58,0,0],aB:[.1,2.2]}),{tw:-.6}),reset=B({fx:[40,-34],y:20,lean:.25,hd:-.1,aF:[.8,1.6,0],aB:[.5,2.2]});
 // clip, when it lands, [dist, az, el, lens, roll] and who we watch
 const N=6,L=1.32/N,reel=[['L1',.07,[270,-.75,.02,.6,.08],D],['L2',.09,[250,.6,-.1,.58,-.1],A],['H',.22,[290,-.2,-.24,.66,.14],D],['L1',.07,[250,-1.0,.12,.6,-.06],D],['cH',.12,[290,.4,.3,.58,.1],A],['H',.22,[260,.85,-.08,.62,-.14],A]];
 return{title:'STORMBREAKER',dmg:340,hits:16,shots:[
  {d:1.0,enter(){CU.at(A,-60,0,1);CU.at(D,190,0,-1);A.pose=coil;D.pose=D.P.hurtM;POST.letter=1;A.hot=1;},
   upd(u,t){night(.7,'#00040c');CU.keys(A,t,[[0,coil],[1,coil2,'io']]);A.look=[.7,0];D.pose=breathe(D,D.P.hurtM);const h=hot3(A,'F',4);CU.glide([[h[0]-8,h[1]-6,0],160,.95,-.12,.56,-.12],[[h[0]-10,h[1]-10,0],112,.62,.0,.52,.04],E.o2(u));for(const s of['F','B'])if(rnd()<.22){const p=hot3(A,s,4);bolt(p[0]+rnd(14,-14),p[1]+rnd(14,-14),p[0]+rnd(46,-46),p[1]+rnd(40,-10),col,.22,p[2],p[2]+rnd(30,-30));}},
   fx(){for(const s of['F','B']){const p=hot3(A,s,4);card('elec',{x:p[0],y:p[1],z:p[2],s:19,c:col,k:1.3,push:8,sd:s==='F'?.1:.6});glowLight(p[0],p[1],col,200,2.4,p[2]+20);}},ev:[[.05,()=>SFX.zap()],[.4,()=>SFX.zap()],[.7,()=>SFX.zap()]]},
  {d:1.32,enter(S){S.k=-1;S.hk=-1;D.z=0;},
   upd(u,t,S){night(.62,'#00040c');const i=Math.min(N-1,(t/L)|0),r=reel[i],lt=clamp((t-i*L)/L,0,1),m=A.M[r[0]],c=r[2];if(i!==S.k){S.k=i;CINE.cut=1;resettle(A);A.x=-60+i*10;D.x=32+i*10;}
     CU.clip(A,r[0],lerp(Math.max(0,r[1]-.07),r[1]+.12,E.o2(lt)));A.ghostT=.03;A.hot=1;A.faceSet='shout';
     if(lt>.34&&S.hk!==i){S.hk=i;const q=CU.chest(D);sparks(q[0]-10,q[1],16,col,760,PI,1,2.6,.3);bolt(q[0],q[1],q[0]+rnd(150,50),q[1]+rnd(70,-70),col,.5);fx('star',{x:q[0]-12,y:q[1],s:[16,58],c:col,l:.12,push:24,k:1.6});ring(q[0],q[1],col,8,74,.18,3);ink(q[0],q[1],6,1,360);SFX.hit(.75,'volt');D.pose=D.P[HURTS[i%3]];D.shk=.09;D.flash=.05;shake(6);}
     const w=r[3],h=CU.head(w);CU.orb([h[0]+(w===A?20:-12),h[1]+22,0],c[0]*(1-.14*lt),c[1]+.12*lt,c[2],c[3],c[4]);POST.radial=.05;},
   fx(){const p=hot3(A,'F',5);card('elec',{x:p[0],y:p[1],z:p[2],s:30,c:col,k:2,push:8,sd:.3});}},
  // the hook, and the long way round
  {d:.7,speed:[[0,.35],[.16,.35],[.3,1,'i'],[.7,1]],impCol:col,imp:[[0,.012,'w']],
   enter(){CU.at(A,-10,0,1);CU.at(D,70,0,-1);CU.clip(A,'H',.18);SFX.hit(1,'volt');shake(14);const c=CU.chest(D);hitFX(c[0],c[1],1,col,2,'volt');D.pose=D.P.hurtH;},
   upd(u,t){night(.55,'#00040c');CU.clip(A,'H',lerp(.18,.42,u));D.x=lerp(70,210,E.o(seg01(u,.12,1)));D.pose=mixPose(D.P.hurtH,D.P.hurtM,seg01(u,.5,.9));if(t>.2&&t<.5)dust(D.x-10,1,-1,.6);CU.glide([[40,-104,0],220,-1.1,-.02,.66,.08],[[90,-96,0],360,.3,.06,.6,0],E.io(u));}},
  // he calls it down
  {d:.7,speed:[[0,.8],[.24,.3,'o'],[.7,.3]],enter(S){CU.at(A,-40,0,1);A.pose=callLow;CU.at(D,210,0,-1);D.pose=D.P.hurtM;S.b=0;A.hot=1;},
   upd(u,t,S){night(.8,'#00030a');CU.keys(A,t,[[0,callLow],[.24,call,'s'],[.7,call2,'io']]);A.look=[.4,-.3];CU.eye([lerp(64,46,u),-14,lerp(150,128,u)],[-36,lerp(-150,-186,E.o(u)),0],.92,-.12);
     if(t>.26&&!S.b){S.b=1;SFX.thunder();const f=hot3(A,'F',8);skyBolt(f[0],f[2]);skyBolt(f[0]+30,f[2]-40);POST.flash=.7;POST.flashC='#d0e4ff';shake(12);ring(f[0],f[1],col,10,220,.5,10);}if(S.b&&rnd()<.85){const f=hot3(A,'F',8);bolt(f[0],f[1],f[0]+rnd(70,-70),f[1]+rnd(110,-30),col,.7,f[2],f[2]+rnd(50,-50));}},
   fx(S){if(!S.b)return;const f=hot3(A,'F',8);card('elec',{x:f[0],y:f[1],z:f[2],s:60,c:col,k:2.6,push:8});card('glow',{x:f[0],y:f[1],z:f[2],s:120,c:col,k:1.2});card('pillar',{x:f[0],y:f[1]-500,z:f[2],sx:22,sy:500,face:'up',c:col,k:2,a:.7});glowLight(f[0],f[1],col,700,7,f[2]+40);}},
  // straight through
  {d:2.0,speed:[[0,1],[.1,.12,'o'],[.24,.12],[.42,1,'i'],[2,1]],impCol:col,imp:[[.1,.112,'w'],[.112,.124,'ai'],[.124,.136,'w'],[.136,.148,'b']],
   enter(S){CU.at(A,-60,0,1);CU.at(D,190,0,-1);D.pose=D.P.hurtM;S.hit=0;S.fl=0;A.hot=1;},
   upd(u,t,S,dt){night(.6*(1-seg01(t,.9,1.6)),'#00040c');CU.keys(A,t,[[0,rush],[.05,rush],[.1,drive,'s'],[.45,drive2,'o'],[1.2,reset,'io'],[1.8,'stance','io']]);
     if(t<.1){A.x=lerp(-60,110,E.i2(t/.1));A.ghostT=.03;}else{A.x=110+30*E.o(seg01(t,.1,.6));if(t>.24&&t<.6&&rnd()<.5)dust(A.x,2,-1,.6);if(!S.hit){S.hit=1;S.bt=gameT;const c=CU.chest(D);SFX.impact();SFX.thunder();shake(28);D.pose=D.P.hurtM;for(let i=0;i<10;i++){const a=rnd(TAU),r=rnd(420,140);bolt(c[0],c[1],c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r*.6,col,.6,0,rnd(260,-260));}fx('star',{x:c[0],y:c[1],s:[40,150],c:col,l:.26,k:1.7,push:30});ring(c[0],c[1],col,14,360,.7,14);sparks(c[0],c[1],60,col,1300,0,1.2,3.6,.6);flashLight(c[0],c[1],col,900,10,.6,80);}}
     if(S.hit&&t>.25){if(!S.fl){S.fl=1;launch(D,760,-430,-140);}D.vx*=Math.pow(.32,dt);flying(D,dt,2300);if(rnd()<.3&&D.y<-10){const c=CU.chest(D);bolt(c[0],c[1],c[0]+rnd(80,-80),c[1]+rnd(80,-80),col,.5);}}
     CU.glide([[158,-92,0],330,-.3,-.03,.68,.08],[[210,-100,0],610,.12,.08,.58,0],E.io(seg01(u,.1,.7)));letOut(u);},
   fx(S){if(!S.bt)return;const a=Math.max(0,1-NOW(S.bt)*1.3);if(a<=0)return;const c=CU.chest(D);card('elec',{x:c[0],y:c[1],z:0,s:110,c:col,k:1.2,a:a*a,push:12});card('spark',{x:A.x-300,y:-104,z:0,d:[430,0,0],sy:15*a,c:col,k:1.4,a,e:.4});}},
 ]};};

/* ---------------- RIN — Thousand Petals ----------------
   wind, and petals -> the point of the spear, over and over -> a storm with
   them in the eye of it -> through -> and she has already put it away     */
CUTS.rin=(A,D)=>{const col=A.ch.col,L=o=>Q('lancer',o);
 const lunge=L({fx:[64,-40],y:30,lean:.72,aF:[1.62,0,0],wa:1.62,aB:[1.5,.1]}),lunge0=L({fx:[50,-38],y:24,lean:.5,ch:-.04,aF:[1.3,.6,0],wa:1.62,aB:[1.0,.7]}),lunge2=L({fx:[66,-40],y:32,lean:.78,ch:.05,hd:.06,aF:[1.6,0,0],wa:1.6,aB:[1.5,.1]});
 const ret=a=>Object.assign(L({fx:[30,-32],y:20+4*a,lean:.15,aF:[.75+.2*a,1.35,0],wa:1.6+.16*a,aB:[.35,1.45]}),{tw:.3}),ext=a=>Object.assign(L({fx:[50,-30],y:22+6*a,lean:.48+.1*a,ch:.06,aF:[1.6+.24*a,0,0],wa:1.6+.24*a,aB:[1.35+.2*a,.25]}),{tw:-.35});
 const coilA=L({fx:[30,-50],y:34,lean:.15,aF:[-.1,1.6,0],wa:1.62,aB:[.4,1.4]}),coilB=L({fx:[26,-58],y:50,lean:.04,ch:-.08,hd:.1,aF:[-.55,1.8,0],wa:1.62,aB:[.15,1.55]}),flyL=Q('air',{lean:.8,ch:.05,hd:-.1,aF:[1.62,0,0],wa:1.62,aB:[1.5,.1],lF:[1.3,-.5,0],lB:[-1.0,-.3,0],pt:.8});
 const rise=L({fx:[32,-30],y:16,lean:.12,aF:[1.0,.6,0],wa:1.62,aB:[.8,.8]}),tw1=L({fx:[26,-26],y:8,lean:-.04,hd:-.1,aF:[1.95,.55,0],wa:4.62,aB:[1.2,.8]}),tw2=L({fx:[22,-24],y:6,lean:-.02,aF:[1.75,.5,0],wa:7.62,aB:[1.2,.8]});
 const petal=(x,y,z,vx,vy,vz,l)=>pt({x,y,z,vx,vy,vz,l:l||rnd(1.2,.6),s:rnd(6,3),c:rnd()<.6?'#ff9ad0':col,c2:'#ffe4f2',t:'petal',g:30,dr:.6});
 const storm=(o,r,k)=>{for(let i=0;i<5*k;i++){const a=rnd(TAU),y=-rnd(240,4),q=r*(.7+.5*-y/240)*rnd(1.2,.8);petal(o+Math.cos(a)*q,y,Math.sin(a)*q,-Math.sin(a)*q*7,-rnd(150,20),Math.cos(a)*q*7,rnd(.5,.25));}for(let i=0;i<3;i++)card('spiral',{x:o,y:-10-i*74,z:0,s:r*(1.1+i*.22),face:'g',c:col,k:1.5,a:.75*Math.min(1,k),t:.12,sd:i*.3,an:-gameT*8});};
 return{title:'THOUSAND PETALS',dmg:320,hits:14,shots:[
  {d:1.05,enter(){CU.at(A,-150,0,1);CU.at(D,110,0,-1);A.pose=lunge0;D.pose=D.P.hurtM;POST.letter=1;A.hot=1;},
   upd(u,t){night(.5,'#1a000e');CU.keys(A,t,[[0,lunge0],[.3,lunge0],[.48,lunge,'s'],[1.05,lunge2,'o']]);A.x=-150+34*E.o(seg01(t,.3,.55))+8*u;A.look=[lerp(.3,.75,E.io(u)),0];const h=CU.head(A);CU.glide([[h[0]+10,h[1]+16,0],150,.9,-.1,.55,.08],[[h[0]+8,h[1]+3,0],78,.66,.0,.46,-.04],E.o2(u));
     for(let i=0;i<2;i++)petal(h[0]-160+rnd(40),h[1]+rnd(90,-80),rnd(110,-90),rnd(700,420),rnd(40,-50),rnd(60,-60),.9);},
   fx(S,t){eyeFlare(A,clamp((t-.5)*3,0,1)*.65,34);},ev:[[.05,()=>SFX.wind(1)],[.34,()=>SFX.dash()]]},
  // a thousand of these: in and out faster than the eye, and every one lands
  {d:1.3,enter(S){S.k=-1;CU.at(A,-60,0,1);CU.at(D,72,0,-1);A.ctrail='w';S.dx=72;A.hot=1;},
   upd(u,t,S,dt){night(.55,'#1a000e');const per=.108,i=(t/per)|0,ph=(t-i*per)/per,a=hash(i*3.7)*2-1,b=hash((i+1)*3.7)*2-1;A.pose=clipPose({k:[[0,ret(a)],[.32,ext(a),'s'],[.62,ext(a)],[1,ret(b),'io']]},ph,A);A.ghostT=.03;A.faceSet='shout';
     if(ph>=.32&&i!==S.k){S.k=i;const h=tipOf(A);hitFX(h[0],h[1],-1,col,1,'pierce');petalBurstAt(h[0],h[1],col,7,h[2]);SFX.slash(1.4);D.pose=D.P[HURTS[i%3]];D.shk=.07;S.dx+=5;}
     A.x=lerp(A.x,lerp(-60,-18,u)+Math.sin(ph*PI)*4,Math.min(1,dt*12));D.x=lerp(D.x,S.dx,Math.min(1,dt*16));POST.speed=.3;POST.speedC=col;
     if(u<.5)CU.orb([20,-104,0],lerp(320,280,u*2),lerp(.5,.85,u*2),.04,.58,.05);else{const h=CU.head(D);CU.eye([lerp(150,140,u),-134,lerp(66,52,u)],[lerp(-20,0,u),-100,0],.72,-.07);}},
   fx(S,t){for(let i=0;i<5;i++){const q=(t*8+i*.2)%1,n=((t*8+i*.2)|0)+i*7,h1=hash(n*1.7),h2=hash(n*2.9);card('spark',{x:A.x+60,y:-100+(h1-.5)*110,z:(h2-.5)*80,d:[90*E.o(q)+30,(h1-.5)*40,(h2-.5)*30],sy:3.4,c:i%2?col:'#ffffff',k:2,a:1-q,e:1});}}},
  {d:.62,speed:[[0,.4]],enter(){A.ctrail=null;CU.at(A,-130,0,1);A.pose=coilA;CU.at(D,120,-30,-1);D.pose=D.P.hurtH;A.hot=1;},
   upd(u,t){night(.66,'#1a000e');CU.keys(A,t,[[0,coilA],[.62,coilB,'io']]);A.x=-130-14*E.io(u);D.y=-30-Math.sin(t*7)*5-t*50;D.pose=Object.assign(copyPose(D.P.hurtH),{yw:t*3.2});CU.glide([[0,-112,0],500,-.4,-.08,.62,-.08],[[-20,-108,0],400,-.72,-.06,.62,-.03],E.io(u));},
   fx(S,t,u){storm(D.x,84,.7+u);glowLight(D.x,-90,col,420,2.4,20);},ev:[[.03,()=>SFX.rise(.9)],[.3,()=>SFX.wind(1)]]},
  {d:.3,enter(){A.ctrail='w';A.hot=1;SFX.dash();},
   upd(u,t){night(.7,'#1a000e');CU.keys(A,t,[[0,coilB],[.07,flyL,'o'],[.3,flyL]]);const k=E.i2(u);A.x=lerp(-144,285,k);A.y=-Math.sin(u*PI)*16;A.ghostT=.03;D.pose=Object.assign(copyPose(D.P.hurtH),{yw:2+t*4});CU.eye([A.x-lerp(96,150,k),-140,lerp(70,96,k)],[A.x+90,-94,0],.8,.08);POST.speed=.9;POST.speedC=col;POST.radial=.14;},
   fx(S,t,u){storm(D.x,84,1.4);streaks([A.x,-96,0],[1,0,0],'#ffd0e8',.8,40,{r:120,v:7});}},
  {d:2.0,speed:[[0,.11],[.13,.11],[.34,1,'i'],[2,1]],impCol:col,imp:[[0,.012,'w'],[.012,.024,'a'],[.024,.036,'b']],
   enter(S){A.ctrail=null;CU.at(A,285,0,1);A.pose=lunge;A.hot=1;D.y=-60;D.pose=D.P.hurtH;const c=CU.chest(D);SFX.impact();shake(24);S.sk=0;S.go=0;S.bt=gameT;ring(c[0],c[1],col,14,360,.7,14);fx('spark',{x:c[0],y:c[1],d0:[1100,0,0],mid:1,sy:24,c:col,l:.62,e:1,k:3,push:20});fx('star',{x:c[0],y:c[1],s:[40,210],c:col,l:.3,k:2.6,push:24});flashLight(c[0],c[1],col,800,8,.6,80);
     for(let i=0;i<150;i++){const a=rnd(TAU),b=rnd(1,-1),s=rnd(900,160),q=Math.sqrt(1-b*b);petal(c[0],c[1],0,Math.cos(a)*q*s,Math.sin(a)*q*s-80,b*s,rnd(2.6,1));}},
   upd(u,t,S,dt){night(.55*(1-seg01(t,.8,1.5)),'#1a000e');if(t>.13&&!S.go){S.go=1;launch(D,-260,-700,-90);}if(S.go)flying(D,dt);CU.keys(A,t,[[0,flyL],[.14,lunge2,'o'],[.42,lunge,'o'],[.75,rise,'io'],[1.05,tw1,'io'],[1.3,tw2,'l'],[1.75,'stance','io']]);A.x=285+66*E.o(seg01(t,.1,.45));if(t>.13&&!S.sk){S.sk=1;dust(A.x,10,1,1.2);}if(t>.13&&t<.45&&rnd()<.5)dust(A.x+rnd(20,-20),4,-1,.4);A.ctrail=t>1&&t<1.35?'w':null;A.look=[.6,0];
     CU.glide([[238,-122,0],360,.7,-.05,.66,-.06],[[215,-104,0],580,.1,.07,.58,0],E.io(seg01(u,.14,.85)));letOut(u);}},
 ]};};
