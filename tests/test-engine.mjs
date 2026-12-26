import { Studio, initial, songSteps } from '../music.js'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const buf=readFileSync('samples/'+initial().sample.id+'.wav')
const sample=[0,1].map(i=>Float32Array.from({length:(buf.length-44)/4},(_,j)=>buf.readInt16LE(44+j*4+2*i)/32768))
const sr=44100
let state=initial()
function render(st,sec,p=0,save=false){
 const v=new Studio(sr);v.audio=sample;v.set(st);v.seek(p);v.run=true
 const L=new Float32Array(128),R=L.slice()
 let max=0,ss=0,n=0,clips=0,pcm=save?new Int16Array(sr*sec*2):null,stereo=0
 const start=performance.now()
 while(v.run&&n<sec*sr){
  v.render(L,R)
  for(let i=0;i<L.length;i++){
   const a=L[i],b=R[i]
   assert.ok(isFinite(a)&&isFinite(b));max=Math.max(max,Math.abs(a),Math.abs(b));ss+=a*a+b*b
   if(Math.abs(a)>.99||Math.abs(b)>.99)clips++
   stereo+=Math.abs(a-b)
   if(save){pcm[n*2]=a*32767;pcm[n*2+1]=b*32767}
   n++
  }
 }
 console.log('rms',Math.sqrt(ss/(2*n)).toFixed(3),'peak',max.toFixed(3),'stereo',(stereo/n).toFixed(3),'clips',clips,'length',n/sr,'cost',Math.round(performance.now()-start))
 if(save)writeFileSync(save,Buffer.from(pcm.buffer))
 return {ss,n,clips,stereo}
}
for(let i=0;i<4;i++){let s=initial();s.solo[i]=true;assert.ok(render(s,6,128).ss>100)}
let s=initial();s.mute.fill(true);assert.equal(render(s,4).ss,0)
const res=render(state,65,0,process.argv[2])
assert.equal(res.clips,0)
assert.ok(res.stereo/res.n>.03)
assert.ok(Math.abs(res.n/sr-songSteps(state)*15/state.bpm)<.005)
let extreme=initial();for(const k in extreme.fx)extreme.fx[k]=100
extreme.bpm=178;extreme.acid.res=100;extreme.sample.pitch=12;extreme.sample.reverse=true
render(extreme,10,160)


// The new in-editor cue is temporary and uses the same engine as the real mix.
const {expandProject,barPattern,writeBar,sliceAt}=await import('../music.js')
function cueRender(state,lane,bar,duration=2.15){
 const v=new Studio(sr)
 v.command({state,audio:sample,preview:{lane,bar},region:3,run:true,seek:bar*16,repeat:false})
 const left=new Float32Array(Math.round(sr*duration))
 v.render(left,new Float32Array(left.length))
 assert.ok(v.run&&v.pos>=bar*16&&v.pos<(bar+1)*16)
 assert.ok(Math.abs((v.pos-bar*16)-(duration*state.bpm/15)%16)<.00001)
 assert.ok(left.every(Number.isFinite))
 return left
}
for(const lane of [0,1,2,3]){
 const state=initial(),reference=cueRender(state,lane,0)
 assert.ok(reference.some(n=>Math.abs(n)>.01))
 state.mute.fill(true);state.solo[(lane+1)%4]=true;state.clips[lane][0]=0
 const before=JSON.stringify(state)
 assert.deepEqual(cueRender(state,lane,0),reference)
 assert.equal(JSON.stringify(state),before)
 const other=barPattern(state,lane,1)
 const first=barPattern(state,lane,0)
 if(lane===0)first.fill(7)
 if(lane===1)first.forEach(r=>r.fill(0))
 if(lane===2)first.pattern.fill(0)
 if(lane===3)first.pitch.fill(null)
 writeBar(state,lane,0,first)
 const result=cueRender(state,lane,0)
 assert.ok(result.some((v,i)=>v!==reference[i]))
 if(lane!==0)assert.ok(result.every(v=>v===0))
 assert.deepEqual(barPattern(state,lane,1),other)
 assert.deepEqual(barPattern(JSON.parse(JSON.stringify(state)),lane,0),first)
 state.span=4
 const last=cueRender(state,lane,63)
 assert.ok(last.some(n=>n!==0))
}
const legacy={span:2,clips:Array.from({length:4},()=>[1,0,1,0,1,1,0,0,1,1,1,1,0,0,1,0]),drums:state.bars[5].drums,
 juno:{...state.juno,pattern:state.bars[0].juno.pattern,chords:['Am9','D9','Gmaj7','Em7']},acid:{...state.acid,...state.bars[0].acid}}
const project=expandProject(legacy)
assert.deepEqual(project.clips[2].slice(0,8),[1,1,0,0,1,1,0,0])
assert.equal(project.bars[5].juno.chord,'D9')
assert.notEqual(project.bars[3].acid.pitch,project.bars[4].acid.pitch)
assert.equal(sliceAt(state,1,3),3)
console.log('PASS | 4 exclusive bar loops, live pattern isolation, legacy expansion, 64 bars and round trip')
