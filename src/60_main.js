/* =======================================================================
   MAIN — input, match flow, scenes, loop.
   ======================================================================= */
const GAME={scene:'title',mode:'cpu',fighting:false,round:1,timer:99,slow:1,sl:0,phase:'',phaseT:0,ann:null,over:false,diff:1,demo:false,paused:false};
const TRAIN={dummy:0,meter:1,last:null,idleT:0};
const DUMMY_MODES=['STAND','CROUCH','BLOCK ALL','JUMP','CPU'];

/* ---------------- input ---------------- */
const KEYS=new Set(),PRESS=[];
// each player's keys (K1, K2) live in CONTROLS, where they can be changed
addEventListener('keydown',e=>{auInit();if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code))e.preventDefault();if(!e.repeat)PRESS.push(e.code);KEYS.add(e.code);});
addEventListener('keyup',e=>KEYS.delete(e.code));
addEventListener('blur',()=>KEYS.clear());
const MOUSE={x:0,y:0,click:0,moved:0};
cv.addEventListener('mousemove',e=>{const r=cv.getBoundingClientRect();MOUSE.x=(e.clientX-r.left)*V.W/r.width;MOUSE.y=(e.clientY-r.top)*V.H/r.height;MOUSE.moved=1;});
cv.addEventListener('mousedown',e=>{auInit();const r=cv.getBoundingClientRect();MOUSE.x=(e.clientX-r.left)*V.W/r.width;MOUSE.y=(e.clientY-r.top)*V.H/r.height;MOUSE.click=1;});
const PADS=[{},{}],PADPREV=[{},{}];
function readPads(){
  const ps=navigator.getGamepads?[...navigator.getGamepads()].filter(Boolean):[];
  for(let i=0;i<2;i++){const p=ps[i],o={};if(p){const b=k=>p.buttons[k]&&p.buttons[k].pressed,ax=p.axes[0]||0,ay=p.axes[1]||0;
      o.l=b(14)||ax<-.45;o.r=b(15)||ax>.45;o.u=b(12)||ay<-.55||b(0);o.d=b(13)||ay>.55;o.L=b(2);o.H=b(3);o.S=b(1);o.T=b(5);o.U=b(7)||b(6);o.D=b(4);o.P=b(9);o.A=b(0);o.B=b(1);o.mu=b(12)||ay<-.55;o.md=b(13)||ay>.55;}
    PADPREV[i]=PADS[i];PADS[i]=o;}
}
const padHit=(i,k)=>PADS[i][k]&&!PADPREV[i][k];
function keyIn(map){const o={};for(const k in map)o[k]=map[k].some(c=>KEYS.has(c))?1:0;return o;}
function humanInput(f,idx){
  const pvp=GAME.mode==='pvp',k=keyIn(idx===0?K1:K2);
  if(idx===0&&!pvp){const k2=keyIn(K2);for(const q in k2)k[q]=k[q]||k2[q];}
  const pad=PADS[idx]||{};for(const q in k)k[q]=k[q]||(pad[q]?1:0);
  Object.assign(f.in,k);
}
/* menu navigation: any device. free: leave alone the keys someone fights with (two players picking at once) */
function nav(free){
  const r={up:0,down:0,left:0,right:0,ok:0,back:0,pause:0,p2ok:0};
  for(const c of PRESS){if(free&&keyBound(c)&&c!=='Enter')continue;
    if(c==='KeyP'&&GAME.scene==='fight'&&keyBound(c))continue;   // P pauses, unless a player hits with it
    if(c==='KeyW'||c==='ArrowUp')r.up=1;if(c==='KeyS'||c==='ArrowDown')r.down=1;if(c==='KeyA'||c==='ArrowLeft')r.left=1;if(c==='KeyD'||c==='ArrowRight')r.right=1;
    if(c==='Enter'||c==='KeyJ'||c==='Space'||c==='NumpadEnter')r.ok=1;if(c==='Escape'||c==='KeyK'||c==='Backspace')r.back=1;if(c==='Escape'||c==='KeyP')r.pause=1;}
  for(let i=0;i<2;i++){if(padHit(i,'mu'))r.up=1;if(padHit(i,'md'))r.down=1;if(padHit(i,'l'))r.left=1;if(padHit(i,'r'))r.right=1;if(padHit(i,'A')||padHit(i,'L'))r.ok=1;if(padHit(i,'B'))r.back=1;if(padHit(i,'P'))r.pause=1;}
  return r;
}
const anyInput=()=>PRESS.length||MOUSE.click||MOUSE.moved||PADS.some((p,i)=>Object.keys(p).some(k=>padHit(i,k)));

/* ---------------- match flow ---------------- */
let PICK={p1:0,p2:1,stage:'auto',step:0,c1:0,c2:1,l1:false,l2:false};
/* the way into every fight: a versus card while the two bodies and the stage are made ready */
const NEXT={t:0,done:0};
function goFight(c1,c2,stageId,mode){Object.assign(NEXT,{c1,c2,stageId,mode,t:0,done:0,tip:rint(TIPS.length)});GAME.scene='load';GAME.demo=false;SCENEFX=null;CINE=null;FLASH=null;}
const TIPS=['HOLD AWAY TO BLOCK. TAP AWAY AS THEY HIT FOR A PERFECT GUARD: NO DAMAGE, AND YOUR TURN.','SPECIAL + HEAVY TOGETHER SPENDS ONE STOCK FOR A STRONGER SPECIAL.','DASH THE MOMENT A HIT LANDS TO CANCEL IT AND KEEP GOING. ONE STOCK.','BEING HIT? ULTIMATE BURSTS YOU FREE FOR TWO STOCKS. ONCE A ROUND.',
  'EVERY BLOCK WEARS DOWN YOUR GUARD. WHEN IT RUNS OUT, IT BREAKS.','BLOCK LOW AGAINST SWEEPS, HIGH AGAINST OVERHEADS AND JUMPS.','A HARD HIT NEAR THE EDGE THROWS THEM OFF THE WALL. BE THERE.','THROWS BEAT BLOCKING. JUMPING BEATS THROWS.'];
function sceneLoad(rdt){
  const N=NEXT,S=US(),W=V.W,H=V.H;N.t+=rdt;const ids=[N.c1.id,N.c2.id],ok=wantChars(ids),k=E.s(clamp(N.t*2.2,0,1)),out=N.done?clamp((N.t-N.doneT)*5,0,1):0;
  ui0();X.fillStyle='#07070c';X.fillRect(0,0,W,H);
  for(const s of[0,1]){const c=s?N.c2:N.c1,w=W*.56,x=s?W*.5+(1-k)*W*.5:-W*.06-(1-k)*W*.5,sk=W*.055;X.save();slabClip(x,0,w,H,sk);const g=X.createLinearGradient(x,0,x+w,H);g.addColorStop(0,mixC(c.col,'#000000',s?.35:.82));g.addColorStop(1,mixC(c.col,'#000000',s?.88:.4));X.fillStyle=g;X.fillRect(x,0,w+sk,H);
    const p=PORT[c.id];if(p){const ih=H*1.16,iw=ih*p.width/p.height,cx=x+w*(s?.5:.54)+(s?-1:1)*N.t*7*S;X.translate(cx,0);if(s)X.scale(-1,1);X.globalAlpha=clamp(N.t*4,0,1);X.drawImage(p,-iw/2,H*.03,iw,ih);}X.restore();
    X.save();X.globalAlpha=k;const tx=s?W*.95:W*.05,al=s?'right':'left',ty=s?H*.82:H*.2;txt(c.name,tx,ty,64,{w:900,it:1,al,track:.4,a:k,sh:1});txt(c.title.toUpperCase(),tx,ty+24*S,13,{w:800,al,track:2,c:mixC(c.col,'#ffffff',.35),a:k,sh:1});X.restore();}
  slab(W*.5-W*.0+(-.0)*S-3*S,0,6*S,H,W*.055,'#ffffff',k);
  X.save();X.translate(W*.527,H*.5);const z=1+(1-k)*2.4;X.scale(z,z);txt('VS',0,26*S,78,{w:900,it:1,al:'center',c:'#ffffff',a:k,sh:1});X.restore();
  txt((STAGES[N.stageId]||STAGES.dusk).name,W*.95,H*.1,15,{w:800,it:1,al:'right',track:2,a:k,sh:1});
  X.fillStyle='rgba(4,4,8,.6)';X.fillRect(0,H-42*S,W,42*S);txt(TIPS[N.tip],W/2,H-17*S,11.5,{w:700,al:'center',track:.8,c:'#d6d9e6'});
  if(!ok){const n=(performance.now()/160|0)%8;for(let i=0;i<8;i++)slab(W/2-44*S+i*12*S,H-58*S,8*S,6*S,2*S,'#ffffff',i===n?1:.22);}
  if(ok&&N.t>.35&&!N.done&&N.t>(N.mode==='train'?.7:1.5)){if(!N.st){N.st=1;loadStage(N.stageId);return;}N.done=1;N.doneT=N.t;}
  if(N.done){X.fillStyle=`rgba(0,0,0,${out})`;X.fillRect(0,0,W,H);if(out>=1){N.st=0;startMatch(N.c1,N.c2,N.stageId,N.mode);}}
}
function startMatch(c1,c2,stageId,mode){
  GAME.mode=mode;GAME.scene='fight';GAME.demo=false;GAME.round=1;GAME.over=false;GAME.paused=false;GAME.ann=null;GAME.fade=1;SCENEFX=null;
  FTR=[mkFighter(c1,0,'human'),mkFighter(c2,1,mode==='pvp'?'human':mode==='train'?'dummy':'cpu')];
  FTR[1].aiLvl=mode==='path'?pathLvl():GAME.diff;
  if(!STG||STG.id!==stageId||!STG.c)loadStage(stageId);else lightStage();ambStart(stageId);MUS.intense=1;musStart(stageId);
  resetRound(true);
  if(mode==='train'){GAME.fighting=true;GAME.phase='fight';fightCam(0,1);return;}
  GAME.fighting=false;GAME.phase='intro';
  // a path fight opens on its scene instead of the stock intro
  if(mode==='path'&&PATH.pending){const C=PATH.pending;PATH.pending=null;C.done=()=>{MUS.intense=1;resetRound(false);beginRoundCall();};playCine(C);}
  else introCine(()=>{beginRoundCall();});
}
function resetRound(full){for(const f of FTR)f.stow=0;
  PROJ.length=0;parts.length=0;effs.length=0;decals.length=0;timers.length=0;CALL.length=0;hitstop=0;GAME.slow=1;GAME.sl=0;FLASH=null;Object.assign(POST,POST0);POST.letter=0;cam.free=null;
  FTR.forEach((f,i)=>{Object.assign(f,{x:i?170:-170,y:0,z:0,vx:0,vy:0,ry:0,face:i?-1:1,hp:f.hpMax,red:f.hpMax,st:'idle',t:0,mv:null,ground:1,stun:0,kd:0,jug:0,inv:0,alpha:1,hot:0,
    combo:0,comboT:0,buf:[],ghosts:[],flash:0,shk:0,bt:0,thru:0,armor:0,guard:100,guardT:0,burst:0,exOn:0,ex:0,perfect:0,awayT:-9,wb:0,talk:0,hide:0});f.pose=copyPose(f.P.stance);f.lx=f.x;f.ly=0;resettle(f);
    if(full){f.wins=0;f.meter=GAME.mode==='train'?100:0;f.stats={dmg:0,maxCombo:0};}});
  GAME.timer=99;fightCam(0,1);
}
function beginRoundCall(){
  GAME.phase='ready';GAME.fighting=false;
  const last=FTR[0].wins===1&&FTR[1].wins===1;
  GAME.ann={txt:last?'FINAL ROUND':'ROUND '+GAME.round,t:0,d:1.25,big:false};SFX.bell();
  later(1.25,()=>{GAME.ann={txt:'FIGHT',t:0,d:.75,big:true};SFX.slash(.8);GAME.fighting=true;GAME.phase='fight';camPunch(.08);});
}
/* the entrance: each fighter where the light finds them, then the camera swings out to the fight */
function introCine(done){
  const[a,b]=FTR,mk=(f,o,k)=>({d:1.55,enter(){CU.at(f,f.side?170:-170,0,f.face);f.pose=copyPose(f.P.win);f.look=[.55,0];o.hide=1;POST.letter=1;},
      upd(u,t){const h=CU.head(f),s=f.ch.h,d=f.face;f.pose=breathe(f,mixPose(f.P.win,f.P.stance,E.io(seg01(t,.95,1.3))));POST.letter=1;
        CU.glide([[f.x+16*d,-58*s,0],210*s,-.1*d,.02,.62,.05*d],[[h[0]+14*d,h[1]+16*s,0],205*s,.62*d,.03,.56,-.02*d],E.o2(u));},
      fx(S,t){eyeFlare(f,clamp((t-.85)*4,0,1)*clamp((1.5-t)*4,0,1)*.55,46);},
      ev:[[.95,()=>SFX.slash(.6+k*.12)],[.05,()=>SFX.whoosh&&SFX.whoosh()]],
      post(X,u,t){nameCard(f.ch.name,f.ch.title,clamp(t*3.5,0,1)*clamp((1.55-t)*7,0,1),f.ch.col,f.side,t);},exit(){o.hide=0;}});
  const C={canSkip:true,shots:[mk(a,b,0),mk(b,a,1),
    {d:1,enter(){a.hide=b.hide=0;CU.at(a,-170,0,1);CU.at(b,170,0,-1);a.pose=copyPose(a.P.stance);b.pose=copyPose(b.P.stance);},
      upd(u){fightCam(0,1);setCam();const e=CAM3.eye.slice(),q=CAM3.at.slice(),k=E.io(u);cam.free={eye:vlerp([420,430,820],e,k),at:vlerp([0,150,-80],q,k),fov:lerp(.62,.5,k),roll:.04*(1-k)};a.pose=breathe(a,a.P.stance);b.pose=breathe(b,b.P.stance);POST.letter=1-u;}}]};
  C.done=()=>{POST.letter=0;done();};playCine(C);
}
function nameCard(name,sub,a,col,side,t){if(a<=0)return;ui0();const S=US(),R=side,x=R?V.W*.94:V.W*.06,y=V.H*.78,al=R?'right':'left',k=(1-E.s(clamp((t||1)*2.6,0,1)))*(R?1:-1)*90*S;
  txt(name,x+k,y,60,{w:900,it:1,al,track:.4,a,sh:1});if(sub)txt(sub.toUpperCase(),x+k*.5,y+24*S,13,{w:800,al,track:2,c:mixC(col,'#ffffff',.25),a,sh:1});const w=220*S*E.o(clamp((t||1)*1.6,0,1));slab(R?x-w:x,y+34*S,w,3*S,4*S,col,a);}
function onKO(a,d,H){
  if(GAME.demo){GAME.fighting=false;later(2.2,()=>demoReset());GAME.slow=.3;later(.9,()=>GAME.slow=1);return;}
  if(GAME.mode==='train'){d.hp=1;return;}
  if(GAME.phase==='ko')return;
  GAME.fighting=false;GAME.phase='ko';GAME.koT=0;GAME.koWin=a;GAME.koLose=d;CALL.length=0;
  d.downT=99;SFX.ko();shake(18);
  if(d.st==='down')setSt(d,'ko',.05);else if(d.ground&&d.st!=='ko'){d.st='hit';d.t=0;d.ground=0;d.y=-1;d.vy=-520;d.vx=(sgn(d.x-a.x)||a.face)*280;d.kd=1;d.mv=null;}
  if(!H||!H.fromCine){GAME.slow=.16;POST.imp={bg:'#ffffff',ink:'#000000'};setTimeout(()=>{POST.imp={bg:'#000000',ink:a.ch.col};},55);setTimeout(()=>{POST.imp=null;},115);}
  later(.55,()=>{GAME.slow=1;});
  later(.25,()=>{GAME.ann={txt:'K.O.',t:0,d:1.6,big:true,col:a.ch.col};});
  later(2.1,()=>{a.wins++;if(a.st!=='ko'&&a.hp>0){setSt(a,'win',.2);}
    later(1.4,()=>{if(a.wins>=2)endMatch(a);else{GAME.round++;resetRound(false);beginRoundCall();}});});
}
function timeOver(){
  GAME.fighting=false;GAME.phase='time';const [a,b]=FTR,ra=a.hp/a.hpMax,rb=b.hp/b.hpMax;
  GAME.ann={txt:'TIME',t:0,d:1.4,big:true};
  later(1.6,()=>{if(Math.abs(ra-rb)<.001){GAME.ann={txt:'DRAW',t:0,d:1.2,big:false};later(1.4,()=>{GAME.round++;resetRound(false);beginRoundCall();});return;}
    const w=ra>rb?a:b;w.wins++;setSt(w,'win',.2);later(1.4,()=>{if(w.wins>=2)endMatch(w);else{GAME.round++;resetRound(false);beginRoundCall();}});});
}
function endMatch(w){GAME.over=true;GAME.winner=w;setSt(w,'win',.2);
  if(w.side===0&&(GAME.mode==='cpu'||GAME.mode==='path'))statAdd(s=>{s.wins++;if(GAME.mode==='cpu')s.best=Math.max(s.best,GAME.diff);});
  const C={canSkip:true,shots:[{d:2.6,keep:1,enter(){w.hot=0;w.pose=breathe(w,w.P.win);w.look=[.6,0];opp(w).hide=1;},
    upd(u,t){const h=CU.head(w),s=w.ch.h,d=w.face;w.pose=breathe(w,w.P.win);POST.letter=E.o(clamp(t*2.5,0,1));CU.glide([[w.x+20*d,-70*s,0],420*s,-.35*d,.03,.58,.04*d],[[h[0]+26*d,h[1]+26*s,0],190*s,.55*d,.02,.56,-.03*d],E.ss(u));},
    fx(S,t){eyeFlare(w,clamp((t-1.2)*3,0,1)*.55,46);},ev:[[1.2,()=>SFX.slash(.7)]],
    post(X,u,t){nameCard(w.ch.name,'Wins',clamp((t-.5)*4,0,1),w.ch.col,w.side,t-.5);}}]};
  C.A=w;C.done=()=>{POST.letter=0;opp(w).hide=0;if(GAME.mode==='path'){pathAfter(w);return;}GAME.scene='results';GAME.resT=0;MENU.sel=0;};later(.4,()=>playCine(C));}

/* ---------------- training ---------------- */
function dummyThink(f,dt){const I=f.in,o=opp(f);for(const k of['l','r','u','d','L','H','S','T','U','D'])I[k]=0;
  const B=o.x>f.x?'l':'r',m=TRAIN.dummy;
  if(m===1)I.d=1;else if(m===2){if(o.st==='move'||PROJ.length){I[B]=1;if(o.st==='move'&&o.mv.hits&&o.mv.hits[0].lvl==='low')I.d=1;}}
  else if(m===3){if(f.st==='idle'&&rnd()<dt*1.5)I.u=1;}else if(m===4)aiThink(f,dt);
  // recover health between combos
  if(f.st==='idle'&&o.st!=='move'){TRAIN.idleT+=dt;if(TRAIN.idleT>1){f.hp=Math.min(f.hpMax,f.hp+f.hpMax*dt*2);f.red=f.hp;}}else TRAIN.idleT=0;
  if(o.combo>0)TRAIN.last={hits:o.combo,dmg:o.comboDmg};
  if(TRAIN.meter)FTR[0].meter=100;FTR[0].burst=0;f.hp=Math.max(1,f.hp);}

/* ---------------- per-frame fight step ---------------- */
function stepFight(rdt){
  if(CINE){updCine(rdt);if(CINE)renderCine(rdt);else renderWorld(0,FTR);return;}
  if(FLASH){updFlash(rdt);renderWorld(rdt*.35,FTR);if(!GAME.demo)drawHud();drawFlashOverlay();return;}
  if(GAME.sl>0)GAME.sl-=rdt;const dt=rdt*GAME.slow*(GAME.sl>0?.4:1);
  FTR.forEach((f,i)=>{if(f.ctrl==='human')humanInput(f,i);else if(f.ctrl==='cpu')aiThink(f,dt);else if(f.ctrl==='dummy')dummyThink(f,dt);pollInput(f);});
  if(hitstop>0){hitstop-=rdt;for(const f of FTR){if(f.shk>0)f.shk-=rdt;}updFX(dt*.15);}
  else{gameT+=dt;for(const f of FTR)updFighter(f,dt);if(!CINE){resolvePush(dt);updProj(dt);}tickTimers(dt);
    if(CINE){updCamFX(rdt);renderCine(rdt);return;}
    for(const f of FTR)animFighter(f,dt);updFX(dt);}
  if(STG)updStage(dt);updCamFX(rdt);fightCam(rdt);
  if(GAME.phase==='ko'&&GAME.koLose&&!GAME.demo){GAME.koT+=rdt;const L=GAME.koLose,u=E.io(clamp(GAME.koT/.6,0,1)*clamp((2.6-GAME.koT)/.8,0,1));
    const z=FC.z*(1+.34*u),k=V.k0*z;cam.z=z;cam.x=lerp(FC.x,L.x,.6*u);cam.y=lerp(FC.y,-(V.H*.3)/k+(L.y+L.ry)*.5,u);cam.yaw=FC.yaw+.42*u*(GAME.koWin.face||1);cam.pitch=lerp(.045,.02,u);cam.roll=.04*u*(GAME.koWin.face||1);POST.radial=.05*u;}
  else POST.radial=0;
  if(GAME.fighting&&GAME.mode!=='train'&&!GAME.demo){GAME.timer-=dt;if(GAME.timer<=0){GAME.timer=0;timeOver();}}
  renderWorld(hitstop>0?0:dt,FTR);
  if(!GAME.demo)drawHud();
}

/* ---------------- a fighter on show: title, paths ---------------- */
const SHOWF={},TITLE={id:'ashen',t:0,n:0,idle:0};
function showBody(id,slot){const k=id+(slot||'');let f=SHOWF[k];if(!f){f=SHOWF[k]=puppet(chOf(id),slot==='b'?1:0);f.sh=0;}return f;}
/* what they do with nobody to fight: hold a stance, throw one real move, settle */
function showPose(f,t){const H=f.M.H,S2=f.M.H2||f.M.L3||H,q=t%9;f.ctrail=null;f.hot=0;const run=(m,a)=>{const mt=q-a;if(mt<0||mt>=m.d)return false;f.pose=clipPose(m,mt,f);const h=m.hits&&m.hits[0];if(h&&h.seg!=='box'&&h.seg!=='path'&&mt>h.t[0]-.08&&mt<h.t[1]+.1)f.ctrail=h.seg||'w';return true;};
  if(run(H,2.6))return;if(run(S2,2.6+H.d+.02))return;const back=2.6+H.d+S2.d+.02,k=E.io(seg01(q,back+1.1,back+1.6)*(1-seg01(q,8.4,8.95)));f.pose=breathe(f,mixPose(f.P.stance,f.P.win,k));}
function showOff(rdt,id,o){o=o||{};
  if(!CHARS[id]){needChars([id],1);if(!LOAD.ok)LOAD.now=[id];const r=Object.keys(CHARS)[0];if(!r||o.strict){showWait();return false;}id=r;}
  const f=showBody(id),ch=f.ch;if(showOff.id!==id){showOff.id=id;f.sh=0;showOff.v=rint(3);f.x=0;f.face=o.side<0?1:1;resettle(f);parts.length=0;effs.length=0;}
  if(!STG||!STG.c||o.stage!==0&&STG.id!==(o.stage||STG.id))loadStage(o.stage||ch.stage);else if(showOff.lit!==STG.id){lightStage();}showOff.lit=STG.id;
  f.sh+=rdt;gameT+=rdt;showPose(f,f.sh);livePose(f,rdt);updFX(rdt);tickTimers(rdt);updCamFX(rdt);updStage(rdt);f.look=[.5,0];f.dis=o.lock?0:Math.max(0,.9-f.sh*2.6);f.tintC=o.lock?'#000000':null;f.tintK=1;f.accOff=o.lock;
  const s=ch.h,t=f.sh,v=showOff.v,az=(v===0?.75-t*.045:v===1?-.35+t*.05:.3+t*.03),el=v===1?.0:.05,fv=.5,D=(v===2?330:390)*s,p=[0,-(v===2?112:98)*s,0];CU.orb(p,D,az,el,fv,0);
  const wd=2*D*Math.tan(fv/2)*V.W/V.H,r=[Math.cos(az),0,-Math.sin(az)],sh=-(o.side===undefined?.2:o.side)*wd;cam.free.eye=vadd(cam.free.eye,r,sh);cam.free.at=vadd(cam.free.at,r,sh);
  renderWorld(rdt,[f]);return true;}
function showWait(){if(GLOK){gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,V.gw,V.gh);gl.clearColor(.018,.018,.03,1);gl.clear(gl.COLOR_BUFFER_BIT);}ui0();}

/* ---------------- demo: leave the title alone and they fight each other ---------------- */
function demoReset(){
  const P=playable().filter(c=>CHARS[c.id]);if(P.length<2){GAME.demo=false;return;}const a=pick(P),b=pick(P.filter(c=>c!==a));
  FTR=[mkFighter(a,0,'cpu'),mkFighter(b,1,'cpu')];FTR[0].aiLvl=2;FTR[1].aiLvl=2;FTR[0].meter=60;FTR[1].meter=60;
  loadStage(pick([a.stage,b.stage]));GAME.demo=true;GAME.fighting=true;GAME.phase='fight';GAME.mode='cpu';GAME.slow=1;PROJ.length=0;parts.length=0;effs.length=0;timers.length=0;cam.free=null;Object.assign(POST,POST0);
  fightCam(0,1);
}
function demoEnd(){GAME.demo=false;GAME.fighting=false;CINE=null;FLASH=null;FTR=[];PROJ.length=0;timers.length=0;TITLE.idle=0;TITLE.t=0;hitstop=0;GAME.slow=1;Object.assign(POST,POST0);POST.letter=0;showOff.id=null;}

/* ---------------- scenes ---------------- */
function sceneTitle(rdt){
  const S=US(),W=V.W,H=V.H;TITLE.idle=anyInput()?0:TITLE.idle+rdt;
  if(GAME.demo){if(anyInput()){demoEnd();PRESS.length=0;MOUSE.click=0;return;}stepFight(rdt);ui0();const a=.6+.4*Math.sin(performance.now()/400);drawLogo(W/2,H*.1,34*S,{a:.85});txt('PRESS ANY KEY',W/2,H-30*S,13,{w:800,it:1,al:'center',track:2,a,sh:1});return;}
  if(TITLE.idle>32&&CHARS_N()>=4&&!DEV_NODEMO){demoReset();return;}
  // the ones who are here show themselves, one after another
  TITLE.t+=rdt;const evs=liveEvents(),pool=playable();
  if(TITLE.n===0){TITLE.n=1;TITLE.id=evs.length?pick(evs).id:pick(pool).id;needChars([TITLE.id],1);needChars(pool.map(c=>c.id));}
  if(TITLE.t>9&&CHARS_N()>1){const c=pick(pool.filter(c=>CHARS[c.id]&&c.id!==TITLE.id));if(c){TITLE.t=0;TITLE.id=c.id;loadStage(c.stage);}}
  const up=showOff(rdt,TITLE.id,{side:.22});if(up&&!TITLE.up){TITLE.up=1;TITLE.t=0;}TITLE.fade=Math.min(1,(TITLE.fade||0)+(TITLE.up?rdt*1.4:0));ui0();
  if(TITLE.fade<1){X.fillStyle=`rgba(5,5,9,${1-TITLE.fade})`;X.fillRect(0,0,W,H);}
  shade('l',.86,.62);shade('b',.5,.22);
  const lx=W*.07,lw=505*S;drawLogo(lx+lw*.53,H*.27,112*S);txt('A DUEL OF SHADOWS',lx+4*S,H*.27+88*S,13,{w:800,it:1,track:4,c:'#aeb2c4',sh:1});
  const items=['PATHS','VERSUS CPU','VERSUS PLAYER','TRAINING','CONTROLS'];menuItems(items,lx+8*S,H*.53,21,41,'left',{w:290});
  if(up&&TITLE.up){const c=chOf(showOff.id);txt(c.name,W*.94,H*.86,30,{w:900,it:1,al:'right',track:.6,sh:1,a:.92});txt(c.title.toUpperCase(),W*.94,H*.86+18*S,10.5,{w:800,al:'right',track:2,c:mixC(c.col,'#ffffff',.25),sh:1});}
  else{const n=(performance.now()/160|0)%8;for(let i=0;i<8;i++)slab(W*.72+i*13*S,H*.5,9*S,7*S,2*S,'#ffffff',i===n?.9:.16);}
  // limited guests are on: say so, and for how long
  if(evs.length){const it=MENU.items[0];txt('LIMITED',it.x+128*S,it.y+it.h*.66,10,{w:800,it:1,track:1,c:MENU.sel===0?mixC(evs[0].col,'#000000',.35):evs[0].col});
    evs.slice(0,4).forEach((ev,i)=>{const st=spec(ev),x=W*.94,y=H*.08+i*44*S;txt(ev.name,x,y,20,{w:900,it:1,al:'right',track:.6,sh:1});txt((st.live?st.note:'')+(st.kept?'   ·   YOURS TO KEEP':'   ·   CLEAR THE PATH TO KEEP'),x,y+15*S,9.5,{w:700,al:'right',track:1,c:mixC(ev.col,'#ffffff',.3),sh:1});});}
  hints([[kn(0,'l')+' '+kn(0,'r'),'MOVE'],[kn(0,'u'),'JUMP'],[kn(0,'L'),'LIGHT'],[kn(0,'H'),'HEAVY'],[kn(0,'S'),'SPECIAL'],[kn(0,'T'),'THROW'],[kn(0,'U'),'ULTIMATE'],['HOLD BACK','BLOCK'],['M','SOUND '+(AU.on?'ON':'OFF')]]);
  const sn=syncNote();if(sn)txt(sn,lx+4*S,H*.53+items.length*41*S+4*S,9.5,{w:700,track:1,c:'#8b8fa2',sh:1});
  const n=nav();hoverMenu();moveMenu(n,items.length);
  if(n.ok||clickMenu()){SFX.pick();if(MENU.sel===0){GAME.scene='paths';PSCR.row=-1;return;}if(MENU.sel===4){openControls('title');return;}
    GAME.mode=['cpu','pvp','train'][MENU.sel-1];openSelect();}
}
const CHARS_N=()=>Object.keys(CHARS).length,DEV_NODEMO=/[?&]nodemo\b/.test(location.search);

/* ---------------- character select ---------------- */
const STUDIO={L:{keyD:[.5,.75,.72],keyC:[2.0,1.95,1.9],shadow:.75,ambS:[.34,.36,.5],ambG:[.16,.13,.17],rimD:[-.7,.4,-.6],rimC:[2,2,2.2],fogC:[.01,.01,.02],fogD:0,fogH:.004,fogS:900,fogM:0,hazeK:0,wind:.6},G:{lo:[1,1,1],mid:[1,1,1],hi:[1,1,1],sat:1.08,exp:1,bloom:.7,shaft:0,sun:null}};
const SELS=[{},{}];
function openSelect(keep){GAME.scene='select';SCENEFX=null;STG=null;CINE=null;FTR=[];parts.length=0;effs.length=0;if(!keep)PICK={c1:0,c2:1,step:0,l1:false,l2:false,stage:-1,opp:-1};else{PICK.step=0;PICK.l1=PICK.l2=false;}MENU.sel=0;SELS[0]={};SELS[1]={};ambStop();musStop();needChars(selectable().map(c=>c.id));}
function selBody(k,ch,frac,face,wd,rdt,on,lock){const Q=SELS[k];if(!CHARS[ch.id]){needChars([ch.id],1);if(!LOAD.ok)LOAD.now=[ch.id];Q.id=null;return null;}
  const f=showBody(ch.id,k?'b':'a'),tx=(frac-.5)*wd;if(Q.id!==ch.id){Q.id=ch.id;Q.t=0;Q.act=0;f.x=tx;resettle(f);SFX.whoosh&&SFX.whoosh();}Q.t+=rdt;f.face=face;f.x=lerp(f.x,tx,1-Math.pow(.002,rdt));f.ctrail=null;
  if(Q.act>0){Q.at+=rdt;const m=f.M.H,q=Q.at;if(q<m.d){f.pose=clipPose(m,q,f);const h=m.hits&&m.hits[0];if(h&&h.seg!=='box'&&q>h.t[0]-.08&&q<h.t[1]+.1)f.ctrail=h.seg||'w';}else f.pose=breathe(f,mixPose(f.P.stance,f.P.win,E.io(clamp((q-m.d)*3,0,1))));}
  else f.pose=breathe(f,f.P.stance);
  CU.turn(f,lock?0:.34);f.look=[.62,0];f.dis=Math.max(0,1-Q.t*3.2);f.alpha=1;f.tintC=lock?'#050508':null;f.tintK=lock?.97:0;livePose(f,rdt);f.auraK=0;return f;}
function sceneSelect(rdt){
  gameT+=rdt;const S=US(),W=V.W,H=V.H,L=selectable(),n=L.length,pvp=GAME.mode==='pvp',step=PICK.step;
  PICK.c1=clamp(PICK.c1,0,n-1);PICK.c2=clamp(PICK.c2,0,n-1);const a=L[PICK.c1],b=L[PICK.c2],la=spec(a).lock,lb=spec(b).lock;
  // the real stage slides in behind them once it is being chosen
  const wantS=step===2?(PICK.stage<0?b.stage:STAGE_IDS[PICK.stage]):null;
  if(wantS!==(STG?STG.id:null)){PICK.sw=(PICK.sw||0)+rdt;if(!wantS){STG=null;PICK.sw=0;}else if(PICK.sw>.22){loadStage(wantS);PICK.sw=0;}}else PICK.sw=0;
  if(!STG){Object.assign(LIGHT,STUDIO.L);LIGHT.rimC=vlerp(lin(a.col,2.2),lin(step?b.col:a.col,2.2),.5);Object.assign(GRADE,STUDIO.G);}
  const fv=.5,D=520,wd=2*D*Math.tan(fv/2)*W/H,sway=Math.sin(gameT*.35)*.05;CU.orb([0,-70,0],D,sway,.03,fv,0);cam.free.at[1]=80;cam.free.eye[1]=96;
  const P=pvp?[.25,.75]:step===0?[.27,1.4]:step===1?[.13,.42]:[.2,.5],bodies=[];
  const fa=selBody(0,a,P[0],1,wd,rdt,1,la);if(fa)bodies.push(fa);if(pvp||step>0){const fb=selBody(1,b,P[1],-1,wd,rdt,1,lb);if(fb)bodies.push(fb);}else SELS[1].id=null;
  const foc=step===1?b:a;SCENEFX=()=>{bodies.forEach((f,i)=>{const k=clamp(SELS[i].t*3,0,1);if(!STG){card('sigil',{x:f.x,y:-.6,z:0,s:88*k,face:'g',c:f.ch.col,a:.5,an:gameT*.15*(i?-1:1),k:1.4});card('glow',{x:f.x,y:-1,z:0,s:150,face:'g',c:f.ch.col,a:.35,k:.8});}
      if(rnd()<.25)pt({x:f.x+rnd(80,-80),y:-rnd(20,0),z:rnd(60,-60),vx:0,vy:-rnd(60,20),l:rnd(2,1),s:rnd(2.4,1),c:f.ch.col,t:'ember',g:-10});});};
  updFX(rdt);tickTimers(rdt);updCamFX(rdt);if(STG)updStage(rdt);
  if(GLOK)renderWorld(rdt,bodies,{bg:STG?null:{k:'grad',c:mixC(foc.col,'#000000',.95),c2:mixC(foc.col,'#000000',.76),floor:1}});SCENEFX=null;
  ui0();shade('b',.92,.42);shade('t',.6,.2);
  const steps=pvp?['CHOOSE YOUR SHADOWS','','STAGE']:GAME.mode==='train'?['CHOOSE YOUR SHADOW','CHOOSE A TRAINING PARTNER','STAGE']:['CHOOSE YOUR SHADOW','CHOOSE YOUR OPPONENT','THE FIGHT'];
  txt(steps[step],W*.05,H*.085,24,{w:900,it:1,track:1,sh:1});
  // roster: one slab each, faces cut from the models themselves
  const tw=Math.min(96*S,(W*.92)/n),th=Math.min(tw*1.12,104*S),y0=H-th-46*S,x0=W/2-tw*n/2,sk=10*S;PICK.cards=[];
  L.forEach((ch,i)=>{const sp=spec(ch),on1=PICK.c1===i,on2=(pvp||step>=1)&&PICK.c2===i,up=on1||on2?8*S:0,x=x0+i*tw,y=y0-up;PICK.cards.push({x,y:y0-8*S,w:tw,h:th+8*S,i});
    if(on1||on2)slab(x-1*S,y-3*S,tw-3*S,th+6*S,sk,on1&&on2?'#ffffff':on1?ch.col:'#ffffff');face2(ch.id,x+2*S,y,tw-9*S,th,sk,{dark:sp.lock,a:on1||on2?1:.62,z:1.05});
    if(sp.lock)txt('?',x+tw/2,y+th*.62,30,{w:900,it:1,al:'center',c:'#8a8ea0'});
    if(sp.badge&&!sp.lock)slab(x+2*S,y+th-13*S,tw-9*S,13*S,1.5*S,ch.col),txt(sp.live?sp.note:sp.badge,x+tw/2-3*S,y+th-3.5*S,7.5,{w:800,al:'center',track:.4,c:'#08080c'});
    const tag=(t,c,r)=>{const w=txtW(t,9.5,{w:900,it:1})+10*S,tx=r?x+tw-7*S-w-1*S:x+sk-1*S;slab(tx,y,w,14*S,1.8*S,c);txt(t,tx+w/2,y+10.6*S,9.5,{w:900,it:1,al:'center',c:'#08080e'});};
    if(on1)tag(pvp?'P1':'YOU',ch.col,0);if(on2)tag(pvp?'P2':GAME.mode==='train'?'DUMMY':'CPU','#ffffff',on1||pvp);});
  const big=(ch,x,y,al,lock,sz)=>{txt(lock?'? ? ?':ch.name,x,y,sz,{w:900,it:1,al,track:.4,sh:1});txt((lock?spec(ch).note:ch.title).toUpperCase(),x,y+18*S,11,{w:800,al,track:1.6,c:mixC(ch.col,'#ffffff',.3),sh:1});};
  if(pvp&&step<2){big(a,W*.05,y0-34*S,'left',la,42);big(b,W*.95,y0-34*S,'right',lb,42);if(PICK.l1)txt('READY',W*.05,y0-84*S,16,{w:900,it:1,track:2,c:a.col,sh:1});if(PICK.l2)txt('READY',W*.95,y0-84*S,16,{w:900,it:1,al:'right',track:2,c:b.col,sh:1});}
  else if(step<2){const ch=foc,sp=spec(ch),x=W*.6;let y=H*.15;big(ch,x,y,'left',sp.lock,46);y+=46*S;
    if(sp.lock){txt('LOCKED',x,y,15,{w:900,it:1,track:2,c:'#c9ccda'});if(sp.prog)txt(sp.prog,x,y+22*S,14,{w:700});}
    else{for(const l of wrapTxt(ch.bio,W*.34,13)){txt(l,x,y,13,{c:'#d3d6e2',sh:1});y+=18*S;}y+=10*S;
      [['POWER',(ch.pow-.8)/.5],['SPEED',(ch.spd-.75)/.45],['HEALTH',(ch.hp-850)/400]].forEach(([l,v],i)=>{const xx=x+i*132*S;txt(l,xx,y,9.5,{w:800,track:1.4,c:'#b9bccb',sh:1});for(let j=0;j<6;j++)slab(xx+j*18*S,y+7*S,15*S,6*S,3*S,j<Math.round(clamp(v,.1,1)*6)?ch.col:'rgba(255,255,255,.16)');});y+=42*S;
      drawMoveList(ch,x,y,{short:1,gap:17,cw:96});}}
  const rows=GAME.mode==='cpu'?['diff','stage','go']:['stage','go'];
  if(step===2){const sid=PICK.stage<0?'AUTO':STAGES[STAGE_IDS[PICK.stage]].name,lab={diff:'◀   '+AIL[GAME.diff].name+'   ▶',stage:'◀   '+sid+'   ▶',go:'FIGHT'},x=W*.68;big(a,W*.05,H*.18,'left',0,34);txt('VS',W*.05+4*S,H*.18+44*S,16,{w:900,it:1,c:'#c9ccda',sh:1});big(b,W*.05,H*.18+80*S,'left',0,34);
    menuItems(rows.map(r=>lab[r]),x,H*.32,20,46,'left',{w:300,col:a.col});}
  hints(step===2?[['↑ ↓','CHOOSE'],['← →','CHANGE'],['ENTER','CONFIRM'],['ESC','BACK']]:pvp?[['P1',kn(0,'l')+' '+kn(0,'r')+'  +  '+kn(0,'L')],['P2',kn(1,'l')+' '+kn(1,'r')+'  +  '+kn(1,'L')],['ESC','BACK'],['','KEYS ARE UNDER TITLE  /  CONTROLS']]:[['← →','CHOOSE'],['ENTER','CONFIRM'],['ESC','BACK']],{y:14});
  // input
  const nv=nav(pvp&&step<2),locked=i=>spec(L[i]).lock,act=k=>{SELS[k].act=1;SELS[k].at=0;SFX.pick();SFX.slash(.8);};
  if(nv.back){SFX.ui();if(step>0&&!pvp){PICK.step--;SELS[0].act=0;SELS[1].act=0;}else if(pvp&&step===2){PICK.step=0;PICK.l1=PICK.l2=false;SELS[0].act=SELS[1].act=0;}else{GAME.scene='title';MENU.sel=1;STG=null;showOff.id=null;TITLE.t=0;TITLE.idle=0;return;}}
  else if(step===0||step===1){
    const which=step===0?'c1':'c2';
    if(!pvp){if(nv.left){PICK[which]=(PICK[which]+n-1)%n;SFX.ui();}if(nv.right){PICK[which]=(PICK[which]+1)%n;SFX.ui();}
      if(MOUSE.click)for(const c of PICK.cards)if(MOUSE.x>c.x&&MOUSE.x<c.x+c.w&&MOUSE.y>c.y&&MOUSE.y<c.y+c.h){if(PICK[which]===c.i)nv.ok=1;PICK[which]=c.i;SFX.ui();}
      if(nv.ok&&locked(PICK[which])){SFX.block&&SFX.block();nv.ok=0;}
      if(nv.ok){if(step===0){act(0);PICK.step=1;if(PICK.c2===PICK.c1)PICK.c2=(PICK.c1+1)%n;while(locked(PICK.c2))PICK.c2=(PICK.c2+1)%n;}else{act(1);PICK.step=2;MENU.sel=GAME.mode==='cpu'?2:1;}}}
    else{// each player moves their own cursor with their own keys (or their own pad) and locks in with LIGHT
      const mv=(w,d)=>{PICK[w]=(PICK[w]+n+d)%n;SFX.ui();};
      for(const c of PRESS){if(!PICK.l1){if(K1.l.includes(c))mv('c1',-1);if(K1.r.includes(c))mv('c1',1);if(K1.L.includes(c)&&!locked(PICK.c1)){PICK.l1=true;act(0);}}
        if(!PICK.l2){if(K2.l.includes(c))mv('c2',-1);if(K2.r.includes(c))mv('c2',1);if((K2.L.includes(c)||c==='Enter'||c==='NumpadEnter')&&!locked(PICK.c2)){PICK.l2=true;act(1);}}}
      for(let i=0;i<2;i++){const w=i?'c2':'c1',lk=i?'l2':'l1';if(PICK[lk])continue;if(padHit(i,'l'))mv(w,-1);if(padHit(i,'r'))mv(w,1);if((padHit(i,'L')||padHit(i,'A'))&&!locked(PICK[w])){PICK[lk]=true;act(i);}}
      if(PICK.l1&&PICK.l2){PICK.step=2;MENU.sel=1;}}
  } else {
    hoverMenu();moveMenu(nv,rows.length);
    const row={diff:0,stage:1,go:2}[rows[MENU.sel]],chg=nv.left?-1:nv.right?1:0;if(chg){SFX.ui();if(row===0)GAME.diff=(GAME.diff+AIL.length+chg)%AIL.length;if(row===1)PICK.stage=((PICK.stage+1+chg+STAGE_IDS.length+1)%(STAGE_IDS.length+1))-1;}
    if(nv.ok||clickMenu()){if(row===2){SFX.pick();goFight(a,b,PICK.stage<0?b.stage:STAGE_IDS[PICK.stage],GAME.mode);}
      else if(row===0){GAME.diff=(GAME.diff+1)%AIL.length;SFX.ui();}else if(row===1){PICK.stage=((PICK.stage+2)%(STAGE_IDS.length+1))-1;SFX.ui();}}
  }
}

/* ---------------- fight, pause, results ---------------- */
function toTitle(){GAME.scene='title';MENU.sel=0;FTR=[];CINE=null;FLASH=null;PROJ.length=0;timers.length=0;STG=null;showOff.id=null;TITLE.t=0;TITLE.idle=0;hitstop=0;Object.assign(POST,POST0);POST.letter=0;ambStop();musStop();}
function pauseView(rdt){GAME.pt=(GAME.pt||0)+rdt;const[a,b]=FTR,k=E.ss(clamp(GAME.pt*1.6,0,1)),m=(a.x+b.x)/2,sep=Math.abs(a.x-b.x);if(CINE||FLASH){renderWorld(0,CINE?cineActors():FTR);return;}
  fightCam(0,1);setCam();const e=CAM3.eye.slice(),q=CAM3.at.slice();CU.orb([m,-92,0],Math.max(430,sep*1.5+200),Math.sin(GAME.pt*.16)*.75,.1,.55,0);const wd=.24*Math.max(430,sep*1.5+200);cam.free.at=vlerp(q,vadd(cam.free.at,[-wd*.3,0,0]),k);cam.free.eye=vlerp(e,cam.free.eye,k);renderWorld(0,FTR);cam.free=null;}
function sceneFight(rdt){
  const nv=nav();
  if(GAME.paused){pauseView(rdt);ui0();if(GAME.ctl){drawControls();ctlInput(rdt);}else drawPause(nv);return;}
  if(nv.pause&&!CINE&&!GAME.over){GAME.paused=true;GAME.pt=0;MENU.sel=0;SFX.ui();ui0();X.clearRect(0,0,V.W,V.H);pauseView(rdt);return;}
  if(CINE&&CINE.scene){const C=CINE,sh=C.shots[C.i];
    if(nv.back&&C.rt>.3)skipCine();
    else if((nv.ok||MOUSE.click)&&C.t>.3){const nx=sh.subs&&sh.subs.find(s=>s[2]>C.t+.05);C.t=nx?nx[2]-.1:sh.d;}}
  else if(CINE&&CINE.canSkip&&(nv.ok||nv.back||MOUSE.click)&&CINE.rt>.3)skipCine();
  if(GAME.scene!=='fight')return;
  if(GAME.mode==='train'){for(const c of PRESS){if(keyBound(c))continue;if(c==='Digit1'){TRAIN.dummy=(TRAIN.dummy+1)%DUMMY_MODES.length;FTR[1].ai=null;}if(c==='Digit2')TRAIN.meter=!TRAIN.meter;if(c==='KeyR'){resetRound(false);GAME.fighting=true;}}}
  stepFight(rdt);if(GAME.scene!=='fight')return;drawAnnounce(rdt);
  if(GAME.fade>0){GAME.fade=Math.max(0,GAME.fade-rdt*3.5);ui0();X.fillStyle=`rgba(0,0,0,${GAME.fade})`;X.fillRect(0,0,V.W,V.H);}
}
function drawPause(nv){
  const S=US();ui0();X.fillStyle='rgba(4,4,8,.34)';X.fillRect(0,0,V.W,V.H);shade('l',.85,.5);shade('r',.85,.62);
  txt('PAUSED',V.W*.06,V.H*.2,46,{w:900,it:1,track:.6,sh:1});
  const items=['RESUME','RESTART',GAME.mode==='path'?'QUIT PATH':'CHARACTER SELECT','TITLE','CONTROLS','SOUND   '+(AU.on?'ON':'OFF'),'MUSIC   '+(AU.music?'ON':'OFF')];
  menuItems(items,V.W*.06+8*S,V.H*.31,17,37,'left',{w:270,col:FTR[0].ch.col});drawMoveList(FTR[0].ch,V.W*.62,V.H*.13,{gap:20});hoverMenu();moveMenu(nv,items.length);
  if(nv.pause&&!PRESS.includes('KeyK')){GAME.paused=false;return;}
  if(nv.ok||clickMenu()){SFX.ui();const s=MENU.sel;
    if(s===0)GAME.paused=false;else if(s===1){GAME.paused=false;startMatch(FTR[0].ch,FTR[1].ch,STG.id,GAME.mode);}
    else if(s===2){GAME.paused=false;if(GAME.mode==='path'){pathFinish();return;}openSelect(1);}
    else if(s===3){GAME.paused=false;toTitle();}
    else if(s===4)openControls('pause');else if(s===5)auMute();else if(s===6)AU.music=!AU.music;}
}
function sceneResults(rdt){
  const w=GAME.winner,l=opp(w),S=US(),W=V.W,H=V.H;gameT+=rdt;GAME.resT=(GAME.resT||0)+rdt;const t=GAME.resT,s=w.ch.h,d=w.face;
  w.st='win';w.pose=breathe(w,w.P.win);w.look=[.55,0];l.st='ko';l.pose=l.P.down;l.x=w.x+190*d;l.z=-70;l.y=0;l.ry=0;l.alpha=1;
  const D=360*s,az=(.42+Math.sin(t*.12)*.22)*d;CU.orb([w.x,-96*s,0],D,az,.03,.5,0);const wd=2*D*Math.tan(.25)*W/H,r=[Math.cos(az),0,-Math.sin(az)];cam.free.eye=vadd(cam.free.eye,r,-.2*wd);cam.free.at=vadd(cam.free.at,r,-.2*wd);
  updFX(rdt);updCamFX(rdt);if(STG)updStage(rdt);POST.back=.38;POST.backC=mixC(w.ch.col,'#000000',.9);renderWorld(rdt,FTR);POST.back=0;
  ui0();shade('l',.9,.62);const x=W*.06,col=w.ch.col,k=E.s(clamp(t*2.4,0,1));
  txt(GAME.mode==='pvp'?(w.side?'PLAYER 2 WINS':'PLAYER 1 WINS'):(w.side?'DEFEAT':'VICTORY'),x-(1-k)*80*S,H*.2,66,{w:900,it:1,track:.4,a:k,sh:1});slab(x,H*.2+14*S,360*S*k,4*S,5*S,col);
  txt(w.ch.name,x,H*.2+52*S,24,{w:900,it:1,track:.8,c:mixC(col,'#ffffff',.3),sh:1});
  [['DAMAGE',w.stats.dmg],['BEST COMBO',w.stats.maxCombo+' HITS'],['ROUNDS',w.wins+' - '+l.wins]].forEach(([a,b],i)=>{const q=clamp(t*3-i*.35-.4,0,1);txt(a,x,H*.2+(88+i*24)*S,11.5,{w:700,track:1.4,c:'#a9adbf',a:q});txt(String(b),x+150*S,H*.2+(88+i*24)*S,16,{w:900,it:1,a:q});});
  const path=GAME.mode==='path',items=path?['TRY AGAIN','GIVE UP']:['REMATCH','CHARACTER SELECT','TITLE'];
  if(path)txt('FIGHT '+(PATH.i+1)+' OF '+PATHS[PATH.id].fights.length+'   ·   '+PATHS[PATH.id].title,x,H*.2+170*S,11,{w:700,track:1,c:'#a9adbf'});
  menuItems(items,x+8*S,H*.62,20,42,'left',{w:290,col});hoverMenu();const sn=syncNote();if(sn)txt(sn,x,H-28*S,10,{w:700,track:1,c:'#8b8fa2'});
  const nv=nav();moveMenu(nv,items.length);if(t<.5)return;
  if(nv.ok||clickMenu()){SFX.pick();const m=MENU.sel;l.z=0;if(path){if(m===0)pathFight(true);else pathFinish();}
    else if(m===0)startMatch(FTR[0].ch,FTR[1].ch,STG.id,GAME.mode);else if(m===1)openSelect(1);else toTitle();}
}

/* ---------------- loop ---------------- */
let lastT=performance.now(),FPS={n:0,t:0,v:60};
function tick(rdt){
  FRAMEDT=rdt;readPads();stepLoad();
  if(PRESS.includes('KeyM')&&!CTL.listen&&!(GAME.scene==='fight'&&keyBound('KeyM')))auMute();
  const sc=GAME.scene;
  try{
    if(!shadersReady()&&sc!=='fight'){showWait();X.clearRect(0,0,V.W,V.H);drawLogo(V.W/2,V.H*.45,110*US());return;}
    if(sc!=='fight'&&!CINE&&!GAME.demo||sc==='fight'&&FTR.some(f=>f&&!PORT[f.ch.id]&&CHARS[f.ch.id]))stepPortraits();
    ui0();X.clearRect(0,0,V.W,V.H);
    if(sc==='title')sceneTitle(rdt);else if(sc==='load')sceneLoad(rdt);else if(sc==='select')sceneSelect(rdt);else if(sc==='fight')sceneFight(rdt);else if(sc==='results')sceneResults(rdt);else if(sc==='paths')scenePaths(rdt);else if(sc==='controls')sceneControls(rdt);
    drawToasts(rdt);menuMusic();
  }catch(e){console.error(e);if(window.__THROW)throw e;}
  finally{PRESS.length=0;MOUSE.click=0;MOUSE.moved=0;}
}
function frame(now){
  const rdt=Math.min(.05,Math.max(0,(now-lastT)/1000));lastT=now;FPS.n++;FPS.t+=rdt;if(FPS.t>=1){FPS.v=FPS.n/FPS.t;FPS.n=0;FPS.t=0;}
  if(!QUAL.lock&&!document.hidden&&rdt>0&&GAME.scene!=='load'){QUAL.ema=lerp(QUAL.ema,rdt,.04);if(QUAL.ema>1/38){QUAL.t+=rdt;if(QUAL.t>2.2&&QUAL.lvl<QUAL.scale.length-1){QUAL.lvl++;QUAL.t=0;QUAL.ema=1/50;resize();}}else QUAL.t=Math.max(0,QUAL.t-rdt);}
  tick(rdt);requestAnimationFrame(frame);
}
addEventListener('resize',resize);
if(GLOK){resize();initPost();initChar();initStage();initFx();loadWorkers();if(!window.__NOLOOP)requestAnimationFrame(frame);}
else{resize();ui0();X.fillStyle='#07070c';X.fillRect(0,0,V.W,V.H);drawLogo(V.W/2,V.H*.4,90*US());txt('UMBRA NEEDS WEBGL 2. TRY A NEWER BROWSER, OR TURN ON HARDWARE ACCELERATION.',V.W/2,V.H*.66,14,{w:600,al:'center'});}
