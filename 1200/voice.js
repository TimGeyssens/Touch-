// The SP banks hold edits, never duplicate the stereo recording. One choke
// group per disco lane lets a new cut stop the previous phrase on the grid.
export const label=id=>id<0?'–':'ABCD'[id>>3]+(id%8+1)
export const active=m=>!!m.sp?.enabled
export const hasSteps=(s,n)=>active(s.sample)&&!!s.bars[n].spSteps
export function fresh(id){
 return {slice:id%8,mix:80,tune:0,decay:100,start:0,end:100,tone:100,reverse:false}
}
export function program(){
 const pads=Array.from({length:32},(_,i)=>{
  const p=fresh(i)
  if(i>=8&&i<16)Object.assign(p,{decay:56,end:50,tone:86})
  if(i>=16&&i<24)p.reverse=true
  if(i>=24){p.slice=0;p.tune=[12,10,7,5,3,0,-2,-5][i-24]}
  return p
 })
 return {enabled:true,mode:'sp',drive:21,pads}
}
export function editProgram(s){
 const sp=s.sample.sp??=program()
 sp.enabled=true
 return sp
}
export function effectiveSteps(s,bar,original=false){
 if(!original&&s.bars[bar].spSteps)return s.bars[bar].spSteps.slice()
 const m=s.sample,local=s.bars[bar].slices,period=m.bars*2
 return Array.from({length:16},(_,i)=>i%period?-1:
  local?local[i/period]:m.order[((16*bar+i)/period+(m.offset||0))%8])
}
export function putSteps(s,n,seq){
 editProgram(s)
 s.bars[n].spSteps=seq.slice()
 s.clips[0][n]=1
}
export function copySample(s,n){
 const b=s.bars[n]
 return {spSteps:b.spSteps?.slice(),sampleFilter:b.sampleFilter?.slice()}
}
export function pasteSample(s,n,copy){
 const b=s.bars[n]
 if(copy.spSteps)b.spSteps=copy.spSteps.slice()
 else delete b.spSteps
 if(copy.sampleFilter)b.sampleFilter=copy.sampleFilter.slice()
 else delete b.sampleFilter
}
export function multi(sp,source,bank){
 const p=sp.pads[source]
 for(let i=0;i<8;i++){
  const tune=Math.min(12,Math.max(-12,p.tune+[12,10,7,5,3,0,-2,-5][i]))
  sp.pads[bank*8+i]={...p,tune}
 }
}
// Describe a hit in sixteenth-note time. A negative step means "no new hit".
export function eventAt(m,b,bar,step,full,out){
 const period=2*m.bars,steps=!full&&b.spSteps
 let start=step,end=16,id
 if(steps){
  while(start>=0&&steps[start]<0)start--
  if(start<0){out.id=-1;return out}
  id=steps[start]
  end=start+1
  while(end<16&&steps[end]<0)end++
 }else{
  start=step-step%period
  end=start+period
  id=!full&&b.slices?b.slices[start/period]:m.order[((16*bar+start)/period+(full?0:m.offset||0))%8]
 }
 out.id=id;out.start=start;out.end=end
 return out
}
export function position(s,bar,t,full=false){
 const m=s.sample
 const e=eventAt(m,s.bars[bar],bar,Math.floor(t),full,{})
 if(e.id<0)return null
 const p=m.sp.pads[e.id],dt=(t-e.start)*2**((m.pitch+p.tune)/12)/(2*m.bars)
 if(dt>=(p.end-p.start)/100)return null
 const offset=(!!m.reverse!==p.reverse)?p.end/100-dt:p.start/100+dt
 return {id:e.id,step:e.start,fraction:(p.slice+offset)/8,level:p.mix/80*Math.exp(-dt*(100-p.decay)*.09)}
}

// Quantize on a source-time clock, independent of browser and export rate.
// Sampling at 45 and replaying at 33 1/3 lowers the effective bandwidth but
// preserves the original loop length and base pitch. Stereo is retained.
const clip=x=>Math.max(-1,Math.min(1,x))
const saturate=(x,drive)=>x*(1+drive*.26)/(1+drive*Math.abs(x))
const quantize=x=>Math.min(2047,Math.round(clip(x)*2048))/2048
export class SPVoice{
 constructor(sr){
  this.sr=sr
  this.event={}
  this.reset()
 }
 reset(){
  this.id=-1
  this.left=this.right=this.lpL=this.lpR=0
 }
 prepare(s,bar,step,full){
  const m=s.sample
  const e=eventAt(m,s.bars[bar],bar,step,full,this.event)
  if(e.id<0){this.reset();return}
  this.select(m,m.sp,e.id,e.start,e.end,s.bpm)
 }
 select(m,sp,id,start,end,bpm){
  const p=sp.pads[id]
  this.id=id;this.start=start
  this.speed=2**((m.pitch+p.tune)/12)/(2*m.bars)
  this.duration=Math.min(end-start,(p.end-p.start)*.01/this.speed)
  this.ramp=15/(bpm*.002)
  this.gain=p.mix/80
  this.loss=(100-p.decay)*.09
  this.reverse=!!m.reverse!==p.reverse
  this.offset=p.slice+(this.reverse?p.end:p.start)*.01
  this.stride=sp.mode==='clean'?0:44100/26040*(sp.mode==='vinyl'?45/(100/3):1)
  this.drive=sp.drive*.016
  const ceiling=sp.mode==='clean'?20000:sp.mode==='vinyl'?7650:10800
  const fc=Math.min(.46*this.sr,ceiling*(155/ceiling)**(1-p.tone/100))
  this.low=p.tone===100&&!this.stride?1:1-Math.exp(-Math.PI*2*fc/this.sr)
 }
 read(src,t){
  const time=t-this.start
  if(this.id<0||time<0||time>=this.duration){this.left=this.right=0;return}
  const dt=time*this.speed,sz=src[0].length
  const distance=dt*sz/8
  const frames=this.stride?Math.floor(distance/this.stride)*this.stride:distance
  const ix=Math.max(0,Math.min(sz-1,this.offset*sz/8+(this.reverse?-1-frames:frames)))
  const i=ix|0,j=Math.min(i+1,sz-1),f=ix-i
  let l=src[0][i]*(1-f)+src[0][j]*f,r=src[1][i]*(1-f)+src[1][j]*f
  if(this.drive){l=saturate(l,this.drive);r=saturate(r,this.drive)}
  if(this.stride){l=quantize(l);r=quantize(r)}
  this.lpL+=this.low*(l-this.lpL);this.lpR+=this.low*(r-this.lpR)
  const env=this.gain*Math.min(1,Math.min(time,this.duration-time)*this.ramp)*(this.loss?Math.exp(-dt*this.loss):1)
  this.left=this.lpL*env;this.right=this.lpR*env
 }
}
export function strike(s,source,id,sp=s.sample.sp){
 const voice=new SPVoice(44100)
 voice.select(s.sample,sp,id,0,Infinity,s.bpm)
 const size=Math.ceil(voice.duration*44100*15/s.bpm)
 const left=new Float32Array(size),right=new Float32Array(size)
 const level=(s.level[0]/100)**1.35
 for(let i=0;i<size;i++){
  voice.read(source,i*s.bpm/(44100*15))
  left[i]=voice.left*level;right[i]=voice.right*level
 }
 return [left,right]
}
