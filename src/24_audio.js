/* =======================================================================
   AUDIO — everything is synthesized: filtered noise for air and impacts,
   detuned partials for steel, sub drops for weight, a convolution tail.
   ======================================================================= */
const AU={ctx:null,on:true,music:true,vol:.7};
function auInit(){
  if(AU.ctx){if(AU.ctx.state==='suspended')AU.ctx.resume();return;}
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  const a=AU.ctx=new C();
  AU.master=a.createGain();AU.master.gain.value=AU.on?AU.vol:0;
  const comp=a.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.attack.value=.003;comp.release.value=.2;
  AU.master.connect(comp);comp.connect(a.destination);
  AU.sfx=a.createGain();AU.sfx.connect(AU.master);
  AU.mus=a.createGain();AU.mus.gain.value=.34;   // under the fight, never over it
  AU.sfx.gain.value=1.9;AU.mus.connect(AU.master);
  // reverb send: generated impulse (decaying stereo noise)
  const len=a.sampleRate*2.2,ir=a.createBuffer(2,len,a.sampleRate);
  for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2);}
  AU.rev=a.createConvolver();AU.rev.buffer=ir;AU.revIn=a.createGain();AU.revIn.gain.value=.35;AU.revIn.connect(AU.rev);AU.rev.connect(AU.master);
  const nb=a.createBuffer(1,a.sampleRate*2,a.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;AU.noise=nb;
}
function auMute(v){AU.on=v===undefined?!AU.on:v;if(AU.master)AU.master.gain.setTargetAtTime(AU.on?AU.vol:0,AU.ctx.currentTime,.05);}
const _T=()=>AU.ctx.currentTime;
function _out(node,wet){node.connect(AU.sfx);if(wet)node.connect(AU.revIn);}
function nz(dur,o){ // filtered noise burst
  if(!AU.ctx||AU.skip)return;o=o||{};const a=AU.ctx,t=_T()+(o.at||0),s=a.createBufferSource();s.buffer=AU.noise;s.loop=true;
  const f=a.createBiquadFilter();f.type=o.type||'bandpass';f.frequency.setValueAtTime(o.f0||1200,t);if(o.f1)f.frequency.exponentialRampToValueAtTime(o.f1,t+dur);f.Q.value=o.q||1;
  const g=a.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(o.g||.3,t+(o.a||.005));g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(f);f.connect(g);_out(g,o.wet);s.start(t,Math.random());s.stop(t+dur+.05);
}
function tn(dur,o){ // oscillator with pitch sweep
  if(!AU.ctx||AU.skip)return;o=o||{};const a=AU.ctx,t=_T()+(o.at||0),s=a.createOscillator();s.type=o.w||'sine';
  s.frequency.setValueAtTime(o.f0||200,t);if(o.f1)s.frequency.exponentialRampToValueAtTime(o.f1,t+dur);if(o.det)s.detune.value=o.det;
  const g=a.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(o.g||.3,t+(o.a||.004));g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(g);_out(g,o.wet);s.start(t);s.stop(t+dur+.05);
}
const SFX={
  swing(p){p=p||1;nz(.16/p,{f0:900*p,f1:2600*p,q:.8,g:.12,a:.03});nz(.2/p,{type:'highpass',f0:3000,g:.03,a:.05});},
  slash(p){p=p||1;nz(.22,{f0:1600*p,f1:5200,q:1.2,g:.16,a:.02});tn(.35,{w:'triangle',f0:2400*p,f1:2100*p,g:.03,wet:1});},
  hit(pow,kind){pow=pow||.6;const v=rnd(1.12,.9),big=pow>.9;   // never the same twice
    nz(.018,{type:'highpass',f0:2600,g:.42*pow});tn(.13+pow*.12,{f0:190*v,f1:44,g:.55*pow});tn(.07,{w:'triangle',f0:420*v,f1:120,g:.2*pow});
    nz(.08+pow*.06,{type:'lowpass',f0:3600*v,f1:420,g:.46*pow});
    if(kind==='slash'||kind==='pierce'){nz(.13,{type:'bandpass',f0:6200*v,f1:2600,q:1.4,g:.26*pow});tn(.3,{w:'triangle',f0:3100*v,f1:2700*v,g:.045,wet:1});tn(.24,{w:'sine',f0:4630*v,g:.025,wet:1});}
    else if(kind==='volt'){nz(.25,{type:'highpass',f0:2000,g:.18});for(let i=0;i<5;i++)tn(.03,{w:'square',f0:rnd(1800,600),g:.05,at:i*.03});}
    else if(kind==='hex'||kind==='palm'){tn(.4,{w:'sine',f0:520*v,f1:180,g:.13*pow,wet:1});}
    else nz(.05,{type:'bandpass',f0:880*v,q:2.2,g:.3*pow});
    if(big){tn(.5,{f0:72,f1:30,g:.42});nz(.5,{type:'lowpass',f0:700,f1:80,g:.32,wet:1});musDuck(.55,.12);}},
  block(){for(const f of[1180,1760,2630])tn(.22,{w:'triangle',f0:f,f1:f*.97,g:.07,wet:1});nz(.05,{type:'highpass',f0:4000,g:.2});},
  boom(p){p=p||1;tn(.9*p,{f0:90,f1:28,g:.6*p});nz(.8*p,{type:'lowpass',f0:900,f1:60,g:.35*p,wet:1});},
  dash(){nz(.24,{f0:500,f1:2400,q:.7,g:.14,a:.04});},
  jump(){nz(.12,{f0:700,f1:1400,q:.6,g:.06,a:.02});},
  land(p){p=p||.5;tn(.14,{f0:110,f1:50,g:.35*p});nz(.1,{type:'lowpass',f0:1200,f1:300,g:.2*p});},
  charge(p){p=p||.4;tn(p,{w:'sawtooth',f0:120,f1:620,g:.05});nz(p,{f0:400,f1:4000,q:3,g:.08,a:p*.8});},
  grab(){nz(.08,{type:'lowpass',f0:1500,g:.25});tn(.1,{f0:220,f1:120,g:.2});},
  throwK(){nz(.1,{type:'highpass',f0:2500,g:.14});tn(.08,{w:'triangle',f0:3000,f1:1800,g:.05});},
  hex(){tn(.5,{w:'sine',f0:300,f1:900,g:.1,wet:1});tn(.5,{w:'sine',f0:307,f1:910,g:.08,wet:1});},
  beam(){tn(.6,{w:'sawtooth',f0:80,f1:300,g:.12});nz(.6,{f0:800,f1:3000,q:2,g:.15});},
  zap(){nz(.2,{type:'highpass',f0:2500,g:.2});for(let i=0;i<6;i++)tn(.025,{w:'square',f0:rnd(2400,500),g:.06,at:i*.025});},
  thunder(){nz(2.2,{type:'lowpass',f0:420,f1:60,g:.4,a:.08,wet:1});tn(1.5,{f0:60,f1:30,g:.25});},
  ui(){tn(.06,{w:'triangle',f0:1400,f1:1800,g:.05});},
  pick(){tn(.12,{w:'triangle',f0:600,f1:1200,g:.08});tn(.3,{f0:180,f1:90,g:.15});},
  flash(){nz(.5,{f0:300,f1:6000,q:2,g:.14,a:.3});tn(.6,{w:'sine',f0:60,f1:40,g:.4});tn(.8,{w:'triangle',f0:880,f1:880,g:.03,wet:1,a:.2});},
  impact(){musDuck(.25,.45);tn(1.4,{f0:70,f1:22,g:.8});nz(1.2,{type:'lowpass',f0:2400,f1:40,g:.6,wet:1});nz(.08,{type:'highpass',f0:5000,g:.4});},
  crack(){nz(.06,{type:'highpass',f0:6000,g:.45});tn(.3,{w:'triangle',f0:4200,f1:3000,g:.05,wet:1});},
  rise(d){d=d||1;nz(d,{f0:200,f1:5000,q:1.5,g:.12,a:d*.9});tn(d,{w:'sine',f0:50,f1:120,g:.2,a:d*.9});},
  ko(){musDuck(.05,1.4);this.impact();tn(2.5,{w:'sine',f0:48,f1:30,g:.4,wet:1});},
  bell(){for(const f of[392,784,1176])tn(2.2,{w:'sine',f0:f,f1:f*.995,g:.08,wet:1});},
  heart(){tn(.12,{f0:70,f1:40,g:.4});tn(.12,{f0:70,f1:40,g:.3,at:.18});},
};

/* ---------------- ambience + drums ---------------- */
const MUS={int:null,id:null,step:0,next:0,t0:0,lv:1,intense:1,amb:[]};
function ambStart(id){
  ambStop();if(!AU.ctx)return;const a=AU.ctx;
  const st=STAGES[id]||{},rain=st.weather&&st.weather.rain;
  const mk=(type,f,q,g)=>{const s=a.createBufferSource();s.buffer=AU.noise;s.loop=true;const fl=a.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;
    const gg=a.createGain();gg.gain.value=0;gg.gain.setTargetAtTime(g,a.currentTime,1.5);s.connect(fl);fl.connect(gg);gg.connect(AU.mus);s.start();MUS.amb.push({s,gg,fl});return fl;};
  const w=mk('lowpass',320,.7,.12);
  const lfo=a.createOscillator(),lg=a.createGain();lfo.frequency.value=.07;lg.gain.value=160;lfo.connect(lg);lg.connect(w.frequency);lfo.start();MUS.amb.push({s:lfo});
  if(rain)mk('highpass',3000,.5,.08);
  if(id==='forge')mk('lowpass',120,1,.2);
}
function ambStop(){for(const n of MUS.amb){try{if(n.gg)n.gg.gain.setTargetAtTime(0,AU.ctx.currentTime,.3);const s=n.s;setTimeout(()=>{try{s.stop();}catch(e){}},900);}catch(e){}}MUS.amb=[];}
/* ---------------- music ----------------
   Each arena has a tune of its own, written out as numbers: a scale, eight bars
   of chords, two phrases for the lead and a groove. The band is synthesized a
   sixteenth at a time, and how much of it plays follows the fight:
   0 hush (scenes), 1 menus and the start, 2 the fight, 3 somebody is nearly done.
   Notes are scale steps: 0 is the root, 7 the octave; _ is a rest. */
const _=null,SCL={hira:[0,2,3,7,8],phry:[0,1,3,5,7,8,10],minr:[0,2,3,5,7,8,10],harm:[0,2,3,5,7,8,11],dori:[0,2,3,5,7,9,10],yo:[0,2,5,7,9],lyd:[0,2,4,6,7,9,11]};
const TUNES={
 title:{bpm:84,root:45,sc:'hira',ch:[0,0,3,3,0,0,4,1],inst:'koto',groove:'slow',a:[0,_,_,2,_,_,3,_,4,_,_,3,_,2,_,_],b:[5,_,_,4,_,_,3,_,2,_,1,_,0,_,_,_]},
 dusk:{bpm:138,root:45,sc:'hira',ch:[0,0,3,3,0,0,4,1],inst:'shami',groove:'drive',a:[0,_,2,_,3,_,2,3,_,4,_,3,2,_,1,_],b:[5,_,5,4,_,3,_,4,3,_,2,_,1,_,2,_]},
 bamboo:{bpm:126,root:43,sc:'yo',ch:[0,0,3,3,1,1,0,4],inst:'flute',groove:'break',a:[0,_,_,1,2,_,_,_,4,_,3,_,2,_,1,_],b:[5,_,_,_,4,_,3,_,2,_,3,_,1,_,_,_]},
 forge:{bpm:132,root:40,sc:'phry',ch:[0,0,1,0,0,0,5,1],inst:'brass',groove:'stomp',a:[0,_,0,_,1,_,0,_,4,_,3,_,1,_,_,_],b:[7,_,_,5,_,_,4,_,3,_,1,_,0,_,0,_]},
 monastery:{bpm:128,root:45,sc:'dori',ch:[0,0,3,3,6,6,4,4],inst:'koto',groove:'drive',a:[0,_,2,4,_,5,4,_,2,_,3,2,_,0,_,_],b:[7,_,6,_,5,_,4,_,5,4,_,2,_,3,_,_]},
 marsh:{bpm:116,root:42,sc:'harm',ch:[0,0,5,5,3,3,4,4],inst:'bells',groove:'swing',a:[0,_,_,4,_,_,3,_,2,_,_,1,_,_,_,_],b:[7,_,6,_,4,_,_,_,5,_,4,_,2,_,_,_]},
 grave:{bpm:120,root:40,sc:'harm',ch:[0,0,3,3,5,5,4,4],inst:'organ',groove:'stomp',a:[0,_,_,_,2,_,4,_,6,_,_,_,4,_,_,_],b:[7,_,_,6,_,_,5,_,4,_,3,_,2,_,1,_]},
 storm:{bpm:148,root:42,sc:'minr',ch:[0,0,5,5,2,2,6,6],inst:'synth',groove:'four',a:[0,_,0,4,_,3,_,2,_,0,_,2,3,_,4,_],b:[7,_,7,6,_,4,_,3,_,4,_,6,4,_,2,_]},
 blossom:{bpm:134,root:47,sc:'yo',ch:[0,0,3,3,4,4,1,1],inst:'koto',groove:'break',a:[0,1,2,_,4,_,2,_,3,_,2,1,_,0,_,_],b:[5,_,4,_,2,_,3,_,4,_,2,_,1,_,_,_]},
};
const GROOVES={ // kick, snare, hat, big drum
 slow:['x.........x.....','........x.......','....h.......h...','x...............'],
 drive:['x..x..x...x.x...','....x.......x..x','h.h.h.h.h.h.h.hh','x.....x.........'],
 break:['x.....x...x.....','....x..x.x..x...','h.hhh.h.h.hhh.h.','x...............'],
 stomp:['x...x...x...x.x.','....x.......x...','..h...h...h...h.','x..x..x.....x...'],
 swing:['x.....x..x......','....x........x..','h..h..h..h..h.h.','x.........x.....'],
 four:['x...x...x...x...','....x.......x...','..h...h...h...h.','x...............'],
};
const mhz=n=>440*Math.pow(2,(n-69)/12);
function _note(T,deg){const sc=SCL[T.sc],n=sc.length,o=Math.floor(deg/n);return T.root+12*o+sc[((deg%n)+n)%n];}
/* one voice of the band: oscillators into a filter into an envelope */
function _v(at,dur,fr,g,o){const a=AU.ctx,t=MUS.t0+at,out=a.createGain(),f=a.createBiquadFilter();f.type=o.ft||'lowpass';f.Q.value=o.q||.8;f.frequency.setValueAtTime(o.c0,t);if(o.c1)f.frequency.exponentialRampToValueAtTime(o.c1,t+(o.cd||dur));
  out.gain.setValueAtTime(.0001,t);out.gain.exponentialRampToValueAtTime(g,t+(o.a||.004));if(o.hold)out.gain.setValueAtTime(g,t+dur*.6);out.gain.exponentialRampToValueAtTime(.0001,t+dur);
  for(const[w,det,mul,lv]of o.osc){const s=a.createOscillator(),l=a.createGain();s.type=w;s.frequency.setValueAtTime(fr*(mul||1),t);if(o.slide)s.frequency.exponentialRampToValueAtTime(fr*(mul||1)*o.slide,t+dur);s.detune.value=det;l.gain.value=lv===undefined?1:lv;
    if(o.vib){const v=a.createOscillator(),vg=a.createGain();v.frequency.value=5.4;vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(fr*.012,t+.25);v.connect(vg);vg.connect(s.frequency);v.start(t);v.stop(t+dur+.05);}
    s.connect(l);l.connect(f);s.start(t);s.stop(t+dur+.05);}
  f.connect(out);out.connect(AU.bus);if(o.wet){const w=a.createGain();w.gain.value=o.wet;out.connect(w);w.connect(AU.revIn);}}
function _n(at,dur,g,o){const a=AU.ctx,t=MUS.t0+at,s=a.createBufferSource(),f=a.createBiquadFilter(),e=a.createGain();s.buffer=AU.noise;s.loop=true;f.type=o.ft||'highpass';f.frequency.setValueAtTime(o.c0,t);if(o.c1)f.frequency.exponentialRampToValueAtTime(o.c1,t+dur);f.Q.value=o.q||.7;
  e.gain.setValueAtTime(g,t);e.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(e);e.connect(AU.bus);if(o.wet){const w=a.createGain();w.gain.value=o.wet;e.connect(w);w.connect(AU.revIn);}s.start(t,Math.random());s.stop(t+dur+.03);}
const LEAD={
 koto:(at,d,f,g)=>{_v(at,.9,f,g*1.1,{osc:[['triangle',0],['sawtooth',4,1,.22]],c0:4200,c1:500,cd:.35,wet:.5});_n(at,.02,g*.5,{c0:3000});},
 shami:(at,d,f,g)=>{_v(at,.42,f,g*1.15,{osc:[['sawtooth',0,1,.5],['square',7,1,.35],['triangle',0,2,.3]],c0:5200,c1:700,cd:.16,q:2,wet:.25});_n(at,.03,g*.9,{ft:'bandpass',c0:1900,q:1.5});},
 flute:(at,d,f,g)=>{_v(at,Math.max(.3,d*1.5),f*2,g*.85,{osc:[['sine',0],['triangle',3,1,.35]],c0:3600,a:.05,hold:1,vib:1,wet:.6});_n(at,.09,g*.35,{ft:'bandpass',c0:f*4,q:2,wet:.4});},
 brass:(at,d,f,g)=>_v(at,Math.max(.22,d*1.2),f,g*1.05,{osc:[['sawtooth',-9],['sawtooth',9],['square',0,.5,.5]],c0:500,c1:2400,cd:.09,a:.02,hold:1,wet:.3}),
 bells:(at,d,f,g)=>_v(at,1.5,f*2,g*.8,{osc:[['sine',0],['sine',0,2.76,.35],['sine',0,5.4,.14]],c0:7000,wet:.8}),
 organ:(at,d,f,g)=>_v(at,Math.max(.4,d*1.5),f,g*.8,{osc:[['square',0,1,.4],['sine',0,2,.7],['sine',0,3,.35],['sawtooth',6,1,.22]],c0:2600,a:.02,hold:1,wet:.6}),
 synth:(at,d,f,g)=>_v(at,Math.max(.16,d*1.1),f,g*.95,{osc:[['sawtooth',-11],['sawtooth',11],['square',0,.5,.35]],c0:5200,c1:1100,cd:.2,q:3,wet:.35}),
};
function _drum(k,at,g){
  if(k===0){_v(at,.24,122,g*1.2,{osc:[['sine',0]],c0:900,slide:.34});_n(at,.012,g*.5,{c0:2500});}
  else if(k===1){_n(at,.17,g*.55,{ft:'bandpass',c0:1900,c1:1100,q:.6,wet:.18});_v(at,.12,196,g*.55,{osc:[['triangle',0]],c0:1600,slide:.7});}
  else if(k===2)_n(at,.05,g*.42,{c0:7000});
  else _v(at,.75,74,g*1.3,{osc:[['sine',0],['triangle',0,1.5,.3]],c0:420,slide:.55,wet:.4});}
function _step(T,st,at,sp,lv){
  const s=st%16,bar=(st/16|0)%8,ph=(st/128|0)%4,cd=T.ch[bar],G=GROOVES[T.groove],fill=bar===7&&s>=12&&lv>1;
  for(let k=0;k<4;k++){if(k===2&&lv<2||k===1&&lv<1||lv===0&&k!==3)continue;const hit=G[k][s]!=='.';if(k===3?hit&&(bar%2===0||lv>2):hit&&!(fill&&k===0))_drum(k,at,(lv>2?.3:.26)*(k===2&&s%4?.7:1));}
  if(lv>2&&s%2===1)_drum(2,at,.16);if(fill)_drum(s%2?1:3,at,.22+.03*(s-12));if(st%128===0&&st>0&&lv>1)_n(at,1.4,.09,{c0:5200,wet:.4});
  // bass: the root on the kick, the fifth and the octave to walk with
  if(lv>0){const bs=lv>1?(T.groove==='four'?s%2===0:G[0][s]!=='.'||s===14||s===6):s===0||s===10;if(bs){const d=cd+(s===14?4:s===6?7:0),f=mhz(_note(T,s===14?cd+SCL[T.sc].length-1:d)-12);_v(at,sp*(lv>1?1.7:3.2),f,.2,{osc:[['sawtooth',0,1,.6],['square',0,.5,.45]],c0:lv>2?1500:950,c1:180,cd:.2,q:2.5});}}
  // chords: a held pad, and in the thick of it a choked guitar on the off beats
  if(s===0&&bar%2===0){const n=SCL[T.sc].length;for(const q of[0,2,4])_v(at,sp*31,mhz(_note(T,cd+(n===5?[0,2,3][q/2]:q))+12),lv?.021:.03,{osc:[['sawtooth',-7],['sawtooth',8]],c0:lv>2?1500:800,a:sp*3,hold:1,wet:.5});}
  if(lv>1&&(s===3||s===6||s===11||lv>2&&s===14)&&T.inst!=='bells'){const f=mhz(_note(T,cd));for(const m of[1,1.498,2])_v(at,sp*(s===11?1.8:.8),f*m,.05,{osc:[['sawtooth',m*3],['square',-4,1,.4]],c0:2300,c1:600,cd:.12,q:1.5});}
  // the tune: the first phrase twice, the second, the first again; it rests every fourth time round
  const P=(bar%4===2?T.b:T.a),nt=P[s];if(nt!==_&&lv>0&&!(ph===3&&lv<3&&bar<4)&&!(lv===1&&bar%4===1)){let d=1;while(d<8&&s+d<16&&P[s+d]===_)d++;const deg=nt+(bar%4>=2&&bar>=4?1:0);LEAD[T.inst](at,sp*d,mhz(_note(T,deg)+(lv>2&&bar>=4?24:12)),lv>1?.088:.07);}
}
function musLevel(){if(MUS.intense===0)return 0;if(GAME.scene!=='fight'||GAME.demo)return 1;if(CINE&&!CINE.canSkip||FLASH)return 3;const f=FTR;if(f.length<2||GAME.mode==='train')return 1;
  if(GAME.over||GAME.phase==='ko')return 1;return Math.min(f[0].hp/f[0].hpMax,f[1].hp/f[1].hpMax)<.3||f[0].wins&&f[1].wins||GAME.timer<15?3:2;}
/* the band ducks under a big moment and comes back */
function musDuck(k,t){if(!AU.bus)return;const g=AU.bus.gain,n=AU.ctx.currentTime;g.cancelScheduledValues(n);g.setTargetAtTime(k,n,.02);g.setTargetAtTime(1,n+(t||.3),.25);}
function musStart(id){
  if(!AU.ctx)return;id=TUNES[id]?id:STG&&TUNES[STG.id]?STG.id:'title';if(MUS.int&&MUS.id===id)return;musStop();MUS.id=id;const a=AU.ctx,T=TUNES[id];
  if(!AU.bus){AU.bus=a.createGain();AU.bf=a.createBiquadFilter();AU.bf.type='lowpass';AU.bf.frequency.value=16000;AU.bus.connect(AU.bf);AU.bf.connect(AU.mus);}
  AU.bus.gain.cancelScheduledValues(a.currentTime);AU.bus.gain.setTargetAtTime(1,a.currentTime,.05);
  MUS.next=a.currentTime+.15;MUS.step=0;MUS.lv=1;
  MUS.int=setInterval(()=>{const hid=document.hidden;if(MUS.next<a.currentTime-.3)MUS.next=a.currentTime+.05;   // the tab was asleep: pick the beat up again, never play the backlog
    const q=GAME.paused?500:16000;if(MUS.q!==q){MUS.q=q;AU.bf.frequency.setTargetAtTime(q,a.currentTime,.12);}
    while(MUS.next<a.currentTime+.18){if(MUS.step%8===0)MUS.lv=musLevel();const sp=60/T.bpm/4*(MUS.lv>2?.955:1);if(AU.music&&AU.on&&!hid){MUS.t0=MUS.next;_step(T,MUS.step,0,sp,MUS.lv);}MUS.next+=sp;MUS.step++;}},45);
}
function musStop(){if(MUS.int){clearInterval(MUS.int);MUS.int=null;MUS.id=null;if(AU.bus)AU.bus.gain.setTargetAtTime(.0001,AU.ctx.currentTime,.12);}}
/* menus share one tune, started by the first key or click */
function menuMusic(){if(!AU.ctx||GAME.demo)return;const sc=GAME.scene;if(sc==='title'||sc==='select'||sc==='paths'||sc==='controls'){if(MUS.id!=='title'){MUS.intense=1;musStart('title');}}}
