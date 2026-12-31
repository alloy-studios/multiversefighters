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
  AU.mus=a.createGain();AU.mus.gain.value=.5;AU.mus.connect(AU.master);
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
  hit(pow,kind){pow=pow||.6;
    tn(.18+pow*.12,{f0:150,f1:42,g:.5*pow});
    nz(.07+pow*.05,{type:'lowpass',f0:3200,f1:500,g:.45*pow});
    if(kind==='slash'||kind==='pierce'){nz(.12,{type:'highpass',f0:3500,g:.2*pow});tn(.25,{w:'triangle',f0:3100,f1:2700,g:.04,wet:1});}
    else if(kind==='volt'){nz(.25,{type:'highpass',f0:2000,g:.18});for(let i=0;i<5;i++)tn(.03,{w:'square',f0:rnd(1800,600),g:.05,at:i*.03});}
    else if(kind==='hex'||kind==='palm'){tn(.4,{w:'sine',f0:520,f1:180,g:.12*pow,wet:1});}
    if(pow>.9)nz(.5,{type:'lowpass',f0:600,f1:80,g:.3,wet:1});},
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
  impact(){tn(1.4,{f0:70,f1:22,g:.8});nz(1.2,{type:'lowpass',f0:2400,f1:40,g:.6,wet:1});nz(.08,{type:'highpass',f0:5000,g:.4});},
  crack(){nz(.06,{type:'highpass',f0:6000,g:.45});tn(.3,{w:'triangle',f0:4200,f1:3000,g:.05,wet:1});},
  rise(d){d=d||1;nz(d,{f0:200,f1:5000,q:1.5,g:.12,a:d*.9});tn(d,{w:'sine',f0:50,f1:120,g:.2,a:d*.9});},
  ko(){this.impact();tn(2.5,{w:'sine',f0:48,f1:30,g:.4,wet:1});},
  bell(){for(const f of[392,784,1176])tn(2.2,{w:'sine',f0:f,f1:f*.995,g:.08,wet:1});},
  heart(){tn(.12,{f0:70,f1:40,g:.4});tn(.12,{f0:70,f1:40,g:.3,at:.18});},
};

/* ---------------- ambience + drums ---------------- */
const MUS={int:null,step:0,next:0,bpm:92,amb:[]};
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
/* sparse taiko-style pattern: sits under the fight, never over it */
const DRUM=[[1,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0],[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,1],[0,0,1,0,0,0,0,0,0,0,0,1,0,0,1,0]];
function musStart(){
  if(!AU.ctx||MUS.int)return;MUS.next=AU.ctx.currentTime+.1;MUS.step=0;
  MUS.int=setInterval(()=>{if(!AU.ctx)return;const a=AU.ctx,sp=60/MUS.bpm/4;
    while(MUS.next<a.currentTime+.2){const s=MUS.step%16,bar=(MUS.step/16|0)%4,at=MUS.next-a.currentTime;
      if(AU.music&&MUS.intense!==0){
        if(DRUM[0][s])tn(.5,{f0:95,f1:48,g:.32,at});
        if(DRUM[1][s]&&bar!==3)tn(.3,{f0:180,f1:120,g:.12,at});
        if(DRUM[2][s]&&MUS.intense>1)nz(.05,{type:'highpass',f0:5000,g:.05,at});
        if(bar===3&&s>=12)tn(.2,{f0:140,f1:90,g:.16,at});}
      MUS.next+=sp;MUS.step++;}},50);
}
function musStop(){if(MUS.int){clearInterval(MUS.int);MUS.int=null;}}
