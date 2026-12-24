import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {spDemo} from '../1200/demo.js'
import {pronto} from '../pronto.js'
import {Studio,barPattern,expandProject,writeBar} from '../music.js'
import {program,label,strike,multi,copySample,pasteSample,effectiveSteps,putSteps,position,SPVoice} from '../1200/voice.js'

const sr=44100,start=16
function wav(id){
 const file=readFileSync('samples/'+id+'.wav'),n=file.readUInt16LE(22),offset=file.indexOf('data')+8
 return [0,1].map(i=>Float32Array.from({length:(file.length-offset)/(n*2)},(_,j)=>file.readInt16LE(offset+(j*n+i%n)*2)/32768))
}
const song=spDemo(),raw=pronto(),audio=wav(song.sample.id),voice=wav(song.vocal.id)[0]
const frames=bars=>Math.round(sr*240*bars/song.bpm)
function render(s,bar=start,lane=0,bars=1,rate=sr){
 const eng=new Studio(rate),len=Math.round(rate*240*bars/s.bpm)
 eng.command({state:s,run:true,seek:bar*16,region:-1,preview:lane===null?null:{bar,lane},audio,voice})
 const L=new Float32Array(len),R=L.slice()
 eng.render(L,R)
 assert.ok(L.every(Number.isFinite)&&R.every(Number.isFinite))
 return L
}
const rms=x=>Math.sqrt(x.reduce((a,f)=>a+f*f,0)/x.length)
assert.equal(song.sample.sp.pads.length,32)
assert.equal(label(31),'D8')
assert.equal(label(-1),'–')
assert.ok(!raw.sample.sp)
assert.deepEqual(expandProject(JSON.parse(JSON.stringify(song))),song)
const unedited=render(raw),edit=render(song)
assert.ok(rms(edit)>.025)
assert.ok(edit.some((v,i)=>Math.abs(v-unedited[i])>.02))
song.sample.sp.enabled=false
assert.deepEqual(render(song),unedited)
song.sample.sp.enabled=true
assert.deepEqual(render(song,start,1),render(raw,start,1))
assert.ok(rms(render(song,start,null,4,48000))>.04)
const voiceTest=new SPVoice(sr)
for(const bars of [1,2,4,8]){
 const s=pronto();s.sample.bars=bars;s.sample.offset=3;s.bars[4].slices=null
 const step=effectiveSteps(s,4)
 assert.deepEqual(step.filter(x=>x>=0),barPattern(s,0,4))
 s.sample.sp=program()
 assert.ok(rms(render(s,4))>.01)
}
const other=spDemo()
const copy=copySample(other,start)
writeBar(other,0,21,barPattern(other,0,start));pasteSample(other,21,copy)
assert.deepEqual(other.bars[21].spSteps,song.bars[start].spSteps)
putSteps(other,start,Array(16).fill(-1))
assert.equal(rms(render(other)),0)
assert.ok(rms(render(other,21))>.01)
assert.equal(position(other,start,1),null)
assert.equal(position(song,start,6).id,8)
assert.equal(position(song,start,8).id,1)
const sp=other.sample.sp
multi(sp,6,3)
assert.equal(sp.pads[24].slice,6)
assert.equal(sp.pads[29].tune,0)
assert.equal(sp.pads[31].tune,-5)
for(let i=0;i<32;i++){
 const hit=strike(other,audio,i)[0]
 assert.ok(rms(hit)>.002&&hit.every(Number.isFinite))
}
const base=strike(other,audio,0)[0]
assert.equal(strike(other,audio,8)[0].length,Math.ceil(base.length/2))
assert.equal(strike(other,audio,24)[0].length,Math.ceil(base.length/2))
const reverse=strike(other,audio,16)[0]
assert.ok(base.some((v,i)=>Math.abs(v-reverse[i])>.03))
for(const key of ['mix','decay','tone','start','end','tune']){
 const prev=sp.pads[0][key]
 sp.pads[0][key]={mix:20,decay:28,tone:13,start:30,end:63,tune:5}[key]
 const hit=strike(other,audio,0)[0]
 assert.ok(hit.some((v,k)=>Math.abs(v-base[k])>.005),key)
 sp.pads[0][key]=prev
}
for(const mode of ['vinyl','clean']){
 sp.mode=mode
 const hit=strike(other,audio,0)[0]
 assert.equal(hit.length,base.length)
 assert.ok(hit.some((v,i)=>Math.abs(v-base[i])>.005))
}
sp.mode='sp';sp.drive=0
voiceTest.select(other.sample,sp,0,0,16,other.bpm)
let x=0
for(let i=1;i<1000;i++){
 voiceTest.read(audio,i*other.bpm/(sr*15))
 const value=(voiceTest.left-x)/voiceTest.low+x
 if(i>100)assert.ok(Math.abs(value*2048-Math.round(value*2048))<.000001)
 x=voiceTest.left
}
let wavFile
global.self={postMessage({file}){if(file)wavFile=Buffer.from(file)}}
await import('../bounce.js')
self.onmessage({data:{state:song,audio,voice,preview:{lane:0,bar:start},region:-1}})
assert.equal(wavFile.length,44+frames(1)*4)
for(let i=0;i<edit.length;i++)assert.equal(wavFile.readInt16LE(44+4*i),Math.trunc(edit[i]*32766)||0)
if(process.argv[2]){
 self.onmessage({data:{state:song,audio,voice,region:2}})
 writeFileSync(process.argv[2],wavFile)
}
console.log('PASS | 32 pads, timing, reverse, all sliders, bank D, 12-bit, pitch, bypass, song copy, 48 kHz and sample-exact WAV')
