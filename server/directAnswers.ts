import { OFFICIAL_MEMBERSHIP_PLANS,OFFICIAL_MEMBERSHIP_SOURCE,normalizeAssociationText,searchAssociationKnowledge,ASSOCIATION_KNOWLEDGE } from '../src/services/associationKnowledge.js';
import { executeLammahTool } from '../src/services/agentTools.js';
import { displayDate } from '../src/services/displayDate.js';
import { calculateMemberPoints,getMemberBadgeTier,BADGE_TIERS,recommendOpportunitiesForMember,daysUntilRenewal } from '../src/services/analytics.js';
import type { LammahDatabase } from '../src/types/domain';
import type { AgentChatResponse } from './agent';
/** Exact, narrowly scoped read-only paths avoid model tokens and hallucinated account actions. */
export function directAnswer(db:LammahDatabase,memberId:string,message:string):AgentChatResponse|null{
 const q=normalizeAssociationText(message).replace(/^(السلام عليكم|مرحبا|اهلا)\s*/,'');
 const m=db.members.find(x=>x.id===memberId);if(!m)return null;
 const answer=(reply:string,name:string,labelAr:string,recommendedOpportunityIds?:string[]):AgentChatResponse=>({reply,updatedDb:db,executedTools:[{name,labelAr,summary:'استرجاع مباشر دون طلب إلى النموذج.'}],recommendedOpportunityIds});
 const first=m.fullName.split(' ')[0];
 if(/^(?:مين انت|من انت|وش انت|ايش انت|عرفني عليك|عرف بنفسك|من هو لماح|وش لماح|ايش لماح|وش تقدر تسوي|كيف تساعدني|ماذا تستطيع ان تفعل)$/.test(q))return answer('أهلًا '+first+'! أنا **لمّاح**، مساعدك في رحلة عضويتك مع جمعية تجربة العميل.\n\n• أرشّح لك فعاليات تناسب أهدافك واهتماماتك.\n• أساعدك في متابعة نقاطك ومزايا عضويتك.\n• أجهّز طلبات التسجيل وأوصل احتياجاتك للإدارة.\n\nوش تحب نستكشف اليوم؟','assistantGuide','دليل لمّاح');
 const official='\n\n[عرض العضويات](https://cxa.sa/membership)';
 const support='\n\n[موقع الجمعية](https://cxa.sa/)\n[راسل الجمعية](mailto:pr@cxa.sa)';
 if(/^(?:(?:وش|ايش|ما|ماهو|ما هو) )?(?:الفرق|فرق|مقارنه|قارن) بين (?:عضويه )?(?:منتسب|سفير) (?:و ?)(?:عضويه )?(?:سفير|منتسب)(?: في الجمعيه)?$/.test(q)){
   const plans=OFFICIAL_MEMBERSHIP_PLANS.filter(p=>p.name==='منتسب'||p.name==='سفير');
   return answer(plans.map(p=>'**'+p.name+' · '+p.priceSar+' ر.س سنويًا**\n'+p.perks.map(v=>'• '+v).join('\n')).join('\n\n')+official,'lookupAssociationKnowledge','معرفة الجمعية الرسمية');
 }
 if(/^(?:ما|وش|ايش) (?:مزايا|مميزات) عضويه (منتسب|سفير|داعم)$/.test(q)){
   const plan=OFFICIAL_MEMBERSHIP_PLANS.find(p=>q.endsWith(p.name));
   if(plan)return answer('**'+plan.name+' · '+plan.priceSar.toLocaleString('en-US')+' ر.س سنويًا**\n'+plan.perks.map(v=>'• '+v).join('\n')+official,'lookupAssociationKnowledge','معرفة الجمعية الرسمية');
 }
 if(/^(كيف اقيم فعاليه حضرتها|كيف اقيم الفعاليه|كيف ارسل تقييمي)$/.test(q))return answer('من صفحة **الفرص والفعاليات**، افتح الفعالية التي حضرتها. بعد اعتماد حضورك، اختر عدد النجوم واكتب رأيك ثم اضغط إرسال التقييم.','eventFeedbackGuide','دليل تقييم الفعاليات');
 if(/^(?:(?:طيب|تمام) )?(?:كيف (?:اكسب|اكتسب|اجمع|ازيد|احصل علي|احسب) (?:ال)?نقاط(?:ي)?|كيف (?:اكسب|اكتسب|اجمع|ازيد) النقاط في النظام|كيف تحتسب النقاط|كيف يتم احتساب النقاط)(?: يعني)?$/.test(q)){const rules=db.pointsRules.filter(r=>r.enabled);return answer('هذه طرق اكتساب النقاط حسب قواعد المشاركة الحالية في لمّاح:\n\n'+(rules.length?rules.map(r=>'• **'+r.label+' — '+r.points+' نقطة:** '+r.description).join('\n'):'لا توجد قواعد نقاط مفعّلة حاليًا.')+'\n\nتُضاف نقاط الحضور بعد اعتماد الحضور، وليس بمجرد التسجيل. تحب أرشّح لك فرص مشاركة تناسب اهتماماتك؟','readPoints','قواعد نقاط المشاركة');}
 if(/^(كيف اتواصل مع الجمعيه|ما بريد الجمعيه|بريد الجمعيه)$/.test(q))return answer('يسعد فريق الجمعية بمساعدتك. تفضل بالتواصل عبر القنوات الرسمية:'+support,'lookupAssociationKnowledge','معرفة الجمعية الرسمية');
 if(/^(كيف ارقي عضويتي|كيف ارقي من منتسب الي سفير)$/.test(q))return answer('لترقية عضويتك، تواصل مع الجمعية لتأكيد فرق الرسوم وطريقة إرسال الإيصال. تُعتمد الترقية بعد مراجعتها.'+support,'lookupAssociationKnowledge','معرفة الجمعية الرسمية');
 if(/^(كيف (?:احمل|انزل) بطاقه العضويه|كيف احمل بطاقتي)$/.test(q))return answer('بطاقة العضوية متاحة من حسابك في موقع الجمعية. اختر تحميل البطاقة كصورة، وجرّب الكمبيوتر إذا واجهت صعوبة من الجوال.'+official,'lookupAssociationKnowledge','معرفة الجمعية الرسمية');
 if(/استرداد|استرجاع|استعاده الرسوم|refund/.test(q)&&/عضوي|رسوم|اشتراك|سداد|دفع/.test(q))return answer('لا تتوفر لدي سياسة مؤكدة للاسترداد. فريق الجمعية يقدر يساعدك في معرفة الإجراء المناسب لحالتك.'+support,'lookupAssociationKnowledge','معرفة الجمعية الرسمية');
 if(/^(كم (عدد )?نقاطي|رصيد نقاطي|نقاطي|كم نقطه عندي|كم رصيدي)$/.test(q)){const points=calculateMemberPoints(db.pointsTransactions,m.id);const tier=getMemberBadgeTier(points);const achieved=BADGE_TIERS.some(t=>points>=t.minPoints);return answer('رصيد مشاركتك الحالي **'+points+' نقطة**. '+(achieved?'وسامك الحالي: '+tier.title+'.':'لم تحصل على وسام بعد.')+(tier.nextTierPoints?' تحتاج '+tier.pointsRemaining+' نقطة للوصول للمستوى التالي.\n\nتحب أساعدك في اكتشاف فرص المشاركة المناسبة لك؟':' تهانينا على وصولك لأعلى مستوى!'),'readPoints','قراءة سجل النقاط');}
 if(/^(?:(?:متي|متى|وش|ما) (?:ينتهي|تنتهي|ينتهي تاريخ|انتهاء|موعد|تجديد|تاريخ انتهاء|تاريخ تجديد|تاريخ) (?:بطاقه )?(?:اشتراكي|عضويتي|انتسابي|عضويه|العضويه|البطاقه)|تاريخ تجديد عضويتي|موعد تجديد عضويتي|متي تجديد عضويتي)$/.test(q)){
 const left=daysUntilRenewal(m.renewalDate);
 const timing=left>0?'متبقي على الموعد '+left+' يومًا.':left===0?'موعد التجديد اليوم.':'موعد التجديد المسجل قد مضى.';
 return answer('أهلًا '+first+'، موعد تجديد عضويتك المسجل هو **'+displayDate(m.renewalDate)+'**.\n\n'+timing+' يمكنك مراجعة مزايا عضويتك من الملف والأهداف، ومشاركتنا تقييم تجربتك من صفحة تقييم التجديد.','readMembership','قراءة العضوية');
 }
 if(/^(ما اهدافي|وش اهدافي|ايش اهدافي|اهدافي|اعرض اهدافي)$/.test(q)){const goals=db.memberGoals.filter(g=>g.memberId===m.id);return answer(goals.length?'أهدافك المسجلة:\n'+goals.map(g=>'• '+g.title).join('\n'):'لم تسجل أهدافًا بعد. يمكنك إضافتها من الملف والأهداف.','getMemberGoals','قراءة الأهداف');}
 if(/^(ما|وش|ايش|كم|اعرض|ابي اعرف|اريد معرفه)\s+((هي |سعر |اسعار |رسوم |انواع |فئات |تكلفه )+)?(العضويات|العضويه|عضويه (سفير|منتسب|داعم)|اشتراك (سفير|منتسب|داعم)|عضويات الجمعيه)( السنويه| سنويا| في الجمعيه)?$/.test(q)||/^(اسعار العضويات|رسوم العضويه|انواع العضويه|فئات العضويه|كم سعر عضويه (سفير|منتسب|داعم))$/.test(q)){
 const names=OFFICIAL_MEMBERSHIP_PLANS.filter(p=>q.endsWith(normalizeAssociationText(p.name))||q.includes('عضويه '+normalizeAssociationText(p.name))||q.includes('اشتراك '+normalizeAssociationText(p.name)));const plans=names.length?names:OFFICIAL_MEMBERSHIP_PLANS;
 return answer(plans.map(p=>'• '+p.name+': '+p.priceSar.toLocaleString('en-US')+' ريال سنويًا.').join('\n')+'\n\n[عرض العضويات]('+OFFICIAL_MEMBERSHIP_SOURCE+')','lookupAssociationKnowledge','معرفة الجمعية الرسمية');
 }
 if(/^(كيف (احمل|انزل) بطاقه العضويه|كيف احمل بطاقتي|كيف اتواصل مع الجمعيه|ما بريد الجمعيه|بريد الجمعيه|كيف ارقي عضويتي)$/.test(q)){
 const a=searchAssociationKnowledge(message,1)[0];if(a)return answer(a.answer+support,'lookupAssociationKnowledge','معرفة الجمعية الرسمية');
 }
 // Resolve explicit registration requests from the actual catalog, never a model-invented ID.
 const registrationIntent=/^(?:(?:ممكن|لو سمحت|ابي|ابغي|ابغى|اريد|ودي|احتاج) )?(?:جهز|جهزي|جهزلي|جهزيلي|سجلني|سجليني|سجل لي|سجلي لي|سجل|اسجل|التسجيل|تسجيل|احجز|احجزلي|احجز لي|حجز|ارغب في التسجيل)(?: |$)/.test(q);
 if(registrationIntent){
   const all=db.opportunities.filter(o=>o.status==='published');
   const named=all.filter(o=>q.includes(normalizeAssociationText(o.title))||q.split(' ').includes(o.id.replace('-',' ')));
   let matches=named;
   if(!matches.length){
     const subject=q.replace(/^(?:(?:ممكن|لو سمحت|ابي|ابغي|ابغى|اريد|ودي|احتاج) )?(?:جهز|جهزي|جهزلي|جهزيلي|سجلني|سجليني|سجل لي|سجلي لي|سجل|اسجل|التسجيل|تسجيل|احجز|احجزلي|احجز لي|حجز|ارغب في التسجيل)\s*/,'').replace(/^(?:لي )?(?:طلب )?(?:التسجيل )?(?:في )?/,'').replace(/ (?:بعد موافقتي|من فضلك|لو سمحت|بليز)$/,'').trim();
     if(subject.length>=8)matches=all.filter(o=>normalizeAssociationText(o.title).includes(subject));
   }
   if(matches.length!==1)return answer(matches.length?'حددي الفعالية المقصودة من الخيارات أدناه، وسأجهز طلب التسجيل للتأكيد.':'حددي اسم الفعالية أو اختاري «تجهيز التسجيل» من بطاقة الفرصة، وسأجهز الطلب لتأكيدك.','registrationGuide','تحديد الفعالية',matches.map(o=>o.id).slice(0,3));
   const o=matches[0];
   const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
   const today=['year','month','day'].map(k=>parts.find(p=>p.type===k)?.value).join('-');
   if(o.date<today&&!db.registrations.some(r=>r.memberId===m.id&&r.opportunityId===o.id&&r.status==='registered'))return answer('موعد «'+o.title+'» قد مضى. أقدر أرشح لك فرصًا قادمة.','requestEventRegistration','التحقق من موعد الفعالية');
   const outcome=executeLammahTool('requestEventRegistration',{opportunityId:o.id,reason:'طلب صريح من العضو'},{db,activeMemberId:m.id,actorRole:'member'});
   const reply=outcome.pendingAction?'جهزت لك طلب التسجيل في **'+o.title+'**. راجعي التفاصيل واضغطي تأكيد التسجيل إذا كانت مناسبة لك. لم يُنفذ التسجيل بعد.':String(outcome.result.message||outcome.summary);
   return {reply,updatedDb:outcome.updatedDb,executedTools:[{name:'requestEventRegistration',labelAr:outcome.labelAr,summary:outcome.summary}],pendingAction:outcome.pendingAction};
 }
 // Explicit recommendation intent: read-only and never prepares registration.
 const recommendationIntent=/^(?:ما الفرص التي تناسب اهدافي|وش الفرص اللي تناسبني|رشح لي فرص|اقترح لي فرص|فرص تناسبني)$/.test(q) ||
   /^(?:(?:ممكن |لو سمحت )?(?:عطيني|اعطني|اعطيني|ارني|ورني|اعرض|اعرض لي|رشح لي|اقترح لي|ابي|ابغى|اريد|احتاج|وش|ايش|ما|ما هي) )?(?:الفرص|فرص|الفعاليات|فعاليات|الورش|ورش)(?: (?:المناسبه|مناسبه|اللي تناسبني|تناسبني|التي تناسبني|التي تناسب اهدافي|المناسبه لي|حسب اهدافي|حسب اهتماماتي|الجديده|المتاحه|الحضوريه|حضوريه|حضوري|حضوريه في الرياض|حضوريه مناسبه لي|المناسبه لاهدافي|المناسبه لاهتماماتي))*$/.test(q);
 if(recommendationIntent){
   const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
   const today=['year','month','day'].map(k=>parts.find(p=>p.type===k)?.value).join('-');
   const inPerson=/حضوري/.test(q);
   const rec=recommendOpportunitiesForMember(db,m.id,db.opportunities.length).filter(r=>{
     const o=r.opportunity;
     const seats=db.registrations.filter(x=>x.opportunityId===o.id&&x.status==='registered').length;
     return !r.isRegistered&&!r.isAttendanceVerified&&o.date>=today&&(!inPerson||o.attendanceMode==='حضوري')&&(!o.capacity||seats<o.capacity);
   }).slice(0,3);
   return answer(rec.length?'أكيد يا '+first+'! هذه فرص جديدة تناسب أهدافك واهتماماتك، ولم يسبق لك التسجيل فيها:\n'+rec.map(r=>'• '+r.opportunity.title+' ('+r.opportunity.date+' · '+r.opportunity.attendanceMode+') — '+r.reasons.join('، ')).join('\n')+'\nاختر أي فرصة للاطلاع على تفاصيلها والتسجيل بموافقتك.':'لا توجد فرص جديدة متاحة للتسجيل تناسب هذا الطلب حاليًا. يمكنك استعراض الفرص أو تحديث اهتماماتك.','recommendOpportunities','مطابقة الأهداف والفرص',rec.map(r=>r.opportunity.id));
 }
 return null;
}
