import {chords,note,notesAt} from '../music.js'
import {manual,attackTime,decayTime,releaseTime,lfoHz,lfoDelay,glideTime,cutoffHz} from './synth.js'
import {factory} from './patches.js'

const seq=n=>Array.from({length:n},(_,i)=>i)
const nn=n=>String(n).padStart(2,'0')
const groups=['A','B','U']
const hotkeys='awsedftgyhujkolp'
const labelled={
 rate:'LFO Rate',delay:'LFO Delay time',pitch:'DCO LFO',pwm:'Pulse width',sub:'Sub oscillator',
 noise:'Noise',hpf:'HPF',cutoff:'VCF Cutoff',res:'VCF Resonance',env:'VCF Envelope',
 mod:'VCF LFO',key:'Keyboard tracking',level:'VCA Level',attack:'Attack',decay:'Decay',
 sustain:'Sustain',release:'Release',chorus:'Chorus Mix',portamento:'Portamento'
}
const seconds=v=>v<1?Math.round(v*1000)+' ms':v.toFixed(2)+' s'
function format(k,v){
 const time={delay:lfoDelay,attack:attackTime,decay:decayTime,release:releaseTime,portamento:glideTime}[k]
 if(time)return seconds(time(v))
 if(k==='rate')return lfoHz(v).toFixed(2)+' Hz'
 if(k==='cutoff')return Math.round(cutoffHz(v))+' Hz'
 if(k==='hpf')return ['0 · Bass boost','1 · Flat','2 · Low cut','3 · High cut'][v]
 return v+'%'
}
const slider=(key,label)=>`<label class="ctrl"><span>${label}</span>
 <span class="rail ${key==='hpf'?'detents':''}">
 <input type="range" min="0" max="${key==='hpf'?3:100}" step="1" data-fader="${key}" aria-label="${labelled[key]}" aria-orientation="vertical">
 <i></i><output></output></span></label>`
const cap=(id,label,title,cl='')=>`<button class="cap ${cl}" id="${id}" title="${title}" aria-label="${title}">${label}</button>`
const wave=path=>`<svg width="26" height="13" viewBox="0 0 26 13" aria-hidden="true"><path d="${path}" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`
const unit=(name,body,cl='')=>`<section class="unit ${cl}" aria-label="${name}"><h2>${name}</h2><div class="controls">${body}</div></section>`
const group=(label,content,cl='')=>`<div class="block ${cl}"><h3>${label}</h3><div>${content}</div></div>`
const stack=(label,buttons)=>`<div class="stack"><span>${label}</span><div>${buttons}</div></div>`
const rack=unit('LFO',slider('rate','Rate')+slider('delay','Delay'),'lfo')+
 unit('DCO',
  stack('Range',[16,8,4].map(v=>cap('r'+v,v+'′','Range '+v+'′','light')).join(''))+
  slider('pitch','LFO')+slider('pwm','PWM')+
  stack('Wave',cap('pulse',wave('M1 11h4V2h8v9h8V2h4'),'Pulse','turquoise')+cap('saw',wave('M1 11 12 2v9L24 2v9'),'Saw','turquoise')+cap('autoPWM','LFO','PWM via LFO of manueel'))+
  slider('sub','Sub')+slider('noise','Noise'),'dco')+
 unit('HPF',slider('hpf','Freq'),'hpf')+
 unit('VCF',slider('cutoff','Freq')+slider('res','Res')+
  stack('Pol',cap('plus',wave('M1 11 7 2l5 4h8l5 5'),'Positieve filterenvelop')+cap('minus',wave('M1 2 7 11l5-4h8l5-5'),'Negatieve filterenvelop'))+
  slider('env','Env')+slider('mod','LFO')+slider('key','Kybd'),'vcf')+
 unit('VCA',stack('Mode',cap('envOn','Env','VCA Envelope')+cap('gate','Gate','VCA Gate'))+slider('level','Level'),'vca')+
 unit('ENV',slider('attack','A')+slider('decay','D')+slider('sustain','S')+slider('release','R'),'env')+
 unit('Chorus',stack('Mode',cap('c0','Off','Chorus uit','light')+cap('c1','I','Chorus I','orange')+cap('c2','II','Chorus II','orange'))+slider('chorus','Mix'),'chorus')
const memory=group('Key assign',cap('poly1','Poly 1','Poly 1 · vrije stemmen')+cap('poly2','Poly 2','Poly 2 · hergebruik dezelfde noot')+cap('poly3','Uni','Unison · zes stemmen samen'),'assign')+
 `<div id="screen"><div id="program">--</div><div><span id="screenTag">Patch</span><strong id="patchName"></strong></div></div>`+
 group('Bank',groups.map(n=>cap('bank'+n,n,n==='U'?'Eigen klanken':'Bank '+n,'turquoise')).join(''),'banks')+
 group('Patch number',seq(8).map(i=>cap('slot'+i,i+1,'Klank '+(i+1),'light')).join(''),'patches')+
 group('Memory',cap('manual','Manual','Activeer de Juno-106 met de huidige schuifstanden')+cap('write','Write','Bewaar een eigen klank','orange'),'memory')
const wheel=`<div class="perform">
  <div class="octave"><button id="down" aria-label="Octaaf omlaag" title="Octaaf omlaag (Z)">−</button><output id="octave"></output><button id="up" aria-label="Octaaf omhoog" title="Octaaf omhoog (X)">+</button></div>
  <div class="playBtns">${cap('hold','Hold','Noten vasthouden')}${cap('boost','LFO','Vibrato zolang je ingedrukt houdt')}</div>
  <label>Portamento<input type="range" min="0" max="100" step="1" data-fader="portamento" aria-label="Portamento"></label>
  <label>Bender<input type="range" id="bend" min="-100" max="100" value="0" step="1" aria-label="Pitch bend"></label>
 </div>`
const sequencer=`<section class="seq" aria-label="Juno-sequencer">
 <div class="tools">
  <strong id="bar"></strong>
  <label>Akkoord <select id="chord" aria-label="Akkoord van deze maat">${Object.keys(chords).map(c=>`<option>${c}</option>`).join('')}</select></label>
  <button id="hear" aria-label="Beluister akkoord" title="Beluister het akkoord">${wave('M1 5h4L10 1v11l-5-4H1zM14 3q4 3.5 0 7m4-9q6 5.5 0 11')}</button>
  <label>Duur <select id="length" aria-label="Nootduur in stappen">${[0,.5,1,2,4,8,16].map(d=>`<option value="${d}">${d?d===.5?'½ stap':d===1?'1 stap':d+' stappen':'Auto'}</option>`).join('')}</select></label>
  <span class="gap"></span>
  <button id="record"><i></i>Inspelen</button>
  <button id="rest" hidden>Rust</button>
  <button id="clear" title="Wis de 16 Juno-stappen van deze maat">Wis maat</button>
 </div>
 <div id="steps">${seq(16).map(i=>`<button data-index="${i}"><small>${nn(i+1)}</small><b></b></button>`).join('')}</div>
 <div class="hint"><span id="tip" role="status"></span><span class="keysHelp">A – K &nbsp; toetsen &nbsp; · &nbsp; Z / X &nbsp; octaaf &nbsp; · &nbsp; Spatie &nbsp; solo</span></div>
</section>`
function build(){
 return `<link rel="stylesheet" href="./106/machine.css">
 <main aria-label="Virtuele Juno-106">
  <div class="face">
   <header><img src="./106/wordmark.svg" alt="Roland"><i></i><h1><span>Polyphonic Synthesizer</span> JUNO-106</h1></header>
   <div class="pages" role="group" aria-label="Bedieningspaneel">
    <button aria-pressed="true" data-page="osc">DCO</button>
    <button aria-pressed="false" data-page="filter">Filter</button>
    <button aria-pressed="false" data-page="amp">VCA / ENV</button>
    <button aria-pressed="false" data-page="fx">LFO / FX</button>
   </div>
   <div id="rack" data-page="osc">${rack}</div>
   <div id="memory">${memory}</div>
  </div>
  <div id="lower">${wheel}<div id="keyboard" role="group" aria-label="Klavier"></div></div>
 </main>
 ${sequencer}`
}
const pressed=(el,on)=>el.setAttribute('aria-pressed',String(!!on))
const config=s=>({...manual,...s.juno})
function keyboard(root,api,record,report){
 const el=id=>root.getElementById(id),kbd=el('keyboard')
 let octave=4,short=false,holding=false,destroyed=false,starting=false,ready=false
 let sounding=[],queue=[],bend=0,boost=0,tiles=[],lights=[],flash=[],timer
 const held=new Map(),latched=new Set(),writing=new Set()
 const settings=()=>({patch:config(api.read()),gain:.75*api.read().master*.013})
 const post=m=>{
  if(destroyed)return
  if(ready){api.keys(m);return}
  queue.push(m)
  if(starting)return
  starting=true
  api.startKeys().then(()=>{
   if(destroyed)return
   ready=true
   for(const msg of queue)api.keys(msg)
   queue=[]
  }).catch(()=>{
   starting=false;queue=[];report('Audio kon niet starten. Probeer opnieuw in een nieuw tabblad.')
  })
 }
 function light(){
  const notes=[...sounding,...latched,...held.values(),...flash]
  for(const old of lights)if(!notes.includes(old))tiles[old]?.classList.remove('lit')
  for(const n of notes)tiles[n]?.classList.add('lit')
  lights=notes
 }
 function play(notes,duration=.48){
  post({on:notes,...settings(),duration,bend,boost})
  flash=notes;light();clearTimeout(timer)
  timer=setTimeout(()=>{flash=[];light()},duration*1000)
 }
 function down(id,n){
  if(held.has(id))return
  const repeat=[...held.values()].includes(n)
  held.set(id,n);latched.delete(n)
  if(writing.size<6)writing.add(n)
  if(!repeat)post({on:[n],...settings(),bend,boost})
  light()
 }
 function up(id){
  const n=held.get(id)
  if(n==null)return
  held.delete(id)
  if(![...held.values()].includes(n)){
   if(holding)latched.add(n)
   else post({off:n})
  }
  if(!held.size){
   if(writing.size)record([...writing].sort((a,b)=>a-b))
   writing.clear()
  }
  light()
 }
 function panic(){
  held.clear();latched.clear();writing.clear();flash=[];sounding=[];holding=false
  el('bend').value=0;bend=0;boost=0
  pressed(el('boost'),false);pressed(el('hold'),false)
  if(ready)post({panic:true})
  else queue=[]
  light()
 }
 function paintKeys(){
  let idx=0
  const start=short?12*(octave+1):octave===6?48:36,length=short?25:61,white=short?15:36
  kbd.innerHTML=seq(length).map(i=>{
   const n=i+start,black=[1,3,6,8,10].includes(n%12)
   const left=black?idx-.305:idx++
   const letter=hotkeys[n-(octave+1)*12]?.toUpperCase()
   return `<button class="key ${black?'black':'white'}" data-n="${n}" style="width:${(black?.61:1)*100/white}%;left:${left*100/white}%" aria-label="Speel ${note(n)}" title="${note(n)}">${letter?'<b>'+letter+'</b>':n%12?'':'<span>'+note(n)+'</span>'}</button>`
  }).join('')
  tiles=[]
  for(const key of kbd.querySelectorAll('.key')){
   tiles[+key.dataset.n]=key
   key.onclick=e=>{
    if(e.detail!==0)return
    const n=+key.dataset.n
    play([n]);record([n])
   }
  }
  light()
  el('octave').textContent='C'+octave
  el('down').disabled=octave<=2;el('up').disabled=octave>=6
 }
 function transpose(amount){
  panic()
  octave=Math.min(6,Math.max(2,octave+amount))
  paintKeys()
 }
 const resize=new ResizeObserver(([entry])=>{
  const small=entry.contentRect.width<780
  if(short!==small){short=small;paintKeys()}
 })
 resize.observe(kbd)
 kbd.onpointerdown=e=>{
  if(e.button!==0)return
  const k=e.target.closest('.key')
  if(!k)return
  e.preventDefault()
  kbd.setPointerCapture(e.pointerId)
  down(e.pointerId,+k.dataset.n)
 }
 kbd.onpointermove=e=>{
  if(!kbd.hasPointerCapture(e.pointerId))return
  const key=root.elementFromPoint(e.clientX,e.clientY)?.closest('.key')
  if(!key)return
  const n=+key.dataset.n
  if(held.get(e.pointerId)!==n){up(e.pointerId);down(e.pointerId,n)}
 }
 kbd.onlostpointercapture=kbd.onpointerup=kbd.onpointercancel=e=>up(e.pointerId)
 el('down').onclick=()=>transpose(-1);el('up').onclick=()=>transpose(1)
 el('hold').onclick=()=>{
  holding=!holding;pressed(el('hold'),holding)
  if(!holding){
   for(const n of latched)post({off:n})
   latched.clear();light()
  }
 }
 const lever=el('bend')
 lever.oninput=()=>{bend=lever.value/100;if(ready)post({bend})}
 lever.onchange=lever.onpointerup=lever.onpointercancel=lever.onblur=()=>{lever.value=0;lever.oninput()}
 const vibrato=on=>{boost=+on;pressed(el('boost'),on);if(ready)post({boost})}
 el('boost').onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);vibrato(true)}
 el('boost').onlostpointercapture=()=>vibrato(false)
 el('boost').onkeydown=e=>{if(e.key==='Enter')vibrato(true)}
 el('boost').onkeyup=()=>vibrato(false)
 window.addEventListener('blur',panic)
 paintKeys()
 return {
  play,panic,reset:()=>writing.clear(),
  illuminate(notes){sounding=notes;light()},
  configure(){
   if(ready||starting)post(settings())
  },
  keys(e){
   const letter=e.key.toLowerCase(),idx=hotkeys.indexOf(letter)
   if(e.repeat||e.isComposing)return
   if(letter==='z'||letter==='x'){e.preventDefault();transpose(letter==='x'?1:-1)}
   if(idx<0||letter.length!==1)return
   e.preventDefault()
   down(e.code||letter,12*(octave+1)+idx)
  },
  up(e){up(e.code||e.key.toLowerCase())},
  destroy(){
   window.removeEventListener('blur',panic);resize.disconnect();clearTimeout(timer)
   if(ready)post({stop:true})
   destroyed=true;queue=[]
  }
 }
}
export function mount106(root,api){
 root.innerHTML=build()
 const el=id=>root.getElementById(id),all=q=>Array.from(root.querySelectorAll(q))
 const pages=all('.pages button')
 for(const button of pages)button.onclick=()=>{
  el('rack').dataset.page=button.dataset.page
  for(const other of pages)pressed(other,button===other)
 }
 const steps=all('#steps button'),faders=all('[data-fader]')
 const track=()=>api.read().juno,pattern=()=>api.read().bars[api.bar()].juno
 const program=()=>track().program??-1
 const slot=n=>n<16?factory[n]:api.read().junoBank?.[n-16]
 let bank=Math.max(0,Math.floor(program()/8)),armed=false,recording=false,step=0,live=-1
 let lastBar=api.bar(),message='',timer,wet=65,priorProgram=program()
 const btn=(id,on)=>pressed(el(id),on)
 const keys=keyboard(root,api,record,report)
 function tip(){
  el('tip').textContent=message||(armed?'Kies 1–8 om deze klank in bank U te bewaren. Write annuleert.':
   recording?'Stap '+nn(step+1)+' · Speel een noot of akkoord. Laat los voor de volgende stap.':
   track().model!=='106'?'Kies een klank of beweeg een schuif om de Juno-106 op dit spoor te gebruiken.':
   'Klik voor een slag, accent of rust. Inspelen legt je eigen noten vast.')
 }
 function report(m){
  clearTimeout(timer);message=m;tip()
  timer=setTimeout(()=>{message='';tip()},3400)
 }
 function updatePattern(){
  const p=pattern()
  el('bar').textContent='Maat '+nn(api.bar()+1)
  el('chord').value=p.chord
  el('length').value=p.length||0
  btn('record',recording)
  el('rest').hidden=!recording
  steps.forEach((b,k)=>{
   const v=p.pattern[k],own=p.notes?.[k],ns=notesAt(p,k)
   const label='Stap '+(k+1)+' · '+(v?(v===2?'accent':'slag')+' · '+ns.map(note).join(' '):'rust')
   b.title=label;b.setAttribute('aria-label',label)
   pressed(b,v);b.dataset.velocity=v
   b.lastElementChild.textContent=v?(own?note(ns[0])+(ns.length>1?' +'+(ns.length-1):''):p.chord):'–'
   b.classList.toggle('writing',recording&&k===step)
   b.classList.toggle('custom',!!v&&!!own)
  })
  tip()
 }
 function paintFader(node,p){
  const k=node.dataset.fader,v=p[k],txt=format(k,v)
  node.value=v
  node.setAttribute('aria-valuetext',txt);node.title=labelled[k]+' · '+txt
  if(k!=='portamento'){
   node.parentNode.style.setProperty('--pos',v/+node.max)
   node.parentNode.querySelector('output').textContent=txt
  }
 }
 function updateMemory(p){
  const n=program(),patch=n>=0?slot(n):null
  const label=patch?groups[Math.floor(n/8)]+(n%8+1):'– –'
  const changed=patch&&Object.keys(manual).some(k=>patch.sound[k]!==p[k])
  el('program').textContent=armed?'U ?':label
  el('screenTag').textContent=armed?'Write':track().model==='106'?'Patch'+(changed?' •':''):'Touché'
  el('patchName').textContent=armed?'Kies 1–8':patch?.name||(track().model==='106'?'Manual':'Studio')
  btn('manual',!patch&&track().model==='106')
  btn('write',armed)
  for(const [idx,name] of groups.entries())btn('bank'+name,bank===idx)
  for(let i=0;i<8;i++){
   const j=bank*8+i,b=el('slot'+i),item=slot(j)
   const name=groups[bank]+(i+1)+' · '+(item?.name||'Leeg')
   b.title=armed?'Bewaar als U'+(i+1):name
   b.setAttribute('aria-label',b.title);b.disabled=!item&&!armed
   pressed(b,n===j&&!armed)
  }
 }
 function sync(){
  if(lastBar!==api.bar()){
   keys.reset();step=0;lastBar=api.bar();tick(-1)
  }
  if(priorProgram!==program()){
   priorProgram=program();bank=Math.max(0,Math.floor(priorProgram/8));armed=false
  }
  const p=config(api.read())
  if(p.chorus)wet=p.chorus
  for(const f of faders)paintFader(f,p)
  for(const i of [4,8,16])btn('r'+i,p.range===i)
  for(const k of ['saw','pulse','gate','autoPWM'])btn(k,p[k])
  el('autoPWM').textContent=p.autoPWM?'LFO':'Man'
  btn('envOn',!p.gate);btn('plus',!p.invert);btn('minus',p.invert)
  for(const i of [1,2,3])btn('poly'+i,p.assign===i)
  for(const i of [0,1,2])btn('c'+i,(p.chorus?p.mode:0)===i)
  updateMemory(p);updatePattern();keys.configure()
 }
 function patch(values,key){
  api.change(s=>s.juno={...config(s),...values},key)
  sync()
 }
 function hearChord(notes=chords[pattern().chord],time=.45){
  keys.play(notes,time)
 }
 function load(i){
  if(armed){
   const keep={...config(api.read())}
   delete keep.program
   api.change(s=>{
    s.junoBank??=Array(8).fill(null)
    s.junoBank[i]={name:'Eigen klank '+(i+1),sound:keep}
    s.juno={...keep,program:16+i}
   })
   armed=false;sync();report('U'+(i+1)+' bewaard. Sla je project op om deze klank te behouden.')
   return
  }
  const index=bank*8+i,item=slot(index)
  if(!item)return
  message=''
  patch({...item.sound,program:index})
  if(!api.run())hearChord()
 }
 el('manual').onclick=()=>{armed=false;patch({program:-1});if(!api.run())hearChord()}
 el('write').onclick=()=>{
  armed=!armed;message=''
  bank=armed?2:Math.max(0,Math.floor(program()/8))
  updateMemory(config(api.read()));tip()
 }
 groups.forEach((name,i)=>el('bank'+name).onclick=()=>{
  armed=false;message='';bank=i;updateMemory(config(api.read()));tip()
  if(bank===2&&!api.read().junoBank?.some(Boolean))report('Bank U is leeg. Gebruik Write en een nummer om een klank te bewaren.')
 })
 seq(8).forEach(i=>el('slot'+i).onclick=()=>load(i))
 for(const i of [4,8,16])el('r'+i).onclick=()=>patch({range:i})
 for(const i of [0,1,2])el('c'+i).onclick=()=>patch(i?{chorus:wet,mode:i}:{chorus:0})
 for(const i of [1,2,3])el('poly'+i).onclick=()=>{keys.panic();patch({assign:i})}
 for(const k of ['pulse','saw','autoPWM'])el(k).onclick=()=>patch({[k]:!config(api.read())[k]})
 for(const [id,k,v] of [['plus','invert',false],['minus','invert',true],['envOn','gate',false],['gate','gate',true]])el(id).onclick=()=>patch({[k]:v})
 for(const f of faders){
  const k=f.dataset.fader
  f.oninput=()=>{
   const value=+f.value
   api.change(s=>s.juno={...config(s),[k]:value},'juno106'+k)
   const p=config(api.read())
   if(k==='chorus'){
    if(value)wet=value
    for(const i of [0,1,2])btn('c'+i,(value?p.mode:0)===i)
   }
   paintFader(f,p);updateMemory(p);keys.configure();tip()
  }
  f.ondblclick=()=>{f.value=manual[k];f.oninput()}
 }
 function edit(fn){
  api.change((s,i)=>{
   const p=s.bars[i].juno
   fn(p)
   if(s.juno.model!=='106'&&p.notes&&Object.keys(p.notes).length)s.juno=config(s)
  })
  updateMemory(config(api.read()))
  updatePattern()
 }
 function record(ns){
  if(!recording)return
  const k=step
  if(++step>=16){step=0;recording=false}
  edit(p=>{
   p.pattern[k]=ns?1:0
   if(ns){p.notes??={};p.notes[k]=ns}
   else if(p.notes)delete p.notes[k]
  })
 }
 el('record').onclick=()=>{
  keys.reset();step=0;recording=!recording;message='';armed=false
  updateMemory(config(api.read()));updatePattern()
 }
 el('rest').onclick=()=>{keys.reset();record(null)}
 el('clear').onclick=()=>{
  keys.panic();step=0
  edit(p=>{p.pattern.fill(0);delete p.notes})
 }
 el('chord').onchange=e=>{
  edit(p=>p.chord=e.target.value)
  if(!api.run())hearChord()
 }
 el('hear').onclick=()=>hearChord()
 el('length').onchange=e=>edit(p=>p.length=+e.target.value)
 steps.forEach((b,k)=>b.onclick=e=>{
  if(recording&&!e.shiftKey){keys.reset();step=k;updatePattern();return}
  edit(p=>{
   const v=p.pattern[k]=e.shiftKey?(p.pattern[k]===2?1:2):(p.pattern[k]+1)%3
   if(!v&&p.notes)delete p.notes[k]
  })
  const p=pattern()
  if(!api.run()&&p.pattern[k])hearChord(notesAt(p,k),Math.min(1.7,(p.length||(p.pattern[k]===2?1.88:.77))*15/api.read().bpm))
 })
 function tick(k){
  if(k===live)return
  steps[live]?.classList.remove('play');steps[k]?.classList.add('play');live=k
  const p=pattern()
  keys.illuminate(k>=0&&p.pattern[k]?notesAt(p,k):[])
 }
 sync()
 return {sync,tick,keys:keys.keys,up:keys.up,destroy(){clearTimeout(timer);keys.destroy()}}
}
