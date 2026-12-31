/* =======================================================================
   LIFE — secondary motion on top of the key poses.
   Shots and moves say where a body is and which key pose it holds. This adds the motion a held
   key cannot: a body knocked flying rolls and flails, a new hurt pose lands as a recoil, a landing
   gives, a body carried across the floor in one pose leans into it and strides, one carried through
   the air tilts into its path, and one holding still breathes, shifts its weight, and trembles when
   it is charged up. It never changes where a body is, only how it holds itself.
   ======================================================================= */
const LIVE_HURT=['hurtH','hurtM','hurtL','tumble','fall','thrown'];
function poseNear(a,b){let d=Math.abs(a.lean-b.lean)+Math.abs(a.ch-b.ch)+Math.abs(a.hd-b.hd)+Math.abs((a.rot||0)-(b.rot||0))+Math.abs((a.y||0)-(b.y||0))*.02;
  for(const k of['aF','aB','lF','lB'])for(let i=0;i<3;i++)d+=Math.abs((a[k][i]||0)-(b[k][i]||0));return d<.004;}
function liveKind(f,p){const P=f.P;if(p===P.down)return 'down';for(const k of LIVE_HURT)if(p===P[k])return 'hurt';return '';}
function livePose(f,dt,kindOver){
  const L=f.live||(f.live={base:null,out:null,key:null,px:f.x,py:f.y+f.ry,vx:0,vy:0,spin:0,kick:0,land:0,held:0,air:0,step:0,shk:0,st:'',stt:0,ph:hash(f.side*7.3+(f.ch.h*13|0))*TAU});
  if(!(dt>0)||!f.pose)return;
  const fresh=f.pose!==L.out;           // a shot or a move set a pose this frame
  let kick=0;
  if(fresh){if(kindOver===undefined&&f.pose!==L.key&&liveKind(f,f.pose)==='hurt')kick=1;
    if(f.pose!==L.base&&!(L.base&&poseNear(f.pose,L.base)))L.held=0;else L.held+=dt;   // the same key rebuilt every frame is still a hold
    L.key=f.pose;L.base=f.pose;}else L.held+=dt;
  if(kindOver==='hurt'&&f.st==='hit'&&(L.st!=='hit'||f.t<L.stt))kick=Math.max(kick,.8);L.st=f.st;L.stt=f.t;
  const base=L.base,x=f.x,y=f.y+f.ry,rvx=(x-L.px)/dt,rvy=(y-L.py)/dt;L.px=x;L.py=y;
  if(Math.hypot(rvx,rvy)>4000){L.vx=0;L.vy=0;}else{const k=Math.min(1,dt*14);L.vx=lerp(L.vx,rvx,k);L.vy=lerp(L.vy,rvy,k);}   // a cut or a teleport is not motion
  const sp=Math.hypot(L.vx,L.vy),airb=y<-6,kind=kindOver!==undefined?kindOver:liveKind(f,base),t=gameT,ph=L.ph,out=copyPose(base);
  // knocked flying: a backward roll, arms and legs everywhere
  if(airb&&kind==='hurt'&&sp>60){L.spin+=clamp(L.vx*f.face,-1400,1400)*.0045*dt;L.air=Math.min(1,L.air+dt*6);}
  else{L.air=Math.max(0,L.air-dt*6);L.spin=lerp(L.spin,Math.round(L.spin/TAU)*TAU,Math.min(1,dt*9));}
  if(Math.abs(L.spin)>1e-3)out.rot=(out.rot||0)+L.spin;
  if(L.air>0){out.yw=(out.yw||0)+Math.sin(L.spin*.7+ph)*.55*L.air;out.rl=(out.rl||0)+Math.sin(L.spin*.9+ph*2)*.3*L.air;}
  if(L.air>0){const a=L.air;out.aF[0]+=Math.sin(t*13+ph)*.55*a;out.aB[0]+=Math.sin(t*11+ph+1.7)*.55*a;out.aF[1]+=Math.sin(t*9+ph)*.3*a;
    out.lF[0]+=Math.sin(t*10+ph+.6)*.4*a;out.lB[0]+=Math.sin(t*8+ph+2.1)*.4*a;out.hd+=Math.sin(t*7+ph)*.2*a;}
  // landing: the body gives
  if(L.wasAir&&!airb)L.land=1;L.wasAir=airb;
  if(L.land>0){out.y+=10*L.land;out.lean+=.12*L.land;L.land=Math.max(0,L.land-dt*5);}
  // a hit lands: recoil, head snapping back
  if((f.shk||0)>L.shk+.03)kick=Math.max(kick,.7);L.shk=f.shk||0;
  // several signs of the same hit arrive a frame or two apart: they are one recoil, not a twitch
  if(kick>0&&(gameT-(L.kT===undefined?-9:L.kT)>.12||kick>L.kick+.4)){L.kick=Math.max(L.kick,kick);L.kT=gameT;}
  if(L.kick>0){const k=L.kick;out.lean-=.32*k;out.ch-=.18*k;out.hd-=.5*k;out.aF[0]-=.7*k;out.aB[0]-=.6*k;out.tw=(out.tw||0)-.35*k;out.hy=(out.hy||0)-.5*k;L.kick*=Math.exp(-dt*10);if(L.kick<.01)L.kick=0;}
  const carried=L.held>.05||kindOver==='move';
  // carried along the floor in one pose: lean into it and stride
  if(!airb&&kind!=='hurt'&&kind!=='down'&&sp>140&&carried&&!f.hotNow){const k=Math.min(1,(sp-140)/500),dir=Math.sign(L.vx)*f.face;L.step+=sp*dt/46;
    out.lean+=.16*dir*k;out.hd-=.06*dir*k;const s=Math.sin(L.step*PI);out.tw=(out.tw||0)+s*.22*k;out.lF[0]+=s*.32*k;out.lB[0]-=s*.32*k;out.y-=Math.abs(s)*3*k;}
  // carried through the air in one pose: tilt into the path, legs trailing
  if(airb&&kind!=='hurt'&&sp>140&&carried&&!f.hotNow){const k=Math.min(1,(sp-140)/600),dir=Math.sign(L.vx)*f.face;out.lean+=.2*dir*k;out.lF[0]-=.25*k;out.lB[0]-=.35*k;out.aB[0]-=.2*k;out.hd+=Math.sin(t*6+ph)*.04;}
  // holding still: breathe, shift weight, reel if hurt, tremble if charged
  if(sp<20&&L.held>.12&&kindOver!=='move'){const k=Math.min(1,(L.held-.12)*4),b=Math.sin(t*2.4+ph),w=Math.sin(t*.9+ph*1.3);
    if(kind==='down')out.ch+=b*.03*k;
    else{out.y+=b*1.6*k;out.ch+=b*.025*k;out.aF[0]+=b*.04*k;out.aB[0]-=b*.03*k;out.hd+=Math.sin(t*.7+ph)*.05*k;out.lean+=w*.025*k;out.tw=(out.tw||0)+w*.05*k;out.hy=(out.hy||0)+Math.sin(t*.53+ph*2)*.07*k;
      if(kind==='hurt'){out.lean+=Math.sin(t*2.6+ph)*.05*k;out.hd+=Math.sin(t*2.1+ph)*.08*k;}}}
  L.out=out;f.pose=out;
}

