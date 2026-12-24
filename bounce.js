import {sectionsFor} from './addons.js'
import {Studio,songSteps} from './music.js'
self.onmessage=({data:{state,audio,region,voice,preview=null}})=>{
 const rate=44100,v=new Studio(rate)
 const area=sectionsFor(state)[region]
 const seek=16*(preview?.bar??area?.start??0)
 v.command({state,audio,voice,preview,region,seek,run:true,repeat:!!area})
 const frames=Math.round((preview?16:area?area.bars*16:songSteps(state))*rate*15/state.bpm)
 const file=new ArrayBuffer(44+frames*4),d=new DataView(file)
 const tag=(i,str)=>[...str].forEach((a,j)=>d.setUint8(i+j,a.charCodeAt(0)))
 const u32=(i,n)=>d.setUint32(i,n,true),u16=(i,n)=>d.setUint16(i,n,true)
 tag(0,'RIFF');u32(4,36+4*frames);tag(8,'WAVEfmt ');u32(16,16);u16(20,1);u16(22,2)
 u32(24,rate);u32(28,rate*4);u16(32,4);u16(34,16);tag(36,'data');u32(40,4*frames)
 let L=new Float32Array(4096),R=new Float32Array(4096)
 for(let i=0;i<frames;i+=4096){
  v.render(L,R)
  for(let j=0;j<4096&&i+j<frames;j++){
   const k=i+j,fade=region<0&&!preview?Math.min(1,(frames-k)/1200):1
   d.setInt16(44+4*k,L[j]*32766*fade,true)
   d.setInt16(46+4*k,R[j]*32766*fade,true)
  }
  if(i%65536===0)self.postMessage({progress:Math.round(100*i/frames)})
 }
 self.postMessage({file},[file])
}
