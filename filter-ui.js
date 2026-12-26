import {$,all,colors,picker,icon,clamp,pad} from './view.js'
import {cutoff,drawPoint,shape} from './sweep.js'

export const routes=[['music','Sample + synths'],['sample','Disco Sample'],['drums','TR-909'],['juno','Juno-106'],['acid','TB-303'],['vocal','Vocal'],['mix','Hele mix']]
const presets=[['open','Openen',[-88,0]],['close','Sluiten',[0,-88]],['thin','Bas weg',[0,82]],['bass','Bas terug',[82,0]],['wah','Wah',[-78,0,-78,0,-78]]]
const routeName=cfg=>routes.find(([id])=>id===cfg.target)[1]
let length=8,strokeID=0
export const lengths=[1,2,4,8,16].map(k=>[k,k===1?'1 maat':k+' maten'])
export const loopLength=()=>length
export function setLoopLength(n){if(lengths.some(([k])=>k===n))length=n}
export const range=(s,bar)=>Math.min(length,s.span*16-bar)
const flat=[0,0,0,0,0]
const y=v=>100-v*.88
function plot(s,start,n){
 const points=[]
 for(let i=0;i<n;i++){
  const curve=s.bars[start+i].sweep||flat
  for(let k=0;k<5;k++)points.push((i*4+k)+','+y(curve[k]))
 }
 const path=points.join(' ')
 return `<svg class="sweepPlot" viewBox="0 0 ${n*4} 200" preserveAspectRatio="none" aria-hidden="true">
 <polygon points="0,100 ${path} ${4*n},100" fill="currentColor" opacity=".17"/>
 <polyline vector-effect="non-scaling-stroke" points="${path}" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="2"/></svg>`
}
export function filterHead(){
 return `<div class="filterHead" style="--a:${colors[5]}">
  <button id="filterEdit" aria-label="Filter FX bewerken"><span class="emblem">${icon('automation')}</span>
  <span><strong>Filter FX</strong><small id="filterRoute"></small></span></button>
  <button id="filterPower" class="icon" aria-label="Filterspoor aan of uit" title="Filterspoor aan of uit">${icon('power')}</button>
 </div>`
}
export function strip(s,bar,active){
 const cfg=s.filterFX,el=$('#filterStrip'),n=s.span*16
 $('.filterHead').classList.toggle('selected',active)
 $('#filterEdit').setAttribute('aria-pressed',active)
 $('#filterPower').setAttribute('aria-pressed',cfg.on)
 $('#filterRoute').textContent=routeName(cfg)
 if(el.childElementCount!==n+1){
  el.innerHTML='<div class="stripArt"></div>'+Array.from({length:n},(_,i)=>
   `<button data-index="${i}" aria-label="Filter FX, maat ${i+1}" title="Filter FX · maat ${i+1}"></button>`).join('')
 }
 for(let i=0;i<n;i++){
  const b=el.children[1+i]
  b.classList.toggle('range',active&&i>=bar&&i<bar+range(s,bar))
  b.classList.toggle('first',active&&i===bar)
  const hits=s.bars[i].poleSteps
  if(b.dataset.hits!==(hits?.join('')||'')){
   b.dataset.hits=hits?.join('')||''
   b.innerHTML=hits?hits.map((v,k)=>v?'<i style="left:'+k*6.25+'%"></i>':'').join(''):''
   b.title='Filter FX · maat '+(i+1)+(hits?.some(Boolean)?' · 4-Pole triggers op '+hits.flatMap((v,k)=>v?[k+1]:[]).join(', '):'')
  }
 }
 stripArt(s)
}
function stripArt(s){
 const n=s.span*16,el=$('#filterStrip')
 el.style.setProperty('--a',colors[5])
 el.classList.toggle('bypass',!s.filterFX.on)
 el.classList.toggle('poleActive',!!(s.filterFX.on&&s.filterFX.four?.on))
 const hasData=s.bars.some((b,i)=>i<n&&b.sweep?.some(Boolean))
 $('.stripArt',el).innerHTML=hasData?plot(s,0,n):'<span>Kies een maat om een filter te tekenen</span>'
}
function label(value){
 if(!value)return 'Open'
 const hz=cutoff(value)
 return (value<0?'LP ':'HP ')+(hz<1000?Math.round(hz)+' Hz':(hz/1000).toFixed(1)+' kHz')
}
function presetButton([id,name,points]){
 const poly=points.map((v,i)=>2+26*i/(points.length-1)+','+(9-v*.085)).join(' ')
 return `<button class="btn" data-shape="${id}"><svg width="30" height="18" viewBox="0 0 30 18" aria-hidden="true"><path d="M1 9H29" stroke="currentColor" opacity=".35"/><polyline points="${poly}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>${name}</button>`
}
export function showFilter({editor,s,bar,edit,resize,toggle,pin,fader,listen,play}){
 const n=range(s,bar),cfg=s.filterFX,beats=4*n
 const choices=Array.from({length:s.span*16},(_,k)=>[k,'Maat '+pad(k+1)])
 const ruler=Array.from({length:n},(_,k)=>'<span>'+pad(k+1+bar)+'</span>').join('')
 editor.innerHTML=`<div class="panelTitle sweepTitle">
   <div class="line"><i>${icon('automation')}</i><h2>Filter FX</h2>
   <button id="sweepOn" class="icon" title="Filter FX aan of uit" aria-label="Filter FX aan of uit">${icon('power')}</button></div>
   <div class="line tools"><button class="btn" id="advanced" title="Waldorf MiniWorks 4-Pole">${icon('sliders')} Geavanceerd</button>${picker('sweepTarget',routes,cfg.target,'Filter toepassen op')}</div>
  </div>
  <div class="barTools sweepTools">
   <div class="navigator">
    <button id="prevBar" class="icon" aria-label="Vorige maat">${icon('left')}</button>
    ${picker('barNumber',choices,bar,'Maat bewerken')}
    <button id="nextBar" class="icon" aria-label="Volgende maat">${icon('right')}</button>
   </div>
   ${picker('sweepLength',lengths,length,'Lengte van filterbewerking')}
   <button id="listenFilter" class="btn" title="Herhaal de selectie met alle actieve sporen (L)"></button>
   <button id="fromFilter" class="btn" title="Speel de hele track vanaf maat ${bar+1}">${icon('play')}Vanaf hier</button>
  </div>
  <div class="sweepBody" style="--n:${n}">
   <div class="sweepInfo">
    <strong>Maat ${pad(bar+1)}${n>1?' – '+pad(bar+n):''}</strong>
    <output id="sweepValue"></output>
    <label class="sweepRes">Resonantie <input class="fader" type="range" min="0" max="100" id="sweepRes"><output id="resValue">${cfg.res}%</output></label>
   </div>
   <div class="sweepGrid">
    <div class="sweepAxis"><span>HP</span><span>OPEN</span><span>LP</span></div>
    <div id="sweepGraph" role="slider" aria-label="Filter tekenen. Kies met links of rechts een tel en stel met omhoog of omlaag de filter in." aria-orientation="vertical" aria-valuemin="-100" aria-valuemax="100" tabindex="0">
     <div id="curveArt"></div><i id="sweepNeedle" hidden></i>
    </div>
    <div class="sweepRuler">${ruler}</div>
   </div>
   <div class="sweepPresets">${presets.map(presetButton).join('')}<button class="bare" data-shape="clear">Wis</button></div>
   ${cfg.four?'<div class="poleSummary"><button id="poleToggle" class="bare"><span class="switch"></span>MiniWorks 4-Pole</button><span>Program '+pad(cfg.four.program)+' · '+cfg.four.mix+'% wet</span></div>':''}
   <p class="sweepHint" id="sweepHint">Teken per tel of kies een preset. Sleep omhoog om bas weg te nemen en omlaag om het hoog te dempen.</p>
  </div>`
 const graph=$('#sweepGraph')
 let cursor=0,last=null
 const point=k=>k===beats?(s.bars[bar+n-1].sweep||flat)[4]:(s.bars[bar+Math.floor(k/4)].sweep||flat)[k%4]
 function update(){
  $('#filterPower').setAttribute('aria-pressed',cfg.on)
  $('#poleToggle')?.setAttribute('aria-pressed',!!(cfg.on&&cfg.four?.on))
  $('#sweepOn').setAttribute('aria-pressed',cfg.on)
  const value=point(cursor),desc=label(value)
  $('#sweepValue').textContent=cfg.on?desc:'Uit'
  graph.setAttribute('aria-valuenow',value)
  graph.setAttribute('aria-valuetext','Maat '+(bar+Math.min(n-1,Math.floor(cursor/4))+1)+' · '+(cursor===beats?'einde':'tel '+(cursor%4+1))+' · '+desc)
  graph.classList.toggle('bypass',!cfg.on)
  $('#curveArt').innerHTML=plot(s,bar,n)+Array.from({length:beats+1},(_,k)=>
   `<i class="sweepDot ${k===cursor?'focus':''}" style="left:${100*k/beats}%;top:${y(point(k))/2}%"></i>`).join('')
 }
 update()
 const pole=$('#poleToggle')
 if(pole){
  pole.onclick=()=>{
   edit(()=>{cfg.four.on=!(cfg.four.on&&cfg.on);if(cfg.four.on)cfg.on=true})
   update();stripArt(s)
  }
 }
 $('#sweepOn').onclick=toggle
 $('#listenFilter').onclick=listen
 $('#fromFilter').onclick=play
 $('#sweepLength').onchange=e=>{setLoopLength(+e.target.value);resize()}
 $('#sweepTarget').onchange=e=>{
  edit(()=>cfg.target=e.target.value)
  $('#filterRoute').textContent=routeName(cfg)
 }
 fader($('#sweepRes'),cfg.res,v=>{cfg.res=v;$('#resValue').textContent=v+'%'},'filterRes')
 all('[data-shape]',editor).forEach(button=>button.onclick=()=>{
  pin();edit(()=>shape(s,bar,n,button.dataset.shape));cursor=0
  update();stripArt(s)
 })
 function write(k,v,key){
  edit(()=>{
   if(last&&k!==last.k){
    const steps=Math.abs(k-last.k)
    for(let i=1;i<steps;i++)drawPoint(s,bar,n,last.k+Math.sign(k-last.k)*i,Math.round(last.v+(v-last.v)*i/steps))
   }
   drawPoint(s,bar,n,k,v)
  },key)
  cursor=k;update();stripArt(s)
 }
 function move(e){
  const r=graph.getBoundingClientRect()
  const k=clamp(Math.round(beats*(e.clientX-r.left)/r.width),0,beats)
  const val=clamp(Math.round((.5-(e.clientY-r.top)/r.height)*200/.88),-100,100)
  const v=e.altKey||Math.abs(val)<4?0:val
  if(last?.k===k&&last.v===v)return
  write(k,v,'strokeFilter'+strokeID)
  last={k,v,id:e.pointerId}
 }
 graph.onpointerdown=e=>{
  if(e.button||last)return
  pin();graph.setPointerCapture(e.pointerId);strokeID++;move(e)
 }
 graph.onpointermove=e=>{if(last?.id===e.pointerId)move(e)}
 graph.onlostpointercapture=()=>{last=null}
 graph.onkeydown=e=>{
  if(last||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','Delete'].includes(e.key))return
  e.preventDefault();e.stopPropagation();pin()
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   cursor=clamp(cursor+(e.key==='ArrowRight'?1:-1),0,beats);update();return
  }
  const v={Home:-100,End:100,Delete:0,ArrowUp:point(cursor)+5,ArrowDown:point(cursor)-5}[e.key]
  write(cursor,clamp(v,-100,100),'fxpoint'+(4*bar+cursor))
 }
}
export function filterFrame(out,bar,n,run){
 const line=$('#sweepNeedle')
 if(!line)return
 const x=(out/16-bar)/n
 line.hidden=!run||x<0||x>=1
 if(!line.hidden)line.style.left=(100*x)+'%'
}
