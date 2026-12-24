import {pronto} from '../pronto.js'
import {readFileSync,writeFileSync} from 'node:fs'
import {Studio} from '../music.js'
import assert from 'node:assert/strict'
const get=id=>{
 let b=readFileSync('samples/'+id+'.wav'),n=b.readUInt16LE(22),data=b.indexOf('data')+8
 return [0,1].map(i=>Float32Array.from({length:(b.length-data)/(2*n)},(_,j)=>b.readInt16LE(data+2*(j*n+i%n))/32768))
}
const state=pronto(),audio=get(state.sample.id),voice=get(state.vocal.id)[0]
import {sectionsFor} from '../addons.js'
import {songSteps,expandProject,barPattern,notesAt} from '../music.js'
const frames=n=>Math.round(n*44100*240/state.bpm)
assert.equal(audio[0].length,frames(4))
assert.equal(voice.length,frames(8))
assert.equal(state.bpm,124)
assert.equal(songSteps(state),96*16)
assert.equal(state.clips[4].findIndex(Boolean),8)
assert.equal(state.vocal.on,false)
assert.deepEqual(expandProject(JSON.parse(JSON.stringify(state))),state)
let count=0
for(const section of sectionsFor(state)){
 assert.equal(section.start,count)
 count+=section.bars
}
assert.equal(count,96)
for(let i=0;i<96;i++){
 const b=state.bars[i]
 assert.equal(b.drums.length,12)
 assert(b.drums.every(row=>row.length===16))
 assert(b.vocal.part>=0&&b.vocal.part<8)
 if(state.clips[4][i]&&b.vocal.part===1)assert(state.clips[4][i+1]&&state.bars[i+1].vocal.part===2)
 if(state.clips[4][i]&&b.vocal.part===2)assert(state.clips[4][i-1]&&state.bars[i-1].vocal.part===1)
 assert(state.clips.some(row=>row[i]),'silent bar '+i)
 assert(barPattern(state,0,i).length===2)
 assert(barPattern(state,0,i).every(n=>Number.isInteger(n)&&n>=0&&n<8))
 assert(b.juno.pattern.every((v,k)=>!v||notesAt(b.juno,k).every(Number.isFinite)))
}
const rms=v=>Math.sqrt(v.reduce((a,x)=>a+x*x,0)/v.length)
function play(i,mute=false,preview=null){
 const engine=new Studio(44100),s=pronto()
 s.solo[i]=true;s.mute[i]=mute
 const left=new Float32Array(frames(1))
 engine.command({state:s,audio,voice,region:-1,run:true,seek:16*16,preview})
 engine.render(left,left.slice())
 assert(left.every(Number.isFinite))
 return left
}
for(let i=0;i<5;i++){
 const x=play(i)
 console.log('lane',i,rms(x))
 assert(rms(x)>.003)
 assert.equal(rms(play(i,true)),0)
 assert.deepEqual(play(i,true,{lane:i,bar:16}),x)
}
global.self={postMessage({file}){
 if(!file)return
 assert.equal(file.byteLength,44+frames(96)*4)
 if(process.argv[2])writeFileSync(process.argv[2],Buffer.from(file))
}}
await import('../bounce.js')
self.onmessage({data:{state,audio,voice,region:-1}})
console.log('96 bars · stereo bounce complete')
