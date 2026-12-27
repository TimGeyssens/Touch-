import assert from 'node:assert/strict'
import {copyRange,pasteRange,ALL,FILTER} from '../arrange.js'
import {initial,barPattern} from '../music.js'
import {zottegem} from '../zottegem.js'
import {spDemo} from '../1200/demo.js'
import {hotForYou} from '../hot-for-you.js'
import {setPattern} from '../4pole/programs.js'

const s=zottegem()
setPattern(s.bars[52],[0,2,6,9])
s.bars[52].vocal.keys=[1,4,8]
s.bars[52].sampleFilter=[5,88]
s.bars[53].spSteps=[5,...Array(15).fill(-1)]
s.bars[52].juno.notes={1:[52,57,65]}
s.bars[52].acid.bank=7
s.bars[52].acid.rests=Array(16).fill(45)
s.bars[54].sweep=[-25,-18,-12,-6,0]
s.bars[60].sweep=[0,5,10,15,20]
s.bars[60].poleSteps=Array(16).fill(1)
s.clips[3][53]=0
const prior=structuredClone(s)
const clip=copyRange(s,ALL,52,5)
pasteRange(s,clip,54,3)
for(let offset=0;offset<15;offset++){
 const src=52+offset%5,dst=54+offset
 for(let track=0;track<5;track++){
  assert.equal(s.clips[track][dst],prior.clips[track][src])
  assert.deepEqual(barPattern(s,track,dst),barPattern(prior,track,src))
 }
 for(const k of ['filter','sweep','sampleFilter','spSteps','poleSteps'])
  assert.deepEqual(s.bars[dst][k],prior.bars[src][k])
}
s.bars[54].juno.notes[1][0]=42
s.bars[54].vocal.keys[0]=10
s.bars[59].sampleFilter[0]=12
s.bars[55].spSteps[0]=0
assert.equal(s.bars[59].juno.notes[1][0],52)
assert.equal(s.bars[64].vocal.keys[0],1)
assert.equal(s.bars[54].sampleFilter[0],5)
assert.equal(s.bars[60].spSteps[0],5)
assert.deepEqual(s.bars.slice(0,54),prior.bars.slice(0,54))
assert.deepEqual(s.bars.slice(69),prior.bars.slice(69))
assert.deepEqual(s.markers,prior.markers)
assert.deepEqual(s.fx,prior.fx)

for(const track of [0,1,2,3,4,FILTER]){
 const next=structuredClone(prior)
 const data=copyRange(next,track,52,4)
 pasteRange(next,data,57)
 for(let i=0;i<4;i++){
  const src=52+i,dst=57+i,b=next.bars[dst]
  for(let lane=0;lane<5;lane++){
   const j=lane===track?src:dst
   assert.equal(next.clips[lane][dst],prior.clips[lane][j])
   assert.deepEqual(barPattern(next,lane,dst),barPattern(prior,lane,j))
  }
  for(const name of ['filter','sweep','poleSteps'])assert.deepEqual(b[name],prior.bars[track===FILTER?src:dst][name])
  for(const name of ['spSteps','sampleFilter'])assert.deepEqual(b[name],prior.bars[track===0?src:dst][name])
 }
}
const sp=spDemo()
pasteRange(sp,copyRange(sp,0,16,2),1)
assert.deepEqual(sp.bars[1].spSteps,sp.bars[16].spSteps)
assert.deepEqual(barPattern(sp,0,2),barPattern(sp,0,17))
const pop=hotForYou()
pasteRange(pop,copyRange(pop,4,31,1),2)
assert.deepEqual(pop.bars[2].vocal,pop.bars[31].vocal)
const base=initial()
pasteRange(base,copyRange(base,1,0,1),31)
assert.deepEqual(barPattern(base,1,31),barPattern(base,1,0))
for(const n of [1,2,3,7,11,16,32,63,106,112]){
 const f=copyRange(s,ALL,0,n)
 pasteRange(s,f,112-n)
}
const untouched=structuredClone(base)
for(const n of [0,-1,2.1,33,Infinity,NaN])assert.throws(()=>copyRange(base,ALL,0,n))
for(const [to,repeat] of [[-1,1],[0,0],[1,.5],[28,1],[0,7],[32,1]])assert.throws(()=>pasteRange(base,clip,to,repeat))
assert.deepEqual(untouched,base)
console.log('PASS | 6 lanes, editable patterns, inactive clips, filter automation, adjacent and overlapping ranges, repeats, boundaries')
