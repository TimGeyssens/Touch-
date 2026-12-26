import {enable,globalSettings,patch,preset,recall,storePatch,setValue,newPole,nameOf,min,max,clamp,sources,
 waveforms,divisions,envTime,lfoHz,db,thresholdDb,cutoffHz,triggerPatterns,setPattern} from './programs.js'
import {connectMidi,dump,readDump} from './midi.js'
import {routes,lengths,loopLength,setLoopLength} from '../filter-ui.js'
import {icon,picker,pad} from '../view.js'
import {note} from '../music.js'

const series=n=>Array.from({length:n},(_,i)=>i)
const labels={
 gain:'Gain',threshold:'Trigger Level',
 fa:'VCF Attack',fd:'VCF Decay',fs:'VCF Sustain',fr:'VCF Release',
 va:'VCA Attack',vd:'VCA Decay',vs:'VCA Sustain',vr:'VCA Release',
 fEnv:'VCF Env Cutoff',vEnv:'VCA Env Volume',speed:'LFO Speed',shape:'LFO Shape',speedMod:'Speed Mod',speedSrc:'Speed Source',
 cutMod:'Cutoff Mod',resMod:'Reso Mod',volMod:'Volume Mod',panMod:'Pan Mod',
 cutSrc:'Cutoff Source',resSrc:'Resonance Source',volSrc:'Volume Source',panSrc:'Panning Source',
 cutoff:'Cutoff',res:'Resonance',volume:'Volume',pan:'Panning',gate:'Gate Time',source:'Source',trigger:'Trigger',
 control:'MIDI Control',channel:'MIDI Channel',note:'MIDI Note',device:'Device ID'
}
const rows=[
 ['fa','fd','fs','fr'],['va','vd','vs','vr'],
 ['fEnv','vEnv','speed','speedMod'],['cutMod','resMod','volMod','panMod'],
 ['cutoff','res','volume','pan'],['gate','source','control','channel']
]
const shifted={speed:'shape',speedMod:'speedSrc',cutMod:'cutSrc',resMod:'resSrc',volMod:'volSrc',panMod:'panSrc',source:'trigger',control:'note',channel:'device'}
const titles=['VCF Envelope','VCA Envelope','Envelopes & LFO','Modulation','Filter & Output','Trigger & MIDI']
const names={shape:waveforms,source:['Audio','MIDI','All'],trigger:['Multi','Single'],control:['Off','Ctr','CtS']}
const frequency=hz=>hz<1000?Math.round(hz)+' Hz':(hz*.001).toFixed(2)+' kHz'
const time=t=>t<1?Math.round(t*1000)+' ms':t.toFixed(2)+' s'
function format(k,v,p){
 if(k.endsWith('Src'))return sources[v]
 if(names[k])return names[k][v]
 if(k==='cutoff')return frequency(cutoffHz(v))
 if(k==='speed')return p.sync?divisions[p.sync]:lfoHz(v).toFixed(2)+' Hz'
 if(k==='gate')return time(v*.008)
 if(k==='gain')return db(v).toFixed(1)+' dB'
 if(k==='threshold')return thresholdDb(v).toFixed(1)+' dB'
 if(k==='channel')return v||'Omni'
 if(k==='note')return v?note(v):'In'
 if(/^[fv][adr]$/.test(k))return time(envTime(v))
 if(k==='pan')return v?(v<0?'L ':'R ')+Math.abs(v):'Center'
 return (min(k)<0&&v>0?'+':'')+v
}
const leds={0:63,1:6,2:91,3:79,4:102,5:109,6:125,7:7,8:127,9:111,'-':64,P:115,E:121,C:57,S:109,A:119,L:56,r:80,t:120,d:94,o:92,n:84,u:28,J:30,U:62,b:124,F:113,H:118}
const segments=`<svg viewBox="0 0 124 64" aria-hidden="true">
 ${series(3).map(i=>`<g transform="translate(${6+i*40} 3) skewX(-5)">
 ${['6,1 27,1 30,4 26,7 7,7 3,4','28,8 31,5 34,8 34,25 31,28 28,25','28,33 31,30 34,33 34,51 31,54 28,51','7,52 26,52 30,55 27,58 6,58 3,55','0,33 3,30 6,33 6,51 3,54 0,51','0,8 3,5 6,8 6,25 3,28 0,25','6,26 27,26 30,29 27,32 6,32 3,29'].map(ps=>'<polygon points="'+ps+'"/>').join('')}
 <circle cx="38" cy="55" r="3.1"/></g>`).join('')}</svg>`
const dial=i=>`<div class="dial d${i}">
 <div class="rotary" role="slider" tabindex="0" aria-orientation="vertical">
  <div class="skirt"><i></i><i></i></div><div class="shaft"><div class="pointer"></div></div>
 </div><output></output>
</div>`
const switches=['Attack','Decay','Sustain','Release']
function row(index){
 return `<button type="button" class="row r${index}" data-row="${index}" aria-label="${titles[index]}" title="${titles[index]}">
 <i class="led"></i>${rows[index].map((k,i)=>{
  const extra=shifted[k]
  const alt=extra?(extra.endsWith('Src')?'Src':labels[extra].replace('LFO ','')):''
  return `<span>${index<2?switches[i]:labels[k]}${alt?'<em>'+((index===5&&i>=2)?'':'/')+alt+'</em>':''}</span>`
 }).join('')}${index<2?'<b>'+['VCF','VCA'][index]+'</b>':''}</button>`
}
const connections=`<div class="sockets" aria-hidden="true"><span>Audio In</span><span>Trigger In</span><span>L</span><b>Out</b><span>R</span><span>AC 9V</span><span>In</span><span>Thru</span><span>Out</span><b>MIDI</b></div>`
const badge=`<div class="badge" aria-label="Waldorf"><svg viewBox="0 0 48 48" aria-hidden="true"><clipPath id="globe"><circle cx="24" cy="24" r="22"/></clipPath><g transform="rotate(-32 24 24)" clip-path="url(#globe)" fill="none" stroke="currentColor" stroke-width="2.6">${[0,1,2,3,4].map(i=>'<path d="M-1 '+(5+i*7)+' q23 9 50 0"/>').join('')}<circle cx="24" cy="24" r="21.5"/></g></svg>waldorf</div>`
const build=()=>`<link rel="stylesheet" href="${new URL('./machine.css',import.meta.url)}">
<div class="rack">
 <div class="tools">
  <button id="power" class="square" title="Alleen de 4-Pole in- of uitschakelen" aria-label="4-Pole aan of uit">${icon('power')}4-Pole</button>
  <div class="slot"><small>Input</small>${picker('target',routes,'sample','Filter toepassen op')}</div>
  <div class="slot"><small>Program</small>${picker('program',[],'','4-Pole programma')}</div>
  <label class="blend">Mix<input type="range" min="0" max="100" id="mix" aria-label="4-Pole wet mix"><output id="wet"></output></label>
  <div class="actions"><button id="io" class="square" title="MIDI en SysEx">MIDI</button><button id="guide" title="4-Pole handleiding" aria-label="4-Pole handleiding">${icon('help')}</button></div>
 </div>
 <div class="unit"><section class="device" aria-label="Waldorf MiniWorks 4-Pole">
 ${connections}
 <div class="input">
  <h1><b>mini</b><span>WORKS</span><i>4</i>pole</h1>
  <div class="inputDials"><div>${dial(0)}<strong>Gain</strong></div><div>${dial(1)}<strong>Trigger<br>Level</strong></div></div>
  <div class="legend"><b>Modulation Sources</b><div>${sources.map((s,i)=>'<span><i>'+i+'</i>'+({3:'LFO × Aft.',4:'LFO × VCA',8:'Vel × VCA'}[i]||s)+'</span>').join('')}</div></div>
  <div class="display" role="status">${segments}<span class="sr"></span></div>
  <button id="manual" class="key silver" aria-label="Manual Trigger" title="Houd vast om de envelopes te starten (T)"><span>Manual Trigger</span></button>
  <div class="programKeys">
   <button id="up" class="key silver" aria-label="Volgend programma" title="Volgend programma"><span>Compare</span></button>
   <button id="down" class="key silver" aria-label="Vorig programma" title="Vorig programma"><span>Store</span></button>
  </div>
  ${badge}
 </div>
 <div class="modeKeys">
  <button class="key blue" id="mode" aria-label="Mode" title="Volgende rij"><span>Mode<br><em>Dump</em></span></button>
  <button class="key blue" id="shift" aria-label="Shift" title="Oranje functies aan of uit"><span>Shift</span></button>
 </div>
 <div class="matrix">
  ${[0,1,2,3,4].map(row).join('')}
  <div class="pots">${[2,3,4,5].map(dial).join('')}</div>
  ${row(5)}
  <div class="global">Global Parameters</div>
 </div>
 </section></div>
 <div class="console">
  <div class="seq">
   <div class="seqhead"><strong>Trigger</strong><span id="bar"></span>
    ${picker('pattern',[['','Patroon…'],['quarter','Op elke tel'],['offbeat','Offbeat'],['funk','Funk'],['clear','Wis triggers']],'','Triggerpatroon')}
    <label>Lus ${picker('length',lengths,loopLength(),'Lengte van de filterlus')}</label>
    <label>LFO sync ${picker('sync',divisions.map((d,i)=>[i,d]),0,'LFO sync')}</label>
   </div>
   <div class="steps">${series(16).map(i=>`<button aria-label="Trigger stap ${i+1}" data-step="${i}">${i+1}</button>`).join('')}</div>
  </div>
  <div class="response"><div><strong>Cutoff</strong><output id="hz"></output></div><canvas id="scope" width="520" height="120" aria-label="Actuele filterrespons"></canvas></div>
 </div>
 <div class="info"><span id="status" role="status"></span><span id="listen"></span></div>
 <dialog id="popup"><div class="modalTitle"><strong id="heading"></strong><button id="dismiss" aria-label="Sluiten">${icon('close')}</button></div>
  <section id="help">
   <p><b>Luister lus</b> herhaalt het gekozen stuk met alle actieve sporen. Kies de lengte bij Lus. <b>Speel mix</b> begint op de geselecteerde maat.</p>
   <p><b>4-Pole</b> schakelt alleen dit apparaat. De hoofdschakelaar Filter FX bedient ook de getekende curve. De curve komt eerst. De 4-Pole verwerkt een monosignaal en verdeelt het over links en rechts. Met Mix voeg je het originele stereogeluid toe.</p>
   <p>Klik op een rij of druk op <b>Mode</b>. Sleep een knop omhoog of omlaag, gebruik de pijltjestoetsen of dubbelklik om de beginwaarde te herstellen. <b>Shift</b> kiest de oranje functies. De rode knop regelt de eerste kolom van de gekozen rij.</p>
   <p><b>Manual Trigger</b> of T start beide envelopes. De 16 stappen doen dat op het ritme. Probeer programma 19 met het offbeatpatroon. In rij 6 regel je de audio- en MIDI-trigger. De vijf lampjes erboven geven dan het ingangsniveau aan.</p>
   <p><b>Shift + Compare</b> wisselt tussen de bewerkte en bewaarde klank. Kies <b>Shift + Store</b>, kies een plaats met de programmaknoppen en druk opnieuw op Shift + Store. Mode annuleert. De eerste 20 plaatsen zijn bewerkbaar. Sla daarna je project op in de studio.</p>
   <p><b>Shift + Dump</b> exporteert de huidige klank als een SysEx-bestand. MIDI en import vind je via MIDI. Live MIDI en handmatige triggers worden niet opgenomen. Gebruik de stappen voor de WAV-export.</p>
  </section>
  <section id="midi">
   <p>Koppel een MIDI-apparaat voor noten, programmakeuze en controllers. Een gekozen uitgang kan ook triggers en bewegingen versturen.</p>
   <button id="midiStart" class="square">Verbind MIDI</button>
   <div id="ports" hidden><label>Ingang <select id="midiIn"></select></label><label>Uitgang <select id="midiOut"></select></label></div>
   <h3>SysEx</h3><p>Bewaar de klank of alle 20 gebruikersplaatsen. Sync, gain, triggerniveau, mix en stappen worden alleen in het Touché-project opgeslagen.</p>
   <div class="files"><button id="savePatch" class="square">Klank .syx</button><button id="saveAll" class="square">Bank .syx</button>
   <button id="load" class="square">Importeer .syx</button><input id="file" type="file" accept=".syx" hidden></div>
   <p id="fileMsg" role="status"></p>
  </section>
 </dialog>
</div>`

function drawResponse(canvas,hz,res,mix,active){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height
 c.clearRect(0,0,w,h)
 c.strokeStyle='#b8d1d62a';c.lineWidth=1.6;c.beginPath()
 const at=f=>w*Math.log(f/24)/Math.log(750)
 for(const x of [70,200,500,1000,2500,6000,12000]){c.moveTo(at(x),0);c.lineTo(at(x),h)}
 for(const y of [34,73,112]){c.moveTo(0,y);c.lineTo(w,y)}
 c.stroke()
 // Transfer of four identical LP poles in a feedback loop, small signal.
 const k=4.19*(res/127)**2,dry=1-mix
 const trace=new Path2D()
 for(let x=0;x<=w;x+=2){
  const u=24*750**(x/w)/hz,u2=u*u
  const a=1-6*u2+u2*u2+k,b=4*u*(1-u2)
  const t=mix*(1+.68*k)/(a*a+b*b+1e-10)
  const db=10*Math.log10((dry+a*t)**2+(b*t)**2+1e-9)
  const y=clamp(34-db*2.35,3,h)
  if(x)trace.lineTo(x,y);else trace.moveTo(x,y)
 }
 c.strokeStyle=active?'#ffbf63':'#85939c';c.lineWidth=3.8;c.stroke(trace)
 trace.lineTo(w,h);trace.lineTo(0,h);trace.closePath()
 const grad=c.createLinearGradient(0,0,0,h)
 grad.addColorStop(0,active?'#ffb3546e':'#a2adb22a');grad.addColorStop(1,'#ffb35404')
 c.fillStyle=grad;c.fill(trace)
 c.fillStyle=active?'#ffc264af':'#a2adb266';c.fillRect(at(hz),0,2,h)
}

export function mount4Pole(root,api){
 root.innerHTML=build()
 const $=id=>root.getElementById(id),all=q=>[...root.querySelectorAll(q)]
 const fallback={...newPole(),on:false}
 const unit=()=>api.read().filterFX.four||fallback
 const active=()=>api.read().filterFX.on&&unit().on
 const pressed=(el,state)=>el.setAttribute('aria-pressed',!!state)
 const dials=all('.rotary'),steps=all('[data-step]'),modes=all('[data-row]')
 const digits=all('.display g'),screen=root.querySelector('.display .sr')
 let mode=4,shift=false,store=0,held=false,disposed=false,modeHold=false,modeUsed=false
 let holdTimer,delay,timeout,lastStep=-1,lastHz=-1,lastRes=-1,lastLevel=-1,lastTrig=-1,live=null,drag=null,bank=null
 const hint=()=>{
  if(store)return 'Kies een plaats. Shift + Store bevestigt, Mode annuleert.'
  if(!active())return '4-Pole staat uit. Zet het apparaat aan of kies een programma.'
  if(unit().compare)return 'Compare · Je hoort de opgeslagen klank. Druk op Compare om terug te keren.'
  if(shift)return 'Shift · Oranje functies actief. Compare, Store en Dump zijn beschikbaar.'
  return 'Klik op een rij en sleep een knop. Shift kiest de oranje functies.'
 }
 function report(msg){
  clearTimeout(timeout)
  if($('popup').open)$('fileMsg').textContent=msg
  $('status').textContent=msg
  timeout=setTimeout(()=>{if(!disposed)$('status').textContent=hint()},4200)
 }
 function display(str,dot=false){
  const chars=String(str).slice(-3).padStart(3,' ')
  for(let i=0;i<3;i++){
   const mask=leds[chars[i]]||0
   Array.from(digits[i].children).forEach((el,k)=>el.classList.toggle('on',k===7?dot&&i===0:!!(mask&(1<<k))))
  }
  screen.textContent=chars
 }
 function programDisplay(){
  clearTimeout(delay)
  const u=unit()
  display((store?'S':u.compare?'C':u.edit?'E':'P')+pad(store||u.program),true)
  root.querySelector('.display').classList.toggle('storing',!!store)
 }
 function showValue(k){
  clearTimeout(delay)
  const f=unit(),p=patch(f),v=Object.hasOwn(globalSettings,k)?f[k]:p[k]
  display(v)
  report(labels[k]+' · '+format(k,v,p))
  delay=setTimeout(programDisplay,1200)
 }
 function updateMeter(m){
  live=m
  const f=unit(),p=patch(f),on=active(),hz=on&&m?m.hz:cutoffHz(p.cutoff)
  const level=on&&m?clamp(Math.round(6+Math.log2(m.level+.001)),0,5):0
  if(mode===5&&level!==lastLevel){
   for(let i=0;i<5;i++)modes[i].classList.toggle('signal',4-i<level)
   lastLevel=level
  }
  if(m?.trigger!==lastTrig&&m){
   if(lastTrig>=0||m.trigger)$('manual').animate([{boxShadow:'0 0 23px #9cff72'},{boxShadow:'0 0 4px #88fa7400'}],115)
   lastTrig=m.trigger
  }
  $('manual').classList.toggle('lit',!!m?.gate&&on)
  const resonance=m?.res??p.res
  if(Math.abs(hz-lastHz)>Math.max(1,hz*.002)||lastHz<0||Math.abs(lastRes-resonance)>.5){
   $('hz').textContent=frequency(hz)
   drawResponse($('scope'),hz,resonance,f.mix/100,on)
   lastRes=resonance
   lastHz=hz
  }
 }
 function updateSteps(){
  const n=api.bar(),hits=api.read().bars[n].poleSteps
  $('bar').textContent='Maat '+pad(n+1)
  $('listen').textContent='Lus · '+pad(n+1)+(api.range()>1?' – '+pad(n+api.range()):'')
  steps.forEach((b,i)=>pressed(b,hits?.[i]))
 }
 function sync(){
  const f=unit(),p=patch(f)
  pressed($('power'),active());pressed($('shift'),shift)
  root.querySelector('.device').classList.toggle('shifted',shift)
  $('target').value=api.read().filterFX.target
  $('sync').value=p.sync
  $('mix').value=f.mix;$('wet').textContent=f.mix+'%'
  $('mix').style.setProperty('--pos',f.mix+'%')
  const bankKey=Object.keys(f.bank||{}).join(',')
  if(bank!==bankKey){
   bank=bankKey
   const picker=$('program')
   picker.replaceChildren()
   for(let group=0;group<2;group++){
    const g=document.createElement('optgroup')
    g.label=group?'Touché · vast':'Gebruiker · bewerkbaar'
    for(let i=1;i<=20;i++){
     const n=i+group*20
     g.append(new Option(pad(n)+' · '+nameOf(f,n),n))
    }
    picker.append(g)
   }
  }
  $('length').value=loopLength()
  $('program').value=store||f.program
  for(const [i,el] of modes.entries()){
   pressed(el,i===mode);el.classList.remove('signal')
  }
  lastLevel=lastHz=-1
  const keys=['gain','threshold',...rows[mode].map(k=>shift&&shifted[k]||k)]
  dials.forEach((el,i)=>{
   const k=keys[i],v=i<2?f[k]:p[k],label=format(k,v,p)
   el.dataset.key=k;el.title=labels[k]+' · '+label
   el.setAttribute('aria-label',labels[k]);el.setAttribute('aria-valuetext',label)
   el.setAttribute('aria-valuemin',min(k));el.setAttribute('aria-valuemax',max(k));el.setAttribute('aria-valuenow',v)
   el.style.setProperty('--rotation',-144+288*(v-min(k))/(max(k)-min(k))+'deg')
   el.nextElementSibling.textContent=label
  })
  $('up').setAttribute('aria-label',shift&&!store?'Compare':'Volgend programma')
  $('down').setAttribute('aria-label',shift?(store?'Store bevestigen':'Store'):'Vorig programma')
  $('mode').setAttribute('aria-label',store?'Store annuleren':shift?'Dump':'Mode')
  $('up').title=shift?'Vergelijk met opgeslagen klank':'Volgend programma'
  $('down').title=shift?'Klank opslaan':'Vorig programma'
  $('mode').title=shift?'Programma als .syx bewaren':'Volgende rij'
  $('status').textContent=hint()
  programDisplay();updateSteps();updateMeter(api.run()?live:null)
 }
 function change(fn,key){
  api.change((s,n)=>fn(enable(s),s.bars[n]),key)
  sync()
 }
 function value(k,n,midiIn=false){
  if(store){sync();return}
  if(unit().compare){sync();report('Schakel Compare uit om te bewerken.');return}
  change(f=>setValue(f,k,n),'pole-'+k)
  if(!midiIn)midi.change(k,patch(unit())[k])
  if(labels[k])showValue(k)
 }
 function program(n,midiIn=false){
  if(store){store=(n-1)%20+1;sync();return}
  change(f=>recall(f,n))
  if(!midiIn)midi.program(n)
 }
 const midi=connectMidi(root,unit,{report,event:api.pole,value:(k,v)=>value(k,v,true),program:n=>program(n,true)})
 $('power').onclick=()=>{
  const on=active()
  api.change(s=>{if(on)s.filterFX.four.on=false;else enable(s)})
  live=null;sync()
 }
 $('target').onchange=e=>change(()=>api.read().filterFX.target=e.target.value)
 $('mix').oninput=e=>value('mix',+e.target.value)
 $('sync').onchange=e=>value('sync',+e.target.value)
 $('program').onchange=e=>program(+e.target.value)
 $('length').onchange=e=>{
  setLoopLength(+e.target.value)
  api.go(api.bar())
 }
 $('pattern').onchange=e=>{
  const hits=triggerPatterns[e.target.value]
  if(hits)change((f,b)=>setPattern(b,hits))
  e.target.value=''
 }
 for(const [i,b] of steps.entries())b.onclick=()=>{
  change((f,bar)=>{
   bar.poleSteps??=Array(16).fill(0)
   bar.poleSteps[i]=+!bar.poleSteps[i]
   if(!bar.poleSteps.some(Boolean))delete bar.poleSteps
  })
 }
 function select(n){
  mode=(n+6)%6;store=0;sync()
 }
 modes.forEach((button,i)=>button.onclick=()=>select(i))
 $('shift').onclick=()=>{shift=!shift;sync()}
 function moveProgram(by){
  if(modeHold){modeUsed=true;select(mode+by);return}
  if(shift&&by>0&&!store){
   if(!unit().edit)return report('Wijzig eerst een klank om te vergelijken.')
   change(f=>f.compare=!f.compare)
  }else if(shift&&by<0){
   if(!store){
    if(unit().compare)return report('Schakel Compare eerst uit.')
    store=(unit().program-1)%20+1;shift=false;sync()
   }else{
    const n=store
    store=0;shift=false
    change(f=>storePatch(f,n))
    report('P.'+pad(n)+' bewaard. Sla in de studio ook je project op.')
   }
  }else{
   const count=store?20:40
   program(((store||unit().program)-1+by+count)%count+1)
  }
 }
 $('up').onclick=()=>moveProgram(1)
 $('down').onclick=()=>moveProgram(-1)
 $('mode').onpointerdown=()=>{modeHold=true;modeUsed=false}
 const endMode=()=>{modeHold=false}
 window.addEventListener('pointerup',endMode)
 window.addEventListener('pointercancel',endMode)
 $('mode').onclick=()=>{
  if(modeUsed){modeUsed=false;return}
  if(store){store=0;shift=false;sync();return}
  if(shift){saveFile(false);shift=false;sync();return}
  select(mode+1)
 }

 for(const el of dials){
  const read=()=>+el.getAttribute('aria-valuenow')
  const changeTo=n=>{
   const k=el.dataset.key,target=clamp(Math.round(n),min(k),max(k))
   if(modeHold){modeUsed=true;showValue(k);return}
   if(target!==read()||k==='speed'&&patch(unit()).sync)value(k,target)
  }
  const jump=e=>{
   const r=el.getBoundingClientRect()
   const angle=Math.atan2(e.clientX-r.left-r.width/2,r.top+r.height/2-e.clientY)*180/Math.PI
   const k=el.dataset.key
   changeTo(min(k)+(max(k)-min(k))*(angle+144)/288)
  }
  el.onpointerdown=e=>{
   if(e.button||drag)return
   el.focus({preventScroll:true});el.setPointerCapture(e.pointerId)
   const k=el.dataset.key
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,v:read(),range:max(k)-min(k)}
   if(modeHold){modeUsed=true;showValue(k)}
   else if(!unit().relative)jump(e)
   else showValue(k)
  }
  el.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return
   if(!unit().relative)return jump(e)
   const delta=drag.y-e.clientY+(e.clientX-drag.x)*.6
   changeTo(drag.v+delta*Math.max(.06,drag.range/(e.shiftKey?600:142)))
  }
  el.onlostpointercapture=()=>{drag=null}
  el.ondblclick=()=>{
   const k=el.dataset.key
   changeTo(Object.hasOwn(globalSettings,k)?globalSettings[k]:preset(unit(),unit().program)[k])
  }
  el.onkeydown=e=>{
   const k=el.dataset.key
   const moves={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1,PageUp:10,PageDown:-10,Home:min(k)-read(),End:max(k)-read()}
   if(!Object.hasOwn(moves,e.key))return
   e.preventDefault();e.stopPropagation()
   changeTo(read()+moves[e.key])
  }
 }
 async function startTrigger(){
  if(held)return
  if(modeHold){
   modeUsed=true
   change(f=>f.relative=+!f.relative)
   report(unit().relative?'Relatief · Sleep omhoog en omlaag.':'Jump · Klik op de ring om de stand te kiezen.')
   return
  }
  if(!active())change(()=>{})
  held=true;pressed($('manual'),true)
  clearTimeout(holdTimer)
  if(!api.run())await api.solo()
  if(disposed)return
  api.pole({manual:true})
  if(!held)holdTimer=setTimeout(()=>api.pole({manual:false}),125)
 }
 function endTrigger(){
  if(!held)return
  held=false;pressed($('manual'),false)
  holdTimer=setTimeout(()=>api.pole({manual:false}),60)
 }
 const manual=$('manual')
 manual.onpointerdown=e=>{if(!e.button){manual.setPointerCapture(e.pointerId);startTrigger()}}
 manual.onlostpointercapture=endTrigger
 manual.onclick=e=>{if(!e.detail){startTrigger();endTrigger()}}
 window.addEventListener('blur',endTrigger)
 const open=help=>{
  $('heading').textContent=help?'Waldorf MiniWorks 4-Pole':'MIDI & SysEx'
  $('help').hidden=!help;$('midi').hidden=help;$('fileMsg').textContent=''
  $('popup').showModal()
 }
 $('guide').onclick=()=>open(true)
 $('io').onclick=()=>open(false)
 $('dismiss').onclick=()=>$('popup').close()
 function saveFile(all){
  const file=new Blob([dump(unit(),all)],{type:'application/octet-stream'})
  const url=URL.createObjectURL(file)
  const a=document.createElement('a')
  a.href=url;a.download='Touché-4Pole-'+(all?'Bank':pad(unit().program))+'.syx';a.click()
  setTimeout(()=>URL.revokeObjectURL(url),2000)
 }
 $('savePatch').onclick=()=>saveFile(false)
 $('saveAll').onclick=()=>saveFile(true)
 $('load').onclick=()=>$('file').click()
 $('file').onchange=async e=>{
  const file=e.target.files[0];e.target.value=''
  if(!file)return
  try{
   if(file.size!==37&&file.size!==593)throw Error('Kies een MiniWorks-klank of een complete bank.')
   const next=readDump(new Uint8Array(await file.arrayBuffer()))
   if(disposed)return
   if(next.bank&&!confirm('De 20 gebruikersplaatsen van dit project vervangen?'))return
   store=0;shift=false
   change(f=>{recall(f,next.program);Object.assign(f,next)})
   report(next.bank?'20 klanken geïmporteerd.':'Klank geïmporteerd. Gebruik Store om hem te bewaren.')
  }catch(err){report(err.message)}
 }
 sync()
 return {
  sync,
  meter(m){updateMeter(m);midi.meter(m,held)},
  tick(k){
   if(lastStep!==k){
    steps[lastStep]?.classList.remove('now')
    steps[k]?.classList.add('now')
    lastStep=k
   }
   if(!api.run()&&live){updateMeter(null);midi.meter(null,false)}
  },
  keys(e){
   if(e.code==='KeyT'){e.preventDefault();if(!e.repeat)startTrigger()}
   if(e.code==='KeyM'&&!e.repeat)select(mode+1)
   if(e.code==='KeyL'&&!e.repeat)api.solo()
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();api.go(api.bar()+(e.key==='ArrowRight'?1:-1))}
  },
  up(e){if(e.code==='KeyT')endTrigger()},
  destroy(){
   disposed=true
   clearTimeout(delay);clearTimeout(timeout);clearTimeout(holdTimer)
   window.removeEventListener('blur',endTrigger)
   window.removeEventListener('pointerup',endMode)
   window.removeEventListener('pointercancel',endMode)
   midi.close()
  }
 }
}
