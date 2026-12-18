import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_DEMO_DATABASE } from '../data/seed';
import {
  analyzeInterestAndUnmetNeeds,
  calculateMemberPoints,
  getParticipationLeaderboard,
  isLeaderboardVisible,
  computeAdminMetrics,
  getMemberBadgeTier,
  isRenewalEvaluationDue,
  recommendOpportunitiesForMember,
} from './analytics';
import {
  approveAndPublishProposalAsOpportunity,
  updateProposalDecision,
  confirmRegistrationAttendance,
  registerMemberForOpportunity,
  saveMemberOnboardingAndGoals,
} from './repository';
import { executeLammahTool } from './agentTools';
import { OFFICIAL_MEMBERSHIP_PLANS, lookupAssociationKnowledge, searchAssociationKnowledge } from './associationKnowledge';
import { migrateDemoMemberTiers } from './repository';

test('member points and badge tier progress calculate accurately', () => {
  const db = structuredClone(INITIAL_DEMO_DATABASE);
  const saraPoints = calculateMemberPoints(db.pointsTransactions, 'mem-1');
  assert.equal(saraPoints, 25); // 20 event_attendance + 5 post_event_feedback

  const tier = getMemberBadgeTier(saraPoints);
  assert.equal(tier.level, 2);
  assert.equal(tier.title, 'مشارك فاعل');
  assert.equal(tier.nextTierPoints, 60);
  assert.equal(tier.pointsRemaining, 35);
});

test('registration alone does NOT award points; admin attendance verification awards once without duplicates', () => {
  let db = structuredClone(INITIAL_DEMO_DATABASE);
  const pointsBefore = calculateMemberPoints(db.pointsTransactions, 'mem-1');

  const regResult = registerMemberForOpportunity(db, 'mem-1', 'opp-2', 'portal');
  assert.equal(regResult.created, true);
  db = regResult.db;

  // Points must remain unchanged after registration only
  assert.equal(calculateMemberPoints(db.pointsTransactions, 'mem-1'), pointsBefore);

  const newReg = db.registrations.find(
    (r) => r.memberId === 'mem-1' && r.opportunityId === 'opp-2' && r.status === 'registered'
  );
  assert.ok(newReg);

  // Admin confirms attendance -> awards +20 points
  const firstVerify = confirmRegistrationAttendance(db, newReg.id);
  assert.equal(firstVerify.alreadyVerified, false);
  assert.equal(firstVerify.pointsAwarded, 20);
  db = firstVerify.db;
  assert.equal(calculateMemberPoints(db.pointsTransactions, 'mem-1'), pointsBefore + 20);

  // Second confirmation attempt must NOT award duplicate points
  const secondVerify = confirmRegistrationAttendance(db, newReg.id);
  assert.equal(secondVerify.alreadyVerified, true);
  assert.equal(secondVerify.pointsAwarded, 0);
  assert.equal(calculateMemberPoints(secondVerify.db.pointsTransactions, 'mem-1'), pointsBefore + 20);
});

test('unmet needs analyzer detects AI in CX gap and resolves it once admin publishes approved proposal', () => {
  let db = structuredClone(INITIAL_DEMO_DATABASE);
  const initialClusters = analyzeInterestAndUnmetNeeds(db);
  const aiGap = initialClusters.find((c) => c.topic === 'الذكاء الاصطناعي في تجربة العميل');

  assert.ok(aiGap, 'Expected AI in CX topic cluster in seed data');
  assert.equal(aiGap.isUnmetGap, true);
  assert.ok(aiGap.memberCount >= 5);
  assert.equal(aiGap.matchingPublishedOpportunities, 0);

  // Agent creates a real proposal via tool execution
  const createOutcome = executeLammahTool(
    'createInitiativeProposal',
    {
      title: 'ورشة تطبيقات الذكاء الاصطناعي في تجربة العميل',
      shortDescription: 'تطبيق عملي لأدوات الذكاء الاصطناعي في تحليل صوت العميل وتصميم الرحلات.',
      suggestedTopicKey: 'الذكاء الاصطناعي في تجربة العميل',
      targetAudience: 'ممارسو تجربة العميل وأبحاث المستخدمين',
      objectives: ['تحليل صوت العميل بالذكاء الاصطناعي', 'بناء حالات استخدام مسؤولة'],
    },
    { db, activeMemberId: 'mem-1', actorRole: 'member' }
  );
  assert.equal(createOutcome.result.created, true);
  db = createOutcome.updatedDb;

  const createdProposal = db.initiativeProposals.find(
    (p) => p.suggestedTopicKey === 'الذكاء الاصطناعي في تجربة العميل'
  );
  assert.ok(createdProposal);
  assert.equal(createdProposal.status, 'new');
  assert.equal(createdProposal.interestedMemberCount, aiGap.memberCount);

  // Admin reviews, approves, and publishes the proposal with event details
  const publishRes = approveAndPublishProposalAsOpportunity(db, createdProposal.id, {
    title: createdProposal.title,
    shortDescription: createdProposal.shortDescription,
    category: 'ورشة عمل',
    date: '2026-12-28',
    time: '06:30 مساءً — 09:00 مساءً',
    location: 'الرياض — حضور مباشر وبث رقمي',
    attendanceMode: 'هجين',
    capacity: 50,
  });
  assert.ok(publishRes.opportunity);
  db = publishRes.db;

  // Now the gap should be resolved and recommended to Sara
  const afterClusters = analyzeInterestAndUnmetNeeds(db);
  const aiClusterAfter = afterClusters.find((c) => c.topic === 'الذكاء الاصطناعي في تجربة العميل');
  assert.ok(aiClusterAfter);
  assert.equal(aiClusterAfter.isUnmetGap, false);
  assert.equal(aiClusterAfter.matchingPublishedOpportunities, 1);

  const recs = recommendOpportunitiesForMember(db, 'mem-1', 6);
  assert.ok(recs.some((r) => r.opportunity.id === publishRes.opportunity!.id));
});

test('requestEventRegistration prepares pending confirmation without executing registration prematurely', () => {
  const db = structuredClone(INITIAL_DEMO_DATABASE);
  const beforeRegCount = db.registrations.length;

  const outcome = executeLammahTool(
    'requestEventRegistration',
    { memberId: 'mem-1', opportunityId: 'opp-2', reason: 'تدعم هدف التواصل المهني' },
    { db, activeMemberId: 'mem-1', actorRole: 'member' }
  );

  assert.equal(outcome.result.status, 'awaiting_member_confirmation');
  assert.equal(outcome.result.executed, false);
  assert.ok(outcome.pendingAction);
  assert.equal(outcome.pendingAction.opportunityId, 'opp-2');
  // Registration list must NOT have mutated before explicit confirmation
  assert.equal(outcome.updatedDb.registrations.length, beforeRegCount);
});

test('admin metrics compute dynamically from live data and renewal due window respects settings', () => {
  let db = structuredClone(INITIAL_DEMO_DATABASE);
  const metrics = computeAdminMetrics(db);
  assert.equal(metrics.totalMembers, 10);
  assert.equal(metrics.publishedOpportunitiesCount, 12);
  assert.ok(metrics.unmetNeedsCount >= 2);

  // Test the same 14-day renewal window relative to the updated fictional seed date.
  const sara = db.members.find((m) => m.id === 'mem-1')!;
  const refNow = new Date(Date.parse(sara.renewalDate)-14*86400000);
  assert.equal(isRenewalEvaluationDue(sara, 30, refNow), true);
  assert.equal(isRenewalEvaluationDue(sara, 7, refNow), false);

  // Onboarding updates goals and interests cleanly
  db = saveMemberOnboardingAndGoals(
    db,
    'mem-1',
    ['professional_skills', 'custom'],
    'تعلم تطبيقات الذكاء الاصطناعي في تجربة العميل',
    ['الذكاء الاصطناعي في تجربة العميل']
  );
  const updatedSara = db.members.find((m) => m.id === 'mem-1')!;
  assert.equal(updatedSara.onboardingCompleted, true);
});


test('leaderboard derives ranks from awarded points and preserves equal-point ties', () => {
  const db = structuredClone(INITIAL_DEMO_DATABASE);
  const ranking = getParticipationLeaderboard(db);
  assert.deepEqual(ranking.map((m) => [m.memberId, m.points, m.rank]), [
    ['mem-1', 25, 1],
    ['mem-2', 20, 2],
    ['mem-4', 20, 2],
  ]);
  // Changing registration status alone must not alter the ranking.
  const afterRegistration = registerMemberForOpportunity(db, 'mem-3', 'opp-2', 'portal');
  assert.deepEqual(getParticipationLeaderboard(afterRegistration.db), ranking);
});

test('leaderboard consent is opt-in for real accounts, revocable and does not leak hidden names', () => {
  const db = structuredClone(INITIAL_DEMO_DATABASE);
  const realMember: (typeof db.members)[number] = { ...db.members[0], id: 'real-1', email: 'member@example.com', fullName: 'اسم خاص', leaderboardOptIn: undefined };
  db.members.push(realMember);
  db.pointsTransactions.push({ id: 'real-points', memberId: 'real-1', ruleKey: 'event_attendance',
    activityRefId: 'real-attendance', points: 99, reason: 'حضور معتمد', createdAt: '2026-11-20T10:00:00Z' });
  assert.equal(isLeaderboardVisible(realMember), false);
  assert.equal(getParticipationLeaderboard(db).some((m) => m.memberId === 'real-1'), false);
  realMember.leaderboardOptIn = true;
  assert.equal(getParticipationLeaderboard(db)[0].fullName, 'اسم خاص');
  realMember.leaderboardOptIn = false;
  assert.equal(getParticipationLeaderboard(db).some((m) => m.fullName === 'اسم خاص'), false);
  db.members[0].leaderboardOptIn = false;
  assert.equal(getParticipationLeaderboard(db).some((m) => m.memberId === 'mem-1'), false);
});

test('rolling 30-day leaderboard counts transaction dates, not the lifetime total', () => {
  const db = structuredClone(INITIAL_DEMO_DATABASE);
  const now = new Date('2026-12-15T12:00:00Z');
  assert.deepEqual(getParticipationLeaderboard(db, { lastDays: 30, now }).map((m) => m.memberId),
    ['mem-2', 'mem-4']);
  assert.equal(getParticipationLeaderboard(db, { lastDays: 1, now }).length, 0);
});

test('CXA member plans use official website fees, and stored demo tiers are migrated', () => {
  assert.deepEqual(OFFICIAL_MEMBERSHIP_PLANS.map(p=>[p.name,p.priceSar]),[
    ['منتسب',250],['سفير',750],['داعم',100000],
  ]);
  const db = structuredClone(INITIAL_DEMO_DATABASE);
  assert.equal(db.members.length,10);
  assert.ok(db.members.every(m=>['منتسب','سفير','داعم'].includes(m.membershipTier)));
  db.members[0].membershipTier = 'عضوية احترافية (تجريبي)' as typeof db.members[0]['membershipTier'];
  assert.equal(migrateDemoMemberTiers(db).members[0].membershipTier,'سفير');
});
test('CXA official knowledge returns attributed facts and abstains from unsupported questions', () => {
  const found=lookupAssociationKnowledge('كم سعر عضوية السفير؟');
  assert.equal(found.found,true);
  assert.ok(found.articles.some(x=>x.answer.includes('750')&&x.sourceUrl.includes('cxa.sa')));
  assert.ok(searchAssociationKnowledge('كيف أرقي من منتسب إلى سفير؟').some(x=>x.id==='upgrade'));
  assert.ok(searchAssociationKnowledge('البريد للتواصل مع الجمعية').some(x=>x.id==='contact'));
  const unknown=lookupAssociationKnowledge('نتيجة مباراة برشلونة امس');
  assert.equal(unknown.found,false);
  assert.match(unknown.guidance,/pr@cxa.sa/);
});
test('agent gives source-linked knowledge, and member cannot retrieve all feedback', () => {
  const db=structuredClone(INITIAL_DEMO_DATABASE);
  const result=executeLammahTool('lookupAssociationKnowledge',{query:'ما رسوم عضوية المنتسب؟'},
    {db,activeMemberId:'mem-1',actorRole:'member'});
  assert.ok((result.result as {articles?:{sourceUrl:string}[]}).articles?.some(x=>x.sourceUrl.includes('cxa.sa')));
  assert.equal(result.updatedDb.agentActionLogs[0].toolName,'lookupAssociationKnowledge');
  const denied=executeLammahTool('summarizeMemberFeedback',{},
    {db,activeMemberId:'mem-1',actorRole:'member'});
  assert.ok(denied.result.error);
});

test('rejected proposals cannot publish, and published proposals cannot duplicate opportunities', () => {
  const db = structuredClone(INITIAL_DEMO_DATABASE);
  const id = 'prop-seed-1';
  const details = {
    title: 'مختبر تجربة المريض',
    shortDescription: 'فعالية مهنية قيد المراجعة.',
    category: 'ورشة عمل' as const,
    date: '2027-01-15',
    time: '06:00 مساء',
    location: 'الرياض',
    attendanceMode: 'حضوري' as const,
    capacity: 30,
  };
  const rejected = updateProposalDecision(db,id,'rejected','تم رفض الموعد المقترح.');
  assert.equal(approveAndPublishProposalAsOpportunity(rejected,id,details).opportunity,null);
  const reopened = updateProposalDecision(rejected,id,'under_review','ستتم مراجعة الموعد.');
  const published = approveAndPublishProposalAsOpportunity(reopened,id,details);
  assert.ok(published.opportunity);
  assert.equal(published.db.initiativeProposals.find(p=>p.id===id)?.status,'approved');
  const duplicate = approveAndPublishProposalAsOpportunity(published.db,id,details);
  assert.equal(duplicate.opportunity,null);
  assert.equal(duplicate.db.opportunities.length,published.db.opportunities.length);
});

test('custom participation rules award only after explicit approval and reject duplicate references',async()=>{
 const {createCustomPointsRule,awardCustomParticipationPoints}=await import('./repository');
 let db=structuredClone(INITIAL_DEMO_DATABASE);const before=calculateMemberPoints(db.pointsTransactions,'mem-1');
 db=createCustomPointsRule(db,'مشاركة معرفة','جلسة معرفية',7);const rule=db.pointsRules[db.pointsRules.length-1];
 assert.equal(calculateMemberPoints(db.pointsTransactions,'mem-1'),before);
 db=awardCustomParticipationPoints(db,'mem-1',rule.key,'جلسة 1');assert.equal(calculateMemberPoints(db.pointsTransactions,'mem-1'),before+7);
 assert.throws(()=>awardCustomParticipationPoints(db,'mem-1',rule.key,'جلسة 1'));
 assert.throws(()=>awardCustomParticipationPoints(db,'mem-1','event_attendance','جلسة 2'));
});

test('renewal follow-up uses participation and survey signals, without assuming dissatisfaction', async()=>{
 const {getRenewalFollowupCandidates,saveRenewalFollowup}=await import('./renewalFollowup');
 const db=structuredClone(INITIAL_DEMO_DATABASE), now=new Date('2026-12-18T09:00:00Z');
 const candidates=getRenewalFollowupCandidates(db,now);
 const hind=candidates.find(r=>r.member.id==='mem-9');
 assert.ok(hind); assert.equal(hind.days,11); assert.equal(hind.registrations,0); assert.equal(hind.attendance,0); assert.equal(hind.points,0); assert.equal(hind.hasSurvey,false);
 assert.ok(!candidates.some(r=>r.member.id==='mem-1'));
 assert.ok(!candidates.some(r=>r.member.id==='mem-7'));
 const next=saveRenewalFollowup(db,'mem-9','2026-12-29','contacted','يفضل ورشًا مسائية',now);
 const again=saveRenewalFollowup(next,'mem-9','2026-12-29','retry','إعادة التواصل',now);
 assert.equal(again.renewalFollowups?.length,1);
 assert.equal(getRenewalFollowupCandidates(again,now).find(r=>r.member.id==='mem-9')?.record?.status,'retry');
 db.registrations.push({id:'followup-test',memberId:'mem-9',opportunityId:'opp-11',status:'registered',registeredAt:now.toISOString(),source:'portal'});
 assert.ok(!getRenewalFollowupCandidates(db,now).some(r=>r.member.id==='mem-9'));
});

test('renewal outreach creates editable encoded drafts without sending or logging contact',async()=>{
 const {getRenewalFollowupCandidates}=await import('./renewalFollowup');
 const {buildRenewalContactDraft,buildRenewalContactLinks,DEMO_CONTACT_PHONE}=await import('./renewalContact');
 const db=structuredClone(INITIAL_DEMO_DATABASE);
 const r=getRenewalFollowupCandidates(db,new Date('2026-12-18T09:00:00Z')).find(r=>r.member.id==='mem-9');assert.ok(r);
 const draft=buildRenewalContactDraft(r);assert.match(draft.message,/السلام عليكم هند/);assert.match(draft.message,/عوائق/);
 const links=buildRenewalContactLinks(r.member.email,DEMO_CONTACT_PHONE,draft.subject,draft.message);
 assert.ok(links.email?.startsWith('mailto:'));assert.ok(links.whatsapp?.startsWith('https://wa.me/12025550123?text='));
 assert.equal(new URL(links.whatsapp!).searchParams.get('text'),draft.message);
 assert.equal(buildRenewalContactLinks('x\\n@y.com','javascript:alert(1)',draft.subject,draft.message).email,null);
 assert.equal(buildRenewalContactLinks('','123',draft.subject,draft.message).whatsapp,null);
 assert.equal(db.renewalFollowups?.length??0,0);
});

test('editing points rules preserves their identity and previously earned points',async()=>{
 const {createCustomPointsRule,awardCustomParticipationPoints,updatePointsRuleDetails}=await import('./repository');
 let db=structuredClone(INITIAL_DEMO_DATABASE);
 db=createCustomPointsRule(db,'مشاركة معرفة','جلسة معرفية',7);
 const rule=db.pointsRules[db.pointsRules.length-1];
 db=awardCustomParticipationPoints(db,'mem-1',rule.key,'جلسة 1');
 const oldTransactions=structuredClone(db.pointsTransactions);
 const next=updatePointsRuleDetails(db,rule.key,'مشاركة خبرة','جلسة تطبيقية',12);
 assert.deepEqual(next.pointsTransactions,oldTransactions);
 assert.deepEqual(next.pointsRules.find(r=>r.key===rule.key),{...rule,label:'مشاركة خبرة',description:'جلسة تطبيقية',points:12});
 assert.throws(()=>awardCustomParticipationPoints(next,'mem-1',rule.key,'جلسة 1'));
 const awarded=awardCustomParticipationPoints(next,'mem-1',rule.key,'جلسة 2');
 assert.equal(awarded.pointsTransactions[0].points,12);
 assert.throws(()=>updatePointsRuleDetails(next,rule.key,'','',7));
 assert.throws(()=>updatePointsRuleDetails(next,rule.key,'مشاركة خبرة','',501));
 assert.throws(()=>updatePointsRuleDetails(next,rule.key,next.pointsRules[0].label,'',7));
 const builtIn=next.pointsRules[0];
 const builtInUpdated=updatePointsRuleDetails(next,builtIn.key,'عنوان محدث','وصف محدث',8);
 assert.equal(builtInUpdated.pointsRules[0].key,builtIn.key);
 assert.deepEqual(builtInUpdated.pointsTransactions,oldTransactions);
});

test('follow-up queue counts and filters distinguish first outreach, retry and contacted',async()=>{
 const {getRenewalFollowupCandidates,saveRenewalFollowup,countRenewalFollowups,filterRenewalFollowups}=await import('./renewalFollowup');
 const now=new Date('2026-12-18T09:00:00Z');let db=structuredClone(INITIAL_DEMO_DATABASE);
 const initial=getRenewalFollowupCandidates(db,now);
 const h=initial.find(r=>r.member.id==='mem-9');assert.ok(h);
 assert.ok(filterRenewalFollowups(initial,'waiting',h.member.fullName).some(r=>r.member.id==='mem-9'));
 assert.equal(filterRenewalFollowups(initial,'all','ZZZ-not-an-existing-member').length,0);
 const first=countRenewalFollowups(initial);
 assert.equal(first.pending,first.waiting+first.retry);
 db=saveRenewalFollowup(db,h.member.id,h.member.renewalDate,'retry','إعادة التواصل',now);
 const retry=getRenewalFollowupCandidates(db,now);assert.equal(countRenewalFollowups(retry).retry,first.retry+1);
 assert.ok(filterRenewalFollowups(retry,'retry',h.member.fullName).some(r=>r.member.id==='mem-9'));
 db=saveRenewalFollowup(db,h.member.id,h.member.renewalDate,'contacted','تم التواصل',now);
 const done=getRenewalFollowupCandidates(db,now);
 assert.equal(countRenewalFollowups(done).pending,first.pending-1);
 assert.ok(filterRenewalFollowups(done,'contacted',h.member.fullName).some(r=>r.member.id==='mem-9'));
 assert.equal(db.renewalFollowups?.filter(r=>r.memberId==='mem-9').length,1);
});

test('participation counts each registered or verified member once',async()=>{
 const {computeAdminMetrics}=await import('./analytics');
 const db=structuredClone(INITIAL_DEMO_DATABASE);
 const m=computeAdminMetrics(db);
 assert.equal(m.participatingMembersCount,6);
 assert.equal(m.totalMembers,10);
 assert.equal(m.participationRatePercent,60);
 assert.equal(m.verifiedAttendancesCount,3);
 db.registrations.push({...db.registrations[0],id:'additional-participation-record'});
 assert.equal(computeAdminMetrics(db).participatingMembersCount,6);
 assert.equal(computeAdminMetrics(db).participationRatePercent,60);
});
