/** Normalizes provider text for a safe, compact public reply. Only official channels are clickable. */
export function parseAgentReply(input:string){
 let text=input.replace(/\\([\[\]()])/g,'$1');
 const membership=/https?:\/\/(?:www\.)?cxa\.sa\/membership\b/i.test(text);
 const site=/https?:\/\/(?:www\.)?cxa\.sa(?:\/|\b)/i.test(text);
 const contact=/pr@cxa\.sa|https?:\/\/drive\.google\.com/i.test(text);
 // Remove source-only rows and URL markup before rendering. No arbitrary external link is rendered.
 text=text.replace(/^\s*(?:[•*\-]\s*)*(?:\*\*)?(?:المصادر?|رابط المصدر|المراجع)(?:\*\*)?\s*[:：].*$/gmi,'');
 text=text.replace(/\[([^\]\n]*)\]\(\s*(?:https?:\/\/|mailto:)[^\n)]*\)/gi,(_,label:string)=>/المصدر|سياسة الترقية|الموقع|راسل الجمعية|عرض العضويات|https?:|pr@/i.test(label)?'':label);
 text=text.replace(/(?:https?:\/\/|mailto:)[^\s\])<>]+/gi,'').replace(/pr@cxa\.sa/gi,'').replace(/\(\s*(?:المصدر|المراجع)[^)]*\)/g,'').replace(/\[\s*\]|\(\s*\)|[\[\]]{2,}/g,'').replace(/(^|\n)\s*(?:[•*\-]\s*)+(?=\S)/g,'$1• ').replace(/\s*(?:المصدر|رابط المصدر)\s*:\s*$/gm,'').replace(/\n{3,}/g,'\n\n').trim();
 return {text,membership,site:site&&!membership,contact};
}
export function publicAgentReply(input:string){
 const p=parseAgentReply(input);
 const links=[p.membership?'[عرض العضويات](https://cxa.sa/membership)':p.site?'[موقع الجمعية](https://cxa.sa/)':'',p.contact?'[راسل الجمعية](mailto:pr@cxa.sa)':''].filter(Boolean);
 return [p.text,...links].filter(Boolean).join('\n\n');
}
