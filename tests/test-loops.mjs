import {suggestLoop} from '../detect.js'
import {initial,library,canLoadSample} from '../music.js'
import {fillSamples} from '../view.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const basic=['tenente','chic','discoshy','elysees','getitright']
const cuts=['risobass','risobrass','risostrings','risocoro','pinoguitar','pinowah']
const ids=[...basic,...cuts]
assert.deepEqual(library.map(x=>x.id),ids)
assert.equal(initial(true).sample.id,'tenente')
assert.equal(initial(true).sample.bars,4)
assert.equal(canLoadSample('unknown'),false)
const archived=['riviera','belleville','brass','lune','mirage','satellite','soleil']
globalThis.Option=class {constructor(text,value){this.textContent=text;this.value=value}}
const ownerDocument={createElement(type){
 assert.equal(type,'optgroup')
 return {options:[],append(opt){this.options.push(opt)}}
}}
const select={ownerDocument,dataset:{},replaceChildren(...opts){
 const groups=opts.filter(x=>x.options)
 assert.deepEqual(groups.map(g=>g.label),['Basisloops','Italo disco'])
 assert.deepEqual(groups[1].options.map(x=>x.value),cuts)
 this.options=opts.flatMap(x=>x.options||[x])
}}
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
 assert.equal(loop.bpm,item.id==='discoshy'||item.id.startsWith('riso')?120:item.id==='elysees'?130:['chic','getitright'].includes(item.id)?126:124)
 assert.equal(loop.bars,item.bars)
}
