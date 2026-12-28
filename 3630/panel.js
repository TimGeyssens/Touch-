import {$,all,clamp,icon,pad} from '../view.js'
import {controls,asPercent,asValue,valueText,presets,compressor} from './compressor.js'

const pressed=(el,on)=>el.setAttribute('aria-pressed',String(!!on))
const gr=[30,25,20,15,12,9,6,5,4,3,2,1],io=[-30,-25,-20,-15,-10,-6,-4,-2,0,2,4,6]
const lamps=scale=>scale.map(n=>'<i data-db="'+n+'"></i>').join('')
const display=(kind,scale,label)=>`<div class="ledBank ${kind}"><div>${lamps(scale)}</div>
 <div class="engraved">${scale.map(n=>'<span>'+n+'</span>').join('')}</div>
 <div class="caption">${label}</div></div>`
const notes={
 threshold:'Threshold bepaalt vanaf welk niveau de compressor ingrijpt. Draai naar links voor meer compressie.',
 ratio:'Ratio bepaalt hoeveel van het geluid boven de drempel overblijft. Helemaal rechts begrenst de pieken.',
 attack:'Attack bepaalt hoe snel de compressor op een piek reageert. Een langere attack laat de eerste tik van de kick door.',
 release:'Release bepaalt hoe snel de mix weer aanzwelt. Probeer 120–200 ms voor een pompende groove.',
 output:'Output compenseert het volumeverlies. Vergelijk met de aan-uitknop bij hetzelfde luistervolume.',
 gate:'Gate dempt de stille passages onder deze drempel. Draai helemaal naar links om uit te schakelen.',
 rate:'Rate bepaalt hoe snel de gate sluit wanneer het signaal onder de drempel valt.'
}
const switches=[
 ['rms','Peak','RMS','Peak volgt pieken. RMS volgt het gemiddelde en kiest zelf attack en release.'],
 ['soft','Hard','Soft','Soft Knee maakt de overgang rond de drempel geleidelijk.'],
 ['input','Out','In','Toon het uitgangs- of ingangsniveau op de onderste meter.'],
 ['bypass','Comp','Bypass','Vergelijk het bewerkte geluid met het origineel.']
]
function channel(i){
 const side='AB'[i]
 const pot=k=>`<div class="pot" tabindex="0" role="slider" aria-label="Kanaal ${side} · ${controls[k].name}" aria-valuemin="0" aria-valuemax="100" data-pot="${k}" title="${notes[k]}">
  <strong>${controls[k].name}</strong><div class="scale3630"><b></b></div><output></output></div>`
 return `<section class="compChannel" data-side="${i}" aria-label="Kanaal ${side}">
  <div class="compCaption">CHANNEL ${side} <span>${i?'RIGHT':'LEFT'}</span><b></b><small></small></div>
  <div class="compGrid">
   <div class="compressPots">${['threshold','ratio','attack','release','output'].map(pot).join('')}</div>
   <div class="compMeters">${display('gr',gr,'Gain reduction · dB')+display('io',io,'Output · dB')}</div>
   <div class="compButtons">${switches.map(([key,a,b,h])=>`<button data-toggle="${key}" title="${h}" aria-label="Kanaal ${side} · ${a} / ${b}"><span>${a}</span><b></b><span>${b}</span></button>`).join('')}</div>
   <div class="gatePots">${pot('gate')+pot('rate')}<div class="gateLamps"><i></i> Open <i></i> Close</div></div>
  </div>
 </section>`
}
export function compressorUI(api){
 const modal=$('#compressor'),state=api.read,C=()=>state().comp,find=id=>$('#'+id,modal)
 const active=()=>state().fxOn&&C().on
 $('#compStrip').innerHTML=`<button id="compOn" aria-label="3630 aan of uit" title="3630 aan of uit">${icon('power')}</button>
 <button id="openComp" aria-label="Master FX geavanceerd · Alesis 3630" title="Alesis 3630 compressor openen">
 <strong>3630</strong><span>COMP</span><div class="miniGR">${lamps(gr)}</div><em>Geavanceerd ${icon('right')}</em></button>`
 modal.innerHTML=`<div class="compTools">
  <button id="leaveComp" class="btn">${icon('left')} Studio</button><h2>Master FX <small>/</small> Compressor</h2>
  <div class="line"><button class="icon" id="compUndo" aria-label="Ongedaan maken">${icon('undo')}</button><button class="icon" id="compRedo" aria-label="Opnieuw">${icon('redo')}</button></div>
  <button id="compArm" class="btn armTake"></button><button id="compPlay" class="btn main"></button>
 </div>
 <div class="compBody">
  <div class="compConfig">
   <div class="presetRow">${presets.map(({name},i)=>`<button data-preset="${i}"><small>${pad(i+1)}</small> ${name}</button>`).join('')}</div>
   <label>Detectie <select id="compSource"><option value="mix">Hele mix</option><option value="kick">TR-909 kick</option></select></label>
  </div>
  <div class="rack3630"><div class="rackEar"></div>
   <div class="rackFace">
    <div class="brand3630"><b>ALESIS</b> <strong>3630 COMPRESSOR</strong> <span>RMS/PEAK DUAL CHANNEL COMPRESSOR WITH GATE</span>
      <button id="compPower" aria-label="Compressor aan of uit"><i></i> POWER</button></div>
    <div class="chPair">${channel(0)+channel(1)}</div>
   </div><div class="rackEar"></div>
  </div>
  <div class="compOutput">
   <div class="compOptions">
    <button id="compLink" title="In stereo volgt kanaal B de standen van A. In dual mono zijn beide kanalen apart instelbaar."><span class="switch"></span>Stereo Link</button>
    <label>Dry / Wet <input type="range" min="0" max="100" id="compMix" class="fader"><output id="compPct"></output></label>
   </div>
   <div class="compTrace"><div><span>Gain reduction</span><output id="compDB"></output></div><canvas id="compScope" aria-label="Verloop van de gain reduction"></canvas></div>
  </div>
  <div class="compHint"><span id="compTip" aria-live="polite"></span><button id="curveComp">${icon('automation')} Curve bewerken</button></div>
 </div>`
 const channels=all('.compChannel',modal),inputs=[false,false]
 const mini=all('.miniGR i'),history=new Float32Array(180)
 const cache=channels.map(el=>({gr:all('.gr i',el),io:all('.io i',el),gate:$('.gateLamps',el),pots:all('.pot',el),switches:all('[data-toggle]',el)}))
 let cursor=0,last='comp0_threshold'
 const idx=i=>C().link?0:i
 const idFor=(i,k)=>'comp'+idx(i)+'_'+k
 const ch=i=>C().channels[idx(i)]
 function status(){
  const c=C()
  pressed($('#compOn'),active())
  $('#compStrip').classList.toggle('on',active())
  if(!modal.open)return
  pressed(find('compPower'),active());pressed(find('compLink'),c.link)
  find('compUndo').disabled=$('#undo').disabled;find('compRedo').disabled=$('#redo').disabled
  find('compPlay').innerHTML=api.playing()?icon('pause')+'Pauze':icon('play')+'Speel mix'
  find('compSource').value=c.source
  all('[data-preset]',modal).forEach((el,i)=>pressed(el,+el.dataset.preset===c.program))
  const hint=!active()?'De compressor staat uit. Kies een preset of druk op Power.':
   c.source==='kick'?'De TR-909-kick stuurt de compressie aan. De drums zelf blijven droog.':
   'De hele mix stuurt de compressor aan. Vergelijk met Power en regel het aandeel met Dry / Wet.'
  find('compTip').textContent=hint
 }
 function paint(node,k,v){
  const pos=asPercent(k,v),text=valueText(k,v)
  node.style.setProperty('--pos',(pos*2.7-135)+'deg')
  node.setAttribute('aria-valuenow',Math.round(pos));node.setAttribute('aria-valuetext',text)
  $('output',node).textContent=text
 }
 function mix(v){
  api.paint(find('compMix'),Math.round(v));find('compPct').textContent=Math.round(v)+'%'
 }
 function sync(){
  status()
  if(!modal.open)return
  const c=C()
  mix(c.mix)
  channels.forEach((root,i)=>{
   const p=ch(i),linked=i===1&&c.link
   $('.compCaption small',root).textContent=linked?'LINK A':p.bypass?'BYPASS':p.rms?'AUTO TIME':'PEAK'
   root.classList.toggle('linked',linked)
   for(const node of cache[i].pots){
    const k=node.dataset.pot,locked=linked||p.rms&&['attack','release'].includes(k)
    node.setAttribute('aria-disabled',String(locked));node.tabIndex=locked?-1:0
    paint(node,k,p[k])
   }
   for(const el of cache[i].switches){
    const k=el.dataset.toggle
    el.disabled=linked&&k!=='input';pressed(el,k==='input'?inputs[i]:p[k])
   }
   $('.io .caption',root).textContent=(inputs[i]?'Input':'Output')+' · dB'
  })
  if(!api.playing()||!active())meter(null)
 }
 function onChange(fn,key){
  api.edit(()=>fn(C(),state()),key)
  sync()
 }
 function power(){
  onChange((c,s)=>{c.on=!active();if(c.on)s.fxOn=true})
  api.refresh()
 }
 $('#compOn').onclick=find('compPower').onclick=power
 $('#openComp').onclick=()=>open()
 function open(){
  modal.showModal();sync();api.transport();paintTrace(0)
  find('leaveComp').focus()
 }
 find('leaveComp').onclick=()=>modal.close()
 find('compArm').onclick=()=>api.arm()
 find('compPlay').onclick=()=>api.play()
 find('compUndo').onclick=()=>$('#undo').click()
 find('compRedo').onclick=()=>$('#redo').click()
 find('curveComp').onclick=()=>{modal.close();api.curve(last)}
 find('compSource').onchange=e=>onChange(c=>c.source=e.target.value)
 find('compLink').onclick=()=>{onChange(c=>c.link=!c.link);if(C().link)last=last.replace('comp1_','comp0_')}
 find('compMix').oninput=e=>{
  const v=+e.target.value;last='comp_mix'
  if(api.record(last,v)){mix(v);status()}else onChange(c=>c.mix=v,last)
 }
 all('[data-preset]',modal).forEach(el=>el.onclick=()=>{
  onChange((c,s)=>{s.comp={...compressor(+el.dataset.preset,true),source:c.source};s.fxOn=true})
  last='comp0_threshold';api.refresh()
 })
 channels.forEach((root,i)=>{
  for(const el of cache[i].switches)el.onclick=()=>{
   const k=el.dataset.toggle
   if(k==='input'){inputs[i]=!inputs[i];sync();return}
   onChange(()=>ch(i)[k]=!ch(i)[k])
  }
  for(const node of cache[i].pots){
   const k=node.dataset.pot
   function set(n){
    if(node.getAttribute('aria-disabled')==='true')return
    const v=clamp(n,0,100)
    last=idFor(i,k)
    if(!api.record(last,v))onChange(()=>ch(i)[k]=asValue(k,v),last)
    else{paint(node,k,asValue(k,v));status()}
    find('compTip').textContent=notes[k]
   }
   const current=()=>+node.getAttribute('aria-valuenow')
   node.onpointerdown=e=>{
    if(e.button||node.getAttribute('aria-disabled')==='true')return
    const {clientX:x,clientY:y}=e,start=current()
    last=idFor(i,k);find('compTip').textContent=notes[k]
    node.setPointerCapture(e.pointerId)
    node.onpointermove=ev=>set(start+(y-ev.clientY+(ev.clientX-x)*.55)*(ev.shiftKey?.12:.74))
   }
   node.onlostpointercapture=()=>node.onpointermove=null
   node.ondblclick=()=>set(asPercent(k,compressor(C().program).channels[0][k]))
   node.onkeydown=e=>{
    const d={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,PageDown:-10,PageUp:10,Home:-100,End:100}[e.key]
    if(d){e.preventDefault();set(current()+d)}
   }
   node.onfocus=()=>{last=idFor(i,k);find('compTip').textContent=notes[k]}
  }
 })
 function paintTrace(peak){
  const el=find('compScope'),w=el.clientWidth,h=el.clientHeight
  if(!w||!h)return
  const scale=Math.min(devicePixelRatio||1,2)
  if(el.width!==Math.round(w*scale)||el.height!==Math.round(h*scale)){el.width=Math.round(w*scale);el.height=Math.round(h*scale)}
  const ctx=el.getContext('2d')
  ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,w,h)
  ctx.strokeStyle='#ff805c';ctx.lineWidth=1.6;ctx.beginPath()
  for(let n=0;n<history.length;n++)ctx.lineTo(w*n/(history.length-1),2+(h-4)*Math.min(1,history[(cursor+n)%history.length]/24))
  ctx.stroke();ctx.lineTo(w,0);ctx.lineTo(0,0);ctx.fillStyle='#ff75512e';ctx.fill()
  find('compDB').textContent=(peak>.05?'−':'')+peak.toFixed(1)+' dB'
 }
 function meter(m){
  if(!active())m=null
  const peak=m?Math.max(m[0][0],m[1][0]):0
  mini.forEach((led,k)=>led.classList.toggle('lit',peak>=gr[k]))
  if(!modal.open)return
  for(let i=0;i<2;i++){
   const {gr:g,io:o,gate}=cache[i],reading=m?.[i]
   g.forEach((led,k)=>led.classList.toggle('lit',!!reading&&reading[0]>=gr[k]))
   o.forEach((led,k)=>led.classList.toggle('lit',!!reading&&reading[inputs[i]?1:2]>=io[k]))
   gate.dataset.open=reading?String(!!reading[3]):''
  }
  if(m){history[cursor]=peak;cursor=(cursor+1)%history.length}
  else history.fill(0)
  paintTrace(peak)
 }
 function frame(out,run){
  if(!modal.open)return
  if(!run){sync();return}
  channels.forEach((root,i)=>{
   for(const el of cache[i].pots){
    const k=el.dataset.pot,id=idFor(i,k)
    if(!el.matches(':active'))paint(el,k,asValue(k,api.valueAt(id,out)))
   }
  })
  if(!find('compMix').matches(':active'))mix(api.valueAt('comp_mix',out))
 }
 modal.onkeydown=e=>{
  if(e.code==='Space'&&!e.target.matches('button,select,input')){e.preventDefault();if(!e.repeat)api.play()}
  if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ'){e.preventDefault();find(e.shiftKey?'compRedo':'compUndo').click()}
 }
 modal.onclose=()=>{api.refresh();api.transport()}
 return {open,meter,sync,status,frame}
}
