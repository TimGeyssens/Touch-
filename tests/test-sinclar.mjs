import {sinclar} from '../sinclar.js'
import {readFileSync,writeFileSync} from 'node:fs'
import {Studio} from '../music.js'
import assert from 'node:assert/strict'
const get=id=>{
 let b=readFileSync('samples/'+id+'.wav'),n=b.readUInt16LE(22),data=b.indexOf('data')+8
 return [0,1].map(i=>Float32Array.from({length:(b.length-data)/(2*n)},(_,j)=>b.readInt16LE(data+2*(j*n+i%n))/32768))
}
const state=sinclar(),audio=get(state.sample.id),voice=get(state.vocal.id)[0]
import {sectionsFor} from '../addons.js'
import {songSteps,expandProject,barPattern} from '../music.js'
const frames=n=>Math.round(n*44100*240/state.bpm)
assert.equal(audio[0].length,frames(8))
assert.equal(voice.length,frames(8))
assert.equal(state.bpm,130)
assert.equal(songSteps(state),106*16)
assert.equal(state.clips[4].findIndex(Boolean),6)
assert.equal(state.vocal.on,false)
assert.deepEqual(expandProject(JSON.parse(JSON.stringify(state))),state)
for(const span of [1,2,4,6.625,7]){
 let bar=0
 for(const m of sectionsFor({...state,span})){
  assert.equal(m.start,bar)
  assert(Number.isInteger(m.bars)&&m.bars>0)
  bar+=m.bars
 }
 assert.equal(bar,span*16)
}
for(let i=0;i<106;i++){
 const b=state.bars[i]
 assert.equal(b.drums.length,12)
 assert(b.drums.every(row=>row.length===16))
 assert(b.vocal.part>=0&&b.vocal.part<8)
 if(state.clips[4][i]&&b.vocal.part===1)assert(state.clips[4][i+1]&&state.bars[i+1].vocal.part===2)
 assert(state.clips.some(row=>row[i]))
 assert(barPattern(state,0,i).every(n=>Number.isInteger(n)&&n>=0&&n<8))
}
function run(lane=-1,bar=10,change=()=>{},mode='play'){
 const studio=new Studio(44100),s=sinclar()
 s.fxOn=false
 if(lane>=0)s.solo[lane]=true
 change(s)
 studio.command({state:s,audio,voice,region:-1,run:true,seek:bar*16,preview:mode==='solo'?{lane,bar}:null})
 const v=new Float32Array(frames(1))
 studio.render(v,v.slice())
 assert(v.every(Number.isFinite))
 return v
}
const rms=v=>Math.sqrt(v.reduce((a,x)=>a+x*x,0)/v.length)
for(let i=0;i<5;i++){
 const x=run(i)
 console.log('lane',i,rms(x))
 assert(rms(x)>.003)
 assert.equal(rms(run(i,10,s=>s.mute[i]=true)),0)
 // An isolated bar has 2 ms ramps at cuts that a continuous vocal skips.
 assert.deepEqual(run(i,10,s=>s.mute[i]=true,'solo').slice(100,-100),x.slice(100,-100))
}
const filter=s=>s.bars[10].sampleFilter=[10,20]
for(let i=1;i<5;i++)assert.deepEqual(run(i),run(i,10,filter))
assert(rms(run(0,10,filter))<rms(run(0))*.75)
assert.deepEqual(run(0,10,s=>{filter(s);s.auto=false}),run(0))
global.self={postMessage({file}){
 if(!file)return
 assert.equal(file.byteLength,44+frames(106)*4)
 if(process.argv[2])writeFileSync(process.argv[2],Buffer.from(file))
}}
await import('../bounce.js')
self.onmessage({data:{state,audio,voice,region:-1}})
console.log('106 bars · full stereo bounce complete')
