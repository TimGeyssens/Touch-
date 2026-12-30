// Stable WAV IDs are saved in .touche projects. A cut inherits the release
// and local artwork of the recording it came from. See docs/covers.md.
export const records=[
 {id:'tenente',artist:'Pino D’Angiò',title:'Perdoni tenente',release:'Album · …Balla!',bars:4,bpm:124,key:'A9'},
 {id:'chic',artist:'Chic',title:'Soup for One',release:'Soundtrack · Soup for One',bars:8,bpm:126,key:'B♭ min'},
 {id:'discoshy',artist:'Gianni Riso',title:'Disco Shy',release:'Single · Disco Shy',bars:8,bpm:120},
 {id:'elysees',artist:'Bob Sinclar',title:'I Feel For You (edit)',release:'Single · I Feel For You',bars:8,bpm:130,key:'E♭ min'},
 {id:'getitright',artist:'Aretha Franklin',title:'Get It Right',release:'Album · Get It Right',bars:8,bpm:126}
]
export const italo=[
 {id:'risobass',record:'discoshy',title:'Basbreak',bars:2},
 {id:'risobrass',record:'discoshy',title:'Blazers',bars:4},
 {id:'risostrings',record:'discoshy',title:'Strijkers',bars:1},
 {id:'risocoro',record:'discoshy',title:'Koor',bars:1},
 {id:'pinoguitar',record:'tenente',title:'Slaggitaar',bars:4},
 {id:'pinowah',record:'tenente',title:'Wah-bas',bars:1}
]
const releases=new Map(records.map(r=>[r.id,r]))
const takes=[...records,...italo]
const byId=new Map(takes.map(t=>[t.id,t]))
export function releaseFor(id){
 const take=byId.get(id)
 return take&&releases.get(take.record||id)
}
// Keep release metadata out of the editable project and out of old saves.
export const library=takes.map(({id,title,bars})=>({id,name:releaseFor(id).artist+' · '+title,bars}))
export function sampleMeta(sample){
 const r=releaseFor(sample.id)
 const tone=r?.key||(sample.id==='soleil'?'B♭ min':'')
 const bpm=r?.bpm??(sample.id==='soleil'?126:124)
 return [sample.id==='custom'?'Eigen audio':bpm+' BPM',tone,sample.bars+(sample.bars===1?' bar':' bars')].filter(Boolean).join(' · ')
}
