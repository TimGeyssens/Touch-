import {suggestLoop} from './detect.js'
import {voiceLibrary} from './addons.js'
import {$,clamp,icon,paintWave,picker,textSafe} from './view.js'
import {initSample,canLoadSample,Studio} from './music.js'

export const loadAudio=async buffer=>{
 const ctx=new OfflineAudioContext(2,1,44100)
 const data=await ctx.decodeAudioData(buffer)
 const l=data.getChannelData(0),r=data.numberOfChannels>1?data.getChannelData(1):l
 if(l.length<2205)throw Error('Te kort')
 return [l,r]
}
export async function preset(id){
 if(!canLoadSample(id)&&!voiceLibrary.some(item=>item.id===id))throw Error('Onbekende sample')
 const response=await fetch('./samples/'+id+'.wav')
 if(!response.ok)throw Error('Sample niet gevonden')
 return loadAudio(await response.arrayBuffer())
}
let ctx,node,engine,booting,currentPreview,receive
export function context(){
 if(!ctx)ctx=new AudioContext({latencyHint:'interactive'})
 if(ctx.state!=='running')ctx.resume().catch(()=>{})
 return ctx
}
export function ready(callback){
 receive=callback
 if(booting)return booting
 const audio=context()
 booting=(async()=>{
  try{
   if(!audio.audioWorklet)throw Error('no worklet')
   await audio.audioWorklet.addModule('./processor.js')
   node=new AudioWorkletNode(audio,'touche',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2]})
   node.port.onmessage=e=>receive(e.data)
   node.onprocessorerror=()=>{booting=null;node.disconnect();node=null;receive([0,0,0,false])}
  }catch{
   engine=new Studio(audio.sampleRate)
   node=audio.createScriptProcessor(1024,0,2)
   node.onaudioprocess=e=>{
    if(!engine.run&&!engine.keys)return
    const playing=engine.run
    engine.render(e.outputBuffer.getChannelData(0),e.outputBuffer.getChannelData(1))
    if(playing)receive([engine.pos,engine.meterL,engine.meterR,engine.run,engine.serial,engine.sweep.pole.meter(),engine.vocoder.meter(),engine.compressor.meter(),engine.desk.meter()])
   }
  }
  node.connect(audio.destination)
 })().catch(e=>{booting=null;throw e})
 return booting
}
export function post(msg){
 if(!node)return
 if(node.port){node.port.postMessage(msg);return}
 engine.command(msg)
}
export function stopPreview(){
 if(currentPreview){try{currentPreview.stop()}catch{}currentPreview=null}
}
export function hear(audio,start=0,end=1,reverse=false,rate=1,done=()=>{},loop=false){
 stopPreview()
 const ctx=context(),from=Math.floor(start*audio[0].length),to=Math.floor(end*audio[0].length)
 const buf=ctx.createBuffer(2,Math.max(1,to-from),44100)
 for(let i=0;i<2;i++){
  const src=audio[i].subarray(from,to)
  buf.copyToChannel(reverse?src.slice().reverse():src,i)
 }
 const player=ctx.createBufferSource(),gain=ctx.createGain(),now=ctx.currentTime
 player.buffer=buf;player.loop=loop;player.playbackRate.value=rate
 const endTime=now+buf.duration/rate
 gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.77,now+.004);if(!loop){gain.gain.setValueAtTime(.77,Math.max(now+.004,endTime-.01));gain.gain.linearRampToValueAtTime(0,endTime)}
 player.connect(gain);gain.connect(ctx.destination)
 player.onended=()=>{gain.disconnect();if(currentPreview===player){currentPreview=null;done()}}
 currentPreview=player;player.start()
}
export async function storage(action,record,assets=false){
 const db=await new Promise((ok,bad)=>{
  const req=indexedDB.open(assets?'touche-clips':'touche-mix',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('projects',{keyPath:'name'})
  req.onsuccess=()=>ok(req.result)
  req.onerror=()=>bad(req.error)
 })
 return new Promise((ok,bad)=>{
  const tx=db.transaction('projects',action==='put'?'readwrite':'readonly')
  const store=tx.objectStore('projects'),req=record===undefined?store[action]():store[action](record)
  tx.oncomplete=()=>{ok(req.result);db.close()}
  tx.onabort=()=>{bad(tx.error);db.close()}
 })
}

const dialog=$('#dialog')
let cleanup=()=>{}
const allAuditionsOff=()=>document.querySelectorAll(".audition").forEach(el=>el.classList.remove("audition"))
export function closeModal(){allAuditionsOff();cleanup();cleanup=()=>{};stopPreview();dialog.close()}
export function modal(title,content,onClose=()=>{}){
 cleanup();cleanup=onClose;stopPreview()
 dialog.innerHTML='<div class="panelTitle"><h2>'+title+'</h2><button class="icon" id="close" aria-label="Sluiten">'+icon('close')+'</button></div><div class="modalBody">'+content+'</div>'
 $('#close').onclick=closeModal
 if(!dialog.open)dialog.showModal()
}
dialog.oncancel=e=>{e.preventDefault();closeModal()}
dialog.onclick=e=>{if(e.target===dialog&& (e.clientX<dialog.getBoundingClientRect().left||e.clientX>dialog.getBoundingClientRect().right||e.clientY<dialog.getBoundingClientRect().top||e.clientY>dialog.getBoundingClientRect().bottom))closeModal()}

export function youtube({importData,upload}){
 let stream,recorder,live=true,timer,timeout,started
 function release(){
  clearInterval(timer);clearTimeout(timeout)
  if(recorder&&recorder.state==='recording')recorder.stop()
  stream?.getTracks().forEach(x=>x.stop())
 }
 modal('YouTube-sample',`
 <p>Gebruik eigen materiaal of audio waarvoor je toestemming hebt. De opname blijft in je browser.</p>
 <label for="yturl">1. Open je video in een apart tabblad</label>
 <div class="row"><input type="url" class="field" placeholder="https://youtu.be/…" id="yturl"><button class="btn" id="openYT">${icon('yt')} Open</button></div>
 <p class="small">Je kunt ook een tabblad gebruiken dat al openstaat. Zet de video klaar bij het gewenste fragment.</p>
 <label>2. Neem het tabgeluid op</label>
 <p>Kies in Chrome op je computer het tabblad van je video, vink <b>Tabbladaudio delen</b> aan en start de video. Keer hier terug om te stoppen en te knippen. Maximaal 45 seconden.</p>
 <p class="small">Je browser vraagt om schermdeling. Alleen het geluid wordt opgenomen. Een link opent de video zonder die te downloaden.</p>
 <div id="recMsg" role="status"></div>
 <div class="row"><button id="capture" class="btn main">${icon('record')} Tabgeluid opnemen</button><button id="altUpload" class="btn">${icon('upload')} Bestand laden</button></div>`,()=>{live=false;release()})
 const msg=$('#recMsg'),record=$('#capture')
 $('#openYT').onclick=()=>{
  msg.textContent=''
  try{
   const input=$('#yturl').value.trim(),url=new URL(/^https?:\/\//i.test(input)?input:'https://'+input)
   const host=url.hostname.replace(/^(www\.|m\.|music\.)/,'')
   const id=host==='youtu.be'?url.pathname.split('/')[1]:host==='youtube.com'?url.searchParams.get('v')||url.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/)?.[1]:''
   if(!/^[a-zA-Z0-9_-]{11}$/.test(id))throw Error()
   const dest=new URL('https://www.youtube.com/watch')
   dest.searchParams.set('v',id)
   const t=url.searchParams.get('t')||url.searchParams.get('start')
   if(t&&/^[0-9hms]{1,14}$/.test(t))dest.searchParams.set('t',t)
   window.open(dest.href,'_blank','noopener,noreferrer')
  }catch{msg.textContent='Plak een geldige YouTube-videolink.'}
 }
 $('#altUpload').onclick=()=>{closeModal();upload()}
 if(!navigator.mediaDevices?.getDisplayMedia||!window.MediaRecorder){
  msg.textContent='Tabgeluid is hier niet beschikbaar. Open de studio rechtstreeks in Chrome op je computer of laad een eigen audio- of videobestand.'
  record.disabled=true
 }
 record.onclick=async()=>{
  if(recorder?.state==='recording'){record.disabled=true;release();return}
  record.disabled=true;msg.textContent=''
  try{
   stream=await navigator.mediaDevices.getDisplayMedia({video:{displaySurface:'browser'},audio:true,selfBrowserSurface:'exclude',systemAudio:'exclude',surfaceSwitching:'exclude'})
   if(!live){release();return}
   const [video]=stream.getVideoTracks(),surface=video.getSettings().displaySurface
   if(surface&&surface!=='browser')throw Error('tab')
   if(!stream.getAudioTracks().length)throw Error('sound')
   const chunks=[]
   const justAudio=new MediaStream(stream.getAudioTracks())
   recorder=new MediaRecorder(justAudio,{audioBitsPerSecond:192000})
   recorder.ondataavailable=event=>{if(event.data.size)chunks.push(event.data)}
   recorder.onstop=async()=>{
    release()
    if(!live)return
    if(!chunks.length){msg.textContent='Geen geluid opgenomen. Probeer opnieuw.';record.disabled=false;record.textContent='Opnieuw opnemen';return}
    const blob=new Blob(chunks,{type:recorder.mimeType})
    importData(blob,'YouTube take')
   }
   video.onended=release
   recorder.start(500)
   started=performance.now();record.disabled=false;record.classList.add('recording')
   const upd=()=>{record.innerHTML=icon('stop')+' Stop opname · '+Math.floor((performance.now()-started)/1000)+' s'}
   upd();timer=setInterval(upd,300);timeout=setTimeout(release,45000)
  }catch(e){
   release();record.disabled=false
   msg.textContent=e.message==='sound'?'Geen geluid gedeeld. Vink Tabbladaudio delen aan.':e.message==='tab'?'Kies alleen een browsertabblad.':e.name==='NotAllowedError'?'Delen werd geannuleerd of geblokkeerd. Probeer opnieuw in een apart Chrome-venster of laad een bestand.':'Je browser ondersteunt deze opname hier niet. Laad een bestand of gebruik Chrome op je computer.'
  }
 }
}
export function trim(audio,name,bpm,commit,existing,vocal=false,protectPhrase=false){
 const duration=audio[0].length/44100
 const proposed=suggestLoop(audio,bpm)
 let {from,to,bars}=proposed
 if(existing){from=0;to=duration;bars=existing.bars}
 if(vocal){from=0;to=protectPhrase?duration:Math.min(duration,8*240/bpm);bars=existing?.bars||[1,2,4,8].find(n=>n*240/bpm>=to-.001)||8}
 let running=false
 const keep=()=>vocal&&$('#keepPitch').checked
 function fit(){to=Math.min(duration,from+bars*240/Math.max(30,+$('#sourceTempo').value||bpm));draw()}
 function padded(){
  const n=Math.round(bars*240/bpm*44100)
  return audio.map(ch=>{
   const a=new Float32Array(n)
   a.set(ch.subarray(Math.round(from*44100),Math.min(Math.round(to*44100),Math.round(from*44100)+n)))
   return a
  })
 }
 modal(vocal?'Zang knippen':'Sample knippen',`
  ${protectPhrase?'<p class="small">Selecteer de hele zin van Miele, tot en met “den dust”. Dezelfde opname komt op maat 9 en 21.</p>':''}
  <input id="sampleName" class="field" maxlength="44" aria-label="Naam van de sample" value="${textSafe(name)}">
  <div class="trimView"><canvas id="cutWave"></canvas><div id="zone"></div></div>
  <div class="trimRow"><label>Start <input id="inTime" type="number" step=".001" min="0"></label>
  <input id="from" class="fader" type="range" min="0" max="${duration}" step=".001"></div>
  <div class="trimRow"><label>Einde <input id="outTime" type="number" step=".001" min="0"></label>
  <input id="to" class="fader" type="range" min="0" max="${duration}" step=".001"></div>
  <div class="row syncRow">${picker('bars',[1,2,4,8].map(n=>[n,n+(n===1?' bar':' bars')]),bars,'Aantal maten')}<label class="sourceLabel">Bron-BPM <input type="number" id="sourceTempo" min="30" max="300" step=".1" value="${vocal?bpm:proposed.bpm}"></label>
  <button class="btn" id="fit">Op maat</button><button class="btn" id="suggest">Auto-loop</button></div>
  ${vocal?'<label class="keep"><input type="checkbox" id="keepPitch" checked> Behoud toonhoogte · '+(protectPhrase?'vul aan met stilte':'vul aan met stilte of kort in')+'</label>':''}
  <p class="small" id="trimInfo"></p><div class="row"><button id="preview" class="btn"></button><button id="commit" class="btn main">Gebruik ${vocal?'zang':'sample'}</button></div>`)
 const preview=$('#preview')
 function end(){running=false;stopPreview();preview.innerHTML=icon('play')+' Luister · '+bpm+' BPM'}
 function draw(){
  end()
  $('#from').value=from;$('#to').value=to;$('#inTime').value=from.toFixed(3);$('#outTime').value=to.toFixed(3)
  for(const id of ['from','to'])$('#'+id).style.setProperty('--pct',($('#'+id).value/duration*100)+'%')
  paintWave($('#cutWave'),audio,0,1,false,true,[from/duration,to/duration])
  const z=$('#zone')
  z.style.left=from/duration*100+'%';z.style.right=(1-to/duration)*100+'%'
  const speed=(to-from)*bpm/(bars*240)
  if(protectPhrase){
   const over=keep()&&to-from>bars*240/bpm+.0001
   $('#commit').disabled=over
   preview.disabled=over
   if(over){
    $('#trimInfo').textContent=bars<8?'De laatste woorden vallen buiten de selectie. Kies meer maten of maak je selectie korter.':'Kies maximaal '+(8*240/bpm).toFixed(1)+' seconden, of zet Behoud toonhoogte uit om het hele fragment op tempo te zetten.'
    return
   }
  }
  $('#trimInfo').textContent=keep()?(to-from).toFixed(2)+' s gekozen · '+(bars*240/bpm).toFixed(2)+' s in de track.':(to-from).toFixed(3)+' s geselecteerd. In de track wordt dit op '+speed.toFixed(2)+'× snelheid afgespeeld. De toonhoogte verandert mee.'
 }
 $('#bars').onchange=e=>{bars=+e.target.value;if(keep())draw();else fit()}
 if(vocal)$('#keepPitch').onchange=draw
 for(const id of ['from','inTime','to','outTime']){
  $('#'+id)[id==='from'||id==='to'?'oninput':'onchange']=e=>{
   const v=+e.target.value
   if(id==='from'||id==='inTime')from=clamp(v,0,to-.04)
   else to=clamp(v,from+.04,duration)
   draw()
  }
 }
 $('.trimView').onpointerdown=e=>{
  const box=e.currentTarget.getBoundingClientRect()
  const t=(e.clientX-box.left)/box.width*duration,isFrom=Math.abs(t-from)<Math.abs(t-to)
  e.currentTarget.setPointerCapture(e.pointerId)
  const move=e=>{
   const x=(e.clientX-box.left)/box.width*duration
   if(isFrom)from=clamp(x,0,to-.04);else to=clamp(x,from+.04,duration)
   draw()
  }
  move(e);e.currentTarget.onpointermove=move;e.currentTarget.onlostpointercapture=()=>{$('.trimView').onpointermove=null}
 }
 $('#fit').onclick=fit
 $('#sourceTempo').onchange=fit
 $('#suggest').onclick=()=>{from=proposed.from;to=proposed.to;bars=proposed.bars;$('#bars').value=bars;$('#sourceTempo').value=proposed.bpm;draw()}
 preview.onclick=()=>{
  if(running)return end()
  running=true;preview.innerHTML=icon('stop')+' Stop'
  if(keep())hear(padded(),0,1,false,1,end,true)
  else hear(audio,from/duration,to/duration,false,(to-from)*bpm/(bars*240),end,true)
 }
 $('#commit').onclick=()=>{
  let segment=keep()?padded():audio.map(a=>a.slice(Math.round(from*44100),Math.round(to*44100))),max=0,ss=0
  for(const ch of segment)for(let i=0;i<ch.length;i++){max=Math.max(max,Math.abs(ch[i]));ss+=ch[i]*ch[i]}
  if(max<.0002){$('#trimInfo').textContent='Geen hoorbaar geluid. Kies een ander fragment.';return}
  const amp=Math.min(.92/max,.211/Math.sqrt(ss/(2*segment[0].length)),5.5)
  for(const ch of segment)for(let i=0;i<ch.length;i++)ch[i]*=amp
  const m={...initSample(),id:'custom',name:$('#sampleName').value.trim()||'Mijn sample',bars}
  commit(m,segment);closeModal()
 }
 draw()
}

export function recordMic(accept){
 let stream,recorder,timer,live=true
 function release(){
  clearInterval(timer)
  if(recorder?.state==='recording')recorder.stop()
  stream?.getTracks().forEach(track=>track.stop())
 }
 modal('Zang opnemen','<p>Gebruik je microfoon om een korte zanglijn op te nemen. Je opname blijft lokaal en stopt na 30 seconden. Daarna kies je het fragment dat je wilt gebruiken.</p><p id="micMsg" role="status"></p><div class="row"><button id="micStart" class="btn main">'+icon('mic')+' Start opname</button></div>',()=>{live=false;release()})
 const btn=$('#micStart'),msg=$('#micMsg')
 btn.onclick=async()=>{
  btn.disabled=true
  if(recorder?.state==='recording'){release();return}
  try{
   stream=await navigator.mediaDevices.getUserMedia({audio:true})
   if(!live){release();return}
   const chunks=[]
   recorder=new MediaRecorder(stream)
   recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
   recorder.onstop=()=>{
    release()
    if(live)accept(new Blob(chunks,{type:recorder.mimeType}),'Mijn zang',true)
   }
   recorder.start(250);btn.disabled=false;btn.classList.add('recording')
   const started=performance.now()
   function update(){
    const elapsed=Math.floor((performance.now()-started)/1000)
    btn.innerHTML=icon('stop')+' Stop opname · '+elapsed+' s'
    if(elapsed>=30)release()
   }
   update();timer=setInterval(update,200)
  }catch{
   release();msg.textContent='Geen toegang tot de microfoon. Controleer de toestemming in je browser of importeer een opname.';btn.disabled=false
  }
 }
}
