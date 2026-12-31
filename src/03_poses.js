/* =======================================================================
   POSE LIBRARY — silhouettes read through negative space, so every stance
   keeps limbs off the torso and the weapon clear of the body.
   Weapon angles (wa/wb) are absolute: 0 down, PI/2 forward, PI up.
   ======================================================================= */
const SD={
 blade   :{fx:[28,-26],y:18,lean:.36,ch:.12,hd:.3,aF:[.62,.55,.2],aB:[-.25,.4,.2],wa:1.3,gB:1},
 assassin:{fx:[24,-28],y:22,lean:.42,ch:.1,hd:.05,aF:[1.1,1.6,-.2],aB:[.7,1.8,-.3],wa:-.45,wb:-.8},
 heavy   :{fx:[30,-30],y:14,lean:.15,ch:.05,hd:.1,aF:[.55,.75,0],aB:[.9,1.1,0],wa:-2.72},
 monk    :{fx:[30,-30],y:20,lean:.1,ch:-.05,hd:0,aF:[1.35,.35,.15],aB:[.35,2.2,0],gF:2,gB:0},
 caster  :{fx:[14,-16],y:4,lean:-.04,hd:-.05,aF:[.5,.45,-.15],aB:[.9,1.9,-.3],wa:2.1,gB:1},
 reaper  :{fx:[16,-18],y:6,lean:.16,ch:.08,hd:.2,aF:[.95,1.15,0],aB:[.45,1.3,0],wa:2.55,gB:1},
 boxer   :{fx:[24,-24],y:14,lean:.22,ch:.12,hd:.2,aF:[1.0,2.1,0],aB:[.85,2.2,0]},
 lancer  :{fx:[28,-30],y:18,lean:.2,ch:.05,hd:.05,aF:[1.2,.35,-.2],aB:[.55,1.25,-.1],wa:1.62},
};
const STANCE={};for(const k in SD)STANCE[k]=SP(SD[k]);
/* airborne base (no feet on the ground) */
const AIR={y:-6,lean:.15,lF:[1.2,-1.9,0],lB:[.3,-1.4,0],pt:.9};
/* Q: a pose from a base (stance name, 'air', or raw def) with overrides.
   Arm angles given here are ABSOLUTE (0 = hanging, PI/2 = pointing forward);
   kF/kB set a kicking leg directly instead of planting it.                  */
function Q(base,o){
  const b=Object.assign({},base==='air'?AIR:typeof base==='string'?SD[base]:base);
  const r=Object.assign(b,o),l2=(r.lean||0)+(r.ch||0);
  if(o.aF)r.aF=[o.aF[0]+l2,o.aF[1],o.aF[2]||0];
  if(o.aB)r.aB=[o.aB[0]+l2,o.aB[1],o.aB[2]||0];
  if(base==='air'||(typeof base==='object'&&!b.fx&&!o.fx))delete r.fx;
  const p=SP(r);
  if(o.kF)p.lF=o.kF.slice();if(o.kB)p.lB=o.kB.slice();
  return p;
}
const POSE={
 idle  :SP({fx:[14,-14],y:3}),
 crouch:SP({fx:[26,-24],y:40,lean:.35,ch:.15,hd:-.1,aF:[1.2,1.6,0],aB:[.9,1.8,0]}),
 crouchB:SP({fx:[24,-26],y:40,lean:.2,ch:.1,hd:.1,aF:[1.9,1.9,.2],aB:[1.6,2.0,0],gF:1}),
 block : SP({fx:[20,-22],y:12,lean:-.12,ch:-.05,hd:.15,aF:[1.9,2.1,.2],aB:[1.7,2.2,0],gF:1}),
 prejump:SP({fx:[18,-18],y:26,lean:.35,aF:[-.8,.6,0],aB:[-.9,.5,0]}),
 jump  : P({y:-6,lean:.12,aF:[-1.4,.7,0],aB:[-1.7,.6,0],lF:[1.2,-2.1,0],lB:[.35,-1.4,0],pt:.9}),
 fall  : P({y:-2,lean:-.02,aF:[-2.2,.5,0],aB:[-2.5,.4,0],lF:[.5,-.8,0],lB:[-.3,-.6,0],pt:.7}),
 land  : SP({fx:[24,-22],y:30,lean:.35,aF:[-.6,.8,0],aB:[.6,1.0,0]}),
 dashF : P({y:6,lean:.55,ch:.1,hd:-.3,aF:[-1.3,.5,0],aB:[-1.6,.4,0],lF:[1.3,-1.0,0],lB:[-.95,-1.2,0],pt:.6}),
 dashB : P({y:-6,lean:-.3,hd:.2,aF:[.9,1.2,0],aB:[1.2,1.0,0],lF:[.6,-1.5,0],lB:[.2,-1.2,0],pt:.9}),
 hurtH : P({y:4,lean:-.45,ch:-.25,hd:-.6,aF:[-.8,.8,0],aB:[-1.2,.6,0],lF:[.35,-.3,0],lB:[-.25,-.4,0],gF:1,gB:1}),
 hurtM : Object.assign(SP({fx:[2,-30],y:14,lean:.42,ch:.4,hd:.42,aF:[.35,1.25,0],aB:[.75,1.5,0],gF:1,gB:1}),{x:-15}),
 hurtL : SP({fx:[8,-18],y:12,lean:-.2,hd:.2,aF:[-.6,.7,0],aB:[-.9,.6,0],gF:1,gB:1}),
 tumble: P({lean:-.8,ch:-.3,hd:-.5,aF:[-2.6,.4,0],aB:[-.5,.8,0],lF:[-.3,-1.0,0],lB:[.9,-.4,0],gF:1,gB:1,pt:.8}),
 down  : P({rot:-1.52,y:78,hd:.25,aF:[-2.7,.3,0],aB:[-3,.2,0],lF:[.2,-.3,0],lB:[.05,-.2,0],gF:1,gB:1,pt:.7}),
 kneel : SP({fx:[26,-30],y:44,lean:.45,hd:-.1,aF:[.4,.6,0],aB:[.9,1.0,0],gF:1}),
 tuck  : P({y:-14,lean:.35,ch:.25,hd:.35,aF:[1.0,1.9,0],aB:[.8,2.0,0],lF:[2.1,-2.5,0],lB:[1.8,-2.4,0],pt:.8}),
 recover:P({y:-4,lean:.3,aF:[-1.2,.4,0],aB:[1.7,.5,0],lF:[1.0,-2.0,0],lB:[.4,-1.8,0],pt:.8}),
 thrown: P({rot:-2.4,y:10,lean:-.4,aF:[-2.8,.3,0],aB:[-2,.4,0],lF:[.6,-.4,0],lB:[-.4,-.8,0],gF:1,gB:1}),
 grab  : SP({fx:[26,-24],y:14,lean:.4,aF:[1.55,.25,0],aB:[1.35,.5,0],gF:1,gB:1}),
 taunt : SP({fx:[12,-12],y:2,lean:-.08,hd:-.25,aF:[-.3,.2,0],aB:[.2,.3,0]}),
};
/* defensive arm/weapon overlays per stance (applied to block + crouch-block) */
const BLK={
 blade   :{aF:[1.2,1.9,0],aB:[.9,2.0,0],wa:3.05},
 assassin:{aF:[1.2,2.1,0],aB:[1.0,2.3,0],wa:2.6,wb:3.5},
 heavy   :{aF:[1.25,1.35,0],aB:[.95,1.55,0],wa:3.0},
 monk    :{},
 caster  :{aF:[1.25,.95,0],aB:[1.0,1.5,0],wa:3.0},
 reaper  :{aF:[1.25,1.1,0],aB:[.9,1.6,0],wa:3.1},
 boxer   :{aF:[1.35,2.55,0],aB:[1.15,2.6,0]},
 lancer  :{aF:[1.2,1.2,0],aB:[.95,1.6,0],wa:3.05},
};
/* victory poses (per fighter), absolute weapon angles */
const WIN={
 ashen  :SP({fx:[12,-14],y:4,lean:.18,hd:.4,aF:[.25,.1,0],aB:[.1,.2,0],wa:-1.3}),
 vex    :SP({fx:[10,-12],y:2,lean:-.05,hd:-.1,aF:[-.2,2.5,.3],aB:[.3,.4,0],wa:-.15,wb:.45}),
 goliath:SP({fx:[26,-26],y:6,lean:-.1,hd:-.3,aF:[-2.8,.25,0],aB:[.6,1.5,0],wa:-2.45}),
 sol    :SP({fx:[4,-6],y:2,lean:0,hd:.25,aF:[1.2,1.9,.3],aB:[1.2,1.9,.3],gF:2,gB:2}),
 morrow :SP({fx:[10,-12],y:2,lean:-.1,hd:-.2,aF:[.4,.3,0],aB:[-2.5,.4,0],wa:2.2,gB:1}),
 grim   :SP({fx:[12,-14],y:2,lean:.05,hd:.35,aF:[.4,.6,0],aB:[.1,.3,0],wa:3.3,gB:1}),
 bolt   :SP({fx:[14,-14],y:2,lean:-.05,hd:-.2,aF:[-2.9,.3,0],aB:[.6,1.8,0]}),
 rin    :SP({fx:[10,-8],y:0,lean:-.05,hd:-.15,aF:[.1,.2,0],aB:[.9,1.9,0],wa:1.85}),
};
/* per-fighter pose sets: generic poses keep the fighter's stance grip on the weapon */
const _A3=(p,a)=>p[a][0]-(p.lean+p.ch)+p[a][1]+(p[a][2]||0);
function poseSet(ch){
  if(ch._poses)return ch._poses;
  const st=STANCE[ch.stance],gF=_A3(st,'aF')-st.wa,gB=_A3(st,'aB')-(st.wb||0),out={stance:st,win:WIN[ch.id]||st};
  for(const k in POSE){const p=copyPose(POSE[k]);p.wa=_A3(p,'aF')-gF;p.wb=_A3(p,'aB')-gB;out[k]=p;}
  const cr=SP(Object.assign({},SD[ch.stance],{fx:[26,-24],y:40,lean:.35,ch:.15,hd:-.1}));out.crouch=cr;
  const bo=BLK[ch.stance]||{};
  for(const k of['block','crouchB']){const b=POSE[k],l2=b.lean+b.ch,p=copyPose(out[k]);
    if(bo.aF)p.aF=[bo.aF[0]+l2,bo.aF[1],bo.aF[2]];if(bo.aB)p.aB=[bo.aB[0]+l2,bo.aB[1],bo.aB[2]];
    if(bo.wa!==undefined)p.wa=bo.wa;if(bo.wb!==undefined)p.wb=bo.wb;
    if(ch.wep!=='none'&&ch.wep!=='gauntlets')p.gF=3;out[k]=p;}
  ch._poses=out;return out;
}
POSEFN=(n,f)=>{const s=poseSet(f.ch);return s[n]||s.stance;};
