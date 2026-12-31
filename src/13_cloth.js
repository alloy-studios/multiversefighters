
/* =======================================================================
   CLOTH — strands (hair tails, scarves, tassels) and sheets (coats, capes,
   skirts). Both are points held by lengths, pulled by gravity and wind,
   kept off the body, and hung from bones.
   strand {b,p,dir,n,len,r:[r0,r1],flat,col,e,col2,stiff,grav,wind,knots (a braid),lit (a glowing end)}
   sheet  {ring:[[bone,[x,y,z],[dx,dy,dz]],...], n, len|fn(i), col, lining, trim, stiff, grav, close, shape(i,j)}
   A sheet is woven, not poured: it travels with the hips it hangs from
   (carry), does not fold sharply (bend), keeps close to the shape it was
   cut in (stiff), and no part of it may ever swing further than `lim`
   radians from that shape. So a skirt cannot turn over, in any pose.
   ======================================================================= */
function clothInit(R,defs){const C={defs,it:[],mesh:null,first:1};let nv=0,ni=0;
  for(const d of defs){const cols=d.ring?d.ring.length:1,n=d.n,q={d,cols,n,x:new Float32Array(cols*(n+1)*3),q:new Float32Array(cols*(n+1)*3),a:new Float32Array(cols*3),L:[]};
    for(let i=0;i<cols;i++)q.L.push((typeof d.len==='function'?d.len(i,cols):d.len)/n);C.it.push(q);
    if(d.ring){nv+=cols*(n+1)*2+(d.close?0:0);ni+=(cols-(d.close?0:1))*n*12+(d.close?0:n*12)+cols*6;nv+=d.close?(n+1)*2:0;}else{const sd=d.flat?4:7;nv+=(n+1)*sd+2;ni+=n*(sd)*6+24;}}
  C.mesh=dynMesh(nv+8,ni+24);R.cloth=C;}
function clothFree(R){const C=R.cloth;if(C&&C.mesh){gl.deleteBuffer(C.mesh.vb);gl.deleteBuffer(C.mesh.ib);gl.deleteVertexArray(C.mesh.vao);}R.cloth=null;}
const _windT=()=>VT.t;
function clothStep(R,dt){
  const C=R.cloth;if(!C||!R.ok)return;const S=R.S,fc=R.face;
  // capsules the cloth stays out of: legs, hips, chest
  if(!R.col){R.col=[];}const J=restJ(R.w),P=(b,p)=>bonePt(R,b,p),col=R.col;col.length=0;const g=R.ch.w>1.2?1.15:1;
  const cap=(a,b,r)=>col.push([a[0],a[1],a[2],b[0]-a[0],b[1]-a[1],b[2]-a[2],r*S*g]);
  cap(P(11,J.hjF),P(12,J.knF),8.6);cap(P(12,J.knF),P(13,J.anF),5.6);cap(P(14,J.hjB),P(15,J.knB),8.6);cap(P(15,J.knB),P(16,J.anB),5.6);cap(P(0,[0,95,0]),P(1,[0,112,0]),10.5);cap(P(2,[0,124,0]),P(2,[0,140,0]),11.5);
  const steps=C.first?46:Math.min(3,Math.max(1,Math.ceil(dt/.0125))),h=C.first?.016:Math.min(dt,.04)/steps;if(!C.first&&dt<=0)return;
  const w=LIGHT.wind,tt=_windT(),wx=(Math.sin(tt*1.3)+Math.sin(tt*2.9+1.3)*.5)*26*w+R.windx||0;
  for(const q of C.it){const d=q.d,cols=q.cols,n=q.n,X_=q.x,Q=q.q,st=n+1;
    const anc=[];for(let i=0;i<cols;i++){const r=d.ring?d.ring[i]:[d.b,d.p,d.dir];const p=P(r[0],r[1]),v=vnorm(boneDir(R,r[0],r[2]||[0,-1,0]));anc.push([p,v]);}
    let sh=0;if(!C.first){const dx=anc[0][0][0]-q.a[0],dy=anc[0][0][1]-q.a[1],dz=anc[0][0][2]-q.a[2];if(Math.hypot(dx,dy,dz)>70*S){for(let k=0;k<X_.length;k+=3){X_[k]+=dx;X_[k+1]+=dy;X_[k+2]+=dz;Q[k]+=dx;Q[k+1]+=dy;Q[k+2]+=dz;}}}
    if(C.first)for(let i=0;i<cols;i++)for(let j=0;j<=n;j++){const o=(i*st+j)*3,L=q.L[i]*S*j;for(let c=0;c<3;c++)X_[o+c]=Q[o+c]=anc[i][0][c]+anc[i][1][c]*L*.5+(c===1?-L*.5:0);}
    const gr=-(d.grav===undefined?900:d.grav),sheet=!!d.ring,dm=d.drag===undefined?(sheet?.9:.965):d.drag,stf=d.stiff||0,wd=(d.wind===undefined?1:d.wind)*(sheet?.45:1),car=sheet?(d.carry===undefined?(d.close?.82:.6):d.carry):0,lim=sheet?(d.lim||(d.close?.8:1.05)):0,cL=Math.cos(lim),sL=Math.sin(lim),fi=sheet?.22:.7,fj=sheet?.3:.9,fa=sheet?5:14,rmin=sheet?.82:.55,cq=sheet?.96:.6;
    for(let s=0;s<steps;s++){const u=(s+1)/steps;
      for(let i=0;i<cols;i++){const A=anc[i],Ls=q.L[i]*S,o0=i*st*3;
        for(let c=0;c<3;c++){const t=C.first?A[0][c]:_q(q.a[i*3+c],A[0][c],u);const g=(t-X_[o0+c])*car;Q[o0+c]=X_[o0+c];X_[o0+c]=t;if(car&&!C.first)for(let j=1;j<=n;j++){X_[o0+j*3+c]+=g;Q[o0+j*3+c]+=g;}}
        for(let j=1;j<=n;j++){const o=o0+j*3,k=j/n;const vx=(X_[o]-Q[o])*dm,vy=(X_[o+1]-Q[o+1])*dm,vz=(X_[o+2]-Q[o+2])*dm;Q[o]=X_[o];Q[o+1]=X_[o+1];Q[o+2]=X_[o+2];
          const fl=Math.sin(tt*3.1+i*fi+j*fj)*fa*w*wd*k;X_[o]+=vx+(wx*wd*(.5+k)+fl)*h*h*9;X_[o+1]+=vy+gr*h*h;X_[o+2]+=vz+(Math.sin(tt*2.3+i*(sheet?.22:1)+j*.5)*(sheet?4:12)*w*wd)*h*h*6;
          // spring back toward the shape it was cut in
          const sk=stf*(1-k*.75)*Math.min(1,h*60);if(sk>0){let dir=A[1];if(d.curl){const a=d.curl*k,ca=Math.cos(a),sa=Math.sin(a);dir=vnorm([dir[0]*ca-dir[1]*sa*fc,dir[1]*ca+dir[0]*sa*fc,dir[2]]);}
            const p=o-3;X_[o]+=(X_[p]+dir[0]*Ls-X_[o])*sk;X_[o+1]+=(X_[p+1]+dir[1]*Ls-X_[o+1])*sk;X_[o+2]+=(X_[p+2]+dir[2]*Ls-X_[o+2])*sk;}}}
      for(let it=0;it<(sheet?5:3);it++){
        for(let i=0;i<cols;i++){const Ls=q.L[i]*S;for(let j=1;j<=n;j++){const o=(i*st+j)*3,p=o-3;let dx=X_[o]-X_[p],dy=X_[o+1]-X_[p+1],dz=X_[o+2]-X_[p+2],l=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-4,e=(l-Ls)/l;if(j===1){X_[o]-=dx*e;X_[o+1]-=dy*e;X_[o+2]-=dz*e;}else{e*=.5;X_[o]-=dx*e;X_[o+1]-=dy*e;X_[o+2]-=dz*e;X_[p]+=dx*e;X_[p+1]+=dy*e;X_[p+2]+=dz*e;}}}
        if(sheet)for(let i=0;i<cols;i++){const Ls=q.L[i]*S,v=anc[i][1],o0=i*st*3;
          for(let j=1;j<=n;j++){const o=o0+j*3,p=o-3;let dx=X_[o]-X_[p],dy=X_[o+1]-X_[p+1],dz=X_[o+2]-X_[p+2],l=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-4,c=(dx*v[0]+dy*v[1]+dz*v[2])/l;
            if(c<cL){let ax=dx/l-v[0]*c,ay=dy/l-v[1]*c,az=dz/l-v[2]*c,al=Math.sqrt(ax*ax+ay*ay+az*az);if(al<1e-3){ax=v[1];ay=-v[0];az=0;al=Math.hypot(ax,ay)||1;}al=sL/al;
              const nx=X_[p]+(v[0]*cL+ax*al)*Ls,ny=X_[p+1]+(v[1]*cL+ay*al)*Ls,nz=X_[p+2]+(v[2]*cL+az*al)*Ls;Q[o]+=(nx-X_[o])*.9;Q[o+1]+=(ny-X_[o+1])*.9;Q[o+2]+=(nz-X_[o+2])*.9;X_[o]=nx;X_[o+1]=ny;X_[o+2]=nz;}
            if(j>1){const r=o-6,mn=Ls*1.86;dx=X_[o]-X_[r];dy=X_[o+1]-X_[r+1];dz=X_[o+2]-X_[r+2];l=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-4;if(l<mn){const e=(mn-l)/l*.5;X_[o]+=dx*e;X_[o+1]+=dy*e;X_[o+2]+=dz*e;if(j>2){X_[r]-=dx*e*.5;X_[r+1]-=dy*e*.5;X_[r+2]-=dz*e*.5;}}}}}
        if(d.ring)for(let i=0;i<(d.close?cols:cols-1);i++){const i2=(i+1)%cols;for(let j=1;j<=n;j++){const a=(i*st+j)*3,b=(i2*st+j)*3,t0=i*st*3,t1=i2*st*3,k=j/n,rl=Math.hypot(X_[t0]-X_[t1],X_[t0+1]-X_[t1+1],X_[t0+2]-X_[t1+2])*(1+k*(d.flare||.5));
              const dx=X_[b]-X_[a],dy=X_[b+1]-X_[a+1],dz=X_[b+2]-X_[a+2],l=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-4;if(l>rl||l<rl*rmin){const e=(l-(l>rl?rl:rl*rmin))/l*.5;X_[a]+=dx*e;X_[a+1]+=dy*e;X_[a+2]+=dz*e;X_[b]-=dx*e;X_[b+1]-=dy*e;X_[b+2]-=dz*e;}}}
        if(d.hit!==0)for(let i=0;i<cols;i++)for(let j=1;j<=n;j++){const o=(i*st+j)*3;for(const c of col){const px=X_[o]-c[0],py=X_[o+1]-c[1],pz=X_[o+2]-c[2],l2=c[3]*c[3]+c[4]*c[4]+c[5]*c[5]||1;let t=(px*c[3]+py*c[4]+pz*c[5])/l2;t=t<0?0:t>1?1:t;const ex=px-c[3]*t,ey=py-c[4]*t,ez=pz-c[5]*t,l=Math.sqrt(ex*ex+ey*ey+ez*ez)||1e-4,rr=c[6]+1+(d.hr||0)*S;if(l<rr){const e=(rr-l)/l;X_[o]+=ex*e;X_[o+1]+=ey*e;X_[o+2]+=ez*e;Q[o]+=ex*e*cq;Q[o+2]+=ez*e*cq;if(sheet)Q[o+1]+=ey*e*cq;}}
            if(X_[o+1]<1.2){X_[o+1]=1.2;Q[o]+=(X_[o]-Q[o])*.4;Q[o+2]+=(X_[o+2]-Q[o+2])*.4;}}
      }}
    for(let i=0;i<cols;i++)for(let c=0;c<3;c++)q.a[i*3+c]=anc[i][0][c];}
  C.first=0;clothMesh(R);
}
const _e1=[0,0,0];
function clothMesh(R){const C=R.cloth,M=C.mesh,S=R.S;M.reset();
  for(const q of C.it){const d=q.d,n=q.n,cols=q.cols,X_=q.x,st=n+1,at=(i,j)=>{const o=(i*st+j)*3;return[X_[o],X_[o+1],X_[o+2]];},c0=vc(d.col,d.e),c1=d.col2?vc(d.col2,d.e2===undefined?d.e:d.e2):c0,mt=d.mat||[1,.1,1,0];
    const cm=k=>[_q(c0[0],c1[0],k),_q(c0[1],c1[1],k),_q(c0[2],c1[2],k),_q(c0[3],c1[3],k)];
    if(!d.ring){ // a tail: round for hair, flat for cloth
      const sd=d.flat?4:7,b0=M.nv;let u=boneDir(R,d.b,d.side||[0,0,1]);
      for(let j=0;j<=n;j++){const p=at(0,j),a=at(0,Math.max(0,j-1)),b=at(0,Math.min(n,j+1)),t=vnorm(vsub(b,a));u=vsub(u,vmul(t,vdot(u,t)));if(vlen(u)<1e-3)u=[0,0,1];u=vnorm(u);const v=vcross(t,u),k=j/n,bul=d.bulge?Math.sin(Math.min(1,k*1.6+.12)*PI)*d.bulge:0,r=(_q(d.r[0],d.r[1],d.pw?Math.pow(k,d.pw):k)+bul)*(d.knots?.8+.34*Math.abs(Math.sin(k*d.knots*PI)):1)*S,cc=d.lit&&k>.86?vc(d.lit,.9):cm(k);
        if(d.flat){const th=.7*S;for(const[s,e]of[[1,1],[-1,1],[-1,-1],[1,-1]])M.v(p[0]+u[0]*r*s+v[0]*th*e,p[1]+u[1]*r*s+v[1]*th*e,p[2]+u[2]*r*s+v[2]*th*e,v[0]*e*.96+u[0]*s*.25,v[1]*e*.96+u[1]*s*.25,v[2]*e*.96+u[2]*s*.25,cc,mt);}
        else for(let s=0;s<sd;s++){const an=s/sd*TAU,c=Math.cos(an),z=Math.sin(an)*(d.sq||1),nx=u[0]*c+v[0]*z,ny=u[1]*c+v[1]*z,nz=u[2]*c+v[2]*z;M.v(p[0]+nx*r,p[1]+ny*r,p[2]+nz*r,nx,ny,nz,cc,mt);}}
      const fw=R.face>0;for(let j=0;j<n;j++)for(let s=0;s<sd;s++){const a=b0+j*sd+s,b=b0+j*sd+(s+1)%sd,c=a+sd,e=b+sd;M.t(a,b,c);M.t(b,e,c);}
      if(d.flat){const e=b0+n*sd;M.t(e,e+1,e+2);M.t(e,e+2,e+3);}
      continue;}
    const cn=d.close?cols+1:cols,b0=M.nv,th=(d.th||.8)*S,l0=vc(d.lining||d.col,d.le||0),tr=d.trim?vc(d.trim,d.te||0):null;
    for(const sd of[1,-1])for(let ii=0;ii<cn;ii++){const i=ii%cols,ia=d.close?(i+cols-1)%cols:Math.max(0,i-1),ib=d.close?(i+1)%cols:Math.min(cols-1,i+1);
        for(let j=0;j<=n;j++){const p=at(i,j),dx=vsub(at(ib,j),at(ia,j)),dy=vsub(at(i,Math.min(n,j+1)),at(i,Math.max(0,j-1)));let nn=vnorm(vcross(dy,dx));if(!d.inv)nn=vmul(nn,-1);if(R.face<0)nn=vmul(nn,-1);nn=vmul(nn,sd);const o=sd>0?th*.5:-th*.5,tk2=j>=n&&tr?tr:null;
          const cc=sd>0?(tk2||cm(j/n)):l0;const e=d.rag?Math.max(0,hash(i*3.1+7)*d.rag)*(j===n?1:0):0;const pj=e?vlerp(p,at(i,n-1),e):p;M.v(pj[0]+nn[0]*Math.abs(o),pj[1]+nn[1]*Math.abs(o),pj[2]+nn[2]*Math.abs(o),nn[0],nn[1],nn[2],cc,mt);}}
    const half=cn*st,flip=(R.face<0)===!!d.inv;
    for(let i=0;i<cn-1;i++)for(let j=0;j<n;j++){const a=b0+i*st+j,b=a+1,c=a+st,e=c+1;if(!flip){M.t(a,b,c);M.t(b,e,c);M.t(a+half,c+half,b+half);M.t(b+half,c+half,e+half);}else{M.t(a,c,b);M.t(b,c,e);M.t(a+half,b+half,c+half);M.t(b+half,e+half,c+half);}}
  }
  M.up(false);}
/* a ring of hang points round a bone: a0..a1 is the angle from straight ahead (0 = front, PI = back, + = near side) */
function ringOf(b,y,rx,rz,a0,a1,n,o){o=o||{};const out=[];for(let i=0;i<n;i++){const a=lerp(a0,a1,n>1?i/(o.close?n:n-1):0),c=Math.cos(a),s=Math.sin(a);out.push([typeof b==='function'?b(a):b,[(o.cx||0)+c*rx,y+(o.dy?o.dy(a):0),s*rz],[c*(o.out===undefined?.35:o.out),-1,s*(o.out===undefined?.35:o.out)]]);}return out;}
