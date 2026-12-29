import {$,all,colors,clamp,icon,pad,dial} from './view.js'
import {targets,available,base,sampleCurve,writeCurve,drawLine,resolution as R,automationState} from './automation.js'

const pressed=(button,on)=>button?.setAttribute('aria-pressed',String(!!on))
const recButton='<i class="takeDot"></i> Opnemen'
const increments=[1,2,4,8,16]
export function automationUI(api){
 const box=$('#motion'),button=$('#motionOpen')
 box.innerHTML=`<div class="moveTools">
   <h2>${icon('automation')} Automatisering</h2>
   <button id="motionRead" class="bare" aria-label="Automatisering afspelen" title="Alle getekende en opgenomen bewegingen aan of uit"><span class="switch"></span>Lezen</button>
   <select id="motionParam" aria-label="Automatiseringsparameter"></select>
   <div class="moveRange"><button class="icon" id="motionBack" aria-label="Vorige maten">${icon('left')}</button>
    <select id="motionStart" aria-label="Vanaf maat"></select>
    <button class="icon" id="motionNext" aria-label="Volgende maten">${icon('right')}</button>
    <select id="motionLength" aria-label="Duur automatisering">${increments.map(n=>'<option value="'+n+'">'+n+(n===1?' maat':' maten')+'</option>').join('')}</select>
   </div>
   <button id="motionListen" class="btn"></button>
   <button id="motionArm" class="btn armTake">${recButton}</button>
   <button id="motionClose" class="icon" aria-label="Automatisering sluiten">×</button>
  </div>
  <div class="moveTrack"><div id="motionAxis"></div><div class="moveChart">
   <canvas id="motionGraph" tabindex="0" role="slider" aria-label="Automatisering tekenen" aria-valuemin="0" aria-valuemax="100"></canvas>
   <div id="motionCursor" hidden></div></div></div>
  <div class="moveFoot">
   <div class="moveActions"><button data-shape="rise">↗ Stijgen</button><button data-shape="fall">↘ Dalen</button>
   <button data-shape="pulse">∿ Puls</button><button data-shape="flat">─ Vlak</button><button data-shape="clear">Wis curve</button></div>
   <span id="motionHint"></span><output id="motionValue"></output>
  </div>
  <div id="motionTracks"></div>`
 const param=$('#motionParam'),start=$('#motionStart'),length=$('#motionLength'),graph=$('#motionGraph')
 const read=api.read,count=()=>read().span*16
 let target='fx_filter',lastTake=null,temporary=null,armed=false,gesture=null,pencil=null,seq=0,cursor=0,wanted=4,first=0
 const span=()=>Math.min(wanted,count()-first)
 function labels(){
  const s=read(),seen=new Set(),here=new Set()
  for(let n=0;n<count();n++)if(s.bars[n].curves)for(const id in s.bars[n].curves){
   seen.add(id);if(n>=first&&n<first+span())here.add(id)
  }
  button.dataset.count=seen.size||''
  button.title=seen.size?seen.size+' geautomatiseerde parameters':'Bewegingen tekenen of opnemen'
  if(box.hidden)return
  const html=[]
  let prev=''
  for(const [id,t] of Object.entries(targets)){
   if(!available(s,id)&&!seen.has(id))continue
   if(t.group!==prev){
    if(prev)html.push('</optgroup>')
    prev=t.group;html.push('<optgroup label="'+prev+'">')
   }
   html.push(`<option value="${id}">${seen.has(id)?'● ':''}${t.group} · ${t.label}</option>`)
  }
  html.push('</optgroup>')
  if(!available(s,target)&&!seen.has(target))target='fx_filter'
  const options=html.join('')
  if(param._html!==options){param.innerHTML=options;param._html=options}
  param.value=target
  const tracks=$('#motionTracks')
  const chips=[...here].map(id=>`<button data-curve="${id}" aria-pressed="${target===id}">${targets[id].group} · ${targets[id].label}</button>`).join('')
  if(tracks._html!==chips){tracks.innerHTML=chips;tracks._html=chips}
  tracks.hidden=!here.size
  $('[data-shape="clear"]',box).disabled=!here.has(target)
  const t=targets[target]
  const col=t.lane>=0?colors[t.lane]:target.startsWith('comp')?'#81c9ff':'#ffaf5d'
  if(box.style.getPropertyValue('--curve')!==col)box.style.setProperty('--curve',col)
  const axis=[100,50,0].map(v=>'<span>'+t.format(v)+'</span>').join('')
  if($('#motionAxis').innerHTML!==axis)$('#motionAxis').innerHTML=axis
  const inactive=!available(s,target)?'Deze parameter is in de huidige modus niet actief.':
   target.startsWith('desk')&&(!s.desk.on||s.desk.strips[t.lane].bypass)?'Zet de bypass van de mixer en het kanaal uit.':
   /^desk\d+_(verb|delay)$/.test(target)&&!s.fxOn?'Zet Master FX aan voor de sends.':
   target.startsWith('comp')&&!s.comp.on?'Schakel de 3630 in om dit te horen.':
   /^(fx_|comp)/.test(target)&&!s.fxOn?'Zet Master FX aan.':
   target.startsWith('comp')&&s.comp.channels[+target[4]]?.rms&&/_(attack|release)$/.test(target)?'Kies Peak voor handmatige attack en release.':
   target.startsWith('pole_')&&(!s.filterFX.on||!s.filterFX.four?.on)?'Zet Filter FX en de 4-Pole aan.':
   target.startsWith('filter_')&&!s.filterFX.on?'Zet Filter FX aan.':
   /^(vocal_|vhm_)/.test(target)&&!s.vocal.on?'Zet de vocoder aan.':
   target==='sp_drive'&&!s.sample.sp.enabled?'Zet de SP-1200 aan.':''
  $('#motionHint').textContent=s.automationOff?'Lezen staat uit. Je hoort de vaste standen.':inactive||(armed?
   api.playing()?'Draai aan een knop om op te nemen.':'Start de mix of de lus en draai aan een knop.':
   'Sleep om te tekenen. Alt herstelt de vaste stand.')
  for(const [n,b] of all('#ruler button').entries())b.classList.toggle('hasCurve',!!s.bars[n]?.curves?.[target])
 }
 function transport(){
  all('.armTake').forEach(el=>{
   pressed(el,armed);el.title=armed?'Opname uitschakelen':'Draaiknoppen en schuiven opnemen tijdens het spelen'
   el.innerHTML=armed?'<i class="takeDot"></i> '+(api.playing()?'Stop opname':'Klaar'):recButton
  })
  pressed($('#motionRead'),!read().automationOff)
  pressed($('#motionListen'),api.looping())
  $('#motionListen').innerHTML=api.looping()?icon('stop')+'Stop lus':icon('loop')+'Luister lus'
  button.classList.toggle('armed',armed)
  labels()
 }
 function arm(on){
  temporary=null
  if(on&&read().automationOff)api.edit(()=>read().automationOff=false)
  armed=on;gesture=null
  transport()
 }
 function open(show,id,bars){
  if(bars)wanted=bars
  if(id&&targets[id])target=id
  box.hidden=!show;pressed(button,show);button.setAttribute('aria-expanded',show)
  if(show){
   const take=lastTake?.id===target&&read().bars[lastTake.n]?.curves?.[target]&&lastTake.n<count()
   first=take?Math.floor(lastTake.n/wanted)*wanted:api.bar()
   sync();box.scrollIntoView({block:'nearest'})
  }
  else{
   if(api.looping())api.loop()
   arm(false)
   for(const b of all('#ruler .hasCurve'))b.classList.remove('hasCurve')
  }
 }
 function sync(){
  first=clamp(first,0,count()-1)
  if(start.options.length!==count())start.innerHTML=Array.from({length:count()},(_,n)=>'<option value="'+n+'">Maat '+pad(n+1)+'</option>').join('')
  start.value=first;length.value=wanted
  $('#motionBack').disabled=!first;$('#motionNext').disabled=first+span()>=count()
  transport();draw()
 }
 function select(id){
  if(id===target||!targets[id]||box.hidden)return
  target=id;cursor=0;labels();draw()
 }
 const valueAt=(id,out)=>{
  const s=read(),n=Math.floor(out/16),a=!s.automationOff&&s.bars[n]?.curves?.[id]
  return a&&available(s,id)?sampleCurve(a,out/16-n):base(s,id)
 }
 function showAt(x,y){
  cursor=x
  const v=y??valueAt(target,(first+Math.min(x/R,span()-.000001))*16)
  const val=targets[target].format(v)
  $('#motionValue').textContent=pad(1+first+Math.min(span()-1,Math.floor(x/R)))+' · '+val
  graph.setAttribute('aria-valuenow',Math.round(v));graph.setAttribute('aria-valuetext',val)
 }
 function draw(){
  if(box.hidden||!graph.clientWidth)return
  const s=read(),dpr=Math.min(devicePixelRatio||1,2),w=graph.clientWidth,h=graph.clientHeight
  const ctx=graph.getContext('2d')
  graph.width=Math.round(w*dpr);graph.height=Math.round(h*dpr);ctx.scale(dpr,dpr)
  const W=w/span(),top=20,H=h-top-7,Y=v=>top+H*(1-v/100)
  const color=box.style.getPropertyValue('--curve')
  const line=(x,y,x2,y2,c)=>{ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke()}
  const level=base(s,target)
  for(let j=0;j<span();j++){
   const x=j*W,points=s.bars[first+j].curves?.[target]
   ctx.fillStyle=j%2?'#ffffff05':'#ffffff09';ctx.fillRect(x,0,W,h)
   ctx.font='12px Mono,monospace';ctx.fillStyle=points?color:'#c6bdb0'
   if(W>27||j%2===0)ctx.fillText(pad(first+j+1),x+4,14)
   for(let q=0;q<4;q++)line(x+.5+W*q/4,18,x+.5+W*q/4,h,q?'#ffffff13':'#ffffff38')
  }
  for(const n of [0,25,50,75,100])line(0,Y(n),w,Y(n),n===50?'#ffffff24':'#ffffff12')
  ctx.setLineDash([5,4]);line(0,Y(level),w,Y(level),'#d7cdb47a');ctx.setLineDash([])
  const gradient=ctx.createLinearGradient(0,top,0,h)
  gradient.addColorStop(0,color+'59');gradient.addColorStop(1,color+'0b')
  let previous=null
  for(let j=0;j<span();j++){
   const x=j*W,a=s.bars[first+j].curves?.[target]
   if(!a){previous=null;continue}
   ctx.beginPath();ctx.moveTo(x,Y(previous??a[0]))
   for(let i=0;i<=R;i++)ctx.lineTo(x+W*i/R,Y(a[i]))
   previous=a[R];ctx.strokeStyle=color;ctx.lineWidth=2;ctx.stroke()
   ctx.lineTo(x+W,h);ctx.lineTo(x,h);ctx.closePath();ctx.fillStyle=gradient;ctx.fill()
   ctx.fillStyle=color
   for(let i=0;i<=R;i+=(W>120?R/4:R)){ctx.beginPath();ctx.arc(x+W*i/R,Y(a[i]),2.8,0,Math.PI*2);ctx.fill()}
  }
  showAt(clamp(cursor,0,R*span()))
 }
 function inside(e){
  const r=graph.getBoundingClientRect()
  return [clamp(Math.round((e.clientX-r.left)/r.width*span()*R),0,span()*R),
   e.altKey?base(read(),target):clamp(Math.round((r.bottom-7-e.clientY)/(r.height-27)*100),0,100)]
 }
 function put(x,v,prior,key){
  const s=read(),at=first*R
  // The last dot belongs to this selection, never to the next bar.
  api.edit(()=>{
   if(x===span()*R&&(!prior||prior[0]===x)){
    const n=first+span()-1,a=s.bars[n].curves?.[target]?.slice()||Array(R+1).fill(base(s,target))
    a[R]=v;writeCurve(s,n,target,a)
   }else drawLine(s,target,at+(prior?.[0]??x),at+x,prior?.[1]??v,v)
  },key,first,span())
  if(!prior)labels()
  draw();showAt(x,v)
 }
 graph.onpointerdown=e=>{
  if(e.button!==0)return
  api.pin();graph.setPointerCapture(e.pointerId)
  pencil={key:'strokeAuto'+(++seq)};graph.onpointermove(e)
 }
 graph.onpointermove=e=>{
  const [x,v]=inside(e)
  if(pencil){put(x,v,pencil.last,pencil.key);pencil.last=[x,v]}else showAt(x,v)
 }
 graph.onlostpointercapture=()=>{pencil=null;labels()}
 graph.onkeydown=e=>{
  if(!e.key.startsWith('Arrow'))return
  e.preventDefault();e.stopPropagation()
  if(['ArrowLeft','ArrowRight'].includes(e.key))showAt(clamp(cursor+(e.key==='ArrowLeft'?-1:1)*(e.shiftKey?1:4),0,R*span()))
  else put(cursor,clamp(+graph.getAttribute('aria-valuenow')+(e.key==='ArrowUp'?1:-1)*(e.shiftKey?10:1),0,100),null,'moveKeys')
 }
 function shape(kind){
  const s=read(),N=span(),v=base(s,target)
  api.pin()
  api.edit(()=>{
   for(let i=0;i<N;i++){
    const a=kind==='clear'?null:Array.from({length:R+1},(_,k)=>{
     const x=(i+k/R)/N
     return Math.round(10*(kind==='rise'?100*x:kind==='fall'?100-100*x:kind==='pulse'?50-45*Math.cos(Math.PI*2*k/R):v))/10
    })
    writeCurve(s,first+i,target,a)
   }
  },'',first,N)
  labels();draw()
 }
 function move(n){
  if(api.looping())api.loop()
  first=clamp(n,0,count()-1);api.focus(first);sync()
 }
 button.onclick=()=>open(box.hidden)
 $('#motionClose').onclick=()=>open(false)
 $('#motionRead').onclick=()=>{arm(false);api.edit(()=>read().automationOff=!read().automationOff);sync()}
 $('#motionArm').onclick=()=>arm(!armed)
 $('#motionListen').onclick=()=>api.loop(first,span())
 $('#motionNext').onclick=()=>move(first+wanted)
 $('#motionBack').onclick=()=>move(first-wanted)
 start.onchange=()=>move(+start.value)
 length.onchange=()=>{if(api.looping())api.loop();wanted=+length.value;sync()}
 param.onchange=()=>select(param.value)
 $('#motionTracks').onclick=e=>{if(e.target.dataset.curve)select(e.target.dataset.curve)}
 all('[data-shape]',box).forEach(el=>el.onclick=()=>shape(el.dataset.shape))
 new ResizeObserver(draw).observe(graph)
 // Record only touches, never the knobs' global values. Keep a single undo point per drag.
 function record(id,v){
  if(!armed||!api.playing()||!available(read(),id))return false
  const s=read(),p=api.position(),n=clamp(Math.floor(p/16),0,count()-1)
  const x=n*R+clamp(Math.round((p/16-n)*R),0,R-1)
  if(!gesture||gesture.id!==id||x<gesture.x||performance.now()-gesture.time>650)
   gesture={id,x,v,key:'strokeTake'+(++seq)}
  const fresh=!s.bars[n].curves?.[id]
  lastTake={id,n}
  const from=Math.floor(gesture.x/R)
  api.edit(()=>drawLine(s,id,gesture.x,x,gesture.v,v,true),gesture.key,from,n-from+1)
  gesture.x=x;gesture.v=v;gesture.time=performance.now()
  if(n<first||n>=first+span())first=Math.floor(n/wanted)*wanted
  if(target!==id||first!==+start.value||fresh){target=id;sync()}
  else draw()
  return true
 }
 document.addEventListener('pointerup',()=>{gesture=null;temporary=null},true)
 function machine(key,fn){
  if(!armed||!api.playing()||!key)return false
  const id=machineTarget(key)
  if(!available(read(),id))return false
  const draft=automationState(read())
  draft.bars=read().bars.slice()
  draft.bars[api.bar()]=structuredClone(draft.bars[api.bar()])
  fn(draft,api.bar())
  temporary=draft
  return record(id,base(draft,id))
 }
 const live=new Map()
 function frame(out,run){
  const n=Math.floor(out/16),s=read()
  const curves=run&&!s.automationOff&&s.bars[n]?.curves
  if(!box.hidden){
   const line=$('#motionCursor'),at=out/16-first
   line.hidden=!run||at<0||at>=span()
   if(!line.hidden){
    line.style.left=100*at/span()+'%'
    if(!pencil&&!graph.matches(':hover,:focus'))showAt(Math.round(at*R),valueAt(target,out))
   }
  }
  if(!curves&&!live.size)return
  for(const [el,id] of live)if(!el.isConnected||!curves?.[id]||!available(s,id)){
   if(el.isConnected)display(el,id,base(s,id),false)
   live.delete(el)
  }
  if(curves)for(const el of all('[data-motion]')){
   const id=el.dataset.motion
   if(!curves[id]||!available(s,id))continue
   display(el,id,valueAt(id,out),true);live.set(el,id)
  }
 }
 function display(el,id,v,on){
  if(armed&&el.matches(':active'))return
  v=Math.round(v);el.classList.toggle('movingParam',on)
  if(el.classList.contains('knob'))dial(el,v)
  else{
   api.paint(el,v)
   if(el.id==='kickPunch')$('#punchValue').textContent=v+'%'
   if(el.id==='sweepRes')$('#resValue').textContent=v+'%'
  }
 }
 return {open,record,frame,select,sync,transport,valueAt,machine,
  hardwareState:()=>armed&&temporary&&gesture&&performance.now()-gesture.time<650?temporary:read(),
  reset(){arm(false);lastTake=null;first=0;target='fx_filter';sync()},
  toggle:()=>arm(!armed),armed:()=>armed,stop(){gesture=null;if(armed)arm(false)},
  locate(n){if(!box.hidden&&first!==n){first=n;sync()}}}
}
function machineTarget(k){
 if(k.startsWith('juno106'))return 'juno_'+k.slice(7)
 if(['vhm-release','vhm-air','vhm-spread'].includes(k))return k.replace('vhm-','vocal_')
 if(k.startsWith('pole-')||k.startsWith('vhm-'))return k.replace('-','_')
 if(k==='sp-drive')return 'sp_drive'
 if(k.startsWith('level'))return k
 if(k==='trmaster-1')return 'level1'
 if(k.startsWith('tr'))return 'tr_'+k.slice(2).replace('-1','')
 const key=k.replace('drag:','')
 return key==='volume'?'level3':key==='acidDrive'?'acid_drive':'acid_'+(key==='resonance'?'res':key)
}
