
/* =======================================================================
   GUESTS — the limited-time fighters: who they are, how they stand, what
   they can do. Their effects are in COMBAT FX, their looks in THE TWELVE,
   their ultimates with everyone else's.
   Gojo fights with his hands in his pockets. Goku never blocks: when he
   would, his body moves out of the way on its own. Yuji's punches can land
   as Black Flashes. Naruto brings himself.
   ======================================================================= */
/* ---------------- GOJO ---------------- */
const GOJO_BLUE='#3a78ff',GOJO_RED='#ff2d40',GOJO_PURPLE='#b04dff';
ROSTER.push({id:'gojo',name:'GOJO',title:'The Strongest',col:'#8fdcff',
  h:1.1,w:.9,hair:'gojo',blindfold:1,collar:1,lashes:1,eyes:'six',wep:'none',stance:'gojo',move:'walk',stage:'storm',
  hp:1000,spd:1.1,pow:1.05,
  bio:'Wears a blindfold because he sees too much. Fights with his hands in his pockets.'});
SPECIAL.gojo={kind:'limited',from:'2026-09-26',to:'2026-10-27',keep:1};
SNAMES.gojo=['BLUE','RED','INFINITY'];ULT_NAMES.gojo='HOLLOW PURPLE';ULT_NOTE.gojo='BELOW 35% HEALTH:  DOMAIN EXPANSION';
PREF.gojo=170;ZONER.gojo=.45;LPOSE.gojo='pockets';

/* ---------------- stance: upright, chin up, hands in his pockets ---------------- */
SD.gojo={fx:[16,-14],y:4,lean:-.03,ch:-.04,hd:-.1,aF:[-.08,.95,.25],aB:[-.2,.9,.25]};STANCE.gojo=SP(SD.gojo);
BLK.gojo={aF:[1.45,.3,0],aB:[-.05,.9,.25]};
WIN.gojo=SP({fx:[10,-12],y:2,lean:-.1,hd:-.25,aF:[2.35,2.3,0],gF:1,aB:[-.2,.9,.25]});

/* ---------------- moves ---------------- */
{const s='gojo',PF=[-.08,.95,.25],PB=[-.2,.9,.25];
 const pk=(p,o)=>{if(!o.aF){p.aF=PF.slice();p.gF=0;}if(!o.aB){p.aB=PB.slice();p.gB=0;}return p;};
 const GP=o=>pk(Q(s,o),o),GA=o=>pk(Q('air',o),o),GC=o=>pk(CR(s,o),o);
 MOVES.gojo={
 L1:{cls:'L',d:.24,k:[[0,'stance'],[.05,GP({fx:[16,-12],y:8,lean:-.12,kF:[1.1,-1.9,0]}),'o'],[.09,GP({fx:[14,-10],y:6,lean:-.3,kF:[1.62,-.08,0],pt:1}),'s'],[.24,'stance','io']],
   rm:[[0,0],[.09,10,0,'s'],[.24,12]],hits:[H_(.05,.11,{seg:'lF',r:12,dmg:28,hs:.26,kb:110,fx:'blunt'})],can:[.07,.22]},
 L2:{cls:'L',d:.28,k:[[0,GP({fx:[14,-10],y:6,lean:-.3,kF:[1.62,-.08,0],pt:1})],[.06,GP({fx:[18,-8],y:10,lean:-.2,kF:[1.3,-2.0,0]}),'o'],
   [.11,GP({fx:[18,-6],y:8,lean:-.48,ch:-.1,kF:[2.0,-.06,0],pt:1}),'s'],[.28,'stance','io']],
   rm:[[0,0],[.11,14,0,'s'],[.28,16]],hits:[H_(.06,.13,{seg:'lF',r:12,dmg:30,hs:.28,kb:140,fx:'blunt'})],can:[.08,.26]},
 L3:{cls:'L',d:.46,k:[[0,'stance'],[.1,GP({fx:[14,-8],y:14,lean:.1,kF:[.9,-2.2,0]}),'o'],
   [.17,GP({fx:[14,-4],y:10,lean:-.6,ch:-.2,kF:[2.35,-.02,0],pt:1}),'s'],[.3,GP({fx:[14,-4],y:12,lean:-.55,ch:-.15,kF:[2.2,-.1,0],pt:1}),'o'],[.46,'stance','io']],
   rm:[[0,0],[.17,22,0,'s'],[.46,26]],hits:[H_(.11,.2,{seg:'lF',r:13,dmg:48,kb:290,hs:.42,fx:'blunt'})],can:[.15,.38]},
 H:{cls:'H',d:.5,k:[[0,'stance'],[.14,GP({fx:[20,-24],y:14,lean:-.2,aF:[.2,2.3,0],gF:2}),'o'],
   [.2,GP({fx:[44,-26],y:18,lean:.35,aF:[1.58,0,0],gF:2}),'s'],[.34,GP({fx:[44,-26],y:18,lean:.33,aF:[1.55,.05,0],gF:2}),'o'],[.5,'stance','io']],
   rm:[[0,0],[.14,-4],[.2,26,0,'s'],[.5,28]],hits:[H_(.15,.23,{seg:'aF',r:18,dmg:80,kb:320,hs:.5,fx:'palm'})],hot:[.1,.34],can:[.2,.44],
   on:[[.19,f=>{const p=trailSeg(f)[1];ring(p[0],p[1],GOJO_BLUE,8,80,.28,5,.3);}]]},
 FH:{cls:'H',d:.6,k:[[0,'stance'],[.2,GP({fx:[14,-6],y:6,lean:-.35,ch:-.1,kF:[3.0,-.05,0],pt:1}),'o'],
   [.3,GP({fx:[16,-6],y:18,lean:.3,kF:[1.05,-.1,0],pt:.6}),'i2'],[.4,GP({fx:[40,-10],y:30,lean:.35}),'o'],[.6,'stance','io']],
   rm:[[0,0],[.2,10],[.3,30,0,'i2'],[.6,32]],hits:[H_(.22,.32,{seg:'lF',r:14,dmg:70,lvl:'ovh',kb:200,hs:.46,fx:'blunt'})],can:[.32,.5]},
 cL:{cls:'L',d:.22,crouch:1,k:[[0,'crouch'],[.04,GC({kF:[1.0,-1.6,0]}),'o'],[.08,GC({fx:[40,-24],lean:.2,kF:[1.45,-.1,0],pt:1}),'s'],[.22,'crouch','io']],
   rm:[[0,0],[.08,8,0,'s'],[.22,8]],hits:[H_(.04,.1,{seg:'lF',r:11,dmg:24,lvl:'low',hs:.22,kb:90,fx:'blunt'})],can:[.06,.2]},
 cH:{cls:'H',d:.52,crouch:1,k:[[0,'crouch'],[.08,GC({y:52,lean:.5,kF:[.6,-2.0,0]}),'o'],
   [.17,GP({fx:[20,-28],y:64,lean:.55,ch:.1,kF:[1.58,-.02,0],pt:1}),'s'],[.32,GP({fx:[20,-28],y:64,lean:.55,ch:.1,kF:[1.5,-.06,0],pt:1}),'o'],[.52,'crouch','io']],
   rm:[[0,0],[.17,10,0,'s'],[.52,10]],hits:[H_(.11,.26,{seg:'lF',r:13,dmg:64,lvl:'low',kd:1,kb:160,hs:.6,fx:'blunt'})],can:[.26,.42],on:[[.12,f=>dust(f.x+50*f.face,8,f.face,.8)]]},
 jL:{cls:'L',air:1,d:.3,k:[[0,'jump'],[.05,GA({lF:[1.5,-2.5,0],lB:[.1,-.9,0]}),'o'],[.1,GA({lean:.2,lF:[1.95,-2.3,0],lB:[.1,-.9,0]}),'s'],[.3,GA({lF:[1.8,-2.3,0]}),'o']],
   hits:[H_(.05,.16,{seg:'lF',r:14,dmg:36,lvl:'ovh',hs:.34,fx:'blunt'})],can:[.08,.3]},
 jH:{cls:'H',air:1,d:.46,k:[[0,'jump'],[.1,GA({lean:-.2,lF:[.6,-2.2,0],lB:[.2,-1.2,0]}),'o'],
   [.16,GA({lean:.3,lF:[1.0,-.05,0],lB:[-.3,-1.6,0],pt:1}),'s'],[.46,GA({lean:.3,lF:[.95,-.1,0],lB:[-.3,-1.6,0],pt:1}),'o']],
   hits:[H_(.1,.3,{seg:'lF',r:15,dmg:60,lvl:'ovh',hs:.46,spike:1,fx:'blunt'})],can:[.16,.46]},
 // BLUE — two fingers out: a point in space that everything falls toward
 S:{cls:'S',d:.5,k:[[0,'stance'],[.1,GP({fx:[18,-18],y:8,lean:-.1,aF:[.6,1.6,0],gF:2}),'o'],[.16,GP({fx:[26,-18],y:10,lean:.1,aF:[1.75,.15,0],gF:2}),'s'],
   [.38,GP({fx:[26,-18],y:10,lean:.1,aF:[1.7,.2,0],gF:2}),'l'],[.5,'stance','io']],rm:[[0,0],[.16,8,0,'s'],[.5,8]],hot:[.08,.4],on:[[.16,f=>gojoBlue(f)]]},
 // RED — the same thing, reversed: it throws you away
 FS:{cls:'S',d:.54,k:[[0,'stance'],[.1,GP({fx:[18,-24],y:14,lean:-.2,aF:[-.3,1.9,0],gF:1}),'o'],[.18,GP({fx:[46,-26],y:18,lean:.35,aF:[1.6,0,0],gF:1}),'s'],
   [.4,GP({fx:[46,-26],y:18,lean:.33,aF:[1.58,.05,0],gF:1}),'l'],[.54,'stance','io']],rm:[[0,0],[.1,-4],[.18,24,0,'s'],[.54,26]],hot:[.08,.42],on:[[.18,f=>gojoRed(f)]]},
 // INFINITY — a raised palm; anything that touches him never arrives
 BS:{cls:'S',d:.62,k:[[0,'stance'],[.05,GP({fx:[14,-16],y:4,lean:-.15,hd:-.15,aF:[1.75,.35,0],gF:1}),'o'],[.5,GP({fx:[14,-16],y:4,lean:-.15,hd:-.15,aF:[1.72,.4,0],gF:1}),'l'],[.62,'stance','io']],
   ctr:[.03,.5],hot:[.03,.5],onCtr:(g,a,pt,proj)=>infinity(g,a,pt,proj),on:[[.03,f=>infinityFX(f)]]},
 // the answer, after Infinity catches something
 CT:{cls:'S',d:.5,k:[[0,GP({fx:[14,-16],y:4,lean:-.15,aF:[1.75,.35,0],gF:1})],[.08,GP({fx:[40,-24],y:14,lean:.3,aF:[1.6,0,0],gF:2}),'s'],
   [.3,GP({fx:[40,-24],y:14,lean:.3,aF:[1.58,.05,0],gF:2}),'o'],[.5,'stance','io']],rm:[[0,0],[.08,50,0,'s'],[.5,54]],inv:[0,.36],hot:[0,.34],
   hits:[H_(.06,.16,{seg:'aF',r:26,dmg:70,kb:480,lift:380,kd:1,hs:.6,fx:'palm'})],on:[[.08,f=>{const p=trailSeg(f)[1];ring(p[0],p[1],GOJO_RED,8,120,.3,6);SFX.boom&&SFX.boom(.5);}]]},
 U:{cls:'U',d:.5,k:[[0,'stance'],[.06,GP({fx:[14,-16],y:8,lean:.1}),'o'],[.16,GP({fx:[36,-20],y:12,lean:.3,aF:[1.55,.1,0],gF:1}),'s'],[.5,'stance','io']],
   rm:[[0,0],[.06,0],[.14,210,0,'o'],[.5,214]],ghost:[.06,.13],after:[.05,.16],inv:[.04,.2],thru:[.04,.2],flip:1,
   hits:[H_(.13,.24,{seg:'path',r:52,dmg:40,cine:1,hs:1,kb:0})]},
 };}

/* ---------------- GOKU ---------------- */
const GOKU_SIL='#c2d4f2',GOKU_KI='#7fbcff',GOKU_AURA='#a9c6ff';
ROSTER.push({id:'goku',name:'GOKU',title:'Ultra Instinct',col:GOKU_SIL,
  h:1.02,w:1.06,hair:'goku',loose:1,sash:1,bands:1,aura:1,dodge:1,eyes:'calm',wep:'none',stance:'mui',move:'run',stage:'monastery',
  hp:960,spd:1.14,pow:1.08,
  bio:'His body moves before he thinks. He finds this very funny.'});
SPECIAL.goku={kind:'limited',from:'2026-09-28',to:'2026-11-09',keep:1};
SNAMES.goku=['KI BLAST','INSTANT TRANSMISSION','DRAGON FIST'];ULT_NAMES.goku='KAMEHAMEHA';
PREF.goku=120;ZONER.goku=.3;LPOSE.goku='loose';

/* ---------------- stance: upright and loose, front hand open ---------------- */
SD.mui={fx:[18,-16],y:5,lean:.02,ch:0,hd:.02,aF:[.3,.9,0],aB:[.1,.7,0],gF:2,gB:2};STANCE.mui=SP(SD.mui);
BLK.mui={};
WIN.goku=SP({fx:[10,-12],y:3,lean:-.04,hd:.12,aF:[.06,.2,0],aB:[-.02,.25,0],gF:2,gB:2});

/* ---------------- the dodge ----------------
   Five ways out of the way, all with the hands low and loose:
   0 sway back · 1 slip under · 2 step back · 3 lift the front leg over a low one · 4 low sway */
const DG=[
  Q('mui',{fx:[26,-14],y:8,lean:-.42,ch:-.16,hd:-.2,aF:[.28,.5,0],aB:[-.2,.45,0],gF:2,gB:2}),
  Q('mui',{fx:[28,-22],y:26,lean:.62,ch:.2,hd:-.4,aF:[.25,.5,0],aB:[-.3,.4,0],gF:2,gB:2}),
  Q('mui',{fx:[6,-36],y:14,lean:-.22,ch:-.08,hd:-.05,aF:[.45,.7,0],aB:[-.1,.4,0],gF:2,gB:2}),
  Q('mui',{fx:[12,-22],y:10,lean:-.18,hd:-.05,aF:[.5,.8,0],aB:[-.2,.4,0],gF:2,gB:2,kF:[1.35,-2.0,0]}),
  Q('mui',{fx:[26,-32],y:40,lean:-.05,ch:-.15,hd:-.1,aF:[.35,.6,0],aB:[-.2,.5,0],gF:2,gB:2}),
];
/* called from applyHit instead of a block: no chip, no pushback on the attacker, nothing for them to cancel from */
function uiDodge(a,d,H,pt,proj,push){
  const low=H.lvl==='low',crouch=!!d.in.d,hi=pt[1]<d.y-125;
  d.ghosts.push({pose:copyPose(d.pose),x:d.x,y:d.y+d.ry,face:d.face,t:0,ui:1,l:.42});
  d.dodgeN=(d.dodgeN||0)+1;const n=d.dodgeN;
  d.dodgeV=crouch?(low?3:4):hi?(n%2?0:1):(n%2?1:0);
  setSt(d,'block',.035);d.stun=Math.max(.14,H.bs*.8);d.crouch=crouch?1:0;d.t=0;
  d.vx=push*Math.min(520,300+H.kb*.5);d.ghostT=.08;
  d.meter=Math.min(100,d.meter+H.dmg*.1);a.meter=Math.min(100,a.meter+H.dmg*.03);
  hitstop=Math.max(hitstop,.025);
  uiWhiff(pt[0],pt[1],push);   // the way the hit was travelling
  nz(.18,{f0:1400,f1:4200,q:.9,g:.07,a:.02});tn(.35,{w:'sine',f0:2350+hash(n)*500,f1:2600+hash(n)*500,g:.022,wet:1});
  if(proj){proj.spent=1;return 0;}   // it flies on past him
  return 2;
}
/* the pose while a dodge plays out: into it fast, then settling back */
function uiPose(f,dt){const p=DG[f.dodgeV||0],k=clamp(f.t/Math.max(.1,f.stun+f.t),0,1);return mixPose(p,f.P.stance,E.i(clamp((k-.55)/.45,0,1))*.6);}
/* holding back with something coming: the body already weaving, the way it does in the emote */
function uiWeave(f,dt,low){const t=gameT*3.1+f.side*1.3,a=Math.sin(t),b=Math.sin(t*.5+1.1),P=f.P;
  let p=low?mixPose(P.crouch,DG[4],.55+.3*a):mixPose(mixPose(DG[0],DG[2],.5+.5*b),P.stance,.35+.3*Math.abs(a));
  if(!low&&b<-.7)p=mixPose(p,DG[1],(-b-.7)/.3*.5);
  f.weaveT=(f.weaveT||0)+dt;if(f.weaveT>.11){f.weaveT=0;f.ghosts.push({pose:copyPose(p),x:f.x,y:f.y+f.ry,face:f.face,t:0,ui:1,l:.3});}
  return p;}

/* ---------------- moves ---------------- */
{const s='mui',GP=o=>Q(s,o),GA=o=>Q('air',o),GC=o=>CR(s,o);
 const itPose=GP({fx:[14,-16],y:4,lean:-.04,hd:.08,aF:[2.55,2.5,0],gF:2,aB:[.08,.3,0],gB:0});
 MOVES.goku={
 L1:{cls:'L',d:.2,k:[[0,'stance'],[.04,GP({lean:.04,aF:[.3,1.9,0],gF:0,aB:[.35,1.6]}),'o'],[.08,GP({fx:[34,-24],lean:.28,aF:[1.58,0,0],gF:0,aB:[.2,1.9]}),'s'],[.2,'stance','io']],
   rm:[[0,0],[.08,12,0,'s'],[.2,14]],hits:[H_(.04,.1,{seg:'aF',dmg:26,hs:.26,kb:110,fx:'blunt'})],can:[.06,.18]},
 L2:{cls:'L',d:.26,k:[[0,GP({fx:[34,-24],lean:.28,aF:[1.58,0,0],gF:0,aB:[.2,1.9]})],[.05,GP({lean:.02,aF:[.3,2.0,0],gF:0,aB:[-.3,1.8,0]}),'o'],
   [.1,GP({fx:[38,-22],lean:.42,ch:.1,aB:[1.55,0,0],gB:0,aF:[.3,2.0,0],gF:0}),'s'],[.26,'stance','io']],
   rm:[[0,0],[.1,14,0,'s'],[.26,16]],hits:[H_(.05,.12,{seg:'aB',dmg:30,hs:.28,kb:140,fx:'blunt'})],can:[.08,.24]},
 L3:{cls:'L',d:.44,k:[[0,'stance'],[.1,GP({fx:[14,-8],y:16,lean:-.3,aF:[.9,1.6,0],gF:0,aB:[.6,1.9],kF:[1.0,-2.3,0]}),'o'],
   [.16,GP({fx:[14,-4],y:10,lean:-.55,ch:-.2,aF:[-.6,.5,0],gF:0,aB:[-1.0,.5,0],kF:[2.1,-.02,0],pt:1}),'s'],[.28,GP({fx:[14,-4],y:12,lean:-.5,ch:-.15,aF:[-.55,.5,0],gF:0,aB:[-.95,.5,0],kF:[1.95,-.1,0],pt:1}),'o'],[.44,'stance','io']],
   rm:[[0,0],[.16,20,0,'s'],[.44,24]],after:[.1,.2],hits:[H_(.11,.19,{seg:'lF',r:13,dmg:48,kb:290,hs:.42,fx:'blunt'})],can:[.14,.38]},
 H:{cls:'H',d:.52,k:[[0,'stance'],[.12,GP({fx:[22,-30],y:22,lean:-.15,aF:[-.3,2.2,0],gF:0,aB:[.6,1.6]}),'o'],
   [.18,GP({fx:[58,-30],y:26,lean:.6,ch:.12,aF:[1.58,0,0],gF:0,aB:[-.6,1.0]}),'s'],[.34,GP({fx:[58,-30],y:26,lean:.58,ch:.1,aF:[1.55,.05,0],gF:0,aB:[-.5,1.0]}),'o'],[.52,'stance','io']],
   rm:[[0,0],[.12,-6],[.18,44,0,'s'],[.52,48]],after:[.1,.22],hits:[H_(.13,.21,{seg:'aF',r:16,dmg:82,kb:340,hs:.5,fx:'blunt'})],hot:[.1,.34],can:[.2,.44],
   on:[[.17,f=>{const p=trailSeg(f)[1];ring(p[0],p[1],GOKU_SIL,10,90,.3,4,.3);}]]},
 FH:{cls:'H',d:.6,k:[[0,'stance'],[.2,GP({fx:[14,-6],y:6,lean:-.35,ch:-.1,aF:[.9,1.5,0],aB:[-.6,1.0],kF:[3.0,-.05,0],pt:1}),'o'],
   [.3,GP({fx:[16,-6],y:18,lean:.3,aF:[.4,1.4,0],aB:[-.5,1],kF:[1.05,-.1,0],pt:.6}),'i2'],[.4,GP({fx:[40,-10],y:30,lean:.4,aF:[.4,1.4,0],aB:[-.5,1]}),'o'],[.6,'stance','io']],
   rm:[[0,0],[.2,10],[.3,30,0,'i2'],[.6,32]],hits:[H_(.22,.32,{seg:'lF',r:14,dmg:70,lvl:'ovh',kb:200,hs:.46,fx:'blunt'})],can:[.32,.5]},
 cL:{cls:'L',d:.22,crouch:1,k:[[0,'crouch'],[.04,GC({aF:[.4,1.8,0],gF:0}),'o'],[.08,GC({fx:[36,-24],lean:.5,aF:[1.3,0,0],gF:0}),'s'],[.22,'crouch','io']],
   rm:[[0,0],[.08,8,0,'s'],[.22,8]],hits:[H_(.04,.1,{seg:'aF',dmg:24,lvl:'low',hs:.22,kb:90,fx:'blunt'})],can:[.06,.2]},
 cH:{cls:'H',d:.5,crouch:1,k:[[0,'crouch'],[.08,GC({y:52,lean:.5,aF:[.6,.5,0],aB:[.2,.6],kF:[.6,-2.0,0]}),'o'],
   [.16,GP({fx:[20,-28],y:64,lean:.55,ch:.1,aF:[.35,.2,0],gF:2,aB:[-.3,.4],kF:[1.58,-.02,0],pt:1}),'s'],[.3,GP({fx:[20,-28],y:64,lean:.55,ch:.1,aF:[.35,.2,0],gF:2,aB:[-.3,.4],kF:[1.5,-.06,0],pt:1}),'o'],[.5,'crouch','io']],
   rm:[[0,0],[.16,10,0,'s'],[.5,10]],after:[.08,.18],hits:[H_(.1,.25,{seg:'lF',r:13,dmg:64,lvl:'low',kd:1,kb:160,hs:.6,fx:'blunt'})],can:[.25,.4],on:[[.12,f=>dust(f.x+50*f.face,8,f.face,.8)]]},
 jL:{cls:'L',air:1,d:.3,k:[[0,'jump'],[.05,GA({lF:[1.6,-2.6,0],lB:[.1,-.9,0],aF:[.5,1.8,0],aB:[-.6,.8]}),'o'],[.1,GA({lean:.2,lF:[1.95,-2.6,0],lB:[.1,-.9,0],aF:[.5,1.8,0],aB:[-.6,.8]}),'s'],[.3,GA({lF:[1.8,-2.5,0],lB:[.1,-.9,0],aF:[.5,1.8,0]}),'o']],
   hits:[H_(.05,.16,{seg:'lF',r:14,dmg:36,lvl:'ovh',hs:.34,fx:'blunt'})],can:[.08,.3]},
 jH:{cls:'H',air:1,d:.44,k:[[0,'jump'],[.1,GA({lean:-.25,aF:[3.0,.6,0],aB:[2.9,.7,0],gF:0,gB:0,lF:[.9,-1.6,0],lB:[.2,-1.0,0]}),'o'],
   [.16,GA({lean:.35,aF:[1.25,.1,0],aB:[1.15,.2,0],gF:0,gB:0,lF:[.9,-1.6,0],lB:[.1,-1.0,0]}),'s'],[.44,GA({lean:.35,aF:[1.15,.15,0],aB:[1.05,.2,0],gF:0,gB:0,lF:[.9,-1.6,0],lB:[.1,-1.0,0]}),'o']],
   hits:[H_(.12,.3,{seg:'aF',r:18,dmg:62,lvl:'ovh',hs:.46,spike:1,fx:'blunt'})],can:[.18,.44]},
 // KI BLAST — one open palm, one quick shot
 S:{cls:'S',d:.44,k:[[0,'stance'],[.08,GP({fx:[20,-24],y:12,lean:-.1,aF:[-.4,1.6,0],gF:1,aB:[.4,1.4]}),'o'],[.13,GP({fx:[38,-24],y:14,lean:.3,aF:[1.55,0,0],gF:1,aB:[-.3,1.0]}),'s'],
   [.3,GP({fx:[38,-24],y:14,lean:.3,aF:[1.52,.05,0],gF:1,aB:[-.3,1.0]}),'l'],[.44,'stance','io']],rm:[[0,0],[.13,10,0,'s'],[.44,12]],hot:[.08,.3],on:[[.13,f=>kiBlast(f)]]},
 // INSTANT TRANSMISSION — two fingers to the forehead, gone, and already behind you
 FS:{cls:'S',d:.62,k:[[0,'stance'],[.08,itPose,'o'],[.22,itPose,'l'],[.3,GP({fx:[52,-28],y:24,lean:.55,ch:.1,aF:[1.6,.05,0],gF:1,aB:[-.4,1.0]}),'s'],
   [.46,GP({fx:[52,-28],y:24,lean:.52,ch:.1,aF:[1.56,.08,0],gF:1,aB:[-.4,1.0]}),'o'],[.62,'stance','io']],
   rm:[[0,0],[.28,0],[.32,22,0,'s'],[.62,26]],ghost:[.2,.28],inv:[.16,.32],thru:[.16,.36],hot:[.26,.46],
   hits:[H_(.29,.38,{seg:'aF',r:18,dmg:76,kb:360,lift:300,kd:1,hs:.55,fx:'palm'})],on:[[.2,f=>itVanish(f)],[.27,f=>itAppear(f)]]},
 // DRAGON FIST — a rising punch that goes through anything on the way up
 BS:{cls:'S',d:.66,k:[[0,'stance'],[.05,GP({fx:[24,-24],y:36,lean:.35,aF:[.2,2.2,0],gF:0,aB:[-.3,1.2]}),'o'],
   [.16,GA({lean:-.15,aF:[2.95,.1,0],gF:0,aB:[-.6,.9,0],lF:[1.3,-2.2,0],lB:[.1,-.8,0],pt:.9}),'s'],[.36,GA({lean:-.1,aF:[2.9,.15,0],gF:0,aB:[-.5,.9,0],lF:[1.1,-1.9,0],lB:[.2,-.9,0],pt:.9}),'l'],
   [.56,GP({y:30,lean:.3}),'i'],[.66,'stance','io']],
   rm:[[0,0,0],[.05,0,0],[.16,26,-150,'s'],[.36,22,-140,'l'],[.56,18,0,'i'],[.66,18,0]],inv:[0,.14],hot:[.05,.4],after:[.05,.3],
   hits:[H_(.06,.24,{seg:'aF',r:18,dmg:90,lift:1000,kd:'launch',hs:.8,kb:90,fx:'blunt'})],on:[[.08,f=>dragonFX(f)]]},
 U:{cls:'U',d:.56,k:[[0,'stance'],[.1,GP({fx:[20,-34],y:26,lean:-.1,aF:[-.3,2.0,0],gF:1,aB:[.5,1.4]}),'o'],[.18,GP({fx:[56,-34],y:28,lean:.55,aF:[1.55,0,0],gF:1,aB:[-.4,1.0]}),'s'],[.56,'stance','io']],
   rm:[[0,0],[.1,0],[.18,150,0,'s'],[.56,152]],after:[.08,.22],inv:[.06,.2],
   hits:[H_(.1,.24,{seg:'aF',r:26,dmg:40,cine:1,hs:1,kb:0})]},
 };}

/* ---------------- YUJI ---------------- */
const YUJI_COL='#ff4f6d',YUJI_CE='#7fc8ff';
ROSTER.push({id:'yuji',name:'YUJI',title:'The Vessel',col:YUJI_COL,
  h:1.0,w:1.04,hair:'yuji',hoodie:1,collar:1,eyes:'slit',wep:'none',stance:'brawl',move:'run',stage:'dusk',
  hp:1000,spd:1.1,pow:1.06,
  bio:'Hits hard, hits twice, and once in a while hits so hard the air turns black.'});
SPECIAL.yuji={kind:'limited',from:'2026-10-01',to:'2026-11-16',keep:1};
SNAMES.yuji=['DIVERGENT FIST','MANJI KICK','RISING KNEE'];ULT_NAMES.yuji='BLACK FLASH';ULT_NOTE.yuji='ANY PUNCH CAN BE A BLACK FLASH';
PREF.yuji=105;ZONER.yuji=.05;LPOSE.yuji='guard';

/* ---------------- stance: up on his toes, fists loose and high ---------------- */
SD.brawl={fx:[24,-22],y:12,lean:.16,ch:.06,hd:.1,aF:[.9,1.95,0],aB:[.62,2.15,0]};STANCE.brawl=SP(SD.brawl);
BLK.brawl={aF:[1.3,2.5,0],aB:[1.1,2.55,0]};
WIN.yuji=SP({fx:[12,-12],y:3,lean:-.02,hd:-.12,aF:[1.45,2.55,0],aB:[.08,.3,0]});

/* ---------------- BLACK FLASH ----------------
   a crit on any hit marked crit. 8% to start, +5% per hit already in the combo (up to six), +12% for every
   Black Flash he has landed this round, never above 55%. */
CRIT.yuji=(a,d,H,pt)=>{
  if(a.bfRound!==GAME.round){a.bfRound=GAME.round;a.bfZone=0;}
  const chance=Math.min(.55,.08+.05*Math.min(6,Math.max(0,a.combo-1))+.12*(a.bfZone||0));
  if(rnd()>=chance)return 1;
  a.bfZone=(a.bfZone||0)+1;a.meter=Math.min(100,a.meter+25);
  blackFlashFX(pt[0],pt[1],sgn(d.x-a.x)||a.face,a);
  return 2.5;
};
/* ---------------- moves ---------------- */
{const s='brawl',GP=o=>Q(s,o),GA=o=>Q('air',o),GC=o=>CR(s,o);
 const dfWind=GP({fx:[20,-30],y:22,lean:-.05,aF:[-.4,2.2,0],gF:0,aB:[1.0,2.3,0]}),dfHit=GP({fx:[54,-28],y:24,lean:.55,ch:.12,aF:[1.58,0,0],gF:0,aB:[.5,2.3,0]});
 MOVES.yuji={
 L1:{cls:'L',d:.2,k:[[0,'stance'],[.04,GP({lean:.1,aF:[.6,2.1,0],aB:[.6,2.2]}),'o'],[.08,GP({fx:[34,-22],lean:.32,aF:[1.58,0,0],aB:[.5,2.3]}),'s'],[.2,'stance','io']],
   rm:[[0,0],[.08,12,0,'s'],[.2,14]],hits:[H_(.04,.1,{seg:'aF',dmg:28,hs:.26,kb:110,fx:'blunt',crit:1})],can:[.06,.18]},
 L2:{cls:'L',d:.26,k:[[0,GP({fx:[34,-22],lean:.32,aF:[1.58,0,0],aB:[.5,2.3]})],[.05,GP({lean:.06,aF:[.6,2.2,0],aB:[-.2,2.0,0]}),'o'],
   [.1,GP({fx:[40,-20],lean:.48,ch:.12,aB:[1.55,0,0],aF:[.5,2.3,0]}),'s'],[.26,'stance','io']],
   rm:[[0,0],[.1,16,0,'s'],[.26,18]],hits:[H_(.05,.12,{seg:'aB',dmg:32,hs:.28,kb:140,fx:'blunt',crit:1})],can:[.08,.24]},
 L3:{cls:'L',d:.44,k:[[0,'stance'],[.1,GP({fx:[14,-8],y:16,lean:-.3,aF:[1.0,2.0,0],aB:[.8,2.2],kF:[1.0,-2.3,0]}),'o'],
   [.16,GP({fx:[14,-4],y:10,lean:-.55,ch:-.2,aF:[.2,1.6,0],aB:[-.4,1.2,0],kF:[2.1,-.02,0],pt:1}),'s'],[.28,GP({fx:[14,-4],y:12,lean:-.5,ch:-.15,aF:[.2,1.6,0],aB:[-.4,1.2,0],kF:[1.95,-.1,0],pt:1}),'o'],[.44,'stance','io']],
   rm:[[0,0],[.16,22,0,'s'],[.44,26]],hits:[H_(.11,.19,{seg:'lF',r:13,dmg:50,kb:290,hs:.42,fx:'blunt'})],can:[.14,.38]},
 H:{cls:'H',d:.52,k:[[0,'stance'],[.12,GP({fx:[22,-30],y:20,lean:-.12,aF:[-.3,2.2,0],aB:[.9,2.3]}),'o'],
   [.18,GP({fx:[56,-30],y:24,lean:.6,ch:.12,aF:[1.58,0,0],aB:[.4,2.3]}),'s'],[.34,GP({fx:[56,-30],y:24,lean:.58,ch:.1,aF:[1.55,.05,0],aB:[.4,2.3]}),'o'],[.52,'stance','io']],
   rm:[[0,0],[.12,-6],[.18,40,0,'s'],[.52,44]],hits:[H_(.13,.21,{seg:'aF',r:16,dmg:80,kb:330,hs:.5,fx:'blunt',crit:1})],hot:[.1,.34],can:[.2,.44]},
 FH:{cls:'H',d:.6,k:[[0,'stance'],[.2,GP({fx:[14,-6],y:6,lean:-.35,ch:-.1,aF:[1.0,2.0,0],aB:[.4,1.6],kF:[3.0,-.05,0],pt:1}),'o'],
   [.3,GP({fx:[16,-6],y:18,lean:.3,aF:[.8,2.0,0],aB:[.4,1.6],kF:[1.05,-.1,0],pt:.6}),'i2'],[.4,GP({fx:[40,-10],y:30,lean:.4}),'o'],[.6,'stance','io']],
   rm:[[0,0],[.2,10],[.3,30,0,'i2'],[.6,32]],hits:[H_(.22,.32,{seg:'lF',r:14,dmg:72,lvl:'ovh',kb:200,hs:.46,fx:'blunt'})],can:[.32,.5]},
 cL:{cls:'L',d:.22,crouch:1,k:[[0,'crouch'],[.04,GC({aF:[.6,2.0,0]}),'o'],[.08,GC({fx:[36,-24],lean:.5,aF:[1.35,0,0]}),'s'],[.22,'crouch','io']],
   rm:[[0,0],[.08,8,0,'s'],[.22,8]],hits:[H_(.04,.1,{seg:'aF',dmg:24,lvl:'low',hs:.22,kb:90,fx:'blunt',crit:1})],can:[.06,.2]},
 cH:{cls:'H',d:.5,crouch:1,k:[[0,'crouch'],[.08,GC({y:52,lean:.5,aF:[.6,1.6,0],aB:[.4,1.8],kF:[.6,-2.0,0]}),'o'],
   [.16,GP({fx:[20,-28],y:64,lean:.55,ch:.1,aF:[.5,1.4,0],aB:[.2,1.6],kF:[1.58,-.02,0],pt:1}),'s'],[.3,GP({fx:[20,-28],y:64,lean:.55,ch:.1,aF:[.5,1.4,0],aB:[.2,1.6],kF:[1.5,-.06,0],pt:1}),'o'],[.5,'crouch','io']],
   rm:[[0,0],[.16,10,0,'s'],[.5,10]],hits:[H_(.1,.25,{seg:'lF',r:13,dmg:64,lvl:'low',kd:1,kb:160,hs:.6,fx:'blunt'})],can:[.25,.4],on:[[.12,f=>dust(f.x+50*f.face,8,f.face,.8)]]},
 jL:{cls:'L',air:1,d:.3,k:[[0,'jump'],[.05,GA({lF:[1.6,-2.6,0],lB:[.1,-.9,0],aF:[.8,2.0,0],aB:[.4,2.0]}),'o'],[.1,GA({lean:.2,lF:[1.95,-2.6,0],lB:[.1,-.9,0],aF:[.8,2.0,0],aB:[.4,2.0]}),'s'],[.3,GA({lF:[1.8,-2.5,0],lB:[.1,-.9,0]}),'o']],
   hits:[H_(.05,.16,{seg:'lF',r:14,dmg:36,lvl:'ovh',hs:.34,fx:'blunt'})],can:[.08,.3]},
 jH:{cls:'H',air:1,d:.44,k:[[0,'jump'],[.1,GA({lean:-.2,aF:[2.6,1.2,0],aB:[.6,2.0,0],lF:[.9,-1.6,0],lB:[.2,-1.0,0]}),'o'],
   [.16,GA({lean:.4,aF:[1.0,.05,0],aB:[.4,2.0,0],lF:[.9,-1.6,0],lB:[.1,-1.0,0]}),'s'],[.44,GA({lean:.4,aF:[.95,.1,0],aB:[.4,2.0,0],lF:[.9,-1.6,0],lB:[.1,-1.0,0]}),'o']],
   hits:[H_(.12,.3,{seg:'aF',r:18,dmg:62,lvl:'ovh',hs:.46,spike:1,fx:'blunt',crit:1})],can:[.18,.44]},
 // DIVERGENT FIST — the fist, then the cursed energy a beat behind it
 S:{cls:'S',d:.58,k:[[0,'stance'],[.1,dfWind,'o'],[.16,dfHit,'s'],[.4,GP({fx:[54,-28],y:24,lean:.55,ch:.1,aF:[1.55,.05,0],gF:0,aB:[.5,2.3,0]}),'l'],[.58,'stance','io']],
   rm:[[0,0],[.1,-4],[.16,44,0,'s'],[.58,46]],hot:[.1,.42],after:[.1,.18],
   hits:[H_(.12,.2,{seg:'aF',r:17,dmg:46,kb:60,hs:.55,stop:.08,fx:'blunt',crit:1})],
   on:[[.33,f=>{if(!f.landed)return;const o=opp(f);if(o.st!=='hit')return;const c=CU.chest(o);divergentFX(c[0],c[1],f.face);
       applyHit(f,o,{cls:'S',dmg:44,kb:380,lift:260,kd:1,hs:.6,stop:.1,fx:'blunt',crit:1},c);}]]},
 // MANJI KICK — in fast, and round
 FS:{cls:'S',d:.62,k:[[0,'stance'],[.08,GP({fx:[30,-30],y:30,lean:.5,aF:[-1.0,.6,0],aB:[-1.2,.5,0]}),'o'],
   [.2,GP({fx:[16,-4],y:12,lean:-.5,ch:-.2,aF:[.2,1.4,0],aB:[-.6,1.0,0],kF:[2.2,-.02,0],pt:1}),'s'],[.38,GP({fx:[16,-4],y:12,lean:-.48,ch:-.15,aF:[.2,1.4,0],aB:[-.6,1.0,0],kF:[2.1,-.08,0],pt:1}),'o'],[.62,'stance','io']],
   rm:[[0,0],[.08,40],[.2,130,0,'s'],[.62,136]],after:[.06,.24],hot:[.06,.42],
   hits:[H_(.16,.3,{seg:'lF',r:16,dmg:80,kb:420,lift:300,kd:1,hs:.55,fx:'blunt'})]},
 // RISING KNEE — straight up through whatever is above him
 BS:{cls:'S',d:.62,k:[[0,'stance'],[.05,GP({fx:[24,-24],y:34,lean:.35,aF:[.8,2.2,0],aB:[.6,2.3]}),'o'],
   [.16,GA({lean:-.1,aF:[.5,2.4,0],aB:[.3,2.4,0],lF:[2.0,-2.5,0],lB:[.1,-.6,0],pt:.9}),'s'],[.34,GA({lean:-.05,aF:[.5,2.4,0],aB:[.3,2.4,0],lF:[1.8,-2.4,0],lB:[.1,-.7,0],pt:.9}),'l'],
   [.52,GP({y:30,lean:.3}),'i'],[.62,'stance','io']],
   rm:[[0,0,0],[.05,0,0],[.16,22,-140,'s'],[.34,18,-130,'l'],[.52,14,0,'i'],[.62,14,0]],inv:[0,.14],hot:[.05,.38],
   hits:[H_(.06,.22,{seg:'lF',r:18,dmg:88,lift:980,kd:'launch',hs:.8,kb:90,fx:'blunt'})]},
 U:{cls:'U',d:.56,k:[[0,'stance'],[.1,dfWind,'o'],[.18,dfHit,'s'],[.56,'stance','io']],
   rm:[[0,0],[.1,0],[.18,150,0,'s'],[.56,152]],after:[.08,.22],inv:[.06,.2],
   hits:[H_(.1,.24,{seg:'aF',r:26,dmg:40,cine:1,hs:1,kb:0})]},
 };}

/* ---------------- NARUTO ---------------- */
const NARUTO_COL='#ffa31a',NARUTO_RS='#7fd0ff';
ROSTER.push({id:'naruto',name:'NARUTO',title:'The Loudest Ninja',col:NARUTO_COL,
  h:.98,w:1.0,hair:'naruto',headband:1,collar:1,eyes:'slit',wep:'none',stance:'ninja',move:'run',stage:'bamboo',
  hp:980,spd:1.14,pow:1.02,
  bio:'Never gives up, never goes back on his word, and never once has fought alone.'});
SPECIAL.naruto={kind:'limited',from:'2026-10-01',to:'2026-11-16',keep:1};
SNAMES.naruto=['RASENGAN','SHADOW CLONES','SUBSTITUTION'];ULT_NAMES.naruto='RASENGAN';
PREF.naruto=140;ZONER.naruto=.35;LPOSE.naruto='stand';

/* ---------------- stance: low, wide, one hand out ---------------- */
SD.ninja={fx:[28,-30],y:24,lean:.32,ch:.1,hd:-.05,aF:[.75,1.65,0],aB:[.1,.7,0],gF:2,gB:2};STANCE.ninja=SP(SD.ninja);
BLK.ninja={aF:[1.3,2.4,0],aB:[1.05,2.5,0]};
WIN.naruto=SP({fx:[10,-12],y:2,lean:-.06,hd:-.18,aF:[2.95,.2,0],aB:[.15,.4,0]});

/* ---------------- moves ---------------- */
{const s='ninja',GP=o=>Q(s,o),GA=o=>Q('air',o),GC=o=>CR(s,o);
 const seal=GP({fx:[18,-22],y:12,lean:.05,hd:.05,aF:[.75,2.25,0],gF:2,aB:[.85,2.15,0],gB:2});
 const palm=GP({fx:[48,-30],y:24,lean:.48,ch:.08,aF:[1.55,0,0],gF:1,aB:[1.35,.45,0],gB:1});
 MOVES.naruto={
 L1:{cls:'L',d:.2,k:[[0,'stance'],[.04,GP({lean:.2,aF:[.7,1.8,0],gF:0,aB:[.3,1.0]}),'o'],[.08,GP({fx:[38,-28],lean:.42,aF:[1.58,0,0],gF:0,aB:[.2,1.0]}),'s'],[.2,'stance','io']],
   rm:[[0,0],[.08,12,0,'s'],[.2,14]],hits:[H_(.04,.1,{seg:'aF',dmg:26,hs:.26,kb:110,fx:'blunt'})],can:[.06,.18]},
 L2:{cls:'L',d:.26,k:[[0,GP({fx:[38,-28],lean:.42,aF:[1.58,0,0],gF:0})],[.05,GP({lean:.2,aF:[.5,1.8,0],gF:0,aB:[-.3,1.6,0],gB:0}),'o'],
   [.1,GP({fx:[42,-24],lean:.5,ch:.12,aB:[1.55,0,0],gB:0,aF:[.4,1.8,0],gF:0}),'s'],[.26,'stance','io']],
   rm:[[0,0],[.1,14,0,'s'],[.26,16]],hits:[H_(.05,.12,{seg:'aB',dmg:30,hs:.28,kb:140,fx:'blunt'})],can:[.08,.24]},
 L3:{cls:'L',d:.44,k:[[0,'stance'],[.1,GP({fx:[14,-8],y:16,lean:-.3,aF:[.9,1.6,0],aB:[.5,1.4],kF:[1.0,-2.3,0]}),'o'],
   [.16,GP({fx:[14,-4],y:10,lean:-.55,ch:-.2,aF:[-.4,.6,0],aB:[-.8,.5,0],kF:[2.1,-.02,0],pt:1}),'s'],[.28,GP({fx:[14,-4],y:12,lean:-.5,ch:-.15,aF:[-.4,.6,0],aB:[-.8,.5,0],kF:[1.95,-.1,0],pt:1}),'o'],[.44,'stance','io']],
   rm:[[0,0],[.16,20,0,'s'],[.44,24]],hits:[H_(.11,.19,{seg:'lF',r:13,dmg:48,kb:290,hs:.42,fx:'blunt'})],can:[.14,.38]},
 H:{cls:'H',d:.54,k:[[0,'stance'],[.12,GP({fx:[22,-32],y:26,lean:-.1,aF:[-.4,2.1,0],gF:0,aB:[.7,1.4]}),'o'],
   [.18,GP({fx:[58,-32],y:28,lean:.62,ch:.12,aF:[1.58,0,0],gF:0,aB:[-.6,1.0]}),'s'],[.34,GP({fx:[58,-32],y:28,lean:.6,ch:.1,aF:[1.55,.05,0],gF:0,aB:[-.5,1.0]}),'o'],[.54,'stance','io']],
   rm:[[0,0],[.12,-6],[.18,44,0,'s'],[.54,48]],hits:[H_(.13,.21,{seg:'aF',r:16,dmg:80,kb:330,hs:.5,fx:'blunt'})],hot:[.1,.34],can:[.2,.44]},
 FH:{cls:'H',d:.6,k:[[0,'stance'],[.2,GP({fx:[14,-6],y:6,lean:-.35,ch:-.1,aF:[.9,1.5,0],aB:[-.6,1.0],kF:[3.0,-.05,0],pt:1}),'o'],
   [.3,GP({fx:[16,-6],y:18,lean:.3,aF:[.4,1.4,0],aB:[-.5,1],kF:[1.05,-.1,0],pt:.6}),'i2'],[.4,GP({fx:[40,-10],y:30,lean:.4}),'o'],[.6,'stance','io']],
   rm:[[0,0],[.2,10],[.3,30,0,'i2'],[.6,32]],hits:[H_(.22,.32,{seg:'lF',r:14,dmg:70,lvl:'ovh',kb:200,hs:.46,fx:'blunt'})],can:[.32,.5]},
 cL:{cls:'L',d:.22,crouch:1,k:[[0,'crouch'],[.04,GC({aF:[.6,1.8,0],gF:0}),'o'],[.08,GC({fx:[36,-24],lean:.5,aF:[1.35,0,0],gF:0}),'s'],[.22,'crouch','io']],
   rm:[[0,0],[.08,8,0,'s'],[.22,8]],hits:[H_(.04,.1,{seg:'aF',dmg:24,lvl:'low',hs:.22,kb:90,fx:'blunt'})],can:[.06,.2]},
 cH:{cls:'H',d:.5,crouch:1,k:[[0,'crouch'],[.08,GC({y:52,lean:.5,aF:[.6,.5,0],aB:[.2,.6],kF:[.6,-2.0,0]}),'o'],
   [.16,GP({fx:[20,-28],y:64,lean:.55,ch:.1,aF:[.35,.2,0],gF:2,aB:[-.3,.4],kF:[1.58,-.02,0],pt:1}),'s'],[.3,GP({fx:[20,-28],y:64,lean:.55,ch:.1,aF:[.35,.2,0],gF:2,aB:[-.3,.4],kF:[1.5,-.06,0],pt:1}),'o'],[.5,'crouch','io']],
   rm:[[0,0],[.16,10,0,'s'],[.5,10]],hits:[H_(.1,.25,{seg:'lF',r:13,dmg:64,lvl:'low',kd:1,kb:160,hs:.6,fx:'blunt'})],can:[.25,.4],on:[[.12,f=>dust(f.x+50*f.face,8,f.face,.8)]]},
 jL:{cls:'L',air:1,d:.3,k:[[0,'jump'],[.05,GA({lF:[1.6,-2.6,0],lB:[.1,-.9,0],aF:[.5,1.8,0],aB:[-.6,.8]}),'o'],[.1,GA({lean:.2,lF:[1.95,-2.6,0],lB:[.1,-.9,0],aF:[.5,1.8,0],aB:[-.6,.8]}),'s'],[.3,GA({lF:[1.8,-2.5,0],lB:[.1,-.9,0]}),'o']],
   hits:[H_(.05,.16,{seg:'lF',r:14,dmg:36,lvl:'ovh',hs:.34,fx:'blunt'})],can:[.08,.3]},
 jH:{cls:'H',air:1,d:.46,k:[[0,'jump'],[.1,GA({lean:-.2,lF:[.6,-2.2,0],lB:[.2,-1.2,0],aF:[.9,1.6,0],aB:[-.5,.8]}),'o'],
   [.16,GA({lean:.3,lF:[1.0,-.05,0],lB:[-.3,-1.6,0],aF:[.3,1.2,0],aB:[-1.2,.6],pt:1}),'s'],[.46,GA({lean:.3,lF:[.95,-.1,0],lB:[-.3,-1.6,0],aF:[.3,1.2,0],aB:[-1.2,.6],pt:1}),'o']],
   hits:[H_(.1,.3,{seg:'lF',r:15,dmg:60,lvl:'ovh',hs:.46,spike:1,fx:'blunt'})],can:[.16,.46]},
 // RASENGAN — in fast with the sphere out in front, grinding, then it throws you
 S:{cls:'S',d:.66,k:[[0,'stance'],[.1,GP({fx:[22,-32],y:22,lean:.1,aF:[.9,1.6,0],gF:1,aB:[1.0,1.5,0],gB:1}),'o'],[.2,palm,'s'],[.46,palm,'l'],[.66,'stance','io']],
   rm:[[0,0],[.1,0],[.2,110,0,'s'],[.46,120],[.66,124]],hot:[.08,.5],
   hits:[H_(.18,.38,{seg:'aF',r:24,dmg:11,multi:.07,hs:.32,kb:12,stop:.03,fx:'rasen'}),H_(.4,.46,{seg:'aF',r:28,dmg:46,kb:520,lift:300,kd:1,hs:.6,stop:.1,fx:'rasen'})],
   on:[[.04,f=>{SFX.charge&&SFX.charge(.4);effs.push({t:0,l:.5,glow:1,d(c,p){if(f.st!=='move'||f.mk!=='S')return;const h=trailSeg(f)[1];rasenganFX(c,h[0]+12*f.face,h[1],lerp(8,22,E.o(Math.min(1,p*3))),gameT,1);}});}],
       [.4,f=>{if(f.landed){const h=trailSeg(f)[1];ring(h[0],h[1],NARUTO_RS,10,140,.4,6);ring(h[0],h[1],'#ffffff',6,80,.25,3);SFX.boom&&SFX.boom(.6);}}]]},
 // SHADOW CLONES — the seal, a puff of smoke, and two of him running in
 FS:{cls:'S',d:.5,k:[[0,'stance'],[.08,seal,'o'],[.36,seal,'l'],[.5,'stance','io']],hot:[.08,.36],
   on:[[.24,f=>{if(PROJ.filter(p=>p.own===f&&p.kind==='clone').length>=2)return;shadowClone(f,0);shadowClone(f,1);}]]},
 // SUBSTITUTION — hit him now and you hit a log
 BS:{cls:'S',d:.55,k:[[0,'stance'],[.04,seal,'o'],[.45,seal,'l'],[.55,'stance','io']],
   ctr:[.04,.45],hot:[.04,.45],onCtr:(g,a,pt,proj)=>substitute(g,a,pt,proj),on:[[.04,f=>{tn(.25,{w:'triangle',f0:900,f1:1300,g:.03});}]]},
 // the kick from behind, after a substitution
 CT:{cls:'S',d:.46,k:[[0,GP({fx:[20,-24],y:20,lean:.3})],[.08,GP({fx:[14,-4],y:10,lean:-.55,ch:-.2,aF:[-.4,.6,0],aB:[-.8,.5,0],kF:[2.1,-.02,0],pt:1}),'s'],
   [.26,GP({fx:[14,-4],y:12,lean:-.5,ch:-.15,aF:[-.4,.6,0],aB:[-.8,.5,0],kF:[1.95,-.1,0],pt:1}),'o'],[.46,'stance','io']],
   rm:[[0,0],[.08,30,0,'s'],[.46,34]],inv:[0,.22],hot:[0,.3],
   hits:[H_(.06,.16,{seg:'lF',r:18,dmg:70,kb:460,lift:320,kd:1,hs:.6,fx:'blunt'})]},
 U:{cls:'U',d:.56,k:[[0,'stance'],[.1,GP({fx:[20,-34],y:26,lean:-.1,aF:[-.3,2.0,0],gF:1,aB:[.5,1.4]}),'o'],[.18,palm,'s'],[.56,'stance','io']],
   rm:[[0,0],[.1,0],[.18,150,0,'s'],[.56,152]],after:[.08,.22],inv:[.06,.2],
   hits:[H_(.1,.24,{seg:'aF',r:26,dmg:40,cine:1,hs:1,kb:0})]},
 };}

