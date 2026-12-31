
/* =======================================================================
   VIEW — one frame of the world, in order: shadows, sky and set, fighters,
   light and smoke, distortion, post.
   ======================================================================= */
const CAMX={tr:0,punch:0,seed:0,kick:0,kd:0};
function shake(a){CAMX.tr=Math.min(1,CAMX.tr+a/22);}
function camPunch(a){CAMX.punch=Math.min(.25,CAMX.punch+a);}
function updCamFX(dt){POST.flash=Math.max(0,POST.flash-dt*4.5);CAMX.tr=Math.max(0,CAMX.tr-dt*2);CAMX.punch=Math.max(0,CAMX.punch-dt*.9);CAMX.seed+=dt;
  // two slow waves, not noise: a knock you feel, not a buzz
  const s=CAMX.tr*CAMX.tr*17*V.k0,t=CAMX.seed;cam.shx=(Math.sin(t*47)+Math.sin(t*31+1)*.6)*.62*s;cam.shy=(Math.sin(t*41+2)+Math.sin(t*59)*.5)*.62*s;}
/* the fight camera keeps its own state; punches, KO push-ins and flashes are laid on top */
const FC={x:0,y:-200,z:1,yaw:0};
function fightCam(dt,snap){
  const a=FTR[0],b=FTR[1],mid=(a.x+b.x)/2,sep=Math.abs(a.x-b.x),visW=V.W/V.k0;
  const tz=clamp(visW/(sep+330),.98,1.42),kk=snap?1:1-Math.pow(.03,dt);FC.z=lerp(FC.z,tz,kk);
  const k=V.k0*FC.z,top=Math.min(a.y+a.ry,b.y+b.ry)-215;
  let cy=-(V.H*.315)/k;const topS=V.H/2+(top-cy)*k;if(topS<V.H*.1)cy=top-(V.H*.1-V.H/2)/k;
  FC.y=snap?cy:lerp(FC.y,cy,1-Math.pow(.02,dt));
  const hw=(V.W/2)/k,cx=hw>ARENA+110?0:clamp(mid,-ARENA-110+hw,ARENA+110-hw);
  FC.x=snap?cx:lerp(FC.x,cx,1-Math.pow(.006,dt));
  // the lens drifts a little toward whoever is pressing, so the set turns behind the fight
  const ty=clamp((mid/ARENA)*.16+(a.vx+b.vx)*.00006,-.2,.2);FC.yaw=snap?ty:lerp(FC.yaw,ty,1-Math.pow(.25,dt));
  cam.x=FC.x;cam.y=FC.y;cam.z=FC.z*(1+CAMX.punch);cam.yaw=FC.yaw;cam.pitch=.045;cam.fov=.5;cam.tz=0;cam.free=null;cam.roll=snap?0:lerp(cam.roll,0,kk);
}
const accOf=ch=>lin(ch.col);
function bodyOpts(f){const o={acc:accOf(f.ch),accK:.55,face:faceOf(f),alpha:f.alpha===undefined?1:f.alpha,dis:f.dis||0,veil:f.veil||0,hot:f.hot&&f.hot!==true?f.hot:f.hot?1:0};
  if(f.flash>0){o.tint=[1,1,1];o.tintK=Math.min(1,f.flash/.12)*.55;}if(f.st==='frozen'){o.tint=lin('#5ab8ff');o.tintK=.4+.1*Math.sin(gameT*30);}if(f.tintC){o.tint=lin(f.tintC);o.tintK=f.tintK;}if(f.perfect>0){o.tint=[1,1,1];o.tintK=f.perfect*2;}return o;}
const GRIG={};
function ghostBones(f,g){if(g.m)return g.m;const id=f.ch.id,R=GRIG[id]||(GRIG[id]=mkRig(f.ch));R.C=charOf(id);solveRig(R,{ch:f.ch,pose:g.pose,x:g.x,y:g.y,z:g.z,ry:0,face:g.face},0,{snap:1});return g.m=R.m.slice();}
/* o: bg (a backdrop from BACKS instead of the stage), imp (impact frame {bg,ink}), noStage, extra(pass) */
function renderWorld(dt,actors,o){
  o=o||{};const imp=o.imp||POST.imp,bs=[];VT.t+=FRAMEDT;
  // bodies: pose, bones, cloth
  for(const f of actors){if(f.alpha<=0&&!f.ghosts.length)continue;const air=!f.ground||f.ry<-2||f.st==='air'||(f.st==='move'&&f.mv&&f.mv.air)||f.st==='down'||f.st==='ko';
    const sh=f.shk>0?Math.sin(f.shk*150)*4.2*Math.min(1,f.shk/.1):0;poseBody(f,hitstop>0?0:dt,{plant:!air&&!(f.st==='cine'&&f.y<-3),dx:sh});if(f.alpha>0)bs.push(f);recordTrails(f);}
  weather.off=!!o.bg;setCam();stepLights(dt);if(typeof fxFrame==='function')fxFrame(dt,actors);uploadFrame();
  // shadows
  gl.bindFramebuffer(gl.FRAMEBUFFER,RT.sh.f);gl.viewport(0,0,RT.sh.w,RT.sh.h);gl.colorMask(false,false,false,false);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);gl.clearDepth(1);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);
  if(!imp)for(const f of bs)if(!f.noShadow)drawChar(f.rig,'shadow');if(STG&&!o.bg&&!imp)stageShadow();gl.disable(gl.POLYGON_OFFSET_FILL);gl.colorMask(true,true,true,true);
  if(!imp&&!o.bg&&STG)stageReflect(bs);
  // the scene
  gl.bindFramebuffer(gl.FRAMEBUFFER,RT.ms.f);gl.viewport(0,0,V.gw,V.gh);
  if(imp){const b=lin(imp.bg);gl.clearColor(b[0],b[1],b[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
    for(const f of bs)drawChar(f.rig,'main',{mode:2,acc:lin(imp.ink),tint:b,alpha:1});for(const f of bs)drawChar(f.rig,'line',{mode:2,acc:lin(imp.ink),out:2.4});
    if(typeof fxImpact==='function')fxImpact(imp);}
  else{gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    if(o.bg)drawBack(o.bg);else if(STG)stageDraw();
    if(POST.back>0)drawDim(POST.backC,POST.back);   // the world behind them goes dark; they do not
    gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);
    if(typeof fxDecals==='function')fxDecals();
    gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);
    for(const f of bs){const q=bodyOpts(f);drawChar(f.rig,'main',q);drawChar(f.rig,'line',q);}
    if(o.extra)o.extra('solid');
    // afterimages and auras: light only
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);
    for(const f of actors){for(const g of f.ghosts){const u=g.t/(g.l||.26);if(u<1)drawChar(f.rig,'main',{mode:1,bones:ghostBones(f,g),acc:g.ui?lin('#a9c6ff'):accOf(f.ch),alpha:(g.ui?.75:.5)*(1-u)*(1-u)});}
      if(f.alpha>0&&(f.ch.aura||f.auraK>0))drawAura(f);}
    gl.disable(gl.BLEND);gl.depthMask(true);
    if(typeof fxDraw==='function')fxDraw();
    if(o.extra)o.extra('light');}
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,RT.ms.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,RT.hdr.f);gl.blitFramebuffer(0,0,V.gw,V.gh,0,0,V.gw,V.gh,gl.COLOR_BUFFER_BIT,gl.NEAREST);
  gl.bindFramebuffer(gl.FRAMEBUFFER,RT.dist.f);gl.viewport(0,0,RT.dist.w,RT.dist.h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);if(!imp&&typeof fxDistort==='function')fxDistort();
  runPost();gl.bindVertexArray(null);useProg.cur=null;FRAMEL.length=0;
}
let FRAMEDT=1/60;
/* a skin of light just off the body, licking upward */
function drawAura(f){const k=(f.auraK===undefined||f.auraK===0?(f.ch.aura?.45:0):f.auraK)*(f.alpha===undefined?1:f.alpha),c=lin(f.auraC||(f.ch.aura?'#a9c6ff':f.ch.col)),t=gameT*9+f.side*3;
  for(const[s,a]of[[.8,.2],[2.2+Math.sin(t)*.5,.1],[4.4+Math.sin(t*.7+1)*1,.05]])drawChar(f.rig,'main',{mode:1,acc:c,alpha:a*k,spread:s});}
