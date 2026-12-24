import {initial,initSample,library} from './music.js'
import {voiceLibrary} from './addons.js'
import {factory} from './106/patches.js'

const bits=str=>[...str].map(Number)
const sections=[['Intro',8],['Refrein 1',16],['Disco',16],['Refrein 2',16],['Break',8],['Opbouw',8],['Refrein 3',16],['Finale',12],['Outro',6]]
const starts=[8,40,72]
const voices=[
 [73,73,70,66,66,68,70,68],
 [73,73,70,66,66,68,70,70],
 [68,68,68,70,66,66,66,66],
 [68,68,68,70,66,66,66,66],
 [70,68,68,66,70,68,68,66]
]
function tone(i){
 if(i<=8)return [15,19,23,28,34,41,48,64,100][i]
 if(i>=24&&i<=32)return [82,72,65,58,51,60,67,82,100][i-24]
 if(i>=54&&i<=72)return [100,90,68,42,30,23,15,20,25,30,33,36,39,42,48,56,66,84,100][i-54]
 if(i>=96)return Math.max(6,100-(i-96)*9.4)
 return 100
}
function kit(b,i,stop,build){
 const fill=i%8===7,open=i>=4&&i<100
 b.drumEdit=true
 b.drums=[
  '2000200020002000','0000100000001000','0000200000002000',
  i%2?'1001100110011001':'1001000110010001',
  open?'0020002000200020':'0010001000100010',
  i%4===2?'0001000000010010':'0000000100000010'
 ].map(bits)
 while(b.drums.length<12)b.drums.push(Array(16).fill(0))
 if(i<4||i>=102)for(const d of [1,2,5])b.drums[d].fill(0)
 if(i<2||i>=104)b.drums[4].fill(0)
 if(i>=56&&i<66){
  b.drums[0].fill(0);b.drums[4].fill(0)
  if(i<64)b.drums[1].fill(0)
 }
 if(fill&&i<100){
  b.drums[1]=bits(i%16===7?'0000100000101132':'0000200000002011')
  b.drums[5].fill(0)
  if(i!==63)b.drums[8][10]=b.drums[7][12]=b.drums[6][14]=1
 }
 if(build&&i>=68)b.drums[1]=bits(['1000100010001000','1000101010001010','1010101010101010','1111111111120000'][i-68])
 if([...starts,24,32,88].includes(i))b.drums[9][0]=1
 if(i>=48&&i<56||i>=80&&i<96)b.drums[10]=bits('0010001000100010')
 if(stop)b.drums.forEach(row=>row.fill(0,12))
}
function bass(b,i,stop){
 const a=b.acid
 a.root=37
 a.pitch.fill(null);a.accent.fill(0);a.slide.fill(0)
 const turn=i%4===2,walk=i>=24&&i<40||i>=88&&i<100
 // Offbeat pickup on Gb, then Db sliding back to Eb.
 for(let t of [0,8]){
  const notes=[[2,turn?9:5],[6,0],[7,2]]
  if(walk)notes.push([0,2],[5,turn?7:12])
  if(t===8&&i%4===3)notes.splice(1,2,[4,9],[6,7],[7,5])
  for(const [k,pitch] of notes){
   if(stop&&t+k>=12)continue
   a.pitch[t+k]=pitch;a.accent[t+k]=+(k===2||k===7);a.slide[t+k]=+(k===6)
  }
 }
}
function strings(j,i,breakdown){
 const k=i%4
 j.chord=['E♭m7','E♭m9','G♭maj7','E♭m7'][k]
 j.pattern.fill(0)
 j.notes={}
 if(breakdown){
  j.length=7.6
  j.pattern[0]=j.pattern[8]=2
  j.notes[8]=k===3?[53,56,61,65,68]:[58,61,63,66,70]
 }else{
  j.length=i>=24&&i<40?3.5:2.55
  j.pattern[0]=2;j.pattern[6]=1;j.pattern[8]=2
  j.notes[6]=[56,61,65,68]
  j.notes[8]=[58,61,63,66]
  if(k===3){
   j.pattern[11]=j.pattern[13]=j.pattern[14]=1
   j.notes[11]=[61,65,68,73];j.notes[13]=[58,63,66,70];j.notes[14]=[56,61,65,68]
  }else if(k===1){
   j.pattern[14]=1;j.notes[14]=[54,58,61,66]
  }
 }
}
export function sinclar(){
 const s=initial()
 s.name='Bob Sinclar – I Feel For You';s.bpm=130;s.fadeOut=3
 let start=0
 s.markers=sections.map(([name,bars])=>{
  const section={name,start,bars};start+=bars;return section
 })
 s.span=start/16
 s.master=72;s.level=[69,81,48,70,97]
 s.sample={...initSample(),...library.find(x=>x.id==='elysees')}
 s.vocal={...s.vocal,...voiceLibrary.find(x=>x.id==='feelvox'),on:false,mode:'lead',blend:26,release:24,air:26,spread:34}
 s.juno={...factory[0].sound,program:0,attack:15,release:51,cutoff:56,chorus:83,sub:9}
 s.acid={model:'303',waveform:'square',cutoff:22,res:20,env:25,decay:74,gate:1.55,accent:36}
 s.fx={filter:96,res:14,pump:35,drive:19,delay:9,verb:17}
 Object.assign(s.tr,{volume:[91,46,74,57,79,43,59,61,68,44,41],shuffle:5,attack:62,snappy:62,tone:55})
 s.tr.decay[0]=45;s.tr.decay[4]=58
 const calls=new Map()
 for(const start of starts){
  for(const k of [0,8]){
   const line=k===0?[0,1,2,3,0,1,2,null]:[0,1,2,3,0,1,2,7]
   line.forEach((v,j)=>{if(v!==null)calls.set(start+k+j,v)})
  }
 }
 for(const i of [6,7,30,31,38,39,64,65,70,71,94,95])calls.set(i,4+i%2)
 for(const i of [26,34,58,92])calls.set(i,6)
 for(const i of [60,88,96])calls.set(i,0)
 for(const i of [61,89,97]){calls.set(i,1);calls.set(i+1,2)}
 s.bars.forEach((b,i)=>{
  const drop=[23,55,87].includes(i)
  const stop=drop||[7,39,71].includes(i),breakdown=i>=56&&i<64,build=i>=64&&i<72
  const p=i%8,hot=i>=8&&i<100
  kit(b,i,stop,build);bass(b,i,stop);strings(b.juno,i,breakdown||build)
  if(drop){
   b.drums.forEach(row=>row.fill(0,8))
   b.drums[0][12]=2
  }
  b.slices=i<4||i>=100?[p%2]:breakdown?[[0,0,1,1,0,0,2,3][p]]:i===71?[7]:null
  b.filter=[1,1]
  if(tone(i)<100||tone(i+1)<100)b.sampleFilter=[tone(i),tone(i+1)]
  b.vocal.part=calls.get(i)??i%8
  b.vocal.notes=voices[[0,1,2,3,4,4,2,3][b.vocal.part]].slice()
  const active=[
   !drop&&i!==59&&i!==63&&i!==105,
   !breakdown||i>=62,
   !stop&&(i>=4&&i<8||hot&&(breakdown||build||p>=2||i>=24&&i<40||i>=88)),
   !drop&&hot&&!breakdown&&(!build||i>=68),
   calls.has(i)
  ]
  active.forEach((on,lane)=>s.clips[lane][i]=+on)
 })
 return s
}
