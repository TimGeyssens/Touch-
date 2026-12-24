import {initial,initSample,library} from './music.js'
import {voiceLibrary} from './addons.js'
const bits=str=>[...str].map(Number)
export function lady(){
 const s=initial()
 s.name='Lady (Hear Me Tonight)';s.bpm=126;s.span=7;s.master=71;s.fadeOut=4;s.level=[84,63,31,63,91]
 s.sample={...initSample(),...library.find(v=>v.id==='chic'),offset:4}
 s.vocal={...s.vocal,...voiceLibrary.find(v=>v.id==='ladyline'),mode:'lead',on:false,blend:24,release:17,spread:23,air:27}
 s.fx={filter:93,res:11,pump:28,drive:11,delay:8,verb:17}
 s.acid={model:'303',cutoff:19,res:24,env:25,decay:74,gate:1.75}
 s.juno={cutoff:42,release:72,chorus:62,sub:17}
 // The Chic loop already has a backbeat, hats and bass. Leave space for the sampled kit.
 s.tr.volume=[78,55,49,44,55,44,68,66,66,46,52]
 s.tr.decay[0]=42
 const melody=[[63,65,65,63,61,61,63,61],[60,61,61,61,58,58,58,58]]
 // The title only returns on these downbeats. Always schedule both bars.
 const lead=new Set([12,44,76,92,108].flatMap(i=>[i,i+1]))
 let start=0
 s.markers=[['Intro',12],['Zang 1',16],['Instrumentaal',16],['Zang 2',16],['Break',16],['Opbouw',16],['Finale',16],['Outro',4]].map(([name,bars])=>{
  const section={name,start,bars};start+=bars;return section
 })
 s.bars.forEach((b,i)=>{
  const bar=(i+4)%8,phrase=(i+4)%16
  const bridge=i>=28&&i<44||i>=60&&i<76,breakDown=i>=76&&i<84,build=i>=84&&i<92
  const intro=i<4,ending=i>=108,fill=phrase===15,stop=bridge&&fill
  const ci=intro||ending?0:bridge?[0,0,1,1,2,2,phrase>=14?3:0,phrase>=14?3:0][bar]:bar<4?0:bar<6?1:2
  b.juno.chord=[i%2?'B♭m7':'B♭m9',i%2?'G♭maj7':'G♭maj9',i%2?'E♭m7':'E♭m9',i%2?'F7':'F7sus4'][ci]
  b.juno.pattern=bits(bridge?'2000002001000100':i%2?'2000000000100100':'2000001000000000')
  b.slices=intro||ending?[i%4]:bridge?[[0,1,4,5,6,7,2,3][bar]]:null
  b.drums=['2000200020002000','0000000000000000','0000200000002000',i%2?'1001101010011011':'1001100110011001','0020002000200020','0000000100000010'].map(bits)
  while(b.drums.length<12)b.drums.push(Array(16).fill(0))
  b.drumEdit=true
  if(breakDown)b.drums[0].fill(0)
  if(i<12)b.drums[4].fill(0)
  if(i<8)b.drums[2].fill(0)
  if(fill&&!stop&&i>=11){
   b.drums[1]=bits('0000000000100112')
   b.drums[8][10]=b.drums[7][12]=b.drums[6][14]=1
  }
  if([12,28,44,60,92].includes(i))b.drums[9][0]=1
  if(bridge&&phrase<8)b.drums[10]=bits('0010001000100010')
  if(stop)b.drums.forEach(row=>row.fill(0,4))
  if(build&&bar>5){b.drums[1]=bits(bar===6?'1000101010101010':'1010101011112000');if(fill)b.drums.forEach(row=>row.fill(0,13))}
  b.acid.root=[34,30,39,29][ci]
  b.acid.pitch.fill(null);b.acid.accent.fill(0);b.acid.slide.fill(0)
  for(const [k,n] of bridge?[[0,0],[4,7],[6,14],[10,12],[13,7]]:[[0,0],[4,0],[10,7],[14,0]]){
   if(stop&&k>0)continue
   b.acid.pitch[k]=n;b.acid.accent[k]=+(k===0||k===6)
  }
  b.vocal.part=i%2
  b.vocal.notes=melody[b.vocal.part].slice()
  const on=[!stop&&!(bridge&&phrase===14),!intro&&!ending&&(!breakDown||bar>3),!intro&&(bridge||i>=8)&&!ending,!(intro||breakDown||ending),lead.has(i)]
  on.forEach((v,lane)=>s.clips[lane][i]=+v)
  const sweep=t=>intro?.075+.925*t/4:breakDown?.10+.55*(t-76)/8:build?.55+.45*(t-84)/8:ending?1-.94*(t-108)/4:1
  b.filter=[sweep(i),sweep(i+1)]
 })
 return s
}
