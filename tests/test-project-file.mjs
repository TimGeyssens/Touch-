import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {initial,Studio,expandProject} from '../music.js'
import {spDemo} from '../1200/demo.js'
import {hotForYou} from '../hot-for-you.js'
import {lady} from '../lady.js'
import {sinclar} from '../sinclar.js'
import {zottegem,shortDust} from '../zottegem.js'
import {enable,setPattern,storePatch,setValue} from '../4pole/programs.js'
import {recall,store,chooseVariation,programs} from '../vocalist/programs.js'
import {sourceKey,writeProject,readProject,clipWave,maxBytes} from '../project-file.js'
import {copyRange,pasteRange,ALL} from '../arrange.js'

for(const build of [initial,()=>initial(true),lady,spDemo,hotForYou,sinclar,shortDust,zottegem]){
 const s=build()
 const doc=writeProject(s)
 assert.ok(doc.length<150000)
 assert.ok(!doc.includes('data:audio'))
 const p=expandProject(readProject(doc).state)
 assert.deepEqual(p,JSON.parse(JSON.stringify(s)))
}
const s=spDemo()
s.name='À côté · ループ & "swing"'
s.sample.sp.mode='vinyl'
s.sample.other={order:s.sample.order.slice(),reverse:false,local:s.bars.map(b=>b.slices||null),steps:s.bars.map(b=>b.spSteps||null),sp:structuredClone(s.sample.sp),pitch:-1}
s.junoBank=Array(8).fill(null)
s.junoBank[3]={name:'Mijn pad',sound:{...s.juno}}
const f=enable(s)
setValue(f,'cutoff',103);storePatch(f,5);setPattern(s.bars[17],[0,2,4,6])
for(let n=1;n<=programs.length;n++){
 recall(s.vocal,n);chooseVariation(s.vocal,2);store(s.vocal,n,'Koor '+n)
}
s.level[1]=68;s.mute[3]=true;s.solo[1]=true;s.solo[0]=true
s.solo[4]=true
s.span=2
s.bars[96].vocal.keys=[0,3,7]
pasteRange(s,copyRange(s,ALL,16,3),0,3)
const json=writeProject(s)
const copy=readProject(json).state
assert.deepEqual(copy,JSON.parse(JSON.stringify(s)))
const wav=(id,ch)=>{
 const bytes=readFileSync('samples/'+id+'.wav')
 return Array.from({length:ch},(_,c)=>Float32Array.from({length:(bytes.length-44)/2/ch},(_,i)=>bytes.readInt16LE(44+2*(ch*i+c))/32768))
}
const audio=wav(s.sample.id,2),voice=wav(s.vocal.id,1)[0]
function preview(state){
 const v=new Studio(44100)
 v.command({state,audio,voice,seek:0,run:true,region:-1})
 const x=new Float32Array(2*44100),y=x.slice()
 v.render(x,y)
 assert(x.every(Number.isFinite)&&x.some(n=>n>.01))
 return [x,y]
}
assert.deepEqual(preview(copy),preview(s))
const custom=initial(true)
for(const k of ['sample','vocal'])custom[k].id='custom'
const source=[Float32Array.from([0,.233,-.99,.001]),Float32Array.from([1,-.01,-.8,.008])]
const key=await sourceKey(source)
const files={sample:key,vocal:await sourceKey(source.slice(0,1))}
assert.deepEqual(readProject(writeProject(custom,files)).assets,files)
assert.throws(()=>writeProject(custom))
assert.notEqual(key,await sourceKey(source.slice().reverse()))
for(const channels of [source.slice(0,1),source]){
 const data=new DataView(clipWave(channels))
 assert.equal(data.getUint16(20,true),3)
 assert.equal(data.getUint16(22,true),channels.length)
 assert.equal(data.getUint32(24,true),44100)
 const decoded=channels.map((a,c)=>a.map((_,i)=>data.getFloat32(44+4*(i*channels.length+c),true)))
 assert.equal(await sourceKey(decoded),await sourceKey(channels))
}
for(const bad of ['',null,'not json','{"format":"touche-arrangement","version":2}','z'.repeat(maxBytes+1)])assert.throws(()=>readProject(bad))
for(const mutate of [s=>s.bars=[],s=>s.clips[2].pop(),s=>s.bpm=-3,s=>s.span=0,s=>s.juno=null,s=>s.sample.id='bad',
 s=>s.bars[0].sweep=[1],s=>s.vocal.vhm.patches=[],s=>s.sample.sp.pads.pop(),s=>s.bars[2].acid.slide[0]=28,
 s=>s.filterFX.target='bad',s=>s.bars[0].drums=[],s=>s.vocal.bars=0,s=>s.markers[0].start=12]){
 const obj=JSON.parse(json);mutate(obj.project);assert.throws(()=>readProject(JSON.stringify(obj)))
}
console.log('PASS | All demos and blank project, MIDI and effect banks, hidden bars, simultaneous solo, audio-free document, source fingerprints, exact playback and bad files')
