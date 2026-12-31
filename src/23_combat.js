
/* =======================================================================
   COMBAT FX — every fighter's projectiles and special effects, in space.
   A projectile may carry fx(p,dt): what it looks like this frame. EX
   versions (p.ex) are bigger, faster and hit twice.
   ======================================================================= */
/* an impact frame keeps the light, but as ink */
function fxImpact(imp){if(!FXQ.n)return;const c=lin(imp.ink),B=FXQ.d,T=fxDraw.t||(fxDraw.t=new Float32Array(B.length));let j=0;for(let i=0;i<FXQ.n;i++){const o=i*FXS,k=B[o+17];if(B[o+16]<.5||k===FK.glow||k===FK.smoke||k===FK.flare||k===FK.rain||k===FK.ring)continue;T.set(B.subarray(o,o+FXS),j*FXS);const q=j*FXS;for(let n=0;n<3;n++)T[q+9+n]=T[q+13+n]=c[n];T[q+12]*=1.6;T[q+16]=0;j++;}
  if(j){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.disable(gl.CULL_FACE);_inst(T,j,PG.fx);gl.depthMask(true);gl.disable(gl.BLEND);}}
const tipXY=f=>{const t=trailSeg(f)[1];return t;};
const zOf=f=>{const t=tipOf(f);return clamp(t[2]*.5,-10,12);};
/* ---------------- ASHEN: a crescent cut loose from the blade ---------------- */
function projCrescent(f){const col=f.ch.col;SFX.slash&&SFX.slash(1.2);
  spawnProj(f,{kind:'crescent',dx:80,dy:-86,v:780,r:30,life:1.3,h:{dmg:60,hs:.45,bs:.28,kb:230,stop:.08,cls:'S',chip:1,fx:'slash'},seg:p=>[[p.x,p.y-60*p.sc,p.x,p.y+60*p.sc,26*p.sc]],
    fx(p,dt){const d=p.dir,s=(82+Math.sin(p.t*40)*3)*p.sc,a=Math.min(1,p.t*14);card('crescent',{x:p.x,y:p.y,z:0,sx:s,sy:s*1.12,an:0,face:'xy',flip:d<0,c:col,c2:'#fff0f0',k:3,a,e:0});card('crescent',{x:p.x-d*20,y:p.y,z:-6,sx:s*1.18,sy:s*1.26,face:'xy',flip:d<0,c:col,c2:col,k:1.2,a:a*.5});card('glow',{x:p.x+d*8,y:p.y,s:s*1.5,c:col,k:.8,a:.6});glowLight(p.x,p.y,col,330,2.6,50);
      card('spark',{x:p.x-d*170,y:p.y+4,z:0,d:[d*190,0,0],sy:34*p.sc,c:col,k:1.1,a:.5,e:.2});if(rnd()<dt*90)pt({x:p.x-d*20,y:p.y+rnd(70,-70),vx:-d*rnd(220,40),vy:-rnd(90,10),l:rnd(.6,.25),s:rnd(4,1.6),c:col,t:'ember',g:-60});if(rnd()<dt*30)crack&&p.y>-140&&pt({x:p.x,y:-2,vx:-d*rnd(120),vy:-rnd(300,120),l:.4,s:rnd(4,2),t:'rock',g:1500});},
    die(p){sparks(p.x,p.y,14,col,480,undefined,0,3,.35);}});}
/* ---------------- VEX: a thrown kunai ---------------- */
function projKunai(f){const col=f.ch.col;SFX.throwK&&SFX.throwK();const n=f.exOn?3:1;
  for(let i=0;i<n;i++){const p=spawnProj(f,{kind:'kunai',dx:50,dy:-118,v:1300,r:13,life:.9,h:{dmg:n>1?20:34,hs:.32,bs:.2,kb:140,stop:.05,cls:'S',chip:1,fx:'pierce'},
    fx(p){const d=p.dir,a=Math.atan2(-p.vy,p.vx);prop('kunai',M4.mul(M4.trs(p.x,-p.y,0,0,0,a),M4.trs(0,0,0,p.t*26,0,0)));card('spark',{x:p.x-Math.cos(a)*150,y:p.y+Math.sin(a)*150,z:0,d:[Math.cos(a)*150,-Math.sin(a)*150,0],sy:8,c:col,k:2.4,a:.8,e:.5});card('glow',{x:p.x,y:p.y,s:26,c:col,k:.9});glowLight(p.x,p.y,col,200,1.2,40);}});p.vy=(i-(n-1)/2)*150;p.hitN=1;}}
/* ---------------- GOLIATH: the ground stands up and walks ---------------- */
function projQuake(f){const col=f.ch.col;quakeFX(f.x+90*f.face,col,.9);
  spawnProj(f,{kind:'quake',dx:110,dy:0,v:660,r:30,life:1.05,noclash:1,h:{dmg:70,hs:.5,bs:.3,kb:260,stop:.1,cls:'S',chip:1,fx:'blunt',lift:420,kd:1},seg:p=>[[p.x,-6,p.x,-80*p.sc,28*p.sc]],acc:0,
    fx(p,dt){p.acc+=dt;const s=p.sc;if(p.acc>.045){p.acc=0;debris(p.x,-2,4,520*s,9);sparks(p.x,-8,6,col,520,-PI/2,.6,3.4,.4);dust(p.x,2,p.dir,1);crack(p.x,.5*s,col,0);}
      for(let i=0;i<3;i++)card('quake',{x:p.x-p.dir*i*26,y:-(62-i*12)*s,z:i*9-9,sx:(44-i*6)*s,sy:(64-i*12)*s,face:'up',c:col,c2:'#fff0c0',k:2.6,sd:i+(p.t*9|0),a:1-i*.2});for(let i=0;i<5;i++){const a=hash(i*7+(p.t*14|0));card('shard',{x:p.x+(a-.5)*70,y:-14-a*44*s,z:rnd(20,-20),s:(8+a*13)*s,an:a*9,c:'#5a4a42',c2:'#241a18',add:0,sd:a});}glowLight(p.x,-50,col,420,3.4,60);}});}
/* ---------------- SOL: a small sun ---------------- */
function projOrb(f){const col=f.ch.col,K=trailSeg(f);SFX.boom&&SFX.boom(.35);
  const p=spawnProj(f,{kind:'orb',v:580,r:28,life:1.6,h:{dmg:62,hs:.46,bs:.3,kb:250,stop:.09,cls:'S',chip:1,fx:'palm'},
    fx(p,dt){const r=(46+Math.sin(p.t*30)*2)*p.sc;card('ki',{x:p.x,y:p.y,z:4,s:r*1.5,c:col,c2:'#fffbe0',k:2.4,sd:p.sd||0});card('star',{x:p.x,y:p.y,z:2,s:r*2,an:p.t*1.4,c:col,k:.9,e:.6,a:.55});card('glow',{x:p.x,y:p.y,s:r*3.4,c:col,k:.7});glowLight(p.x,p.y,col,460,3.4,70);if(rnd()<dt*70)pt({x:p.x-p.dir*10,y:p.y+rnd(22,-22),vx:-p.dir*rnd(240,60),vy:rnd(60,-60),l:rnd(.5,.2),s:rnd(3.4,1.4),c:col,t:'spark',g:0});},
    die(p){ring(p.x,p.y,col,12,120,.3,9);burstFX(p.x,p.y,p.dir,col,1);}});p.x=K[1][0]+20*f.face;p.y=K[1][1];}
/* ---------------- MORROW: a hex that hunts, thorns that rise, a binding light ---------------- */
function projHex(f){const col=f.ch.col,K=trailSeg(f);SFX.hex&&SFX.hex();
  const p=spawnProj(f,{kind:'hex',v:400,r:24,life:2.4,h:{dmg:58,hs:.5,bs:.3,kb:220,stop:.09,cls:'S',chip:1,fx:'hex'},upd(p,dt){const o=opp(p.own),ty=o.y+o.ry-110;p.vy=lerp(p.vy,clamp((ty-p.y)*3,-220,220),Math.min(1,dt*2));},
    fx(p,dt){const r=30*p.sc;card('sigil',{x:p.x,y:p.y,z:0,s:r*1.9,c:col,k:1.8,t:Math.min(1,p.t*4)});card('purple',{x:p.x,y:p.y,z:4,s:r*1.05,c:col,c2:'#f6dcff',k:1.8});for(let i=0;i<3;i++){const a=p.t*5+i*TAU/3;card('glow',{x:p.x+Math.cos(a)*r*1.5,y:p.y+Math.sin(a)*r*.8,z:Math.sin(a+1)*r*1.2,s:9,c:col,k:3});}glowLight(p.x,p.y,col,360,2.6,60);if(rnd()<dt*44)pt({x:p.x,y:p.y,vx:rnd(60,-60),vy:rnd(60,-60),l:rnd(.7,.3),s:rnd(5,2),c:col,t:'orb',g:-50});},
    die(p){fx('sigil',{x:p.x,y:p.y,s:[40,100],c:col,l:.35,t0:1});}});p.x=K[1][0];p.y=K[1][1];}
function projThorns(f){const o=opp(f),col=f.ch.col,tx=clamp(o.x,f.x-460,f.x+460);SFX.hex&&SFX.hex();
  spawnProj(f,{kind:'thorns',x:tx,y:0,v:0,vx:0,r:30,life:.8,delay:.36,noclash:1,h:{dmg:66,hs:.6,bs:.3,kb:60,lift:820,kd:'launch',stop:.1,cls:'S',chip:1,fx:'hex'},seg:p=>p.t<.36||p.t>.6?[]:[[p.x,-4,p.x,-150*p.sc,28*p.sc]],
    upd(p){if(p.t>=.36&&!p.fired){p.fired=1;debris(p.x,-2,12,760,8);dust(p.x,10,0,1.3);shake(6);SFX.boom&&SFX.boom(.4);flashLight(p.x,-70,col,420,4,.35,60);fx('pillar',{x:p.x,y:-110,sx:70,sy:112,c:col,l:.4,face:'up',k:1.8});}},
    fx(p){card('sigil',{x:p.x,y:-1,z:0,s:92*p.sc,face:'g',c:col,k:2,t:Math.min(1,p.t*3.4),a:p.t>.6?Math.max(0,1-(p.t-.6)/.2):1});if(p.t<.36)return;const u=E.b(clamp((p.t-.36)/.12,0,1)),dn=p.t>.62?1-clamp((p.t-.62)/.16,0,1):1;for(let i=0;i<7;i++){const a=i/7*TAU,r=i?34:0,h=(1-.32*(i?hash(i*3):0))*u*dn*p.sc;prop('thorn',M4.mul(M4.trs(p.x+Math.cos(a)*r,(h-1)*10,Math.sin(a)*r*.8,Math.sin(a)*.26,a,-Math.cos(a)*.26),M4.trs(0,0,0,0,0,0,p.sc,Math.max(.01,h),p.sc)));}glowLight(p.x,-60,col,360,2.4*dn,60);}});}
function projBeam(f){const col=f.ch.col,K=trailSeg(f);SFX.beam&&SFX.beam();
  const p=spawnProj(f,{kind:'beam',v:2300,r:34,life:.5,noclash:1,h:{dmg:40,hs:1,cine:1,kb:0,cls:'U',stop:.12},seg:p=>[[p.own.x+10*p.dir,p.y,p.x,p.y,p.r]],
    fx(p){const a=1-p.t/.5;card('beam',{x:p.sx,y:p.y,z:0,d:[p.x-p.sx,0,0],sy:62,c:col,c2:'#ffffff',k:2.6,a,e:Math.abs(p.x-p.sx)/80});card('flare',{x:p.sx,y:p.y,s:150,c:col,k:2.4,a});glowLight((p.sx+p.x)/2,p.y,col,620,3*a,80);}});p.x=K[1][0];p.y=K[1][1];p.sx=p.x;ring(p.x,p.y,col,10,130,.3,9);}
/* ---------------- BOLT: a jab that is mostly lightning ---------------- */
function projVolt(f){const col=f.ch.col,K=trailSeg(f);SFX.zap&&SFX.zap();
  const p=spawnProj(f,{kind:'volt',v:0,vx:0,r:24,life:.24,noclash:1,h:{dmg:52,hs:.46,bs:.28,kb:260,stop:.09,cls:'S',chip:1,fx:'volt'},seg:p=>p.t<.12?[[p.x,p.y,p.x+(300*p.sc)*p.dir,p.y,24*p.sc]]:[],n:0,
    fx(p,dt){p.n-=dt;const L=300*p.sc;if(p.n<=0){p.n=.035;for(let i=0;i<3;i++)bolt(p.x,p.y,p.x+rnd(L*1.08,L*.86)*p.dir,p.y+rnd(40,-40),col,(1.3-i*.35)*p.sc,10,rnd(70,-70));}card('elec',{x:p.x+12*p.dir,y:p.y,z:10,s:52*p.sc,c:col,k:2.6});card('glow',{x:p.x+L*.5*p.dir,y:p.y,sx:L*.6,sy:60,c:col,k:.8,a:1-p.t/.24});glowLight(p.x+L*.5*p.dir,p.y,col,520,4,60);}});p.x=K[1][0];p.y=K[1][1];}
/* ---------------- RIN: a gust with an edge ---------------- */
function projPetals(f){const col=f.ch.col,K=trailSeg(f);
  const p=spawnProj(f,{kind:'petals',v:760,r:38,life:.5,h:{dmg:54,hs:.46,bs:.28,kb:250,stop:.08,cls:'S',chip:1,fx:'pierce'},
    fx(p,dt){const a=1-Math.max(0,p.t-.3)/.2,s=p.sc;for(let i=0;i<10;i++){const q=p.t*13+i*TAU/10,r=(26+i%3*10)*s;card('petal',{x:p.x+Math.cos(q)*r*.5-p.dir*i*5,y:p.y+Math.sin(q)*r,z:Math.cos(q)*r,sx:9*s,sy:5*s*Math.abs(Math.sin(q*.7))+1,an:q*1.7,c:i%2?'#ff8ac8':'#ffd4ea',c2:'#fff4fa',add:0,a});}card('spiral',{x:p.x,y:p.y,z:0,s:66*s,face:[1,0,.25],c:col,c2:'#ffe4f2',k:2.2,a:a*.8,t:.2});card('spark',{x:p.x-p.dir*140,y:p.y,d:[p.dir*180,0,0],sy:26*s,c:col,k:1.6,a:a*.7,e:.4});glowLight(p.x,p.y,col,320,2,50);
      if(rnd()<dt*120)pt({x:p.x+rnd(20,-20),y:p.y+rnd(46,-46),vx:p.vx*.4+rnd(90,-90),vy:rnd(90,-90),l:rnd(.9,.4),s:rnd(5,2.6),c:rnd()<.5?'#ff9ad0':'#ffd4ea',c2:'#ffffff',t:'petal',g:80,dr:.35});},
    die(p){petalBurstAt(p.x,p.y,col,16);}});p.x=K[1][0];p.y=K[1][1];}

/* a full sprint: long strides, both feet off the ground, arms driving */
function runPose(f,u,o){o=o||{};const w=u*TAU,s=Math.sin(w),c=Math.cos(w),ln=o.lean===undefined?.42:o.lean;const p=P({y:7-Math.abs(c)*6,lean:ln,ch:.08,hd:-ln*.55,pt:.5,aF:[ln+.1-s*1.15,1.35,0],aB:[ln+.1+s*1.15,1.35,0]});
  const leg=q=>{const a=Math.sin(q),b=Math.cos(q);return[a*.95+.22,-.35-Math.max(0,b)*1.55-Math.max(0,-a)*.35,0];};p.lF=leg(w);p.lB=leg(w+PI);const ps=poseSet(f.ch).stance;p.wa=f.ch.wep==='none'?0:ps.wa+(ps.lean-ln)*0+(f.ch.stance==='blade'?-2.6:f.ch.stance==='assassin'?-1.2:0);p.wb=(ps.wb||0)-1.1;return p;}
