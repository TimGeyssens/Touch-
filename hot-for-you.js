import {initial,library} from './music.js'
import {voiceLibrary} from './addons.js'
import {program,putSteps} from './1200/voice.js'
import {ramp} from './sweep.js'

// Hot For You · Disco Edit. Bar and pad numbers start at zero.
// Trigger positions follow the hardware (steps 1–16).
const parts=[
 ['Get It Right',8],['Hot For You',8],['Piano funk',8],['Opbouw I',8],
 ['Drop I',16],['Break',8],['Disco dub',8],['Hook',8],['Opbouw II',8],
 ['Drop II',16],['Finale',8],['Outro',8]
]
export const vocalNames=['I’m hot for you','What you gonna do','What you put me through',
 'Tonight','All right','Hot × 4','Hot × 8','Hold me tight']
const drop=i=>i>=32&&i<48||i>=80&&i<104
const rise=i=>i>=24&&i<32||i>=72&&i<80
const lift=i=>i>=48&&i<56
const set=(a,v,...steps)=>{for(const k of steps)a[k-1]=v}

// The two pickups still stand alone before the instrumental drops.
function voices(s){
 s.vocalCues=[[8,'Hook'],[31,'Solo'],[52,'Break'],[100,'Finale']]
 const say=(i,part,cut)=>{
  s.clips[4][i]=1
  const p=s.bars[i].vocal
  p.part=part
  if(cut)p.cut=cut
 }
 for(const i of [8,52,64,92]){
  say(i,0)
  say(i+1,i===52?2:1)
 }
 say(31,0)
 say(100,0)
 say(23,5,{kind:'hot',at:.5,from:0,until:.75,gain:.88})
 say(79,5,{kind:'hot',at:0,from:0,until:.5,gain:1})
}

// A1/A2 run on the downbeat even when the keys or voice take the lead.
// The SP uses quieter copies B5/B6 there. Its bypass plays the same loop.
function record(s){
 const sp=s.sample.sp=program()
 sp.mode='clean'
 sp.drive=18
 const pad=(id,slice,start,end,mix,decay=99,tune=0,reverse=false,tone=100)=>
  Object.assign(sp.pads[id],{slice,start,end,mix,decay,tune,reverse,tone})
 pad(2,2,0,100,75,100)
 pad(3,3,0,100,70,100)
 pad(5,5,0,50,82,100)
 pad(8,4,62.5,100,81,100)
 pad(9,1,50,100,80,100)
 pad(10,5,24,51,100,92)
 pad(11,0,50,100,80,100)
 pad(12,0,0,100,68,100)
 pad(13,1,0,100,68,100)
 pad(14,2,36,74,86,98)
 pad(15,3,44,100,88,98)
 pad(16,5,0,51,92,100,0,true)
 pad(17,4,63,100,96,100,0,true)
 pad(18,0,0,100,79,100,0,true)
 pad(19,2,0,52,84,100,0,true)
 pad(21,5,0,100,83,100)
 pad(24,4,62,100,92,97,5)
 pad(25,4,62,100,88,98,12)
 pad(26,5,22,56,95,97,5)
 pad(27,0,0,100,92,98,5)
 pad(28,0,0,100,90,98,-12)
 pad(29,2,0,100,76,100,-12)
 pad(30,4,62,100,85,100,-12)
 pad(31,5,0,55,82,97,12)
 const pauses=[31,79,95]
 function change(i,first,step,next){
  const steps=Array(16).fill(-1)
  steps[0]=first
  if(step)steps[step-1]=next
  putSteps(s,i,steps)
 }
 s.bars.forEach((b,i)=>{
  const side=i%2
  b.slices=[side]
  if(pauses.includes(i))return
  s.clips[0][i]=1
  if(s.clips[4][i]||i===50||i===51)change(i,12+side)
 })
 // A single, repeatable turnaround. B1 replaces the last 6 steps of A1.
 // A6 stops before the spoken line. B2 rejoins A2 exactly on beat 3.
 for(const i of [6,16,28,34,38,46,54,70,76,82,86,102,110]){
  change(i,0,11,8)
  change(i+1,5,9,9)
 }
 // Keep the piano downbeat of both drops and finish A1 with B4.
 for(const i of [32,80])change(i,5,9,11)
}

function drums(b,i){
 b.drumEdit=true
 const [kick,sn,clap,ch,oh,rim,lo,mid,hi,crash,ride,acc]=b.drums
 const q=i%8
 if(i===111){set(kick,2,1);set(crash,1,1);return}
 if(lift(i)){
  if(i>=52)set(clap,1,5,13)
  if(i>=54)set(ch,1,3,7,11,15)
  return
 }
 if(rise(i)){
  if(q===7)return
  if(q<4)set(kick,2,1,5,9,13)
  if(q===4)set(kick,2,1,9)
  if(q<4){set(clap,2,5,13);set(oh,1,3,7,11,15)}
  if(q===3)set(sn,1,11,15)
  if(q===4)set(sn,2,1,5,9,13)
  if(q===5)set(sn,1,1,3,5,7,9,11,13,15)
  if(q===6){
   sn.fill(1,0,i===30?12:14)
   set(sn,2,1,5,9)
   set(sn,3,i===30?12:14)
  }
  return
 }
 if([0,32,56,80,96].includes(i))set(crash,i===80||i===32?2:1,1)
 if(i===95){set(kick,2,1);set(clap,2,5);return}
 set(kick,2,1,5,9,13)
 if(i>=2&&i<110)set(clap,2,5,13)
 if(i<4||i>=108)set(ch,1,3,7,11,15)
 else{
  set(oh,1,3,7,11,15)
  if(i>=8&&i<104)set(oh,2,7,15)
  if(i>=8&&i<104&&i%2)set(ch,1,6,14)
 }
 if(drop(i)){
  set(ch,1,1,9)
  if(i>=80)set(sn,1,5,13)
  if(i>=84&&i<92||i>=96&&i<100)set(ride,1,3,7,11,15)
  if(q===0)set(acc,1,1)
  if(q===5)set(rim,1,4,12)
 }
 if([15,63,87].includes(i)){
  set(hi,1,11);set(mid,1,12);set(lo,1,15);set(sn,2,16)
 }
 if(i===47||i===103){
  for(const r of b.drums)r.fill(0,12)
  set(sn,1,10);set(sn,2,12)
 }
 if(i===110)for(const r of b.drums)r.fill(0,8)
}

// A two-bar refrain, with space after the accented slide. The second
// drop changes the pickup, then lands back on the first bass figure.
const riffs={
 off:'- - 0! - - - 0 - - - 0! - - - 0 -',
 skim:'- - 0~ 0 - - 12 - - - 0~ 0 - - 7 -',
 bounce:'- 0~ 0! - - - 12 - - 0~ 0! - - 7 10 -',
 main:'0!~ 0 0! - - 12!~ 0 - - 0~ 0! - - 0 - -',
 answer:'0!~ 0 0! - - 12!~ 0 - - 0~ 0! - - 7 10 -',
 rubber:'- 0!~ 0 12!~ 0 - 0! - - 0~ 0! - - 12!~ 0 -',
 turn:'0!~ 0 0! - - 12!~ 0 - - 0~ 0! - 10!~ 7 - -',
 up:'- - 0! - - - 3! - - - 7! - - 10~ 12! -',
 stop:'0!~ 0 0! - - 12!~ 0 - - 0~ 0! - - - - -'
}
// Keep the synth arrangement independent of whether the sampler is on.
// In record-led phrases the bass follows F and B♭ on lighter offbeats.
const discoLead=new Set([10,14,24,26,40,42,60,62,66,74,88,90,96])
const junoAnswers=new Set([8,9,12,13,18,19,22,23,33,36,37,44,45,58,59,64,65,68,69,81,84,85,92,93,94,98,99,100,101])
function bass(a,i,vocalOn){
 const q=i%8
 a.root=34
 if(lift(i))a.root=[29,34,30,30,34,34,32,29][q]
 if(i<8||lift(i)||i>=104||i===95)return
 let id=i%2?'skim':'off'
 if(i>=16&&i<24||i>=56&&i<60||i>=68&&i<72)id=q%2?'skim':'bounce'
 if(drop(i)){
  id=i%2?'answer':'main'
  if(i>=80&&i<88&&i%2===0)id='rubber'
  if(i===37||i===85||i===101)id='turn'
  if([39,47,87,103].includes(i))id='stop'
 }
 if(rise(i)){
  if(q>=4)return
  id=q===3?'up':'off'
 }
 if(discoLead.has(i)){a.root=29;id='off'}
 if(discoLead.has(i-1)&&id!=='up')id='skim'
 if(vocalOn)id='off'
 riffs[id].split(' ').forEach((v,k)=>{
  if(v==='-')return
  a.pitch[k]=parseInt(v,10)
  a.slide[k]=+v.includes('~')
  a.accent[k]=+v.includes('!')
 })
}
function keys(j,i,root){
 const q=i%8
 j.chord=({34:'B♭m9',29:'Fm9',30:'G♭maj9',32:'E♭6'})[root]
 const pat=j.pattern
 if(lift(i)){
  if(i===48)return
  j.length=i<54?14:6.25
  set(pat,i===50||i===51?2:1,1)
  if(i===55)set(pat,2,9)
 }else if(rise(i)){
  if(q===7)return
  j.length=i>=72&&q<2?3:1.35
  set(pat,1,3,11)
  if(q>=4)set(pat,1,7,15)
  if(q===6){set(pat,2,3,7,11);pat[14]=0}
  if(i===77||i===78){
   j.chord=i===77?'E♭6':'Fm9'
   if(i===78)j.notes={10:[63,68,72,77]}
  }
 }else{
  if(!junoAnswers.has(i))return
  j.length=drop(i)?1.35:2
  set(pat,1,4,10)
  if(i%2)set(pat,2,15)
 }
}

function automate(s){
 // Clear the low end for the 303. Keep the groove running through the
 // break and bring its upper range back gradually after each vocal.
 for(const args of [
  [0,6,-82,0],[6,2,0,35],
  [8,2,35,40],[10,4,40,35],[14,2,35,41],[16,8,41,35],
  [24,4,35,53],[28,3,53,85],
  [32,8,41,38],[40,4,38,35],[44,4,35,47],
  [48,2,-22,-76],[50,4,46,33],[54,2,33,18],
  [56,4,41,33],[60,4,33,37],[64,2,37,40],[66,6,40,35],
  [72,4,35,55],[76,3,55,89],
  [80,8,42,39],[88,4,39,35],[92,3,35,45],
  [96,4,40,37],[100,4,37,20],[104,7,0,-86],[111,1,-35,-98]
 ])ramp(s,...args)
 // Per-bar low-pass curves, separate from the high-pass on Filter FX.
 const tone=(start,...values)=>values.slice(1).forEach((to,n)=>{
  s.bars[start+n].sampleFilter=[values[n],to]
 })
 tone(8,66,61,72,100)
 tone(16,87,100,92,81,77,82,86,72,69)
 tone(32,75,83,91,100)
 tone(48,100,73,47,38,43,52,64,81,100)
 tone(56,60,67,77,89,100)
 tone(64,68,64,73,100)
 tone(80,81,88,96,100)
 tone(92,69,63,76,95)
 tone(100,65,74,96)
 s.bars.forEach((b,i)=>{
  b.filter=[1,1]
  const q=i%8
  const curve=rise(i)?[20,23,26,32,38,36,26,18,18]:
   drop(i)?(i>=80?[21,26,28,32,34,37,40,43,26]:[17,20,22,25,24,27,29,30,21]):
   [13,15,16,19,18,20,23,24,20]
  const offset=s.clips[4][i]?-6:i>=96?-5:0
  b.acid.motion=[curve[q]-s.acid.cutoff+offset,curve[q+1]-s.acid.cutoff+offset]
 })
 for(const [start,curve] of [
  [0,[.18,.23,.33,.41,.58,.77,1]],
  [24,[1,.93,.75,.51,.29,.45,.72,1]],
  [48,[.66,.48,.21,.56,.85,.85,.63,.4,.24]],
  [56,[.24,.32,.43,.58,.68,.83,.94,1]],[72,[1,.83,.63,.43,.26,.39,.66,1]],
  [88,[.29,.43,.66,.85,1]],[104,[1,.92,.79,.64,.45,.29,.17,.1,.04]]
 ])curve.slice(1).forEach((value,i)=>s.bars[start+i].filter=[curve[i],value])
}

export function hotForYou(){
 const s=initial(true)
 s.name='Hot For You · Disco Edit'
 s.arrangement='hot-for-you'
 s.bpm=126
 let start=0
 s.markers=parts.map(([name,bars])=>{const m={start,name,bars};start+=bars;return m})
 s.span=start/16
 s.acidStart=s.markers.find(m=>m.name==='Drop I').start
 s.sample={...s.sample,...library.find(v=>v.id==='getitright')}
 s.vocal={...s.vocal,...voiceLibrary.find(v=>v.id==='hotforyou'),on:false}
 s.level=[81,73,87,70,64]
 s.master=79
 s.auto=true
 s.fadeOut=.75
 s.fx={filter:98,res:5,pump:74,drive:15,delay:11,verb:17}
 s.filterFX={on:true,target:'sample',res:33}
 Object.assign(s.tr,{attack:64,punch:68,accent:42,shuffle:11,tone:55,snappy:62})
 s.tr.volume=[59,41,65,45,54,36,40,39,38,34,24]
 s.tr.tune[0]=45
 s.tr.tune[1]=57
 s.tr.decay[0]=42
 s.tr.decay[1]=34
 s.tr.decay[4]=33
 Object.assign(s.juno,{model:'106',attack:3,cutoff:42,res:31,env:53,decay:41,sustain:56,release:40,level:90,sub:12,pwm:62,hpf:2,chorus:85,mode:2})
 Object.assign(s.acid,{model:'303',waveform:'square',cutoff:29,res:61,env:48,decay:38,accent:67,drive:.56,gate:.83,tuning:50})
 s.clips.forEach(r=>r.fill(0))
 voices(s)
 record(s)
 s.bars.forEach((b,i)=>{
  drums(b,i)
  bass(b.acid,i,s.clips[4][i])
  keys(b.juno,i,b.acid.root)
  b.vocal.notes=[70,70,73,73,68,68,70,70]
  s.clips[1][i]=+b.drums.some(r=>r.some(Boolean))
  s.clips[2][i]=+b.juno.pattern.some(Boolean)
  s.clips[3][i]=+b.acid.pitch.some(v=>v!=null)
 })
 automate(s)
 return s
}
