/* =======================================================================
   PATHS — every special fighter comes with a short path: a few fights,
   a few lines before each one, played by the fighters themselves on the
   stage they are about to fight on. J / Enter moves to the next line, Esc
   skips the scene.
   A path registers itself:  PATHS.id = {hero, title, blurb, intro:[lines],
   fights:[{op, stage, pre:[lines], win:[lines]}], end:[lines]}
   A line is [speaker, text, shot]: shot '' over the shoulder · 'e' eyes ·
   'l' low angle · 'w' side-on two-shot · or the name of a PLATE (a staged
   entrance: PLATE.name(ctx) returns a shot).
   ======================================================================= */
SPEAKERS.narr={name:'',col:'#9a9a9a'};
const PATHS={},PLATE={};
const PATH={id:null,i:0,pending:null};
const LPOSE={};
const lineDur=s=>clamp(1.5+s.length*.052,2.4,6.2);
/* how someone stands when they are only talking */
const TALKP={bolt:SP({fx:[14,-14],y:3,lean:-.04,hd:-.05,aF:[.25,.6,0],aB:[-.05,.5,0]}),goku:SP({fx:[12,-14],y:3,lean:-.02,hd:0,aF:[.2,.35,0],aB:[-.05,.4,0]}),
  yuji:SP({fx:[12,-13],y:3,lean:.02,hd:.02,aF:[.22,.45,0],aB:[-.05,.4,0]}),naruto:SP({fx:[14,-14],y:3,lean:-.03,hd:-.05,aF:[.3,1.0,0],aB:[-.1,.5,0]}),sol:SP({fx:[12,-12],y:3,lean:-.02,hd:.03,aF:[.42,1.42,0],aB:[.36,1.42,0],gF:1,gB:1}),grim:SP({fx:[14,-16],y:4,lean:.02,hd:.06,aF:[.35,.9,0],aB:[.1,.7,0],wa:3.95,gB:1}),gojo:SP({fx:[10,-12],y:2,lean:-.07,hd:-.08,aF:[.2,.5,0],aB:[.15,.5,0]})};
function talkPose(f,on){const b=f.ch.id==='gojo'?f.P.stance:TALKP[f.ch.id]||f.P.win,p=breathe(f,b),t=gameT*2.1+f.side*2;if(on){p.hd+=Math.sin(t*1.7)*.05;p.lean+=Math.sin(t)*.025;p.aB[0]+=Math.sin(t*1.3)*.1;p.tw=(p.tw||0)+Math.sin(t*.8)*.06;p.hy=(p.hy||0)+Math.sin(t*1.1)*.08;}return p;}

/* ---------------- shots ---------------- */
/* a run of lines shares one shot; each line gets its own subtitle window */
function subsOf(lines){let t=0;return lines.map(l=>{const d=lineDur(l[1]),s=[l[0],l[1],t+.12,t+d-.06];t+=d;return s;});}
function shotOf(lines,o){const subs=subsOf(lines),last=subs[subs.length-1],up=o.upd;
  return Object.assign({d:last[3]+.06,subs},o,{upd(u,t,S,dt){const s=subs.find(q=>t>=q[2]&&t<q[3]);for(const f of FTR){const on=!!s&&s[0]===f.ch.id;f.talk=on&&t-s[2]<s[1].length/46+.3?1:0;f.pose=talkPose(f,on);}POST.letter=1;if(up)up(u,t,S,dt);}});}
const twoUp=ctx=>{const[a,b]=FTR;a.stow=b.stow=0;a.hide=0;b.hide=ctx.op?0:1;CU.at(a,ctx.op?-92:0,0,1);CU.at(b,92,0,-1);};
const whoIs=(l,ctx)=>{const f=FTR.find(q=>q.ch.id===l[0]&&!q.hide);return f||FTR[0];};
function bustShot(lines,ctx,k){return shotOf(lines,{enter(){twoUp(ctx);},exit(){for(const f of FTR)f.stow=0;},upd(u){const f=whoIs(lines[0],ctx),d=f.face,h=CU.head(f),s=f.ch.h,o=opp(f);f.look=[.35,0];
    if(!ctx.op){CU.glide([[h[0],h[1]+12*s,0],150*s,(.62+(k%2)*.3)*d,.03,.52],[[h[0],h[1]+10*s,0],136*s,(.42+(k%2)*.3)*d,.05,.52],E.ss(u));return;}
    // over the listener's shoulder
    const oh=CU.head(o),s2=o.ch.h;o.stow=o.ch.wep==='none'?0:1;CU.eye([oh[0]+(52-u*7)*d,Math.min(oh[1],h[1]+26)-9*s2,(48+u*5)*s2],[h[0]-6*d,h[1]+13*s,2],.46,.012*d);}});}
function eyesShot(lines,ctx){return shotOf(lines,{enter(){twoUp(ctx);},upd(u){const f=whoIs(lines[0],ctx),d=f.face,h=CU.head(f),s=f.ch.h;f.look=[.5,0];f.pose=breathe(f,f.P.stance);const h2=CU.head(f);CU.glide([[h2[0]+4*d,h2[1]+7*s,2],84*s,.72*d,.0,.4,.05*d],[[h2[0]+4*d,h2[1]+7*s,2],70*s,.66*d,.0,.4,.03*d],E.o(u));},fx(S,t){eyeFlare(whoIs(lines[0],ctx),Math.sin(clamp((t-.3)*2.2,0,1)*PI)*.3,46);}});}
function lowShot(lines,ctx){return shotOf(lines,{enter(){twoUp(ctx);},upd(u){const f=whoIs(lines[0],ctx),d=f.face,h=CU.head(f),s=f.ch.h;f.look=[.5,.1];CU.eye([h[0]+lerp(118,104,u)*d,-16,lerp(120,108,u)],[h[0]-4*d,h[1]+34*s,0],.72,-.05*d);}});}
function wideShot(lines,ctx){return shotOf(lines,{enter(){twoUp(ctx);CU.at(FTR[0],-150,0,1);CU.at(FTR[1],150,0,-1);},upd(u){for(const f of FTR)f.pose=breathe(f,f.P.stance);CU.glide([[0,-108,0],560,-.3,.05,.5],[[0,-108,0],500,.12,.05,.5],E.ss(u));}});}
function vistaShot(){return{d:2.2,fin:.4,enter(){for(const f of FTR)f.hide=1;POST.letter=1;},upd(u){POST.letter=1;CU.glide([[-120,-170,-200],760,-.42,.08,.62],[[40,-130,-60],620,.1,.05,.6],E.ss(u));},exit(){for(const f of FTR)f.hide=0;}};}
function skyShot(lines){return shotOf(lines,{enter(){for(const f of FTR)f.hide=1;},upd(u){CU.glide([[0,-260,-300],800,-.3,.02,.7],[[0,-300,-300],760,.1,-.02,.7],u);},exit(){for(const f of FTR)f.hide=0;}});}
function cardShot(top,title,small,col,d){d=d||2.6;return{d,fin:.25,fout:.35,bg:'black',enter(){for(const f of FTR)f.hide=1;},exit(){for(const f of FTR)f.hide=0;},
  card(u,t){const a=clamp(t*3,0,1)*clamp((d-t)/.35,0,1),S=US(),w=V.W*.5*E.o(clamp(t*1.6,0,1)),y=V.H/2;txt(top,V.W/2,y-46*S,12,{w:800,al:'center',track:3,c:col||'#8a8a8a',a});
    txt(title,V.W/2+(1-E.o(clamp(t*3,0,1)))*40*S,y+12*S,46,{w:900,it:1,al:'center',track:1,c:'#ffffff',a});slab(V.W/2-w/2,y+28*S,w,2*S,0,col||'#ffffff',a);if(small)txt(small,V.W/2,y+56*S,12,{w:700,al:'center',track:2,c:'#a4a8b8',a});}};}
function sceneShots(lines,ctx){const out=[];let i=0;
  const key=l=>{const k=l[2]||'';return PLATE[k]?'p:'+k:l[0]==='narr'?'sky':k+':'+l[0];};
  while(i<lines.length){let j=i+1;while(j<lines.length&&key(lines[j])===key(lines[i]))j++;const run=lines.slice(i,j),k=key(run[0]),kind=run[0][2];
    if(k.startsWith('p:'))out.push(shotOf(run,PLATE[k.slice(2)](ctx)));else if(k==='sky')out.push(skyShot(run));
    else if(kind==='e')out.push(eyesShot(run,ctx));else if(kind==='l')out.push(lowShot(run,ctx));
    else if(kind==='w'&&ctx.op)out.push(wideShot(run,ctx));else out.push(bustShot(run,ctx,out.length));
    i=j;}
  return out;}
function sceneCine(shots,chord){const pad=chord||[110,146.8,196];
  if(shots.length)(shots[0].ev=shots[0].ev||[]).push([.05,()=>{MUS.intense=0;SFX.pad(pad,Math.min(30,shots.reduce((a,s)=>a+s.d,0)+2),.035);}]);
  return{movie:1,scene:1,shots};}

/* ---------------- entrances ---------------- */
/* he walks out of the rain, and the rain does not touch him */
PLATE.gojoArrive=()=>({enter(){FTR[1].hide=1;CU.at(FTR[0],0,0,1,-230);},upd(u,t,S,dt){const f=FTR[0],k=E.o2(clamp(u*1.25,0,1)),w=k<.99?1:0;f.z=lerp(-230,60,k);f.pose=breathe(f,f.P.stance);const s=Math.sin(t*5.2)*w*(1-k*.6);f.pose.lF[0]+=s*.42;f.pose.lB[0]-=s*.42;f.pose.lF[1]-=Math.max(0,s)*.4;f.pose.lB[1]-=Math.max(0,-s)*.4;f.pose.y+=Math.abs(s)*3-2;CU.turn(f,1.12);f.look=[.2,0];
    CU.eye([-34,-lerp(34,122,E.ss(u)),lerp(330,235,E.ss(u))],[0,-118,f.z],.62,.03);},
  fx(S,t){const f=FTR[0],x=f.x,y=-104,z=f.z;for(let i=0;i<9;i++){const q=(t*1.9+hash(i*3.7))%1,a=hash(i*9.1+Math.floor(t*1.9+hash(i*3.7)))*TAU,e=(hash(i*5.3+Math.floor(t*1.9+hash(i*3.7)))-.2)*1.4;card('ring',{x:x+Math.cos(a)*Math.cos(e)*58,y:y-Math.sin(e)*92,z:z+Math.sin(a)*Math.cos(e)*58,s:4+q*17,face:[Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e)],c:'#8ad8ff',a:(1-q)*.7,e:.2,k:1.6});}glowLight(x,y,'#8ad8ff',260,.8,z+60);}});
/* something falls out of the sky, stands up, and scratches its head */
PLATE.gokuArrive=()=>({enter(S){FTR[1].hide=1;CU.at(FTR[0],0,-900,1,0);S.hit=0;},upd(u,t,S,dt){const f=FTR[0],T=.62;if(t<T){const k=t/T;f.y=lerp(-900,0,k*k);f.pose=copyPose(f.P.tuck);CU.eye([150,-60,430],[0,lerp(-420,-90,k),0],.8,.04);}
    else{if(!S.hit){S.hit=1;f.y=0;quakeFX(0,'#7fbcff',1.5);shake(18);SFX.impact();POST.flash=.7;POST.flashC='#dfe8ff';}const q=t-T;CU.keys(f,q,[[0,POSE.kneel],[.7,POSE.kneel],[1.4,TALKP.goku,'io'],[2.2,SP({fx:[12,-14],y:3,lean:-.05,hd:-.1,aF:[2.6,2.35,0],aB:[-.05,.4,0],gF:1}),'io'],[4.5,SP({fx:[12,-14],y:3,lean:-.05,hd:-.06,aF:[2.55,2.3,0],aB:[-.05,.4,0],gF:1})]]);f.pose=breathe(f,f.pose);
      CU.glide([[0,-70,0],430,.5,.06,.7],[[0,-128,0],210,.42,.03,.6],E.ss(clamp(q/3,0,1)));}},
  fx(S,t){const f=FTR[0];if(t<.62){card('spark',{x:f.x,y:f.y-420,z:0,d:[0,430,0],sy:34,c:'#7fbcff',k:2.4,e:.4});card('glow',{x:f.x,y:f.y-80,z:0,s:120,c:'#7fbcff',k:1.4});glowLight(f.x,f.y,'#7fbcff',700,5,60);}}});
/* a shape in the dust becomes a boy with his hood down */
PLATE.yujiArrive=()=>({enter(){FTR[1].hide=1;CU.at(FTR[0],-260,0,1,-60);},upd(u,t,S,dt){const f=FTR[0];if(f.x<-6){CU.run(f,Math.min(108,(6-f.x)*2.4+20),dt);}else f.pose=talkPose(f,1);CU.eye([lerp(70,96,u),-lerp(26,96,E.ss(u)),lerp(330,190,E.ss(u))],[lerp(f.x,0,u),-110,f.z],.6,-.03);if(rnd()<.35)dust(f.x+rnd(60,-60),1,1,1.4);}});
/* bang, smoke, and rather more of him than there should be */
PLATE.narutoArrive=()=>({enter(S,C){FTR[1].hide=1;FTR[0].alpha=0;CU.at(FTR[0],0,0,1,0);S.n=0;},upd(u,t,S,dt){const f=FTR[0];f.alpha=t>.5?1:0;const id=f.ch;f.pose=clipPose({k:[[0,f.P.recover],[.55,f.P.recover],[.95,f.P.win,'b'],[2.6,f.P.win],[3.2,TALKP.naruto,'io'],[9,TALKP.naruto]]},t,f);f.pose=breathe(f,f.pose);CU.glide([[0,-120,0],420,-.45,.02,.66],[[0,-124,0],250,.45,.06,.56],E.ss(u));},
  ev:[[.35,()=>{poof(0,-90,2.4,20);SFX.boom(.5);shake(8);}],[.5,()=>poof(-90,-70,1.2,-40)],[.62,()=>poof(100,-60,1.1,-60)]]});

/* ---------------- flow ---------------- */
function pathLvl(){const n=PATHS[PATH.id].fights.length,r=PATH.i===0?-1:PATH.i>=n-1?1:0;return clamp(GAME.diff+r,0,AIL.length-1);}
function pathBegin(id){PATH.id=id;PATH.i=0;pathFight(false);}
function pathFight(retry){
  const P=PATHS[PATH.id],c=P.fights[PATH.i],hero=chOf(P.hero),op=chOf(c.op),shots=[];
  if(!retry){
    if(PATH.i===0)shots.push(cardShot(P.kicker||'PATH',hero.name,P.title,hero.col,2.4),...sceneShots(P.intro||[],{hero,op:null,stage:c.stage}));
    shots.push(cardShot('FIGHT '+(PATH.i+1)+' OF '+P.fights.length,op.name,STAGES[c.stage].name,op.col,2),vistaShot(),...sceneShots(c.pre||[],{hero,op,stage:c.stage}));}
  PATH.pending=shots.length?sceneCine(shots,P.chord):null;
  goFight(hero,op,c.stage,'path');
}
function pathAfter(w){
  if(w.side!==0){GAME.scene='results';GAME.resT=0;MENU.sel=0;return;}
  const P=PATHS[PATH.id],c=P.fights[PATH.i],last=PATH.i>=P.fights.length-1,hero=chOf(P.hero),op=chOf(c.op);
  const shots=sceneShots(c.win||[],{hero,op,stage:c.stage});
  if(last){const sp=SPECIAL[hero.id],st=spec(hero),keepNow=sp&&sp.kind==='limited'&&sp.keep&&st.live&&!st.kept&&!DEV_UNLOCK;
    shots.push(...sceneShots(P.end||[],{hero,op:null,stage:c.stage}),cardShot('PATH CLEARED',hero.name,keepNow?hero.name+' IS YOURS TO KEEP':'',hero.col,3));
    addTo('cleared',PATH.id);if(keepNow)addTo('kept',hero.id);checkUnlocks();}
  const next=()=>{MUS.intense=1;if(last)pathFinish();else{PATH.i++;pathFight(false);}};
  if(shots.length){const C=sceneCine(shots,P.chord);C.done=next;playCine(C);}else next();
}
function pathFinish(){GAME.scene='paths';FTR=[];ambStop();musStop();PATH.id=null;}

/* ---------------- the PATHS screen ---------------- */
const PSCR={sel:0,row:-1};
function pathList(){return Object.keys(PATHS).filter(id=>{const c=chOf(PATHS[id].hero);return c&&!spec(c).hidden;});}
function scenePaths(rdt){
  const S=US(),W=V.W,H=V.H,list=pathList(),n=list.length,nv=nav();gameT+=rdt;
  if(nv.back){SFX.ui();GAME.scene='title';MENU.sel=0;return;}
  if(!n){showOff(rdt,TITLE.id,{side:.0});ui0();X.fillStyle='rgba(4,4,8,.72)';X.fillRect(0,0,W,H);txt('NO PATHS RIGHT NOW',W/2,H/2,26,{w:800,it:1,al:'center',track:1});txt('LIMITED FIGHTERS BRING THEIR OWN. CHECK BACK SOON.',W/2,H/2+26*S,12,{w:600,al:'center',track:1,c:'#b9bccb'});hints([['ESC','BACK']]);return;}
  PSCR.sel=clamp(PSCR.sel,0,n-1);const id=list[PSCR.sel],P=PATHS[id],ch=chOf(P.hero),st=spec(ch);
  showOff(rdt,ch.id,{side:.24,lock:st.lock});ui0();shade('l',.92,.72);
  const x=W*.07;let y=H*.13;txt('PATHS',x,y,13,{w:800,it:1,track:2,c:'#ffffff'});if(n>1)txt((PSCR.sel+1)+' / '+n,x+82*S,y,11,{w:700,track:1,c:'#8a8ea0'});
  const tag=st.kind==='limited'?(st.live?'LIMITED TIME   ·   ':'')+st.note:st.kind==='unlock'?(st.lock?'LOCKED':'UNLOCKED'):'';
  y+=58*S;txt(ch.name,x,y,54,{w:900,it:1,track:.6});y+=20*S;if(tag){const tw=txtW(ch.title.toUpperCase(),11,{w:700,track:2})+16*S;txt(tag,x+2*S+tw,y,11,{w:800,track:1,c:'#ffd36a'});}txt(ch.title.toUpperCase(),x+2*S,y,11,{w:700,track:2,c:ch.col});y+=36*S;
  txt(P.title,x,y,18,{w:800,it:1,track:1,c:'#f6f3ec'});y+=24*S;for(const l of wrapTxt(P.blurb||'',W*.36,13)){txt(l,x,y,13,{c:'#c6c8d4'});y+=19*S;}y+=12*S;
  P.fights.forEach((f,i)=>{const o=chOf(f.op),fx_=x+i*92*S,fw=78*S,fh=66*S;face2(f.op,fx_,y,fw,fh,9*S,{z:1.05,a:st.lock?.35:1});slab(fx_,y+fh,fw,3*S,0,o.col);txt(o.name,fx_+fw/2,y+fh+16*S,10,{w:800,it:1,al:'center',track:1});});y+=112*S;
  const cleared=inList('cleared',id),sp=SPECIAL[ch.id],status=st.lock?'LOCKED   ·   '+st.note+(st.prog?'  ('+st.prog+')':''):cleared?'CLEARED':sp&&sp.kind==='limited'&&sp.keep&&st.live&&!st.kept?'CLEAR IT BEFORE THE EVENT ENDS TO KEEP '+ch.name:'';
  if(status)txt(status,x,y,11,{w:800,track:1,c:cleared?ch.col:'#d8dbe6'});y+=30*S;
  const rows=[...(n>1?['who']:[]),'diff',...(st.lock?[]:['go'])],lab={who:'◀   '+ch.name+'   ▶',diff:'◀   '+AIL[GAME.diff].name+'   ▶',go:cleared?'PLAY AGAIN':'BEGIN'};
  if(PSCR.row<0||PSCR.row>=rows.length)PSCR.row=rows.length-1;MENU.sel=PSCR.row;menuItems(rows.map(r=>lab[r]),x+10*S,y,16,31,'left',{col:ch.col});hoverMenu();moveMenu(nv,rows.length);PSCR.row=MENU.sel;
  hints([['↑ ↓','CHOOSE'],['← →','CHANGE'],['ENTER','CONFIRM'],['ESC','BACK']]);
  const r=rows[PSCR.row],chg=nv.left?-1:nv.right?1:0;
  if(chg&&r==='who'){PSCR.sel=(PSCR.sel+n+chg)%n;SFX.ui();}if(chg&&r==='diff'){GAME.diff=(GAME.diff+AIL.length+chg)%AIL.length;SFX.ui();}
  const clicked=clickMenu();if(clicked)PSCR.row=MENU.sel;
  if(nv.ok||clicked){const rr=rows[PSCR.row];if(rr==='go'){SFX.pick();GAME.mode='path';pathBegin(id);}else if(rr==='diff'){GAME.diff=(GAME.diff+1)%AIL.length;SFX.ui();}else if(rr==='who'){PSCR.sel=(PSCR.sel+1)%n;SFX.ui();}}
}
