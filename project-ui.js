import {$,icon,textSafe} from './view.js'
import {storage,modal,closeModal,loadAudio} from './media.js'
import {customSources,maxBytes,sourceKey,clipWave,filename,readProject,writeProject} from './project-file.js'

const labels={sample:'Disco Sample',vocal:'Vocal'}
function download(data,name,type){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([data],{type}))
 a.download=name
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
const cache=(name,channels)=>storage('put',{name,channels},true).catch(()=>false)
const dialogError=message=>modal('Projectbestand','<p role="alert">'+textSafe(message)+'</p>')
export function projectFiles({current,openProject,show}){
 const input=$('#projectFile')
 async function save(){
  const {state,channels}=current(),assets={}
  const list=customSources(state)
  try{
   for(const k of list){
    if(!channels[k]?.[0])return dialogError('Wacht tot de fragmenten geladen zijn.')
    assets[k]=await sourceKey(channels[k])
   }
   const data=writeProject(state,assets),base=filename(state.name)
   download(data,base+'.touche','application/json')
   if(!list.length){
    closeModal();show('Arrangement geëxporteerd als '+base+'.touche')
    return
   }
   modal('Eigen fragmenten',`<p>Je .touche-bestand bevat het arrangement. Neem voor een andere browser ook deze losse fragmenten mee.</p>
    <div class="projectList">${list.map(k=>'<button id="clip-'+k+'">'+icon('download')+labels[k]+' · '+textSafe(state[k].name)+'<small>WAV</small></button>').join('')}</div>
    <p class="small" id="cacheStatus">Fragmenten lokaal bewaren…</p>`)
   for(const k of list)$('#clip-'+k).onclick=()=>download(clipWave(channels[k]),base+'-'+k+'.wav','audio/wav')
   const info=$('#cacheStatus')
   const saved=await Promise.all(list.map(k=>cache(assets[k],channels[k])))
   info.textContent=saved.includes(false)?'Lokale opslag is niet beschikbaar. Bewaar ook je losse fragmenten.':'Op dit apparaat vindt Touché deze fragmenten terug zolang je de browseropslag bewaart.'
  }catch(e){dialogError('Export mislukt. '+e.message)}
 }
 async function load(file){
  let cancelled=false
  modal('Arrangement importeren','<p>Projectbestand controleren…</p>',()=>{cancelled=true})
  try{
   if(file.size>maxBytes)throw Error('Kies een .touche-bestand van maximaal 4 MB.')
   const {state,assets}=readProject(await file.text())
   if(cancelled)return
   const missing=[],found={},here=current()
   for(const k of customSources(state)){
    const saved=await storage('get',assets[k],true).catch(()=>null)
    const channels=saved?.channels||(here.state[k].id==='custom'?here.channels[k]:null)
    if(channels?.[0]&&await sourceKey(channels)===assets[k])found[k]=channels
    else missing.push(k)
   }
   if(cancelled)return
   const commit=async()=>{
    if(cancelled)return
    if(await openProject({state,audio:found.sample,voice:found.vocal?.[0]},()=>!cancelled)){
     show(state.name+' · '+state.span*16+' maten geïmporteerd')
     for(const k of missing)cache(assets[k],found[k])
    }else if(!cancelled)dialogError('Het project kon niet worden geopend. Controleer of de ingebouwde samples beschikbaar zijn.')
   }
   if(!missing.length)return await commit()
   modal('Koppel eigen fragmenten',`<p>Dit arrangement verwijst naar eigen audio. Kies de losse WAV-fragmenten die bij het project horen.</p>
    ${missing.map(k=>'<div class="relink"><label for="link-'+k+'">'+labels[k]+' · '+textSafe(state[k].name)+'</label><input id="link-'+k+'" type="file" accept=".wav,audio/wav"><small role="status"></small></div>').join('')}
    <button class="btn main" id="finishImport" disabled>Open arrangement</button>`,()=>{cancelled=true})
   cancelled=false
   const finish=$('#finishImport')
   for(const k of missing){
    const link=$('#link-'+k),info=link.nextElementSibling
    link.onchange=async()=>{
     const f=link.files[0];finish.disabled=true;delete found[k]
     if(!f)return
     link.disabled=true;info.textContent='Controleren…'
     try{
      if(f.size>150*1024*1024)throw Error()
      const a=await loadAudio(await f.arrayBuffer()),channels=k==='vocal'?[a[0]]:a
      if(await sourceKey(channels)!==assets[k])throw Error()
      found[k]=channels;info.textContent='Gekoppeld'
     }catch{info.textContent='Dit fragment komt niet overeen. Kies de WAV die samen met het project is bewaard.'}
     link.disabled=false;finish.disabled=!missing.every(key=>found[key])
    }
   }
   finish.onclick=()=>{finish.disabled=true;commit()}
  }catch(e){if(!cancelled)dialogError(e.message)}
 }
 input.onchange=()=>{const f=input.files[0];input.value='';if(f)load(f)}
 return {load,save,choose:()=>input.click()}
}
