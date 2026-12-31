
/* =======================================================================
   THE FIGHTERS — each fighter's build, clothes, hair, face and weapon.
   Weapons are built along +x with their edge down (-y); they ride bones
   35 (near hand) and 36 (far hand).
   ======================================================================= */
const RX=(id,o)=>Object.assign(chOf(id),o);
const spikes=(s,L,col,o)=>{for(const q of L)s.spike(s.H(...q[0]),q[1],q[2]*(s.hz||1),q[3]*(s.hz||1),col,Object.assign({},o,q[4]));};
const arc=(a0,a1,n,f)=>{for(let i=0;i<n;i++)f(lerp(a0,a1,n>1?i/(n-1):.5),i);};

/* ---------------- ASHEN: a burnt swordsman, cracks still glowing, a coat in ribbons ---------------- */
DEF.ashen=ch=>{Object.assign(ch,{two:[-21,-9],tilt:.26});
  const s=new Sculpt(ch,{ms:.8,sw:1.12,waist:.94,leg:.96,arm:.98,jaw:.95}),sk='#8d8682',coat='#1d1a22',red='#b3121f';
  s.skinHead(sk,{ears:0});s.skinUpper(sk);s.hands('#8d8682');
  // hakama, wrapped shins
  s.cut([...s.pelvis,...s.thigh,...s.shin],'#26222b',{off:1.7,y0:20,y1:108,fold:.6,puff:(x,y)=>y<70?Math.max(0,(70-y)*.055):0});
  s.boots('#17141a',{top:26,sole:'#0c0a0d',fold:.3});
  s.cut([...s.torso,...s.uarm],coat,{off:2.5,y0:92,slv:25,vee:[108,.42],fold:.5,neck:152,nr:7.2});
  // the high torn collar
  s.layer([cone(2,[-2.5,149,0],[-2.2,158,0],9.4,11.4,{k:3})],coat,{off:0,h:1.1,bw:[s.ribs[0],s.neck[0]],soft:7,mod:(d,x,y,z)=>{const r=Math.hypot(x+2.4,z*.94);return Math.max(Math.abs(d+1)-1,149-y,y-157.5+Math.max(0,x)*.55-hash(Math.floor(Math.atan2(z,x)*3))*2,x-6.5+Math.abs(z)*.1);}});
  s.layer([cone(2,[-2.5,149,0],[-2.2,158,0],9.4,11.4,{k:3})],red,{off:-1.7,h:1.2,line:0,bw:[s.ribs[0],s.neck[0]],soft:7,mod:(d,x,y)=>Math.max(Math.abs(d+.3)-.4,149-y,y-156.6+Math.max(0,x)*.55,x-6)});
  s.belt('#7c1420',104,7,{off:3});
  // plated forearm and shoulder on the sword side
  s.layer(s.farm.slice(0,1),'#3a333c',{off:1.5,g:.55,mod:(d,x,y,z)=>Math.max(d,34-s.armU(y,z),s.armU(y,z)-56)});
  s.layer(s.farm.slice(1),'#5a4a44',{off:1,fold:0,mod:(d,x,y,z)=>{const u=s.armU(y,z);return Math.max(d-Math.abs(Math.sin(u*.8))*.4,33-u,u-58);}});
  for(let i=0;i<3;i++)s.layer([ball(5,[-1,143-i*4.4,18+i*2.2],[8.2,6.4,6.6],{k:3})],i===1?'#4a1118':'#2f2a32',{off:.6,h:1.2,g:.6,bw:[s.uarm[0],s.ribs[0]],soft:5,mod:(d,x,y,z)=>Math.max(Math.abs(d+.8)-.9,138.5-i*4.4-y+(z-18)*-.25)});
  // cracks of ember across the chest and arm
  s.paint.torso=(g,side)=>{if(side!=='front')return;};
  s.paint.face=faceKit({iris:'#ff2030',iris2:'#ffb0a0',white:'#2a0c10',ew:2.5,eh:1.35,ang:.24,by:2.7,bang:-.35,bt:.8,brow:'#e8e2dc',lid:'#120a0c',mouth:'#2c1416',line:'#5a4a48',smile:-.1,over(g,m){g.strokeStyle='#c8202a';g.lineWidth=.28;g.lineCap='round';for(const[a,b,c,d,e,f]of[[-7,6,-5.4,8.4,-6.2,10],[6.6,13.4,5,15,5.6,17.4],[-6.4,13.6,-5.2,15.6,-6,17]]){g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.lineTo(e,f);g.stroke();}}});
  s.paint.glow=(g,m)=>{glowEyes('#ff2436',{w:2.5,h:1.15,ang:.26})(g,m);};
  s.cap('#d8d2cc',{line:167.5,nape:152});
  spikes(s,[[[2,178,3],[.12,1,.35],15,3.6,{bend:[-.6,0,.2]}],[[2,178,-3],[.12,1,-.4],15,3.6,{bend:[-.6,0,-.2]}],[[-3,178,0],[-.45,1,0],18,4.2],[[-5,175,6],[-.6,.6,.6],17,3.8],[[-5,175,-6],[-.6,.6,-.6],17,3.8],[[-9,170,3],[-1,.15,.3],20,4,{bend:[0,-.7,0]}],[[-9,170,-3],[-1,.15,-.3],20,4,{bend:[0,-.7,0]}],
    [[-9,164,4],[-.8,-.5,.3],24,3.8,{bend:[.2,-.8,0]}],[[-9,164,-4],[-.8,-.5,-.3],24,3.8,{bend:[.2,-.8,0]}],[[-9,160,0],[-.7,-.8,0],28,4,{bend:[.1,-.6,0]}]],'#d9d3cd',{tip:'#8a1a22'});
  for(const[a,t0,t1,h,w]of[[.12,.25,1.02,12,2.6],[-.3,.25,1.0,15,2.8],[.55,.25,1.1,14,2.8],[-.75,.25,1.1,15,2.8],[1.05,.3,1.25,17,2.8],[-1.2,.3,1.25,17,2.8],[1.55,.35,1.35,20,3],[-1.65,.35,1.35,20,3],[2.1,.35,1.3,22,3.2],[-2.2,.35,1.3,22,3.2]])s.lock(a,t0,t1,h,w,'#dcd6d0',{tip:'#7c1a22',out:.4});
  s.cloth.push({ring:ringOf(0,104,11.5,14.5,.75,TAU-.75,13,{out:.42}),n:8,len:(i,c)=>58+hash(i*3.3)*14,col:coat,col2:'#120d12',lining:red,stiff:.1,rag:.55,flare:.75,grav:860},
    {b:0,p:[10,104,8],dir:[.3,-1,.2],n:7,len:44,r:[2.2,2.6],flat:1,col:'#7c1420',col2:'#4a0a12',side:[0,0,1]},{b:0,p:[10,104,5],dir:[.3,-1,0],n:6,len:36,r:[2,2.4],flat:1,col:'#7c1420',col2:'#4a0a12',side:[0,0,1]});
  // the odachi: longer than he is wide, its edge still hot
  const bl=[];for(let i=0;i<=12;i++){const t=i/12;bl.push([4+t*101,6*t*t-.3,2.5*(1-t*.12)*(t>.93?(1-t)/.07*.9+.08:1),.62*(1-t*.3)]);}
  s.solid(GEO.blade(bl,{single:1}),null,'#c9ccd6',35,{g:1,line:.8});const eg=bl.map(p=>[p[0],p[1]-p[2]*.86,p[2]*.22,.7]);s.solid(GEO.blade(eg),null,vc('#ff3a3a',.85),35,{line:0});
  s.solid(GEO.tube([[-28,-.6,0,1.35,1.15],[-10,0,0,1.25,1.05],[2,0,0,1.35,1.15]],8),null,(p)=>vc((Math.floor(p[0]*.55)&1)?'#5a0f18':'#1a1216'),35,{g:.2});s.solid(GEO.lathe([[0,-.5],[4.6,-.5],[4.9,0],[4.6,.5],[0,.5]],14),M4.trs(3,0,0,0,0,PI/2,1,1,.86),'#4a3c30',35,{g:.8});s.solid(GEO.sphere(1.7,8),M4.trs(-28.6,-.6,0),'#4a3c30',35,{g:.8});
  return s;};

/* ---------------- VEX: an assassin in midnight blue, masked, scarf like a torn sail ---------------- */
DEF.vex=ch=>{Object.assign(ch,{revgrip:1,tilt:.1});
  const s=new Sculpt(ch,{fem:1,ms:.35,sw:.88,waist:.8,hip:1,leg:.94,arm:.86,jaw:.9}),sk='#e2b99c',suit='#1c2a45',dk='#111827',cy='#2ee6ff';
  s.skinHead(sk);s.skinArms(sk,10,26);s.hands('#18233a',{sc:.86});
  s.cut([...s.trunk,...s.uarm],suit,{off:.55,y0:88,slv:9,fold:.12,neck:154,nr:5.4,g:.3});s.layer(s.neck,suit,{off:.9,h:1,g:.3,mod:(d,x,y)=>Math.max(d,y-155)});
  s.cut([...s.pelvis,...s.thigh,...s.shin],'#22314f',{off:.6,y0:12,y1:101,fold:.14,g:.3});
  s.layer([...s.farm,...s.uarm],dk,{off:.8,g:.4,mod:(d,x,y,z)=>{const u=s.armU(y,z);return Math.max(d,30-u,u-59);}});
  // light armour: chest wrap, bracers, knee guards, belts
  s.layer(s.ribs,'#2c3b5c',{off:1.6,h:1.2,g:.4,bw:s.torso,mod:(d,x,y,z)=>Math.max(d,121-y-Math.abs(z)*.25,y-140+Math.max(0,-x)*.4,Math.abs(z)-12.4)});
  s.layer([...s.farm],'#36456b',{off:2,g:.6,h:1.1,mod:(d,x,y,z)=>{const u=s.armU(y,z);return Math.max(d,38-u,u-55,-x-1.6);}});
  s.layer([...s.shin],'#36456b',{off:1.9,g:.6,h:1.1,mod:(d,x,y)=>Math.max(d,18-y,y-54+Math.abs(0)*1,.4-x)});
  s.boots('#131b2e',{top:24,sz:.88,sole:'#0a0e18',g:.4});s.belt('#0d1322',101,5,{off:1.5,g:.5});s.belt(cy,101,1.1,{off:2,e:.85,line:0});
  for(const y of[78,73])s.layer(s.thigh.slice(0,2),'#0d1322',{off:1.5,g:.4,h:1.05,mod:(d,x,yy,z)=>Math.max(d,Math.abs(yy-y)-1.2)});s.solid(GEO.box(6,11,3.4,1),M4.trs(0,76,s.legZ(76)+8.4,0,0,.1),'#18213a',11,{g:.4});
  // mask over the mouth and nose
  s.layer(s.head,dk,{off:.55,h:.8,g:.25,bone:4,mod:(d,x,y,z)=>Math.max(d,y-159.8-Math.max(0,-x)*.12,-x-3.5)});
  s.paint.face=faceKit({fem:1,iris:'#1f9fc4',iris2:'#a8f6ff',ew:2.55,eh:1.75,ang:.2,by:3.3,bang:-.1,brow:'#1a2036',bt:.5,lid:'#0c1020',nomouth:1,line:'#b5846a'});
  s.paint.torso=(g,side)=>{if(side==='front'){g.strokeStyle=cy;g.globalAlpha=.9;g.lineWidth=.5;g.beginPath();g.moveTo(-9,20);g.lineTo(0,34);g.lineTo(9,20);g.stroke();}};
  s.cap('#232b4a',{line:168,widow:1.6});
  for(const[a,t0,t1,h,w]of[[.05,.2,1.3,5,2.6],[-.32,.2,1.3,7,2.8],[.42,.2,1.3,6,2.7],[-.72,.2,1.32,10,2.8],[.82,.2,1.32,10,2.8],[-1.12,.25,1.3,16,2.6],[1.2,.25,1.3,17,2.6],[1.62,.3,1.4,9,3],[-1.6,.3,1.4,9,3],[2.1,.5,1.5,3,3.4],[-2.1,.5,1.5,3,3.4],[2.6,.5,1.5,2,3.4],[-2.6,.5,1.5,2,3.4],[PI,.5,1.5,2,3.4]])s.lock(a,t0,t1,h,w,'#2c3766',{tip:'#4a66b8',g:.6,out:.12});
  s.solid(GEO.lathe([[3.1,-1.4],[3.6,0],[3.1,1.4]],10),M4.trs(-9.5,178,0,0,0,.9),cy,4,{e:.7,line:.5});
  s.cloth.push({b:4,p:[-10,179,0],dir:[-.9,.35,0],n:11,len:66,r:[3,.4],bulge:1.5,sq:.7,col:'#2a3358',col2:'#4a68c0',curl:1.5,stiff:.05,grav:820,mat:[1,.6,1,0]},
    {b:3,p:[-4,152,5],dir:[-1,.1,.25],n:12,len:86,r:[4.6,6.4],flat:1,col:'#0f4f66',col2:cy,e2:.35,stiff:.012,grav:300,wind:3.2,side:[0,1,.2],hit:0,drag:.975},{b:3,p:[-4,152,-4],dir:[-1,.1,-.25],n:12,len:74,r:[4.2,5.8],flat:1,col:'#0c4054',col2:cy,e2:.35,stiff:.012,grav:300,wind:3.4,side:[0,1,-.2],hit:0,drag:.975});
  s.layer([cone(3,[-1.4,150,0],[-.8,154.5,0],7.4,6.6,{k:2})],'#0f4f66',{h:1,g:.1,bw:[s.neck[0],s.ribs[0]],soft:6,mod:(d,x,y,z)=>d-Math.sin(Math.atan2(z,x)*3+y)*.5});
  // two reversed blades
  for(const[b,q]of[[35,1],[36,-1]]){s.solid(GEO.blade([[3,0,1.7,.6],[12,.4,2,.6],[24,1.4,1.7,.5],[31,2.6,1,.35],[35.5,4,.12,.1]],{single:1}),null,'#b9d6e4',b,{g:1,line:.7});s.solid(GEO.blade([[3,-1.5,.35,.65],[12,-1.4,.4,.65],[24,-.2,.35,.55],[31,1.7,.25,.4],[35,3.7,.1,.1]]),null,vc(cy,.9),b,{line:0});s.solid(GEO.tube([[-7,0,0,1.2],[3,0,0,1.15]],7),null,'#10151f',b,{g:.3});s.solid(GEO.lathe([[1.2,-.5],[2.6,0],[1.2,.5]],10),M4.trs(-8.5,0,0,PI/2),cy,b,{e:.4,line:.6});s.solid(GEO.box(1.2,5.4,1.8,.3),M4.trs(3.2,0,0),'#26314c',b,{g:.7});}
  return s;};

/* ---------------- GOLIATH: a man inside a furnace ---------------- */
DEF.goliath=ch=>{Object.assign(ch,{two:[-32,30],yaw0:.34,tilt:-.42,wide:14});
  const s=new Sculpt(ch,{ms:1.7,sw:1.36,waist:1.34,hip:1.18,leg:1.22,arm:1.3,head:.94,jaw:1.2}),iron='#4b4a52',dk='#2a282d',brass='#a8702e',hot='#ff7418';
  s.skinHead('#6a4a3a',{ears:0});s.hands('#3a383e',{sc:1.28,g:.6});
  s.cut([...s.trunk,...s.uarm],dk,{off:1.2,y0:86,slv:36,fold:.2,neck:155});s.cut([...s.pelvis,...s.thigh,...s.shin],'#2e2a28',{off:1.6,y0:16,y1:100,fold:.45});
  // breastplate, ribs of iron, the furnace door
  s.layer(s.ribs,iron,{off:3.1,g:.75,h:1.4,bw:s.torso,mod:(d,x,y,z)=>Math.max(d,118-y-Math.max(0,8-Math.abs(z))*.3,y-149,Math.abs(z)-17.5)});
  s.layer([ball(2,[8.6,131,0],[7.4,9,9.4],{k:3})],brass,{off:0,g:.9,h:1.1,bw:[s.ribs[0]],mod:(d,x,y,z)=>Math.max(Math.abs(d)-.9,8.6-x)});s.layer([ball(2,[8.4,131,0],[6.2,7.4,7.8],{k:3})],vc(hot,.95),{h:1.1,line:0,bone:2});
  for(let i=-2;i<=2;i++)s.solid(GEO.tube([[14.6-Math.abs(i)*.9,124,i*2.9,.75],[16.2-Math.abs(i)*.9,131,i*2.9,.8],[14.6-Math.abs(i)*.9,138,i*2.9,.75]],6),null,dk,2,{g:.7});
  s.layer([...s.belly,...s.pelvis],iron,{off:2.6,g:.7,h:1.4,bw:s.trunk,mod:(d,x,y)=>{const r=((y%7)+7)%7;return Math.max(d-(r<5.4?.5:-.4),101-y,y-118);}});
  s.belt('#5a3a1c',99,8,{off:4,g:.4});s.solid(GEO.lathe([[0,-1],[6.4,-1],[6.9,0],[5.2,1.2],[0,1.4]],8,1),M4.trs(14.5,99,0,0,0,-PI/2),brass,0,{g:.9});
  // pauldrons with rivets and one glowing seam
  for(const[q,b]of[[1,5],[-1,8]]){const c=[-1,146,q*24];s.layer([ball(b,c,[13.5,11,11.5],{k:3})],iron,{h:1.4,g:.75,bw:[s.uarm[q>0?0:3],s.ribs[0]],soft:9,mod:(d,x,y,z)=>Math.max(Math.abs(d+.6)-1.5,137.5-y+(z*q-24)*-.42)});s.layer([ball(b,c,[13.9,11.4,11.9],{k:3})],brass,{h:1.2,g:.9,bw:[s.uarm[q>0?0:3],s.ribs[0]],soft:9,mod:(d,x,y,z)=>{const e=137.5-y+(z*q-24)*-.42;return Math.max(Math.abs(d+.4)-1.6,e,-e-2.6);}});
    for(let i=0;i<3;i++)s.solid(GEO.lathe([[2.6,0],[1.7,5],[.1,11-i*1.5]],7),M4.trs(-7+i*7,155.5-Math.abs(i-1)*1.6,q*(26+i*.4),q*.55,0,(1-i)*.3),dk,b,{g:.8});}
  s.layer(s.farm,iron,{off:3.2,g:.75,h:1.3,mod:(d,x,y,z)=>{const u=s.armU(y,z);return Math.max(d-(u>54?.9:0),33-u,u-58);}});s.layer(s.farm,vc(hot,.9),{off:3.35,h:1.1,line:0,mod:(d,x,y,z)=>{const u=s.armU(y,z);return Math.max(d,Math.abs(u-46)-.55);}});
  s.layer(s.shin,iron,{off:3,g:.75,h:1.3,mod:(d,x,y)=>Math.max(d-(y>50?.8:0),14-y,y-56,-x-3)});s.layer(s.thigh,iron,{off:2.8,g:.7,h:1.4,mod:(d,x,y,z)=>Math.max(d,62-y,y-88,-x*.8+Math.abs(Math.abs(z)-10)*.3-1)});s.boots('#38363c',{top:20,sz:1.24,off:2,sole:'#19181b',g:.6});
  // horned helm: a slit of furnace light
  s.layer(s.head,iron,{off:1.9,h:.95,g:.8,bone:4,mod:(d,x,y,z)=>Math.max(d,151-y,(x>4?Math.min(1.1-Math.abs(y-161.4),20)*1:-9))});s.layer(s.head,vc(hot,1),{off:.9,h:.9,line:0,bone:4,mod:(d,x,y,z)=>Math.max(d,Math.abs(y-161.4)-2,3-x)});
  s.solid(GEO.extrude([[0,-9],[2.4,-8],[3.4,6],[1.6,17],[-3,19.5],[-3.4,16],[-.5,5],[-1,-8]],1.7,.5),M4.trs(9.4,160.5,0),brass,4,{g:.95});
  for(const q of[1,-1])s.solid(GEO.tube([[0,168,q*8,3.5],[1,171,q*14,3.4],[3,177,q*18.5,2.9],[7,184,q*20,2.1],[12,190,q*19,1.1],[15.5,193.5,q*17.5,.12]],9),null,(p,n,t)=>vc(t>.55?'#e8dcc4':'#6d5c4a'),4,{g:.5});
  s.paint.face=(g)=>{};
  s.cloth.push({ring:ringOf(0,95,15,17,-.5,.5,5,{out:.3}),n:6,len:36,col:'#4a1c10',col2:'#260d08',lining:'#26100a',trim:brass,stiff:.05,grav:950},{ring:ringOf(0,95,14,17,PI-.7,PI+.7,6,{out:.35}),n:7,len:44,col:'#4a1c10',col2:'#260d08',lining:'#26100a',trim:brass,stiff:.05,grav:950});
  // the forge hammer
  s.shaft(35,-40,54,1.9,'#5a4028','#36241a',7);s.solid(GEO.box(30,22,22,3),M4.trs(70,0,0),'#46444c',35,{g:.85});
  for(const e of[1,-1]){s.solid(GEO.box(24,5.5,25.5,2),M4.trs(70,e*12.8,0),'#5a5862',35,{g:.9});s.solid(GEO.box(21,3,22.5,1),M4.trs(70,e*16.4,0),'#2c2a30',35,{g:.8});}
  s.solid(GEO.box(31,5,12,.5),M4.trs(70,0,0),vc(hot,1),35,{line:0});s.solid(GEO.box(12,5,23,.5),M4.trs(70,0,0),vc(hot,1),35,{line:0});s.solid(GEO.lathe([[3.6,0],[4.2,2],[3.4,5]],8),M4.trs(52,0,0,0,0,-PI/2),brass,35,{g:.9});s.solid(GEO.lathe([[0,-4],[3.2,-2],[2.4,2]],8),M4.trs(-41,0,0,0,0,-PI/2),brass,35,{g:.9});
  return s;};

/* ---------------- SOL: a monk, shaved head, saffron over one shoulder, beads the size of fists ---------------- */
DEF.sol=ch=>{Object.assign(ch,{tilt:0});
  const s=new Sculpt(ch,{ms:1.2,sw:1.17,waist:.98}),sk='#c98d5e',sf='#e08a1e',dp='#8a2f14',gold='#ffc23a';
  s.skinHead(sk);s.skinUpper(sk,{y0:102});s.hands(sk);
  // robe over the far shoulder, bare on ours
  s.layer(s.torso,sf,{off:1.9,h:1.35,g:.08,bw:[...s.torso,s.uarm[3]],mod:(d,x,y,z)=>{const e=y-(127-z*1.35)-Math.sin(z*.4)*.4,f=Math.sin((y+z*1.35)*.5)*.35;return Math.max(d-f,e,100-y);}});
  s.layer([...s.uarm.slice(3),s.ribs[0]],sf,{off:2.1,h:1.35,g:.08,bw:[...s.uarm.slice(3),...s.ribs],mod:(d,x,y,z)=>Math.max(d-Math.sin(y*.5)*.3,s.armU(y,z)-20,z+7)});
  s.layer(s.torso,dp,{off:2.35,h:1.2,g:.08,bw:s.torso,mod:(d,x,y,z)=>{const e=y-(127-z*1.35);return Math.max(d,e-.8,-e-2.4,100-y);}});
  s.cut([...s.pelvis,...s.thigh,...s.shin],'#7a2a12',{off:2,y0:20,y1:106,fold:.75,puff:(x,y)=>y<84&&y>24?Math.sin((84-y)/60*PI)*3.2:0});
  s.belt(gold,104,6.5,{off:3.4,g:.2});s.layer(s.shin,'#d8c49a',{off:1.1,h:1.1,mod:(d,x,y)=>Math.max(d-Math.abs(Math.sin(y*.75))*.45,9-y,y-30)});s.boots('#3a2416',{top:9,sole:'#1c110a',g:.15});
  s.layer(s.farm,'#d8c49a',{off:.7,h:1.1,mod:(d,x,y,z)=>{const u=s.armU(y,z);return Math.max(d-Math.abs(Math.sin(u*.75))*.45,40-u,u-59);}});
  // prayer beads
  arc(0,TAU*(1-1/20),20,(a,i)=>{const c=Math.cos(a),q=Math.sin(a),fr2=c>0?1:0,y=151-(fr2?c*c*21:0)+(c<0?c*-1.2:0);s.solid(GEO.sphere(i===0?3.4:2.5,8),M4.trs(c>0?8.5+c*4.8:c*9.2-1,y-(i===0?2:0),q*(12.4-(fr2?c*3:0))),i%5===0?gold:'#6e3018',2,{g:.75});});
  s.paint.face=faceKit({iris:'#c98a1e',iris2:'#ffe28a',ew:2.4,eh:1.15,ang:.02,by:3.2,bang:.05,bt:.85,brow:'#241409',line:'#8a5232',smile:.25,over(g){g.fillStyle=gold;for(const x of[-1.6,1.6])for(const y of[1.4,3.4,5.4]){g.beginPath();g.arc(x,y,.42,0,TAU);g.fill();}g.beginPath();g.arc(0,7.6,.62,0,TAU);g.fill();}});
  s.cloth.push({ring:ringOf(0,101,11.6,14.2,PI*.62,PI*1.38,7,{out:.3}),n:7,len:42,col:sf,col2:dp,lining:dp,trim:gold,stiff:.03,grav:850},{ring:ringOf(0,101,12,13,-.42,.42,4,{out:.3}),n:6,len:36,col:sf,col2:dp,lining:dp,trim:gold,stiff:.03,grav:850},
    {ring:ringOf(2,142,9.5,15,PI*1.05,PI*1.42,5,{out:.25}),n:8,len:50,col:sf,col2:dp,lining:dp,trim:gold,stiff:.02,grav:700,wind:1.6},{b:0,p:[11,104,-7],dir:[.2,-1,-.2],n:7,len:36,r:[2.4,2.8],flat:1,col:gold,col2:'#c07a1a'});
  return s;};

/* ---------------- MORROW: a marsh witch, a hat like a leaning roof, a staff with a caught light ---------------- */
DEF.morrow=ch=>{Object.assign(ch,{yaw0:.5,tilt:.12});
  const s=new Sculpt(ch,{fem:1,ms:.2,sw:.88,waist:.78,hip:1.02,arm:.82,leg:.95,bust:1.06,jaw:.85}),sk='#d8c2d6',v='#3b1f5e',dk='#1f1030',pu='#b65cff';
  s.skinHead(sk);s.skinArms(sk,6,34);s.hands(sk,{sc:.84});s.layer([...s.ribs,...s.neck],sk,{off:.2,h:1.1,g:.06,mod:(d,x,y,z)=>Math.max(d,136-y)});
  s.cut([...s.trunk],v,{off:.9,y0:92,fold:.18,y1:(x,y,z)=>141-Math.max(0,x)*.55-Math.abs(z)*.04,g:.18});s.layer([...s.belly,...s.ribs],dk,{off:1.7,h:1.2,g:.3,bw:s.torso,mod:(d,x,y,z)=>Math.max(d,104-y+Math.abs(z)*-.3,y-127-Math.abs(z)*.25)});
  for(let i=0;i<5;i++)s.solid(GEO.tube([[11.2-i*.35,108+i*4.2,-2.6,.35],[11.9-i*.35,110+i*4.2,0,.35],[11.2-i*.35,112+i*4.2,2.6,.35]],5),null,pu,1,{e:.3,line:0});
  // bell sleeves
  s.layer(s.farm,v,{off:1,h:1.3,bw:s.farm,mod:(d,x,y,z)=>{const u=s.armU(y,z);return Math.max(d-Math.max(0,(u-32)*.27),28-u,u-56);}});s.layer(s.farm,pu,{off:1.3,h:1.1,bw:s.farm,e:.25,line:.4,mod:(d,x,y,z)=>{const u=s.armU(y,z);return Math.max(d-Math.max(0,(u-32)*.27),54.4-u,u-56.4);}});
  s.cut([...s.thigh,...s.shin],'#241536',{off:.6,y0:12,y1:96,fold:.1,g:.25});s.boots('#1a0e28',{top:34,sz:.86,sole:'#0d0716',g:.5,dip:.5});s.belt(pu,101,2,{off:1.6,e:.35,line:.5});
  s.paint.face=faceKit({fem:1,iris:'#9a3cf0',iris2:'#f0c8ff',slit:1,ew:2.6,eh:1.6,ang:.24,by:3.5,bang:-.05,brow:'#3a2350',bt:.45,lid:'#1c0c28',liner:'#7a2fb0',lip:'#7a2a6a',mouth:'#5a1c4a',smirk:.45,line:'#a8809c'});
  s.paint.torso=(g,side)=>{if(side==='front'){g.strokeStyle=pu;g.lineWidth=.45;for(const q of[1,-1]){g.beginPath();g.moveTo(q*11,18);g.quadraticCurveTo(q*4,30,q*2.4,46);g.stroke();}}};
  s.cap('#e9e0f6',{line:167.5});
  spikes(s,[[[8.4,172,-1.5],[.6,-.55,-.4],13,2.3,{bend:[-.35,-1,-.4]}],[[8.4,172,1.5],[.6,-.55,.5],15,2.3,{bend:[-.35,-1,.35]}],[[5,171,7.4],[.35,-.8,.3],27,2.7,{bend:[-.1,-.3,-.2]}],[[5,171,-7.4],[.35,-.8,-.3],27,2.7,{bend:[-.1,-.3,.2]}],[[0,168,8.8],[-.1,-1,.15],24,3],[[0,168,-8.8],[-.1,-1,-.15],24,3]],'#ece4f8',{tip:'#b79ad8',g:.5});
  // the hat
  s.solid(GEO.lathe([[0,-.6],[9,-1],[17,-2.6],[24,-1.2],[25.4,-.2],[24,.4],[16,-.8],[10.6,1]],30),M4.trs(-1.6,172.6,0,0,0,.14),(p)=>vc(dk),4,{g:.12});
  s.solid(GEO.tube([[-1,172,0,11,10.4],[-2.4,178,0,9.4,9],[-5,186,0,6.8,6.4],[-9.5,194,1,4.4,4.1],[-16,199,2,2.6,2.4],[-23,199.5,2.4,1.2,1.1],[-27,197,2.4,.15,.15]],14,{up:[0,0,1]}),null,v,4,{g:.1});s.solid(GEO.lathe([[10.9,0],[11.4,1],[10.6,4],[10,4]],22),M4.trs(-1.2,173.4,0,0,0,.14),pu,4,{e:.2,g:.4});s.solid(GEO.box(1.6,5.4,5.4,.6),M4.trs(9.6,177.6,0,0,0,.2),'#e8c45a',4,{g:.9});
  s.cloth.push({ring:ringOf(0,99,11.4,13.4,0,TAU*21/22,22,{out:.7}),close:1,n:9,len:(i)=>80,col:v,col2:dk,lining:'#6a2a9a',trim:pu,te:.25,stiff:.2,grav:900,flare:3,hr:3.4,lim:.72},
    {b:4,p:[-8,166,3],dir:[-.5,-1,.1],n:10,len:62,r:[4.6,.6],bulge:1.6,sq:.6,col:'#ece4f8',col2:'#a883d0',stiff:.03,mat:[1,.5,1,0]},{b:4,p:[-8,166,-3],dir:[-.5,-1,-.1],n:10,len:66,r:[4.6,.6],bulge:1.6,sq:.6,col:'#e4daf4',col2:'#a883d0',stiff:.03,mat:[1,.5,1,0]},{b:4,p:[-9.5,165,0],dir:[-.8,-1,0],n:10,len:58,r:[4.8,.7],bulge:1.5,sq:.6,col:'#dcd0ee',col2:'#9a74c4',stiff:.03,mat:[1,.5,1,0]});
  // the staff
  s.solid(GEO.tube([[-44,1,0,.4],[-38,0,0,1.5],[-10,.6,0,1.5],[30,-.4,0,1.45],[70,.7,0,1.6],[92,0,0,2],[100,2,0,1.9]],8),null,p=>vc((Math.floor(p[0]*.09)&1)?'#4a3424':'#5c4230'),35,{g:.2});
  s.solid(GEO.tube([[98,1,0,2],[106,7,0,1.7],[116,9.5,0,1.5],[126,6,0,1.2],[129,-2,0,.9],[125,-7.5,0,.6],[119,-8,0,.1]],7),null,'#5c4230',35,{g:.2});s.solid(GEO.tube([[98,0,0,1.8],[104,-7,.5,1.3],[111,-9,1,.9],[116,-7,1,.1]],6),null,'#4a3424',35,{g:.2});s.solid(GEO.sphere(5.2,12),M4.trs(114.5,.6,0),vc(pu,1),35,{line:0});s.solid(GEO.flat(GEO.sphere(6.4,4)),M4.trs(114.5,.6,0),vc('#e0b0ff',.6),35,{line:0});
  return s;};

/* ---------------- GRIM: a hood with nobody in it but a skull and two green lamps ---------------- */
DEF.grim=ch=>{Object.assign(ch,{two:[-36,16],tilt:.24,yaw0:.5});
  const s=new Sculpt(ch,{ms:.5,sw:1.1,waist:.9,arm:.8,leg:.86}),bone='#d9d4bd',rb='#23302a',dk='#121a16',gr='#74ff4c';
  // skull
  s.layer(s.head,bone,{h:.72,g:.15,bone:4,pid:1,mod:(d,x,y,z)=>{const e=Math.hypot((y-162.6)/3,(Math.abs(z)-4)/2.9)-1;const eye=x>5?-e*2.6:-9;const nose=x>7?-(Math.hypot((y-158.2)/2.1,z/1.3)-1)*1.4:-9;const ck=-(Math.hypot((x-5)/4.5,(y-156.4)/2.6,(Math.abs(z)-8)/2.4)-1)*2;return Math.max(d,Math.min(eye,2.6),Math.min(nose,1.8),Math.min(ck,2));}});
  s.layer(s.head,'#050a07',{off:-2,h:1,bone:4,line:0});s.layer(s.neck,bone,{off:-1.6,h:1});s.hands(bone,{sc:.82,g:.2});s.layer(s.farm,bone,{off:-1.1,h:1,g:.15});
  for(const q of[1,-1])s.solid(GEO.sphere(1.55,8),M4.trs(8.2,162.6,q*4),vc(gr,1),4,{line:0});
  s.cut([...s.trunk,...s.uarm],rb,{off:2.6,y0:86,slv:33,fold:.7,neck:153,puff:(x,y,z,u)=>u>8?u*.05:0});s.layer(s.farm,rb,{off:2.8,h:1.35,bw:s.farm,mod:(d,x,y,z)=>{const u=s.armU(y,z);return Math.max(d-Math.max(0,(u-30)*.24)-Math.sin(u*.7)*.4,27-u,u-(50+hash(Math.floor(Math.atan2(x,z)*3))*4));}});
  s.cut([...s.pelvis,...s.thigh,...s.shin],dk,{off:1.8,y0:14,y1:100,fold:.6});s.boots('#0f1512',{top:16,sole:'#070a08'});s.belt('#5a5238',101,5,{off:3.6,g:.4});
  // the hood
  s.layer([ball(4,[-2.2,166.5,0],[15,16.4,14],{k:6}),ball(4,[6.5,173,0],[9.5,8.5,9],{k:8}),cone(3,[-5,152,0],[-3,146,0],11,14,{k:8}),cone(4,[-14,172,0],[-22,163,0],7,2.5,{k:7})],rb,{h:1.15,bw:[s.head[0],s.head[1],s.neck[0],s.ribs[0]],soft:6,mod:(d,x,y,z)=>{const sh=Math.abs(d+1.5)-1.7,op=x>1?Math.hypot((y-164)/11.4,z/9.6)-1:9;return Math.max(sh-Math.sin(y*.5+z*.4)*.25,-op*9,144-y);}});
  s.layer([ball(4,[-2.6,166,0],[13,14.6,12],{k:6})],'#060b08',{h:1.5,bone:4,line:0,mod:(d,x,y,z)=>Math.max(Math.abs(d)-.7,x-4,150-y)});
  // spine and lantern charms at the belt
  for(let i=0;i<4;i++)s.solid(GEO.sphere(2.6-i*.25,7,3,2.4),M4.trs(11.6,98-i*6.2,8-i*.4),bone,0,{g:.2});s.solid(GEO.lathe([[0,-4],[2.6,-3.6],[3,0],[2.6,3.6],[0,4.4]],8),M4.trs(9.5,88,-10),vc(gr,.9),0,{line:.6});
  s.paint.face=(g)=>{g.strokeStyle='#4a4636';g.lineWidth=.3;g.beginPath();g.moveTo(-3.6,18.4);g.lineTo(3.6,18.4);g.stroke();for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(i*1.05,17.1);g.lineTo(i*1.05,19.8);g.stroke();}g.lineWidth=.2;g.beginPath();g.moveTo(2,1);g.lineTo(3.4,4.4);g.lineTo(2.6,6);g.lineTo(4.6,8);g.stroke();};
  s.cloth.push({ring:ringOf(2,146,12.5,20,PI*.42,PI*1.58,15,{out:.4,cx:-1.5}),n:12,len:(i,c)=>104+Math.sin(i/(c-1)*PI)*16+hash(i*2.7)*12,col:rb,col2:'#0a100d',lining:'#0e2a16',stiff:.06,rag:.8,flare:1.2,grav:820,wind:1.5,hr:6},
    {ring:ringOf(0,100,13,15.5,0,TAU*17/18,18,{out:.6}),close:1,n:8,len:(i)=>72+hash(i*5.1)*13,col:'#1b2620',col2:'#0a100d',lining:'#070c09',stiff:.16,rag:.7,flare:2.4,grav:900,hr:3});
  // the scythe: the blade hangs back and down from the head of the shaft
  s.shaft(35,-56,80,1.55,'#3a332a','#554b3c',11);s.solid(GEO.lathe([[1.6,0],[1.9,2],[.1,8]],7),M4.trs(-55,0,0,0,0,PI/2),'#8a9a90',35,{g:.9});
  const cb=[];for(let i=0;i<=14;i++){const t=i/14,a=lerp(.32,2.02,t),rr=66;cb.push([76-6+Math.cos(a)*18-(1-Math.cos(t*1.5))*62,-Math.sin(t*PI*.52)*62+3,lerp(5.4,.2,Math.pow(t,1.35)),.8*(1-t*.7)]);}
  s.solid(GEO.blade(cb,{single:1}),null,'#a9b4ae',35,{g:1});s.solid(GEO.blade(cb.map((p,i)=>{const n=cb[Math.min(14,i+1)],q=cb[Math.max(0,i-1)],l=Math.hypot(n[0]-q[0],n[1]-q[1])||1;const nx=-(n[1]-q[1])/l,ny=(n[0]-q[0])/l;return[p[0]+nx*p[2]*.92,p[1]+ny*p[2]*.92,p[2]*.14+.06,.85*(1-i/16)];})),null,vc(gr,.95),35,{line:0});
  s.solid(GEO.box(9,9,5,1.4),M4.trs(77,1,0,0,0,.1),'#3c3a30',35,{g:.7});s.solid(GEO.sphere(2.6,8),M4.trs(77,1,2.4),vc(gr,1),35,{line:0});s.solid(GEO.lathe([[2.2,0],[1,6],[.1,12]],6),M4.trs(81,2,0,0,0,-PI/2),'#a9b4ae',35,{g:1});
  return s;};

/* ---------------- BOLT: a boxer who was struck by lightning and liked it ---------------- */
DEF.bolt=ch=>{Object.assign(ch,{tilt:0,yaw0:.36});
  const s=new Sculpt(ch,{ms:1.5,sw:1.24,waist:1,arm:1.12,jaw:1.08}),sk='#b9764e',bl='#3a9dff',nv='#16233f';
  s.skinHead(sk);s.skinUpper(sk,{pid:2});s.hands('#20283a',{sc:1.15,g:.3});
  s.cut([...s.pelvis,...s.thigh,...s.shin],nv,{off:1.5,y0:18,y1:105,fold:.5,puff:(x,y)=>y<74?1.1:0});
  s.layer([...s.thigh,...s.shin,...s.pelvis],bl,{off:2.2,h:1.2,e:.35,line:.3,mod:(d,x,y,z)=>Math.max(d-(y<74?1.1:0),20-y,y-98,Math.abs(x+.5)-1.5,s.legZ(y)+1-Math.abs(z))});s.belt('#e8ecf4',103,7,{off:2.7,g:.25});s.solid(GEO.box(1.8,6.4,10,1),M4.trs(12.6,103,0),bl,0,{e:.5,g:.8});
  s.boots('#e8ecf4',{top:26,sole:'#1a4a8a',g:.35,off:1.3});s.layer(s.shin,bl,{off:2,h:1.1,line:.4,mod:(d,x,y)=>Math.max(d,Math.abs(y-24.5)-1.1)});
  // storm gauntlets: plates, a coil, a core
  for(const[q,fa,ha]of[[1,6,7],[-1,9,10]]){const p=s.farm.filter(k=>k.b===fa);s.layer(p,'#5d6b86',{off:2.6,h:1.2,g:.85,mod:(d,x,y,z)=>{const u=s.armU(y,z);return Math.max(d-(u-34)*.06,36-u,u-61);}});for(const u0 of[40,46,52])s.layer(p,vc(bl,.95),{off:3.4+(u0-34)*.06,h:1.05,line:0,mod:(d,x,y,z)=>Math.max(d,Math.abs(s.armU(y,z)-u0)-.7)});
    const h=restOf(s.w)[ha],M=new Float32Array([h[3],h[4],h[5],0,h[6],h[7],h[8],0,h[9]*q,h[10]*q,h[11]*q,0,h[0],h[1],h[2],1]);s.solid(GEO.box(11.4,10,3.6,1.3),M4.mul(M,M4.trs(0,5.4,-2.6)),'#5d6b86',ha,{g:.9});s.solid(GEO.lathe([[0,-.4],[2.7,-.4],[2.9,.6],[0,1]],10),M4.mul(M,M4.trs(0,5.2,-4.6,-PI/2)),vc('#bfe4ff',1),ha,{line:0});
    for(let i=0;i<4;i++)s.solid(GEO.box(2.6,2.4,2.4,.6),M4.mul(M,M4.trs(3.6-i*2.4,10.6,-1.6)),'#8b9ab8',ha,{g:.95});}
  s.layer(s.uarm,'#e8ecf4',{off:.7,h:1.1,mod:(d,x,y,z)=>{const u=s.armU(y,z);return Math.max(d-Math.abs(Math.sin(u*.8))*.4,22-u,u-30);}});
  s.paint.torso=(g,side)=>{g.lineCap='round';g.lineJoin='round';const z=(pts,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();};
    if(side==='front'){for(const[w,c]of[[1.7,'rgba(80,170,255,.55)'],[.7,'#e8f8ff']]){z([[-13,8],[-8,14],[-9.5,18],[-3,24],[-5,29],[1,35],[-.5,42]],w,c);z([[-8,14],[-2,15],[2,20],[7,19]],w*.7,c);z([[-3,24],[4,26],[6,31]],w*.6,c);z([[-9.5,18],[-13,24]],w*.6,c);}
      g.strokeStyle='rgba(90,40,24,.5)';g.lineWidth=.5;for(const y of[29,34,39]){g.beginPath();g.moveTo(-6,y);g.lineTo(6,y);g.stroke();}g.beginPath();g.moveTo(0,20);g.lineTo(0,44);g.stroke();for(const q of[1,-1]){g.beginPath();g.moveTo(q*1,24.5);g.quadraticCurveTo(q*8,28,q*13,23);g.stroke();}}
    else{g.fillStyle='rgba(58,157,255,.85)';g.beginPath();g.moveTo(3,8);g.lineTo(-7,24);g.lineTo(-1,24);g.lineTo(-4,40);g.lineTo(8,20);g.lineTo(1.5,20);g.closePath();g.fill();}};
  s.paint.face=faceKit({iris:'#1f7fe0',iris2:'#c8f0ff',ew:2.45,eh:1.5,ang:.2,by:3,bang:-.25,bt:1,brow:'#1c2c50',line:'#7e452c',smirk:.4,mouth:'#5a2418',over(g){g.strokeStyle='rgba(120,200,255,.9)';g.lineWidth=.35;g.beginPath();g.moveTo(6.6,6);g.lineTo(5,9.4);g.lineTo(6.2,10.6);g.lineTo(5.2,15);g.stroke();g.fillStyle='#e8d8c8';g.fillRect(-2.4,13.1,4.8,1.3);}});
  s.cap('#1f4a9e',{line:169,side:-1.9,fx:2,fk:1.2});s.crown([[1.55,1.2,2.2,5,7,2.4,.3,{fwd:-.6}],[1.55,-2.2,-1.2,5,7,2.4,.3,{fwd:-.6}],[1.9,2.3,3.98,7,7,2.6,.45,{up:-.5}]],'#235ab8',{tip:'#4a9cf0',g:.5,flat:.5});
  spikes(s,[[[8,175,0],[.9,.8,0],15,3.4],[[7.5,175,3.4],[.8,.8,.4],15,3.1],[[7.5,175,-3.4],[.8,.8,-.4],15,3.1],[[3,179,0],[.35,1,0],19,4],[[3,178,4.4],[.3,1,.4],17,3.6],[[3,178,-4.4],[.3,1,-.4],17,3.6],[[-3,179,0],[-.3,1,0],19,4.2],[[-3,177,5],[-.35,.9,.5],17,3.8],[[-3,177,-5],[-.35,.9,-.5],17,3.8],[[-8,174,0],[-.9,.6,0],17,4],[[-8,172,5],[-.8,.4,.5],15,3.6],[[-8,172,-5],[-.8,.4,-.5],15,3.6],[[-9,166,3],[-1,0,.2],12,3.2],[[-9,166,-3],[-1,0,-.2],12,3.2],[[0,172,8],[0,.6,.8],10,2.8],[[0,172,-8],[0,.6,-.8],10,2.8]],'#2a62c4',{tip:'#8fe0ff',e2:.45,g:.6});
  for(let i=0;i<9;i++)s.lock(-1.2+i*.3,.45,1.26,3.6,2.5,'#2460c4',{tip:'#58b4ff',g:.5,out:.5});
  s.cloth.push({b:0,p:[-11,103,4],dir:[-.6,-1,.2],n:8,len:44,r:[2.6,3],flat:1,col:'#e8ecf4',col2:bl,e2:.2,wind:2},{b:0,p:[-11,103,-3],dir:[-.6,-1,-.2],n:8,len:38,r:[2.6,3],flat:1,col:'#e8ecf4',col2:bl,e2:.2,wind:2});
  return s;};

/* ---------------- RIN: rose and white, a spear taller than she is ---------------- */
DEF.rin=ch=>{Object.assign(ch,{two:[-36,30],tilt:.12});
  const s=new Sculpt(ch,{fem:1,ms:.35,sw:.88,waist:.8,hip:1.02,leg:.98,arm:.84,jaw:.88}),sk='#f0c6ae',pk='#ff4db0',wh='#f4eef2',ro='#8e1f52';
  s.skinHead(sk);s.skinArms(sk,8,34);s.hands(sk,{sc:.84});s.layer([...s.thigh,...s.pelvis],sk,{h:1.25,g:.08,bw:s.thigh,mod:(d,x,y)=>Math.max(d,56-y,y-95)});
  s.cut([...s.trunk,...s.uarm],wh,{off:.8,y0:90,slv:8,fold:.12,neck:154,nr:5.2});s.layer(s.torso,ro,{off:1.7,h:1.2,g:.2,mod:(d,x,y,z)=>Math.max(d,101-y,y-127-Math.abs(z)*.2)});s.layer(s.ribs,pk,{off:1.7,h:1.15,g:.4,bw:s.torso,mod:(d,x,y,z)=>{const e=Math.abs(z)-(152-y)*.36-1;return Math.max(d,e,-e-2.2,126-y,y-151,-x);}});
  // dark shorts to mid-thigh, under the skirt
  s.layer([...s.pelvis,...s.thigh],'#4a1230',{off:.7,h:1.15,g:.15,bw:[...s.pelvis,...s.thigh],mod:(d,x,y)=>Math.max(d,76-y,y-103)});
  s.layer([cone(3,[-1.4,149,0],[-.6,154.6,0],6.6,5.9,{k:2})],wh,{h:.95,bw:s.neck});s.belt(pk,103,3,{off:2.4,g:.5});s.solid(GEO.lathe([[0,-1],[3,-1],[3.4,0],[0,1]],6,1),M4.trs(11.6,103,0,0,0,-PI/2),'#ffd46a',0,{g:1});
  // sleeves that start at the elbow
  s.layer(s.farm,wh,{off:.9,h:1.25,bw:s.farm,mod:(d,x,y,z)=>{const u=s.armU(y,z);return Math.max(d-Math.max(0,(u-33)*.2),31-u,u-55);}});s.layer(s.farm,pk,{off:1.2,h:1.05,bw:s.farm,line:.5,mod:(d,x,y,z)=>{const u=s.armU(y,z);return Math.max(d-Math.max(0,(u-33)*.2),52.8-u,u-55.4);}});
  s.layer(s.uarm,ro,{off:.7,h:1.05,mod:(d,x,y,z)=>{const u=s.armU(y,z);return Math.max(d,Math.abs(u-24)-1);}});
  s.layer([...s.thigh,...s.shin],wh,{off:.75,h:1.2,g:.15,bw:[...s.thigh,...s.shin],mod:(d,x,y)=>Math.max(d,33-y,y-69)});s.layer(s.thigh,pk,{off:1,h:1.05,line:.5,mod:(d,x,y)=>Math.max(d,Math.abs(y-68)-1.2)});s.boots(ro,{top:36,sz:.86,sole:'#4a0f2c',g:.5,dip:.35});s.layer(s.shin,'#ffd46a',{off:1.6,h:1,g:1,line:.5,mod:(d,x,y)=>Math.max(d,Math.abs(y-35)-.9)});
  s.paint.face=faceKit({fem:1,iris:'#d61f86',iris2:'#ffb8e0',ew:2.65,eh:2.05,ang:.1,by:3.9,bang:-.25,brow:'#8e2a5c',bt:.5,lid:'#3a1024',lip:'#e8708a',mouth:'#a03a50',smile:-.05,line:'#d08a78',under(g){g.fillStyle='rgba(255,120,130,.28)';for(const q of[1,-1]){g.beginPath();g.ellipse(q*6,14.8,1.9,.95,0,0,TAU);g.fill();}}});
  s.cap('#ff6cc0',{line:167,widow:0});
  for(const[a,t0,t1,h,w]of[[0,.15,1.28,4.6,2.6],[-.3,.15,1.28,5.4,2.7],[.32,.15,1.28,5.6,2.7],[-.62,.15,1.3,7.4,2.7],[.66,.15,1.3,7.4,2.7],[-.98,.2,1.2,17,2.5],[1.02,.2,1.2,17,2.5],[1.45,.25,1.35,7,3],[-1.45,.25,1.35,7,3],[1.95,.4,1.5,3,3.4],[-1.95,.4,1.5,3,3.4],[2.5,.4,1.5,2,3.4],[-2.5,.4,1.5,2,3.4],[PI,.4,1.5,2,3.4]])s.lock(a,t0,t1,h,w,'#ff78c4',{tip:'#ffb6e2',g:.6,out:.1});
  s.spike(s.H(1,179.5,1),[.5,.8,.2],8,1.1,'#ff78c4',{bend:[.3,-1.2,0]});
  for(const q of[1,-1]){s.solid(GEO.sphere(3.4,8),M4.trs(-5.5,174,q*9.6),ro,4,{g:.5});for(let i=0;i<5;i++){const a=i/5*TAU;s.solid(GEO.sphere(1.7,6,1.7,.7),M4.trs(-3.6+Math.cos(a)*2.3,175+Math.sin(a)*2.3,q*11.4),i%2?'#ffd9ee':'#ffffff',4,{line:.4});}
    s.cloth.push({b:4,p:[-7,174,q*10.4],dir:[-.45,-.5,q*.75],n:11,len:68,r:[3.4,.5],bulge:2,sq:.72,col:'#ff78c4',col2:'#ffc4e8',curl:.7,stiff:.035,grav:820,mat:[1,.6,1,0]});}
  s.cloth.push({ring:ringOf(0,101,11.2,13.4,0,TAU*17/18,18,{out:.9}),close:1,n:4,len:25,col:pk,col2:ro,lining:'#a8286a',trim:wh,stiff:.3,grav:980,wind:.4,flare:1.5,lim:.78,carry:.9,hr:2.8},{b:0,p:[-10.6,103,3],dir:[-.6,-1,.3],n:8,len:46,r:[2.6,3.4],flat:1,col:ro,col2:pk,wind:1.6},{b:0,p:[-10.6,103,-3],dir:[-.6,-1,-.3],n:8,len:46,r:[2.6,3.4],flat:1,col:ro,col2:pk,wind:1.6});
  // the spear, a petal for a blade
  s.shaft(35,-40,96,1.2,'#8e2458','#c0407e',17,{g:.4});s.shaft(35,96,112,1.45,'#ffd46a','#e8b84a',4,{g:.9});s.shaft(35,-48,-40,1.4,'#ffd46a','#e8b84a',4,{g:.9});s.solid(GEO.blade([[112,0,1.4,1],[117,0,4.6,1.1],[124,0,4,1],[134,0,2.2,.7],[145,0,.1,.1]]),null,'#e6e2ec',35,{g:1});s.solid(GEO.blade([[114,0,.8,1.35],[126,0,.9,1.3],[141,0,.1,.3]]),null,vc(pk,.95),35,{line:0});
  s.solid(GEO.lathe([[1.4,-3],[3,0],[1.4,3]],8),M4.trs(111,0,0,0,0,-PI/2),'#ffd46a',35,{g:1});s.solid(GEO.lathe([[1.3,0],[2.4,3],[.1,9]],7),M4.trs(-47,0,0,0,0,PI/2),'#ffd46a',35,{g:1});
  s.cloth.push({b:35,p:[107,-1,0],dir:[0,-1,0],n:7,len:26,r:[1.6,2.6],flat:1,col:pk,col2:ro,wind:2,hit:0,side:[1,0,0]},{b:35,p:[105,-1,0],dir:[0,-1,0],n:6,len:20,r:[1.5,2.3],flat:1,col:'#ffd9ee',col2:pk,wind:2,hit:0,side:[1,0,0]});
  return s;};

/* ---------------- GOJO: blindfold, high collar, hair like frost, hands in his pockets ---------------- */
DEF.gojo=ch=>{Object.assign(ch,{sign:1,pockets:1,yaw0:.46,tilt:0});
  const s=new Sculpt(ch,{ms:.7,sw:1.12,waist:.92,leg:.96,arm:.96,head:.97}),sk='#f1d2bd',un='#1b2036',dk='#0f1322';
  s.skinHead(sk);s.hands(sk,{sc:.96});
  s.cut([...s.trunk,...s.uarm,...s.farm],un,{off:1.5,y0:84,slv:57.5,fold:.42,neck:153,nr:6,pid:2});s.layer([cone(3,[-1.6,148,0],[-.6,158.8,0],8.2,7.7,{k:2})],un,{h:1,bw:[s.neck[0],s.ribs[0]],soft:5,mod:(d,x,y,z)=>Math.max(Math.abs(d+.8)-.9,148-y,y-158.4+Math.max(0,x)*.28)});
  s.cut([...s.pelvis,...s.thigh,...s.shin],'#161a2b',{off:1.6,y0:9,y1:92,fold:.5});s.boots('#0c0e18',{top:12,sole:'#05060a',g:.7,off:.6});
  // blindfold
  s.layer(s.head,'#0c0f1a',{off:1.35,h:.75,g:.3,bone:4,pid:3,mod:(d,x,y,z)=>Math.max(d,158.7-y+Math.max(0,x-8)*-.2,y-168.4)});
  s.paint.face=faceKit({iris:'#2f9fff',iris2:'#e8fbff',ring:'#1a5ab0',ew:2.5,eh:1.75,ang:.12,by:3.4,brow:'#dfe6ee',bt:.6,lid:'#c9d6e4',line:'#c08a74',smirk:.5,mouth:'#8a4a40'});
  s.paint.torso=(g,side)=>{if(side==='front'){g.strokeStyle='#3c4566';g.lineWidth=.35;g.beginPath();g.moveTo(2.2,2);g.lineTo(2.2,48);g.stroke();for(const y of[10,20,30,40]){g.fillStyle='#c8a24a';g.beginPath();g.arc(4,y,.95,0,TAU);g.fill();}}};
  s.cap('#dfe8f2',{line:167.6,off:.5});
  // combed straight up off the band, thick at the root, breaking apart at the top
  s.crown([[1.4,-1.4,1.4,8,7.5,3.3,.5,{fwd:.05,wild:.35}],[1.5,1.8,4.48,8,7.5,3.2,.62],[1.05,-1.25,1.25,6,12,4.1,.66,{fwd:-.1}],[1.05,1.65,4.63,7,12,4,.8],[.62,-1.1,1.1,4,16.5,4.6,.74,{fwd:-.1,up:.15}],[.62,2,4.28,4,15.5,4.5,.86],[.12,0,3.14,2,17,4.6,.9]],'#eef4fb',{tip:'#b9d2ec',g:.35,flat:.66,pw:.95,wild:.8,bend:[0,.35,0]});return s;};

/* ---------------- GOKU: silver hair and eyes, the gi torn to the waist ---------------- */
DEF.goku=ch=>{Object.assign(ch,{tilt:0,yaw0:.4});
  const s=new Sculpt(ch,{ms:1.5,sw:1.2,waist:.98,arm:1.08}),sk='#eebd96',or='#ee6a1c',bl='#23418f';
  s.skinHead(sk);s.skinUpper(sk,{pid:2});s.hands(sk,{sc:1.1});
  s.cut([...s.pelvis,...s.thigh,...s.shin],or,{off:1.8,y0:22,y1:(x,y,z)=>105+Math.sin(z*1.1)*1.2,fold:.8,puff:(x,y)=>y<88&&y>26?Math.sin((88-y)/62*PI)*2.8:0});
  s.belt(bl,102.5,6.5,{off:3.2,g:.12});s.solid(GEO.sphere(2.6,7,2.2,2.8),M4.trs(9.5,102,11.4),bl,0,{g:.1});s.boots(bl,{top:27,sole:'#d8c08a',g:.25,off:1.5});s.layer(s.shin,'#e8302a',{off:2.3,h:1.05,line:.5,mod:(d,x,y)=>Math.max(d,Math.abs(y-25.6)-1.2)});
  s.layer(s.farm,bl,{off:1.1,h:1.1,g:.12,mod:(d,x,y,z)=>{const u=s.armU(y,z);return Math.max(d,51-u,u-59.5);}});
  s.paint.torso=(g,side)=>{g.lineCap='round';g.strokeStyle='rgba(140,70,40,.62)';g.lineWidth=.5;
    if(side==='front'){for(const q of[1,-1]){g.beginPath();g.moveTo(q*.6,23.6);g.quadraticCurveTo(q*7,28.4,q*14,21.6);g.stroke();g.beginPath();g.moveTo(q*2,7);g.quadraticCurveTo(q*8,9.4,q*14,7.2);g.stroke();g.beginPath();g.moveTo(q*7.4,30);g.quadraticCurveTo(q*8,38,q*5.4,47);g.stroke();for(const y of[31,35,39]){g.globalAlpha=.6;g.beginPath();g.moveTo(q*9.6,y-1.4);g.lineTo(q*12,y+.6);g.stroke();g.globalAlpha=1;}}
      g.beginPath();g.moveTo(0,12);g.lineTo(0,46);g.stroke();for(const y of[30,35.4,41]){g.beginPath();g.moveTo(-5.6,y);g.quadraticCurveTo(0,y+1,5.6,y);g.stroke();}g.strokeStyle='rgba(190,60,50,.55)';g.lineWidth=.35;for(const l of[[-9,16,-5,19],[6,33,9,36.4],[4,14,8,12.6]]){g.beginPath();g.moveTo(l[0],l[1]);g.lineTo(l[2],l[3]);g.stroke();}}
    else{for(const q of[1,-1]){g.beginPath();g.moveTo(q*3,12);g.quadraticCurveTo(q*11,16,q*9,26);g.quadraticCurveTo(q*5,28,q*2,24);g.stroke();}g.beginPath();g.moveTo(0,8);g.lineTo(0,46);g.stroke();}};
  s.paint.face=faceKit({iris:'#a9b6c8',iris2:'#f4f8ff',ring:'#4a5568',ew:2.35,eh:1.6,ang:.14,by:2.9,bang:-.15,bt:.95,brow:'#6d7685',line:'#b8764e',lid:'#23262e',smile:.02});
  s.cap('#c9d2e0',{line:169.6,side:-1.5,fx:3,fk:1});s.crown([[1.28,-.95,.95,7,7,2.3,.35,{fwd:.1,vary:.08}],[1.5,1.05,1.75,3,7.5,2.4,.3,{fwd:-.7}],[1.5,-1.75,-1.05,3,7.5,2.4,.3,{fwd:-.7}],[1.95,2.1,4.18,8,7,2.6,.5,{up:-.5}]],'#c9d4e4',{tip:'#f4f8ff',e2:.1,g:.5,flat:.5});
  spikes(s,[[[8,174,1],[.8,.05,.25],13,3,{bend:[.1,-1.1,.2]}],[[8,174,-2],[.85,.1,-.3],14,3,{bend:[.1,-1.1,-.2]}],[[7.6,175,4.6],[.8,.5,.5],16,3.4,{bend:[.2,-.4,.2]}],[[7.4,175,-5],[.8,.5,-.6],16,3.4,{bend:[.2,-.4,-.2]}],[[4,179,2],[.5,1,.25],24,5,{bend:[.4,-.1,.1]}],[[2,179,-3],[.25,1,-.4],25,5.2,{bend:[.4,0,-.2]}],[[-3,178,3],[-.35,1,.35],26,5.4,{bend:[.1,-.2,.3]}],[[-4,177,-4],[-.5,.9,-.5],25,5.2,{bend:[0,-.2,-.3]}],[[-7,174,1],[-1,.75,.1],26,5.2,{bend:[0,-.3,0]}],[[-7,171,6],[-.8,.35,.75],21,4.4,{bend:[0,-.2,.2]}],[[-7,171,-6],[-.8,.35,-.75],21,4.4,{bend:[0,-.2,-.2]}],[[-9,165,2],[-1,0,.2],19,4.2,{bend:[0,-.4,0]}],[[-9,162,-2],[-.9,-.35,-.2],16,3.6,{bend:[0,-.3,0]}],[[1,172,8.2],[.1,.55,.95],16,3.4,{bend:[.2,.2,.2]}],[[1,172,-8.2],[.1,.55,-.95],16,3.4,{bend:[.2,.2,-.2]}],[[-3,166,8.6],[-.4,.1,1],12,2.8],[[-3,166,-8.6],[-.4,.1,-1],12,2.8]],'#c9d4e4',{tip:'#ffffff',e2:.25,g:.6,flat:.7});
  for(const[a,t0,t1,h,w]of[[.1,.2,.95,8,2.8],[-.45,.2,.95,9,2.8],[.62,.2,.98,7,2.6]])s.lock(a,t0,t1,h,w,'#c9d4e4',{tip:'#ffffff',e2:.2,g:.6,out:.75,flat:.5});
  s.cloth.push({b:0,p:[9.6,101,12],dir:[.2,-1,.4],n:6,len:24,r:[2.4,3],flat:1,col:bl,col2:'#16295e'},{b:0,p:[9.2,101,12.6],dir:[0,-1,.5],n:6,len:19,r:[2.2,2.8],flat:1,col:bl,col2:'#16295e'},{ring:ringOf(0,104.5,11.2,14,PI*.55,PI*1.45,8,{out:.5}),n:4,len:i=>14+hash(i*7.7)*9,col:or,col2:'#b8480e',lining:'#b8480e',rag:.9,stiff:.02,grav:800});
  return s;};

/* ---------------- YUJI: school blacks, a red hood, a face that has already decided ---------------- */
DEF.yuji=ch=>{Object.assign(ch,{tilt:0,yaw0:.36});
  const s=new Sculpt(ch,{ms:1.1,sw:1.13,waist:1}),sk='#efc09c',un='#232941',rd='#c8202e';
  s.skinHead(sk);s.hands(sk,{sc:1.05});
  s.cut([...s.trunk,...s.uarm,...s.farm],un,{off:1.6,y0:90,slv:56,fold:.45,neck:152,nr:7,pid:2});s.cut([...s.pelvis,...s.thigh,...s.shin],'#1d2236',{off:1.7,y0:12,y1:96,fold:.6,puff:(x,y)=>y<30?1.1:0});
  // the hood bunched round his neck
  s.layer([cone(2,[-7,151,-7],[-7,151,7],5.6,5.6,{k:6}),cone(2,[-3,152.5,9.5],[5.5,147,7],3.6,2.6,{k:6}),cone(2,[-3,152.5,-9.5],[5.5,147,-7],3.6,2.6,{k:6}),ball(2,[-11,146,0],[5,8,8],{k:7})],rd,{h:1.15,off:.4,bw:[s.ribs[0],s.neck[0]],soft:9,mod:(d,x,y,z)=>d-Math.sin(z*.55+y*.4)*.4});
  s.solid(GEO.tube([[8.6,145,2.6,.42],[10.6,138,3,.42],[11.4,130,2.8,.42]],5),null,'#f2ece4',2,{line:.4});s.solid(GEO.tube([[8.6,145,-2.6,.42],[10.6,139,-3,.42],[11.3,133,-2.8,.42]],5),null,'#f2ece4',2,{line:.4});
  s.boots(rd,{top:13,sole:'#f2ece4',g:.25,off:1.2});s.belt('#141828',95,3.4,{off:2.4,g:.4});
  s.paint.torso=(g,side)=>{if(side==='front'){g.strokeStyle='#454e70';g.lineWidth=.35;g.beginPath();g.moveTo(0,10);g.lineTo(0,48);g.stroke();g.fillStyle='#d8a83a';for(const y of[17,26,35]){g.beginPath();g.arc(2.2,y,.9,0,TAU);g.fill();}}};
  s.paint.face=faceKit({iris:'#8a4a22',iris2:'#e8a860',ew:2.45,eh:1.65,ang:.13,by:3,bang:-.2,bt:.95,brow:'#5a2c30',line:'#b8724e',over(g){g.strokeStyle='#8a4a3c';g.lineWidth=.42;g.lineCap='round';for(const q of[1,-1]){g.beginPath();g.moveTo(q*2.4,14);g.quadraticCurveTo(q*4.2,14.9,q*6.2,13.9);g.stroke();}}});
  s.cap('#5a2c38',{line:168.4,side:-2.2,off:.7,fx:-1,fk:1.6});s.cap('#e07a88',{line:170.4,nape:168,side:.1,off:1.4});
  // short on the sides, then a thick crop that stands up and leans over the brow
  s.crown([[1.42,-1.25,1.25,8,6.5,3,.55,{fwd:.25}],[1.22,1.45,4.83,9,7.5,3.2,.72],[1.06,-1.15,1.15,6,10,3.6,.75,{fwd:.35}],[.82,1.6,4.68,6,10.5,3.8,.85],[.6,-1.1,1.1,4,12.5,4,.85,{fwd:.3}],[.36,1.9,4.38,3,12.5,4.1,.9],[.05,0,0,1,12.5,4.1,1]],'#ef8794',{tip:'#ffc4c8',g:.25,flat:.66,pw:.9,wild:.55,bend:[.1,.2,0]});return s;};

/* ---------------- NARUTO: orange you can hear ---------------- */
DEF.naruto=ch=>{Object.assign(ch,{tilt:0,yaw0:.36});
  const s=new Sculpt(ch,{ms:.85,sw:1.08,waist:.98}),sk='#efbd92',or='#f5761a',bk='#1b1c24',ye='#ffcf3a';
  s.skinHead(sk);s.hands(sk);
  s.cut([...s.trunk,...s.uarm,...s.farm],or,{off:2,y0:91,slv:55.5,fold:.55,neck:152,nr:7,pid:2});s.cut([...s.uarm,...s.ribs],bk,{off:2.5,slv:30,y0:138.5,fold:.3,neck:152,nr:7,bw:[...s.uarm,...s.ribs]});s.layer([...s.uarm,...s.farm],bk,{off:2.45,h:1.2,mod:(d,x,y,z)=>{const u=s.armU(y,z);return Math.max(d,51-u,u-56.4);}});
  s.layer([cone(3,[-1.8,148,0],[-1.2,156,0],8.8,9.4,{k:2})],bk,{h:1.05,bw:[s.neck[0],s.ribs[0]],soft:6,mod:(d,x,y,z)=>Math.max(Math.abs(d+.9)-1,148-y,y-155.4+Math.max(0,x)*.2)});s.layer(s.pelvis,bk,{off:2.7,h:1.2,mod:(d,x,y)=>Math.max(d,91-y,y-95)});
  s.cut([...s.pelvis,...s.thigh,...s.shin],or,{off:1.8,y0:21,y1:96,fold:.7,puff:(x,y)=>y<84&&y>24?Math.sin((84-y)/60*PI)*1.2:0});s.layer(s.shin,'#e9e2d2',{off:1.1,h:1.1,mod:(d,x,y)=>Math.max(d-Math.abs(Math.sin(y*.8))*.4,9-y,y-22)});s.boots('#22242e',{top:13,sole:'#0e0f14',g:.3});
  s.layer(s.thigh.slice(0,2),'#e9e2d2',{off:2.4,h:1.15,mod:(d,x,y)=>Math.max(d-Math.abs(Math.sin(y*.8))*.35,69-y,y-81)});s.solid(GEO.box(7,10,4,1.2),M4.trs(1,75,s.legZ(75)+10.6,0,0,.06),bk,11,{g:.3});
  s.paint.torso=(g,side)=>{if(side==='front'){g.strokeStyle='#8a3a08';g.lineWidth=.4;g.beginPath();g.moveTo(0,8);g.lineTo(0,48);g.stroke();g.strokeStyle='#d8dce4';g.lineWidth=.55;g.setLineDash([.6,.5]);g.beginPath();g.moveTo(0,8);g.lineTo(0,48);g.stroke();g.setLineDash([]);}
    else{g.strokeStyle='#c81e1e';g.lineWidth=2.1;g.lineCap='round';g.beginPath();for(let i=0;i<=60;i++){const t=i/60,a=t*TAU*2.2,r=t*8.2;const x=Math.cos(a)*r,y=27+Math.sin(a)*r;i?g.lineTo(x,y):g.moveTo(x,y);}g.stroke();}};
  s.paint.face=faceKit({iris:'#1e74e0',iris2:'#a8e0ff',ew:2.6,eh:1.95,ang:.08,by:3.6,bang:-.15,bt:.8,brow:'#c88a1a',line:'#b8724e',smile:.55,mouth:'#7a3a2a',over(g){g.strokeStyle='#7a4632';g.lineWidth=.36;g.lineCap='round';for(const q of[1,-1])for(const[y,k]of[[13.6,.35],[15.3,0],[17,-.35]]){g.beginPath();g.moveTo(q*5.4,y);g.lineTo(q*8.6,y-k*1.4);g.stroke();}}});
  s.cap('#f7c52c',{line:171,side:-1.6,off:1.4});
  // headband: cloth and a steel plate
  s.layer(s.head,'#1d2a55',{off:1.75,h:.8,bone:4,g:.1,mod:(d,x,y,z)=>{const c=168.6-Math.max(0,-x)*.18;return Math.max(d,Math.abs(y-c)-2.7);}});s.layer(s.head,'#c8d0dc',{off:2.7,h:.7,bone:4,g:1,mod:(d,x,y,z)=>Math.max(d,Math.abs(y-168.6)-2.3,Math.abs(z)-6.2,3-x)});
  s.solid(GEO.tube([[12.1,168.6,1.6,.3],[12.4,170,.2,.3],[12.2,168.9,-1.5,.3],[12.3,167.4,-.4,.3],[12.4,168.3,.6,.25]],5),null,'#3a4254',4,{line:0});
  s.crown([[1.14,-1.35,1.35,7,12,3.6,.62,{fwd:.15,up:.1}],[1.15,1.6,4.68,8,13.5,3.8,.75,{up:.1}],[.72,-1.4,1.4,5,16.5,4.3,.7,{up:.2}],[.74,1.8,4.48,5,17,4.4,.72,{up:.2}],[.22,0,4.2,3,17.5,4.5,.7,{up:.5}],[1.72,1.5,2.5,4,10,2.8,.75,{up:-.35}],[1.72,3.78,4.78,4,10,2.8,.75,{up:-.35}],[1.95,2.6,3.68,4,11,3,.7,{up:-.5}],[1.7,1.12,1.3,2,8.5,2.1,.45,{up:-1.5}],[1.7,-1.3,-1.12,2,8.5,2.1,.45,{up:-1.5}]],'#ffcf38',{tip:'#fff0a0',g:.4,flat:.66,pw:.85,wild:.5});
  s.cloth.push({b:4,p:[-10.8,166.4,1.6],dir:[-1,-.35,.2],n:9,len:42,r:[1.9,2.2],flat:1,col:'#1d2a55',col2:'#2c3f7c',wind:2.6,grav:420,side:[0,1,0]},{b:4,p:[-10.8,166.4,-1.6],dir:[-1,-.45,-.2],n:9,len:36,r:[1.9,2.2],flat:1,col:'#1d2a55',col2:'#2c3f7c',wind:2.6,grav:420,side:[0,1,0]});
  return s;};

/* ---------------- SALVO: a firework-maker who tests everything herself ---------------- */
DEF.salvo=ch=>{Object.assign(ch,{tilt:0,yaw0:.4});
  const s=new Sculpt(ch,{fem:1,ms:.75,sw:.96,waist:.84,hip:1,arm:.94,leg:.98,bust:.95,jaw:.92}),sk='#b87a54',ink='#1f2440',plum='#43304f',lime='#d4ff3c',lea='#7a4b2c',paper=['#ff5a4e','#3fd6c4','#ffd24a','#8f7bff','#ff9a3c'];
  s.skinHead(sk);s.skinArms(sk,16,46);s.hands(lea,{sc:1.12,g:.3});
  // sleeveless work jacket, collar up, hem at the hips; baggy trousers into heavy boots
  s.cut([...s.trunk,...s.uarm],ink,{off:1.9,y0:92,slv:12,fold:.45,neck:152,nr:7.4,pid:2});
  s.layer([cone(3,[-2,148,0],[-1.4,155,0],8.6,9.6,{k:2})],ink,{h:1.05,bw:[s.neck[0],s.ribs[0]],soft:6,mod:(d,x,y,z)=>Math.max(Math.abs(d+.9)-1,147-y,y-155+Math.max(0,x)*.55)});
  s.layer([...s.trunk],lime,{off:2.5,h:1.1,bw:s.trunk,mod:(d,x,y)=>Math.max(d,Math.abs(y-93.2)-1)});
  s.cut([...s.pelvis,...s.thigh,...s.shin],plum,{off:2,y0:24,y1:97,fold:.8,puff:(x,y)=>y<86&&y>28?Math.sin((86-y)/58*PI)*2.6:0});
  s.boots(lea,{top:30,sole:'#2a1c16',g:.3,off:1.7,cuff:4});
  // long gauntlets with a striker plate
  s.layer(s.farm,lea,{off:1.7,h:1.1,g:.25,mod:(d,x,y,z)=>{const u=s.armU(y,z);return Math.max(d-(u<44?.8:0),40-u,u-59.5);}});
  s.belt('#2b1d18',98,5.4,{off:3,g:.4});s.solid(GEO.box(2.4,5.4,6,.8),M4.trs(12.4,98,0),'#d9b25a',0,{g:.9});
  // a bandolier of paper rockets, shoulder to hip
  s.layer(s.torso,lea,{off:3,h:1.15,g:.3,bw:s.torso,mod:(d,x,y,z)=>Math.max(d,Math.abs((y-124)*.72-z)-2.2,104-y,y-148)});
  for(let i=0;i<5;i++){const y=112+i*6.6,z=(y-124)*.72,c=paper[i];s.solid(GEO.tube([[0,-5,0,1.9],[0,4,0,1.9]],8),M4.trs(13.2-Math.abs(i-2)*.7,y,z,0,0,-.12),c,2,{g:.25});s.solid(GEO.lathe([[2.2,0],[.1,4]],8),M4.trs(13.6-Math.abs(i-2)*.7,y+4,z,0,0,-.12),'#f4ead2',2,{g:.2});}
  // the mortar on her back
  s.solid(GEO.lathe([[0,0],[5.4,0],[5.8,3],[5.2,5],[5.2,34],[6.4,36],[6.4,39],[4.4,39],[4.2,30],[0,29]],14),M4.trs(-17,110,-8,.42,0,.16),'#4c5268',2,{g:.75});
  for(const y of[8,28])s.solid(GEO.lathe([[5.4,0],[6.2,.6],[6.2,2.4],[5.4,3]],14),M4.mul(M4.trs(-17,110,-8,.42,0,.16),M4.trs(0,y,0)),lime,2,{g:.5});
  s.paint.torso=(g,side)=>{g.strokeStyle=lime;g.lineWidth=.45;if(side==='front'){g.beginPath();g.moveTo(1.4,8);g.lineTo(1.4,48);g.stroke();g.fillStyle='#d9b25a';for(const y of[16,24,32,40]){g.beginPath();g.arc(3,y,.7,0,TAU);g.fill();}}
    else{g.lineWidth=.8;for(let i=0;i<10;i++){const a=i/10*TAU;g.beginPath();g.moveTo(Math.cos(a)*2.4,27+Math.sin(a)*2.4);g.lineTo(Math.cos(a)*(i%2?6:8.6),27+Math.sin(a)*(i%2?6:8.6));g.stroke();}}};
  s.paint.face=faceKit({fem:1,iris:'#7a9a1c',iris2:'#e6ff8a',ew:2.55,eh:1.85,ang:.1,by:3.3,bang:-.1,bt:.72,brow:'#16303a',line:'#8a4e34',smile:.5,mouth:'#7a3428',over(g){g.fillStyle='rgba(30,24,30,.5)';g.beginPath();g.ellipse(6.4,14.6,1.7,.7,-.4,0,TAU);g.fill();g.fillStyle='#f2e2d0';g.fillRect(-7.6,13.4,3,1.05);}});
  // hair: swept back off the brow into one thick braid, and the end of it is lit
  s.cap('#17404a',{line:170,side:-1.7,off:1.7,nape:155});
  for(const[az,t0,t1,h,r]of[[.75,.35,1.25,5,2.6],[-.75,.35,1.25,5,2.6],[.2,.3,1.02,3,2.4],[-.35,.3,1.05,3.4,2.4],[1.5,.4,1.75,8,2.9],[-1.5,.4,1.75,8,2.9]])s.lock(az,t0,t1,h,r,'#1d5560',{tip:'#2f8088',g:.45,flat:.5,out:.3});
  for(const[az,t0,t1,h,r]of[[PI,.1,1.5,5,3.4],[2.45,.15,1.55,5,3.3],[-2.45,.15,1.55,5,3.3],[1.95,.2,1.7,6,3.1],[-1.95,.2,1.7,6,3.1]])s.lock(az,t0,t1,h,r,'#1d5560',{tip:'#2f8088',g:.45,flat:.5,out:-.1});
  // goggles pushed up on the brow
  s.layer(s.head,'#2b1d18',{off:2.3,h:.8,bone:4,g:.2,mod:(d,x,y,z)=>Math.max(d,Math.abs(y-(172.6-Math.max(0,-x)*.2))-1.5)});
  for(const q of[1,-1]){s.solid(GEO.lathe([[0,-1],[4.6,-1],[5,.4],[4.4,2.2],[3.6,2.4],[3.5,1]],14),M4.trs(10.6,173.6,q*4.9,0,q*-.2,-PI/2+.3),'#c98f3c',4,{g:.9});s.solid(GEO.sphere(3.5,10,1.1,3.5),M4.trs(11.6,173.9,q*5,0,q*-.2,-PI/2+.3),vc(lime,.35),4,{line:0,g:1});}
  s.cloth.push({b:4,p:[-10.4,158,0],dir:[-.75,-1,.15],n:20,len:64,r:[5.4,3.2],knots:7,sq:.85,col:'#1d5560',col2:'#2f8088',grav:900,drag:.94,wind:.5,mat:[1,.45,1,0],lit:'#d4ff3c'});s.solid(GEO.sphere(4.2,9,2.2,4.2),M4.trs(-11,158.6,0,0,0,.8),'#ff5a4e',4,{g:.4});
  // scarf ends, and half an apron that has seen some fires
  s.cloth.push({b:3,p:[-8,150,3],dir:[-1,-.5,.3],n:8,len:40,r:[2.2,2.8],flat:1,col:'#ff5a4e',col2:'#ffb84a',wind:1.6,grav:560},{b:3,p:[-8,150,-3],dir:[-1,-.7,-.3],n:7,len:32,r:[2.2,2.8],flat:1,col:'#ff5a4e',col2:'#ffb84a',wind:1.6,grav:560},
    {ring:ringOf(0,97,12.4,14.6,PI*.55,PI*1.45,9,{out:.4}),n:6,len:i=>30+hash(i*3.9)*4,col:lea,col2:'#3c2418',lining:'#3c2418',trim:lime,stiff:.16,rag:.35,flare:.8,grav:940});
  return s;};

/* ---------------- KNELL: a night-watchman, and the bell that was too heavy for the tower ---------------- */
DEF.knell=ch=>{Object.assign(ch,{two:[-34,26],yaw0:.4,tilt:-.18,wide:8});
  const s=new Sculpt(ch,{ms:1.05,sw:1.14,waist:1.08,arm:1.05,leg:1,jaw:1.08}),sk='#7a4e3a',coat='#262a58',dk='#15172e',br='#b9853c',brd='#7a5222',pale='#dfe2f4',gl='#8f86ff';
  s.skinHead(sk);s.hands('#1a1b2c',{sc:1.12,g:.35});
  s.cut([...s.trunk,...s.uarm,...s.farm],coat,{off:2.2,y0:94,slv:55,fold:.45,neck:153,nr:7.2,pid:2});
  s.cut([...s.pelvis,...s.thigh,...s.shin],dk,{off:1.7,y0:18,y1:97,fold:.5});s.boots('#1c1a26',{top:36,sole:'#0d0c12',g:.5,off:1.7,cuff:5});
  s.layer([...s.uarm,...s.farm],br,{off:2.9,h:1.1,g:.7,mod:(d,x,y,z)=>{const u=s.armU(y,z);return Math.max(d,Math.abs(u-53)-1.6);}});
  // a short shoulder mantle, brass-edged, and a collar that keeps the wind off
  const man=[ball(2,[-1.5,141,0],[15.4,15,29.5],{k:6})];
  s.layer(man,coat,{h:1.35,g:.1,bw:[...s.ribs,s.uarm[0],s.uarm[3]],soft:9,mod:(d,x,y,z)=>Math.max(Math.abs(d+.5)-1.2,134-y+Math.abs(z)*.16-Math.max(0,-x)*.25,Math.hypot(x+1,z)<7.4?9:-9)});
  s.layer(man,br,{off:.5,h:1.1,g:.8,bw:[...s.ribs,s.uarm[0],s.uarm[3]],soft:9,mod:(d,x,y,z)=>{const e=134-y+Math.abs(z)*.16-Math.max(0,-x)*.25;return Math.max(Math.abs(d+.5)-1.4,e,-e-1.7);}});
  s.layer([cone(3,[-2.4,147,0],[-1.8,157.5,0],9,10.6,{k:2})],coat,{h:1.05,bw:[s.neck[0],s.ribs[0]],soft:6,mod:(d,x,y,z)=>Math.max(Math.abs(d+.9)-1,147-y,y-158+Math.max(0,x)*.7)});
  s.belt('#2c1d14',99,6,{off:3.4,g:.4});s.solid(GEO.lathe([[0,-.8],[4.4,-.8],[4.8,0],[3.8,1],[0,1.2]],16),M4.trs(14.6,99,0,0,0,-PI/2),br,0,{g:.95});
  // hour-glass and keys at the hip, a watch lantern at the other
  s.solid(GEO.lathe([[0,-6],[3,-6],[3,-5],[.7,0],[3,5],[3,6],[0,6]],10),M4.trs(8,88,13.4,0,0,.1),pale,0,{g:.9});
  s.solid(GEO.lathe([[0,-6],[3.6,-6],[3.6,-4.6],[3,-4.4],[3,4],[3.8,4.6],[1.2,7.4],[0,7.6]],8),M4.trs(4,86,-16.4),brd,0,{g:.8});s.solid(GEO.sphere(2.5,8,3.4,2.5),M4.trs(4,85.8,-16.4),vc('#ffd890',1),0,{line:0});
  s.paint.torso=(g,side)=>{if(side!=='front')return;g.fillStyle='#d8a850';for(const q of[1,-1])for(const y of[22,30,38]){g.beginPath();g.arc(q*4.6,y,.95,0,TAU);g.fill();}g.strokeStyle='#8a86d8';g.lineWidth=.4;g.beginPath();g.moveTo(0,14);g.lineTo(0,48);g.stroke();};
  s.paint.face=faceKit({iris:'#5a54c8',iris2:'#d4d0ff',ew:2.35,eh:1.25,ang:-.02,by:3.1,bang:.1,bt:1.15,brow:'#e4e6f2',line:'#4a2a20',smile:-.1,mouth:'#4a2620',over(g){g.strokeStyle='rgba(60,32,24,.6)';g.lineWidth=.32;g.lineCap='round';for(const q of[1,-1]){for(const y of[13.3,14.2]){g.beginPath();g.moveTo(q*2.2,y);g.quadraticCurveTo(q*4.4,y+.8,q*6.6,y-.1);g.stroke();}g.beginPath();g.moveTo(q*7,10.4);g.lineTo(q*8.8,9.7);g.stroke();g.beginPath();g.moveTo(q*7,11.4);g.lineTo(q*8.8,11.8);g.stroke();}}});
  // white hair tied back, a square-cut beard
  s.cap('#c9cde0',{line:172,side:-1,nape:153,off:1.2});for(const[az,t0,t1,h,r]of[[1.3,1.1,1.75,8,2.5],[-1.3,1.1,1.75,8,2.5],[1.8,1.1,1.9,7,2.9],[-1.8,1.1,1.9,7,2.9],[2.4,1.1,2.05,5,3.1],[-2.4,1.1,2.05,5,3.1],[PI,1.1,2.1,5,3.2]])s.lock(az,t0,t1,h,r,'#dfe2f0',{tip:'#ffffff',g:.3,flat:.5,out:.06});
  spikes(s,[[[8.4,156,0],[.42,-1,0],17,3.6,{bend:[-.15,0,0]}],[[7.6,156.4,3],[.34,-1,.12],16,3.3],[[7.6,156.4,-3],[.34,-1,-.12],16,3.3],[[5.4,157.4,5.4],[.24,-1,.16],13.5,2.9],[[5.4,157.4,-5.4],[.24,-1,-.16],13.5,2.9],[[2.6,159,7],[.1,-1,.12],10.5,2.4],[[2.6,159,-7],[.1,-1,-.12],10.5,2.4],[[10.8,158.4,1.2],[.25,-1,.62],7.4,1.7],[[10.8,158.4,-1.2],[.25,-1,-.62],7.4,1.7]],'#dfe2f0',{tip:'#ffffff',g:.3,flat:.6});
  // the watch hat: a round crown, a wide flat brim, a brass band
  const hat=M4.trs(-1.4,171.4,0,0,0,.09);
  s.solid(GEO.lathe([[0,1.4],[20,-.6],[21.4,.4],[20,1.6],[13.2,2.8],[12.9,9],[11,14],[6.4,16.8],[0,17.6]],26),hat,dk,4,{g:.3});s.solid(GEO.lathe([[13,3],[13.8,3.4],[13.7,6],[12.8,6.4]],26),hat,br,4,{g:.9});s.solid(GEO.lathe([[0,0],[2.6,0],[2.8,1],[0,1.6]],12),M4.mul(hat,M4.trs(13.7,4.8,0,0,0,-PI/2)),vc(gl,.8),4,{g:.8});
  // greatcoat: heavy wool, open at the front
  s.cloth.push({ring:ringOf(0,101,13,15.6,.62,TAU-.62,18,{out:.34}),n:8,len:i=>64+Math.sin(i/17*PI)*8,col:coat,col2:dk,lining:'#4a3f8e',trim:br,stiff:.24,flare:.9,grav:980,wind:.4,hr:4,lim:.72,carry:.9},{b:4,p:[-11,160,0],dir:[-.6,-1,0],n:8,len:34,r:[2.6,1.4],col:'#dfe2f0',col2:'#ffffff',grav:760});
  // the bell: a tower bell on a pole, mouth outward
  s.shaft(35,-46,54,1.75,'#3b2c24','#241a16',8);s.solid(GEO.lathe([[0,-2],[2.6,-2],[3,0],[2.2,3],[0,3.4]],10),M4.trs(-46,0,0,0,0,PI/2),br,35,{g:.9});
  const bm=M4.trs(50,0,0,0,0,-PI/2);
  s.solid(GEO.lathe([[0,-3],[3.4,-3],[3.8,0],[8.4,1.6],[11.8,5],[13.2,11],[14.4,20],[17,28],[21.4,34.4],[22.4,37],[21,38.2],[19,36.6],[15,29],[12.4,20],[11,8],[0,6]],28),bm,(p)=>{const r=Math.hypot(p[1],p[2]);return vc(r>20.6?'#e0b25c':r>16?br:'#a87434');},35,{g:.95});
  for(const[y,r]of[[8,13.2],[23.4,16.2]])s.solid(GEO.lathe([[r-1,-.9],[r+.7,-.5],[r+.7,.5],[r-1,.9]],28),M4.mul(bm,M4.trs(0,y,0)),'#e8c274',35,{g:1,line:.5});
  s.solid(GEO.sphere(4.6,10),M4.mul(bm,M4.trs(0,34,0)),vc(gl,.75),35,{g:.9});s.solid(GEO.tube([[0,8,0,1.3],[0,32,0,1.5]],7),bm,brd,35,{g:.8});
  return s;};
