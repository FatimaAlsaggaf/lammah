import {GoogleGenAI,type Content,type FunctionCall,type GenerateContentParameters} from '@google/genai';

export type ModelConfig={provider:'gemini'|'openai-compatible';model:string;apiKey:string;baseUrl?:string};
export function modelConfig():ModelConfig{
 const provider=process.env.AI_PROVIDER?.trim()||'gemini';
 if(provider==='gemini')return {provider,model:process.env.GEMINI_MODEL?.trim()||'gemini-3.1-flash-lite',apiKey:process.env.GEMINI_API_KEY?.trim()||''};
 if(provider!=='openai-compatible')throw new Error('Unsupported AI_PROVIDER');
 return {provider,model:process.env.AI_MODEL?.trim()||'',apiKey:process.env.AI_API_KEY?.trim()||'',baseUrl:process.env.AI_BASE_URL?.trim().replace(/\/+$/,'')};
}
export function providerConfigured():boolean{
 try{const c=modelConfig();if(c.provider==='gemini')return !!c.apiKey&&c.apiKey!=='MY_GEMINI_API_KEY';if(!c.model||!c.baseUrl)return false;const u=new URL(c.baseUrl);return u.protocol==='https:'||(u.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(u.hostname));}catch{return false}
}
type Result={text?:string;candidates?:{content?:Content}[];functionCalls?:FunctionCall[]};
type Message={role:string;content?:string|null;tool_calls?:{id:string;type:'function';function:{name:string;arguments:string}}[];tool_call_id?:string};
function jsonSchema(input:unknown):unknown{
 if(Array.isArray(input))return input.map(jsonSchema);
 if(input&&typeof input==='object')return Object.fromEntries(Object.entries(input).map(([k,v])=>[k,k==='type'&&typeof v==='string'?v.toLowerCase():jsonSchema(v)]));
 return input;
}
export async function generateModel(input:GenerateContentParameters,fetcher:typeof fetch=fetch):Promise<Result>{
 const c=modelConfig();if(!providerConfigured())throw new Error('AI provider configuration missing');
 if(c.provider==='gemini'){
  const ai=new GoogleGenAI({apiKey:c.apiKey});
  return ai.models.generateContent({...input,model:c.model});
 }
 const messages:Message[]=[];
 const config=input.config;
 if(typeof config?.systemInstruction==='string')messages.push({role:'system',content:config.systemInstruction});
 if(typeof input.contents==='string')messages.push({role:'user',content:input.contents});
 else if(Array.isArray(input.contents)){
  for(const raw of input.contents){
   if(!raw||typeof raw!=='object'||!('parts' in raw))throw new Error('Unsupported content format');
   const content=raw as Content;
   const parts=content.parts??[];
   const calls=parts.flatMap((p,i)=>p.functionCall?[{id:p.functionCall.id||'call_'+messages.length+'_'+i,type:'function' as const,function:{name:p.functionCall.name||'',arguments:JSON.stringify(p.functionCall.args??{})}}]:[]);
   const responses=parts.filter(p=>p.functionResponse);
   if(responses.length){for(const p of responses){if(!p.functionResponse?.id)throw new Error('Tool response ID missing');messages.push({role:'tool',tool_call_id:p.functionResponse.id,content:JSON.stringify(p.functionResponse.response??{})});}}
   else messages.push({role:content.role==='model'?'assistant':'user',content:parts.map(p=>p.text||'').join('\n')||null,...(calls.length?{tool_calls:calls}:{})});
  }
 }else throw new Error('Unsupported content format');
 const tools=(config?.tools??[]).flatMap(t=>'functionDeclarations' in t?(t.functionDeclarations??[]).map(f=>({type:'function',function:{name:f.name,description:f.description,parameters:jsonSchema(f.parameters??{type:'OBJECT',properties:{}})}})):[]);
 const body={model:c.model,messages,temperature:config?.temperature??.25,max_tokens:config?.maxOutputTokens??2048,stream:false,...(tools.length?{tools}:{}),...(config?.responseMimeType==='application/json'?{response_format:{type:'json_object'}}:{})};
 const response=await fetcher(c.baseUrl+'/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',...(c.apiKey?{Authorization:'Bearer '+c.apiKey}:{})},body:JSON.stringify(body),signal:AbortSignal.timeout(30000)});
 if(!response.ok)throw new Error('Model provider HTTP '+response.status);
 const data=await response.json();const message=data.choices?.[0]?.message;
 if(!message)throw new Error('Model response missing');
 const text=typeof message.content==='string'?message.content:'';
 const calls:FunctionCall[]=(Array.isArray(message.tool_calls)?message.tool_calls:[]).map((call:any)=>{
  if(typeof call.id!=='string'||!call.id||typeof call.function?.name!=='string')throw new Error('Invalid tool call');
  const args=JSON.parse(call.function.arguments||'{}');if(!args||typeof args!=='object'||Array.isArray(args))throw new Error('Invalid tool arguments');
  return {id:call.id,name:call.function.name,args};
 });
 return {text,functionCalls:calls,candidates:[{content:{role:'model',parts:[...(text?[{text}]:[]),...calls.map(functionCall=>({functionCall}))]}}]};
}
