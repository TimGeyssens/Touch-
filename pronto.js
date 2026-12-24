import {ramp,shape} from './sweep.js'
import {initial,initSample,library} from './music.js'
import {voiceLibrary} from './addons.js'
import {factory} from './106/patches.js'

// Half-bar chops. Keep the two guitar takes interchangeable without changing the harmony.
const bank=['A9','A9','A9','A9','F9','F9','G9','E7']
const roots={A9:33,F9:29,G9:31,E7:28}
const bits=str=>[...str].map(Number)
const sections=[['Intro',8],['Pronto',8],['Amore',16],['Disco',8],['Break',8],['Opbouw',8],['Drop',16],['Solo',8],['Finale',8],['Outro',8]]
const openings=new Set([8,16,24,32,40,56,64,72,80,88])
const cuts=new Set([15,31,47,55,71,79,87])
const melody=[
 [69,71,69,69,72,72,71,69],[74,74,74,74,72,72,72,69],[67,69,67,65,64,62,62,64],
 [69,71,69,69,69,71,69,69],[72,72,71,69,67,64,62,64],[64,64,67,67,69,71,69,69],
 [69,71,69,69,72,72,71,69],[72,69,67,64,67,64,67,69]
]
// Only the answer (parts 1 and 2) crosses a bar line.
const vocalMap=new Map()
for(const [part,bars] of [
 [0,[8,16,24,42,56,68,80,84]],
 [1,[10,18,38,44,58,66,82,86]],
 [3,[14,50,62,78]],
 [4,[15,21,31,47,55,61,71,79,90]],
 [5,[23,35,54,70]],
 [6,[30,40,48,52]],
 [7,[28,37,60,64,76]]
]){
 for(const i of bars){
  vocalMap.set(i,part)
  if(part===1)vocalMap.set(i+1,2)
 }
}
function chops(i){
 if(i<4)return [[0,0],[0,1],[0,0],[0,3]][i]
 if(i===7||i===23||i===63||i===77)return [6,6]
 if(i>=12&&i<16||i>=48&&i<56)return [[0,0],[2,1],[3,3],[7,7]][i%4]
 if(i>=32&&i<40)return [[2,3],[1,1],[4,5],[6,7],[0,3],[2,1],[5,4],[6,6]][i-32]
 if(i>=40&&i<48)return [[4,4],[5,5],[0,1],[2,1],[4,5],[6,6],[7,7],[7,7]][i-40]
 if(i>=64&&i<72||i>=80&&i<88)return [[2,1],[0,3],[4,5],[6,7],[2,3],[1,1],[5,5],[6,7]][i%8]
 if(i>=88)return [[0,1],[2,3],[4,5],[6,7],[0,1],[0,1],[0,0],[0,0]][i%8]
 return null
}
function drums(b,i){
 const beat=i>=4&&i<92,clap=beat&&i!==40&&i!==41,full=i>=8&&i<88
 const fill=i%8===7,open=i>=12&&i<88&&!(i>=40&&i<52)
 b.drumEdit=true
 b.drums=Array.from({length:12},()=>Array(16).fill(0))
 const d=b.drums
 d[0]=bits(i%8===5&&full?'2000200020002010':'2000200020002000')
 if(clap)d[2]=bits('0000200000002000')
 if(beat)d[3]=bits(i%2?'1001100110011001':'1001000110010001')
 if(open)d[4]=bits('0020002000200020')
 if(full&&i%4===2)d[5]=bits('0001000100010010')
 if(full&&i%8>=4)d[1]=bits('0000100000001000')
 if(openings.has(i)&&i!==40)d[9][0]=1
 if(i>=24&&i<31||i>=64&&i<71||i>=80&&i<87)d[10]=bits('0010001000100010')
 if(fill&&beat){
  d[1]=bits('0000100000101032')
  d[8][9]=d[7][11]=d[6][14]=1
 }
 if(i>=40&&i<50){
  d[0].fill(0)
  d[3]=bits('0010001000100010')
 }
 if(i>=48&&i<52){
  d[3]=bits('0010001000100010')
  d[2].fill(0)
 }
 if(i>=52&&i<56)d[1]=bits(['1000100010001000','1000101010001010','1010101010101010','1010111111120000'][i-52])
 if(cuts.has(i)){
  for(const row of d)row.fill(0,i===47?4:12)
 }
 if(i===95){for(const row of d)row.fill(0,1)}
}
function bass(a,i,pair){
 a.root=roots[bank[pair[0]]]
 a.pitch.fill(null);a.accent.fill(0);a.slide.fill(0)
 const busy=i>=32&&i<40||i>=64&&i<72||i>=80&&i<88
 for(let h of [0,1]){
  const offset=roots[bank[pair[h]]]-a.root
  const notes=h===1?
   [[0,0],[2,12],[5,7],[6,i%4===3?4:0]]:
   [[0,0],[3,7],[5,12],[6,0]]
  if(busy)notes.push([7,h?10:7])
  if(i%4===3&&h===1)notes.push([7,5])
  for(const [k,n] of notes){
   const t=h*8+k
   if(cuts.has(i)&&t>=12)continue
   a.pitch[t]=n+offset
   a.accent[t]=+(k===0||k===5)
   a.slide[t]=+(h===1&&i%4===3&&k===6)
  }
 }
}
function keys(j,i,pair){
 const part=i%4,solo=i>=72&&i<80
 j.chord=bank[pair[0]]
 j.notes={}
 j.pattern.fill(0)
 j.length=1.34
 if(solo){
  // A single octave answer to the clipped wah guitar.
  const lick=[
   [[0,76],[3,73],[6,71],[10,69],[14,67]],
   [[2,69],[5,71],[6,73],[10,76],[13,79]],
   [[0,81],[6,79],[10,75],[12,72],[15,69]],
   [[0,71],[3,69],[6,67],[8,68],[10,71],[13,74]]
  ][part]
  for(const [k,pitch] of lick){
   j.pattern[k]=2;j.notes[k]=[pitch,pitch-12,pitch+12]
  }
  j.length=i<76?2.8:1.9
  return
 }
 const pad=i>=40&&i<52
 if(pad)j.length=7.65
 const hits=pad?[0,8]:part===3?[2,6,8,11,14]:i%2?[2,5,10,14]:[2,6,10,13]
 for(const k of hits){
  j.pattern[k]=k===6||k===8||k===0?2:1
  if(k>=8&&pair[1]===7)j.notes[k]=[56,62,64,71]
  else if(!pad&&part===0&&k===13)j.notes[k]=[59,61,64,67]
 }
}
export function pronto(){
 const s=initial()
 s.name='Pronto, Amore';s.bpm=124;s.master=67;s.fadeOut=3
 let start=0
 s.markers=sections.map(([name,bars])=>{
  const section={name,start,bars};start+=bars;return section
 })
 s.span=start/16
 s.level=[81,79,59,61,92]
 s.sample={...initSample(),...library.find(x=>x.id==='tenente')}
 s.vocal={...s.vocal,...voiceLibrary.find(x=>x.id==='prontovox'),mode:'lead',on:false,blend:33,air:32,spread:42,release:24}
 s.fx={filter:96,res:14,pump:64,drive:16,delay:10,verb:18}
 s.juno={...factory[3].sound,program:3,attack:5,cutoff:46,sub:11,sustain:57,release:40,chorus:77}
 s.acid={model:'303',waveform:'square',cutoff:23,res:29,env:27,decay:60,gate:1.31,accent:45}
 Object.assign(s.tr,{volume:[100,54,68,48,66,48,67,62,65,39,45],attack:73,punch:79,shuffle:11,tone:57,snappy:62,accent:54})
 s.tr.decay[0]=62;s.tr.tune[0]=58;s.tr.decay[4]=52
 s.bars.forEach((b,i)=>{
  b.slices=chops(i)
  const pair=b.slices||[i%4*2,i%4*2+1]
  drums(b,i);bass(b.acid,i,pair);keys(b.juno,i,pair)
  b.filter=[1,1]
  b.vocal.part=vocalMap.get(i)??i%8
  b.vocal.notes=melody[b.vocal.part].slice()
  const lanes=[
   ![15,31,40,41,47,55,71,79].includes(i),
   i>=2&&!(i>=40&&i<46)&&i!==47,
   i>=6&&i<88&&!cuts.has(i)&&!(i>=8&&i<12||i>=32&&i<36||i>=56&&i<60),
   i>=8&&i<92&&(i<40||i>=52)&&!cuts.has(i),
   vocalMap.has(i)
  ]
  lanes.forEach((on,k)=>s.clips[k][i]=+on)
 })
 // Leave the 909 and the vocal dry. The open bars after the rises reset on beat one.
 s.filterFX={on:true,target:'music',res:43}
 ramp(s,0,8,-87,0)
 ramp(s,12,4,0,60)
 ramp(s,28,4,0,-82)
 ramp(s,36,4,0,-79)
 ramp(s,40,8,-79,-58)
 ramp(s,48,3,-58,0)
 ramp(s,51,4,0,76)
 ramp(s,55,1,76,86)
 shape(s,68,2,'wah')
 ramp(s,70,2,-74,0)
 ramp(s,76,4,0,65)
 ramp(s,88,8,0,-92)
 return s
}
