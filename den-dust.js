import {ramp} from './sweep.js'

// 112 bars at 120 BPM. All indices are zero-based, except the steps in
// the three instrument writers, which follow the numbers on the machines.
const sections=[
 ['Intro',8],['Disco',8],['Zottegem',8],['Filterhouse',8],
 ['Acid',8],['Break',8],['Opbouw',8],['Drop',8],
 ['Acid solo',16],['Reprise',8],['Finale',16],['Outro',8]
]
const hits=new Set([8,16,24,32,40,56,64,72,80,88,96,104])
const breaks=new Set([7,15,23,31,39,47,63,71,79,87,95,103])
const quiet=i=>i>=40&&i<48||i>=80&&i<84
const solo=i=>i>=64&&i<80
const lift=i=>i>=48&&i<52||i>=84&&i<88
const peak=i=>i>=56&&i<64||i>=72&&i<80||i>=88&&i<104
const tag=i=>i===55
const put=(row,v,...steps)=>{for(const n of steps)row[n-1]=v}

// Keep the eight cuts editable in the normal sampler. Swap takes of
// the same chord, echo a downbeat, then let the record breathe at the drop.
const cuts=[
 [4,4,4,5,0,1,6,7], [4,5,6,7,0,1,2,3], [4,5,6,7,0,1,4,5],
 [0,1,0,3,4,5,6,3], [6,7,6,3,4,4,0,1], [0,1,2,3,4,5,6,7],
 [4,5,4,4,0,1,2,3], [4,5,6,7,0,1,2,3], [0,1,2,3,4,5,4,7],
 [6,7,0,1,4,5,6,3], [4,5,6,7,0,1,4,4], [4,5,0,1,6,7,2,3],
 [0,1,2,3,4,5,6,7], [4,5,6,7,0,1,0,0]
]
function disco(s,i){
 const slice=cuts[i>>3][i%8]
 if(slice!==(i+4)%8)s.bars[i].slices=[slice]
 const rests=i<2||i===39||i===40||i===47||i===51||tag(i)
   ||(i>=64&&i<68)||i===70||i===71||i===79||i===83||i===87||i>=110
 s.clips[0][i]=+!rests
 return slice
}

function drums(b,i){
 b.drumEdit=true
 if(tag(i)||i===47||i===83)return
 const [kick,sn,clap,ch,oh,rim,lo,mid,hi,crash,ride]=b.drums
 if(hits.has(i))put(crash,1,1)
 if(i===111){put(kick,2,1);put(crash,1,1);return}
 if(quiet(i)){
  if(i>=42&&i<47)put(clap,1,5,13)
  if(i>=44&&i<47)put(ch,1,3,7,11,15)
  if(i===46)put(rim,1,8,12,16)
  return
 }
 const build=lift(i)
 if(!build||i===48||i>=84)put(kick,2,1,5,9,13)
 if(i===52||i===53)kick.fill(0)
 if(i===54){kick.fill(0);put(kick,2,1,5)}
 if(i>=4&&i<108)put(clap,2,5,13)
 if(i>=2&&i<110){
  put(oh,1,3,7,11,15)
  if(i>=8&&i<104)put(oh,2,...(i%2?[7,15]:[3,11]))
  put(ch,1,...(i%2?[2,10,14]:[6,14]))
 }else put(ch,1,3,7,11,15)
 if(i>=8&&i<104&&!build){
  if(i%4===2||i%8===1)put(rim,1,4,8,16)
  if(i%8===5&&!solo(i))put(kick,1,16)
  if(i%4===3)put(sn,1,12)
  if(peak(i)){
   put(ch,1,1,5,9,13)
   if(i%8>=4)put(ride,1,3,7,11,15)
   if(i%8===6)put(sn,1,5,13)
  }
  if(solo(i)){
   put(ch,1,4,10,16)
   if(i%2)put(rim,1,2,8,12)
  }
 }
 if(build){
  sn.fill(0)
  const k=i%4
  if(k===1)put(sn,1,1,5,9,13)
  if(k===2)put(sn,1,1,3,5,7,9,11,13,15)
  if(k===3){
   put(sn,1,1,3,5,7,8,9,10,11,12)
   put(sn,2,5,9,12)
   for(const row of b.drums)row.fill(0,12)
  }
 }else if(breaks.has(i)){
  if(i%16===15){
   put(hi,1,10);put(mid,1,12);put(lo,1,15)
   put(sn,1,7,11);put(sn,2,13)
  }else{
   put(sn,1,11,14);put(sn,2,16)
  }
  if(i===39||i===79||i===103){
   for(const row of b.drums)row.fill(0,12)
  }
 }
 if(i===54){
  put(sn,1,1,3,5,7,9,10,11,12,13,14,15)
  put(sn,2,5,9,13,16)
 }
 if(i===110){put(sn,1,12,15);put(sn,2,16)}
}

function keys(b,i,slice,singing){
 const j=b.juno,f=slice%2===1
 j.chord=f?'Fm9':'E♭6'
 if(i<3||tag(i)||i===39||i===47||i===51||i===79||i===83||i===87||i>=108)return
 if(i<8){
  put(j.pattern,1,7,15)
  if(i>4)put(j.pattern,2,2)
 }else if(quiet(i)){
  // Long Juno chords in the break leave space between vocal phrases.
  j.length=i<44?13.5:6.7
  put(j.pattern,i===40?2:1,1)
  if(i>=44&&i<47)put(j.pattern,1,9)
 }else if(solo(i)){
  if(i<68||i===70)return
  put(j.pattern,2,7)
  if(i%2)put(j.pattern,1,10,15)
 }else if(lift(i)){
  j.length=1.35
  put(j.pattern,1,3,7,11,15)
 }else if(singing){
  put(j.pattern,1,2,7,11)
 }else if(i>=104){
  put(j.pattern,1,2,7)
 }else if(i>=32&&i<40||i>=88&&i<96){
  put(j.pattern,2,3,10)
  put(j.pattern,1,...(i%2?[6,8,15]:[7,12,16]))
 }else{
  put(j.pattern,2,2,7)
  put(j.pattern,1,4,10)
  if(i%2){put(j.pattern,2,14);put(j.pattern,1,16)}
  else put(j.pattern,2,15)
 }
 // Passing voicings over the second half of a cut.
 if(f){
  for(let k=8;k<16;k++)if(j.pattern[k]){
   j.notes??={}
   j.notes[k]=slice%4===1?[55,59,62,65,68]:[53,56,60,62,65]
  }
 }
 if(i>=24&&i<32||i>=100&&i<104){
  j.notes??={}
  j.notes[6]=f?[56,60,63,67,72]:[55,58,60,63,70]
 }
}


// One note per step. Each group is a new gate that can slide across
// multiple pitches without retriggering the filter envelope.
function bass(a,i,slice,singing){
 const f=slice%2===1,root=f?41:36,answer=f?(slice%4===1?31:34):36
 a.root=root
 if(tag(i)||i>=109||i>=39&&i<44||i>=80&&i<84)return
 function group(k,accent,pitches){
  pitches.forEach((pitch,j)=>{
   const step=k-1+j
   a.pitch[step]=pitch-root
   a.accent[step]=+(accent&&!j)
   a.slide[step]=+(j<pitches.length-1)
  })
 }
 const play=(k,...notes)=>group(k,false,notes)
 const punch=(k,...notes)=>group(k,true,notes)
 if(i<4){
  if(i>=2){play(6,root,root);punch(15,answer,answer+12)}
  return
 }
 if(i===47){
  play(3,41,48);punch(7,48,41)
  play(10,34,41);punch(12,46,48,51);play(16,43)
  return
 }
 if(i>=44&&i<47||i>=104){
  play(2,root,root);play(6,root)
  if(i<108){punch(10,answer);play(15,answer,answer+7)}
  return
 }
 if(singing){
  play(2,root,root)
  play(6,root)
  play(10,answer,answer)
  if(i%4!==3)punch(15,answer+7,answer)
  return
 }
 if(i>=84&&i<88){
  play(2,root);punch(3,root+7,root)
  play(6,root,root+7,root+12)
  punch(10,answer,answer+12)
  if(i!==87)punch(14,answer+7,answer)
  return
 }
 if(lift(i)){
  punch(2,root,root+12);play(4,root)
  punch(7,root+7,root)
  punch(10,answer,answer+7,answer+12)
  if(i%4!==3){play(14,answer);punch(15,answer+12,answer)}
  return
 }
 if(solo(i)){
  // Two eight-bar phrases, with an octave answer on the second pass.
  const up=i>=72?12:0
  if(i%4===0){
   punch(1,36,48);play(3,36)
   punch(5,39);play(6,36,43,48)
   play(10,36);punch(11,46,43)
   play(14,36);punch(15,39+up,36)
  }else if(i%4===1){
   play(2,41,48);punch(4,41)
   play(6,44,41);punch(8,53,48)
   punch(10,answer);play(12,answer+7)
   punch(13,answer+12,answer+7,answer);play(16,34)
  }else if(i%4===2){
   punch(1,36);play(3,36,39,43)
   punch(6,48,36);play(8,36)
   punch(10,43,46,48+up);play(13,43)
   punch(15,39,36)
  }else{
   punch(2,root,root+12);play(4,root+7)
   play(6,root,root+3);punch(8,root+7,answer+12)
   play(10,answer+7);punch(11,answer+12,answer)
   if(i!==79){play(14,34);punch(15,46,36)}
  }
  return
 }
 const busy=i>=32&&i<39||i>=60&&i<64||i>=88&&i<96
 if(i>=100&&i<104){
  // The last answer comes back down to the bass register.
  punch(1,root+12,root);play(4,root)
  punch(7,root+7,root)
  play(10,answer,answer);punch(12,answer+12,answer+7,answer)
  if(i<103)play(16,36)
 }else if(busy){
  punch(2,root,root+12);play(4,root)
  play(6,root,root+7);punch(8,root+12)
  punch(10,answer);play(11,answer+7,answer)
  if(i%2){play(14,answer);punch(15,answer+12,36)}
  else{punch(14,39,36);play(16,36)}
 }else{
  play(2,root,root)
  if(i%2===0)punch(4,root)
  punch(6,root,i%4===2?root+12:root)
  if(i>=8&&i%2)play(8,root+7)
  play(10,answer,answer)
  if(i%4===3)punch(12,answer+7)
  if(i%2)play(14,answer)
  punch(15,answer,i%2?36:answer+12)
 }
}

// Linearly interpolate cutoff offsets at bar boundaries. The user's Cutoff
// knob stays live, even when transport jumps halfway through a movement.
function motion(s,start,values){
 for(let k=0;k<values.length-1;k++){
  const a=s.bars[start+k].acid
  a.motion=[values[k]-s.acid.cutoff,values[k+1]-s.acid.cutoff]
 }
}
function performance(s){
 for(const [first,points] of [
  [0,[17,17,17,20,25,26,30,34,41]],
  [8,[34,38,33,44,28,37,42,49,21]],
  [16,[18,22,18,20,25,36,42,33,44]],
  [24,[30,33,44,31,34,43,36,49,53]],
  [32,[42,46,36,53,34,42,54,23,17]],
  [40,[18,18,18,18,17,21,30,37,19]],
  [48,[19,27,36,46,52,22,19,25,18]],
  [56,[36,39,31,46,33,47,38,54,32]],
  [64,[28,39,48,37,22,41,50,59,35]],
  [72,[41,58,40,52,31,45,56,63,16]],
  [80,[16,16,16,16,19,28,39,50,61]],
  [88,[45,35,43,53,35,49,58,29,25]],
  [96,[19,24,20,22,33,48,54,36,28]],
  [104,[31,26,33,25,22,15,15,15,15]]
 ])motion(s,first,points)
 // Big sweeps stay on the Disco Sample lane. Leave room for Miele
 // and the much narrower resonant sweep on the 303.
 for(const args of [
  [2,6,-91,-15],[8,4,-15,0],[14,2,0,60],[16,4,-59,-61],
  [20,4,-41,0],[24,4,0,-38],[28,4,-38,55],[32,5,-12,-70],
  [37,2,-70,67],[41,6,-94,-30],[48,3,-80,47],[52,3,-52,-81],
  [56,4,0,-14],[60,4,-14,68],[68,2,-49,-23],[72,4,-67,-33],
  [76,3,-33,64],[80,3,-76,-57],[84,3,-80,56],[88,4,0,-18],
  [92,4,-18,46],[96,4,-55,-64],[100,4,-27,0],[104,6,0,-97]
 ])ramp(s,...args)
 for(const b of s.bars)b.filter=[1,1]
 for(const [start,curve] of [
  [0,[.043,.061,.095,.15,.25,.36,.53,.74,1]],
  [40,[.13,.052,.065,.09,.13,.24,.46,.74,1]],
  [80,[.07,.088,.12,.19,.25,.38,.54,.82,1]],
  [104,[1,.8,.55,.3,.2,.1,.074,.05,.035]]
 ]){
  curve.slice(1).forEach((value,i)=>s.bars[start+i].filter=[curve[i],value])
 }
}

export function arrangeExtended(s){
 let start=0
 s.markers=sections.map(([name,bars])=>{
  const part={name,start,bars};start+=bars;return part
 })
 s.span=start/16
 s.acidStart=s.markers.find(m=>m.name==='Acid solo').start
 s.level=[71,66,57,49,96]
 s.master=78
 s.auto=true
 s.fadeOut=.75
 s.fx={filter:96,res:8,pump:64,drive:7,delay:16,verb:14}
 s.filterFX={on:true,target:'sample',res:38}
 Object.assign(s.tr,{attack:60,punch:38,accent:45,shuffle:8})
 s.tr.volume=[55,49,72,48,53,42,44,43,42,41,28]
 s.tr.tune[0]=42
 s.tr.decay[0]=38
 s.tr.decay[4]=35
 Object.assign(s.juno,{model:'106',attack:4,cutoff:46,res:25,env:54,decay:34,sustain:45,release:25,level:84,sub:10,pwm:56,hpf:2,chorus:75,mode:2})
 Object.assign(s.acid,{model:'303',waveform:'saw',cutoff:35,res:84,env:70,decay:32,accent:78,drive:.44,gate:.59,tuning:50})
 s.bars.forEach((b,i)=>{
  const slice=disco(s,i),singing=s.clips[4][i]&&!b.vocal.cut
  drums(b,i)
  keys(b,i,slice,singing)
  bass(b.acid,i,slice,singing)
  s.clips[1][i]=+b.drums.some(r=>r.some(Boolean))
  s.clips[2][i]=+b.juno.pattern.some(Boolean)
  s.clips[3][i]=+b.acid.pitch.some(v=>v!==null)
 })
 performance(s)
 return s
}
