import {suggestLoop} from '../detect.js'
import {library} from '../music.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
for(const item of library){
 const b=readFileSync('samples/'+item.id+'.wav'),x=Float32Array.from({length:(b.length-44)/4},(_,j)=>b.readInt16LE(44+4*j)/32768)
 const loop=suggestLoop([x],126)
 console.log(item.name,loop)
 assert.equal(loop.bpm,item.id==='elysees'?130:['soleil','chic'].includes(item.id)?126:124)
 assert.equal(loop.bars,item.bars)
}
