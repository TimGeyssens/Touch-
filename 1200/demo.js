import {pronto} from '../pronto.js'
import {program,putSteps} from './voice.js'

// Open an independent demo so the original project and local saves stay intact.
export function spDemo(){
 const s=pronto()
 s.name='Pronto, Amore · SP-1200'
 s.sample.sp=program()
 const hit=(bar,events)=>{
  const seq=Array(16).fill(-1)
  for(const [step,pad] of events)seq[step-1]=pad
  putSteps(s,bar-1,seq)
 }
 hit(17,[[1,0],[7,8],[9,1],[15,9]])
 hit(18,[[1,2],[5,10],[9,3],[13,11],[15,11]])
 hit(19,[[1,4],[9,5],[15,21]])
 hit(20,[[1,6],[7,14],[9,7],[13,15],[15,15],[16,15]])
 return s
}
