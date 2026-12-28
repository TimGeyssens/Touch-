// A voice can ring past the step clock. Hats cut each other off at the actual hit.
export class Rhythm{
 constructor(sr,kit){
  this.kit=kit;this.sr=sr
  this.voices=kit.map(()=>({n:1e8,delay:-1,flam:-1,gain:0,lp:0}))
 }
 configure(t){
  this.t=t
  this.punch=(t.punch||0)*.01
  const solo=t.solo.some(Boolean)
  this.voices.forEach((v,i)=>{
   v.level=t.mute[i]||solo&&!t.solo[i]?0:t.volume[i]/75
   v.rate=2**((t.tune[i]-50)/60)
   v.decay=Math.exp((t.decay[i]-50)*.017*2.56*v.rate/this.kit[i].length)
  })
 }
 trigger(i,hit,accent,delay){
  const v=this.voices[i],t=this.t
  v.delay=delay
  v.next=(hit===2?.5+t.accent*.01:hit===3?.48:.66)*(accent?1+.01*t.accent:1)
  v.flam=hit===3?delay+Math.round(this.sr*(.009+t.flam*.00043)):-1
 }
 sample(){
  this.kick=0
  let sum=0
  for(let i=0;i<11;i++){
   const v=this.voices[i],data=this.kit[i]
   if(v.delay===0||v.flam===0){
    if(i===3||i===4)this.voices[7-i].n=1e8
    v.n=v.lp=0;v.gain=v.flam===0?v.next*1.9:v.next
   }
   if(v.delay>=0)v.delay--
   if(v.flam>=0)v.flam--
   if(v.n>=data.length||i===3&&this.voices[4].delay===0)continue
   const j=v.n|0,f=v.n-j
   let x=data[j]*(1-f)+(data[j+1]||0)*f
   if(i===0&&v.n<this.sr*.042)x*=1+(this.t.attack-50)*.018*(1-v.n/(this.sr*.042))
   if(i===0&&this.punch){
    // Parallel saturation follows the original kick pitch and envelope.
    // Bring out the first 160 ms, then taper the sub before the next downbeat.
    const ms=v.n*1000/this.sr
    const body=Math.min(1,.38+ms/27,Math.max(0,(266-ms)/109))
    const tail=Math.max(0,Math.min(1,(ms-225)/164))
    x+=this.punch*(body*(.17*x+.32*Math.tanh(x*2.7))-.90*tail*x)
   }
   if(i===1){
    v.lp+=.125*(x-v.lp)
    x+=v.lp*(this.t.tone-50)*.018+(x-v.lp)*(this.t.snappy-50)*.018
   }
   if(i===0)this.kick=x*v.gain*v.level
   sum+=x*v.gain*v.level
   v.n+=v.rate;v.gain*=v.decay
  }
  return sum
 }
}
