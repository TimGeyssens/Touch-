import assert from 'node:assert/strict'
import {pronto} from '../pronto.js'
import {Studio,initial,expandProject} from '../music.js'
import {amount,ramp,shape,drawPoint,Sweep} from '../sweep.js'
const sr=44100
const rms=x=>Math.sqrt(x.reduce((a,f)=>a+f*f,0)/x.length)
const song=pronto()
assert.equal(song.bars[51].sweep[0],0)
assert.equal(song.bars[55].sweep[4],86)
assert.equal(song.bars[56].sweep,undefined)
assert.equal(amount([-40,0,10,20,30],.125),-20)
assert.equal(amount([1,2,3,4,5],1),5)
assert.equal(amount(undefined,.2),0)
const legacy=initial()
delete legacy.tr.punch;delete legacy.filterFX
expandProject(legacy)
assert.equal(legacy.tr.punch,0)
assert.equal(legacy.filterFX.on,false)
for(const name of ['open','close','thin','bass','wah']){
 shape(legacy,2,4,name)
 assert.ok(legacy.filterFX.on)
 for(let bar=2;bar<5;bar++)assert.equal(legacy.bars[bar].sweep[4],legacy.bars[bar+1].sweep[0])
}
drawPoint(legacy,2,4,4,88)
drawPoint(legacy,2,4,16,-14)
assert.equal(legacy.bars[2].sweep[4],88)
assert.equal(legacy.bars[3].sweep[0],88)
assert.equal(legacy.bars[5].sweep[4],-14)
assert.equal(legacy.bars[6].sweep,undefined)
shape(legacy,2,4,'clear')
assert.ok(legacy.bars.every(b=>!b.sweep))
function response(hz,level){
 const sweep=new Sweep(sr),out=new Float32Array(sr/4)
 sweep.tune(level,34,true)
 for(let i=0;i<out.length;i++){
  sweep.process(Math.sin(2*Math.PI*hz*i/sr),0)
  assert.equal(sweep.right,0)
  out[i]=sweep.left
 }
 sweep.clear()
 assert.equal(sweep.wet,0)
 return rms(out.subarray(1000))
}
assert.ok(response(65,-100)>.65 && response(3000,-100)<.01)
assert.ok(response(65,90)<.01 && response(7000,90)>.65)
const tone=Float32Array.from({length:sr},(_,i)=>.33*Math.sin(2*Math.PI*800*i/sr))
const audio=[tone,tone],voice=tone
function listen(lane,route='music',power=true,punch=79,preview=null){
 const state=pronto()
 state.solo[lane]=true
 state.tr.punch=punch
 state.tr.solo[0]=true
 ramp(state,16,2,88,88)
 state.filterFX={on:power,target:route,res:43}
 const engine=new Studio(sr),left=new Float32Array(21000)
 engine.command({state,audio,voice,seek:16*16,run:true,preview,region:-1})
 engine.render(left,left.slice())
 assert(left.every(Number.isFinite))
 return left
}
const dry=listen(1,'music',false)
assert.deepEqual(listen(1),dry)
assert.ok(rms(listen(1,'mix'))<rms(dry)*.25)
assert.deepEqual(listen(4),listen(4,'music',false))
assert.ok(rms(listen(4,'vocal'))<rms(listen(4))*.5)
assert.ok(rms(listen(0,'sample'))<rms(listen(0,'sample',false))*.4)
const before=listen(1,'music',false,0)
assert.ok(rms(dry.slice(1100,6800))>rms(before.slice(1100,6800))*1.15)
assert.ok(rms(dry.slice(16500))<rms(before.slice(16500))*.65)
assert.deepEqual(listen(1,'music',true,79,{bar:16,bars:2,mix:true}),dry)
const loop=new Studio(sr)
loop.command({state:song,audio,voice,seek:48*16,run:true,region:-1,preview:{mix:true,bar:48,bars:8}})
const x=new Float32Array(Math.ceil(8*sr*240/song.bpm)+4000)
loop.render(x,x.slice())
assert.ok(loop.pos>48*16&&loop.pos<48*16+1)
assert.ok(x.every(Number.isFinite)&&rms(x)>.01)
loop.seek(56*16);assert.equal(loop.sweep.wet,0)
console.log('Kick envelope, stereo response, routing, mix loop, edit boundaries and legacy projects OK')
