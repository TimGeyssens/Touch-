// Signed curve. Above centre removes bass (HP), below centre removes treble (LP).
// Five values per bar allow a hard reset on the downbeat after a build.
export function amount(curve,t){
 if(!curve)return 0
 const beat=Math.min(4,Math.max(0,t*4)),i=Math.min(3,Math.floor(beat))
 return curve[i]+(curve[i+1]-curve[i])*(beat-i)
}
export const cutoff=v=>v<0?18000*(175/18000)**(-v/100):22*220**(v/100)
export function ramp(song,start,length,from,to){
 for(let i=0;i<length;i++){
  song.bars[start+i].sweep=Array.from({length:5},(_,k)=>Math.round(from+(to-from)*(i+k/4)/length))
 }
}
export function shape(song,start,length,type){
 if(type==='clear'){
  for(let i=start;i<start+length;i++)delete song.bars[i].sweep
  return
 }
 song.filterFX.on=true
 if(type==='wah'){
  for(let i=start;i<start+length;i++)song.bars[i].sweep=[-74,-12,-64,0,-74]
 }else{
  const [a,b]={open:[-92,0],close:[0,-92],thin:[0,78],bass:[78,0]}[type]
  ramp(song,start,length,a,b)
 }
}
export function drawPoint(song,start,length,beat,value){
 const i=Math.floor(beat/4),k=beat%4
 function write(j,p){
  const b=song.bars[start+j]
  b.sweep??=[0,0,0,0,0]
  b.sweep[p]=value
 }
 if(i<length)write(i,k)
 if(i>0&&k===0)write(i-1,4)
 song.filterFX.on=true
}

// Stereo topology-preserving state-variable filter, shared by playback and bounce.
// Smooth jumps and edits on the control clock, including the zero/bypass transition.
export class Sweep{
 constructor(sr){
  this.sr=sr
  this.rate=1-Math.exp(-16/(.0045*sr))
  this.clear()
 }
 clear(){
  this.lpL=this.lpR=this.bpL=this.bpR=this.value=this.wet=0
 }
 tune(target,res,immediate=false){
  if(!target&&!this.value)return
  this.value+=(target-this.value)*(immediate?1:this.rate)
  if(!target&&Math.abs(this.value)<.01){this.clear();return}
  const v=this.value
  this.high=v>0
  this.wet=Math.min(1,Math.abs(v)/16)
  const w=Math.tan(Math.PI*Math.min(.41,cutoff(v)/this.sr))
  this.k=1.414-.0106*res
  this.a=1/(1+w*(w+this.k))
  this.b=w*this.a
  this.c=w*this.b
 }
 process(left,right){
  let x=left-this.lpL,v=this.a*this.bpL+this.b*x,y=this.lpL+this.b*this.bpL+this.c*x
  this.lpL=2*y-this.lpL;this.bpL=2*v-this.bpL
  this.left=left+this.wet*((this.high?left-this.k*v-y:y)-left)
  x=right-this.lpR;v=this.a*this.bpR+this.b*x;y=this.lpR+this.b*this.bpR+this.c*x
  this.lpR=2*y-this.lpR;this.bpR=2*v-this.bpR
  this.right=right+this.wet*((this.high?right-this.k*v-y:y)-right)
 }
}
