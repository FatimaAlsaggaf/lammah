import React,{useId} from 'react';
export function ParticipationMedal({level=1,locked=false,className=''}:{level?:number;locked?:boolean;className?:string}){
const id=useId().replace(/[^a-zA-Z0-9]/g,'');
const tones=[['#F0C8A5','#A76840','#75462D'],['#F1F0FA','#A4ABC4','#727B96'],['#FFE8C4','#C69150','#906439'],['#DED9FF','#7163C2','#40368B']];
const [light,mid,dark]=tones[Math.max(0,Math.min(3,level-1))];
return <svg viewBox="0 0 104 124" aria-hidden="true" className={className} style={{filter:locked?'grayscale(.85) opacity(.48)':'drop-shadow(0 5px 5px rgba(51,37,67,.17))'}}>
<defs><linearGradient id={id+'m'} x1="0" y1="0" x2="1" y2="1"><stop stopColor={light}/><stop offset=".44" stopColor={mid}/><stop offset=".67" stopColor={light}/><stop offset="1" stopColor={dark}/></linearGradient><linearGradient id={id+'r'} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#8580CE"/><stop offset="1" stopColor="#3B327D"/></linearGradient><radialGradient id={id+'c'}><stop stopColor={light}/><stop offset="1" stopColor={mid}/></radialGradient></defs>
<path d="M23 3h23l13 36-21 10zM58 3h23L65 49 45 39z" fill={'url(#'+id+'r)'}/>
<path d="M30 3h5l13 35-4 5zM70 3h5L61 43l-4-5z" fill="#DDD8F8" opacity=".65"/>
<rect x="43" y="32" width="18" height="15" rx="4" fill={dark}/>
<circle cx="52" cy="78" r="39" fill={'url(#'+id+'m)'} stroke={dark} strokeWidth="1.5"/>
{Array.from({length:24},(_,i)=>i*15).map(a=><path key={a} d="M52 41v4" stroke={dark} strokeWidth="1.4" opacity=".62" transform={'rotate('+a+' 52 78)'}/>)}
<circle cx="52" cy="78" r="32" fill={'url(#'+id+'c)'} stroke={light} strokeWidth="2"/>
<circle cx="52" cy="78" r="28" fill="none" stroke={dark} strokeWidth=".7" opacity=".6"/>
<path d="M52 56l6.2 13 14.4 2-10.5 10 2.5 14.2L52 88.5 39.4 95l2.5-14.2-10.5-10 14.4-2z" fill={dark} opacity=".82" stroke={light} strokeWidth="1.5" strokeLinejoin="round"/>
<path d="M29 86c3 9 11 16 19 18M75 86c-3 9-11 16-19 18" fill="none" stroke={dark} strokeWidth="1.8" strokeLinecap="round"/>
</svg>}
