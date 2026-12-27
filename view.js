import {active as spActive,position as spPosition} from './1200/voice.js'
import {drumHit,notesAt,sliceAt,library} from './music.js'
export const $=(q,root=document)=>root.querySelector(q),all=(q,root=document)=>Array.from(root.querySelectorAll(q))
export const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
export const pad=n=>String(n).padStart(2,'0')
export const pretty=n=>pad(Math.floor(n/60))+':'+pad(Math.floor(n%60))
export const textSafe=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
export const colors=['#ffbf57','#ff7759','#bb9efb','#77baff','#fa92b8','#f4d3a9']
export const names=['Disco Sample','TR-909','Juno-106','TB-303','Vocal']
export const symbols=['wave','drum','keys','bass','mic']
export const parts=['Intro','Groove','Break','Drop']
let speech
export function voiceWave(data){speech=data}
const paths={
 mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0ZM5 11v1a7 7 0 0 0 14 0v-1M12 19v3M9 22h6',
 expand:'M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6',
 shrink:'M4 10h6V4M14 4v6h6M20 14h-6v6M10 20v-6H4',
 headphones:'M3 15v-3a9 9 0 0 1 18 0v3M5 13h2v8H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2ZM19 13h-2v8h2a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2Z',
 left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4.5 16H4q-1.5 0-1.5-2V4.5q0-2 2-2H14q2 0 2 2V5"/>',
 paste:'M8 5H5q-1 0-1 2v13q0 1 1 1h14q1 0 1-1V7q0-2-1-2h-3M8 3h8v4H8zM8 12h8m-8 4h6',
 pencil:'M3 21l4.8-.9L21 6.9l-3.9-3.9L3.9 16.2 3 21ZM14 6l4 4',
 cursor:'M4 3l16.5 9.5-7.5 1-3.5 7z',
 follow:'M3 7l5 5-5 5M21 7l-5 5 5 5M12 3v18',
 play:'<path d="M5 4a1.6 1.6 0 0 1 2.45-1.35l13.1 8a1.6 1.6 0 0 1 0 2.7l-13.1 8A1.6 1.6 0 0 1 5 20Z" fill="currentColor" stroke="none"/>',
 pause:'<rect x="5" y="3" width="5" height="18" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="3" width="5" height="18" rx="1" fill="currentColor" stroke="none"/>',
 prev:'M5 5v14m14-13L9 12l10 6z',stop:'<rect x="4" y="4" width="16" height="16" rx="2.4" stroke="none" fill="currentColor"/>',
 loop:'M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h14m-13 8-4 4 4 4m14-9v2a3 3 0 0 1-3 3H4',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',down:'m6 9 6 6 6-6',
 undo:'M3 5v6h6M3 11l4-4a8 8 0 1 1-1 10',redo:'M21 5v6h-6m6 0-4-4a8 8 0 1 0 1 10',
 save:'M5 3h12l4 4v12q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM7 21v-8h10v8M8 3v5h7V3',download:'M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
 upload:'M12 16V3M7 8l5-5 5 5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
 tracks:'M3 4h13v3H3zM8 10.5h13v3H8zM3 17h10v3H3z',
 sliders:'M3 6h4m4 0h10M3 12h11m4 0h3M3 18h6m4 0h8M7 4v4m4 8v4m5-10v4',
 automation:'<circle cx="4" cy="16" r="2"/><circle cx="12" cy="7" r="2"/><circle cx="20" cy="14" r="2"/><path d="m5.4 14.5 5.2-6m3 0 5 4"/>',
 help:'<circle cx="12" cy="12" r="9.5"/><path d="M9.3 9a2.8 2.8 0 1 1 4.4 2.3C12 12.4 12 12.3 12 14m0 3h.01"/>',
 clock:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',wave:'M2 10v4m4-8v12m4-16v20m4-14v8m4-11v14m4-9v4',
 drum:'<rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" fill="currentColor"/>',
 keys:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M8.6 20v-7m6.8 7v-7M7.4 4v9h2.5V4m4.2 0v9h2.5V4" fill="currentColor"/>',
 bass:'M2 13c3 0 3-9 6-9s3 16 7 16 4-9 7-9',
 power:'M12 2v10M6.3 5.4a9 9 0 1 0 11.4 0',
 vol:'M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
 yt:'<rect x="0" y="4" width="24" height="16" rx="5" fill="#ff3a38" stroke="none"/><path d="M10 8l6 4-6 4z" fill="#fff" stroke="none"/>',
 reverse:'M11 5v14L2 12zM22 5v14l-9-7z',scissors:'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8 8l13 13M8 16 21 3"/>',
 shuffle:'M3 6h3c6 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
 close:'M5 5l14 14m0-14L5 19',trash:'M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7',
 folder:'M2 5h8l2 3h10v12H2z',plusBox:'M3 3h18v18H3zM7 12h10M12 7v10',
 note:'M9 18V5l12-2v13M9 9l12-2M9 18a3.5 2.7 0 1 1-7 0 3.5 2.7 0 0 1 7 0m12-2a3.5 2.7 0 1 1-7 0 3.5 2.7 0 0 1 7 0',
 disc:'<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="2.8"/><path d="M6 12a6 6 0 0 1 6-6m0 12a6 6 0 0 0 6-6"/>',
 record:'<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="5" fill="currentColor"/>'
}
export function icon(name){
 const d=paths[name]
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(d.startsWith('<')?d:'<path d="'+d+'"/>')+'</svg>'
}
export function fillIcons(){all('i[data-i]').forEach(i=>i.innerHTML=icon(i.dataset.i))}
// Art follows the recording rather than the project using it. See covers.md.
const releases=new Map([
 ['tenente','Album · …Balla!'],
 ['chic','Soundtrack · Soup for One'],
 ['discoshy','Single · Disco Shy'],
 ['elysees','Single · I Feel For You'],
 ['getitright','Album · Get It Right']
])
export function sleeveFor(sample){
 const id=sample.id==='custom'?sample.sourceId:sample.id
 const record=library.find(item=>item.id===id)
 if(!record||!releases.has(id))return null
 return {id,name:record.name,release:releases.get(id),src:'./covers/'+id+'.webp'}
}
function fillSleeve(slot,sample,open){
 const art=sleeveFor(sample)
 const id=art?.id||''
 if(slot.dataset.record===id)return
 slot.dataset.record=id
 slot.innerHTML=icon('disc')
 if(!art)return
 const disc=slot.firstElementChild,button=document.createElement('button'),img=new Image()
 button.type='button'
 button.title='Hoes vergroten'
 button.setAttribute('aria-label','Hoes vergroten van '+art.name)
 button.setAttribute('aria-haspopup','dialog')
 button.onclick=()=>open(art)
 img.alt='Platenhoes van '+art.name
 img.onerror=()=>button.replaceWith(disc)
 button.append(img)
 slot.replaceChildren(button)
 img.src=art.src
}
export const picker=(id,options,value,label)=>'<label class="picker"><select id="'+id+'" aria-label="'+label+'">'+options.map(o=>'<option value="'+textSafe(o[0])+'" '+(o[0]==value?'selected':'')+'>'+textSafe(o[1])+'</option>').join('')+'</select><i>'+icon('down')+'</i></label>'
// Both the compact sampler and the SP-1200 use this menu. An archived
// loop can still play in its own project, but is never a selectable preset.
export function fillSamples(select,m,sleeve,open){
 if(sleeve)fillSleeve(sleeve,m,open)
 const {id,name}=m
 if(select.dataset.source===id&&select.value===id&&
   (id!=='custom'||select.selectedOptions[0]?.textContent===name))return
 const options=library.map(item=>new Option(item.name,item.id))
 if(id==='custom')options.unshift(new Option(name,id))
 else if(!library.some(item=>item.id===id)){
  const current=new Option('Projectsample',id)
  current.hidden=current.disabled=true
  options.unshift(current)
 }
 select.replaceChildren(...options)
 select.value=id
 select.dataset.source=id
}
export function sized(canvas){
 const {width:w,height:h}=canvas.getBoundingClientRect()
 const dpr=Math.max(1,Math.min(2,window.devicePixelRatio))
 canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
 const c=canvas.getContext('2d')
 c.scale(dpr,dpr)
 return {c,w,h}
}
export function paintWave(canvas,audio,start=0,end=1,reverse=false,big=false,mask=null,color=colors[0]){
 if(!audio||!canvas)return
 const {c,w,h}=sized(canvas),a=audio[0],N=a.length
 const count=Math.ceil(w/(big?1.6:1.28)),width=w/count,mid=h*.5
 c.fillStyle=color
 // Display energy above and below zero separately so transients stay visible
 // even on compressed material. Sample at most 512 frames per column.
 const peaks=new Float32Array(count*2)
 let top=0
 for(let i=0;i<count;i++){
  const x=reverse?count-1-i:i,ix=Math.floor((start+(end-start)*x/count)*N),last=Math.max(ix+1,Math.min(N,Math.ceil((start+(end-start)*(x+1)/count)*N)))
  const stride=Math.max(1,Math.floor((last-ix)/512))
  let p=0,n=0,ns=0
  for(let j=ix;j<last;j+=stride){
   const v=a[j]
   if(v>0)p+=v*v;else n+=v*v
   ns++
  }
  peaks[i*2]=Math.sqrt(p/ns);peaks[i*2+1]=Math.sqrt(n/ns)
  top=Math.max(top,peaks[i*2],peaks[i*2+1])
 }
 const scale=1/Math.max(.02,top*.92)
 for(let i=0;i<count;i++){
  const up=Math.min(.91,(peaks[i*2]*scale)**1.37),down=Math.min(.91,(peaks[i*2+1]*scale)**1.37)
  c.globalAlpha=mask&&(i/count<mask[0]||i/count>mask[1])?.234:1
  c.fillRect(i*width,mid-up*mid-.55,Math.max(1,width*(big?.83:.84)),(up+down)*mid+1.1)
 }
}
export function drawClips(s,audio,scope=document){
 all('.clip canvas',scope).forEach(canvas=>{
  if(!canvas.clientWidth||!canvas.clientHeight)return
  const [i,cell]=canvas.parentElement.dataset.clip.split('-').map(Number)
  if(i===4){
   const {part,cut}=s.bars[cell].vocal
   const start=part+(cut?.from??0),length=cut?cut.until-cut.at:1
   canvas.style.left=cut?cut.at*100+'%':''
   canvas.style.width=cut?length*100+'%':''
   if(speech)paintWave(canvas,[speech],start/s.vocal.bars,(start+length)/s.vocal.bars,false,false,null,colors[4])
   return
  }
  if(i===0){
   if(!audio)return
   const {w,h,c}=sized(canvas),m=s.sample
   const sp=spActive(m)
   const pieces=sp?1:8/m.bars
   const scratch=document.createElement('canvas'),len=Math.ceil(w*2/pieces)
   scratch.width=len;scratch.height=Math.ceil(h*2)
   const g=scratch.getContext('2d'),src=audio[0]
   g.fillStyle=colors[0]
   for(let p=0;p<pieces;p++){
    g.clearRect(0,0,len,scratch.height)
    const slice=sliceAt(s,cell,cell*pieces+p)
    for(let j=0;j<len;j++){
     let u=(m.reverse?len-1-j:j)/len*2**(m.pitch/12)%1
     const event=sp?spPosition(s,cell,j*16/len):null
     if(sp&&!event)continue
     const idx=Math.floor(sp?event.fraction*src.length:(slice+u)*src.length/8)
     let power=0,mx=0
     for(let k=0;k<64;k++){
      const v=src[(idx+k*3)%src.length]
      power+=v*v;mx=Math.max(mx,Math.abs(v))
     }
     let amp=Math.min(.89,(.012+(power/64)**.74*4.05+mx*.15)*(event?.level??1))
     g.fillRect(j,h*(1-amp),1,h*amp*2)
    }
    c.drawImage(scratch,p*w/pieces,0,w/pieces+.15,h)
   }
   const curve=s.auto&&s.bars[cell].sampleFilter
   if(curve){
    c.beginPath()
    c.strokeStyle='#fff';c.globalAlpha=.91;c.lineWidth=1.6
    const y=n=>3+(1-n*.01)*(h-6)
    c.moveTo(0,y(curve[0]));c.lineTo(w,y(curve[1]));c.stroke();c.globalAlpha=1
   }
   return
  }
  const {c,w,h}=sized(canvas),cw=(w-4)/16
  const {juno,acid}=s.bars[cell]
  c.fillStyle=colors[i]
  for(let k=0;k<16;k++){
   const bar=cell,x=2+k*cw
   if(i===1){
    for(let r=0;r<11;r++){
     const hit=drumHit(s,r,k,bar)
     if(!hit)continue
     c.globalAlpha=hit===2?1:.87
     c.fillRect(x,h*.86-r*h*.077,Math.max(cw*.93,1.55),Math.max(1.7,h*.072))
    }
   }else if(i===2){
    const v=juno.pattern[k]
    if(!v)continue
    for(const n of notesAt(juno,k))c.fillRect(x,h*clamp(.78-(n-53)*.032,.04,.89),cw*(juno.length|| (v===2?2.55:1.43)),Math.max(2,h*.062))
   }else{
    const n=acid.pitch[k]
    if(n===null)continue
    c.globalAlpha=acid.accent[k]?1:.84
    c.fillRect(x,h*(.78-clamp((n+acid.root-31)/16,0,1.23)*.47),cw*(acid.slide[k]?1.45:.87),Math.max(2,h*.084))
   }
  }
 })
}
export function knob(k,label,v){
 return '<div class="knob" role="slider" tabindex="0" data-dial="'+k+'" aria-label="'+label+'" aria-valuemin="0" aria-valuemax="100"><div class="dial"><svg viewBox="0 0 72 72"><circle cx="36" cy="36" r="31" fill="none" stroke="#424448" stroke-width="3.6" stroke-dasharray="146.085 200" stroke-linecap="round" transform="rotate(135 36 36)"/><circle class="arc" cx="36" cy="36" r="31" fill="none" stroke="var(--a)" stroke-width="3.6" stroke-linecap="round" transform="rotate(135 36 36)"/></svg><div class="face"></div><b></b></div><span>'+label+'</span><output>'+v+'%</output></div>'
}
export function dial(el,v){
 el.style.setProperty('--rot',(-135+2.7*v)+'deg')
 $('.arc',el).setAttribute('stroke-dasharray',(v*1.46085)+' 200')
 const val=el.dataset.dial==='filter'?((185*96**(v/100))>=1000?(185*96**(v/100)/1000).toFixed(1)+' kHz':Math.round(185*96**(v/100))+' Hz'):v+'%'
 $('output',el).textContent=val
 el.setAttribute('aria-valuenow',v);el.setAttribute('aria-valuetext',val)
}
