
/* =======================================================================
   GL — the renderer. One WebGL2 canvas under a 2D canvas that only carries
   the interface. A frame is: shadow map, sky, stage, fighters (cel shaded,
   ink outlined), light and smoke, then post: distortion, bloom, grade,
   impact frames. World units are the fight's own; up is +y here, while the
   fight keeps y pointing down, so world y = -fight y.
   ======================================================================= */
const GLC=document.getElementById('g');
const gl=GLC.getContext('webgl2',{antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'high-performance'});
const GLOK=!!gl;
const cv=document.getElementById('c'),X=cv.getContext('2d');
const V={W:1280,H:720,px:1,k0:1.5,gw:1280,gh:720};
const cam={x:0,y:-160,z:1,roll:0,shx:0,shy:0,yaw:0,pitch:.03,fov:.52,tz:0,free:null};
const camK=()=>V.k0*cam.z;
const POST={flash:0,flashC:'#ffffff',tint:0,tintC:'#000000',letter:0,imp:null,bloom:1,sat:1,ca:0,radial:0,rx:.5,ry:.5,speed:0,speedC:'#ffffff',exposure:1,vig:1,dark:0,spdDir:0,back:0,backC:'#000000'};
/* adaptive quality: slow machines drop resolution first, then antialiasing, reflections and shadow size */
const QUAL={lvl:0,ema:1/60,t:0,scale:[1,.85,.72,.6,.48],lock:/[?&](hq|q=)/.test(location.search)};
{const m=/[?&]q=(\d)/.exec(location.search);if(m)QUAL.lvl=clamp(+m[1],0,4);}

/* ---------------- small 3D math (column major) ---------------- */
const v3=(x,y,z)=>[x,y,z],vadd=(a,b,k)=>k===undefined?[a[0]+b[0],a[1]+b[1],a[2]+b[2]]:[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const vsub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],vmul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],vdot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const vcross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],vlen=a=>Math.hypot(a[0],a[1],a[2]);
const vnorm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];},vlerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const M4={
  id:()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),
  mul(a,b,o){o=o||new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;},
  persp(f,as,n,fa){const t=1/Math.tan(f/2),o=new Float32Array(16);o[0]=t/as;o[5]=t;o[10]=(fa+n)/(n-fa);o[11]=-1;o[14]=2*fa*n/(n-fa);return o;},
  ortho(l,r,b,t,n,f){const o=new Float32Array(16);o[0]=2/(r-l);o[5]=2/(t-b);o[10]=-2/(f-n);o[12]=-(r+l)/(r-l);o[13]=-(t+b)/(t-b);o[14]=-(f+n)/(f-n);o[15]=1;return o;},
  look(e,a,u){const z=vnorm(vsub(e,a)),x=vnorm(vcross(u,z)),y=vcross(z,x),o=new Float32Array(16);
    o[0]=x[0];o[4]=x[1];o[8]=x[2];o[1]=y[0];o[5]=y[1];o[9]=y[2];o[2]=z[0];o[6]=z[1];o[10]=z[2];o[12]=-vdot(x,e);o[13]=-vdot(y,e);o[14]=-vdot(z,e);o[15]=1;return o;},
  /* translate, rotate (y, then x, then z), scale */
  trs(x,y,z,rx,ry,rz,sx,sy,sz){sx=sx===undefined?1:sx;sy=sy===undefined?sx:sy;sz=sz===undefined?sx:sz;const cx=Math.cos(rx||0),nx=Math.sin(rx||0),cy=Math.cos(ry||0),ny=Math.sin(ry||0),cz=Math.cos(rz||0),nz=Math.sin(rz||0),o=new Float32Array(16);
    o[0]=(cy*cz+ny*nx*nz)*sx;o[1]=cx*nz*sx;o[2]=(-ny*cz+cy*nx*nz)*sx;o[4]=(-cy*nz+ny*nx*cz)*sy;o[5]=cx*cz*sy;o[6]=(ny*nz+cy*nx*cz)*sy;o[8]=ny*cx*sz;o[9]=-nx*sz;o[10]=cy*cx*sz;o[12]=x;o[13]=y;o[14]=z;o[15]=1;return o;},
  pt:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]],
  dir:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2],m[1]*p[0]+m[5]*p[1]+m[9]*p[2],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]],
  proj(m,p){const w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return[(m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w,(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w,w];},
  inv(m){const o=new Float32Array(16),a=m,b=[];const s0=a[0]*a[5]-a[4]*a[1],s1=a[0]*a[9]-a[8]*a[1],s2=a[0]*a[13]-a[12]*a[1],s3=a[4]*a[9]-a[8]*a[5],s4=a[4]*a[13]-a[12]*a[5],s5=a[8]*a[13]-a[12]*a[9],
      c5=a[10]*a[15]-a[14]*a[11],c4=a[6]*a[15]-a[14]*a[7],c3=a[6]*a[11]-a[10]*a[7],c2=a[2]*a[15]-a[14]*a[3],c1=a[2]*a[11]-a[10]*a[3],c0=a[2]*a[7]-a[6]*a[3],d=1/(s0*c5-s1*c4+s2*c3+s3*c2-s4*c1+s5*c0);
    o[0]=(a[5]*c5-a[9]*c4+a[13]*c3)*d;o[4]=(-a[4]*c5+a[8]*c4-a[12]*c3)*d;o[8]=(a[7]*s5-a[11]*s4+a[15]*s3)*d;o[12]=(-a[6]*s5+a[10]*s4-a[14]*s3)*d;
    o[1]=(-a[1]*c5+a[9]*c2-a[13]*c1)*d;o[5]=(a[0]*c5-a[8]*c2+a[12]*c1)*d;o[9]=(-a[3]*s5+a[11]*s2-a[15]*s1)*d;o[13]=(a[2]*s5-a[10]*s2+a[14]*s1)*d;
    o[2]=(a[1]*c4-a[5]*c2+a[13]*c0)*d;o[6]=(-a[0]*c4+a[4]*c2-a[12]*c0)*d;o[10]=(a[3]*s4-a[7]*s2+a[15]*s0)*d;o[14]=(-a[2]*s4+a[6]*s2-a[14]*s0)*d;
    o[3]=(-a[1]*c3+a[5]*c1-a[9]*c0)*d;o[7]=(a[0]*c3-a[4]*c1+a[8]*c0)*d;o[11]=(-a[3]*s3+a[7]*s1-a[11]*s0)*d;o[15]=(a[2]*s3-a[6]*s1+a[10]*s0)*d;return o;},
};
/* colours for the light engine: hex to linear rgb */
const _lin=new Map();
function lin(c,k){let v=_lin.get(c);if(!v){const h=hx(c);v=h.map(x=>Math.pow(x/255,2.2));_lin.set(c,v);}return k===undefined?v:[v[0]*k,v[1]*k,v[2]*k];}

/* ---------------- shaders ---------------- */
const GLSL_HEAD='#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DShadow;\n';
const GLSL_FRAME=`layout(std140) uniform Frame{mat4 uVP;mat4 uSh;vec4 uCam;vec4 uKeyD;vec4 uKeyC;vec4 uAmbS;vec4 uAmbG;vec4 uRimD;vec4 uRimC;vec4 uFogC;vec4 uFogP;vec4 uPLp[4];vec4 uPLc[4];vec4 uMisc;vec4 uHaze;};
#define uTime uCam.w
`;
const GLSL_NOISE=`
float h11(float n){return fract(sin(n*127.1+311.7)*43758.5453);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm2(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn2(p);p=p*2.03+17.1;a*=.5;}return s;}
float fbm3(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn3(p);p=p*2.03+17.1;a*=.5;}return s;}
`;
const GLSL_LIT=`uniform sampler2DShadow uShM;
float shadowAt(vec3 w,vec3 n){vec4 s=uSh*vec4(w+n*2.6,1.);vec3 q=s.xyz*.5+.5;if(q.x<.002||q.x>.998||q.y<.002||q.y>.998||q.z>.999)return 1.;
  float t=uMisc.z,r=0.;q.z-=.0012;r+=texture(uShM,vec3(q.xy+vec2(-.7,-.35)*t,q.z));r+=texture(uShM,vec3(q.xy+vec2(.35,-.7)*t,q.z));r+=texture(uShM,vec3(q.xy+vec2(.7,.35)*t,q.z));r+=texture(uShM,vec3(q.xy+vec2(-.35,.7)*t,q.z));
  vec2 e=smoothstep(vec2(.0),vec2(.06),q.xy)*smoothstep(vec2(.0),vec2(.06),1.-q.xy);return mix(1.,mix(1.,r*.25,uKeyD.w),e.x*e.y);}
vec3 fogged(vec3 c,vec3 w){vec3 d=w-uCam.xyz;float L=length(d);d/=L;float h=exp(-max(w.y,0.)*uFogP.x);float f=1.-exp(-max(L-uFogP.y,0.)*uFogC.w*(.35+h));f=min(f,uFogP.z);
  float s=pow(max(dot(d,normalize(uKeyD.xyz)),0.),6.);return mix(c,uFogC.rgb+uHaze.rgb*s*uFogP.w,f);}
vec3 points(vec3 w,vec3 n,float wrap){vec3 r=vec3(0.);for(int i=0;i<4;i++){if(uPLc[i].w<.5)continue;vec3 d=uPLp[i].xyz-w;float L=length(d);float a=max(0.,1.-L/uPLp[i].w);a*=a;r+=uPLc[i].rgb*a*clamp((dot(n,d/L)+wrap)/(1.+wrap),0.,1.);}return r;}
`;
function mkProg(vs,fs,defs){
  const D=defs?defs.split(' ').map(d=>'#define '+d.replace('=',' ')+'\n').join(''):'',mk=(ty,s)=>{const o=gl.createShader(ty);gl.shaderSource(o,GLSL_HEAD+D+GLSL_FRAME+s);gl.compileShader(o);return o;};
  const a=mk(gl.VERTEX_SHADER,vs),b=mk(gl.FRAGMENT_SHADER,fs),p=gl.createProgram();gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);
  const P={p,u:{},chk:0,a,b,src:[vs,fs]};PROGS.push(P);return P;}
const PROGS=[];
function useProg(P){
  if(!P.chk){P.chk=1;if(!gl.getProgramParameter(P.p,gl.LINK_STATUS)){const lg=s=>gl.getShaderInfoLog(s)||'';console.error('shader: '+gl.getProgramInfoLog(P.p)+'\n'+lg(P.a)+'\n'+lg(P.b));}
    const n=gl.getProgramParameter(P.p,gl.ACTIVE_UNIFORMS)||0;for(let i=0;i<n;i++){const q=gl.getActiveUniform(P.p,i);if(q){const nm=q.name.replace('[0]','');P.u[nm]=gl.getUniformLocation(P.p,q.name);}}
    const ix=gl.getUniformBlockIndex(P.p,'Frame');if(ix!==gl.INVALID_INDEX&&ix<1e6)gl.uniformBlockBinding(P.p,ix,0);}
  if(useProg.cur!==P){gl.useProgram(P.p);useProg.cur=P;}
  return P.u;}

/* ---------------- meshes ----------------
   one vertex layout for everything solid: position, normal, colour + emission, material (ao, gloss, outline, sway), bones */
const VSTRIDE=32;
class MeshB{
  constructor(){this.P=[];this.N=[];this.C=[];this.M=[];this.J=[];this.W=[];this.I=[];}
  get n(){return this.P.length/3;}
  v(p,n,c,m,j,w){this.P.push(p[0],p[1],p[2]);this.N.push(n[0],n[1],n[2]);this.C.push(c[0],c[1],c[2],c[3]||0);this.M.push(m[0],m[1],m[2],m[3]||0);
    if(j){this.J.push(j[0],j[1]||0,j[2]||0,j[3]||0);this.W.push(w[0],w[1]||0,w[2]||0,w[3]||0);}else{this.J.push(0,0,0,0);this.W.push(1,0,0,0);}return this.P.length/3-1;}
  t(a,b,c){this.I.push(a,b,c);}
  bake(){const n=this.n,ab=new ArrayBuffer(n*VSTRIDE),f=new Float32Array(ab),i8=new Int8Array(ab),u8=new Uint8Array(ab),cl=v=>v<0?0:v>1?255:Math.round(v*255);
    for(let i=0;i<n;i++){const o=i*8,b=i*VSTRIDE;f[o]=this.P[i*3];f[o+1]=this.P[i*3+1];f[o+2]=this.P[i*3+2];
      const nx=this.N[i*3],ny=this.N[i*3+1],nz=this.N[i*3+2],l=Math.hypot(nx,ny,nz)||1;i8[b+12]=nx/l*127;i8[b+13]=ny/l*127;i8[b+14]=nz/l*127;
      for(let k=0;k<4;k++){u8[b+16+k]=cl(this.C[i*4+k]);u8[b+20+k]=cl(this.M[i*4+k]);u8[b+24+k]=this.J[i*4+k];u8[b+28+k]=cl(this.W[i*4+k]);}}
    return mkMesh(u8,this.I,n);}
}
function mkMesh(u8,idx,n){if(!gl)return{u8,idx:n>65535?new Uint32Array(idx):new Uint16Array(idx),nv:n};   // on a worker: only the numbers
  const vao=gl.createVertexArray(),vb=gl.createBuffer(),ib=gl.createBuffer(),big=n>65535;gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,u8,gl.STATIC_DRAW);
  vLayout();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx.buffer?idx:big?new Uint32Array(idx):new Uint16Array(idx),gl.STATIC_DRAW);gl.bindVertexArray(null);
  return{vao,vb,ib,n:idx.length,ty:big?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT};}
function vLayout(){const A=(l,s,t,nm,o)=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,t,nm,VSTRIDE,o);};
  A(0,3,gl.FLOAT,false,0);A(1,4,gl.BYTE,true,12);A(2,4,gl.UNSIGNED_BYTE,true,16);A(3,4,gl.UNSIGNED_BYTE,true,20);gl.enableVertexAttribArray(4);gl.vertexAttribIPointer(4,4,gl.UNSIGNED_BYTE,VSTRIDE,24);A(5,4,gl.UNSIGNED_BYTE,true,28);}
/* a mesh whose vertices are rewritten every frame (cloth, hair strands, trails) */
function dynMesh(maxV,maxI){const vao=gl.createVertexArray(),vb=gl.createBuffer(),ib=gl.createBuffer(),ab=new ArrayBuffer(maxV*VSTRIDE);gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,ab.byteLength,gl.DYNAMIC_DRAW);
  vLayout();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,maxI*2,gl.DYNAMIC_DRAW);gl.bindVertexArray(null);
  return{vao,vb,ib,n:0,ty:gl.UNSIGNED_SHORT,f:new Float32Array(ab),i8:new Int8Array(ab),u8:new Uint8Array(ab),idx:new Uint16Array(maxI),nv:0,maxV,maxI,
    reset(){this.nv=0;this.n=0;},
    v(x,y,z,nx,ny,nz,c,m){const i=this.nv++;if(i>=maxV){this.nv--;return 0;}const o=i*8,b=i*VSTRIDE;this.f[o]=x;this.f[o+1]=y;this.f[o+2]=z;this.i8[b+12]=nx*127;this.i8[b+13]=ny*127;this.i8[b+14]=nz*127;
      this.u8[b+16]=c[0]*255;this.u8[b+17]=c[1]*255;this.u8[b+18]=c[2]*255;this.u8[b+19]=(c[3]||0)*255;this.u8[b+20]=m[0]*255;this.u8[b+21]=m[1]*255;this.u8[b+22]=m[2]*255;this.u8[b+23]=(m[3]||0)*255;this.u8[b+28]=255;return i;},
    t(a,b,c){if(this.n+3>maxI)return;this.idx[this.n++]=a;this.idx[this.n++]=b;this.idx[this.n++]=c;},
    up(fixedI){gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,this.u8,0,this.nv*VSTRIDE);if(!fixedI||!this.iup){gl.bindVertexArray(null);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER,0,this.idx,0,this.n);this.iup=1;}}};}
function drawMesh(m){if(!m.n)return;gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.n,m.ty,0);}

/* ---------------- render targets ---------------- */
const RT={};
const _EXTF=gl&&gl.getExtension('EXT_color_buffer_float');if(gl)gl.getExtension('OES_texture_float_linear');
const HDRF=_EXTF?'RGBA16F':'RGBA8';
function mkTex(w,h,ifmt,fmt,type,filt){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl[ifmt],w,h,0,gl[fmt],gl[type],null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl[filt||'LINEAR']);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl[filt||'LINEAR']);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t;}
function mkRT(w,h,ifmt){w=Math.max(2,w|0);h=Math.max(2,h|0);const hdr=ifmt==='RGBA16F',t=mkTex(w,h,ifmt,'RGBA',hdr?'HALF_FLOAT':'UNSIGNED_BYTE'),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h};}
function freeRT(r){if(!r)return;if(r.t)gl.deleteTexture(r.t);if(r.f)gl.deleteFramebuffer(r.f);if(r.rb)r.rb.forEach(b=>gl.deleteRenderbuffer(b));}
function mkTargets(){
  const w=V.gw,h=V.gh;for(const k of['ms','hdr','ldr','dist'])freeRT(RT[k]);(RT.bl||[]).forEach(freeRT);
  const msaa=QUAL.lvl<2?Math.min(4,gl.getParameter(gl.MAX_SAMPLES)):0;RT.msaa=msaa;
  RT.hdr=mkRT(w,h,HDRF);
  {const f=gl.createFramebuffer(),c=gl.createRenderbuffer(),d=gl.createRenderbuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);
    gl.bindRenderbuffer(gl.RENDERBUFFER,c);msaa?gl.renderbufferStorageMultisample(gl.RENDERBUFFER,msaa,gl[HDRF],w,h):gl.renderbufferStorage(gl.RENDERBUFFER,gl[HDRF],w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,c);
    gl.bindRenderbuffer(gl.RENDERBUFFER,d);msaa?gl.renderbufferStorageMultisample(gl.RENDERBUFFER,msaa,gl.DEPTH_COMPONENT24,w,h):gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);
    RT.ms={f,w,h,rb:[c,d]};}
  RT.ldr=mkRT(w,h,'RGBA8');RT.dist=mkRT(w>>2,h>>2,HDRF);
  RT.bl=[];let bw=w>>1,bh=h>>1;for(let i=0;i<6&&bw>8&&bh>8;i++){RT.bl.push(mkRT(bw,bh,HDRF));bw>>=1;bh>>=1;}
  const ss=QUAL.lvl<1?2048:QUAL.lvl<3?1536:1024;
  if(!RT.sh||RT.sh.w!==ss){if(RT.sh)freeRT(RT.sh);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,ss,ss,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
    for(const[k,v]of[['MIN_FILTER','LINEAR'],['MAG_FILTER','LINEAR'],['WRAP_S','CLAMP_TO_EDGE'],['WRAP_T','CLAMP_TO_EDGE'],['COMPARE_MODE','COMPARE_REF_TO_TEXTURE'],['COMPARE_FUNC','LEQUAL']])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],gl[v]);
    const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);RT.sh={t,f,w:ss,h:ss};}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
}
function resize(){
  const dpr=Math.min(window.devicePixelRatio||1,1.5),w=Math.max(320,innerWidth),h=Math.max(200,innerHeight);
  let s=dpr;const maxPx=2.6e6;if(w*h*s*s>maxPx)s=Math.sqrt(maxPx/(w*h));
  cv.width=Math.round(w*s);cv.height=Math.round(h*s);cv.style.width=w+'px';cv.style.height=h+'px';
  V.W=cv.width;V.H=cv.height;V.px=s;V.k0=Math.min(V.H/480,V.W/780);
  const q=QUAL.scale[QUAL.lvl];V.gw=Math.max(2,Math.round(V.W*q));V.gh=Math.max(2,Math.round(V.H*q));
  GLC.width=V.gw;GLC.height=V.gh;GLC.style.width=w+'px';GLC.style.height=h+'px';
  if(GLOK)mkTargets();
}

/* ---------------- frame uniforms ---------------- */
const UBO={b:null,f:new Float32Array(16*2+4*20)};
if(GLOK){UBO.b=gl.createBuffer();gl.bindBuffer(gl.UNIFORM_BUFFER,UBO.b);gl.bufferData(gl.UNIFORM_BUFFER,UBO.f.byteLength,gl.DYNAMIC_DRAW);gl.bindBufferBase(gl.UNIFORM_BUFFER,0,UBO.b);}
/* what lights the scene; each stage fills this in, cutscenes can override parts of it */
const LIGHT={keyD:[.4,.7,.5],keyC:[1,1,1],shadow:.85,ambS:[.3,.3,.4],ambG:[.15,.13,.12],rimD:[-.5,.4,-.7],rimC:[1,1,1],fogC:[.1,.1,.1],fogD:.0004,fogH:.004,fogS:900,fogM:.9,haze:[1,.8,.6],hazeK:.6,wind:1};
const PLIGHTS=[];   // short-lived lights thrown by effects: {x,y,z,r,c:[rgb],k,l,t}
function flashLight(x,y,col,r,k,l,z){PLIGHTS.push({x,y,z:z===undefined?40:z,r:r||260,c:lin(col),k:k||3,l:l||.25,t:0});if(PLIGHTS.length>14)PLIGHTS.shift();}
const FRAMEL=[];    // lights that last exactly one frame (orbs, beams, fires re-add themselves)
function glowLight(x,y,col,r,k,z){FRAMEL.push({x,y,z:z===undefined?40:z,r,c:lin(col),k});}
const CAM3={vp:null,v:null,p:null,eye:[0,160,900],at:[0,160,0],right:[1,0,0],up:[0,1,0],fwd:[0,0,-1]};
function setCam(){
  const as=V.W/V.H;let eye,at,fov=cam.fov,roll=cam.roll;
  if(cam.free){eye=cam.free.eye;at=cam.free.at;fov=cam.free.fov||fov;roll=cam.free.roll||0;}
  else{const vis=V.H/(V.k0*cam.z),D=vis/2/Math.tan(fov/2);at=[cam.x,-cam.y,cam.tz||0];const cp=Math.cos(cam.pitch);eye=[at[0]+D*Math.sin(cam.yaw)*cp,Math.max(4,at[1]+D*Math.sin(cam.pitch)),at[2]+D*Math.cos(cam.yaw)*cp];}
  const f=vnorm(vsub(at,eye));let r=vnorm(vcross(f,[0,1,0])),u=vcross(r,f);if(roll){const c=Math.cos(roll),s=Math.sin(roll),r2=vadd(vmul(r,c),u,s);u=vadd(vmul(u,c),r,-s);r=r2;}
  if(cam.shx||cam.shy){const sc=vlen(vsub(at,eye))*Math.tan(fov/2)*2/V.H;const o=vadd(vmul(r,-cam.shx*sc),u,cam.shy*sc);eye=vadd(eye,o);at=vadd(at,o);}
  const vm=M4.look(eye,at,u),pm=M4.persp(fov,as,6,9000);CAM3.v=vm;CAM3.p=pm;CAM3.vp=M4.mul(pm,vm);CAM3.eye=eye;CAM3.at=at;CAM3.right=r;CAM3.up=u;CAM3.fwd=f;CAM3.fov=fov;}
/* world (fight coordinates, y down) to interface pixels */
function toScreen(x,y,z){const p=M4.proj(CAM3.vp,[x,-y,z||0]);return[(p[0]*.5+.5)*V.W,(.5-p[1]*.5)*V.H,p[2]];}
const SHV={m:null};
function uploadFrame(vp,eye){
  const f=UBO.f,L=LIGHT;f.set(vp||CAM3.vp,0);
  const c=[cam.free?CAM3.at[0]:clamp(cam.x,-700,700),cam.free?Math.max(110,CAM3.at[1]):110,0],kd=vnorm(L.keyD),lv=M4.look(vadd(c,kd,900),c,Math.abs(kd[1])>.95?[1,0,0]:[0,1,0]),lp=M4.ortho(-560,560,-330,330,100,1900);SHV.m=M4.mul(lp,lv);f.set(SHV.m,16);
  let o=32;const s4=(a,w)=>{f[o++]=a[0];f[o++]=a[1];f[o++]=a[2];f[o++]=w;},e=eye||CAM3.eye;
  s4(e,VT.t);s4(kd,L.shadow);s4(L.keyC,L.wind);s4(L.ambS,0);s4(L.ambG,0);s4(vnorm(L.rimD),1);s4(L.rimC,1);s4(L.fogC,L.fogD);f[o++]=L.fogH;f[o++]=vlen(vsub(CAM3.at,CAM3.eye))+L.fogS;f[o++]=L.fogM;f[o++]=L.hazeK;
  const pl=[];for(const q of FRAMEL)pl.push([q,q.k]);for(const q of PLIGHTS)pl.push([q,q.k*Math.pow(1-q.t/q.l,1.6)]);
  pl.sort((a,b)=>b[1]*b[0].r-a[1]*a[0].r);
  for(let i=0;i<4;i++){const q=pl[i];if(q)s4([q[0].x,-q[0].y,q[0].z],q[0].r);else s4([0,0,0],1);}
  for(let i=0;i<4;i++){const q=pl[i];if(q)s4(vmul(q[0].c,q[1]),1);else s4([0,0,0],0);}
  f[o++]=V.gw;f[o++]=V.gh;f[o++]=1/(RT.sh?RT.sh.w:2048);f[o++]=0;s4(L.haze,0);
  gl.bindBuffer(gl.UNIFORM_BUFFER,UBO.b);gl.bufferSubData(gl.UNIFORM_BUFFER,0,f);
}
const VT={t:0};   // time for things that only move on screen (wind, water, noise)
function stepLights(dt){for(let i=PLIGHTS.length-1;i>=0;i--){const q=PLIGHTS[i];q.t+=dt;if(q.t>=q.l)PLIGHTS.splice(i,1);}}

/* ---------------- post ---------------- */
const VS_FS=`out vec2 vUV;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vUV=p;gl_Position=vec4(p*2.-1.,1.,1.);}`;
const FSV=GLOK&&gl.createVertexArray();
function fsTri(){gl.bindVertexArray(FSV);gl.drawArrays(gl.TRIANGLES,0,3);}
function bindT(u,t,n){gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(u,n);}
const PG={};
function initPost(){
  PG.down=mkProg(VS_FS,`in vec2 vUV;out vec4 o;uniform sampler2D uT;uniform vec4 uP;
   vec3 s(vec2 d){return min(texture(uT,vUV+d*uP.xy).rgb,vec3(24.));}
   void main(){vec3 a=s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1));vec3 b=s(vec2(-2,0))+s(vec2(2,0))+s(vec2(0,-2))+s(vec2(0,2));vec3 c=s(vec2(-2,-2))+s(vec2(2,-2))+s(vec2(-2,2))+s(vec2(2,2));
    vec3 r=a*.125+b*.0625+c*.03125+s(vec2(0))*.125;if(uP.z>0.){float l=max(r.r,max(r.g,r.b));r*=smoothstep(uP.z,uP.z+uP.w,l);}o=vec4(r,1.);}`);
  PG.up=mkProg(VS_FS,`in vec2 vUV;out vec4 o;uniform sampler2D uT;uniform vec4 uP;
   void main(){vec2 d=uP.xy*uP.z;vec3 r=texture(uT,vUV).rgb*4.;r+=(texture(uT,vUV+vec2(d.x,0)).rgb+texture(uT,vUV-vec2(d.x,0)).rgb+texture(uT,vUV+vec2(0,d.y)).rgb+texture(uT,vUV-vec2(0,d.y)).rgb)*2.;
    r+=texture(uT,vUV+d).rgb+texture(uT,vUV-d).rgb+texture(uT,vUV+vec2(d.x,-d.y)).rgb+texture(uT,vUV+vec2(-d.x,d.y)).rgb;o=vec4(r/16.*uP.w,1.);}`);
  PG.final=mkProg(VS_FS,`in vec2 vUV;out vec4 o;uniform sampler2D uT,uB,uD;uniform vec4 uA,uB1,uR,uV,uG0,uG1,uG2,uFl,uTi,uSp,uSc;
   ${GLSL_NOISE}
   vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
   void main(){vec2 uv=vUV;vec4 ds=texture(uD,uv);uv+=ds.xy*.06;
    vec2 c=uv-uR.xy;float rl=length(c*vec2(uV.y,1.));vec3 col;float ca=uA.w+length(ds.xy)*.02;
    if(uR.z>.001){col=vec3(0.);float j=h21(gl_FragCoord.xy);for(int i=0;i<10;i++){float k=1.-uR.z*(float(i)+j)/10.;col+=texture(uT,uR.xy+c*k).rgb;}col/=10.;}
    else if(ca>.0002){vec2 e=c*ca;col=vec3(texture(uT,uv+e).r,texture(uT,uv).g,texture(uT,uv-e).b);}
    else col=texture(uT,uv).rgb;
    vec3 bl=texture(uB,uv).rgb;col+=bl*uA.x;
    // light shafts from the sun, taken from the blurred bright parts
    if(uSc.z>.001){vec2 d=(uSc.xy-uv);vec3 s=vec3(0.);float j=h21(gl_FragCoord.xy+3.);for(int i=0;i<12;i++){float k=(float(i)+j)/12.;s+=min(texture(uB,uv+d*k*.85).rgb,vec3(1.1))*(1.-k);}col+=s/12.*uSc.z;}
    col*=uA.y;
    // grade: shadows, mids, highlights each pushed toward the stage's palette
    float l=dot(col,vec3(.25,.62,.13));col=mix(vec3(l),col,uA.z);float lt=l/(1.+l);col*=mix(uG0.rgb,mix(uG1.rgb,uG2.rgb,smoothstep(.35,.85,lt)),smoothstep(.0,.35,lt));
    col=mix(col,uTi.rgb,uTi.a);
    // light too strong for the screen keeps its colour, and only the very heart of it goes white
    float mx=max(col.r,max(col.g,col.b));if(mx>.8){float e=log2(mx/.8);col=mix(col/mx,vec3(1.),smoothstep(1.2,5.2,e)*.95)*(.8+1.5*(1.-exp(-e*.5)));}
    col=aces(col);
    // speed lines, drawn on like ink over the frame
    if(uSp.a>.001){float an=atan(c.y,c.x*uV.y);float n=h11(floor(an*46.)+floor(uTime*20.)*7.);float n2=h11(floor(an*46.)*3.1+floor(uTime*20.));float r=length(c*vec2(uV.y,1.));float w=smoothstep(.62,1.,n)*smoothstep(.28+n2*.25,.75,r);col=mix(col,uSp.rgb,w*uSp.a);}
    float v=smoothstep(1.25,.35,length((vUV-.5)*vec2(1.15,1.)));col*=mix(1.,v,uV.x);
    col=mix(col,uFl.rgb,uFl.a);
    col=pow(col,vec3(1./2.2));col+=(h21(gl_FragCoord.xy+fract(uTime)*91.)-.5)*uV.z;
    if(abs(vUV.y-.5)>.5-uV.w)col=vec3(0.);
    o=vec4(col,dot(col,vec3(.299,.587,.114)));}`);
  /* edge smoothing for the cheaper levels: find the edge, walk along it both ways, shift by how close its end is */
  PG.fxaa=mkProg(VS_FS,`in vec2 vUV;out vec4 o;uniform sampler2D uT;uniform vec4 uP;
   float L(vec2 q){return textureLod(uT,q,0.).a;}
   void main(){vec2 r=uP.xy;vec4 m=textureLod(uT,vUV,0.);float n=L(vUV+vec2(0.,r.y)),s=L(vUV-vec2(0.,r.y)),e=L(vUV+vec2(r.x,0.)),w=L(vUV-vec2(r.x,0.));
    float mx=max(m.a,max(max(n,s),max(e,w))),mn=min(m.a,min(min(n,s),min(e,w))),R=mx-mn;if(R<max(.035,mx*.1)){o=vec4(m.rgb,1.);return;}
    float ne=L(vUV+r),sw=L(vUV-r),nw=L(vUV+vec2(-r.x,r.y)),se=L(vUV+vec2(r.x,-r.y));
    float sb=smoothstep(0.,1.,clamp(abs((2.*(n+s+e+w)+ne+nw+se+sw)/12.-m.a)/R,0.,1.));sb=sb*sb*.6;
    bool hz=abs(n+s-2.*m.a)*2.+abs(ne+se-2.*e)+abs(nw+sw-2.*w)>=abs(e+w-2.*m.a)*2.+abs(ne+nw-2.*n)+abs(se+sw-2.*s);
    float p1=hz?n:e,p0=hz?s:w,g1=abs(p1-m.a),g0=abs(p0-m.a),px=hz?r.y:r.x,g=max(g1,g0)*.25,lm=(m.a+(g1>=g0?p1:p0))*.5;if(g1<g0)px=-px;
    vec2 u=vUV+(hz?vec2(0.,px*.5):vec2(px*.5,0.)),st=hz?vec2(r.x,0.):vec2(0.,r.y),a=u,b=u;float da=0.,db=0.;bool ea=false,eb=false;
    for(int i=0;i<7;i++){float k=i<3?1.:float(i)-1.;if(!ea){a+=st*k;da=L(a)-lm;ea=abs(da)>=g;}if(!eb){b-=st*k;db=L(b)-lm;eb=abs(db)>=g;}if(ea&&eb)break;}
    float A=hz?a.x-vUV.x:a.y-vUV.y,B=hz?vUV.x-b.x:vUV.y-b.y;bool na=A<B;float dl=na?da:db,f=((dl>=0.)==(m.a-lm>=0.))?0.:.5-min(A,B)/(A+B);f=max(f,sb);
    o=vec4(textureLod(uT,vUV+(hz?vec2(0.,px*f):vec2(px*f,0.)),0.).rgb,1.);}`);
}
/* per-stage grade: multipliers for shadows, mids and highlights */
const GRADE={lo:[1,1,1],mid:[1,1,1],hi:[1,1,1],sat:1.06,exp:1,bloom:.85,shaft:0,sun:null};
function runPost(){
  const w=V.gw,h=V.gh;gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.depthMask(false);
  const flat=!!POST.imp;
  if(!flat&&POST.bloom>0){let src=RT.hdr;const u=useProg(PG.down);
    RT.bl.forEach((b,i)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,b.f);gl.viewport(0,0,b.w,b.h);bindT(u.uT,src.t,0);gl.uniform4f(u.uP,1/src.w,1/src.h,i===0?1.05:0,.9);fsTri();src=b;});
    const q=useProg(PG.up);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
    for(let i=RT.bl.length-1;i>0;i--){const s=RT.bl[i],d=RT.bl[i-1];gl.bindFramebuffer(gl.FRAMEBUFFER,d.f);gl.viewport(0,0,d.w,d.h);bindT(q.uT,s.t,0);gl.uniform4f(q.uP,1/s.w,1/s.h,1,i>3?.9:.8);fsTri();}
    gl.disable(gl.BLEND);}
  const aa=!RT.msaa;gl.bindFramebuffer(gl.FRAMEBUFFER,aa?RT.ldr.f:null);gl.viewport(0,0,w,h);
  const u=useProg(PG.final);bindT(u.uT,RT.hdr.t,0);bindT(u.uB,RT.bl[0].t,1);bindT(u.uD,RT.dist.t,2);
  const F=lin(POST.flashC),T=lin(POST.tintC),SP=lin(POST.speedC),G=GRADE,f0=flat?0:1;
  gl.uniform4f(u.uA,f0*G.bloom*POST.bloom*.22,flat?1:G.exp*POST.exposure*(1-POST.dark),flat?1:G.sat*POST.sat,POST.ca+(flat?0:.0012));
  gl.uniform4f(u.uR,POST.rx,1-POST.ry,POST.radial,0);gl.uniform4f(u.uV,flat?0:.62*POST.vig,w/h,flat?0:.018,.11*E.o(clamp(POST.letter,0,1)));
  const one=[1,1,1],a=flat?one:G.lo,b=flat?one:G.mid,c=flat?one:G.hi;gl.uniform4f(u.uG0,a[0],a[1],a[2],1);gl.uniform4f(u.uG1,b[0],b[1],b[2],1);gl.uniform4f(u.uG2,c[0],c[1],c[2],1);
  gl.uniform4f(u.uFl,F[0],F[1],F[2],flat?0:clamp(POST.flash,0,1));gl.uniform4f(u.uTi,T[0],T[1],T[2],flat?0:clamp(POST.tint,0,1));gl.uniform4f(u.uSp,Math.pow(SP[0],1/2.2),Math.pow(SP[1],1/2.2),Math.pow(SP[2],1/2.2),POST.speed);
  let sx=0,sy=0,sk=0;if(G.shaft>0&&G.sun&&!flat){const p=M4.proj(CAM3.vp,vadd(CAM3.eye,G.sun,4000));if(p[2]>0){sx=p[0]*.5+.5;sy=p[1]*.5+.5;sk=G.shaft*.2*clamp(1.6-Math.hypot(sx-.5,sy-.5),0,1);}}
  gl.uniform4f(u.uSc,sx,sy,sk,0);fsTri();
  if(aa){gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);const q=useProg(PG.fxaa);bindT(q.uT,RT.ldr.t,0);gl.uniform4f(q.uP,1/w,1/h,0,0);fsTri();}
}
if(GLOK){GLC.addEventListener('webglcontextlost',e=>e.preventDefault());GLC.addEventListener('webglcontextrestored',()=>location.reload());}
