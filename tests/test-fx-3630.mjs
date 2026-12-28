import assert from 'node:assert/strict'
import {Compressor3630,compressor,asValue,asPercent,controls,validCompressor} from '../3630/compressor.js'
import {Studio,initial,expandProject} from '../music.js'
import {readProject,writeProject} from '../project-file.js'

const sr=44100
for(const k in controls)for(const pct of [0,5,50,82,100]){
 assert.ok(Math.abs(asPercent(k,asValue(k,pct))-pct)<1e-8)
}
const mono=(p={},opts={})=>{
 const d=new Compressor3630(sr),c=compressor(1,true)
 for(const ch of c.channels)Object.assign(ch,{attack:1,threshold:-20,ratio:4,output:0},p)
 d.configure({...c,mix:100,...opts},true)
 return d
}
function settle(d,l=1,r=.02,k=0,frames=sr/4){
 for(let i=0;i<frames;i++)d.process(l,r,k)
 return [d.left,d.right]
}
const linked=mono()
const [l,r]=settle(linked)
assert(Math.abs(20*Math.log10(l)+15)<.01)
assert(Math.abs(r/.02-l)<1e-9)
const [a,b]=linked.meter()
assert.equal(a[0],b[0]);assert(a[0]>14.9)
assert.equal(linked.meter()[0][0],0)
const independent=mono({},{link:false})
assert.equal(settle(independent)[1],.02)
assert.equal(independent.meter()[1][0],0)
assert.equal(settle(mono({bypass:true}))[0],1)
assert.equal(settle(mono({},{mix:0}))[0],1)
const parallel=settle(mono({},{mix:50}))[0]
assert(Math.abs(parallel-(1+l)/2)<1e-6)
assert.equal(settle(mono({ratio:1}))[0],1)
assert(settle(mono({ratio:21}))[0]<.101)
assert(settle(mono({soft:true}),.1)[0]<settle(mono({soft:false}),.1)[0])
assert(settle(mono({gate:-20,rate:20}),.01,.01)[0]<.00001)
assert(settle(mono({attack:180}),1,.02,0,500)[0]>settle(mono({attack:.1}),1,.02,0,500)[0])
assert.deepEqual(settle(mono({rms:true,attack:200,release:3000})),settle(mono({rms:true,attack:.1,release:50})))
const fast=mono({release:50}),slow=mono({release:2000})
for(const d of [fast,slow])settle(d)
assert(settle(fast,.05,.05)[0]>settle(slow,.05,.05)[0]*3)
assert.equal(settle(mono({},{source:'kick'}))[0],1)
assert.equal(settle(mono({},{source:'kick'}),1,.02,1)[0],l)
for(const idx of [0,1,2,3])assert(validCompressor(compressor(idx)))
const s=initial(true),samples=[new Float32Array(sr).fill(.14),new Float32Array(sr).fill(.11)]
s.bars[0].drums[0][0]=2;s.bars[0].drums[2][4]=2;s.clips[0][0]=1
s.fx.pump=0;s.comp=compressor(1,true);s.comp.source='kick'
const test=(state)=>{
 const v=new Studio(sr),x=new Float32Array(sr),y=x.slice()
 v.command({state,audio:samples,run:true,seek:0});v.render(x,y)
 return [x,v.compressor.meter()]
}
const [external,met]=test(s)
assert(met[0][0]>2)
assert.notDeepEqual(external,test({...s,comp:compressor()})[0])
s.tr.mute[0]=true
assert.equal(test(s)[1][0][0],0,'muted kick and active clap must not trigger the key')
s.tr.mute[0]=false;s.solo[1]=true
assert.deepEqual(test(s)[0],test({...s,comp:compressor()})[0],'external key keeps drums dry')
s.comp.source='mix'
assert.notDeepEqual(test(s)[0],test({...s,comp:compressor()})[0])
s.fxOn=false
assert.deepEqual(test(s)[0],test({...s,comp:compressor()})[0])
delete s.comp
const old=readProject(writeProject(s)).state
assert.equal(expandProject(old).comp.on,false)
s.comp=compressor(1,true)
s.comp.channels[1].attack=-.01
assert.throws(()=>writeProject(s),/3630/)
console.log('PASS | 3630 dynamics, RMS and peak, link and dual mono, gate, knee, dry/wet, kick and master routing, old projects')
