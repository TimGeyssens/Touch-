import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {zottegem,hookBars,shortDust,upgradeDust,placeHook} from '../zottegem.js'
import {Studio,barPattern,writeBar,songSteps,expandProject,notesAt,sliceAt} from '../music.js'
import {sectionsFor} from '../addons.js'

const s=zottegem(),sr=44100
const frames=songSteps(s)*15*sr/s.bpm
assert.equal(s.name,'Miele - Dust acid mix')
assert.equal(frames,sr*224)
assert.equal(s.bars.length,112)
assert.equal(s.clips.length,5)
assert.equal(s.acidStart,64)
assert.equal(s.acid.waveform,'saw')
assert.ok(s.acid.res>=80&&s.acid.env>=65&&s.acid.drive>0&&s.acid.drive<1)
assert.ok(!s.bed)
assert.equal(sectionsFor(s).length,12)
let n=0
for(const m of sectionsFor(s)){
 assert.equal(m.start,n)
 n+=m.bars
}
assert.equal(n,112)
assert.deepEqual(s.clips.map(r=>r[55]),[0,0,0,0,1])
assert.ok(s.clips.every(r=>r[16]&&r[96]))
assert.deepEqual(hookBars,[16,52,80,96])
for(const [pass,start] of hookBars.entries()){
 assert.deepEqual(s.bars.slice(start,start+4).map(b=>b.vocal.part),pass%2?[4,5,6,7]:[0,1,2,3])
 assert.ok(s.clips[4].slice(start,start+4).every(Boolean))
}
const cutsOf=kind=>s.bars.flatMap((b,i)=>b.vocal.cut?.kind===kind?[i]:[])
assert.deepEqual(cutsOf('oh'),[6,23,30,39,46,60,106])
assert.deepEqual(cutsOf('born'),[12,42,90])
assert.deepEqual(cutsOf('tail'),[13,43,91])
assert.equal(s.clips[4].filter(Boolean).length,29)
assert.ok(s.clips[4].slice(64,80).every(x=>!x))
for(const [i,b] of s.bars.entries()){
 if(!b.vocal.cut)continue
 assert.equal(s.clips[4][i],1)
 assert.ok(!hookBars.some(start=>i>=start&&i<start+4))
}
const moved=structuredClone(s)
writeBar(moved,4,8,barPattern(moved,4,23))
assert.deepEqual(moved.bars[8].vocal,s.bars[23].vocal)
assert.notEqual(moved.bars[8].vocal.cut,s.bars[23].vocal.cut)
for(const bars of [1,2,4,8]){
 const x=structuredClone(s)
 x.vocal={...x.vocal,id:'custom',bars}
 placeHook(x)
 assert.ok(x.bars.every(b=>!b.vocal.cut))
 assert.equal(x.clips[4].filter(Boolean).length,4*bars)
 for(const i of hookBars)assert.deepEqual(x.bars.slice(i,i+bars).map(m=>m.vocal.part),Array.from({length:bars},(_,k)=>k))
}
assert.deepEqual(upgradeDust(expandProject(JSON.parse(JSON.stringify(s)))),s)
const old=shortDust()
assert.equal(old.name,s.name+' · Kort')
assert.equal(upgradeDust(structuredClone(old)).span,2)
assert.ok(!old.bars.some(b=>b.acid.motion||b.vocal.cut))
let glides=0
for(const [i,b] of s.bars.entries()){
 assert.ok(s.clips.some(r=>r[i]))
 assert.ok(sliceAt(s,i,i)>=0&&sliceAt(s,i,i)<8)
 assert.equal(s.clips[1][i],+b.drums.some(r=>r.some(Boolean)))
 assert.equal(s.clips[2][i],+b.juno.pattern.some(Boolean))
 assert.equal(s.clips[3][i],+b.acid.pitch.some(v=>v!=null))
 assert.ok(b.acid.motion.every(n=>n>=-50&&n<=50))
 assert.ok(b.vocal.part>=0&&b.vocal.part<8)
 for(let k=0;k<16;k++){
  if(b.juno.pattern[k])assert.ok(notesAt(b.juno,k).every(Number.isFinite))
  const a=b.acid
  if(a.slide[k]){
   assert.ok(k<15&&a.pitch[k]!=null&&a.pitch[k+1]!=null)
   if(i>=64&&i<80&&a.pitch[k]!==a.pitch[k+1])glides++
  }
 }
}
assert.ok(glides>60)
const copied=structuredClone(s)
writeBar(copied,3,8,barPattern(copied,3,64))
copied.bars[8].acid.motion[0]=50
assert.deepEqual(copied.bars[64].acid,s.bars[64].acid)
function wav(id){
 const b=readFileSync('samples/'+id+'.wav'), ch=b.readUInt16LE(22),o=b.indexOf('data')+8
 return Array.from({length:ch},(_,c)=>Float32Array.from({length:b.readUInt32LE(o-4)/2/ch},(_,i)=>b.readInt16LE(o+2*(ch*i+c))/32768))
}
const audio=wav(s.sample.id),[voice]=wav(s.vocal.id)
const v=new Studio(sr)
function hear(state,bar,preview=null){
 v.command({state,audio,voice,region:-1,preview,seek:bar*16,run:true})
 const l=new Float32Array(2*sr),r=l.slice()
 v.render(l,r)
 assert.ok(l.every(Number.isFinite)&&r.every(Number.isFinite))
 return l
}
const energy=x=>x.reduce((sum,z)=>sum+z*z,0)/x.length
for(let lane=0;lane<5;lane++){
 const x=structuredClone(s)
 x.solo[lane]=true
 assert.ok(energy(hear(x,96))>.00001)
 x.mute[lane]=true
 assert.equal(energy(hear(x,96)),0)
 assert.ok(energy(hear(x,96,{lane,bar:96}))>.00001)
}
const dry={...s,fxOn:false,solo:[false,false,false,false,true]}
for(const bar of cutsOf('oh')){
 const out=hear(dry,bar),{at,until}=s.bars[bar].vocal.cut
 assert.deepEqual(hear(dry,bar,{lane:4,bar}),out)
 assert.ok(energy(out.slice(at*sr*2,until*sr*2))>.0001)
 if(at)assert.equal(energy(out.slice(0,at*sr*2)),0)
 assert.ok(energy(out.slice(Math.ceil(until*sr*2)+400))<1e-10)
}
for(const bar of cutsOf('born')){
 const a=s.bars[bar].vocal,b=s.bars[bar+1].vocal
 assert.equal(a.part+1,b.part)
 assert.ok(Math.abs(a.cut.from-a.cut.at-b.cut.from)<1e-8)
 assert.ok(energy(hear(dry,bar))>.0001&&energy(hear(dry,bar+1))>.0001)
}
const flat=structuredClone(s)
delete flat.bars[64].acid.motion
const preview={lane:3,bar:64}
const moving=hear(s,64,preview),fixed=hear(flat,64,preview)
assert.ok(energy(moving.map((z,k)=>z-fixed[k]))>.0001)
flat.auto=false
assert.deepEqual(hear({...s,auto:false},64,preview),hear(flat,64,preview))
assert.deepEqual(hear(s,64,preview),moving)
let output
global.self={postMessage(m){if(m.file)output=Buffer.from(m.file)}}
await import('../bounce.js')
self.onmessage({data:{state:s,audio,voice,region:s.markers.findIndex(m=>m.start===s.acidStart)}})
assert.equal(output.length,44+sr*32*4)
self.onmessage({data:{state:s,audio,voice,region:-1}})
assert.equal(output.length,44+frames*4)
let peak=0
for(let bar=0;bar<112;bar++){
 let sum=0
 for(let k=0;k<4*sr;k++){
  const sample=output.readInt16LE(44+bar*8*sr+2*k)/32768
  peak=Math.max(peak,Math.abs(sample));sum+=sample*sample
 }
 assert.ok(sum/(4*sr)>.00001,'empty bar '+(bar+1))
}
assert.ok(peak>.45&&peak<.95)
if(process.argv[2])writeFileSync(process.argv[2],output)
console.log('PASS | Miele - Dust acid mix · 112 bars, 5 lanes, '+glides+' pitch slides during solo, 224 s stereo, peak '+peak)
