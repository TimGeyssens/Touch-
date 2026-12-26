// The first twenty locations are writable copies of Touché's own patches.
// Values and ordering follow the 4-Pole program format, not a factory dump.
export const defaults={
 fa:5,fd:43,fs:9,fr:36,va:4,vd:46,vs:68,vr:41,
 fEnv:24,vEnv:0,speed:41,speedMod:0,shape:0,speedSrc:7,
 cutMod:0,resMod:0,volMod:0,panMod:0,cutSrc:1,resSrc:1,volSrc:1,panSrc:1,
 cutoff:92,res:42,volume:108,pan:0,gate:14,trigger:0,source:2
}
export const programKeys=Object.keys(defaults)
export const globalSettings={gain:64,threshold:57,mix:92,control:0,note:60,channel:0,device:0,relative:1}
export const sources=['Off','LFO','LFO × Mod W.','LFO × Aftertouch','LFO × VCA Env','VCF Env','VCA Env','Signal Env','Vel × VCA Env','Velocity','Keytrack','Pitch bend','Mod wheel','Aftertouch','Breath Ctrl','Foot Ctrl']
export const waveforms=['Sine','Triangle','Saw','Pulse','Sample & Hold']
export const divisions=['Vrij','8 maten','4 maten','2 maten','1 maat','1/2','1/4','1/8','1/16','1/8 triolen']
export const periods=[0,32,16,8,4,2,1,.5,.25,1/3]
export const bipolar=new Set(['fEnv','vEnv','speedMod','cutMod','resMod','volMod','panMod','pan'])
const limits={shape:4,speedSrc:15,cutSrc:15,resSrc:15,volSrc:15,panSrc:15,trigger:1,source:2,control:2,channel:16,device:126,mix:100,relative:1,sync:periods.length-1}
export const min=k=>bipolar.has(k)?-64:0
export const max=k=>bipolar.has(k)?63:limits[k]??127
export const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
export const envTime=n=>n<=64?.002*500**(n/64):60**((n-64)/63)
export const lfoHz=n=>.008*(261.6/.008)**(n/127)
export const cutoffHz=n=>24*750**(clamp(n,0,127)/127)
export const db=n=>(n-64)*.25
export const thresholdDb=n=>-50+48*n/127
export const programs=[
 ['Paris Sweep',{cutoff:86,res:53,cutMod:29,sync:2,fEnv:12}],
 ['Disco Wah',{cutoff:54,res:76,fa:12,fd:44,fs:30,fEnv:51,cutSrc:7,cutMod:20}],
 ['Peau de velours',{cutoff:78,res:20,fEnv:7,panMod:16,sync:3}],
 ['Acid Rain',{cutoff:58,res:106,fEnv:36,fd:47,cutMod:22,shape:1,sync:5}],
 ['Pompe à vélo',{cutoff:109,res:33,volume:83,volMod:-33,shape:2,sync:6,fEnv:9}],
 ['Soft Gate',{cutoff:110,fEnv:5,volume:26,vEnv:56,va:10,vd:44,vs:65,vr:47}],
 ['Stereo Orbit',{cutoff:118,res:15,fEnv:0,panMod:55,sync:4}],
 ['Sous la mer',{cutoff:55,res:64,fEnv:6,cutMod:16,sync:1,panMod:-28}],
 ['Chanson',{cutoff:98,res:34,fEnv:14,cutSrc:7,cutMod:-22,volSrc:7,volMod:-18}],
 ['Métro 16',{cutoff:67,res:79,fEnv:9,cutMod:32,shape:4,sync:8}],
 ['Slow Rise',{cutoff:48,res:49,fEnv:57,fa:52,fd:55,fs:106,fr:55,cutMod:22,sync:2}],
 ['Pulsation',{cutoff:83,res:67,fEnv:0,cutMod:37,sync:7,shape:3,panMod:19}],
 ['Pocket Funk',{cutoff:72,res:74,fEnv:-26,fd:40,cutMod:22,sync:9}],
 ['Tremolo',{cutoff:116,res:29,fEnv:0,volMod:26,speed:83,volume:84}],
 ['Basse ronde',{cutoff:54,res:23,fEnv:23,fd:36,fr:30,cutMod:3,sync:4}],
 ['Lumière',{cutoff:91,res:67,resMod:29,cutMod:18,sync:4,panSrc:5,panMod:29}],
 ['Signal Funk',{cutoff:44,res:89,fEnv:0,cutSrc:7,cutMod:61,volSrc:7,volMod:-22}],
 ['FM Radio',{cutoff:90,res:36,fEnv:0,cutMod:12,speed:119,volMod:22,volume:91}],
 ['Déclencheur',{cutoff:49,res:80,fa:8,fd:47,fs:32,fr:46,fEnv:62,source:1}],
 ['Filtre ouvert',{cutoff:127,res:0,fEnv:0,volume:108}]
].map(([name,p])=>({name,patch:{...defaults,sync:0,...p}}))
export const preset=(f,n)=>f.bank?.[n]??programs[(n-1)%20].patch
export const nameOf=(f,n)=>f.bank?.[n]?'Eigen klank '+n:programs[(n-1)%20].name
export const patch=f=>!f.compare&&f.edit?f.edit:preset(f,f.program)
export const newPole=()=>({...globalSettings,on:true,program:1})
export function enable(s){
 s.filterFX.on=true
 const f=s.filterFX.four??=newPole()
 f.on=true
 return f
}
export function recall(f,n){
 f.program=n
 delete f.edit
 delete f.compare
}
export function storePatch(f,n){
 if(n<1||n>20)return
 f.bank??={}
 f.bank[n]={...patch(f)}
 recall(f,n)
}
export function setValue(f,k,v){
 const value=clamp(Math.round(v),min(k),max(k))
 if(Object.hasOwn(globalSettings,k))f[k]=value
 else{
  f.edit={...patch(f),[k]:value}
  if(k==='speed')f.edit.sync=0
  delete f.compare
 }
}
export const triggerPatterns={
 quarter:[0,4,8,12],offbeat:[2,6,10,14],funk:[0,3,6,9,10,14],clear:[]
}
export function setPattern(bar,indices){
 if(!indices.length){delete bar.poleSteps;return}
 bar.poleSteps=Array.from({length:16},(_,i)=>+indices.includes(i))
}
