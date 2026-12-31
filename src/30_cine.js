/* =======================================================================
   CINE — cutscenes: shot lists played in story time on the real set, with
   a camera that can go anywhere.
   Each shot: {d, speed:[[t,scale,ease]..] (story-time ramp), bg (a drawBack
   description, a function of (S,t,u) that returns one, or nothing for the
   stage), enter(S,C), upd(u,t,S,dt), fx(S,t,u,dt) (once bodies are posed),
   ev:[[t,fn]], imp:[[t0,t1,kind]] (two-tone impact frames), post(X,u,t,S)}
   Real time = story time / speed, so a slow-motion beat is just a low key.
   ======================================================================= */
let CINE=null,FLASH=null;
function puppet(ch,side){const p=mkFighter(ch,side||0,'none');p.st='cine';p.M=MOVES[ch.id];return p;}
function resettle(f){if(f.rig){f.rig.yc=null;if(f.rig.cloth)f.rig.cloth.first=1;}f.wtr=[];f.wt2=[];f.eyeTr=[[],[]];f.live=null;}
const POST0={flash:0,tint:0,dark:0,sat:1,radial:0,speed:0,exposure:1,bloom:1,ca:0,imp:null,back:0,backC:'#000000'};
function playCine(C){
  CINE=Object.assign({i:0,t:0,rt:0,S:{},extra:[]},C);
  for(const f of FTR){f.st='cine';f.ghosts.length=0;f.alpha=1;f.hot=0;f.ry=0;f.wtr=[];f.wt2=[];f.ex=0;f.dis=0;}
  PROJ.length=0;enterShot();
}
function enterShot(){const C=CINE,sh=C.shots[C.i];sh._ev=new Set();Object.assign(POST,POST0);cam.free=null;cam.yaw=0;cam.pitch=.03;cam.roll=0;cam.fov=.5;cam.tz=0;
  if(sh.fresh){parts.length=0;effs.length=0;}
  for(const f of cineActors()){f.auraK=0;f.dis=0;f.tintC=null;f.faceSet=null;f.look=null;f.talk=0;f.ctrail=null;f.z=f.z||0;}
  if(sh.enter)sh.enter(C.S,C);if(!sh.keep)for(const f of cineActors())resettle(f);C.cut=1;}
function cineActors(){return[...(CINE.back||[]),...FTR.filter(f=>!f.hide),...CINE.extra];}
function updCine(rdt){
  const C=CINE;if(!C)return 0;const sh=C.shots[C.i];
  const sp=sh.speed?Math.max(.005,tk(C.t,sh.speed)):1,dt=rdt*sp;
  C.t+=dt;C.rt+=rdt;gameT+=dt;C.dt=dt;
  if(sh.ev)sh.ev.forEach((e,k)=>{if(!sh._ev.has(k)&&C.t>=e[0]){sh._ev.add(k);e[1](C.S,C);}});
  if(sh.upd)sh.upd(Math.min(1,C.t/sh.d),C.t,C.S,dt,C);
  for(const f of cineActors())livePose(f,dt);
  for(const f of cineActors()){for(let i=f.ghosts.length-1;i>=0;i--){f.ghosts[i].t+=dt;if(f.ghosts[i].t>(f.ghosts[i].l||.26))f.ghosts.splice(i,1);}
    if(f.ghostT>0){f.ghostT-=dt;f.ghostAcc=(f.ghostAcc||0)+dt;if(f.ghostAcc>.03){f.ghostAcc=0;f.ghosts.push({pose:copyPose(f.pose),x:f.x,y:f.y+f.ry,z:f.z,face:f.face,t:0});}}
    if(f.flash>0)f.flash-=dt;if(f.shk>0)f.shk-=dt;}
  updFX(dt);tickTimers(dt);updCamFX(rdt);if(STG)updStage(dt);
  if(C.t>=sh.d){if(sh.exit)sh.exit(C.S,C);C.i++;C.t=0;if(C.i>=C.shots.length){endCine();return dt;}enterShot();const n=C.shots[C.i];if(n.upd)n.upd(0,0,C.S,0,C);}
  return dt;
}
function endCine(){const C=CINE;for(const c of C.extra)c.busy=0;CINE=null;Object.assign(POST,POST0);cam.roll=0;cam.free=null;
  for(const f of FTR){f.alpha=1;f.hot=0;f.hide=0;f.ghosts.length=0;f.z=0;f.auraK=0;f.dis=0;f.veil=0;f.noShadow=0;f.tintC=null;f.faceSet=null;f.look=null;f.talk=0;f.ctrail=null;resettle(f);if(f.st==='cine'){f.st='idle';f.t=0;f.y=0;f.ry=0;f.ground=1;f.mv=null;}}
  if(C.done)C.done(C.S,C);}
function skipCine(){const C=CINE;AU.skip=true;try{let n=0;while(CINE===C&&n++<4000)updCine(.05);}finally{AU.skip=false;}}
function renderCine(rdt){
  const C=CINE,sh=C.shots[C.i],u=Math.min(1,C.t/sh.d);
  const im=sh.imp&&sh.imp.find(q=>C.t>=q[0]&&C.t<q[1]),ik=im?im[2]:sh.impDyn?sh.impDyn(C.S,C.t):null,imp=ik?IMPK(ik,C,sh):null;
  let bg=typeof sh.bg==='function'?sh.bg(C.S,C.t,u):sh.bg;if(bg==='stage')bg=null;
  renderWorld(C.dt||0,cineActors(),{bg,imp,extra:sh.solid?p=>sh.solid(p,C.S,C.t,u):null});
  X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over';
  if(sh.post&&!imp)sh.post(X,u,C.t,C.S);
  if(C.movie)moviePost(C,sh);
  if(C.title&&C.rt<2.4)drawCineTitle(C);
  C.cut=0;
}
function IMPK(k,C,sh){const col=(sh&&sh.impCol)||(C.A&&C.A.ch.col)||'#ffffff';
  return k==='b'?{bg:'#000000',ink:'#ffffff'}:k==='a'?{bg:col,ink:'#000000'}:k==='ai'?{bg:'#000000',ink:col}:{bg:'#ffffff',ink:'#000000'};}
/* the name of the technique, set letter by letter */
function drawCineTitle(C){
  const t=C.rt-.12,out=clamp((2.1-t)*3,0,1);if(t<0||out<=0)return;
  const s=US(),x=V.W*.06,y=V.H*.8,col=C.A.ch.col;X.save();X.textBaseline='alphabetic';X.textAlign='left';
  X.globalAlpha=out*clamp(t*4,0,1);X.font=`700 ${Math.round(11*s)}px ${UIF}`;X.fillStyle=col;let px=x;for(const c of (C.pre||C.A.ch.name)){X.fillText(c,px,y-30*s);px+=X.measureText(c).width+4*s;}
  X.font=`800 italic ${Math.round(38*s)}px ${UIF}`;px=x;[...C.title].forEach((c,i)=>{const k=E.o(clamp((t-.1-i*.022)*5,0,1));if(k>0){X.globalAlpha=out*k;X.fillStyle=k<.8?mixC(col,'#ffffff',k):'#ffffff';X.fillText(c,px+(1-k)*36*s,y+4*s);}px+=X.measureText(c).width+1.5*s;});
  const w=(px-x)*E.o(clamp(t*2.2,0,1));X.globalAlpha=out;X.fillStyle=col;X.beginPath();X.moveTo(x,y+14*s);X.lineTo(x+w,y+14*s);X.lineTo(x+w-5*s,y+17*s);X.lineTo(x-5*s,y+17*s);X.fill();X.restore();
}

/* ---------------- shot helpers ---------------- */
const CU={
  at(f,x,y,face,z){f.x=x;f.y=y||0;f.z=z||0;f.ry=0;f.vx=f.vy=0;if(face)f.face=face;f.ghosts.length=0;f.lx=x;f.ly=f.y;},
  clip(f,k,mt){const m=typeof k==='string'?f.M[k]:k;f.pose=clipPose(m,Math.min(mt,m.d),f);},
  /* the fight camera's terms: centre, zoom, roll, plus an orbit round that centre */
  cam(x,y,z,roll,yaw,pitch){cam.free=null;cam.x=x;cam.y=y;cam.z=z;cam.roll=roll||0;cam.yaw=yaw||0;cam.pitch=pitch===undefined?.03:pitch;cam.fov=.5;cam.tz=0;},
  lerpCam(a,b,u){const q=i=>lerp(a[i]||0,b[i]||0,u);CU.cam(q(0),q(1),q(2),q(3),q(4),lerp(a[5]===undefined?.03:a[5],b[5]===undefined?.03:b[5],u));},
  /* a free camera: from where, at what (fight coordinates, z toward us), lens, tilt */
  eye(e,a,fov,roll){cam.free={eye:[e[0],Math.max(5,-e[1]),e[2]||0],at:[a[0],-a[1],a[2]||0],fov:fov||.6,roll:roll||0};},
  /* the same, by orbit: az 0 looks from the front of the stage, + from the right; el up */
  orb(p,d,az,el,fov,roll){const c=Math.cos(el),t=gameT*.9;az+=Math.sin(t)*.006;el+=Math.cos(t*.8)*.004;CU.eye([p[0]+d*Math.sin(az)*c,p[1]-d*Math.sin(el),(p[2]||0)+d*Math.cos(az)*c],p,fov,roll);},
  /* glide between two orbits: [p,d,az,el,fov,roll] */
  glide(a,b,u){CU.orb(vlerp([...a[0],0].slice(0,3),[...b[0],0].slice(0,3),u),lerp(a[1],b[1],u),lerp(a[2],b[2],u),lerp(a[3],b[3],u),lerp(a[4]||.6,b[4]||.6,u),lerp(a[5]||0,b[5]||0,u));},
  head(f){const K=fSkel(f),p=toWorld(f,K,K.head);return[p[0],p[1],f.z||0];},
  chest(f){const K=fSkel(f),p=toWorld(f,K,K.chest);return[p[0],p[1],f.z||0];},
  hand(f){return trailSeg(f)[1];},
  hand3(f,s,fwd){const R=f.rig;if(R&&R.ok)return hand3(R,s||'F',fwd||0);const h=trailSeg(f)[1];return[h[0],h[1],0];},
  hurt(f,k){f.pose=f.P[k||'hurtM'];},
  /* a keyframed performance inside a shot: [[t, pose | 'stance' | 'win' | ..., ease], ...] */
  keys(f,t,k){f.pose=clipPose({k},t,f);},
  run(f,v,dt){f.vx=v;f.x+=v*dt;f.pose=gaitPose(f,Math.sign(v)*f.face||1,dt);},
  arc(f,a,b,h,u){f.x=lerp(a[0],b[0],u);f.y=lerp(a[1],b[1],u)-Math.sin(u*PI)*h;},
  /* turn the whole body: 0 sideways as in a fight, + toward the camera */
  turn(f,a){f.pose=Object.assign(copyPose(f.pose),{yw:(f.pose.yw||0)+a});},
};
const CUTS={};
const HURTS=['hurtH','hurtM','hurtL'];
function fly(f,dt,g,bounce){f.vy+=(g||2400)*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.vz)f.z+=f.vz*dt;if(f.y>0){f.y=0;if(bounce&&f.vy>200){f.vy*=-.3;f.vx*=.5;if(f.vz)f.vz*=.5;dust(f.x,10,0,1.2);SFX.land(.8);}else{f.vy=0;f.vx*=.8;if(f.vz)f.vz*=.8;}}}
/* light on the lens when the eyes ignite */
function eyeFlare(f,a,len){if(a<=0||!f.rig||!f.rig.ok)return;const h=bonePt(f.rig,4,[11.6,163.4,0]),x=h[0],y=-h[1],z=h[2],c=f.ch.col,d=Math.hypot(...vsub(CAM3.eye,[h[0],h[1],h[2]])),q=d/250*(len||40)/40;
  // measured against the lens, not the world: it is a mark on the glass
  card('flare',{x,y,z,s:74*q,c,c2:'#ffffff',a,k:1.9,e:1,push:Math.min(8,d*.1),add:1});card('glow',{x,y,z,s:9*q,c,a:a*.7,k:1.3,push:Math.min(6,d*.08)});glowLight(x,y,c,150,.9*a,z+30);}
/* cuts that hang in the air until they are told to open */
function drawCuts(S,col,open){if(!S.cuts)return;for(const c of S.cuts){const age=gameT-c.t,g=Math.min(1,age*16),L=c.len*(open?1+open*.5:g),w=open?lerp(3,26,Math.min(1,open*3))*(1-open*.85):2.4,a=open?Math.max(0,1-open*1.15):1,d=[Math.cos(c.an)*L*2,Math.sin(c.an)*L*2,(c.dz||0)*L*2];
    card('spark',{x:c.x-d[0]/2,y:c.y-d[1]/2,z:(c.z||0)-d[2]/2,d,sy:w*2.6,c:col,a,k:2.4,e:1,push:4});card('spark',{x:c.x-d[0]*.42,y:c.y-d[1]*.42,z:(c.z||0)-d[2]*.42,d:vmul(d,.84),sy:w*.9,c:'#ffffff',a,k:3,e:1,push:6});}
  if(S.cuts.length)glowLight(S.cuts[0].x,S.cuts[0].y,col,360,1.2+(open?4*(1-open):0),60);}
/* light rushing past: used for dashes and falls */
function streaks(p,dir,col,a,n,o){o=o||{};n=n||26;const r=o.r||300,L=o.len||240;for(let i=0;i<n;i++){const h1=hash(i*3.1+(o.sd||0)),h2=hash(i*7.7+(o.sd||0)),h3=hash(i*1.3+(o.sd||0)),q=((gameT*(o.v||4)*(1+h1)+h2)%1.6-.8)*r*2,sd=vnorm(vcross(dir,[.13,.9,.31])),up=vnorm(vcross(dir,sd)),j=(h3-.5)*2*r*.8,k=(h2-.5)*2*r*.8,c=vadd(vadd(vadd([p[0],-p[1],p[2]||0],dir,q),sd,j+(o.hole||0)*sgn(j)),up,k);
    card('spark',{x:c[0],y:-c[1],z:c[2],d:[dir[0]*L*(.5+h1),-dir[1]*L*(.5+h1),dir[2]*L*(.5+h1)],sy:1.5+h2*3,c:h1>.7?'#ffffff':col,a:a*(.4+.6*h3),k:1.6,e:.6});}}

/* ---------------- super flash: time stops and the camera swings in ---------------- */
const POWP={};
function powerPose(f){const id=f.ch.id;if(!POWP[id]){const st=f.P.stance,p=copyPose(SP({fx:[26,-26],y:16,lean:.12,ch:-.04,hd:.26,aF:[.55,1.5,0],aB:[-.35,1.35,0],gF:1,gB:1}));const gF=_A3(st,'aF')-st.wa,gB=_A3(st,'aB')-(st.wb||0);p.wa=_A3(p,'aF')-gF;p.wb=_A3(p,'aB')-gB;if(f.ch.two||f.ch.pockets){p.aF=st.aF.slice();p.aB=st.aB.slice();p.wa=st.wa;}p.tw=.22;POWP[id]=p;}return POWP[id];}
function superFlash(f){
  FLASH={f,t:0,d:.68,p0:copyPose(f.pose)};SFX.flash&&SFX.flash();hitstop=0;f.ghosts.length=0;f.hot=0;f.ctrail=null;
  const h=CU.chest(f);ring(h[0],h[1],f.ch.col,10,240,.5,10);sparks(h[0],h[1],30,f.ch.col,760,undefined,0,3,.6);
  fx('pillar',{x:f.x,y:-170,sx:[80,30],sy:190,face:'up',c:f.ch.col,l:.6,k:2.2,push:-30});ring(f.x,f.y+f.ry-3,f.ch.col,20,260,.6,16,1);dust(f.x,12,0,1.4);
  fxText('ULTIMATE',f);
}
function updFlash(rdt){
  const F=FLASH;F.t+=rdt;const u=Math.min(1,F.t/F.d),f=F.f,k=E.o(Math.min(1,u*1.9));
  f.pose=mixPose(F.p0,powerPose(f),E.o(Math.min(1,u*3)));f.auraK=k;f.faceSet='shout';
  fightCam(0,1);setCam();const e0=CAM3.eye.slice(),a0=CAM3.at.slice(),c=CU.chest(f),s=f.ch.h;
  const az=(f.face>0?.78:-.78)+(1-u)*.25*f.face,D=250*s,e1=[c[0]+Math.sin(az)*D,-c[1]-34*s,Math.cos(az)*D],a1=[c[0]-10*f.face,-c[1]+8*s,0];
  cam.free={eye:vlerp(e0,e1,k),at:vlerp(a0,a1,k),fov:lerp(.5,.62,k),roll:-.07*f.face*k};
  POST.dark=.5*k;POST.radial=.1*Math.sin(u*PI);POST.speed=.35*k;POST.speedC=mixC(f.ch.col,'#ffffff',.35);POST.rx=.5;POST.ry=.5;POST.ca=.004*k;
  if(rnd()<.7){const a=rnd(TAU);pt({x:f.x+Math.cos(a)*70,y:-rnd(20,0),z:Math.sin(a)*70,vx:0,vy:-rnd(700,260),l:.5,s:rnd(4,1.5),c:f.ch.col,t:'spark',g:-200});}
  updFX(rdt*.55);updCamFX(rdt);
  if(F.t>=F.d){FLASH=null;f.auraK=0;f.faceSet=null;cam.free=null;Object.assign(POST,POST0);f.pose=F.p0;}
}
/* a pair of lines wipes across as the clock stops */
function drawFlashOverlay(){const F=FLASH;if(!F)return;const u=F.t/F.d,S=US(),col=F.f.ch.col,a=Math.sin(Math.min(1,u)*PI);X.save();X.globalAlpha=a;
  for(const s of[-1,1]){const y=V.H/2+s*V.H*(.36+.05*E.o(u)),w=V.W*E.o(Math.min(1,u*2.4));X.fillStyle=col;X.fillRect(s>0?0:V.W-w,y,w,1.5*S);X.fillStyle='rgba(0,0,0,.55)';X.fillRect(0,s>0?y+1.5*S:0,V.W,s>0?V.H-y:y);}X.restore();}

/* ---------------- ultimate hand-off ---------------- */
function startUlt(a,d){
  const cut=CUTS[a.ch.id];if(!cut)return;
  hitstop=0;const home={ax:a.x,dx:d.x,face:a.face};a.auraK=0;a.faceSet=null;
  const C=cut(a,d);C.A=a;C.D=d;if(a.side===0&&GAME.mode!=='train')statAdd(s=>s.ults++);
  const dmg=C.dmg||320;
  C.done=()=>{
    // land the damage, put the victim on the floor, hand control back
    const dd=Math.round(dmg*a.ch.pow);d.hp=Math.max(0,d.hp-dd);d.redT=1.2;a.stats.dmg+=dd;a.combo=(a.combo||1)+(C.hits||8);a.comboDmg+=dd;a.comboT=1.5;
    a.stats.maxCombo=Math.max(a.stats.maxCombo,a.combo);
    const mid=clamp((home.ax+home.dx)/2,-ARENA+140,ARENA-140),s=home.face;
    a.x=mid-s*90;d.x=clamp(mid+s*170,-ARENA,ARENA);a.y=d.y=0;a.ry=d.ry=0;a.z=d.z=0;a.vx=a.vy=d.vx=d.vy=0;a.ground=d.ground=1;a.face=s;d.face=-s;
    a.st='idle';a.t=0;a.mv=null;blendTo(a,.2);a.pose=copyPose(a.P.stance);
    d.st=d.hp<=0?'ko':'down';d.t=0;d.downT=1.1;d.inv=1.2;d.mv=null;d.pose=copyPose(d.P.down);d.from=null;d.bt=0;
    for(const f of FTR){resettle(f);f.lx=f.x;f.ly=f.y;}
    parts.length=0;effs.length=0;fightCam(0,1);POST.letter=0;
    if(d.hp<=0)onKO(a,d,{fromCine:1});
  };
  playCine(C);
}

/* =======================================================================
   SCENES — conversations: speakers, subtitles, fades and a quiet score.
   ======================================================================= */
const SPEAKERS={};
function speaker(k){const c=chOf(k);return c?{name:c.name,col:c.col}:SPEAKERS[k]||{name:String(k).toUpperCase(),col:'#bbbbbb'};}
function drawSub(sub,t,d,at){const a=clamp((t-at)/.25,0,1)*clamp((d-t)/.25,0,1);if(a<=0)return;const S=US(),s=speaker(sub[0]),y=V.H*(1-.055);
  if(s.name)txt(s.name,V.W/2,y-13*S,9,{w:800,al:'center',track:3,c:s.col,a});
  // spoken words arrive as they are said
  const n=Math.ceil(clamp((t-at)*46,0,sub[1].length)),full=sub[1];X.font=`500 ${Math.round(17*S)}px ${UIF}`;const w=X.measureText(full).width;txt(full.slice(0,n),V.W/2-w/2,y+9*S,17,{w:500,c:'#f5f2ec',a});}
function moviePost(C,sh){
  let fa=0;if(sh.fin)fa=Math.max(fa,1-C.t/sh.fin);if(sh.fout)fa=Math.max(fa,(C.t-(sh.d-sh.fout))/sh.fout);
  if(fa>0){X.globalAlpha=clamp(fa,0,1);X.fillStyle=sh.foutCol||'#000';X.fillRect(0,0,V.W,V.H);X.globalAlpha=1;}
  if(sh.subs){const s=sh.subs.find(s=>C.t>=s[2]-.05&&C.t<s[3]);if(s)drawSub(s,C.t,s[3],s[2]);}
  if(sh.card)sh.card(Math.min(1,C.t/sh.d),C.t);
  if(C.scene)txt(`${kn(0,'L')}  NEXT      ESC  SKIP`,V.W-24*US(),30*US(),8,{w:700,al:'right',track:1,c:'#6a6a74'});
}
/* ---------------- score for scenes ---------------- */
function _padVoice(fr,dur,g,type,flt,vib){if(!AU.ctx||AU.skip)return;const a=AU.ctx,t=a.currentTime,out=a.createGain();
  out.gain.setValueAtTime(.0001,t);out.gain.exponentialRampToValueAtTime(g,t+Math.min(2.2,dur*.3));out.gain.setValueAtTime(g,t+dur*.72);out.gain.exponentialRampToValueAtTime(.0001,t+dur);
  const f=a.createBiquadFilter();f.type=flt?'bandpass':'lowpass';f.frequency.value=flt||1300;if(flt)f.Q.value=3;out.connect(f);f.connect(AU.master);f.connect(AU.revIn);
  let lfo=null;if(vib){lfo=a.createOscillator();lfo.frequency.value=5.2;const lg=a.createGain();lg.gain.value=vib;lfo.connect(lg);lfo.start(t);lfo.stop(t+dur+.1);lfo._g=lg;}
  for(const fq of fr)for(const d of[-7,7]){const o=a.createOscillator();o.type=type||'sawtooth';o.frequency.value=fq;o.detune.value=d;if(lfo)lfo._g.connect(o.detune);const og=a.createGain();og.gain.value=.3/fr.length;o.connect(og);og.connect(out);o.start(t);o.stop(t+dur+.1);}}
SFX.pad=(fr,dur,g)=>_padVoice(fr,dur,g||.05,'sawtooth',0,0);
SFX.choir=(fr,dur,g)=>{_padVoice(fr,dur,g||.05,'sawtooth',820,14);_padVoice(fr.map(f=>f*2),dur,(g||.05)*.5,'triangle',1200,10);};
SFX.rain=dur=>nz(dur,{type:'highpass',f0:2600,g:.07,a:.5});
SFX.sizzle=()=>{nz(.7,{f0:3200,f1:700,q:.8,g:.14});nz(1.4,{type:'lowpass',f0:600,f1:70,g:.22,wet:1});};
SFX.wind=dur=>nz(dur,{type:'bandpass',f0:300,f1:700,q:.6,g:.06,a:dur*.4});
SFX.ex=()=>{tn(.18,{w:'sawtooth',f0:220,f1:880,g:.07});nz(.2,{type:'highpass',f0:3000,g:.14,wet:1});};
SFX.cancel=()=>{nz(.16,{type:'bandpass',f0:1200,f1:5200,q:1.4,g:.2});tn(.2,{w:'sine',f0:1400,f1:420,g:.07,wet:1});};
SFX.perfect=()=>{tn(.5,{w:'triangle',f0:1760,g:.12,wet:1});tn(.7,{w:'sine',f0:2637,g:.09,wet:1});nz(.08,{type:'highpass',f0:5200,g:.25});};
