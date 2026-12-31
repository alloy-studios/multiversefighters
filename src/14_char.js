
/* =======================================================================
   CHARACTERS ON SCREEN — cel shading: lit, shade and deep shade with hard
   steps, a rim from the stage's back light, a thin second rim in the
   fighter's own colour, ink outlines, and the passes that go with it
   (shadow, afterimage, aura, impact frame).
   ======================================================================= */
const VS_CHAR=`layout(location=0) in vec3 aP;layout(location=1) in vec4 aN;layout(location=2) in vec4 aC;layout(location=3) in vec4 aM;layout(location=4) in uvec4 aJ;layout(location=5) in vec4 aW;
#ifdef SKIN
uniform vec4 uBo[120];
#endif
uniform vec4 uOut;   // outline: width in pixels, mode, spread along the normal, depth push
out vec3 vW,vN,vB,vBN;out vec4 vC,vM;
void main(){
#ifdef SKIN
 vec4 r0=vec4(0.),r1=vec4(0.),r2=vec4(0.);vec4 wt=aW/max(dot(aW,vec4(1.)),1e-3);   // bytes rarely add up to one, and the error grows with height above the ground
 for(int i=0;i<4;i++){int b=int(aJ[i])*3;float w=wt[i];r0+=uBo[b]*w;r1+=uBo[b+1]*w;r2+=uBo[b+2]*w;}
 vec4 p=vec4(aP,1.);vW=vec3(dot(r0,p),dot(r1,p),dot(r2,p));vN=normalize(vec3(dot(r0.xyz,aN.xyz),dot(r1.xyz,aN.xyz),dot(r2.xyz,aN.xyz)));
#else
 vW=aP;vN=normalize(aN.xyz);
#endif
 vB=aP;vBN=aN.xyz;vC=aC;vM=aM;vW+=vN*uOut.z;
#ifdef SHADOW
 gl_Position=uSh*vec4(vW-vN*.4,1.);
#else
 gl_Position=uVP*vec4(vW,1.);
 if(uOut.x>0.){vec4 q=uVP*vec4(vW+vN,1.);vec2 d=q.xy/q.w-gl_Position.xy/gl_Position.w;d.x*=uMisc.x/uMisc.y;float l=length(d);if(l>1e-6)d/=l;d.x*=uMisc.y/uMisc.x;float px=uOut.x*aM.z*clamp(620./gl_Position.w,.45,2.4);gl_Position.xy+=d*px*2./uMisc.y*gl_Position.w;gl_Position.z+=uOut.w*gl_Position.w;}
#endif
}`;
const FS_CHAR=`in vec3 vW,vN,vB,vBN;in vec4 vC,vM;out vec4 o;
uniform vec4 uAcc;    // the fighter's colour, and how strongly it rims them
uniform vec4 uTint;   // flat colour laid over (hit flash, freeze), amount in a
uniform vec4 uFx;     // x: alpha, y: dissolve, z: glow of lit parts, w: mode
uniform vec4 uFace;   // which face, blink, paint on/off
uniform sampler2D uPt;
${GLSL_NOISE}${GLSL_LIT}
void main(){
 vec3 N=normalize(vN),Vd=normalize(uCam.xyz-vW);
#ifdef TWOSIDE
 if(!gl_FrontFacing)N=-N;
#endif
 float dis=uFx.y;if(dis>0.){float n=vn3(vW*.12)*.6+vn3(vW*.31)*.4;if(n<dis)discard;if(n<dis+.07){o=vec4(uAcc.rgb*3.,1.);return;}}
 if(uFx.x<1.){float b=h21(gl_FragCoord.xy);if(uFx.w<.5&&b>uFx.x)discard;}
 vec3 alb=vC.rgb;float em=vC.a,gloss=vM.y,ao=vM.x;
 int pid=int(vM.w*4.+.5);if(pid==3&&uFace.w>0.&&vB.y>uFace.w)discard;
 if(pid>0&&pid<3&&uFace.z>.5){
  if(pid==1){vec2 uv=vec2((vB.z+11.)/22.,(174.-vB.y)/22.);if(vBN.x>.05&&uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){uv.x=1.-uv.x;vec2 q=vec2((uv.x+uFace.x)*.25,uv.y*.5);vec4 t=texture(uPt,q);alb=mix(alb,t.rgb,t.a);vec4 e=texture(uPt,vec2(.5+(uv.x+uFace.x)*.125,.5+uv.y*.25));em=max(em,e.a);alb=mix(alb,e.rgb,e.a);}}
  else{vec2 uv=vec2((vB.z+24.)/48.,(158.-vB.y)/48.);if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){float f=vBN.x>0.?0.:1.;if(f<.5)uv.x=1.-uv.x;vec4 t=texture(uPt,vec2((uv.x+f)*.25,.5+uv.y*.5));alb=mix(alb,t.rgb,t.a);}}}
 alb=pow(alb,vec3(2.2));
 if(uFx.w>1.5){ // impact frame: two flat tones, ink where the light isn't
  float l=dot(N,normalize(uKeyD.xyz))*.5+.5+(1.-max(dot(N,Vd),0.))*.35+em;o=vec4(l>.86?uTint.rgb:uAcc.rgb,1.);return;}
 if(uFx.w>.5){ // afterimage and aura: only the edge glows
  float f=1.-max(dot(N,Vd),0.);o=vec4(uAcc.rgb*(pow(f,1.6)*1.5+.1)*uFx.x,0.);return;}
 vec3 L=normalize(uKeyD.xyz);float sh=shadowAt(vW,N);
 if(pid==1){L=normalize(L+Vd*1.15);sh=mix(sh,1.,.75);}   // the light always finds a face, whichever way they stand
 float nl=dot(N,L)*.5+.5;
 float li=nl-(1.-ao)*.34,w=.022;
 float lit=smoothstep(.52-w,.52+w,li)*sh,mid=smoothstep(.25-w*1.6,.25+w*1.6,li+(sh-.5)*.06);
 vec3 amb=mix(uAmbG.rgb,uAmbS.rgb,N.y*.5+.5);
 vec3 dark=alb*amb*vec3(.5,.47,.62),shade=alb*amb*1.12,lite=alb*(amb*.62+uKeyC.rgb);
 vec3 c=mix(mix(dark,shade,mid),lite,lit);
 c+=alb*points(vW,N,.25)*1.15;
 // sheen: a hard band on metal, hair and leather
 vec3 H=normalize(L+Vd);float sp=pow(max(dot(N,H),0.),mix(14.,90.,gloss));c+=(uKeyC.rgb*.7+alb*uKeyC.rgb)*smoothstep(.36,.44,sp)*smoothstep(.22,.6,gloss)*gloss*(sh*.85+.15)*.9;
 float nv=max(dot(N,Vd),0.),f=1.-nv,thin=1.-smoothstep(.10,.34,fwidth(f));   // a rim thinner than a pixel only sparkles: let it go
 float rk=smoothstep(.60,.69,f+(ao-1.)*.25)*smoothstep(-.12,.2,dot(N,normalize(uRimD.xyz)));c+=uRimC.rgb*rk*(.35+alb*1.4)*(.45+.55*ao)*thin;
 float r2=smoothstep(.72,.80,f)*smoothstep(-.1,.3,dot(N,normalize(vec3(-uRimD.x,.15,uRimD.z))));c+=uAcc.rgb*r2*uAcc.a*(.5+alb)*ao*thin;
 c=min(c,vec3(2.2));   // or one bright sample outshouts its neighbours along every edge
 c=mix(c,alb*(2.2+uFx.z*3.2),em);
 c=mix(c,uTint.rgb,uTint.a);
 o=vec4(fogged(c,vW),1.);
}`;
const FS_LINE=`in vec3 vW,vN,vB,vBN;in vec4 vC,vM;out vec4 o;uniform vec4 uAcc,uTint,uFx,uFace;uniform sampler2D uPt;${GLSL_NOISE}${GLSL_LIT}
void main(){if(vM.z<.02||(vM.w>.6&&uFace.w>0.&&vB.y>uFace.w))discard;if(uFx.y>0.){float n=vn3(vW*.12)*.6+vn3(vW*.31)*.4;if(n<uFx.y)discard;}if(uFx.x<1.&&h21(gl_FragCoord.xy)>uFx.x)discard;
 if(uFx.w>1.5){o=vec4(uAcc.rgb,1.);return;}vec3 a=pow(vC.rgb,vec3(2.2));o=vec4(fogged(mix(a*.045,uTint.rgb,uTint.a*.8),vW),1.);}`;
const FS_SHD=`in vec3 vW,vN,vB,vBN;in vec4 vC,vM;out vec4 o;void main(){o=vec4(1.);}`;
function initChar(){
  for(const[k,d]of[['chS','SKIN'],['chC','CLOTHV']]){PG[k]=mkProg(VS_CHAR,FS_CHAR,d);PG[k+'L']=mkProg(VS_CHAR,FS_LINE,d);PG[k+'D']=mkProg(VS_CHAR,FS_SHD,d+' SHADOW');}
}
/* ---------------- a built fighter: mesh + painted face and chest ---------------- */
const CHARS={};
function charOf(id){let c=CHARS[id];if(c)return c;c=buildChar(chOf(id));CHARS[id]=c;return c;}
function paintTex(paint){const c=document.createElement('canvas');c.width=2048;c.height=1024;const g=c.getContext('2d');
  const FN=['open','shut','hurt','shout'];
  FN.forEach((m,i)=>{g.save();g.beginPath();g.rect(i*512,0,512,512);g.clip();g.translate(i*512,0);g.scale(512/22,512/22);g.translate(11,0);paint.face(g,m);g.restore();
    if(paint.glow){g.save();g.beginPath();g.rect(1024+i*256,512,256,256);g.clip();g.translate(1024+i*256,512);g.scale(256/22,256/22);g.translate(11,0);paint.glow(g,m);g.restore();}});
  if(paint.torso)[0,1].forEach(i=>{g.save();g.beginPath();g.rect(i*512,512,512,512);g.clip();g.translate(i*512,512);g.scale(512/48,512/48);g.translate(24,0);paint.torso(g,i?'back':'front');g.restore();});
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t;}
const FACEN={open:0,shut:1,hurt:2,shout:3};
/* one pass over one body. o: {acc,accK,tint,tintK,alpha,dis,hot,mode,face,out,spread} */
function drawChar(R,pass,o){
  o=o||{};const C=R.C;if(!C||!R.ok)return;const line=pass==='line',sh=pass==='shadow',suf=line?'L':sh?'D':'';
  const set=(P)=>{const u=useProg(P);if(!sh){const a=o.acc||[1,1,1],t=o.tint||[0,0,0];gl.uniform4f(u.uAcc,a[0],a[1],a[2],o.accK===undefined?.5:o.accK);gl.uniform4f(u.uTint,t[0],t[1],t[2],o.tintK||0);gl.uniform4f(u.uFx,o.alpha===undefined?1:o.alpha,o.dis||0,o.hot||0,o.mode||0);if(u.uFace)gl.uniform4f(u.uFace,FACEN[o.face]||0,0,1,o.veil?lerp(169.5,157,o.veil):0);if(u.uPt)bindT(u.uPt,C.tex,3);if(u.uShM){gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,RT.sh.t);gl.uniform1i(u.uShM,4);}}
    gl.uniform4f(u.uOut,line?(o.out===undefined?1.25:o.out):0,0,o.spread||0,line?.00002:0);return u;};
  const mir=(R.face<0)!==!!R.flip;gl.enable(gl.CULL_FACE);
  let u=set(PG['chS'+suf]);gl.uniform4fv(u.uBo,o.bones||R.m);gl.frontFace(mir?gl.CW:gl.CCW);gl.cullFace(line?gl.FRONT:gl.BACK);drawMesh(C.mesh);
  gl.frontFace(R.flip?gl.CW:gl.CCW);
  if(R.cloth&&!o.bones){u=set(PG['chC'+suf]);if(!line)gl.disable(gl.CULL_FACE);else{gl.enable(gl.CULL_FACE);gl.cullFace(gl.FRONT);}drawMesh(R.cloth.mesh);gl.enable(gl.CULL_FACE);}
  gl.cullFace(gl.BACK);gl.frontFace(gl.CCW);
}
/* ---------------- the body a fighter, puppet or portrait is drawn with ---------------- */
function rigOf(f){let R=f.rig;if(!R||R.ch!==f.ch){if(R)clothFree(R);R=f.rig=mkRig(f.ch);R.C=charOf(f.ch.id);if(R.C.cloth.length)clothInit(R,R.C.cloth);}return R;}
/* pose -> bones -> cloth. dt is game time (0 holds everything still) */
function poseBody(f,dt,o){const R=rigOf(f);solveRig(R,f,dt,o);if(R.cloth)clothStep(R,dt);
  // blink now and then; the face follows what is happening
  R.bt-=dt;if(R.bt<0){R.bt=rnd(4.5,1.6);R.blink=.11;}if(R.blink>0)R.blink-=dt;return R;}
function faceOf(f){if(f.faceSet)return f.faceSet;const s=f.st;if(s==='hit'||s==='thrown'||s==='ko'||s==='down')return f.hp<=0&&f.ground?'shut':'hurt';if(f.talk&&Math.sin(VT.t*19)+Math.sin(VT.t*11.3)*.7>.1)return 'shout';
  if(s==='move'&&f.mv&&f.mv.cls!=='L'&&f.hot)return 'shout';return f.rig&&f.rig.blink>0?'shut':'open';}
