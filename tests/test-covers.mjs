import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {sleeveFor} from '../view.js'
import {library} from '../music.js'
import {spDemo} from '../1200/demo.js'
import {lady} from '../lady.js'
import {zottegem} from '../zottegem.js'
import {sinclar} from '../sinclar.js'
import {hotForYou} from '../hot-for-you.js'

const songs={tenente:spDemo,chic:lady,discoshy:zottegem,elysees:sinclar,getitright:hotForYou}
const cuts={risobass:'discoshy',risobrass:'discoshy',risostrings:'discoshy',risocoro:'discoshy',pinoguitar:'tenente',pinowah:'tenente'}
const files=new Set()
for(const {id,name} of library){
 const release=cuts[id]||id
 const art=sleeveFor(songs[id]?songs[id]().sample:{id,name})
 assert.deepEqual(art,sleeveFor(songs[release]().sample))
 assert.equal(art.id,release)
 assert.equal(art.name,library.find(item=>item.id===release).name)
 assert.equal(art.src,'./covers/'+release+'.webp')
 const bytes=readFileSync(new URL('../'+art.src,import.meta.url))
 assert.equal(bytes.toString('ascii',8,12),'WEBP')
 files.add(bytes.toString('base64'))
 assert.deepEqual(sleeveFor({id:'custom',sourceId:id,name:'Eigen knip'}),art)
}
assert.equal(files.size,Object.keys(songs).length)
for(const id of ['custom','soleil','__proto__','../test','unknown']){
 assert.equal(sleeveFor({id,name:library[0].name}),null)
}
assert.equal(sleeveFor({id:'custom',sourceId:'../test'}),null)
