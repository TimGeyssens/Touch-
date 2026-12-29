import assert from 'node:assert/strict'
import {Channel,newDesk,stripDefaults,validDesk,midHz,fmt} from '../1604/console.js'
import {initial,expandProject,Studio} from '../music.js'
import {readProject,writeProject} from '../project-file.js'
import {Playback,targets,drawLine,resolution as R} from '../automation.js'
import {copyRange,pasteRange} from '../arrange.js'

const sr=44100
function tone(f,patch={},amp=.04,level=1){
 const c=new Channel(sr,0)
 c.configure({...stripDefaults(0),...patch})
 for(let i=0;i<sr/2;i++){
  const sample=amp*level*Math.sin(i*Math.PI*2*f/sr)
  c.process(sample,sample,level)
 }
 return c.meter()
}
function gain(f,p){return 20*Math.log10(tone(f,p)[0]/tone(f)[0])}
assert(Math.abs(gain(75,{lowCut:true})+3)<.1)
assert(gain(30,{lowCut:true}) < -23)
assert(Math.abs(gain(500,{lowCut:true}))<.05)
assert(gain(32,{low:100})>14)
assert(gain(32,{low:0}) < -14)
assert(gain(17000,{high:100})>12)
assert(gain(17000,{high:0}) < -12)
assert(Math.abs(gain(midHz(65),{freq:65,mid:100})-15)<.1)
assert(Math.abs(gain(1100,{trim:60})-4)<.05)
assert.equal(fmt('pan',50),'C')
assert.equal(fmt('low',30),'-6 dB')
assert.equal(fmt('freq',100),'8 kHz')
assert.equal(tone(220,{pan:0})[0],tone(220)[0])
assert(tone(220,{pan:0})[1]<1e-12)
assert(tone(220,{pan:100})[0]<1e-12)
assert(tone(220,{trim:100},.5)[2]>4)
assert(tone(220,{drive:100},.9)[0]<tone(220,{},.9)[0])
assert(Math.abs(tone(220,{drive:90},.65,.3)[0]/tone(220,{drive:90},.65)[0]-.3)<1e-6)
assert.deepEqual(tone(70,{bypass:true,lowCut:true,drive:85,pan:90}),tone(70))

// Existing files need no format change. A corrupt desk must never reach the renderer.
const legacy=initial(true)
delete legacy.desk
const restored=expandProject(readProject(writeProject(legacy)).state)
assert.deepEqual(restored.desk,newDesk())
assert.equal(Object.keys(targets).filter(k=>k.startsWith('desk')).length,45)
const s=initial(true)
Object.assign(s.desk.strips[0],{lowCut:true,drive:10,low:37,pan:68})
drawLine(s,'desk0_pan',0,R,0,100)
drawLine(s,'desk1_trim',0,R,45,65)
pasteRange(s,copyRange(s,0,0,1),2)
assert.deepEqual(Object.keys(s.bars[2].curves),['desk0_pan'])
const p=new Playback(s)
p.select(0);p.update(4)
assert.equal(p.state.desk.strips[0].pan,25)
assert.equal(s.desk.strips[0].pan,68)
p.select(1);p.update(16)
assert.equal(p.state.desk.strips[0].pan,68)
const file=readProject(writeProject(s)).state
assert.deepEqual(file.desk,s.desk)
assert.deepEqual(file.bars[0].curves,s.bars[0].curves)
for(const corrupt of [{pan:-1},{trim:101},{drive:null},{lowCut:'false'},{verb:NaN},{bypass:1}]){
 const bad=structuredClone(file)
 Object.assign(bad.desk.strips[4],corrupt)
 assert(!validDesk(bad.desk))
 assert.throws(()=>writeProject(bad),/1604/)
}
assert(!validDesk({on:true,strips:[]}))

const audio=[1,2].map(n=>Float32Array.from({length:sr/2},(_,i)=>.17*Math.sin(i*n*.053)))
function render(project,size=128){
 const v=new Studio(sr),l=new Float32Array(sr*.7),r=l.slice()
 v.command({state:project,audio,voice:audio[0],seek:0,run:true})
 for(let i=0;i<l.length;i+=size)v.render(l.subarray(i,i+size),r.subarray(i,i+size))
 assert(l.every(Number.isFinite)&&r.every(Number.isFinite))
 return {pcm:[l,r],meters:v.desk.meter()}
}
const mix=initial()
mix.clips.forEach(c=>c.fill(1))
mix.solo[0]=true
mix.fx.delay=80;mix.fx.verb=90
const dry=structuredClone(mix)
dry.fx.delay=dry.fx.verb=0
const reference=render(dry)
assert(reference.meters[0][0]>0&&reference.meters[5][0]>0)
assert(reference.meters.slice(1,5).every(m=>m[0]===0&&m[1]===0))
const wet=render(mix)
const sample=mix.desk.strips[0]
sample.delay=sample.verb=0
assert.deepEqual(render(mix).pcm,reference.pcm)
sample.bypass=true
assert.deepEqual(render(mix).pcm,wet.pcm)
sample.bypass=false
mix.desk.on=false
assert.deepEqual(render(mix).pcm,wet.pcm)
mix.desk.on=true
sample.delay=100
const delay=render(mix)
assert.notDeepEqual(delay.pcm,reference.pcm)
sample.delay=0;sample.verb=100
const room=render(mix)
assert.notDeepEqual(room.pcm,reference.pcm)
assert.notDeepEqual(delay.pcm,room.pcm)
mix.level[0]=0
assert(render(mix).pcm.every(ch=>ch.every(x=>x===0)))
mix.solo[0]=false;mix.solo[1]=true
const drums=render(mix)
mix.desk.strips[1].delay=100
assert.notDeepEqual(render(mix).pcm,drums.pcm)
mix.fxOn=false
mix.desk.strips[1].pan=0
const hardLeft=render(mix)
assert(hardLeft.pcm[0].some(x=>Math.abs(x)>.01)&&hardLeft.pcm[1].every(x=>Math.abs(x)<1e-10))
mix.solo.fill(false);mix.level[0]=70;mix.fxOn=true
drawLine(mix,'desk0_pan',0,R,0,100)
drawLine(mix,'desk1_mid',0,R,28,76)
assert.deepEqual(render(mix,128).pcm,render(mix,4096).pcm)
assert.notDeepEqual(render(mix).pcm,render({...mix,automationOff:true}).pcm)
console.log('PASS | 1604 filters, gain, drive, stereo meters, pan, independent sends, solo, bypass, project validation, automation and WAV parity')
