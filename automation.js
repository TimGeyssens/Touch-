import {knobs,fmt} from './1604/console.js'
import {controls,asPercent,asValue,valueText} from './3630/compressor.js'
import {patch as polePatch,bipolar} from './4pole/programs.js'
import {patch as harmony} from './vocalist/programs.js'

// 64 intervals per bar, plus an independent end point. Positions are normalized
// so log pots, bipolar pots and faders can share the same pencil and clipboard.
export const resolution=64
export const targets=Object.create(null)
export const groups={fx:1,mixer:2,juno:4,acid:8,tr:16,sp:32,vocal:64,pole:128,comp:256,desk:512}
const identity=x=>x
function add(id,group,label,lane,mask,object,key,full=100,offset=0,fallback=0){
 const t=targets[id]={id,group,label,lane,mask,object,key,fallback,
  value:full===100&&!offset?identity:v=>v*full/100+offset,
  percent:full===100&&!offset?identity:v=>(v-offset)*100/full,
  format:v=>Math.round(v)+'%'}
 return t
}
const {fx,mixer,juno,acid,tr,sp,vocal,pole,comp}=groups
function block(prefix,group,lane,mask,obj,fields){
 for(const [k,label] of Object.entries(fields))add(prefix+'_'+k,group,label,lane,mask,obj,k)
}
block('fx','Master FX',-1,fx,s=>s.fx,{filter:'Filter',res:'Resonance',pump:'Sidechain',drive:'Drive',delay:'Delay',verb:'Reverb'})
add('comp_mix','3630 · Stereo','Dry / Wet',-1,comp,s=>s.comp,'mix',100,0,85)
for(const [i,letter] of ['A','B'].entries())for(const [k,spec] of Object.entries(controls)){
 const t=add('comp'+i+'_'+k,'3630 · '+letter,spec.name,-1,comp,s=>s.comp?.channels[i],k)
 t.value=v=>asValue(k,v);t.percent=v=>asPercent(k,v);t.format=v=>valueText(k,t.value(v))
}
add('master','Mixer','Master',-1,mixer,s=>s,'master')
const names=['Disco Sample','TR-909','Juno-106','TB-303','Vocal']
names.forEach((name,i)=>{
 for(const [key,label] of Object.entries(knobs))
  add('desk'+i+'_'+key,'Mixer · '+name,label,i,groups.desk,s=>s.desk?.strips[i],key).format=v=>fmt(key,v)
})
names.forEach((name,i)=>add('level'+i,'Mixer',name,i,mixer,s=>s.level,i))
add('sp_drive','SP-1200','Drive',0,sp,s=>s.sample.sp,'drive',100,0,21)
block('tr','TR-909',1,tr,s=>s.tr,{punch:'Kick punch',accent:'Accent',attack:'Kick attack',tone:'Snare tone',snappy:'Snappy',shuffle:'Shuffle',flam:'Flam'})
for(const [i,name] of ['Kick','Snare','Clap','Closed hat','Open hat','Rim','Low tom','Mid tom','High tom','Crash','Ride'].entries()){
 for(const k of ['volume','tune','decay'])add('tr_'+k+i,'TR-909 · '+k,name,1,tr,s=>s.tr[k],i)
}
block('juno','Juno-106',2,juno,s=>s.juno,{cutoff:'Cutoff',release:'Release',chorus:'Chorus',sub:'Sub osc',res:'Resonance',attack:'Attack',decay:'Decay',sustain:'Sustain',env:'Envelope',level:'VCA level',noise:'Noise',pitch:'LFO pitch',pwm:'PWM',rate:'LFO rate',delay:'LFO delay',mod:'LFO filter',key:'Key follow',portamento:'Portamento'})
block('acid','TB-303',3,acid,s=>s.acid,{cutoff:'Cutoff',res:'Resonance',env:'Env mod',decay:'Decay',accent:'Accent',tuning:'Tuning'})
targets.acid_tuning.fallback=50;targets.acid_accent.fallback=72
add('acid_drive','TB-303','Drive',3,acid,s=>s.acid,'drive',1)
block('vocal','Vocal',4,vocal,s=>s.vocal,{blend:'Mix',release:'Release',air:'Air',spread:'Spread'})
block('vhm','Vocalist',4,vocal,s=>s.vocal.vhm&&harmony(s.vocal),{vocal:'Vocal',effect:'Effect',vibrato:'Vibrato',glide:'Glide',width:'Stereo',amount:'Correctie'})
add('vhm_input','Vocalist','Input',4,vocal,s=>s.vocal.vhm&&harmony(s.vocal),'input',150).format=v=>Math.round(1.5*v)+'%'
add('vhm_detune','Vocalist','Detune',4,vocal,s=>s.vocal.vhm&&harmony(s.vocal),'detune',25).format=v=>Math.round(v/4)+' ct'
add('vhm_gate','Vocalist','Gate',4,vocal,s=>s.vocal.vhm,'gate',50,-70).format=v=>Math.round(v/2-70)+' dB'
add('vhm_ess','Vocalist','De-esser',4,vocal,s=>s.vocal.vhm,'ess')
block('filter','Filter FX',5,pole,s=>s.filterFX,{res:'Resonantie'})
add('pole_mix','4-Pole','Mix',5,pole,s=>s.filterFX.four,'mix')
for(const [k,name] of Object.entries({cutoff:'Cutoff',res:'Resonance',pan:'Panning',volume:'Volume',gain:'Gain',threshold:'Trigger level',fa:'VCF attack',fd:'VCF decay',fs:'VCF sustain',fr:'VCF release',va:'VCA attack',vd:'VCA decay',vs:'VCA sustain',vr:'VCA release',fEnv:'VCF env',vEnv:'VCA env',speed:'LFO speed',speedMod:'Speed mod',cutMod:'Cutoff mod',resMod:'Resonance mod',volMod:'Volume mod',panMod:'Pan mod',gate:'Gate time'})){
 const t=add('pole_'+k,'4-Pole',name,5,pole,s=>s.filterFX.four&&(k==='gain'||k==='threshold'?s.filterFX.four:polePatch(s.filterFX.four)),k,127,bipolar.has(k)?-64:0)
 t.format=v=>String(Math.round(t.value(v)))
}
export function available(s,id){
 const t=targets[id]
 if(!t||!t.object(s))return false
 if(id.startsWith('vocal_')&&s.vocal.vhm&&harmony(s.vocal).mode!=='classic')return false
 if(id.startsWith('vhm_')){
  const mode=harmony(s.vocal).mode
  if(id==='vhm_amount')return mode==='correct'
  if(mode==='classic'&&['width','detune','glide','vibrato'].includes(t.key))return false
  if(id==='vhm_detune'&&['correct','detune'].includes(mode))return false
 }
 if(id.startsWith('comp1_')&&s.comp.link)return false
 if(id.startsWith('pole_')&&s.filterFX.four.compare)return false
 if(id.startsWith('juno_')&&s.juno.model!=='106')return ['cutoff','release','chorus','sub'].includes(t.key)
 if(id.startsWith('acid_')&&s.acid.model!=='303')return ['cutoff','res','env','decay'].includes(t.key)
 return true
}
export function base(s,id){
 const t=targets[id]
 return Math.min(100,Math.max(0,t.percent(t.object(s)?.[t.key]??t.fallback)))
}
export function validCurves(m){
 return !!m&&typeof m==='object'&&!Array.isArray(m)&&Object.entries(m).every(([id,a])=>targets[id]&&
  Array.isArray(a)&&a.length===resolution+1&&a.every(v=>Number.isFinite(v)&&v>=0&&v<=100))
}
export function sampleCurve(a,x){
 const u=Math.min(1,Math.max(0,x))*resolution,i=Math.min(resolution-1,u|0)
 return a[i]+(a[i+1]-a[i])*(u-i)
}
const clean=v=>Math.min(100,Math.max(0,Math.round(v*10)/10))
export function emptyCurve(s,id){return Array(resolution+1).fill(clean(base(s,id)))}
export function writeCurve(s,n,id,curve){
 const bar=s.bars[n]
 if(curve)(bar.curves??={})[id]=curve
 else if(bar.curves){
  delete bar.curves[id]
  if(!Object.keys(bar.curves).length)delete bar.curves
 }
}
export function drawLine(s,id,start,end,a,b,hold=false){
 if(start>end){[start,end]=[end,start];[a,b]=[b,a]}
 const first=Math.floor(start/resolution),last=hold?Math.floor(end/resolution):Math.max(first,Math.ceil(end/resolution)-1)
 for(let n=first;n<=last&&n<s.bars.length;n++){
  const curve=s.bars[n].curves?.[id]?.slice()||emptyCurve(s,id)
  const left=n*resolution,stop=Math.min(end-left,resolution)
  for(let i=Math.max(start-left,0);i<=stop;i++)curve[i]=clean(start===end?b:a+(b-a)*(left+i-start)/(end-start))
  if(hold&&n===last)curve.fill(clean(b),stop+1)
  writeCurve(s,n,id,curve)
 }
}
export function copyCurves(b,lane){
 const curves={}
 for(const [id,a] of Object.entries(b.curves||{}))if(lane===-1||targets[id].lane===lane)curves[id]=a.slice()
 return curves
}
export function pasteCurves(b,lane,curves){
 for(const id of Object.keys(b.curves||{}))if(lane===-1||targets[id].lane===lane)delete b.curves[id]
 for(const [id,a] of Object.entries(curves||{}))(b.curves??={})[id]=a.slice()
 if(b.curves&&!Object.keys(b.curves).length)delete b.curves
}

// Only clone mutable controls. The audio thread reads the original arrangement
// and never writes automation back into the stored knobs or the factory patches.
export function automationState(s){
 const state={...s,level:s.level.slice(),fx:{...s.fx},acid:{...s.acid},juno:{...s.juno},tr:{...s.tr},
  vocal:{...s.vocal},sample:{...s.sample},filterFX:{...s.filterFX}}
 for(const k of ['volume','tune','decay'])state.tr[k]=s.tr[k].slice()
 if(s.desk)state.desk={...s.desk,strips:s.desk.strips.map(p=>({...p}))}
 if(s.comp)state.comp={...s.comp,channels:s.comp.channels.map(p=>({...p}))}
 if(s.sample.sp)state.sample.sp={...s.sample.sp}
 const f=s.filterFX.four
 if(f)state.filterFX.four={...f,edit:{...polePatch(f)}}
 const h=s.vocal.vhm
 if(h)state.vocal.vhm={...h,patches:h.patches.map(p=>({...p}))}
 return state
}
export class Playback{
 constructor(s){
  this.base=s;this.state=automationState(s);this.active=[];this.index=-1
 }
 select(index){
  if(this.index===index)return
  this.dirty=0
  if(this.initialMix){Object.assign(harmony(this.state.vocal),this.initialMix);this.initialMix=null}
  for(const item of this.active){
   const {t,obj,initial}=item
   obj[t.key]=initial
   this.dirty|=t.mask
  }
  this.active.length=0;this.index=index
  const curves=!this.base.automationOff&&this.base.bars[index]?.curves
  if(curves)for(const id in curves)if(available(this.state,id)){
   const t=targets[id],obj=t.object(this.state)
   if(id==='vocal_blend'&&this.state.vocal.vhm){const {effect,vocal}=harmony(this.state.vocal);this.initialMix={effect,vocal}}
   this.active.push({t,obj,initial:obj[t.key],curve:curves[id]})
  }
 }
 update(pos){
  let dirty=this.dirty;this.dirty=0
  for(let i=0;i<this.active.length;i++){
   const {t,obj,curve}=this.active[i]
   obj[t.key]=t.value(sampleCurve(curve,pos/16-this.index))
   if(t.id==='vocal_blend'&&this.initialMix){const p=harmony(this.state.vocal);p.effect=obj.blend;p.vocal=100-obj.blend}
   dirty|=t.mask
  }
  return dirty
 }
}
