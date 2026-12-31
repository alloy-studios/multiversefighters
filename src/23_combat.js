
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

/* ---------------- GOJO: Blue pulls, Red throws, Infinity never lets it arrive ---------------- */
function blueFX(x,y,z,R,a,o){o=o||{};if(R<=.5||a<=0)return;card('blue',{x,y,z,s:R*2.6,c:'#2f64ff',c2:'#e6f0ff',k:2.1,a});card('glow',{x,y,z:z-8,s:R*4.4,c:'#1c46d8',k:.75,a});bend(x,y,R*3.6,1.1*a,1,.4,z);glowLight(x,y,'#3a78ff',R*9,3.2*a,z+30);
  for(let i=0;i<(o.n||2);i++){const an=rnd(TAU),r=R*rnd(3.8,2);pt({x:x+Math.cos(an)*r,y:y+Math.sin(an)*r*.8,z:z+rnd(1,-1)*r*.6,vx:-Math.cos(an)*r*4-Math.sin(an)*r*2,vy:-Math.sin(an)*r*3.4+Math.cos(an)*r*2,l:.22,s:rnd(3,1.2),c:rnd()<.5?'#7fb0ff':'#e6f0ff',t:'spark',g:0,dr:.8});}}
function redFX(x,y,z,R,dir,a){if(R<=.5||a<=0)return;card('red',{x,y,z,s:R*2.7,c:'#ff2238',c2:'#fff0ee',k:2.4,a});if(dir)card('spark',{x:x-dir*R*7,y,z,d:[dir*R*7.4,0,0],sy:R*1.05,c:'#ff2d40',k:2,a,e:.4});card('glow',{x,y,z,s:R*4.6,c:'#ff1a30',k:.8,a});glowLight(x,y,'#ff2d40',R*11,3.6*a,z+30);}
function purpleFX(x,y,z,R,a){if(R<=.5||a<=0)return;card('purple',{x,y,z,s:R*1.13,c:GOJO_PURPLE,c2:'#fff4ff',k:2.2,a});card('glow',{x,y,z:z-6,s:R*2.6,c:'#8a30ff',k:.9,a});bend(x,y,R*1.9,.9*a,2,.4,z);glowLight(x,y,'#b04dff',R*7,4.5*a,z+60);if(rnd()<.6){const a1=rnd(TAU),a2=a1+rnd(1.6,.6);bolt(x+Math.cos(a1)*R,y+Math.sin(a1)*R,x+Math.cos(a2)*R*1.5,y+Math.sin(a2)*R*1.5,rnd()<.5?'#ff5070':'#6a9cff',Math.min(1.4,R/60),z,z+rnd(R,-R));}}
function gojoBlue(f){SFX.hex&&SFX.hex();tn(.8,{w:'sine',f0:180,f1:60,g:.12,wet:1});
  const p=spawnProj(f,{kind:'blue',v:0,r:40,life:.95,noclash:1,seg:()=>[],nextHit:.18,hitsLeft:5,
    upd(p,dt){const o=opp(p.own);if(o.st!=='down'&&o.st!=='ko'&&o.st!=='thrown'&&o.st!=='cine'&&o.inv<=0){const dx=p.x-o.x;if(Math.abs(dx)>30&&Math.abs(dx)<380*p.sc)o.x+=Math.sign(dx)*Math.min(Math.abs(dx)-30,(o.st==='block'?240:430)*dt*p.sc);}
      if(p.t>=p.nextHit&&p.hitsLeft>0){p.nextHit+=.15;const hit=segsVsCaps([[p.x,p.y,p.x,p.y+.1,58*p.sc]],hurtCaps(o));if(hit){p.hitsLeft--;applyHit(p.own,o,{dmg:p.hitsLeft?11:22,hs:.3,bs:.18,kb:p.hitsLeft?20:220,stop:.04,cls:'S',chip:1,fx:'blue',pull:p.hitsLeft?1:0},[hit[1],hit[2]],p);if(CINE)return;}}
      if(rnd()<dt*26)pt({x:p.x+rnd(140,-140),y:-2,vx:0,vy:-rnd(420,200),l:rnd(.5,.3),s:rnd(8,3),t:'rock',g:-200,dr:.3});},
    fx(p){const k=E.o(Math.min(1,p.t/.14))*(p.life<.14?E.i(clamp(p.life/.14,0,1)):1);blueFX(p.x,p.y,0,34*k*p.sc,Math.min(1,p.t/.08));},
    die(p){ring(p.x,p.y,'#9cc4ff',90,4,.18,6);later(.15,()=>{ring(p.x,p.y,'#e6f0ff',4,110,.24,7);sparks(p.x,p.y,20,'#9cc4ff',620,undefined,0,3,.35);});}});p.x=f.x+250*f.face;p.y=f.y+f.ry-115;ring(p.x,p.y,'#9cc4ff',90,6,.2,5);}
function gojoRed(f){const col=GOJO_RED,K=trailSeg(f);SFX.boom&&SFX.boom(.6);nz(.25,{type:'highpass',f0:2500,g:.18});
  const p=spawnProj(f,{kind:'red',v:1450,r:30,life:.34,h:{dmg:76,hs:.55,bs:.3,kb:520,lift:320,kd:1,stop:.12,cls:'S',chip:1,fx:'palm'},fx(p,dt){redFX(p.x,p.y,4,(19+Math.sin(p.t*50)*1.4)*p.sc,p.dir,1);if(rnd()<dt*80)pt({x:p.x-p.dir*rnd(20),y:p.y+rnd(14,-14),vx:-p.dir*rnd(260,60),vy:rnd(130,-130),l:rnd(.35,.14),s:rnd(3,1.4),c:col,t:'spark',g:0});},die(p){ring(p.x,p.y,col,8,120,.28,9);sparks(p.x,p.y,16,col,620,undefined,0,3,.3);}});p.x=K[1][0]+24*f.face;p.y=K[1][1];ring(p.x,p.y,col,4,80,.2,6);bend(0,0,0,0);}
function infinityFX(f){const x=f.x+34*f.face,y=f.y+f.ry-112;ring(x,y,f.ch.col,24,150,.5,5);fx('hex',{x,y,z:10,s:[50,96],c:f.ch.col,l:.5,k:1.1,push:20,prog:1});tn(.5,{w:'sine',f0:1400,f1:900,g:.04,wet:1});}
function infinity(g,a,pt_,proj){const col=g.ch.col;fx('hex',{x:pt_[0],y:pt_[1],z:14,s:[30,130],c:col,l:.6,k:2.2,push:34,prog:1});ring(pt_[0],pt_[1],col,4,130,.4,7);sparks(pt_[0],pt_[1],14,col,360,undefined,0,2.6,.4);flashLight(pt_[0],pt_[1],col,420,4,.4);effs.push({kind:'_bend',t:0,l:.5,x:pt_[0],y:pt_[1],s:[30,190],amt:1});
  fxText('INFINITY',g);SFX.block&&SFX.block();tn(.5,{w:'sine',f0:1400,f1:700,g:.06,wet:1});if(proj){proj.life=0;proj.spent=1;proj.vx*=.05;return;}
  a.st='frozen';a.t=0;a.stun=.7;a.frozen=1;a.vx=0;a.vy=0;a.mv=null;a.hot=0;hitstop=Math.max(hitstop,.1);g.face=a.x>g.x?1:-1;doMove(g,'CT');}

/* ---------------- GOKU ---------------- */
function kiOrb(x,y,z,R,dir,a){if(dir)card('spark',{x:x-dir*R*6.4,y,z,d:[dir*R*6.6,0,0],sy:R*.95,c:GOKU_KI,k:1.7,a,e:.3});card('ki',{x,y,z,s:R*2.3,c:GOKU_KI,c2:'#ffffff',k:2.2,a});card('glow',{x,y,z,s:R*4,c:GOKU_KI,k:.7,a});glowLight(x,y,GOKU_KI,R*15,3*a,z+40);}
function kiBlast(f){const K=trailSeg(f);SFX.boom&&SFX.boom(.3);tn(.25,{w:'sine',f0:900,f1:300,g:.06,wet:1});
  const p=spawnProj(f,{kind:'ki',v:1000,r:20,life:1.1,h:{dmg:52,hs:.42,bs:.26,kb:220,stop:.08,cls:'S',chip:1,fx:'palm'},fx(p,dt){kiOrb(p.x,p.y,4,(21+Math.sin(p.t*40))*p.sc,p.dir,1);if(rnd()<dt*60)pt({x:p.x-p.dir*8,y:p.y+rnd(10,-10),vx:-p.dir*rnd(200,40),vy:rnd(60,-60),l:rnd(.35,.16),s:rnd(3,1.4),c:rnd()<.5?GOKU_KI:'#ffffff',t:'spark',g:0});},die(p){ring(p.x,p.y,GOKU_KI,8,110,.25,8);burstFX(p.x,p.y,p.dir,GOKU_KI,1);}});p.x=K[1][0]+18*f.face;p.y=K[1][1];ring(p.x,p.y,GOKU_KI,4,60,.2,5);}
function itFlash(x,y){fx('pillar',{x,y:y-120,sx:[44,8],sy:150,face:'up',c:'#a9c6ff',l:.28,k:2.6});fx('flare',{x,y:y-110,s:[190,120],c:'#dfe8ff',l:.2,k:2.4,push:30});ring(x,y-3,'#dfe8ff',10,110,.3,8,1);flashLight(x,y-100,'#dfe8ff',380,4,.2);}
function itVanish(f){f.ghosts.push({pose:copyPose(f.pose),x:f.x,y:f.y+f.ry,face:f.face,t:0,ui:1,l:.34});itFlash(f.x,f.y);nz(.12,{type:'highpass',f0:4200,g:.12});tn(.18,{w:'sine',f0:1800,f1:600,g:.05,wet:1});}
function itAppear(f){const o=opp(f),s=Math.sign(o.x-f.x)||f.face;f.x=clamp(o.x+s*78,-ARENA,ARENA);f.face=-s;f.lx=f.x;itFlash(f.x,f.y);tn(.16,{w:'sine',f0:600,f1:1900,g:.05,wet:1});}
function dragonFX(f){SFX.boom&&SFX.boom(.4);const x=f.x+26*f.face,fc=f.face,P=[];effs.push({kind:'_draw',t:0,l:.55,draw(e,p){for(let n=0;n<3;n++){const q=[];for(let k=0;k<=22;k++){const u=k/22,a=u*9-p*12+n*2.1;q.push([x+Math.cos(a)*(16+u*20)*fc,-u*330*E.o(Math.min(1,p*3)),Math.sin(a)*(16+u*20)]);}ribLine(q,n?'#a9c6ff':'#ffd27a',(11-n*3)*(1-p),2,(1-p)*.9,0);}}});fx('pillar',{x,y:-150,sx:[30,64],sy:154,face:'up',c:'#a9c6ff',l:.4,k:1.8});dust(f.x,12,0,1.4);crack(f.x,.8,'#a9c6ff',0);flashLight(x,-140,'#cfe0ff',460,4,.4);}
function uiWhiff(x,y,dir){for(let i=0;i<6;i++){const o=(i-2.5)*10+rnd(5,-5),L=rnd(180,90);fx('spark',{x:x-dir*L*.5,y:y+o,z:rnd(20,-20),d0:[dir*L,0,0],sy:rnd(3,1.4),c:i%2?'#ffffff':'#a9c6ff',l:rnd(.26,.16),e:.7,k:2.2});}sparks(x,y,6,'#dfe8ff',320,dir>0?0:PI,.5,2,.22);}

/* ---------------- YUJI ---------------- */
/* lightning that is black: ink-dark bolts with burning red edges */
function bfBolts3(x,y,z,R,seed,a,n){for(let i=0;i<(n||9);i++){const an=hash(seed+i*3.7)*TAU,L=R*(.45+hash(seed+i*1.9)*.75),zt=(hash(seed+i*5.3)-.5)*L*1.1,p=[];for(let j=0;j<=7;j++){const u=j/7,jit=(hash(seed+i*7.1+j*2.3)-.5)*L*.34*(j?1:0);p.push([x+Math.cos(an)*L*u-Math.sin(an)*jit,y+Math.sin(an)*L*u+Math.cos(an)*jit,z+zt*u]);}ribLine(p,'#ff1c38',R*.05*(1-i/((n||9)*1.7)),2,a,1);
    for(let j=0;j<7;j++){const q=p[j],r=p[j+1];card('spark',{x:q[0],y:q[1],z:q[2]+3,d:[(r[0]-q[0])*1.12,(r[1]-q[1])*1.12,r[2]-q[2]],sy:R*.034*(1-j/9)*(1-i/((n||9)*1.7)),c:'#08000a',c2:'#000000',add:0,e:0,a:Math.min(1,a*1.4)});}}}
function blackFlashFX(x,y,dir,a){const col=a.ch.col,seed=(gameT*61|0)%997;POST.imp={bg:'#0a0003',ink:col};setTimeout(()=>{POST.imp={bg:col,ink:'#000000'};},55);setTimeout(()=>{POST.imp=null;},115);hitstop=Math.max(hitstop,.2);shake(16);camPunch(.08);
  effs.push({kind:'_draw',t:0,l:.55,draw(e,p){bfBolts3(x,y,20,210*(.7+p*.6),seed,1-p,11);}});fx('red',{x,y,s:[80,210],c:'#ff1c38',c2:'#ffd0d0',l:.4,push:30,k:2});effs.push({kind:'_bend',t:0,l:.4,x,y,s:[30,300],amt:1.4});ring(x,y,col,14,240,.4,12);sparks(x,y,30,col,980,dir>0?0:PI,1.3,4,.4);flashLight(x,y,'#ff1c38',620,8,.4,80);fxText('BLACK FLASH',a);SFX.impact&&SFX.impact();SFX.crack&&SFX.crack();tn(.5,{w:'sawtooth',f0:90,f1:40,g:.12});}
function divergentFX(x,y,dir){ring(x,y,YUJI_CE,8,170,.32,10);fx('elec',{x,y,s:[40,110],c:YUJI_CE,l:.3,push:30,k:2.6});fx('star',{x,y,s:[20,120],c:YUJI_CE,l:.16,push:36,k:2.6});sparks(x,y,18,YUJI_CE,700,dir>0?0:PI,.9,3,.32);flashLight(x,y,YUJI_CE,420,5,.25,60);SFX.boom&&SFX.boom(.45);}

/* ---------------- NARUTO ---------------- */
function poof(x,y,s,z){s=s||1;smoke(x,y,Math.round(16*s),{c:'#b8b2a8',c2:'#fffaf0',s:44*s,r:18*s,l:.75,spd:190*s,a:.95,z:z||0});fx('glow',{x,y,s:[40*s,120*s],c:'#ffffff',l:.18,k:1.1,push:20});nz(.25,{type:'lowpass',f0:1800,f1:400,g:.12});}
function logFX(x,y,face){effs.push({kind:'_draw',t:0,l:.8,draw(e,p){prop('log',M4.trs(x,62-p*p*48,0,0,.6,-face*p*1.5));}});}
function rasenganFX(x,y,z,R,a){if(R<=.5||a<=0)return;card('rasen',{x,y,z,s:R*1.13,c:NARUTO_RS,c2:'#ffffff',k:1.9,a,sd:1});card('glow',{x,y,z:z-6,s:R*2.4,c:'#3a9cff',k:.8,a});for(let i=0;i<2;i++){const an=VT.t*(9+i*3)+i*2;card('ring',{x,y,z,s:R*(1.28+i*.2),face:[Math.sin(an),Math.cos(an*.7),Math.cos(an)],c:NARUTO_RS,k:1.8,a:a*.55,e:.08,sd:i,t:.3});}bend(x,y,R*1.7,.55*a,2,.4,z);glowLight(x,y,NARUTO_RS,R*11,4*a,z+50);}
/* a clone is a whole other body: it runs in, kicks, and is smoke */
const CLONES=[];
function spareBody(ch){const c=CLONES.find(q=>q.ch===ch&&!q.busy)||(()=>{const q=puppet(ch,0);CLONES.push(q);return q;})();c.busy=1;c.ghosts.length=0;c.alpha=1;c.wtr=[];c.wt2=[];if(c.rig&&c.rig.cloth)c.rig.cloth.first=1;if(c.rig)c.rig.yc=null;return c;}
const NIN_KICK=SP({fx:[14,-8],y:10,lean:-.4,ch:-.15,aF:[-.3,.9,0],aB:[-.9,.6,0]});NIN_KICK.lF=[2.0,-.05,0];NIN_KICK.pt=1;
function shadowClone(f,k){const b=spareBody(f.ch);const p=spawnProj(f,{kind:'clone',v:520+k*90,r:24,life:1.15,h:{dmg:f.exOn?44:34,hs:.36,bs:.24,kb:200,stop:.07,cls:'S',chip:1,fx:'blunt'},actor:b,seg(p){return[[p.x,p.y-150,p.x,p.y-50,24]];},
    upd(p,dt){p.near=Math.abs(opp(p.own).x-p.x)<95;if(p.near)p.vx*=Math.pow(.02,dt);const o=opp(p.own);b.x=p.x;b.y=0;b.face=p.dir;b.vx=p.vx;b.gait=(b.gait+dt*2.6)%1;const run=runPose(b,b.gait);p.kk=clamp((p.kk||0)+(p.near?dt*9:-dt*6),0,1);b.pose=mixPose(run,NIN_KICK,E.o(p.kk));},die(p){poof(p.x,p.y-90,1);b.busy=0;}});
  p.x=f.x+(30+k*40)*f.face;p.y=0;p.vy=0;b.x=p.x;b.face=f.face;b.pose=copyPose(b.P.stance);b.z=k?-34:26;poof(p.x,-90,1.1,b.z);}
function substitute(g,a,pt_,proj){logFX(g.x,g.y,g.face);poof(g.x,g.y-90,1.2);SFX.dash&&SFX.dash();if(proj){proj.life=0;proj.spent=1;g.x=clamp(g.x-70*g.face,-ARENA,ARENA);g.inv=.25;g.st='idle';g.t=0;g.mv=null;return;}
  const s=a.face;g.x=clamp(a.x-s*72,-ARENA,ARENA);g.face=s;g.lx=g.x;poof(g.x,g.y-90,1);g.inv=.2;doMove(g,'CT');}
/* the sphere in his palm while he carries it: called every frame of the move */
function rasenHand(f,t0,t1,R){effs.push({kind:'_draw',t:0,l:t1-t0,draw(e,p){if(f.st!=='move'||f.mk!=='S')return;const h=hand3(rigOf(f),'F',R*.7+5);rasenganFX(h[0],h[1],h[2],lerp(6,R,E.o(Math.min(1,p*3)))*(f.exOn?1.35:1),1);if(rnd()<.7){const a=rnd(TAU);pt({x:h[0],y:h[1],z:h[2],vx:Math.cos(a)*420,vy:Math.sin(a)*420,l:.16,s:rnd(2.4,1),c:NARUTO_RS,t:'spark',g:0});}}});}
/* a full sprint: long strides, both feet off the ground, arms driving */
const RUNK=[Q('brawl',{fx:[34,-34],y:16,lean:.5,aF:[-.7,1.5,0],aB:[1.2,1.6,0]}),null];
function runPose(f,u,o){o=o||{};const w=u*TAU,s=Math.sin(w),c=Math.cos(w),ninja=f.ch.stance==='ninja',ln=o.lean===undefined?.42:o.lean;const p=P({y:7-Math.abs(c)*6,lean:ln,ch:.08,hd:-ln*.55,pt:.5,aF:ninja?[-1.15+ln,.3,0]:[ln+.1-s*1.15,1.35,0],aB:ninja?[-1.35+ln,.3,0]:[ln+.1+s*1.15,1.35,0]});
  const leg=q=>{const a=Math.sin(q),b=Math.cos(q);return[a*.95+.22,-.35-Math.max(0,b)*1.55-Math.max(0,-a)*.35,0];};p.lF=leg(w);p.lB=leg(w+PI);const ps=poseSet(f.ch).stance;p.wa=f.ch.wep==='none'?0:ps.wa+(ps.lean-ln)*0+(f.ch.stance==='blade'?-2.6:f.ch.stance==='assassin'?-1.2:0);p.wb=(ps.wb||0)-1.1;return p;}
