
/* =======================================================================
   STAGES — eight places, each built as a set with real depth: a sky, a
   ground that answers light, things standing in it near and far, weather,
   and its own light and colour grade. The fight runs along z = 0.
   ======================================================================= */
const VS_STAGE=`layout(location=0) in vec3 aP;layout(location=1) in vec4 aN;layout(location=2) in vec4 aC;layout(location=3) in vec4 aM;out vec3 vW,vN;out vec4 vC,vM;
void main(){vW=aP;float s=aM.w;if(s>0.){float t=uTime*1.5+aP.x*.011+aP.z*.017;vW.x+=(sin(t)+sin(t*2.3+aP.z*.05)*.5)*s*s*16.*uKeyC.w;vW.z+=cos(t*1.3)*s*s*7.*uKeyC.w;}vN=aN.xyz;vC=aC;vM=aM;
#ifdef SHADOW
gl_Position=uSh*vec4(vW,1.);
#else
gl_Position=uVP*vec4(vW,1.);
#endif
}`;
const FS_STAGE=`in vec3 vW,vN;in vec4 vC,vM;out vec4 o;uniform vec4 uK;${GLSL_NOISE}${GLSL_LIT}
// in a film the scenery between the lens and the actors steps aside
void main(){if(uK.y>0.&&vW.y>2.&&distance(uCam.xyz,vW)<uK.y)discard;vec3 N=normalize(vN),Vd=normalize(uCam.xyz-vW);bool leaf=vM.z>.5;if(dot(N,Vd)<0.&&leaf)N=-N;vec3 a=pow(vC.rgb,vec3(2.2));float em=vC.a;
 float n=fbm3(vW*vec3(.035,.05,.035));a*=.72+.56*n;
 vec3 L=normalize(uKeyD.xyz);float sh=shadowAt(vW,N),h=dot(N,L)*.5+.5;float lit=smoothstep(.46,.6,h+(n-.5)*.12)*sh;
 vec3 amb=mix(uAmbG.rgb,uAmbS.rgb,N.y*.5+.5)*(.55+.45*vM.x);vec3 c=a*amb+a*uKeyC.rgb*lit*.92;
 if(leaf)c+=a*uKeyC.rgb*pow(max(dot(-Vd,L),0.),2.)*.9*sh+a*uRimC.rgb*pow(max(dot(-Vd,normalize(uRimD.xyz)),0.),3.)*.8;
 c+=a*points(vW,N,.3)*1.1;float f=1.-max(dot(N,Vd),0.);c+=uRimC.rgb*a*smoothstep(.55,.8,f)*max(dot(N,normalize(uRimD.xyz))+.2,0.)*.9;
 float sp=pow(max(dot(N,normalize(L+Vd)),0.),40.);c+=uKeyC.rgb*sp*vM.y*sh*1.2;
 c*=.74;c=mix(c,a*(1.+2.3*uK.x),em);o=vec4(fogged(c,vW),1.);}`;
const VS_GROUND=`layout(location=0) in vec3 aP;out vec3 vW;void main(){vW=aP;gl_Position=uVP*vec4(aP,1.);}`;
/* the floor. uG: type, wetness, reflection on/off, glow; three colours */
const FS_GROUND=`in vec3 vW;out vec4 o;uniform vec4 uG,uC0,uC1,uC2,uV,uHz;uniform sampler2D uRf;${GLSL_NOISE}${GLSL_LIT}
vec2 tile(vec2 p,vec2 s,float g){p.x+=step(1.,mod(p.y/s.y,2.))*s.x*.5;vec2 q=abs(fract(p/s)-.5)*s;float e=min(s.x*.5-q.x,s.y*.5-q.y);return vec2(smoothstep(0.,g,e),h21(floor(p/s)));}
void main(){vec2 p=vW.xz;float ty=uG.x;vec3 a;vec3 N=vec3(0.,1.,0.);float gl=.1,em=0.;vec3 ec=vec3(0.);float n=fbm2(p*.012),n2=fbm2(p*.06+7.);float dist=length(uCam.xyz-vW),dt=1.-smoothstep(500.,1900.,dist);
 if(ty<.5){vec2 t=tile(p,vec2(150.,92.),3.4);a=mix(uC1.rgb,uC0.rgb,t.x)*(.74+.4*t.y+.35*(n2-.5));a=mix(a,uC2.rgb,smoothstep(.56,.74,n)*.6);N.xz+=(vec2(vn2(p*.09),vn2(p*.09+31.))-.5)*.1*dt;gl=.5+.3*t.y;}
 else if(ty<1.5){float g=fbm2(p*vec2(.05,.09)+3.);a=mix(uC0.rgb,uC1.rgb,smoothstep(.35,.65,n));a=mix(a,uC2.rgb,smoothstep(.5,.75,g)*.55);a*=.78+.44*n2;float tr=smoothstep(200.,40.,abs(p.y+10.+sin(p.x*.004)*30.));a=mix(a,uC2.rgb*(.8+.4*n2),tr*.55);N.xz+=(vec2(vn2(p*.05),vn2(p*.05+31.))-.5)*.35*dt;}
 else if(ty<2.5){float w=46.;float k=p.y/w;float id=floor(k);float e=abs(fract(k)-.5);float gr=fbm2(vec2(p.x*.012+id*7.,p.y*.35));a=mix(uC0.rgb,uC1.rgb,gr)*(.76+.4*h11(id));a*=1.-.65*smoothstep(.46,.5,e);float j=abs(fract((p.x+h11(id)*400.)/420.)-.5);a*=1.-.5*smoothstep(.496,.5,j);gl=.45;N.z+=(gr-.5)*.12*dt;}
 else if(ty<3.5){float t=uTime;vec2 w=vec2(vn2(p*.02+t*.22)+.5*vn2(p*.06-t*.3),vn2(p*.02+40.-t*.2)+.5*vn2(p*.06+9.+t*.26))-.75;N.xz+=w*.16;a=mix(uC0.rgb,uC1.rgb,n);gl=1.;float mud=smoothstep(.55,.72,n);a=mix(a,uC2.rgb,mud*.85);gl=mix(1.,.1,mud);}
 else{vec2 t=tile(p,vec2(210.,210.),5.);a=mix(uC1.rgb,uC0.rgb,t.x)*(.8+.3*t.y);float cr=1.-smoothstep(.0,.05,abs(n-.5));float cr2=1.-smoothstep(.0,.03,abs(fbm2(p*.02+91.)-.5));em=max(cr*.9,cr2*.7)*smoothstep(200.,520.,abs(p.y+30.))+(1.-t.x)*.0;ec=uC2.rgb;gl=.55;N.xz+=(vec2(vn2(p*.11),vn2(p*.11+31.))-.5)*.12*dt;}
 a=pow(a,vec3(2.2));N=normalize(N);vec3 Vd=normalize(uCam.xyz-vW),L=normalize(uKeyD.xyz);float sh=shadowAt(vW,vec3(0.,1.,0.));float wet=uG.y*gl;
 vec3 amb=mix(uAmbG.rgb,uAmbS.rgb,.82);vec3 c=a*mix(1.,.62,wet)*(amb+uKeyC.rgb*sh*max(dot(N,L),0.)*1.25)+a*points(vW,N,.5)*1.3;
 float sp=pow(max(dot(N,normalize(L+Vd)),0.),mix(20.,160.,wet));c+=uKeyC.rgb*sp*sh*mix(.08,1.3,wet);
 float fr=pow(1.-max(dot(N,Vd),0.),4.);vec3 rf=uFogC.rgb*.9+uHaze.rgb*.12;if(uG.z>.5){vec2 q=gl_FragCoord.xy/uMisc.xy+N.xz*vec2(.35,.6)*.6;rf=texture(uRf,clamp(q,.002,.998)).rgb;}
 c=mix(c,rf,clamp((.12+.88*fr)*wet*uG.w,0.,.92));c+=ec*em*(2.2+sin(uTime*1.7+n*20.)*.6);
 c=fogged(c,vW);float hz=smoothstep(700.,2600.,dist);o=vec4(mix(c,uHz.rgb,hz*hz*uHz.a),1.);}`;
const FS_SKY=`in vec2 vUV;out vec4 o;uniform mat4 uIV;uniform vec4 uSk[7];uniform vec4 uSu,uSuC,uCl,uClC,uClD,uSt;${GLSL_NOISE}
void main(){vec4 a=uIV*vec4(vUV*2.-1.,-1.,1.),b=uIV*vec4(vUV*2.-1.,1.,1.);vec3 d=normalize(b.xyz/b.w-a.xyz/a.w);float h=clamp(1.-d.y*uSt.w,0.,1.);vec3 c=uSk[0].rgb;for(int i=1;i<7;i++)c=mix(c,uSk[i].rgb,smoothstep(uSk[i-1].a,uSk[i].a,h));
 vec3 S=normalize(uSu.xyz);float m=dot(d,S);
 if(uSt.x>0.&&d.y>0.){vec2 q=d.xz/(d.y+.35)*42.;vec2 i=floor(q);float r=h21(i);vec2 f=fract(q)-.5-(vec2(h21(i+3.),h21(i+7.))-.5)*.6;float s=smoothstep(.985-.02*uSt.x,1.,r)*smoothstep(.09,.0,length(f))*(.6+.4*sin(uTime*2.+r*90.));c+=vec3(.9,.95,1.)*s*1.6*smoothstep(.05,.4,d.y);}
 float g=acos(clamp(m,-1.,1.));float disc=smoothstep(uSu.w,uSu.w*.965,g);vec3 dc=uSuC.rgb;if(uSt.y>.5){vec3 r=normalize(cross(S,vec3(0.,1.,0.)));vec2 q=vec2(dot(d,r),d.y-S.y)/uSu.w;float cr=fbm2(q*2.6+4.);dc*=.72+.5*cr;}
 c+=uSuC.rgb*(exp(-g*6.)*.3+exp(-g*20.)*.42)*uSuC.a;c=mix(c,dc*(uSt.y>.5?1.25:1.7),disc*step(.001,uSu.w));
 if(uCl.x>0.&&d.y>-.02){vec2 q=d.xz/(d.y+.16)*uCl.y+vec2(uTime*uCl.z,0.);float n=fbm2(q)+.35*fbm2(q*3.1+5.)-.17;float k=smoothstep(1.-uCl.x,1.-uCl.x+.28,n)*smoothstep(-.02,.12,d.y);float e=fbm2(q+S.xz*.22)-fbm2(q);vec3 cc=mix(uClD.rgb,uClC.rgb,clamp(.42+e*3.2+pow(max(m,0.),4.)*.6,0.,1.));c=mix(c,cc,k*uCl.w);}
 o=vec4(c,1.);}`;
let STG=null;const STGC={};
function initStage(){PG.st=mkProg(VS_STAGE,FS_STAGE);PG.stD=mkProg(VS_STAGE,FS_SHD.replace('in vec3 vW,vN,vB,vBN;','in vec3 vW,vN;'),'SHADOW');PG.gr=mkProg(VS_GROUND,FS_GROUND);PG.sky=mkProg(VS_FS,FS_SKY);}
/* ---------------- set building ---------------- */
class SetB{
  constructor(seed){this.M=new MeshB();this.N=new MeshB();this.sd=seed||1;this.mv=[];this.fires=[];}
  r(a=1,b=0){this.sd=(this.sd*16807+7)%2147483647;return b+this.sd/2147483647*(a-b);}
  put(g,m,c,o){o=o||{};(o.far?this.N:this.M).put(g,m,typeof c==='function'?c:vc(c,o.e),typeof o.mt==='function'?o.mt:[o.ao===undefined?1:o.ao,o.g||0,o.leaf?1:0,o.sw||0]);return this;}
  box(x,y,z,w,h,d,c,o){o=o||{};return this.put(GEO.box(w,h,d,o.bev===undefined?Math.min(w,h,d)*.08:o.bev),M4.trs(x,y+h/2,z,o.rx,o.ry,o.rz),c,o);}
  cyl(x,y,z,r0,r1,h,c,o){o=o||{};return this.put(GEO.lathe([[0,0],[r0,0],[r1,h],[0,h]],o.seg||10,o.flat),M4.trs(x,y,z,o.rx,o.ry,o.rz),c,o);}
  lathe(x,y,z,p,c,o){o=o||{};return this.put(GEO.lathe(p,o.seg||12,o.flat),M4.trs(x,y,z,o.rx,o.ry,o.rz,o.s||1),c,o);}
  tube(p,c,o){o=o||{};return this.put(GEO.tube(p,o.seg||7),null,c,o);}
  rock(x,y,z,r,c,o){o=o||{};return this.put(GEO.rock(r,this.r(90),o.rough||.9,o.sy||.7),M4.trs(x,y,z,0,this.r(6),0,o.sx||1,1,o.sz||1),c,o);}
  /* a line of hills or mountains */
  ridge(z,y0,amp,wl,seed,c,o){o=o||{};const P=[],N=[],I=[],n=90,W=o.w||5200;for(let i=0;i<=n;i++){const x=-W/2+i/n*W,u=x/wl+seed*13.7,h=y0+amp*(Math.pow(_n3(u,seed,1.5),1.4)*1.5+_n3(u*2.7,seed+4,2.5)*.5+_n3(u*7,seed+9,.5)*(o.jag||.16)-.55);P.push(x,Math.max(-20,h),z,x,-60,z+(o.d||60));N.push(0,.75,.66,0,.5,.86);if(i<n){const a=i*2;I.push(a,a+1,a+2,a+2,a+1,a+3);}}return this.put({P,N,I},null,c,{far:1});}
  /* grass, reeds: thin blades that lean with the wind */
  grass(n,x0,x1,z0,z1,h,c0,c1,o){o=o||{};const a=vc(c0),b=vc(c1),M=this.M;for(let i=0;i<n;i++){const x=this.r(x1,x0),z=this.r(z1,z0);if(o.skip&&o.skip(x,z))continue;const hh=h*this.r(1.25,.6),an=this.r(PI),w=(o.w||2.2)*this.r(1.2,.7),dx=Math.cos(an)*w,dz=Math.sin(an)*w,lx=this.r(.35,-.35)*hh,lz=this.r(.2,-.2)*hh,k=this.r(1.25,.75),A=[a[0]*k,a[1]*k,a[2]*k,0],Bc=[b[0]*k,b[1]*k,b[2]*k,0],nn=[0,.8,.6];
      const v0=M.v([x-dx,0,z-dz],nn,A,[.5,0,1,0]),v1=M.v([x+dx,0,z+dz],nn,A,[.5,0,1,0]),v2=M.v([x-dx*.6+lx*.45,hh*.55,z-dz*.6+lz*.45],nn,Bc,[.8,0,1,.3]),v3=M.v([x+dx*.6+lx*.45,hh*.55,z+dz*.6+lz*.45],nn,Bc,[.8,0,1,.3]),v4=M.v([x+lx,hh,z+lz],nn,Bc,[1,0,1,.55]);M.t(v0,v1,v2);M.t(v1,v3,v2);M.t(v2,v3,v4);}return this;}
  /* a cloud of leaves round a point */
  leaves(cx,cy,cz,rx,ry,rz,n,sz,cols,o){o=o||{};const M=this.M;for(let i=0;i<n;i++){const u=this.r(1,-1),t=this.r(TAU),q=Math.sqrt(1-u*u),R=Math.pow(this.r(),.42),x=cx+q*Math.cos(t)*rx*R,y=cy+u*ry*R,z=cz+q*Math.sin(t)*rz*R,nn=vnorm([q*Math.cos(t)/rx*50,u/ry*50+.25,q*Math.sin(t)/rz*50]),s=sz*this.r(1.4,.6),a=vnorm([this.r(1,-1),this.r(.7,-.7),this.r(1,-1)]),b=vnorm(vcross(a,vadd(nn,[this.r(.8,-.8),this.r(.8,-.8),this.r(.8,-.8)]))),c=vc(cols[this.r(cols.length)|0]),k=.62+.38*(u*.5+.5)*(.4+.6*R)+this.r(.15),C=[c[0]*k,c[1]*k,c[2]*k,o.e||0],mt=[.5+.5*R,0,1,o.sw===undefined?.32:o.sw];
      const e=(p,q2)=>[x+a[0]*p*s+b[0]*q2*s,y+a[1]*p*s+b[1]*q2*s,z+a[2]*p*s+b[2]*q2*s];const v0=M.v(e(-1,0),nn,C,mt),v1=M.v(e(0,-.55),nn,C,mt),v2=M.v(e(1,0),nn,C,mt),v3=M.v(e(0,.55),nn,C,mt);M.t(v0,v1,v2);M.t(v0,v2,v3);}return this;}
  /* a tree: a trunk that forks, returning where the twigs end */
  tree(x,z,h,r,c,o){o=o||{};const tips=[],go=(p,d,len,rad,dep)=>{const n=4,pts=[[...p,rad]];let q=p.slice(),dd=d;for(let i=1;i<=n;i++){dd=vnorm([dd[0]+this.r(o.tw||.3,-(o.tw||.3)),dd[1]+this.r(.16,-.08)+(o.lift||0),dd[2]+this.r(o.tw||.3,-(o.tw||.3))]);q=vadd(q,dd,len/n);pts.push([q[0],q[1],q[2],rad*(1-i/n*.42)]);}
        this.tube(pts,c,{seg:dep?5:9});if(dep>=(o.dep||3)){tips.push(q);return;}const k=dep?2+(this.r()<.35?1:0):o.fork||3;for(let i=0;i<k;i++){const a=i/k*TAU+this.r(1.2),s=o.spread||.75;go(q,vnorm([dd[0]+Math.cos(a)*s,dd[1]*.8+.12,dd[2]+Math.sin(a)*s]),len*this.r(.8,.6),rad*.56,dep+1);}};
    go([x,-6,z],[o.lx||0,1,0],h*.42,r,0);return tips;}
  lantern(x,z,s,c,glow){const S_=s||1;this.box(x,0,z,34*S_,9*S_,34*S_,c).cyl(x,9*S_,z,8*S_,7*S_,44*S_,c,{seg:8}).box(x,53*S_,z,30*S_,7*S_,30*S_,c).box(x,60*S_,z,20*S_,20*S_,20*S_,glow,{e:1}).lathe(x,78*S_,z,[[0,14],[5,9],[24,0],[22,-3],[0,-3]],c,{seg:4,flat:1,ry:PI/4,s:S_});for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]])this.box(x+a*10*S_,60*S_,z+b*10*S_,4*S_,20*S_,4*S_,c);this.fires.push([x,-70*S_,z,glow,230*S_,1.1]);return this;}
}
/* each stage: light (key/amb/rim/fog), sky stops, ground, grade, weather, and what stands there */
const STAGES={
 dusk:{name:'ASHFIELD',haze:'#ff8a44',grd:[1,.1,'#3a2a26','#241a1c','#54382c'],weather:{embers:60,ash:34},
  sky:[['#160a1e',0],['#3a1024',.25],['#7c1c1c',.48],['#c4401e',.66],['#f0702c',.8],['#ff9c4c',.91],['#ffc07a',1]],sun:[[.16,.1,-1],.085,'#ffd49a',1.2],cloud:[.46,1.5,.006,.75,'#ff9a5a','#3a1420'],
  L:{keyD:[-.42,.5,.72],keyC:[1.05,.76,.55],ambS:[.4,.26,.32],ambG:[.26,.14,.12],rimD:[.25,.28,-.95],rimC:[2.5,1.15,.5],fogC:[.55,.17,.055],fogD:.0009,fogH:.0032,fogS:60,fogM:.82,haze:[1.5,.65,.24],hazeK:.5,wind:1.1,shadow:.8},
  G:{lo:[1.02,.94,1.06],mid:[1.04,.98,.94],hi:[1.04,1,.93],sat:1.08,exp:1,bloom:.8,shaft:.5},
  build(S){S.ridge(-2300,40,330,760,3,'#5a2620').ridge(-1500,0,190,520,7,'#40191a').ridge(-900,-10,80,380,11,'#2c1416');
   for(let i=0;i<9;i++)S.rock(S.r(1500,-1500),-14,S.r(-260,-820),S.r(70,26),'#2c1d1e',{sy:.5});
   // a field of dead men's swords, spears and banners
   const blade=(x,z,h,rz,rx)=>{S.put(GEO.blade([[-8,0,2.6,.9],[h*.72,0,2.2,.8]]),M4.mul(M4.trs(x,0,z,rx,S.r(6),rz),M4.trs(0,0,0,0,0,PI/2)),'#6a5a58',{g:.9});S.box(x+Math.sin(-rz)*h*.72,h*.7*Math.cos(rz),z,17,3.4,4,'#3a2a22',{rz});S.cyl(x+Math.sin(-rz)*h*.72,h*.72*Math.cos(rz),z,1.9,1.7,20,'#4a2018',{seg:6,rz,rx});};
   for(let i=0;i<54;i++){const z=i<14?S.r(-70,-150):S.r(-150,-760);blade(S.r(1350,-1350),z,S.r(100,58),S.r(.4,-.4),S.r(.25,-.25));}
   for(let i=0;i<16;i++){const x=S.r(1300,-1300),z=S.r(-130,-700),h=S.r(250,170),rz=S.r(.2,-.2);S.cyl(x,0,z,2.2,1.6,h,'#3a251c',{seg:6,rz});S.put(GEO.blade([[0,0,1,1],[6,0,4.4,1],[24,0,.1,.1]]),M4.mul(M4.trs(x-Math.sin(rz)*h,h*Math.cos(rz)-2,z,0,0,rz),M4.trs(0,0,0,0,0,PI/2)),'#8a7a76',{g:.9});}
   for(const[x,z,h,c]of[[-560,-240,330,'#7c1a18'],[-250,-430,380,'#5e1216'],[390,-300,350,'#7c1a18'],[760,-420,390,'#4a1418'],[-900,-380,360,'#5e1216'],[1080,-260,340,'#7c1a18']]){S.cyl(x,0,z,4,3,h,'#2c1a16',{seg:7,rz:.03});S.mv.push({k:'flag',x:x+3,y:h-6,z,w:74,h:h*.52,c,n:hash(x)});S.box(x+38,h-6,z,82,4,4,'#2c1a16');}
   for(const[x,z]of[[-640,-160],[620,-190],[180,-520]]){S.lathe(x,34,z,[[40,-3],[44,0],[40,3],[36,3],[36,-3],[40,-3]],'#33211b',{seg:18,rx:PI/2-.35,ry:S.r(1)});for(let i=0;i<4;i++)S.box(x,31,z,78,5,3,'#33211b',{rz:i*PI/4,rx:-.35});}
   for(const[x,z,h]of[[-1050,-420,520],[930,-560,600],[-330,-760,480]]){S.tree(x,z,h,22,'#1e1214',{tw:.42,dep:4,spread:.8,fork:3});}
   for(let i=0;i<5;i++)S.fires.push([S.r(1100,-1100),-10,S.r(-160,-500),'#ff6a20',200,.9]);
   for(let i=0;i<8;i++){const x=-900+i*250+S.r(60),z=S.r(-90,-150);S.rock(x,-4,z,S.r(26,14),'#2a1c1c');}
   for(const[x,z]of[[-1150,300],[1060,320]])for(let i=0;i<3;i++)blade(x+i*40,z+i*12,130,S.r(.35,-.35),0);}},
 bamboo:{name:'SILENT GROVE',haze:'#7fd6d0',grd:[1,.35,'#16302a','#0f221f','#3a4a40'],weather:{leaves:24,fireflies:26,mist:6},
  sky:[['#020a12',0],['#05202a',.3],['#0a3a42',.55],['#14585c',.75],['#267a78',.9],['#3a9690',1],['#3a9690',1.01]],sun:[[-.3,.42,-1],.085,'#eafffb',1.05,1],stars:1,cloud:[.3,1.2,.004,.4,'#8fd8d6','#0c2a34'],
  L:{keyD:[-.5,.72,.42],keyC:[.72,1,.98],ambS:[.2,.35,.4],ambG:[.08,.15,.15],rimD:[-.45,.5,-.8],rimC:[.85,2.1,2.1],fogC:[.035,.2,.19],fogD:.0016,fogH:.0036,fogS:70,fogM:.94,haze:[.35,.8,.8],hazeK:.35,wind:.85,shadow:.72},
  G:{lo:[.86,1,1.12],mid:[.95,1.03,1.03],hi:[.96,1.03,1],sat:1.04,exp:1.05,bloom:.95,shaft:.3},
  build(S){const stalk=(x,z,r,h)=>{const rz=S.r(.07,-.07),g=.75+S.r(.5),pts=[],n=Math.floor(h/46);for(let i=0;i<=n*2;i++){const y=(i>>1)*46+(i&1?41:0),b=Math.sin(y*.0016)*26*(S.sd%2?1:-1);pts.push([x+rz*y+b,y,z,r*(i&1?.93:1.05)*(1-y/h*.3)]);}
     const c=[.2*g,.42*g,.27*g,0],c2=[.34*g,.52*g,.3*g,0];S.tube(pts,(p,nn,t)=>(Math.floor(p[1]/46*2+.05)%2)?c:c2,{seg:8,g:.45});return[x+rz*h,h];};
   const L=['#3f8a5c','#2f6f4c','#6ab07a','#1f5240'];
   for(let i=0;i<30;i++){const x=-1250+i*86+S.r(50),z=S.r(-120,-230);stalk(x,z,S.r(12,8),900);S.leaves(x,S.r(560,380),z,90,120,70,46,17,L,{sw:.4});}
   for(let i=0;i<70;i++){const x=S.r(1700,-1700),z=S.r(-260,-900);stalk(x,z,S.r(12,8),1000);if(i%2)S.leaves(x,S.r(620,420),z,120,150,90,40,22,L,{sw:.4});}
   for(const x of[-1180,-930,980,1240])stalk(x,S.r(330,250),15,900);
   S.lantern(-430,-150,1.15,'#4a5a56','#bffff0').lantern(470,-165,1.15,'#4a5a56','#bffff0').lantern(-980,-190,1.05,'#4a5a56','#bffff0').lantern(1010,-190,1.05,'#4a5a56','#bffff0');
   // a small shrine gate deep in the trees
   for(const q of[1,-1])S.cyl(q*120,0,-430,13,11,330,'#8a2f2a',{seg:12}).box(q*120,0,-430,42,18,42,'#4a5a56');S.box(0,262,-430,300,17,20,'#8a2f2a').tube([[-196,342,-430,13,16],[-100,330,-430,14,17],[0,326,-430,14,17],[100,330,-430,14,17],[196,342,-430,13,16]],'#6e2320',{seg:6}).box(0,276,-430,34,48,12,'#2a2420');
   S.tube(Array.from({length:17},(_,i)=>[-120+i*15,246-Math.sin(i/16*PI)*26,-424,5.5]),'#d8cfa8',{seg:6});for(let i=0;i<4;i++)S.put(GEO.extrude([[0,0],[12,0],[12,-16],[20,-16],[20,-34],[8,-34],[8,-18],[0,-18]],1),M4.trs(-84+i*50,232-Math.sin((i+.7)/4*PI)*18,-416),'#f2f0e4',{sw:.2});
   for(let i=0;i<26;i++)S.rock(S.r(1300,-1300),-6,S.r(-70,-420),S.r(36,12),'#26403a',{sy:.55});for(let i=0;i<18;i++)S.put(GEO.lathe([[0,0],[S.r(58,36),0],[S.r(52,34),7],[0,8]],9),M4.trs(-1000+i*118,0,S.r(26,-26)-8,0,S.r(6)),'#46584f',{g:.3});
   S.grass(2600,-1500,1500,-520,-62,34,'#12332a','#3f8a62',{w:1.8}).grass(500,-1500,1500,170,360,40,'#0c241e','#2a6a50',{w:2});}},
 forge:{name:'THE CRUCIBLE',haze:'#ff7a22',grd:[4,.5,'#3a3230','#1a1312','#ff5a10'],weather:{embers:80,sparks:1},
  sky:[['#050202',0],['#0c0504',.3],['#1c0a06',.5],['#3a1408',.7],['#6a240c',.85],['#a23c10',.95],['#e0641a',1]],sun:[[0,.05,-1],0,'#ff7a22',.7],
  L:{keyD:[-.35,.75,.6],keyC:[.95,.72,.56],ambS:[.27,.2,.21],ambG:[.34,.15,.07],rimD:[.1,.12,-1],rimC:[3,1.15,.3],fogC:[.10,.028,.010],fogD:.0009,fogH:.0018,fogS:80,fogM:.7,haze:[1.2,.45,.1],hazeK:.12,wind:.3,shadow:.8},
  G:{lo:[1.04,.93,.94],mid:[1.05,.98,.92],hi:[1.04,1,.9],sat:1.1,exp:1,bloom:.95,shaft:0},
  build(S){const st='#4a3e3c',dk='#2a2220',ir='#4c4644';
   // the hall: columns, arches, a far wall and the furnace mouth in it
   for(let i=-5;i<=5;i++){const x=i*330+165;S.box(x,0,-560,96,26,96,dk).box(x,26,-560,70,520,70,st).box(x,520,-560,96,30,96,dk);for(let k=0;k<4;k++)S.box(x,90+k*120,-560,78,14,78,ir,{g:.7});
     const pts=[];for(let k=0;k<=12;k++){const a=k/12*PI;pts.push([x+165-Math.cos(a)*165,545+Math.sin(a)*120,-560,24,30]);}S.tube(pts,st,{seg:4});}
   S.box(0,0,-1160,4200,1400,80,'#241c1a');for(let i=-6;i<=6;i++)S.box(i*340,0,-1110,60,1200,50,dk);
   S.lathe(0,250,-1105,[[330,-30],[352,0],[330,30],[262,30],[262,-30],[330,-30]],ir,{seg:40,rx:PI/2,g:.8}).lathe(0,250,-1098,[[0,0],[264,0]],'#d8641c',{seg:36,rx:PI/2,e:.62});for(let i=-3;i<=3;i++)S.box(i*74,-10,-1086,20,520,18,'#1a1312',{g:.5});for(const y of[110,250,390])S.box(0,y,-1084,540,18,18,'#1a1312',{g:.5});
   for(let i=0;i<20;i++){const a=i/20*TAU;S.lathe(Math.cos(a)*341,250+Math.sin(a)*341,-1066,[[0,14],[10,10],[13,0]],'#6a5a52',{seg:8,rx:PI/2,g:.9});}
   for(const x of[-900,900]){S.lathe(x,0,-820,[[150,0],[190,60],[196,220],[160,250],[140,250],[150,220],[0,200]],ir,{seg:24,g:.7}).lathe(x,206,-820,[[0,0],[150,0]],'#ffa030',{seg:24,e:1});S.fires.push([x,-260,-780,'#ff7a22',620,1.6]);}
   S.fires.push([0,-260,-960,'#ff8a2a',1150,1.3]);
   // gears that turn, chains that hang
   for(const[x,y,z,r,s]of[[-520,560,-500,150,.25],[-330,660,-500,96,-.4],[560,600,-500,170,-.22],[800,470,-500,90,.42],[-1050,480,-640,190,.18]])S.mv.push({k:'gear',x,y,z,r,s});
   for(let i=0;i<13;i++){const x=S.r(1300,-1300),z=S.r(-200,-520),y0=S.r(620,330);for(let y=y0;y<900;y+=17)S.lathe(x,y,z,[[5.5,-2],[7.5,0],[5.5,2],[4,0],[5.5,-2]],'#3a3230',{seg:7,rx:PI/2,ry:((y/17)|0)&1?PI/2:0,s:1,g:.6});if(i%2)S.lathe(x,y0-20,z,[[0,-14],[10,-10],[13,0],[8,12],[0,14]],ir,{seg:8,g:.8});}
   // anvils, tongs, racks, coal
   for(const[x,z,ry]of[[-520,-170,.3],[540,-190,-.4],[1000,-150,.2],[-1040,-160,-.1]]){S.box(x,0,z,74,28,46,dk,{ry}).box(x,28,z,42,26,28,ir,{ry,g:.7}).box(x,54,z,104,24,36,ir,{ry,g:.9});S.put(GEO.lathe([[13,0],[10,18],[.4,42]],10),M4.mul(M4.trs(x,66,z,0,ry,0),M4.trs(-52,0,0,0,0,PI/2)),ir,{g:.9});}
   for(const x of[-260,300]){S.box(x,0,-230,170,60,60,'#3a2a20').box(x,60,-230,180,8,70,'#4a3626');for(let i=0;i<6;i++)S.put(GEO.blade([[0,0,3,1],[60+i*6,0,2.6,1]]),M4.mul(M4.trs(x-66+i*26,60,-216,0,0,.12),M4.trs(0,0,0,0,0,PI/2)),i%3?'#7a7470':'#ff7a2a',{g:.9,e:i%3?0:.8});}
   for(let i=0;i<40;i++)S.rock(S.r(1,-1)*140+(i%2?720:-740),S.r(20),S.r(-190,-330),S.r(22,9),i%7?'#1c1615':'#ff6a1a',{e:i%7?0:.75});
   for(const x of[-1220,1190])S.box(x,0,310,120,620,100,dk);}},
 monastery:{name:'HIGH TEMPLE',haze:'#ffd79a',grd:[0,.5,'#8a7462','#4c3c34','#a08468'],weather:{motes:40,leaves:9},
  sky:[['#2c3c70',0],['#5a5c98',.3],['#a0789a',.52],['#dc9684',.7],['#f8b67c',.84],['#ffd29c',.95],['#ffdcb0',1]],sun:[[-.13,.11,-1],.06,'#fff0cc',1.2],cloud:[.52,1.1,.005,.85,'#fff0d8','#a06a80'],
  L:{keyD:[-.5,.55,.68],keyC:[1.02,.84,.64],ambS:[.4,.37,.5],ambG:[.27,.2,.17],rimD:[-.18,.25,-.95],rimC:[2.4,1.7,.95],fogC:[.62,.36,.24],fogD:.0006,fogH:.0014,fogS:160,fogM:.84,haze:[1,.72,.4],hazeK:.35,wind:1.25,shadow:.78},
  G:{lo:[1,.95,1.06],mid:[1.03,1,.96],hi:[1.02,1,.95],sat:1.04,exp:.92,bloom:.7,shaft:.55},
  build(S){const red='#b23a2a',wd='#5a3526',roof='#2f4a58',gd='#e0b04a',stn='#8a7a6c';S.ridge(-3000,-260,760,900,2,'#8a7a9a').ridge(-2200,-300,520,700,6,'#6e6284').ridge(-1500,-380,420,560,9,'#54506e');
   for(let i=0;i<46;i++)S.leaves(S.r(2600,-2600),-S.r(120,60),S.r(-760,-2300),S.r(420,220),S.r(70,34),S.r(220,120),46,S.r(90,46),['#fff2e0','#ffe0c8','#f4d0c8'],{sw:.05,e:.12});
   // the terrace edge and its posts
   S.box(0,-60,-330,4200,60,24,stn);for(let i=-12;i<=12;i++){const x=i*130;S.box(x,0,-318,20,66,20,red).lathe(x,66,-318,[[0,14],[7,9],[9,3],[6,0],[0,0]],gd,{g:.9});if(i<12)S.box(x+65,44,-318,130,8,9,red).box(x+65,22,-318,130,6,7,red);}
   // roofs that curl at the corners
   const pag=(x,z,n,w0,h0)=>{let y=0,w=w0;S.box(x,-20,z,w*1.35,50,w*1.35,stn);y=30;for(let f=0;f<n;f++){const h=h0*(1-f*.06);S.box(x,y,z,w,h,w,'#a8987c');for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]])S.box(x+a*w*.5,y,z+b*w*.5,12,h,12,red);for(let k=-1;k<=1;k++)S.box(x+k*w*.28,y+h*.18,z+w*.5+1,w*.17,h*.56,3,k?wd:'#ffcf7a',{e:k?0:.85});y+=h;
       const R=w*1.02,g={P:[],N:[],I:[]},nn=14;for(let s=0;s<4;s++){const c=Math.cos(s*PI/2),q=Math.sin(s*PI/2);for(let i=0;i<=nn;i++)for(let j=0;j<=5;j++){const u=i/nn*2-1,t=j/5,r=lerp(R,w*.32,t),up=Math.pow(Math.abs(u),3.4)*26*(1-t)*(1-t),yy=t*t*52+t*10+up,px=u*r,pz=r;g.P.push(px*c+pz*q,yy,-px*q+pz*c);g.N.push(q*.55,.83,c*.55);}
           const b=s*(nn+1)*6;for(let i=0;i<nn;i++)for(let j=0;j<5;j++){const a=b+i*6+j;g.I.push(a,a+6,a+1,a+1,a+6,a+7);}}S.put(g,M4.trs(x,y,z),(p,m,t2,lp)=>vc((Math.floor(lp[0]*.12+lp[2]*.12)&1)?roof:'#28404c'),{g:.4});S.box(x,y-5,z,R*1.9,8,R*1.9,red);y+=60;w*=.8;}S.lathe(x,y,z,[[0,70],[3,60],[8,44],[4,38],[11,26],[5,18],[15,6],[17,0]],gd,{g:1});};
   pag(-560,-620,4,250,120);pag(760,-980,5,300,130);
   // the hall behind the fight
   S.box(80,-10,-760,820,40,300,stn);for(let i=-4;i<=4;i++)S.cyl(80+i*96,30,-640,15,14,240,red,{seg:14}).box(80+i*96,30,-640,38,12,38,stn).box(80+i*96,262,-640,40,16,40,gd,{g:.7});S.box(80,30,-790,780,240,160,'#9a8a6e');for(let i=-3;i<=3;i++)S.box(80+i*104,44,-706,74,176,6,i?wd:'#ffcf7a',{e:i?0:.7});
   {const g={P:[],N:[],I:[]},nn=26;for(const sd of[1,-1]){const b=g.P.length/3;for(let i=0;i<=nn;i++)for(let j=0;j<=6;j++){const u=i/nn*2-1,t=j/6,up=Math.pow(Math.abs(u),4)*44;g.P.push(u*lerp(500,420,t),t*t*90+t*30+up*(1-t*.5),sd*lerp(190,0,t));g.N.push(0,.84,.54*sd);}for(let i=0;i<nn;i++)for(let j=0;j<6;j++){const a=b+i*7+j;sd>0?g.I.push(a,a+7,a+1,a+1,a+7,a+8):g.I.push(a,a+1,a+7,a+1,a+8,a+7);}}S.put(g,M4.trs(80,276,-730),(p,m,t2,lp)=>vc((Math.floor(lp[0]*.09)&1)?roof:'#28404c'),{g:.4});S.box(80,268,-730,930,12,360,red);S.tube([[-330,440,-730,9],[-200,400,-730,11],[80,396,-730,12],[360,400,-730,11],[490,440,-730,9]],gd,{seg:8,g:.9});}
   // the great bell, incense, prayer flags
   S.cyl(-980,0,-260,13,12,330,red,{seg:12}).cyl(-760,0,-260,13,12,330,red,{seg:12}).box(-870,318,-260,300,22,28,wd).lathe(-870,150,-260,[[0,0],[62,0],[66,8],[56,30],[50,92],[40,120],[18,134],[0,138]],'#6a5a34',{seg:24,g:1}).cyl(-870,286,-260,5,5,34,wd);
   for(const x of[-270,330]){S.lathe(x,0,-215,[[0,0],[34,0],[30,10],[14,20],[14,46],[44,60],[48,92],[40,92],[36,70],[0,66]],'#7a6236',{seg:16,g:.9});S.fires.push([x,-96,-215,'#ffb050',190,.7]);}
   for(const[a,b]of[[[-560,560,-520],[80,430,-640]],[[80,430,-640],[760,690,-880]],[[-980,330,-260],[-560,500,-520]]]){const n=22,pts=[];for(let i=0;i<=n;i++){const t=i/n;pts.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t)-Math.sin(t*PI)*70,lerp(a[2],b[2],t),1.2]);}S.tube(pts,'#e8dcc0',{seg:4});for(let i=1;i<n;i++){const p=pts[i];S.put(GEO.quad(17,24),M4.trs(p[0],p[1]-13,p[2]+1,0,Math.atan2(-(b[2]-a[2]),b[0]-a[0])),['#d8483a','#f2c04a','#4a9a6a','#4a78c0','#f4efe2'][i%5],{leaf:1,sw:.5});}}
   for(let i=0;i<4;i++){const x=[-1240,1160,-1420,1380][i],z=[-250,-300,-420,-460][i],T=S.tree(x,z,360,20,'#3a2a22',{tw:.35,dep:3});for(const p of T)S.leaves(p[0],p[1],p[2],56,30,56,26,15,['#3f6a4a','#557f52','#2f5440']);}}},
 marsh:{name:'HOLLOW MIRE',haze:'#b890e0',grd:[3,1,'#16102a','#241a3e','#2a2230',1.25],refl:1,weather:{wisps:16,mist:9,fireflies:14},
  sky:[['#08040f',0],['#1a0c30',.28],['#35195a',.5],['#54307c',.7],['#7446a0',.86],['#8c5cb8',1],['#8c5cb8',1.01]],sun:[[.34,.34,-1],.1,'#f6ecff',1.1,1],stars:1,cloud:[.42,1.3,.005,.55,'#c8a0ea','#24123e'],
  L:{keyD:[.42,.7,.55],keyC:[.74,.66,.98],ambS:[.27,.2,.42],ambG:[.15,.11,.25],rimD:[.4,.45,-.82],rimC:[1.7,1.05,2.5],fogC:[.17,.075,.29],fogD:.0013,fogH:.0042,fogS:70,fogM:.92,haze:[.7,.45,1],hazeK:.35,wind:.6,shadow:.7},
  G:{lo:[.96,.9,1.14],mid:[1,.97,1.05],hi:[1.02,.99,1.03],sat:1.06,exp:1.05,bloom:.95,shaft:.25},
  build(S){S.ridge(-2200,-30,210,620,5,'#3a2458').ridge(-1300,-30,120,420,8,'#2a1a44');const bk='#33263a';
   for(const[x,z,h,r]of[[-820,-280,620,40],[640,-330,680,46],[-240,-560,560,34],[1080,-460,640,42],[-1260,-520,700,46],[260,-820,600,34],[-700,-900,640,38]]){const T=S.tree(x,z,h,r,bk,{tw:.5,dep:4,spread:.95,fork:3,lx:S.r(.35,-.35)});
     for(let i=0;i<6;i++){const a=i/6*TAU+S.r(.6);S.tube([[x+Math.cos(a)*r*.7,58,z+Math.sin(a)*r*.5,r*.4],[x+Math.cos(a)*r*1.5,16,z+Math.sin(a)*r*1.1,r*.3],[x+Math.cos(a)*r*2.6,-10,z+Math.sin(a)*r*1.8,r*.12]],bk,{seg:6});}
     T.forEach((p,i)=>{if(i%2)return;const n=9;for(let k=0;k<n;k++){const px=p[0]+S.r(50,-50),pz=p[2]+S.r(34,-34),L=S.r(130,50);S.put({P:[px-3,p[1],pz,px+3,p[1],pz,px+S.r(3,-3),p[1]-L,pz],N:[0,0,1,0,0,1,0,0,1],I:[0,2,1]},null,'#4a3f5c',{leaf:1,mt:(q)=>[1,0,1,(p[1]-q[1])/L*.6]});}});}
   // her hut, leaning, lit from inside
   const hx=-60,hz=-430;for(const[a,b]of[[-70,-50],[70,-50],[-70,50],[70,50]])S.cyl(hx+a,-20,hz+b,7,6,150,'#2c2030',{seg:7,rz:a*.0008});S.box(hx,110,hz,190,12,150,'#3a2a34',{rz:.03}).box(hx,120,hz,150,120,112,'#3e2c3a',{rz:.045});for(const q of[-1,1])S.box(hx+q*42-4,150,hz+57,34,44,4,'#d08aff',{e:1,rz:.045}).box(hx+q*42-4,150,hz+60,3,44,3,'#2c2030',{rz:.045}).box(hx+q*42-4,170,hz+60,34,3,3,'#2c2030',{rz:.045});
   S.put(GEO.lathe([[150,0],[126,30],[64,110],[30,190],[14,240],[2,268]],7,1),M4.trs(hx-10,236,hz,0,.3,.1),'#2a1c34');S.cyl(hx+66,240,hz-20,11,13,80,'#40343c',{seg:7,rz:-.12});S.fires.push([hx,-170,hz+90,'#c080ff',360,1.5]);
   for(let i=0;i<13;i++)S.box(-640+i*48,6+Math.sin(i)*3,-190-Math.sin(i*.4)*26,44,5,60,'#4a3a42',{ry:S.r(.12,-.12),rz:S.r(.06,-.06)});for(let i=0;i<7;i++)S.cyl(-640+i*96,-20,-162-Math.sin(i*.8)*26,5,4,S.r(74,44),'#33263a',{seg:6});
   for(let i=0;i<34;i++){const x=S.r(1300,-1300),z=i<8?S.r(300,190):S.r(-70,-520);S.put(GEO.lathe([[0,0],[S.r(26,13),.6],[0,1.4]],9),M4.trs(x,.6,z,0,S.r(6)),i%4?'#2f5a4a':'#3f6e54',{g:.4});if(i%6===0)S.leaves(x,7,z,9,5,9,16,8,['#ffd0f4','#e8a0ff','#ffffff'],{e:.35,sw:.05});}
   S.grass(1500,-1500,1500,-620,-80,92,'#1c1530','#6a5a94',{w:2.2,skip:(x,z)=>_n3(x*.006,z*.008,3)<.52}).grass(260,-1500,1500,210,350,80,'#120c22','#3f3360',{w:2.6,skip:(x,z)=>_n3(x*.006,z*.008,3)<.5});
   for(let i=0;i<14;i++)S.rock(S.r(1300,-1300),-10,S.r(-100,-480),S.r(40,16),'#2c2438',{sy:.5,g:.4});}},
 grave:{name:'THE LAST GATE',haze:'#9be88a',grd:[1,.3,'#1c2a1e','#131c15','#2e3a2c'],weather:{mist:12,souls:12},
  sky:[['#030906',0],['#08200f',.28],['#123c22',.5],['#205a34',.7],['#357c48',.86],['#4c9a5a',1],['#4c9a5a',1.01]],sun:[[-.32,.36,-1],.13,'#f0ffe8',1.05,1],stars:1,cloud:[.46,1.4,.006,.6,'#a8e0a0','#0c2416'],
  L:{keyD:[-.55,.68,.5],keyC:[.72,.92,.74],ambS:[.18,.3,.23],ambG:[.1,.16,.11],rimD:[-.4,.42,-.85],rimC:[1.1,2.2,1],fogC:[.055,.2,.085],fogD:.0014,fogH:.0048,fogS:70,fogM:.93,haze:[.45,.95,.4],hazeK:.3,wind:.8,shadow:.72},
  G:{lo:[.92,1.02,.98],mid:[.98,1.03,.97],hi:[1,1.02,.96],sat:1,exp:1.05,bloom:.95,shaft:.3},
  build(S){const stn='#6a7468',dk='#3c463e',ir='#28302b';S.ridge(-2100,0,260,560,4,'#1c3a28').ridge(-1300,-10,140,420,9,'#142a1e');
   // the gate: two towers, a pointed arch, iron leaves half open on green light
   for(const q of[1,-1]){const x=q*250;S.box(x,0,-560,130,40,130,dk).box(x,40,-560,104,420,104,stn).box(x,460,-560,128,26,128,dk);for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]])S.lathe(x+a*46,486,-560+b*46,[[13,0],[12,30],[1,86]],stn,{seg:6,flat:1});S.lathe(x,486,-560,[[44,0],[40,40],[2,190]],dk,{seg:8,flat:1});for(let k=0;k<4;k++)S.box(x,96+k*96,-560,110,9,110,dk);S.box(x,180,-506,34,90,6,'#0c1410').box(x,186,-504,24,78,4,'#8cff6a',{e:.9});}
   {const p=[],p2=[];for(let i=0;i<=16;i++){const t=i/16*2-1,y=430+130*(1-Math.pow(Math.abs(t),1.5));p.push([t*200,y,-560,22,40]);}S.tube(p,stn,{seg:4});for(let i=0;i<=16;i++){const t=i/16*2-1,y=462+140*(1-Math.pow(Math.abs(t),1.5));p2.push([t*214,y,-560,10,48]);}S.tube(p2,dk,{seg:4});}
   for(const q of[1,-1])for(let i=0;i<9;i++){const u=i/8,x=q*(198-u*150*.72),z=-560+u*110,h=430+u*96;S.cyl(x,0,z,4.4,4.4,h,ir,{seg:6,g:.7}).lathe(x,h,z,[[6,0],[7,8],[.5,30]],ir,{seg:6,g:.8});if(i%4===0)for(const y of[60,220,380])S.lathe(x,y,z,[[8,-3],[11,0],[8,3]],ir,{seg:8,g:.7});}
   S.put(GEO.quad(360,560),M4.trs(0,250,-640),'#7dff58',{e:.95});S.fires.push([0,-220,-480,'#74ff4c',760,2]);
   // stones, crosses, a fallen angel
   const tomb=(x,z,k,s)=>{const rz=S.r(.18,-.18),ry=S.r(.3,-.3),c=S.r()<.5?stn:'#56604f';S.box(x,-3,z,58*s,12*s,34*s,dk,{ry});if(k<.45){const o=[];for(let i=0;i<=10;i++){const a=i/10*PI;o.push([Math.cos(a)*23*s,62*s+Math.sin(a)*23*s]);}o.push([-23*s,0],[23*s,0]);S.put(GEO.extrude(o,13*s),M4.trs(x,6,z,0,ry,rz),c);}else if(k<.75){S.box(x,4,z,15*s,104*s,13*s,c,{ry,rz}).box(x-Math.sin(rz)*70*s,66*s,z,62*s,15*s,13*s,c,{ry,rz});}else{S.box(x,4,z,28*s,34*s,28*s,c,{ry}).put(GEO.lathe([[13*s,0],[10*s,90*s],[.5,106*s]],4,1),M4.trs(x,38*s,z,0,ry+PI/4,rz*.4),c);}};
   for(let i=0;i<17;i++)tomb(-1330+i*164+S.r(60,-60),S.r(-110,-200),S.r(),S.r(1.2,.85));for(let i=0;i<34;i++){const x=S.r(1500,-1500);if(Math.abs(x)<230)continue;tomb(x,S.r(-250,-760),S.r(),S.r(1.25,.8));}
   for(const[x,z,h]of[[-880,-420,560],[820,-360,600],[1240,-600,640],[-1360,-620,600]])S.tree(x,z,h,30,'#1e2620',{tw:.55,dep:4,spread:.95,fork:3});
   for(let i=-14;i<=14;i++){const x=i*104,z=-262;if(Math.abs(x)<190)continue;S.cyl(x,0,z,3.4,3.4,130,ir,{seg:5,g:.6}).lathe(x,130,z,[[5,0],[6,6],[.4,24]],ir,{seg:5});for(let k=1;k<4;k++)S.cyl(x+k*26,10,z,2,2,104,ir,{seg:4}).lathe(x+k*26,114,z,[[3,0],[.3,14]],ir,{seg:4});S.box(x+52,96,z,104,5,4,ir).box(x+52,26,z,104,5,4,ir);}
   S.lantern(-330,-150,1,'#56604f','#c8ffb0').lantern(350,-155,1,'#56604f','#c8ffb0');for(let i=0;i<30;i++){const x=S.r(1000,-1000),z=S.r(-80,-200);S.cyl(x,0,z,3,2.6,S.r(17,8),'#e8e4cc',{seg:6}).leaves(x,S.r(22,16),z,2,4,2,3,4,['#d8ff9a'],{e:1,sw:0});}
   S.grass(2300,-1500,1500,-560,-62,30,'#14261a','#4c7a4e',{w:1.8}).grass(420,-1500,1500,170,350,44,'#0c1810','#2a5034',{w:2.2});for(const x of[-1200,1170])tomb(x,290,.6,1.9);}},
 storm:{name:'ZENITH',haze:'#6f98c8',grd:[0,1,'#33404e','#1c2630','#26303c',1.05],refl:1,weather:{rain:260},bolt:1,
  sky:[['#05080f',0],['#0a1424',.3],['#12263e',.52],['#1e3c5a',.72],['#2e5474',.87],['#3f6a8a',1],['#3f6a8a',1.01]],sun:[[.3,.5,-1],0,'#9ac8ff',.25],cloud:[.8,1,.02,.95,'#5c7da0','#0c1626'],
  L:{keyD:[-.45,.78,.44],keyC:[.62,.8,1.05],ambS:[.24,.33,.48],ambG:[.16,.18,.24],rimD:[.55,.45,-.72],rimC:[1.1,1.9,2.7],fogC:[.045,.11,.19],fogD:.0007,fogH:.0012,fogS:110,fogM:.9,haze:[.3,.5,.8],hazeK:.2,wind:1.9,shadow:.7},
  G:{lo:[.92,.98,1.12],mid:[.96,1.01,1.06],hi:[1,1.01,1.02],sat:1.08,exp:1.1,bloom:1,shaft:0},
  build(S){const con='#4a5662',dk='#2a323c',mt='#5c6a78';
   // the city below and behind, windows lit
   const tower=(x,z,w,h,d,seed)=>{const base=-760;S.box(x,base,z,w,h,d,['#1a2430','#202c3a','#161e2a'][seed%3],{bev:0});const nx=Math.floor(w/26),ny=Math.floor(h/34);for(let i=0;i<nx;i++)for(let j=2;j<ny;j++){if(S.r()<.55)continue;const y=base+j*34;if(y<-420)continue;S.put(GEO.quad(13,17),M4.trs(x-w/2+(i+.5)*w/nx,y,z+d/2+1.5),['#ffd890','#ffe8b8','#a8dcff','#ffb870','#8cc8ff'][S.r(5)|0],{e:S.r(1,.55)});}
     if(seed%4===0){S.cyl(x,base+h,z,3,1.4,170,mt,{seg:5});S.put(GEO.sphere(6,6),M4.trs(x,base+h+172,z),'#ff3040',{e:1});}if(seed%5===1){const c=['#ff2f7a','#2fe0ff','#ffb02f'][seed%3];S.box(x-w*.2,base+h-190,z+d/2+6,w*.3,150,6,c,{e:.95});S.fires.push([x,-(base+h-120),z+d/2+60,c,420,.8]);}};
   for(let i=0;i<34;i++){const z=S.r(-620,-2400);tower(S.r(2600,-2600),z,S.r(300,150),S.r(1500,760)+(-z*.12),S.r(240,140),i);}
   // the roof: parapet, vents, water tank, a dead sign
   S.box(0,-30,-352,3600,92,26,con).box(0,60,-352,3600,9,36,dk);for(let i=-6;i<=6;i++)S.box(i*280+60,0,-336,16,62,10,dk);
   for(const[x,z,w,h]of[[-690,-260,170,84],[-470,-280,110,64],[880,-270,190,92],[1150,-250,120,70]]){S.box(x,0,z,w,h,90,mt,{g:.5}).box(x,h,z,w+8,6,98,dk);for(let i=0;i<4;i++)S.box(x,14+i*16,z+46,w-24,6,4,dk);S.lathe(x,h+6,z,[[0,3],[30,3],[32,0]],dk,{seg:16});}
   for(const[a,b]of[[-50,-40],[50,-40],[-50,40],[50,40]])S.cyl(430+a,0,-290+b,6,5,150,dk,{seg:7});S.lathe(430,150,-290,[[0,0],[74,0],[76,6],[74,150],[0,196]],'#6a4a3a',{seg:18}).lathe(430,190,-290,[[78,0],[78,8]],dk,{seg:18}).lathe(430,260,-290,[[78,0],[78,8]],dk,{seg:18});
   for(const x of[-240,130])S.cyl(x,0,-332,5,4,170,dk,{seg:7});S.box(-55,120,-332,470,120,12,dk,{g:.4});[...'ZENITH'].forEach((ch2,i)=>{const x=-232+i*70,c='#3fd8ff',e={e:i===3?.18:1},b=(dx,dy,w,h)=>S.box(x+dx,136+dy,-322,w,h,6,c,Object.assign({bev:0},e));const L={Z:[[0,74,40,8],[0,0,40,8]],E:[[-16,0,8,82],[2,74,30,8],[0,37,26,8],[2,0,30,8]],N:[[-16,0,8,82],[16,0,8,82]],I:[[0,0,8,82]],T:[[0,74,42,8],[0,0,8,78]],H:[[-16,0,8,82],[16,0,8,82],[0,37,26,8]]}[ch2];L.forEach(q=>b(...q));if(ch2==='Z')S.box(x,140,-322,8,76,6,c,Object.assign({rz:-.45},e));if(ch2==='N')S.box(x,140,-322,8,76,6,c,Object.assign({rz:.38},e));});S.fires.push([-60,-190,-270,'#3fd8ff',520,1.5]);
   for(const[x,h]of[[-930,420],[1010,480],[250,360]]){S.cyl(x,0,-300,5,2,h,mt,{seg:6});for(let i=0;i<5;i++)S.box(x,h*.45+i*h*.1,-300,90-i*14,3,3,mt);S.put(GEO.sphere(7,6),M4.trs(x,h+4,-300),'#ff3040',{e:1});}
   for(let i=0;i<5;i++){const p=[];for(let k=0;k<=14;k++){const t=k/14;p.push([lerp(-1400,1400,t)+i*40,300+i*36-Math.sin(t*PI)*90,-340-i*20,1.4]);}S.tube(p,'#10161e',{seg:4});}
   for(const x of[-1240,1210])S.box(x,0,300,150,120,110,dk).box(x,120,300,160,8,120,mt);}},
 blossom:{name:'PETAL HILL',haze:'#ffb8d0',grd:[1,.12,'#5a7a4a','#466a44','#d8a0a8'],weather:{petals:90,motes:16},
  sky:[['#5a5ca8',0],['#8a6cb8',.3],['#c884bc',.52],['#ee9cb4',.7],['#ffb8b4',.84],['#ffd0c0',.95],['#ffdcd0',1]],sun:[[.2,.14,-1],.065,'#fff2e4',1.1],cloud:[.5,1.2,.006,.8,'#fff0f0','#b070a8'],
  L:{keyD:[-.5,.6,.62],keyC:[1.02,.86,.8],ambS:[.44,.37,.52],ambG:[.26,.22,.22],rimD:[.2,.3,-.93],rimC:[2.5,1.55,1.5],fogC:[.72,.38,.42],fogD:.0006,fogH:.0016,fogS:130,fogM:.84,haze:[1,.6,.6],hazeK:.35,wind:1.15,shadow:.74},
  G:{lo:[1.02,.94,1.06],mid:[1.03,.99,1],hi:[1.02,.99,.98],sat:1.05,exp:.92,bloom:.72,shaft:.45},
  build(S){S.ridge(-3000,-40,560,820,2,'#9a7ab4').ridge(-2100,-60,330,620,5,'#a07aa6').ridge(-1300,-40,150,520,8,'#7c8a72').ridge(-760,-30,60,420,12,'#66804f');
   const pk=['#ffb0cc','#ff94bc','#ffd0e0','#ff7eae','#ffe4ec'],bk='#4a3034';
   for(const[x,z,h,r,n]of[[-640,-250,560,34,150],[560,-270,600,38,150],[-1150,-360,560,34,110],[1120,-380,600,36,110],[-60,-620,560,30,110],[-420,-820,520,28,90],[820,-860,560,30,90],[-1420,-820,560,30,80]]){const T=S.tree(x,z,h,r,bk,{tw:.36,dep:3,spread:.95,fork:4,lx:S.r(.2,-.2)});for(const p of T)S.leaves(p[0],p[1]+8,p[2],S.r(96,70),S.r(52,38),S.r(84,60),Math.round(n*.55),13.5,pk,{sw:.3});}
   // the gate on the hill, with a path of lamps
   for(const q of[1,-1])S.cyl(180+q*150,0,-440,17,14,400,'#d8402c',{seg:14,rz:q*.03}).box(180+q*150,0,-440,50,24,50,'#33282a');S.box(180,300,-440,340,20,24,'#d8402c').tube([[-60,418,-440,15,19],[60,402,-440,16,20],[180,397,-440,16,20],[300,402,-440,16,20],[420,418,-440,15,19]],'#d8402c',{seg:6}).tube([[-74,436,-440,9,22],[60,418,-440,9,22],[180,413,-440,9,22],[300,418,-440,9,22],[434,436,-440,9,22]],'#2c2226',{seg:6}).box(180,318,-430,42,64,10,'#2c2226').box(180,324,-424,32,52,4,'#ffd46a',{g:.8});
   for(const[x,z]of[[-330,-160],[370,-170],[-880,-180],[900,-180],[60,-300],[300,-300]])S.lantern(x,z,.95,'#9a8a86','#ffe0a0');
   for(let i=0;i<13;i++)S.put(GEO.lathe([[0,0],[S.r(46,30),0],[S.r(40,26),6],[0,7]],8),M4.trs(180+Math.sin(i*.6)*24,0,-50-i*32,0,S.r(6)),'#a89a94',{g:.2});
   for(let i=0;i<22;i++)S.rock(S.r(1400,-1400),-8,S.r(-90,-520),S.r(42,14),'#8a7c80',{sy:.55});for(let i=0;i<5;i++){const x=-1230+i*600+S.r(80);S.box(x,0,-300,16,76,16,'#c8b8a8');if(i<4)for(const y of[24,52])S.tube([[x,y,-300,5],[x+300,y-3,-300,5],[x+600,y,-300,5]],'#b8a494',{seg:6});}
   S.grass(3000,-1500,1500,-620,-60,27,'#3e6238','#9ac070',{w:1.7}).grass(560,-1500,1500,165,350,32,'#34562f','#86ac60',{w:2});for(let i=0;i<360;i++){const x=S.r(1400,-1400),z=S.r(-60,-440);S.leaves(x,S.r(22,12),z,4,3,4,4,5.4,i%3?['#fff4f0','#ffe0ea']:['#ffd46a','#ff9ab8'],{sw:.35});}
   for(let i=0;i<620;i++)S.put(GEO.quad(S.r(7,4),S.r(5,3)),M4.trs(S.r(1200,-1200),.8,S.r(140,-360),-PI/2,S.r(6)),pk[S.r(5)|0]);}},
};
const STAGE_IDS=Object.keys(STAGES);
/* ---------------- loading and drawing ---------------- */
function loadStage(id){
  const D=STAGES[id]||STAGES.dusk;if(!STAGES[id])id='dusk';
  if(!GLOK){STG={id,D,name:D.name};return;}
  let c=STGC[id];if(!c){for(const k in STGC){const o=STGC[k];for(const m of[o.near,o.far,o.gr]){if(m){gl.deleteBuffer(m.vb);gl.deleteBuffer(m.ib);gl.deleteVertexArray(m.vao);}}delete STGC[k];}
    const S=new SetB(id.length*977+id.charCodeAt(0));D.build(S);const g=new MeshB(),X0=2600;g.v([-X0,0,520],[0,1,0],[0,0,0],[1,0,0]);g.v([X0,0,520],[0,1,0],[0,0,0],[1,0,0]);const zb=id==='monastery'||id==='storm'?-360:-2400;g.v([X0,0,zb],[0,1,0],[0,0,0],[1,0,0]);g.v([-X0,0,zb],[0,1,0],[0,0,0],[1,0,0]);g.t(0,1,2);g.t(0,2,3);
    c=STGC[id]={near:S.M.bake(),far:S.N.n?S.N.bake():null,gr:g.bake(),mv:S.mv,fires:S.fires};
    for(const m of c.mv)m.mesh=moverMesh(m);}
  STG={id,D,name:D.name,c,weather:D.weather||{},bolt:0,boltT:3};lightStage();
}
function lightStage(){const D=STG.D;Object.assign(LIGHT,D.L);LIGHT.fogC=D.L.fogC.slice();LIGHT.keyC=D.L.keyC.slice();LIGHT.ambS=D.L.ambS.slice();LIGHT.ambG=D.L.ambG.slice();LIGHT.rimC=D.L.rimC.slice();Object.assign(GRADE,D.G);GRADE.sun=vnorm(D.sun[0]);}
function moverMesh(m){const S=new MeshB();
  if(m.k==='gear'){const r=m.r,n=Math.max(8,Math.round(r/11)),o=[];for(let i=0;i<n*4;i++){const a=(i+.5)/(n*4)*TAU,R=(i%4<2)?r:r*.86;o.push([Math.cos(a)*R,Math.sin(a)*R]);}S.put(GEO.extrude(o,26),null,vc('#4a4240'),[1,.8,0,0]);S.put(GEO.lathe([[r*.3,-20],[r*.34,0],[r*.3,20],[0,20]],16),M4.trs(0,0,0,PI/2),vc('#6a5a50'),[1,.9,0,0]);for(let i=0;i<5;i++){const a=i/5*TAU;S.put(GEO.box(r*.24,r*.5,30),M4.trs(Math.cos(a)*r*.58,Math.sin(a)*r*.58,0,0,0,a+PI/2),vc('#2a2422'),[1,.4,0,0]);}return S.bake();}
  return null;}
const _flagM={};
function stageMovers(P){for(const m of STG.c.mv){
    if(m.k==='gear'){const an=VT.t*m.s,c=Math.cos(an),s=Math.sin(an);drawMoved(P,m.mesh,M4.trs(m.x,m.y,m.z,0,0,an));}
    else if(m.k==='flag'){let d=_flagM[STG.id+m.x];if(!d)d=_flagM[STG.id+m.x]=dynMesh(140,720);d.reset();const nx=6,ny=9,c=vc(m.c),t=VT.t*2.1+m.n*9;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=i/nx,v=j/ny,a=u*.7+v*.8,w=Math.sin(t+u*4+v*3.4)*13*a+Math.sin(t*1.7+v*6)*5*a,rag=j===ny?hash(i*3.3+m.n*50)*-40+16:0,hole=0;const k=.7+.3*(1-v)+Math.sin(t+u*4+v*3.4)*.12;d.v(m.x+u*m.w+w*.35,m.y-v*m.h-rag,m.z+w,.25*Math.cos(t+u*4),0,.95,[c[0]*k,c[1]*k,c[2]*k,0],[1,0,1,0]);}
      for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;d.t(a,a+nx+1,a+1);d.t(a+1,a+nx+1,a+nx+2);}d.up(1);gl.disable(gl.CULL_FACE);drawMesh(d);gl.enable(gl.CULL_FACE);}}}
let _mvP=null;
function drawMoved(P,mesh,m){if(!_mvP)_mvP=mkProg(VS_STAGE.replace('out vec3 vW,vN;','uniform mat4 uMd;out vec3 vW,vN;').replace('vW=aP;float','vW=(uMd*vec4(aP,1.)).xyz;float').replace('vN=aN.xyz;','vN=mat3(uMd)*aN.xyz;'),FS_STAGE);const u=useProg(_mvP);gl.uniformMatrix4fv(u.uMd,false,m);stageU(u);drawMesh(mesh);useProg(PG.st);}
function stageU(u){gl.uniform4f(u.uK,1,cam.free&&CINE?Math.hypot(...vsub(CAM3.eye,CAM3.at))*.8:0,0,0);if(u.uShM){gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,RT.sh.t);gl.uniform1i(u.uShM,4);}}
function stageShadow(){useProg(PG.stD);gl.enable(gl.CULL_FACE);gl.disable(gl.CULL_FACE);if(QUAL.lvl<3)drawMesh(STG.c.near);gl.enable(gl.CULL_FACE);}
function drawSky(D){gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);const u=useProg(PG.sky);gl.uniformMatrix4fv(u.uIV,false,M4.inv(CAM3.vp));const a=new Float32Array(28);D.sky.forEach((s,i)=>{const c=lin(s[0]);a.set([c[0],c[1],c[2],s[1]],i*4);});gl.uniform4fv(u.uSk,a);
  const sc=lin(D.sun[2]);gl.uniform4f(u.uSu,D.sun[0][0],D.sun[0][1],D.sun[0][2],D.sun[1]);gl.uniform4f(u.uSuC,sc[0],sc[1],sc[2],D.sun[3]);const cl=D.cloud||[0,1,0,0,'#fff','#000'],b=STG&&STG.bolt>0?STG.bolt*2.4:0,c1=lin(cl[4]),c2=lin(cl[5]);gl.uniform4f(u.uCl,cl[0],cl[1],cl[2],cl[3]);gl.uniform4f(u.uClC,c1[0]+b*.6,c1[1]+b*.8,c1[2]+b,1);gl.uniform4f(u.uClD,c2[0]+b*.2,c2[1]+b*.3,c2[2]+b*.4,1);gl.uniform4f(u.uSt,D.stars?1:0,D.sun[4]?1:0,0,2.9);fsTri();gl.depthMask(true);}
function stageDraw(){
  const D=STG.D,c=STG.c,rf=D.refl&&QUAL.lvl<3&&RT.refl;
  drawSky(D);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.frontFace(gl.CCW);
  let u=useProg(PG.st);stageU(u);gl.disable(gl.CULL_FACE);if(c.far)drawMesh(c.far);drawMesh(c.near);stageMovers(PG.st);
  u=useProg(PG.gr);const g=D.grd,c0=hx(g[2]).map(v=>v/255),c1=hx(g[3]).map(v=>v/255),c2=hx(g[4]).map(v=>v/255);gl.uniform4f(u.uG,g[0],g[1],rf?1:0,g[5]||.7);gl.uniform4f(u.uC0,c0[0],c0[1],c0[2],1);gl.uniform4f(u.uC1,c1[0],c1[1],c1[2],1);{let hs=D.sky[0];for(const s of D.sky)if(s[1]<=1)hs=s;const h=lin(hs[0]);gl.uniform4f(u.uHz,h[0],h[1],h[2],D.hz===undefined?1:D.hz);}gl.uniform4f(u.uC2,g[0]===4?Math.pow(c2[0],2.2):c2[0],g[0]===4?Math.pow(c2[1],2.2):c2[1],g[0]===4?Math.pow(c2[2],2.2):c2[2],1);
  if(rf)bindT(u.uRf,RT.refl.t,5);else{gl.uniform1i(u.uRf,5);gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,RT.bl[0].t);}gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,RT.sh.t);gl.uniform1i(u.uShM,4);drawMesh(c.gr);gl.enable(gl.CULL_FACE);
}
/* wet ground and water: the world drawn upside down, half size, before the real thing */
function stageReflect(bs){
  if(!STG||!STG.D.refl||QUAL.lvl>=3)return;const w=V.gw>>1,h=V.gh>>1;if(!RT.refl||RT.refl.w!==w||RT.refl.h!==h){freeRT(RT.refl);RT.refl=mkRT(w,h,HDRF);const d=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);RT.refl.rb=[d];}
  const keep=CAM3.vp,flip=new Float32Array([1,0,0,0,0,-1,0,0,0,0,1,0,0,0,0,1]);CAM3.vp=M4.mul(keep,flip);uploadFrame(CAM3.vp,[CAM3.eye[0],-CAM3.eye[1],CAM3.eye[2]]);gl.bindFramebuffer(gl.FRAMEBUFFER,RT.refl.f);gl.viewport(0,0,w,h);gl.depthMask(true);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  drawSky(STG.D);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);let u=useProg(PG.st);stageU(u);if(STG.c.far)drawMesh(STG.c.far);drawMesh(STG.c.near);
  for(const f of bs){f.rig.flip=1;drawChar(f.rig,'main',Object.assign(bodyOpts(f),{noCull:1}));f.rig.flip=0;}
  CAM3.vp=keep;uploadFrame();}
function updStage(dt){
  if(!STG||!STG.c)return;const D=STG.D;for(const f of STG.c.fires){const k=f[5]*(.86+.14*Math.sin(VT.t*7+f[0])*Math.sin(VT.t*4.3+f[2]));if(Math.abs(f[0]-cam.x)<900)glowLight(f[0],f[1],f[3],f[4],k,f[2]);}
  if(D.bolt){STG.boltT-=dt;if(STG.boltT<0){STG.boltT=rnd(11,5);STG.bolt=1;STG.bx=rnd(900,-900);if(typeof skyBolt==='function')skyBolt(STG.bx,rnd(-900,-1700));if(GAME.scene==='fight')later(rnd(.9,.3),()=>SFX.thunder&&SFX.thunder());}
    STG.bolt=Math.max(0,STG.bolt-dt*2.6);const b=STG.bolt*(.6+.4*Math.sin(VT.t*70)),L=D.L;LIGHT.keyC=[L.keyC[0]+b*.8,L.keyC[1]+b*1,L.keyC[2]+b*1.3];LIGHT.ambS=[L.ambS[0]+b*.25,L.ambS[1]+b*.32,L.ambS[2]+b*.45];}
}
/* ---------------- backdrops for cutscenes: no set, just light ----------------
   {k:'burst'|'void'|'black'|'grad'|'stage-dark', c, c2} */
const GLSL_VOID=`vec3 voidSky(vec3 d,vec4 B,float warp){vec3 q;
  q=mix(vec3(.004,.008,.03),vec3(.01,.02,.09),fbm3(d*2.2+3.))+vec3(.10,.05,.32)*pow(fbm3(d*3.1+uTime*.02),3.)*3.+vec3(.02,.14,.28)*pow(fbm3(d*4.3+9.),4.)*4.;
  for(int k=0;k<3;k++){float s=38.+float(k)*34.;vec3 g=d*s;vec3 i=floor(g);float h=h31(i+float(k)*7.);if(h>.93){vec3 f=fract(g)-.5-(vec3(h31(i+1.),h31(i+2.),h31(i+3.))-.5)*.5;float l=length(f);q+=mix(vec3(.6,.8,1.),vec3(1.,.8,.95),h31(i+5.))*smoothstep(.16,.0,l)*(1.2+2.*h31(i+8.))*(.6+.4*sin(uTime*2.+h*90.));}}
  vec3 S=normalize(B.xyz);float m=dot(d,S),g=acos(clamp(m,-1.,1.)),R=B.w;float an2=atan(dot(d,normalize(cross(S,vec3(0.,1.,0.)))),d.y-S.y);float ring=exp(-abs(g-R)*60.),halo=exp(-max(g-R,0.)*7.)*step(R,g);float ar=.6+.4*vn2(vec2(an2*8.+uTime*1.3,g*10.));
  q=mix(q,vec3(0.),smoothstep(R,R*.97,g));q+=vec3(.75,.9,1.)*ring*2.8*ar+vec3(.25,.5,1.)*halo*.42*(.5+.5*vn2(vec2(an2*30.,uTime*.5)));
  float st=vn2(vec2(an2*60.,g*3.-uTime*2.4));q+=vec3(.6,.8,1.)*smoothstep(.8,1.,st)*smoothstep(R,R+.2,g)*.6*warp;return q;}
`;
const FS_BACK=`in vec2 vUV;out vec4 o;uniform mat4 uIV;uniform vec4 uP,uA,uB,uCt;${GLSL_NOISE}${GLSL_VOID}
void main(){vec4 a=uIV*vec4(vUV*2.-1.,-1.,1.),b=uIV*vec4(vUV*2.-1.,1.,1.);vec3 d=normalize(b.xyz/b.w-a.xyz/a.w);vec2 c=(vUV-uCt.xy)*vec2(uCt.z,1.);float r=length(c),an=atan(c.y,c.x);vec3 q=uA.rgb;
 if(uP.x<.5){float n=vn2(vec2(an*9.,uTime*3.))*.6+vn2(vec2(an*23.,-uTime*5.))*.4;float ray=smoothstep(.45,.7,n);q=mix(uA.rgb,uB.rgb,ray*(.35+.65*smoothstep(.0,.7,r)))+uB.rgb*exp(-r*5.)*2.2;}
 else if(uP.x<1.5){ // the infinite void
  q=voidSky(d,uB,uP.y);}
 else if(uP.x<2.5)q=uA.rgb;
 else{q=mix(uB.rgb,uA.rgb,smoothstep(-.12,.55,d.y));q+=uB.rgb*exp(-abs(d.y)*9.)*.6;}
 o=vec4(q*uP.z,1.);}`;
function drawDim(c,a){if(!PG.back)PG.back=mkProg(VS_FS,FS_BACK);gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendColor(0,0,0,a);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);const u=useProg(PG.back),q=lin(c);gl.uniform4f(u.uP,2,0,1,0);gl.uniform4f(u.uA,q[0],q[1],q[2],1);fsTri();gl.disable(gl.BLEND);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);}
function drawBack(b){if(typeof b==='string')b={k:b};if(b.k==='dim'){if(STG)stageDraw();return;}
  if(!PG.back)PG.back=mkProg(VS_FS,FS_BACK);gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.disable(gl.CULL_FACE);const u=useProg(PG.back);gl.uniformMatrix4fv(u.uIV,false,M4.inv(CAM3.vp));const k={burst:0,void:1,black:2,grad:3}[b.k]||0,A=lin(b.c||'#000000'),Bc=lin(b.c2||'#ffffff');gl.uniform4f(u.uP,k,b.warp===undefined?.6:b.warp,b.gain||1,0);gl.uniform4f(u.uA,A[0],A[1],A[2],1);
  if(k===1){const s=b.dir||[0,.3,-1];gl.uniform4f(u.uB,s[0],s[1],s[2],b.r||.3);}else gl.uniform4f(u.uB,Bc[0],Bc[1],Bc[2],1);let cx=.5,cy=.5;if(b.at){const p=toScreen(b.at[0],b.at[1],b.at[2]||0);cx=p[0]/V.W;cy=1-p[1]/V.H;}gl.uniform4f(u.uCt,cx,cy,V.W/V.H,0);fsTri();gl.depthMask(true);
  if(b.floor){gl.enable(gl.DEPTH_TEST);if(!PG.glass)PG.glass=mkProg(VS_GROUND,`in vec3 vW;out vec4 o;uniform vec4 uP,uA,uB,uV;${GLSL_NOISE}${GLSL_VOID}void main(){vec3 d=normalize(vW-uCam.xyz);float f=pow(1.-abs(d.y),5.);float r=length(vW.xz-uP.xy);float w=sin(r*.06-uTime*3.)*exp(-r*.004)*uP.w;vec3 c=uA.rgb+uB.rgb*f+uB.rgb*w*.1;if(uV.w>0.){vec3 rd=normalize(vec3(d.x+w*.02,-d.y+.01,d.z));c=uA.rgb+voidSky(rd,uV,uA.w)*(.2+.75*f)+vec3(.1,.2,.4)*w*.12;}o=vec4(c*uP.z,1.);}`);if(!drawBack.g){const g=new MeshB();g.v([-5000,0,5000],[0,1,0],[0,0,0],[1,0,0]);g.v([5000,0,5000],[0,1,0],[0,0,0],[1,0,0]);g.v([5000,0,-5000],[0,1,0],[0,0,0],[1,0,0]);g.v([-5000,0,-5000],[0,1,0],[0,0,0],[1,0,0]);g.t(0,1,2);g.t(0,2,3);drawBack.g=g.bake();}const q=useProg(PG.glass);gl.uniform4f(q.uP,b.at?b.at[0]:cam.x,0,b.gain||1,b.k==='grad'?.25:1);
    // the floor meets the backdrop at the horizon without a seam
    gl.uniform4f(q.uV,0,0,-1,0);if(b.k==='grad'){gl.uniform4f(q.uA,A[0]*.4,A[1]*.4,A[2]*.4,0);gl.uniform4f(q.uB,Bc[0]*1.5+A[0]*.1,Bc[1]*1.5+A[1]*.1,Bc[2]*1.5+A[2]*.1,0);}else{gl.uniform4f(q.uA,.004,.007,.02,b.warp===undefined?.6:b.warp);gl.uniform4f(q.uB,.125,.25,.5,0);if(k===1){const v=b.dir||[0,.3,-1];gl.uniform4f(q.uV,v[0],v[1],v[2],b.r||.3);}}drawMesh(drawBack.g);}
}
