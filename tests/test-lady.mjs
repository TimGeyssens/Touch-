import {lady} from '../lady.js'
import {readFileSync,writeFileSync} from 'node:fs'
import {Studio} from '../music.js'
import assert from 'node:assert/strict'
const get=id=>{
 let b=readFileSync('samples/'+id+'.wav'),n=b.readUInt16LE(22),data=b.indexOf('data')+8
 return [0,1].map(i=>Float32Array.from({length:(b.length-data)/(2*n)},(_,j)=>b.readInt16LE(data+2*(j*n+i%n))/32768))
}
const state=lady(),audio=get(state.sample.id),voice=get(state.vocal.id)[0]
assert.equal(state.sample.id,'chic')
assert.equal(state.vocal.id,'ladyline')
assert.equal(state.vocal.on,false)
assert.equal(audio[0].length,8*84000)
assert.equal(voice.length,2*84000)
assert.equal(state.clips[4].findIndex(Boolean),12)
assert(state.bars.every(b=>b.vocal.part<state.vocal.bars))
const starts=[12,44,76,92,108]
assert.deepEqual(state.clips[4].flatMap((v,i)=>v?[i]:[]),starts.flatMap(i=>[i,i+1]))
for(const i of starts){
 assert.deepEqual(state.bars.slice(i,i+2).map(b=>b.vocal.part),[0,1])
}
const phrase=new Studio(44100)
const dry=lady()
dry.fxOn=false;dry.solo[4]=true;dry.auto=false
for(const bar of starts){
 phrase.command({state:dry,audio,voice,region:-1,run:true,seek:bar*16})
 const l=new Float32Array(voice.length)
 phrase.render(l,l.slice())
 const gain=(dry.level[4]/100)**1.35*1.04
 // Check both sides of the barline, including the consonants spanning it.
 for(let j=83700;j<84300;j++){
  const x=voice[j]*gain
  assert(Math.abs(l[j]-x/(1+.63*Math.abs(x))*dry.master*.0146)<.00015,'broken vocal seam at '+bar+' / '+j)
 }
}
function check(lane,bar=12,dry=false){
 const v=new Studio(44100),s=lady()
 s.vocal.on=!dry
 v.command({state:s,audio,voice,preview:{lane,bar},region:-1,run:true,seek:bar*16,repeat:false})
 const left=new Float32Array(2*44100)
 v.render(left,new Float32Array(left.length))
 assert(left.every(isFinite))
 const rms=Math.sqrt(left.reduce((a,b)=>a+b*b,0)/left.length)
 console.log(lane,rms)
 assert(rms>.003)
 return left
}
for(let i=0;i<5;i++)check(i)
assert.notDeepEqual(check(4),check(4,12,true))
global.self={postMessage({file}){if(file){assert.equal(file.byteLength,37632044);if(process.argv[2])writeFileSync(process.argv[2],Buffer.from(file))}}}
await import('../bounce.js')
self.onmessage({data:{state,audio,voice,region:-1}})
console.log('Full bounce complete')
