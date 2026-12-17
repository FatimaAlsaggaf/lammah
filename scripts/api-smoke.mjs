import assert from 'node:assert/strict';
import { health, chat, summarizeFeedback as summarize, discoverNeeds as discover } from '../server/apiHandlers.ts';
import { INITIAL_DEMO_DATABASE } from '../src/data/seed.ts';
import { saveMemberOnboardingAndGoals } from '../src/services/repository.ts';

process.env.GEMINI_API_KEY = '';
process.env.AI_PROVIDER = 'gemini';

function request(path, body, method = 'POST') {
  return new Request('http://127.0.0.1/' + path, {
    method, headers: { 'content-type': 'application/json' },
    ...(method === 'POST' ? { body: JSON.stringify(body) } : {}),
  });
}

const status = await health(request('api/health', {}, 'GET'));
assert.equal(status.status, 200);
assert.deepEqual(await status.json(), {
  status: 'needs_configuration', service: 'lammah-cx-platform',
  geminiConfigured: false, apiRoutesAvailable: true, provider:'gemini',
});

const db = structuredClone(INITIAL_DEMO_DATABASE);
const payload = { db, activeMemberId: db.activeMemberId, actorRole: 'member', history: [], message: 'ما الفرص التي تناسب أهدافي؟' };
const bad = await chat(request('api/agent/chat', { ...payload, message: '' }));
assert.equal(bad.status, 400);

const noKey = await chat(request('api/agent/chat', payload));
assert.equal(noKey.status, 200);
assert.match((await noKey.json()).reply, /الفرص|فرص/);
// Generic Arabic recommendation must use the deterministic read-only path even without a model.
const demoDb=structuredClone(db);
const future=new Date(Date.now()+30*86400000).toISOString().slice(0,10);
demoDb.opportunities=demoDb.opportunities.map(o=>o.id==='opp-11'?{...o,date:future}:o);
for(const message of ['عطيني الفرص المناسبة','أعطني الفرص المناسبة لي','رشح لي فرص حضورية']){
  const result=await chat(request('api/agent/chat',{...payload,db:demoDb,message}));
  assert.equal(result.status,200);
  const data=await result.json();
  assert.ok(data.recommendedOpportunityIds?.includes('opp-11'));
  assert.ok(!data.recommendedOpportunityIds?.includes('opp-1'));
  assert.ok(!data.recommendedOpportunityIds?.includes('opp-3'));
  assert.deepEqual(data.updatedDb.registrations,demoDb.registrations);
  assert.ok(!data.pendingAction);
}
const event=demoDb.opportunities.find(o=>o.id==='opp-11');
for(const message of ['جهّز لي طلب التسجيل في "'+event.title+'" بعد موافقتي.','سجلني في '+event.title,'أبي أسجل في ورشة تصميم الخدمات الرقمية']){
  const response=await chat(request('api/agent/chat',{...payload,db:demoDb,message}));
  assert.equal(response.status,200);
  const data=await response.json();
  assert.equal(data.pendingAction?.opportunityId,'opp-11');
  assert.deepEqual(data.updatedDb.registrations,demoDb.registrations);
}
const registeredDb=structuredClone(demoDb);
registeredDb.registrations.push({id:'demo-reg-check',memberId:registeredDb.activeMemberId,opportunityId:'opp-11',status:'registered',registeredAt:new Date().toISOString(),source:'portal'});
const duplicate=await chat(request('api/agent/chat',{...payload,db:registeredDb,message:'سجلني في '+event.title}));
const duplicateData=await duplicate.json();
assert.equal(duplicateData.pendingAction,undefined);
assert.match(duplicateData.reply,/مسبق/);
assert.deepEqual(duplicateData.updatedDb.registrations,registeredDb.registrations);
const ambiguous=await chat(request('api/agent/chat',{...payload,db:demoDb,message:'سجلني'}));
assert.equal((await ambiguous.json()).pendingAction,undefined);
const complex = await chat(request('api/agent/chat', {...payload,message:'حلل الاحتياجات المشتركة واقترح مبادرة جديدة'}));
assert.equal(complex.status,503);

const getNotAllowed = await chat(request('api/agent/chat', {}, 'GET'));
assert.equal(getNotAllowed.status, 405);

const admin = await discover(request('api/agent/discover-needs', { db }));
assert.equal(admin.status, 200);
const discovered = await admin.json();
assert.match(discovered.reply, /التحليل بالقواعد/);
assert.ok(discovered.updatedDb.initiativeProposals.length >= db.initiativeProposals.length);

const feedback = await summarize(request('api/agent/summarize-feedback', { db }));
assert.ok([400, 503].includes(feedback.status));

const updated = saveMemberOnboardingAndGoals(db, db.activeMemberId,
  ['professional_skills', 'custom'], 'تطوير تجربة كبار السن في الخدمات الرقمية', []);
const newGoals = updated.memberGoals.filter(g => g.memberId === db.activeMemberId);
assert.equal(newGoals.find(g => g.category === 'custom')?.title, 'تطوير تجربة كبار السن في الخدمات الرقمية');
assert.equal(newGoals.find(g => g.category === 'professional_skills')?.customDescription, undefined);
console.log('PASS: API diagnostics, missing-key error, method validation, and custom-goal storage.');
