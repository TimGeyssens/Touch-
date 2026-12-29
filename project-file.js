// A .touche document contains sequencing data and references, never rendered
// audio. Store all 112 slots, including the hidden end of shortened songs.
import {validDesk} from './1604/console.js'
import {validCompressor} from './3630/compressor.js'
import {validCurves} from './automation.js'
import {canLoadSample,chords} from './music.js'
import {voiceLibrary} from './addons.js'
import {modes,scales,chords as voiceChords,programs} from './vocalist/programs.js'

const format='touche-arrangement',version=1,capacity=112
export const maxBytes=4*1024*1024
export const customSources=s=>['sample','vocal'].filter(k=>s[k].id==='custom')
export const filename=name=>(name.replace(/[^\p{L}\p{N}\s._-]/gu,'').trim()||'Touche')
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)
const text=x=>typeof x==='string'&&x.trim().length>0
const knobs=(obj,keys)=>keys.every(k=>num(obj[k]))
const flag=x=>typeof x==='boolean'
const num=(x,min=0,max=100)=>Number.isFinite(x)&&x>=min&&x<=max
const int=(x,min,max)=>Number.isInteger(x)&&num(x,min,max)
const bit=x=>x===1||x===0
const midi=x=>int(x,0,127)
const list=(x,n,fn)=>Array.isArray(x)&&x.length===n&&x.every(v=>fn(v))
const slice=x=>int(x,0,7)
const steps=x=>list(x,16,v=>int(v,-1,31))
const notes=x=>Array.isArray(x)&&x.length>0&&x.length<=16&&x.every(midi)
function require(ok,where){
 if(!ok)throw Error('Ongeldig Touché-project. Controleer '+where+'.')
}
// Avoid feeding arbitrary field names, deep structures or unbounded values to
// the instruments, mixer and UI. Values in the instrument banks stay editable.
function bounded(x,depth=0){
 if(depth>14)return false
 if(x===null||flag(x))return true
 if(typeof x==='number')return num(x,-1000000,1000000)
 if(typeof x==='string')return x.length<=512
 if(Array.isArray(x))return x.length<=512&&x.every(v=>bounded(v,depth+1))
 return object(x)&&Object.entries(x).every(([k,v])=>/^[\w-]{1,48}$/.test(k)&&
  !['__proto__','constructor','prototype'].includes(k)&&bounded(v,depth+1))
}
function sampler(m){
 if(!object(m)||!list(m.order,8,slice)||!num(m.pitch,-48,48)||!flag(m.reverse))return false
 if(m.sp){
  if(!flag(m.sp.enabled)||!num(m.sp.drive)||!['sp','clean','vinyl'].includes(m.sp.mode)||!list(m.sp.pads,32,p=>object(p)&&slice(p.slice)&&
   ['mix','decay','tone','start','end'].every(k=>num(p[k]))&&num(p.tune,-48,48)&&flag(p.reverse)))return false
 }
 return true
}
function barOK(b,s){
 if(!object(b)||b.curves!==undefined&&!validCurves(b.curves))return false
 const {juno:j,acid:a,vocal:v}=b
 if(!list(b.drums,12,row=>list(row,16,x=>int(x,0,3))))return false
 if(!object(j)||!Object.hasOwn(chords,j.chord)||!list(j.pattern,16,x=>int(x,0,3)))return false
 if(j.length!=null&&!num(j.length,0,64))return false
 if(j.notes&&!Object.entries(j.notes).every(([step,ns])=>int(+step,0,15)&&notes(ns)))return false
 if(!object(a)||!midi(a.root)||!list(a.pitch,16,x=>x===null||int(x,-127,127))||
    !list(a.slide,16,bit)||!list(a.accent,16,bit))return false
 if(a.bank!=null&&!int(a.bank,0,8)||a.rests&&!list(a.rests,16,midi))return false
 if(a.motion&&!list(a.motion,2,x=>num(x,-100,100)))return false
 if(!object(v)||!int(v.part,0,s.vocal.bars-1)||!list(v.notes,8,midi)||v.keys&&!notes(v.keys))return false
 if(v.cut&&(!['born','tail','oh','hot'].includes(v.cut.kind)||!num(v.cut.from,0,1)||
    !num(v.cut.at,0,1)||!num(v.cut.until,v.cut.at,1)||!num(v.cut.gain,0,4)))return false
 if(b.slices&&!list(b.slices,8/s.sample.bars,slice))return false
 if(b.spSteps&&!steps(b.spSteps))return false
 if(b.sampleFilter&&!list(b.sampleFilter,2,x=>num(x)))return false
 if(b.filter&&!list(b.filter,2,x=>num(x,0,2)))return false
 if(b.sweep&&!list(b.sweep,5,x=>num(x,-100,100)))return false
 if(b.poleSteps&&!list(b.poleSteps,16,bit))return false
 return true
}
const patch=p=>object(p)&&Object.hasOwn(modes,p.mode)&&Object.hasOwn(scales,p.scale)&&
 Object.hasOwn(voiceChords,p.chord)&&int(p.root,0,11)&&Array.isArray(p.parts)&&p.parts.length<=4&&
 p.parts.every(v=>v==null||num(v,-48,48))
function validate(s,assets){
 require(object(s)&&bounded(s)&&text(s.name)&&!s.bed,'de projectgegevens')
 require(int(s.bpm,75,165)&&[1,2,4,6,6.625,7].includes(s.span),'het tempo of de lengte')
 require(num(s.master)&&list(s.level,5,x=>num(x))&&list(s.mute,5,flag)&&list(s.solo,5,flag)&&
  flag(s.fxOn)&&flag(s.auto)&&object(s.fx)&&['filter','drive','res','pump','delay','verb'].every(k=>num(s.fx[k])),'de mixer')
 require(s.desk===undefined||validDesk(s.desk),'de 1604-mixer')
 require(s.comp===undefined||validCompressor(s.comp),'de 3630')
 require(s.automationOff===undefined||flag(s.automationOff),'de automatisering')
 require(object(s.tr)&&['volume','tune','decay'].every(k=>list(s.tr[k],11,x=>num(x)))&&
  ['solo','mute'].every(k=>list(s.tr[k],11,flag))&&
  knobs(s.tr,['accent','shuffle','flam','attack','tone','snappy','punch']),'de TR-909')
 require(object(s.juno)&&object(s.acid)&&knobs(s.juno,['cutoff','release','sub','chorus'])&&
  knobs(s.acid,['cutoff','res','env','decay']),'de synths')
 if(s.junoBank)require(list(s.junoBank,8,x=>x==null||object(x)&&text(x.name)&&object(x.sound)),'de Juno-bank')
 if(s.acidStart!=null)require(int(s.acidStart,0,capacity-1),'de startmaat')
 if(s.fadeOut!=null)require(num(s.fadeOut,0,capacity),'de fade-out')
 const m=s.sample,v=s.vocal
 require(sampler(m)&&(canLoadSample(m.id)||m.id==='custom')&&text(m.name)&&[1,2,4,8].includes(m.bars)&&
  (m.offset==null||slice(m.offset)),'de disco-sample')
 if(m.other)require(sampler(m.other)&&list(m.other.local,capacity,l=>l==null||list(l,8/m.bars,slice))&&
  (!m.other.steps||list(m.other.steps,capacity,x=>!x||steps(x))),'de tweede sampleversie')
 require(object(v)&&text(v.name)&&flag(v.on)&&knobs(v,['blend','release','air','spread'])&&[1,2,4,8].includes(v.bars)&&
  (v.id==='custom'||voiceLibrary.some(o=>o.id===v.id)),'de zang')
 if(v.vhm){
  const f=v.vhm
  require(int(f.variation,0,3)&&list(f.patches,4,patch)&&object(f.bank)&&
   (int(f.program,1,programs.length)||int(f.program,129,256)&&f.bank[f.program])&&
   Object.values(f.bank).every(p=>Array.isArray(p)&&text(p[0])&&list(p.slice(1),4,patch)),'de Vocalist')
 }
 require(object(s.filterFX)&&flag(s.filterFX.on)&&num(s.filterFX.res)&&['music','sample','drums','juno','acid','vocal','mix'].includes(s.filterFX.target),'de filter')
 if(s.filterFX.four){
  const f=s.filterFX.four
  require(int(f.program,1,40)&&flag(f.on)&&(!f.bank||object(f.bank)&&Object.values(f.bank).every(object))&&
   (!f.edit||object(f.edit)),'de 4-Pole')
 }
 require(list(s.clips,5,row=>list(row,capacity,bit))&&Array.isArray(s.bars)&&s.bars.length===capacity,'het aantal sporen en maten')
 s.bars.forEach((b,i)=>require(barOK(b,s),'maat '+(i+1)))
 if(s.markers){
  let next=0
  require(Array.isArray(s.markers)&&s.markers.every(m=>{
   if(!object(m)||!text(m.name)||m.start!==next||!int(m.bars,1,capacity))return false
   next+=m.bars;return next<=capacity
  }),'de secties')
 }
 if(s.refrains)require(Array.isArray(s.refrains)&&s.refrains.every(i=>int(i,0,capacity-1)),'de refreinen')
 if(s.vocalCues)require(Array.isArray(s.vocalCues)&&s.vocalCues.every(x=>Array.isArray(x)&&int(x[0],0,capacity-1)&&text(x[1])),'de zangmarkeringen')
 require(object(assets)&&customSources(s).every(k=>typeof assets[k]==='string'&&/^[a-f0-9]{64}$/.test(assets[k])),'de verwijzingen naar eigen fragmenten')
}
export function readProject(raw){
 if(raw.length>maxBytes)throw Error('Dit bestand is te groot voor een Touché-arrangement.')
 let data
 try{data=JSON.parse(raw)}catch{throw Error('Geen leesbaar Touché-bestand. Kies een .touche-project.')}
 if(data?.format!==format)throw Error('Kies een .touche-project dat je uit Touché hebt geëxporteerd.')
 if(data.version!==version)throw Error('Deze versie van het Touché-formaat wordt nog niet ondersteund.')
 validate(data.project,data.assets)
 return {state:data.project,assets:data.assets}
}
export function writeProject(project,assets={}){
 const raw=JSON.stringify({format,version,project,assets})
 readProject(raw)
 return raw
}

// Fingerprints only locate a source on this device. Never serialize the samples.
export async function sourceKey(channels){
 const hashes=await Promise.all(channels.map(channel=>crypto.subtle.digest('SHA-256',channel)))
 const bytes=new Uint8Array(hashes.length*32)
 hashes.forEach((value,i)=>bytes.set(new Uint8Array(value),i*32))
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')
}
// Optional, separate transfer of a user's trimmed clip. Float WAV preserves
// the exact samples and works as a regular source in audio editors.
export function clipWave(channels){
 const n=channels.length,frames=channels[0].length,size=frames*n*4
 const data=new ArrayBuffer(44+size),view=new DataView(data)
 const str=(i,s)=>[...s].forEach((ch,k)=>view.setUint8(i+k,ch.charCodeAt(0)))
 const u32=(i,x)=>view.setUint32(i,x,true),u16=(i,x)=>view.setUint16(i,x,true)
 str(0,'RIFF');u32(4,size+36);str(8,'WAVEfmt ');u32(16,16);u16(20,3);u16(22,n)
 u32(24,44100);u32(28,44100*4*n);u16(32,4*n);u16(34,32);str(36,'data');u32(40,size)
 for(let i=0;i<frames;i++)for(let c=0;c<n;c++)view.setFloat32(44+4*(i*n+c),channels[c][i],true)
 return data
}
