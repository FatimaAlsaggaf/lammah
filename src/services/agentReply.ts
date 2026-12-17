/** Normalizes public reply text and allows only official association channels. */
export function parseAgentReply(input:string){
 let text=input.replace(/\\([\[\]()])/g,'$1');
 const membership=/https?:\/\/(?:www\.)?cxa\.sa\/membership(?:[/?#\s\])]|$)/i.test(text);
 const site=/https?:\/\/(?:www\.)?cxa\.sa(?:[/?#\s\])]|$)/i.test(text);
 const contact=/pr@cxa\.sa|https?:\/\/drive\.google\.com/i.test(text);
 text=text.replace(/^\s*(?:(?:[•*\-]\s+))*\*{0,2}(?:المصادر?|رابط المصدر|المراجع)\*{0,2}\s*[:：].*$/gmi,'');
 // Older messages may contain nested or malformed Markdown citations.
 text=text.replace(/\(\s*(?:المصدر|المراجع)\s*:[^\n]*?https?:\/\/[^\s\])]+[\])\s]*/gi,'');
 text=text.replace(/\[([^\]\n]*)\]\(\s*(?:https?:\/\/|mailto:)[^\n)]*\)/gi,(_,label:string)=>/المصدر|سياسة الترقية|الموقع|راسل الجمعية|عرض العضويات|https?:|pr@/i.test(label)?'':label);
 text=text.replace(/(?:https?:\/\/|mailto:)[^\s\])<>]+/gi,'').replace(/pr@cxa\.sa/gi,'')
 .replace(/\[\s*\]|\(\s*\)|[\[\]]{2,}/g,'')
 .replace(/(^|\n)[ \t]*(?:(?:[•*\-][ \t]+))+/g,'$1• ')
 .replace(/\s*(?:المصدر|رابط المصدر)\s*:\s*$/gm,'')
 .replace(/^[\s()[\]•-]*$/gm,'').replace(/\n{3,}/g,'\n\n').trim();
 return {text,membership,site:site&&!membership,contact};
}
export function publicAgentReply(input:string){
 const p=parseAgentReply(input);
 const links=[p.membership?'[عرض العضويات](https://cxa.sa/membership)':p.site?'[موقع الجمعية](https://cxa.sa/)':'',p.contact?'[راسل الجمعية](mailto:pr@cxa.sa)':''].filter(Boolean);
 return [p.text,...links].filter(Boolean).join('\n\n');
}
