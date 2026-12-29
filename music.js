import {Console1604} from './1604/console.js'
import {Compressor3630} from './3630/compressor.js'
import {Playback,groups} from './automation.js'
import {SPVoice,active as spActive} from './1200/voice.js'
import {amount} from './sweep.js'
import {FilterRack} from './4pole/filter.js'
import {Vocalist} from './vocalist/engine.js'
import {upgrade,sectionsFor} from './addons.js'
import {BassVoice,defaults} from './303/voice.js'
import {Juno106,manual} from './106/synth.js'
import {Rhythm} from './909/sound.js'
export const voices=['Kick','Snare','Clap','Closed hat','Open hat','Rim','Low tom','Mid tom','High tom','Crash','Ride']
export const roots=[33,38,31,40]
export const chords={'B♭m7':[53,56,61,65],'B♭m9':[56,60,61,65],'G♭maj7':[53,58,61,66],'G♭maj9':[53,58,61,68],'E♭m7':[54,58,61,63],'E♭m9':[54,58,61,65],'Fm7':[53,56,60,63],'F7':[53,57,60,63],'F7sus4':[53,58,60,63],'Am9':[55,60,64,71],'D9':[54,60,64,69],'Gmaj7':[54,59,62,67],'Em7':[55,59,62,67],'Fmaj7':[53,57,60,64],'Bm7':[54,57,59,62],'Cmaj7':[55,59,60,64],'Dm9':[53,60,64,69],'E7':[56,59,62,64],'B♭maj7':[53,57,58,62],'G7':[53,55,59,62],'A7':[55,57,61,64],'A9':[55,59,61,64],'F9':[53,57,63,67],'G9':[53,59,62,69],'E♭6':[51,58,60,63,67],'Fm9':[53,56,60,63,67]}
export const notesAt=(j,k)=>j.notes?.[k]||chords[j.chord]
export const tones=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B']
export const note=m=>tones[(m+120)%12]+(Math.floor(m/12)-1)
// Only records with a source recording belong in the sampler menus.
export const library=[
 {id:'tenente',name:'Pino D’Angiò · Perdoni tenente',bars:4},
 {id:'chic',name:'Chic · Soup for One',bars:8},
 {id:'discoshy',name:'Gianni Riso · Disco Shy',bars:8},
 {id:'elysees',name:'Bob Sinclar · I Feel For You (edit)',bars:8},
 {id:'getitright',name:'Aretha Franklin · Get It Right',bars:8}
]
// Older browser saves reference these WAVs by ID, without embedded audio.
const archived=new Set(['riviera','belleville','brass','lune','mirage','satellite','soleil'])
export const canLoadSample=id=>library.some(x=>x.id===id)||archived.has(id)
export const order=()=>Array.from({length:8},(_,i)=>i)
export const initSample=()=>({...library[0],reverse:false,order:order(),pitch:0})
const bits=str=>[...str].map(Number)
export function initial(empty=false){
 const project={
 name:'Nieuwe track',bpm:124,span:2,master:66,
 level:[86,84,63,59],mute:[false,false,false,false],solo:[false,false,false,false],
 clips:['1111111100111111','0111111110011111','0011111111101111','0001111100011111'].map(bits),
 fxOn:true,auto:!empty,fx:{filter:82,res:18,pump:68,drive:26,delay:18,verb:23},
 sample:initSample(),
 drums:['2000200020002000','0000100000001000','0000200000002000','1012101210111011','0020002000200020','0001000000010010'].map(bits),
 juno:{pattern:bits('2001002000020010'),chords:['Am9','D9','Gmaj7','Em7'],cutoff:53,release:33,chorus:67,sub:33},
 acid:{pitch:[0,null,12,0,null,7,0,null,0,null,12,10,null,7,0,12],accent:bits('1010001000100010'),slide:bits('0010010000100100'),cutoff:29,res:69,env:61,decay:38}
 }
 if(empty){
  Object.assign(project.juno,manual)
  project.acid.model='303'
  project.clips.forEach((c,i)=>c.fill(i===0?0:1))
  project.drums.forEach(a=>a.fill(0))
  project.juno.pattern.fill(0)
  project.acid.pitch.fill(null)
  project.acid.slide.fill(0)
  project.acid.accent.fill(0)
 }
 return expandProject(project)
}

// Older saves contain sixteen on/off blocks and a shared four-bar progression.
// Keep hidden bars when shortening a song so increasing the length is reversible.
export function expandProject(project){
 if(project.bars)return upgrade(project)
 const {juno,acid,drums,span}=project
 const length=16*span
 project.clips=project.clips.map(row=>Array.from({length:64},(_,i)=>row[Math.floor((i%length)/span)]))
 project.bars=Array.from({length:64},(_,i)=>({
  drums:drums.map(row=>row.slice()),
  drumEdit:false,
  juno:{chord:juno.chords[i%4],pattern:juno.pattern.slice()},
  acid:{root:roots[i%4],pitch:acid.pitch.slice(),accent:acid.accent.slice(),slide:acid.slide.slice()},
  slices:null
 }))
 delete project.drums
 delete juno.chords
 delete juno.pattern
 delete acid.pitch
 delete acid.accent
 delete acid.slide
 return upgrade(project)
}
export function sliceAt(s,bar,page){
 const local=s.bars[bar].slices
 return local?local[page%(8/s.sample.bars)]:s.sample.order[(page+(s.sample.offset||0))%8]
}
export function barPattern(s,track,bar){
 const data=s.bars[bar]
 if(track===0){
  const n=8/s.sample.bars
  return Array.from({length:n},(_,i)=>sliceAt(s,bar,bar*n+i))
 }
 if(track===1){
  return data.drums.map((row,r)=>row.map((_,k)=>drumHit(s,r,k,bar)))
 }
 return structuredClone(track===2?data.juno:track===4?data.vocal:data.acid)
}
export function writeBar(s,track,bar,pattern){
 const data=s.bars[bar]
 const copy=structuredClone(pattern)
 if(track===0)data.slices=copy
 if(track===1){data.drums=copy;data.drumEdit=true}
 if(track===2){
  data.juno=copy
  if(copy.notes&&Object.keys(copy.notes).length&&s.juno.model!=='106')s.juno={...manual,...s.juno}
 }
 if(track===3)data.acid=copy
 if(track===4)data.vocal=copy
}
export function songSteps(s){return 256*s.span}
export function drumHit(s,row,k,bar){
 const data=s.bars[bar],v=data.drums[row][k]
 if(!s.auto||data.drumEdit)return v
 const width=4*s.span,section=Math.floor(bar/width),start=Math.round(width*section)
 const n=Math.round((section+1)*width)-start,i=bar-start
 if(section===0 && (i<n*.5&&[1,2,4,5].includes(row)||i<n*.75&&row===5))return 0
 if(section===2 && i===n-1 && row===1 && k>=8 && data.drums[row].some(Boolean)) return k>=14?2:1
 if(i===n-1 && k>=14 && section!==2 && row===1 && data.drums[row].some(Boolean)) return 1
 return v
}
const tau=2*Math.PI,hz=n=>440*2**((n-69)/12)
const clip=x=>x/(1+Math.abs(x))
const bound=x=>Math.min(.991,Math.max(-.991,x))
function soft(x){return x/(1+Math.abs(x)*.63)}
function saw(x,dp){
 let v=2*x-1
 if(x<dp){const u=x/dp;v+=(1-u)*(1-u)}
 else if(x>1-dp){const u=(1-x)/dp;v-=(1-u)*(1-u)}
 return v
}
// Eleven deterministic one-shots. The open and closed hats share a choke group.
export function makeKit(rate){
 let seed=909
 const kick=[.61,.39,.33,.15,.55,.13,.8,.76,.72,1.9,1.33]
 return kick.map((length,drum)=>{
  const data=new Float32Array(Math.ceil(rate*length))
  let p=0,lo=0,mid=0,edge=0
  for(let i=0;i<data.length;i++){
   let t=i/rate
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   const n=(seed/2147483648-1)
   lo+=.18*(n-lo);mid+=.49*(n-mid);edge+=.69*(n-edge)
   const bp=mid-lo,hi=n-edge
   let x=0
   if(drum===0){
    p+=tau*(48+135*Math.exp(-t*54)+1640*Math.exp(-t*610))/rate
    x=.92*Math.tanh(1.86*Math.sin(p)*Math.exp(-t*7.5)+n*.37*Math.exp(-t*280))*Math.min(1,t*2600)
   }else if(drum===1){
    const body=Math.sin(tau*(173*t+.73*(1-Math.exp(-t*110))))+.42*Math.sin(tau*325*t)
    x=.32*body*Math.exp(-t*22)+(bp*1.52+hi*.84)*Math.exp(-t*15)
   }else if(drum===2){
    let u=t<.033?t%.011:t-.033
    x=(bp*1.33+hi*.52)*Math.exp(-u*(t<.033?227:18))*(.82+t*2)
   }else if(drum===3||drum===4){
    const metal=Math.sign(Math.sin(tau*4221*t))*Math.sign(Math.sin(tau*8394*t))+Math.sign(Math.sin(tau*5139*t))*Math.sign(Math.sin(tau*7261*t))
    x=(hi*1.42+.049*metal+.13*bp)*Math.exp(-t*(drum===3?55:9.5))*(drum===3?.64:.52)
   }else if(drum===5)x=(Math.sin(tau*481*t)+.64*Math.sin(tau*1622*t)+1.4*bp)*Math.exp(-t*52)*.36
   else if(drum<=8){
    const freq=[99,146,211][drum-6]
    p+=tau*freq*(1+.58*Math.exp(-t*37)+1.4*Math.exp(-t*305))/rate
    x=.78*(Math.sin(p)+.21*Math.sin(p*1.96)+.36*bp*Math.exp(-t*30))*Math.exp(-t*8)
   }else{
    const ride=drum===10,inharm=Math.sin(tau*3243*t)+Math.sin(tau*5188*t)+Math.sin(tau*6411*t)+Math.sin(tau*9913*t)
    x=((hi*(ride?.64:1.04)+bp*.21+inharm*(ride?.05:.018))*(.88+.12*Math.sin(t*37))+(ride?.22:.1)*Math.sin(tau*(ride?1720:1184)*t)*Math.exp(-t*12))*Math.exp(-t*(ride?4.6:3))
   }
   data[i]=x*Math.min(1,(data.length-1-i)/120)
  }
  return data
 })
}
class Ladder{
 constructor(){this.a=this.b=this.c=this.d=this.g=this.k=0}
 tune(f,k,sr){let w=Math.tan(Math.PI*Math.min(f/sr,.398));this.g=w/(1+w);this.k=k}
 run(x){
  const g=this.g,k=this.k,h=(1-g)*(this.d+g*(this.c+g*(this.b+g*this.a)))
  const input=soft((x-k*h)/(1+k*g*g*g*g))
  const a=this.a+g*(input-this.a);this.a=2*a-this.a
  const b=this.b+g*(a-this.b);this.b=2*b-this.b
  const c=this.c+g*(b-this.c);this.c=2*c-this.c
  const d=this.d+g*(c-this.d);this.d=2*d-this.d
  return (d*.87+c*.13)*(1+k*.59)
 }
}
class Room{
 constructor(rate,ms,fb){
  this.ring=new Float32Array(Math.round(rate*.001*ms));this.ptr=0;this.fb=fb;this.last=0
 }
 get(input){
  const s=this.ring[this.ptr]
  this.last+=.52*(s-this.last)
  this.ring[this.ptr]=input+this.fb*this.last
  if(++this.ptr===this.ring.length)this.ptr=0
  return s
 }
}
// The dry music bus and both post-fader sends have the same group inserts.
// Independent filter histories keep a closed send from leaking into the tail.
class MusicBus {
 constructor(sr,send){
  this.send=send
  this.rack=new FilterRack(sr)
  this.clear()
 }
 clear(){
  this.lpL=this.lpR=this.bpL=this.bpR=0
  this.rack.clear()
 }
 aux(engine,vol){
  const [disco,drums,keys,bass,voice]=engine.desk.tracks,k=this.send
  let l=disco.left*disco[k]+keys.left*keys[k]+bass.left*bass[k]
  let r=disco.right*disco[k]+keys.right*keys[k]+bass.right*bass[k]
  if(engine.route==='music'&&this.rack.wet){
   this.rack.process(l,r);l=this.rack.left;r=this.rack.right
  }
  this.filter(engine,vol,l,r,voice.left*voice[k],voice.right*voice[k])
  this.left+=drums.left*drums[k];this.right+=drums.right*drums[k]
 }
 filter(engine,vol,l,r,vl,vr){
  const a=engine.mA,b=engine.mB,c=engine.mC
  let x=l-this.lpL,v=a*this.bpL+b*x,y=this.lpL+b*this.bpL+c*x
  this.lpL=2*y-this.lpL;this.bpL=2*v-this.bpL
  this.left=y*vol+vl
  x=r-this.lpR;v=a*this.bpR+b*x;y=this.lpR+b*this.bpR+c*x
  this.lpR=2*y-this.lpR;this.bpR=2*v-this.bpR
  this.right=y*vol+vr
 }
}
export class Studio {
 constructor(sr,kit){
  this.sr=sr;this.kit=kit||makeKit(sr);this.pos=0;this.run=false;this.region=-1;this.preview=null;this.serial=0
  this.compressor=new Compressor3630(sr)
  this.disco=new SPVoice(sr)
  this.desk=new Console1604(sr)
  this.music=new MusicBus(sr)
  this.echoSend=new MusicBus(sr,'delay')
  this.roomSend=new MusicBus(sr,'verb')
  this.sweep=this.music.rack
  this.racks=[this.sweep]
  this.vocoder=new Vocalist(sr)
  this.gain=new Float64Array(5);this.target=new Float64Array(5)
  this.vp=new Float64Array(4);this.vf=new Float64Array(4);this.vs=new Float64Array(4)
  this.ch=new Float32Array(Math.ceil(sr*.05));this.echoL=new Float32Array(sr);this.echoR=new Float32Array(sr)
  this.room=[new Room(sr,33.7,.76),new Room(sr,41.1,.72),new Room(sr,48.3,.74),new Room(sr,54.7,.71)]
  this.clear()
 }
 clear(){
  this.compressor.clear()
  this.desk.clear();this.music.clear();this.echoSend.clear();this.roomSend.clear()
  this.tick=-1;this.vocoder.clear();this.disco.reset()
  this.rhythm=new Rhythm(this.sr,this.kit);this.classic=null;this.poly=null
  if(this.s)this.configure(this.s)
  this.gain.fill(0);this.duck=this.jAmp=this.jGate=this.jLP=this.jLP2=this.aAmp=this.aGate=this.aEnv=this.af=this.at=this.ap=this.frame=0
  this.ladder=new Ladder();this.ch.fill(0);this.echoL.fill(0);this.echoR.fill(0)
  for(const r of this.room){r.ring.fill(0);r.last=0}
  this.meterL=this.meterR=0;this.vp.fill(0);this.vs.fill(0);this.vf.fill(0)
  this.discoL=this.discoR=this.discoL2=this.discoR2=0;this.discoRate=1
  this.cut=0;this.ePos=this.cPos=0;this.prevSlide=false
 }
 // Shared by the AudioWorklet and fallback. Preview is transport-only.
 command(m){
  if(m.keys)this.keyboard(m.keys)
  if('preview' in m)this.preview=m.preview
  for(const key of ['run','repeat','region','serial'])if(key in m)this[key]=m[key]
  if(m.state)this.set(m.state)
  if(m.curves&&this.motion){
   for(const [n,curves] of m.curves)this.s.bars[n].curves=curves
   this.motion.index=-1
  }
  if(m.audio)this.audio=m.audio
  if(m.voice)this.vox=m.voice
  if(m.seek!==undefined)this.seek(m.seek)
  if(m.vocalKeys)this.vocoder.play(m.vocalKeys)
  if(m.pole)for(const rack of this.racks)rack.pole.event(m.pole)
 }
 // Monitor input is deliberately outside the transport. Playing a note can
 // never restart the song, move a bar or add a stray note to the export.
 keyboard(m){
  if(m.stop){this.keys?.releaseAll();this.monitorEnd=0;return}
  if(!this.keys&&!m.on)return
  if(!this.keys)this.keys=new Juno106(this.sr,m.patch)
  else if(m.patch)this.keys.configure(m.patch)
  if(m.gain!=null)this.keyGain=m.gain
  if(m.on){this.keys.play(m.on,m.duration?Math.round(m.duration*this.sr):Infinity);this.monitorEnd=null}
  if(m.off!=null)this.keys.off(m.off,true)
  if(m.bend!=null)this.keys.bender=m.bend
  if(m.boost!=null)this.keys.boost=m.boost
  if(m.panic)this.keys.releaseAll()
 }
 monitorKeys(L,R){
  const k=this.keys
  if(!k)return
  if(this.monitorEnd===null&&!k.voices.some(v=>v.envStage))this.monitorEnd=Math.ceil(.018*this.sr)
  for(let i=0;i<L.length;i++){
   k.next()
   if(this.monitorEnd!==null){
    if(this.monitorEnd<=-this.sr*.008){this.keys=null;return}
    this.monitorEnd--
   }
   const gain=(this.keyGain??.59)*(this.monitorEnd<0?Math.max(0,1+this.monitorEnd/(this.sr*.008)):1)
   L[i]=bound(L[i]+soft(k.left*gain))
   R[i]=bound(R[i]+soft(k.right*gain))
  }
 }
 configure(s){
  this.rhythm.configure(s.tr)
  if(s.juno.model!=='106')this.poly=null
  else if(this.poly)this.poly.configure(s.juno)
  else this.poly=new Juno106(this.sr,s.juno)
  const a=s.acid,params={sound:{...defaults,...a,resonance:a.res,bpm:s.bpm,volume:100},pattern:[]}
  if(a.model!=='303')this.classic=null
  else if(this.classic)this.classic.setState(params)
  else this.classic=new BassVoice(this.sr,params)
 }
 set(project){
  this.motion=new Playback(project)
  const s=this.motion.state
  this.compressor.configure(s.comp,s.fxOn)
  this.desk.configure(s.desk)
  this.configure(s)
  this.sections=sectionsFor(s)
  this.setLevels(s)
  if(this.route!==s.filterFX?.target){
   this.sweep.clear();this.echoSend.rack.clear();this.roomSend.rack.clear()
  }
  this.route=s.filterFX?.target
  this.racks=this.route==='music'?[this.sweep,this.echoSend.rack,this.roomSend.rack]:[this.sweep]
  for(const rack of this.racks)rack.pole.configure(s.filterFX?.four,s.bpm)
  this.s=s
  this.updateParams(groups.fx|groups.acid|groups.juno)
  this.pitch=2**(s.sample.pitch/12)
  this.echoSpan=Math.min(this.sr-1,Math.floor(this.sr*45/s.bpm))
  this.slideSpeed=1-Math.exp(-1/(this.sr*.036))
  if(this.tick>=0)this.targets()
 }
 setLevels(s){
  const solo=s.solo.some(Boolean)
  for(let i=0;i<5;i++)this.target[i]=(s.mute[i]||solo&&!s.solo[i])?0:(s.level[i]/100)**1.35
 }
 updateParams(mask){
  const s=this.s,sr=this.sr
  if(mask&groups.fx){
   this.pumpRel=Math.exp(-1/((.036+s.fx.pump*.00099)*sr))
   this.dr=1+s.fx.drive*.021
  }
  if(mask&groups.acid){
   const a=s.acid
   this.aRel=Math.exp(-1/((.027+a.decay*.0022)*sr))
   if(this.classic){
    const t=this.classic.target
    t.tune=(a.tuning??50)/50-1;t.q=a.res*.01;t.mod=a.env*.01
    t.decay=a.decay*.01;t.accent=(a.accent??72)*.01;t.drive=a.drive??0
   }
  }
  if(mask&groups.juno){
   this.jRel=Math.exp(-1/((.047+s.juno.release*.0046)*sr))
   this.jFC=1-Math.exp(-tau*245*42**(s.juno.cutoff/100)/sr)
   if(this.poly)this.poly.configure(s.juno)
  }
  if(mask&groups.tr)this.rhythm.configure(s.tr)
  if(mask&groups.comp)this.compressor.configure(s.comp,s.fxOn)
  if(mask&groups.sp&&s.sample.sp)this.disco.drive=s.sample.sp.drive*.016
  if(mask&groups.pole)for(const rack of this.racks)rack.pole.configure(s.filterFX.four,s.bpm)
  if(mask&groups.desk)this.desk.configure(s.desk)
  if(mask&groups.mixer)this.setLevels(s)
 }
 automate(step){
  const m=this.motion
  m.select(Math.floor(step/16))
  if(!m.active.length&&!m.dirty)return
  const mask=m.update(this.pos)
  this.updateParams(mask)
  if(step===this.tick){
   if(mask&groups.mixer)this.levels()
   if(mask&groups.vocal)this.vocalControl(this.s.bars[this.cell],step%16)
  }
 }
 vocalControl(b,k){
  this.vocoder.pitch(this.s.vocal,b,k,notesAt(b.juno,k))
 }
 targets(){
  const cell=Math.floor(this.pos/16)%this.s.bars.length
  this.cell=cell
  const b=this.s.bars[cell]
  if(spActive(this.s.sample))this.disco.prepare(this.s,cell,Math.floor(this.pos)%16,this.preview?.full)
  this.discoCurve=this.s.auto&&!this.preview?.full?b.sampleFilter:null
  // The cut-off knob is the centre of a bar's sweep. Keep its automation
  // in the pattern so copy, solo, seeking and offline renders agree.
  this.acidMove=this.s.auto?b.acid.motion:null
  // Don't fade out and back in halfway through a continuous sung word.
  // Keep the 2 ms ramps at cuts, rests and the two edges of a preview.
  const v=this.s.vocal,preview=this.preview,area=this.sections[this.region]
  const first=preview?.bar??area?.start??0
  const stop=first+(preview?preview.bars||preview.vocalLoop||1:area?.bars??this.s.span*16)
  const part=this.voPart=preview?.phrase?cell-first+(preview.takeOffset||0):b.vocal.part
  const cut=this.voCut=preview?.phrase?null:b.vocal.cut
  const joins=(k,p)=>{
   if(preview?.phrase)return true
   if((!preview||preview.mix)&&!this.s.clips[4][k])return false
   const other=this.s.bars[k]?.vocal
   if(other?.part!==p)return false
   if(!cut&&!other.cut)return true
   const [left,right]=k<cell?[other.cut,cut]:[cut,other.cut]
   return left?.kind==='born'&&right?.kind==='tail'
  }
  this.fadeVIn=!(cell>first&&part>0&&joins(cell-1,part-1))
  this.fadeVOut=!(cell+1<stop&&part+1<v.bars&&joins(cell+1,part+1))
  this.vocalControl(b,Math.floor(this.pos)%16)
  this.levels()
 }
 levels(){
  const cell=this.cell
  // Cueing bypasses the arrangement switches, mute and solo, but respects levels.
  if(this.preview&&!this.preview.mix){
   const lane=this.preview.lane
   const level=(this.s.level[lane]/100)**1.35
   this.t0=lane===0?level:0
   this.t1=lane===1?level:this.preview.beat?.74:0
   this.t2=lane===2?level:0
   this.t3=lane===3?level:0
   this.t4=lane===4?level:0
   return
  }
  this.t0=this.target[0]*this.s.clips[0][cell]
  this.t1=this.target[1]*this.s.clips[1][cell]
  this.t2=this.target[2]*this.s.clips[2][cell]
  this.t3=this.target[3]*this.s.clips[3][cell]
  this.t4=this.target[4]*this.s.clips[4][cell]
 }
 seek(p){this.pos=p;this.clear()}
 trigger(step){
  const s=this.s,k=step%16,bar=Math.floor(step/16),{juno:j,acid:a}=s.bars[bar]
  this.tick=step;this.targets()
  if(s.filterFX?.on&&s.filterFX.four?.on&&!this.preview?.full&&s.bars[bar].poleSteps?.[k])for(const rack of this.racks)rack.pole.step()
  const guide=this.preview?.beat,delay=k%2?Math.round(this.sr*15/s.bpm*s.tr.shuffle/300):0
  for(let i=0;i<11;i++){
   const h=guide?i===0&&k%4===0||i===2&&k%8===4||i===4&&k%4===2?2:0:drumHit(s,i,k,bar)
   if(!h)continue
   if(i===0&&this.t1>0&&this.rhythm.voices[0].level)this.duck=1
   this.rhythm.trigger(i,h,!guide&&s.bars[bar].drums[11][k],delay)
  }
  if(j.pattern[k]){
   const chord=notesAt(j,k),accent=j.pattern[k]===2
   const length=this.sr*15/s.bpm*(j.length||(accent?1.88:.77))
   if(this.poly)this.poly.play(chord,Math.round(length),accent?1:.76)
   else{
    for(let i=0;i<4;i++)this.vf[i]=hz(chord[i])/this.sr
    this.jGate=length;this.jPeak=accent?1:.76
   }
  }
  if(this.classic)this.classic.trigger(a.pitch[k]==null?null:{on:true,pitch:a.root+a.pitch[k],accent:!!a.accent[k],slide:!!a.slide[k]})
  if(a.pitch[k]!=null){
   const glide=this.prevSlide&&this.af>0
   this.at=hz(a.root+a.pitch[k])/this.sr
   if(!glide)this.af=this.at
   if(!glide||a.accent[k])this.aEnv=a.accent[k]?1.45:1
   this.aGate=this.sr*15/s.bpm*(a.slide[k]?1.07:(s.acid.gate??.65));this.aPeak=a.accent[k]?1:.72
   this.prevSlide=!!a.slide[k]
  }else this.prevSlide=false
 }
 render(L,R){
  L.fill(0);R.fill(0)
  const s=this.s
  if(!s||!this.run||!this.audio){this.monitorKeys(L,R);return}
  const {fx,juno:j,acid:a,sample:m}=s,src=this.audio,sz=src[0].length,sr=this.sr
  const delta=s.bpm/(sr*15),period=m.bars*16/8,sliceN=sz/8,part=s.span*64
  const sampler=spActive(m)?this.disco:null
  const loop=this.preview!==null||this.region>=0
  const full=this.preview?.full,area=this.sections[this.region]
  const span=full?m.bars*16:this.preview?(this.preview.bars||this.preview.vocalLoop||1)*16:area?area.bars*16:part
  const end=full?span:this.preview?this.preview.bar*16+span:area?(area.start+area.bars)*16:part*4
  const [sampleCh,drumCh,junoCh,acidCh,vocalCh]=this.desk.tracks
  const G=this.gain,kit=this.kit
  const sweep=this.sweep,route=this.route,filter=!full&&s.filterFX?.on?s.filterFX:null
  let maxL=0,maxR=0
  for(let z=0;z<L.length;z++){
   if(this.pos>=end){
    if(!loop&&!this.repeat){this.run=false;this.pos=0;this.clear();break}
    this.pos-=loop?span:end
   }
   const step=Math.floor(this.pos)
   if(step!==this.tick||!(this.frame&127))this.automate(step)
   if(step!==this.tick)this.trigger(step)
   if(!(this.frame&15)&&(filter||sweep.wet)){
    const value=filter?amount(s.bars[this.cell].sweep,this.pos/16-this.cell):0
    for(const rack of this.racks){
     rack.curve.tune(value,filter?.res??0,!this.frame)
     if(filter?.four?.on||rack.pole.wet)rack.pole.control(filter?.four?.on,this.pos,this.frame>0)
    }
   }
   G[0]+=(this.t0-G[0])*.009;G[1]+=(this.t1-G[1])*.009;G[2]+=(this.t2-G[2])*.009;G[3]+=(this.t3-G[3])*.009
   G[4]+=(this.t4-G[4])*.009
   let left,right
   if(sampler){
    sampler.read(src,this.pos-16*this.cell)
    left=sampler.left*G[0]*1.28;right=sampler.right*G[0]*1.28
   }else{
    const page=this.pos/period,pg=Math.floor(page),q=(page-pg)*this.pitch%1
    const pageIndex=full?m.order[pg%8]:sliceAt(s,this.cell,pg),f=(pageIndex+(m.reverse?1-q:q))*sliceN
    const ix=Math.floor(f),frac=f-ix,x0=ix%sz,x1=(ix+1)%sz
    const sg=G[0]*Math.min(1,Math.min(q,1-q)*period/(delta*sr*.0018))*1.28
    left=(src[0][x0]*(1-frac)+src[0][x1]*frac)*sg
    right=(src[1][x0]*(1-frac)+src[1][x1]*frac)*sg
   }
   // A two-pole filter for just the sample. The full loop preview stays dry.
   if(this.discoCurve){
    if((this.frame&15)===0){
     const [a,b]=this.discoCurve
     const value=a+(b-a)*(this.pos/16-this.cell)
     const coeff=value>=100?1:1-Math.exp(-tau*175*104**(value*.01)/sr)
     this.discoRate+=(coeff-this.discoRate)*(this.frame?.12:1)
    }
    const w=this.discoRate
    this.discoL+=w*(left-this.discoL);this.discoR+=w*(right-this.discoR)
    this.discoL2+=w*(this.discoL-this.discoL2);this.discoR2+=w*(this.discoR-this.discoR2)
    left=this.discoL2;right=this.discoR2
   }else{
    this.discoL=this.discoL2=left;this.discoR=this.discoR2=right;this.discoRate=1
   }
   if(sweep.wet&&route==='sample'){sweep.process(left,right);left=sweep.left;right=sweep.right}
   sampleCh.process(left,right,G[0]);left=sampleCh.left;right=sampleCh.right
   let drums=this.rhythm.sample()*G[1]*.83,drumsR=drums
   if(sweep.wet&&route==='drums'){sweep.process(drums,drums);drums=sweep.left;drumsR=sweep.right}
   drumCh.process(drums,drumsR,G[1]);drums=drumCh.left;drumsR=drumCh.right
   let vocals=0,vocalR=0
   if(G[4]>1e-14&&this.vox){
    const t=this.pos/16-this.cell,cut=this.voCut
    const u=cut?t-cut.at+cut.from:t
    const head=(this.voPart+u)*this.vox.length/s.vocal.bars
    const ix=head|0,f=head-ix,x=(this.vox[ix]||0)*(1-f)+(this.vox[ix+1]||0)*f
    let edge
    if(cut){
     const attack=this.fadeVIn?(t-cut.at)/.012:1
     const release=this.fadeVOut?(cut.until-t)/.035:1
     edge=cut.gain*Math.max(0,Math.min(1,attack,release))
    }else edge=Math.min(1,Math.min(this.fadeVIn?t:1,this.fadeVOut?1-t:1)*16/(delta*sr*.002))
    vocals=this.vocoder.run(x*edge)*G[4]*1.04
    vocalR=this.vocoder.right*G[4]*1.04
   }else if(!this.vocoder.idle)this.vocoder.resetGap()
   if(sweep.wet&&route==='vocal'){sweep.process(vocals,vocalR);vocals=sweep.left;vocalR=sweep.right}
   vocalCh.process(vocals,vocalR,G[4]);vocals=vocalCh.left;vocalR=vocalCh.right
   this.duck*=this.pumpRel
   if((this.frame&15)===0){
    if(this.classic){
     const move=this.acidMove
     const offset=move?move[0]+(move[1]-move[0])*(this.pos/16-this.cell):0
     this.classic.target.freq=Math.min(1,Math.max(0,(a.cutoff+offset)*.01))
     if(!this.frame)this.classic.params.freq=this.classic.target.freq
    }
    const ph=this.frame/sr
    this.pwm=.48+.11*Math.sin(tau*.57*ph)
    this.cDepth=Math.floor(sr*(.011+.0025*Math.sin(tau*.68*ph)))
    const freq=(76*21**(a.cutoff*.01))*(1+a.env*.139*this.aEnv)
    this.ladder.tune(freq,a.res*.0387,sr)
    const phase=this.pos/part,sec=Math.floor(phase),u=phase-sec
    const curve=s.bars[this.cell].filter
    const sweep=!s.auto||full?1:curve?curve[0]+(curve[1]-curve[0])*(this.pos/16-this.cell):sec===0?.12+.88*u:sec===2?.095+.905*u*u:1
    this.cut+=((Math.min(.378,185*96**(fx.filter*.01)*sweep/sr))-this.cut)*(this.cut? .058:1)
    const w=Math.tan(Math.PI*this.cut),k=1.415-fx.res*.012
    this.mA=1/(1+w*(w+k));this.mB=w*this.mA;this.mC=w*this.mB
   }
   this.frame++
   const keysOnly=route==='juno'&&sweep.wet,dryL=left,dryR=right
   left=right=0
   if(this.poly){
    this.poly.next()
    left+=G[2]*this.poly.left
    right+=G[2]*this.poly.right
   }else{
    if(this.jGate-->0)this.jAmp+=(this.jPeak-this.jAmp)*.006
    else this.jAmp*=this.jRel
    let chord=0
    if(this.jAmp>.00001){
     for(let i=0;i<4;i++){
      let p=this.vp[i],speed=this.vf[i],r=this.vs[i],off=p+this.pwm
      if(off>1)off--
      chord+=saw(p,speed)*1.23-.43*saw(off,speed)+j.sub*.006*(r<.5?-1:1)
      this.vp[i]=(p+speed)%1;this.vs[i]=(r+speed*.5)%1
     }
    }
    this.jLP+=this.jFC*(chord*.15*this.jAmp-this.jLP)
    this.jLP2+=this.jFC*(this.jLP-this.jLP2)
    const dry=this.jLP2,c=this.cPos,nc=this.ch.length,wet=j.chorus*.007
    this.ch[c]=dry
    left+=G[2]*(dry+this.ch[(c+nc-this.cDepth)%nc]*wet)
    right+=G[2]*(dry+this.ch[(c+nc*2-Math.floor(sr*.025)+this.cDepth)%nc]*wet)
    this.cPos=(c+1)%nc
   }
   if(keysOnly){sweep.process(left,right);left=sweep.left;right=sweep.right}
   junoCh.process(left,right,G[2])
   left=dryL+junoCh.left;right=dryR+junoCh.right
   if(this.aGate-->0)this.aAmp+=(this.aPeak-this.aAmp)*.013
   else this.aAmp*=.9986
   this.aEnv*=this.aRel
   this.af+=(this.at-this.af)*this.slideSpeed
   this.ap=(this.ap+this.af)%1
   if(this.classic&&this.aGate<=0)this.classic.held=false
   const bass=this.classic?G[3]*this.classic.next()*.79:G[3]*.71*soft(this.ladder.run(this.af?saw(this.ap,this.af):0)*1.47)*this.aAmp
   if(sweep.wet&&route==='acid'){sweep.process(bass,bass);acidCh.process(sweep.left,sweep.right,G[3])}
   else acidCh.process(bass,bass,G[3])
   left+=acidCh.left;right+=acidCh.right
   if(sweep.wet&&route==='music'){sweep.process(left,right);left=sweep.left;right=sweep.right}
   if(s.fxOn){
    const vol=1-this.duck*fx.pump*.0103
    this.music.filter(this,vol,left,right,vocals,vocalR)
    left=this.music.left;right=this.music.right
    const delay=this.echoSend,room=this.roomSend
    delay.aux(this,vol);room.aux(this,vol)
    const ep=this.ePos,ed=(ep+sr-this.echoSpan)%sr,deL=this.echoL[ed],deR=this.echoR[ed]
    this.echoL[ep]=delay.left+deR*.44;this.echoR[ep]=delay.right+deL*.44
    this.ePos=(ep+1)%sr
    const a=this.room[0].get(room.left),b=this.room[1].get(room.right),c=this.room[2].get(room.left),d=this.room[3].get(room.right)
    left+=deL*fx.delay*.007+(a+b-c+d)*fx.verb*.0019
    right+=deR*fx.delay*.007+(a-b+c+d)*fx.verb*.0019
    // External key taps the actual kick after shuffle, flam, mute, accent and gain.
    // The dry drums join after the insert, so the kick does not duck itself.
    const comp=this.compressor
    if(comp.key&&(comp.enabled||comp.wet)){
     comp.process(left,right,this.rhythm.kick*G[1]*.83)
     left=comp.left;right=comp.right
    }
    left+=drums;right+=drumsR
   }else{left+=drums+vocals;right+=drumsR+vocalR}
   if(sweep.wet&&route==='mix'){sweep.process(left,right);left=sweep.left;right=sweep.right}
   if(s.fxOn){
    const comp=this.compressor
    if(!comp.key&&(comp.enabled||comp.wet)){
     comp.process(left,right,0)
     left=comp.left;right=comp.right
    }
    left=soft(left*this.dr)/Math.sqrt(this.dr)
    right=soft(right*this.dr)/Math.sqrt(this.dr)
   }else{left=soft(left);right=soft(right)}
   const fade=Math.min(1,s.auto&&!this.preview&&s.fadeOut?(part*4-this.pos)/(16*s.fadeOut):1,this.frame/(sr*.004),(!this.repeat&&!loop)?(end-this.pos)/(delta*sr*.016):1)
   left=bound(left*s.master*.0146*fade);right=bound(right*s.master*.0146*fade)
   this.desk.main(left,right)
   L[z]=left;R[z]=right
   maxL=Math.max(maxL,Math.abs(left));maxR=Math.max(maxR,Math.abs(right))
   this.pos+=delta
  }
  this.monitorKeys(L,R)
  const dec=Math.exp(-L.length/(sr*.18))
  this.meterL=Math.max(maxL,this.meterL*dec);this.meterR=Math.max(maxR,this.meterR*dec)
 }
}
