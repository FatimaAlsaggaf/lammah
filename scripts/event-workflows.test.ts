import {test} from 'node:test';
import assert from 'node:assert/strict';
import {INITIAL_DEMO_DATABASE} from '../src/data/seed';
import {directAnswer} from '../server/directAnswers';
import {discoverWithRules} from '../server/fallbackAgent';
import {eventPost} from '../server/eventPost';
import {demoPost,registerGuest,updateGuest,readWorkflows,setGuestAccess,saveSocialDraft,resetEventWorkflows} from '../src/services/eventWorkflows';
test('direct prices and points require no model',()=>{
 const db=structuredClone(INITIAL_DEMO_DATABASE);
 assert.match(directAnswer(db,db.activeMemberId,'كم سعر عضوية سفير؟')?.reply||'',/750/);
 assert.match(directAnswer(db,db.activeMemberId,'كم نقاطي؟')?.reply||'',/نقطة/);
 assert.equal(directAnswer(db,db.activeMemberId,'اقترح مبادرة جديدة'),null);
});
test('rule-based discovery creates grounded draft proposals only',()=>{
 const db=structuredClone(INITIAL_DEMO_DATABASE);
 const first=discoverWithRules(db);const second=discoverWithRules(first.updatedDb);
 assert.ok(first.updatedDb.initiativeProposals.length>=db.initiativeProposals.length);
 assert.equal(second.updatedDb.initiativeProposals.length,first.updatedDb.initiativeProposals.length);
 assert.equal(first.updatedDb.opportunities.length,db.opportunities.length);
});
test('event content fallback preserves facts and never publishes',async()=>{
 const previous=process.env.GEMINI_API_KEY;process.env.GEMINI_API_KEY='';
 try{const e={title:'ورشة تجريبية',shortDescription:'تجربة',date:'2027-01-01',time:'10:00',location:'الرياض',attendanceMode:'حضوري'};
 const r=await eventPost(new Request('http://localhost',{method:'POST',body:JSON.stringify(e)}));
 assert.equal(r.status,200);const result=await r.json();assert.equal(result.source,'template');assert.equal(result.published,false);assert.equal(result.content,demoPost(e));}
 finally{if(previous===undefined)delete process.env.GEMINI_API_KEY;else process.env.GEMINI_API_KEY=previous;}
});
test('guest journey and consent are distinct from member state',()=>{
 const data=new Map<string,string>();const descriptor=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>data.set(k,v),removeItem:(k:string)=>data.delete(k)}});
 try{resetEventWorkflows();setGuestAccess('event-test',true);const guest=registerGuest('event-test','زائر عرض');assert.equal(guest.attended,false);assert.equal(registerGuest('event-test','زائر عرض').id,guest.id);updateGuest(guest.id,{attended:true});updateGuest(guest.id,{rating:5,channel:'email',contact:'demo@example.com',consent:true,interested:true});assert.equal(readWorkflows().guests[0].rating,5);updateGuest(guest.id,{consent:false,channel:'none',contact:undefined});assert.equal(readWorkflows().guests[0].contact,undefined);saveSocialDraft({id:'post-test',eventId:'event-test',content:'draft',scheduledAt:'2027-01-01T10:00',status:'scheduled',source:'template',updatedAt:'2026-12-17'});assert.equal(readWorkflows().posts[0].status,'scheduled');}
 finally{if(descriptor)Object.defineProperty(globalThis,'localStorage',descriptor);else Reflect.deleteProperty(globalThis,'localStorage');}
});
