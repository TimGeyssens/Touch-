// Touché programs. Each program holds four independent variations.
// The lead travels on its own fader in addition to the four generated voices.
export const modes={classic:'16 banden',vocoder:'Vocoder',chordal:'Chordal',scalic:'Scalic',chromatic:'Chromatic',detune:'Detune',correct:'Pitch Correct'}
export const keys=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B']
export const scales={Major:[0,2,4,5,7,9,11],Minor:[0,2,3,5,7,8,10],Harmonic:[0,2,3,5,7,8,11],Dorian:[0,2,3,5,7,9,10],Mixolydian:[0,2,4,5,7,9,10],Chromatic:[0,1,2,3,4,5,6,7,8,9,10,11]}
export const chords={Maj:[0,4,7],Min:[0,3,7],'7':[0,4,7,10],Maj7:[0,4,7,11],Min7:[0,3,7,10],Sus4:[0,5,7],Dim:[0,3,6]}
export const sources={juno:'Juno-106',lead:'Melodie',octave:'Melodie + octaaf',keys:'Toetsen'}
export const voices={normal:'Normal',double:'Doubled',mono:'Mono'}
export const roots=keys.map((label,i)=>[i,label])
const base={input:100,vocal:78,effect:60,root:3,scale:'Major',chord:'Maj7',source:'juno',voicing:'normal',width:74,detune:6,vibrato:4,glide:24,amount:90,octave:0}
const parts={
 classic:[],vocoder:[0,0,0,0],chordal:[-1,1,2,null],scalic:[-2,2,4,null],
 chromatic:[-12,7,12,null],detune:[-9,9,-18,18],correct:[0]
}
const make=(mode,patch={})=>({...base,mode,parts:[...parts[mode]],...patch})
const studio=make('classic',{effect:89,vocal:11,source:'lead',air:49,release:29,spread:35})
const voc=make('vocoder',{vocal:66,effect:74})
const chord=make('chordal',{effect:57})
const third=make('scalic',{parts:[2,null,-2,null]})
const oct=make('chromatic',{parts:[-12,12,null,null],effect:50})
const wide=make('detune',{vocal:74,effect:54,width:98,vibrato:0})
const fix=make('correct',{vocal:0,effect:100,glide:13,detune:0,vibrato:0,width:0})
const robot={...studio,source:'chord',vocal:8,effect:92}
const lead={...voc,source:'lead',voicing:'mono',parts:[0,0,-12,12],vocal:42,glide:9}
const low={...oct,parts:[-5,-12,null,null],width:40,vocal:56}
const stack={...voc,voicing:'double',parts:[0,0,12,-12],vocal:58}
const disco={...third,root:9,scale:'Minor',parts:[-2,2,4,7]}
export const programs=[
 ['Touché 16',studio,robot,voc,wide],
 ['Paris Choir',voc,chord,wide,robot],
 ['Disco Doubles',wide,{...wide,parts:[-6,6,null,null]},{...wide,parts:[-16,16,-24,24],vibrato:15},oct],
 ['Juno Chords',chord,{...chord,parts:[1,2,null,null]},{...chord,parts:[-2,-1,1,2]},voc],
 ['Zottegem',third,{...third,parts:[2,4,null,null]},fix,{...voc,vocal:80,effect:48}],
 ['Neon Robot',robot,{...studio,source:'octave'},lead,{...voc,vocal:0,effect:100,glide:1}],
 ['Midnight',low,{...low,parts:[-12,null,null,null]},{...low,parts:[-7,5,null,null]},wide],
 ['Scala Club',disco,{...disco,scale:'Dorian'},{...disco,scale:'Harmonic'},stack],
 ['Octave Funk',oct,{...oct,parts:[0,12,7,null]},lead,stack],
 ['Pitch Lock',fix,{...fix,scale:'Chromatic',amount:100,glide:0},{...fix,root:9,scale:'Minor',amount:64},{...fix,scale:'Dorian'}],
 ['Slow Glass',{...voc,vibrato:28,glide:81},{...lead,glide:72},{...chord,glide:90},wide],
 ['Tape Choir',stack,{...stack,detune:17,vibrato:20},disco,{...wide,parts:[-4,4,-12,12]}]
]
export const patch=v=>v.vhm?.patches[v.vhm.variation]??{...studio,source:v.mode,effect:v.blend,vocal:100-v.blend,air:v.air,release:v.release,spread:v.spread}
export function ensure(v){
 if(!v.vhm){
  const first=patch(v)
  v.vhm={program:1,variation:0,patches:structuredClone([first,...programs[0].slice(2)]),bank:{},channel:0,gate:-52,ess:52,cue:true}
 }
 return v.vhm
}
export function bindClassic(v){
 const p=patch(v)
 if(p.mode==='classic'){
  v.mode=p.source
  for(const k of ['release','spread','air'])v[k]=p[k]
  v.blend=Math.round(100*p.effect/Math.max(1,p.effect+p.vocal))
 }
}
export function recall(v,n){
 const f=ensure(v)
 const group=n>128?f.bank[n]:programs[n-1]
 if(!group)return
 f.program=n
 f.variation=0
 f.patches=group.slice(1).map(p=>structuredClone(p))
 v.on=true
 bindClassic(v)
}
export function chooseVariation(v,i){
 const f=ensure(v)
 f.variation=i
 v.on=true
 bindClassic(v)
}
export const programName=v=>(v.vhm?.bank[v.vhm.program]||programs[(v.vhm?.program||1)-1])[0]
export function store(v,slot,name){
 if(!Number.isInteger(slot)||slot<1||slot>128)return
 const f=ensure(v)
 f.program=128+slot
 f.bank[f.program]=[name.trim().slice(0,16)||'User '+slot,...structuredClone(f.patches)]
}
export function setMode(v,mode){
 const f=ensure(v),p=patch(v)
 if(mode!==p.mode){
  const def={classic:{...studio,release:v.release,air:v.air,spread:v.spread,effect:v.blend,vocal:100-v.blend},correct:fix,vocoder:voc,detune:wide}[mode]||make(mode)
  const source=mode==='classic'?v.mode:mode==='chordal'?'juno':mode==='vocoder'&&p.mode==='classic'?(p.source==='chord'?'juno':p.source):def.source
  f.patches[f.variation]={...def,parts:[...def.parts],input:p.input,root:p.root,scale:p.scale,source}
 }
 bindClassic(v)
 v.on=true
}
export function partLimit(mode){
 return {chromatic:12,detune:25,scalic:7,chordal:4,vocoder:12}[mode]||0
}
export function partName(mode,n){
 if(n==null)return 'Uit'
 const label=(n>0?'+':'')+n
 if(mode==='detune')return label+' ct'
 if(mode==='scalic')return n===0?'Unison':(n<0?'−':'+')+(Math.abs(n)+1)+'e'
 if(mode==='chordal')return n===0?'Dichtst':label
 return label+' st'
}
export function pressKey(v,bar,key){
 ensure(v)
 const p=patch(v)
 if(p.mode==='scalic'||p.mode==='correct'||p.mode==='chordal'){
  p.root=key
  if(p.mode==='chordal')p.source='keys'
 }else if(p.mode==='vocoder'||p.mode==='classic'){
  const notes=p.source==='keys'?(bar.vocal.keys||[p.root]):[]
  const next=notes.includes(key)&&notes.length>1?notes.filter(n=>n!==key):[...notes.filter(n=>n!==key).slice(-3),key]
  bar.vocal.keys=next
  p.source='keys'
  if(p.mode==='classic')v.mode='keys'
 }else return
 v.on=true
}
// Values shared by the panel, live audio and offline bounce.
export function targets(p,bar,step,juno,midi){
 const shift=12*p.octave
 if(midi?.length&&['vocoder','classic','chordal'].includes(p.mode))return midi.map(n=>n+shift)
 if(p.mode==='scalic'||p.mode==='correct')return scales[p.scale].map(n=>n+p.root)
 if(p.mode==='chordal'&&p.source!=='juno')return chords[p.chord].map(n=>n+p.root+48)
 if(p.source==='keys')return (bar.vocal.keys||[p.root]).map(n=>n+48+shift)
 if((p.source==='juno'||p.source==='chord')&&juno?.length)return juno.slice(0,4).map(n=>n+shift)
 const n=bar.vocal.notes[step>>1]+shift
 return p.source==='octave'?[n,n-12]:[n]
}
