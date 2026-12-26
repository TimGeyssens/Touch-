import {Sweep} from '../sweep.js'
import {patch,cutoffHz,lfoHz,periods,envTime,clamp,db,thresholdDb} from './programs.js'

const tau=2*Math.PI
class Envelope{
 constructor(){this.stage=this.value=0}
 configure(dt,a,d,s,r){
  this.attack=dt/envTime(a)
  this.decay=dt/envTime(d)
  this.sustain=s/127
  this.release=dt/envTime(r)
 }
 advance(gate,trigger){
  if(trigger)this.stage=1
  else if(!gate)this.stage=0
  if(!this.stage)this.value=Math.max(0,this.value-this.release)
  else if(this.stage===1){
   this.value=Math.min(1,this.value+this.attack)
   if(this.value===1)this.stage=2
  }else this.value+=clamp(this.sustain-this.value,-this.decay,this.decay)
  return this.value
 }
}
export class FourPole{
 constructor(rate){
  this.sr=rate
  this.dt=16/rate
  this.slew=1-Math.exp(-this.dt/.006)
  this.smooth=1-Math.exp(-1/(rate*.0025))
  this.fall=Math.exp(-1/(rate*.013))
  this.reset()
 }
 reset(){
  this.f=new Envelope()
  this.v=new Envelope()
  this.z1=this.z2=this.z3=this.z4=this.phase=this.wet=this.level=0
  this.g=this.k=this.ga=this.gb=this.drive=this.lfo=this.noise=this.triggers=0
  this.manual=this.audio=this.noteOn=this.held=this.fired=false
  this.stepGate=this.wait=this.wheel=this.breath=this.foot=this.bend=this.pressure=0
  this.velocity=1;this.key=60;this.seed=4337;this.first=true
  if(this.unit)this.configure(this.unit,this.bpm)
 }
 configure(unit,bpm){
  this.unit=unit;this.bpm=bpm
  if(!unit){this.wet=0;return}
  const p=this.p=patch(unit)
  this.f.configure(this.dt,p.fa,p.fd,p.fs,p.fr)
  this.v.configure(this.dt,p.va,p.vd,p.vs,p.vr)
  this.speed=periods[p.sync]?bpm/60/periods[p.sync]:lfoHz(p.speed)
  this.input=10**(db(unit.gain)/20)
  this.threshold=10**(thresholdDb(unit.threshold)/20)
  this.mix=unit.mix/100
 }
 // Realtime MIDI/manual gates are transient. Sequenced gates live in the bar.
 event(e){
  if(e.manual!=null){
   this.manual=e.manual
   if(e.manual)this.fire()
  }
  if(e.note!=null){
   if(e.down){
    this.key=e.note;this.velocity=e.velocity/127
    this.noteOn=true
    if(this.p?.source!==0)this.fired=true
   }else if(e.note===this.key)this.noteOn=false
  }
  if(e.reset)this.noteOn=this.manual=false
  for(const key of ['wheel','breath','foot','bend','pressure'])if(e[key]!=null)this[key]=e[key]
 }
 fire(){
  this.velocity=1
  if(this.unit?.note)this.key=this.unit.note
  this.fired=true
 }
 step(){
  this.stepGate=.55*15/this.bpm
  this.fire()
 }
 mod(src){
  switch(src){
   case 1:return this.lfo
   case 2:return this.lfo*this.wheel
   case 3:return this.lfo*this.pressure
   case 4:return this.lfo*this.v.value
   case 5:return this.f.value
   case 6:return this.v.value
   case 7:return Math.min(1,this.level*2)
   case 8:return this.velocity*this.v.value
   case 9:return this.velocity
   case 10:return (this.key-60)/60
   case 11:return this.bend
   case 12:return this.wheel
   case 13:return this.pressure
   case 14:return this.breath
   case 15:return this.foot
   default:return 0
  }
 }
 control(enabled,pos,running=false){
  if(!this.unit||(!enabled||!this.mix)&&!this.wet)return
  const p=this.p,dt=this.dt
  const glide=this.first?1:this.slew
  // A fresh start has a master fade. Switching the insert on during
  // playback needs a short crossfade of its own.
  this.wet+=((enabled?this.mix:0)-this.wet)*(running?this.slew:glide)
  if(this.wet<.00001&&(!enabled||!this.mix)){this.reset();return}
  this.wait=Math.max(0,this.wait-dt)
  const signal=p.source!==1&&this.level>this.threshold*(this.audio?.58:1)
  if(signal&&!this.audio&&!this.wait){this.fire();this.wait=p.gate*.008}
  this.audio=signal
  const gate=this.manual||this.stepGate>0||(this.noteOn&&p.source!==0)||signal
  const trigger=(this.fired||gate&&!this.held&&!this.wait)&&(!p.trigger||!this.held)
  if(trigger)this.triggers++
  this.held=gate
  this.stepGate=Math.max(0,this.stepGate-dt)
  this.fired=false
  const cf=this.f.advance(gate,trigger),amp=this.v.advance(gate,trigger)
  if(this.first&&p.sync)this.phase=pos/(4*periods[p.sync])%1
  const speed=this.speed*2**(p.speedMod*this.mod(p.speedSrc)/12)
  this.phase+=dt*clamp(speed,.008,261.6)
  if(this.phase>=1||this.first){
   this.phase%=1
   this.seed=(Math.imul(this.seed,1664525)+1013904223)|0
   this.noise=this.seed/2147483648
  }
  const t=this.phase
  this.lfo=p.shape===1?1-4*Math.abs(.5-t):p.shape===2?1-2*t:p.shape===3?t<.5?1:-1:p.shape===4?this.noise:Math.sin(tau*t)
  this.hz=Math.min(this.sr*.423,cutoffHz(p.cutoff+p.fEnv*cf+p.cutMod*this.mod(p.cutSrc)))
  const w=Math.tan(Math.PI*this.hz/this.sr)
  const res=clamp((p.res+p.resMod*this.mod(p.resSrc))/127,0,1)
  this.res=res*127
  this.g+=(w/(1+w)-this.g)*glide
  this.k+=(4.19*res*res-this.k)*glide
  const a=clamp((p.volume+2*p.vEnv*amp+p.volMod*this.mod(p.volSrc))/108,0,1.3)
  const pan=(1+clamp((p.pan+p.panMod*this.mod(p.panSrc))/63,-1,1))*Math.PI/4
  this.a=a*Math.SQRT2*Math.cos(pan);this.b=a*Math.SQRT2*Math.sin(pan)
  this.drive+=(this.input-this.drive)*glide
  if(this.first){this.ga=this.a;this.gb=this.b}
  this.first=false
 }
 // Four trapezoidal one-poles, solving the feedback loop at the current
 // sample. Soft feedback limiting keeps the resonant peak bounded.
 process(left,right){
  const u=(left+right)*.5*this.drive
  this.level=Math.max(Math.abs(u),this.level*this.fall)
  const g=this.g,h=1-g,g4=g*g*g*g
  const S=h*(((this.z1*g+this.z2)*g+this.z3)*g+this.z4)
  const input=u/Math.sqrt(1+.36*u*u)
  const peak=this.k*(g4*input+S)/(1+this.k*g4)
  const k=this.k/Math.sqrt(1+.54*peak*peak)
  const drive=(input-k*S)/(1+k*g4)
  let y=g*(drive-this.z1)+this.z1
  this.z1=2*y-this.z1
  y=g*(y-this.z2)+this.z2
  this.z2=2*y-this.z2
  y=g*(y-this.z3)+this.z3
  this.z3=2*y-this.z3
  y=g*(y-this.z4)+this.z4
  this.z4=2*y-this.z4
  // Partial bass compensation, like the earlier MiniWorks revision.
  y*=1+.68*k
  y/=Math.sqrt(1+y*y*.65)
  this.ga+=(this.a-this.ga)*this.smooth
  this.gb+=(this.b-this.gb)*this.smooth
  this.left=left+this.wet*(y*this.ga-left)
  this.right=right+this.wet*(y*this.gb-right)
 }
 meter(){
  if(!this.wet)return null
  return {hz:this.hz,res:this.res,level:this.level,gate:this.held,trigger:this.triggers,env:this.f.value,lfo:this.lfo,audio:this.audio}
 }
}

// Preserve the signed HP/LP curve and route it into the optional mono-in,
// stereo-out hardware stage. Bypass leaves the old render path unchanged.
export class FilterRack{
 constructor(sr){this.curve=new Sweep(sr);this.pole=new FourPole(sr)}
 clear(){this.curve.clear();this.pole.reset()}
 get wet(){return this.curve.wet||this.pole.wet}
 process(left,right){
  if(this.curve.wet){
   this.curve.process(left,right)
   left=this.left=this.curve.left
   right=this.right=this.curve.right
  }
  if(this.pole.wet){
   this.pole.process(left,right)
   this.left=this.pole.left;this.right=this.pole.right
  }
 }
}
