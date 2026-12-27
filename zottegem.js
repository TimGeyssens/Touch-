import {initial,library} from './music.js'
import {voiceLibrary} from './addons.js'
import {ramp} from './sweep.js'
import {arrangeExtended} from './den-dust.js'

const shortHooks=[8,20]
export const hookBars=[16,52,80,96]
export const hooksFor=s=>s.refrains??shortHooks
export const title='Miele - Dust acid mix'
export const isDust=s=>s.arrangement==='den-dust'
export const hasTakes=v=>v.id==='zottegemblues'&&v.bars===8
export const takeBars=v=>hasTakes(v)?4:v.bars
export const takeOffset=(v,part)=>hasTakes(v)&&part>=4?4:0
// These pickups use only the two existing Miele takes. Times are fractions
// of a bar so the cuts stay in time when changing tempo or copying a clip.
function placeVocalCuts(s){
 const put=(i,part,cut)=>{
  Object.assign(s.bars[i].vocal,{part,cut})
  s.clips[4][i]=1
 }
 // Start on the second "oh" and release the third before the next word.
 // Alternate downbeats with answers on beat three.
 for(const [i,take,at,gain] of [
  [6,0,.125,.79], [23,4,.5,.87], [30,0,0,.88], [39,4,.5,.84],
  [46,0,.125,.74], [60,4,0,.92], [106,0,.5,.72]
 ]){
  put(i,take,{kind:'oh',from:.235,at,until:at+.35,gain})
 }
 // Let the last syllable of "geboren" ring out just past the source
 // bar line. Both clips share the same offset for a seamless join.
 for(const [i,take,gain] of [[12,4,.91],[42,0,.88],[90,4,.97]]){
  put(i,take,{kind:'born',from:.235,at:.125,until:1,gain})
  put(i+1,take+1,{kind:'tail',from:.11,at:0,until:1,gain})
 }
}
export function placeHook(s){
 const n=takeBars(s.vocal),hooks=hooksFor(s)
 let pass=0
 s.bars.forEach((b,i)=>{
  if(i===hooks[pass+1])pass++
  const step=i-hooks[pass],active=step>=0&&step<n
  const offset=hasTakes(s.vocal)?pass%2*n:0
  delete b.vocal.cut
  b.vocal.part=(active?step:i%n)+offset
  s.clips[4][i]=+active
 })
 if(s.refrains&&hasTakes(s.vocal))placeVocalCuts(s)
}

function dustSession(extended){
 const s=initial(true)
 s.name=extended?title:title+' · Kort'
 s.arrangement='den-dust'
 s.bpm=120
 if(extended)s.refrains=hookBars.slice()
 s.sample={...s.sample,...library.find(v=>v.id==='discoshy'),offset:4}
 s.vocal={...s.vocal,...voiceLibrary.find(v=>v.id==='zottegemblues'),on:false}
 s.clips.forEach(r=>r.fill(0))
 placeHook(s)
 return s
}

export function zottegem(){
 return arrangeExtended(dustSession(true))
}

// Sixteenth-note transcription of the original session. Step numbers match
// the buttons on the three instruments. Each bar owns its own editable arrays.
function hit(row,velocity,...steps){
 for(const step of steps)row[step-1]=velocity
}
function rhythm(b,n){
 const [kick,,clap,closed,open,,,,,crash]=b.drums
 b.drumEdit=true
 if(n<=16||n>=21){
  hit(kick,2,1,5,9,13)
  hit(open,1,3,7,11,15)
  if(n<=30){
   hit(open,2,...(n%2?[3,11]:[15]))
   hit(closed,1,n%2?14:2)
  }
  if(n>=5)hit(open,2,7)
 }else if(n===17){
  hit(kick,2,1)
  hit(open,1,3)
 }
 if(n>=5&&n<=28)hit(clap,2,5,13)
 if(n===20)hit(crash,1,13)
}
function keys(b,n){
 const j=b.juno
 j.chord=(n-1)%4<2?'E♭6':'Fm9'
 if(n>29)return
 if(n===1){hit(j.pattern,1,15);return}
 const soft=n===2||n===29
 hit(j.pattern,soft?1:2,2,7)
 hit(j.pattern,1,4)
 if(n===29)return
 hit(j.pattern,1,10)
 if(n%2)hit(j.pattern,2,15)
 else{
  // Passing voicings at the end of the second and fourth bars.
  hit(j.pattern,soft?1:2,14)
  hit(j.pattern,1,16)
  j.notes={13:[55,56,62,65,68],15:[53,55,60,67]}
 }
}
function bass(b,n){
 const a=b.acid
 a.root=39
 if(n>29)return
 // Transcribe the sustained notes as ties. Short notes re-trigger the gate.
 const phrase=(step,pitch,duration,accent=false)=>{
  for(let k=step-1;k<step-1+duration;k++){
   a.pitch[k]=pitch-a.root
   a.slide[k]=+(k<step+duration-2)
   a.accent[k]=+(accent&&k===step-1)
  }
 }
 const turn=n%2===0, second=(n-1)%4>=2
 if(!turn||second)phrase(2,second?41:39,2)
 if(!turn||second)phrase(4,39,1,n>2)
 if(n===29)return
 phrase(6,39,3,turn&&n>2)
 phrase(10,39,1,n>2)
 if(second)phrase(12,37,1)
 if(turn){
  phrase(14,43,1)
  phrase(15,36,2)
 }else phrase(15,39,2)
}
function instruments(s){
 Object.assign(s.tr,{attack:60,punch:34,accent:45,shuffle:6})
 s.tr.volume.splice(0,5,55,64,72,48,53)
 s.tr.tune[0]=42
 s.tr.decay[0]=38
 s.tr.decay[4]=35
 s.tr.volume[9]=43
 Object.assign(s.juno,{model:'106',attack:4,cutoff:46,res:25,env:54,decay:32,sustain:45,release:24,level:84,sub:10,pwm:56,hpf:2,chorus:75,mode:2})
 Object.assign(s.acid,{model:'303',waveform:'square',cutoff:22,res:20,env:29,decay:35,accent:38,drive:9,gate:.77,tuning:50})
 for(let i=0;i<32;i++){
  const n=i+1,b=s.bars[i]
  // Miele alone for the last two seconds of the second refrain.
  if(n===24)continue
  rhythm(b,n)
  keys(b,n)
  bass(b,n)
  s.clips[1][i]=+b.drums.some(row=>row.some(Boolean))
  s.clips[2][i]=+b.juno.pattern.some(Boolean)
  s.clips[3][i]=+b.acid.pitch.some(v=>v!==null)
 }
}

export function shortDust(){
 const s=dustSession(false)
 s.span=2
 s.markers=[
  {name:'Intro',start:0,bars:4},
  {name:'Disco',start:4,bars:4},
  {name:'Zottegem',start:8,bars:8},
  {name:'Break',start:16,bars:4},
  {name:'Den Dust',start:20,bars:8},
  {name:'Outro',start:28,bars:4}
 ]
 s.level=[70,65,58,43,94]
 s.master=79
 s.auto=true
 s.fx={filter:96,res:8,pump:64,drive:6,delay:13,verb:13}
 s.filterFX={on:true,target:'sample',res:38}
 s.clips[0].fill(1,2,16)
 s.clips[0].fill(1,17,30)
 s.clips[0][23]=0
 instruments(s)
 // Auto FX opens the synth bus in the intro and break. The visible filter
 // lane independently sweeps the sampler, leaving the two vocal takes dry.
 const curve=[.025,.045,.095,.35,1],build=[.036,.058,.11,.44,1]
 for(let i=0;i<32;i++){
  const j=i-16
  s.bars[i].filter=i<4?curve.slice(i,i+2):j>=0&&j<4?build.slice(j,j+2):[1,1]
 }
 ramp(s,2,2,-90,-24)
 ramp(s,4,4,-24,0)
 ramp(s,8,4,-56,-62)
 ramp(s,12,2,-35,0)
 ramp(s,15,1,0,66)
 ramp(s,17,3,-97,-16)
 ramp(s,20,4,-49,-63)
 ramp(s,24,2,-32,0)
 ramp(s,28,2,-12,-95)
 return s
}

// Interpret earlier local projects on open. The IndexedDB record stays intact
// until its owner chooses Save. Preserve custom takes, authored patterns,
// copied or muted bars and mixer edits when replacing the old stereo layer.
export function upgradeDust(s){
 if(s.bed!=='den-dust')return s
 const native=shortDust()
 const enabled=s.clips[5]
 const gain=(s.level[5]??84)/84
 const originalMix=[70,74,60,54,92]
 const hasData=[null,b=>b.drums.some(r=>r.some(Boolean)),b=>b.juno.pattern.some(Boolean),b=>b.acid.pitch.some(v=>v!=null)]
 for(const [lane,key] of [[1,'tr'],[2,'juno'],[3,'acid']]){
  const field=lane===1?'drums':key
  const edited=s.bars.some(hasData[lane])
  if(!edited){
   s[key]=native[key]
   s.level[lane]=Math.round(Math.min(100,native.level[lane]*gain*s.level[lane]/originalMix[lane]))
   s.mute[lane]||=s.mute[5]
   s.solo[lane]||=s.solo[5]
  }
  s.bars.forEach((b,i)=>{
   if(hasData[lane](b)||s.clips[lane][i]||!enabled[i])return
   const j=b.bedBar??(i%32)
   if(!native.clips[lane][j])return
   b[field]=structuredClone(native.bars[j][field])
   if(lane===1)b.drumEdit=true
   s.clips[lane][i]=1
  })
 }
 if(s.sample.id==='waiting'){
  s.sample=native.sample
  s.mute[0]=true
 }
 if(s.vocal.id==='waiting'){
  s.vocal=native.vocal
  placeHook(s)
  s.mute[4]=true
 }
 for(const list of [s.level,s.mute,s.solo,s.clips])list.length=5
 for(const b of s.bars)delete b.bedBar
 delete s.bed
 delete s.bedKick
 s.arrangement=native.arrangement
 return s
}
