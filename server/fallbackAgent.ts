import type { LammahDatabase } from '../src/types/domain';
import type { AgentChatResponse } from './agent';
import { analyzeInterestAndUnmetNeeds, normalizeArabic } from '../src/services/analytics.js';
import { executeLammahTool } from '../src/services/agentTools.js';

/** Rule-based recovery for the explicit discovery workflow, with real computed gaps and draft-only proposals. */
export function discoverWithRules(db:LammahDatabase, memberId=db.activeMemberId, topic?:string):AgentChatResponse{
 const clusters=analyzeInterestAndUnmetNeeds(db).filter(c=>c.isUnmetGap&&(!topic||normalizeArabic(c.topic)===normalizeArabic(topic)));
 let updatedDb=db;const executedTools:AgentChatResponse['executedTools']=[{name:'analyzeUnmetNeeds',labelAr:'تحليل الاحتياجات',summary:'تحليل قواعد المطابقة دون نموذج لغوي.'}];
 let added=0;for(const c of clusters.filter(c=>!c.existingProposalId).slice(0,3)){
  const outcome=executeLammahTool('createInitiativeProposal',{title:'ورشة تطبيقية: '+c.topic,shortDescription:'ورشة مقترحة لمعالجة اهتمام مشترك لدى الأعضاء.',rationale:'رُصد اهتمام '+c.memberCount+' أعضاء دون فرصة منشورة مطابقة في بيانات العرض.',suggestedTopicKey:c.topic,objectives:['استكشاف المفاهيم الأساسية','تطبيق تمرين عملي','جمع تقييم المشاركين']},{db:updatedDb,activeMemberId:memberId,actorRole:topic?'member':'admin'});
  updatedDb=outcome.updatedDb;if(outcome.result.created===true)added++;executedTools.push({name:'createInitiativeProposal',labelAr:outcome.labelAr,summary:outcome.summary});
 }
 const reply='التحليل بالقواعد (دون نموذج لغوي): '+(clusters.length?('رُصد '+clusters.length+' احتياج غير ملبّى في بيانات العرض. '+(added?'أضيف '+added+' مقترح للمراجعة الإدارية.':'لم يُضف مقترح مكرر.')):'لا توجد فجوة مشتركة مطابقة حاليًا.')+' النشر قرار الإدارة.';
 return {reply,updatedDb,executedTools};
}
export function fallbackMemberDiscovery(db:LammahDatabase,memberId:string,message:string):AgentChatResponse|null{
 const q=normalizeArabic(message);
 if(!/ذكاء.*اصطناعي/.test(q)||!/مقترح|اقترح|مبادر/.test(q)||!/ورشه|ورشة|احتياج/.test(q))return null;
 const topic=analyzeInterestAndUnmetNeeds(db).find(c=>/ذكاء.*اصطناعي/.test(normalizeArabic(c.topic))&&c.isUnmetGap)?.topic;
 return topic?discoverWithRules(db,memberId,topic):null;
}
