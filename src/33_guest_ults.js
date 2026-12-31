/* =======================================================================
   GUEST ULTIMATES — filmed by the same rules as the rest. The sphere stays
   in the hand that made it until it lands, and nobody shares a spot.
   ======================================================================= */
/* the crew of doubles for one shot: borrowed bodies, given back when they go */
const crew=ch=>({add(x,y,z,face,quiet){const c=spareBody(ch);CU.at(c,x,y,face,z);c.st='cine';c.hide=0;c.dis=0;c.hot=.5;c.tintC=null;c.noShadow=0;c.pose=copyPose(c.P.stance);CINE.extra.push(c);if(!quiet)poof(x,y-90,1.15,z||0);return c;},
  gone(c,s){const i=CINE.extra.indexOf(c);if(i>=0){CINE.extra.splice(i,1);c.busy=0;poof(c.x,c.y-90,s||1,c.z||0);}},
  has:c=>CINE.extra.includes(c),clear(){for(const c of CINE.extra)c.busy=0;CINE.extra.length=0;}});
/* where f must stand for its fight-plane hand to be at (x,y) in pose p */
function reachTo(f,p,x,y){const q=f.pose,fx0=f.x,fy0=f.y;f.pose=p;f.x=0;f.y=0;f.ry=0;const h=CU.hand(f);f.pose=q;f.x=fx0;f.y=fy0;return[x-h[0],y-h[1]];}
/* a thing held in the palm: out along the fingers by its own radius */
function palmOrb(f,s,R,k){const a=CU.hand3(f,s,0),b=CU.hand3(f,s,8),d=vnorm(vsub(b,a));return vadd(b,d,R*(k===undefined?.62:k));}

/* ---------------- GOJO — Hollow Purple / Infinite Void ---------------- */
CUTS.gojo=(A,D)=>A.hp<=A.hpMax*.35?domainCut(A,D):purpleCut(A,D);
const GJ=()=>{const G=o=>Q('gojo',o);return{
  touch:G({fx:[14,-16],y:4,lean:-.02,hd:.05,aB:[1.72,2.36,0],gB:2,aF:[.1,.3,0]}),pull:G({fx:[14,-16],y:4,lean:-.04,hd:-.02,aB:[1.3,2.2,0],gB:2,aF:[.1,.3,0]}),
  low:Object.assign(G({fx:[12,-12],y:2,lean:0,aF:[.12,.25,0],aB:[.12,.25,0],gF:1,gB:1}),{yw:1.42,zF:6,zB:-6}),
  span:Object.assign(G({fx:[14,-14],y:3,lean:-.03,hd:.06,aF:[.12,2.95,0],aB:[.12,2.95,0],gF:1,gB:1}),{yw:1.42,zF:50,zB:-50}),
  join:Object.assign(G({fx:[18,-16],y:8,lean:.08,hd:.16,aF:[.5,.95,0],aB:[.5,.95,0],gF:1,gB:1}),{yw:1.42,zF:-12,zB:12}),
  join2:Object.assign(G({fx:[20,-18],y:12,lean:.12,hd:.2,aF:[.6,.8,0],aB:[.6,.8,0],gF:1,gB:1}),{yw:1.42,zF:-10,zB:10}),
  flick:G({fx:[40,-24],y:14,lean:.25,aF:[1.62,0,0],gF:2}),flick2:G({fx:[44,-26],y:20,lean:.3,ch:.05,aF:[1.66,.02,0],gF:2}),recoil:G({fx:[40,-24],y:12,lean:.02,ch:-.08,aF:[1.9,.25,0],gF:2}),
  sign:G({fx:[14,-16],y:4,lean:-.05,aF:[1.9,2.15,0],gF:2}),sign2:G({fx:[14,-16],y:2,lean:-.08,hd:.08,aF:[1.95,2.1,0],gF:2}),brow:G({fx:[30,-20],y:10,lean:.15,aF:[2.0,.2,0],gF:2}),brow0:G({fx:[28,-20],y:8,lean:.08,aF:[1.7,1.4,0],gF:3}),brow2:G({fx:[32,-20],y:12,lean:.2,aF:[1.95,.05,0],gF:2})};};
function purpleCut(A,D){const PU=GOJO_PURPLE,B=GOJO_BLUE,R=GOJO_RED,P=GJ(),col=A.ch.col;
 return{title:'HOLLOW PURPLE',dmg:330,hits:1,impCol:PU,shots:[
  // the blindfold comes down
  {d:1.35,enter(){CU.at(A,-160,0,1);CU.at(D,160,0,-1);D.hide=1;A.veil=0;A.pose=copyPose(A.P.stance);POST.letter=1;},
   upd(u,t){night(.55,'#02040c');CU.keys(A,t,[[0,'stance'],[.36,P.touch,'io'],[.5,P.touch],[.82,P.pull,'io'],[1.35,P.pull]]);A.veil=E.io(seg01(t,.5,.8));A.look=[lerp(.7,.85,u),0];const h=CU.head(A);CU.glide([[h[0]+3,h[1]+14,0],150,1.0,-.04,.52,.05],[[h[0]+5,h[1]+4,0],92,.82,.0,.46,-.02],E.io(u));},
   fx(S,t){const a=clamp((t-.8)*5,0,1)*clamp((1.35-t)*4,0,1);eyeFlare(A,a*.55,34);},ev:[[.05,()=>SFX.heart()],[.5,()=>SFX.wind&&SFX.wind(.4)],[.82,()=>SFX.flash()]]},
  // the Six Eyes
  {d:.6,enter(){A.pose=copyPose(A.P.stance);},upd(u){night(.6,'#02040c');A.pose=breathe(A,A.P.stance);A.faceSet='open';A.look=[.85,0];A.veil=1;const h=CU.head(A);CU.glide([[h[0]+8,h[1]+4,2],54,.86,.02,.42,.03],[[h[0]+9,h[1]+3,2],42,.86,.0,.42,0],E.o2(u));},ev:[[.02,()=>tn(.8,{w:'sine',f0:880,f1:1760,g:.05,wet:1})]]},
  // blue in one hand, red in the other
  {d:1.5,enter(S){CU.at(A,-160,0,1);A.pose=P.low;A.hot=1;S.ob=0;},
   upd(u,t,S){night(.82,'#03000a');A.veil=1;CU.keys(A,t,[[0,P.low],[.5,P.span,'io'],[1.5,P.span]]);A.look=[1.45,0];S.b=E.o(seg01(t,.42,.8));S.r=E.o(seg01(t,.86,1.2));CU.glide([[-160,-112,0],430,0,-.12,.6,.03],[[-160,-118,0],370,.0,-.08,.6,-.02],E.io(u));
     if(S.b>.2)pull(vadd(palmOrb(A,'F',14),[0,0,0]),.8,B);},
   fx(S){const f=palmOrb(A,'F',14),b=palmOrb(A,'B',16);if(S.b>0)blueFX(f[0],f[1],f[2],13*S.b,1);if(S.r>0){redFX(b[0],b[1],b[2],16*S.r,0,1);if(rnd()<.5)sparks(b[0],b[1],2,R,620,undefined,0,2.4,.25);}},
   ev:[[.42,()=>{SFX.hex();tn(1,{w:'sine',f0:160,f1:60,g:.14,wet:1});}],[.88,()=>{SFX.boom(.5);nz(.5,{f0:300,f1:3000,q:1.5,g:.12});}]]},
  // brought together
  {d:1.35,speed:[[0,1],[.5,1],[.6,.4,'o'],[.8,.4],[.95,1]],impCol:PU,imp:[[.62,.632,'w'],[.632,.645,'b'],[.645,.658,'a']],
   enter(S){A.pose=P.span;A.hot=1;S.n=0;},
   upd(u,t,S){night(.86,'#05000c');A.veil=1;CU.keys(A,t,[[0,P.span],[.62,P.join,'i2'],[1.35,P.join2,'io']]);A.look=[1.45,.02];S.m=E.o(seg01(t,.62,1.2));CU.glide([[-160,-118,0],350,.0,-.08,.6,-.02],[[-160,-120,20],230,.0,-.1,.6,.03],E.io(u));
     if(t>=.62&&!S.n){S.n=1;SFX.impact();SFX.rise(1.1);shake(18);const c=vlerp(CU.hand3(A,'F',8),CU.hand3(A,'B',8),.5);ring(c[0],c[1],PU,10,300,.6,12);ring(c[0],c[1],'#ffffff',8,200,.4,6);sparks(c[0],c[1],50,PU,1100,undefined,0,3,.6);POST.flash=.6;POST.flashC='#f0d8ff';}},
   fx(S,t){const f=palmOrb(A,'F',14),b=palmOrb(A,'B',14),c=vadd(vlerp(CU.hand3(A,'F',8),CU.hand3(A,'B',8),.5),[0,-4,26]),k=E.i2(seg01(t,.1,.62));
     if(!S.n){const p=vlerp(f,c,k*.6),q=vlerp(b,c,k*.6);blueFX(p[0],p[1],p[2],17,1);redFX(q[0],q[1],q[2],16,0,1);if(k>.25)for(let i=0;i<1+k*3;i++)if(rnd()<.6)bolt(p[0],p[1],q[0],q[1]+rnd(20,-20),i%2?PU:'#ffffff',.35+k*.3,p[2],q[2]);}
     else purpleFX(c[0],c[1],c[2]+8,12+20*S.m,1);}},
  // everything loose on the ground wants to go up
  {d:.75,enter(){A.pose=P.join2;A.hot=1;},upd(u,t){night(.9,'#05000c');A.veil=1;A.pose=P.join2;A.look=[1.4,.05];CU.glide([[-160,-118,10],270,.5,-.3,.7,.12],[[-160,-124,10],225,.32,-.26,.7,.06],E.o2(u));shake(2);if(rnd()<.7)debris(-160+rnd(200,-200),-2,1,520,8);POST.radial=.05*u;},
   fx(){const c=vadd(vlerp(CU.hand3(A,'F',8),CU.hand3(A,'B',8),.5),[0,-4,34]);purpleFX(c[0],c[1],c[2],34+Math.sin(gameT*22)*1.5,1);pull(c,.9,PU);},ev:[[.02,()=>SFX.charge(.9)]]},
  // he lets it go
  {d:2.5,speed:[[0,1],[.3,1],[.42,.22,'o'],[.6,.22],[.74,1,'i'],[2.5,1]],impCol:PU,
   enter(S){D.hide=0;CU.at(A,-330,0,1);CU.at(D,150,0,-1);A.pose=P.flick;A.hot=1;D.pose=D.P.hurtM;S.x0=-205;S.sx=-205;S.R=30;S.go=0;S.imp=-9;S.bm=0;S.sp=0;},
   upd(u,t,S,dt){night(.7*(1-seg01(t,1.5,2.2)),'#05000c');A.veil=1;CU.keys(A,t,[[0,P.flick],[.3,P.flick2,'o'],[.45,P.recoil,'o'],[1.3,P.recoil],[2,'stance','io']]);A.look=[.4,0];
     S.R=lerp(30,88,E.o(seg01(t,0,.4)));const tt=Math.max(0,t-.32);S.sx=S.x0+tt*tt*1300+tt*640;if(tt>0&&!S.sp){S.sp=1;SFX.beam();shake(16);ring(S.x0,-108,PU,20,260,.4,10);dust(A.x,14,-1,1.4);}
     if(!S.go&&S.sx+S.R*.6>D.x){S.go=1;S.imp=t;launch(D,330,-900,-120);SFX.impact();shake(28);flashLight(D.x,-100,PU,900,10,.5,90);}
     if(S.go){D.vx*=Math.pow(.6,dt);flying(D,dt,1700);}
     if(tt>0&&S.sx<1300){debris(S.sx-rnd(60),-4,2,900,9);if(rnd()<.8)sparks(S.sx-S.R*.5,-108+rnd(60,-60),4,PU,700,PI,.8,3,.45);if(rnd()<.5)crack(S.sx-rnd(80),.8,'#c060ff',0);shake(5);}
     if(!S.bm&&S.sx>1100){S.bm=1;SFX.boom(1.5);SFX.impact();shake(20);POST.flash=.55;POST.flashC='#e8c8ff';}
     CU.glide([[-180,-120,0],420,-.72,-.02,.68,-.06],[[80,-140,0],840,-.06,.09,.62,0],E.io(seg01(t,.3,1.5)));letOut(u,.86);},
   impDyn:(S,t)=>{const k=t-S.imp;return k<0?null:k<.014?'ai':k<.028?'w':k<.04?'b':null;},
   fx(S,t){const a=1-seg01(t,1.5,2.3);if(S.sx<1500)purpleFX(S.sx,-108,0,S.R,1);const L=Math.min(S.sx,1500)-S.x0;if(L>10&&a>0){card('spark',{x:S.x0,y:-108,z:0,d:[L,0,0],sy:S.R*.8,c:PU,k:1.3,a:a*.8,e:.2});card('spark',{x:S.x0,y:-108,z:2,d:[L,0,0],sy:S.R*.2,c:'#ffe8ff',k:2,a,e:.5});card('beam',{x:S.x0,y:-3,z:0,d:[L,0,0],sy:34,c:'#a030d0',c2:'#ffd0ff',k:1.5,a:a*.8,e:4,t:0,sd:.6});glowLight(S.x0+L*.6,-60,PU,900,4*a,80);}}},
  // and that is that
  {d:.95,enter(){CU.at(A,-160,0,1);A.pose=P.pull;D.hide=1;POST.letter=1;},upd(u,t){CU.keys(A,t,[[0,P.pull],[.28,P.touch,'io'],[.4,P.touch],[.75,'win','io'],[.95,'win']]);A.veil=1-E.io(seg01(t,.1,.34));A.look=[.8,0];const h=CU.head(A);CU.glide([[h[0]+4,h[1]+12,0],150,.8,.0,.52,0],[[h[0]+4,h[1]+22,0],210,.62,.02,.52,0],E.io(u));},ev:[[.12,()=>SFX.ui()]],exit(){A.veil=0;D.hide=0;}},
 ]};}
/* nobody home: standing, arms hanging, head tipped back */
function limp(f){return Object.assign(copyPose(f.P.stance),{lean:-.04,ch:-.03,hd:-.12,y:4,fx:[14,-14],aF:[.06,.18,0],aB:[.02,.2,0],gF:1,gB:1});}
function domainCut(A,D){const P=GJ(),col=A.ch.col,V0={k:'void',floor:1,r:.34,dir:[0,.34,-1]};
 return{pre:'DOMAIN EXPANSION',title:'INFINITE VOID',dmg:360,hits:1,impCol:col,shots:[
  {d:1.25,enter(){CU.at(A,-150,0,1);CU.at(D,150,0,-1);A.pose=P.sign;A.veil=0;POST.letter=1;D.hide=1;A.hot=.6;},
   upd(u,t){night(.55+.4*u,'#01020a');CU.keys(A,t,[[0,'stance'],[.34,P.sign,'o'],[1.25,P.sign2,'io']]);A.veil=E.io(seg01(t,.7,.95));A.look=[.8,0];const h=CU.head(A);CU.glide([[h[0]+10,h[1]+16,0],170,1.0,-.06,.5,.05],[[h[0]+12,h[1]+8,0],108,.82,.0,.46,0],E.io(u));},
   fx(S,t){const h=CU.hand3(A,'F',10);if(t>.36){const k=clamp((t-.36)*3,0,1);card('flare',{x:h[0],y:h[1]-6,z:h[2],s:44*Math.sin(k*PI)+8,c:'#9fd8ff',k:2,a:.8,push:10});glowLight(h[0],h[1],'#9fd8ff',160,1.8,h[2]+20);}eyeFlare(A,clamp((t-.95)*5,0,1)*.5,34);},
   ev:[[.05,()=>tn(1.6,{w:'sine',f0:55,f1:40,g:.3,wet:1})],[.36,()=>{SFX.bell();const h=CU.hand3(A,'F',10);ring(h[0],h[1],'#dff2ff',6,150,.5,3);}]]},
  // the dark comes out of him and takes the stage
  {d:1.2,bg:(S,t)=>t>.72?V0:null,enter(S){D.hide=0;A.pose=P.sign2;D.pose=copyPose(D.P.stance);S.w=0;},
   upd(u,t,S){A.veil=1;A.pose=breathe(A,P.sign2);D.pose=t>.4?D.P.block:breathe(D,D.P.stance);const k=E.i2(seg01(t,.05,.7));if(t<.72)night(k,'#000003');S.k=k;CU.glide([[-60,-120,0],420,.2,.0,.66,0],[[0,-140,0],640,-.1,.02,.7,0],E.io(u));if(t>.72&&!S.w){S.w=1;POST.flash=.35;POST.flashC='#bfe0ff';SFX.choir&&SFX.choir([110,164.8,220,277.2],5,.05);}},
   fx(S,t){const c=CU.chest(A);if(t<.76){const r=60+S.k*1300;card('dome',{x:c[0],y:c[1],z:0,s:r,c:'#7fc0ff',k:1.2,a:.7*(1-S.k*.6)});card('ring',{x:c[0],y:-2,z:0,s:r,face:'g',c:'#bfe6ff',k:2,a:.9,e:.03,t:.3});}},ev:[[.05,()=>SFX.rise(1.1)]]},
  // two small figures on black glass, under a ring as wide as the sky
  {d:1.35,bg:V0,enter(){CU.at(A,-150,0,1);CU.at(D,150,0,-1);A.pose=copyPose(A.P.stance);D.pose=limp(D);},
   upd(u){A.veil=1;A.pose=breathe(A,A.P.stance);D.pose=breathe(D,limp(D));CU.eye([lerp(60,-40,u),lerp(-26,-40,u),lerp(620,780,E.io(u))],[0,lerp(-150,-210,u),0],.72,0);},
   fx(S,t){const h=CU.head(D);for(let i=0;i<26;i++){const an=hash(i*3.1)*TAU,el=hash(i*1.7)*2-1,q=(t*1.3+hash(i*7))%1,L=lerp(700,30,q),d=[Math.cos(an)*Math.sqrt(1-el*el),el*.7,Math.sin(an)*Math.sqrt(1-el*el)];card('spark',{x:h[0]+d[0]*L,y:h[1]+d[1]*L,z:d[2]*L,d:vmul(d,40+L*.08),sy:1.6,c:i%3?'#cfe8ff':'#8fd0ff',k:2,a:q,e:.5});}}},
  // everything there is, all at once, into one head
  {d:1.5,bg:Object.assign({},V0,{dir:[-.5,.2,-1],r:.6,warp:1}),
   enter(){D.pose=limp(D);},upd(u,t){D.pose=limp(D);D.pose.hd+=Math.sin(gameT*31)*.012;D.look=[.8,0];D.faceSet='open';const h=CU.head(D);CU.glide([[h[0]-3,h[1]+12,0],170,-.75,-.04,.52,-.1],[[h[0]-6,h[1]+3,0],62,-.8,.0,.46,.02],E.io(seg01(u,0,.85)));POST.radial=.05+.08*u;POST.ca=.004*u;},
   fx(S,t,u){const h=CU.head(D);for(let i=0;i<70;i++){const an=hash(i*2.3)*TAU,el=hash(i*4.1)*2-1,q=(t*(1.4+hash(i)*1.1)+hash(i*5.5))%1,L=lerp(330,14,q),d=[Math.cos(an)*Math.sqrt(1-el*el),el,Math.sin(an)*Math.sqrt(1-el*el)];card('spark',{x:h[0]+d[0]*L,y:h[1]+d[1]*L,z:d[2]*L,d:vmul(d,26+L*.16),sy:1.1+q,c:i%4?'#dff0ff':'#8fb4ff',k:2.2,a:Math.min(1,q*2)*.9,e:.6});}glowLight(h[0]-20,h[1],'#7fb4ff',220,.8+.4*Math.sin(t*30),50);},
   ev:[[.1,()=>SFX.heart()],[.5,()=>SFX.heart()],[.9,()=>SFX.heart()],[1.25,()=>SFX.heart()]]},
  // he walks up to them. No hurry.
  {d:1.05,bg:V0,enter(){CU.at(A,-250,0,1);CU.at(D,120,0,-1);D.pose=D.P.hurtM;},
   upd(u,t,S,dt){A.veil=1;A.vx=170;A.x+=170*dt;A.pose=gaitPose(A,1,dt);A.look=[.4,0];D.pose=breathe(D,limp(D));D.faceSet='open';CU.eye([lerp(210,190,u),-64,lerp(150,120,u)],[lerp(-150,-40,u),-112,0],.62,-.04);}},
  // two fingers to the forehead
  {d:1.25,bg:V0,speed:[[0,1],[.3,.3,'o'],[.5,.3],[.62,1,'i'],[1.25,1]],impCol:col,
   enter(S){CU.at(D,120,0,-1);CU.at(A,120-88,0,1);D.pose=limp(D);S.imp=-9;S.go=0;A.pose=P.brow0;const h=CU.head(D);S.o=reachTo(A,P.brow,h[0]-15,h[1]+1);S.o2=reachTo(A,P.brow2,h[0]-11,h[1]+1);},
   upd(u,t,S,dt){A.veil=1;A.look=[.5,0];CU.keys(A,t,[[0,P.brow0],[.26,P.brow,'io'],[.33,P.brow2,'s'],[.6,P.brow2],[1.25,'stance','io']]);{const k=seg01(t,.27,.33);A.x=lerp(S.o[0],S.o2[0],k);}
     if(t>.33&&!S.go){S.go=1;S.imp=t;launch(D,1250,-460,-160);SFX.impact();shake(26);const c=CU.head(D);ring(c[0],c[1],'#dff2ff',10,320,.55,10);ring(c[0],c[1],col,10,190,.4,5);fx('star',{x:c[0],y:c[1],s:[30,170],c:'#bfe6ff',l:.3,k:2.4,push:20});sparks(c[0],c[1],40,'#bfe6ff',1200,0,.7,3,.5);}
     if(S.go){D.vx*=Math.pow(.5,dt);flying(D,dt,1200);}CU.glide([[74,-136,0],230,.25,-.02,.6,.04],[[170,-120,0],520,-.15,.04,.64,0],E.io(seg01(t,.34,1)));},
   impDyn:(S,t)=>{const k=t-S.imp;return k<0?null:k<.014?'w':k<.028?'ai':k<.04?'b':null;}},
  // the void cracks like glass and falls away, and the stage was there all along
  {d:1.7,bg:(S,t)=>t<.4?V0:null,
   enter(S){CU.at(A,-60,0,1);CU.at(D,330,0,-1);D.pose=D.P.down;S.gl=null;S.br=0;},
   upd(u,t,S){A.veil=1-E.io(seg01(t,1.0,1.25));CU.keys(A,t,[[0,'stance'],[.8,'stance'],[1.1,'win','io'],[1.7,'win']]);if(t>.4&&!S.br){S.br=1;SFX.crack();SFX.boom(.8);shake(14);POST.flash=.35;POST.flashC='#dff2ff';}CU.glide([[60,-116,0],520,-.12,.03,.62,0],[[100,-112,0],590,.0,.07,.6,0],E.io(u));letOut(u,.84);},
   post(X,u,t,S){const W=V.W,H=V.H;if(!S.gl){const N=15,K=6,ox=W*.46,oy=H*.44,Dm=Math.hypot(W,H),P=[];S.o=[ox,oy];S.gl=[];for(let i=0;i<N;i++){P.push([]);const a0=i/N*TAU+(hash(i*3.1)-.5)*.28;for(let k=0;k<=K;k++){const r=k?Dm*.62*Math.pow(k/K,1.35)*(1+(hash(i*7.3+k)-.5)*.3):0,an=a0+(hash(i*2.9+k*4.1)-.5)*.14;P[i].push([ox+Math.cos(an)*r,oy+Math.sin(an)*r]);}}
       for(let i=0;i<N;i++){const j=(i+1)%N;for(let k=0;k<K;k++){const p=k?[P[i][k],P[i][k+1],P[j][k+1],P[j][k]]:[P[i][0],P[i][1],P[j][1]],cx=p.reduce((a,q)=>a+q[0],0)/p.length,cy=p.reduce((a,q)=>a+q[1],0)/p.length,n=S.gl.length;S.gl.push({p:p.map(q=>[q[0]-cx,q[1]-cy]),cx,cy,v:260+hash(n*3.3)*480,rs:(hash(n*5.1)-.5)*4,sh:hash(n*7.7)});}}}
     X.save();X.lineJoin='round';const br=.4,k=Math.max(0,t-br),cr=Math.hypot(W,H)*.7*E.o(seg01(t,.02,br));if(k<1.1)for(const q of S.gl){const dx=q.cx-S.o[0],dy=q.cy-S.o[1],L=Math.hypot(dx,dy)||1;if(L>cr)continue;const x=q.cx+dx/L*q.v*k,y=q.cy+dy/L*q.v*k+700*k*k,a=Math.max(0,1-k/1.05),sc=1+k*.4,r=q.rs*k;
       X.save();X.translate(x,y);X.rotate(r);X.scale(sc,sc);X.beginPath();q.p.forEach((e,i)=>i?X.lineTo(e[0],e[1]):X.moveTo(e[0],e[1]));X.closePath();if(k>0){X.globalAlpha=a*.92;X.fillStyle=q.sh>.75?'#12224c':q.sh>.4?'#070d24':'#03050f';X.fill();}X.globalAlpha=(k>0?a:1)*.9;X.strokeStyle='#dff0ff';X.lineWidth=k>0?1.6:1.3;X.stroke();X.restore();}X.restore();},exit(){A.veil=0;}},
 ]};}

/* ---------------- GOKU — Kamehameha ---------------- */
CUTS.goku=(A,D)=>{const col=A.ch.col,KI=GOKU_KI,M=o=>Q('mui',o),Ar=o=>Q('air',o),AX=-250,AY=-600;
 const cup=Ar({lean:-.08,hd:.12,aF:[-.6,2.35,0],aB:[-.4,2.45,0],gF:1,gB:1,lF:[.95,-1.7,0],lB:[.25,-1.1,0],pt:.8}),cup2=Ar({lean:-.16,ch:-.08,hd:.2,aF:[-.78,2.3,0],aB:[-.55,2.42,0],gF:1,gB:1,lF:[1.1,-1.95,0],lB:[.35,-1.3,0],pt:.8});
 const push=Ar({lean:.28,hd:.25,aF:[.95,.04,0],aB:[.9,.08,0],gF:1,gB:1,lF:[.5,-1.0,0],lB:[-.25,-.9,0],pt:.8}),push2=Ar({lean:.12,hd:.15,ch:-.06,aF:[1.0,.05,0],aB:[.95,.1,0],gF:1,gB:1,lF:[.3,-.7,0],lB:[-.45,-.7,0],pt:.9});
 const palm=M({fx:[48,-26],y:22,lean:.5,ch:.1,aF:[1.58,.02,0],gF:1,aB:[-.4,1.0,0]}),palm2=M({fx:[50,-26],y:24,lean:.56,ch:.12,hd:.05,aF:[1.56,.02,0],gF:1,aB:[-.5,.95,0]}),palmR=M({fx:[30,-22],y:12,lean:.12,hd:.1,aF:[.8,.7,0],gF:1,aB:[-.1,.6,0]});
 const it=M({fx:[14,-16],y:4,lean:-.04,hd:.08,aF:[2.55,2.5,0],gF:2,aB:[.08,.3,0]});
 const air=[Ar({lean:.5,aF:[1.6,.05,0],gF:0,aB:[-.6,.9,0],lF:[.9,-1.6,0],lB:[.2,-1.0,0]}),Ar({lean:-.3,aF:[.2,1.2,0],aB:[-.4,.8,0],lF:[2.0,-.1,0],lB:[.2,-1.2,0],pt:1}),Ar({lean:.3,aB:[1.55,.05,0],gB:0,aF:[.3,1.8,0],lF:[1.2,-1.8,0],lB:[.1,-.9,0]}),Ar({rot:-.6,lean:-.2,aF:[-.4,.6,0],aB:[-.8,.5,0],lF:[2.7,-.05,0],lB:[.4,-1.3,0],pt:1})];
 const floatA=Ar({lean:-.05,hd:.1,aF:[.1,.3,0],aB:[0,.3,0],gF:2,gB:2,lF:[.2,-.3,0],lB:[-.1,-.35,0],pt:.9}),floatB=Ar({lean:.02,hd:.04,aF:[.2,.2,0],aB:[.1,.25,0],gF:2,gB:2,lF:[.05,-.12,0],lB:[-.05,-.15,0],pt:.6});
 const keysD=['L1','L2','H','L3','L1','FH'].filter(k=>D.M[k]&&!D.M[k].air),PT=[[PI,-20],[.5,-140],[-2.2,-150],[1.2,10],[PI,55]];
 const beamCol=(p,q,w,a)=>{const d=vsub(q,p);card('beam',{x:p[0],y:p[1],z:p[2],d,sy:w*2.3,c:KI,c2:'#ffffff',k:2.4,a,e:9,t:.6,sd:.2});card('beam',{x:p[0],y:p[1],z:p[2]+3,d,sy:w*1.1,c:'#eef6ff',k:2.8,a,e:12,t:.6,sd:.6});for(let i=0;i<3;i++){const u=(gameT*1.6+i/3)%1,m=vlerp(p,q,u);card('ring',{x:m[0],y:m[1],z:m[2],s:w*(1.4+.5*u),face:vnorm([d[0],-d[1],d[2]]),c:KI,k:1.7,a:a*(1-u)*.8,e:.12,t:.2});}};
 return{title:'KAMEHAMEHA',dmg:340,hits:14,impCol:KI,shots:[
  {d:1.1,enter(){CU.at(A,-130,0,1);CU.at(D,130,0,-1);D.hide=1;A.pose=copyPose(A.P.stance);POST.letter=1;},
   upd(u,t){night(.7,'#00030c');A.pose=breathe(A,A.P.stance);A.auraK=E.o(seg01(t,.3,.7))*1.5;A.look=[lerp(.55,.85,E.io(u)),0];A.hot=.3+.5*seg01(t,.4,.7);const h=CU.head(A);CU.glide([[h[0]+2,h[1]+22,0],190,1.0,-.1,.54,.05],[[h[0]+5,h[1]+4,0],86,.82,-.01,.46,-.02],E.io(u));},
   fx(S,t){eyeFlare(A,clamp((t-.55)*5,0,1)*clamp((1.0-t)*6,0,1)*.28,30);},ev:[[.05,()=>SFX.heart()],[.35,()=>{SFX.rise(.5);tn(1.4,{w:'sine',f0:1318,f1:1318,g:.03,wet:1});tn(1.4,{w:'sine',f0:1975,f1:1975,g:.018,wet:1});}]]},
  // they swing, and swing, and he is never there
  {d:1.0,speed:[[0,.72]],enter(S){D.hide=0;CU.at(A,-50,0,1);CU.at(D,72,0,-1);S.k=-1;S.to=null;A.hot=.4;S.dg=0;},
   upd(u,t,S){night(.5,'#00030c');A.auraK=1;const n=4,sl=1/n,i=Math.min(n-1,(t/sl)|0),lt=(t-i*sl)/sl,key=keysD[i%keysD.length],m=D.M[key];if(i!==S.k){S.k=i;S.dg=0;}CU.clip(D,key,Math.min(m.d,lt*m.d*1.05));D.x=72;
     if(!S.dg&&lt>=.3){S.dg=1;const c=CU.chest(A);A.ghosts.push({pose:copyPose(A.pose),x:A.x,y:A.y,face:A.face,t:0,ui:1,l:.5});S.from=copyPose(A.pose);S.to=DG[[0,1,2,0][i]];S.dt=t;uiWhiff(c[0]+10,c[1]-(i%2?20:0),-1);nz(.18,{f0:1400,f1:4200,q:.9,g:.07,a:.02});tn(.35,{w:'sine',f0:2400+i*120,f1:2700+i*120,g:.022,wet:1});}
     if(S.to){const k=E.o(clamp((t-S.dt)/.13,0,1)),bk=S.dg?E.io(clamp((lt-.75)/.25,0,1)):1;A.pose=mixPose(mixPose(S.from,S.to,k),A.P.stance,bk*.5);A.x=-50-14*k*(1-bk);}else A.pose=breathe(A,A.P.stance);
     CU.orb([6,-112,0],lerp(290,255,u),lerp(-.45,.6,E.io(u)),lerp(.04,.1,u),.58,lerp(.05,-.05,u));}},
  // one open palm, into the gap
  {d:.8,speed:[[0,1],[.1,.15,'o'],[.24,.15],[.34,1,'i'],[.8,1]],impCol:KI,
   enter(S){CU.at(A,-50,0,1);CU.at(D,72,0,-1);CU.clip(D,'H',D.M.H.d*.45);S.from=copyPose(A.P.stance);S.hit=0;S.imp=-9;A.hot=.6;},
   upd(u,t,S,dt){night(.55,'#00030c');A.auraK=1;A.pose=t<.1?mixPose(S.from,palm,E.o(t/.1)):clipPose({k:[[.1,palm],[.34,palm2,'o'],[.8,palmR,'io']]},t,A);A.x=lerp(-50,-10,E.o(clamp(t/.1,0,1)))-8*E.io(seg01(t,.34,.8));if(t<.1)A.ghostT=.03;
     if(t>=.1&&!S.hit){S.hit=1;S.imp=t;const c=CU.chest(D);hitFX(c[0],c[1],1,KI,2,'palm');ring(c[0],c[1],'#ffffff',8,210,.4,6);SFX.impact();shake(18);D.vx=760;D.pose=D.P.hurtM;}
     if(S.hit){D.pose=D.P.hurtM;D.x+=D.vx*dt;D.vx*=Math.pow(.02,dt);}CU.glide([[26,-112,0],220,.75,-.06,.6,-.08],[[70,-104,0],340,.25,.02,.6,.02],E.o(seg01(t,.12,.7)));},
   impDyn:(S,t)=>{const k=t-S.imp;return k<0?null:k<.012?'w':k<.024?'a':null;}},
  // everywhere at once
  {d:1.2,enter(S){CU.at(D,150,-60,-1);D.pose=D.P.tumble;S.k=-1;S.st=0;A.hot=.6;},
   upd(u,t,S,dt){night(.5,'#00030c');const n=PT.length,sl=1/n,i=Math.min(n-1,(t/sl)|0);D.y=lerp(-60,-260,E.o(u));D.pose=Object.assign(copyPose(D.P.tumble),{rot:(D.P.tumble.rot||0)-t*1.2});
     if(t<1){if(i!==S.k){if(S.k>=0)A.ghosts.push({pose:copyPose(A.pose),x:A.x,y:A.y,z:A.z,face:A.face,t:0,ui:1,l:.4});S.k=i;S.st=t;resettle(A);const c=CU.chest(D);hitFX(c[0],c[1],Math.cos(PT[i][0])>0?-1:1,KI,i===n-1?2:1,'blunt');SFX.hit(i===n-1?1:.7,'blunt');D.shk=.08;if(i===n-1){ring(c[0],c[1],'#ffffff',10,260,.5,8);shake(16);}}
       const p=PT[S.k],lt=(t-S.st)/sl,ap=air[S.k%4],r=78*(1-.14*E.o(Math.min(1,lt*3)));A.alpha=1;A.x=D.x+Math.cos(p[0])*r;A.z=Math.sin(p[0])*r;A.y=D.y+p[1]+18*lt;A.face=Math.cos(p[0])>0?-1:1;A.pose=Object.assign(copyPose(clipPose({k:[[0,mixPose(ap,A.P.tuck,.55)],[.22,ap,'s'],[1,mixPose(ap,A.P.jump,.4),'o']]},lt,A)),{yw:Math.asin(clamp(-Math.sin(p[0]),-1,1))});}
     else{if(A.alpha>0){itFlash(A.x,A.y);nz(.12,{type:'highpass',f0:4200,g:.14});}A.alpha=0;}
     CU.orb([D.x-8,D.y-98,0],lerp(400,440,u),lerp(-.9,.9,u),lerp(-.16,.06,u),.62,lerp(.1,-.08,u));},exit(){A.alpha=1;}},
  // high above: cupped hands, and the light gathering between them
  {d:1.5,enter(S){CU.at(A,AX,AY,1);A.pose=cup;CU.at(D,140,-300,-1);itFlash(A.x,A.y);tn(.2,{w:'sine',f0:500,f1:1900,g:.06,wet:1});S.R=0;},
   upd(u,t,S){night(.72,'#000510');A.auraK=1.6;A.hot=1;CU.keys(A,t,[[0,cup],[1.5,cup2,'io']]);A.y=AY+Math.sin(t*2.2)*3;A.look=[.45,.05];S.R=lerp(2,19,E.i(seg01(t,.08,1.45)));const h=vlerp(CU.hand3(A,'F',6),CU.hand3(A,'B',6),.5);pull(h,1,KI);D.y=lerp(-300,-330,E.o(u));D.pose=Object.assign(copyPose(D.P.tumble),{rot:-.2-t*.5});
     CU.glide([[A.x+10,A.y-112,0],400,.75,-.12,.62,.1],[[A.x-2,A.y-118,6],215,.35,.0,.6,-.05],E.io(u));POST.radial=.03*u;},
   fx(S,t){const h=vlerp(CU.hand3(A,'F',6),CU.hand3(A,'B',6),.5);kiOrb(h[0],h[1],h[2],S.R,0,1);card('star',{x:h[0],y:h[1],z:h[2],s:S.R*4,c:KI,k:1.4,a:.6,an:gameT*1.2,sd:.4,e:.7});},
   ev:[[.03,()=>SFX.charge(1.5)],[.1,()=>tn(1.3,{w:'sawtooth',f0:70,f1:180,g:.06})],[.8,()=>SFX.rise(.7)]]},
  // and he lets it go
  {d:2.2,speed:[[0,1],[.08,.26,'o'],[.3,.26],[.44,1,'i'],[2.2,1]],impCol:KI,imp:[[.05,.064,'w'],[.064,.078,'b'],[.078,.09,'ai']],
   enter(S){CU.at(A,AX,AY,1);A.pose=push;CU.at(D,130,-250,-1);D.pose=D.P.tumble;S.g=0;S.W=0;SFX.impact();SFX.beam();shake(22);D.shk=.12;const a=CU.hand(A),c=CU.chest(D),d=[c[0]-a[0],c[1]-a[1]],L=Math.hypot(d[0],d[1]);S.d=[d[0]/L,d[1]/L];S.gx=a[0]+S.d[0]*(-a[1]/S.d[1]);},
   upd(u,t,S,dt){night(.62*(1-seg01(t,1.5,2.2)),'#000510');A.auraK=1.6;A.hot=1;CU.keys(A,t,[[0,push],[.1,push2,'o'],[.6,push,'io'],[1.8,push2,'io'],[2.3,floatA,'io']]);A.x=AX-26*E.o(seg01(t,0,.3))+10*E.io(seg01(t,.5,1.9));S.W=lerp(8,30,E.o(seg01(t,0,.2)))*(1-seg01(t,1.7,2.1));
     if(!S.g){D.x+=S.d[0]*1000*dt;D.y+=S.d[1]*1000*dt;D.pose=D.P.tumble;if(D.y>=0){D.y=0;S.g=1;S.bt=gameT;D.pose=D.P.down;S.gx=D.x;SFX.impact();SFX.boom(1.5);shake(32);POST.flash=.5;POST.flashC='#dcecff';quakeFX(D.x,KI,2.4);debris(D.x,-4,50,1500,11);}}
     CU.glide([[A.x+70,A.y-104,0],400,-.9,.2,.72,-.1],[[(AX+S.gx)/2+20,-345,0],1180,.12,.08,.66,0],E.io(seg01(t,.16,1.0)));},
   fx(S){const h=vlerp(CU.hand3(A,'F',10),CU.hand3(A,'B',10),.5),c=S.g?[S.gx,-6,0]:CU.chest(D);if(S.W>.5){beamCol(h,c,S.W,1);kiOrb(h[0],h[1],h[2],S.W*.8,0,1);}if(!S.g){card('glow',{x:c[0],y:c[1],z:8,s:150,c:KI,k:1.2});}
     else{const k=NOW(S.bt),a=Math.max(0,1-k/1.7),r=lerp(60,270,E.o(Math.min(1,k*1.5)));card('dome',{x:S.gx,y:0,z:0,s:r,c:KI,k:1.6,a:a*.9});card('glow',{x:S.gx,y:-40,z:0,s:r*2,c:KI,c2:'#ffffff',k:1.4,a:a*.9});card('pillar',{x:S.gx,y:-240,z:0,sx:r*.45,sy:240,face:'up',c:KI,c2:'#ffffff',k:1.8,a:a*a});glowLight(S.gx,-80,KI,1000,8*a,90);}}},
  {d:1.15,enter(S){const gx=S.gx||120;CU.at(D,gx,0,-1);D.pose=D.P.down;CU.at(A,gx-240,-130,1);A.pose=floatA;A.noShadow=0;S.ld=0;},
   upd(u,t,S){const gx=D.x;A.y=lerp(-130,0,E.io(seg01(u,0,.62)));if(A.y>-1&&!S.ld){S.ld=1;dust(A.x,6,0,.7);}CU.keys(A,u,[[0,floatA],[.5,floatB,'io'],[.7,'win','io'],[1,'win']]);A.auraK=lerp(1.4,.5,u);if(rnd()<.4)smoke(gx+rnd(110,-110),-8,1,{c:'#2a3040',c2:'#8090a8',s:34,r:20,l:1.2,spd:30,a:.5});CU.glide([[gx-190,-160,0],500,.3,-.02,.6,0],[[gx-110,-110,0],560,.0,.07,.58,0],E.io(u));letOut(u,.78);}},
 ]};};

/* ---------------- YUJI — Black Flash ---------------- */
CUTS.yuji=(A,D)=>{const col=A.ch.col,B=o=>Q('brawl',o),Ar=o=>Q('air',o);
 const clench=B({fx:[24,-34],y:22,lean:.2,hd:.1,aF:[.75,2.15,0],aB:[.5,2.3,0]}),clench2=B({fx:[26,-36],y:27,lean:.28,ch:.05,hd:.16,aF:[.7,2.3,0],aB:[.35,2.45,0]});
 const wind=Object.assign(B({fx:[18,-38],y:28,lean:-.2,ch:-.1,hd:.12,aF:[-.7,2.3,0],aB:[1.25,2.4,0]}),{tw:.35}),punch=Object.assign(B({fx:[60,-30],y:26,lean:.62,ch:.14,hd:.1,aF:[1.58,0,0],aB:[.2,2.0,0]}),{tw:-.45}),follow=Object.assign(B({fx:[64,-26],y:30,lean:.74,ch:.18,hd:.22,aF:[1.52,.04,0],aB:[-.3,1.5,0]}),{tw:-.6});
 const tuck=Ar({lean:.25,ch:.15,aF:[.9,2.2,0],aB:[.6,2.2,0],lF:[2.0,-2.4,0],lB:[1.7,-2.3,0]}),cock=Object.assign(Ar({lean:-.3,ch:-.1,hd:-.2,aF:[2.7,1.5,0],aB:[-.6,1.0,0],lF:[1.2,-2.0,0],lB:[.3,-1.2,0]}),{tw:.4}),down=Object.assign(Ar({lean:.55,ch:.1,aF:[.8,.05,0],aB:[-.5,1.0,0],lF:[.9,-1.4,0],lB:[.2,-1.0,0]}),{tw:-.4}),downF=Object.assign(Ar({lean:.7,ch:.15,hd:.2,aF:[.6,.08,0],aB:[-.7,.8,0],lF:[.7,-1.2,0],lB:[-.1,-.9,0]}),{tw:-.5});
 const landP=Ar({lean:.25,ch:.05,hd:.1,aF:[.4,.9,0],aB:[-.4,.7,0],lF:[.5,-.7,0],lB:[.05,-.9,0]}),landC=B({fx:[34,-36],y:48,lean:.5,ch:.1,hd:.1,aF:[.5,1.2,0],aB:[.2,1.4,0]});
 const imp=(S,t)=>{const k=t-S.imp;return k<0?null:k<.016?'ai':k<.03?'a':k<.044?'ai':k<.054?'w':null;};
 const flash=(S,h,seed)=>{S.h=h;S.seed=seed;S.bt=gameT;SFX.impact();SFX.crack();shake(28);tn(.6,{w:'sawtooth',f0:80,f1:30,g:.14});ring(h[0],h[1],col,14,330,.55,14);sparks(h[0],h[1],60,col,1200,undefined,0,3.2,.6);flashLight(h[0],h[1],col,900,10,.6,80);bend(h[0],h[1],150,1,0,.5);};
 const bolts=(S,R,n)=>{if(!S.h)return;const k=NOW(S.bt),a=Math.max(0,1-k/.8);if(a<=0)return;bfBolts3(S.h[0],S.h[1],S.h[2],R*(1+k*.6),S.seed+((k*14)|0),a,n);card('glow',{x:S.h[0],y:S.h[1],z:S.h[2],s:R*1.1,c:col,k:1.2,a:a*.8});};
 const crackle=(s,k)=>{const h=CU.hand3(A,s,4);bfBolts3(h[0],h[1],h[2],30*k,((gameT*16)|0)*3+(s==='F'?1:7),k,5);glowLight(h[0],h[1],col,170,2*k,h[2]+20);};
 return{title:'BLACK FLASH',dmg:330,hits:9,impCol:col,shots:[
  {d:1.0,enter(){CU.at(A,-170,0,1);CU.at(D,60,0,-1);D.hide=1;A.pose=clench;POST.letter=1;},
   upd(u,t){night(.68,'#0c0004');CU.keys(A,t,[[0,'stance'],[.22,clench,'o'],[1,clench2,'io']]);A.look=[.7,0];const h=CU.hand3(A,'F',0),e=CU.head(A);CU.glide([[h[0]-4,h[1]+2,h[2]*.5],110,1.05,-.1,.54,.1],[[(h[0]+e[0])/2,(h[1]+e[1])/2,0],122,.7,.0,.5,-.04],E.io(u));},
   fx(S,t){const k=seg01(t,.25,.8);if(k>0){crackle('F',k);crackle('B',k*.8);}},ev:[[.08,()=>SFX.heart()],[.3,()=>{nz(.6,{type:'highpass',f0:3000,g:.08});tn(.8,{w:'sawtooth',f0:60,f1:90,g:.05});}],[.6,()=>SFX.heart()]]},
  // in: jab, cross
  {d:.85,enter(S){D.hide=0;CU.at(A,-210,0,1);CU.at(D,60,0,-1);D.pose=copyPose(D.P.stance);S.k=0;S.dx=60;A.hot=.6;},
   upd(u,t,S,dt){night(.5,'#0c0004');if(t<.22){CU.run(A,760,dt);A.ghostT=.03;}else if(t<.42)CU.clip(A,'L1',clamp((t-.22)/.2,0,1)*A.M.L1.d);else if(t<.68)CU.clip(A,'L2',clamp((t-.42)/.26,0,1)*A.M.L2.d);else A.pose=mixPose(clipPose(A.M.L2,A.M.L2.d,A),A.P.stance,E.o(seg01(t,.68,.85)));
     if(t>=.22&&t<.68)A.x=lerp(A.x,-28,Math.min(1,dt*10));for(const[at,k,p,q]of[[.29,1,'hurtM',14],[.52,2,'hurtH',18]])if(t>=at&&S.k<k){S.k=k;const c=CU.chest(D);hitFX(c[0],c[1],1,col,1,'blunt');SFX.hit(.7,'blunt');D.pose=D.P[p];D.shk=.12;S.dx+=q;shake(6);}
     D.x=lerp(D.x,S.dx,Math.min(1,dt*14));if(!S.k)D.pose=breathe(D,D.P.stance);CU.glide([[lerp(-120,0,u),-108,0],300,-.95,.02,.66,.06],[[30,-108,0],240,-.1,-.05,.6,-.05],E.io(u));}},
  // and then time slows down around one fist
  {d:1.45,speed:[[0,.8],[.3,.6],[.42,.16,'o'],[.58,.17],[.7,1,'i'],[1.45,1]],impCol:col,
   enter(S){CU.at(A,-34,0,1);CU.at(D,94,0,-1);D.pose=D.P.hurtM;S.imp=-9;S.hit=0;S.h=null;A.hot=1;},
   upd(u,t,S,dt){night(.74*(1-seg01(t,1,1.4)),'#0c0004');CU.keys(A,t,[[0,'stance'],[.28,wind,'io'],[.34,wind],[.46,punch,'i2'],[.9,follow,'o'],[1.45,'stance','io']]);A.x=-34+(t<.3?-10*E.io(t/.3):-10+32*E.i2(seg01(t,.3,.46)))-12*E.io(seg01(t,.9,1.45));A.look=[.45,0];
     if(t>=.46&&!S.hit){S.hit=1;S.imp=t;const h=CU.hand3(A,'F',8);flash(S,h,37);launch(D,1050,-330,-160);}if(S.hit){D.vx*=Math.pow(.18,dt);flying(D,dt,1700);}
     if(t<.46)CU.glide([[-14,-112,0],240,.95,-.06,.6,.08],[[10,-112,0],180,.72,-.04,.6,.0],E.io(seg01(t,0,.46)));else CU.glide([[34,-108,0],210,.3,-.08,.66,-.1],[[110,-100,0],520,-.12,.05,.62,0],E.o(seg01(t,.5,1.3)));},
   impDyn:imp,fx(S,t){if(!S.hit)crackle('F',clamp(t*4,0,1)*1.3);bolts(S,230,11);}},
  // after them
  {d:1.0,enter(S){CU.at(D,310,-30,-1);D.pose=D.P.tumble;CU.at(A,20,0,1);S.k=0;S.h=null;S.av=null;A.hot=.6;},
   upd(u,t,S,dt){night(.55,'#0c0004');if(t<.3){CU.run(A,820,dt);A.ghostT=.03;}else{const kt=(t-.3)/.48*.46+.06,fd=A.M.FS.d;if(kt<fd)CU.clip(A,'FS',kt);else CU.keys(A,kt-fd,[[0,clipPose(A.M.FS,fd,A)],[.3,'stance','io']]);if(!S.k)A.x=lerp(A.x,D.x-88,Math.min(1,dt*9));else{S.av=S.av==null?220:S.av*Math.pow(.02,dt);A.x+=S.av*dt;}}
     if(t>.46&&!S.k){S.k=1;const c=CU.chest(D);hitFX(c[0],c[1],1,col,2,'blunt');SFX.hit(1,'blunt');shake(12);D.vx=70;D.vy=-1300;D.shk=.1;}if(S.k){D.vy+=1500*dt;D.y+=D.vy*dt;D.x+=D.vx*dt;}else D.y=-30-Math.sin(t*8)*6;D.pose=Object.assign(copyPose(D.P.tumble),{rot:(D.P.tumble.rot||0)-(S.k?(t-.46)*5:0)});
     if(t<.32)CU.eye([A.x-120,-128,96],[A.x+170,-96,0],.76,-.06);else CU.glide([[262,-104,0],360,.55,-.2,.7,.1],[[285,-215,0],520,.2,-.24,.72,.0],E.io(seg01(t,.32,1)));}},
  // the second one comes from above
  {d:1.45,speed:[[0,1],[.36,.5,'o'],[.46,.18],[.6,.18],[.72,1,'i'],[1.45,1]],impCol:col,
   enter(S){CU.at(D,300,-310,-1);D.pose=D.P.tumble;CU.at(A,190,-120,1);S.imp=-9;S.hit=0;S.h=null;S.gnd=0;A.vy=0;A.hot=1;},
   upd(u,t,S,dt){night(.74*(1-seg01(t,1.1,1.45)),'#0c0004');if(!S.hit){D.y=-310-Math.sin(t*4)*10;D.pose=D.P.down;const c=CU.chest(D),o=reachTo(A,down,c[0]-6,c[1]-13),k=E.o(clamp(t/.3,0,1)),q=E.i2(clamp((t-.4)/.1,0,1));A.x=lerp(lerp(170,o[0]-16,k),o[0],q);A.y=lerp(lerp(-120,o[1]-34,k),o[1],q);if(t<.3)A.ghostT=.03;}CU.keys(A,t,[[0,tuck],[.3,cock,'io'],[.38,cock],[.5,down,'i2'],[.85,downF,'o'],[1.45,landP,'io']]);
     if(t>=.5&&!S.hit){S.hit=1;S.imp=t;const h=CU.hand3(A,'F',8);flash(S,h,71);D.vy=1900;D.vx=50;}if(S.hit&&!S.gnd){D.y+=D.vy*dt;D.x+=D.vx*dt;if(D.y>=0){D.y=0;S.gnd=1;D.pose=D.P.down;quakeFX(D.x,col,1.7);SFX.boom(1.2);shake(24);debris(D.x,-4,26,1000,9);}}if(S.hit){A.vy+=1500*dt;A.y=Math.min(-60,A.y+A.vy*dt);}
     if(!S.hit)CU.glide([[262,-350,0],470,.5,-.22,.68,.1],[[266,-396,0],330,.4,-.08,.66,-.02],E.io(seg01(t,0,.48)));else CU.glide([[285,-390,0],400,-.35,.06,.7,-.1],[[290,-170,0],600,-.1,.06,.66,0],E.io(seg01(t,.56,1.1)));},
   impDyn:imp,fx(S,t){if(!S.hit)crackle('F',clamp(t*3,0,1)*1.4);bolts(S,290,13);}},
  {d:1.2,enter(S){CU.at(D,340,0,-1);D.pose=D.P.down;CU.at(A,150,-90,1);S.ld=0;S.h=null;},
   upd(u,t,S){night(.3*(1-u),'#0c0004');A.y=Math.min(0,lerp(-90,0,E.i(seg01(t,0,.16))));if(A.y>=0&&!S.ld){S.ld=1;dust(A.x,10,0,1.1);SFX.land(.8);shake(6);}CU.keys(A,t,[[0,downF],[.16,landC,'i'],[.42,landC,'l'],[.85,'win','io'],[1.2,'win']]);CU.glide([[176,-92,0],360,.5,-.1,.62,.04],[[235,-104,0],520,.05,.06,.58,0],E.io(u));letOut(u,.8);}},
 ]};};

/* ---------------- NARUTO — Rasengan ---------------- */
CUTS.naruto=(A,D)=>{const col=A.ch.col,RS=NARUTO_RS,N=o=>Q('ninja',o),Ar=o=>Q('air',o),cr=crew(A.ch);
 const seal=N({fx:[16,-16],y:10,lean:.05,hd:.12,aF:[.62,1.5,0],aB:[.62,1.5,0],gF:2,gB:2}),seal2=N({fx:[18,-18],y:15,lean:.1,hd:.2,aF:[.7,1.45,0],aB:[.7,1.45,0],gF:2,gB:2}),landC=N({fx:[40,-36],y:56,lean:.45,ch:.1,hd:-.1,aF:[.6,1.0,0],gF:1,aB:[-.2,.6,0]}),slide=N({fx:[44,-34],y:58,lean:.35,ch:.1,aF:[.3,1.2,0],aB:[-.4,.8,0]}),kickUp=N({fx:[10,-20],y:16,lean:-.5,ch:-.2,aF:[-.4,.7,0],aB:[-.8,.6,0],kF:[2.8,-.05,0],pt:1});
 const airIn=Ar({lean:.1,ch:.05,lF:[1.0,-1.4,0],lB:[.2,-.9,0],aF:[.5,1.2,0],aB:[-.2,.8,0]}),airCock=Ar({lean:-.25,ch:-.1,lF:[.6,-2.3,0],lB:[.3,-1.4,0],aF:[.9,1.7,0],aB:[-.5,.9,0]}),airKick=Ar({lean:-.6,ch:-.2,hd:-.3,lF:[2.75,-.05,0],lB:[-.2,-1.3,0],aF:[-.4,.7,0],aB:[-.9,.6,0],pt:1}),airKickF=Ar({lean:-.9,ch:-.3,hd:-.45,lF:[3.1,-.1,0],lB:[-.5,-1.0,0],aF:[-.9,.5,0],aB:[-1.3,.4,0],pt:1});
 const hold=Ar({lean:.1,aF:[1.25,.35,0],gF:1,aB:[-.2,.9,0],lF:[.9,-1.6,0],lB:[.2,-1.0,0]}),hold2=Ar({lean:.2,ch:.05,hd:.1,aF:[1.35,.25,0],gF:1,aB:[-.35,.9,0],lF:[1.1,-1.8,0],lB:[.3,-1.2,0]}),cockBack=Object.assign(Ar({lean:-.25,ch:-.15,hd:-.1,aF:[2.5,.35,0],gF:1,aB:[1.0,1.3,0],lF:[1.3,-2.0,0],lB:[.4,-1.4,0]}),{tw:.35});
 const shape=Ar({lean:.1,hd:.1,aF:[1.45,.9,0],gF:1,aB:[1.35,1.0,0],gB:1,lF:[.9,-1.6,0],lB:[.2,-1.0,0]}),dive2=Ar({rot:.7,lean:.3,hd:.3,aF:[1.1,.05,0],gF:1,aB:[-.5,.8,0],lF:[.5,-1.2,0],lB:[-.2,-.8,0]}),dive=Ar({rot:1.1,lean:.2,hd:.2,aF:[1.5,.05,0],gF:1,aB:[-.6,.7,0],lF:[.4,-1.0,0],lB:[-.3,-.6,0]});
 const tuckR=r=>Object.assign(copyPose(A.P.tuck),{rot:r}),grin=N({fx:[14,-14],y:4,lean:-.05,hd:-.12,aF:[2.6,2.4,0],aB:[.6,1.9,0]});
 return{title:'RASENGAN',dmg:340,hits:12,impCol:RS,shots:[
  {d:.95,enter(S){CU.at(A,-200,0,1);CU.at(D,90,0,-1);D.hide=1;A.pose=seal;POST.letter=1;S.pf=0;},
   upd(u,t,S){night(.6,'#020410');CU.keys(A,t,[[0,'stance'],[.2,seal,'s'],[.95,seal2,'io']]);A.look=[.75,0];const h=CU.head(A);CU.glide([[h[0]+8,h[1]+22,0],200,.95,-.06,.54,.07],[[h[0]+10,h[1]+16,0],140,.7,.0,.5,-.03],E.io(u));if(t>.66&&!S.pf){S.pf=1;poof(-200,-40,.8,10);poof(-150,-30,.7,-20);}},
   fx(S,t){const h=CU.hand3(A,'F',8);if(t>.2)card('flare',{x:h[0],y:h[1]-6,z:h[2],s:26+8*Math.sin(t*30),c:col,k:1.6,a:.8,push:10});},ev:[[.18,()=>tn(.3,{w:'triangle',f0:600,f1:900,g:.04})]]},
  // one after another, and every one of them is him
  {d:1.15,enter(S){cr.clear();D.hide=0;CU.at(A,-250,0,1);CU.at(D,60,0,-1);D.pose=copyPose(D.P.stance);S.cl=[];S.sp=[[.02,-90,150],[.14,215,120],[.26,-120,-150],[.38,240,-120]];poof(A.x,-60,.8,-20);},
   upd(u,t,S,dt){night(.4,'#020410');S.sp.forEach(([ts,x,z],i)=>{if(t>=ts&&!S.cl[i]){const c=cr.add(x,-80,z,x<60?1:-1);c.pop=ts;c.yaw=Math.asin(clamp(-z/Math.hypot(x-60,z),-1,1));S.cl[i]=c;}});
     for(const c of[A,...S.cl]){const lt=c===A?t+.4:t-c.pop;c.y=c===A?0:-Math.max(0,80*(1-(lt/.16)**2));if(c!==A&&c.y>-2&&!c.cl){c.cl=1;dust(c.x,8,c.face,.6);SFX.land(.4);}if(t<.86)CU.keys(c,lt,[[0,'jump'],[.16,landC,'i'],[.3,landC],[.6,'stance','io']]);else CU.keys(c,t-.86,[[0,'stance'],[.12,landC,'io'],[.29,'dashF','o']]);if(c.yaw)c.pose=Object.assign(copyPose(c.pose),{yw:c.yaw});}
     D.face=t<.18?-1:t<.4?1:t<.62?-1:1;CU.keys(D,t,[[0,'stance'],[.15,'block','o'],[1.15,'block']]);CU.glide([[60,-90,0],470,-.35,.16,.66,.03],[[50,-84,0],400,.4,.28,.66,-.03],E.io(u));},exit(S){S.cl.forEach(c=>c.cl=0);}},
  // up they go
  {d:1.35,enter(S){cr.clear();CU.at(D,80,0,-1);D.pose=D.P.block;S.k=0;S.kt=[.22,.48,.74,1.0];S.cl=[cr.add(-230,0,0,1,1)];CU.at(A,-380,0,1);A.vy=0;S.j=0;A.alpha=0;},
   upd(u,t,S,dt){night(.45,'#020410');const c0=S.cl[0];if(cr.has(c0)){if(t<.12){CU.run(c0,800,dt);c0.ghostT=.03;}else{c0.x=lerp(c0.x,D.x-74,Math.min(1,dt*14));CU.keys(c0,t,[[.12,slide],[.17,slide],[.23,kickUp,'s'],[.4,kickUp,'o']]);}if(t>.44)cr.gone(c0);}
     for(let i=1;i<4;i++){const ts=S.kt[i]-.17,th=[0,.5,2.5,-.5][i],cx=Math.cos(th),cz=Math.sin(th);if(t>=ts&&!S.cl[i])S.cl[i]=cr.add(D.x+cx*120,D.y+100,cz*120,cx>0?-1:1);const c=S.cl[i];if(!c||!cr.has(c))continue;const lt=t-ts,r=lt<.17?70:56;c.x=lerp(c.x,D.x+cx*r,Math.min(1,dt*12));c.z=lerp(c.z,cz*r,Math.min(1,dt*12));c.y=lerp(c.y,D.y+(lt<.17?80:40),Math.min(1,dt*12));c.ghostT=.03;CU.keys(c,lt,[[0,airIn],[.14,airCock,'o'],[.19,airKick,'s'],[.36,airKickF,'o']]);c.pose=Object.assign(copyPose(c.pose),{yw:Math.asin(clamp(-cz,-1,1))});if(lt>.36)cr.gone(c);}
     if(S.k<4&&t>=S.kt[S.k]){const i=S.k++,c=S.cl[i]||c0,h=CU.chest(D);hitFX(h[0],h[1]+16,c.face,col,i===3?2:1,'blunt');SFX.hit(i===3?1:.7,'blunt');shake(i===3?12:7);D.vy=i===3?-1150:-920;D.vx=0;D.shk=.1;S.sp=(S.sp||0)+1;}
     if(S.k){D.vy+=1700*dt;D.y+=D.vy*dt;D.pose=Object.assign(copyPose(D.P.tumble),{rot:-t*3});}CU.orb([D.x-10,Math.min(-92,D.y-70),0],lerp(360,400,u),lerp(-.7,.7,E.io(u)),lerp(.02,-.26,u),.68,lerp(-.06,.08,u));},exit(){A.alpha=1;}},
  // above them, a sphere, and four hands to shape it
  {d:1.35,enter(S){cr.clear();CU.at(D,150,-380,-1);D.pose=D.P.tumble;CU.at(A,-30,-540,1);A.pose=hold;S.R=0;const h=reachTo(A,hold,0,0);S.c=cr.add(70,-540,0,-1);S.c.pose=shape;S.off=reachTo(S.c,shape,0,0);},
   upd(u,t,S,dt){night(.7,'#020410');A.hot=1;A.y=lerp(-540,-590,E.o(clamp(t,0,1)));CU.keys(A,t,[[0,hold],[.85,hold2,'io'],[1.0,hold2],[1.3,cockBack,'io']]);A.look=[.55,0];S.R=lerp(3,19,E.o(seg01(t,.05,.95)));const b=palmOrb(A,'F',S.R),c=S.c;S.b=b;
     if(cr.has(c)){const p=copyPose(shape),w=t*17;p.aF=p.aF.slice();p.aB=p.aB.slice();p.aF[0]+=Math.sin(w)*.24;p.aF[1]+=Math.cos(w)*.32;p.aB[0]+=Math.sin(w+2)*.24;p.aB[1]+=Math.cos(w+2)*.32;p.zF=Math.sin(w)*10;p.zB=-Math.sin(w)*10;c.pose=p;c.x=lerp(c.x,b[0]+S.off[0]+S.R*.8+4,Math.min(1,dt*14));c.y=lerp(c.y,b[1]+S.off[1],Math.min(1,dt*14));if(t>1.0)cr.gone(c,.9);}
     D.y=lerp(-380,-420,E.o(u));D.pose=Object.assign(copyPose(D.P.tumble),{rot:-.3-t*.8});pull(b,.8,RS);{const hd=CU.head(A),m=vlerp(b,hd,.4);CU.glide([[m[0]+14,m[1]+4,0],270,.5,-.1,.6,.07],[[m[0]+4,m[1]+4,0],200,.2,-.02,.58,-.05],E.io(u));};},
   fx(S){const b=palmOrb(A,'F',S.R);rasenganFX(b[0],b[1],b[2],S.R,1);},ev:[[.05,()=>SFX.charge(1.2)],[.35,()=>tn(1,{w:'sine',f0:300,f1:900,g:.06,wet:1})]]},
  // down, with it in his hand the whole way
  {d:1.9,speed:[[0,1],[.36,.25,'o'],[.4,.14],[.54,.14],[.68,1,'i'],[1.9,1]],impCol:RS,
   enter(S){cr.clear();CU.at(D,110,-420,-1);D.pose=D.P.down;CU.at(A,-140,-760,1);A.pose=cockBack;S.hit=0;S.g=0;S.imp=-9;S.R=21;S.ld=0;A.hot=1;},
   upd(u,t,S,dt){night(.66*(1-seg01(t,1.2,1.7)),'#020410');const w=gameT;
     if(!S.g){const p=copyPose(clipPose({k:[[0,cockBack],[.16,dive2,'o'],[.4,dive,'i'],[1,dive]]},t,A));if(S.hit){p.lF=p.lF.slice();p.lB=p.lB.slice();p.lF[0]+=Math.sin(w*19)*.18;p.lB[0]+=Math.sin(w*19+2.2)*.2;p.hd+=Math.sin(w*31)*.04;}
       const c=CU.chest(D),o=reachTo(A,p,c[0]-4,c[1]-14-S.R*1.5);if(!S.hit){const k=E.i2(clamp(t/.4,0,1));A.x=lerp(-140,o[0],k);A.y=lerp(-760,o[1],k);A.ghostT=.03;}else{A.x=o[0];A.y=o[1];}A.pose=p;}
     if(!S.hit){const p=copyPose(D.P.down);p.aF=p.aF.slice();p.aB=p.aB.slice();p.aF[0]+=Math.sin(w*6)*.35;p.aB[0]+=Math.sin(w*5+1)*.3;D.pose=p;D.y=-420-Math.sin(clamp(t/.4,0,1)*PI*.5)*24;}
     if(t>=.4&&!S.hit){S.hit=1;S.imp=t;D.pose=D.P.down;SFX.impact();shake(20);D.vy=200;D.shk=.12;const c=CU.chest(D);ring(c[0],c[1],RS,14,300,.5,12);sparks(c[0],c[1],40,RS,1000,undefined,0,3,.5);}
     if(S.hit&&!S.g){D.vy+=2600*dt;D.y=Math.min(0,D.y+D.vy*dt);if(rnd()<.9){const b=palmOrb(A,'F',S.R);sparks(b[0],b[1]+10,3,RS,900,-PI/2,1.2,2.6,.35);}
       if(D.y>=0){S.g=1;S.bt=gameT;S.gx=D.x;S.ft=t;S.f0=[A.x,A.y];D.pose=D.P.down;SFX.impact();SFX.boom(1.4);shake(32);quakeFX(D.x,RS,2.2);debris(D.x,-4,44,1300,10);flashLight(D.x,-60,RS,1000,10,.6,80);}}
     if(S.g){const lt=t-S.ft,fl=.48;if(lt<fl){CU.arc(A,S.f0,[S.gx-230,0],150,E.o(lt/fl));A.ghostT=.03;}else{if(!S.ld){S.ld=1;dust(A.x,10,-1,1.2);SFX.land(.9);A.vx=-240;}A.y=0;A.vx*=Math.pow(.02,dt);A.x+=A.vx*dt;}CU.keys(A,lt,[[0,dive],[.1,tuckR(-1.3),'o'],[.24,tuckR(-3.5)],[.38,tuckR(-5.3)],[fl,landC,'o'],[fl+.5,landC]]);}
     if(!S.g)CU.orb([lerp(A.x,D.x,.5),lerp(A.y-90,D.y-40,lerp(.2,.45,seg01(t,.1,.4))),0],lerp(460,390,E.io(seg01(t,.1,.4))),lerp(-.9,-.35,E.io(seg01(t,0,.6))),lerp(.3,.0,seg01(t,0,.5)),.68,lerp(-.12,.06,seg01(t,0,.6)));else{const k=E.o(clamp((t-S.ft)*1.8,0,1));CU.glide([[S.gx-20,-70,0],320,-.35,.0,.7,.06],[[S.gx-90,-100,0],560,.05,.08,.62,0],k);}},
   impDyn:(S,t)=>{const k=t-S.imp;return k<0?null:k<.014?'w':k<.028?'ai':k<.04?'b':null;},
   fx(S){if(!S.g){const b=palmOrb(A,'F',S.R);rasenganFX(b[0],b[1],b[2],S.R*(1+(S.hit?.1*Math.sin(gameT*40):0)),1);}else{const k=NOW(S.bt),a=Math.max(0,1-k/1.2),r=lerp(60,330,E.o(Math.min(1,k*1.8)));card('spiral',{x:S.gx,y:-3,z:0,s:r,face:'g',c:RS,k:2.2,a,t:.2,an:-gameT*7});card('spiral',{x:S.gx,y:-40,z:0,s:r*.7,face:'g',c:'#ffffff',k:1.6,a:a*.7,t:.2,an:-gameT*10});card('dome',{x:S.gx,y:0,z:0,s:r*.8,c:RS,k:1.3,a:a*.8});glowLight(S.gx,-60,RS,900,7*a,80);}}},
  // and a grin
  {d:1.2,enter(S){const gx=S.gx||110;CU.at(D,gx,0,-1);D.pose=D.P.down;CU.at(A,gx-250,0,1);A.pose=landC;A.noShadow=0;},
   upd(u,t){CU.keys(A,t,[[0,landC],[.18,landC],[.45,'stance','io'],[.72,grin,'io'],[1.2,grin]]);if(t>.72){A.pose=copyPose(A.pose);A.pose.aF=A.pose.aF.slice();A.pose.aF[1]+=Math.sin(t*16)*.14;}A.look=[.8,0];if(t>.7)A.faceSet='smile';if(rnd()<.3)smoke(D.x+rnd(100,-100),-6,1,{c:'#20242c',c2:'#8088a0',s:30,r:20,l:1,spd:24,a:.5});CU.glide([[A.x+20,-92,0],250,.7,-.08,.58,.04],[[A.x+130,-104,0],520,.05,.06,.58,0],E.io(u));letOut(u,.8);}},
 ]};};
