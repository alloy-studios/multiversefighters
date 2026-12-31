/* =======================================================================
   NEW YEAR — two limited fighters of our own, for the 3D update.
   SALVO, who makes fireworks, and KNELL, who rings the old year out.
   Everything about them but their bodies (16_fighters.js) is in here.
   ======================================================================= */
ROSTER.push({id:'salvo',name:'SALVO',title:'The Last Firework-Maker',col:'#d4ff3c',
  h:.98,w:.94,fem:1,goggles:1,eyes:'slit',wep:'none',stance:'fuse',move:'run',stage:'blossom',
  hp:1000,spd:1.12,pow:1,
  bio:'Every festival closed down. She kept making them anyway.'},
 {id:'knell',name:'KNELL',title:'Ringer of the Last Hour',col:'#8f86ff',
  h:1.07,w:1.08,brim:1,coat:1,eyes:'calm',wep:'bell',stance:'toller',move:'stalk',stage:'monastery',
  hp:1180,spd:1,pow:1.06,
  bio:'The tower fell down. The hour still has to be struck.'});
/* from: the first day. to: the day after the last. Keep alloy/validator.js in step */
SPECIAL.salvo={kind:'limited',from:'2026-12-31',to:'2027-02-15',keep:1};
SPECIAL.knell={kind:'limited',from:'2026-12-31',to:'2027-02-15',keep:1};
SNAMES.salvo=['SKYROCKET','LIT FUSE','CATHERINE WHEEL'];ULT_NAMES.salvo='GRAND FINALE';
SNAMES.knell=['TOLL','LOW SWING','HUSH'];ULT_NAMES.knell='TWELVE STROKES';
Object.assign(PREF,{salvo:140,knell:150});Object.assign(ZONER,{salvo:.55,knell:.35});
const FW=['#ff5a4e','#3fe0cc','#ffd24a','#a08cff','#ff8ad0','#d4ff3c'];

/* ---------------- stances ---------------- */
SD.fuse={fx:[24,-26],y:16,lean:.2,ch:.06,hd:.05,aF:[.95,1.55,0],aB:[.35,1.75,0]};STANCE.fuse=SP(SD.fuse);
SD.toller={fx:[26,-28],y:11,lean:.1,ch:.03,hd:.06,aF:[.62,.55,0],aB:[.5,1.1,0],wa:.86};STANCE.toller=SP(SD.toller);
BLK.fuse={aF:[1.35,2.3,0],aB:[1.05,2.45,0]};BLK.toller={aF:[1.25,1.2,0],aB:[.95,1.5,0],wa:3.0};
WIN.salvo=SP({fx:[12,-14],y:3,lean:-.1,hd:-.22,aF:[2.9,.25,0],aB:[.7,2.0,0]});
WIN.knell=SP({fx:[14,-16],y:3,lean:.02,hd:.1,aF:[.5,1.3,0],aB:[.2,.9,0],wa:3.3});
Object.assign(TALKP,{salvo:SP({fx:[13,-14],y:3,lean:-.04,hd:-.05,aF:[.35,1.5,0],aB:[-.1,.5,0]}),knell:SP({fx:[13,-15],y:3,lean:.02,hd:.04,aF:[.4,1.0,0],aB:[.1,.7,0],wa:3.25})});
Object.assign(LPOSE,{salvo:'stand',knell:'stand'});

/* ---------------- light and sound ---------------- */
/* one shell going off: stars thrown out hard, slowing, trailing light, then falling and winking out */
function shellBurst(x,y,R,cols,o){o=o||{};const z=o.z||0,n=Math.round((o.n||46)*(QUAL.lvl>=3?.6:1)),c0=cols[0],c1=cols[1]||c0,L=clamp(.75+R*.0022,.8,1.7),w=clamp(R*.017,1.6,7),S=[];
  for(let i=0;i<n;i++){const u=1-2*(i+.5)/n,a=i*2.39996+rnd(.3),q=Math.sqrt(1-u*u),v=R*(i%3?1:.58)*rnd(1.06,.9);S.push([Math.cos(a)*q*v,-u*v,Math.sin(a)*q*v,i%3?c0:c1,rnd(1,.72),rnd(TAU)]);}
  const at=(q,t)=>{const k=1-Math.exp(-3.6*t),g=R*.34*t*t;return[x+q[0]*k,y+q[1]*k+g,z+q[2]*k];};
  effs.push({kind:'_draw',t:0,l:L,draw(e,p){for(const q of S){const life=p/q[4];if(life>=1)continue;const b=at(q,e.t),f=at(q,Math.max(0,e.t-.13-e.t*.1)),d=[b[0]-f[0],b[1]-f[1],b[2]-f[2]],k=life<.6?1:(1-life)/.4*(.55+.45*Math.sin(e.t*46+q[5]));if(b[1]>-2)continue;card('spark',{x:f[0],y:f[1],z:f[2],d,sy:w,c:q[3],k:2.8,a:k,e:.35});card('glow',{x:b[0],y:b[1],z:b[2],s:w*1.5,c:q[3],k:2.6,a:k});}}});
  fx('glow',{x,y,z,s:[R*.25,R*.8],c:c0,l:.3,k:1.3,push:10});fx('star',{x,y,z,s:[R*.16,R*.6],c:'#ffffff',l:.12,an:rnd(TAU),k:2.2,push:20});if(o.ring)ring(x,y,c0,R*.12,R*.95,.36,R*.05,0,z);
  flashLight(x,y,c0,R*3.2,Math.min(9,2.5+R*.02),.4,z+60);if(!o.quiet){SFX.boom(clamp(R/260,.35,1.2));nz(.5,{type:'highpass',f0:3600,g:.09,at:.12,wet:1});}}
function rocketTrail(x,y,z,dx,dy,c,k){card('spark',{x,y,z,d:[-dx*120*k,-dy*120*k,0],sy:13*k,c,k:2.6,e:.2});card('flame',{x:x-dx*12*k,y:y-dy*12*k,z,sx:7*k,sy:18*k,an:Math.atan2(-dy,dx)+PI/2,c:'#ffb040',c2:'#fff4c0',k:2.4});glowLight(x,y,c,230*k,1.8,z+40);if(rnd()<.8)pt({x:x-dx*20*k,y:y-dy*20*k,z,vx:-dx*rnd(260,80)+rnd(50,-50),vy:-dy*rnd(260,80)+rnd(50,-50),l:rnd(.5,.2),s:rnd(3,1.4),c:rnd()<.6?c:'#ffd890',t:'ember',g:260});if(rnd()<.3)smoke(x-dx*30*k,y-dy*30*k,1,{c:'#8a86a0',c2:'#e4e0f0',s:12*k,r:4,l:.6,spd:20,a:.4,z});}
PROPB.rocket=(B,mt)=>{B.put(GEO.tube([[-14,0,0,4.6],[10,0,0,4.6]],10),null,p=>vc((Math.floor((p[0]+20)/5)&1)?'#f4ead2':'#ff5a4e'),mt(.2));B.put(GEO.lathe([[5.6,0],[.1,12]],10),M4.trs(10,0,0,0,0,-PI/2),vc('#d4ff3c',.2),mt(.3));B.put(GEO.tube([[-52,-4.4,0,.9],[8,-4.4,0,.9]],5),null,vc('#a87c50'),mt(.1));};
PROPB.shell=(B,mt)=>{B.put(GEO.sphere(15,14),null,p=>vc(Math.abs(p[1])<3?'#ff5a4e':Math.abs(p[0])<2.2?'#d4ff3c':'#f4ead2'),mt(.25));B.put(GEO.tube([[0,14,0,1],[3,22,0,.8],[1,28,1,.6]],5),null,vc('#a87c50'),mt(.1));};
PROPB.greatbell=(B,mt)=>{const b=[[0,248],[20,248],[26,236],[62,228],[92,206],[104,168],[112,112],[126,60],[156,18],[164,2],[154,-4],[142,8],[112,58],[98,110],[88,190],[0,206]];B.put(GEO.lathe(b.slice().reverse(),44),null,p=>{const r=Math.hypot(p[0],p[2]);return vc(r>150?'#e6b95e':r>108?'#b07c38':'#9a6a30');},mt(.95));for(const[y,r]of[[24,156],[66,126],[176,105]])B.put(GEO.lathe([[r-6,-4],[r+4,-2.4],[r+4,2.4],[r-6,4]],44),M4.trs(0,y,0),vc('#f0ca78'),mt(1));B.put(GEO.sphere(26,14),M4.trs(0,18,0),vc('#8f86ff',.5),mt(.8));B.put(GEO.tube([[0,30,0,7],[0,200,0,7]],8),null,vc('#6a4a24'),mt(.7));};
/* the note itself: a struck partial series, low and long */
function toll(p){p=p||1;for(const[m,g]of[[1,.2],[2,.1],[2.4,.085],[3,.05],[4.5,.03]])tn(2.6*Math.min(1.3,p),{w:'sine',f0:98*m,f1:97*m,g:g*p,wet:1});nz(.05,{type:'highpass',f0:3000,g:.16*p});}
function tollRing(x,y,z,s,a,face){card('ring',{x,y,z,s,face,c:'#8f86ff',c2:'#ffffff',k:2,a,e:.1});card('ring',{x,y,z,s:s*.8,face,c:'#e0b25c',k:1.5,a:a*.7,e:.06});}

/* ---------------- specials ---------------- */
function projRocket(f){const K=trailSeg(f),c=FW[f.rkt=((f.rkt||0)+1)%FW.length];SFX.dash();nz(.5,{f0:900,f1:3800,q:2,g:.12});
  const p=spawnProj(f,{kind:'rocket',v:640,r:20,life:1.15,h:{dmg:70,hs:.48,bs:.32,kb:270,stop:.08,cls:'S',chip:1,fx:'blunt'},
    upd(p,dt){p.vx+=p.dir*760*dt;p.vy=Math.sin(p.t*11)*46-24;},
    fx(p){const l=Math.hypot(p.vx,p.vy)||1,a=Math.atan2(-p.vy,p.vx);prop('rocket',M4.mul(M4.trs(p.x,-p.y,0,0,0,a),M4.trs(0,0,0,p.t*9,0,0,p.sc,p.sc,p.sc)));rocketTrail(p.x-p.dir*14*p.sc,p.y,0,p.vx/l,p.vy/l,c,p.sc);},
    die(p){shellBurst(p.x,p.y,120*p.sc,[c,'#ffffff'],{n:26,ring:1});}});p.x=K[1][0]+16*f.face;p.y=K[1][1];}
/* a cracker left on them: it spits for a moment, then it goes. Being hit again does not put it out; a new round does */
function lightFuse(f,o){const T=.8,c='#ffd24a',ex=f.exOn,on=()=>FTR.includes(f)&&FTR.includes(o)&&!CINE&&GAME.fighting&&o.st!=='ko';o.fuseN=(o.fuseN||0)+1;const id=o.fuseN;tn(T,{w:'square',f0:1200,f1:2600,g:.014});nz(T,{type:'highpass',f0:4200,g:.06});
  effs.push({kind:'_draw',t:0,l:T,draw(e,p){if(!on()||o.fuseN!==id)return;const h=CU.chest(o),x=h[0]-o.face*-9,y=h[1]+8;card('flare',{x,y,z:18,s:24+p*30+Math.sin(p*90)*8,c,k:2.2,push:16});glowLight(x,y,c,200,1+p*2,50);if(rnd()<.7)pt({x,y,z:16,vx:rnd(200,-200),vy:-rnd(240,20),l:.25,s:rnd(2.6,1.2),c,t:'spark',g:700});}});
  later(T,()=>{if(!on()||o.fuseN!==id)return;const h=CU.chest(o);shellBurst(h[0],h[1],ex?190:140,[FW[id%FW.length],c],{n:ex?44:32,ring:1});shake(9);applyHit(f,o,{dmg:ex?88:66,hs:.6,bs:.3,kb:240,lift:520,kd:1,stop:.1,cls:'S',chip:1,fx:'blunt',lvl:'mid'},[h[0],h[1]],{x:o.x-f.face*30,vx:0,noclash:1});});}
function projToll(f){const col=f.ch.col,K=trailSeg(f);toll(.8);
  const p=spawnProj(f,{kind:'toll',v:330,r:30,life:1.9,noclash:1,h:{dmg:66,hs:.52,bs:.34,kb:300,stop:.09,cls:'S',chip:1,fx:'palm'},seg:p=>[[p.x,p.y-70*p.sc,p.x,p.y+70*p.sc,20*p.sc]],
    fx(p,dt){const a=Math.min(1,p.t*6)*Math.min(1,p.life*3);for(let i=0;i<4;i++){const q=(p.t*1.6+i/4)%1;tollRing(p.x-p.dir*(i*15+q*10),p.y,0,(50+q*34+Math.sin(p.t*22+i)*3)*p.sc,a*(1-i*.2),[1,0,.22]);}card('glow',{x:p.x,y:p.y,sx:50*p.sc,sy:110*p.sc,c:col,k:.5,a});bend(p.x,p.y,120*p.sc,.5*a,0,.4);glowLight(p.x,p.y,col,360,2.2*a,60);if(rnd()<dt*30)dust(p.x,1,p.dir,.7);},
    die(p){ring(p.x,p.y,col,40,150,.35,5);}});p.x=K[1][0]+10*f.face;p.y=f.y+f.ry-94;}
/* HUSH: whatever touches the bell stops in the note */
function hush(g,a,at,proj){const col=g.ch.col;toll(1.1);ring(at[0],at[1],col,10,210,.5,9);ring(at[0],at[1],'#e0b25c',6,130,.4,6);effs.push({kind:'_bend',t:0,l:.5,x:at[0],y:at[1],s:[30,230],amt:1.1});flashLight(at[0],at[1],col,460,4,.4);fxText('HUSH',g);
  if(proj){proj.life=0;proj.spent=1;return;}
  a.st='frozen';a.t=0;a.stun=.62;a.frozen=1;a.vx=0;a.vy=0;a.mv=null;a.hot=0;hitstop=Math.max(hitstop,.1);g.face=a.x>g.x?1:-1;doMove(g,'CT');}

/* ---------------- SALVO: moves ---------------- */
{const s='fuse',G=o=>Q(s,o),A=o=>Q('air',o),C=o=>CR(s,o),fizz=f=>{const t=tipOf(f);sparks(t[0],t[1],8,FW[rint(FW.length)],420,f.face>0?0:PI,.9,2.6,.3);};
 MOVES.salvo={
 L1:{cls:'L',d:.21,k:[[0,'stance'],[.04,G({lean:.12,aF:[.7,2.0,0],aB:[.5,1.8,0]}),'o'],[.08,G({fx:[34,-26],y:18,lean:.36,aF:[1.55,.02,0],aB:[.3,1.9,0]}),'s'],[.21,'stance','io']],
   rm:[[0,0],[.08,12,0,'s'],[.21,14]],hits:[H_(.04,.1,{seg:'aF',dmg:30,hs:.26,kb:110,fx:'blunt'})],can:[.06,.19]},
 L2:{cls:'L',d:.27,k:[[0,G({fx:[34,-26],lean:.36,aF:[1.55,.02,0]})],[.05,G({lean:.1,aF:[.5,1.9,0],aB:[-.4,1.9,0]}),'o'],[.1,Object.assign(G({fx:[42,-24],y:22,lean:.4,ch:.12,aF:[.3,1.9,0],aB:[1.7,.35,0]}),{tw:-.35}),'s'],[.27,'stance','io']],
   rm:[[0,0],[.1,14,0,'s'],[.27,16]],hits:[H_(.06,.13,{seg:'aB',dmg:36,hs:.3,kb:150,fx:'blunt'})],can:[.09,.25]},
 L3:{cls:'L',d:.46,k:[[0,'stance'],[.11,G({fx:[16,-10],y:14,lean:-.2,aF:[1.0,1.7,0],aB:[.5,1.6,0],kF:[1.5,-2.2,0]}),'o'],[.17,G({fx:[16,-6],y:12,lean:-.4,ch:-.12,aF:[.2,1.0,0],aB:[-.7,.7,0],kF:[1.72,-.02,0],pt:.4}),'s'],[.29,G({fx:[16,-6],y:14,lean:-.36,ch:-.1,aF:[.2,1.1,0],aB:[-.7,.7,0],kF:[1.62,-.14,0],pt:.4}),'o'],[.46,'stance','io']],
   rm:[[0,0],[.17,22,0,'s'],[.46,26]],hits:[H_(.12,.2,{seg:'lF',r:13,dmg:54,kb:300,hs:.42,fx:'blunt'})],can:[.15,.4],on:[[.14,fizz]]},
 // a backhand with the striker plate: it lights on the way round
 H:{cls:'H',d:.56,k:[[0,'stance'],[.14,Object.assign(G({fx:[20,-34],y:24,lean:-.14,aF:[-.5,1.7,0],aB:[1.1,1.7,0]}),{tw:.4}),'o'],[.2,Object.assign(G({fx:[54,-32],y:28,lean:.56,ch:.12,aF:[1.62,0,0],aB:[-.5,1.3,0]}),{tw:-.45}),'s'],[.36,Object.assign(G({fx:[54,-32],y:29,lean:.54,ch:.1,aF:[1.8,.15,0],aB:[-.6,1.2,0]}),{tw:-.55}),'o'],[.56,'stance','io']],
   rm:[[0,0],[.14,-6],[.2,40,0,'s'],[.56,44]],hits:[H_(.15,.23,{seg:'aF',r:17,dmg:88,kb:330,hs:.5,fx:'blunt'})],hot:[.1,.36],can:[.22,.46],
   on:[[.2,f=>{const t=tipOf(f);shellBurst(t[0],t[1],54,[FW[rint(FW.length)],'#ffffff'],{n:16});}]]},
 FH:{cls:'H',d:.62,k:[[0,'stance'],[.2,G({fx:[16,-14],y:2,lean:-.25,ch:-.1,aF:[3.0,.5,0],aB:[2.8,.5,0]}),'o'],[.3,G({fx:[46,-24],y:30,lean:.62,ch:.15,aF:[1.05,.1,0],aB:[1.0,.15,0]}),'i2'],[.42,G({fx:[46,-24],y:32,lean:.62,aF:[.95,.2,0],aB:[.9,.2,0]}),'o'],[.62,'stance','io']],
   rm:[[0,0],[.2,8],[.3,34,0,'i2'],[.62,36]],hits:[H_(.23,.33,{seg:'aF',r:18,dmg:72,lvl:'ovh',kb:200,hs:.46,fx:'blunt'})],hot:[.16,.36],can:[.33,.5]},
 cL:{cls:'L',d:.23,crouch:1,k:[[0,'crouch'],[.05,C({kF:[.9,-2.0,0]}),'o'],[.09,C({fx:[20,-24],lean:.12,kF:[1.32,-.05,0],pt:.4}),'s'],[.23,'crouch','io']],
   rm:[[0,0],[.09,8,0,'s'],[.23,8]],hits:[H_(.05,.11,{seg:'lF',r:12,dmg:25,lvl:'low',hs:.22,kb:90,fx:'blunt'})],can:[.07,.21]},
 // ground flower: she drops one and kicks it along the floor
 cH:{cls:'H',d:.52,crouch:1,k:[[0,'crouch'],[.1,C({y:48,lean:.42,aF:[.5,.9,0],aB:[-.3,.9,0],kF:[.5,-1.9,0]}),'o'],[.17,G({fx:[20,-28],y:60,lean:.42,aF:[.3,.4,0],aB:[-.4,.5,0],kF:[1.55,-.02,0],pt:.5}),'s'],[.32,G({fx:[20,-28],y:60,lean:.42,aF:[.3,.4,0],aB:[-.4,.5,0],kF:[1.46,-.08,0],pt:.5}),'o'],[.52,'crouch','io']],
   rm:[[0,0],[.17,12,0,'s'],[.52,12]],hits:[H_(.11,.25,{seg:'lF',r:14,dmg:64,lvl:'low',kd:1,kb:170,hs:.6,fx:'blunt'})],can:[.25,.42],on:[[.15,f=>{const x=f.x+70*f.face;fx('spiral',{x,y:-3,s:[16,86],c:FW[rint(FW.length)],l:.4,face:'g',k:2.4});sparks(x,-6,14,'#ffd24a',520,-PI/2,1.2,2.8,.4);}]]},
 jL:{cls:'L',air:1,d:.3,k:[[0,'jump'],[.05,A({lF:[1.7,-2.4,0],lB:[.1,-1.0,0],aF:[.6,1.8,0],aB:[-.5,.9,0]}),'o'],[.1,A({lean:.1,lF:[1.5,-.3,0],lB:[.1,-1.4,0],aF:[.6,1.8,0],aB:[-.5,.9,0]}),'s'],[.3,A({lF:[1.4,-.6,0],lB:[.1,-1.2,0]}),'o']],
   hits:[H_(.05,.16,{seg:'lF',r:14,dmg:36,lvl:'ovh',hs:.34,fx:'blunt'})],can:[.08,.3]},
 jH:{cls:'H',air:1,d:.48,k:[[0,'jump'],[.12,A({lean:-.2,aF:[2.9,.6,0],aB:[2.6,.7,0],lF:[1.0,-2.0,0],lB:[.3,-1.6,0]}),'o'],[.18,A({lean:.5,ch:.1,aF:[.95,.05,0],aB:[.8,.15,0],lF:[.5,-1.6,0],lB:[-.2,-1.4,0]}),'s'],[.48,A({lean:.45,aF:[.85,.1,0],aB:[.7,.2,0],lF:[.5,-1.5,0],lB:[-.2,-1.3,0]}),'o']],
   hits:[H_(.12,.26,{seg:'aF',r:18,dmg:62,lvl:'ovh',hs:.46,spike:1,fx:'blunt'})],hot:[.05,.3],can:[.18,.48],on:[[.17,fizz]]},
 // SKYROCKET — flat along the ground, faster the longer it burns
 S:{cls:'S',d:.6,k:[[0,'stance'],[.12,G({fx:[22,-30],y:20,lean:.02,aF:[.5,2.1,0],aB:[.7,1.9,0]}),'o'],[.2,G({fx:[40,-30],y:22,lean:.3,aF:[1.55,.05,0],gF:1,aB:[-.5,.9,0]}),'s'],[.4,G({fx:[38,-30],y:20,lean:.16,ch:-.05,aF:[1.75,.15,0],gF:1,aB:[-.4,1.0,0]}),'o'],[.6,'stance','io']],
   rm:[[0,0],[.2,8,0,'s'],[.4,-6,0,'o'],[.6,-6]],hot:[.05,.3],on:[[.2,f=>projRocket(f)]]},
 // LIT FUSE — in close, pat them on the chest, step away
 FS:{cls:'S',d:.6,k:[[0,'stance'],[.1,G({fx:[24,-40],y:28,lean:.34,aF:[.2,1.9,0],aB:[.7,1.8,0]}),'o'],[.24,G({fx:[56,-36],y:26,lean:.5,ch:.1,aF:[1.5,.05,0],gF:1,aB:[-.6,1.0,0]}),'s'],[.4,G({fx:[34,-34],y:16,lean:-.1,aF:[1.1,1.2,0],aB:[-.2,1.2,0]}),'o'],[.6,'stance','io']],
   rm:[[0,0],[.1,20],[.24,190,0,'s'],[.4,150,0,'o'],[.6,146]],after:[.1,.24],hot:[.08,.3],hits:[H_(.15,.27,{seg:'aF',r:20,dmg:26,kb:70,hs:.5,fx:'palm'})],
   on:[[.28,f=>{if(f.landed===1)lightFuse(f,opp(f));}]]},
 // CATHERINE WHEEL — straight up, turning, shedding fire
 BS:{cls:'S',d:.7,k:[[0,'stance'],[.07,G({y:38,lean:.36,aF:[-.4,1.2,0],aB:[.5,1.4,0]}),'o'],[.16,Object.assign(A({lean:-.2,rot:-.5,aF:[2.4,.3,0],aB:[-1.2,.4,0],lF:[2.0,-.05,0],lB:[-.3,-.9,0],pt:1}),{}),'s'],[.3,A({lean:-.2,rot:-3.4,aF:[2.4,.3,0],aB:[-1.2,.4,0],lF:[2.0,-.05,0],lB:[-.3,-.9,0],pt:1}),'l'],[.44,A({lean:0,rot:-TAU,aF:[1.2,.9,0],aB:[-.6,.9,0]}),'o'],[.7,A({rot:-TAU,aF:[.8,.9,0],aB:[-.4,.9,0]}),'io']],
   rm:[[0,0,0],[.07,0,0],[.3,40,-150,'o'],[.44,48,-160,'o'],[.68,54,0,'i'],[.7,54,0]],inv:[0,.18],hot:[.07,.44],
   hits:[H_(.09,.2,{seg:'lF',r:22,dmg:52,lift:820,kd:'launch',hs:.7,kb:90,fx:'blunt'}),H_(.22,.38,{seg:'lF',r:24,dmg:52,lift:640,kd:'launch',hs:.7,kb:130,fx:'blunt'})],
   on:[[.08,f=>{SFX.charge(.4);effs.push({kind:'_draw',t:0,l:.38,draw(e,p){if(f.st!=='move'||f.mk!=='BS')return;const x=f.x,y=f.y+f.ry-90;card('spiral',{x,y,z:0,s:128,face:'xy',an:-gameT*22*f.face,c:'#ffd24a',c2:'#ffffff',k:2.2,a:1-p*.7,t:.2});glowLight(x,y,'#ffd24a',420,3*(1-p),60);for(let i=0;i<2;i++){const a=rnd(TAU);pt({x:x+Math.cos(a)*92,y:y+Math.sin(a)*92,vx:-Math.sin(a)*620*-f.face,vy:Math.cos(a)*620*-f.face,l:rnd(.4,.2),s:rnd(3.4,1.6),c:FW[rint(FW.length)],t:'spark',g:500});}}});}]]},
 U:{cls:'U',d:.58,k:[[0,'stance'],[.12,G({fx:[22,-38],y:30,lean:.3,aF:[-.4,1.8,0],aB:[.8,1.8,0]}),'o'],[.22,G({fx:[58,-36],y:28,lean:.56,ch:.12,aF:[1.52,0,0],gF:1,aB:[-.5,1.0,0]}),'s'],[.58,'stance','io']],
   rm:[[0,0],[.12,0],[.22,200,0,'s'],[.58,204]],after:[.1,.24],inv:[.06,.22],hits:[H_(.13,.26,{seg:'aF',r:26,dmg:40,cine:1,hs:1,kb:0})]},
 };}

/* ---------------- KNELL: moves. The bell swings him as much as he swings it ---------------- */
{const s='toller',G=o=>Q(s,o),A=o=>Q('air',o),C=o=>CR(s,o),ding=k=>f=>{const t=trailSeg(f)[1];ring(t[0],t[1],f.ch.col,8,90*k,.3,4);tn(.7,{w:'sine',f0:392*rnd(1.03,.98),g:.045*k,wet:1});tn(.6,{w:'sine',f0:940,g:.02*k,wet:1});};
 MOVES.knell={
 // the butt of the pole
 L1:{cls:'L',d:.3,k:[[0,'stance'],[.07,G({lean:.0,aF:[.2,1.4,0],wa:-1.7,aB:[.7,1.3,0]}),'o'],[.13,G({fx:[36,-26],y:15,lean:.3,aF:[1.1,.4,0],wa:-1.55,aB:[1.2,.5,0]}),'s'],[.3,'stance','io']],
   rm:[[0,0],[.13,16,0,'s'],[.3,18]],hits:[H_(.08,.15,{seg:'aF',r:22,dmg:42,kb:150,hs:.28,fx:'blunt'})],can:[.11,.28]},
 L2:{cls:'L',d:.34,k:[[0,G({fx:[36,-26],y:15,lean:.3,aF:[1.1,.4,0],wa:-1.55})],[.09,G({lean:.05,aF:[-.2,1.0,0],wa:.1,aB:[.5,1.2,0]}),'o'],[.17,G({fx:[42,-26],y:18,lean:.32,aF:[1.4,.15,0],wa:1.6,aB:[.8,.8,0]}),'s'],[.27,G({fx:[42,-26],y:18,lean:.26,aF:[1.7,.25,0],wa:1.95,aB:[.9,.8,0]}),'o'],[.34,'stance','io']],
   rm:[[0,0],[.17,16,0,'s'],[.34,18]],hits:[H_(.11,.21,{dmg:50,kb:190,hs:.32,fx:'blunt'})],can:[.17,.36],on:[[.15,ding(.8)]]},
 L3:{cls:'L',d:.5,k:[[0,'stance'],[.13,G({y:28,lean:.4,aF:[.1,.3,0],wa:.35,aB:[.4,.5,0]}),'o'],[.21,G({fx:[34,-22],y:6,lean:-.08,ch:-.1,aF:[2.5,.2,0],wa:2.9,aB:[2.1,.5,0]}),'s'],[.36,G({fx:[34,-22],y:8,lean:-.14,aF:[2.8,.3,0],wa:3.5,aB:[2.4,.5,0]}),'o'],[.5,'stance','io']],
   rm:[[0,0],[.21,16,0,'s'],[.5,18]],hits:[H_(.14,.24,{dmg:58,lift:700,kd:'launch',hs:.68,kb:120,fx:'blunt'})],can:[.21,.46],on:[[.18,ding(1)]]},
 H:{cls:'H',d:.6,k:[[0,'stance'],[.22,Object.assign(G({fx:[30,-30],y:10,lean:-.1,aF:[-.7,.9,0],wa:-1.7,aB:[.3,1.4,0]}),{tw:.35}),'o'],[.3,Object.assign(G({fx:[56,-34],y:26,lean:.5,ch:.1,aF:[1.5,.05,0],wa:1.55,aB:[1.1,.5,0]}),{tw:-.35}),'s'],[.47,Object.assign(G({fx:[56,-34],y:26,lean:.42,aF:[2.0,.2,0],wa:2.3,aB:[1.5,.6,0]}),{tw:-.5}),'o'],[.6,'stance','io']],
   rm:[[0,0],[.22,-10],[.3,36,0,'s'],[.6,42]],hits:[H_(.24,.35,{dmg:96,kb:380,hs:.54,stop:.12,fx:'blunt'})],hot:[.1,.5],can:[.34,.54],on:[[.29,f=>{ding(1.4)(f);toll(.35);}]]},
 FH:{cls:'H',d:.7,k:[[0,'stance'],[.3,G({fx:[24,-24],y:4,lean:-.2,ch:-.1,hd:-.15,aF:[3.0,.4,0],wa:3.8,aB:[2.7,.6,0]}),'o'],[.39,G({fx:[54,-34],y:40,lean:.72,ch:.14,hd:.25,aF:[1.05,.1,0],wa:.72,aB:[.95,.3,0]}),'i2'],[.55,G({fx:[54,-34],y:42,lean:.74,ch:.14,hd:.25,aF:[1,.1,0],wa:.66,aB:[.9,.3,0]}),'o'],[.7,'stance','io']],
   rm:[[0,0],[.3,6],[.39,40,0,'i2'],[.7,44]],hits:[H_(.32,.42,{dmg:84,lvl:'ovh',kb:210,hs:.5,fx:'blunt'})],hot:[.2,.56],can:[.43,.62],on:[[.39,f=>{const t=trailSeg(f)[1];quakeFX(t[0],f.ch.col,.7);toll(.4);}]]},
 cL:{cls:'L',d:.3,crouch:1,k:[[0,'crouch'],[.06,C({kF:[.4,-1.6,0]}),'o'],[.11,C({fx:[20,-24],y:36,lean:.1,kF:[1.05,-.05,0],pt:.3}),'s'],[.3,'crouch','io']],
   rm:[[0,0],[.11,8,0,'s'],[.3,8]],hits:[H_(.07,.13,{seg:'lF',r:12,dmg:32,lvl:'low',hs:.25,kb:110,fx:'blunt'})],can:[.1,.28]},
 cH:{cls:'H',d:.54,crouch:1,k:[[0,'crouch'],[.15,C({y:44,lean:.16,aF:[-.7,.6,0],wa:-1.0,aB:[.3,1.1,0]}),'o'],[.24,C({fx:[52,-30],y:48,lean:.55,aF:[1.2,.05,0],wa:1.2,aB:[.8,.6,0]}),'s'],[.38,C({fx:[52,-30],y:48,lean:.5,aF:[1.6,.2,0],wa:1.6,aB:[1.1,.6,0]}),'o'],[.54,'crouch','io']],
   rm:[[0,0],[.15,-4],[.24,22,0,'s'],[.54,24]],hits:[H_(.17,.29,{dmg:76,lvl:'low',kd:1,kb:180,hs:.6,fx:'blunt'})],can:[.29,.5],on:[[.22,f=>{ding(1)(f);dust(f.x+60*f.face,8,f.face,1);}]]},
 jL:{cls:'L',air:1,d:.32,k:[[0,'jump'],[.05,A({lF:[1.7,-2.2,0],lB:[.1,-1.2,0],aF:[.6,1.6,0],wa:-.9}),'o'],[.1,A({lean:-.06,lF:[1.12,-.08,0],lB:[.1,-1.5,0],aF:[.6,1.6,0],wa:-.9,pt:.3}),'s'],[.32,A({lF:[1.0,-.4,0],lB:[.1,-1.3,0],aF:[.6,1.6,0],wa:-.9}),'o']],
   hits:[H_(.05,.18,{seg:'lF',r:18,dmg:38,lvl:'ovh',hs:.34,fx:'blunt'})],can:[.1,.32]},
 jH:{cls:'H',air:1,d:.56,k:[[0,'jump'],[.14,A({lean:-.15,aF:[-.4,.8,0],wa:-1.2,aB:[.4,1.2,0]}),'o'],[.21,A({lean:.45,aF:[1.2,.1,0],wa:1.0,aB:[.9,.5,0]}),'s'],[.56,A({lean:.4,aF:[1.5,.2,0],wa:1.5,aB:[1.1,.5,0]}),'o']],
   hits:[H_(.15,.27,{dmg:72,lvl:'ovh',hs:.5,spike:1,fx:'blunt'})],hot:[.05,.4],can:[.21,.56],on:[[.19,ding(1)]]},
 // TOLL — one stroke, and the note walks across the floor
 S:{cls:'S',d:.66,k:[[0,'stance'],[.2,G({fx:[24,-28],y:6,lean:-.12,aF:[1.9,1.0,0],wa:2.7,aB:[1.5,1.1,0]}),'o'],[.29,G({fx:[42,-30],y:20,lean:.3,aF:[1.35,.1,0],wa:1.5,aB:[1.0,.6,0]}),'s'],[.52,G({fx:[42,-30],y:20,lean:.26,aF:[1.4,.12,0],wa:1.62,aB:[1.0,.6,0]}),'o'],[.66,'stance','io']],
   rm:[[0,0],[.2,-6],[.29,14,0,'s'],[.66,14]],hot:[.1,.5],on:[[.29,f=>projToll(f)]]},
 // LOW SWING — he leans, and the bell takes him with it
 FS:{cls:'S',d:.64,armor:[.06,.36],k:[[0,'stance'],[.14,Object.assign(G({fx:[24,-38],y:24,lean:.1,aF:[-.8,.7,0],wa:-1.5,aB:[.2,1.2,0]}),{tw:.4}),'o'],[.34,Object.assign(G({fx:[54,-46],y:30,lean:.55,ch:.1,aF:[.5,.2,0],wa:.4,aB:[.4,.8,0]}),{tw:0}),'i'],[.44,Object.assign(G({fx:[56,-36],y:16,lean:.12,aF:[2.0,.15,0],wa:2.2,aB:[1.6,.6,0]}),{tw:-.4}),'s'],[.64,'stance','io']],
   rm:[[0,0],[.14,-8],[.34,220,0,'l'],[.44,268,0,'o'],[.64,276]],after:[.16,.4],hot:[.1,.5],hits:[H_(.24,.44,{r:26,dmg:92,kb:440,hs:.6,kd:1,lift:460,fx:'blunt'})],on:[[.16,f=>SFX.dash()],[.26,f=>dust(f.x,6,f.face,1)],[.38,f=>{ding(1.5)(f);toll(.5);}]]},
 // HUSH — he sets the bell down in front of him and waits
 BS:{cls:'S',d:.62,k:[[0,'stance'],[.06,G({fx:[22,-24],y:18,lean:.02,hd:.2,aF:[1.35,.9,0],wa:2.85,aB:[1.1,1.2,0]}),'o'],[.46,G({fx:[22,-24],y:20,lean:.04,hd:.24,aF:[1.35,.9,0],wa:2.85,aB:[1.1,1.2,0]}),'l'],[.62,'stance','io']],
   ctr:[.05,.44],hot:[.05,.44],onCtr:(g,a,at,proj)=>hush(g,a,at,proj),on:[[.05,f=>{tn(.6,{w:'sine',f0:196,g:.06,wet:1});ring(f.x+34*f.face,f.y-104,f.ch.col,20,110,.45,4);}]]},
 CT:{cls:'S',d:.62,k:[[0,G({fx:[22,-24],y:18,aF:[1.35,.9,0],wa:2.85})],[.12,Object.assign(G({fx:[28,-34],y:20,lean:-.1,aF:[-.8,.8,0],wa:-1.6,aB:[.2,1.3,0]}),{tw:.4}),'o'],[.21,Object.assign(G({fx:[56,-34],y:18,lean:.4,aF:[1.7,.1,0],wa:1.9,aB:[1.3,.5,0]}),{tw:-.4}),'s'],[.4,G({fx:[56,-34],y:18,lean:.3,aF:[2.2,.2,0],wa:2.6,aB:[1.7,.6,0]}),'o'],[.62,'stance','io']],
   rm:[[0,0],[.21,54,0,'s'],[.62,58]],inv:[0,.28],hot:[0,.42],hits:[H_(.14,.26,{r:30,dmg:84,kb:420,lift:420,kd:1,hs:.62,fx:'blunt'})],on:[[.2,f=>{ding(1.6)(f);toll(.8);}]]},
 U:{cls:'U',d:.72,k:[[0,'stance'],[.18,Object.assign(G({fx:[24,-38],y:24,lean:.06,aF:[-.8,.8,0],wa:-1.6,aB:[.2,1.2,0]}),{tw:.4}),'o'],[.32,Object.assign(G({fx:[58,-40],y:26,lean:.5,aF:[1.5,.05,0],wa:1.55,aB:[1.1,.5,0]}),{tw:-.35}),'s'],[.72,'stance','io']],
   rm:[[0,0],[.18,-6],[.32,220,0,'s'],[.72,226]],after:[.18,.34],armor:[.05,.32],hits:[H_(.2,.36,{r:32,dmg:40,cine:1,hs:1,kb:0})]},
 };}

/* =======================================================================
   SALVO — Grand Finale
   a spark struck on the glove -> in, and up they go -> three rockets chase
   them across the sky -> the big shell, in the tube until it is fired ->
   the whole sky -> she does not look round
   ======================================================================= */
CUTS.salvo=(A,D)=>{const col=A.ch.col,G=o=>Q('fuse',o),Ar=o=>Q('air',o);
 const strike0=Object.assign(G({fx:[20,-22],y:12,lean:.12,hd:.12,aF:[1.05,1.75,0],aB:[.95,1.9,0]}),{zF:9,zB:-9}),strike1=Object.assign(G({fx:[20,-22],y:13,lean:.14,hd:.05,aF:[1.5,1.2,0],aB:[.75,1.7,0]}),{zF:-6,zB:4}),lit=G({fx:[18,-20],y:9,lean:.02,hd:-.05,aF:[1.6,1.25,0],aB:[.4,1.5,0]});
 const load=G({fx:[26,-28],y:36,lean:.4,hd:.05,aF:[.9,1.0,0],aB:[.6,1.3,0]}),upper=Object.assign(G({fx:[40,-26],y:4,lean:-.12,ch:-.12,hd:-.3,aF:[2.75,.1,0],aB:[-.5,1.2,0]}),{tw:-.35}),upperF=Object.assign(G({fx:[40,-24],y:3,lean:-.2,ch:-.16,hd:-.4,aF:[3.0,.12,0],aB:[-.7,1.0,0]}),{tw:-.45});
 const aim0=G({fx:[26,-32],y:24,lean:.02,hd:-.2,aF:[.8,1.9,0],aB:[2.0,1.3,0],gB:1}),aim1=G({fx:[32,-38],y:32,lean:-.12,ch:-.06,hd:-.3,aF:[1.0,1.8,0],aB:[2.15,1.2,0],gB:1}),kick=G({fx:[36,-50],y:46,lean:-.34,ch:-.14,hd:-.3,aF:[.7,1.6,0],aB:[1.95,1.4,0],gB:1});
 const back=G({fx:[12,-12],y:3,lean:-.03,hd:.02,aF:[.3,.5,0],aB:[.15,.6,0]}),pull0=G({fx:[12,-12],y:3,lean:-.05,hd:-.08,aF:[2.35,2.3,0],aB:[.3,1.0,0]});
 /* the tube on her shoulder, pointed at p: returns its mouth */
 const tube=()=>{const s=bonePt(A.rig,8,[2,150,-17]),c=CU.chest(D),m=[s[0]+8,-s[1]-9,s[2]-7],d=vnorm([c[0]-m[0],c[1]-m[1],0]),an=Math.atan2(-d[1],d[0]);prop('mortar',M4.trs(m[0]+d[0]*16,-(m[1]+d[1]*16),m[2],0,0,an));return[m[0]+d[0]*64,m[1]+d[1]*64,m[2],d];};
 return{title:'GRAND FINALE',dmg:335,hits:8,impCol:'#ff5a4e',shots:[
  {d:1.1,enter(){CU.at(A,-150,0,1);CU.at(D,90,0,-1);D.hide=1;A.pose=strike0;POST.letter=1;},
   upd(u,t){night(.66,'#0a0716');CU.keys(A,t,[[0,strike0],[.3,strike0],[.42,strike1,'s'],[.6,lit,'o'],[1.1,lit]]);A.look=[.75,0];const h=CU.hand3(A,'F',4),e=CU.head(A);CU.glide([[h[0]-6,h[1]-12,0],178,1.05,-.04,.54,.09],[[lerp(e[0],h[0],.5),lerp(e[1],h[1],.6)-10,0],196,.72,.0,.52,-.04],E.io(u));},
   fx(S,t){if(t<.4)return;const h=CU.hand3(A,'F',9),k=Math.min(1,(t-.4)*5);card('flame',{x:h[0],y:h[1]-13,z:h[2],sx:7*k,sy:(16+Math.sin(t*37)*2)*k,face:'up',c:col,c2:'#ffffff',k:2.6});card('flare',{x:h[0],y:h[1]-10,z:h[2],s:(34+Math.sin(t*50)*5)*k,c:col,k:1.7,push:10});glowLight(h[0],h[1]-10,col,260,2.6*k,h[2]+30);if(rnd()<.6)pt({x:h[0],y:h[1]-12,z:h[2],vx:rnd(120,-120),vy:-rnd(220,40),l:.4,s:rnd(2.4,1),c:'#ffd24a',t:'spark',g:500});},
   ev:[[.4,()=>{const h=CU.hand3(A,'F',6);sparks(h[0],h[1],26,'#ffd24a',560,-PI/2,1.4,2.6,.4);SFX.crack();nz(.5,{type:'highpass',f0:3000,g:.1});}],[.8,()=>SFX.heart()]]},
  // in low, and up
  {d:.95,speed:[[0,1],[.36,1],[.44,.22,'o'],[.56,.22],[.68,1,'i'],[.95,1]],impCol:col,
   enter(S){D.hide=0;CU.at(A,-250,0,1);CU.at(D,40,0,-1);D.pose=copyPose(D.P.stance);S.hit=0;A.hot=1;},
   upd(u,t,S,dt){night(.46,'#0a0716');if(t<.26){CU.run(A,820,dt);A.ghostT=.03;}else{A.x=lerp(A.x,-30,Math.min(1,dt*13));CU.keys(A,t,[[.26,load],[.36,load],[.44,upper,'s'],[.95,upperF,'o']]);}
     if(t>=.43&&!S.hit){S.hit=1;const c=CU.chest(D);hitFX(c[0],c[1]-10,1,col,2,'blunt');shellBurst(c[0],c[1],96,['#ff5a4e','#ffd24a'],{n:24,quiet:1});SFX.hit(1,'blunt');SFX.impact();shake(16);D.shk=.14;launch(D,120,-1500);}
     if(S.hit){D.vy+=900*dt;D.x+=D.vx*dt;D.y+=D.vy*dt;D.pose=D.P.tumble;}else D.pose=breathe(D,D.P.stance);
     if(t<.3)CU.eye([A.x-130,-96,130],[A.x+180,-100,0],.74,-.06);else CU.glide([[10,-96,0],270,.62,-.16,.7,.08],[[24,-190,0],400,.4,-.3,.74,-.05],E.o(seg01(t,.3,.95)));}},
  // three of them, and they all know the way
  {d:1.7,enter(S){CU.at(D,40,-420,-1);D.pose=D.P.tumble;D.vx=60;D.vy=-420;CU.at(A,-60,0,1);A.pose=upperF;A.hide=1;S.r=[[.02,.42,-420,60,120,0],[.3,.78,520,20,-150,1],[.62,1.16,-60,40,190,2]];S.k=0;},
   upd(u,t,S,dt){night(.86,'#070512');D.vy+=640*dt;D.x+=D.vx*dt;D.y=Math.min(-330,D.y+D.vy*dt);D.pose=Object.assign(copyPose(D.P.tumble),{rot:-t*3.4*(S.k%2?-1:1)});
     S.r.forEach((r,i)=>{if(S.k===i&&t>=r[1]){S.k=i+1;const c=CU.chest(D);shellBurst(c[0],c[1],170,[FW[i],FW[(i+3)%6]],{n:54,z:0});shake(12);SFX.hit(.9,'blunt');D.shk=.12;D.vx=[190,-230,60][i];D.vy=[-420,-380,-560][i];}});
     CU.orb([D.x,D.y-70,0],lerp(470,560,E.io(u)),lerp(-.65,.55,E.io(u)),lerp(-.16,-.05,u),.72,lerp(-.1,.08,u));},
   fx(S,t){const c=CU.chest(D);S.r.forEach((r,i)=>{if(t<r[0]||t>=r[1])return;const k=E.i(seg01(t,r[0],r[1])),a=[r[2],0,r[4]*1.4],q=k2=>[lerp(a[0],c[0],k2)+Math.sin(k2*PI)*(i-1)*130,lerp(a[1],c[1],k2),lerp(a[2],0,k2)],p=q(k),n=q(Math.min(1,k+.02)),d=vnorm([n[0]-p[0],n[1]-p[1],n[2]-p[2]]);
       prop('rocket',M4.trs(p[0],-p[1],p[2],0,0,Math.atan2(-d[1],d[0]),1.5,1.5,1.5));rocketTrail(p[0]-d[0]*20,p[1]-d[1]*20,p[2],d[0],d[1],FW[i],1.6);});},
   ev:[[.02,()=>nz(1.2,{f0:800,f1:4200,q:2,g:.12,a:.1})]],exit(){A.hide=0;}},
  // the last one is bigger than her head
  {d:1.15,speed:[[0,1],[.62,.5,'o'],[.74,.24],[.86,1,'i'],[1.15,1]],
   enter(S){CU.at(A,-60,0,1);A.pose=aim0;CU.at(D,640,-620,-1);D.pose=D.P.tumble;S.f=0;S.m=null;A.hot=1;},
   upd(u,t,S){night(.8,'#070512');CU.keys(A,t,[[0,aim0],[.5,aim1,'io'],[.7,aim1],[.77,kick,'s'],[1.15,aim1,'io']]);A.look=[.3,.3];CU.glide([[-30,-112,0],310,.95,-.08,.62,.08],[[-22,-124,0],262,.55,-.2,.66,-.06],E.io(u));
     if(t>=.72&&!S.f&&S.m){S.f=1;const m=S.m;SFX.impact();SFX.boom(1.1);shake(18);ring(m[0],m[1],'#ffd24a',12,190,.36,9,0,m[2]);smoke(m[0],m[1],16,{c:'#6a6478',c2:'#f0e8ff',s:44,l:1,spd:260,vx:m[3][0]*260,vy:m[3][1]*260,z:m[2]});flashLight(m[0],m[1],'#ffd24a',620,7,.3,60);dust(A.x-20,12,-1,1.4);}},
   fx(S,t){const m=S.m=tube();if(!S.f){prop('shell',M4.trs(m[0]-m[3][0]*2,-(m[1]-m[3][1]*2),m[2],0,0,Math.atan2(-m[3][1],m[3][0])-PI/2,.72,.72,.72));const k=clamp(t*2,0,1);card('flare',{x:m[0]+m[3][0]*10,y:m[1]+m[3][1]*10,z:m[2],s:(26+Math.sin(t*60)*6)*k,c:'#ffd24a',k:2,push:8});glowLight(m[0],m[1],'#ffd24a',220,2*k,m[2]+30);pull(m,.6,col);}
     else{const k=seg01(t,.72,1.15),p=[m[0]+m[3][0]*k*620,m[1]+m[3][1]*k*620,m[2]];prop('shell',M4.trs(p[0],-p[1],p[2],0,0,t*9));rocketTrail(p[0],p[1],p[2],m[3][0],m[3][1],'#ffd24a',2.4);}},
   ev:[[.05,()=>SFX.charge(.7)],[.3,()=>SFX.rise(.45)]]},
  // the whole sky
  {d:1.95,speed:[[0,1],[.2,.55,'o'],[.27,.14],[.38,.14],[.56,1,'i'],[1.95,1]],impCol:'#ff5a4e',
   enter(S){CU.at(D,0,-700,-1);D.pose=D.P.tumble;D.vx=0;D.vy=0;A.hide=1;S.hit=0;S.imp=-9;S.n=0;},
   upd(u,t,S,dt){night(S.hit?.9:.86,'#070512');if(!S.hit){D.y=-700-Math.sin(t*5)*6;D.pose=Object.assign(copyPose(D.P.tumble),{rot:-t*1.4});}
     if(t>=.26&&!S.hit){S.hit=1;S.imp=t;const c=CU.chest(D);SFX.impact();SFX.boom(1.5);shake(34);shellBurst(c[0],c[1],430,['#ff5a4e','#ffd24a'],{n:130});ring(c[0],c[1],'#ffffff',30,620,.8,18);D.shk=.2;launch(D,30,-160);}
     const B=[[.5,-330,-820,-240,190,1],[.66,340,-900,-300,210,3],[.84,-170,-1010,-180,230,2],[1.02,240,-660,-260,190,4],[1.2,-20,-930,-340,280,5],[1.32,-400,-690,-320,200,0],[1.42,420,-760,-260,220,1],[1.58,120,-960,-320,250,2]];
     while(S.n<B.length&&t>=B[S.n][0]){const b=B[S.n++];shellBurst(b[1],b[2],b[4],[FW[b[5]],'#ffffff'],{z:b[3],n:44});}
     if(S.hit){D.vy+=520*dt;D.y+=D.vy*dt;D.x+=D.vx*dt;D.pose=Object.assign(copyPose(D.P.tumble),{rot:-t*2.6});}
     if(!S.hit)CU.glide([[0,-770,0],560,-.3,-.12,.72,.08],[[0,-770,0],430,-.16,-.06,.7,.03],E.io(seg01(t,0,.26)));else CU.glide([[0,-770,0],430,-.1,-.04,.72,.03],[[0,-770,0],1250,.12,-.1,.8,-.03],E.o(seg01(t,.3,1.9)));},
   impDyn:(S,t)=>{const k=t-S.imp;return k<0?null:k<.014?'w':k<.028?'a':k<.042?'b':null;},
   fx(S,t){const c=CU.chest(D);if(!S.hit){const k=E.i(t/.26),p=[lerp(-190,c[0],k),lerp(-250,c[1],k),lerp(60,0,k)];const d=vnorm(vsub(c,p));prop('shell',M4.trs(p[0],-p[1],p[2],0,0,t*12,1.2,1.2,1.2));rocketTrail(p[0],p[1],p[2],d[0],d[1],'#ffd24a',2.8);}
     else{const a=Math.max(0,1-(t-S.imp)/.9);if(a>0){card('glow',{x:0,y:-770,z:-30,s:400,c:'#ff8a4a',k:.7*a,a});glowLight(0,-770,'#ff8a4a',1200,6*a,80);}}},exit(){A.hide=0;}},
  // down they come, and she is already walking
  {d:1.45,enter(S){CU.at(D,150,-520,-1);D.pose=D.P.tumble;D.vx=0;D.vy=900;CU.at(A,-120,0,-1);S.g=0;},
   upd(u,t,S,dt){night(lerp(.88,0,E.io(seg01(u,.35,1))),'#070512');if(!S.g){D.vy+=1500*dt;D.y=Math.min(0,D.y+D.vy*dt);D.pose=D.P.tumble;if(D.y>=0){S.g=1;D.pose=D.P.down;quakeFX(D.x,'#ffd24a',1.1);SFX.land(1);shake(14);}}
     CU.keys(A,t,[[0,back],[.55,back],[.85,pull0,'io'],[1.45,pull0]]);A.look=[.5,-.05];if(t>.8)A.faceSet='smile';CU.glide([[-96,-104,0],300,-.55,-.04,.6,.05],[[-30,-108,0],520,-.12,.05,.6,0],E.io(u));if(rnd()<.8){const x=rnd(420,-420);pt({x,y:-rnd(420,200),z:rnd(60,-260),vx:rnd(20,-20),vy:rnd(90,30),l:rnd(1.2,.6),s:rnd(3.2,1.4),c:FW[rint(FW.length)],t:'ember',g:60});}letOut(u,.82);}},
 ]};};
PROPB.mortar=(B,mt)=>{const M=M4.trs(-42,0,0,0,0,-PI/2);B.put(GEO.lathe([[0,0],[14,0],[15.4,5],[13.4,11],[13.4,78],[16,82],[16,90],[11.4,90],[11,60],[0,58]],20),M,vc('#4c5268'),mt(.75));for(const y of[16,64])B.put(GEO.lathe([[13.6,0],[15.4,1],[15.4,5],[13.6,6]],20),M4.mul(M,M4.trs(0,y,0)),vc('#d4ff3c',.15),mt(.4));};

/* =======================================================================
   KNELL — Twelve Strokes
   he sets his feet and the clock appears under them -> the first six, each
   from another hour of the dial -> five more, faster -> nothing at all ->
   midnight -> he shoulders the bell
   ======================================================================= */
CUTS.knell=(A,D)=>{const col=A.ch.col,br='#e0b25c',G=o=>Q('toller',o),Ar=o=>Q('air',o);
 const plant=G({fx:[16,-18],y:6,lean:.04,hd:.32,aF:[.9,1.0,0],wa:3.0,aB:[.7,1.2,0]}),plant2=G({fx:[18,-20],y:9,lean:.06,hd:-.02,aF:[.95,1.0,0],wa:3.0,aB:[.75,1.2,0]});
 const cock=Object.assign(G({fx:[30,-38],y:26,lean:-.18,ch:-.08,hd:.05,aF:[-.9,.7,0],wa:-1.9,aB:[.1,1.2,0]}),{tw:.45}),cock2=Object.assign(G({fx:[30,-40],y:30,lean:-.24,ch:-.1,hd:.08,aF:[-1.05,.65,0],wa:-2.1,aB:[0,1.2,0]}),{tw:.52}),strike=Object.assign(G({fx:[62,-38],y:28,lean:.56,ch:.12,hd:.1,aF:[1.52,.05,0],wa:1.62,aB:[1.1,.5,0]}),{tw:-.4}),strikeF=Object.assign(G({fx:[62,-36],y:28,lean:.46,ch:.08,hd:.05,aF:[2.0,.2,0],wa:2.3,aB:[1.5,.6,0]}),{tw:-.55});
 const shoulder=G({fx:[13,-15],y:3,lean:.03,hd:.06,aF:[.75,2.1,0],wa:4.0,aB:[.15,.5,0]}),tip=G({fx:[13,-15],y:3,lean:.06,hd:.2,aF:[.75,2.1,0],wa:4.0,aB:[2.2,1.55,0]});
 const TH=[PI,.15,2.35,-.75,PI*1.12,.95],CL=[['H',.3],['L3',.2],['FS',.4],['L2',.17],['CT',.2],['H',.32]];
 /* the dial: twelve marks, one lit for every stroke so far */
 const dial=(x,y,z,R,n,a,face)=>{if(a<=0)return;const g=face==='g';card('ring',{x,y,z,s:R,face,c:col,k:1.5,a:a*.9,e:.035});card('ring',{x,y,z,s:R*.8,face,c:br,k:1,a:a*.6,e:.02});
   for(let i=0;i<12;i++){const an=i/12*TAU-PI/2,c=Math.cos(an),s=Math.sin(an),on=i<n,r0=R*.84,r1=R*(i%3?.94:.97),d=g?[c*(r1-r0),0,s*(r1-r0)]:[c*(r1-r0),s*(r1-r0),0],p=g?[x+c*r0,y,z+s*r0]:[x+c*r0,y+s*r0,z];card('spark',{x:p[0],y:p[1],z:p[2],d,sy:R*(on?.03:.012),c:on?'#ffffff':col,k:on?3:1.2,a:a*(on?1:.7),e:.6});}
   const h=n/12*TAU-PI/2,L=R*.7;card('spark',{x,y,z,d:g?[Math.cos(h)*L,0,Math.sin(h)*L]:[Math.cos(h)*L,Math.sin(h)*L,0],sy:R*.025,c:br,k:2.4,a,e:.5});};
 const stroke=(S,pw)=>{S.n++;S.bt=gameT;const c=CU.chest(D);hitFX(c[0],c[1],A.face,col,pw>1?2:1,'blunt');tn(1.8,{w:'sine',f0:[196,196,220,196,247,220,196,220,247,262,294,98][S.n-1]||196,g:.12*pw,wet:1});toll(.35*pw);ring(c[0],c[1],br,12,150*pw,.36,6);bend(c[0],c[1],140,.9,0,.5);shake(7*pw);D.shk=.1;};
 return{title:'TWELVE STROKES',dmg:350,hits:12,impCol:col,shots:[
  {d:1.15,enter(S){CU.at(A,-70,0,1);CU.at(D,110,0,-1);D.pose=D.P.hurtM;A.pose=plant;POST.letter=1;S.n=0;S.bt=-9;A.hot=1;},
   upd(u,t){night(lerp(.4,.72,u),'#06051a');CU.keys(A,t,[[0,plant],[.45,plant],[.8,plant2,'io'],[1.15,plant2]]);A.look=[.6,0];D.pose=breathe(D,D.P.hurtM);CU.glide([[-56,-150,0],190,.9,.02,.54,.06],[[-20,-96,0],400,.5,.24,.64,-.03],E.io(u));},
   fx(S,t){dial(20,-2,0,250*E.o(seg01(t,.35,1)),0,seg01(t,.35,.6),'g');glowLight(20,-20,col,520,2.4*seg01(t,.35,.8),40);},ev:[[.35,()=>{toll(.7);ring(-40,-3,col,20,320,.7,10,1);dust(-70,8,0,1);}],[.85,()=>SFX.heart()]]},
  // one to six: he is at every hour at once
  {d:2.1,speed:[[0,.95]],enter(S){S.n=0;S.i=-1;CU.at(D,20,0,-1);D.pose=D.P.hurtM;S.y=0;},
   upd(u,t,S){night(.7,'#06051a');const st=.33,i=Math.min(5,Math.floor(t/st)),lt=t-i*st,c=CL[i],k=lt<.13?E.i2(lt/.13):1;if(S.i!==i){S.i=i;S.hh=0;A.ghosts.length=0;resettle(A);}
     around(A,D,TH[i],lerp(150,112,k),0,c[0],lerp(c[1]*.35,c[1],k)+(lt>.13?(lt-.13)*.45:0));A.hot=1;
     if(lt>=.12&&!S.hh){S.hh=1;stroke(S,.85);D.pose=D.P[HURTS[i%3]];D.face=A.face*-1;}
     const az=TH[i]*-.35+.3;CU.glide([[20,-100,0],390,az-.1,.12+(i%2)*.16,.64,i%2?.07:-.07],[[20,-100,0],330,az+.12,.1+(i%2)*.16,.62,i%2?.03:-.03],E.o(lt/st));},
   fx(S){dial(20,-2,0,250,S.n,1,'g');glowLight(20,-20,col,520,2,40);}},
  // seven to eleven, and they stop touching the ground
  {d:1.35,speed:[[0,.95]],enter(S){S.n=6;S.i=-1;CU.at(D,20,-20,-1);D.pose=D.P.tumble;},
   upd(u,t,S){night(.76,'#06051a');const st=.24,i=Math.min(4,Math.floor(t/st)),lt=t-i*st,th=[.4,PI-.5,-.6,PI+.7,1.4][i],k=lt<.09?E.i2(lt/.09):1;if(S.i!==i){S.i=i;S.hh=0;resettle(A);}
     D.y=-30-i*26-E.o(lt/st)*24;D.pose=Object.assign(copyPose(D.P.tumble),{rot:-t*2.2});around(A,D,th,lerp(150,110,k),D.y+10,'jH',lerp(.1,.2,k)+(lt>.09?(lt-.09)*.5:0));A.hot=1;if(lt>=.08&&!S.hh&&S.n<11){S.hh=1;stroke(S,1);}
     CU.orb([20,D.y-90,0],lerp(420,360,u),lerp(.75,-.35,u),lerp(.02,-.16,u),.68,lerp(-.08,.08,u));},
   fx(S){dial(20,-2,0,250,S.n,1,'g');dial(20,-130,-190,300,S.n,.8,'xy');glowLight(20,-120,col,620,2.4,-60);}},
  // the silence before the last one
  {d:1.15,enter(S){CU.at(D,20,0,-1);D.pose=D.P.kneel;CU.at(A,-150,0,1);A.pose=cock;S.n=11;musDuck(.05,1.6);},
   upd(u,t){night(.86,'#06051a');CU.keys(A,t,[[0,cock],[.8,cock2,'io'],[1.15,cock2]]);A.look=[.5,0];D.pose=breathe(D,D.P.kneel);CU.eye([lerp(230,210,u),-lerp(18,26,u),lerp(330,300,u)],[lerp(10,16,u),-lerp(110,214,E.io(u)),0],.86,lerp(-.05,.04,u));},
   fx(S,t){dial(20,-2,0,250,11,1,'g');const y=lerp(-760,-330,E.o(seg01(t,.12,1.05)));prop('greatbell',M4.trs(20,-y,-36,0,t*.12,Math.sin(t*1.6)*.03,.84,.84,.84));glowLight(20,y+60,br,700,2.6,160);glowLight(-60,y,col,600,2,120);if(rnd()<.4)embers(rnd(200,-160),-20,1,col,60);},ev:[[.5,()=>SFX.heart()],[.85,()=>SFX.heart()]]},
  // midnight
  {d:2.05,speed:[[0,1],[.3,.5,'o'],[.36,.12],[.48,.12],[.7,1,'i'],[2.05,1]],impCol:br,
   enter(S){CU.at(D,20,0,-1);D.pose=D.P.kneel;CU.at(A,-150,0,1);A.pose=cock2;S.g=0;S.hit=0;S.imp=-9;S.n=11;A.hot=1;},
   upd(u,t,S,dt){night(S.hit?.6*(1-seg01(t,1.2,2)):.86,'#06051a');CU.keys(A,t,[[0,cock2],[.24,cock2],[.35,strike,'i2'],[.62,strikeF,'o'],[1.3,strikeF],[2.05,'stance','io']]);A.x=lerp(-215,-182,E.i2(seg01(t,.22,.35)));
     if(t>=.13&&!S.g){S.g=1;D.hide=1;quakeFX(20,br,1.5);SFX.boom(1);shake(18);}
     if(t>=.35&&!S.hit){S.hit=1;S.n=12;S.imp=t;S.bt=gameT;toll(1.6);SFX.impact();shake(36);for(let i=0;i<4;i++)later(i*.14,()=>{ring(20,-110,i%2?br:col,60,560,.9,12);ring(20,-3,i%2?br:col,60,620,.9,14,1);});flashLight(20,-120,'#ffffff',1000,8,.5,120);debris(20,-6,34,1200,9);crack(20,2,col,0);}
     if(S.hit&&t>1.0&&D.hide){D.hide=0;D.y=-4;D.pose=D.P.down;launch(D,150,-420);}if(!D.hide&&S.hit){flying(D,dt);D.vx*=Math.pow(.3,dt);}
     if(!S.hit)CU.glide([[-20,-150,0],620,-.22,.1,.72,.05],[[-50,-120,0],480,-.12,.02,.7,-.03],E.io(seg01(t,0,.35)));else CU.glide([[-40,-116,0],470,-.06,.02,.72,-.03],[[0,-150,0],780,.12,.1,.7,0],E.o(seg01(t,.42,1.8)));},
   exit(){D.hide=0;},impDyn:(S,t)=>{const k=t-S.imp;return k<0?null:k<.014?'w':k<.028?'b':k<.042?'a':k<.054?'b':null;},
   fx(S,t){dial(20,-2,0,S.hit?250+E.o(seg01(t,.36,1.2))*220:250,S.n,S.hit?1-seg01(t,1,1.7):1,'g');const k=NOW(S.bt),a=S.hit?1-seg01(t,.8,1.15):1;if(a>0){const y=lerp(330,0,E.i(clamp(t/.13,0,1))),w=S.hit?Math.sin(k*46)*.05*Math.exp(-k*2.4):0;if(!S.hit||t<.98)prop('greatbell',M4.trs(20,y,-36,0,0,w,.84,.84,.84));if(S.hit){card('glow',{x:20,y:-120,z:30,s:260,c:br,k:1.3*a,a});bend(20,-110,420,.7*a,0,.3);}glowLight(20,-120,br,800,(S.hit?5:2.4)*a,170);}
     if(S.hit&&t>.96&&t<1.05)for(let i=0;i<6;i++){const an=rnd(TAU);pt({x:20+Math.cos(an)*110,y:-rnd(220,10),z:Math.sin(an)*110,vx:Math.cos(an)*260,vy:-rnd(200,20),l:rnd(1.1,.5),s:rnd(5,2),c:rnd()<.6?br:col,t:'ember',g:-60});}}},
  {d:1.3,enter(S){CU.at(D,D.x>40?Math.min(D.x,200):150,0,-1);D.pose=D.P.down;CU.at(A,-130,0,-1);A.pose=shoulder;},
   upd(u,t){night(.24*(1-u),'#06051a');CU.keys(A,t,[[0,shoulder],[.4,shoulder],[.75,tip,'io'],[1.3,tip]]);A.look=[.45,-.05];CU.glide([[-110,-120,0],300,-.6,-.04,.6,.05],[[-20,-108,0],540,-.1,.05,.6,0],E.io(u));letOut(u,.82);},ev:[[.1,()=>tn(2,{w:'sine',f0:98,g:.09,wet:1})]]},
 ]};};

/* ---------------- arrivals ---------------- */
/* a rocket goes up behind the trees, and she walks in under it, late */
PLATE.salvoArrive=()=>({enter(S){FTR[1].hide=1;CU.at(FTR[0],-280,0,1,-50);S.n=0;},upd(u,t,S,dt){const f=FTR[0];if(f.x<-6)CU.run(f,Math.min(125,(6-f.x)*2.4+20),dt);else f.pose=talkPose(f,1);f.look=[.4,0];
    const B=[[.25,190,-420,-420,170,0],[1.15,-150,-470,-460,150,1],[2.3,60,-520,-440,190,3],[4.2,240,-430,-460,160,4]];while(S.n<B.length&&t>=B[S.n][0]){const b=B[S.n++];shellBurst(b[1],b[2],b[4],[FW[b[5]],'#ffffff'],{z:b[3],n:40});}
    CU.eye([lerp(90,104,u),-lerp(20,92,E.ss(u)),lerp(360,200,E.ss(u))],[lerp(f.x,0,u),-lerp(170,112,E.ss(u)),f.z],.64,-.03);}});
/* the bell first, then the lantern light, then the man */
PLATE.knellArrive=()=>({enter(){FTR[1].hide=1;CU.at(FTR[0],0,0,1,-240);},upd(u,t,S,dt){const f=FTR[0],k=E.o2(clamp(u*1.2,0,1)),w=k<.99?1:0;f.z=lerp(-240,50,k);f.pose=breathe(f,TALKP.knell);const s=Math.sin(t*4)*w*(1-k*.6);f.pose.lF[0]+=s*.38;f.pose.lB[0]-=s*.38;f.pose.lF[1]-=Math.max(0,s)*.4;f.pose.lB[1]-=Math.max(0,-s)*.4;f.pose.y+=Math.abs(s)*3-2;CU.turn(f,1.05);f.look=[.2,0];POST.back=.3*(1-u);
    CU.eye([-40,-lerp(30,118,E.ss(u)),lerp(330,240,E.ss(u))],[0,-114,f.z],.62,.03);},
  fx(S,t){const f=FTR[0];for(let i=0;i<3;i++){const q=(t*.42+i/3)%1;tollRing(f.x,-100,f.z-20,40+q*260,(1-q)*.45,'xy');}glowLight(f.x-20,-90,'#ffd890',240,1.6,f.z+50);},ev:[[.05,()=>toll(.8)],[2.4,()=>toll(.6)],[4.8,()=>toll(.45)]]});

/* ---------------- the paths ---------------- */
PATHS.salvo={hero:'salvo',kicker:'LIMITED TIME',title:'ONE LAST SHOW',chord:[116.5,174.6,233,293.7],
  blurb:'A firework-maker with nowhere left to light one walks into a world of shadows. She has one show left in the crate, and she needs an audience.',
  intro:[['narr','Something went up behind the blossom trees. It was not lightning.','salvoArrive'],['salvo','No permits, no neighbours, no fire marshal. I love it here.','salvoArrive'],['salvo','One crate left. Let\'s find some people who need cheering up.','l']],
  fights:[
   {op:'rin',stage:'blossom',pre:[['rin','You are setting my trees on fire.','l'],['salvo','A bit! Only a bit!']],win:[['rin','...The pink one was nice.'],['salvo','I\'ll save you a seat.']]},
   {op:'bolt',stage:'storm',pre:[['bolt','Loudest thing in this storm is me.'],['salvo','Oh, I am going to enjoy this.','e']]},
   {op:'goliath',stage:'forge',pre:[['goliath','No open flames.','l'],['salvo','You\'re standing in a volcano.']],win:[['goliath','...Good powder.'],['salvo','Thank you! Nobody ever says that.']]},
   {op:'knell',stage:'monastery',pre:[['knell','The old year has an hour left in it. Keep the noise down.'],['salvo','An hour? Then I\'m right on time.','l']],win:[['knell','I have rung in a great many years. Never one with colours.'],['salvo','Ring it. I\'ll light the sky.']]},
  ],
  end:[['salvo','They all came. Look at that. Even the scary one with the scythe.'],['salvo','Okay. Everybody stand back. No, further.'],['salvo','Happy New Year, shadows.','l']]};
PATHS.knell={hero:'knell',kicker:'LIMITED TIME',title:'THE LAST HOUR',chord:[98,146.8,196,220],
  blurb:'The tower is gone, but the hour still has to be struck. An old watchman carries the bell from door to door to see the year out properly.',
  intro:[['narr','A bell was ringing where there was no tower.','knellArrive'],['knell','Eleven o\'clock, and all is not well. It seldom is.','knellArrive'],['knell','Four doors left on the round. Then the year can rest.','l']],
  fights:[
   {op:'ashen',stage:'dusk',pre:[['ashen','The sun does not set here, old man.'],['knell','It will. I have brought it a reminder.','l']],win:[['ashen','...What hour is it?'],['knell','Later than you think. Go and sleep.']]},
   {op:'morrow',stage:'marsh',pre:[['morrow','Lost, watchman? My lights will show you the way.','l'],['knell','I have my own lamp, thank you.']]},
   {op:'grim',stage:'grave',pre:[['grim','You ring the hour. I collect it.'],['knell','Then you know I am never late.','e']],win:[['grim','I will see you at the gate.'],['knell','You will. Not tonight.']]},
   {op:'salvo',stage:'blossom',pre:[['salvo','Is that a BELL? Can I put a rocket in it?'],['knell','You may not.','l']],win:[['salvo','Fine, fine. You do the noise, I do the lights?'],['knell','...At midnight. Not a second before.']]},
  ],
  end:[['knell','That is the round done. Every door, every lamp.'],['knell','Twelve. There it is.'],['knell','A good new year to you. Mind the step.','l']]};
