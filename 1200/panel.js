import {paintWave,textSafe,pad,clamp} from '../view.js'
import {program,editProgram,fresh,active,label,effectiveSteps,putSteps,multi,strike,eventAt,position} from './voice.js'

const bankNames=['Original','Short cuts','Reverse','Multi pitch']
const modes={mix:'Mix',tune:'Tune',decay:'Decay',start:'Start',end:'End',tone:'Filter'}
const eight=Array.from({length:8},(_,i)=>i)
const button=(id,name,tip,cls='')=>`<button class="key ${cls}" id="${id}" title="${tip}">${name}</button>`
const lamp=(id,name,tip)=>`<button class="lamp" id="${id}" title="${tip}"><i></i>${name}</button>`
const rotary=(id,name)=>`<div class="rotary"><div id="${id}" role="slider" aria-label="${name}" tabindex="0" aria-valuemin="0" aria-valuemax="100"><b></b></div><span>${name}</span></div>`
const panel=(title,body,cls)=>`<section class="${cls}" aria-label="${title}"><h2>${title}</h2>${body}</section>`
const voice=i=>`<div class="channel">
  <output></output>
  <div class="fader"><span></span><i></i><input aria-orientation="vertical" type="range" min="0" max="100" step="1"></div>
  <div class="legend"><i></i><b>${i+1}</b></div>
  <button class="pad" aria-keyshortcuts="${i+1}"><canvas></canvas><span></span></button>
 </div>`
const frame=`<link rel="stylesheet" href="./1200/machine.css">
<main aria-label="Virtuele E-mu SP-1200">
 <header>
  <div class="brand"><strong>SP<span>-</span>1200</strong><small>Sampling Percussion</small></div>
  <div class="stripes"></div>
  <div class="makers"><b>E-mu</b> <span>Systems</span></div>
 </header>
 <div class="upper">
  ${panel('Sample',`<label class="picker"><select aria-label="Kies sample" id="sample"></select></label>
   <div id="sourceWave"><canvas></canvas><i class="sliceZone"></i><i class="needle" hidden></i>${eight.map(i=>`<button aria-label="Bronfragment ${i+1}" title="Wijs fragment ${i+1} toe aan deze pad">${i+1}</button>`).join('')}</div>
   <div class="actions">${button('load','Import','Importeer een audiobestand')+button('trim','Trim','Knip de volledige bronloop')+button('save','Save','Sla het hele project op')}</div>`,'source')}
  ${panel('Master control',`<div class="control">
   <div class="lcd"><div id="displayA"></div><div id="displayB"></div></div>
   <div class="dials">${rotary('volume','Mix volume')+rotary('drive','Drive')}
   <label class="tempo"><input id="tempo" type="number" min="75" max="165" aria-label="Tempo in BPM"><span>Tempo</span></label></div>
  </div>`,'master')}
  ${panel('Set-up',`<div class="character">${lamp('sp','12 bit','12-bit sampling op 26,04 kHz')+lamp('vinyl','45 / 33','Versneld samplen en op de originele toonhoogte afspelen')+lamp('clean','Clean','Zonder 12-bit omzetting')}</div>
    <div class="edit">${lamp('reverse','Reverse','Keer alleen de gekozen pad om')+lamp('multi','Multi pitch','Verdeel de gekozen klank over de acht pads van bank D')+lamp('bypass','Bypass','Schakel alle SP-bewerkingen tijdelijk uit')}</div>`,'setup')}
 </div>
 <div class="performance">
  ${panel('Sliders',`<div class="functions">${Object.entries(modes).map(([id,name])=>lamp(id,name,name+' per pad')).join('')}</div>`,'mode')}
  ${panel('Performance',`<div class="channels">${eight.map(voice).join('')}</div>`,'pads')}
  <div class="side">
   ${panel('Select bank',`<div class="banks">${bankNames.map((name,i)=>button('bank'+i,'ABCD'[i],name)).join('')}</div><output id="bankName"></output>`,'bank')}
   ${panel('Segment',`<div class="transport">${button('run','Run / Stop','Herhaal deze maat solo · spatie')+button('record','Record','Speel met de pads een patroon in','red')+lamp('guide','Met beat','Luister met een vaste TR-909-beat')}</div>`,'segment')}
  </div>
 </div>
 <div class="sequencer">
  <div class="row"><h2>Step program</h2><span id="bar"></span>
   <div class="utilities">${button('padReset','Reset pad','Herstel deze pad naar het oorspronkelijke bronfragment')+button('original','Origineel','Gebruik de oorspronkelijke volgorde van deze maat')+button('clear','Wis maat','Wis alle SP-stappen in deze maat')}</div></div>
  <div class="steps">${Array.from({length:16},(_,i)=>`<button data-index="${i}"><small>${pad(i+1)}</small><b></b></button>`).join('')}</div>
 </div>
 <i class="screw"></i><i class="screw"></i><i class="screw"></i><i class="screw"></i>
</main>
<footer><span id="info" role="status"></span><button id="help">Uitleg</button></footer>
<div id="manual" hidden>
 <p><b>Spelen</b> · Klik op een pad of gebruik de toetsen 1–8. De golfvorm bovenaan toont de acht fragmenten van de bron. Klik erop om een ander fragment aan de gekozen pad toe te wijzen. Met Start en End knip je die pad bij.</p>
 <p><b>Bewerken</b> · Kies links wat de acht schuiven regelen. Tune werkt in halve tonen. Dubbelklik op een schuif om hem te herstellen. A start met de oorspronkelijke fragmenten, B met korte stukjes, C achterstevoren. Multi pitch zet de geselecteerde klank op acht toonhoogtes in D en vervangt de vorige D-bank. Alle padinstellingen gelden voor de hele track.</p>
 <p><b>Programmeren</b> · Klik op een stap om de geselecteerde pad neer te zetten. Nog een klik verwijdert hem. Een volgende slag stopt de vorige. Record start een lus en zet je slagen op de dichtstbijzijnde zestiende. Druk opnieuw op Record om te stoppen met opnemen.</p>
 <p><b>Klank</b> · Kies 12 bit voor de SP-klank of 45 / 33 voor een doffere, korrelige versie. Clean schakelt de digitale kleuring uit. Bypass laat de oorspronkelijke sampler in het arrangement horen. Bij een bewerking wordt de SP weer actief. In de studio blijven Filter FX en de mix beschikbaar.</p>
</div>`

export function mount1200(root,api){
 root.innerHTML=frame
 const $=sel=>root.querySelector(sel),all=sel=>[...root.querySelectorAll(sel)]
 const on=(el,v)=>el.setAttribute('aria-pressed',String(!!v))
 const channels=all('.channel'),pads=all('.pad'),steps=all('.steps button')
 const faders=all('.fader input'),bins=all('#sourceWave button')
 const stock=program(),sp=()=>api.read().sample.sp||stock
 const current=()=>sp().pads[id]
 const group=()=>id>>3
 let id=0,mode='mix',recording=false,priorBar=-1,previousStep=-2,priorSource=null
 let msg='',timer,pulseTimer,bankDraw='',playID=-1,disposed=false
 const needle=$('.needle')
 const value=(key,x)=>key==='tune'?(x>0?'+':'')+x+' st':x+'%'
 function note(message){
  msg=message;clearTimeout(timer)
  timer=setTimeout(()=>{msg='';display()},1700)
  display()
 }
 function display(){
  const s=api.read(),p=current()
  $('#displayA').textContent=label(id)+'  SLICE '+pad(p.slice+1)+'   '+(p.reverse?'REV':'FWD')
  $('#displayB').textContent=msg||modes[mode].toUpperCase()+'  '+value(mode,p[mode])+'  '+(active(s.sample)?{sp:'12 BIT',clean:'CLEAN',vinyl:'45/33'}[sp().mode]:'BYPASS')
  $('#info').textContent=!api.source()?'Sample laden…':recording?'Opname loopt. Speel met 1–8 en druk nogmaals op Record om de invoer te stoppen.':
   !active(s.sample)?'De pads laten de SP horen. Klik op 12 bit of op een stap om de SP in de track te gebruiken.':
   'Speel met 1–8. Klik op een stap om de gekozen pad te plaatsen of weg te halen.'
 }
 function change(fn,key){
  api.change((s,n)=>fn(editProgram(s),s,n),key)
  sync()
 }
 function waves(force=false){
  const source=api.source()
  if(!source)return
  const channel=sp().pads.slice(group()*8,group()*8+8)
  const key=channel.map(p=>[p.slice,p.start,p.end,+p.reverse].join('.')).join(',')
  if(source!==priorSource||force)paintWave($('#sourceWave canvas'),source,0,1,false,true,null,'#97e4e6')
  if(force||source!==priorSource||key!==bankDraw){
   channel.forEach((p,i)=>paintWave($canvas(pads[i]),source,(p.slice+p.start*.01)/8,(p.slice+p.end*.01)/8,p.reverse,false,null,'#384449'))
   priorSource=source;bankDraw=key
  }
 }
 function $canvas(pad){return pad.querySelector('canvas')}
 function sync(){
  if(disposed)return
  const s=api.read(),m=s.sample,p=current(),bank=group(),b=api.bar()
  if(priorBar!==b){priorBar=b;previousStep=-2;recording=false}
  if($('#sample').value!==m.id||$('#sample').selectedOptions[0]?.textContent!==m.name){
   $('#sample').innerHTML=[...(m.id==='custom'?[m]:[]),...api.library].map(x=>`<option value="${textSafe(x.id)}">${textSafe(x.name)}</option>`).join('')
   $('#sample').value=m.id
  }
  $('#tempo').value=s.bpm
  for(const [key,v] of [['volume',s.level[0]],['drive',sp().drive]]){
   const el=$('#'+key)
   el.style.setProperty('--angle',(-137+v*2.74)+'deg')
   el.setAttribute('aria-valuenow',v);el.title=v+'%'
  }
  for(const k of Object.keys(modes))on($('#'+k),k===mode)
  for(const k of ['clean','sp','vinyl'])on($('#'+k),sp().mode===k)
  on($('#reverse'),p.reverse);on($('#bypass'),!active(m))
  on($('#guide'),api.beat());on($('#run'),api.playing());on($('#record'),recording)
  $('#bar').textContent='Maat '+pad(b+1)
  $('#bankName').textContent=bankNames[bank]
  for(let i=0;i<4;i++)on($('#bank'+i),i===bank)
  const pattern=effectiveSteps(s,b)
  steps.forEach((el,k)=>{
   const hit=pattern[k],name=label(hit)
   el.querySelector('b').textContent=name
   el.setAttribute('aria-label','Stap '+(k+1)+(hit<0?', leeg':', pad '+name))
   el.title=hit===id?'Wis '+name:'Plaats '+label(id)
   on(el,hit>=0)
  })
  channels.forEach((el,i)=>{
   const index=bank*8+i,pad=sp().pads[index],name=label(index)
   const f=faders[i],x=pad[mode]
   const min=mode==='tune'?-12:0,max=mode==='tune'?12:100
   f.min=min;f.max=max;f.value=x
   f.setAttribute('aria-label',modes[mode]+' '+name)
   f.setAttribute('aria-valuetext',value(mode,x));f.title=modes[mode]+' '+name+' · '+value(mode,x)
   f.parentElement.style.setProperty('--v',(x-min)/(max-min))
   el.querySelector('output').textContent=mode==='tune'&&x>0?'+'+x:x
   el.classList.toggle('selected',index===id)
   pads[i].querySelector('span').textContent=name
   pads[i].setAttribute('aria-label','Pad '+name)
   pads[i].title=name+' · fragment '+(pad.slice+1)+' · toets '+(i+1)
   on(pads[i],index===id);on(bins[i],p.slice===i)
  })
  const zone=$('.sliceZone')
  zone.style.left=(p.slice+p.start*.01)*12.5+'%'
  zone.style.width=(p.end-p.start)/8+'%'
  waves();display()
  tick(api.step(),true)
 }
 function hit(i,write=true){
  id=group()*8+i
  const src=api.source()
  if(!src){display();return}
  if(recording&&write&&api.playing()){
   const k=Math.round(api.phase())%16
   setStep(k,false)
  }else sync()
  api.strike(strike(api.read(),src,id,sp()))
  clearTimeout(pulseTimer);for(const el of pads)el.classList.remove('strike')
  pads[i].classList.add('strike')
  pulseTimer=setTimeout(()=>pads[i].classList.remove('strike'),130)
 }
 function setStep(k,erase=true){
  const seq=effectiveSteps(api.read(),api.bar())
  seq[k]=erase&&seq[k]===id?-1:id
  change((_,s,n)=>putSteps(s,n,seq))
 }
 for(const [i,pad] of pads.entries()){
  pad.onpointerdown=e=>{if(!e.button)hit(i)}
  pad.onclick=e=>{if(!e.detail)hit(i)}
  bins[i].onclick=()=>{change(x=>x.pads[id].slice=i);hit(id%8,false)}
 }
 function setFader(i,v){
  id=group()*8+i
  const p=current()
  if(mode==='start')v=Math.min(v,p.end-1)
  if(mode==='end')v=Math.max(v,p.start+1)
  msg=''
  change(x=>x.pads[id][mode]=v,'sp-'+mode+'-'+id)
 }
 faders.forEach((el,i)=>{
  el.oninput=()=>setFader(i,+el.value)
  el.ondblclick=()=>setFader(i,fresh(i)[mode])
 })
 for(const key of Object.keys(modes))$('#'+key).onclick=()=>{mode=key;msg='';sync()}
 for(const key of ['clean','sp','vinyl'])$('#'+key).onclick=()=>{msg='';change(x=>x.mode=key)}
 for(let i=0;i<4;i++)$('#bank'+i).onclick=()=>{id=i*8+(id%8);msg='';sync()}
 $('#bypass').onclick=()=>{
  const enabled=active(api.read().sample)
  change(x=>x.enabled=!enabled)
 }
 $('#padReset').onclick=()=>change(x=>x.pads[id]=fresh(id))
 $('#reverse').onclick=()=>change(x=>x.pads[id].reverse=!x.pads[id].reverse)
 $('#multi').onclick=()=>{
  change(x=>multi(x,id,3));id=29;sync();note('MULTI PITCH  D1–D8')
 }
 $('#clear').onclick=()=>change((_,s,n)=>putSteps(s,n,Array(16).fill(-1)))
 $('#original').onclick=()=>change((_,s,n)=>delete s.bars[n].spSteps)
 steps.forEach((el,k)=>el.onclick=()=>setStep(k))
 $('#run').onclick=()=>{recording=false;api.solo();sync()}
 $('#record').onclick=async()=>{
  if(recording){recording=false;sync();return}
  if(!api.source())return
  if(!api.playing())await api.solo()
  if(disposed)return
  recording=api.playing()
  sync()
 }
 $('#guide').onclick=()=>{api.guide();sync()}
 $('#load').onclick=api.upload
 $('#save').onclick=api.save
 $('#trim').onclick=api.trim
 $('#sample').onchange=async e=>{await api.load(e.target.value);sync()}
 $('#tempo').onchange=e=>{api.tempo(+e.target.value);sync()}
 $('#help').onclick=()=>{
  const el=$('#manual')
  el.hidden=!el.hidden;$('#help').textContent=el.hidden?'Uitleg':'Sluiten'
  if(!el.hidden)el.scrollIntoView({block:'nearest'})
 }
 for(const key of ['drive','volume']){
  const el=$('#'+key)
  const get=()=>key==='drive'?sp().drive:api.read().level[0]
  const set=v=>{
   v=clamp(Math.round(v),0,100)
   if(key==='drive')change(x=>x.drive=v,'sp-drive')
   else{api.change(s=>s.level[0]=v,'level0');sync()}
   note((key==='drive'?'DRIVE':'MIX VOLUME')+'  '+v+'%')
  }
  el.onpointerdown=e=>{
   el.setPointerCapture(e.pointerId)
   const val=get(),y=e.clientY,x=e.clientX
   el.onpointermove=b=>set(val+(y-b.clientY+(b.clientX-x)*.6)*(b.shiftKey?.2:.8))
   el.onlostpointercapture=()=>el.onpointermove=null
  }
  el.onkeydown=e=>{
   const dx={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1,Home:-100,End:100,PageUp:10,PageDown:-10}[e.key]
   if(dx){e.preventDefault();e.stopPropagation();set(get()+dx)}
  }
  el.ondblclick=()=>set(key==='drive'?0:80)
 }
 const resize=new ResizeObserver(()=>waves(true))
 resize.observe($('#sourceWave'))
 function tick(k,force=false,time=k){
  const state=api.read(),bar=api.bar()
  if(time>=0&&active(state.sample)&&(api.playing()||state.clips[0][bar])){
   const pos=position(state,bar,time)
   needle.hidden=!pos
   if(pos)needle.style.left=pos.fraction*100+'%'
  }else needle.hidden=true
  if(k===previousStep&&!force)return
  previousStep=k
  if(recording&&!api.playing()){recording=false;on($('#record'),false);display()}
  const e=k>=0?eventAt(state.sample,state.bars[bar],bar,k,false,{}):null
  playID=e&&e.start===k&&(api.playing()||state.clips[0][bar])?e.id:-1
  on($('#run'),api.playing());on($('#record'),recording)
  steps.forEach((el,i)=>el.classList.toggle('now',k===i))
  channels.forEach((el,i)=>el.classList.toggle('playing',playID===group()*8+i))
 }
 sync()
 return {sync,tick,keys(e){
  if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
  if(/^[1-8]$/.test(e.key)){e.preventDefault();hit(+e.key-1)}
  if(/^[a-d]$/i.test(e.key)){e.preventDefault();$('#bank'+'abcd'.indexOf(e.key.toLowerCase())).click()}
 },destroy(){disposed=true;clearTimeout(timer);clearTimeout(pulseTimer);resize.disconnect()}}
}
