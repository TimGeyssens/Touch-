import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {Studio,expandProject} from '../music.js'
import {zottegem} from '../zottegem.js'
import {FourPole} from '../4pole/filter.js'
import {newPole,enable,setValue,programKeys,preset,patch,storePatch,recall,setPattern,triggerPatterns,envTime,lfoHz} from '../4pole/programs.js'
import {dump,readDump,controllers} from '../4pole/midi.js'

const sr=44100
const rms=a=>Math.sqrt(a.reduce((n,x)=>n+x*x,0)/a.length)
const diff=(a,b)=>rms(a.map((x,i)=>x-b[i]))
assert.equal(controllers.length,29)
assert.equal(programKeys.length,29)
assert.equal(envTime(64),1)
assert.ok(Math.abs(lfoHz(127)-261.6)<1e-8)
function tone(hz,res=0){
 const f=new FourPole(sr),u=newPole()
 u.mix=100;recall(u,20)
 setValue(u,'cutoff',72);setValue(u,'res',res)
 f.configure(u,120)
 const samples=new Float32Array(15000)
 for(let i=0;i<samples.length;i++){
  if(!(i%16))f.control(true,i/44100*8)
  const x=.05*Math.sin(2*Math.PI*hz*i/sr)
  f.process(x,x)
  samples[i]=f.left
  assert.ok(Number.isFinite(f.right))
 }
 return rms(samples.subarray(2000))
}
assert.ok(tone(80)>.03)
assert.ok(tone(4000)>tone(8000)*13)
assert.ok(tone(1024,99)>tone(1024)*4)
assert.ok(tone(1024,127)<1.1)
const switching=new FourPole(44100)
switching.configure(newPole(),120)
switching.control(true,23,true)
assert.ok(switching.wet>0&&switching.wet<.1)
for(let i=0;i<500;i++){
 switching.control(i<200,23+i/300,true)
 switching.process(.18,-.34)
}
assert.equal(switching.wet,0)
assert.equal(switching.z4,0)
const f=new FourPole(48000),u=newPole()
recall(u,19)
f.configure(u,120)
const advance=(n,x=0)=>{
 for(let i=0;i<n;i++){
  if(!(i%16))f.control(true,i/6000)
  f.process(x,x)
  assert.ok(isFinite(f.left)&&isFinite(f.right))
 }
}
advance(1200,.2)
assert.equal(f.triggers,0)
f.event({manual:true})
advance(960)
assert.equal(f.triggers,1)
assert.ok(f.f.value>.85)
f.event({manual:false})
advance(35000)
assert.equal(f.f.value,0)
f.event({note:66,down:true,velocity:105,wheel:.7,pressure:.8})
advance(960)
assert.equal(f.triggers,2)
assert.equal(f.mod(9),105/127)
assert.equal(f.mod(12),.7)
f.event({note:66,down:false})
recall(u,2);f.configure(u,125)
advance(24000);advance(1600,.3)
assert.equal(f.triggers,3)
for(let n=1;n<=40;n++){
 recall(u,n)
 f.configure(u,120);f.reset();f.step();advance(3600,.47)
 assert.equal(f.wet,.92)
}
for(let n=0;n<16;n++){
 setValue(u,'shape',n%5)
 for(const k of ['cutSrc','resSrc','volSrc','panSrc','speedSrc'])setValue(u,k,n)
 for(const k of ['cutMod','resMod','volMod','panMod','speedMod'])setValue(u,k,63)
 setValue(u,'gain',127);setValue(u,'res',126)
 f.configure(u,120);f.step();advance(2000,.36)
}
setValue(u,'pan',-64)
setValue(u,'fEnv',-36)
const original=preset(u,u.program)
u.compare=true;assert.equal(patch(u),original)
u.compare=false;storePatch(u,2);assert.equal(patch(u).pan,-64)
setValue(u,'pan',42);assert.equal(u.bank[2].pan,-64)
const single=dump(u),bulk=dump(u,true)
assert.equal(single.length,37)
assert.equal(bulk.length,593)
assert.deepEqual(readDump(single).edit,patch(u))
assert.deepEqual(readDump(bulk).bank[2],u.bank[2])
single[24]^=1
assert.throws(()=>readDump(single))
assert.throws(()=>readDump(single.slice(1)))
function wav(id){
 const b=readFileSync('samples/'+id+'.wav'), ch=b.readUInt16LE(22),o=b.indexOf('data')+8
 return Array.from({length:ch},(_,c)=>Float32Array.from({length:b.readUInt32LE(o-4)/2/ch},(_,i)=>b.readInt16LE(o+2*(ch*i+c))/32768))
}
const s=zottegem(),audio=wav(s.sample.id),[voice]=wav(s.vocal.id)
const v=new Studio(sr),bar=16,frames=sr*2
function render(state,preview=null,size=23000,chunk=128){
 const l=new Float32Array(size),r=l.slice()
 v.command({state,audio,voice,preview,run:true,seek:16*bar,region:-1,repeat:false})
 for(let i=0;i<size;i+=chunk)v.render(l.subarray(i,i+chunk),r.subarray(i,i+chunk))
 assert.ok(l.every(Number.isFinite)&&r.every(Number.isFinite))
 return [l,r]
}
const dry=render(s)
const pole=enable(s)
pole.on=false
assert.deepEqual(render(s),dry)
pole.on=true;pole.mix=0
assert.deepEqual(render(s),dry)
pole.mix=100
recall(pole,20)
setValue(pole,'cutoff',40)
const loop={lane:0,bar,full:true}
const raw=render(s,loop)
pole.on=false;assert.deepEqual(render(s,loop),raw)
pole.on=true
for(const [i,target] of ['sample','drums','juno','acid','vocal'].entries()){
 const state=structuredClone(s)
 state.fxOn=false
 state.filterFX.target=target
 state.solo[i]=true
 const [wet]=render(state)
 state.filterFX.four.on=false
 const [dry]=render(state)
 assert.ok(diff(wet,dry)>.001,target+' active')
 state.solo[i]=false;state.mute[i]=true
 const bypass=render(state)
 state.filterFX.four.on=true
 assert.deepEqual(render(state),bypass)
}
s.filterFX.target='vocal'
s.fxOn=false;s.solo[4]=true
setValue(pole,'pan',-64);setValue(pole,'cutoff',123)
const [l,r]=render(s)
assert.ok(rms(l)>.01&&rms(r)<1e-7)
s.solo[4]=false;s.fxOn=true;s.filterFX.target='mix'
recall(pole,19)
const [off]=render(s)
setPattern(s.bars[bar],triggerPatterns.offbeat)
assert.deepEqual(expandProject(JSON.parse(JSON.stringify(s))),s)
const preview={mix:true,bar,bars:1}
const [a,b]=render(s,preview,frames)
assert.ok(diff(off,a)>.005)
assert.equal(v.sweep.pole.triggers,4)
assert.deepEqual(render(s,preview,frames,4096),[a,b])
const legacy=structuredClone(s)
delete legacy.filterFX.four
delete legacy.bars[bar].poleSteps
const untouched=render(legacy)
legacy.filterFX.four={...newPole(),on:false}
assert.deepEqual(render(legacy),untouched)
let file
global.self={postMessage(m){if(m.file)file=Buffer.from(m.file)}}
await import('../bounce.js')
self.onmessage({data:{state:s,audio,voice,preview,region:-1}})
assert.equal(file.length,44+frames*4)
for(let i=0;i<frames;i++){
 assert.equal(file.readInt16LE(44+4*i),Math.trunc(a[i]*32766)||0)
 assert.equal(file.readInt16LE(46+4*i),Math.trunc(b[i]*32766)||0)
}
if(process.argv[2]){
 const demo=zottegem();enable(demo)
 self.onmessage({data:{state:demo,audio,voice,region:1}})
 writeFileSync(process.argv[2],file)
}
console.log('PASS | 4-Pole DSP, 40 slots, manual/audio/MIDI gates, SysEx, isolated routing, stereo, step timing and exact WAV match')
