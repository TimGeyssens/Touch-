import {copyCurves,pasteCurves} from './automation.js'
import {barPattern,writeBar} from './music.js'
import {copySample,pasteSample} from './1200/voice.js'

export const ALL=-1,FILTER=5
function check(s,start,n){
 if(!Number.isInteger(start)||start<0||!Number.isInteger(n)||n<1||start+n>s.span*16)
  throw RangeError('Deze selectie past niet in de track.')
}
// Freeze what plays here, including the loop offset and automatic fills.
// Global patches, routing and the mixer stay shared with the rest of the song.
export function copyRange(s,lane,from,length){
 check(s,from,length)
 if(!Number.isInteger(lane)||lane<ALL||lane>FILTER)throw RangeError('Onbekend spoor.')
 const lanes=lane===ALL?[0,1,2,3,4]:lane===FILTER?[]:[lane]
 const frames=Array.from({length},(_,i)=>{
  const at=from+i,b=s.bars[at]
  const parts=lanes.map(track=>({track,enabled:s.clips[track][at],value:barPattern(s,track,at)}))
  return {parts,curves:copyCurves(b,lane),sample:lanes.includes(0)?copySample(s,at):null,
   fx:lane===ALL||lane===FILTER?structuredClone({filter:b.filter,sweep:b.sweep,poleSteps:b.poleSteps}):null}
 })
 return {lane,from,length,frames}
}
export function pasteRange(s,copy,to,times=1){
 if(!Number.isInteger(times)||times<1)throw RangeError('Ongeldig aantal herhalingen.')
 check(s,to,copy.length*times)
 for(let i=0;i<times*copy.length;i++){
  const at=to+i,frame=copy.frames[i%copy.length],b=s.bars[at]
  for(const {track,enabled,value} of frame.parts){
   writeBar(s,track,at,value)
   s.clips[track][at]=enabled
  }
  pasteCurves(b,copy.lane,frame.curves)
  if(frame.sample)pasteSample(s,at,frame.sample)
  if(frame.fx)for(const [key,value] of Object.entries(frame.fx)){
   if(value===undefined)delete b[key]
   else b[key]=structuredClone(value)
  }
 }
}
