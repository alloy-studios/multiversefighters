
/* =======================================================================
   BODY — the anatomy every fighter is sculpted from, the tailoring that
   cuts clothes out of it, hands with real fingers, hair, and faces.
   ======================================================================= */
/* a mesh that ignores everything: lets a fighter's recipe run just for its cloth, face and settings */
const NOB={P:[],N:[],C:[],M:[],J:[],W:[],I:[],n:0,v(){return 0;},t(){},put(){return this;}};
class Sculpt{
  constructor(ch,o){o=o||{};this.ch=ch;this.o=o;const w=this.w=o.sw||1;ch.rw=w;this.B=Sculpt.DRY?NOB:new MeshB();this.J=restJ(w);this.cloth=[];this.paint={};this.aoParts=[];
    const m=o.ms===undefined?1:o.ms,f=o.fem?1:0,hp=o.hip||1,ws=o.waist||1,lg=o.leg||1,am=o.arm||1,J=this.J,z1=8.6*w;this.m=m;this.f=f;
    const both=fn=>[...fn('F',1),...fn('B',-1)],b=(k,F,Bb)=>k==='F'?F:Bb;
    this.pelvis=[ball(0,[-.3,97,0],[8.6,9.5,(12+f*.6)*hp],{k:7}),...both((k,q)=>[ball(0,[-4.4-f*.6,92.5,q*5.7*hp],[6.4+f*1,7.2,6.3],{k:5})])];
    this.belly=[ball(1,[.3,113,0],[7.4*ws,15,10.3*ws],{k:9})];
    this.ribs=[ball(2,[-.2,131.5,0],[9.2+m*.9-f*.8,16.5,(13.2-f*1.2)*w],{k:9}),...both((k,q)=>[f?ball(2,[7.1,133.4,q*5.3],[5.3*(o.bust||1),5.5,5.5],{k:3.4}):ball(2,[6.1,137,q*6.3*w],[3.6+m*1.5,5.6+m*.5,7*w],{k:4}),
      ball(2,[-2.6,130,q*9.8*w],[5.6,12.5,3.4+m*1.6],{k:7}),cone(2,[-1.8,154,q*2.2],[-1.8,145,q*12.4*w],3.9,3+m*.9,{k:6}),ball(2,[-4.8,138,q*5.5*w],[4+m*.7,9,6],{k:7}),ball(2,[-.8,141.6,q*12.6*w],[5.6,5.8,5],{k:6})])];
    this.neck=[cone(3,[-1.6,146,0],[.1,158.5,0],4.7+m*.6-f*1,4.2+m*.4-f*.9,{k:5})];
    const uA=(k,q)=>[ball(b(k,5,8),[-1,141.4,q*17.3*w],[5.3+m*1,6.1+m*.9,4.7+m*.8],{k:5}),cone(b(k,5,8),J['sh'+k],J['el'+k],(4.3+m*.8)*am,(3.5+m*.25)*am,{bu:.7*m*am,bt:.85,k:4})],
      fA=(k,q)=>[cone(b(k,6,9),J['el'+k],J['wr'+k],(3.7+m*.4)*am,2.45*am,{bu:(.5+.9*m)*am,bt:.55,k:4})];
    this.uarm=both(uA);this.farm=both(fA);
    this.thigh=both((k,q)=>[cone(b(k,11,14),[0,93,q*z1],J['kn'+k],(8.3+f*.7)*lg,4.8*lg,{bu:.8*m,bt:.8,k:4}),ball(b(k,11,14),[2.2,75,q*(z1+2.8)],[5*lg,14,5.3*lg],{k:6})]);
    this.shin=both((k,q)=>[cone(b(k,12,15),J['kn'+k],J['an'+k],4.6*lg,2.9*lg,{k:4}),ball(b(k,12,15),[-2.3,38.5,q*(z1+8)],[(4+m*.6)*lg,10,(4.1+m*.3)*lg],{k:5}),ball(b(k,12,15),[2.1,50.6,q*(z1+6.3)],[2.9,3.4,3],{k:4})]);
    this.torso=[...this.belly,...this.ribs];this.trunk=[...this.pelvis,...this.torso];this.body=[...this.trunk,...this.neck,...this.uarm,...this.farm,...this.thigh,...this.shin];
    const hz=(o.head||1)*1.1,H=(x,y,z)=>[x*hz,150+(y-150)*hz,z*hz],r3=(a,b,c)=>[a*hz,b*hz,c*hz],jw=o.jaw||1;
    this.head=[ball(4,H(-1.2,168.4,0),r3(10.3,10.1,8.9),{k:5}),ball(4,H(2.4,162.4,0),r3(7.6,8.8,7.5-f*.2),{k:5}),cone(4,H(1.8,158,0),H(7.6-f*.3,153.9,0),(5.2-f*.5)*hz,(2.3-f*.75)*jw*hz,{k:5,sz:1.05+.1*(jw-1)}),
      ...both((k,q)=>[ball(4,H(.4,157.8,q*4.5*jw),r3(3.8,3.3,2.5),{k:4}),ball(4,H(6.6,159.6,q*4),r3(2.8,2.6,2.6),{k:4})]),
      cone(4,H(9.3,163,0),H(11.7,159.1,0),.45*hz,.95*hz,{k:1.8}),ball(4,H(8.2,166.2,0),r3(2.2,1.6,6),{k:3}),ball(4,H(9.4,155.9,0),r3(1.25,.9,2.1),{k:1.6}),
      ...both((k,q)=>[ball(4,H(11.2,162.7,q*4.1),r3(1.7,1.7,2.7),{k:2.2,cut:1})])];
    this.ears=both((k,q)=>[ball(4,H(-1.2,161.6,q*8.7),r3(2.5,3.7,1.1),{k:1.2,rx:q*.25})]);this.H=H;this.hz=hz;
    this.aoParts=[...this.body,...this.head];}
  legZ(y){return 8.6*this.w+(94.1-y)/43.55*6.3;}
  armU(y,z){const q=z<0?-1:1;return(y-143)*AD[1]+(z*q-16.5*this.w)*AD[2];}
  /* one sculpted layer. o: {off, mod(d,x,y,z), h, e, g(loss), line, pid, soft, bw(parts used for weights)} ; col: hex | fn(x,y,z,n)->hex */
  layer(parts,col,o){if(Sculpt.DRY)return this;o=o||{};const f=field(parts,o.off,o.mod),b=bounds(parts,(o.off||0)+(o.pad||2.5)),h=o.h||1.45,g=sculpt(f,o.lo||b[0],o.hi||b[1],h),bw=o.bw||parts.filter(p=>!p.cut),B=this.B,b0=B.n,fl=typeof col==='function',lp=vc(fl?'#fff':col,o.e);
    const line=o.line===undefined?1:o.line,pid=(o.pid||0)/4,gl_=o.g===undefined?.12:o.g;
    for(let i=0;i<g.P.length;i+=3){const x=g.P[i],y=g.P[i+1],z=g.P[i+2],n=[g.N[i],g.N[i+1],g.N[i+2]],[j,w]=o.bone!==undefined?[[o.bone],[1]]:weigh(bw,x,y,z,o.soft);let c=lp;if(fl){const q=col(x,y,z,n);c=Array.isArray(q)?q:vc(q,o.e);}
      B.v([x,y,z],n,c,[1,gl_,line,pid],j,w);}
    for(let i=0;i<g.I.length;i++)B.I.push(b0+g.I[i]);return this;}
  /* a hard piece: geometry, matrix, colour, bone */
  solid(g,m,col,bone,o){o=o||{};const c=typeof col==='function'?col:vc(col,o.e);this.B.put(g,m,c,[1,o.g===undefined?.5:o.g,o.line===undefined?1:o.line,0],bone);return this;}
  /* the same piece on both sides */
  pair(g,m,col,bF,bB,o){this.solid(g,m,col,bF,o);const k=M4.mul(M4.trs(0,0,0,0,0,0,1,1,-1),m||M4.id());return this.solid(g,k,col,bB,o);}
  /* ambient occlusion from the body's own field, then upload */
  finish(){if(Sculpt.DRY)return this;const B=this.B,f=field(this.aoParts,0),n=B.n;for(let i=0;i<n;i++){const x=B.P[i*3],y=B.P[i*3+1],z=B.P[i*3+2],nx=B.N[i*3],ny=B.N[i*3+1],nz=B.N[i*3+2];if(B.J[i*4]>=17&&B.J[i*4]<37)continue;
      const a=f(x+nx*3.5,y+ny*3.5,z+nz*3.5)/3.5,b=f(x+nx*8,y+ny*8,z+nz*8)/8;B.M[i*4]=clamp(.25+.42*clamp(a,0,1)+.42*clamp(b,0,1),0,1);}
    return{mesh:B.bake(),cloth:this.cloth,paint:this.paint,verts:n};}
  /* ---------------- standard pieces ---------------- */
  skinHead(col,o){o=o||{};this.layer(this.head,col,{h:.72,pid:1,g:.05,bone:4,pad:2,line:.85});if(o.ears!==0)this.layer(this.ears,col,{h:.7,g:.05,bone:4,pad:1.5,line:.7});return this.layer(this.neck,col,{h:1.1,g:.05,line:0,bw:[...this.neck,...this.ribs.slice(0,1),this.head[1]]});}
  skinArms(col,u0,u1){const s=this;return this.layer([...this.uarm,...this.farm],col,{g:.08,h:1.2,mod:(d,x,y,z)=>{const u=s.armU(y,z);return Math.max(d,(u0===undefined?-20:u0)-u,u-(u1===undefined?60.5:u1));},bw:[...this.uarm,...this.farm,...this.ribs]});}
  skinTorso(col,o){return this.layer([...this.trunk,...this.uarm.filter((_,i)=>i%2===0)],col,Object.assign({g:.08,h:1.25,bw:this.body},o));}
  skinUpper(col,o){const s=this;o=o||{};return this.layer([...this.trunk,...this.uarm,...this.farm],col,Object.assign({g:.05,h:1.2,bw:this.body,mod:(d,x,y,z)=>Math.max(d,(o.y0||100)-y,s.armU(y,z)-60.5)},o));}
  /* cloth cut from the body: which parts, how loose, sleeve and leg ends, neck opening */
  cut(parts,col,o){o=o||{};const s=this,fo=o.fold===undefined?.35:o.fold;return this.layer(parts,col,Object.assign({bw:this.body.concat(this.head[1]),h:1.4,g:.06},o,{mod(d,x,y,z){const q=z<0?-1:1,u=s.armU(y,z),arm=u>4&&y<150&&Math.abs(z)>15*s.w;
        if(fo){const nz_=_n3(x*.13+3,y*.16,z*.13)-.5,m=arm?Math.exp(-Math.pow((u-31)/11,2))+.25:Math.max(Math.exp(-Math.pow((y-50)/13,2)),Math.exp(-Math.pow((y-24)/9,2))*.9,Math.exp(-Math.pow((y-106)/9,2))*.7,y>88&&y<96?.5:0)+.15;
          d-=(nz_*2.6+Math.sin((arm?u:y)*.75+nz_*9+q*.7)*.55)*fo*m;}
        if(o.puff)d-=o.puff(x,y,z,u);
        if(o.slv!==undefined)d=Math.max(d,Math.min(u-o.slv,Math.abs(z)-14.2*s.w));if(o.slv0!==undefined)d=Math.max(d,o.slv0-u);if(o.y0!==undefined)d=Math.max(d,(typeof o.y0==='function'?o.y0(x,y,z):o.y0)-y);if(o.y1!==undefined&&!(o.slv!==undefined&&arm&&o.armOnly))d=Math.max(d,y-(typeof o.y1==='function'?o.y1(x,y,z):o.y1));
        if(o.vee&&x>0){const v=((y-o.vee[0])*o.vee[1]-Math.abs(z-(o.vee[2]||0)*(y-o.vee[0])))*.75;d=Math.max(d,v);}
        if(o.neck!==undefined){const r=Math.hypot(x+.8,z)-(o.nr||6.8);if(y>o.neck-6)d=Math.max(d,Math.min(1,-r)*1.0>0?(-r):(y>o.neck+3?y-o.neck-3:-9));}
        if(y<86)d=Math.max(d,.7-Math.abs(z));return o.more?o.more(d,x,y,z,u):d;}}));}
  /* hands: a palm and five fingers, skinned to the finger bones. gl: glove colour for the back of the hand and wrist */
  hands(col,o){o=o||{};const R0=restOf(this.w),k=o.k||1,sc=o.sc||1,B=this.B;
    for(const[q,hb,fb]of[[1,7,17],[-1,10,26]]){const h=R0[hb],M=new Float32Array([h[3],h[4],h[5],0,h[6],h[7],h[8],0,h[9]*q,h[10]*q,h[11]*q,0,h[0],h[1],h[2],1]);   // local: x across, y along, z out of the palm
      const mt=[1,o.g===undefined?.08:o.g,.75,0],c=vc(col),c2=vc(o.fc||col);
      B.put(GEO.tube([[0,-1.6,0,2.5*sc,2.1*sc],[0,.6,0,2.7*sc,2*sc],[.2,3.4,.1,3.9*sc,2.05*sc],[.1,6.4,.1,4.5*sc,1.95*sc],[0,9,0,4.5*sc,1.7*sc],[0,10.4,0,3.9*sc,1.1*sc]],10,{up:[0,0,1],fix:1}),M,c,mt,p=>{return[[hb],[1]];});
      B.put(GEO.sphere(2.3*sc,8,3*sc,2*sc),M4.mul(M,M4.trs(2.6,3.4,.9)),c,mt,hb);
      FING.forEach((g,i)=>{const r=g[3]*sc,L=g[2],pt=[[0,-.8,0,r*1.02],[0,L*.2,0,r],[0,L*.42,0,r*1.02],[0,L*.5,0,r],[0,L*.6,0,r*.97],[0,L*.85,0,r*.88],[0,L*.97,0,r*.62],[0,L*1.02,0,r*.2]];
        B.put(GEO.tube(pt,7,{up:[0,0,1],fix:1}),M4.mul(M,M4.trs(g[0],g[1],0)),c2,mt,(p,t,lp)=>{const y=lp[1]/L;return y<.05?[[fb+i*2,hb],[.6,.4]]:y<.44?[[fb+i*2],[1]]:y<.56?[[fb+i*2,fb+i*2+1],[.5,.5]]:[[fb+i*2+1],[1]];});});
      B.put(GEO.tube([[0,-.6,0,1.9*sc],[0,2,0,1.75*sc],[0,3.6,0,1.6*sc],[0,5.4,0,1.45*sc],[0,6.6,0,1*sc],[0,7,0,.3]],7,{up:[0,0,1],fix:1}),M4.mul(M,M4.trs(3.6,3,1.2)),c2,mt,(p,t,lp)=>lp[1]<.4?[[fb+8,hb],[.6,.4]]:[[fb+8],[1]]);
    }return this;}
  /* boots and shoes: shaft height, sole colour */
  boots(col,o){o=o||{};const z=(8.6*this.w+12.6),P=[],sz=o.sz||1;for(const[q,f,s]of[[1,13,12],[-1,16,15]]){P.push(cone(f,[-1.5,4.8,z*q],[8,3.2,z*q],3.5*sz,2.7*sz,{k:3}),ball(f,[11,3.1,z*q],[4.6*sz,2.5*sz,3.5*sz],{k:3}),ball(f,[-3.8,3.6,z*q],[3.4*sz,3.4*sz,3*sz],{k:3}),cone(f,[0,8,z*q],[0,12,(z-.7)*q],3.3*sz,3.4*sz,{k:3}));}
    const top=o.top||14,sh=this.shin.map(p=>p);
    this.layer([...P,...sh],col,{off:o.off===undefined?.9:o.off,h:1.15,g:o.g===undefined?.35:o.g,bw:[...P,...sh],mod(d,x,y,z){if(o.fold&&y>14)d-=Math.sin(y*.55+x*.3)*o.fold;if(o.cuff&&y>top-o.cuff)d-=.9;d=Math.max(d,1.15-y);return Math.max(d,y-top+(o.dip?Math.max(0,-x)*o.dip:0));}});
    if(o.sole)this.layer(P,o.sole,{off:(o.off===undefined?.9:o.off)+.5,h:1,g:.1,bw:P,mod:(d,x,y)=>Math.max(d,1-y,y-2.7)});return this;}
  /* a belt or sash round the waist */
  belt(col,y,h,o){o=o||{};const s=this;return this.layer([...this.pelvis,...this.belly],col,Object.assign({off:o.off===undefined?2.2:o.off,h:1.1,g:.15,bw:[...this.pelvis,...this.belly],mod:(d,x,yy,z)=>Math.max(d,Math.abs(yy-y-(o.slant?z*o.slant:0))-h/2)},o));}
  spike(p,d,len,r,col,o){o=o||{};p=vlerp(p,[-1,150+16.5*this.hz,0],.16);const n=o.n||7,pts=[],b=o.bend||[0,0,0],D=vnorm(d);let q=p.slice();for(let i=0;i<=n;i++){const t=i/n,rr=r*Math.pow(1-t,o.pw||.78)*(1+.35*Math.sin(Math.min(1,t*2.2)*PI))+.04;pts.push([q[0],q[1],q[2],rr,rr*(o.flat||.62)]);const dd=vnorm([D[0]+b[0]*t,D[1]+b[1]*t,D[2]+b[2]*t]);q=vadd(q,dd,len/n);}
    const c0=vc(col,o.e),c1=vc(o.tip||col,o.e2===undefined?o.e:o.e2);this.B.put(GEO.tube(pts,o.seg||6,{up:o.up||[p[0]*.3,1,p[2]+.01]}),null,(P,N,t)=>[_q(c0[0],c1[0],t),_q(c0[1],c1[1],t),_q(c0[2],c1[2],t),_q(c0[3],c1[3],t)],[1,o.g===undefined?.35:o.g,o.line||.8,0],4);return this;}
  /* rows of hair rooted on the skull: each [t, from, to, n, length, radius, lift 0 combed flat..1 standing, {jit, fwd, up, bend, drop}], az 0 front */
  crown(rows,col,o){o=o||{};const hz=this.hz,C=this.H(-1.2,168.2,0),A=[10.6*hz,10.3*hz,9.2*hz];
    for(const[t,a0,a1,n,len,r,lift,q0]of rows){const q=q0||{};for(let i=0;i<n;i++){const h=hash(i*3.71+t*17.3),h2=hash(i*5.13+t*9.1),az=n<2?a0:lerp(a0,a1,i/(n-1))+(h-.5)*(q.jit||.12),ca=Math.cos(az),sa=Math.sin(az),st=Math.sin(t),ct=Math.cos(t),N=[st*ca,ct,st*sa],T=[-ct*ca,st,-ct*sa],p=[C[0]+A[0]*N[0],C[1]+A[1]*N[1],C[2]+A[2]*N[2]];
      let d=vadd(vmul(T,1-lift),vmul(N,lift));d=[d[0]+(q.fwd||0),d[1]+(q.up||0),d[2]];const v=1+(h2-.5)*(q.vary===undefined?.12:q.vary),c=vc(col,o.e).map((x,k)=>k<3?Math.min(1,x*v):x);
      const rb=q.wild===undefined?o.wild||0:q.wild,b=q.bend||o.bend||[0,0,0],h3=hash(i*7.77+t*3.3);d=[d[0]+(h3-.5)*rb*.5,d[1],d[2]+(h2-.5)*rb*.7];this.spike(p,d,len*(1+(h-.5)*(.28+rb*.4))*hz,r*(1+(h2-.5)*.24)*hz,c,Object.assign({up:[N[0]+.001,N[1],N[2]]},o,{bend:[b[0]+(h2-.5)*rb,b[1],b[2]+(h3-.5)*rb*1.4]}));}}return this;}
  /* a lock of hair that lies on the skull and then falls: az 0 front, PI back, + near side; t0..t1 angle down from the crown; hang = free length */
  lock(az,t0,t1,hang,r,col,o){o=o||{};const hz=this.hz,C=this.H(-1.2,168.2,0),of=o.off===undefined?1.7:o.off,A=[10.4*hz+of,10.2*hz+of,9*hz+of],n=7,m=6,pts=[],ca=Math.cos(az),sa=Math.sin(az);let q=null,pr=null;
    for(let i=0;i<=n;i++){const t=lerp(t0,t1,i/n),p=[C[0]+A[0]*Math.sin(t)*ca,C[1]+A[1]*Math.cos(t),C[2]+A[2]*Math.sin(t)*sa];pts.push(p);pr=q||p;q=p;}let d=vnorm(vsub(pts[n],pts[n-1]));const out=o.out===undefined?.22:o.out,sw=o.sweep||0,dn=vnorm([ca*out-sa*sw,-1,sa*out+ca*sw]);
    for(let i=1;i<=m;i++){d=vnorm(vlerp(d,dn,.42));q=vadd(q,d,hang/m);pts.push(q);}
    const N=pts.length-1,T=pts.map((p,i)=>{const t=i/N,k=r*hz*Math.pow(Math.sin(Math.min(1,t*1.5+.16)*PI*.5),.8)*Math.pow(1-Math.pow(t,2.6),.9)+.05;return[p[0],p[1],p[2],k,k*(o.flat||.36)];});
    const v=1+(hash(az*7.7+t1*3.1+hang)-.5)*.16,c0=vc(col,o.e).map((x,i)=>i<3?x*v:x),c1=vc(o.tip||col,o.e2===undefined?o.e:o.e2);
    this.B.put(GEO.tube(T,7,{up:[Math.sin(t0)*ca+.001,Math.cos(t0),Math.sin(t0)*sa]}),null,(P,Nn,t)=>{const k=t*t;return[_q(c0[0],c1[0],k),_q(c0[1],c1[1],k),_q(c0[2],c1[2],k),_q(c0[3],c1[3],k)];},[1,o.g===undefined?.4:o.g,o.line||.8,0],4);return this;}
  shaft(b,x0,x1,r,c0,c1,per,o){const n=Math.ceil((x1-x0)/(per/2))*2,p=[];for(let i=0;i<=n;i++)p.push([lerp(x0,x1,i/n),0,0,r]);const a=vc(c0),b2=vc(c1);return this.solid(GEO.tube(p,8),null,(P)=>(Math.floor((P[0]-x0)/per+.01)&1)?a:b2,b,o||{g:.25});}
  /* the scalp under the hair: hair line height at the front, how far it covers the ears */
  cap(col,o){o=o||{};const hz=this.hz,line=o.line||169,off=o.off||1.5,s=this;return this.layer(this.head.slice(0,2),col,{off,h:.95,g:o.g===undefined?.3:o.g,bone:4,line:.8,mod(d,x,y,z){const f=x>-3?line+(o.fx===undefined?0:Math.max(0,x-o.fx)*(o.fk||3))+Math.max(0,3-x)*-.2-(o.widow?Math.max(0,2-Math.abs(z))*o.widow:0)+Math.max(0,Math.abs(z)-5)*(o.side===undefined?-1.3:o.side):(o.nape||154)+(x+3)*-.4*0+(x+10)*.6;const cutY=lerp(f,o.nape||154,E.ss(clamp((3.5-x)/7,0,1)));return Math.max(d,(cutY-y)*.8);}});}
}
/* ---------------- faces, painted flat on the front of the head ----------------
   coordinates: x -11..11 (their right is on our left), y 0..22 from the top; eyes sit at y 11, mouth at y 17.8 */
function faceKit(o){
  const lid=o.lid||'#15100f',skl=o.line||'#7a4a3c',iris=o.iris||'#6a4a2a',ir2=o.iris2||'#c89a5a',ew=o.ew||2.35,eh=o.eh||1.75,ex=o.ex||4.15,ey=o.ey||11.2,ang=o.ang===undefined?.12:o.ang;
  const eye=(g,s,m)=>{g.save();g.translate(ex*s,ey);g.scale(s,1);g.rotate(-ang);
    if(m==='shut'||m==='hurt'){g.strokeStyle=lid;g.lineWidth=.55;g.lineCap='round';g.beginPath();if(m==='hurt'){g.moveTo(-ew*.9,-.75);g.lineTo(ew*.75,.15);g.lineTo(-ew*.8,.95);}else{g.moveTo(-ew,.1);g.quadraticCurveTo(0,1.15,ew,-.15);}g.stroke();if(o.fem&&m==='shut'){g.lineWidth=.3;for(const t of[.55,.85]){g.beginPath();g.moveTo(ew*t,.4-t*.35);g.lineTo(ew*t+.6,.9-t*.3);g.stroke();}}g.restore();return;}
    const H=eh*(m==='shout'?1.12:1);
    // white of the eye
    g.beginPath();g.moveTo(-ew,.35);g.bezierCurveTo(-ew*.7,-H*1.05,ew*.45,-H*1.2,ew,-.35);g.bezierCurveTo(ew*.85,H*.55,-ew*.35,H*.95,-ew,.35);g.closePath();g.save();g.fillStyle=o.white||'#f2f0ee';g.fill();g.clip();
    // iris
    const ix=-.1,iy=-.12,r=H*(o.ir||.92);const gr=g.createRadialGradient(ix,iy+r*.35,r*.1,ix,iy,r);gr.addColorStop(0,ir2);gr.addColorStop(.65,iris);gr.addColorStop(1,o.ring||lid);g.fillStyle=gr;g.beginPath();g.ellipse(ix,iy,r*.86,r,0,0,TAU);g.fill();
    if(o.pupil!==0){g.fillStyle=o.pupil||'#0a0708';g.beginPath();o.slit?g.ellipse(ix,iy,r*.16,r*.72,0,0,TAU):g.ellipse(ix,iy,r*.36,r*.42,0,0,TAU);g.fill();}
    g.fillStyle='rgba(20,14,26,.34)';g.fillRect(-ew,-H*1.2,ew*2,H*.62);
    g.fillStyle='rgba(255,255,255,.95)';g.beginPath();g.ellipse(ix-.52,iy-.55,r*.24,r*.28,0,0,TAU);g.fill();g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.arc(ix+.5,iy+.55,r*.12,0,TAU);g.fill();g.restore();
    // lids: a heavy upper line that thickens outward, a light lower one
    g.fillStyle=lid;g.beginPath();g.moveTo(-ew-.12,.42);g.bezierCurveTo(-ew*.72,-H*1.12,ew*.45,-H*1.3,ew+.25,-.55);g.lineTo(ew+(o.fem?.85:.4),-.85-(o.fem?.35:0));g.bezierCurveTo(ew*.5,-H*1.62-(o.fem?.15:0),-ew*.75,-H*1.42,-ew-.12,.42);g.fill();
    if(o.fem){g.beginPath();g.moveTo(ew*.7,-H*.75);g.lineTo(ew+1.15,-1.7);g.lineTo(ew+.1,-.35);g.fill();}
    g.strokeStyle=lid;g.globalAlpha=.55;g.lineWidth=.22;g.beginPath();g.moveTo(-ew*.35,H*.72);g.quadraticCurveTo(ew*.5,H*.7,ew*.92,.05);g.stroke();g.globalAlpha=1;
    if(o.liner){g.strokeStyle=o.liner;g.lineWidth=.45;g.beginPath();g.moveTo(ew*.1,H*.95);g.quadraticCurveTo(ew*.8,H*.8,ew+.6,-.2);g.stroke();}
    g.restore();};
  const brow=(g,s,m)=>{const up=m==='hurt'?-.35:m==='shout'?.55:.05+(o.bang||0),yb=ey-(o.by||3.6)-(m==='shout'?-.35:0),bw=o.bw||2.9,t=o.bt||.72;g.save();g.translate(ex*s,yb);g.scale(s,1);g.fillStyle=o.brow||'#2a1c16';g.beginPath();g.moveTo(-bw*.92,up*1.35+.1);g.quadraticCurveTo(0,-t*1.1-up*.3,bw*1.08,-up*.9-.15);g.quadraticCurveTo(0,-t*.1-up*.2,-bw*.86,up*1.35+t);g.closePath();g.fill();g.restore();};
  const mouth=(g,m)=>{const y=o.my||18;g.lineCap='round';g.strokeStyle=o.mouth||'#6a2f2a';
    if(m==='shout'){g.fillStyle='#4a1012';g.beginPath();g.moveTo(-2.1,y-1);g.quadraticCurveTo(0,y-1.6,2.1,y-1);g.quadraticCurveTo(1.9,y+1.7,0,y+1.8);g.quadraticCurveTo(-1.9,y+1.7,-2.1,y-1);g.fill();g.fillStyle='#f4efe9';g.fillRect(-1.55,y-1.15,3.1,.55);g.fillStyle='#b8494a';g.beginPath();g.ellipse(0,y+1.1,1.1,.55,0,0,TAU);g.fill();g.lineWidth=.22;g.beginPath();g.moveTo(-2.1,y-1);g.quadraticCurveTo(0,y-1.6,2.1,y-1);g.stroke();}
    else if(m==='hurt'){g.fillStyle='#f4efe9';g.beginPath();g.ellipse(0,y,1.9,.75,0,0,TAU);g.fill();g.lineWidth=.26;g.stroke();g.beginPath();g.moveTo(-1.8,y);g.lineTo(1.8,y);g.stroke();}
    else{g.lineWidth=.3;g.beginPath();g.moveTo(-1.6,y+(o.smirk?.1:0));g.quadraticCurveTo(.2,y+(o.smile===undefined?.15:o.smile),1.7,y-(o.smirk||0));g.stroke();if(o.lip){g.fillStyle=o.lip;g.globalAlpha=.75;g.beginPath();g.ellipse(0,y+.05,1.15,.42,0,0,TAU);g.fill();g.globalAlpha=1;}g.globalAlpha=.35;g.lineWidth=.25;g.beginPath();g.moveTo(-.7,y+1.25);g.lineTo(.7,y+1.25);g.stroke();g.globalAlpha=1;}};
  return(g,m)=>{if(o.under)o.under(g,m);if(!o.noeyes){eye(g,1,m);eye(g,-1,m);}if(!o.nobrow){brow(g,1,m);brow(g,-1,m);}
    // the nose: only its shadow
    g.fillStyle=skl;g.globalAlpha=.55;g.beginPath();g.moveTo(.15,14.9);g.quadraticCurveTo(1.05,15.3,.9,15.75);g.quadraticCurveTo(.2,15.95,-.55,15.7);g.quadraticCurveTo(.1,15.5,.15,14.9);g.fill();g.globalAlpha=1;
    if(!o.nomouth)mouth(g,m);if(o.over)o.over(g,m);};}
/* burning eyes: two hard shapes of light */
const glowEyes=(col,o)=>{o=o||{};const w=o.w||2.5,h=o.h||1.15,ex=o.ex||4.1,ey=o.ey||11.2,a=o.ang===undefined?.22:o.ang;return(g,m)=>{for(const s of[1,-1]){g.save();g.translate(ex*s,ey);g.scale(s,1);g.rotate(-a);const k=m==='shut'?.12:m==='hurt'?.4:m==='shout'?1.35:1;g.fillStyle=col;g.beginPath();if(o.round)g.ellipse(0,0,w*.8,w*.8*k,0,0,TAU);else{g.moveTo(-w,.35*k);g.quadraticCurveTo(-w*.2,-h*k,w,-h*.75*k);g.quadraticCurveTo(w*.5,h*.9*k,-w,.35*k);}g.fill();g.fillStyle='#ffffff';g.globalAlpha=.85;g.beginPath();g.ellipse(w*.05,-.08,w*.42,h*.36*k,0,0,TAU);g.fill();g.restore();}};};
const DEF={};
function buildChar(ch){const s=DEF[ch.id](ch),r=s.finish();r.tex=paintTex(Object.assign({face:()=>{}},r.paint));return r;}
