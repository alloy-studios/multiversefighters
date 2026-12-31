/* =======================================================================
   AI — sees the world through a reaction delay, keeps its preferred range,
   blocks the right height, anti-airs, whiff-punishes and hit-confirms.
   It plays through the same input channel a human does.
   ======================================================================= */
const AIL=[
 {name:'NOVICE',react:.42,block:.2,aa:.08,punish:.15,combo:.25,aggr:.9,throwP:.03,ult:.3,tech:.05,perf:0,ex:.05,sc:0,burst:0},
 {name:'FIGHTER',react:.28,block:.5,aa:.35,punish:.45,combo:.6,aggr:1.3,throwP:.08,ult:.7,tech:.2,perf:.04,ex:.2,sc:.08,burst:.4},
 {name:'MASTER',react:.19,block:.75,aa:.6,punish:.75,combo:.85,aggr:1.6,throwP:.12,ult:.9,tech:.45,perf:.1,ex:.35,sc:.2,burst:.8},
 {name:'SHADOW',react:.12,block:.9,aa:.82,punish:.92,combo:.96,aggr:1.9,throwP:.16,ult:1,tech:.7,perf:.18,ex:.5,sc:.32,burst:1.2},
];
const PREF={ashen:190,vex:120,goliath:150,sol:110,morrow:360,grim:230,bolt:100,rin:240,gojo:250,goku:120,yuji:95,naruto:150};
const ZONER={morrow:1,ashen:.4,sol:.5,rin:.35,goliath:.25,bolt:.3,vex:.3,grim:.15};
const NO_S={grim:1};
const _reach={};
function moveReach(ch,k){
  const key=ch.id+k;if(_reach[key]!==undefined)return _reach[key];
  const m=MOVES[ch.id][k];let best=0;
  if(m&&m.hits)for(const h of m.hits){const t=(h.t[0]+h.t[1])/2,f={ch,x:0,y:0,ry:0,face:1,P:poseSet(ch)};f.pose=clipPose(m,t,f);const r=clipRoot(m,t);
    if(h.seg==='path'){best=Math.max(best,(m.rm?m.rm[m.rm.length-1][1]:0)+40);continue;}
    for(const s of atkSegs(f,h))best=Math.max(best,Math.max(s[0],s[2])+s[4]+r[0]);}
  if(m&&m.on&&!m.hits)best=700;
  return _reach[key]=best;
}
function aiThink(f,dt){
  const o=opp(f),L=AIL[f.aiLvl||0],I=f.in;
  const ai=f.ai||(f.ai={hist:[],cool:.6,plan:null,pt:0,blockFor:null,decided:{},walkT:0,walkD:0});
  for(const k of['l','r','u','d','L','H','S','T','U','D'])I[k]=0;
  ai.hist.push({t:gameT,st:o.st,mk:o.mk,mt:o.mt,mv:o.mv,air:!o.ground,x:o.x,y:o.y,vy:o.vy,id:o.st==='move'?o.mk+'@'+(gameT-o.mt).toFixed(2):''});
  while(ai.hist.length>2&&gameT-ai.hist[1].t>L.react)ai.hist.shift();
  const seen=ai.hist[0];
  ai.cool-=dt;ai.pt-=dt;
  const dx=o.x-f.x,dist=Math.abs(dx),F=dx>0?'r':'l',B=dx>0?'l':'r';
  const press=(b,dir,dn)=>{I[b]=1;if(b==='S'&&f.meter>=25&&f.meter<100&&rnd()<L.ex)I.H=1;if(dir>0)I[F]=1;if(dir<0)I[B]=1;if(dn)I.d=1;};
  if(!GAME.fighting||f.st==='cine')return;
  // --- inside a move: hit-confirm into the next piece
  if(f.st==='move'){const m=f.mv;
    if(f.landed===1&&m.can&&f.mt>=m.can[0]&&!ai.decided[f.mk+f.t]){ai.decided[f.mk+f.t]=1;
      if(f.meter>=50&&f.meter<100&&o.st==='hit'&&o.ground&&rnd()<L.sc&&m.cls!=='L'){press('D',1);return;}
      if(rnd()<L.combo){const k=f.mk;
        if(f.meter>=100&&rnd()<L.ult*.7&&o.st==='hit')press('U');
        else if(k==='L1'&&f.M.L2)press('L');else if(k==='L2'&&f.M.L3&&rnd()<.6)press('L');
        else if(k==='L2'||k==='L3'||k==='H'||k==='cL')press('S',rnd()<.5?1:0);
        else if(k==='cH'||k==='jH')press('S',1);}}
    return;}
  if(f.st==='air'){if(dist<170&&o.ground&&f.vy>-200&&rnd()<.5)press(rnd()<.6?'H':'L');else if(dist<150&&!o.ground&&rnd()<.3)press('L');return;}
  if(f.st==='hit'&&o.combo>=3&&f.meter>=50&&!f.burst&&f.hp<f.hpMax*.6&&rnd()<L.burst*dt*2.4){I.U=1;return;}
  if(f.st==='block'||f.st==='hit'){if(o.st!=='move')I[B]=1;return;}
  if(f.st==='thrown'){if(f.thrT<.2&&rnd()<L.tech*dt*12)press('T');return;}
  if(f.st!=='idle'&&f.st!=='land')return;
  // --- defence: an attack we have perceived
  const oMove=seen.st==='move'&&seen.mv;
  if(oMove&&seen.mv.hits){const key=seen.id;
    if(ai.decided[key]===undefined)ai.decided[key]=rnd()<L.block;
    const reach=moveReach(o.ch,seen.mk);
    if(ai.decided[key]&&dist<reach+90){
      if(f.M.BS&&f.M.BS.ctr&&dist<reach+40){const ck='c'+key;if(ai.decided[ck]===undefined)ai.decided[ck]=rnd()<.3+L.punish*.3;if(ai.decided[ck]){press('S',-1);return;}}
      I[B]=1;const lvl=seen.mv.hits[0].lvl;if(lvl==='low'||(seen.mk[0]==='c'))I.d=1;return;}}
  // projectiles coming at us
  for(const p of PROJ)if(p.own===o&&Math.abs(p.x-f.x)<260&&Math.sign(p.vx||0)===Math.sign(f.x-p.x)){
    const k='p'+PROJ.indexOf(p)+p.kind;if(ai.decided[k]===undefined)ai.decided[k]=rnd();
    if(ai.decided[k]<L.block){I[B]=1;return;}if(ai.decided[k]<L.block+.15&&p.kind!=='thorns'){I.u=1;I[F]=1;return;}}
  // anti-air
  if(seen.air&&dist<230&&seen.vy>-300&&o.y<-60){const k='aa'+Math.round(seen.t*2);if(ai.decided[k]===undefined)ai.decided[k]=rnd()<L.aa;
    if(ai.decided[k]){press(rnd()<.6?'S':'H',rnd()<.6?-1:0);return;}}
  // punish recovery / knockdowns
  if(o.st==='move'&&o.mv.hits&&o.mt>o.mv.hits[o.mv.hits.length-1].t[1]+.02&&o.mv.d-o.mt>.12){
    const k='pn'+o.mk+o.t.toFixed(1);if(ai.decided[k]===undefined)ai.decided[k]=rnd()<L.punish;
    if(ai.decided[k]){if(f.meter>=100&&dist<moveReach(f.ch,'U')+20&&rnd()<L.ult){press('U');return;}
      if(dist<moveReach(f.ch,'L1')+10){press('L');return;}if(dist<moveReach(f.ch,'H')+10){press('H');return;}if(dist<moveReach(f.ch,'FS')+20){press('S',1);return;}}}
  // --- neutral
  const pref=PREF[f.ch.id]||180;
  if(ai.cool<=0){
    const r=rnd(),ag=L.aggr;ai.cool=rnd(.7,.25)/ag;
    const inL=dist<moveReach(f.ch,'L1')+14,inH=dist<moveReach(f.ch,'H')+10,inC=dist<moveReach(f.ch,'cH')+8;
    if(f.meter>=100&&o.st!=='down'&&dist<moveReach(f.ch,'U')+10&&r<.12*L.ult){press('U');return;}
    if(dist<70&&r<L.throwP*4){press('T');return;}
    if(o.st==='down'||o.st==='getup'){ai.walkT=.3;ai.walkD=dist>pref?1:0;return;}
    if(inL&&r<.35){press('L',0,rnd()<.3);return;}
    if(inH&&r<.55){press('H',rnd()<.25?1:0);return;}
    if(inC&&r<.65){press('H',0,1);return;}
    if(dist>pref+60&&r<.2+(ZONER[f.ch.id]||0)*.5&&f.M.S&&!NO_S[f.ch.id]){press('S');return;}
    if(dist>pref+40&&dist<moveReach(f.ch,'FS')+40&&r<.72){press('S',1);return;}
    if(dist>140&&dist<360&&r<.8){I.u=1;I[F]=1;return;}
    ai.walkT=rnd(.5,.15);ai.walkD=dist>pref+20?1:dist<pref-30?-1:(rnd()<.5?1:-1);
    if(ai.walkD>0&&dist>pref+160&&rnd()<.3)press('D',1);
    if(ai.walkD<0&&rnd()<.15)press('D',-1);
  }
  if(ai.walkT>0){ai.walkT-=dt;if(ai.walkD>0)I[F]=1;else if(ai.walkD<0)I[B]=1;}
}
