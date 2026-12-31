/* =======================================================================
   LOAD — fighters are sculpted when the game starts, not downloaded. That
   takes real work (about a second each), so it happens on worker threads
   while the title is up. A worker runs the same source as this page: the
   parts between the MODEL marks. If workers are not allowed here, a
   fighter is sculpted on this thread the moment it is needed.
   ======================================================================= */
const LOAD={w:[],q:[],busy:{},ok:true,job:[]};
function loadWorkers(){
  if(!GLOK||LOAD.w.length||!LOAD.ok||window.__NOWORK)return;
  try{let src='';for(const s of document.scripts){const t=s.textContent,re=/\/\*<MODEL>\*\/([\s\S]*?)\/\*<\/MODEL>\*\//g;let m;while((m=re.exec(t)))src+=m[1]+'\n';}
    if(src.length<5000)throw 0;
    const stub='"use strict";const window=self,innerWidth=800,innerHeight=600;const _el=()=>({style:{},getContext:()=>null,addEventListener(){}});const document={getElementById:_el,createElement:_el};',
      run='\nSculpt.CPU=1;onmessage=e=>{const ch=e.data;try{const s=DEF[ch.id](ch),r=s.finish();postMessage({id:ch.id,v:r.mesh.u8,i:r.mesh.idx,n:r.mesh.nv},[r.mesh.u8.buffer,r.mesh.idx.buffer]);}catch(q){postMessage({id:ch.id,err:String(q)});}};';
    const url=URL.createObjectURL(new Blob([stub+src+run],{type:'text/javascript'})),n=clamp((navigator.hardwareConcurrency||2)-1,1,3);
    for(let i=0;i<n;i++){const w=new Worker(url);w.onmessage=e=>loadDone(w,e.data);w.onerror=()=>{LOAD.ok=false;for(const k of LOAD.w)k.terminate();LOAD.w=[];LOAD.busy={};};LOAD.w.push(w);}
  }catch(e){LOAD.ok=false;}
}
/* ask for fighters, the ones that matter first */
function needChars(ids,first){for(const id of ids)if(!CHARS[id]&&!LOAD.busy[id]){const k=LOAD.q.indexOf(id);if(k>=0){if(!first)continue;LOAD.q.splice(k,1);}first?LOAD.q.unshift(id):LOAD.q.push(id);}pumpLoad();}
function pumpLoad(){if(!LOAD.ok||!LOAD.w.length)return;for(const w of LOAD.w)if(!w.id){let id;while((id=LOAD.q.shift())&&CHARS[id]);if(!id)return;w.id=id;LOAD.busy[id]=1;const c=chOf(id),o={};for(const k in c)if(typeof c[k]!=='function'&&k!=='_poses')o[k]=c[k];w.postMessage(o);}}
function loadDone(w,d){w.id=null;delete LOAD.busy[d.id];if(!d.err&&!CHARS[d.id])LOAD.job.push(d);else if(d.err)console.error('model '+d.id+': '+d.err);pumpLoad();}
/* once a frame: hand finished meshes to the GPU, one at a time */
function stepLoad(){
  const d=LOAD.job.shift();if(d&&!CHARS[d.id]){const ch=chOf(d.id);Sculpt.DRY=1;let s;try{s=DEF[d.id](ch);}finally{Sculpt.DRY=0;}
    CHARS[d.id]={mesh:mkMesh(d.v,d.i,d.n),cloth:s.cloth,paint:s.paint,verts:d.n,tex:paintTex(Object.assign({face:()=>{}},s.paint))};}
  if(!LOAD.ok&&LOAD.now&&LOAD.now.length){const id=LOAD.now.shift();charOf(id);}
}
const charsReady=ids=>ids.every(id=>!!CHARS[id]);
/* block a scene on these fighters: true once they can be drawn */
function wantChars(ids){if(charsReady(ids))return true;if(LOAD.ok&&LOAD.w.length)needChars(ids,1);else LOAD.now=ids.filter(id=>!CHARS[id]);return false;}
/* shaders compile in the background too, where the browser lets us ask */
const _PAR=GLOK&&gl.getExtension('KHR_parallel_shader_compile');
function shadersReady(){if(!_PAR)return true;for(const P of PROGS)if(!P.chk&&!gl.getProgramParameter(P.p,_PAR.COMPLETION_STATUS_KHR))return false;return true;}

/* ---------------- portraits: the real model, photographed once ---------------- */
const PORT={};
const PLOOK={ashen:[.5,0],vex:[.5,.02],goliath:[.5,.05]};
function portrait(id){
  if(PORT[id])return PORT[id];if(!CHARS[id]||!GLOK||PORT.busy)return null;
  const ch=chOf(id),f=puppet(ch,0),w=300,h=360,keep=[{...LIGHT},{...GRADE},{...POST},cam.free,STG,hitstop,V.W,V.H];
  f.pose=copyPose(poseSet(ch).stance);f.look=[.62,-.04];f.x=0;f.y=0;f.noShadow=1;f.ghosts=[];
  Object.assign(LIGHT,{keyD:[.55,.7,.75],keyC:[2.1,2,1.9],ambS:[.34,.36,.46],ambG:[.16,.14,.18],rimD:[-.8,.35,-.45],rimC:lin(ch.col,3.2),shadow:.5,fogD:0,hazeK:0,wind:.3});Object.assign(GRADE,{lo:[1,1,1],mid:[1,1,1],hi:[1,1,1],sat:1.05,exp:1,bloom:.5,shaft:0,sun:null});
  Object.assign(POST,{flash:0,tint:0,letter:0,imp:null,bloom:1,sat:1,ca:0,radial:0,speed:0,exposure:1,vig:0,dark:0});
  const hd=(fSkel(f),CU.head(f)),as=V.W/V.H,H=104*ch.h,fv=.32,D=H/2/Math.tan(fv/2);
  cam.free={eye:[hd[0]+D*.36,-hd[1]-2,D*.93],at:[hd[0]+3,-hd[1]-15*ch.h,0],fov:fv,roll:0};
  const wx=weather;STG=null;hitstop=0;renderWorld(.016,[f],{bg:{k:'grad',c:mixC(ch.col,'#000000',.9),c2:mixC(ch.col,'#000000',.62)}});
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),sw=V.gh*w/h;g.drawImage(GLC,(V.gw-sw)/2,0,sw,V.gh,0,0,w,h);
  Object.assign(LIGHT,keep[0]);Object.assign(GRADE,keep[1]);Object.assign(POST,keep[2]);cam.free=keep[3];STG=keep[4];hitstop=keep[5];clothFree(f.rig);
  return PORT[id]=c;}
/* take one missing picture per frame, before the frame itself is drawn */
function stepPortraits(){if(!GLOK||!shadersReady())return;for(const id in CHARS)if(!PORT[id]){portrait(id);return;}}
