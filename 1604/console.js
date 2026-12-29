// Five stereo strips share the arrangement faders. The two auxiliary buses
// feed the existing tempo delay and stereo room. Percentages match automation.
export const knobs={
 trim:'Gain',drive:'Drive',high:'Hi · 12 kHz',mid:'Mid',freq:'Mid freq',low:'Lo · 80 Hz',
 delay:'Aux 1 · Delay',verb:'Aux 2 · Reverb',pan:'Pan'
}
export const stripDefaults=i=>({
 trim:50,drive:0,lowCut:false,low:50,mid:50,high:50,freq:50,pan:50,
 delay:i===1?0:100,verb:i===1?0:100,bypass:false
})
export const newDesk=()=>({on:true,strips:Array.from({length:5},(_,i)=>stripDefaults(i))})
export function validDesk(d){
 return d&&typeof d.on==='boolean'&&Array.isArray(d.strips)&&d.strips.length===5&&
  d.strips.every(p=>p&&typeof p.bypass==='boolean'&&typeof p.lowCut==='boolean'&&
   Object.keys(knobs).every(k=>Number.isFinite(p[k])&&p[k]>=0&&p[k]<=100))
}
export const midHz=v=>100*80**(v/100)
export const trimDB=v=>(v-50)*.4
export const eqDB=v=>(v-50)*.3
export function fmt(k,v){
 if(k==='pan')return Math.round(v)===50?'C':(v<50?'L ':'R ')+Math.round(Math.abs(v-50)*2)
 if(k==='freq'){
  const f=midHz(v)
  return f>=1000?Number((f/1000).toFixed(2))+' kHz':Math.round(f)+' Hz'
 }
 if(['trim','low','mid','high'].includes(k)){
  const db=+(k==='trim'?trimDB(v):eqDB(v)).toFixed(1)
  return (db>0?'+':'')+db+' dB'
 }
 return Math.round(v)+'%'
}
const tau=2*Math.PI
// Stereo transposed direct form II. Coefficients change on the control clock,
// never per frame. The shelves use unity slope and the mid has constant Q.
class Section{
 constructor(sr){this.sr=sr;this.reset()}
 reset(){
  this.l1=this.l2=this.r1=this.r2=0
  this.on=false;this.db=this.freq=undefined
 }
 set(b0,b1,b2,a0,a1,a2){
  this.on=true;this.b0=b0/a0;this.b1=b1/a0;this.b2=b2/a0;this.a1=a1/a0;this.a2=a2/a0
 }
 hp(order){
  const k=Math.tan(Math.PI*75/this.sr),kk=k*k
  if(order===1)this.set(1,-1,0,1+k,k-1,0)
  else this.set(1,-2,1,1+k+kk,2*(kk-1),1-k+kk)
 }
 equalize(type,freq,db){
  if(db===this.db&&freq===this.freq)return
  if(!db){if(this.on)this.reset();return}
  this.db=db;this.freq=freq
  const w=tau*Math.min(.46,freq/this.sr),c=Math.cos(w),s=Math.sin(w)
  const A=10**(db/40)
  if(type==='mid'){
   const alpha=s/(2*.95)
   this.set(1+alpha*A,-2*c,1-alpha*A,1+alpha/A,-2*c,1-alpha/A)
  }else{
   const h=type==='high'?1:-1,u=A+1,v=A-1,t=Math.sqrt(2*A)*s
   this.set(A*(u+h*v*c+t),-2*A*(u*c+h*v),A*(u+h*v*c-t),
            u-h*v*c+t,-2*(u*c-h*v),u-h*v*c-t)
  }
 }
 filter(l,r){
  const a=this.left=l*this.b0+this.l1,b=this.right=r*this.b0+this.r1
  this.l1=l*this.b1-a*this.a1+this.l2;this.l2=l*this.b2-a*this.a2
  this.r1=r*this.b1-b*this.a1+this.r2;this.r2=r*this.b2-b*this.a2
 }
}
// A unity strip is transparent even on loud legacy mixes. Positive trim drives
// the input stage into a rounded knee. Drive adds colour independently.
const overload=x=>{
 const a=Math.abs(x)
 if(a<=.78)return x
 const over=a-.78
 return Math.sign(x)*(.78+over/(1+over/.36))
}
export class Channel{
 constructor(sr,index){
  this.neutral=stripDefaults(index)
  this.hp1=new Section(sr);this.hp2=new Section(sr)
  this.low=new Section(sr);this.middle=new Section(sr);this.high=new Section(sr)
  this.speed=1-Math.exp(-1/(sr*.004))
  this.ballistics=1-Math.exp(-1/(sr*.11))
  this.reset()
 }
 reset(){
  for(const band of [this.hp1,this.hp2,this.low,this.middle,this.high])band.reset()
  this.first=true;this.energyL=this.energyR=this.head=this.left=this.right=0
 }
 configure(p){
  p=(!p||p.bypass)?this.neutral:p
  this.targetTrim=10**(trimDB(p.trim)/20)
  this.targetDrive=p.drive*.01
  this.targetPanL=p.pan<=50?1:Math.cos((p.pan-50)*Math.PI/100)
  this.targetPanR=p.pan>=50?1:Math.cos((50-p.pan)*Math.PI/100)
  this.targetDelay=p.delay*.01;this.targetVerb=p.verb*.01
  this.targetCut=+p.lowCut
  if(this.first){
   this.trim=this.targetTrim;this.drive=this.targetDrive;this.cut=this.targetCut
   this.panL=this.targetPanL;this.panR=this.targetPanR
   this.delay=this.targetDelay;this.verb=this.targetVerb
  }
  if(!this.hp1.on){this.hp1.hp(1);this.hp2.hp(2)}
  this.low.equalize('low',80,eqDB(p.low))
  this.middle.equalize('mid',midHz(p.freq),eqDB(p.mid))
  this.high.equalize('high',12000,eqDB(p.high))
 }
 process(l,r,level){
  this.first=false
  const k=this.speed
  this.trim+=(this.targetTrim-this.trim)*k
  this.drive+=(this.targetDrive-this.drive)*k
  this.panL+=(this.targetPanL-this.panL)*k;this.panR+=(this.targetPanR-this.panR)*k
  this.delay+=(this.targetDelay-this.delay)*k;this.verb+=(this.targetVerb-this.verb)*k
  this.cut+=(this.targetCut-this.cut)*k
  // The host voices already include the fader envelope. Undo it only around
  // nonlinear processing so lowering the fader doesn't change the distortion.
  const norm=level>1e-6?level:1
  l*=this.trim;r*=this.trim
  this.head=Math.max(this.head,Math.abs(l)/norm,Math.abs(r)/norm)
  if(this.trim>1||this.drive>1e-6){
   const heat=1+9*this.drive*this.drive,scale=norm/Math.sqrt(heat)
   const amount=Math.min(1,Math.max(0,this.trim-1)*3+this.drive*4)
   l+=amount*(overload(l*heat/norm)*scale-l)
   r+=amount*(overload(r*heat/norm)*scale-r)
  }
  if(this.cut>1e-6){
   this.hp1.filter(l,r);this.hp2.filter(this.hp1.left,this.hp1.right)
   l+=(this.hp2.left-l)*this.cut;r+=(this.hp2.right-r)*this.cut
  }
  if(this.low.on){this.low.filter(l,r);l=this.low.left;r=this.low.right}
  if(this.middle.on){this.middle.filter(l,r);l=this.middle.left;r=this.middle.right}
  if(this.high.on){this.high.filter(l,r);l=this.high.left;r=this.high.right}
  this.left=l*=this.panL;this.right=r*=this.panR
  this.energyL+=(l*l-this.energyL)*this.ballistics
  this.energyR+=(r*r-this.energyR)*this.ballistics
 }
 meter(){
  const peak=this.head;this.head=0
  return [Math.sqrt(this.energyL),Math.sqrt(this.energyR),peak]
 }
}
export class Console1604{
 constructor(sr){
  this.tracks=Array.from({length:5},(_,i)=>new Channel(sr,i))
  this.slew=1-Math.exp(-1/(sr*.12))
  this.clear()
 }
 clear(){
  this.energyL=this.energyR=0
  for(const strip of this.tracks)strip.reset()
  this.configure(this.state)
 }
 configure(desk){
  this.state=desk
  for(let i=0;i<5;i++)this.tracks[i].configure(desk?.on?desk.strips[i]:null)
 }
 main(l,r){
  this.energyL+=(l*l-this.energyL)*this.slew
  this.energyR+=(r*r-this.energyR)*this.slew
 }
 meter(){
  const m=this.tracks.map(t=>t.meter())
  m.push([Math.sqrt(this.energyL),Math.sqrt(this.energyR)])
  return m
 }
}
