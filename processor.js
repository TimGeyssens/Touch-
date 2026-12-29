import {Studio} from './music.js'
class Processor extends AudioWorkletProcessor{
 constructor(){
  super()
  this.engine=new Studio(sampleRate)
  this.frames=0
  this.port.onmessage=e=>this.engine.command(e.data)
 }
 process(inputs,outputs){
  const [l,r]=outputs[0],v=this.engine
  if(v.run||v.keys){
   const playing=v.run
   v.render(l,r)
   if(!playing)return true
   this.frames+=l.length
   if(!v.run||this.frames>sampleRate/40){
    this.port.postMessage([v.pos,v.meterL,v.meterR,v.run,v.serial,v.sweep.pole.meter(),v.vocoder.meter(),v.compressor.meter(),v.desk.meter()])
    this.frames=0
   }
  }
  return true
 }
}
registerProcessor('touche',Processor)
