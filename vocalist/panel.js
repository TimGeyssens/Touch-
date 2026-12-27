import {keys,modes,scales,chords,sources,voices,roots,partLimit,partName,patch,ensure,recall,store,chooseVariation,
 programName,programs,setMode,pressKey,targets,bindClassic} from './programs.js'
import {icon,picker,pad,paintWave,clamp} from '../view.js'
import {notesAt,note} from '../music.js'

const sequence=n=>Array.from({length:n},(_,i)=>i)
const digits=n=>String(n).padStart(3,'0')
const entries=Object.entries
const optionList=x=>Object.keys(x).map(k=>[k,k])
const marks=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg']
const positions=[[4,2,18,3],[22,4,3,15],[22,22,3,15],[4,37,18,3],[1,22,3,15],[1,4,3,15],[4,19.5,18,3]]
const numeral=()=>'<svg viewBox="0 0 26 42" aria-hidden="true">'+positions.map(([x,y,w,h])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1"/>`).join('')+'</svg>'
const fader=(id,name,max)=>`<label class="rail">
 <output id="${id}Val"></output><span class="slot"><input aria-label="${name}" id="${id}" type="range" min="0" max="${max}"></span>
 <b>${name}</b></label>`
function keyboard(){
 return keys.map((name,i)=>{
  const sharp=name.length>1,order=[1,2,3,4,5,7,8,9,10,11,12,13][i]
  return `<button data-key="${i}" style="grid-column:${order}/span 2;grid-row:${sharp?1:2}" class="key note ${sharp?'black':''}" aria-label="Toets ${name}"><i></i>${name}</button>`
 }).join('')
}
const rocker=(id,label,dir)=>`<button class="rock ${dir}" id="${id}" title="${label}" aria-label="${label}">${icon(dir==='up'?'down':dir)}</button>`
const build=()=>`<link rel="stylesheet" href="${new URL('./machine.css',import.meta.url)}">
<div class="vhm">
 <div class="top">
  <button class="soft" id="listen"></button>
  <div class="record"><span id="voiceName"></span><div id="fragment"></div></div>
  <div class="wave"><canvas aria-label="Golfvorm van de zang"></canvas><i id="needle" hidden></i></div>
  <div class="banks"><span>Program</span>${picker('program',[],'','Vocalist programma')}</div>
  <button class="soft" id="guide" title="Handleiding" aria-label="Vocalist handleiding">${icon('help')}</button>
 </div>
 <section class="device" aria-label="DigiTech Vocalist VHM5">
  <div class="fascia">
   <div class="glass">
    <div class="brand"><strong><i></i>DigiTech</strong><em>VOCALIST <small>VHM5</small></em></div>
    <div class="screen">
     <div class="meter">${[0,-10,-20,-30].map(n=>`<div>${n}dB<i></i></div>`).join('')}</div>
     <div class="led"><output id="number">${numeral().repeat(3)}</output><span>Signal Lock <i id="lock"></i></span></div>
     <div class="lcd" aria-live="polite"><div><strong id="patchName"></strong><b id="variation"></b></div><div><span id="parameter"></span><span id="value"></span></div></div>
    </div>
    <div class="flags">${'<i></i>'.repeat(4)}</div>
   </div>
   <div class="steer">
    <div class="program rocker">${rocker('pgUp','Volgend programma','up')}<b>Program</b>${rocker('pgDown','Vorig programma','down')}</div>
    <div class="cross rocker">${rocker('inc','Waarde verhogen','up')}${rocker('prev','Vorige parameter','left')}<b>Parameter</b>${rocker('next','Volgende parameter','right')}${rocker('dec','Waarde verlagen','down')}</div>
   </div>
  </div>
  <div class="lower">
   <div class="mixer"><div class="rib"></div><div class="sliders">${fader('input','Input',150)}${fader('vocal','Vocal',100)}${fader('effect','Effect',100)}</div></div>
   <div class="play">
    <div class="variations">${sequence(4).map(i=>`<button data-var="${i}" class="key" aria-label="Variatie ${i+1}"><i></i>${i+1}</button>`).join('')}</div>
    <div class="keyboard">${keyboard()}</div>
   </div>
   <div class="utility"><button class="key" id="utility">Utility</button><button class="key" id="store">Store</button>
    <button class="key" id="bypass"><i></i>Bypass</button></div>
  </div>
 </section>
 <div class="quick">
  <div id="settings"></div>
  <div id="parts"></div>
  <button class="soft" id="edit" title="Alle klankinstellingen" aria-label="Klank bewerken">${icon('sliders')}</button>
 </div>
 <div class="status"><span id="msg" role="status"></span><output id="pitch"></output></div>
 <dialog id="dialog">
  <div class="heading"><h2 id="title"></h2><button class="soft" id="close" aria-label="Sluiten">${icon('close')}</button></div>
  <div id="help">
   <p><b>Speel zang</b> herhaalt de gekozen zangzin. Kies een ander fragment om het meteen te beluisteren. Met <b>Solo maat</b> hoor je één maat. <b>Speel mix</b> start vanaf die maat met alle sporen.</p>
   <p><b>Program</b> kiest een klank. De vier toetsen onder het display wisselen tussen variaties. <b>Input</b> regelt de ingang, <b>Vocal</b> de originele stem en <b>Effect</b> de extra stemmen. Met <b>Bypass</b> vergelijk je met de ingang.</p>
   <p><b>Vocoder</b> stuurt de toonhoogte van de zang naar de noten van de Juno, de melodie, de toetsen of een MIDI-klavier. Klik meerdere toetsen voor een akkoord. Met <b>16 banden</b> hoor je de synthesizer van Touché.</p>
   <p><b>Chordal</b> zoekt stemmen boven en onder de zang in een akkoord. <b>Scalic</b> volgt een toonladder. De toetsen kiezen de grondtoon. <b>Chromatic</b> verschuift in halve tonen, <b>Detune</b> in cent. <b>Pitch Correct</b> trekt de zang naar de toonladder.</p>
   <p>Gebruik het kruis om een parameter te kiezen en de waarde te wijzigen. Met <b>Store</b> bewaar je vier variaties in een gebruikersprogramma. Sla daarna je project op in de studio. De toetsen gelden per maat en de klank geldt voor het hele spoor.</p>
   <p><b>1–4</b> variaties · <b>B</b> bypass · <b>A W S E D F T G Y H U J</b> toetsen. Deze webversie heeft eigen Touché-programma’s.</p>
  </div>
  <div id="utilityPanel">
   <div id="utilities"></div>
   <div class="midi"><h3>MIDI</h3><button class="soft" id="connect">Verbind MIDI</button></div>
   <div id="ports" hidden>${picker('port',[],'','MIDI-ingang')}</div>
   <p id="midiInfo">Speel maximaal vier noten in Vocoder. Live MIDI blijft buiten de WAV. Gebruik de toetsen op het paneel voor een akkoord dat je wilt bewaren.</p>
  </div>
  <div id="editor"></div>
  <form id="storage">
   <label>Programmanaam<input maxlength="16" id="label" required></label>
   <label>Gebruikersplaats${picker('slot',[],'','Gebruikersplaats')}</label>
   <p>Bewaar de vier variaties samen. Sla daarna het project op in de studio om ze later opnieuw te laden.</p>
   <button id="commit" class="soft">Bewaar programma</button>
  </form>
 </dialog>
</div>`

const state=(el,x)=>el.setAttribute('aria-pressed',String(!!x))
function choices(p){
 const result=[['mode','Modus',entries(modes)]]
 if(p.mode==='vocoder')result.push(['source','Bron',entries(sources)],['voicing','Voicing',entries(voices)])
 if(p.mode==='classic')result.push(['source','Bron',[['lead','Melodie'],['octave','Melodie + octaaf'],['chord','Juno-106'],['keys','Toetsen']]])
 if(p.mode==='scalic'||p.mode==='correct')result.push(['root','Grondtoon',roots],['scale','Toonladder',optionList(scales)])
 if(p.mode==='chordal'){
  result.push(['source','Bron',[['juno','Juno-106'],['keys','Toetsen']]])
  if(p.source==='keys')result.push(['root','Grondtoon',roots],['chord','Akkoord',optionList(chords)])
 }
 return result
}
function params(p){
 const list=choices(p)
 const limit=partLimit(p.mode)
 if(limit){
  const values=[['off','Uit'],...sequence(limit*2+1).map(i=>[i-limit,partName(p.mode,i-limit)])]
  for(let i=0;i<4;i++)list.push(['p'+i,'Stem '+(i+1),values])
 }
 if(p.mode==='classic')list.push(['release','Release'],['air','Air'],['spread','Spread'])
 else{
  if(p.mode==='correct')list.push(['amount','Correctie'])
  else list.push(['width','Stereo'])
  if(p.mode==='vocoder')list.push(['octave','Octaaf',[[-1,'−1'],[0,'0'],[1,'+1']]])
  if(p.mode!=='detune'&&p.mode!=='correct')list.push(['detune','Detune',null,0,25,' ct'])
  list.push(['vibrato','Vibrato'],['glide','Glide'])
 }
 return list
}
const utils=[['cue','Referentietoon',[[1,'Aan'],[0,'Uit']]],['gate','Gate',null,-70,-20,' dB'],['ess','De-esser',null,0,100,'%'],['channel','MIDI-kanaal',[[0,'Alle'],...sequence(16).map(i=>[i+1,i+1])]]]
const legacy=k=>['release','air','spread'].includes(k)
const special=k=>utils.some(x=>x[0]===k)
const part=k=>/^p[0-3]$/.test(k)
const pct=n=>Math.round(n)+'%'
function keyTone(n){
 const length=9200
 return Float32Array.from({length},(_,i)=>{
  const phase=2*Math.PI*440*2**((n-69)/12)*i/44100
  return .11*(Math.sin(phase)+.16*Math.sin(2*phase))*Math.min(1,i/300)*(1-i/length)**2
 })
}

export function mountVocalist(root,api){
 root.innerHTML=build()
 const $=id=>root.getElementById(id),all=q=>[...root.querySelectorAll(q)]
 const v=()=>api.read().vocal,b=()=>api.read().bars[api.bar()],sound=()=>patch(v()),f=()=>v().vhm
 const leds=all('.meter i'),buttons=all('[data-var]'),keyboard=all('[data-key]'),segments=all('#number svg')
 const defaults={cue:true,gate:-52,ess:52,channel:0}
 const pages=['help','editor','utilityPanel','storage']
 let param='mode',timeout,reportTimer,lastStep=-2,level=0,live=null,device=null,port=null,disposed=false,held=[],lastKeys=''
 const active=()=>f()?.variation||0
 const number=()=>f()?.program||1
 const options=()=>[...programs.map((p,i)=>[i+1,digits(i+1)+' · '+p[0]]),...entries(f()?.bank||{}).map(([id,p])=>[+id,'U'+digits(id-128)+' · '+p[0]])]
 const get=k=>part(k)?sound().parts[k[1]]??'off':special(k)?+(f()||defaults)[k]:legacy(k)?v()[k]:sound()[k]
 function message(s){
  clearTimeout(reportTimer);$('msg').textContent=s
  reportTimer=setTimeout(hint,3800)
 }
 function hint(){
  const p=sound()
  $('msg').textContent=!v().on?'Bypass is aan. Kies een programma of druk op Bypass om het effect te horen.':({
   vocoder:'Kies een akkoord met de toetsen of laat de zang de Juno volgen.',
   chordal:'Kies een grondtoon met de toetsen of gebruik de akkoorden van de Juno.',
   scalic:'De toetsen kiezen de grondtoon. Kies per stem een interval in de toonladder.',
   chromatic:'Kies per stem een verschuiving in halve tonen. De toetsen geven een referentietoon.',
   detune:'Verschuif de stemmen enkele cent voor een breder koor.',
   classic:'De 16-bands vocoder van Touché. Kies een bron of speel een akkoord op de toetsen.',
   correct:'Kies een grondtoon met de toetsen en regel hoeveel de zang naar de toonladder trekt.'
  })[p.mode]
 }
 function display(label,value){
  clearTimeout(timeout)
  const p=sound()
  $('patchName').textContent=programName(v()).slice(0,16)
  $('variation').textContent='V'+(active()+1)
  if(label){
   $('parameter').textContent=label;$('value').textContent=value
   timeout=setTimeout(()=>display(),2400);return
  }
  $('parameter').textContent=v().on?modes[p.mode]:'BYPASS'
  $('value').textContent=!v().on?'Dry':p.mode==='classic'||p.mode==='vocoder'||p.mode==='chordal'?
   p.source==='keys'&&p.mode==='chordal'?keys[p.root]+' '+p.chord:p.source==='chord'?'Juno-106':sources[p.source]:
   p.mode==='scalic'||p.mode==='correct'?keys[p.root]+' '+p.scale:'4 voices'
 }
 const describe=([k,label,list,min,max,suffix='%'])=>display(label,list?list.find(x=>x[0]==get(k))?.[1]:get(k)+suffix)
 function change(fn,key){
  api.change((s,i)=>{const a=s.vocal;fn(a,s.bars[i])},key)
 }
 function changeValue(spec,val){
  const [k]=spec
  change(a=>{
   const unit=ensure(a)
   if(special(k)){unit[k]=+val;return}
   if(k==='mode')return setMode(a,val)
   const p=patch(a)
   if(part(k))p.parts[k[1]]=val==='off'?null:+val
   else if(legacy(k))a[k]=p[k]=+val
   else p[k]=typeof p[k]==='number'?+val:val
   a.on=true
   if(['source','effect','vocal'].includes(k))bindClassic(a)
  },'vhm-'+k)
  if(k==='channel')releaseMidi()
  param=k
 }
 function control(spec){
  const [k,label,options,lo=0,hi=100,unit='%']=spec
  return '<div class="control"><label for="field-'+k+'">'+label+'</label>'+
   (options?picker('field-'+k,options,get(k),label):`<div class="range"><input id="field-${k}" type="range" min="${lo}" max="${hi}" value="${get(k)}" aria-label="${label}"><output>${get(k)}${unit}</output></div>`)+'</div>'
 }
 function wire(node,list){
  node.innerHTML=list.map(control).join('')
  for(const spec of list){
   const el=$('field-'+spec[0])
   if(!el)continue
   if(spec[2])el.onchange=()=>{
    changeValue(spec,el.value)
    sync()
    if(spec[0]!=='mode')describe(spec)
    $('field-'+spec[0])?.focus({preventScroll:true})
   }
   else el.oninput=()=>{
    changeValue(spec,+el.value)
    el.nextElementSibling.textContent=get(spec[0])+(spec[5]||'%')
    reflect();describe(spec)
   }
  }
 }
 function editFields(){
  const p=sound(),list=params(p),count=choices(p).length
  wire($('settings'),list.slice(0,count))
  const quick=list.slice(count,count+(partLimit(p.mode)?4:p.mode==='correct'?2:3))
  wire($('parts'),quick)
  const extra=list.slice(count+quick.length)
  $('edit').hidden=!extra.length
  $('editor').replaceChildren()
  if($('dialog').open&&!$('editor').hidden)wire($('editor'),extra)
  if($('dialog').open&&!$('utilityPanel').hidden)wire($('utilities'),utils)
 }
 function artwork(){
  const n=number()
  $('number').setAttribute('aria-label',(n>128?'U':'P')+digits(n>128?n-128:n))
  segments.forEach((g,i)=>{
   const lit=marks[digits(n>128?n-128:n)[i]]
   ;[...g.children].forEach((el,k)=>el.classList.toggle('on',lit.includes('abcdefg'[k])))
  })
  $('number').classList.toggle('user',n>128)
  const p=sound()
  for(const k of ['input','vocal','effect']){
   $(k).value=p[k];$(k+'Val').textContent=pct(p[k])
  }
  buttons.forEach((el,i)=>{
   state(el,active()===i)
   el.title='Variatie '+(i+1)+' · '+modes[(f()?.patches||programs[0].slice(1))[i].mode]
  })
  state($('bypass'),!v().on)
 }
 function reflect(){
  artwork();display();hint();keysOn()
 }
 function paint(){
  const a=api.voice()
  if(!a)return
  const preview=api.phrase()?api.voicePreview():null
  const p=preview?api.read().bars[preview.bar].vocal:b().vocal
  const x=preview?.phrase?preview.takeOffset:p.part+(p.cut?.from??0)
  const length=preview?.phrase?preview.vocalLoop:preview?.vocalLoop===2?2-p.cut.at:p.cut?p.cut.until-p.cut.at:1
  paintWave(root.querySelector('canvas'),[a],x/v().bars,(x+length)/v().bars,false,false,null,'#fc99bf')
 }
 function sync(){
  const s=api.read()
  const opts=options()
  $('program').replaceChildren(...opts.map(([id,n])=>new Option(n,id,false,id===number())))
  const clips=s.bars.slice(0,s.span*16).flatMap(({vocal:a},i)=>{
   if(!s.clips[4][i]&&api.bar()!==i)return []
   return [[i,'Maat '+pad(i+1)+' · '+({hot:'Hot',oh:'Oh oh oh',born:'Tot geboren',tail:'Vervolg'}[a.cut?.kind]||'Fragment '+(a.part+1))]]
  })
  $('fragment').innerHTML=picker('jump',clips,api.bar(),'Zangfragment in de track')
  $('jump').onchange=e=>{const phrase=api.phrase();api.go(+e.target.value);if(phrase&&!api.phrase())api.cueVoice()}
  $('voiceName').textContent=v().name
  $('voiceName').title=v().name
  editFields();transport();reflect()
  paint()
 }
 function keysOn(){
  const p=sound(),chord=notesAt(b().juno,Math.max(0,lastStep))
  const notes=held.length?held:live?.notes.length&&api.run()&&['vocoder','classic','chordal'].includes(p.mode)?live.notes:
   p.mode==='correct'||p.mode==='scalic'?[p.root]:p.mode==='detune'||p.mode==='chromatic'?[]:targets(p,b(),Math.max(0,lastStep),chord)
  const ids=notes.map(n=>Math.round(n)%12)
  const id=ids.join(',')
  if(id===lastKeys)return
  lastKeys=id
  keyboard.forEach((el,i)=>state(el,ids.includes(i)))
 }
 function meter(m){
  live=m||null
  level=Math.max(m?.peak||0,level*.81)
  const db=20*Math.log10(Math.max(level,.00001))
  leds.forEach((el,i)=>el.classList.toggle('lit',db>=[-.5,-10,-20,-30][i]))
  $('lock').classList.toggle('lit',!!m?.note)
  const value=m?.note?note(Math.round(m.note))+' · '+Math.round(440*2**((m.note-69)/12))+' Hz':api.run()?'– Hz':'Maat '+pad(api.bar()+1)
  if($('pitch').textContent!==value)$('pitch').textContent=value
  keysOn()
 }
 let wasPhrase=false
 function transport(){
  if(wasPhrase!==api.phrase()){wasPhrase=api.phrase();paint()}
  state($('listen'),api.phrase())
  $('listen').innerHTML=icon(api.phrase()?'stop':'play')+(api.phrase()?'Stop zang':'Speel zang')
  $('listen').disabled=!api.voice()
  if(!api.run()){level=0;meter();$('needle').hidden=true}
 }
 function tick(step,_,phase){
  if(step!==lastStep){lastStep=step;keysOn()}
  const cut=b().vocal.cut
  let x=cut?(phase/16-cut.at)/(cut.until-cut.at):phase/16
  if(api.phrase()){
   const q=api.voicePreview(),at=api.read().bars[q.bar].vocal.cut?.at||0
   if(q.phrase||q.vocalLoop===2)x=(api.position()/16-q.bar-at)/(q.vocalLoop-at)
  }
  $('needle').hidden=x<0||x>=1
  if(x>=0&&x<1)$('needle').style.left=x*100+'%'
 }
 function program(id){
  change(a=>recall(a,id));param='mode';sync()
 }
 function move(step){
  const ids=options().map(([n])=>n)
  program(ids[(ids.indexOf(number())+step+ids.length)%ids.length])
 }
 function select(i){
  change(a=>chooseVariation(a,i));param='mode';sync()
 }
 function navigate(by,edit){
  const list=params(sound())
  const n=Math.max(0,list.findIndex(x=>x[0]===param))
  const spec=list[edit?n:(n+by+list.length)%list.length]
  param=spec[0]
  if(edit){
   const [k,,opts,min=0,max=100]=spec
   const i=opts?.findIndex(x=>x[0]==get(k))
   changeValue(spec,opts?opts[(i+by+opts.length)%opts.length][0]:clamp(get(k)+by,min,max))
   sync()
  }
  describe(spec)
 }
 $('pgUp').onclick=()=>move(1);$('pgDown').onclick=()=>move(-1)
 $('prev').onclick=()=>navigate(-1,false);$('next').onclick=()=>navigate(1,false)
 $('inc').onclick=()=>navigate(1,true);$('dec').onclick=()=>navigate(-1,true)
 $('program').onchange=e=>program(+e.target.value)
 $('listen').onclick=api.cueVoice
 $('bypass').onclick=()=>{change(a=>a.on=!a.on);reflect()}
 buttons.forEach((el,i)=>el.onclick=()=>select(i))
 for(const k of ['input','vocal','effect']){
  $(k).oninput=e=>{changeValue([k],e.target.value);reflect();display({input:'Input',vocal:'Vocal',effect:'Effect'}[k],pct(sound()[k]))}
  $(k).ondblclick=()=>{changeValue([k],k==='input'?100:70);reflect()}
 }
 function key(i){
  const p=sound()
  if(!api.run()&&(f()?.cue??true))api.hear(keyTone(i+48))
  if(p.mode==='detune'||p.mode==='chromatic'){
   display('Toon',keys[i]);return
  }
  change((a,b)=>pressKey(a,b,i));sync()
  if(['classic','vocoder'].includes(p.mode))message('Maat '+pad(api.bar()+1)+' · '+b().vocal.keys.map(n=>keys[n]).join(' + ')+' · Klik nogmaals om een toets los te laten.')
 }
 keyboard.forEach((el,i)=>el.onclick=()=>key(i))
 function popup(id,title){
  for(const page of pages)$(page).hidden=id!==page
  $('title').textContent=title
  $('dialog').showModal()
  editFields()
 }
 $('close').onclick=()=>$('dialog').close()
 $('guide').onclick=()=>popup('help','DigiTech Vocalist VHM5')
 $('edit').onclick=()=>popup('editor','Klank · '+programName(v()))
 $('utility').onclick=()=>popup('utilityPanel','Utility')
 $('store').onclick=()=>{
  const bank=f()?.bank||{}
  const free=sequence(128).find(i=>!bank[i+129])??0
  $('label').value=programName(v())
  $('slot').replaceChildren(...sequence(128).map(i=>new Option('U'+digits(i+1)+' · '+(bank[i+129]?.[0]||'Leeg'),i+1,false,i===free)))
  $('slot').onchange=()=>$('commit').textContent=bank[128+(+$('slot').value)]?'Overschrijf programma':'Bewaar programma'
  $('slot').onchange()
  popup('storage','Store · vier variaties')
  $('label').focus();$('label').select()
 }
 $('storage').onsubmit=e=>{
  e.preventDefault()
  const slot=+$('slot').value
  change(a=>store(a,slot,$('label').value));$('dialog').close();sync()
  message('U'+digits(slot)+' bewaard. Sla je project op in de studio om dit programma te behouden.')
 }
 function releaseMidi(){
  held=[];api.vocalKeys([]);keysOn()
 }
 function midi({data:[status,n,value]}){
  const channel=f()?.channel||0,type=status&240
  if(channel&&channel!==(status&15)+1)return
  if(type===192){if(n<programs.length)program(n+1);return}
  if(type===176){
   if(n===123||n===120)releaseMidi()
   if(n===64&&value>=64)$('bypass').click()
   return
  }
  if(type!==144&&type!==128)return
  held=held.filter(m=>m!==n)
  if(type===144&&value)held=[...held.slice(-3),n]
  if(!v().vhm&&held.length)change(a=>{ensure(a)})
  api.vocalKeys(held);keysOn()
 }
 function ports(){
  const inputs=[...device.inputs.values()].filter(p=>p.state==='connected')
  if(port&&!inputs.includes(port)){port.onmidimessage=null;port=null;releaseMidi()}
  $('port').replaceChildren(new Option('Geen ingang',''),...inputs.map(p=>new Option(p.name,p.id)))
  $('ports').hidden=false
  $('port').value=port?.id||''
  $('midiInfo').textContent=inputs.length?'Kies een ingang. Noten spelen live. Gebruik de toetsen op het paneel voor de WAV-export.':'Geen MIDI-ingang gevonden. Sluit een klavier aan of speel met de toetsen op het paneel.'
 }
 $('port').onchange=e=>{
  if(port)port.onmidimessage=null
  releaseMidi();port=device.inputs.get(e.target.value)||null
  if(port)port.onmidimessage=midi
 }
 $('connect').onclick=async()=>{
  try{
   if(!navigator.requestMIDIAccess)throw Error()
   const access=await navigator.requestMIDIAccess()
   if(disposed)return
   device=access;device.onstatechange=ports;ports()
   $('connect').hidden=true
  }catch{$('midiInfo').textContent='MIDI is niet beschikbaar. De toetsen op het paneel werken zonder MIDI.'}
 }
 const resize=new ResizeObserver(paint)
 resize.observe(root.querySelector('canvas'))
 sync()
 return {sync,tick,transport,meter,prepare(){api.vocalKeys(held)},
  keys(e){
   if(e.altKey||e.repeat)return
   const k=['KeyA','KeyW','KeyS','KeyE','KeyD','KeyF','KeyT','KeyG','KeyY','KeyH','KeyU','KeyJ'].indexOf(e.code)
   if(k>=0){e.preventDefault();key(k)}
   if(e.code==='KeyB')$('bypass').click()
   if(/^[1-4]$/.test(e.key))select(+e.key-1)
   if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();navigate(e.code==='ArrowLeft'?-1:1,false)}
   if(e.code==='ArrowUp'||e.code==='ArrowDown'){e.preventDefault();navigate(e.code==='ArrowUp'?1:-1,true)}
  },
  destroy(){
   disposed=true;resize.disconnect()
   if(port)port.onmidimessage=null
   if(device)device.onstatechange=null
   api.vocalKeys([])
   clearTimeout(timeout);clearTimeout(reportTimer)
  }}
}
