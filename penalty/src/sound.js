// Every sound and the music are synthesised here: no audio file, no existing song
let ac=null,out=null,mus=null,noise=null,next=0,step=0,on=true,tune=true;const LOUD=.8;
export const ready=()=>!!ac;
export function setOn(v){on=v;if(out)out.gain.setTargetAtTime(v?1:0,ac.currentTime,.03)}
export function setMusic(v){tune=v;if(mus)mus.gain.setTargetAtTime(v?LOUD:0,ac.currentTime,.05)}
// iPhone stops the sound when Safari is left: start it again on return
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ac&&ac.state!=='running')ac.resume().catch(()=>{})});
export function wake(){
  if(ac){if(ac.state!=='running')ac.resume();return}
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();
  const lim=ac.createDynamicsCompressor();lim.threshold.value=-12;lim.ratio.value=8;lim.connect(ac.destination);
  out=ac.createGain();out.gain.value=on?1:0;out.connect(lim);mus=ac.createGain();mus.gain.value=tune?LOUD:0;mus.connect(out);
  noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  next=ac.currentTime+.1;setInterval(music,50);ac.resume();
}
const hz=m=>440*2**((m-69)/12);
function note(bus,f,t,d,v,type='triangle',to=f,cut=0){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+d);if(cut){const l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=cut;o.connect(l).connect(g)}else o.connect(g);g.connect(bus);o.start(t);o.stop(t+d+.02)}
function hit(bus,t,d,v,freq,type='highpass'){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;f.type=type;f.frequency.value=freq;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f).connect(g).connect(bus);s.start(t,Math.random()*.5,d+.02)}
// 116 bpm, D dorian, four bars
const BASS=[[38,0,3,6,10],[43,0,3,6,10],[36,0,3,6,10],[45,0,4,8,12]],CH=[[62,65,69],[62,67,71],[60,64,67],[61,64,69]],LEAD=[69,0,0,72,0,74,0,0,72,0,69,0,67,0,0,0,71,0,0,74,0,71,0,0,67,0,0,0,0,0,0,0,67,0,0,72,0,76,0,0,74,0,72,0,67,0,0,0,69,0,73,0,76,0,0,0,73,0,69,0,0,0,0,0];
function music(){
  if(ac.state!=='running')return;if(next<ac.currentTime)next=ac.currentTime+.05;const d=60/116/4;
  while(next<ac.currentTime+.2){const s=step%16,b=Math.floor(step/16)%4,full=Math.floor(step/64)%4!==3,t=next;
    if(s%8===0||s===6)note(mus,130,t,.16,.75,'sine',44);if(s%8===4){hit(mus,t,.12,.22,1500,'bandpass');hit(mus,t+.015,.1,.16,1700,'bandpass')}if(s%2===0)hit(mus,t,.03,s%4===2?.1:.05,8000);
    if(BASS[b].indexOf(s,1)>0)note(mus,hz(BASS[b][0]),t,.24,.5,'sawtooth',hz(BASS[b][0]),420);
    if(s===2||s===5||s===10||s===13)for(const m of CH[b])note(mus,hz(m),t,.15,.1,'square',hz(m),1900);
    const l=LEAD[step%64];if(full&&l){note(mus,hz(l),t,.3,.2,'triangle');note(mus,hz(l+12),t,.16,.05,'sine')}
    step++;next+=d}
}
const T=()=>ac.currentTime,ok=()=>ac&&ac.state==='running'&&on;
export const sfx={
  whistle(){if(ok())for(const o of[0,.13]){note(out,2350,T()+o,.1+o,.07,'square',2420,5000);note(out,2490,T()+o,.1+o,.06,'sine',2380)}},
  kick(){if(ok()){note(out,210,T(),.16,.9,'sine',52);hit(out,T(),.05,.35,1100,'bandpass')}},
  goal(){if(!ok())return;const t=T();[[62,66,69],[62,66,69],[67,71,74],[69,74,78]].forEach((c,i)=>{for(const m of c)note(out,hz(m),t+[0,.13,.26,.44][i],i===3?.75:.14,.13,'sawtooth',hz(m),2600)});for(let i=0;i<7;i++)hit(out,t+.5+i*.13,.08,.2,1500,'bandpass')},
  saved(){if(!ok())return;const t=T();note(out,300,t,.12,.5,'sine',120);[64,62,60,55].forEach((m,i)=>note(out,hz(m),t+.12+i*.15,i===3?.5:.15,.16,'sawtooth',hz(m)*(i===3?.94:1),1300))},
  post(){if(!ok())return;const t=T();for(const[f,v]of[[523,.34],[1290,.2],[2210,.12],[3330,.06]])note(out,f,t,1.1,v,'sine',f*.995)},
  prime(){if(!ok())return;const t=T();[62,66,69,74,78,81,86].forEach((m,i)=>note(out,hz(m),t+i*.075,.5,.16,'triangle'))},
  tap(){if(ok())note(out,620,T(),.07,.15,'triangle',880)}
};
