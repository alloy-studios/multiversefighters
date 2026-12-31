
/* =======================================================================
   GEO — how things are made. Hard things (props, blades) come from lofts,
   boxes and extrusions; soft things (bodies, clothes) are sculpted as
   distance fields and skinned from the same shapes that made them.
   ======================================================================= */
/* ---------------- primitives: {P,N,I} ---------------- */
const GEO={
  box(w,h,d,bev){w/=2;h/=2;d/=2;bev=Math.min(bev||0,w*.9,h*.9,d*.9);const P=[],N=[],I=[];
    const face=(o,u,v,n)=>{const b=P.length/3;for(const[s,t]of[[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(o[0]+u[0]*s+v[0]*t,o[1]+u[1]*s+v[1]*t,o[2]+u[2]*s+v[2]*t);N.push(n[0],n[1],n[2]);}I.push(b,b+1,b+2,b,b+2,b+3);};
    const W=w-bev,H=h-bev,D=d-bev;face([w,0,0],[0,0,-D],[0,H,0],[1,0,0]);face([-w,0,0],[0,0,D],[0,H,0],[-1,0,0]);face([0,h,0],[W,0,0],[0,0,-D],[0,1,0]);face([0,-h,0],[W,0,0],[0,0,D],[0,-1,0]);face([0,0,d],[W,0,0],[0,H,0],[0,0,1]);face([0,0,-d],[-W,0,0],[0,H,0],[0,0,-1]);
    if(bev>0){const q=(a,b,c,e,n)=>{const i=P.length/3;for(const p of[a,b,c,e]){P.push(...p);N.push(...n);}I.push(i,i+1,i+2,i,i+2,i+3);},k=.7071;
      for(const sx of[1,-1])for(const sy of[1,-1]){const f=sx*sy>0;const a=[sx*w,sy*H,D],b=[sx*w,sy*H,-D],c=[sx*W,sy*h,-D],e=[sx*W,sy*h,D];f?q(a,b,c,e,[sx*k,sy*k,0]):q(e,c,b,a,[sx*k,sy*k,0]);}
      for(const sx of[1,-1])for(const sz of[1,-1]){const f=sx*sz<0;const a=[sx*w,H,sz*D],b=[sx*w,-H,sz*D],c=[sx*W,-H,sz*d],e=[sx*W,H,sz*d];f?q(a,e,c,b,[sx*k,0,sz*k]):q(b,c,e,a,[sx*k,0,sz*k]);}
      for(const sy of[1,-1])for(const sz of[1,-1]){const f=sy*sz>0;const a=[W,sy*h,sz*D],b=[-W,sy*h,sz*D],c=[-W,sy*H,sz*d],e=[W,sy*H,sz*d];f?q(a,b,c,e,[0,sy*k,sz*k]):q(e,c,b,a,[0,sy*k,sz*k]);}}
    return{P,N,I};},
  /* a tube along a path. pts: [[x,y,z,r,r2?],...]; r2 squashes across; seg around; caps closed */
  tube(pts,seg,o){o=o||{};seg=seg||8;const P=[],N=[],I=[],T=[],n=pts.length;let up=o.up||[0,0,1];
    for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],t=vnorm(vsub(b,a));let s=vcross(up,t);if(vlen(s)<.05)s=vcross([1,0,.01],t);s=vnorm(s);const u=vcross(t,s);if(!o.fix)up=u;
      const r=pts[i][3],r2=pts[i][4]===undefined?r:pts[i][4],rn=pts[Math.min(n-1,i+1)],rp=pts[Math.max(0,i-1)],dl=vlen(vsub(rn,rp))||1,sl=-(rn[3]-rp[3])/dl;
      for(let k=0;k<=seg;k++){const an=k/seg*TAU+(o.tw||0),c=Math.cos(an),q=Math.sin(an);P.push(pts[i][0]+s[0]*c*r+u[0]*q*r2,pts[i][1]+s[1]*c*r+u[1]*q*r2,pts[i][2]+s[2]*c*r+u[2]*q*r2);
        const nx=c*(r2||.001),ny=q*(r||.001),l=Math.hypot(nx,ny)||1;N.push(s[0]*nx/l+u[0]*ny/l+t[0]*sl,s[1]*nx/l+u[1]*ny/l+t[1]*sl,s[2]*nx/l+u[2]*ny/l+t[2]*sl);T.push(i/(n-1));}}
    const w=seg+1;for(let i=0;i<n-1;i++)for(let k=0;k<seg;k++){const a=i*w+k,b=a+1,c=a+w,d=c+1;I.push(a,b,c,b,d,c);}
    if(o.cap!==0){for(const e of[0,n-1]){const t=vnorm(vsub(pts[e?n-1:1],pts[e?n-2:0])),nn=e?t:vmul(t,-1),c0=P.length/3;P.push(pts[e][0],pts[e][1],pts[e][2]);N.push(...nn);T.push(e?1:0);
        for(let k=0;k<=seg;k++){const j=e*w+k;P.push(P[j*3],P[j*3+1],P[j*3+2]);N.push(...nn);T.push(e?1:0);}for(let k=0;k<seg;k++)e?I.push(c0,c0+1+k,c0+2+k):I.push(c0,c0+2+k,c0+1+k);}}
    return{P,N,I,T};},
  /* a profile spun around y: prof [[r,y],...] bottom to top */
  lathe(prof,seg,flat){seg=seg||12;const P=[],N=[],I=[],n=prof.length;
    if(flat){for(let i=0;i<n-1;i++){const a=prof[i],b=prof[i+1],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,s=P.length/3;for(let k=0;k<=seg;k++){const an=k/seg*TAU,c=Math.cos(an),q=Math.sin(an);for(const p of[a,b]){P.push(c*p[0],p[1],q*p[0]);N.push(c*dy/l,-dx/l,q*dy/l);}}for(let k=0;k<seg;k++){const j=s+k*2;I.push(j,j+1,j+2,j+1,j+3,j+2);}}return{P,N,I};}
    for(let i=0;i<n;i++){const a=prof[Math.max(0,i-1)],b=prof[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;for(let k=0;k<=seg;k++){const an=k/seg*TAU,c=Math.cos(an),q=Math.sin(an);P.push(c*prof[i][0],prof[i][1],q*prof[i][0]);N.push(c*dy/l,-dx/l,q*dy/l);}}
    const w=seg+1;for(let i=0;i<n-1;i++)for(let k=0;k<seg;k++){const a=i*w+k;I.push(a,a+w,a+1,a+1,a+w,a+w+1);}return{P,N,I};},
  sphere(r,seg,ry,rz){seg=seg||14;const pr=[];for(let i=0;i<=seg;i++){const a=-PI/2+i/seg*PI;pr.push([Math.cos(a)*r,Math.sin(a)*r]);}const g=GEO.lathe(pr,seg*1.5|0);if(ry||rz)for(let i=0;i<g.P.length;i+=3){g.P[i+1]*=(ry||r)/r;g.P[i+2]*=(rz||r)/r;g.N[i+1]/=(ry||r)/r;g.N[i+2]/=(rz||r)/r;}return g;},
  /* a flat outline [[x,y],...] (counter clockwise) given thickness along z; bevel thins the rim into an edge */
  extrude(pts,th,edge){const P=[],N=[],I=[],n=pts.length,h=th/2;let cx=0,cy=0;for(const p of pts){cx+=p[0]/n;cy+=p[1]/n;}const tri=earcut2(pts);
    for(const s of[1,-1]){const b=P.length/3;for(const p of pts){P.push(p[0],p[1],s*h*(edge===undefined?1:edge));N.push((p[0]-cx)*.0,(p[1]-cy)*.0,s);}for(let i=0;i<tri.length;i+=3)s>0?I.push(b+tri[i],b+tri[i+1],b+tri[i+2]):I.push(b+tri[i],b+tri[i+2],b+tri[i+1]);}
    for(let i=0;i<n;i++){const a=pts[i],c=pts[(i+1)%n],dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy)||1,b=P.length/3,e=h*(edge===undefined?1:edge);for(const[p,z]of[[a,e],[c,e],[c,-e],[a,-e]]){P.push(p[0],p[1],z);N.push(dy/l,-dx/l,0);}I.push(b,b+2,b+1,b,b+3,b+2);}
    return{P,N,I};},
  /* a blade: centre line pts [[x,y,halfwidth,thickness],...] in the xy plane, diamond section with a sharp edge */
  blade(pts,o){o=o||{};const P=[],N=[],I=[],n=pts.length,sec=o.single?[[1,0],[.25,1],[-1,.8],[-1,-.8],[.25,-1]]:[[1,0],[0,1],[-1,0],[0,-1]],m=sec.length;
    for(let k=0;k<m;k++){const a=sec[k],b=sec[(k+1)%m],s=P.length/3;for(let i=0;i<n;i++){const p=pts[Math.max(0,i-1)],q=pts[Math.min(n-1,i+1)],tl=Math.hypot(q[0]-p[0],q[1]-p[1])||1,tx=(q[0]-p[0])/tl,ty=(q[1]-p[1])/tl,sx=-ty,sy=tx,w=pts[i][2],h=pts[i][3];
        for(const e of[a,b])P.push(pts[i][0]+sx*w*e[0],pts[i][1]+sy*w*e[0],h*e[1]);const ex=(b[0]-a[0])*w,ey=(b[1]-a[1])*h,l=Math.hypot(ex,ey)||1,ux=ey/l,uz=-ex/l;for(let j=0;j<2;j++)N.push(sx*ux,sy*ux,uz);}
      for(let i=0;i<n-1;i++){const j=s+i*2;I.push(j,j+1,j+2,j+1,j+3,j+2);}}
    return{P,N,I};},
  rock(r,seed,rough,sy){const g=GEO.sphere(r,9);for(let i=0;i<g.P.length;i+=3){const x=g.P[i],y=g.P[i+1],z=g.P[i+2],l=Math.hypot(x,y,z)||1,q=_n3(x/r*1.3+seed,y/r*1.3,z/r*1.3+seed*2),k=1+(q-.5)*(rough||.8);const t=Math.round(k*7)/7;g.P[i]=x*t;g.P[i+1]=y*t*(sy||.7);g.P[i+2]=z*t;}return GEO.flat(g);},
  /* flat facets: hard-edged low poly */
  flat(g){const P=[],N=[],I=[];for(let i=0;i<g.I.length;i+=3){const q=[0,1,2].map(k=>{const j=g.I[i+k]*3;return[g.P[j],g.P[j+1],g.P[j+2]];}),n=vnorm(vcross(vsub(q[1],q[0]),vsub(q[2],q[0])));if(!isFinite(n[0])||vlen(vcross(vsub(q[1],q[0]),vsub(q[2],q[0])))<1e-5)continue;const b=P.length/3;for(const p of q){P.push(...p);N.push(...n);}I.push(b,b+1,b+2);}return{P,N,I};},
  quad(w,h){return{P:[-w/2,-h/2,0,w/2,-h/2,0,w/2,h/2,0,-w/2,h/2,0],N:[0,0,1,0,0,1,0,0,1,0,0,1],I:[0,1,2,0,2,3]};},
};
function _n3(x,y,z){const f=(a,b,c)=>hash(a*1.7+b*57.3+c*113.1),i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=x-i,v=y-j,w=z-k,s=t=>t*t*(3-2*t),U=s(u),VV=s(v),WW=s(w);
  return lerp(lerp(lerp(f(i,j,k),f(i+1,j,k),U),lerp(f(i,j+1,k),f(i+1,j+1,k),U),VV),lerp(lerp(f(i,j,k+1),f(i+1,j,k+1),U),lerp(f(i,j+1,k+1),f(i+1,j+1,k+1),U),VV),WW);}
/* ear clipping, enough for simple outlines */
function earcut2(p){const n=p.length,ix=[...Array(n).keys()],out=[];let ar=0;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];ar+=a[0]*b[1]-b[0]*a[1];}if(ar<0)ix.reverse();
  const cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);let g=0;
  while(ix.length>3&&g++<4000){let ok=false;for(let i=0;i<ix.length;i++){const a=ix[(i+ix.length-1)%ix.length],b=ix[i],c=ix[(i+1)%ix.length];if(cr(p[a],p[b],p[c])<=1e-9)continue;
      let inside=false;for(const j of ix){if(j===a||j===b||j===c)continue;if(cr(p[a],p[b],p[j])>=0&&cr(p[b],p[c],p[j])>=0&&cr(p[c],p[a],p[j])>=0){inside=true;break;}}
      if(inside)continue;out.push(a,b,c);ix.splice(i,1);ok=true;break;}if(!ok)break;}
  if(ix.length===3)out.push(ix[0],ix[1],ix[2]);return out;}
/* put a primitive into a mesh: matrix, colour [r,g,b,emission], material [ao,gloss,outline,sway], bone (index or fn(p,t) -> [idx,wgt]) */
MeshB.prototype.put=function(g,m,c,mt,bone){const b=this.n;mt=mt||[1,0,1,0];const flip=m&&(m[0]*(m[5]*m[10]-m[6]*m[9])-m[4]*(m[1]*m[10]-m[2]*m[9])+m[8]*(m[1]*m[6]-m[2]*m[5]))<0;
  let im=null;if(m){const q=M4.inv(m);im=n=>[q[0]*n[0]+q[1]*n[1]+q[2]*n[2],q[4]*n[0]+q[5]*n[1]+q[6]*n[2],q[8]*n[0]+q[9]*n[1]+q[10]*n[2]];}
  for(let i=0,k=0;i<g.P.length;i+=3,k++){let p=[g.P[i],g.P[i+1],g.P[i+2]],n=[g.N[i],g.N[i+1],g.N[i+2]];const lp=p;if(m){p=M4.pt(m,p);n=im(n);}const cc=typeof c==='function'?c(p,n,g.T?g.T[k]:0,lp):c,mm=typeof mt==='function'?mt(p,n,g.T?g.T[k]:0,lp):mt;
    let j=null,w=null;if(bone!==undefined){if(typeof bone==='function'){[j,w]=bone(p,g.T?g.T[k]:0,lp);}else{j=[bone];w=[1];}}this.v(p,n,cc,mm,j,w);}
  for(let i=0;i<g.I.length;i+=3)flip?this.t(b+g.I[i],b+g.I[i+2],b+g.I[i+1]):this.t(b+g.I[i],b+g.I[i+1],b+g.I[i+2]);return this;};
const _cc=new Map();
/* hex colour (as painted, not linear) + emission, for vertex colours */
function vc(c,e){if(Array.isArray(c))return c;const k=c+'|'+(e||0);let v=_cc.get(k);if(!v){const h=hx(c);v=[h[0]/255,h[1]/255,h[2]/255,e||0];_cc.set(k,v);}return v;}

/* ---------------- distance fields ----------------
   a shape is a list of parts: rounded cones and ellipsoids, each tied to a bone. Parts melt into each other
   by k; the skin weights come from how close each part is, so a joint bends where its two parts meet. */
const cone=(b,a,c,ra,rb,o)=>Object.assign({t:0,b,a,c,ra,rb,k:5,d:[c[0]-a[0],c[1]-a[1],c[2]-a[2]]},o),ball=(b,c,r,o)=>Object.assign({t:1,b,a:c,r:Array.isArray(r)?r:[r,r,r],k:5},o);
function partD(q,x,y,z){
  if(q.t===0){const a=q.a,d=q.d,px=x-a[0],py=y-a[1],pz=z-a[2],l2=q.l2||(q.l2=d[0]*d[0]+d[1]*d[1]+d[2]*d[2]||1e-6);let t=(px*d[0]+py*d[1]+pz*d[2])/l2;t=t<0?0:t>1?1:t;const ex=px-d[0]*t,ey=py-d[1]*t,ez=pz-d[2]*t;
    let r=q.ra+(q.rb-q.ra)*t;if(q.bu)r+=q.bu*Math.sin(Math.min(1,t/q.bt)*PI)*(t<q.bt?1:0);
    if(q.sz){const s=q.sz;return(Math.sqrt(ex*ex+ey*ey+ez*ez/(s*s))-r)*Math.min(1,s);}return Math.sqrt(ex*ex+ey*ey+ez*ez)-r;}
  let px=x-q.a[0],py=y-q.a[1],pz=z-q.a[2];if(q.rz){const c=q.cz||(q.cz=Math.cos(q.rz)),s=q.zs||(q.zs=Math.sin(q.rz)),ux=px*c+py*s;py=-px*s+py*c;px=ux;}if(q.rx){const c=Math.cos(q.rx),s=Math.sin(q.rx),uy=py*c+pz*s;pz=-py*s+pz*c;py=uy;}
  const r=q.r,ax=px/r[0],ay=py/r[1],az=pz/r[2],k0=Math.sqrt(ax*ax+ay*ay+az*az);if(k0<1e-4)return-Math.min(r[0],r[1],r[2]);const bx=ax/r[0],by=ay/r[1],bz=az/r[2],k1=Math.sqrt(bx*bx+by*by+bz*bz);return k0*(k0-1)/k1;}
function smin(a,b,k){const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25;}
/* the field of a part list: s:-1 parts are carved out */
function field(parts,off,mod){const add=parts.filter(p=>!p.cut),sub=parts.filter(p=>p.cut);return(x,y,z)=>{let d=1e3;for(const q of add){const e=partD(q,x,y,z);d=d>900?e:smin(d,e,q.k);}for(const q of sub){const e=-partD(q,x,y,z);d=-smin(-d,-e,q.k);}d-=off||0;return mod?mod(d,x,y,z):d;};}
/* surface nets over a box, skipping blocks that are clearly inside or outside */
function sculpt(f,lo,hi,h,B){
  const nx=Math.ceil((hi[0]-lo[0])/h)+2,ny=Math.ceil((hi[1]-lo[1])/h)+2,nz=Math.ceil((hi[2]-lo[2])/h)+2,val=new Float32Array(nx*ny*nz).fill(9),BK=6,hd=BK*h*.9+3;
  for(let bz=0;bz<nz;bz+=BK)for(let by=0;by<ny;by+=BK)for(let bx=0;bx<nx;bx+=BK){const d=f(lo[0]+(bx+BK/2)*h,lo[1]+(by+BK/2)*h,lo[2]+(bz+BK/2)*h),far=Math.abs(d)>hd+4;
      for(let k=bz;k<Math.min(nz,bz+BK);k++)for(let j=by;j<Math.min(ny,by+BK);j++)for(let i=bx,o=k*nx*ny+j*nx+bx;i<Math.min(nx,bx+BK);i++,o++)val[o]=far?d:f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h);}
  const id=new Int32Array(nx*ny*nz).fill(-1),P=[],N=[],I=[],off=[0,1,nx,nx+1,nx*ny,nx*ny+1,nx*ny+nx,nx*ny+nx+1],ED=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const o=k*nx*ny+j*nx+i;let m=0;for(let c=0;c<8;c++)if(val[o+off[c]]<0)m|=1<<c;if(m===0||m===255)continue;
      let sx=0,sy=0,sz=0,n=0;for(const[a,b]of ED){const A=(m>>a)&1,Bb=(m>>b)&1;if(A===Bb)continue;const va=val[o+off[a]],vb=val[o+off[b]],t=va/(va-vb);sx+=(a&1)+((b&1)-(a&1))*t;sy+=((a>>1)&1)+(((b>>1)&1)-((a>>1)&1))*t;sz+=(a>>2)+((b>>2)-(a>>2))*t;n++;}
      let x=lo[0]+(i+sx/n)*h,y=lo[1]+(j+sy/n)*h,z=lo[2]+(k+sz/n)*h;const e=.35;let g=[f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)];const l=Math.hypot(g[0],g[1],g[2])||1;g=[g[0]/l,g[1]/l,g[2]/l];
      const d=clamp(f(x,y,z),-h*.6,h*.6);x-=g[0]*d;y-=g[1]*d;z-=g[2]*d;   // pull the vertex onto the true surface
      id[o]=P.length/3;P.push(x,y,z);N.push(g[0],g[1],g[2]);}
  const q=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c);};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const o=k*nx*ny+j*nx+i,s=val[o]<0;
      if(s!==(val[o+1]<0))q(id[o-nx-nx*ny],id[o-nx*ny],id[o],id[o-nx],s);
      if(s!==(val[o+nx]<0))q(id[o-1-nx*ny],id[o-1],id[o],id[o-nx*ny],s);
      if(s!==(val[o+nx*ny]<0))q(id[o-1-nx],id[o-nx],id[o],id[o-1],s);}
  return{P,N,I};}
/* where a part list lives */
function bounds(parts,pad){const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const q of parts){if(q.cut)continue;const e=q.t===0?[[q.a,Math.max(q.ra,q.ra+(q.bu||0))],[q.c,Math.max(q.rb,(q.bu||0)+q.rb)]]:[[q.a,Math.max(...q.r)]];for(const[p,r]of e)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p[i]-r*(q.sz>1&&i===2?q.sz:1)-pad);hi[i]=Math.max(hi[i],p[i]+r*(q.sz>1&&i===2?q.sz:1)+pad);}}return[lo,hi];}
/* bone weights at a point: the nearest parts share it */
function weigh(parts,x,y,z,soft){const acc={};let mn=1e9;const ds=parts.map(q=>{const d=partD(q,x,y,z);if(d<mn)mn=d;return d;});
  parts.forEach((q,i)=>{const w=Math.exp(-(ds[i]-mn)/(soft||3.4));if(w>.02)acc[q.b]=(acc[q.b]||0)+w;});
  const l=Object.entries(acc).map(([b,w])=>[+b,w]).sort((a,b)=>b[1]-a[1]).slice(0,4),s=l.reduce((a,e)=>a+e[1],0);return[l.map(e=>e[0]),l.map(e=>e[1]/s)];}
