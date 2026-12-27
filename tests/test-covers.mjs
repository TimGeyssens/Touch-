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
const files=new Set()
for(const {id,name} of library){
 const art=sleeveFor(songs[id]().sample)
 assert.equal(art.id,id)
 assert.equal(art.name,name)
 assert.equal(art.src,'./covers/'+id+'.webp')
 const bytes=readFileSync(new URL('../'+art.src,import.meta.url))
 assert.equal(bytes.toString('ascii',8,12),'WEBP')
 files.add(bytes.toString('base64'))
 assert.deepEqual(sleeveFor({id:'custom',sourceId:id,name:'Eigen knip'}),art)
}
assert.equal(files.size,library.length)
for(const id of ['custom','soleil','__proto__','../test','unknown']){
 assert.equal(sleeveFor({id,name:library[0].name}),null)
}
assert.equal(sleeveFor({id:'custom',sourceId:'../test'}),null)
