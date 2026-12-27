import {$,all,names,icon,picker,clamp} from './view.js'
import {ALL,FILTER,copyRange,pasteRange} from './arrange.js'

const labels=[...names,'Filter FX']
const label=i=>i===ALL?'Alle sporen':labels[i]
const rangeLabel=(start,n)=>n===1?'Maat '+(start+1):'Maten '+(start+1)+'–'+(start+n)
const input=(id,name)=>'<label>'+name+' <input id="'+id+'" type="number" value="1" min="1" step="1" inputmode="numeric"></label>'
export function arrangeUI({read,current,pin,activate,canDrag,apply,show}){
 const sheet=$('#barSheet'),box=$('#copyPanel'),button=$('#rangeMode')
 const count=()=>read().span*16
 const options=[...labels.map((n,i)=>[i,n]),[ALL,label(ALL)]]
 box.innerHTML=`
 <div class="rangeRow" id="rangePick">
  ${picker('rangeLane',options,0,'Spoor om te kopiëren')}
  ${input('rangeFrom','Vanaf maat')}${input('rangeLength','Aantal maten')}
  <div class="rangeBtns">
   <button id="duplicateRange" class="btn" title="Kopieer direct na de selectie (Ctrl of ⌘ D)">${icon('plusBox')}Dupliceer</button>
   <button id="takeRange" class="btn main">${icon('copy')}Kopieer</button>
  </div>
 </div>
 <div class="rangeRow" id="rangeDrop" hidden>
  <button id="rangeBack" class="btn" title="Andere maten kiezen">${icon('left')}Selectie</button>
  ${input('rangeTo','Naar maat')}${input('rangeTimes','Aantal keer')}
  <button id="putRange" class="btn main">${icon('paste')}Plak</button>
 </div>
 <button id="closeRange" class="icon" aria-label="Kopiëren sluiten" title="Sluiten (Esc)">${icon('close')}</button>
 <div class="rangeInfo" role="status"><strong></strong><span></span></div>`
 const from=$('#rangeFrom'),len=$('#rangeLength'),to=$('#rangeTo'),times=$('#rangeTimes'),lane=$('#rangeLane')
 const go=$('#takeRange'),paste=$('#putRange'),dup=$('#duplicateRange')
 const instructions=$('.rangeInfo span',box),status=$('.rangeInfo strong',box)
 let copy=null,drag=null,anchor=0,scrollFrame=0
 const active=()=>!box.hidden
 const valid=(start,n)=>Number.isInteger(start)&&Number.isInteger(n)&&start>=0&&n>0&&start+n<=count()
 function clear(){
  all('.rangeSource,.rangeTarget',sheet).forEach(b=>b.classList.remove('rangeSource','rangeTarget'))
 }
 function paint(track,start,n,style){
  if(!valid(start,n))return
  const rows=all('.cliprow',sheet)
  for(let i=start;i<start+n;i++){
   $('#ruler').children[i].classList.add(style)
   rows.forEach((row,k)=>{if(k===track||track===ALL)row.children[i].classList.add(style)})
   if(track===FILTER||track===ALL)$('#filterStrip').children[i+1].classList.add(style)
  }
 }
 function update(){
  if(!active())return
  clear()
  const src=+from.value-1,n=+len.value,track=+lane.value,dst=+to.value-1,total=n*(+times.value)
  const ok=valid(src,n)
  from.max=to.max=len.max=times.max=count()
  go.disabled=!ok
  dup.disabled=!ok||!valid(src+n,n)
  paste.disabled=!copy||!valid(dst,total)||!Number.isInteger(+times.value)
  $('#rangePick').hidden=!!copy;$('#rangeDrop').hidden=!copy
  status.textContent=ok?label(track)+'  ·  '+rangeLabel(src,n):'Controleer de selectie'
  const out='Kies hele maten binnen maat 1–'+count()+'.'
  if(copy){
   const target=rangeLabel(dst,total)
   paste.title=paste.disabled?out:'Vervang '+target.toLowerCase()+' (Ctrl of ⌘ V)'
   instructions.textContent=!to.value?'Klik op de eerste doelmaat of vul een maatnummer in.':
    paste.disabled?'Dit past niet. Kies een eerdere maat of minder herhalingen.':
    target+(total===1?' wordt':' worden')+' vervangen. Klik in de tijdlijn om de start te wijzigen.'
  }else{
   instructions.textContent=ok?'Sleep of gebruik Shift-klik. Kies de maatnummers voor alle sporen.':out
   dup.title=dup.disabled?'Geen ruimte direct na deze selectie':'Kopieer naar '+rangeLabel(src+n,n).toLowerCase()+' (Ctrl of ⌘ D)'
  }
  box.classList.toggle('rangeError',copy?!!to.value&&paste.disabled:!ok)
  if(ok)paint(track,src,n,'rangeSource')
  if(copy&&!paste.disabled)paint(track,dst,total,'rangeTarget')
 }
 function begin(track,start,n=1){
  if(!active()){
   pin();activate()
   box.hidden=false;sheet.classList.add('selecting')
   button.setAttribute('aria-pressed','true')
  }
  copy=null;lane.value=track;anchor=start;from.value=start+1;len.value=n
  update()
 }
 function close(){
  if(!active())return
  finishDrag();copy=null;clear();box.hidden=true
  sheet.classList.remove('selecting');$('#editMode').setAttribute('aria-pressed','true');button.setAttribute('aria-pressed','false')
 }
 function start(){
  const {track,bar}=current()
  begin(track,bar)
 }
 function take(){
  if(!active())start()
  if(copy||go.disabled)return
  copy=copyRange(read(),+lane.value,+from.value-1,+len.value)
  times.value=1
  to.value=copy.from+copy.length*2<=count()?copy.from+copy.length+1:''
  update()
 }
 function put(){
  if(paste.disabled||!copy)return
  const target=+to.value-1,n=+times.value,total=n*copy.length
  apply(()=>pasteRange(read(),copy,target,n),copy.lane,target)
  show(label(copy.lane)+' · '+rangeLabel(target,total)+' geplakt',2100)
  to.value=valid(target+total,total)?target+total+1:''
  update()
 }
 function duplicate(){
  if(!active())start()
  if(copy||dup.disabled)return
  const clip=copyRange(read(),+lane.value,+from.value-1,+len.value)
  const dst=clip.from+clip.length
  apply(()=>pasteRange(read(),clip,dst),clip.lane,dst)
  begin(clip.lane,dst,clip.length)
  show('Gedupliceerd naar '+rangeLabel(dst,clip.length).toLowerCase(),1900)
 }
 button.onclick=()=>active()?close():start()
 $('#closeRange').onclick=close
 $('#rangeBack').onclick=()=>begin(copy.lane,copy.from,copy.length)
 go.onclick=take;paste.onclick=put;dup.onclick=duplicate
 box.oninput=e=>{
  if(e.target===from)anchor=+from.value-1
  update()
 }
 box.onkeydown=e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();button.focus()}
  if(e.key==='Enter'&&e.target.matches('input')){e.preventDefault();(copy?paste:go).click()}
 }
 function cell(target){
  const b=target.closest('#ruler button,.clip,#filterStrip button')
  if(!b)return
  if(b.dataset.clip)return b.dataset.clip.split('-').map(Number)
  if(b.dataset.index!=null)return [FILTER,+b.dataset.index]
  return [ALL,Array.prototype.indexOf.call(b.parentNode.children,b)]
 }
 function select(track,k,extend){
  if(copy){to.value=k+1;update();return}
  if(!extend||!valid(anchor,1))anchor=k
  lane.value=track
  from.value=Math.min(anchor,k)+1;len.value=Math.abs(anchor-k)+1;update()
 }
 // Keep a regular click, Shift-click and the paint tool intact outside copy mode.
 sheet.addEventListener('click',e=>{
  if(!active())return
  const hit=cell(e.target)
  if(!hit)return
  e.preventDefault();e.stopPropagation()
  select(hit[0],hit[1],e.shiftKey)
 },true)
 sheet.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary||copy||!canDrag()||!active()&&(e.shiftKey||e.pointerType==='touch'))return
  const hit=cell(e.target)
  if(hit)drag={id:e.pointerId,track:hit[0],start:hit[1],end:hit[1],moving:false,x:e.clientX}
 })
 const area=$('#scrollBars')
 function finishDrag(){
  cancelAnimationFrame(scrollFrame);scrollFrame=0;drag=null
 }
 function move(){
  const rect=sheet.getBoundingClientRect()
  const k=clamp(Math.floor((drag.x-rect.left)*count()/rect.width),0,count()-1)
  if(k===drag.end)return
  if(!drag.moving){
   sheet.setPointerCapture(drag.id)
   drag.moving=true
   begin(drag.track,drag.start)
  }
  drag.end=k
  select(drag.track,k,true)
 }
 function scrollEdge(){
  scrollFrame=0
  if(!drag?.moving)return
  const {left,right}=area.getBoundingClientRect(),old=area.scrollLeft
  const delta=Math.min(0,drag.x-left+24)+Math.max(0,drag.x-right+24)
  area.scrollLeft+=clamp(delta*.38,-14,14)
  if(old!==area.scrollLeft){
   move()
   scrollFrame=requestAnimationFrame(scrollEdge)
  }
 }
 sheet.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId||!(e.buttons&1))return
  drag.x=e.clientX
  move()
  if(drag.moving&&!scrollFrame)scrollFrame=requestAnimationFrame(scrollEdge)
 })
 for(const type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,e=>{
  if(type==='lostpointercapture'&&e.target!==sheet)return
  if(drag?.id===e.pointerId)finishDrag()
 })
 window.addEventListener('blur',finishDrag)
 function shortcut(e){
  if(e.key==='Escape'&&active()){close();return true}
  if(!e.metaKey&&!e.ctrlKey)return false
  if(e.code==='KeyD'&&!copy){duplicate();return true}
  if(!active())return false
  if(e.code==='KeyC'){take();return true}
  if(e.code==='KeyV'){put();return true}
  return false
 }
 return {close,update,shortcut}
}
