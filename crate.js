import {italo,records,library,releaseFor} from './records.js'
import {$,all,icon,textSafe,sleeveFor,paintWave} from './view.js'
import {context,preset,hear,stopPreview,modal,closeModal} from './media.js'

// Audition outside the sequencer. Only an explicit load edits the project.
// A slow fetch can never start a previous selection after a switch or close.
export function openCrate(bpm,current,commit){
 const banks=[['Italo disco',italo],['Basisloops',records]],cache=new Map()
 let selected,bank,request=0,playing=false,loading=false
 const media=id=>{
  if(!cache.has(id))cache.set(id,preset(id).catch(error=>{cache.delete(id);throw error}))
  return cache.get(id)
 }
 modal('Platenbak',`<div class="recordCrate">
  <div class="crateHead">
   <div role="group" aria-label="Samplecollectie">${banks.map(([title,list],i)=>`<button data-bank="${i}">${title} <small>${list.length}</small></button>`).join('')}</div>
   <span>${icon('headphones')} ${bpm} BPM</span>
  </div>
  <div class="crateGrid">
   <div class="crateFront">
    <div class="crateSleeve"><div><img></div></div>
    <div class="crateDetails"><strong></strong><span></span><small></small></div>
   </div>
   <div class="crateRows"></div>
  </div>
  <div class="crateFoot">
   <div class="cratePreview"><div><canvas aria-hidden="true"></canvas><i></i></div><span role="status"></span></div>
   <button id="loadCut" class="btn main">Laad sample ${icon('right')}</button>
  </div>
 </div>`,()=>{++request;cache.clear()})
 const box=$('.recordCrate'),rows=$('.crateRows',box),load=$('#loadCut',box)
 const preview=$('.cratePreview',box),message=$('span',preview),canvas=$('canvas',preview)
 function render(){
  for(const el of all('button',rows)){
   const active=el.dataset.take===selected.id
   const on=active&&playing
   el.setAttribute('aria-pressed',String(on))
   el.classList.toggle('picked',active)
   const action=on?'stop':'play'
   const ctrl=$('i',el)
   if(ctrl.dataset.action!==action){
    ctrl.dataset.action=action;ctrl.innerHTML=icon(action)
    el.setAttribute('aria-label',(on?'Stop ':'Beluister ')+el.dataset.label)
   }
  }
  load.disabled=loading
  preview.classList.toggle('listening',playing)
 }
 function choose(t){
  ++request;stopPreview();playing=loading=false
  selected=t
  const art=sleeveFor(t),r=releaseFor(t.id)
  const jacket=$('.crateSleeve',box),img=$('img',jacket)
  if(jacket.dataset.record!==art.id){
   jacket.dataset.record=art.id;img.alt='Hoes van '+art.name;img.src=art.src
   $('.crateDetails strong',box).textContent=r.artist
   $('.crateDetails span',box).textContent=r.title
   $('.crateDetails small',box).textContent=r.release
  }
  message.textContent='Klik op een loop om te luisteren op projecttempo.'
  render()
 }
 function list(n){
  bank=banks[n][1]
  all('[data-bank]',box).forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.bank===n)))
  rows.innerHTML=bank.map(t=>{
   const r=releaseFor(t.id)
   return `<button type="button" class="crateRow" data-take="${t.id}" data-label="${textSafe(t.title+' · '+r.artist)}">
    <i></i><span><strong>${textSafe(t.title)}</strong><small>${textSafe(r.artist)}</small></span>
    <small>${r.bpm} BPM</small><span>${t.bars} ${t.bars===1?'bar':'bars'}</span>
   </button>`
  }).join('')
  choose(bank.find(t=>t.id===current)||bank[0])
 }
 async function listen(t){
  const toggle=selected===t&&(playing||loading)
  choose(t)
  if(toggle)return
  const token=request
  loading=true;message.textContent='Sample laden…';render()
  try{
   const [audio]=await Promise.all([media(t.id),context().resume()])
   if(token!==request)return
   const seconds=240*t.bars/bpm
   hear(audio,0,1,false,audio[0].length/44100/seconds,undefined,true)
   playing=true;loading=false
   preview.style.setProperty('--duration',seconds+'s')
   message.textContent='Speelt in lus · '+t.title
   render();paintWave(canvas,audio)
  }catch{
   if(token!==request)return
   loading=false;message.textContent='Afspelen mislukt. Kies de loop opnieuw.';render()
  }
 }
 for(const b of all('[data-bank]',box))b.onclick=()=>list(+b.dataset.bank)
 rows.onclick=e=>{
  const button=e.target.closest('button[data-take]')
  if(button)listen(bank.find(t=>t.id===button.dataset.take))
 }
 load.onclick=async()=>{
  const token=++request,id=selected.id
  loading=true;render()
  try{
   const audio=await media(id)
   if(token!==request)return
   closeModal()
   commit(library.find(t=>t.id===id),audio)
  }catch{
   if(token!==request)return
   loading=false;message.textContent='Laden mislukt. Probeer opnieuw.';render()
  }
 }
 list(0)
}
