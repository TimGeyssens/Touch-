import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Studio,initial,initSample,library,barPattern} from '../music.js'
import {italo,releaseFor,sampleMeta} from '../records.js'
import {sleeveFor} from '../view.js'
import {readProject,writeProject} from '../project-file.js'
import {program,effectiveSteps} from '../1200/voice.js'

const sr=44100
const expected={risobass:2,risobrass:4,risostrings:1,risocoro:1,pinoguitar:4,pinowah:1}
assert.deepEqual(italo.map(x=>x.id),Object.keys(expected))
assert.equal(new Set(library.map(x=>x.id)).size,library.length)
for(const {id,bars} of italo){
 const record=releaseFor(id)
 const audioFile=readFileSync('samples/'+id+'.wav')
 const bpm=id.startsWith('riso')?120:124
 assert.equal(expected[id],bars)
 assert.equal(record.bpm,bpm)
 assert.equal(record.id,bpm===120?'discoshy':'tenente')
 assert.equal(audioFile.readUInt16LE(22),2)
 assert.equal(audioFile.readUInt32LE(24),sr)
 assert.equal(audioFile.readUInt16LE(34),16)
 const frames=Math.round(bars*240*sr/bpm)
 assert.equal(audioFile.length,44+frames*4)
 const audio=[0,1].map(side=>Float32Array.from({length:frames},(_,n)=>audioFile.readInt16LE(44+4*n+side*2)/32768))
 for(const ch of audio){
  assert(Math.abs(ch[0])<.001&&Math.abs(ch.at(-1))<.001)
  assert(ch.every(v=>Math.abs(v)<.95))
  const rms=Math.sqrt(ch.reduce((v,s)=>v+s*s,0)/ch.length)
  assert(rms>.085&&rms<.27,id+' level')
 }
 const s=initial(true)
 s.sample={...initSample(),...library.find(t=>t.id===id)}
 s.clips[0].fill(1);s.bpm=127
 assert(sampleMeta(s.sample).includes(bpm+' BPM'))
 assert.deepEqual(sleeveFor(s.sample),sleeveFor({id:'custom',sourceId:id}))
 assert.equal(barPattern(s,0,0).length,8/bars)
 for(const advanced of [false,true]){
  if(advanced){s.sample.sp=program();s.sample.sp.enabled=true}
  const state=readProject(writeProject(s)).state
  assert.equal(state.sample.id,id)
  assert.equal(sleeveFor(state.sample).id,record.id)
  assert.equal(effectiveSteps(state,0).length,16)
  const v=new Studio(sr)
  v.command({state,audio,run:true,seek:0})
  const out=new Float32Array(16384)
  v.render(out,out.slice())
  assert(out.every(Number.isFinite)&&out.some(x=>Math.abs(x)>.01),id)
 }
}
console.log('PASS | 6 Italo cuts, exact lengths, headroom, clean seams, release art, arrangement roundtrip and both samplers')
