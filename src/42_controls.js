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
  const S=US(),W=V.W,H=V.H;X.setTransform(1,0,0,1,0,0);
  if(GAME.scene==='controls'){X.fillStyle='#050507';X.fillRect(0,0,W,H);}else{X.fillStyle='rgba(0,0,0,.84)';X.fillRect(0,0,W,H);}
  txt('CONTROLS',W*.1,H*.13,28,{w:200,track:2});
  txt('EACH PLAYER CAN PUT EVERY ACTION ON ANY KEY.  SAVED ON THIS DEVICE.',W*.1,H*.13+22*S,8,{w:600,track:2,c:'#77778a'});
  const x0=W*.1,c1=W*.34,c2=W*.56,cw=W*.2,y0=H*.25,gy=Math.min(25*S,H*.052);CTL.hit=[];
  txt('PLAYER 1',c1,y0-14*S,9,{w:700,track:2,c:'#e8e8f0'});txt('PLAYER 2',c2,y0-14*S,9,{w:700,track:2,c:'#e8e8f0'});
  ACTS.forEach(([a,lab],i)=>{const y=y0+(i+1)*gy;txt(lab,x0,y,9.5,{w:500,track:2,c:CTL.row===i?'#fff':'#9a9aa8'});
    for(let p=0;p<2;p++){const cx=p?c2:c1,on=CTL.row===i&&CTL.col===p,bx=cx-8*S,by=y-gy*.68;CTL.hit.push({x:bx,y:by,w:cw,h:gy*.9,row:i,col:p});
      if(on){X.fillStyle=CTL.listen?'rgba(255,255,255,.16)':'rgba(255,255,255,.07)';X.fillRect(bx,by,cw,gy*.9);X.fillStyle='#fff';X.fillRect(bx,by,2*S,gy*.9);}
      const label=on&&CTL.listen?((performance.now()/400|0)%2?'PRESS A KEY':''):kn(p,a,true);
      txt(label,cx,y,10,{w:on?600:400,track:1,c:on?'#fff':'#c8c8d4'});}});
  const yb=y0+(ACTS.length+1.9)*gy;
  ['ONE PLAYER LAYOUT','TWO ON ONE KEYBOARD'].forEach((t,p)=>{const cx=p?c2:c1,on=CTL.row===ACTS.length&&CTL.col===p,bx=cx-8*S,by=yb-gy*.68;CTL.hit.push({x:bx,y:by,w:cw,h:gy*.9,row:ACTS.length,col:p});
    const cur=sameKeys(p?KEY_SHARED:KEY_SOLO,0)&&sameKeys(p?KEY_SHARED:KEY_SOLO,1);
    X.strokeStyle=on?'#fff':'rgba(255,255,255,.22)';X.lineWidth=1;X.strokeRect(bx,by,cw,gy*.9);if(on){X.fillStyle='rgba(255,255,255,.08)';X.fillRect(bx,by,cw,gy*.9);}
    txt(t,cx,yb-gy*.68+gy*.58,8.5,{w:600,track:2,c:on?'#fff':cur?'#d8d8e4':'#8a8a98'});if(cur)txt('IN USE',cx,yb+gy*.62,6.5,{w:700,track:2,c:'#6f6f80'});});
  txt('LAYOUTS',x0,yb-gy*.68+gy*.58,9.5,{w:500,track:2,c:CTL.row===ACTS.length?'#fff':'#9a9aa8'});
  const yk=yb+gy*1.45,onB=CTL.row===ACTS.length+1;CTL.hit.push({x:x0-8*S,y:yk-gy*.68,w:cw*.6,h:gy*.9,row:ACTS.length+1,col:0});
  if(onB){X.fillStyle='#fff';X.fillRect(x0-18*S,yk-9.5*S*.42,6*S,1.5*S);}txt('BACK',x0,yk,10,{w:onB?600:400,track:2,c:onB?'#fff':'#9a9aa8'});
  // what the layouts are, and gamepads
  const nx=W*.79,ny=y0;txt('ONE PLAYER',nx,ny,8,{w:700,track:2,c:'#c8c8d4'});
  txt('W A S D  ·  J K L  ·  I  ·  U',nx,ny+14*S,8,{w:500,track:1,c:'#8a8a98'});txt('P2  ARROWS  ·  NUMPAD 1-5',nx,ny+27*S,8,{w:500,track:1,c:'#8a8a98'});
  txt('TWO ON ONE KEYBOARD',nx,ny+50*S,8,{w:700,track:2,c:'#c8c8d4'});
  txt('P1  W A S D  ·  F G H  ·  R  ·  T',nx,ny+64*S,8,{w:500,track:1,c:'#8a8a98'});txt('P2  ARROWS  ·  K L ;  ·  O  ·  P',nx,ny+77*S,8,{w:500,track:1,c:'#8a8a98'});
  txt('GAMEPADS',nx,ny+100*S,8,{w:700,track:2,c:'#c8c8d4'});txt('PAD 1 PLAYS P1, PAD 2 PLAYS P2',nx,ny+114*S,8,{w:500,track:1,c:'#8a8a98'});
  txt('A JUMP  X LIGHT  Y HEAVY  B SPECIAL',nx,ny+127*S,8,{w:500,track:1,c:'#8a8a98'});txt('RB THROW  RT ULTIMATE  LB DASH',nx,ny+140*S,8,{w:500,track:1,c:'#8a8a98'});
  if(CTL.msgT>0)txt('SWITCHED TO  '+CTL.msg,W*.1,H-46*S,9,{w:700,track:2,c:'#fff',a:Math.min(1,CTL.msgT*2)});
  txt(CTL.listen?'PRESS THE NEW KEY   ·   ESC  CANCEL':'↑ ↓ ← →  CHOOSE   ·   ENTER  CHANGE   ·   ESC  BACK',W/2,H-22*S,8.5,{w:500,al:'center',track:1,c:'#666'});
}
function sceneControls(rdt){drawControls();ctlInput(rdt);}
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
