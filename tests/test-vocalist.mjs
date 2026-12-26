import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vocoder} from '../addons.js'
import {Vocalist} from '../vocalist/engine.js'
import {programs,patch,recall,store,chooseVariation,pressKey,setMode,targets,programName} from '../vocalist/programs.js'
import {Studio,notesAt,barPattern,writeBar,expandProject} from '../music.js'
import {zottegem} from '../zottegem.js'

const s=zottegem(),v=s.vocal,cell=16,b=s.bars[cell],chord=notesAt(b.juno,0)
const sr=44100
const rms=a=>Math.sqrt(a.reduce((sum,n)=>sum+n*n,0)/a.length)
const diff=(a,b)=>rms(a.map((x,i)=>x-b[i]))
const signal=(i,sr,f=173)=>.18*Math.sin(i*2*Math.PI*f/sr)
const classic=new Vocoder(sr),current=new Vocalist(sr)
for(const enabled of [false,true]){
 const old={...v,on:enabled}
 for(let k=0;k<16;k++){
  classic.pitch(old,b,k,chord);current.pitch(old,b,k,chord)
  for(let i=0;i<1200;i++){
   const x=signal(k*1200+i,sr)
   assert.equal(current.run(x),classic.run(x))
   assert.ok(Number.isFinite(current.right))
  }
 }
}
assert.equal(v.vhm,undefined)
recall(v,2)
assert.equal(patch(v).mode,'vocoder')
assert.deepEqual(targets(patch(v),b,0,chord),chord.slice(0,4))
for(const key of [0,4,7,10])pressKey(v,b,key)
assert.deepEqual(targets(patch(v),b,0,chord),[48,52,55,58])
assert.deepEqual(targets(patch(v),b,0,chord,[61,72]),[61,72])
pressKey(v,b,4)
assert.deepEqual(b.vocal.keys,[0,7,10])
writeBar(s,4,18,barPattern(s,4,cell))
b.vocal.keys.pop()
assert.deepEqual(s.bars[18].vocal.keys,[0,7,10])
chooseVariation(v,1);assert.equal(patch(v).mode,'chordal')
patch(v).parts[0]=4
store(v,128,'Test harmony')
patch(v).parts[0]=-3
recall(v,3)
recall(v,256);chooseVariation(v,1)
assert.equal(programName(v),'Test harmony')
assert.equal(patch(v).parts[0],4)
assert.deepEqual(expandProject(JSON.parse(JSON.stringify(s))),s)
setMode(v,'scalic');pressKey(v,b,7);assert.equal(patch(v).root,7)
assert.equal(patch(v).source,'juno')

// Detect a known fundamental, then measure the frequency in the output
// stream rather than simply checking the target on the panel.
for(const rate of [44100,48000,96000]){
 for(const f of [95,130,220,331,440]){
  const engine=new Vocalist(rate)
  recall(v,2)
  Object.assign(patch(v),{parts:[0,null,null,null],vocal:0,effect:100,width:0,vibrato:0,detune:0,glide:0})
  engine.pitch(v,b,0,[60])
  let re=0,im=0
  for(let i=0;i<rate*.6;i++){
   const y=engine.run(signal(i,rate,f))
   if(i<rate*.2)continue
   re+=y*Math.cos(i*2*Math.PI*261.625565/rate)
   im+=y*Math.sin(i*2*Math.PI*261.625565/rate)
  }
  assert.ok(Math.abs(440*2**((engine.meter().note-69)/12)-f)<.4)
  assert.ok(Math.hypot(re,im)>.06*rate*.4,'C4 missing at '+rate+' Hz with input '+f)
  engine.play([57,60,67,72]);assert.deepEqual(engine.notes,[57,60,67,72])
  engine.play([]);assert.deepEqual(engine.notes,[60])
  engine.clear();assert.equal(engine.meter().note,0)
 }
}
for(const [id] of programs.entries()){
 recall(v,id+1)
 for(let i=0;i<4;i++){
  chooseVariation(v,i)
  const t=new Vocalist(48000)
  t.pitch(v,b,0,chord)
  const a=Float32Array.from({length:13500},(_,k)=>t.run(signal(k,48000)))
  assert.ok(rms(a)>.002,programName(v)+' V'+(i+1))
  assert.ok(a.every(Number.isFinite)&&Number.isFinite(t.right))
  v.on=false;t.pitch(v,b,0,chord);t.clear()
  for(let k=0;k<128;k++)assert.equal(t.run(signal(k,48000)),signal(k,48000))
 }
}
function wav(id){
 const b=readFileSync('samples/'+id+'.wav'),ch=b.readUInt16LE(22),o=b.indexOf('data')+8
 return Array.from({length:ch},(_,c)=>Float32Array.from({length:b.readUInt32LE(o-4)/2/ch},(_,i)=>b.readInt16LE(o+2*(ch*i+c))/32768))
}
const song=zottegem(),audio=wav(song.sample.id),[voice]=wav(song.vocal.id)
const run=(state,bar=cell,preview={lane:4,bar},size=128)=>{
 const t=new Studio(sr),l=new Float32Array(2*sr),r=l.slice()
 t.command({state,audio,voice,preview,seek:16*bar,region:-1,run:true})
 for(let i=0;i<l.length;i+=size)t.render(l.subarray(i,i+size),r.subarray(i,i+size))
 assert.ok(l.every(Number.isFinite)&&r.every(Number.isFinite))
 return [l,r]
}
const [dry]=run(song)
recall(song.vocal,2)
const [l,r]=run(song)
assert.ok(diff(l,dry)>.005&&diff(l,r)>.005)
song.vocal.on=false
assert.deepEqual(run(song)[0],dry)
song.vocal.on=true
assert.deepEqual(run(song,cell,undefined,4096)[0],l)
assert.ok(rms(run(song,6)[0])>.01)
const saved=expandProject(JSON.parse(JSON.stringify(song)))
assert.deepEqual(run(saved)[0],l)
song.mute[4]=true
const muted=run(song,cell,null)
song.vocal.on=false
assert.deepEqual(run(song,cell,null),muted)
let rendered
global.self={postMessage({file}){if(file)rendered=file}}
await import('../bounce.js')
self.onmessage({data:{state:saved,audio,voice,preview:{bar:cell,lane:4},region:-1}})
const wavOut=new DataView(rendered)
assert.equal(rendered.byteLength,44+4*sr*2)
for(let i=0;i<l.length;i++){
 assert.equal(wavOut.getInt16(44+4*i,true),Math.trunc(l[i]*32766)||0)
 assert.equal(wavOut.getInt16(46+4*i,true),Math.trunc(r[i]*32766)||0)
}
console.log('PASS | Vocalist • 48 variations, pitch at 3 rates, dry bypass, legacy, chords, MIDI, user bank, bar copy, mute, stereo, live/WAV match')
