import assert from 'node:assert/strict'
import {lady} from '../lady.js'
import {sectionsFor} from '../addons.js'
import {Studio,makeKit,barPattern,writeBar,initial} from '../music.js'
import {Rhythm} from '../909/sound.js'
import {BassVoice} from '../303/voice.js'
import {original,defaultSound} from '../303/patterns.js'

const sr=48000,kit=makeKit(sr),s=lady()
function hit(i,kind=1,adjust=()=>{}){
 const r=new Rhythm(sr,kit),settings=structuredClone(s.tr)
 adjust(settings)
 r.configure(settings);r.trigger(i,kind,false,0)
 const out=Float32Array.from({length:sr/5},()=>r.sample())
 assert(out.every(Number.isFinite))
 return out
}
for(let i=0;i<11;i++){
 const a=hit(i)
 assert(a.some(x=>Math.abs(x)>.01))
 assert.notDeepEqual(a,hit(i,3))
 assert.notDeepEqual(a,hit(i,1,t=>t.tune[i]=71))
 assert.notDeepEqual(a,hit(i,1,t=>t.decay[i]=89))
 assert(hit(i,1,t=>t.mute[i]=true).every(x=>!x))
 assert(hit(i,1,t=>t.solo[(i+1)%11]=true).every(x=>!x))
}
const sound={...defaultSound(0),bpm:126,drive:.74,volume:100}
const a=new BassVoice(sr,{sound,pattern:original(0)})
const b=new BassVoice(sr,{sound,pattern:original(0)})
a.trigger(original(0)[0]);b.trigger(original(0)[0])
assert.deepEqual(a.render(new Float32Array(4800)),Float32Array.from({length:4800},()=>b.next()))

for(const lane of [1,3,4]){
 const p=barPattern(s,lane,12),prev=barPattern(s,lane,14)
 writeBar(s,lane,13,p)
 assert.deepEqual(barPattern(s,lane,13),p)
 assert.deepEqual(barPattern(s,lane,14),prev)
}
const v=new Studio(sr,kit),audio=[new Float32Array(sr),new Float32Array(sr)]
for(const [region,part] of sectionsFor(s).entries()){
 const end=(part.start+part.bars)*16
 v.command({state:s,region,run:true,seek:end-.01,audio})
 v.render(new Float32Array(128),new Float32Array(128))
 assert.equal(v.cell,part.start)
 assert.equal(v.tick,part.start*16)
}
const empty=initial(true)
v.command({state:empty,region:-1,run:true,seek:0,preview:{lane:0,bar:0,beat:true,full:true}})
const out=new Float32Array(sr)
v.render(out,out.slice())
assert(out.some(x=>Math.abs(x)>.1))
const muted=lady()
muted.mute.fill(true)
v.command({state:muted,region:-1,run:true,seek:12*16,preview:null,voice:new Float32Array(sr).fill(.25)})
v.render(out,out.slice())
assert(out.every(x=>x===0))
console.log('PASS | 11 drum channels, flam, tuning, decay, solo/mute, 303 voice, bar copy, 8 section boundaries, sampler guide beat and 5-channel mute')
