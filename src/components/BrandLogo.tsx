import React from 'react';
interface BrandLogoProps {onDark?:boolean;compact?:boolean;size?:'sm'|'md'|'lg';className?:string}
export function BrandLogo({onDark=false,size='md',className=''}:BrandLogoProps){
 return <img src={onDark?'/brand/cxa-logo-white.svg':'/brand/cxa-logo-indigo.svg'} alt="جمعية تجربة العميل" className={'block h-auto shrink-0 object-contain '+(size==='sm'?'w-[112px]':size==='lg'?'w-[180px]':'w-[145px]')+' '+className}/>;
}
