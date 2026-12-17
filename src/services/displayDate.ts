/** Formats dates for the Arabic portal without changing stored ISO values. */
export function displayDate(value?:string){
 if(!value)return '—';
 const iso=value.match(/^\d{4}-\d{2}-\d{2}/)?.[0];if(!iso)return value;
 const date=new Date(iso+'T12:00:00+03:00');if(!Number.isFinite(date.getTime()))return value;
 return new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Riyadh'}).format(date);
}
export function displayDateTime(value?:string){
 if(!value)return '—';
 const time=value.match(/T(\d{2}:\d{2})/)?.[1];return displayDate(value)+(time?' · '+time:'');
}
