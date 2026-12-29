import {newDesk} from './1604/console.js'
import {compressor} from './3630/compressor.js'
export const voiceLibrary=[{id:'tonight',name:'Lady · Synth',bars:8},{id:'radio',name:'Feel the Groove',bars:4},{id:'ladyline',name:'Modjo · Lady',bars:2,phrase:true},{id:'ladyhook',name:'Modjo · Echo’s',bars:4},{id:'feelvox',name:'I Feel For You · Hook',bars:8},{id:'prontovox',name:'Jocelyn Brown · Pronto',bars:8},{id:'zottegemblues',name:'Miele · Zottegem blues',bars:8,phrase:true},
 {id:'hotforyou',name:'Karen Young · Hot For You',bars:8}]
export function upgrade(s){
 const old=s.bars.length
 while(s.bars.length<112)s.bars.push(structuredClone(s.bars[s.bars.length%old]))
 s.clips[4]??=Array(old).fill(0)
 for(const lane of s.clips)while(lane.length<112)lane.push(lane[lane.length%old])
 if(s.level){s.level[4]??=90;s.mute[4]??=false;s.solo[4]??=false}
 s.vocal??={...voiceLibrary[1],mode:'lead',on:true,blend:89,release:29,air:49,spread:35}
 s.tr??={volume:Array(11).fill(75),tune:Array(11).fill(50),decay:Array(11).fill(50),mute:Array(11).fill(false),solo:Array(11).fill(false),accent:50,shuffle:0,flam:36,attack:50,tone:50,snappy:50}
 s.comp??=compressor()
 s.desk??=newDesk()
 s.tr.punch??=0
 s.filterFX??={on:false,target:'music',res:34}
 s.bars.forEach((b,i)=>{
  b.vocal??={part:i%s.vocal.bars,notes:[57,57,60,60,64,64,62,60]}
  while(b.drums.length<12)b.drums.push(Array(16).fill(0))
 })
 return s
}
export function sectionsFor(s){
 const length=s.span*16
 if(s.markers?.length&&s.markers.reduce((sum,m)=>sum+m.bars,0)===length)return s.markers
 const edge=i=>Math.round(i*length/4)
 return ['Intro','Groove','Break','Finale'].map((name,i)=>({name,start:edge(i),bars:edge(i+1)-edge(i)}))
}
export class Vocoder {
 constructor(sr){
  this.sr=sr;this.attack=1-Math.exp(-1/(.0022*sr))
  this.z=new Float64Array(80);this.bp=new Float64Array(48)
  for(let i=0;i<16;i++){
   const w=Math.PI*2*Math.min(sr*.4,119*64**(i/15))/sr,alpha=Math.sin(w)/(2*3.48)
   this.bp.set([alpha/(1+alpha),2*Math.cos(w)/(1+alpha),(alpha-1)/(1+alpha)],3*i)
  }
  this.clear()
 }
 clear(){this.z.fill(0);this.last=this.prev=this.a=this.b=this.c=0;this.seed=303}
 pitch(v,bar,step,chord){
  const pitch=bar.vocal.notes[step>>1],hz=n=>440/this.sr*2**((n-69)/12),triad=v.mode==='chord'
  this.f1=hz(triad?chord[0]:pitch);this.f2=hz(triad?(chord[1]??chord[0]):pitch)*(1-v.spread*.00018)
  this.f3=hz(triad?(chord[2]??chord[0]):v.mode==='octave'?pitch-12:pitch)*(1+v.spread*.00016)
  this.air=v.air*.01;this.mix=v.on?v.blend*.01:0
  this.rel=1-Math.exp(-1/((.006+.091*v.release*.01)*this.sr))
 }
 run(x){
  const z=this.z,p=this.bp
  this.a=(this.a+this.f1)%1;this.b=(this.b+this.f2)%1;this.c=(this.c+this.f3)%1
  this.seed=(Math.imul(this.seed,1664525)+1013904223)|0
  const carrier=this.a*1.04+this.b*.5+this.c*.46-1+this.seed/2147483648*(.065+.235*this.air)
  const mod=(x-.948*this.prev)*8;this.prev=x
  let wet=0
  for(let i=0;i<16;i++){
   const b=p[i*3],d=p[i*3+1],e=p[i*3+2],j=5*i,m=b*mod+z[j],y=b*carrier+z[j+2]
   z[j]=z[j+1]+d*m;z[j+1]=e*m-b*mod
   z[j+2]=z[j+3]+d*y;z[j+3]=e*y-b*carrier
   const env=Math.abs(m)
   z[j+4]+=(env-z[j+4])*(env>z[j+4]?this.attack:this.rel)
   wet+=y*z[j+4]*(.81+i*.15)
  }
  const hiss=x-this.last;this.last+=.43*hiss
  const a=wet*4.05+hiss*this.air*.32,clean=a/(1+.53*Math.abs(a))
  return x+(clean-x)*this.mix
 }
}
