/* =======================================================================
   U M B R A  —  a duel of shadows
   Single-file browser fighter. Every fighter is a silhouette with one colour.
   ======================================================================= */

/* ---------------- math ---------------- */
const TAU=Math.PI*2,PI=Math.PI;
const rnd=(a=1,b=0)=>b+Math.random()*(a-b), rint=n=>0|(Math.random()*n), pick=a=>a[rint(a.length)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, sgn=v=>v<0?-1:1;
const hash=n=>{n=Math.sin(n*127.1+311.7)*43758.5453;return n-Math.floor(n);};
const seg01=(t,a,b)=>clamp((t-a)/(b-a),0,1);
const E={
  l:t=>t,
  i:t=>t*t*t, o:t=>1-Math.pow(1-t,3), io:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,
  i2:t=>t*t, o2:t=>1-(1-t)*(1-t), s:t=>1-Math.pow(1-t,5), ss:t=>t*t*(3-2*t),
  b:t=>{const c=1.7;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2);},
  el:t=>t===0||t===1?t:Math.pow(2,-10*t)*Math.sin((t*10-.75)*TAU/3)+1,
};
const ez=(n)=>typeof n==='function'?n:(E[n]||E.io);
/* keyframed scalar track: keys [[t,v,ease],...] (ease applies to the segment ending at that key) */
function tk(t,keys){
  if(t<=keys[0][0])return keys[0][1];
  for(let i=1;i<keys.length;i++){const b=keys[i];if(t<=b[0]){const a=keys[i-1];return lerp(a[1],b[1],ez(b[2])((t-a[0])/(b[0]-a[0]||1)));}}
  return keys[keys.length-1][1];
}
const rot2=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
const add2=(p,v,k)=>[p[0]+v[0]*(k===undefined?1:k),p[1]+v[1]*(k===undefined?1:k)];
const lerp2=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
const dirA=a=>[Math.sin(a),Math.cos(a)];            // pose angle (0=down, +forward) -> vector
const dist2=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

/* ---------------- colour ---------------- */
function hx(h){
  if(h[0]!=='#'){const m=h.match(/\d+(\.\d+)?/g);return[+m[0],+m[1],+m[2]];}
  h=h.slice(1);if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
  return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];}
const h2=v=>{v=clamp(Math.round(v),0,255);return(v<16?'0':'')+v.toString(16);};
function mixC(a,b,k){const A=hx(a),B=hx(b);return'#'+h2(A[0]+(B[0]-A[0])*k)+h2(A[1]+(B[1]-A[1])*k)+h2(A[2]+(B[2]-A[2])*k);}
const _rgb=new Map();
function rgba(c,a){let v=_rgb.get(c);if(!v){v=hx(c);_rgb.set(c,v);}return`rgba(${v[0]},${v[1]},${v[2]},${a})`;}

/* ---------------- game-time scheduler (pauses with hitstop, menus, cinematics) ---------------- */
const timers=[];
function later(s,fn){timers.push({t:s,fn});}
function tickTimers(dt){for(let i=timers.length-1;i>=0;i--){const q=timers[i];q.t-=dt;if(q.t<=0){timers.splice(i,1);q.fn();}}}
