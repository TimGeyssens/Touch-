import {$,all,clamp,colors,names,icon,pad} from '../view.js'
import {knobs,stripDefaults} from './console.js'
import {base,targets} from '../automation.js'

const pressed=(button,on)=>button.setAttribute('aria-pressed',String(!!on))
const idFor=(i,k)=>'desk'+i+'_'+k
const info={
 trim:'Regel het ingangsniveau. Het rode lampje geeft aan dat de ingang de verzadigingsgrens bereikt.',
 drive:'Duw het signaal harder in de voorversterker voor een rondere, vervormde klank.',
 high:'Til de hoge tonen rond 12 kHz op voor extra glans of draai scherpe hi-hats terug.',
 low:'Versterk of verzwak de bas rond 80 Hz. Probeer minder laag op de discosample.',
 mid:'Versterk of verzwak het gebied dat je met Freq kiest. Zet Mid hoger om de juiste frequentie te zoeken.',
 freq:'Verschuif het middengebied van 100 Hz tot 8 kHz. Je hoort het effect zodra Mid van 0 dB afwijkt.',
 pan:'Regel de balans tussen het linker- en rechterkanaal. Dubbelklik voor het midden.',
 delay:'Stuur dit kanaal na de fader naar de tempogestuurde delay. Delay Return regelt het totale effect.',
 verb:'Stuur dit kanaal na de fader naar de galm. Reverb Return regelt het totale effect.',
 fx_delay:'Regel de hoeveelheid delay in de hele mix. Deze knop volgt Delay in Master FX.',
 fx_verb:'Regel de hoeveelheid galm in de hele mix. Deze knop volgt Reverb in Master FX.',
 level:'De fader regelt ook de sends van dit kanaal en is gekoppeld aan het arrangement.',
 master:'Regel het eindvolume. De VU-meters tonen de stereo-uitgang. 0 VU komt overeen met −9 dBFS RMS.'
}
function pot(id,caption,tone){
 const t=targets[id],name=t.lane>=0?names[t.lane]+' · '+t.label:caption+' Return'
 return `<div class="mxPot ${tone}" data-param="${id}" role="slider" aria-label="${name}" aria-valuemin="0" aria-valuemax="100" tabindex="0" title="${name} · Sleep omhoog of omlaag. Shift voor fijne regeling. Dubbelklik om te herstellen.">
  <span>${caption}</span><div class="mxRing"><i></i></div><output></output>
 </div>`
}
function fader(i){
 const master=i===5,id=master?'master':'level'+i
 return `<div class="mxSlider">
  <div class="mxThrow">
   <div class="mxLeds" aria-hidden="true"><i></i><i></i></div>
   <div class="mxScale" aria-hidden="true">${[100,80,60,40,20,0].map(v=>'<span>'+v+'</span>').join('')}</div>
   <input type="range" min="0" max="100" step="1" data-param="${id}" aria-orientation="vertical" aria-label="${master?'Mastervolume':'Volume '+names[i]}">
  </div>
  <div class="mxValue"><span>${master?'Main mix':'CH '+pad(i+1)}</span><output></output></div>
 </div>`
}
function strip(name,i){
 const dial=(k,caption,tone)=>pot(idFor(i,k),caption,tone)
 return `<section class="mxStrip" style="--lane:${colors[i]}" aria-label="${name}">
  <div class="mxLabel"><b>${pad(i+1)}</b> ${name} <i title="Oversturing op de ingang"></i></div>
  <div class="mxPair mxPre">${dial('trim','Gain','ivory')}${dial('drive','Drive','red')}</div>
  <div class="mxSwitches">
   <button data-switch="lowCut" aria-label="Low Cut ${name}" title="Hoogdoorlaatfilter · 75 Hz, 18 dB per octaaf"><i></i>Low cut <small>75</small></button>
   <button data-switch="bypass" aria-label="Bypass ${name}" title="Vergelijk dit kanaal met de neutrale stand">Byp</button>
  </div>
  <div class="mxPair mxEq">
   ${dial('high','Hi · 12k','blue')}${dial('low','Lo · 80','blue')}
   ${dial('mid','Mid','blue')}${dial('freq','Freq','navy')}
  </div>
  <div class="mxPair mxAux">${dial('delay','Delay','gold')}${dial('verb','Reverb','gold')}</div>
  <div class="mxStereo">
   <button data-switch="mute" title="Mute" aria-label="Mute ${name}">M</button>
   ${dial('pan','Pan','ivory')}
   <button data-switch="solo" title="Solo" aria-label="Solo ${name}">S</button>
  </div>
  ${fader(i)}
 </section>`
}
function vu(side){
 const xy=(d,r)=>[62+r*Math.sin(d*Math.PI/180),88-r*Math.cos(d*Math.PI/180)]
 const ticks=[[-41,'−20'],[-30,'−10'],[-15,'−5'],[1,'−2'],[15,'0'],[31,'+2'],[42,'3']]
 return `<svg class="mxVU" viewBox="0 0 124 76" aria-hidden="true">
  <path d="M19 39 A65 65 0 0 1 79 25" stroke="#382d23" fill="none" stroke-width="2"/>
  <path d="M79 25 A65 65 0 0 1 106 40" stroke="#bf3722" fill="none" stroke-width="3"/>
  ${ticks.map(([d,label])=>{
   const [x,y]=xy(d,65),[a,b]=xy(d,70),[h,j]=xy(d,77),ink=d<15?'#382d23':'#ac291b'
   return `<path d="M${x} ${y}L${a} ${b}" stroke="${ink}"/><text x="${h}" y="${j}" text-anchor="middle" fill="${ink}" font-size="8" font-weight="700">${label}</text>`
  }).join('')}
  <text x="62" y="46" text-anchor="middle" fill="#372f26" font-size="11" font-weight="700">VU</text>
  <text x="62" y="60" text-anchor="middle" fill="#6a5036" font-size="9">${side}</text>
  <path class="mxNeedle" d="M61 88 L62 16 L63 88 Z" fill="#251e17"/>
  <path fill="#292724" d="M35 76Q62 57 89 76Z"/>
 </svg>`
}
export function mixerUI(api){
 const modal=$('#mixdesk'),get=q=>$(q,modal),read=api.read,motion=api.motion
 modal.innerHTML=`<div class="mxNav">
   <button class="btn" id="mxBack">${icon('left')} Studio</button>
   <h2>Mixer</h2><span id="mxTime"></span>
   <button class="icon" id="mxUndo" aria-label="Ongedaan maken" title="Ongedaan maken">${icon('undo')}</button>
   <button class="icon" id="mxRedo" aria-label="Opnieuw" title="Opnieuw">${icon('redo')}</button>
   <button class="btn" id="mxBypass" title="Vergelijk alle strips met hun neutrale stand">Bypass</button>
   <button class="btn armTake" id="mxRecord"></button>
   <button class="btn main" id="mxPlay"></button>
  </div>
  <div class="mxScroll"><div class="mxBody">
   ${names.map(strip).join('')}
   <section class="mxMain" aria-label="Master">
    <div class="mxBrand"><b>MACKIE</b><strong>1604<span>-VLZ</span></strong></div>
    <div class="mxBrandSub">MICRO SERIES · STEREO MIXER</div>
    <div class="mxMeters" title="Uitgang · 0 VU = −9 dBFS RMS">${vu('LEFT')}${vu('RIGHT')}</div>
    <div class="mxReturns"><b>FX Returns</b><button id="mxFx" title="Schakel de volledige sectie Master FX in of uit">${icon('power')} Master FX</button></div>
    <div class="mxPair mxFX">${pot('fx_delay','Delay','gold')}${pot('fx_verb','Reverb','gold')}</div>
    <div class="mxNote"><b id="mxSelected"></b><span id="mxHelp"></span>
     <button id="mxCurve">${icon('automation')} Curve bewerken</button>
    </div>
    <button id="mxUnsolo">Solo uit</button>
    ${fader(5)}
   </section>
  </div></div>`
 const strips=all('.mxStrip',modal),needle=all('.mxNeedle',modal)
 const meters=all('.mxLeds',modal).map(el=>all('i',el))
 const peaks=strips.map(el=>$('.mxLabel i',el)),hold=[0,0,0,0,0]
 const controls=all('[data-param]',modal).map(el=>{
  const id=el.dataset.param,t=targets[id],slider=el.tagName==='INPUT'
  return {el,id,t,slider,out:$('output',slider?el.closest('.mxSlider'):el)}
 })
 let selected='desk0_low',moving=null
 function describe(id){
  selected=id
  const s=read(),t=targets[id],i=t.lane,k=id.startsWith('desk')?t.key:id.startsWith('level')?'level':id
  const off=id.startsWith('desk')&&(!s.desk.on||s.desk.strips[i].bypass)
  const dry=!s.fxOn&&['delay','verb','fx_delay','fx_verb'].includes(k)
  get('#mxSelected').textContent=(i<0?'Master':names[i])+' · '+(k==='level'||k==='master'?'Volume':t.label)
  get('#mxHelp').textContent=off?'Bypass is actief. Zet de bypass uit om de kanaalinstellingen te horen.':dry?'Schakel Master FX in om de effectretouren te horen.':info[k]
 }
 function paint(c,value,live=false){
  const v=Math.round(value*10)/10
  if(v===c.v&&live===c.live)return
  c.v=v;c.live=live
  const {el,out,t,slider}=c
  const label=t.format(v)
  if(slider)el.value=Math.round(v)
  else{
   el.style.setProperty('--deg',(v*2.7-135)+'deg')
   el.setAttribute('aria-valuenow',v)
  }
  el.setAttribute('aria-valuetext',label)
  out.textContent=label;out.classList.toggle('mxAuto',!!live)
 }
 function change(c,v){
  const {id,t}=c
  v=clamp(Math.round(v),0,100)
  const writing=motion.record(id,v)
  if(!writing&&base(read(),id)!==v)api.edit(()=>{t.object(read())[t.key]=t.value(v)},id)
  paint(c,v,writing);history()
 }
 function history(){
  get('#mxUndo').disabled=$('#undo').disabled
  get('#mxRedo').disabled=$('#redo').disabled
 }
 for(const c of controls){
  const {el,id,t}=c
  el.onfocus=()=>describe(id)
  el.onpointerdown=e=>{
   describe(id);moving=c
   if(c.slider)return
   const x=e.clientX,y=e.clientY,v=c.v
   el.setPointerCapture(e.pointerId)
   el.onpointermove=a=>change(c,v+(y-a.clientY+(a.clientX-x)*.55)*(a.shiftKey?.2:.8))
  }
  el.onlostpointercapture=()=>{el.onpointermove=null;if(moving===c)moving=null}
  if(c.slider){
   el.oninput=()=>change(c,+el.value)
   el.onchange=()=>{moving=null}
   continue
  }
  el.ondblclick=()=>change(c,id.startsWith('desk')?stripDefaults(t.lane)[t.key]:0)
  el.onkeydown=e=>{
   const v=c.v,next={ArrowUp:v+1,ArrowRight:v+1,ArrowDown:v-1,ArrowLeft:v-1,PageUp:v+10,PageDown:v-10,Home:0,End:100}[e.key]
   if(next!==undefined){e.preventDefault();change(c,next)}
  }
 }
 for(const event of ['pointerup','pointercancel'])modal.addEventListener(event,()=>{moving=null},true)
 function frame(pos,run){
  if(!modal.open)return
  const s=read(),bar=Math.floor(pos/16),curves=run&&!s.automationOff&&s.bars[bar]?.curves
  const stamp=pad(bar+1)+' · '+(Math.floor(pos/4)%4+1)
  if(get('#mxTime').textContent!==stamp)get('#mxTime').textContent=stamp
  for(const c of controls)if(c!==moving){
   const live=!!curves?.[c.id]
   if(live||c.live)paint(c,live?motion.valueAt(c.id,pos):base(s,c.id),live)
  }
 }
 function meter(data){
  if(!modal.open)return
  const now=performance.now()
  meters.forEach((pair,i)=>{
   const values=data?.[i]||[0,0,0]
   if(i<5){
    if(values[2]>.78)hold[i]=now+320
    peaks[i].classList.toggle('mxHot',!!data&&hold[i]>now)
   }
   for(let j=0;j<2;j++){
    const db=20*Math.log10(values[j]||1e-8)
    pair[j].style.setProperty('--height',clamp(100+db*100/48,0,100)+'%')
    if(i===5)needle[j].style.transform='rotate('+clamp(-49+64*10**((db+9)/20),-49,46)+'deg)'
   }
  })
 }
 function status(){
  if(!modal.open)return
  const run=api.playing(),ready=api.ready()
  get('#mxPlay').innerHTML=icon(run?'pause':'play')+(run?'Pauze':ready?'Afspelen':'Laden…')
  get('#mxPlay').disabled=!ready
  if(!run){hold.fill(0);meter(null)}
 }
 function sync(){
  if(!modal.open)return
  const s=read()
  modal.classList.toggle('mxOff',!s.desk.on)
  pressed(get('#mxBypass'),!s.desk.on);pressed(get('#mxFx'),s.fxOn)
  get('#mxUnsolo').disabled=!s.solo.some(Boolean)
  strips.forEach((el,i)=>{
   const p=s.desk.strips[i]
   el.classList.toggle('mxBypassed',p.bypass)
   el.classList.toggle('mxMuted',s.mute[i]||s.solo.some(Boolean)&&!s.solo[i])
   for(const b of all('[data-switch]',el)){
    const k=b.dataset.switch
    pressed(b,k==='mute'||k==='solo'?s[k][i]:p[k])
   }
  })
  for(const c of controls)paint(c,base(s,c.id))
  describe(selected);status();history();frame(api.position(),api.playing())
 }
 function flip(action){api.edit(()=>action(read()));sync()}
 strips.forEach((el,i)=>{
  for(const b of all('[data-switch]',el))b.onclick=()=>{
   const k=b.dataset.switch
   if(k==='mute'||k==='solo')flip(s=>s[k][i]=!s[k][i])
   else flip(s=>{const p=s.desk.strips[i];p[k]=!p[k]})
   if(k==='lowCut')describe(idFor(i,'low'))
  }
 })
 get('#mxUnsolo').onclick=()=>flip(s=>s.solo.fill(false))
 get('#mxBypass').onclick=()=>flip(s=>s.desk.on=!s.desk.on)
 get('#mxFx').onclick=()=>flip(s=>s.fxOn=!s.fxOn)
 get('#mxUndo').onclick=api.undo;get('#mxRedo').onclick=api.redo
 get('#mxBack').onclick=()=>modal.close()
 get('#mxRecord').onclick=()=>{motion.toggle();history()}
 get('#mxPlay').onclick=api.play
 get('#mxCurve').onclick=()=>{modal.close();motion.open(true,selected)}
 modal.onkeydown=e=>{
  if((e.metaKey||e.ctrlKey)&&e.code==='KeyZ'){e.preventDefault();(e.shiftKey?api.redo:api.undo)()}
  if(e.code==='Space'&&!e.target.matches('button')){e.preventDefault();if(!e.repeat&&api.ready())api.play()}
 }
 modal.onclose=()=>{moving=null;api.refresh()}
 function open(){
  api.beforeOpen()
  modal.showModal();motion.transport();sync()
  get('.mxScroll').scrollTo(0,0)
  get('#mxPlay').focus({preventScroll:true})
 }
 $('#openMixer').onclick=open
 return {open,frame,meter,status,sync}
}
