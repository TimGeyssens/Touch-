// Stereo dynamics insert. Panel positions and automation share a 0–100 scale.
// Values in the project are in dB, ms and ratio, so opening the rack is lossless.
const linear=(min,max)=>({min,max,at:x=>min+(max-min)*x,pos:v=>(v-min)/(max-min)})
const log=(min,max)=>({min,max,at:x=>min*(max/min)**x,pos:v=>Math.log(v/min)/Math.log(max/min)})
export const controls={
 threshold:{name:'Threshold',...linear(-40,20),unit:'dB'},
 ratio:{name:'Ratio',...log(1,21),unit:':1'},
 attack:{name:'Attack',...log(.1,200),unit:'ms'},
 release:{name:'Release',...log(50,3000),unit:'ms'},
 output:{name:'Output',...linear(-20,20),unit:'dB'},
 gate:{name:'Gate',...linear(-70,-10),unit:'dB'},
 rate:{name:'Rate',...log(20,2000),unit:'ms'}
}
export const asPercent=(k,v)=>Math.min(100,Math.max(0,100*controls[k].pos(v)))
export const asValue=(k,v)=>controls[k].at(v*.01)
export function valueText(k,v){
 if(k==='ratio')return v>=20.99?'∞:1':Number(v.toFixed(1))+':1'
 if(k==='gate'&&v<=-69.99)return 'Off'
 return (v>0&&controls[k].unit==='dB'?'+':'')+Number(v.toFixed(Math.abs(v)<10?1:0))+' '+controls[k].unit
}
export const presets=[
 {name:'Disco Glue',threshold:-12,ratio:2,attack:15,release:230,output:2,soft:true,rms:true,mix:80},
 {name:'Paris Pump',threshold:-15,ratio:4,attack:5,release:145,output:5,soft:false,rms:false,mix:85},
 {name:'Heavy Compression',threshold:-22,ratio:8,attack:2,release:105,output:8,soft:false,rms:false,mix:75},
 {name:'Dirty Club',threshold:-20,ratio:10,attack:.8,release:190,output:7,soft:true,rms:false,mix:60}
]
export function compressor(program=1,on=false){
 const {name,mix,...knobs}=presets[program]
 const channel={...knobs,gate:-70,rate:120,bypass:false}
 return {on,program,mix,source:'mix',link:true,channels:[{...channel},{...channel}]}
}
export function validCompressor(c){
 const bool=v=>typeof v==='boolean',inRange=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b
 return !!c&&bool(c.on)&&bool(c.link)&&['mix','kick'].includes(c.source)&&inRange(c.mix,0,100)&&
  Number.isInteger(c.program)&&!!presets[c.program]&&Array.isArray(c.channels)&&c.channels.length===2&&
  c.channels.every(p=>p&&bool(p.bypass)&&bool(p.rms)&&bool(p.soft)&&
   Object.entries(controls).every(([k,s])=>inRange(p[k],s.min-1e-8,s.max+1e-8)))
}
const db=x=>20*Math.log10(Math.max(1e-8,x))
const gain=x=>10**(x*.05)
const coeff=(ms,sr)=>-Math.expm1(-1000/(ms*sr))
class Detector{
 constructor(sr){
  this.sr=sr;this.avg=coeff(12,sr);this.fast=coeff(1,sr)
  this.rmsUp=coeff(7,sr);this.rmsDown=coeff(110,sr)
  this.clear()
 }
 clear(){this.energy=this.reduction=this.envelope=this.gr=this.peak=this.inPeak=0;this.gated=1;this.open=true;this.level=1}
 configure(p){
  this.p=p;this.attack=coeff(p.attack,this.sr);this.release=coeff(p.release,this.sr)
  this.slope=p.ratio>=20.99?1:1-1/p.ratio
  this.threshold=p.gate<=-69.99?0:gain(p.gate);this.close=coeff(p.rate,this.sr)
  this.makeup=gain(p.output)
 }
 detect(amp){
  const p=this.p
  this.energy+=this.avg*(amp*amp-this.energy)
  const level=p.rms?Math.sqrt(this.energy):amp
  // In RMS the attack and recovery adapt to the programme, independent of the dials.
  const up=p.rms?this.rmsUp:this.attack
  const down=p.rms?this.rmsDown/(1+Math.min(3,this.reduction*.08)):this.release
  this.envelope+=(level-this.envelope)*(level>this.envelope?up:down)
  const over=db(this.envelope)-p.threshold
  const excess=p.soft&&Math.abs(over)<4?(over+4)**2/16:Math.max(0,over)
  this.reduction=p.bypass?0:this.slope*excess
  this.open=!this.threshold||Math.sqrt(this.energy)>this.threshold*(this.open?.71:1)
  this.gated+=((this.open?1:0)-this.gated)*(this.open?this.fast:this.close)
  this.level+=((p.bypass?1:this.gated*this.makeup*gain(-this.reduction))-this.level)*this.fast
  return this.level
 }
 track(x,y,det){
  this.inPeak=Math.max(this.inPeak,Math.abs(x));this.peak=Math.max(this.peak,Math.abs(y))
  this.gr=Math.max(this.gr,det.reduction)
 }
 meter(open){
  const reading=[this.gr,db(this.inPeak),db(this.peak),open]
  this.gr=this.inPeak=this.peak=0
  return reading
 }
}
export class Compressor3630{
 constructor(sr){
  this.a=new Detector(sr);this.b=new Detector(sr)
  this.slew=coeff(3,sr);this.clear()
 }
 clear(){this.a.clear();this.b.clear();this.wet=this.left=this.right=0}
 configure(c,fxOn){
  this.c=c
  this.enabled=!!(fxOn&&c?.on)
  if(!c){this.clear();return}
  this.key=c.source==='kick'
  this.target=this.enabled?c.mix*.01:0
  this.a.configure(c.channels[0]);this.b.configure(c.channels[1])
 }
 process(l,r,kick){
  const {a,b,c}=this
  const x=this.key?Math.abs(kick):Math.abs(l),y=this.key?Math.abs(kick):Math.abs(r)
  const gl=a.detect(c.link?Math.max(x,y):x),gr=c.link?gl:b.detect(y)
  this.wet+=(this.target-this.wet)*this.slew
  if(!this.target&&this.wet<1e-6)this.wet=0
  this.left=l*(1+this.wet*(gl-1));this.right=r*(1+this.wet*(gr-1))
  a.track(l,this.left,a);b.track(r,this.right,c.link?a:b)
 }
 meter(){
  return this.enabled?[this.a.meter(this.a.open),this.b.meter(this.c.link?this.a.open:this.b.open)]:null
 }
}
