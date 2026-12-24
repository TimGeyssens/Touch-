import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {Juno106,manual} from '../106/synth.js'
import {factory} from '../106/patches.js'
import {Studio,initial,notesAt,barPattern,writeBar,expandProject,makeKit} from '../music.js'
import {lady} from '../lady.js'

const rate=44100
const rms=a=>Math.sqrt(a.reduce((s,x)=>s+x*x,0)/a.length)
function listen(p,rate=44100){
 const synth=new Juno106(rate,p)
 synth.play([53,56,61,65],Math.round(rate*.24))
 const l=new Float32Array(Math.round(rate*.65)),r=l.slice()
 for(let i=0;i<l.length;i++){
  synth.next()
  l[i]=synth.left;r[i]=synth.right
 }
 assert(l.every(Number.isFinite)&&r.every(Number.isFinite))
 return {l,r}
}
assert.equal(factory.length,16)
for(const {name,sound} of factory){
 const {l,r}=listen(sound)
 assert(rms(l)>.003,name)
 if(sound.chorus)assert.notDeepEqual(l,r,name)
 else assert.deepEqual(l,r)
}
const {l:plain}=listen(manual)
for(const [key,value] of Object.entries({saw:false,pulse:false,sub:95,noise:30,range:4,rate:63,delay:0,pitch:32,pwm:90,autoPWM:false,hpf:2,cutoff:23,res:91,env:53,invert:true,mod:19,key:88,gate:true,level:70,attack:30,decay:21,sustain:50,release:60,chorus:0,mode:2,assign:3})){
 assert.notDeepEqual(plain,listen({...manual,[key]:value}).l,key)
}
assert(!rms(listen({...manual,saw:false,pulse:false,sub:0}).l))
for(const sr of [32000,44100,48000,96000]){
 const j=new Juno106(sr,{...manual,cutoff:100,res:100,noise:100,sub:100,chorus:100,range:4})
 j.play([54,61,66,79,85,96])
 assert(j.voices.every(v=>v.left===Infinity))
 j.strike(64)
 assert.equal(j.voices.filter(v=>v.note===64).length,1)
 assert(!j.voices.some(v=>v.note===54))
 for(let i=0;i<sr*.45;i++){
  j.next()
  assert(Number.isFinite(j.left)&&Number.isFinite(j.right))
 }
 j.releaseAll()
 assert(j.voices.every(v=>v.left===0))
}
const uni=new Juno106(rate,{...manual,assign:3,portamento:40})
uni.strike(48);uni.strike(62);uni.next()
assert(uni.voices.every(v=>v.note===62&&v.pitch>48&&v.pitch<62))
uni.off(62)
assert(uni.voices.every(v=>v.note===48))
const p2=new Juno106(rate,{...manual,assign:2})
p2.strike(70);p2.strike(70)
assert.equal(p2.voices.filter(v=>v.left).length,1)
const fresh=initial(true)
assert(fresh.bars.every(b=>b.juno.pattern.length===16&&b.juno.pattern.every(n=>n===0)))
assert.equal(fresh.juno.model,'106')
const state=lady(),audio=[new Float32Array(2048),new Float32Array(2048)]
const bar=8,data=barPattern(state,2,bar)
data.notes={0:[62],6:[57,61,65,68,70,78]}
data.length=2
writeBar(state,2,bar,data)
assert.equal(state.juno.model,'106')
data.notes[0][0]=42
assert.deepEqual(notesAt(state.bars[bar].juno,0),[62])
assert.equal(state.bars[bar+1].juno.notes,undefined)
state.vocal.mode='chord'
state.junoBank=[{name:'Saved',sound:factory[1].sound}]
const saved=expandProject(JSON.parse(JSON.stringify(state)))
assert.deepEqual(saved,state)
const v=new Studio(rate,makeKit(rate))
const sample=(frames=4096)=>{
 const l=new Float32Array(frames),r=l.slice()
 v.render(l,r)
 assert(l.every(Number.isFinite)&&r.every(Number.isFinite))
 return l
}
v.command({keys:{on:[60],patch:manual}})
v.command({keys:{off:60}})
assert(rms(sample())>.005,'a short click must be audible even without a loaded song')
assert.equal(v.pos,0)
v.command({keys:{stop:true}})
sample(8192)
assert.equal(v.keys,null)
const start={state,audio,preview:{lane:2,bar},region:-1,run:true,seek:bar*16}
v.command(start)
const first=sample()
assert(rms(first)>.001)
assert.equal(v.poly.voices.filter(v=>v.left>0).length,1)
assert(v.poly.voices.some(v=>v.note===62))
assert([v.vocoder.f1,v.vocoder.f2,v.vocoder.f3].every(Number.isFinite))
const cursor=v.pos
v.command({state:{...state,juno:{...manual,res:65}}})
assert.equal(v.pos,cursor)
assert.equal(v.poly.p.res,65)
const frames=Math.round(240/state.bpm*rate)
const render=p=>{
 const next={...state,juno:p}
 v.command({...start,state:next})
 const l=sample(frames)
 let file
 self.postMessage=data=>{if(data.file)file=Buffer.from(data.file)}
 self.onmessage({data:{...start,state:next}})
 assert.equal(file.byteLength,44+frames*4)
 for(let i=0;i<frames;i++)assert.equal(file.readInt16LE(44+4*i),Math.trunc(l[i]*32766)||0)
 return file.subarray(44)
}
global.self={}
await import('../bounce.js')
const a=render(factory[1].sound),b=render(factory[0].sound)
assert.notDeepEqual(a,b)
if(process.argv[2])writeFileSync(process.argv[2],Buffer.concat([a,b]))
console.log('PASS | 16 patches, 6 voices, poly/unison, live note-on/off, pitch, VCF, PWM, ADSR, chorus, keyboard without transport, bar copy, recall, vocoder, sample-exact WAV')
