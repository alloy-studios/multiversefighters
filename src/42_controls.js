/* =======================================================================
   CONTROLS — every action can be put on any key, separately for each
   player, and the choice is kept on this device (umbra.keys). Two ready
   layouts: one player with the whole keyboard, or two players sharing
   it, each with their own half.
   ======================================================================= */
const ACTS=[['l','LEFT'],['r','RIGHT'],['u','JUMP'],['d','CROUCH'],['L','LIGHT'],['H','HEAVY'],['S','SPECIAL'],['T','THROW'],['U','ULTIMATE'],['D','DASH']];
const KEY_SOLO=[{l:['KeyA'],r:['KeyD'],u:['KeyW','Space'],d:['KeyS'],L:['KeyJ'],H:['KeyK'],S:['KeyL'],T:['KeyI'],U:['KeyU'],D:['ShiftLeft']},
  {l:['ArrowLeft'],r:['ArrowRight'],u:['ArrowUp'],d:['ArrowDown'],L:['Numpad1','Comma'],H:['Numpad2','Period'],S:['Numpad3','Slash'],T:['Numpad4','Semicolon'],U:['Numpad5','Quote'],D:['Numpad0','ShiftRight']}];
// two people on one keyboard: P1 moves with W A S D and hits with F G H (R throw, T ultimate);
// P2 moves with the arrows and hits with K L ; (O throw, P ultimate). A key apart, so no hands collide.
const KEY_SHARED=[{l:['KeyA'],r:['KeyD'],u:['KeyW'],d:['KeyS'],L:['KeyF'],H:['KeyG'],S:['KeyH'],T:['KeyR'],U:['KeyT'],D:['ShiftLeft']},
  {l:['ArrowLeft'],r:['ArrowRight'],u:['ArrowUp'],d:['ArrowDown'],L:['KeyK'],H:['KeyL'],S:['Semicolon'],T:['KeyO'],U:['KeyP'],D:['Slash']}];
const KEY_NEVER=['Escape'];   // Esc always pauses and backs out, so it is never an action
const copyKeys=m=>m.map(p=>{const o={};for(const[a]of ACTS)o[a]=p[a].slice();return o;});
let K1,K2;
function setKeys(m){[K1,K2]=copyKeys(m);}
function loadKeys(){let m=KEY_SOLO;
  try{const s=JSON.parse(localStorage.getItem('umbra.keys')||'null');
    if(Array.isArray(s)&&s.length===2)m=KEY_SOLO.map((d,i)=>{const o={};for(const[a]of ACTS){const v=s[i]&&s[i][a];
      o[a]=Array.isArray(v)&&v.length&&v.length<=3&&v.every(c=>typeof c==='string'&&c.length<32&&!KEY_NEVER.includes(c))?v:d[a];}return o;});}catch(e){}
  setKeys(m);}
function saveKeys(){try{localStorage.setItem('umbra.keys',JSON.stringify([K1,K2]));}catch(e){}}
loadKeys();
const sameKeys=(m,p)=>ACTS.every(([a])=>m[p][a].join()===[K1,K2][p][a].join());
function keyBound(c){return [K1,K2].some(m=>ACTS.some(([a])=>m[a].includes(c)));}
const KEY_SHOW={ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',Space:'SPACE',ShiftLeft:'L SHIFT',ShiftRight:'R SHIFT',ControlLeft:'L CTRL',ControlRight:'R CTRL',
  AltLeft:'L ALT',AltRight:'R ALT',MetaLeft:'L CMD',MetaRight:'R CMD',Enter:'ENTER',Tab:'TAB',CapsLock:'CAPS',Backspace:'BKSP',Comma:',',Period:'.',Slash:'/',Semicolon:';',Quote:"'",
  BracketLeft:'[',BracketRight:']',Backslash:'\\',Minus:'-',Equal:'=',Backquote:'`',NumpadEnter:'NUM ENTER',NumpadAdd:'NUM +',NumpadSubtract:'NUM -',NumpadMultiply:'NUM *',
  NumpadDivide:'NUM /',NumpadDecimal:'NUM .',Insert:'INS',Delete:'DEL',Home:'HOME',End:'END',PageUp:'PG UP',PageDown:'PG DN',ContextMenu:'MENU'};
function keyName(c){if(!c)return '—';if(KEY_SHOW[c])return KEY_SHOW[c];if(/^Key[A-Z]$/.test(c))return c.slice(3);if(/^Digit\d$/.test(c))return c.slice(5);
  if(/^Numpad\d$/.test(c))return 'NUM '+c.slice(6);return c.replace(/([a-z])([A-Z0-9])/g,'$1 $2').toUpperCase();}
/* the key a player presses for an action, as a label: the first one, or all of them */
function kn(p,a,all){const k=(p?K2:K1)[a];return all?k.map(keyName).join(' / '):keyName(k[0]);}
/* put action a of player p on key c: whatever had c gives it up, and if that leaves it with no key it takes a's old one */
function bindKey(p,a,c){const M=[K1,K2],old=M[p][a].filter(x=>x!==c);
  for(let q=0;q<2;q++)for(const[b]of ACTS){if(q===p&&b===a)continue;const k=M[q][b],i=k.indexOf(c);if(i<0)continue;k.splice(i,1);if(!k.length&&old.length)k.push(old[0]);}
  M[p][a]=[c];saveKeys();}

/* ---------------- the screen ---------------- */
const CTL={row:0,col:0,listen:false,from:'title',hit:[],msg:'',msgT:0};
const CTL_ROWS=ACTS.length+2;   // the actions, then the two layouts, then BACK
function openControls(from){Object.assign(CTL,{row:0,col:0,listen:false,from,msg:'',msgT:0});if(from==='title')GAME.scene='controls';else GAME.ctl=true;SFX.ui();}
function closeControls(){CTL.listen=false;SFX.ui();if(CTL.from==='title'){GAME.scene='title';MENU.sel=4;}else{GAME.ctl=false;MENU.sel=4;}}
function ctlAct(){const r=CTL.row;
  if(r<ACTS.length){CTL.listen=true;SFX.pick();return;}
  if(r===ACTS.length){setKeys(CTL.col?KEY_SHARED:KEY_SOLO);saveKeys();CTL.msg=CTL.col?'TWO ON ONE KEYBOARD':'ONE PLAYER LAYOUT';CTL.msgT=2;SFX.pick();return;}
  closeControls();}
function drawControls(){
  const S=US(),W=V.W,H=V.H,pc=['#ff2a40','#38dff0'];ui0();
  if(GAME.scene==='controls'){X.fillStyle='rgba(4,4,8,.3)';X.fillRect(0,0,W,H);shade('l',.95,1.05);}else{X.fillStyle='rgba(4,4,8,.86)';X.fillRect(0,0,W,H);}
  const x0=W*.05,c1=x0+150*S,cw=Math.min(210*S,W*.2),c2=c1+cw+14*S,y0=H*.215,gy=Math.min(34*S,(H*.52)/ACTS.length),rh=gy*.86;CTL.hit=[];
  txt('CONTROLS',x0,H*.105,40,{w:900,it:1,track:.6,sh:1});txt('ANY ACTION ON ANY KEY, FOR BOTH PLAYERS. KEPT ON THIS DEVICE.',x0+2*S,H*.105+20*S,11,{w:600,track:1,c:'#b9bccb',sh:1});
  [c1,c2].forEach((cx,p)=>{slab(cx,y0-20*S,cw,3*S,1*S,pc[p]);txt('PLAYER '+(p+1),cx+4*S,y0-27*S,14,{w:900,it:1,track:1,sh:1});});
  const cap=(t,x,y,on)=>{const w=txtW(t,12,{w:800})+16*S;slab(x,y+rh*.14,w,rh*.72,2.5*S,on?'#08080e':'rgba(255,255,255,.17)');txt(t,x+w/2+1*S,y+rh*.5+4.4*S,12,{w:800,al:'center',c:on?'#ffffff':'#f0f1f6'});return w+6*S;};
  ACTS.forEach(([a,lab],i)=>{const y=y0+i*gy,row=CTL.row===i;txt(lab,x0,y+rh*.5+4.6*S,13,{w:row?900:700,it:1,track:1.2,c:row?'#ffffff':'#b4b7c6',sh:1});
    for(let p=0;p<2;p++){const cx=p?c2:c1,on=row&&CTL.col===p,k=5*S;CTL.hit.push({x:cx,y,w:cw,h:rh,row:i,col:p});
      slab(cx,y,cw,rh,k,on?'rgba(255,255,255,.95)':i%2?'rgba(10,10,18,.5)':'rgba(10,10,18,.66)');if(on)slab(cx-7*S,y,4*S,rh,k,pc[p]);
      if(on&&CTL.listen){txt('PRESS A KEY',cx+14*S,y+rh*.5+4.6*S,12.5,{w:900,it:1,track:1,c:pc[p],a:(performance.now()/300|0)%2?1:.35});continue;}
      let x=cx+12*S;for(const c of (p?K2:K1)[a])x+=cap(keyName(c),x,y,on);}});
  const yb=y0+ACTS.length*gy+20*S,big=(t,x,y,w,on,note)=>{slab(x,y,w,rh,5*S,on?'rgba(255,255,255,.95)':'rgba(10,10,18,.66)');txt(t,x+14*S,y+rh*.5+4.6*S,12.5,{w:on?900:700,it:1,track:1,c:on?'#08080e':'#d5d8e4'});if(note)txt(note,x+w-10*S,y+rh*.5+4*S,9,{w:900,it:1,al:'right',track:1,c:on?'#c01028':'#ffd36a'});};
  txt('READY LAYOUTS',x0,yb+rh*.5+4.6*S,13,{w:CTL.row===ACTS.length?900:700,it:1,track:1.2,c:CTL.row===ACTS.length?'#ffffff':'#b4b7c6',sh:1});
  ['ONE PLAYER','TWO, ONE KEYBOARD'].forEach((t,p)=>{const cx=p?c2:c1,on=CTL.row===ACTS.length&&CTL.col===p;CTL.hit.push({x:cx,y:yb,w:cw,h:rh,row:ACTS.length,col:p});
    const cur=sameKeys(p?KEY_SHARED:KEY_SOLO,0)&&sameKeys(p?KEY_SHARED:KEY_SOLO,1);big(t,cx,yb,cw,on,cur?'IN USE':'');});
  const yk=yb+gy+8*S,onB=CTL.row===ACTS.length+1;CTL.hit.push({x:c1,y:yk,w:cw,h:rh,row:ACTS.length+1,col:0});big('BACK',c1,yk,cw,onB,'');
  if(CTL.msgT>0)txt('NOW USING  '+CTL.msg,c2+14*S,yk+rh*.5+4.6*S,12,{w:800,it:1,track:1,a:Math.min(1,CTL.msgT*2),sh:1});
  // gamepads and the ready layouts, spelled out
  if(W>980*S){const nx=c2+cw+44*S;let y=y0-27*S;const head=t=>{txt(t,nx,y,12,{w:900,it:1,track:1,sh:1});y+=19*S;},line=(k,t)=>{const kw=txtW(k,10.5,{w:800})+12*S;slab(nx,y-11*S,kw,15*S,2*S,'rgba(255,255,255,.16)');txt(k,nx+kw/2+1*S,y,10.5,{w:800,al:'center'});txt(t,nx+kw+8*S,y,11,{w:600,c:'#c6c8d4',sh:1});y+=20*S;};
    head('TWO ON ONE KEYBOARD');line('W A S D','PLAYER 1 MOVES');line('F G H','LIGHT, HEAVY, SPECIAL');line('R   T','THROW, ULTIMATE');y+=4*S;line('← ↑ ↓ →','PLAYER 2 MOVES');line('K L ;','LIGHT, HEAVY, SPECIAL');line('O   P','THROW, ULTIMATE');y+=14*S;
    head('GAMEPADS');line('A','JUMP');line('X  Y  B','LIGHT, HEAVY, SPECIAL');line('RB  RT','THROW, ULTIMATE');line('LB','DASH');}
  hints(CTL.listen?[['ESC','CANCEL']]:[['↑ ↓ ← →','CHOOSE'],['ENTER','CHANGE'],['ESC','BACK']],{y:14});
}
/* the fighter from the title keeps moving behind the page */
function sceneControls(rdt){showOff(rdt,TITLE.id,{side:.34});drawControls();ctlInput(rdt);}
function ctlInput(rdt){
  CTL.msgT=Math.max(0,CTL.msgT-(rdt||0));
  if(CTL.listen){for(const c of PRESS){if(c==='Escape'){CTL.listen=false;SFX.ui();break;}
      bindKey(CTL.col,ACTS[CTL.row][0],c);CTL.listen=false;SFX.pick();if(CTL.row<ACTS.length-1)CTL.row++;break;}
    if(MOUSE.click)CTL.listen=false;return;}
  for(const h of CTL.hit)if(MOUSE.x>h.x&&MOUSE.x<h.x+h.w&&MOUSE.y>h.y&&MOUSE.y<h.y+h.h){if(MOUSE.moved||MOUSE.click){CTL.row=h.row;CTL.col=h.col;}if(MOUSE.click){ctlAct();return;}}
  const nv=nav();
  if(nv.back){closeControls();return;}
  if(nv.up){CTL.row=(CTL.row+CTL_ROWS-1)%CTL_ROWS;SFX.ui();}if(nv.down){CTL.row=(CTL.row+1)%CTL_ROWS;SFX.ui();}
  if(nv.left||nv.right){CTL.col=CTL.col?0:1;SFX.ui();}
  if(CTL.row===ACTS.length+1)CTL.col=0;
  if(nv.ok)ctlAct();
}
