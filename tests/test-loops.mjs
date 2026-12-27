import {suggestLoop} from '../detect.js'
import {initial,library,canLoadSample} from '../music.js'
import {fillSamples} from '../view.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const ids=['tenente','chic','discoshy','elysees','getitright']
assert.deepEqual(library.map(x=>x.id),ids)
assert.equal(initial(true).sample.id,'tenente')
assert.equal(initial(true).sample.bars,4)
assert.equal(canLoadSample('unknown'),false)
const archived=['riviera','belleville','brass','lune','mirage','satellite','soleil']
globalThis.Option=class {constructor(text,value){this.textContent=text;this.value=value}}
const select={dataset:{},replaceChildren(...opts){this.options=opts}}
for(const id of [...archived,'custom',...ids]){
 fillSamples(select,{id,name:'Mijn opname'})
 assert.equal(select.value,id)
 assert.deepEqual(select.options.filter(o=>!o.hidden&&!o.disabled).map(o=>o.value),
   id==='custom'?['custom',...ids]:ids)
 if(id==='custom')continue
 assert.ok(canLoadSample(id))
 if(archived.includes(id))assert.equal(readFileSync('samples/'+id+'.wav').toString('ascii',0,4),'RIFF')
}
for(const item of library){
 const b=readFileSync('samples/'+item.id+'.wav'),x=Float32Array.from({length:(b.length-44)/4},(_,j)=>b.readInt16LE(44+4*j)/32768)
 const loop=suggestLoop([x],126)
 console.log(item.name,loop)
 assert.equal(loop.bpm,item.id==='discoshy'?120:item.id==='elysees'?130:['chic','getitright'].includes(item.id)?126:124)
 assert.equal(loop.bars,item.bars)
}
