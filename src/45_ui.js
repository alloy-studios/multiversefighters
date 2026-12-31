/* =======================================================================
   UI — everything flat: type, bars, menus. Slanted like a drawn blade,
   one accent colour per side, sized to be read from a sofa.
   ======================================================================= */
const UIF='"Segoe UI","Helvetica Neue",Helvetica,Arial,sans-serif';
const US=()=>Math.min(V.H/720,V.W/1060);
const _LS='letterSpacing' in X;
function txt(s,x,y,size,o){o=o||{};const S=US();X.font=`${o.it?'italic ':''}${o.w||400} ${Math.round(size*S)}px ${UIF}`;X.textAlign=o.al||'left';X.textBaseline=o.bl||'alphabetic';
  const tr=o.track?o.track*size*.055*S:0;if(_LS)X.letterSpacing=tr.toFixed(2)+'px';else if(tr>size*.09*S)s=String(s).split('').join(String.fromCharCode(8202));
  if(tr&&_LS&&o.al==='center')x+=tr/2;if(tr&&_LS&&o.al==='right')x+=tr;
  X.globalAlpha=o.a===undefined?1:o.a;if(o.sh){X.fillStyle='rgba(0,0,0,.6)';X.fillText(s,x+1.5*S,y+1.5*S);}X.fillStyle=o.c||'#fff';X.fillText(s,x,y);if(_LS)X.letterSpacing='0px';X.globalAlpha=1;}
function txtW(s,size,o){o=o||{};const S=US();X.font=`${o.it?'italic ':''}${o.w||400} ${Math.round(size*S)}px ${UIF}`;const tr=o.track?o.track*size*.055*S:0;return X.measureText(s).width+tr*String(s).length;}
/* a slanted box: k is how far the top leans right */
function slab(x,y,w,h,k,c,a){X.globalAlpha=a===undefined?1:a;X.fillStyle=c;X.beginPath();X.moveTo(x+k,y);X.lineTo(x+w+k,y);X.lineTo(x+w,y+h);X.lineTo(x,y+h);X.closePath();X.fill();X.globalAlpha=1;}
function slabClip(x,y,w,h,k){X.beginPath();X.moveTo(x+k,y);X.lineTo(x+w+k,y);X.lineTo(x+w,y+h);X.lineTo(x,y+h);X.closePath();X.clip();}
const ui0=()=>{X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over';};
/* darken the picture from one side so type can sit on it */
function shade(side,a,w){const W=V.W,H=V.H;let g;if(side==='l'){g=X.createLinearGradient(0,0,W*(w||.6),0);}else if(side==='r'){g=X.createLinearGradient(W,0,W*(1-(w||.6)),0);}else if(side==='b'){g=X.createLinearGradient(0,H,0,H*(1-(w||.5)));}else g=X.createLinearGradient(0,0,0,H*(w||.4));
  g.addColorStop(0,`rgba(4,4,8,${a})`);g.addColorStop(.55,`rgba(4,4,8,${a*.55})`);g.addColorStop(1,'rgba(4,4,8,0)');X.fillStyle=g;X.fillRect(0,0,W,H);}
/* a portrait photographed from the model, cut into a slab */
function face2(id,x,y,w,h,k,o){o=o||{};const p=PORT[id],ch=chOf(id);X.save();slabClip(x,y,w,h,k);X.fillStyle=mixC(ch.col,'#000000',.86);X.fillRect(x-Math.abs(k),y,w+Math.abs(k)*2,h);
  if(p){const z=o.z||1,iw=Math.max(w+Math.abs(k),h*p.width/p.height)*z,ih=iw*p.height/p.width,cx=x+w/2+k/2;X.translate(cx,0);if(o.flip)X.scale(-1,1);if(o.dark){X.filter='brightness(0)';}X.globalAlpha=o.a===undefined?1:o.a;X.drawImage(p,-iw/2,y+(o.oy||0)*h,iw,ih);X.filter='none';}
  X.restore();}

/* ---------------- the name of the game: five letters, one cut ---------------- */
const GLY={U:[78,[[0,0],[25,0],[25,69],[34,79],[44,79],[53,69],[53,0],[78,0],[78,78],[56,100],[22,100],[0,78]]],
 M:[100,[[0,100],[0,0],[27,0],[50,42],[73,0],[100,0],[100,100],[76,100],[76,42],[55,80],[45,80],[24,42],[24,100]]],
 B:[77,[[0,0],[58,0],[74,15],[74,37],[63,49],[77,62],[77,84],[60,100],[0,100]],[[24,19],[24,40],[46,40],[51,35],[51,24],[46,19]],[[24,59],[24,81],[48,81],[53,76],[53,64],[48,59]]],
 R:[80,[[0,0],[58,0],[75,16],[75,46],[62,58],[82,100],[55,100],[38,62],[24,62],[24,100],[0,100]],[[24,19],[24,43],[47,43],[52,38],[52,24],[47,19]]],
 A:[94,[[34,0],[60,0],[94,100],[68,100],[47,34],[26,100],[0,100]]]};
function drawLogo(cx,cy,hgt,o){
  o=o||{};const k=hgt/100,sk=-.16,gap=15,wd=[...'UMBRA'].reduce((a,c)=>a+GLY[c][0]+gap,-gap),t=performance.now()/1000,cut=o.cut===undefined?1:o.cut;
  const run=(dx,clip)=>{X.save();X.translate(cx+(dx||0)*k,cy);X.transform(k,0,sk*k,k,0,0);X.beginPath();clip(X);X.clip();let x=-wd/2;for(const c of 'UMBRA'){const g=GLY[c];X.beginPath();for(let i=1;i<g.length;i++){const p=g[i],q=i>1?p.slice().reverse():p;q.forEach((v,j)=>j?X.lineTo(x+v[0],v[1]-50):X.moveTo(x+v[0],v[1]-50));X.closePath();}
      const gr=X.createLinearGradient(0,-50,0,50);gr.addColorStop(0,'#ffffff');gr.addColorStop(.55,'#dfe2ee');gr.addColorStop(1,'#8d93ab');X.fillStyle=gr;X.fill('evenodd');x+=g[0]+gap;}X.restore();};
  X.save();X.globalAlpha=o.a===undefined?1:o.a;const y0=20,y1=-16,L=-wd/2-60,R=wd/2+60,off=5*cut;
  run(-off,c=>{c.moveTo(L,-90);c.lineTo(R,-90);c.lineTo(R,y1-1.4);c.lineTo(L,y0-1.4);});run(off,c=>{c.moveTo(L,y0+1.4);c.lineTo(R,y1+1.4);c.lineTo(R,90);c.lineTo(L,90);});
  // the last letter has an eye where its bar should be
  X.translate(cx,cy);X.transform(k,0,sk*k,k,0,0);const ax=wd/2-47,p=.72+.28*Math.sin(t*1.7),bl=(t%5.3)<.12?.12:1;X.globalCompositeOperation='lighter';
  const g=X.createRadialGradient(ax+off,25,0,ax+off,25,56);g.addColorStop(0,`rgba(255,40,60,${.75*p})`);g.addColorStop(1,'rgba(255,20,40,0)');X.fillStyle=g;X.fillRect(ax-70,-40,140,130);X.globalCompositeOperation='source-over';
  X.fillStyle='#ff2a40';X.beginPath();X.moveTo(ax-19+off,29);X.quadraticCurveTo(ax-2+off,25-12*bl,ax+19+off,20);X.quadraticCurveTo(ax+3+off,25+12*bl,ax-19+off,29);X.fill();X.fillStyle='#ffe9ec';X.beginPath();X.ellipse(ax+off,25,2.6,8*bl,.1,0,TAU);X.fill();
  // the cut itself
  X.globalCompositeOperation='lighter';X.strokeStyle='rgba(255,60,80,.8)';X.lineWidth=.9;X.beginPath();X.moveTo(L-20,y0+(y0-y1)*20/(R-L));X.lineTo(R+20,y1-(y0-y1)*20/(R-L));X.stroke();X.restore();
}

/* ---------------- HUD ---------------- */
const HUDS=[{},{}];
function drawHud(){
  if(!FTR.length)return;const S=US(),W=V.W,H=V.H;ui0();
  const ps=62*S,top=22*S,mg=22*S,cx=W/2,bw=Math.min(cx-mg-ps-60*S,470*S),bh=17*S,sk=9*S;
  shade('t',.5,.2);
  for(const f of FTR){const L=f.side===0,q=HUDS[f.side],col=f.ch.col,d=L?1:-1;
    if(q.f!==f){Object.assign(q,{f,hp:f.hp,cb:0,pop:0,m:f.meter});}
    const px=L?mg:W-mg-ps,x0=L?mg+ps+10*S:W-mg-ps-10*S-bw,bar=(v0,v1,c,y,h,k)=>{const a=L?x0+bw*(1-v1):x0+bw*v0,w=bw*(v1-v0);if(w>0){slab(a,y,w,h,L?k:-k,c);}};
    // face
    const hurt=f.flash>0||f.st==='hit',jx=hurt?Math.sin(gameT*60)*1.5*S:0;slab(px-2*S+jx,top-2*S,ps+4*S,ps+4*S,L?-sk*.6:sk*.6,hurt?'#ffffff':col);face2(f.ch.id,px+jx,top,ps,ps,L?-sk*.6:sk*.6,{flip:!L,z:1.08});
    // health
    slab(x0-3*S,top-1*S,bw+6*S,bh+4*S,L?sk:-sk,'rgba(4,4,8,.78)');
    const hp=clamp(f.hp/f.hpMax,0,1),red=clamp(f.red/f.hpMax,hp,1),low=hp<.25,y=top+1*S;
    bar(0,1,'rgba(255,255,255,.07)',y,bh,sk);bar(hp,red,'#e02a3c',y,bh,sk);
    const g=X.createLinearGradient(0,y,0,y+bh);const c1=low&&(gameT*5|0)%2?'#ffffff':mixC(col,'#ffffff',.72);g.addColorStop(0,c1);g.addColorStop(.48,mixC(col,'#ffffff',.42));g.addColorStop(.5,mixC(col,'#ffffff',.18));g.addColorStop(1,mixC(col,'#000000',.12));
    bar(0,hp,g,y,bh,sk);if(hp>0&&hp<1){const ex=L?x0+bw*(1-hp):x0+bw*hp-3*S;slab(ex,y-2*S,3*S,bh+4*S,L?sk:-sk,'#ffffff');}
    // guard: thins as blocks are taken
    const gy=top+bh+6*S,gu=clamp(f.guard/100,0,1),gw=bw*.52;const gx=L?x0+bw-gw:x0;slab(gx-1*S,gy-1*S,gw+2*S,5*S,L?2*S:-2*S,'rgba(4,4,8,.7)');slab(L?gx+gw*(1-gu):gx,gy,gw*gu,3*S,L?1.5*S:-1.5*S,gu<.35?(gameT*6|0)%2?'#ff5a3a':'#ffb08a':'#cfd6ea',.9);
    txt(f.ch.name,L?x0:x0+bw,top+bh+22*S,15,{w:800,it:1,al:L?'left':'right',track:1,sh:1});
    for(let i=0;i<2;i++){const rx=L?x0+bw-6*S-i*17*S:x0+6*S+i*17*S,ry=top+bh+19*S;X.save();X.translate(rx,ry);X.rotate(PI/4);X.fillStyle='rgba(4,4,8,.8)';X.fillRect(-6*S,-6*S,12*S,12*S);X.fillStyle=f.wins>i?col:'rgba(255,255,255,.18)';X.fillRect(-4*S,-4*S,8*S,8*S);X.restore();}
    // meter: four stocks, 25 each. one buys an EX or a cancel, two a burst, all four the ultimate
    const mw=Math.min(W*.27,310*S),mh=9*S,my=H-34*S,mx=L?mg+10*S:W-mg-10*S-mw,full=f.meter>=100,seg=(mw-9*S)/4;
    for(let i=0;i<4;i++){const k=clamp((f.meter-i*25)/25,0,1),j=L?i:3-i,sx=mx+j*(seg+3*S),ks=L?5*S:-5*S;slab(sx-1.5*S,my-1.5*S,seg+3*S,mh+3*S,ks,'rgba(4,4,8,.72)');slab(sx,my,seg,mh,ks,'rgba(255,255,255,.1)');
      if(k>0)slab(L?sx:sx+seg*(1-k),my,seg*k,mh,ks,k<1?mixC(col,'#000000',.35):full?mixC(col,'#ffffff',.3+.3*Math.sin(gameT*9+i*.8)):mixC(col,'#ffffff',.18));}
    if(full){const a=.75+.25*Math.sin(gameT*8);txt('ULTIMATE',L?mx+3*S:mx+mw-3*S,my-9*S,14,{w:800,it:1,al:L?'left':'right',track:2,c:'#ffffff',a,sh:1});if(f.ctrl==='human'){const kt=kn(f.side,'U'),uw=txtW('ULTIMATE',14,{w:800,it:1,track:2})+14*S,kw=txtW(kt,10.5,{w:800})+12*S,kx=L?mx+uw:mx+mw-uw-kw;slab(kx,my-21*S,kw,15*S,2*S,'rgba(255,255,255,.92)');txt(kt,kx+kw/2+1*S,my-9.6*S,10.5,{w:800,al:'center',c:'#08080e'});}}
    const bx=L?mx+mw+15*S:mx-15*S,bon=!f.burst;X.save();X.translate(bx,my+mh/2);X.rotate(PI/4);X.fillStyle='rgba(4,4,8,.75)';X.fillRect(-8*S,-8*S,16*S,16*S);X.fillStyle=bon?f.meter>=50?'#ffffff':'#7a7f92':'#2a2c36';X.fillRect(-5*S,-5*S,10*S,10*S);X.restore();
    txt('BURST',bx,my-9*S,7.5,{w:800,al:'center',track:1,c:bon?'#c4c9da':'#50535f'});
    // combo
    if(f.combo!==q.cb){if(f.combo>q.cb)q.pop=1;q.cb=f.combo;}q.pop=Math.max(0,q.pop-.09);
    if(f.combo>1&&f.comboT>0){const al=Math.min(1,f.comboT*3),x=L?mg+14*S:W-mg-14*S,yy=H*.4;const sz=54*(1+q.pop*.5);
      txt(String(f.combo),x,yy,sz,{w:900,it:1,al:L?'left':'right',c:q.pop>.4?'#ffffff':mixC(col,'#ffffff',.55),a:al,sh:1});const nw=txtW(String(f.combo),54,{w:900,it:1})+12*S;
      txt('HITS',L?x+nw:x-nw,yy,17,{w:800,it:1,al:L?'left':'right',track:1,a:al,sh:1});txt(f.comboDmg+' DAMAGE',x+(L?2:-2)*S,yy+20*S,12,{w:700,al:L?'left':'right',track:1,c:'#d8dbe6',a:al,sh:1});}
  }
  if(GAME.mode!=='train'){const t=Math.max(0,Math.ceil(GAME.timer)),hot=t<=10;txt(String(t).padStart(2,'0'),cx,top+34*S,42,{w:900,it:1,al:'center',c:hot?(gameT*4|0)%2?'#ff4a4a':'#ffb0b0':'#ffffff',sh:1});}
  else txt('TRAINING',cx,top+16*S,13,{w:800,it:1,al:'center',track:2,sh:1});
  [0,1].forEach(sd=>{let n=0;for(let i=CALL.length-1;i>=0;i--){const c=CALL[i];if(c.side!==sd)continue;const L=!sd,a=Math.min(1,c.t*9)*Math.min(1,(1.3-c.t)*4),x=(L?mg+16*S:W-mg-16*S)+(L?-1:1)*(1-E.o(Math.min(1,c.t*7)))*60*S,y=H*.29-n*26*S,w=txtW(c.txt,15,{w:800,it:1,track:1})+24*S;
    slab(L?x-10*S:x-w+10*S,y-16*S,w,22*S,L?6*S:-6*S,'rgba(4,4,8,.6)',a);slab(L?x-10*S:x+7*S,y-16*S,3*S,22*S,L?6*S:-6*S,c.col,a);txt(c.txt,x,y,15,{w:800,it:1,al:L?'left':'right',track:1,a});n++;}});
  if(GAME.mode==='train')drawTrainHud();
}
function drawTrainHud(){const S=US(),x=32*S,y=V.H*.62;
  [['1','DUMMY',DUMMY_MODES[TRAIN.dummy]],['2','METER',TRAIN.meter?'INFINITE':'NORMAL'],['R','RESET','']].forEach((l,i)=>{const yy=y+i*22*S;slab(x-6*S,yy-13*S,18*S,18*S,3*S,'rgba(255,255,255,.14)');txt(l[0],x+4.5*S,yy,11,{w:800,al:'center'});txt(l[1]+'   '+l[2],x+24*S,yy,11,{w:600,track:1,c:'#dfe2ec',sh:1});});
  if(TRAIN.last)txt('LAST COMBO   '+TRAIN.last.hits+' HITS   '+TRAIN.last.dmg+' DAMAGE',V.W-32*S,y,11,{w:700,al:'right',track:1,c:'#dfe2ec',sh:1});}

/* round calls: a slab cuts across, the word lands on it */
function drawAnnounce(rdt){
  const A=GAME.ann;if(!A)return;A.t+=rdt||1/60;const S=US(),t=A.t,cx=V.W/2,cy=V.H*.27;if(t>A.d){GAME.ann=null;return;}ui0();
  const i=E.s(clamp(t*4.5,0,1)),o=clamp((A.d-t)*6,0,1),col=A.col||'#ffffff',sz=A.big?104:64,h=(A.big?96:66)*S,w=V.W*1.2*i;
  X.save();X.beginPath();X.rect(0,cy-h*.5*o,V.W,h*o);X.clip();slab(cx-w/2,cy-h*.5,w,h,0,'rgba(5,5,10,.62)');X.restore();
  slab(cx-w/2,cy-h*.5*o-2*S,w,2*S,0,col,o);slab(cx-w/2,cy+h*.5*o,w,2*S,0,col,o);
  X.save();X.translate(cx,cy);const z=(1+(1-i)*(A.big?1.4:.4))*(1+(1-o)*.12)*(1+t*.03);X.scale(z,z);txt(A.txt,0,sz*.35*S,sz,{w:900,it:1,al:'center',track:A.big?1.4:1,c:'#ffffff',a:Math.min(i*1.4,o),sh:1});X.restore();
}

/* ---------------- menus ---------------- */
const MENU={sel:0,items:[],hover:-1};
function menuItems(list,x,y,sz,gapY,al,o){o=o||{};const S=US();MENU.items=[];const col=o.col||'#ff2a40';
  list.forEach((it,i)=>{const on=MENU.sel===i,yy=y+i*gapY*S,w=(o.w||260)*S,h=gapY*S,x0=al==='center'?x-w/2:x-10*S;MENU.items.push({x:x0,y:yy-h*.7,w,h,i});
    if(on){const k=7*S;slab(x0-6*S,yy-h*.72,w,h*.94,k,'rgba(255,255,255,.95)');slab(x0-13*S,yy-h*.72,4*S,h*.94,k,col);}
    txt(it,al==='center'?x:x+8*S,yy,sz,{w:on?800:600,it:1,al:al||'left',track:1.2,c:on?'#08080e':'#c9ccda',sh:on?0:1});});}
function hoverMenu(){if(!MOUSE.moved)return;for(const it of MENU.items)if(MOUSE.x>it.x&&MOUSE.x<it.x+it.w&&MOUSE.y>it.y&&MOUSE.y<it.y+it.h&&MENU.sel!==it.i){MENU.sel=it.i;SFX.ui();}}
function clickMenu(){if(!MOUSE.click)return false;for(const it of MENU.items)if(MOUSE.x>it.x&&MOUSE.x<it.x+it.w&&MOUSE.y>it.y&&MOUSE.y<it.y+it.h){MENU.sel=it.i;return true;}return false;}
function moveMenu(nv,n){if(nv.up){MENU.sel=(MENU.sel+n-1)%n;SFX.ui();}if(nv.down){MENU.sel=(MENU.sel+1)%n;SFX.ui();}}
/* a row of key hints along the bottom: [[key, what], ...] */
function hints(list,o){o=o||{};const S=US(),y=V.H-(o.y||18)*S;let w=0;const m=list.map(([k,t])=>{const a=txtW(k,10.5,{w:800})+12*S,b=txtW(t,10.5,{w:600,track:1})+22*S;w+=a+b;return[k,t,a,b];});let x=o.al==='left'?V.W*.06:V.W/2-w/2;
  for(const[k,t,a,b]of m){if(!k){txt(t,x+4*S,y,10.5,{w:600,track:1,c:'#8b8fa2',sh:1});x+=a+b;continue;}slab(x,y-12*S,a,16*S,2*S,'rgba(255,255,255,.16)');txt(k,x+a/2+1*S,y,10.5,{w:800,al:'center'});txt(t,x+a+7*S,y,10.5,{w:600,track:1,c:'#b9bccb',sh:1});x+=a+b;}}
const SNAMES={ashen:['CRIMSON CRESCENT','PHANTOM STEP','RISING MOON'],vex:['KUNAI','MOONSTEP','CRESCENT FLIP'],goliath:['QUAKE','JUGGERNAUT','SKYBREAKER'],
  sol:['RADIANT ORB','HUNDRED PALMS','RISING SUN'],morrow:['HEX ORB','THORN SNARE','WITCHWIND'],grim:['SOUL REAP','WRAITH GLIDE','GALLOWS'],bolt:['VOLT JAB','STORM RUSH','SKYFIST'],rin:['PETAL LANCE','PETAL RUSH','RISING BLOSSOM']};
function specialNames(id){return SNAMES[id]||['SPECIAL','RUSH','RISING'];}
const ULT_NOTE={};
const ULT_NAMES={ashen:'CRIMSON REQUIEM',vex:'MOONLESS NIGHT',goliath:'FORGEFALL',sol:'HUNDRED SUNS',morrow:'HOLLOW GRASP',grim:'THE LAST GATE',bolt:'STORMBREAKER',rin:'THOUSAND PETALS'};
function drawMoveList(ch,x,y,o){o=o||{};const S=US(),sn=specialNames(ch.id),p=o.p||0,k=a=>kn(p,a),gy=(o.gap||19)*S,c2=o.cw||104;
  const own=[[k('L')+'  x3','LIGHT CHAIN'],[k('H'),'HEAVY'],['→ '+k('H'),'OVERHEAD'],['↓ '+k('L')+'  /  ↓ '+k('H'),'LOW  /  SWEEP'],[k('S'),sn[0]],['→ '+k('S'),sn[1]],['← '+k('S'),sn[2]],[k('T'),'THROW'],[k('U'),ULT_NAMES[ch.id],4]];
  if(ULT_NOTE[ch.id])own.push(['',ULT_NOTE[ch.id]]);
  const all=[['HOLD ←',ch.dodge?'DODGE, NEVER BLOCK':'BLOCK   (↙ LOW)'],['TAP ←',ch.dodge?'AS THEY HIT: PERFECT DODGE':'AS THEY HIT: PERFECT GUARD'],[k('S')+' + '+k('H'),'EX SPECIAL',1],[k('D')+' ON HIT','SHADOW CANCEL',1],[k('U')+' WHEN HIT','BURST, ONCE A ROUND',2],[k('D')+'  /  → →','DASH']];
  const draw=(t,rows,y0)=>{txt(t,x,y0,11,{w:800,it:1,track:2,c:ch.col});rows.forEach((r,i)=>{const yy=y0+20*S+i*gy;txt(r[0],x,yy,11,{w:800,c:'#ffffff',sh:1});txt(r[1],x+c2*S,yy,11,{w:600,track:.6,c:r[0]?r[2]===4?ch.col:'#c9ccda':ch.col,sh:1});
      if(r[2]){const wx=x+c2*S+txtW(r[1],11,{w:600,track:.6})+10*S;for(let j=0;j<r[2];j++)slab(wx+j*9*S,yy-7*S,7*S,6*S,2*S,ch.col);}});return y0+20*S+rows.length*gy+12*S;};
  const y1=draw(ch.name+' MOVES',own,y);if(!o.short)draw('EVERYONE',all,y1);return y1;}

/* ---------------- words that wrap ---------------- */
function wrapTxt(s,maxW,size,w){X.font=`${w||400} ${Math.round(size*US())}px ${UIF}`;const out=[];let line='';
  for(const word of s.split(' ')){const tt=line?line+' '+word:word;if(X.measureText(tt).width>maxW&&line){out.push(line);line=word;}else line=tt;}if(line)out.push(line);return out;}
