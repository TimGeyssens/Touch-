import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {hotForYou,vocalNames} from '../hot-for-you.js'
import {Studio,barPattern,writeBar,songSteps,expandProject,notesAt} from '../music.js'
import {sectionsFor} from '../addons.js'
import {effectiveSteps,position} from '../1200/voice.js'

const s=hotForYou(),bar=84000
assert.equal(s.bpm,126)
assert.equal(songSteps(s),112*16)
assert.equal(s.clips.length,5)
assert.equal(s.sample.id,'getitright')
assert.equal(s.vocal.id,'hotforyou')
assert.equal(vocalNames.length,s.vocal.bars)
assert.ok(s.sample.sp.enabled&&s.auto&&s.filterFX.on)
assert.deepEqual(expandProject(JSON.parse(JSON.stringify(s))),s)
assert.deepEqual(sectionsFor(s).filter(a=>a.name.startsWith('Drop')).map(a=>a.start),[32,80])
const parts=new Set(),pauses=[]
for(const [i,b] of s.bars.entries()){
 assert(s.clips.some(c=>c[i]))
 if(s.clips[4][i])parts.add(b.vocal.part)
 if(s.clips[0][i]){
  const hits=effectiveSteps(s,i).filter(id=>id!==-1)
  assert(hits.length===1||hits.length===2)
  assert.deepEqual(b.slices,[i%2],'keep the two-bar loop on SP bypass')
  if(s.clips[4][i]){
   const pad=s.sample.sp.pads[hits[0]]
   assert.equal(pad.slice,i%2)
   assert(pad.mix<s.sample.sp.pads[i%2].mix)
  }
  // An enabled clip can still be silent if the pad ends early. Check
  // each step, including the hand-off after the brass and piano.
  for(let k=0;k<16;k++){
   const t=k+.5,event=position(s,i,t)
   assert(event&&event.level>.7,'gap at bar '+(i+1)+' step '+(k+1))
   const slice=Math.floor(event.fraction*8)
   if(slice===4)assert(k>=10&&event.id===8)
   else if(slice===5)assert(k<8&&event.id===5)
   else assert.equal(event.fraction,(i%2+t/16)/8,'loop out of phase')
  }
 }else pauses.push(i+1)
 if(b.vocal.cut){
  const c=b.vocal.cut
  assert(c.at>=0&&c.until<=1&&c.until>c.at&&c.from+c.until-c.at<=1)
 }
 assert.equal(s.clips[1][i],+b.drums.some(r=>r.some(Boolean)))
 assert.equal(s.clips[2][i],+b.juno.pattern.some(Boolean))
 assert.equal(s.clips[3][i],+b.acid.pitch.some(v=>v!==null))
 assert.equal(b.acid.pitch.length,16)
 assert(b.acid.motion.every(n=>n>=-50&&n<=50))
 assert(effectiveSteps(s,i).every(p=>p===-1||s.sample.sp.pads[p]))
 for(let j=0;j<16;j++){
  if(b.acid.slide[j])assert(j<15&&b.acid.pitch[j]!=null&&b.acid.pitch[j+1]!=null)
  if(b.juno.pattern[j])assert(notesAt(b.juno,j).every(Number.isFinite))
 }
}
assert.deepEqual(parts,new Set([0,1,2,5]))
assert.deepEqual(pauses,[32,80,96])
assert.deepEqual(s.clips[4].flatMap((on,i)=>on?[i+1]:[]),[9,10,24,32,53,54,65,66,80,93,94,101])
for(const [i] of s.vocalCues)assert.equal(s.clips[4][i],1)
assert.deepEqual(s.bars.slice(0,6).map(b=>b.slices[0]),[0,1,0,1,0,1])
assert.equal(effectiveSteps(s,34)[10],8)
assert.equal(effectiveSteps(s,35)[0],5)
assert.equal(s.sample.sp.pads[5].end,50)
for(const drop of [32,80]){
 assert.deepEqual(s.clips.map(row=>row[drop-1]),[0,0,0,0,1])
 assert.equal(s.bars[drop-1].vocal.part,drop===32?0:5)
 assert(s.clips[4].slice(drop,drop+12).every(n=>!n))
 assert.deepEqual(s.bars.slice(drop-4,drop-1).map(b=>b.drums[1].filter(Boolean).length),[4,8,drop===32?12:14])
 assert(s.bars[drop-2].sweep[4]>80)
 assert.equal(s.bars[drop].drums[0].filter(Boolean).length,4)
 assert(s.bars[drop].acid.slide.some(Boolean))
}
assert.notDeepEqual(s.bars[32].acid.pitch,s.bars[80].acid.pitch)
const copy=structuredClone(s)
writeBar(copy,4,0,barPattern(copy,4,31))
assert.deepEqual(copy.bars[0].vocal,s.bars[31].vocal)
function sample(id,n){
 const a=readFileSync('samples/'+id+'.wav')
 assert.equal(a.readUInt16LE(22),n)
 assert.equal(a.readUInt32LE(24),44100)
 assert.equal(a.length,44+8*bar*n*2)
 return Array.from({length:n},(_,c)=>Float32Array.from({length:bar*8},(_,j)=>a.readInt16LE(44+2*(n*j+c))/32768))
}
const audio=sample(s.sample.id,2),[voice]=sample(s.vocal.id,1)
const v=new Studio(44100)
for(let i=0;i<5;i++){
 const state=structuredClone(s)
 state.solo[i]=true
 const first=state.clips[i].findIndex(Boolean)
 assert(first>=0)
 v.command({state,audio,voice,seek:first*16,run:true})
 const l=new Float32Array(bar),r=l.slice()
 v.render(l,r)
 assert(l.every(Number.isFinite)&&r.every(Number.isFinite))
 assert(l.some(x=>Math.abs(x)>.045),'empty solo '+i)
}
console.log('PASS | Hot For You · Disco Edit, 109 continuous sample bars, 12 vocal bars, two drops, five audible lanes, save/reload')
