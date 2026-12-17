import { OFFICIAL_MEMBERSHIP_PLANS,OFFICIAL_MEMBERSHIP_SOURCE,normalizeAssociationText,searchAssociationKnowledge } from '../src/services/associationKnowledge.js';
import { calculateMemberPoints,recommendOpportunitiesForMember } from '../src/services/analytics.js';
import type { LammahDatabase } from '../src/types/domain';
import type { AgentChatResponse } from './agent';
/** Exact, narrowly scoped read-only paths avoid model tokens and hallucinated account actions. */
export function directAnswer(db:LammahDatabase,memberId:string,message:string):AgentChatResponse|null{
 const q=normalizeAssociationText(message).replace(/^(السلام عليكم|مرحبا|اهلا)\s*/,'');
 const m=db.members.find(x=>x.id===memberId);if(!m)return null;
 const answer=(reply:string,name:string,labelAr:string,recommendedOpportunityIds?:string[]):AgentChatResponse=>({reply,updatedDb:db,executedTools:[{name,labelAr,summary:'استرجاع مباشر دون طلب إلى النموذج.'}],recommendedOpportunityIds});
 if(/^(كم (عدد )?نقاطي|رصيد نقاطي|نقاطي|كم نقطه عندي|كم رصيدي)$/.test(q))return answer('رصيد مشاركتك التجريبي: '+calculateMemberPoints(db.pointsTransactions,m.id)+' نقطة.','readPoints','قراءة سجل النقاط');
 if(/^(متي (ينتهي|انتهاء|موعد) اشتراكي|متي تجديد عضويتي|متي تنتهي عضويتي|تاريخ تجديد عضويتي|موعد تجديد عضويتي)$/.test(q))return answer('تاريخ التجديد في حساب العرض: '+m.renewalDate+'. لا يمثل حالة عضوية رسمية.','readMembership','قراءة العضوية');
 if(/^(ما اهدافي|وش اهدافي|ايش اهدافي|اهدافي|اعرض اهدافي)$/.test(q)){const goals=db.memberGoals.filter(g=>g.memberId===m.id);return answer(goals.length?'أهدافك المسجلة:\n'+goals.map(g=>'• '+g.title).join('\n'):'لم تسجل أهدافًا بعد. يمكنك إضافتها من الملف والأهداف.','getMemberGoals','قراءة الأهداف');}
 if(/^(ما|وش|ايش|كم|اعرض|ابي اعرف|اريد معرفه)\s+((هي |سعر |اسعار |رسوم |انواع |فئات |تكلفه )+)?(العضويات|العضويه|عضويه (سفير|منتسب|داعم)|اشتراك (سفير|منتسب|داعم)|عضويات الجمعيه)( السنويه| سنويا| في الجمعيه)?$/.test(q)||/^(اسعار العضويات|رسوم العضويه|انواع العضويه|فئات العضويه|كم سعر عضويه (سفير|منتسب|داعم))$/.test(q)){
 const names=OFFICIAL_MEMBERSHIP_PLANS.filter(p=>q.endsWith(normalizeAssociationText(p.name))||q.includes('عضويه '+normalizeAssociationText(p.name))||q.includes('اشتراك '+normalizeAssociationText(p.name)));const plans=names.length?names:OFFICIAL_MEMBERSHIP_PLANS;
 return answer(plans.map(p=>'• '+p.name+': '+p.priceSar.toLocaleString('en-US')+' ريال سنويًا.').join('\n')+'\nالرسوم تُراجع عند التقديم. المصدر: '+OFFICIAL_MEMBERSHIP_SOURCE,'lookupAssociationKnowledge','معرفة الجمعية الرسمية');
 }
 if(/^(كيف (احمل|انزل) بطاقه العضويه|كيف احمل بطاقتي|كيف اتواصل مع الجمعيه|ما بريد الجمعيه|بريد الجمعيه|كيف ارقي عضويتي)$/.test(q)){
 const a=searchAssociationKnowledge(message,1)[0];if(a)return answer(a.answer+'\nالمصدر: '+a.sourceUrl,'lookupAssociationKnowledge','معرفة الجمعية الرسمية');
 }
 if(/^(ما الفرص التي تناسب اهدافي|وش الفرص اللي تناسبني|رشح لي فرص|اقترح لي فرص|فرص تناسبني)$/.test(q)){
 const rec=recommendOpportunitiesForMember(db,m.id,3);return answer(rec.length?'من الفرص التجريبية المناسبة لأهدافك:\n'+rec.map(r=>'• '+r.opportunity.title+' — '+r.reasons.join('، ')).join('\n'):'لا توجد فرص مطابقة في بيانات العرض حاليًا.','recommendOpportunities','مطابقة الأهداف والفرص',rec.map(r=>r.opportunity.id));}
 return null;
}
