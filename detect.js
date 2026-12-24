// A 200 Hz energy-onset envelope makes beat detection independent of timbre.
// Only inspect the first 32 s. Reward complete loops at a plausible tempo.
export function suggestLoop(audio,tempo){
 const x=audio[0],duration=x.length/44100,N=Math.min(6400,Math.floor(duration*200))
 const env=new Float32Array(N)
 let last=0,max=0
 for(let i=0;i<N;i++){
  let rms=0
  for(let j=Math.floor(i*220.5);j<Math.floor((i+1)*220.5);j+=2)rms+=x[j]*x[j]
  rms=Math.sqrt(rms)
  env[i]=Math.max(0,rms-last);last=rms*.8+.2*last;max=Math.max(max,env[i])
 }
 let first=env.findIndex(v=>v>max*.18)
 if(first<0)first=0
 function corr(lag){
  let sum=0
  const p=Math.floor(lag),f=lag-p
  for(let j=p+1;j<N;j++)sum+=env[j]*(env[j-p]*(1-f)+env[j-p-1]*f)
  return sum/(N-p+60)
 }
 let score=0,bpm=tempo
 for(let t=800;t<=1650;t++){
  const n=t/10,l=12000/n
  const value=(corr(l)+.57*corr(l*2)+.36*corr(l*4)+.19*corr(l*.5))*(1+.58*Math.exp(-((n-tempo)**2)/410))
  if(value>score){bpm=n;score=value}
 }
 const sizes=[1,2,4,8]
 const closest=sizes.find(v=>Math.abs(duration*bpm/(240*v)-1)<.046)||sizes.find(v=>Math.abs(duration*tempo/(240*v)-1)<.046)
 if(closest)return {from:0,to:duration,bars:closest,bpm:+(240*closest/duration).toFixed(1)}
 bpm=Math.round(bpm)
 const from=Math.min(Math.max(0,first*.005-.004),duration*.75)
 const bars=[4,2,1].find(n=>duration-from>=n*240/bpm-.025)||1
 return {from,to:Math.min(duration,from+bars*240/bpm),bpm,bars}
}
