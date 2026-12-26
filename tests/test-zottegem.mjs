import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {shortDust,hooksFor,isDust,placeHook,upgradeDust,takeBars,takeOffset} from '../zottegem.js'
import {Studio,barPattern,writeBar,expandProject,initial,library} from '../music.js'
import {voiceLibrary} from '../addons.js'
const s=shortDust()
function wav(id,bars,nch){
 const file=readFileSync('samples/'+id+'.wav'),off=file.indexOf('data')+8
 const frames=file.readUInt32LE(off-4)/(nch*2)
 assert.equal(file.readUInt16LE(22),nch)
 assert.equal(file.readUInt16LE(34),16)
 assert.equal(file.readUInt32LE(24),44100)
 assert.equal(frames,bars*2*44100)
 return Array.from({length:nch},(_,c)=>Float32Array.from({length:frames},(_,i)=>file.readInt16LE(off+2*(nch*i+c))/32768))
}
const audio=wav(s.sample.id,s.sample.bars,2),[voice]=wav(s.vocal.id,s.vocal.bars,1)
const frames=32*2*44100
const v=new Studio(44100)
function check(state,preview=null,bar=0){
 v.command({state,audio,voice,region:-1,preview,seek:(preview?.bar??bar)*16,run:true})
 // Exclude only the 2 ms fade at a single bar's loop boundary.
 const l=new Float32Array(88200-90),r=l.slice()
 v.render(l,r)
 const energy=l.reduce((a,x)=>a+x*x,0)/l.length
 assert.ok(Number.isFinite(energy))
 return energy
}
assert.equal(s.markers.reduce((n,x)=>n+x.bars,0),32)
assert.ok(isDust(s)&&!('bed' in s))
assert.ok(library.some(t=>t.id===s.sample.id&&t.bars===s.sample.bars))
assert.ok(voiceLibrary.some(t=>t.id===s.vocal.id&&t.bars===s.vocal.bars))
assert.deepEqual(expandProject(structuredClone(s)),s)
assert.equal(s.clips[4].filter(Boolean).length,8)
assert.deepEqual(s.clips.map(row=>row[23]),[0,0,0,0,1])
assert.ok(s.clips.every(r=>r[8]&&r[20]))
assert.ok(s.clips.slice(0,4).every(r=>r[24]))
assert.ok(!voice.subarray(0,8*44100).every((v,i)=>v===voice[i+8*44100]))
for(const [i,start] of hooksFor(s).entries()){
 assert.deepEqual(s.bars.slice(start,start+4).map(b=>b.vocal.part),[0,1,2,3].map(n=>n+i*4))
 const part=s.bars[start].vocal.part
 const offset=takeOffset(s.vocal,part)
 assert.equal(offset,i*4)
 const solo=check(s,{lane:4,phrase:true,bar:start,vocalLoop:takeBars(s.vocal),takeOffset:offset})
 assert.ok(solo>.001)
 assert.equal(solo,check(s,{lane:4,bar:start}))
}
for(const n of [1,2,4,8]){
 const x=structuredClone(s)
 x.vocal.bars=n;x.vocal.id='custom'
 placeHook(x)
 assert.equal(x.clips[4].filter(Boolean).length,2*n)
 for(const i of hooksFor(x))assert.deepEqual(x.bars.slice(i,i+n).map(m=>m.vocal.part),Array.from({length:n},(_,i)=>i))
}
assert.ok(check(s)>.001)
for(const field of ['clips','mute','solo','level'])assert.equal(s[field].length,5)
const silent=structuredClone(s)
silent.mute.fill(true)
assert.equal(check(silent,null,8),0)
for(const lane of [0,1,2,3,4]){
 const x=structuredClone(s)
 x.solo[lane]=true
 assert.ok(check(x,null,8)>.00001,'solo '+lane)
 assert.ok(check(s,{lane,bar:8})>.00001,'preview '+lane)
 if(lane===4){
  assert.equal(check(x,null,4),0)
  assert.ok(check(x,null,20)>.001)
 }else assert.equal(check(x,null,23),0)
 if(lane>=1&&lane<=3){
  const before=barPattern(x,lane,9)
  writeBar(x,lane,8,barPattern(initial(true),lane,8))
  assert.equal(check(x,null,8),0,'blank bar '+lane)
  assert.deepEqual(barPattern(x,lane,9),before)
  writeBar(x,lane,8,barPattern(s,lane,8))
  assert.ok(check(x,null,8)>.00001)
 }
 x.clips[lane][8]=0
 assert.equal(check(x,null,8),0)
}
assert.equal(check(initial(true)),0)
assert.deepEqual(s.bars[17].drums[2].filter(Boolean),[2,2])
assert.ok(s.bars[17].drums[0].every(v=>!v))
assert.ok(s.bars[24].drums[0][0])
assert.ok(s.bars[8].acid.slide.includes(1))
assert.ok(s.bars[8].acid.accent.includes(1))
assert.equal(s.juno.model,'106')
assert.equal(s.acid.model,'303')
// Load a saved session from the six-channel version.
const old=initial(true)
old.name='Mijn mix'
old.bed='den-dust'
old.bedKick=[true]
old.clips.forEach(r=>r.fill(0))
old.clips.push(old.bars.map((b,k)=>+(k<32&&k!==23)))
old.level=[70,74,60,54,92,84]
old.mute.push(false)
old.solo.push(false)
old.bars[5].bedBar=16
old.bars[8].acid.pitch[1]=7
old.clips[3][8]=1
old.clips[5][1]=0
old.vocal.id='custom'
old.sample.id='waiting'
const fixed=upgradeDust(expandProject(structuredClone(old)))
assert.ok(isDust(fixed)&&!('bed' in fixed)&&!('bedKick' in fixed))
assert.equal(fixed.name,old.name)
assert.equal(fixed.vocal.id,'custom')
assert.equal(fixed.sample.id,s.sample.id)
assert.ok(fixed.mute[0])
assert.deepEqual(barPattern(fixed,1,5),barPattern(s,1,16))
assert.deepEqual(fixed.bars[8].acid,old.bars[8].acid)
assert.ok(fixed.clips.slice(1,4).every(r=>!r[23]&&!r[1]&&r[8]))
assert.ok(fixed.bars.every(b=>!('bedBar' in b)))
for(const field of ['clips','mute','solo','level'])assert.equal(fixed[field].length,5)
assert.deepEqual(upgradeDust(structuredClone(fixed)),fixed)
assert.deepEqual(upgradeDust(initial(true)),initial(true))
let output
global.self={postMessage(m){if(m.file)output=Buffer.from(m.file)}}
await import('../bounce.js')
self.onmessage({data:{state:s,audio,voice,region:-1}})
assert.equal(output.length,44+frames*4)
let peak=0,sum=0
for(let i=44;i<output.length;i+=2){
 const n=output.readInt16LE(i)/32768
 peak=Math.max(peak,Math.abs(n));sum+=n*n
}
assert.ok(peak>.25&&peak<.95&&sum/frames>.005)
if(process.argv[2])writeFileSync(process.argv[2],output)
console.log('PASS | 64 s stereo, two takes, five editable lanes, mute/solo, migration, save and WAV',peak)
