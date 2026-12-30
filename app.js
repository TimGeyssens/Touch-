import {sampleMeta,italo,releaseFor} from './records.js'
import {openCrate} from './crate.js'
import {automationUI} from './automation-ui.js'
import {copyCurves,pasteCurves,targets,drawLine,resolution} from './automation.js'
import {mixerUI} from './1604/panel.js'
import {compressorUI} from './3630/panel.js'
import {projectFiles} from './project-ui.js'
import {arrangeUI} from './arrange-ui.js'
import {mountVocalist} from './vocalist/panel.js'
import {modes as vocalModes,patch as vocalPatch,recall as recallVoice,bindClassic,setMode as vocalMode,programName as vocalProgram,keys as vocalKeys} from './vocalist/programs.js'
import {mount4Pole} from './4pole/panel.js'
import {enable as enablePole} from './4pole/programs.js'
import {zottegem,title as dustTitle,shortDust,isDust,upgradeDust,placeHook,hasTakes,takeBars,takeOffset,hooksFor} from './zottegem.js'
import {mount1200} from './1200/panel.js'
import {spDemo as pronto} from './1200/demo.js'
import {active as spActive,hasSteps,putSteps,copySample,pasteSample,position as spPosition,label as spLabel,strike} from './1200/voice.js'
import {filterHead,strip,range,showFilter,filterFrame} from './filter-ui.js'
import {hotForYou,vocalNames} from './hot-for-you.js'
import {sinclar} from './sinclar.js'
import {lady} from './lady.js'
import {sectionsFor,voiceLibrary} from './addons.js'
import {mount303} from './303/panel.js'
import {mount106} from './106/panel.js'
import {mount909} from './909/panel.js'
import {Rhythm} from './909/sound.js'
import {makeKit,notesAt,expandProject,barPattern,writeBar,sliceAt,initial,initSample,order,library,songSteps,voices,note,chords} from './music.js'
import {voiceWave,$,all,textSafe,clamp,pretty,pad,icon,fillIcons,picker,fillSamples,sleeveFor,colors,names,symbols,paintWave,drawClips,dial,knob} from './view.js'
import {recordMic,loadAudio,preset,context,ready,post,storage,hear,stopPreview,modal,closeModal,youtube,trim} from './media.js'

fillIcons()
// Deep links demonstrate the new controls on a disposable copy only.
function rackDemo(curves=false){
 const project=pronto()
 project.comp.on=true
 if(curves){
  drawLine(project,'fx_verb',48*resolution,56*resolution,12,57)
  drawLine(project,'comp_mix',48*resolution,56*resolution,16,85)
 }
 return project
}
function mixerDemo(){
 const p=pronto(),[disco,drums,keys,bass,vocal]=p.desk.strips
 Object.assign(disco,{lowCut:true,low:30,high:55,drive:18,delay:35,verb:40})
 Object.assign(drums,{low:56,drive:17,verb:6})
 Object.assign(keys,{lowCut:true,pan:37,verb:85})
 Object.assign(bass,{delay:12,verb:8,drive:24})
 Object.assign(vocal,{lowCut:true,mid:56,freq:71,delay:90,verb:85})
 return p
}
function italoSession(){
 const p=initial(true),id=italo[0].id
 p.name='Italo disco';p.span=1;p.bpm=releaseFor(id).bpm
 p.sample={...initSample(),...library.find(x=>x.id===id)}
 p.clips[0].fill(1,0,16)
 return p
}
const projectLinks=new Map([
 ['#italo-disco',italoSession],
 ['#mixer',mixerDemo],
 ['#3630',()=>rackDemo()],['#automatisering',()=>rackDemo(true)],
 ['#hot-for-you',hotForYou],['#hot-for-you-build',hotForYou],['#hot-for-you-drop',hotForYou],
 ['#hot-for-you-build-2',hotForYou],['#hot-for-you-drop-2',hotForYou],
 ['#miele-dust-acid-mix',zottegem],['#miele-dust-hook',zottegem],
 ['#vocalist',()=>{const demo=zottegem();recallVoice(demo.vocal,2);return demo}],['#4-pole',()=>{const demo=zottegem();enablePole(demo);return demo}],['#den-dust',zottegem],['#den-dust-acid',zottegem],['#den-dust-vocal',zottegem],['#den-dust-kort',shortDust],['#sp-1200',pronto],['#pronto-amore',pronto],['#pronto-filter',pronto],['#i-feel-for-you',sinclar],['#lady-vocal',lady]])
let s=(projectLinks.get(location.hash)||lady)(),voice,source,selected=isDust(s)?1:0,region=-1,repeat=true,run=false,pos=0,starting=false,loadTag=0
let undo=[],redo=[],lastEdit=0,lastKey='',toastTimer,tLast=0,meters=[0,0]
const editor=$('#editor'),dialog=$('#dialog'),defaultState=initial()
const fxs={filter:'Filter',res:'Resonance',pump:'Sidechain',drive:'Drive',delay:'Delay',verb:'Reverb'}
const snapshots=()=>({s:structuredClone(s),source,voice})
const disabled=()=>{$('#undo').disabled=!undo.length;$('#redo').disabled=!redo.length}
const show=(text,ms=3200)=>{
 clearTimeout(toastTimer);$('#toast').textContent=text;$('#toast').classList.add('visible')
 toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),ms)
}
const toggle=(el,val)=>el.setAttribute('aria-pressed',String(!!val))
function edit(change,key='',curveStart,curveLength){
 const now=performance.now()
 if(!key||key!==lastKey||(!key.startsWith('stroke')&&now-lastEdit>550)){
  undo.push(snapshots())
  if(undo.length>45)undo.shift()
 }
 lastEdit=now;lastKey=key;redo=[];change()
 if(curveStart===undefined)post({state:s})
 else post({curves:Array.from({length:curveLength},(_,i)=>[curveStart+i,s.bars[curveStart+i].curves])})
 disabled()
}
let bar=0, cue=null, serial=0, follow=false, paint=false, picked=false
let clipboards=[],sliceScope='loop',beat=false,tapIndex=-1,importVoice=false,phrase=false,kit=null
const hw=$('#hardware'),surface=$('#surface').attachShadow({mode:'open'})
let panel=null
const full=()=>selected===0&&sliceScope==='loop'
const voiceOffset=()=>takeOffset(s.vocal,s.bars[bar].vocal.part)
function voicePreview(){
 if(s.vocal.id==='hotforyou')return {bar,vocalLoop:1}
 const {part,cut}=s.bars[bar].vocal
 if(!cut){
  const n=takeBars(s.vocal),take=voiceOffset()
  return {bar:clamp(bar-part+take,0,count()-n),phrase:true,vocalLoop:n,takeOffset:take}
 }
 // Selecting either half of a continuous phrase auditions both halves.
 const first=bar-(cut.kind==='tail'?1:0)
 const a=s.bars[first]?.vocal,b=s.bars[first+1]?.vocal
 if(first+1<count()&&a?.cut?.kind==='born'&&b?.cut?.kind==='tail'&&a.part+1===b.part){
  return {bar:first,vocalLoop:2}
 }
 return {bar,vocalLoop:1}
}
const cueBar=()=>full()?0:selected===4&&phrase?voicePreview().bar:bar
const cueStart=()=>(cue?.motion?.bar??cueBar())*16
const count=()=>s.span*16
const arrangement=arrangeUI({
 read:()=>s,current:()=>({track:selected,bar}),pin,
 canDrag:()=>!paint&&!hw.open&&!dialog.open,
 activate(){
  if(cue)endCue()
  tool(false)
  toggle($('#editMode'),false)
 },
 apply(change,lane,target){
  edit(change)
  if(lane===0)sliceScope='bar'
  choose(lane<0?selected:lane,target)
  timeline()
 },show
})
const files=projectFiles({
 current:()=>({state:structuredClone(s),channels:{sample:source,vocal:[voice]}}),openProject,show
})
const clampBar=n=>clamp(n,0,count()-1)
const currentBar=()=>clampBar(Math.floor(pos/16))
const motionLoop=()=>!!cue?.motion
const clockPos=()=>run?Math.min(songSteps(s)-.00001,pos+clamp(performance.now()-tLast,0,45)*s.bpm/15000):pos
const uiApi={
 read:()=>s,bar:()=>bar,edit,paint:paintFader,pin,playing:()=>run,position:clockPos,
 focus:n=>choose(selected,n),looping:motionLoop,
 loop(first,length){
  if(motionLoop()){endCue();return}
  endCue();pin();launch(true,{bar:first,bars:length})
 }
}
const motion=automationUI(uiApi)
const compressorPanel=compressorUI({...uiApi,refresh:fx,play(){
 if(run)return stop(false)
 if(currentBar()!==bar)jump(bar)
 launch(false)
},record:motion.record,valueAt:motion.valueAt,transport:motion.transport,arm:motion.toggle,curve:id=>motion.open(true,id)})
const mixerPanel=mixerUI({...uiApi,refresh,play,ready:()=>!!source&&!!voice,
 undo:()=>restore(undo,redo),redo:()=>restore(redo,undo),motion,
 beforeOpen(){if(cue&&!motionLoop())endCue();stopPreview();arrangement.close()}})
const startPos=()=>region<0?0:(sectionsFor(s)[region]?.start||0)*16
function monitor(){
 if(!cue)return null
 if(cue.motion)return {mix:true,...cue.motion}
 if(selected===5)return {mix:true,bar,bars:range(s,bar)}
 if(selected===4&&phrase)return {lane:4,...voicePreview()}
 return {lane:selected,bar:cueBar(),full:full(),beat:selected===0&&beat}
}
const auditionLabel=()=>motionLoop()?'Stop lus':cue?'Stop solo':'Solo maat'
function restore(from,to){
 if(!from.length)return
 arrangement.close();lastKey='';to.push(snapshots())
 const item=from.pop(),old=s.span
 s=item.s;source=item.source;voice=item.voice;voiceWave(voice)
 if(!sectionsFor(s)[region])region=-1
 bar=clampBar(bar)
 if(motionLoop()&&cue.motion.bar+cue.motion.bars>count())endCue()
 if(cue)cue.pos=clamp(cue.pos,0,songSteps(s)-1)
 if(cue||old!==s.span||pos>=songSteps(s))seek(cue?cueStart():startPos(),{region})
 post({state:s,audio:source,voice});refresh();if(hw.open){if(old!==s.span)openHardware();else{panel.sync();hardwareStatus()}}
}
$('#undo').onclick=()=>restore(undo,redo)
$('#redo').onclick=()=>restore(redo,undo)

function hud(){
 motion.transport();compressorPanel.status();mixerPanel.status()
 if(!run)compressorPanel.meter(null)
 transportButtons()
 if(hw.open)hardwareStatus()
 previousStep=-1
 $('#play').innerHTML=icon(run?'pause':'play');$('#play').title=run?'Pauzeren (spatie)':'Afspelen (spatie)'
 $('#play').setAttribute('aria-label',run?'Pauzeren':'Afspelen')
 $('#repeat').classList.toggle('active',repeat);toggle($('#repeat'),repeat)
 all('#sections button').forEach((el,i)=>toggle(el,region===i))
 $('#total').textContent=pretty(Math.round(songSteps(s)*15/s.bpm))
 $('#duration').value=s.span;$('#bpm').value=s.bpm;toggle($('#auto'),s.auto)
 $('#projectName').textContent=s.name
 toggle($('#follow'),follow)
 const button=$('#soloBar')
 if(button){
  button.innerHTML=icon(cue?'stop':'headphones')+auditionLabel()
  toggle(button,cue)
  button.title=(cue?'Stop met luisteren naar ':'Herhaal alleen ')+names[selected]+' · maat '+(bar+1)
 }
 mixer()
}
function tick([p,l,r,playing,id,pole,vocal,comp,desk]){
 if(!run||id!==undefined&&id!==serial)return
 pos=p;tLast=performance.now();meters=[l,r]
 compressorPanel.meter(comp);mixerPanel.meter(desk)
 if(!playing)motion.stop()
 if(hw.open&&selected===5)panel?.meter?.(pole)
 if(hw.open&&selected===4)panel?.meter?.(vocal)
 if(!playing){run=false;cue=null;meters=[0,0];hud()}
}
function seek(p,extra={}){
 previousStep=-1
 pos=clamp(p,0,songSteps(s)-.01);tLast=performance.now()
 post({...extra,seek:pos,preview:monitor(),serial:++serial})
}
function stop(reset=true){
 motion.stop()
 if(cue){pos=cue.pos;follow=cue.follow;cue=null;phrase=false}
 run=false;stopPreview();meters=[0,0]
 all('.audition').forEach(b=>b.classList.remove('audition'))
 seek(reset?startPos():pos,{run:false,region,repeat})
 hud()
}
async function launch(solo,motionRange=null){
 if(starting)return
 if(!source||!voice)return show('De sample wordt nog geladen.')
 starting=true
 try{
  stopPreview();all('.audition').forEach(b=>b.classList.remove('audition'))
  const ctx=context();await ctx.resume()
  await ready(tick)
  if(hw.open&&selected===4)panel?.prepare?.()
  if(solo){cue={pos,run,follow,motion:motionRange};follow=false;reveal(bar)}
  run=true
  seek(solo?cueStart():pos,{state:s,audio:source,voice,run:true,region,repeat})
  hud()
 }catch{show('Audio kon niet starten. Open de studio in een nieuw tabblad.')}
 finally{starting=false}
}
function play(){
 if(run)return stop(false)
 return launch(false)
}
function endCue(){
 if(!cue)return
 if(!cue.run)motion.stop()
 phrase=false
 const back=cue
 cue=null;run=back.run;meters=[0,0];follow=back.follow
 stopPreview()
 seek(back.pos,{run,region,repeat})
 if(run&&follow)choose(selected,currentBar(),true)
 else reveal(bar)
 hud()
}
function setRegion(id){
 endCue()
 region=region===id?-1:id
 if(region>=0){repeat=true;seek(startPos());choose(selected,currentBar())}
 post({region,repeat});hud()
}
$('#repeat').onclick=()=>{
 endCue()
 if(region>=0)region=-1
 repeat=!repeat;post({region,repeat});hud()
}
$('#play').onclick=play;$('#stop').onclick=()=>stop()
$('#start').onclick=()=>{seek(cue?cueStart():startPos());reveal(currentBar())}
function tempo(v){
 if(!v||!Number.isFinite(v))return hud()
 const value=clamp(Math.round(v),75,165)
 edit(()=>s.bpm=value,'tempo');hud()
}
$('#bpm').onchange=e=>tempo(+e.target.value)
$('#bpm').onkeydown=e=>{if(e.key==='Enter')e.target.blur()}
$('#slower').onclick=()=>tempo(s.bpm-1);$('#faster').onclick=()=>tempo(s.bpm+1)
$('#duration').onchange=e=>{
 if(motionLoop())endCue()
 arrangement.close()
 const length=+e.target.value
 region=-1
 edit(()=>s.span=length)
 bar=clampBar(bar)
 if(cue&&cue.pos>=songSteps(s))cue.pos=0
 seek(cue?cueStart():pos>=songSteps(s)?0:pos,{region})
 refresh();reveal(bar)
}
function renderSections(){
 const sections=sectionsFor(s)
 $('#sections').style.gridTemplateColumns=sections.map(p=>p.bars+'fr').join(' ')
 $('#sections').innerHTML=sections.map(p=>'<button title="'+textSafe(p.name)+' in een lus afspelen">'+textSafe(p.name)+'</button>').join('')
 all('#sections button').forEach((el,i)=>{el.onclick=()=>setRegion(i);toggle(el,region===i)})
 $('#jumpBox').innerHTML=picker('jump',[['-1','Ga naar…'],...sections.map(p=>[p.start,p.name+' · '+(p.start+1)])],'-1','Ga naar een deel')
 $('#jump').onchange=e=>{if(+e.target.value>=0)jump(+e.target.value);e.target.value='-1'}
 $('#hook').hidden=!s.clips[4].slice(0,count()).some(Boolean)
 const acidCue=$('#acidCue'),club=s.arrangement==='hot-for-you'
 acidCue.hidden=!(s.acidStart>=0&&s.acidStart<count())
 acidCue.innerHTML=icon('play')+(club?'Vanaf drop':'Vanaf acid')
 acidCue.title=club?'Start de mix bij de eerste drop':'Start de mix bij de TB-303-solo'
}
function jump(n,lane=selected){
 endCue();region=-1;seek(n*16,{region});choose(lane,n);hud()
}
$('#acidCue').onclick=()=>{
 if(!(s.acidStart>=0&&s.acidStart<count()))return
 jump(s.acidStart,3)
 if(!run)launch(false)
}
$('#hook').onclick=()=>{
 const n=s.arrangement==='hot-for-you'&&s.clips[4][8]?8:s.clips[4].slice(0,count()).findIndex(Boolean)
 if(n<0)return
 jump(n,4)
 if(!run)launch(false)
}
$('#auto').onclick=()=>{
 edit(()=>s.auto=!s.auto);hud();drawClips(s,source)
 if(selected===1||selected===0||selected===3)renderEditor()
 show(s.auto?'Automatische filters en drumfills aan':'Automatische filters en drumfills uit')
}
$('#follow').onclick=()=>{
 arrangement.close()
 const next=!follow
 endCue()
 follow=next;toggle($('#follow'),follow)
 if(follow)choose(selected,currentBar(),true)
}
function tool(mode){
 arrangement.close()
 paint=mode
 toggle($('#editMode'),!paint);toggle($('#paintMode'),paint)
 $('#clips').classList.toggle('painting',paint)
}
$('#editMode').onclick=()=>tool(false)
$('#paintMode').onclick=()=>tool(true)
function paintFader(el,n){
 el.value=n
 el.style.setProperty('--pct',n+'%')
 el.title=n+'%';el.setAttribute('aria-valuetext',n+'%')
}
function fader(el,value,fn,key){
 paintFader(el,value)
 const id=({kickPunch:'tr_punch',filterRes:'filter_res'})[key]||key
 if(targets[id]){
  el.dataset.motion=id
  el.onpointerdown=()=>motion.select(id)
 }
 el.oninput=()=>{
  const v=+el.value;paintFader(el,v)
  if(!motion.record(id,v))edit(()=>fn(v),key)
 }
}
function toggleFilter(){
 edit(()=>s.filterFX.on=!s.filterFX.on)
 strip(s,bar,selected===5)
 if(selected===5)renderEditor()
}
function editFilter(n){
 if(!run)jump(n,5)
 else choose(5,n)
}
$('#filterStrip').onclick=e=>{
 const b=e.target.closest('button')
 if(b)editFilter(+b.dataset.index)
}
function tracks(){
 $('#tracklist').innerHTML=names.map((name,i)=>`<div class="track ${selected===i?'selected':''}" style="--a:${colors[i]}">
  <button class="name" aria-label="${name} bewerken" aria-pressed="${selected===i}"><span class="emblem">${icon(symbols[i])}</span><strong>${name}</strong></button>
  <button class="ms mute" title="Mute ${name}" aria-label="Mute ${name}">M</button><button class="ms solo" title="Solo ${name}" aria-label="Solo ${name}">S</button>
  <input type="range" class="fader" aria-label="Volume ${name}" min="0" max="100">
 </div>`).join('')+filterHead()
 $('#filterEdit').onclick=()=>editFilter(picked?bar:currentBar())
 $('#filterPower').onclick=toggleFilter
 all('.track').forEach((el,i)=>{
  el.onclick=e=>{if(!e.target.closest('.ms,input'))select(i)}
  for(const field of ['mute','solo']){
   const b=$('.'+field,el)
   b.onclick=()=>{edit(()=>s[field][i]=!s[field][i]);mixer()}
  }
  fader($('.fader',el),s.level[i],v=>s.level[i]=v,'level'+i)
 })
}
function mixer(){
 const solo=s.solo.some(Boolean)
 all('.track').forEach((el,i)=>{
  toggle($('.mute',el),s.mute[i]);toggle($('.solo',el),s.solo[i])
  el.classList.toggle('cueing',!!cue&&!motionLoop()&&i===selected)
  all('.cliprow')[i]?.classList.toggle('dim',cue&&!motionLoop()&&selected!==5?i!==selected:s.mute[i]||solo&&!s.solo[i])
 })
}
function timeline(){
 renderSections()
 prevCell=-1
 previousStep=-1
 $('#barSheet').style.setProperty('--bars',count())
 $('#ruler').innerHTML=Array.from({length:count()},(_,i)=>'<button aria-label="Ga naar maat '+(i+1)+'">'+(i+1)+'</button>').join('')
 all('#ruler button').forEach((el,i)=>el.onclick=()=>{
  if(!cue){
   if(region>=0&&!sectionsFor(s).some((a,j)=>j===region&&i>=a.start&&i<a.start+a.bars)){region=-1;post({region});hud()}
   seek(i*16)
  }
  choose(selected,i)
 })
 $('#clips').innerHTML=s.clips.map((row,i)=>'<div class="cliprow" style="--a:'+colors[i]+'">'+row.slice(0,count()).map((v,k)=>
  '<button class="clip '+(v?'':'off')+'" data-clip="'+i+'-'+k+'" aria-pressed="'+!!v+'" aria-label="'+names[i]+', maat '+(1+k)+'">'+(v?'<canvas></canvas>':'')+'</button>').join('')+'</div>').join('')
 mixer();drawClips(s,source);markBar();arrangement.update();motion.sync()
}
const cellAt=(i,k)=>$('.clip[data-clip="'+i+'-'+k+'"]')
function markBar(){
 strip(s,bar,selected===5)
 all('#ruler button').forEach((b,k)=>b.classList.toggle('chosen',k===bar))
 all('.cliprow').forEach((row,i)=>{
  const prior=$('.chosen',row)
  if(prior){prior.classList.remove('chosen','editing');prior.removeAttribute('aria-current')}
  const b=row.children[bar]
  if(!b)return
  b.classList.add('chosen')
  if(i===selected){b.classList.add('editing');b.setAttribute('aria-current','true')}
 })
 $('#ruler').style.setProperty('--a',colors[selected])
}
function reveal(k){
 const area=$('#scrollBars'),b=$('#ruler').children[k]
 if(!b)return
 const x=b.getBoundingClientRect(),r=area.getBoundingClientRect()
 if(x.left<r.left-.5||x.right>r.right+.5)area.scrollLeft+=x.left-r.left-(r.width-x.width)/2
}
function pin(){
 follow=false;picked=true;toggle($('#follow'),false)
}
function choose(i,k,following=false){
 if(motionLoop()&&!following)endCue()
 if(cue&&i!==selected&&(i===5||selected===5))endCue()
 if(!following){pin();if(i===0)sliceScope='bar'}
 if(selected!==i||bar!==k){phrase=false;tapIndex=-1}
 selected=i;bar=clampBar(k)
 all('.track').forEach((t,n)=>{t.classList.toggle('selected',n===i);toggle($('.name',t),n===i)})
 if(cue){stopPreview();seek(cueStart())}
 markBar();reveal(bar);renderEditor();mixer();if(!following)motion.locate(bar)
}
function select(i){
 let k=bar
 if(!cue&&!picked){
  k=currentBar()
  if(!run&&!s.clips[i][k]){
   const active=s.clips[i].slice(0,count()).findIndex(Boolean)
   if(active>=0)k=active
  }
 }
 choose(i,k,true)
}
function refreshCell(i,k){
 if(i===4)$('#hook').hidden=!s.clips[4].slice(0,count()).some(Boolean)
 const b=cellAt(i,k),active=s.clips[i][k]
 toggle(b,active);b.classList.toggle('off',!active)
 if(active&&!$('canvas',b))b.innerHTML='<canvas></canvas>'
 if(!active)b.replaceChildren()
 drawClips(s,source,b)
 if(i===selected&&k===bar&&$('#inSong'))toggle($('#inSong'),active)
}
function setClip(i,k,on,key){
 if(s.clips[i][k]===on)return
 edit(()=>s.clips[i][k]=on,key)
 refreshCell(i,k)
}
let stroke=null,gesture=0
$('#clips').onpointerdown=e=>{
 if(!paint||e.button!==0)return
 const b=e.target.closest('.clip')
 if(!b)return
 const [i,k]=b.dataset.clip.split('-').map(Number)
 stroke={i,on:+!s.clips[i][k],id:e.pointerId,key:'stroke'+ ++gesture}
 $('#clips').setPointerCapture(e.pointerId)
 setClip(i,k,stroke.on,stroke.key)
}
$('#clips').onpointermove=e=>{
 if(!stroke||stroke.id!==e.pointerId)return
 const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('.clip')
 if(!b)return
 const [i,k]=b.dataset.clip.split('-').map(Number)
 if(i===stroke.i)setClip(i,k,stroke.on,stroke.key)
}
$('#clips').onlostpointercapture=()=>stroke=null
$('#clips').onclick=e=>{
 const b=e.target.closest('.clip')
 if(!b)return
 const [i,k]=b.dataset.clip.split('-').map(Number)
 if(paint&&e.detail>0)return
 if(paint||e.shiftKey)setClip(i,k,+!s.clips[i][k])
 else choose(i,k)
}
function controls(group){return group==='vhm'?vocalPatch(s.vocal):s[group]}
function bindDials(root,group){
 all('.knob',root).forEach(el=>{
  const k=el.dataset.dial,id=group+'_'+k
  el.dataset.motion=id
  const current=()=>+el.getAttribute('aria-valuenow')
  dial(el,controls(group)[k])
  const change=v=>{
   v=clamp(Math.round(v),0,100)
   if(motion.record(id,v)){dial(el,v);return}
   if(controls(group)[k]===v)return
   edit(()=>{
    controls(group)[k]=v
    if(group==='vocal'&&s.vocal.vhm)Object.assign(vocalPatch(s.vocal),k==='blend'?{effect:v,vocal:100-v}:{[k]:v})
   },group+k);dial(el,v)
  }
  el.onpointerdown=e=>{
   motion.select(id)
   const y=e.clientY,x=e.clientX,from=current()
   el.setPointerCapture(e.pointerId)
   el.onpointermove=ev=>change(from+(y-ev.clientY+(ev.clientX-x)*.6)*(ev.shiftKey?.2:.81))
   el.onlostpointercapture=()=>el.onpointermove=null
  }
  el.ondblclick=()=>change((group==='vhm'?{vocal:70,effect:65,vibrato:4,glide:24}:defaultState[group])[k])
  el.onwheel=e=>{if(document.activeElement===el){e.preventDefault();change(current()-Math.sign(e.deltaY)*2)}}
  el.onkeydown=e=>{
   const v=current(),option={ArrowUp:v+1,ArrowRight:v+1,ArrowLeft:v-1,ArrowDown:v-1,PageUp:v+10,PageDown:v-10,Home:0,End:100}[e.key]
   if(option!==undefined){e.preventDefault();change(option)}
  }
 })
}
function rack(group,labels){return Object.keys(labels).map(k=>knob(k,labels[k],controls(group)[k])).join('')}
function fx(){
 $('#fxRack').innerHTML=rack('fx',fxs);bindDials($('#fxRack'),'fx')
 $('#fx').classList.toggle('offFX',!s.fxOn);toggle($('#power'),s.fxOn)
 fader($('#master'),s.master,v=>s.master=v,'master')
 compressorPanel.sync()
}
$('#power').onclick=()=>{edit(()=>s.fxOn=!s.fxOn);fx()}
function refresh(){hud();tracks();timeline();renderEditor();fx();disabled();mixerPanel.sync()}
function openSleeve(art){
 modal('Platenhoes',`<figure class="recordView">
  <div data-record="${art.id}"><img src="${art.src}" alt="Hoes van ${textSafe(art.name)}"></div>
  <figcaption><strong>${textSafe(art.name)}</strong><small>${textSafe(art.release)}</small></figcaption>
 </figure>`)
}
function barTools(){
 const choices=Array.from({length:count()},(_,k)=>[k,'Maat '+pad(k+1)])
 const clip=s.clips[selected][bar],copy=clipboards[selected]
 const pasteOK=copy&&(selected!==0||copy.value.length===8/s.sample.bars)
 return `<div class="barTools">
  <div class="navigator">
   <button id="prevBar" class="icon" aria-label="Vorige maat" title="Vorige maat">${icon('left')}</button>
   ${picker('barNumber',choices,bar,'Maat bewerken')}
   <button id="nextBar" class="icon" aria-label="Volgende maat" title="Volgende maat">${icon('right')}</button>
  </div>
  <button id="soloBar" class="btn" aria-pressed="${!!cue}" title="${cue?'Stop met luisteren naar ':'Herhaal alleen '}${names[selected]} · maat ${bar+1}">${icon(cue?'stop':'headphones')}${auditionLabel()}</button>
  <button class="bare" id="inSong" aria-pressed="${!!clip}" title="Deze maat op dit spoor in de mix aan- of uitzetten"><span class="switch"></span>In track</button>
  <div class="barActions">
   <button class="icon" id="copyBar" aria-label="Maat kopiëren" title="Kopieer maat ${bar+1}">${icon('copy')}</button>
   <button class="icon" id="pasteBar" aria-label="Maat plakken" title="${pasteOK?'Plak maat '+(copy.from+1):'Kopieer eerst een maat van dit spoor'}" ${pasteOK?'':'disabled'}>${icon('paste')}</button>
  </div>
 </div>`
}
function redrawBar(){
 renderEditor()
 refreshCell(selected,bar)
}
function changeBar(n){
 choose(selected,(n+count())%count())
}
// Keep an open chord or note picker stable as the transport crosses a bar.
editor.addEventListener('pointerdown',e=>{
 if(follow&&e.target.closest('select,.knob,.step,.pad,.sampleFilter'))pin()
})
editor.addEventListener('change',e=>{
 if(e.target.id==='barNumber')changeBar(+e.target.value)
})
editor.addEventListener('click',e=>{
 const id=e.target.closest('button')?.id
 if(id==='prevBar')changeBar(bar-1)
 if(id==='nextBar')changeBar(bar+1)
 if(id==='soloBar'){
  picked=true;phrase=false
  if(cue)endCue()
  else launch(true)
 }
 if(id==='inSong'){
  pin()
  setClip(selected,bar,+!s.clips[selected][bar])
 }
 if(id==='copyBar'){
  pin()
  clipboards[selected]={from:bar,curves:copyCurves(s.bars[bar],selected),value:barPattern(s,selected,bar),...copySample(s,bar)}
  $('#pasteBar').disabled=false
  $('#pasteBar').title='Plak maat '+(bar+1)
  show(names[selected]+' · maat '+(bar+1)+' gekopieerd',1700)
 }
 if(id==='pasteBar'&&clipboards[selected]){
  pin()
  const data=clipboards[selected]
  edit(()=>{
   pasteCurves(s.bars[bar],selected,data.curves)
   writeBar(s,selected,bar,data.value)
   if(selected===0)pasteSample(s,bar,data)
   s.clips[selected][bar]=1
  })
  if(selected===0)sliceScope='bar'
  redrawBar()
  motion.sync()
  show('Maat '+(data.from+1)+' geplakt in maat '+(bar+1),1800)
 }
})
function heading(name,buttons){
 if(selected<=4)buttons='<button class="btn" id="advanced">'+icon('sliders')+' Geavanceerd</button>'+buttons
 return '<div class="panelTitle"><div class="line"><i>'+icon(symbols[selected])+'</i><h2>'+name+'</h2></div><div class="line tools">'+buttons+'</div></div>'+(full()?'':barTools())
}
function sampleReady(m,a,keepPattern=false){
 arrangement.close()
 edit(()=>{
  // Trimming a record produces custom audio, but keeps its original sleeve.
  if(keepPattern&&m.id==='custom')m.sourceId=sleeveFor(s.sample)?.id
  if(keepPattern&&m.bars===s.sample.bars)Object.assign(s.sample,{name:m.name,id:m.id,sourceId:m.sourceId})
  else{
   // In the hardware panel, an imported replacement still has eight slices.
   // Keep the pad program and all 16-step edits when trying another record.
   const keepSP=hw.open&&selected===0&&s.sample.sp
   if(keepSP)m.sp=s.sample.sp
   for(const item of s.bars){
    if(!keepSP||m.bars!==s.sample.bars)item.slices=null
    if(!keepSP)delete item.spSteps
   }
   s.sample=m
  }
  source=a;tapIndex=-1
  clipboards[0]=null;sliceScope=hw.open?'bar':'loop'
  if(!s.clips[0].slice(0,count()).some(Boolean))s.clips[0].fill(1,0,count())
 })
 post({audio:a});if(!hw.open||selected===0)select(0);timeline()
 if(hw.open){hardwareStatus();panel?.sync()}
}
function browseRecords(){
 if(run||cue)stop(false)
 ++loadTag
 openCrate(s.bpm,s.sample.id,(record,audio)=>{
  sampleReady({...initSample(),...record},audio)
  if(!hw.open)$('#soloLoop')?.focus({preventScroll:true})
 })
}
async function loadFactory(id){
 const tag=++loadTag
 try{
  const record=library.find(x=>x.id===id)
  if(!record)return
  const a=await preset(id)
  if(tag!==loadTag)return
  sampleReady({...initSample(),...record},a)
 }catch{show('Sample laden mislukt. Kies een bestand of vernieuw de pagina.',7000)}
}
function upload(v=false){importVoice=v===true;stop(false);$('#file').click()}
async function importData(file,name,v=false){
 stop(false)
 if(file.size>150*1024*1024){show('Kies een fragment kleiner dan 150 MB.');return}
 const tag=++loadTag
 let canceled=false
 modal('Audio laden','<p>Audio lokaal decoderen…</p>',()=>{canceled=true})
 try{
  const a=await loadAudio(await file.arrayBuffer())
  if(tag!==loadTag||canceled)return
  trim(a,name,s.bpm,v?voiceReady:sampleReady,null,v,isDust(s)&&v)
 }catch{
  if(!canceled){closeModal();show('Geen leesbare audio. Probeer een WAV-, MP3- of M4A-bestand.',6500)}
 }
}
$('#file').onchange=e=>{
 const file=e.target.files[0];if(!file)return
 e.target.value='';importData(file,file.name.replace(/\.[^.]+$/,'').slice(0,44),importVoice)
}
document.addEventListener('dragover',e=>{if(e.dataTransfer?.types.includes('Files'))e.preventDefault()})
document.addEventListener('drop',e=>{
 if(!e.dataTransfer?.files.length)return
 e.preventDefault()
 if(dialog.open||hw.open)return
 const f=e.dataTransfer.files[0]
 if(/\.touche$/i.test(f.name))return files.load(f)
 importData(f,f.name.replace(/\.[^.]+$/,'').slice(0,44),selected===4)
})
function showSample(){
 const m=s.sample
 const chunks=order().map((i)=>'<button class="piece" draggable="true" data-piece="'+i+'" title="Beluister slice '+(i+1)+'" aria-label="Beluister slice '+(i+1)+'"><b>'+(i+1)+'</b></button>').join('')
 const local=sliceScope==='bar'
 const curve=s.bars[bar].sampleFilter?.slice()||[100,100]
 const filterControls=local?'<div class="sampleFilter"><strong>Filter</strong>'+['Begin','Einde'].map((name,i)=>
  '<label>'+name+'<input type="range" min="0" max="100" step="1" class="fader" aria-label="Samplefilter '+name.toLowerCase()+'"><output>'+Math.round(curve[i])+'%</output></label>'
 ).join('')+'<button class="bare" id="flatFilter" title="Filter helemaal openen">Open</button></div>':''
 const detailed=local&&hasSteps(s,bar)
 const orderNow=detailed?s.bars[bar].spSteps.slice():local?barPattern(s,0,bar):m.order.slice()
 function applySlices(fn){
  pin()
  fn(orderNow)
  edit(()=>{
   if(detailed)putSteps(s,bar,orderNow)
   else if(local)writeBar(s,0,bar,orderNow)
   else m.order=orderNow
  })
  renderEditor();drawClips(s,source)
 }
 const pads=orderNow.map((v,i)=>{
  const name=detailed?spLabel(v):pad(v+1)
  return '<button class="pad" data-id="'+v+'" data-pad="'+i+'" aria-label="'+(detailed?'SP-1200 ':'Slice ')+name+' op positie '+(i+1)+'" title="Klik om te horen · sleep om te wisselen">'+name+'</button>'
 }).join('')
 const pitch=Array.from({length:25},(_,i)=>[i-12,(i>12?'+':'')+(i-12)+' st'])
 editor.innerHTML=heading('Disco Sampler'+(spActive(m)?'<small class="spTag">SP-1200</small>':''),'<button class="btn" id="upload">'+icon('upload')+' Import</button><button class="btn yt" id="youtube">'+icon('yt')+' YouTube</button><button class="icon" id="large" title="Sampler vergroten of verkleinen" aria-label="Sampler vergroten of verkleinen">'+icon(document.body.classList.contains('large')?'shrink':'expand')+'</button>')+`
 <div class="sampler">
  <div class="sampleTop">
   <div class="sampleInfo"><span class="sleeve"></span><div class="sampleText">${picker('sound',[],m.id,'Kies sample')}
    <div class="meta"><span>${textSafe(sampleMeta(m))}</span><button id="openCrate" aria-haspopup="dialog" title="Samples voorbeluisteren">${icon('disc')} Platenbak</button></div></div>
   </div>
   <div class="line sampleTools">
    ${picker('pitch',pitch,m.pitch,'Pitch in halve tonen')}
    <button class="btn" id="reverse" aria-pressed="${m.reverse}" title="Keer elke slice om">${icon('reverse')} Reverse</button>
    <button class="btn" id="trim" title="Sample knippen" aria-label="Sample knippen">${icon('scissors')}<span> Trim</span></button>
   </div>
  </div>
  <div class="playLine">
   <button id="soloLoop" class="btn" ${local?'hidden':''}></button>
   ${!local&&!s.clips[0].slice(0,count()).some(Boolean)?'<button class="btn" id="placeLoop">In track</button>':''}
   <button id="beat" class="bare" aria-pressed="${beat}"><span class="switch"></span>Met beat</button>
   <div class="modes compare"><button title="Versie A" id="verA" aria-pressed="${!m.verB}">A</button><button title="Versie B" id="verB" aria-pressed="${!!m.verB}">B</button></div>
   <button class="btn" id="shuffle">${icon('shuffle')} Variatie</button>
   <button class="bare" id="resetPads" title="Herstel volgorde">${icon('undo')} Reset</button>
  </div>
  <div class="waveBox"><canvas id="wave"></canvas><div class="pieces">${chunks}</div><div class="needle"></div></div>
  <div class="sliceHead"><div class="modes" id="sliceScope"><button aria-pressed="${!local}" id="wholeLoop">Loop</button><button aria-pressed="${local}" id="localSlices">Maat ${pad(bar+1)}</button></div><div class="line">
   ${picker('recipe',[['-','Patroon…'],['original','Origineel'],['cut','Disco cut'],['roll','Stutter'],['back','Achterstevoren']],'-','Snel patroon kiezen')}
   <button id="punch" class="btn" aria-pressed="${tapIndex>=0}">${icon('record')}${tapIndex>=0?'Stop invoer':'Inspelen'}</button>
  </div></div>
  <div class="pads ${detailed?'spSequence':''}">${pads}</div>
  ${filterControls}
  <div class="tip">${tapIndex>=0?'Vul vak '+(tapIndex+1)+' van '+orderNow.length+' via de golfvorm of de toetsen 1–8.':'Klik op de golfvorm of druk op 1–8 om te luisteren. Sleep een fragment naar een vak of kies Inspelen.'}</div>
 </div>`
 fillSamples($('#sound'),m,$('.sleeve',editor),openSleeve)
 paintWave($('#wave'),source,0,1,false,true)
 if(local){
  const outputs=all('.sampleFilter output',editor)
  all('.sampleFilter input',editor).forEach((el,i)=>{
   fader(el,curve[i],v=>{
    curve[i]=v
    s.bars[bar].sampleFilter=curve.slice()
    outputs[i].value=v+'%'
    if(!s.auto){s.auto=true;toggle($('#auto'),true);drawClips(s,source);show('Auto FX aan voor de samplefilter',1500)}
    else refreshCell(0,bar)
   },'sampleFilter-'+bar+'-'+i)
  })
  $('#flatFilter').onclick=()=>{pin();edit(()=>delete s.bars[bar].sampleFilter);redrawBar()}
 }
 $('#upload').onclick=upload
 $('#youtube').onclick=()=>{stop(false);youtube({importData,upload})}
 $('#sound').onchange=e=>loadFactory(e.target.value)
 $('#openCrate').onclick=browseRecords
 $('#pitch').onchange=e=>{edit(()=>s.sample.pitch=+e.target.value);drawClips(s,source)}
 $('#reverse').onclick=e=>{edit(()=>s.sample.reverse=!s.sample.reverse);toggle(e.currentTarget,s.sample.reverse);drawClips(s,source)}
 $('#trim').onclick=()=>{if(source){stop(false);trim(source,m.name,s.bpm,(newSample,a)=>sampleReady(newSample,a,true),m)}}
 $('#large').onclick=enlarge
 $('#wholeLoop').onclick=()=>scope('loop')
 $('#localSlices').onclick=()=>scope('bar')
 function scope(v){pin();tapIndex=-1;sliceScope=v;if(cue)seek(cueStart());renderEditor()}
 $('#soloLoop').onclick=()=>cue?endCue():launch(true)
 if($('#placeLoop'))$('#placeLoop').onclick=()=>{edit(()=>s.clips[0].fill(1,0,count()));renderEditor();timeline()}
 $('#beat').onclick=e=>{beat=!beat;toggle(e.currentTarget,beat);if(cue)post({preview:monitor()});else if(beat)launch(true)}
 $('#punch').onclick=()=>{pin();tapIndex=tapIndex<0?0:-1;renderEditor()}
 $('#resetPads').onclick=()=>{
  pin();tapIndex=-1
  edit(()=>{if(detailed)delete s.bars[bar].spSteps;else if(local)s.bars[bar].slices=null;else{m.order=order();m.reverse=false;m.pitch=0}})
  renderEditor();drawClips(s,source)
 }
 function compare(B){
  if(!!m.verB===B)return
  pin();tapIndex=-1
  edit(()=>{
   const keep={order:m.order.slice(),pitch:m.pitch,reverse:m.reverse,local:s.bars.map(b=>b.slices?.slice()||null),
    sp:structuredClone(m.sp),steps:s.bars.map(b=>b.spSteps?.slice()||null)}
   const alt=m.other||{order:order(),pitch:0,reverse:false,local:keep.local}
   m.order=alt.order;m.pitch=alt.pitch;m.reverse=alt.reverse;m.other=keep;m.verB=B
   m.sp=alt.sp
   s.bars.forEach((b,i)=>{if(alt.steps?.[i])b.spSteps=alt.steps[i].slice();else delete b.spSteps})
   s.bars.forEach((b,n)=>b.slices=alt.local[n]?.slice()||null)
  })
  renderEditor();drawClips(s,source)
 }
 $('#verA').onclick=()=>compare(false)
 $('#verB').onclick=()=>compare(true)
 $('#shuffle').onclick=()=>{
  tapIndex=-1
  applySlices(list=>{
   const before=list.join('')
   for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
   if(before===list.join(''))list[0]=(list[0]+1+Math.floor(Math.random()*7))%8
  })
  if(!cue)launch(true)
 }
 $('#recipe').onchange=e=>{
  const seq={original:order(),cut:[0,1,0,3,4,5,2,7],roll:[0,0,2,2,4,5,5,5],back:order().reverse()}[e.target.value]
  if(!seq)return
  tapIndex=-1
  applySlices(list=>list.forEach((_,n)=>{
   const step=detailed?n/(2*m.bars):n
   list[n]=Number.isInteger(step)?seq[(step+(local?bar*8/m.bars+(m.offset||0):0))%8]:-1
  }))
  if(!cue)launch(true)
 }
 all('.piece').forEach((el,i)=>{
  el.onclick=()=>playPiece(i)
  el.ondragstart=e=>{e.dataTransfer.setData('text/slice',String(i));e.dataTransfer.effectAllowed='copy'}
 })
 all('.pad',editor).forEach((el,i)=>{
  el.classList.toggle('recordHere',tapIndex===i)
  el.ondragover=e=>{if(e.dataTransfer.types.includes('text/slice')){e.preventDefault();el.classList.add('over')}}
  el.ondragleave=()=>el.classList.remove('over')
  el.ondrop=e=>{
   const n=e.dataTransfer.getData('text/slice')
   if(!/^[0-7]$/.test(n))return
   e.preventDefault();tapIndex=-1;applySlices(list=>list[i]=+n);audition(+n)
  }
  el.onpointerdown=e=>{
   el.setPointerCapture(e.pointerId)
   el.onpointermove=ev=>{
    const over=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.pad')
    all('.pad',editor).forEach(p=>p.classList.toggle('over',p===over))
   }
  }
  el.onpointerup=e=>{
   el.onpointermove=null;all('.pad',editor).forEach(p=>p.classList.remove('over'))
   const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.pad')
   if(!target)return
   const j=+target.dataset.pad
   if(j===i){if(tapIndex>=0){tapIndex=i;renderEditor()}else audition(orderNow[i]);return}
   swap(i,j)
  }
  el.onclick=e=>{if(e.detail===0)audition(orderNow[i])}
  el.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const j=(i+orderNow.length+(e.key==='ArrowRight'?1:-1))%orderNow.length;swap(i,j);all('.pad',editor)[j].focus()}}
 })
 function swap(i,j){
  applySlices(list=>{[list[i],list[j]]=[list[j],list[i]]})
 }
}
function playPiece(i){
 if(tapIndex>=0){
  const detailed=!full()&&hasSteps(s,bar)
  const list=full()?s.sample.order.slice():detailed?s.bars[bar].spSteps.slice():barPattern(s,0,bar)
  list[tapIndex]=i
  edit(()=>{if(full())s.sample.order=list;else if(detailed)putSteps(s,bar,list);else writeBar(s,0,bar,list)})
  if(++tapIndex>=list.length)tapIndex=-1
  renderEditor();drawClips(s,source)
 }
 audition(i)
}
function enlarge(){
 document.body.classList.toggle('large')
 renderEditor()
 requestAnimationFrame(()=>{paintWave($('#wave'),source,0,1,false,true);drawClips(s,source)})
}
function transportButtons(){
 const filter=$('#listenFilter')
 if(filter){filter.innerHTML=icon(cue?'stop':'headphones')+(cue?'Stop lus':'Luister lus');toggle(filter,cue)}
 const loop=$('#soloLoop')
 if(loop){loop.innerHTML=icon(cue?'stop':'play')+(motionLoop()?'Stop lus':cue?'Stop solo':full()?'Speel loop':'Speel maat');toggle(loop,cue)}
 const vocal=$('#vocalCue')
 if(vocal){vocal.innerHTML=icon(cue&&phrase?'stop':'play')+(cue&&phrase?'Stop zang':'Speel zang');toggle(vocal,!!cue&&phrase)}
}
function audition(i){
 if(!source||i<0)return
 const m=s.sample
 all('.audition').forEach(b=>b.classList.remove('audition'))
 const slice=spActive(m)?m.sp.pads[i].slice:i
 const els=[$('.piece[data-piece="'+slice+'"]'),...all('.pad',editor).filter(el=>+el.dataset.id===i)].filter(Boolean)
 els.forEach(b=>b.classList.add('audition'))
 if(spActive(m))return hear(strike(s,source,i),0,1,false,1,()=>els.forEach(b=>b.classList.remove('audition')))
 const speed=source[0].length/44100*s.bpm/(m.bars*240)*2**(m.pitch/12)
 hear(source,i/8,(i+1)/8,m.reverse,speed,()=>els.forEach(b=>b.classList.remove('audition')))
}
function gridRow(label,items){
 return '<div class="gridRow"><div class="rail">'+label+'</div>'+items.join('')+'</div>'
}
function numRow(){
 return gridRow('',Array.from({length:16},(_,i)=>'<small class="stepNumber">'+(i+1)+'</small>'))
}
function rowKeys(arr,name,type=''){
 return arr.map((v,k)=>'<button data-k="'+k+'" title="'+name+' · '+(k+1)+'" class="step '+type+'" aria-label="'+name+' stap '+(k+1)+'" data-v="'+v+'" aria-pressed="'+!!v+'"></button>')
}
function machineTitle(label){
 return heading(label,'<button class="btn" id="resetInst" title="Herstel deze maat">'+icon('undo')+' Reset</button><button class="btn" id="clearInst" title="Wis alleen deze maat">'+icon('trash')+' Wis</button>')
}
function acidMovement(){
 const controls=['Begin','Einde'].map(label=>
  '<label>'+label+'<input type="range" min="-50" max="50" class="fader" aria-label="Cutoff '+label.toLowerCase()+' maat '+(bar+1)+'"><output></output></label>'
 ).join('')
 return '<div class="sampleFilter acidMotion"><strong title="Verschil met de Cutoff-knop, in punten">'+(s.auto?'Cutoff · maat '+(bar+1):'Auto FX uit')+'</strong>'+controls+
  '<button class="bare" id="flatAcid" title="Volg in deze maat alleen de Cutoff-knop">Vlak</button></div>'
}
function bindAcidMovement(m){
 const row=$('.acidMotion',editor)
 all('input',row).forEach((el,i)=>{
  const paint=value=>{
   const label=(value>0?'+':'')+value
   el.value=value
   el.title=label+' t.o.v. Cutoff'
   el.setAttribute('aria-valuetext',el.title)
   el.style.setProperty('--pct',(value+50)+'%')
   $('output',el.parentElement).value=label
  }
  paint(m.motion?.[i]??0)
  el.oninput=()=>{
   pin()
   const value=+el.value
   edit(()=>{
    m.motion??=[0,0]
    m.motion[i]=value
    s.bars[bar].acid.motion=m.motion.slice()
    if(!s.auto){
     s.auto=true;toggle($('#auto'),true)
     $('strong',row).textContent='Cutoff · maat '+(bar+1)
     drawClips(s,source);show('Auto FX aan voor de TB-303',1500)
    }
   },'acidMotion-'+bar+'-'+i)
   paint(value)
  }
 })
 $('#flatAcid').onclick=()=>{
  pin();edit(()=>delete s.bars[bar].acid.motion);redrawBar()
 }
}
let acidStep=0
function showMachine(){
 const drums=selected===1,juno=selected===2,group=['','drums','juno','acid'][selected]
 const m=barPattern(s,selected,bar)
 const body=machineTitle(names[selected])
 let content=''
 if(drums){
  content='<div class="punchRow"><button class="btn" id="previewKick" aria-label="Beluister kick" title="Beluister kick">'+icon('play')+'Kick</button>'+
   '<label for="kickPunch">Kick Punch</label><input type="range" min="0" max="100" class="fader" id="kickPunch"><output id="punchValue">'+s.tr.punch+'%</output><small>Alle maten</small></div>'+
   '<div class="pattern drums">'+numRow()+m.slice(0,11).map((row,i)=>gridRow('<button class="listen" data-voice="'+i+'">'+voices[i]+'</button>',rowKeys(row,voices[i],'velocity'))).join('')+'</div><div class="meta">Klik voor een beat of een accent. Klik nogmaals voor stilte.</div>'
 }else if(juno){
  const opts=Object.keys(chords).map(n=>[n,n])
  content='<div class="acidLine"><strong>Akkoord</strong>'+picker('chord',opts,m.chord,'Akkoord maat '+(bar+1))+'<span>'+chords[m.chord].map(note).join(' · ')+'</span></div>'+
  '<div class="pattern">'+numRow()+gridRow('Chord',rowKeys(m.pattern,'Chord','velocity'))+'</div>'+
  (m.notes&&Object.keys(m.notes).length?'<div class="meta">Eigen noten per stap in Geavanceerd. Het akkoord geldt voor de overige stappen.</div>':'')+
  '<div class="instRack" title="Klank voor alle maten">'+rack(group,{cutoff:'Cutoff',release:'Release',chorus:'Chorus',sub:'Sub osc'})+'</div>'
 }else{
  const pitchOpts=[['rest','Rust'],...Array.from({length:73},(_,n)=>[n+12-m.root,note(n+12)])]
  const rootOpts=Array.from({length:24},(_,n)=>[24+n,note(24+n)])
  const opts=m.pitch.map((n,k)=>'<button data-k="'+k+'" class="step pitch '+(k===acidStep?'focusStep':'')+'" data-v="'+(n==null?0:1)+'" aria-label="Toon stap '+(k+1)+'">'+(n===null?'–':note(m.root+n))+'</button>')
  content='<div class="acidLine"><strong>Stap '+pad(acidStep+1)+'</strong>'+picker('notePitch',pitchOpts,m.pitch[acidStep]??'rest','Toonhoogte')+'<strong class="rootLabel">Grondtoon</strong>'+picker('acidRoot',rootOpts,m.root,'Grondtoon maat '+(bar+1))+'</div>'+
   '<div class="pattern acid">'+gridRow('Note',opts)+gridRow('Accent',rowKeys(m.accent,'Accent','accent'))+gridRow('Slide',rowKeys(m.slide,'Slide','slide'))+'</div>'+
   (s.acidStart!=null||m.motion?acidMovement():'')+
   '<div class="instRack" title="Klank voor alle maten">'+rack(group,{cutoff:'Cutoff',res:'Resonance',env:'Env mod',decay:'Decay'})+'</div>'
 }
 const scroll=$('.pattern',editor)?.scrollLeft||0
 editor.innerHTML=body+'<div class="machine '+group+'">'+content+'</div>'
 $('.pattern',editor).scrollLeft=scroll
 function savePattern(rebuild=false){
  pin()
  edit(()=>writeBar(s,selected,bar,m))
  refreshCell(selected,bar)
  if(rebuild)renderEditor()
 }
 $('#resetInst').onclick=()=>{
  pin()
  edit(()=>{
   if(drums){
    s.bars[bar].drums=structuredClone(defaultState.bars[bar].drums)
    s.bars[bar].drumEdit=false
   }else writeBar(s,selected,bar,barPattern(defaultState,selected,bar))
  })
  redrawBar()
 }
 $('#clearInst').onclick=()=>{
  if(drums)m.forEach(r=>r.fill(0))
  else if(juno){m.pattern.fill(0);delete m.notes}
  else{m.pitch.fill(null);m.accent.fill(0);m.slide.fill(0)}
  savePattern(true)
 }
 if(!drums)bindDials(editor,group)
 if(drums){
  $('#previewKick').onclick=()=>hitDrum(0)
  fader($('#kickPunch'),s.tr.punch,v=>{s.tr.punch=v;$('#punchValue').textContent=v+'%'},'kickPunch')
  all('.listen').forEach(el=>el.onclick=()=>hitDrum(+el.dataset.voice))
 }
 if(juno)$('#chord').onchange=e=>{m.chord=e.target.value;savePattern(true)}
 if(group==='acid'){
  if($('.acidMotion',editor))bindAcidMovement(m)
  $('#notePitch').onchange=e=>{
   m.pitch[acidStep]=e.target.value==='rest'?null:+e.target.value
   savePattern(true)
  }
  $('#acidRoot').onchange=e=>{m.root=+e.target.value;savePattern(true)}
 }
 all('.step',editor).forEach(el=>{
  const k=+el.dataset.k
  if(juno&&m.notes?.[k])el.title='Stap '+(k+1)+' · '+notesAt(m,k).map(note).join(' ')
  el.onclick=()=>{
   if(el.classList.contains('pitch')){
    pin()
    const change=k===acidStep||m.pitch[k]===null
    acidStep=k
    if(change){m.pitch[k]=m.pitch[k]===null?0:null;savePattern(true)}
    else renderEditor()
    return
   }
   const arr=drums?m[+$('.listen',el.parentElement).dataset.voice]:juno?m.pattern:el.classList.contains('accent')?m.accent:m.slide
   arr[k]=(arr[k]+1)%(drums||juno?3:2)
   if(juno&&!arr[k]&&m.notes?.[k]){
    delete m.notes[k];savePattern(true);return
   }
   savePattern()
   toggle(el,arr[k]);el.dataset.v=arr[k]
  }
 })
}
function renderEditor(){
 previousStep=-1
 editor.style.setProperty('--a',colors[selected])
 if(selected===0)showSample()
 else if(selected===4)showVoice()
 else if(selected===5)showFilter({
  editor,s,bar,edit,resize:()=>choose(5,bar),toggle:toggleFilter,pin,fader,
  listen(){pin();if(cue)endCue();else launch(true)},
  play(){jump(bar,5);if(!run)launch(false)}
 })
 else showMachine()
 if($('#advanced'))$('#advanced').onclick=openHardware
 transportButtons()
}
function saveAs(){
 modal('Project opslaan','<label for="saveName">Projectnaam</label><input id="saveName" class="field" maxlength="48" value="'+textSafe(s.name)+'"><p>Je track, sample en zang blijven in deze browser op dit apparaat. Met dezelfde naam vervang je een eerder opgeslagen versie.</p><div class="row"><button id="saveNow" class="btn main">'+icon('save')+' Opslaan</button></div>')
 const field=$('#saveName')
 field.select()
 $('#saveNow').onclick=async()=>{
  const name=field.value.trim()
  if(!name||!source||!voice){field.focus();return}
  try{
   await storage('put',{name,state:{...s,name},audio:s.sample.id==='custom'?source:null,voice:s.vocal.id==='custom'?voice:null})
   s.name=name;hud();closeModal();show('Project lokaal opgeslagen')
  }catch{show('Opslaan lukt hier niet. Controleer je browseropslag.',5000)}
 }
 field.onkeydown=e=>{if(e.key==='Enter')$('#saveNow').click()}
}
$('#save').onclick=saveAs
async function openProject(item,active=()=>true){
  const tag=++loadTag
  try{
   const next=upgradeDust(expandProject(item.state))
   const [nextSource,nextVoice]=await Promise.all([item.audio||preset(next.sample.id),item.voice||preset(next.vocal.id).then(a=>a[0])])
   if(tag!==loadTag||!active())return
   stop()
   edit(()=>{s=next;source=nextSource;voice=nextVoice;voiceWave(voice);tapIndex=-1})
   motion.reset()
   bar=0;picked=false;follow=false;clipboards=[];sliceScope='loop';tool(false)
   post({audio:source,voice,region:-1});region=-1;seek(0);selected=isDust(s)?1:0;refresh();reveal(0)
   if(dialog.open)closeModal()
   return true
  }catch{show('Dit project kon niet worden geopend.')}
 }
$('#project').onclick=async()=>{
 modal('Projecten',`<div class="projectFiles">
 <h3>Projectbestand <small>.touche</small></h3>
 <p class="small">Bewaar je arrangement, instrumenten en effecten zonder audio. Je kan een .touche-bestand ook naar de studio slepen.</p>
 <div class="row"><button id="importProject" class="btn">${icon('upload')} Importeren</button>
 <button id="exportProject" class="btn">${icon('download')} Exporteren</button></div></div>
 <div class="projectList"><button id="hotProject">${icon('disc')} Hot For You <small>Disco Edit · 3:33</small></button><button id="dustProject">${icon('disc')} ${textSafe(dustTitle)} <small>3:44</small></button><button id="pronto">${icon('disc')} Pronto, Amore <small>SP-1200</small></button><button id="lady">${icon('disc')} Lady (Hear Me Tonight) <small>Remake</small></button><button id="sinclar">${icon('disc')} Bob Sinclar – I Feel For You <small>Remake</small></button><button id="blank">${icon('plusBox')} Nieuwe track</button><button id="saveCopy">${icon('save')} Opslaan als…</button></div><h3>In deze browser</h3><div id="savedList" class="projectList"><p>Projecten laden…</p></div><p class="small">Je kunt de laatste wissel terugdraaien met Ongedaan maken.</p>`)
 $('#importProject').onclick=files.choose
 $('#exportProject').onclick=files.save
 $('#hotProject').onclick=()=>openProject({state:hotForYou()})
 $('#dustProject').onclick=()=>openProject({state:zottegem()})
 $('#blank').onclick=()=>openProject({state:initial(true)})
 $('#pronto').onclick=()=>openProject({state:pronto()})
 $('#lady').onclick=()=>openProject({state:lady()})
 $('#sinclar').onclick=()=>openProject({state:sinclar()})
 $('#saveCopy').onclick=saveAs
 const box=$('#savedList')
 try{
  const keys=await storage('getAllKeys')
  box.innerHTML=keys.length?'':'<p>Nog geen opgeslagen projecten.</p>'
  for(const name of keys){
   const b=document.createElement('button')
   b.innerHTML=icon('folder')+textSafe(name)
   b.onclick=async()=>{try{await openProject(await storage('get',name))}catch{show('Project niet gevonden.')}}
   box.append(b)
  }
 }catch{box.innerHTML='<p>Lokale opslag is hier geblokkeerd.</p>'}
}
$('#export').onclick=()=>{
 if(!source)return show('Geen sample geladen.')
 let worker
 const parts=sectionsFor(s).map(p=>p.name)
 modal('Exporteer WAV',`<p>Stereo · 44,1 kHz · 16-bit. De mix bevat alle hoorbare sporen en actieve effecten.</p>
 ${picker('exportPart',[[-1,'Volledige track'],...parts.map((p,i)=>[i,p])],-1,'Kies het fragment')}
 <div id="bounceStatus"></div><div class="row"><button class="btn main" id="bounce">${icon('download')} Maak WAV</button></div>
 <div class="projectFiles"><h3>Bewerkbaar project</h3><button class="btn" id="arrangementExport">${icon('download')} Arrangement als .touche</button></div>`,()=>worker?.terminate())
 $('#arrangementExport').onclick=files.save
 const status=$('#bounceStatus'),btn=$('#bounce'),sel=$('#exportPart')
 let url
 sel.onchange=()=>{status.innerHTML='';btn.disabled=false}
 btn.onclick=()=>{
  btn.disabled=true;sel.disabled=true
  const part=+sel.value
  const filename=(s.name.replace(/[^\p{L}\p{N}\s._-]/gu,'').trim()||'Touche')+(part<0?'':' - '+parts[part])+'.wav'
  const failed=()=>{worker?.terminate();status.innerHTML='Export mislukt. Probeer het nog eens.';sel.disabled=btn.disabled=false}
  try{
   worker=new Worker(new URL('./bounce.js',import.meta.url),{type:'module'})
   status.innerHTML='<progress value="0" max="100"></progress>'
   worker.onerror=failed
   worker.onmessage=e=>{
    if(e.data.file){
     worker.terminate();sel.disabled=false
     url=URL.createObjectURL(new Blob([e.data.file],{type:'audio/wav'}))
     const a=document.createElement('a');a.href=url;a.download=filename;a.textContent=filename
     status.replaceChildren(a);a.click()
     const ref=url;setTimeout(()=>URL.revokeObjectURL(ref),300000)
    }else $('progress',status).value=e.data.progress
   }
   worker.postMessage({state:s,audio:source,voice,region:part})
  }catch{failed()}
 }
}
$('#help').onclick=()=>modal('Touché · French Touch Studio',`
 <p><b>Hot For You · Disco Edit</b> · Op de SP-1200 loopt de groove van twee maten uit <i>Get It Right</i> van Aretha Franklin bijna de hele track door. B1 en A6 voegen blazers en piano toe. Onder de zang van Karen Young hoor je dezelfde loop zachter via B5 en B6. Beluister de opbouw vanaf maat 25 of 73 via <b>Ga naar…</b>. De drops beginnen op maat 33 en 81. Met <b>Vanaf drop</b> spring je naar de eerste drop.</p>
 <p><b>${textSafe(dustTitle)}</b> · De TR-909 speelt de drums, de Juno-106 de akkoorden en de TB-303 de bas. Kies een maat en klik op Solo maat of Geavanceerd. De volledige refreinen van Miele starten op maat 17, 53, 81 en 97. Via Korte zang op het Vocal-spoor spring je naar ‘Oh oh oh’ of de zin tot ‘geboren’. Met Vanaf acid spring je naar de TB-303-solo op maat 65. Filter FX regelt Disco Shy van Gianni Riso.</p>
 <p><b>Spatie</b> speelt of pauzeert. <b>Esc</b> stopt. Klik op een maatnummer om te springen. Klik op een sectienaam om dat deel te herhalen. Klik opnieuw voor de hele track.</p>
 <p><b>Arrangement</b> · Elk blok is één maat. Kies een blok of gebruik de pijltjestoetsen. Met Volg loopt de editor mee tijdens het afspelen. Kies Aan/uit om blokken aan of uit te tekenen. Je kunt ook Shift ingedrukt houden en klikken.</p>
 <p><b>Solo maat</b> · Druk op L om één maat van het gekozen instrument te herhalen, ook als het spoor gedempt is of de maat uitstaat. Wissel van maat of spoor tijdens het luisteren. Stop solo brengt je terug naar de mix. M dempt het spoor in de mix. S zet het hele spoor solo.</p>
 <p><b>Projectbestand</b> · Open het projectmenu via de titel. Exporteer als .touche om de volledige sessie te bewaren. Importeer het bestand via hetzelfde menu of sleep het de studio in. Ingebouwde samples worden opnieuw geladen. Eigen fragmenten kan je bij de export apart bewaren voor gebruik in een andere browser.</p>
 <p><b>Maten kopiëren</b> · Sleep over de blokken van één spoor of over de maatnummers voor alle sporen. Met Kopiëren kan je ook zelf een beginmaat en aantal invullen. Dupliceer zet één kopie direct erachter. Kies anders Kopieer, klik op de doelmaat en kies Plak. Aantal keer herhaalt het hele blok. Ook lege blokken vervangen wat er al staat. Ctrl of ⌘ Z draait alles in één keer terug.</p>
 <p><b>In track</b> · Zet de gekozen maat aan of uit in de mix. Gebruik de kopieer- en plakknoppen om een patroon op hetzelfde spoor te herhalen. Plakken zet de maat aan. De klankknoppen gelden voor het hele spoor.</p>
 <p><b>Disco Sampler</b> · Kies Loop voor de algemene volgorde of Maat voor een eigen volgorde in één maat. Klik op Inspelen en tik 1–8 voor een nieuw patroon. Met A en B vergelijk je twee versies. Met beat laat tijdens het voorbeluisteren een vaste 909-beat horen. Reset in de maatweergave herstelt de volgorde van de loop. De toetsen 1–8 spelen de bronfragmenten af. Trim, pitch en reverse gelden voor de hele sample.</p>
 <p><b>TR-909 en Juno-106</b> · Klik door de standen uit, aan en accent. Kies een akkoord per maat. Auto FX voegt filtersweeps en drumfills toe. Handmatig bewerkte drummaten behouden hun eigen ritme. Met Reset herstel je de standaardmaat.</p>
 <p><b>TB-303</b> · Kies een stap en stel de noot in. Een tweede klik maakt er een rust van. Stel per maat de grondtoon in. Accent en Slide bepalen de aanslag en de overgang.</p>
 <p><b>SP-1200</b> · Open Geavanceerd in de Disco Sampler. Speel met 1–8 of kies bank A–D. Klik op een stap om de geselecteerde pad neer te zetten of kies Record om in te spelen. Bypass schakelt terug naar de oorspronkelijke loop. De SP-1200 is een digitale interpretatie van de E-mu sampler.</p>
 <p><b>Geavanceerd</b> · Open de SP-1200, TR-909, TB-303, Juno-106, Vocalist of 4-Pole vanuit het spoor. Start herhaalt de gekozen maat solo. Speel mix start het arrangement vanaf die maat. Klik onder Pattern op het display van de 303 voor Da Funk of een ander patroon. Klankwijzigingen gelden voor alle maten.</p>
 <p><b>Juno-106</b> · Speel op de toetsen of gebruik A W S E D F T G Y H U J K. Met Z en X verschuif je een octaaf. Kies een klank (A of B en 1–8) of verplaats een schuif om de zesstemmige synth voor het hele spoor te gebruiken. Met Write en een nummer bewaar je een klank in de U-bank van dit project. Sla daarna je project op.</p>
 <p><b>Inspelen op de Juno</b> · Kies een stap en speel één of meerdere toetsen tegelijk. Laat los om de noten vast te leggen en naar de volgende stap te gaan. Rust maakt een stap leeg. De andere slagen gebruiken het akkoord van de maat.</p>
 <p><b>Vocal</b> · Neem op of importeer je zang. Klik op een fragment om het aan de gekozen maat toe te wijzen. Vocoder volgt de acht noten per maat of de Juno-akkoorden. Met Mix meng je de originele stem en de vocoder.</p>
 <p><b>DigiTech Vocalist VHM5</b> · Open Vocal → Geavanceerd. Luister met Speel zang naar de hele zin. Kies Paris Choir voor vier stemmen op de Juno-akkoorden. De vier toetsen onder het scherm wisselen van variatie. Met Bypass hoor je de originele zang. De klank geldt voor het hele spoor, de toetsen en melodie bewerk je per maat.</p>
 <p><b>Kick Punch</b> · Geef de basdrum meer gewicht met de schuif op de TR-909. In Geavanceerd vind je dezelfde instelling bij BD Punch. Ze geldt voor de hele track.</p>
 <p><b>Filter FX</b> · Klik in het gele spoor onder Vocal. Kies de lengte en teken een curve of klik op een preset. Boven het midden verdwijnt het laag (HP), eronder het hoog (LP). De middenlijn laat het geluid door. Houd Alt ingedrukt om naar het midden terug te keren. Kies met de pijltjes links en rechts de tel en pas die met omhoog en omlaag aan.</p>
 <p><b>MiniWorks 4-Pole</b> · Open Filter FX → Geavanceerd. 4-Pole schakelt de resonante laagdoorlaat na je getekende curve in. Kies een programma, klik een rij aan en sleep de vier knoppen. Shift toont de oranje functies. De triggers onder het apparaat gelden per maat. De klank geldt voor het hele spoor.</p>
 <p><b>Luister lus</b> · Herhaal je selectie in de mix. Met Vanaf hier hoor je ook wat erna komt. De aan-uitknop van Filter FX werkt onafhankelijk van Auto FX en Master FX. Het doel en de resonantie gelden voor het hele filterspoor.</p>
 <p><b>TB-303 · Cutoff per maat</b> · Begin en Einde geven aan hoeveel punten de filter afwijkt van de Cutoff-knop. Met Vlak volg je de knop. Schakel Auto FX uit om de filterbewegingen tijdelijk over te slaan.</p>
 <p><b>Filter per maat</b> · Kies een maat in de Disco Sampler. Stel met Begin en Einde in hoe ver de filter opengaat. Alleen de sample verandert. De volledige loop hoor je zonder deze filter. Zet Auto FX aan om de bewegingen te horen in de mix.</p>
 <p><b>Effecten</b> · Sleep een knop omhoog. Houd Shift ingedrukt voor precisie. Dubbelklik om te herstellen. Filter, resonantie en sidechain werken op de melodische sporen. Drive werkt op de mix.</p>
 <p><b>Mixer</b> · Open bovenaan de 1604-VLZ. Zet Low Cut op de discosample aan om ruimte voor de kick en de bas te maken. Draai aan een knop en kies Curve bewerken om de beweging te tekenen. De twee sends gebruiken de delay en reverb van Master FX.</p>
 <p><b>3630</b> · Open Master FX → Geavanceerd. Kies een preset en vergelijk met Power. Met Hele mix reageert de compressor op het totaal. TR-909 kick gebruikt de basdrum om de rest terug te duwen. Drums blijven dan droog.</p>
 <p><b>Automatisering</b> · Kies een parameter en een bereik en teken in de grafiek. Je kan ook Opnemen aanzetten en bij het afspelen aan de knoppen draaien. Stop opname bewaart de curve. Lezen schakelt alle curves tijdelijk uit. Wis curve werkt alleen op het gekozen bereik.</p>
 <p><b>Opslaan</b> · Gebruik het diskette-icoon om lokaal op te slaan. Je vindt de projecten onder de tracknaam. Via de tracknaam kan je ook een bewerkbaar .touche-bestand exporteren of importeren.</p>
 <p class="small"><b>Pronto, Amore</b> · De acht gitaarslices komen uit <a href="https://pinodangio.bandcamp.com/track/perdoni-tenente" target="_blank" rel="noopener noreferrer">Perdoni tenente van Pino D’Angiò</a> (vanaf 3:24). De zang is geïsoleerd uit de <a href="https://music.apple.com/gb/song/loves-gonna-get-you/285603403" target="_blank" rel="noopener noreferrer">albumversie van Love’s Gonna Get You van Jocelyn Brown</a>. Je hoort de eerste zin in maat 9. De fragmenten 2 en 3 vormen samen de uithaal.</p>
 <p class="small"><b>Bob Sinclar – I Feel For You</b> · Eigen opbouw met korte zangfragmenten en een discoriff van twee tellen uit de <a href="https://music.apple.com/us/song/1846393119" target="_blank" rel="noopener noreferrer">Original Edit</a> en de albumversie. De riff is aangevuld met gitaar, toetsen, blazers en percussie. De coupletten zijn instrumentaal.</p>
 <p class="small">De instrumenten zijn digitale interpretaties van de Roland TR-909, Juno-106 en TB-303. Lady gebruikt drie gitaarfragmenten uit <a href="https://www.youtube.com/watch?v=f5-9N0DEfmM" target="_blank" rel="noopener noreferrer">Soup for One van Chic</a> en de volledige titelzin uit Lady van Modjo. De audio is geknipt uit de <a href="https://backtooriginal.wordpress.com/2010/12/16/modjo-chic/" target="_blank" rel="noopener noreferrer">bronopnamen op Back to Original</a>. De vocoder staat voor deze opname standaard uit.</p>`)
document.addEventListener('keydown',e=>{
 if(dialog.open||$('#compressor').open||$('#mixdesk').open||e.defaultPrevented)return
 if(hw.open)return hardwareKey(e)
 if(e.target.matches('input,select,textarea'))return
 if(arrangement.shortcut(e)){e.preventDefault();return}
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)play()}
 if(e.code==='Escape'){if(document.body.classList.contains('large'))enlarge();else stop()}
 if(!e.ctrlKey&&!e.metaKey&&!e.altKey){
  if(e.code==='KeyL'&&!e.repeat)($('#soloBar')||$('#soloLoop')||$('#listenFilter'))?.click()
  if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&!e.target.closest('.knob,.pad')){
   e.preventDefault();changeBar(bar+(e.key==='ArrowLeft'?-1:1))
  }
 }
 if(e.ctrlKey||e.metaKey){
  if(!window.getSelection().toString()&&e.code==='KeyC'){e.preventDefault();$('#copyBar')?.click()}
  if(e.code==='KeyV'&&$('#pasteBar')&&!$('#pasteBar').disabled){e.preventDefault();$('#pasteBar')?.click()}
  if(e.code==='KeyZ'){e.preventDefault();$(e.shiftKey?'#redo':'#undo').click()}
  if(e.code==='KeyS'){e.preventDefault();saveAs()}
 }else if(selected===0&&/^[1-8]$/.test(e.key)&&!e.repeat)playPiece(+e.key-1)
})
let prevCell=-1,previousStep=-1
const beatLeds=$('#beats')
function frame(){
 if(!run&&previousStep===-2){requestAnimationFrame(frame);return}
 const out=clockPos()
 const step=Math.floor(out),cell=clampBar(Math.floor(step/16))
 const beat=run?String(1+Math.floor(step/4)%4):''
 if(beatLeds.dataset.beat!==beat)beatLeds.dataset.beat=beat
 motion.frame(out,run);compressorPanel.frame(out,run);mixerPanel.frame(out,run)
 if(hw.open)panel?.tick(run&&bar===cell?step%16:-1,false,run&&bar===cell?out%16:-1)
 if(selected===5)filterFrame(out,bar,range(s,bar),run)
 if(selected===4)all('.vpart').forEach((el,i)=>el.classList.toggle('now',run&&(cue||s.clips[4][cell])&&i===(cue&&phrase&&s.vocal.id!=='hotforyou'&&!s.bars[bar].vocal.cut?cell-cueBar()+voiceOffset():s.bars[cell].vocal.part)))
 $('#playhead').style.left=out/songSteps(s)*100+'%'
 $('#clock').textContent=pretty(out*15/s.bpm)
 $('.meterTime').textContent=pad(cell+1)+'.'+(1+Math.floor(step/4)%4)
 if(prevCell!==cell){
  all('#ruler button').forEach((el,i)=>el.classList.toggle('hot',i===cell))
  if(run&&follow&&!cue&&!dialog.open&&cell!==bar)choose(selected,cell,true)
  else if(run&&(follow||cue))reveal(cell)
  prevCell=cell
 }
 const m=s.sample
 if(selected===0&&$('.needle')){
  const phase=out/(2*m.bars),index=Math.floor(phase)%8,part=phase%1*2**(m.pitch/12)%1
  const audible=run&&(cue||s.clips[0][cell]&&!s.mute[0]&&(!s.solo.some(Boolean)||s.solo[0]))
  const at=spActive(m)?spPosition(s,cell,out%16,!!cue&&full()):null
  const activeSlice=spActive(m)?(at?m.sp.pads[at.id].slice:-1):cue&&full()?m.order[index]:sliceAt(s,cell,index)
  const needle=$('.needle')
  needle.style.opacity=audible&&activeSlice>=0?1:0
  needle.style.left=(at?at.fraction*100:(activeSlice+(m.reverse?1-part:part))*12.5)+'%'
  all('.piece').forEach((el,i)=>el.classList.toggle('current',audible&&i===activeSlice))
  all('.pad',editor).forEach((el,i)=>el.classList.toggle('current',audible&&(sliceScope==='bar'?bar===cell&&i===(hasSteps(s,cell)?at?.step:index%(8/m.bars)):(cue||!s.bars[cell].slices&&!hasSteps(s,cell))&&i===(index+(cue?0:m.offset||0))%8)))
 }else if(previousStep!==step||!run){
  all('.gridRow').forEach(el=>{Array.from(el.children).forEach((b,i)=>b.classList.toggle('current',run&&cell===bar&&i===step%16+1))})
  previousStep=step
 }
 all('.levels b').forEach((el,i)=>el.style.setProperty('--off',clamp(-Math.log10(Math.max(.001,meters[i]))*76,0,100)+'%'))
 if(!run)previousStep=-2
 requestAnimationFrame(frame)
}
let resize
new ResizeObserver(()=>{
 clearTimeout(resize);resize=setTimeout(()=>{drawClips(s,source);paintVoice();paintWave($('#wave'),source,0,1,false,true)},50)
}).observe($('.timeline'))
refresh()
frame()
// A direct instrument link uses the normal selector and never starts audio.
function openSPDemo(){jump(16,0);openHardware()}
async function openProjectLink(event){
 const hash=location.hash
 if(dialog.open)return
 if($('#compressor').open)$('#compressor').close()
 if($('#mixdesk').open)$('#mixdesk').close()
 if(event&&projectLinks.has(hash)){
  if(hw.open)hw.close()
  const next=projectLinks.get(hash)()
  if(!await openProject({state:next})||hash!==location.hash)return
 }
 if(hash==='#italo-disco'){jump(0,0);browseRecords();return}
 if(hash==='#mixer'){jump(16,0);mixerPanel.open();return}
 if(hash==='#3630'){jump(16,0);compressorPanel.open();return}
 if(hash==='#automatisering'){jump(48,5);motion.open(true,'fx_verb',8);return}
 if(hash==='#hot-for-you-build')return jump(24,5)
 if(hash==='#hot-for-you-drop')return jump(s.acidStart,3)
 if(hash==='#hot-for-you-build-2')return jump(72,5)
 if(hash==='#hot-for-you-drop-2')return jump(80,3)
 if(hash==='#vocalist'){jump(hooksFor(s)[0],4);openHardware();return}
 if(hash==='#4-pole'){jump(8,5);openHardware();return}
 if(hash==='#miele-dust-hook')return jump(hooksFor(s)[1],4)
 if(hash==='#den-dust-acid')return jump(s.acidStart,3)
 if(hash==='#sp-1200')return openSPDemo()
 if(hash==='#pronto-filter'){
  if(hw.open)hw.close()
  jump(48,5)
  return
 }
 if(hash==='#lady-vocal'||hash==='#den-dust-vocal'){
  if(hw.open)hw.close()
  const start=s.clips[4].slice(0,count()).findIndex(Boolean)
  if(start>=0)jump(start,4)
  return
 }
 if(location.hash!=='#juno-106')return
 select(2);openHardware()
}
window.addEventListener('hashchange',openProjectLink)
openProjectLink()
async function boot(){
 const startProject=s
 try{
  const [a,v]=await Promise.all([preset(s.sample.id),preset(s.vocal.id)])
  if(s!==startProject)return
  source??=a;voice??=v[0];voiceWave(voice)
  for(const i of [...undo,...redo]){i.source??=a;i.voice??=voice}
  refresh();if(hw.open){hardwareStatus();panel?.sync()}
 }catch{show('Audio laden mislukt. Vernieuw de pagina om opnieuw te proberen.',8000)}
}
boot()

// All front panels write into the same bars as the compact sequencers.
function hitDrum(i,h=2){
 kit??=makeKit(44100)
 const player=new Rhythm(44100,kit)
 player.configure({...s.tr,mute:Array(11).fill(false),solo:Array(11).fill(false)})
 player.trigger(i,h,false,0)
 const a=Float32Array.from({length:Math.ceil(kit[i].length/player.voices[i].rate)},()=>player.sample()*s.level[1]/100)
 if(i===0&&s.tr.punch){
  const peak=a.reduce((p,v)=>Math.max(p,Math.abs(v)),0)
  if(peak>1.2)for(let k=0;k<a.length;k++)a[k]*=1.2/peak
 }
 hear([a,a])
}
function hardwareStatus(){
 if(!hw.open)return
 $('#hwBar').value=bar
 $('#hwUndo').disabled=!undo.length
 $('#hwRedo').disabled=!redo.length
 $('#hwPaste').disabled=!clipboards[selected]||selected===0&&clipboards[0].value.length!==8/s.sample.bars
 $('#hwWav').disabled=!source||!voice||!!$('#hwWav').dataset.busy
 $('#hwMix').textContent=run&&!cue?'Pauze mix':'Speel mix'
 $('#hwSolo').textContent=selected===5?(cue?'Stop lus':'Luister lus'):cue?'Stop solo':'Solo maat'
 toggle($('#hwSolo'),cue)
 toggle($('#hwIn'),selected===5?s.filterFX.on:s.clips[selected][bar])
 toggle($('#hwPole'),selected===5);toggle($('#hwVocalist'),selected===4)
 if(selected===4)panel?.transport?.()
 toggle($('#hwSP'),selected===0);toggle($('#hwTB'),selected===3);toggle($('#hwJuno'),selected===2);toggle($('#hwTR'),selected===1)
}
function openHardware(){
 if(motionLoop())endCue()
 arrangement.close()
 panel?.destroy?.()
 panel=null
 const filter=selected===5
 if(selected===0){sliceScope='bar';tapIndex=-1;if(cue)seek(cueStart());renderEditor()}
 pin()
 if(!hw.open){hw.append($('#toast'));hw.showModal()}
 hw.style.setProperty('--a',colors[selected])
 $('#hardwareNav').innerHTML=`<button id="leave" class="btn">${icon('left')} Studio</button>
 <div class="modes"><button id="hwSP">SP-1200</button><button id="hwTR">TR-909</button><button id="hwJuno">Juno-106</button><button id="hwTB">TB-303</button><button id="hwVocalist">Vocalist</button><button id="hwPole">4-Pole</button></div>
 <div class="navigator"><button class="icon" id="hwPrev" aria-label="Vorige maat">${icon('left')}</button>
 ${picker('hwBar',Array.from({length:count()},(_,i)=>[i,'Maat '+pad(i+1)]),bar,'Maat bewerken')}
 <button class="icon" id="hwNext" aria-label="Volgende maat">${icon('right')}</button></div>
 <button id="hwRecord" class="btn armTake"></button><button id="hwSolo" class="btn"></button><button class="btn" id="hwMix"></button>
 <button id="hwIn" class="bare"><span class="switch"></span>${filter?'Filter FX':'In track'}</button>
 <div class="line hwEdit">${[['hwCopy','copy','Maat kopiëren'],['hwPaste','paste','Maat plakken'],['hwUndo','undo','Ongedaan maken'],['hwRedo','redo','Opnieuw']].map(([id,k,n])=>'<button class="icon" id="'+id+'" title="'+n+'" aria-label="'+n+'">'+icon(k)+'</button>').join('')}</div>
 <button class="btn" id="hwWav" title="${filter?'Exporteer één maat van de mix met Filter FX':'Exporteer deze maat als WAV'}">${icon('download')} WAV</button>`
 const api={
  read:motion.hardwareState,bar:()=>bar,pattern:()=>filter?structuredClone({sweep:s.bars[bar].sweep,poleSteps:s.bars[bar].poleSteps}):barPattern(s,selected,bar),
  change(fn,key){
   if(!motion.machine(key,fn)){edit(()=>fn(s,bar),key);if(!filter)refreshCell(selected,bar)}
   hardwareStatus();$('#bpm').value=s.bpm
  },
  solo(){if(cue)endCue();else return launch(true)},playing:()=>!!cue,run:()=>run,
  source:()=>source,tempo,save:saveAs,upload:()=>upload(false),load:loadFactory,openSleeve,browseRecords,
  trim(){if(source){stop(false);trim(source,s.sample.name,s.bpm,(m,a)=>sampleReady(m,a,true),s.sample)}},
  beat:()=>beat,guide(){beat=!beat;if(cue)post({preview:monitor()})},
  phase:()=>run?(pos+clamp(performance.now()-tLast,0,45)*s.bpm/15000)%16:0,
  step:()=>run&&currentBar()===bar?Math.floor(pos)%16:-1,
  strike:audio=>hear(audio),
  hit:hitDrum,hear:a=>hear([a,a]),
  // Keep note-on and note-off ordered while the audio thread starts up.
  async startKeys(){const ctx=context();await ctx.resume();await ready(tick)},
  keys:keys=>post({keys}),
  voice:()=>voice,phrase:()=>!!cue&&phrase,voicePreview,position:()=>pos,cueVoice,vocalKeys:vocalKeys=>post({vocalKeys}),
  pole:pole=>post({pole}),range:()=>range(s,bar),go
 }
 panel=(filter?mount4Pole:[mount1200,mount909,mount106,mount303,mountVocalist][selected])(surface,api)
 function go(n){
  changeBar(n);panel.sync();hardwareStatus()
 }
 $('#hwPrev').onclick=()=>go(bar-1);$('#hwNext').onclick=()=>go(bar+1)
 $('#hwBar').onchange=e=>go(+e.target.value)
 $('#hwSP').onclick=()=>swap(0);$('#hwTR').onclick=()=>swap(1);$('#hwJuno').onclick=()=>swap(2);$('#hwTB').onclick=()=>swap(3);$('#hwVocalist').onclick=()=>swap(4);$('#hwPole').onclick=()=>swap(5)
 function swap(i){
  if(selected===i)return
  stopPreview();choose(i,bar);openHardware()
 }
 $('#hwRecord').onclick=motion.toggle;motion.transport()
 $('#hwSolo').onclick=api.solo
 $('#hwMix').onclick=()=>{
  if(run&&!cue){stop(false);return}
  endCue();region=-1;seek(bar*16,{region})
  if(!run)launch(false);else hud()
 }
 $('#hwIn').onclick=()=>{if(filter){toggleFilter();panel.sync()}else setClip(selected,bar,+!s.clips[selected][bar]);hardwareStatus()}
 $('#hwCopy').onclick=()=>{
  clipboards[selected]={from:bar,curves:copyCurves(s.bars[bar],selected),value:api.pattern(),...(filter?{}:copySample(s,bar))}
  hardwareStatus();$('#hwPaste').title='Plak maat '+(bar+1)
  $('#hwCopy').animate([{color:colors[selected],background:'#fff4'},{background:'transparent'}],500)
 }
 $('#hwPaste').onclick=()=>{
  api.change((state,n)=>{
   const copy=clipboards[selected]
   pasteCurves(state.bars[n],selected,copy.curves)
   if(filter)Object.assign(state.bars[n],structuredClone(copy.value))
   else{writeBar(state,selected,n,copy.value);if(selected===0)pasteSample(state,n,copy);state.clips[selected][n]=1}
  })
  panel.sync()
 }
 $('#hwUndo').onclick=()=>restore(undo,redo);$('#hwRedo').onclick=()=>restore(redo,undo)
 $('#hwWav').onclick=e=>{
  const button=e.currentTarget,worker=new Worker(new URL('./bounce.js',import.meta.url),{type:'module'})
  const name=(filter?'Filter-FX':names[selected])+'-maat-'+(bar+1)+'-'+s.bpm+'bpm.wav'
  button.disabled=true;button.dataset.busy='1'
  worker.onmessage=({data})=>{
   if(!data.file)return
   const url=URL.createObjectURL(new Blob([data.file],{type:'audio/wav'}))
   const a=document.createElement('a');a.href=url;a.download=name;a.click()
   setTimeout(()=>URL.revokeObjectURL(url),60000);button.disabled=false;delete button.dataset.busy;worker.terminate()
  }
  worker.onerror=()=>{worker.terminate();button.disabled=false;delete button.dataset.busy;button.textContent='Probeer opnieuw'}
  worker.postMessage({state:s,audio:source,voice,preview:filter?{mix:true,bar,bars:1}:{lane:selected,bar},region:-1})
 }
 $('#leave').onclick=()=>hw.close()
 hardwareStatus();panel.tick(-1);$('#workbench').scrollTop=0;$('#leave').focus()
}
hw.onclose=()=>{document.body.append($('#toast'));panel?.destroy?.();stopPreview();surface.replaceChildren();panel=null;refresh();reveal(bar)}
function hardwareKey(e){
 if(e.defaultPrevented||surface.querySelector('dialog[open]')||e.composedPath()[0].matches?.('select,input:not([type=range])'))return
 if(e.metaKey||e.ctrlKey){
  const k={KeyC:'hwCopy',KeyV:'hwPaste',KeyZ:e.shiftKey?'hwRedo':'hwUndo',KeyY:'hwRedo'}[e.code]
  if(k){e.preventDefault();$('#'+k).click()}
  return
 }
 if((selected===5||selected===4)&&e.composedPath()[0].matches?.('input,select'))return
 if((selected===5||selected===4)&&e.composedPath()[0].matches?.('button')&&(e.code==='Space'||e.code==='Enter'))return
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)$('#hwSolo').click();return}
 if(!e.altKey)panel?.keys?.(e)
}
document.addEventListener('keyup',e=>panel?.up?.(e))

function voiceReady(m,a,keepPattern=false){
 arrangement.close()
 const next=a[0]===a[1]?a[0]:a[0].map((x,i)=>(x+a[1][i])*.5)
 edit(()=>{
  voice=next;voiceWave(voice)
  const same=keepPattern&&s.vocal.bars===m.bars&&hasTakes(s.vocal)===hasTakes(m)
  s.vocal={...s.vocal,id:m.id,name:m.name,bars:m.bars,phrase:!!m.phrase}
  if(same)return
  if(isDust(s)){
   s.vocal.phrase=true
   placeHook(s)
   clipboards[4]=null
   return
  }
  s.bars.forEach((b,i)=>{delete b.vocal.cut;b.vocal.part=(i-bar+m.bars*112)%m.bars})
  const blank=!s.clips[4].slice(0,count()).some(Boolean)
  if(blank||m.id==='custom')s.clips[4].fill(1,bar,Math.min(count(),bar+m.bars))
  clipboards[4]=null
 })
 post({voice})
 choose(4,isDust(s)&&!keepPattern?hooksFor(s)[0]:bar)
 timeline()
}
function cueVoice(){
 if(phrase&&cue){endCue();return}
 if(!voice||!source)return show('De zang wordt nog geladen.')
 phrase=true
 if(cue){seek(cueStart());hud()}else launch(true)
}
function showVoice(){
 const v=s.vocal,p=s.bars[bar].vocal,patch=vocalPatch(v)
 const simple=patch.mode==='classic',melody=simple?v.mode:patch.mode==='vocoder'?patch.source:''
 const lead=melody==='lead'||melody==='octave'
 const options=voiceLibrary.map(x=>[x.id,x.name])
 const cuts=[]
 const karen=v.id==='hotforyou'
 const vocalJumps=karen&&s.arrangement==='hot-for-you'?
  (s.vocalCues||[[8,'Hook'],[16,'Koor'],[24,'Opbouw I'],[72,'Opbouw II']])
   .filter(([i])=>Number.isInteger(i)&&i>=0&&i<count()&&s.clips[4][i]):[]
 if(hasTakes(v)||karen)s.bars.slice(0,count()).forEach(({vocal},i)=>{
  const kind=vocal.cut?.kind
  if(kind==='hot')cuts.push([i,'Hot × '+Math.round((vocal.cut.until-vocal.cut.at)*4)+' · maat '+(i+1)])
  if(kind==='oh'||kind==='born')cuts.push([i,(kind==='oh'?'Oh oh oh':'Tot ‘geboren’')+' · maat '+(i+1)])
 })
 const detail=karen?(p.cut?'Hot × '+Math.round((p.cut.until-p.cut.at)*4):vocalNames[p.part])+' · Karen Young · Speel zang herhaalt dit fragment':p.cut?(p.cut.kind==='oh'?'Oh oh oh':'Oh oh oh … geboren')+' · Miele, take '+(p.part<4?1:2)+' · Speel zang laat dit fragment apart horen':''
 if(v.id==='custom')options.unshift(['custom',v.name])
 const tags=karen?vocalNames:hasTakes(v)?order().map(i=>'Take '+(i<4?1:2)+' · maat '+(i%4+1)):v.id==='prontovox'?['Hele zin','Uithaal · begin','Uithaal · einde','Dubbele inzet','Antwoord met echo','Opmaat','Radiofilter','Korte uithaal']:null
 const keys=Array.from({length:37},(_,i)=>[i+41,note(i+41)])
 editor.innerHTML=heading('Vocal','<button class="btn" id="mic">'+icon('mic')+' Opnemen</button><button class="btn" id="vImport">'+icon('upload')+' Import</button>')+`
 <div class="vocal machine">
 <div class="line voiceTop">${picker('voiceSource',options,v.id,'Zang kiezen')}<button class="icon" title="Zang knippen" id="vTrim" aria-label="Zang knippen">${icon('scissors')}</button><button class="btn" id="vocalCue"></button>${cuts.length?picker('vJumpCuts',[['','Korte zang…'],...cuts],'','Korte zang in de mix'):''}</div>
 ${vocalJumps.length?'<div class="line voiceTop">'+vocalJumps.map(([i,label])=>'<button class="btn" data-chorus="'+i+'">'+icon('play')+' '+textSafe(label)+' · '+(i+1)+'</button>').join('')+'</div>':''}
 ${isDust(s)?'<div class="line voiceTop">'+hooksFor(s).filter(n=>n<count()).map((n,i)=>'<button class="btn" data-chorus="'+n+'">'+icon('play')+' Refrein '+(i+1)+' · maat '+(n+1)+'</button>').join('')+'</div>':''}
 <div class="vWave">${order().slice(0,v.bars).map(i=>'<button class="vpart" '+(tags?'title="'+tags[i]+'" ':'')+'aria-label="Zangfragment '+(i+1)+(tags?' · '+tags[i]:'')+'" aria-pressed="'+(i===p.part)+'"><canvas></canvas><b>'+(i+1)+'</b></button>').join('')}</div>
 <div class="tip">${detail?'Maat '+(bar+1)+' · '+detail:`Kies een zangfragment voor maat ${bar+1}. ${hasTakes(v)?'Take '+(p.part<4?1:2)+' van Miele · Speel zang laat deze take apart horen':v.id==='custom'?'Eigen opname':v.phrase?'Speel zang laat de hele zin horen':v.id==='ladyhook'?'Modjo · echo’s':v.id==='feelvox'?'I Feel For You · hook en antwoord':tags?'Jocelyn Brown · '+tags[p.part]:'Synthetische stem'} · ${takeBars(v)} ${takeBars(v)===1?'maat':'maten'}`}</div>
 <div class="line vHead"><button id="vPower" class="bare" aria-pressed="${v.on}"><span class="switch"></span>${simple?'Vocoder':'Vocalist'}</button>
 ${picker('vAlgorithm',Object.entries(vocalModes),patch.mode,'Type vocoder of harmonie')}
 ${simple||patch.mode==='vocoder'?picker('vMode',[['lead','Melodie'],['octave','Melodie + octaaf'],[simple?'chord':'juno','Juno · '+s.bars[bar].juno.chord],['keys','Toetsen']],melody,'Bron van de vocoder'):'<small>'+textSafe(vocalProgram(v))+' · V'+(v.vhm.variation+1)+'</small>'}</div>
 ${!lead?'<div class="tip">'+(melody==='chord'||melody==='juno'?'De zang volgt de Juno-106, ook als je de Juno dempt.':melody==='keys'?'Toetsen · '+(p.keys||[patch.root]).map(n=>vocalKeys[n]).join(' · ')+' · Kies noten in Geavanceerd.':'Stel de stemmen en toonsoort in via Geavanceerd.')+'</div>':'<div class="vNotes">'+p.notes.map((n,k)=>picker('vNote'+k,keys,n,'Vocoder noot '+(k+1))).join('')+'</div>'}
 <div class="instRack">${simple?rack('vocal',{blend:'Mix',release:'Release',air:'Air',spread:'Spread'}):rack('vhm',{vocal:'Vocal',effect:'Effect',vibrato:'Vibrato',glide:'Glide'})}</div>
 </div>`
 paintVoice()
 const playFrom=i=>{jump(i,4);if(!run)launch(false)}
 all('[data-chorus]',editor).forEach(btn=>btn.onclick=()=>playFrom(+btn.dataset.chorus))
 if(cuts.length)$('#vJumpCuts').onchange=e=>{if(e.target.value!=='')playFrom(+e.target.value)}
 $('#mic').onclick=()=>{stop(false);recordMic(importData)}
 $('#vImport').onclick=()=>upload(true)
 $('#vTrim').onclick=()=>{if(voice){stop(false);trim([voice,voice],v.name,s.bpm,(m,a)=>voiceReady(m,a,true),v,true,isDust(s))}}
 $('#vocalCue').onclick=cueVoice
 $('#voiceSource').onchange=async e=>{
  const id=e.target.value,tag=++loadTag
  try{
   const a=await preset(id)
   if(tag===loadTag)voiceReady(voiceLibrary.find(x=>x.id===id),a)
  }catch{show('Deze zang kon niet worden geladen.')}
 }
 all('.vpart').forEach((el,i)=>el.onclick=()=>{
  if(cue&&phrase)endCue()
  pin();edit(()=>{p.part=i;delete p.cut;s.clips[4][bar]=1});redrawBar()
  if(!run&&voice)hear([voice,voice],i/v.bars,(i+1)/v.bars,false,voice.length/44100*s.bpm/(v.bars*240))
 })
 $('#vPower').onclick=()=>{edit(()=>v.on=!v.on);renderEditor()}
 $('#vAlgorithm').onchange=e=>{edit(()=>vocalMode(v,e.target.value));renderEditor()}
 if($('#vMode'))$('#vMode').onchange=e=>{edit(()=>{
  if(!v.vhm&&e.target.value==='keys')vocalMode(v,'classic')
  if(v.vhm){vocalPatch(v).source=e.target.value;bindClassic(v)}
  else v.mode=e.target.value
  v.on=true
 });renderEditor()}
 all('.vNotes select').forEach((el,i)=>el.onchange=()=>{edit(()=>p.notes[i]=+el.value)})
 bindDials(editor,simple?'vocal':'vhm')
}
function paintVoice(){
 if(voice)all('.vpart canvas').forEach((el,i)=>paintWave(el,[voice],i/s.vocal.bars,(i+1)/s.vocal.bars,false,false,null,colors[4]))
}
