import {Vocoder} from '../addons.js'
import {patch,targets} from './programs.js'

const clamp=(x,lo,hi)=>Math.max(lo,Math.min(x,hi))
const count=4
// Normalized difference on a low-passed, decimated copy of the input.
// Analysis is shared by all four shifters and never runs on the carrier.
class Tracker{
 constructor(sr){
  this.div=Math.max(1,Math.round(sr/5700))
  this.rate=sr/this.div
  this.alpha=1-Math.exp(-2*Math.PI*1300/sr)
  this.low=Math.floor(this.rate/575)
  this.high=Math.ceil(this.rate/68)
  this.x=new Float32Array(512)
  this.d=new Float32Array(this.high+2)
  this.clear()
 }
 clear(){
  this.x.fill(0)
  this.phase=this.ptr=this.n=this.a=this.b=this.conf=this.level=this.note=this.bad=0
  this.period=this.rate/170
 }
 add(sample,gate){
  this.a+=this.alpha*(sample-this.a)
  this.b+=this.alpha*(this.a-this.b)
  if(++this.phase<this.div)return false
  this.phase=0
  this.x[this.ptr++ & 511]=this.b
  if(++this.n<36)return false
  this.n=0
  const p=this.ptr-1,x=this.x,d=this.d,N=this.high
  let energy=0
  for(let i=0;i<N;i++){const a=x[(p-i)&511];energy+=a*a}
  this.level=Math.sqrt(energy/N)
  let pick=0,best=1
  if(this.level>gate){
   for(let lag=this.low-1;lag<=N+1;lag++){
    let sum=0,power=0
    for(let i=0;i<N;i++){
     const a=x[(p-i)&511],b=x[(p-i-lag)&511]
     sum+=(a-b)*(a-b);power+=b*b
    }
    d[lag]=sum/(energy+power+1e-12)
   }
   for(let lag=this.low;lag<=N;lag++){
    const v=d[lag]
    if(v>d[lag-1]||v>d[lag+1])continue
    // Prefer the first strong minimum over a multiple of the period.
    if(v<best*.83){best=v;pick=lag}
    if(v<.075)break
   }
  }
  if(pick&&best<.48){
   const a=d[pick-1],b=d[pick+1]
   const period=pick+clamp(.5*(a-b)/(a+b-2*d[pick]+1e-9),-.5,.5)
   const next=69+12*Math.log2(this.rate/(440*period))
   const delta=next-this.note
   if(this.conf>.2&&Math.abs(delta)>6&&this.bad++<1)return true
   this.bad=0
   this.note=Math.abs(delta)>1.5||!this.conf?next:this.note+.48*delta
   this.period=period
   this.conf=clamp(1.16-1.6*best,0,1)
  }else{
   this.bad++
   this.conf*=this.level<gate?.36:.64
   if(this.conf<.04)this.conf=0
  }
  return true
 }
}
function nearest(note,scale,offset){
 let closest=Infinity,at=0
 for(let i=0;i<scale.length;i++){
  const n=scale[i]+12*Math.round((note-scale[i])/12)
  if(Math.abs(note-n)<closest){at=i;closest=Math.abs(note-n)}
 }
 const k=at+offset,m=scale.length
 return scale[(k%m+m)%m]+12*(Math.round((note-scale[at])/12)+Math.floor(k/m))
}
function harmony(p,i,note,notes,scale){
 const part=p.parts[i]
 if(p.mode==='vocoder'){
  const k=p.voicing==='mono'?0:p.voicing==='double'?i>>1:i
  if(k>=notes.length&&p.voicing==='normal')return null
  return notes[k%notes.length]+part
 }
 if(p.mode==='correct')return note+(nearest(note,scale,0)-note)*p.amount/100
 if(p.mode==='scalic')return nearest(note,scale,part)+(note-Math.round(note))*.65
 if(p.mode==='chordal')return nearest(note,scale,part)+(note-Math.round(note))*.6
 return note+part*(p.mode==='detune'?.01:1)
}
// Two overlapping read heads. At a handoff, take an integer number of
// measured glottal periods out of the delay to keep the vowel in phase.
class Shift{
 constructor(sr,i){
  this.sr=sr
  this.center=sr*(.023+[0,.003,.001,.005][i])
  this.hop=Math.round(sr*.009)
  this.rate=2*Math.PI*(4.7+i*.36)*32/sr
  this.id=i
  this.clear()
 }
 clear(){
  this.treble=0
  this.time=0;this.delay=this.alt=this.center
  this.ratio=this.target=1;this.osc=this.id*1.7
  this.level=this.to=this.pan=this.out=0
  this.note=null
 }
 control(glide,vibrato){
  this.osc+=this.rate
  const aim=this.target*(1+.00058*vibrato*Math.sin(this.osc))
  this.ratio+=glide*(aim-this.ratio)
 }
 sample(ring,at,period,smooth,filter,ess){
  this.level+=smooth*(this.to-this.level)
  if(this.level<1e-5&&!this.to){this.out=0;return}
  if(!this.time){
   this.delay=this.alt
   const dest=this.center+(this.ratio-1)*this.hop*1.5
   this.alt=clamp(this.delay+period*Math.round((dest-this.delay)/period),.009*this.sr,.056*this.sr)
  }
  const a=at-this.delay,b=at-this.alt,i=Math.floor(a),j=Math.floor(b)
  const mask=ring.length-1
  const x=ring[i&mask],y=ring[j&mask]
  const u=x+(ring[(i+1)&mask]-x)*(a-i),v=y+(ring[(j+1)&mask]-y)*(b-j)
  const t=this.time/this.hop
  const raw=(u+(v-u)*t*t*(3-2*t))*this.level
  this.treble+=filter*(raw-this.treble)
  this.out=raw-(raw-this.treble)*ess
  if(++this.time===this.hop)this.time=0
  this.delay=clamp(this.delay+1-this.ratio,2,mask-1)
  this.alt=clamp(this.alt+1-this.ratio,2,mask-1)
 }
}
export class Vocalist{
 // Preserve the original carrier readouts for the Juno and melody modes.
 get f1(){return this.classic.f1}
 get f2(){return this.classic.f2}
 get f3(){return this.classic.f3}
 constructor(sr){
  this.sr=sr
  this.classic=new Vocoder(sr)
  this.shifts=Array.from({length:count},(_,i)=>new Shift(sr,i))
  this.track=new Tracker(sr)
  this.ring=new Float32Array(2**Math.ceil(Math.log2(sr*.065)))
  this.smooth=1-Math.exp(-1/(sr*.004))
  this.low=1-Math.exp(-2*Math.PI*2850/sr)
  this.midi=[]
  this.clear()
 }
 clear(){
  this.classic.clear()
  this.track.clear()
  this.ring.fill(0)
  this.confidence=this.open=this.clock=this.at=this.peak=this.air=this.right=this.wet=this.dry=0
  this.idle=true
  for(const s of this.shifts)s.clear()
 }
 play(keys){
  this.midi=keys.slice(-4)
  if(this.v)this.pitch(this.v,this.bar,this.step,this.juno)
 }
 pitch(v,bar,step,juno){
  this.v=v;this.bar=bar;this.step=step;this.juno=juno
  const f=v.vhm
  this.p=f?patch(v):null
  this.on=v.on
  if(!f){this.classic.pitch(v,bar,step,juno);return}
  const p=this.p
  this.input=p.input*.01
  this.gate=10**(f.gate/20)
  this.ess=f.ess*.01
  this.glide=1-Math.exp(-32/(this.sr*(.001+p.glide*p.glide*.000019)))
  const notes=this.notes=targets(p,bar,step,juno,this.midi)
  this.scale=[...new Set(notes.map(n=>n%12))].sort((a,b)=>a-b)
  if(p.mode==='classic'){
   const held=p.source==='keys'||this.midi.length
   this.classic.pitch({...v,on:true,blend:100,mode:held?'chord':p.source},bar,step,held?notes:juno)
  }
  this.update()
 }
 update(){
  const p=this.p,t=this.track
  const known=t.note||57
  let size=0
  for(let i=0;i<count;i++){
   const h=this.shifts[i]
   const aim=h.note=p.parts[i]==null?null:harmony(p,i,known,this.notes,this.scale)
   if(aim==null){h.to=0;continue}
   const cents=p.mode==='detune'||p.mode==='correct'?0:p.detune*[-.7,.7,1,-1][i]
   // Very wide intervals are folded by octaves instead of going flat.
   let semitones=aim-known+.01*cents
   while(semitones>19)semitones-=12
   while(semitones< -19)semitones+=12
   h.target=2**(semitones/12)
   if(!h.to&&h.level<.001)h.ratio=h.target
   h.pan=p.width*.01*[-.85,.85,.39,-.39][i]
   h.to=1;size++
  }
  this.norm=size?1/size**.68:0
 }
 resetGap(){
  if(!this.idle){
   if(this.p)this.clear()
   else{this.track.clear();this.idle=true}
  }
  this.peak=0
 }
 run(input){
  const p=this.p
  if(!p){
   this.track.add(input,.0025)
   this.idle=false
   this.peak=Math.max(this.peak,Math.abs(input))
   return this.right=this.classic.run(input)
  }
  const x=input*this.input
  this.peak=Math.max(this.peak,Math.abs(x))
  const t=this.track
  if(t.add(x,this.gate))this.update()
  const active=this.on
  const dry=active?p.vocal*.01:1,wet=active?p.effect*.01:0
  this.dry+=this.idle?dry-this.dry:(dry-this.dry)*this.smooth
  this.wet+=this.idle?wet-this.wet:(wet-this.wet)*this.smooth
  this.idle=false
  const lead=this.dry*x
  if(p.mode==='classic')return this.right=lead+this.classic.run(x)*this.wet
  const at=this.at,period=t.period*t.div
  this.ring[at]=x
  this.at=(at+1)&(this.ring.length-1)
  let l=0,r=0
  const refresh=!(this.clock++&31)
  for(let i=0;i<count;i++){
   const h=this.shifts[i]
   if(refresh)h.control(this.glide,p.vibrato)
   h.sample(this.ring,at,period,this.smooth,this.low,this.ess*.87)
   l+=h.out*(1-h.pan*.71);r+=h.out*(1+h.pan*.71)
  }
  // Keep the consonants near the centre, away from the doubled sibilants.
  this.air+=this.low*(x-this.air)
  const follow=p.mode==='detune'||p.mode==='chromatic'?1:Math.min(1,t.conf*1.55)
  const gate=Math.min(1,t.level/this.gate)
  this.confidence+=(follow-this.confidence)*this.smooth
  this.open+=(gate-this.open)*this.smooth
  const blend=this.wet*this.open*(this.norm?1:0)
  const clean=(1-this.confidence)*x*.75+(x-this.air)*(1-this.ess)*.22*this.confidence
  const harm=blend*this.norm*this.confidence
  this.right=lead+clean*blend+r*harm
  return lead+clean*blend+l*harm
 }
 meter(){
  const m={peak:this.peak,note:!this.idle&&this.track.conf>.38?this.track.note:0,
   notes:this.p&&this.on&&!this.idle?(this.p.mode==='classic'?this.notes:this.shifts.map(h=>h.note).filter(n=>n!=null)):[]}
  this.peak=0
  return m
 }
}
