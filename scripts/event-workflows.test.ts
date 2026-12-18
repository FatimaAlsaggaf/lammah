import {parseAgentReply,publicAgentReply} from '../src/services/agentReply';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {INITIAL_DEMO_DATABASE} from '../src/data/seed';
import {directAnswer} from '../server/directAnswers';
import {discoverWithRules} from '../server/fallbackAgent';
import {eventPost} from '../server/eventPost';
import {relatedAttendanceCount,saveMemberEventFeedback,submitGuestEventFeedback,eventDateReached,demoPost,registerGuest,updateGuest,readWorkflows,setGuestAccess,saveSocialDraft,resetEventWorkflows} from '../src/services/eventWorkflows';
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

test('event quality accepts verified member attendance and guest self-report separately',()=>{
 const data=new Map<string,string>();const descriptor=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>data.set(k,v),removeItem:(k:string)=>data.delete(k)}});
 try{
 const db=structuredClone(INITIAL_DEMO_DATABASE);resetEventWorkflows();
 const attendance=db.attendanceRecords.find(a=>a.verified)!;
 saveMemberEventFeedback(db,attendance.memberId,attendance.opportunityId,4,'Good');
 saveMemberEventFeedback(db,attendance.memberId,attendance.opportunityId,5,'Updated');
 assert.equal(readWorkflows().memberFeedback.length,1);
 assert.equal(readWorkflows().memberFeedback[0].rating,5);
 assert.throws(()=>saveMemberEventFeedback(db,attendance.memberId,'unknown',5,''));
 const event=db.opportunities[0];event.date='2020-01-01';setGuestAccess(event.id,true);
 const guest=registerGuest(event.id,'Visitor');
 assert.throws(()=>submitGuestEventFeedback(db,guest.id,5,'',false,{channel:'none',consent:false,interested:false}));
 submitGuestEventFeedback(db,guest.id,4,'Helpful',true,{channel:'none',consent:false,interested:true});
 assert.equal(readWorkflows().guests[0].attendanceSource,'self');
 assert.equal(readWorkflows().guests[0].rating,4);
 assert.equal(eventDateReached({date:'2099-01-01'}),false);
 assert.equal(relatedAttendanceCount(db,{...db.memberGoals[0],memberId:'unknown'}),0);
 assert.ok(relatedAttendanceCount(db,db.memberGoals[0])>=0);
 }finally{if(descriptor)Object.defineProperty(globalThis,'localStorage',descriptor);else Reflect.deleteProperty(globalThis,'localStorage');}
});

test('membership comparison and support replies expose official public channels only',()=>{
 const db=structuredClone(INITIAL_DEMO_DATABASE);
 const r=directAnswer(db,db.activeMemberId,'وش الفرق بين منتسب وسفير؟');
 assert.ok(r);assert.match(r.reply,/250/);assert.match(r.reply,/750/);
 assert.match(r.reply,/https:\/\/cxa\.sa\/membership/);
 assert.doesNotMatch(r.reply,/drive\.google|ترقية/);
 const support=directAnswer(db,db.activeMemberId,'هل اقدر استرداد رسوم العضوية؟');
 assert.match(support?.reply||'',/mailto:pr@cxa\.sa/);
 assert.match(directAnswer(db,db.activeMemberId,'كيف أقيم فعالية حضرتها؟')?.reply||'',/اعتماد حضورك/);
});

test('public reply formatting preserves headings and hides internal and malformed source URLs',()=>{
 const raw='**عضوية منتسب**\n• البطاقة\n• المصدر: [[https://cxa.sa/membership](https://cxa.sa/membership)](https://cxa.sa/membership)\n\nتتم المراجعة لدى الجمعية. (المصدر: [سياسة الترقية](https://drive.google.com/file/d/internal/view))';
 const safe=publicAgentReply(raw);const ui=parseAgentReply(safe);
 assert.doesNotMatch(safe,/drive\.google|internal/);
 assert.match(ui.text,/\*\*عضوية منتسب\*\*/);
 assert.match(ui.text,/• البطاقة/);
 assert.equal(ui.membership,true);assert.equal(ui.contact,true);
 assert.doesNotMatch(ui.text,/https?:|mailto:|pr@cxa\.sa/);
});

test('assistant identity and membership date variants are useful direct responses',()=>{
 const db=structuredClone(INITIAL_DEMO_DATABASE);
 for(const q of ['مين أنت؟','متى تنتهي بطاقة عضويتي؟','متى ينتهي انتسابي؟']){
  const r=directAnswer(db,db.activeMemberId,q);
  assert.ok(r,q);assert.doesNotMatch(r.reply,/تجريبي|لا يمثل حالة عضوية رسمية/);
 }
});

test('illustrative event quality initialization is idempotent and preserves responses',async()=>{
 const {initializeSampleEventQuality}=await import('../src/services/eventWorkflows');
 const data=new Map<string,string>();const descriptor=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>data.set(k,v),removeItem:(k:string)=>data.delete(k)}});
 try{const db=structuredClone(INITIAL_DEMO_DATABASE);resetEventWorkflows();initializeSampleEventQuality(db);const w=readWorkflows();assert.equal(w.memberFeedback.length,3);assert.equal(w.guests.length,3);assert.equal(w.memberFeedback.reduce((a,b)=>a+b.rating,0)+w.guests.reduce((a,b)=>a+(b.rating??0),0),26);saveMemberEventFeedback(db,'mem-1','opp-1',2,'Updated');initializeSampleEventQuality(db);assert.equal(readWorkflows().memberFeedback.find(f=>f.memberId==='mem-1')?.rating,2);assert.equal(readWorkflows().guests.length,3);}
 finally{if(descriptor)Object.defineProperty(globalThis,'localStorage',descriptor);else Reflect.deleteProperty(globalThis,'localStorage');}
});

test('contribution request is explicit, reviewable and separate from published events',async()=>{const {contributionIntent,submitContribution,reviewContribution,reviseContribution}=await import('../src/services/contributions');let db=structuredClone(INITIAL_DEMO_DATABASE);assert.ok(db.contributionRequests?.some(r=>r.id==='contribution-demo-sara-1'&&r.status==='submitted'));db.contributionRequests=[];assert.ok(contributionIntent('أبغى أساهم بخبرتي'));assert.equal(contributionIntent('أبغى أحضر ورشة'),null);const d={kind:'ورشة عمل' as const,title:'تصميم رحلة العميل',details:'تطبيق عملي',experience:'خبرة مهنية',arrangement:''};db=submitContribution(db,db.activeMemberId,d,'contribution-test');assert.equal(db.contributionRequests?.length,1);assert.equal(db.contributionRequests?.[0].status,'submitted');assert.equal(submitContribution(db,db.activeMemberId,d,'contribution-test').contributionRequests?.length,1);assert.throws(()=>reviewContribution(db,'contribution-test','changes_requested',''));db=reviewContribution(db,'contribution-test','changes_requested','وضح المدة');db=reviseContribution(db,db.activeMemberId,'contribution-test',{...d,arrangement:'ساعة'});db=reviewContribution(db,'contribution-test','accepted','نتواصل للتنسيق');assert.equal(db.contributionRequests?.[0].status,'accepted');assert.equal(db.opportunities.length,INITIAL_DEMO_DATABASE.opportunities.length);});

test('guest contact opens the consented channel without recording outreach',async()=>{
 const {getGuestContactAction}=await import('../src/services/eventWorkflows');
 const guest={name:'زائر',channel:'email' as const,contact:'visitor@lammah.example',consent:true,interested:true};
 const email=getGuestContactAction(guest);
 assert.equal(email?.channel,'email');
 assert.ok(email?.href.startsWith('mailto:'));
 assert.match(decodeURIComponent(email!.href),/visitor@lammah\.example/);
 assert.match(decodeURIComponent(email!.href),/شكرًا لمشاركتك/);
 assert.equal(getGuestContactAction({...guest,consent:false}),null);
 assert.equal(getGuestContactAction({...guest,interested:false}),null);
 assert.equal(getGuestContactAction({...guest,contact:'bad\nemail'}),null);
 assert.equal(getGuestContactAction({...guest,channel:'phone',contact:'0500000000'}),null);
 assert.equal(getGuestContactAction({...guest,channel:'phone',contact:'+12025550123'})?.href,'tel:+12025550123');
 assert.equal(getGuestContactAction({...guest,channel:'none'}),null);
});
