import {manual} from './synth.js'
// Original patches, grouped in two banks of eight.
const patch=(name,settings)=>({name,sound:{...manual,...settings}})
export const factory=[
 patch('French strings',{attack:26,decay:63,release:72,sustain:80,cutoff:53,env:25,sub:11,pwm:68,mode:2,chorus:85,pitch:9,delay:36}),
 patch('Disco stab',{attack:2,decay:39,sustain:14,release:37,cutoff:34,env:76,res:43,sub:29,pwm:52,mode:2}),
 patch('Riviera keys',{saw:false,pwm:69,autoPWM:false,sub:32,env:58,cutoff:42,res:24,decay:64,sustain:28,release:50,chorus:72,level:92}),
 patch('Velvet brass',{attack:19,sustain:53,decay:41,release:32,cutoff:41,env:57,sub:16,mod:3,rate:57,pitch:5,delay:34,res:32}),
 patch('Midnight pad',{attack:46,decay:54,release:77,cutoff:41,sub:18,env:30,sustain:79,res:37,pwm:84,rate:23,mod:19,chorus:91}),
 patch('House organ',{saw:false,pwm:14,autoPWM:false,sub:65,gate:true,env:8,cutoff:42,res:12,key:80,mode:2,chorus:45}),
 patch('Glass pluck',{range:4,attack:0,pwm:75,autoPWM:false,decay:36,release:45,sustain:7,cutoff:28,env:80,res:54,sub:22,noise:4,hpf:2}),
 patch('Lumière',{attack:31,decay:64,sustain:66,release:69,cutoff:76,env:36,invert:true,res:51,mod:10,sub:12,noise:5,chorus:84,mode:2}),
 patch('Metro bass',{range:16,pulse:false,sub:61,cutoff:31,res:42,env:58,decay:40,sustain:36,release:22,hpf:0,chorus:0,assign:2,level:78}),
 patch('Rubber sub',{range:16,saw:false,pwm:16,sub:54,cutoff:28,res:68,env:57,decay:35,release:20,sustain:42,hpf:0,assign:3,portamento:18,chorus:12}),
 patch('Neon lead',{assign:3,portamento:31,cutoff:57,env:30,mod:4,rate:67,pitch:20,delay:34,sub:24,chorus:51,release:29,level:65}),
 patch('Pulse train',{range:4,saw:false,pwm:97,sub:21,rate:54,cutoff:51,env:27,gate:true,mod:12,chorus:32,res:32}),
 patch('Slow motion',{attack:55,decay:83,sustain:79,release:79,cutoff:43,env:37,mod:22,rate:17,pwm:89,noise:8,res:44,mode:2,chorus:88}),
 patch('Vinyl dust',{hpf:2,sub:0,noise:47,cutoff:55,env:25,decay:51,sustain:22,release:47,pitch:16,rate:32,pwm:92,chorus:46}),
 patch('Laser funk',{assign:3,attack:1,decay:41,release:28,sustain:25,cutoff:30,env:75,res:84,sub:6,portamento:13,chorus:17,level:70}),
 patch('Init saw',{pulse:false,sub:0,cutoff:96,res:0,env:0,attack:0,decay:0,sustain:100,release:12,chorus:0,key:0,assign:2})
]
