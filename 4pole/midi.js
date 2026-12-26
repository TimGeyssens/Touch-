import {programKeys,min,max,clamp,preset,patch} from './programs.js'

// 4-Pole controller map. Never request SysEx access to connected hardware.
// Dumps are read and written as local files, with no unsolicited MIDI I/O.
export const controllers=[14,15,16,17,18,19,20,21,22,23,24,26,25,27,70,72,74,76,71,73,75,77,78,79,9,10,80,82,81]
const globals=['channel','control','device','program','note','relative']
const encoded=p=>programKeys.map(k=>p[k]-min(k))
const sum=bytes=>bytes.reduce((a,b)=>(a+b)&127,0)
export function dump(f,all=false){
 const data=all?[8]:[0,f.program-1,...encoded(patch(f))]
 if(all){
  for(let n=1;n<=20;n++)data.push(...encoded(preset(f,n)))
  data.push(...globals.map(k=>k==='program'?f.program-1:f[k]))
 }
 return Uint8Array.from([240,62,4,f.device,...data,sum(data),247])
}
export function readDump(bytes){
 const a=Array.from(bytes),all=a[4]===8
 if(a[0]!==240||a[1]!==62||a[2]!==4||a.at(-1)!==247||a.slice(1,-1).some(n=>n>127)||
    (all?a.length!==593:a[4]!==0||a.length!==37||a[5]>39))throw Error('Ongeldig MiniWorks 4-Pole-bestand.')
 if(sum(a.slice(4,-2))!==a.at(-2)&&!(all&&sum(a.slice(5,-2))===a.at(-2)))throw Error('De controlesom van het bestand klopt niet.')
 const decode=start=>{
  const p={sync:0}
  programKeys.forEach((k,i)=>{
   p[k]=a[start+i]+min(k)
   if(p[k]>max(k))throw Error('Ongeldige parameter in de klank.')
  })
  return p
 }
 if(!all)return {program:a[5]+1,edit:decode(6)}
 const data={bank:{}}
 for(let n=1;n<=20;n++)data.bank[n]=decode(5+(n-1)*29)
 globals.forEach((k,i)=>{
  const v=a[585+i]
  if(v>(k==='program'?39:max(k)))throw Error('Ongeldige globale instelling.')
  data[k]=k==='program'?v+1:v
 })
 return data
}

export function connectMidi(root,read,actions){
 const el=id=>root.getElementById(id)
 let access,input,output,disposed=false,sustain=false,lastNote=-1,sent=null,breath=-1
 const channel=()=>Math.max(0,read().channel-1)
 function send(bytes){if(output?.state==='connected')output.send(bytes)}
 function stopNote(){
  if(sent)send([128+sent.channel,sent.key,0])
  sent=null
 }
 function reset(){
  actions.event({reset:true,wheel:0,breath:0,foot:0,bend:0,pressure:0})
  sustain=false;lastNote=-1
 }
 function receive({data:[status,a,b]}){
  const cfg=read(),type=status>>4
  if(cfg.channel&&(status&15)!==cfg.channel-1)return
  if(type===9&&b){
   lastNote=a;actions.event({note:a,down:true,velocity:b})
  }else if(type===8||type===9){
   if(lastNote===a){
    lastNote=-1
    if(!sustain)actions.event({note:a,down:false})
   }
  }else if(type===12&&a<40)actions.program(a+1)
  else if(type===13)actions.event({pressure:a/127})
  else if(type===14)actions.event({bend:(a+128*b-8192)/8192})
  else if(type===11){
   const key=programKeys[controllers.indexOf(a)]
   if(key)actions.value(key,clamp(b+min(key),min(key),max(key)))
   else if(a===1||a===2||a===4)actions.event({[({1:'wheel',2:'breath',4:'foot'})[a]]:b/127})
   else if(a===64){
    sustain=b>63
    if(!sustain&&lastNote<0)actions.event({reset:true})
   }else if(a===121||a===123)reset()
  }
 }
 function update(){
  for(const [id,ports,prev] of [['midiIn',access.inputs,input],['midiOut',access.outputs,output]]){
   const picker=el(id)
   picker.replaceChildren(new Option('Uit',''))
   for(const port of ports.values())if(port.state==='connected')picker.add(new Option(port.name||port.id,port.id))
   if(prev?.state==='connected')picker.value=prev.id
   else if(prev)picker.onchange()
  }
 }
 el('midiIn').onchange=e=>{
  if(input)input.onmidimessage=null
  reset();input=access.inputs.get(e.target.value)
  if(input)input.onmidimessage=receive
 }
 el('midiOut').onchange=e=>{stopNote();output=access.outputs.get(e.target.value);breath=-1}
 el('midiStart').onclick=async()=>{
  if(!navigator.requestMIDIAccess)return actions.report('Web MIDI is niet beschikbaar in deze browser.')
  try{
   access=await navigator.requestMIDIAccess({sysex:false})
   if(disposed)return
   access.onstatechange=update;update()
   el('midiStart').hidden=true
   el('ports').hidden=false
   actions.report('Kies een MIDI-ingang of -uitgang. Beide staan standaard uit.')
  }catch{actions.report('Geen toegang tot MIDI. Je kunt de triggers en knoppen in de studio blijven gebruiken.')}
 }
 return {
  change(k,v){
   const cc=controllers[programKeys.indexOf(k)]
   if(read().control&&cc!=null)send([176+channel(),cc,v-min(k)])
  },
  program(n){send([192+channel(),n-1])},
  meter(m,manual){
   if(!output)return
   if(m&&(manual||m.audio)){
    if(!sent){
     sent={channel:channel(),key:read().note||(lastNote>=0?lastNote:60)}
     send([144+sent.channel,sent.key,100])
    }
   }else stopNote()
   if(m&&read().control===2){
    const value=Math.min(127,Math.round(m.level*254))
    if(value!==breath){send([176+channel(),2,value]);breath=value}
   }
  },
  close(){
   disposed=true;stopNote();reset()
   if(input)input.onmidimessage=null
   if(access)access.onstatechange=null
  }
 }
}
