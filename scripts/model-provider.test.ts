import {test} from 'node:test';
import assert from 'node:assert/strict';
import {generateModel,providerConfigured} from '../server/modelProvider';
import {Type} from '@google/genai';
test('compatible provider translates tool schemas and preserves response IDs',async()=>{
 process.env.AI_PROVIDER='openai-compatible';process.env.AI_BASE_URL='http://localhost:11434/v1';process.env.AI_MODEL='llama3.1:8b';
 assert.equal(providerConfigured(),true);
 const mock=(async (_url:any,init:any)=>{const body=JSON.parse(init.body);assert.equal(body.model,'llama3.1:8b');assert.equal(body.tools[0].function.parameters.type,'object');return Response.json({choices:[{message:{content:null,tool_calls:[{id:'tool-1',function:{name:'lookup',arguments:'{"query":"membership"}'}}]}}]})}) as typeof fetch;
 const tools=[{functionDeclarations:[{name:'lookup',parameters:{type:Type.OBJECT,properties:{query:{type:Type.STRING}}}}]}];
 const first=await generateModel({model:'',contents:[{role:'user',parts:[{text:'test'}]}],config:{tools}},mock);
 assert.equal(first.functionCalls?.[0].id,'tool-1');assert.equal(first.functionCalls?.[0].args?.query,'membership');
 const next=(async(_url:any,init:any)=>{const body=JSON.parse(init.body);assert.equal(body.messages[1].tool_calls[0].id,'tool-1');assert.equal(body.messages[2].tool_call_id,'tool-1');return Response.json({choices:[{message:{content:'answer'}}]})}) as typeof fetch;
 const result=await generateModel({model:'',contents:[{role:'user',parts:[{text:'test'}]},first.candidates![0].content!,{role:'user',parts:[{functionResponse:{id:'tool-1',name:'lookup',response:{ok:true}}}]}],config:{tools}},next);
 assert.equal(result.text,'answer');
});
test('compatible provider supports JSON mode and rejects unsafe remote HTTP configuration',async()=>{
 process.env.AI_PROVIDER='openai-compatible';process.env.AI_BASE_URL='https://example.invalid/v1';process.env.AI_MODEL='llama';
 const mock=(async(_url:any,init:any)=>{assert.equal(JSON.parse(init.body).response_format.type,'json_object');return Response.json({choices:[{message:{content:'{"ok":true}'}}]})}) as typeof fetch;
 assert.equal((await generateModel({model:'',contents:'summary',config:{responseMimeType:'application/json'}},mock)).text,'{"ok":true}');
 process.env.AI_BASE_URL='http://example.invalid/v1';assert.equal(providerConfigured(),false);
 process.env.AI_PROVIDER='gemini';delete process.env.AI_BASE_URL;delete process.env.AI_MODEL;
});
