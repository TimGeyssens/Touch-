import {voices,writeBar} from '../music.js'
const ids=[0,1,6,7,8,5,2,3,4,9,10],short=['BD','SD','CP','CH','OH','RS','LT','MT','HT','CY','RD']
const bank={
 House:['2000200020002000','0000100000001000','0000200000002000','1001100110011001','0020002000200020'],
 Disco:['2000200020002000','0000200000002000','0000100000001001','1101110111011101','0010002000100020','0001000000010010'],
 Acid:['2000200020002000','0000200000102000','0000000000002000','2011201120112011','0020002000200020','0001001000010010','0000000100000100'],
 Break:['2000001000100001','0000200101002000','0000000000001000','2010101020101011','0000002000000010'],
 Fill:['2000200020000000','0000200010100030','0000100000000000','1010101000000000','0020002000000000',null,'0000000000000021','0000000000002100','0000000000210000']
}
const clamp=v=>Math.min(100,Math.max(0,Math.round(v)))
const knob=(k,i,label)=>'<div class="ctrl" data-id="'+i+'" data-key="'+k+'" tabindex="0" role="slider" aria-label="'+(i>=0?voices[i]+' ':'')+label+'" aria-valuemin="0" aria-valuemax="100"><span>'+label+'</span><div class="pot"><i></i></div><output></output></div>'
export function mount909(root,api){
 let row=0,flam=false,live=-1
 const el=id=>root.getElementById(id),all=q=>Array.from(root.querySelectorAll(q))
 const channel=i=>'<div class="strip" data-i="'+i+'"><button class="channel">'+voices[i]+'</button>'+knob('volume',i,'Level')+knob('tune',i,'Tune')+knob('decay',i,'Decay')+'<div class="ms"><button class="mute" aria-label="Mute '+voices[i]+'">M</button><button class="solo" aria-label="Solo '+voices[i]+'">S</button></div><button class="pad" aria-label="Beluister '+voices[i]+'"><i></i>'+short[i]+'</button></div>'
 const steps=Array.from({length:16},(_,i)=>'<button class="step"><small>'+(i+1)+'</small><i></i><b></b></button>').join('')
 root.innerHTML=`<link rel="stylesheet" href="./909/machine.css">
 <svg height="0" width="0" style="position:absolute"><symbol id="mark" viewBox="0 0 200 34">
      <path d="M0 1h34c5 0 8.6 3.2 8.6 7.6 0 2.8-1.1 4.5-2.9 5.9H0v-3h32.9c3.9 0 3.9-4.9 0-4.9H0zM0 16h36c4.3 0 6.5 2.6 6.5 7v5.5c0 1.9.4 3.4 1.7 4.5H36c-.5-.8-.8-2-.8-3.8v-5c0-2-1.2-3-3.5-3H0zM0 22.8h7.6V33H0zM9.3 22.8h20.2c2.8 0 3.9 1.2 3.9 3.9V33H9.3z"/>
      <path fill-rule="evenodd" d="M50 1h22.5C80 1 84 4.1 84 10c0 3.6-1.7 6.2-5.3 7.4 3.2 1.3 4.5 3.6 4.5 7.5 0 4.7.5 6.4 1.8 8.1h-8.2c-.9-1.2-1-3.9-1-7.4 0-3.7-1.9-5.1-6-5.1H57.6V33H50zM57.6 7v7.5h13.9c3.2 0 4.6-1.2 4.6-3.8S74.7 7 71.4 7zM99.4 9.8c9.7 0 14.2 4.7 14.2 12s-4.5 11.9-14.2 11.9-14.1-4.7-14.1-11.9 4.5-12 14.1-12zm0 5.3q-7 0-7 6.7t7 6.7 7-6.7-7-6.7zM115.6 1h7.3v32h-7.3zM126 17.4c.4-5.1 4.6-7.6 12-7.6 8.8 0 12.5 2.3 12.5 8v10c0 2 .3 3.8 1.2 5.2h-7.2l-.8-2.2c-2.4 2-5.8 2.9-9.9 2.9-5.7 0-9.1-2.4-9.1-7 0-5.2 3.9-6.9 9.9-7.3l5.5-.5c2.2-.2 3.4-.7 3.4-2.1 0-1.5-1.6-2.3-5.1-2.3-3.1 0-5 .6-5.4 2.9zM143.6 22q-1.5.7-5.5 1.1c-4.1.4-6.1 1-6.1 3.2 0 1.6 1.5 2.5 4.1 2.5 4.1 0 7.5-1.9 7.5-5.1zM153 10.4h7v2.7c2.2-2.3 4.7-3.3 8-3.3 6.4 0 9.7 3.4 9.7 9v14.2h-7.1V20.1c0-3.1-1.4-4.7-4.7-4.7-3.7 0-5.8 2.1-5.8 5.7V33H153z" transform="translate(7 0) scale(.86 1)"/>
      <path fill-rule="evenodd" d="M186 1v12q-2.8-3.2-8.6-3.2c-7.5 0-12.5 4.9-12.5 12 0 7 4.8 11.9 12.4 11.9q6 0 9.1-3.3V33h7.3V1zm-6.6 14.1q7 0 7 6.7t-7 6.7-7-6.7 7-6.7z" transform="translate(-2.2 0)"/>
    </symbol></svg>
 <main aria-label="Virtuele TR-909">
  <i class="screw"></i><i class="screw"></i><i class="screw"></i><i class="screw"></i>
  <header><svg role="img" aria-label="Roland" viewBox="0 0 192 34"><use href="#mark" width="200" height="34"/></svg><i></i><h1>Rhythm Composer <strong>TR-909</strong></h1></header>
  <section id="strips">${ids.map(channel).join('')}</section>
  <section id="globals"><div class="stamp"><b>Drum control</b><span>11 voices &nbsp; / &nbsp; 16 steps</span></div>
  ${[['attack','BD Attack'],['punch','BD Punch'],['tone','SD Tone'],['snappy','SD Snappy'],['shuffle','Shuffle'],['flam','Flam time'],['accent','Total accent'],['master','Level']].map(([k,label])=>knob(k,-1,label)).join('')}</section>
  <div id="console">
   <div><label>Start / Stop</label><button id="run" title="Solo maat · spatie" aria-label="Start">▶ &nbsp;■</button></div>
   <div><label>Tempo · BPM</label><div class="counter"><button id="less" aria-label="Tempo verlagen">−</button><input id="tempo" type="number" min="75" max="165" aria-label="Tempo in BPM"><button id="more" aria-label="Tempo verhogen">+</button></div></div>
   <div><label>Pattern select</label><div id="patterns">${Object.keys(bank).map(n=>'<button>'+n+'</button>').join('')}</div></div>
   <div><label>Step write</label><div><button id="total">Accent</button><button id="flam">Flam</button><button id="clear" title="Wis de gekozen rij">Clear</button></div></div>
  </div>
  <div id="legend"><strong id="instrument"></strong><hr><span>● Normaal</span><span class="hot">● Accent</span><span class="blue">● Flam</span></div>
  <section id="steps">${steps}</section>
 </main>
 <aside>BD Punch geeft de kick meer gewicht. Kies een klank bovenaan. Klik op een stap voor een slag, nog eens voor een accent en een derde keer voor stilte. Met Flam zet je een dubbele slag. De knop Accent opent de accenten voor de hele kit.</aside>`
 const strips=all('.strip'),keys=all('.step'),dials=all('.ctrl')
 const pressed=(e,on)=>e.setAttribute('aria-pressed',String(!!on))
 const value=(k,i)=>i>=0?api.read().tr[k][i]:k==='master'?api.read().level[1]:api.read().tr[k]
 function change(f,key){api.change(f,key);sync()}
 function pattern(f){
  const notes=api.pattern()
  f(notes)
  change((s,b)=>writeBar(s,1,b,notes))
 }
 function sync(){
  const s=api.read(),t=s.tr,p=api.pattern(),name=voices[row]||'Total accent'
  if(root.activeElement!==el('tempo'))el('tempo').value=s.bpm
  strips.forEach((node,j)=>{
   const i=ids[j]
   pressed(node.querySelector('.channel'),i===row)
   pressed(node.querySelector('.mute'),t.mute[i])
   pressed(node.querySelector('.solo'),t.solo[i])
   node.classList.toggle('picked',i===row)
   node.classList.toggle('quiet',t.mute[i]||t.solo.some(Boolean)&&!t.solo[i])
  })
  for(const node of dials){
   const v=value(node.dataset.key,+node.dataset.id)
   node.style.setProperty('--deg',(v*2.7-135)+'deg')
   node.setAttribute('aria-valuenow',v)
   node.querySelector('output').textContent=v
  }
  pressed(el('total'),row===11);pressed(el('flam'),flam);el('flam').disabled=row===11
  el('instrument').textContent=name+'  /  Step write'
  keys.forEach((key,k)=>{
   const v=p[row][k]
   key.setAttribute('aria-label',name+' stap '+(k+1))
   key.dataset.v=v;pressed(key,v)
   key.title=name+' · '+(k+1)+' · '+['uit','slag','accent','flam'][v]
  })
 }
 strips.forEach((node,j)=>{
  const i=ids[j]
  node.querySelector('.channel').onclick=()=>{row=i;sync()}
  node.querySelector('.pad').onclick=()=>{row=i;api.hit(i);sync()}
  for(const k of ['mute','solo'])node.querySelector('.'+k).onclick=()=>change(s=>s.tr[k][i]=!s.tr[k][i])
 })
 dials.forEach(node=>{
  const k=node.dataset.key,i=+node.dataset.id
  function set(x){
   const v=clamp(x)
   if(value(k,i)===v)return
   change(s=>{
    if(i>=0)s.tr[k][i]=v
    else if(k==='master')s.level[1]=v
    else s.tr[k]=v
   },'tr'+k+i)
  }
  node.onpointerdown=e=>{
   node.setPointerCapture(e.pointerId)
   const {clientX:x,clientY:y}=e,n=value(k,i)
   node.onpointermove=ev=>set(n+(y-ev.clientY+(ev.clientX-x)*.5)*(ev.shiftKey?.15:.85))
   node.onlostpointercapture=()=>node.onpointermove=null
  }
  node.ondblclick=()=>set(({master:84,punch:0,volume:75,shuffle:0,flam:36})[k]??50)
  node.onkeydown=e=>{
   const dx={ArrowUp:1,ArrowRight:1,ArrowLeft:-1,ArrowDown:-1,PageUp:10,PageDown:-10,Home:-100,End:100}[e.key]
   if(dx){e.preventDefault();e.stopPropagation();set(value(k,i)+dx)}
  }
 })
 keys.forEach((btn,k)=>btn.onclick=()=>pattern(p=>{
  const x=p[row][k]
  p[row][k]=row===11?+!x:flam?(x===3?0:3):x===0?1:x===1?2:0
  if(p[row][k]&&row!==11&&!api.run())api.hit(row,p[row][k])
 }))
 all('#patterns button').forEach(button=>button.onclick=()=>pattern(p=>{
  const preset=bank[button.textContent]
  p.forEach((r,i)=>p[i]=preset[i]?[...preset[i]].map(Number):r.fill(0))
 }))
 el('total').onclick=()=>{row=row===11?0:11;flam=false;sync()}
 el('flam').onclick=()=>{flam=!flam;sync()}
 el('clear').onclick=()=>pattern(p=>p[row].fill(0))
 el('run').onclick=api.solo
 function bpm(n){change(s=>s.bpm=Math.max(75,Math.min(165,Math.round(n)||s.bpm)),'tempo');el('tempo').value=api.read().bpm}
 el('tempo').onchange=e=>bpm(+e.target.value)
 el('tempo').onkeydown=e=>{if(e.key==='Enter')e.target.blur()}
 el('less').onclick=()=>bpm(api.read().bpm-1)
 el('more').onclick=()=>bpm(api.read().bpm+1)
 sync()
 return {sync,tick(i){
  if(live===i&&el('run').getAttribute('aria-pressed')===String(api.playing()))return
  pressed(el('run'),api.playing());el('run').setAttribute('aria-label',api.playing()?'Stop':'Start')
  keys[live]?.classList.remove('play');keys[i]?.classList.add('play');live=i
  const p=api.pattern()
  strips.forEach((node,j)=>node.classList.toggle('sound',!!p[ids[j]][i]&&i>=0))
 }}
}
