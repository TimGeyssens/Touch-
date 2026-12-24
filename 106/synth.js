// Touché's six-voice synth. The sequencer, keyboard monitor and WAV worker
// all run this code at their actual output sample rate.
export const manual=Object.freeze({
 model:'106', range:8, saw:true, pulse:true, sub:21, noise:0,
 rate:34, delay:10, pitch:0, pwm:49, autoPWM:true,
 hpf:1, cutoff:48, res:20, env:42, invert:false, mod:0, key:42,
 gate:false, level:82, attack:5, decay:45, sustain:63, release:41,
 chorus:64, mode:1, assign:1, portamento:0
})
const tau=2*Math.PI
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(x,hi))
const pole=(time,sr)=>1-Math.exp(-1/(time*sr))
const slide=(v,a,b)=>a*(b/a)**(v*.01)
export const lfoHz=v=>slide(v,.055,27)
export const lfoDelay=v=>v*v*.00045
export const attackTime=v=>.001+3.1*(v*.01)**3
export const decayTime=v=>slide(v,.025,5.5)
export const releaseTime=v=>slide(v,.028,8)
export const cutoffHz=v=>slide(v,22,19500)
export const glideTime=v=>v*v*.00013
// Smooth the reset of both the saw and the two edges of the square.
function ramp(x,step){
 let v=2*x-1
 if(x<step){const k=1-x/step;v+=k*k}
 else if(x>1-step){const k=1-(1-x)/step;v-=k*k}
 return v
}
const detune=[-9,6,-3,10,1,-6]
class Voice{
 constructor(i){
  this.index=i;this.phase=(.173+i*.321)%1
  this.a=this.b=this.c=this.d=this.hp=this.cut=this.amp=this.env=0
  this.envStage=0;this.left=0;this.note=-1;this.stamp=0;this.pitch=0;this.velocity=0
  this.inc=.001;this.filter=0;this.decayOut=0;this.last=0;this.width=.5
 }
 start(note,duration,velocity,stamp,glide){
  // When the allocator steals a note, release its final sample over a few ms.
  this.decayOut=this.last;this.a=this.b=this.c=this.d=this.hp=this.cut=0
  this.age=0;this.note=note;this.left=duration;this.velocity=velocity;this.stamp=stamp
  this.env=0;this.amp=0;this.envStage=1
  if(!glide||!this.pitch)this.pitch=note
 }
 advance(j){
  if(this.envStage===0)return 0
  this.age++
  const p=j.p
  if(this.left>0){
   if(this.left!==Infinity)this.left--
   if(this.envStage===1){
    this.env+=j.attack
    if(this.env>=1){this.env=1;this.envStage=2}
   }else this.env+=(j.sustain-this.env)*j.decay
  }else{
   this.env-=this.env*j.release
  }
  this.amp+=((p.gate?+(this.left>0):this.env)*this.velocity-this.amp)*j.edge
  if(this.left<=0&&this.amp<.00002&&Math.abs(this.decayOut)<.00001){
   this.envStage=0;this.last=0
   return 0
  }
  if(!(j.frame&15)||!this.cut){
   this.pitch+=(this.note-this.pitch)*j.glide
   const drift=detune[this.index]*(p.assign===3?.01:.00065)
   const semis=this.pitch-69+drift+j.bend*2+j.vibrato
   this.inc=Math.min(.38,j.base*2**(semis/12))
   this.width=clamp(.5-j.pwm*(p.autoPWM?j.lfo:1),.055,.945)
   const octaves=(this.pitch-60)*j.tracking+this.env*j.envDepth+j.lfo*j.filterLFO
   const f=clamp(j.fc*2**octaves,18,j.sr*.392)
   this.cut=this.cut?this.cut+.21*(f-this.cut):f
   const w=Math.tan(Math.PI*this.cut/j.sr)
   this.filter=w/(1+w)
  }
  let x=this.phase,dp=this.inc
  const sub=x
  x*=2;if(x>=1)x--
  this.phase+=dp*.5
  if(this.phase>=1)this.phase--
  let osc=0
  if(p.saw||p.pulse){
   const saw=ramp(x,dp)
   if(p.saw)osc+=saw
   if(p.pulse){
    let shift=x+this.width;if(shift>=1)shift--
    osc+=(saw-ramp(shift,dp))*.69
   }
  }
  if(j.sub)osc+=(ramp(sub,.5*dp)-ramp(sub<.5?sub+.5:sub-.5,.5*dp))*j.sub
  if(j.noise){
   j.seed=(Math.imul(j.seed,1664525)+1013904223)|0
   osc+=j.seed*j.noise
  }
  this.hp+=(osc-this.hp)*j.hp
  osc-=this.hp*j.hpAmount
  // Four trapezoidal low-pass stages with instantaneous resonance feedback.
  // Limit in the feedback path to keep resonant sweeps bounded.
  const g=this.filter,k=j.feedback
  const tail=(1-g)*(this.d+g*(this.c+g*(this.b+g*this.a)))
  const input=(osc*.56-k*tail)/(1+k*g*g*g*g)
  const a=this.a+g*(input/(1+.24*Math.abs(input))-this.a);this.a=2*a-this.a
  const b=this.b+g*(a-this.b);this.b=2*b-this.b
  const c=this.c+g*(b-this.c);this.c=2*c-this.c
  const d=this.d+g*(c-this.d);this.d=2*d-this.d
  this.decayOut-=this.decayOut*j.edge
  return this.last=d*(1+.69*k)*this.amp+this.decayOut
 }
}
export class Juno106{
 constructor(sr,patch={}){
  this.sr=sr;this.voices=Array.from({length:6},(_,i)=>new Voice(i))
  this.ring=new Float32Array(Math.ceil(.04*sr))
  this.edge=pole(.00095,sr);this.slew=pole(.006,sr)
  this.low=pole(1/(tau*8650),sr)
  this.seed=106;this.frame=this.serial=this.ptr=this.phase=this.chPhase=this.age=0
  this.offset=this.bend=this.bender=this.vibrato=this.lfo=this.boost=this.signal=this.left=this.right=0
  this.held=[]
  this.configure(patch)
  this.wet=this.wetTarget;this.volume=this.volTarget
 }
 configure(patch){
  const p=this.p={...manual,...patch}
  const sr=this.sr
  this.sub=.009*p.sub;this.noise=p.noise*.013/2147483648
  this.base=440/sr*(8/p.range)
  this.lfoRate=16*lfoHz(p.rate)/sr
  this.delay=lfoDelay(p.delay)*sr
  this.pwm=.00445*p.pwm
  this.fc=cutoffHz(p.cutoff)
  this.feedback=4.18*(p.res*.01)**1.37
  this.filterLFO=p.mod*.041;this.tracking=p.key/1200
  this.envDepth=(p.invert?-1:1)*p.env*.066
  this.hp=1-Math.exp(-tau*[148,8,232,645][p.hpf]/sr)
  this.hpAmount=[-.44,0,1,1][p.hpf]
  this.attack=1/(attackTime(p.attack)*sr)
  this.decay=pole(decayTime(p.decay)*.32,sr)
  this.sustain=p.sustain*.01
  this.release=pole(releaseTime(p.release)*.215,sr)
  this.glide=p.portamento?pole(glideTime(p.portamento)/48,sr):1
  this.volTarget=p.level*.00226*(p.assign===3?.55:1)
  this.wetTarget=p.chorus*.0078
  this.chSpeed=(p.mode===2?.82:.49)/sr
  this.depth=(p.mode===2?.0028:.0021)*sr
 }
 voiceFor(n){
  let best,score=Infinity
  for(const v of this.voices){
   if(this.p.assign===2&&v.note===n)return v
   const priority=v.envStage===0?0:v.left<=0?1:2
   const value=priority*(this.serial+1)+v.stamp
   if(value<score){best=v;score=value}
  }
  return best
 }
 strike(n,duration=Infinity,velocity=1){
  if(duration===Infinity){
   const i=this.held.indexOf(n);if(i!==-1)this.held.splice(i,1)
   this.held.push(n)
  }
  if(!this.voices.some(v=>v.left>0))this.age=0
  if(this.p.assign===3){
   for(const v of this.voices)v.start(n,duration,velocity,++this.serial,this.p.portamento)
  }else{
   this.voiceFor(n).start(n,duration,velocity,++this.serial,this.p.portamento)
  }
 }
 play(notes,duration,velocity=1){
  if(this.p.assign===3){
   this.strike(notes[0],duration,velocity)
  }else for(let i=0;i<notes.length;i++)this.strike(notes[i],duration,velocity)
 }
 off(n,shortTap=false){
  const idx=this.held.indexOf(n),last=idx===this.held.length-1
  if(idx>=0)this.held.splice(idx,1)
  // A fast click may put both key events into the same audio block.
  for(const v of this.voices)if(v.note===n&&v.left===Infinity){
   const minGate=Math.min(.25,attackTime(this.p.attack)+.08)
   v.left=shortTap?Math.max(0,Math.round(minGate*this.sr)-v.age):0
  }
  if(idx>=0&&last&&this.p.assign===3&&this.held.length)this.strike(this.held.at(-1))
 }
 releaseAll(){
  this.held.length=0;this.bender=0;this.boost=0
  for(const v of this.voices)v.left=0
 }
 tap(offset){
  let p=this.ptr-offset
  if(p<0)p+=this.ring.length
  const i=p|0,a=this.ring[i]
  return a+(this.ring[i+1===this.ring.length?0:i+1]-a)*(p-i)
 }
 next(){
  this.age++
  this.bend+=this.slew*(this.bender-this.bend)
  if(!(this.frame&15)){
   this.phase+=this.lfoRate
   if(this.phase>=1)this.phase--
   this.lfo=(1-4*Math.abs(this.phase-.5))*(this.delay?clamp(this.age/this.delay-.3,0,1):1)
   this.vibrato=this.lfo*(this.p.pitch*this.p.pitch*.00049+this.boost*.63)
   this.chPhase+=this.chSpeed*16
   if(this.chPhase>=1)this.chPhase--
   this.targetOffset=this.depth*Math.sin(tau*this.chPhase)
  }
  let sum=0
  for(let i=0;i<6;i++)sum+=this.voices[i].advance(this)
  this.volume+=(this.volTarget-this.volume)*this.slew
  this.wet+=(this.wetTarget-this.wet)*this.slew
  const out=sum*this.volume
  this.signal+=this.low*(out-this.signal)
  this.ring[this.ptr]=this.signal
  this.offset+=(this.targetOffset-this.offset)*this.slew
  const mid=this.sr*.0081
  this.left=out+this.tap(mid+this.offset)*this.wet
  this.right=out+this.tap(mid-this.offset)*this.wet
  if(++this.ptr===this.ring.length)this.ptr=0
  this.frame++
 }
}
