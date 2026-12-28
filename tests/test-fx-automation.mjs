import assert from 'node:assert/strict'
import {Studio,initial} from '../music.js'
import {writeProject,readProject} from '../project-file.js'
import {drawLine,base,writeCurve,Playback,targets,available,resolution as R} from '../automation.js'
import {copyRange,pasteRange,ALL} from '../arrange.js'
import {spDemo} from '../1200/demo.js'
import {enable} from '../4pole/programs.js'
import {ensure} from '../vocalist/programs.js'

const s=initial()
drawLine(s,'fx_verb',0,2*R,0,100)
assert.equal(s.bars[0].curves.fx_verb[R],50)
assert.equal(s.bars[1].curves.fx_verb[0],50)
assert.equal(s.bars[1].curves.fx_verb[R],100)
assert.equal(s.bars[2].curves,undefined)
drawLine(s,'juno_cutoff',2*R,0,90,10)
assert.equal(s.bars[1].curves.juno_cutoff[0],50)
drawLine(s,'level2',R-4,R,70,30,true)
assert.equal(s.bars[1].curves.level2[R],30)
drawLine(s,'tr_punch',2*R,3*R,25,75)
pasteRange(s,copyRange(s,2,0,1),2)
assert.deepEqual(Object.keys(s.bars[2].curves).sort(),['juno_cutoff','level2','tr_punch'])
pasteRange(s,copyRange(s,ALL,0,2),3)
assert.deepEqual(s.bars[3].curves,s.bars[0].curves)
assert.notEqual(s.bars[3].curves.fx_verb,s.bars[0].curves.fx_verb)
const play=new Playback(s)
play.select(1);play.update(24)
assert.equal(play.state.fx.verb,75);assert.equal(play.state.juno.cutoff,70)
play.select(2);play.update(32)
assert.equal(play.state.fx.verb,s.fx.verb)
play.select(5);play.update(80)
assert.equal(play.state.juno.cutoff,s.juno.cutoff)
const clone=readProject(writeProject(s)).state
assert.deepEqual(clone.bars[1].curves,s.bars[1].curves)
for(const bad of [{alien:Array(R+1).fill(10)},{fx_drive:[0]},{master:Array(R+1).fill(101)},{tr_tune2:['x']}]){
 clone.bars[0].curves=bad
 assert.throws(()=>writeProject(clone),/maat 1/)
}
const test=spDemo()
enable(test);ensure(test.vocal);test.comp.on=true;test.comp.link=false
const ids=Object.keys(targets).filter(id=>available(test,id))
assert(ids.length>=100)
for(const id of ids){
 assert(Number.isFinite(base(test,id)),id)
 drawLine(test,id,16*R,17*R,10,90)
}
const project=readProject(writeProject(test)).state,serialized=JSON.stringify(project)
const audio=Array.from([1,2],f=>Float32Array.from({length:22050},(_,i)=>.18*Math.sin(i*.065*f)))
const voice=audio[0]
function render(state,size,sr=44100,start=16*16){
 const v=new Studio(sr),l=new Float32Array(sr*3),r=l.slice()
 v.command({state,audio,voice,seek:start,run:true})
 for(let i=0;i<l.length;i+=size)v.render(l.subarray(i,i+size),r.subarray(i,i+size))
 assert(l.every(Number.isFinite)&&r.every(Number.isFinite))
 return [l,r]
}
const normal=render(project,128)
assert.deepEqual(normal,render(project,4096),'worklet and offline chunking')
assert.notDeepEqual(normal,render({...project,automationOff:true},128))
assert.equal(JSON.stringify(project),serialized)
render(project,256,48000)
const dry=initial(true)
dry.clips[0].fill(1);dry.fxOn=false
const control=render(dry,128,44100,0)
drawLine(dry,'master',0,R,0,0)
assert.deepEqual(render({...dry,automationOff:true},128,44100,0),control)
const live=new Studio(44100)
live.command({state:structuredClone(dry),audio,voice,run:true,seek:0})
const x=new Float32Array(4096)
live.render(x,x.slice());assert(x.every(v=>v===0))
live.command({curves:[[0,undefined]]})
live.render(x,x.slice());assert(x.some(v=>Math.abs(v)>.001))
writeCurve(dry,0,'master',null)
assert.equal(dry.bars[0].curves,undefined)
assert.deepEqual(render(dry,128,44100,0),control)
console.log('PASS | automation intervals, reverse drag, overdub, copy, validation, seeking, bypass, project isolation, real-time and WAV parity')
