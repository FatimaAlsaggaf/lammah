import {modelConfig,providerConfigured} from './modelProvider.js';
/** Credential/model availability check without invoking content generation. */
const reply=(value:unknown,status=200)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}});
let cached:{until:number;value:unknown}|null=null;
export async function providerHealth(request:Request):Promise<Response>{
 if(request.method!=='GET')return reply({error:'GET required'},405);
 let config;try{config=modelConfig()}catch{return reply({configured:false,modelAccessible:false,generationVerified:false})};const {provider,model,apiKey:key}=config;
 if(provider==='openai-compatible')return reply({provider,model,configured:providerConfigured(),modelAccessible:null,generationVerified:false});
 if(!key||key==='MY_GEMINI_API_KEY')return reply({provider:'gemini',configured:false,modelAccessible:false,generationVerified:false});
 if(cached&&Date.now()<cached.until)return reply(cached.value);
 let value:unknown;
 try{
  const response=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(model.replace(/^models\//,'')),{headers:{'x-goog-api-key':key,Accept:'application/json'},signal:AbortSignal.timeout(8000)});
  value={provider:'gemini',configured:true,model,modelAccessible:response.ok,providerStatus:response.status,generationVerified:false};
 }catch{value={provider:'gemini',configured:true,model,modelAccessible:false,providerStatus:'unreachable',generationVerified:false};}
 cached={until:Date.now()+60000,value};return reply(value);
}
