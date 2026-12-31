
/* =======================================================================
   FX — light, smoke and force. Every effect is a card in space with a
   small procedural picture on it, drawn in one instanced pass; blades and
   eyes leave ribbons; shocks also bend the picture behind them; anything
   bright throws real light on the fighters and the ground.
   Positions are the fight's own (y down); z is depth, + toward us.
   ======================================================================= */
const FK={glow:0,spark:1,smoke:2,ring:3,star:4,arc:5,rasen:6,blue:7,red:8,purple:9,ki:10,beam:11,flare:12,crack:13,sigil:14,flame:15,spiral:16,petal:17,shard:18,pillar:19,elec:20,splat:21,rain:22,dome:23,hex:24,crescent:25,quake:26,gate:27};
const VS_FX=`layout(location=0) in vec3 aC;layout(location=1) in vec3 aA;layout(location=2) in vec3 aB;layout(location=3) in vec4 c0;layout(location=4) in vec4 c1;layout(location=5) in vec4 aP;
out vec2 q;out vec4 vA,vB,vP;out vec3 vW;void main(){vec2 k=vec2((gl_VertexID&1)*2-1,(gl_VertexID&2)-1);q=k;vA=c0;vB=c1;vP=aP;vW=aC+aA*k.x+aB*k.y;gl_Position=uVP*vec4(vW,1.);}`;
const FS_FX=`in vec2 q;in vec4 vA,vB,vP;in vec3 vW;out vec4 o;${GLSL_NOISE}
#define PIi 3.14159265
mat2 rt(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
void main(){int k=int(vP.x+.5);float t=vP.y,sd=vP.z,e=vP.w,r=length(q),an=atan(q.y,q.x),a=0.;vec3 c=vA.rgb,c2=vB.rgb,w=vec3(1.);float add=vB.a,T=uTime,gy=fwidth(vW.y);
 if(k==0){a=exp(-r*r*4.2)-.015;c=mix(c,c2,exp(-r*r*18.));}
 else if(k==1){float u=q.x*.5+.5;float w2=mix(.9,.12,e)*(1.-pow(abs(q.x),mix(2.,1.3,e)));float d=abs(q.y)/max(w2,.001);a=smoothstep(1.,.0,d)*smoothstep(0.,.2,1.-abs(q.x));c=mix(c,c2,smoothstep(.55,.0,d));}
 else if(k==2){vec2 p=q*1.7;float n=fbm3(vec3(p*1.4+sd*7.,sd*3.+T*.12+t*.9));float b=fbm3(vec3(p*1.4+vec2(.35,.4)+sd*7.,sd*3.+T*.12+t*.9));a=smoothstep(1.,.15,r+(n-.5)*1.15)*smoothstep(0.,.35,n+.22-t*.55);float l=clamp(.55+(n-b)*2.6+q.y*.18,0.,1.);c=mix(c,c2,l);if(gy>.0004)a*=smoothstep(0.,30.,vW.y);}
 else if(k==3){float w2=max(e,.02);float d=abs(r-(1.-w2*1.2))/w2;a=smoothstep(1.,0.,d);a*=.55+.45*vn2(vec2(an*5.+sd*9.,sd+t*3.));c=mix(c,c2,smoothstep(.5,.0,d));}
 else if(k==4){float n=0.;float m=floor(7.+e*6.);float s=an/(2.*PIi)*m+sd*7.;float f=abs(fract(s)-.5)*2.;float L=.45+.55*h11(floor(s)+sd*31.);float d=f/(.52*max(1.-r/L,0.)+.001);a=smoothstep(1.,.2,d)*step(r,L)+exp(-r*r*22.);c=mix(c,c2,smoothstep(.75,.1,d)+exp(-r*r*18.));}
 else if(k==5){ // a cut hanging in the air: sweeps in, burns out from the tail
  float sp=e;float u=(an+sp*.5)/sp;if(u<0.||u>1.)discard;float h=smoothstep(0.,.34,t);float b=smoothstep(.25,1.,t);float w2=.34*sin(u*PIi)*(1.-b*.7);float ro=.93,d=(ro-r)/max(w2,.001);float n=vn2(vec2(u*9.-T*2.+sd*5.,r*16.));a=step(0.,d)*smoothstep(1.,.0,d)*step(u,h+.02)*smoothstep(b-.15,b+.2,u*.7+n*.45);c=mix(c,c2,smoothstep(.42,.05,d));a*=1.15;}
 else if(k<=10&&k>=6){float z=sqrt(max(0.,1.-r*r*1.28));float in1=step(r,.884);vec3 n=vec3(q*1.13,z);float fr=1.-z;
  if(k==6){float s=0.;for(int i=0;i<4;i++){float f=float(i);vec3 m=n;m.xy*=rt(f*1.1+sd);m.yz*=rt(f*.9+T*(.7+f*.3));float la=m.y;float lo=atan(m.z,m.x);float w3=smoothstep(.16,.0,abs(fract(la*(2.2+f)+lo*.5/PIi+T*(2.6+f*.7))-.5)-.02);s+=w3*(.5+.5*sin(lo*3.+f*2.));}
   a=in1*(.42+s*.42)+pow(fr,3.)*in1*1.3+exp(-r*r*3.)*.55;c=mix(c,c2,clamp(s*.4+exp(-r*r*7.)*1.4+pow(fr,5.)*in1,0.,1.));a+=smoothstep(1.,.8,r)*.18*(1.-in1);}
  else if(k==7){ // everything falls in
   float sp=an+4.5*pow(max(1.-r,0.),.8)*2.+T*5.;float st=vn2(vec2(sp*2.2+sd,r*7.+T*6.));float ring=exp(-pow((r-.40)*15.,2.));float hole=smoothstep(.345,.30,r);
   a=smoothstep(1.,.3,r)*smoothstep(.45,.85,st)*.9+ring*1.6+exp(-pow((r-.4)*4.2,2.))*.4;c=mix(c,c2,clamp(ring+smoothstep(.8,1.,st)*.6,0.,1.));float disk=exp(-pow(q.y*rt(.4)[0][0]*7.+q.x*1.6,2.))*smoothstep(.95,.42,r)*(1.-hole);a+=disk*.9;c=mix(c,c2,disk*.6);o=vec4(c*a*vA.a*(1.-hole),max(hole,smoothstep(.75,.3,r)*.55)*vA.a);return;}
  else if(k==8){float p=0.;for(int i=0;i<3;i++){float f=fract(T*2.6+float(i)/3.);p+=exp(-pow((r-f*.95)*13.,2.))*(1.-f);}float n2=vn2(vec2(an*4.+T*7.,r*5.-T*9.));a=exp(-r*r*7.)*1.5+p*.8*(.6+n2*.6)+exp(-r*r*30.)*2.;c=mix(c,c2,clamp(exp(-r*r*16.)*1.5,0.,1.));}
  else if(k==9){float s1=vn3(n*2.4+vec3(T*1.3,sd,-T)),s2=vn3(n*4.6+vec3(-T*1.7,T,sd));float ar=smoothstep(.06,.0,abs(s1-.5))+smoothstep(.045,.0,abs(s2-.5));a=in1*(.55+ar*.75)+exp(-r*r*2.6)*.6+pow(fr,3.)*in1;vec3 br=mix(vec3(.12,.3,2.2),vec3(2.4,.12,.3),smoothstep(-.5,.5,n.x*cos(T*1.4)+n.y*sin(T*1.4)));c=mix(mix(c,br,.45*in1),c2,clamp(ar*.55+exp(-r*r*9.)*1.2,0.,1.));}
  else{float p=0.;for(int i=0;i<3;i++){float f=1.-fract(T*2.1+float(i)/3.);p+=exp(-pow((r-f*.98)*12.,2.))*(1.-f)*.9;}float s1=vn3(vec3(q*3.,T*4.+sd));a=exp(-r*r*5.)*1.5+p*.7+smoothstep(.62,.5,r)*(.6+.4*s1);c=mix(c,c2,clamp(smoothstep(.55,.2,r)*1.2,0.,1.));}}
 else if(k==11){ // a beam: x along it (-1 muzzle, 1 head), y across
  float u=q.x*.5+.5;float n=vn2(vec2(u*e*2.2-T*13.,q.y*3.+sd)),n2=vn2(vec2(u*e*5.-T*24.,q.y*7.+4.));float cap=smoothstep(0.,.035,u)*mix(1.,smoothstep(1.,.97,u),t);float y=abs(q.y)*(1.+(n-.5)*.28);a=(smoothstep(.95,.25,y)*.55+smoothstep(.62,.42,y)*.9)*cap*(.8+.4*n2);c=mix(c,c2,smoothstep(.44,.2,y)*.95+smoothstep(.6,.9,n2)*.3);}
 else if(k==12){float h=exp(-abs(q.y)*mix(30.,60.,e))*exp(-q.x*q.x*3.4);float v=exp(-abs(q.x)*44.)*exp(-q.y*q.y*9.);a=h+v*.55+exp(-r*r*46.)*1.6+exp(-r*r*9.)*.22;c=mix(c,c2,clamp(exp(-r*r*40.)+h*exp(-q.x*q.x*20.),0.,1.));}
 else if(k==13){ // broken ground: cracks run out from the centre, glow, then cool
  float m=9.;float s=an/(2.*PIi)*m+sd*5.+(vn2(vec2(r*7.+sd,sd))-.5)*1.3;float f=abs(fract(s)-.5)*2.;f=1.-f;float L=.5+.5*h11(floor(s)+sd*17.);float w2=(.10+.07*vn2(q*20.))*(1.-r/L);float d=abs(f-0.)*r*1.05;float l1=smoothstep(w2,w2*.35,d)*step(r,L);float s2=an/(2.*PIi)*23.+sd*9.+(vn2(vec2(r*13.+sd,3.))-.5)*2.4;float f2=1.-abs(fract(s2)-.5)*2.;float L2=.25+.5*h11(floor(s2)+sd*3.);l1=max(l1,smoothstep(.055*(1.-r/L2),.01,f2*r)*step(r,L2)*step(.12,r));float gr=smoothstep(0.,.12,t);l1*=step(r,gr*1.05);float hot=pow(max(1.-t*1.6,0.),1.6);float al=l1*smoothstep(1.,.72,t)*vA.a;o=vec4(mix(c,c2,hot*.22)*l1*hot*1.7,al*(1.-hot*.55));o.rgb+=c*exp(-r*r*5.)*hot*.35*vA.a;return;}
 else if(k==14){float R=1.;float l=0.;l+=smoothstep(.018,.0,abs(r-.94))+smoothstep(.01,.0,abs(r-.86))+smoothstep(.01,.0,abs(r-.52));vec2 p=q*rt(T*.6);for(int i=0;i<2;i++){vec2 g=p*rt(float(i)*PIi);float d=1e9;for(int j=0;j<3;j++){float aa=float(j)*2.*PIi/3.;vec2 n=vec2(cos(aa),sin(aa));d=min(d,.43-dot(g,n));}l+=smoothstep(.013,.0,abs(d))*step(r,.87);}float tk=smoothstep(.42,.5,abs(fract(an/(2.*PIi)*36.-T*.25)-.5));l+=tk*step(.875,r)*step(r,.93);vec2 g=q*rt(-T*.9);float ru=an+T*.9;float cell=floor(ru/(2.*PIi)*12.);float gl=step(.5,h21(floor(vec2(fract(ru/(2.*PIi)*12.)*4.,(r-.6)*20.))+cell*7.));l+=gl*step(.6,r)*step(r,.78)*.7;a=l*step(r,t*1.3)+exp(-r*r*3.)*.16;c=mix(c,c2,clamp(l*.4,0.,1.));}
 else if(k==15){vec2 p=vec2(q.x,q.y*.5+.5);float n=fbm2(vec2(p.x*2.4+sd*5.,p.y*2.2-T*2.6+sd));float s=abs(p.x+(n-.5)*.7*p.y)/(.62*(1.-p.y*.86));a=smoothstep(1.,.2,s+p.y*.45+(n-.4)*.7)*smoothstep(0.,.06,p.y);c=mix(c,c2,smoothstep(.75,.1,s+p.y*.7));}
 else if(k==16){float sp=an/(2.*PIi)*4.+log(r+.05)*2.6+T*1.4*(1.-t*.5);float f=abs(fract(sp)-.5)*2.;a=smoothstep(.5,.95,f)*smoothstep(1.,.55,r)*smoothstep(0.,.12,r)*step(r,smoothstep(0.,.35,t)*1.1);a*=pow(1.-t,1.2)*1.6;c=mix(c,c2,smoothstep(.85,1.,f));}
 else if(k==17){float s=abs(q.y)/(.62*(1.-q.x*q.x)*(1.-.25*q.x)+.001);a=step(s,1.);c=mix(c,c2,q.x*.5+.5);c*=.78+.22*step(q.y,0.);}
 else if(k==18){float h=h11(sd*7.);vec2 p=q*rt(sd*6.);float d=max(max(abs(p.x)*.9+p.y*.42,-p.y*.95),abs(p.x)*.4+p.y*.7);a=step(d,.62+h*.2);c=mix(c,c2,step(p.x*.6+p.y,.1));}
 else if(k==19){float y=q.y*.5+.5;float n=vn2(vec2(q.x*5.+sd,y*3.-T*4.)),n2=vn2(vec2(q.x*13.+sd,y*5.-T*9.));float s=abs(q.x)*(1.+(n-.5)*.35);a=(smoothstep(1.,.2,s)*.45+smoothstep(.55,.15,s)*.9*(.6+n2*.6))*smoothstep(0.,.05,y)*smoothstep(1.,.45,y);c=mix(c,c2,smoothstep(.4,.05,s));}
 else if(k==20){float l=0.;for(int i=0;i<4;i++){float f=float(i);vec2 p=q*rt(f*1.7+floor(T*17.+f)*2.1+sd);float y=p.y+(vn2(vec2(p.x*4.+f*9.,floor(T*17.+f)))-.5)*.75*(1.-p.x*p.x);l+=smoothstep(.085,.0,abs(y))*step(abs(p.x),.92);}a=l*.8+exp(-r*r*5.)*.45;c=mix(c,c2,clamp(l*.65,0.,1.));}
 else if(k==21){float n=vn2(vec2(an*2.2+sd*9.,sd*5.));a=step(r,.5+.5*n);}
 else if(k==22){a=smoothstep(1.,.0,abs(q.x))*smoothstep(1.,.5,abs(q.y))*.6;}
 else if(k==23){float z=sqrt(max(0.,1.-r*r));float n=vn3(vec3(q*4.,T*3.+sd));a=step(r,1.)*(pow(1.-z,2.2)*1.5+.06)*(.6+.7*n);c=mix(c,c2,pow(1.-z,6.));}
 else if(k==24){vec2 p=q*4.2;p.x*=1.1547;p.y+=mod(floor(p.x),2.)*.5;vec2 f=abs(fract(p)-.5);float d=abs(max(f.x*1.5+f.y,f.y*2.)-1.);float cell=h21(floor(p)+sd);float wv=exp(-pow((r-t*1.3)*5.,2.));a=(smoothstep(.14,.0,d)*(.35+wv*1.6)+cell*wv*.35+.03)*smoothstep(1.,.75,r);c=mix(c,c2,wv*.7);}
 else if(k==25){float ro=length(q-vec2(-.35,0.)),ri=length(q-vec2(-.95,0.));float d=max(ro-1.,1.12-ri);float n=vn2(vec2(q.y*7.,q.x*5.+T*9.));float in2=smoothstep(.0,-.16,d);a=smoothstep(.03,-.05,d)*(.6+.5*n)+exp(-max(d,0.)*14.)*.35;float ed=smoothstep(-.16,.0,ro-1.)*step(d,.02);c=mix(c,c2,clamp(ed*1.1+in2*.15,0.,1.));}
 else if(k==26){float y=q.y*.5+.5;float n=vn2(vec2(q.x*5.+sd*7.+floor(T*14.)*3.,1.))*.6+vn2(vec2(q.x*13.+floor(T*14.),5.))*.4;float h=(1.-q.x*q.x)*(.4+n*.75);a=smoothstep(h,h*.35,y);c=mix(c,c2,smoothstep(h*.6,0.,y));}
 else if(k==27){float y=q.y*.5+.5;vec2 p=vec2(q.x,max(y-.62,0.)*2.4);float d=length(p);float n=fbm2(vec2(q.x*3.,y*3.-T*.8));a=smoothstep(1.,.93,d)*(.5+n*.9);c=mix(c,c2,smoothstep(.55,.9,n+exp(-abs(q.x)*3.)*.5));}
 a=clamp(a,0.,3.)*vA.a;o=vec4(c*a,min(a,1.)*(1.-add));}`;
const FS_DIST=`in vec2 q;in vec4 vA,vB,vP;in vec3 vW;out vec4 o;void main(){float r=length(q);if(r>1.)discard;vec2 d=q/max(r,.001);float k=vP.x<.5?sin(clamp((r-(1.-vP.w))/vP.w,0.,1.)*3.1416):(1.-r)*(1.-r)*1.6;d=vP.x<.5?d:-d;if(vP.x>1.5)d=vec2(-d.y,d.x)+d*.5;o=vec4(d*k*vA.a,0.,0.);}`;
const VS_RIB=`layout(location=0) in vec3 aP;layout(location=1) in vec4 aU;layout(location=2) in vec4 aC;out vec4 vU,vC;void main(){vU=aU;vC=aC;gl_Position=uVP*vec4(aP,1.);}`;
const FS_RIB=`in vec4 vU,vC;out vec4 o;${GLSL_NOISE}
void main(){float u=vU.x,v=vU.y,k=vU.z,a;vec3 c=vC.rgb;
 if(k<.5){float n=vn2(vec2(u*7.+vU.w*9.,v*26.));float n2=vn2(vec2(u*3.,v*60.+vU.w*7.));float f=1.-u;a=f*f*(.18+.95*smoothstep(.35,.95,v)+.5*smoothstep(.55,.9,n2)*v);a*=smoothstep(0.,.25,n*.6+f*.7-.12);a*=smoothstep(0.,.18,v);c=mix(c,vec3(1.),smoothstep(.86,1.,v)*f+smoothstep(.72,1.,n2)*f*.35)*(1.+f*1.6);}
 else if(k<1.5){float d=abs(v-.5)*2.;a=smoothstep(1.,.1,d)*(1.-u);c=mix(c,vec3(1.),smoothstep(.45,.0,d)*(1.-u)*.8)*1.8;}
 else{float d=abs(v-.5)*2.;a=smoothstep(1.,.0,d)*.5+smoothstep(.42,.2,d);c=mix(c,vec3(1.),smoothstep(.36,.12,d))*2.4;}
 o=vec4(c*a*vC.a,0.);}`;
const FXN=5200,FXS=21,FXQ={d:GLOK?new Float32Array(FXN*FXS):null,n:0,dec:GLOK?new Float32Array(160*FXS):null,nd:0,dis:GLOK?new Float32Array(64*FXS):null,ns:0};
let RIB=null;
function initFx(){
  PG.fx=mkProg(VS_FX,FS_FX);PG.fxD=mkProg(VS_FX,FS_DIST);PG.rib=mkProg(VS_RIB,FS_RIB);
  FXQ.vb=gl.createBuffer();FXQ.vao=gl.createVertexArray();gl.bindVertexArray(FXQ.vao);gl.bindBuffer(gl.ARRAY_BUFFER,FXQ.vb);gl.bufferData(gl.ARRAY_BUFFER,FXN*FXS*4,gl.DYNAMIC_DRAW);
  [[0,3,0],[1,3,3],[2,3,6],[3,4,9],[4,4,13],[5,4,17]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,FXS*4,o*4);gl.vertexAttribDivisor(l,1);});
  RIB={f:new Float32Array(9000*11),n:0,i:new Uint16Array(27000),ni:0,vb:gl.createBuffer(),ib:gl.createBuffer(),vao:gl.createVertexArray()};gl.bindVertexArray(RIB.vao);gl.bindBuffer(gl.ARRAY_BUFFER,RIB.vb);gl.bufferData(gl.ARRAY_BUFFER,RIB.f.byteLength,gl.DYNAMIC_DRAW);
  [[0,3,0],[1,4,3],[2,4,7]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,44,o*4);});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,RIB.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,RIB.i.byteLength,gl.DYNAMIC_DRAW);gl.bindVertexArray(null);}
function _push(B,key,k,cx,cy,cz,ax,ay,az,bx,by,bz,c,a,c2,add,t,sd,e){const mx=B.length/FXS;if(FXQ[key]>=mx)return;let o=FXQ[key]++*FXS;B[o++]=cx;B[o++]=cy;B[o++]=cz;B[o++]=ax;B[o++]=ay;B[o++]=az;B[o++]=bx;B[o++]=by;B[o++]=bz;B[o++]=c[0];B[o++]=c[1];B[o++]=c[2];B[o++]=a;B[o++]=c2[0];B[o++]=c2[1];B[o++]=c2[2];B[o++]=add;B[o++]=k;B[o++]=t;B[o++]=sd;B[o]=e;}
/* one card, this frame only. o: x,y,z, s (half size) or sx/sy, an, face ('g' ground, 'xy' the fight's plane, 'up' standing, or d:[x,y,z] with len), c, c2, k (brightness), a, add, t, sd, e, push (toward us) */
function card(kind,o){
  if(!GLOK)return;const R=CAM3.right,U=CAM3.up,k=o.k===undefined?1.6:o.k,c=lin(o.c||'#ffffff'),c2=lin(o.c2||'#ffffff'),sx=o.sx===undefined?o.s:o.sx,sy=o.sy===undefined?o.s:o.sy;let x=o.x,y=-(o.y),z=o.z||0,A,Bv;const an=o.an||0,ca=Math.cos(an),sa=Math.sin(an);
  if(o.d){const d=o.d,mid=vadd([x,y,z],[d[0],-d[1],d[2]],.5);const D=[d[0]*.5,-d[1]*.5,d[2]*.5],n=vnorm(vcross(D,vsub(CAM3.eye,mid)));A=D;Bv=vmul(n,sy);x=mid[0];y=mid[1];z=mid[2];}
  else if(o.face==='g'){A=[ca*sx,0,sa*sx];Bv=[-sa*sy,0,ca*sy];}
  else if(o.face==='xy'){A=[ca*sx,sa*sx,0];Bv=[-sa*sy,ca*sy,0];}
  else if(o.face==='up'){const r=vnorm([R[0],0,R[2]]);A=vmul(r,sx);Bv=[0,sy,0];}
  else if(Array.isArray(o.face)){const n=vnorm(o.face);let r=vnorm(vcross([0,1,0.001],n)),u=vcross(n,r);A=vadd(vmul(r,ca*sx),u,sa*sx);Bv=vadd(vmul(u,ca*sy),r,-sa*sy);}
  else{A=vadd(vmul(R,ca*sx),U,sa*sx);Bv=vadd(vmul(U,ca*sy),R,-sa*sy);}
  if(o.flip){A=vmul(A,-1);}
  if(o.push){const p=vnorm(vsub(CAM3.eye,[x,y,z]));x+=p[0]*o.push;y+=p[1]*o.push;z+=p[2]*o.push;}
  const dec=o.dec,B=dec?FXQ.dec:FXQ.d;const add=o.add===undefined?1:o.add,q=add>.5?k:1;
  _push(B,dec?'nd':'n',FK[kind],x,y,z,A[0],A[1],A[2],Bv[0],Bv[1],Bv[2],[c[0]*q,c[1]*q,c[2]*q],o.a===undefined?1:o.a,[c2[0]*q*1.15,c2[1]*q*1.15,c2[2]*q*1.15],add,o.t||0,o.sd||0,o.e||0);}
/* bend the picture: k 0 ring, 1 pull in, 2 twist */
function bend(x,y,r,amt,k,w,z){if(!GLOK)return;const R=CAM3.right,U=CAM3.up;_push(FXQ.dis,'ns',k||0,x,-y,z||20,R[0]*r,R[1]*r,R[2]*r,U[0]*r,U[1]*r,U[2]*r,[0,0,0],amt,[0,0,0],0,0,0,w||.4);}
/* ---------------- lasting effects ---------------- */
let parts=[],effs=[],decals=[];
/* fx(kind, o): a card with a life. s:[from,to], a:[from,to] or fades, l seconds, ez; anything else as in card(); f(e,p,dt) may change it as it plays */
function fx(kind,o){const e=Object.assign({kind,t:0,l:.3},o);e.sd0=o.sd===undefined?rnd():o.sd;if(effs.length<420)effs.push(e);return e;}
const _r2=(v,p,ezn)=>Array.isArray(v)?lerp(v[0],v[1],(ezn?ez(ezn):E.o)(p)):v;
function pt(o){if(parts.length<2400){const sp=Math.hypot(o.vx||0,o.vy||0);parts.push(Object.assign({x:0,y:0,z:rnd(12,-12),vx:0,vy:0,vz:rnd(1,-1)*sp*.42,l:.5,m:.5,s:4,c:'#ffffff',t:'spark',g:900,r:rnd(TAU),vr:rnd(9,-9),dr:.35,sd:rnd()},o,{m:o.l||.5}));}}
function sparks(x,y,n,col,spd,dirA,spread,size,life){for(let i=0;i<n;i++){const a=(dirA===undefined?rnd(TAU):dirA+rnd(spread,-spread)),s=rnd(spd,spd*.25);pt({x,y,vx:Math.cos(a)*s*1.15,vy:Math.sin(a)*s*1.15,l:rnd(life||.45,(life||.45)*.4),s:rnd(size||3,(size||3)*.4),c:i%4?col:'#ffffff',t:'spark',g:900});}}
function ink(x,y,n,dir,spd){for(let i=0;i<n*.7;i++){const a=(dir>0?0:PI)+rnd(1,-1);pt({x,y,vx:Math.cos(a)*rnd(spd,spd*.3),vy:Math.sin(a)*rnd(spd,spd*.3)-rnd(220,0),l:rnd(.6,.25),s:rnd(3.4,1.4),c:'#1a141c',t:'rock',g:1500,dr:.7});}}
function dust(x,n,dir,k,y){k=k||1;for(let i=0;i<n;i++)pt({x:x+rnd(14,-14),y:(y||0)-rnd(8,1),z:rnd(20,-20),vx:(dir||0)*rnd(260,40)+rnd(120,-120),vy:-rnd(70,8)*k,vz:rnd(90,-90),l:rnd(1.1,.5),s:rnd(26,13)*k,c:'',t:'dust',g:-24,dr:.16});}
function smoke(x,y,n,o){o=o||{};for(let i=0;i<n;i++){const a=rnd(TAU),s=rnd(o.spd||120,20);pt({x:x+rnd(1,-1)*(o.r||12),y:y+rnd(1,-1)*(o.r||12),z:(o.z||0)+rnd(1,-1)*(o.r||12),vx:Math.cos(a)*s+(o.vx||0),vy:Math.sin(a)*s*.7+(o.vy||0),vz:rnd(1,-1)*s*.6,l:rnd(o.l||1,(o.l||1)*.5),s:rnd(o.s||34,(o.s||34)*.55),c:o.c||'#d9d2c4',c2:o.c2||'#ffffff',t:'smoke',g:o.g===undefined?-60:o.g,dr:.12,al:o.a||.85});}}
function debris(x,y,n,spd,sz){for(let i=0;i<n;i++){const a=-PI/2+rnd(1.25,-1.25);pt({x:x+rnd(16,-16),y,vx:Math.cos(a)*rnd(spd,spd*.3),vy:Math.sin(a)*rnd(spd,spd*.3),l:rnd(1.4,.7),s:rnd(sz||7,2.4),c:'',t:'rock',g:1900,dr:.8,vr:rnd(14,-14)});}}
function embers(x,y,n,col,spd){for(let i=0;i<n;i++)pt({x:x+rnd(20,-20),y:y+rnd(20,-20),vx:rnd(spd,-spd),vy:-rnd(spd*1.4,spd*.3),l:rnd(1.4,.6),s:rnd(3,1.2),c:col,t:'ember',g:-120});}
function ring(x,y,col,r0,r1,life,w,flat,z){const wd=clamp((w||6)/Math.max(r1,r0)*1.15,.035,.4);fx('ring',{x,y,z:z||0,s:[r0,r1],c:col,l:life*1.1,e:wd,face:flat?'g':undefined,push:flat?0:26,k:1.25,sy1:1});if(!flat&&r1>70)effs.push({kind:'_bend',t:0,l:life,x,y,z:z||0,s:[r0,r1*1.25],amt:.5});}
function burstFX(x,y,dir,col,pow){const big=pow>1,s=big?1.45:1;fx('star',{x,y,s:[18*s,84*s],c:col,l:big?.17:.13,e:.5,push:40,an:rnd(TAU),k:1.9});fx('star',{x,y,s:[10*s,36*s],c:'#ffffff',l:.1,e:0,push:44,an:rnd(TAU),k:2.2});fx('glow',{x,y,s:[70*s,110*s],c:col,l:.18,push:30,k:.7,a:[.8,0]});
  for(let i=0;i<(big?9:5);i++){const an=(dir>0?0:PI)+rnd(1.2,-1.2),L=rnd(big?190:120,50),z=rnd(60,-60);fx('spark',{x:x+Math.cos(an)*14,y:y+Math.sin(an)*14,z:0,d0:[Math.cos(an)*L,Math.sin(an)*L,z],sy:rnd(4.5,2)*s,c:i%2?col:'#ffffff',l:rnd(.2,.1),e:.85,k:2.4,push:30});}
  flashLight(x,y,col,big?400:280,big?3:2,big?.22:.15,60);}
function slashLine(x,y,an,len,col,life,w){fx('spark',{x,y,cx:1,d0:[Math.cos(an)*len*2.1,Math.sin(an)*len*2.1,rnd(50,-50)],sy:(w||5)*1.7,c:col,l:life||.2,e:1,k:3,push:36,mid:1});}
/* a cut: a crescent laid along the swing */
function cutArc(x,y,o){fx('arc',Object.assign({x,y,z:0,s:120,e:2.6,l:.26,k:2.4,c:'#ffffff',a:1},o));}
function flatArc(x,y,dir,col,r){fx('arc',{x:x-dir*r*.35,y,z:4,s:r*1.28,e:3.3,l:.3,c:col,k:2.2,face:'g',an:dir>0?0:PI,flip:0});}
function crack(x,pow,col,y){fx('crack',{x,y:(y||0)-1.7,z:rnd(10,-10),s:95*pow,c:col||'#ff8040',l:3.2,face:'g',an:rnd(TAU),dec:1,add:0,k:1,a:1,hold:1});}
function bolt(x0,y0,x1,y1,col,w,z0,z1){w=w||1;const L=Math.hypot(x1-x0,y1-y0),n=Math.max(5,Math.min(26,L/26|0)),p=[];for(let i=0;i<=n;i++){const u=i/n,j=i&&i<n?1:0,k=Math.min(34,L*.09);p.push([lerp(x0,x1,u)+rnd(k,-k)*j,lerp(y0,y1,u)+rnd(k*.7,-k*.7)*j,lerp(z0||0,z1||0,u)+rnd(k,-k)*j]);}
  effs.push({kind:'_bolt',t:0,l:.17,p,c:col,w:9*w});if(rnd()<.5&&n>7){const i=2+rint(n-4),q=p[i],a=Math.atan2(y1-y0,x1-x0)+rnd(1.1,-1.1),m=5,b=[q];for(let k=1;k<=m;k++)b.push([q[0]+Math.cos(a)*L*.07*k+rnd(9,-9),q[1]+Math.sin(a)*L*.07*k+rnd(9,-9),q[2]+rnd(9,-9)*k]);effs.push({kind:'_bolt',t:0,l:.13,p:b,c:col,w:5*w});}
  if(w>.6)flashLight(x1,y1,col,240,1.8*w,.12);}
function skyBolt(x,z){const p=[];let px=x;for(let i=0;i<=16;i++){p.push([px,-1500+i*88,z]);px+=rnd(70,-70);}effs.push({kind:'_bolt',t:0,l:.34,p,c:'#a8d4ff',w:15});}
/* ---------------- ready-made hits ---------------- */
function hitFX(x,y,dir,col,pow,kind){
  const big=pow>1;
  if(kind==='rasen'){sparks(x,y,big?18:6,'#bfe8ff',big?760:380,undefined,0,big?3:2,.25);fx('star',{x,y,s:[12,big?100:46],c:'#7fd0ff',l:.14,push:40,k:2.4});if(big){ring(x,y,'#7fd0ff',14,180,.34,8);ring(x,y,'#ffffff',8,90,.22,5);}flashLight(x,y,'#7fd0ff',260,2.5,.12);return;}
  if(kind==='blue'){ring(x,y,'#9cc4ff',56,6,.16,5);sparks(x,y,big?12:6,'#bcd8ff',420,undefined,0,2.4,.25);flashLight(x,y,'#3a78ff',260,2.5,.12);return;}
  burstFX(x,y,dir,col,pow);sparks(x,y,big?26:13,col,big?1000:680,dir>0?0:PI,1.15,big?4:3,.42);
  if(kind==='slash'){const an=(dir>0?-.75:-PI+.75)+rnd(.4,-.4);slashLine(x,y,an,big?190:130,col,.2,big?9:6);if(big)slashLine(x,y,an+rnd(1,.6),110,'#ffffff',.14,5);}
  else if(kind==='pierce'){slashLine(x,y,dir>0?0:PI,big?210:150,col,.18,6);ring(x,y,col,6,54,.2,5);}
  else if(kind==='blunt'||kind==='palm'){if(big)ring(x,y,col,10,150,.26,13);else if(kind==='palm')ring(x,y,col,8,70,.18,6);smoke(x,y,big?5:2,{c:'#8a8490',c2:'#d8d4dc',s:big?26:16,l:.4,spd:240,a:.4,vx:dir*120});}
  else if(kind==='hex'){fx('sigil',{x,y,s:[20,86],c:col,l:.4,push:30,t0:1,k:1.8});for(let i=0;i<12;i++)pt({x,y,vx:rnd(380,-380),vy:rnd(380,-380),l:rnd(.8,.3),s:rnd(5,2),c:col,t:'orb',g:-120});}
  else if(kind==='volt'){for(let i=0;i<4;i++){const a=(dir>0?0:PI)+rnd(1.4,-1.4);bolt(x,y,x+Math.cos(a)*rnd(170,80),y+Math.sin(a)*rnd(150,70),col,.8,0,rnd(80,-80));}fx('elec',{x,y,s:[30,80],c:col,l:.22,push:34,k:2.4});}
  if(big){bend(0,0,0,0);effs.push({kind:'_bend',t:0,l:.26,x,y,s:[20,210],amt:.8});dust(x,3,dir,.8,Math.min(0,y+40));}}
function blockFX(x,y,dir,colD,colA){sparks(x,y,16,'#e8f0ff',760,dir>0?PI:0,1.3,2.8,.3);sparks(x,y,6,colA,520,dir>0?PI:0,1,2.4,.25);fx('hex',{x,y,z:10,s:[46,74],c:colD,l:.28,push:36,k:1.8,prog:1});fx('flare',{x,y,s:[90,40],c:'#e8f0ff',l:.12,push:40,k:2,e:.5});flashLight(x,y,'#cfe0ff',240,2,.14);}
/* blocked at the last instant: a clean ring of light, and the world holds its breath */
function perfectFX(x,y,dir,col){fx('hex',{x,y,z:10,s:[60,150],c:col,c2:'#ffffff',l:.5,push:40,k:2.8,prog:1});ring(x,y,'#ffffff',10,230,.42,12);ring(x,y,col,10,150,.3,8);fx('flare',{x,y,s:[260,200],c:col,l:.34,push:46,k:3.2,e:.8});sparks(x,y,34,'#ffffff',980,undefined,0,3.2,.5);flashLight(x,y,'#ffffff',520,7,.35,90);effs.push({kind:'_bend',t:0,l:.4,x,y,s:[20,320],amt:1.2});}
function quakeFX(x,col,pow){crack(x,pow,col,0);debris(x,-4,Math.round(18*pow),820*pow,9);dust(x,Math.round(14*pow),0,1.5*pow);ring(x,-3,col,14,230*pow,.45,16,1);ring(x,-3,'#ffffff',8,130*pow,.3,10,1);sparks(x,-6,Math.round(22*pow),col,820,-PI/2,1.2,3.4,.5);fx('pillar',{x,y:-90*pow,z:0,sx:46*pow,sy:92*pow,c:col,l:.26,face:'up',k:1.8,a:[1,0]});flashLight(x,-40,col,460*pow,5*pow,.3,70);shake(12*pow);camPunch(.04*pow);SFX.boom&&SFX.boom(.7*pow);}
function chargeFX(f){const h=hand3(rigOf(f),'F',4),x=h[0],y=h[1],col=f.ch.col;for(let i=0;i<22;i++){const a=rnd(TAU),r=rnd(150,80);pt({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,z:h[2]+rnd(60,-60),vx:-Math.cos(a)*r*3.4,vy:-Math.sin(a)*r*3.4,l:.28,s:rnd(3,1.4),c:col,t:'spark',g:0,dr:.6});}ring(x,y,col,110,8,.28,8,0,h[2]);fx('glow',{x,y,z:h[2],s:[10,60],c:col,l:.3,k:2,push:20});SFX.charge&&SFX.charge(.35);}
function reapFX(f){const x=f.x+96*f.face,y=f.y-104,col=f.ch.col;cutArc(x,y,{s:175,c:col,e:3.6,l:.42,an:f.face>0?-.15:PI+.15,flip:0,face:'xy',k:2.8,z:8});cutArc(x,y,{s:140,c:'#ffffff',e:3,l:.3,an:f.face>0?-.05:PI+.05,face:'xy',k:2.4,z:12});for(let i=0;i<16;i++)pt({x:x+rnd(110,-40)*f.face,y:y+rnd(60,-60),vx:-f.face*rnd(380,120),vy:rnd(50,-50),l:rnd(.7,.3),s:rnd(4,2),c:col,t:'orb',g:-60});flashLight(x+60*f.face,y,col,340,3,.3);}
function vortexFX(f){const col=f.ch.col,x=f.x+24*f.face;for(let i=0;i<4;i++)later(i*.06,()=>fx('spiral',{x,y:-8-i*46,z:0,s:[30,86+i*6],c:col,l:.4,face:'g',k:2.6}));fx('pillar',{x,y:-150,z:0,sx:62,sy:152,c:col,l:.5,face:'up',k:2.2,a:[1,0]});for(let i=0;i<46;i++)later(i*.007,()=>{const a=rnd(TAU);pt({x:x+Math.cos(a)*50,y:-rnd(80,0),z:Math.sin(a)*50,vx:-Math.sin(a)*300,vz:Math.cos(a)*300,vy:-rnd(860,440),l:rnd(.6,.35),s:rnd(4,1.8),c:col,t:'orb',g:200,dr:.5});});flashLight(x,-110,col,460,4,.45);SFX.charge&&SFX.charge(.25);}
function petalBurstAt(x,y,col,n,z){for(let i=0;i<n*1.6;i++){const a=rnd(TAU),s=rnd(340,70);pt({x,y,z:(z||0)+rnd(20,-20),vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:rnd(1.2,.5),s:rnd(5.4,2.6),c:i%3?'#ff9ad0':col,c2:'#ffe4f2',t:i%5?'petal':'orb',g:150,dr:.3});}}
function petalBurst(f,n){const t=tipOf(f),fc=f.face;for(let i=0;i<n*1.6;i++){const a=(fc>0?0:PI)+rnd(1,-1),s=rnd(520,140);pt({x:t[0],y:t[1],z:t[2],vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,l:rnd(1.1,.45),s:rnd(5.4,2.6),c:i%3?'#ff9ad0':f.ch.col,c2:'#ffe4f2',t:i%5?'petal':'orb',g:140,dr:.35});}}
/* short callouts beside the health bars (COUNTER, PERFECT, BREAK...) */
const CALL=[];
function fxText(txt_,f){const o=CALL.find(c=>c.txt===txt_&&c.side===f.side);if(o){o.t=0;return;}CALL.push({txt:txt_,side:f.side,t:0,col:f.ch.col});if(CALL.length>4)CALL.shift();}
/* ---------------- ribbons: what blades and eyes leave behind ---------------- */
const TIPL={bell:[[62,-16],[88,-20]],odachi:[[14,0],[104,4]],daggers:[[4,0],[35,3]],hammer:[[56,-12],[84,-12]],staff:[[86,0],[122,0]],scythe:[[18,-44],[74,-2]],spear:[[92,0],[144,0]]};
function wpn3(f,far){const R=rigOf(f),L=TIPL[f.ch.wep],b=far?36:35;if(!L)return null;const p=bonePt(R,b,[L[0][0],L[0][1],0]),q=bonePt(R,b,[L[1][0],L[1][1],0]);return[[p[0],-p[1],p[2]],[q[0],-q[1],q[2]]];}
/* the business end of a fighter, with depth: blade tip or fist */
function tipOf(f){if(!f.rig||!f.rig.ok)return[...trailSeg(f)[1],10];const w=TIPL[f.ch.wep]?wpn3(f):null;return w?w[1]:hand3(f.rig,'F',6);}
function limb3(f,sg){const R=f.rig;if(sg==='aF'||sg==='aB'){const s=sg==='aF'?'F':'B',a=hand3(R,s,-10),b=hand3(R,s,7);return[a,b];}const b=sg==='lF'?13:16,z=(8.6*R.w+12.6)*(sg==='lF'?1:-1),p=bonePt(R,b,[-3,14,z]),q=bonePt(R,b,[14,3,z]);return[[p[0],-p[1],p[2]],[q[0],-q[1],q[2]]];}
function recordTrails(f){
  if(!f.wtr)f.wtr=[];if(!f.wt2)f.wt2=[];if(!f.eyeTr)f.eyeTr=[[],[]];const R=f.rig,now=gameT;if(!R||!R.ok)return;const add=(T,s,k)=>{if(T.length&&now-T[0].t<1e-5){T[0].a=s[0];T[0].b=s[1];return;}T.unshift({a:s[0],b:s[1],t:now,k});};
  const m=f.mv;let seg=null;if(f.ctrail)seg=f.ctrail;else if(f.st==='move'&&f.hot&&m){const h=m.hits&&(m.hits.find(h2=>h2.seg!=='path'&&h2.seg!=='box'&&f.mt>=h2.t[0]-.07&&f.mt<=h2.t[1]+.09)||null);seg=h?h.seg||'w':m.hits&&!m.air?null:null;}
  const armed=!!TIPL[f.ch.wep];if(seg){if((seg==='w'||seg==='wb')&&armed){add(seg==='wb'?f.wt2:f.wtr,wpn3(f,seg==='wb'),0);}else{const l=limb3(f,seg==='w'?'aF':seg==='wb'?'aB':seg);add(f.wtr,l,1);}}
  for(const T of[f.wtr,f.wt2]){while(T.length&&now-T[T.length-1].t>(T[0].k?.13:.17))T.pop();if(T.length>40)T.length=40;}
  if(f.ch.eyes==='demon'||f.ch.eyes==='visor'||f.ch.eyes==='void'){for(let i=0;i<2;i++){const p=bonePt(R,4,[11.4,163.4,i?-4.4:4.4]);const T=f.eyeTr[i];if(!(T.length&&now-T[0].t<1e-5))T.unshift({x:p[0],y:-p[1],z:p[2],t:now});while(T.length&&now-T[T.length-1].t>.22)T.pop();if(T.length>26)T.length=26;}}}
function _rv(x,y,z,u,v,k,sd,c,a){const o=RIB.n*11,F=RIB.f;if(RIB.n>=8990)return RIB.n-1;F[o]=x;F[o+1]=-y;F[o+2]=z;F[o+3]=u;F[o+4]=v;F[o+5]=k;F[o+6]=sd;F[o+7]=c[0];F[o+8]=c[1];F[o+9]=c[2];F[o+10]=a;return RIB.n++;}
function _rq(a,b,c,d){if(RIB.ni+6>RIB.i.length)return;RIB.i[RIB.ni++]=a;RIB.i[RIB.ni++]=b;RIB.i[RIB.ni++]=c;RIB.i[RIB.ni++]=b;RIB.i[RIB.ni++]=d;RIB.i[RIB.ni++]=c;}
const _cr=(a,b,c,d,t)=>{const u=t*t,v=u*t;return[0,1,2].map(i=>.5*((2*b[i])+(-a[i]+c[i])*t+(2*a[i]-5*b[i]+4*c[i]-d[i])*u+(-a[i]+3*b[i]-3*c[i]+d[i])*v));};
function ribBlade(T,col,life){const n=T.length;if(n<2)return;const c=vmul(lin(col),1.5),now=gameT;let pa=-1,pb=-1;for(let i=0;i<n-1;i++){const A=T[Math.max(0,i-1)],B=T[i],C=T[i+1],D=T[Math.min(n-1,i+2)],m=5;for(let s=0;s<m+(i===n-2?1:0);s++){const u=s/m,a=_cr(A.a,B.a,C.a,D.a,u),b=_cr(A.b,B.b,C.b,D.b,u),t=lerp(B.t,C.t,u),k=clamp((now-t)/life,0,1);
      const x=_rv(a[0],a[1],a[2],k,B.k?.25:0,0,T[n-1].t%1,c,1),y=_rv(b[0],b[1],b[2],k,1,0,T[n-1].t%1,c,1);if(pa>=0)_rq(pa,pb,x,y);pa=x;pb=y;}}}
function ribLine(P,col,w,k,a,taper){const n=P.length;if(n<2)return;const c=lin(col);let pa=-1,pb=-1;for(let i=0;i<n;i++){const p=P[i],q=P[Math.max(0,i-1)],r=P[Math.min(n-1,i+1)],d=[r[0]-q[0],-(r[1]-q[1]),(r[2]||0)-(q[2]||0)],e=vsub(CAM3.eye,[p[0],-p[1],p[2]||0]),nn=vnorm(vcross(d,e)),u=i/(n-1),ww=w*(taper?1-u*.85:1);const x=_rv(p[0]+nn[0]*ww,p[1]-nn[1]*ww,(p[2]||0)+nn[2]*ww,p.u===undefined?(k===1?u:0):p.u,0,k,0,c,a),y=_rv(p[0]-nn[0]*ww,p[1]+nn[1]*ww,(p[2]||0)-nn[2]*ww,p.u===undefined?(k===1?u:0):p.u,1,k,0,c,a);if(pa>=0)_rq(pa,pb,x,y);pa=x;pb=y;}}
/* ---------------- weather ---------------- */
const WX=[];let _wxId='';
function weather(dt){if(!STG||!STG.weather||weather.off)return;const w=STG.weather,q=QUAL.lvl>=3?.45:QUAL.lvl>=1?.75:1;
  if(_wxId!==STG.id){_wxId=STG.id;WX.length=0;const mk=(k,n)=>{for(let i=0;i<n*q;i++)WX.push({k,x:rnd(700,-700),y:-rnd(520,0),z:k==='mist'?rnd(120,-620):rnd(260,-620),s:rnd(),v:rnd(1,.5),p:rnd(TAU)});};for(const k in w)if(typeof w[k]==='number'&&k!=='sparks')mk(k,w[k]);}
  const cx=cam.free?CAM3.at[0]:cam.x,t=VT.t;for(const p of WX){let c;switch(p.k){
      case'rain':p.y+=1500*p.v*dt;p.x-=330*dt;if(p.y>0){if(p.z>-240&&rnd()<.5)card('ring',{x:p.x,y:-.8,z:p.z,s:rnd(9,4),face:'g',c:'#a8c8e8',a:.32,e:.25,k:.8});p.y=-560;p.x=cx+rnd(760,-640);}card('rain',{x:p.x,y:p.y,z:p.z,d:[-22*p.v*1.4,100*p.v*1.1,0],sy:.75,c:'#a8c8e8',a:.3,k:.9});break;
      case'embers':p.y-=(26+44*p.v)*dt;p.x+=(Math.sin(t*1.4+p.p)*30+34)*dt;if(p.y<-540){p.y=0;p.x=cx+rnd(720,-720);}card('glow',{x:p.x,y:p.y,z:p.z,s:2.2+p.s*2.4,c:'#ff8a30',c2:'#ffe0a0',a:.55+.45*Math.sin(t*5*p.v+p.p),k:3});break;
      case'ash':p.y+=(18+22*p.v)*dt;p.x+=(Math.sin(t+p.p)*22+26)*dt;if(p.y>0){p.y=-540;p.x=cx+rnd(720,-720);}card('shard',{x:p.x,y:p.y,z:p.z,s:1.5+p.s*1.6,an:t*p.v+p.p,c:'#5a4844',c2:'#2a2020',add:0,sd:p.s,a:.8});break;
      case'leaves':case'petals':{const pe=p.k==='petals';p.y+=(34+34*p.v)*dt;p.x+=(Math.sin(t*1.7+p.p)*46-34)*dt;p.z+=Math.cos(t*1.2+p.p)*24*dt;if(p.y>-1){p.y=-540;p.x=cx+rnd(760,-640);}const a=t*2*p.v+p.p;card('petal',{x:p.x,y:p.y,z:p.z,sx:3.4+p.s*2.6,sy:(2.6+p.s*2)*Math.abs(Math.cos(a*1.3))+.4,an:a,c:pe?(p.s>.6?'#ff9cc4':'#ffd0e2'):(p.s>.5?'#4aa06a':'#8ab84a'),c2:pe?'#fff0f6':'#c8e08a',add:0});break;}
      case'fireflies':case'wisps':case'souls':{const wi=p.k!=='fireflies',C=p.k==='souls'?'#8cff6a':p.k==='wisps'?'#c88aff':STG.id==='marsh'?'#e0b0ff':'#c8ffb0';p.x+=Math.sin(t*.7*p.v+p.p)*22*dt;p.y=clamp(p.y+Math.cos(t*.9*p.v+p.p*2)*18*dt-(p.k==='souls'?22*dt:0),-430,-14);if(p.k==='souls'&&p.y<=-428)p.y=-14;const a=.35+.65*Math.pow(.5+.5*Math.sin(t*1.6*p.v+p.p*3),2),s=wi?9+p.s*7:3;card('glow',{x:p.x,y:p.y,z:p.z,s,c:C,c2:'#ffffff',a,k:wi?1.5:2.6});if(wi)card('flame',{x:p.x,y:p.y-s*.7,z:p.z,sx:s*.6,sy:s*1.5,face:'up',c:C,a:a*.5,k:1.3,sd:p.s});break;}
      case'motes':p.x+=(Math.sin(t*.5+p.p)*12+8)*dt;p.y+=Math.cos(t*.4+p.p)*9*dt;card('glow',{x:p.x,y:p.y,z:p.z,s:1.6+p.s*1.8,c:'#ffe8c0',a:.25+.35*Math.sin(t*p.v+p.p),k:1.6});break;
      case'mist':p.x+=(9+10*p.v)*dt;card('smoke',{x:p.x,y:-24-p.s*26,z:p.z,sx:190+p.s*90,sy:46+p.s*26,face:'up',c:STG.D.haze,c2:'#ffffff',a:.11,add:.3,sd:p.s,k:.5});break;}
    if(p.x<cx-780)p.x+=1540;else if(p.x>cx+780)p.x-=1540;}
  if(w.sparks&&rnd()<dt*1.4){const x=cx+rnd(600,-600),y=-rnd(420,180);for(let i=0;i<16;i++)pt({x,y,z:rnd(-300,-420),vx:rnd(260,-260),vy:rnd(120,-240),l:rnd(1,.4),s:rnd(3,1.4),c:'#ffb050',t:'spark',g:900});}}
/* ---------------- step and draw ---------------- */
function updFX(dt){
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.l-=dt;if(p.l<=0){parts[i]=parts[parts.length-1];parts.pop();continue;}
    p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const d=Math.pow(p.dr,dt);p.vx*=d;p.vz*=d;if(p.t==='dust'||p.t==='smoke'||p.t==='petal')p.vy*=d;p.r+=p.vr*dt;
    if(p.y>0&&p.t!=='smoke'){p.y=0;if(p.t==='rock'||p.t==='spark'){p.vy*=-.36;p.vx*=.6;p.vz*=.6;p.vr*=.5;}else p.vy=0;}}
  for(let i=effs.length-1;i>=0;i--){const e=effs[i];e.t+=dt;if(e.t>=e.l){effs.splice(i,1);continue;}if(e.f)e.f(e,e.t/e.l,dt);}
  for(let i=CALL.length-1;i>=0;i--){CALL[i].t+=dt;if(CALL[i].t>1.3)CALL.splice(i,1);}
}
/* build this frame's cards */
let SCENEFX=null;   // menus hang their own light here
const PROPQ=[];   // small solid things drawn this frame: [mesh, matrix]
function fxFrame(dt,actors){
  FXQ.n=FXQ.nd=FXQ.ns=0;RIB.n=RIB.ni=0;PROPQ.length=0;const imp=POST.imp;weather(FRAMEDT);
  // contact shadows: a soft dark under every foot, whatever the light is doing
  for(const f of actors)if(f.alpha>0&&f.rig&&!f.noShadow){const h=Math.max(0,-(f.y+(f.ry||0))),k=1/(1+h/160),lie=f.st==='down'||f.st==='ko';card('glow',{x:f.rig.x,y:-.7,z:f.z||0,sx:(lie?120:62)*f.ch.h*f.ch.w*k,sy:30*k,face:'g',c:'#000000',c2:'#000000',a:.62*k,add:0,dec:1});}
  for(const p of parts){const a=clamp(p.l/p.m,0,1);switch(p.t){
      case'spark':{const L=.024+.012*a;card('spark',{x:p.x,y:p.y,z:p.z,d:[-p.vx*L,-p.vy*L,-p.vz*L],sy:Math.max(.7,p.s*.62*a),c:p.c,k:2.6,e:.4,a:Math.min(1,a*1.6)});break;}
      case'ember':case'orb':card('glow',{x:p.x,y:p.y,z:p.z,s:p.s*(1.5+.3*Math.sin(p.r*5)),c:p.c,a,k:2.6});break;
      case'dust':{const q=STG?STG.D.haze:'#998877';card('smoke',{x:p.x,y:p.y-p.s*.3,z:p.z,s:p.s*(2.1-a),an:p.r*.2,c:'#3a3230',c2:q,add:0,a:a*.34,t:1-a,sd:p.sd});break;}
      case'smoke':card('smoke',{x:p.x,y:p.y,z:p.z,s:p.s*(1.9-a*.9),an:p.r*.12,c:p.c,c2:p.c2,add:p.ad||0,a:Math.min(1,a*2)*p.al,t:1-a,sd:p.sd,k:p.k||1});break;
      case'rock':card('shard',{x:p.x,y:p.y-p.s*.4,z:p.z,s:p.s*1.25,an:p.r,c:p.c||'#6a5c56',c2:p.c?'#000000':'#2c2422',add:0,a:Math.min(1,a*3),sd:p.sd});break;
      case'petal':case'leaf':card('petal',{x:p.x,y:p.y,z:p.z,sx:p.s,sy:p.s*(.25+.55*Math.abs(Math.cos(p.r*1.4))),an:p.r,c:p.c,c2:p.c2||p.c,add:0,a:Math.min(1,a*2)});break;}}
  for(const e of effs){const p=clamp(e.t/e.l,0,1);
    if(e.kind==='_bend'){bend(e.x,e.y,_r2(e.s,p),(e.amt||1)*(1-p),e.bk||0,e.w||.45,e.z);continue;}
    if(e.kind==='_bolt'){const fl=p<.25||hash((e.t*60|0)+e.p.length)>.3;if(fl)ribLine(e.p,e.c,e.w*(1-p*.6),2,1-p*.7,0);continue;}
    if(e.kind==='_draw'){e.draw(e,p);continue;}
    const o={x:e.x,y:e.y,z:e.z,face:e.face,an:e.an,c:e.c,c2:e.c2,k:e.k,add:e.add,sd:e.sd0,e:e.e,push:e.push,dec:e.dec,flip:e.flip,t:e.hold||e.kind==='arc'||e.kind==='spiral'||e.prog?p:e.t0!==undefined?e.t0:p,a:e.a===undefined?(1-p)*(1+p*.6):Array.isArray(e.a)?lerp(e.a[0],e.a[1],p):e.a};
    if(e.d0){const g=e.mid?1:E.o(Math.min(1,p*1.6)),q=e.mid?1-p*.5:1-p,d=vmul(e.d0,e.mid?1:(.25+.75*q)),s0=e.mid?-.5:g*.55;o.x=e.x+d[0]*0+e.d0[0]*s0;o.y=e.y+e.d0[1]*s0;o.z=(e.z||0)+e.d0[2]*s0;o.d=d;o.sy=e.sy*(1-p);}
    else if(e.sx!==undefined){o.sx=_r2(e.sx,p,e.ez);o.sy=_r2(e.sy,p,e.ez);}else o.s=_r2(e.s,p,e.ez);
    card(e.kind,o);}
  for(const f of actors){if(f.alpha<=0)continue;const col=f.trailC||f.ch.col;if(f.wtr&&f.wtr.length>1)ribBlade(f.wtr,col,f.wtr[0].k?.13:.17);if(f.wt2&&f.wt2.length>1)ribBlade(f.wt2,col,.17);
    if(f.eyeTr)for(const T of f.eyeTr)if(T.length>2)ribLine(T.map(q=>Object.assign([q.x,q.y,q.z],{u:clamp((gameT-q.t)/.22,0,1)})),col,2.1*f.ch.h,1,.85,1);
    if(f.ch.aura&&dt>0&&rnd()<dt*26*(f.auraK||.6))pt({x:f.x+rnd(40,-40),y:f.y+f.ry-rnd(180,10),vx:rnd(20,-20),vy:-rnd(220,80),l:rnd(.7,.35),s:rnd(2.4,1),c:rnd()<.5?'#ffffff':'#a9c6ff',t:'spark',g:-60,dr:.5});
    if(f.ex>0){f.ex-=dt;if(rnd()<.8)pt({x:f.x+rnd(30,-30),y:f.y+f.ry-rnd(170,10),z:rnd(24,-24),vx:-f.face*rnd(120,20),vy:-rnd(140,20),l:rnd(.5,.2),s:rnd(4,1.6),c:f.ch.col,t:'orb',g:-80});glowLight(f.x,f.y-100,f.ch.col,280,1.4,60);}}
  if(typeof PROJ!=='undefined')for(const p of PROJ)if(p.fx)p.fx(p,dt);
  if(SCENEFX)SCENEFX(dt);
  if(typeof CINE!=='undefined'&&CINE){const sh=CINE.shots[CINE.i];if(sh.fx)sh.fx(CINE.S,CINE.t,Math.min(1,CINE.t/sh.d),dt);}
}
function _inst(B,n,P){gl.bindVertexArray(FXQ.vao);gl.bindBuffer(gl.ARRAY_BUFFER,FXQ.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,B,0,n*FXS);useProg(P);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);}
function fxDecals(){for(const q of PROPQ)drawMoved(PG.st,q[0],q[1]);if(!FXQ.nd)return;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.disable(gl.CULL_FACE);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-4);_inst(FXQ.dec,FXQ.nd,PG.fx);gl.disable(gl.POLYGON_OFFSET_FILL);gl.depthMask(true);gl.disable(gl.BLEND);}
function fxDraw(){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.disable(gl.CULL_FACE);
  if(FXQ.n){// smoke and solids first, light on top
    const B=FXQ.d,n=FXQ.n;if(!fxDraw.t)fxDraw.t=new Float32Array(B.length);const T=fxDraw.t;let j=0;for(const pass of[0,1])for(let i=0;i<n;i++)if((B[i*FXS+16]>.5?1:0)===pass){T.set(B.subarray(i*FXS,(i+1)*FXS),j*FXS);j++;}_inst(T,n,PG.fx);}
  if(RIB.ni){gl.bindVertexArray(RIB.vao);gl.bindBuffer(gl.ARRAY_BUFFER,RIB.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,RIB.f,0,RIB.n*11);gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER,0,RIB.i,0,RIB.ni);useProg(PG.rib);gl.drawElements(gl.TRIANGLES,RIB.ni,gl.UNSIGNED_SHORT,0);}
  gl.bindVertexArray(null);gl.depthMask(true);gl.disable(gl.BLEND);}
function fxDistort(){if(!FXQ.ns)return;gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.disable(gl.CULL_FACE);_inst(FXQ.dis,FXQ.ns,PG.fxD);gl.disable(gl.BLEND);gl.bindVertexArray(null);}
/* small solid props: built once, drawn where asked */
const PROPS={},PROPB={};   // PROPB: name -> how to build it, for props that belong to one ultimate
function prop(name,M){if(!GLOK)return;let m=PROPS[name];if(!m){const B=new MeshB(),mt=(g)=>[1,g||.3,0,0];
    if(name==='kunai'){B.put(GEO.blade([[-4,0,1,1],[2,0,4.4,1.2],[22,0,.1,.1]]),null,vc('#b9d6e4'),mt(1));B.put(GEO.tube([[-18,0,0,1.2],[-4,0,0,1.2]],6),null,vc('#1a2030'),mt());B.put(GEO.lathe([[2.4,-.7],[3.8,0],[2.4,.7]],10),M4.trs(-21,0,0,PI/2),vc('#8fa8b8'),mt(1));}
    else if(name==='log'){B.put(GEO.tube([[0,-42,0,15],[0,-20,0,14],[0,10,0,14.6],[0,42,0,13.6]],12),null,(p)=>{const k=.7+.3*hash(Math.round(Math.atan2(p[2],p[0])*4));return[.42*k,.28*k,.17*k,0];},mt(.05));for(const y of[42.4,-42.4])B.put(GEO.lathe([[0,0],[6,0],[13.4,0]],14),M4.trs(0,y,0,y<0?PI:0),(p)=>{const r=Math.hypot(p[0],p[2]);return(r%5<2.5)?[.78,.6,.4,0]:[.62,.44,.28,0];},mt(0));B.put(GEO.tube([[10,6,0,5],[24,16,4,3.4]],7),null,vc('#5a3c26'),mt(0));}
    else if(name==='thorn'){B.put(GEO.tube([[0,-6,0,9],[3,36,2,7.4],[-3,86,-2,5],[5,130,2,2.6],[9,164,0,.2]],7),null,(p)=>vc(p[1]>120?'#8a4ab8':'#33203f'),mt(.4));for(let i=0;i<6;i++)B.put(GEO.lathe([[2.4,0],[.1,13]],5),M4.trs((i%2?5:-5),24+i*20,0,0,i,i%2?-1.1:1.1),vc('#5a3470'),mt(.4));}
    else if(name==='hand'){const c=vc('#1a0f28');B.put(GEO.tube([[0,-20,0,22,17],[2,60,0,16,13],[-2,130,0,15,11],[0,170,0,24,11],[0,196,0,26,9]],10),null,c,mt(.2));for(let i=0;i<4;i++){const x=-20+i*13,l=[58,72,70,54][i];B.put(GEO.tube([[x,188,0,6.6],[x*1.25,188+l*.45,12,6],[x*1.2,188+l*.8,30,5],[x*1.05,188+l*.86,46,3.4],[x,188+l*.74,58,.3]],7),null,(p)=>p[2]>44?vc('#b65cff',.5):c,mt(.3));}B.put(GEO.tube([[22,160,0,7],[42,186,10,6],[44,208,28,4],[36,216,40,.3]],7),null,c,mt(.3));}
    else if(PROPB[name])PROPB[name](B,mt);
    m=PROPS[name]=B.bake();}
  PROPQ.push([m,M]);}
