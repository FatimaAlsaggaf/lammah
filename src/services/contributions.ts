import type {ContributionDraft,ContributionRequest,ContributionStatus,LammahDatabase} from '../types/domain';
export const contributionKinds=['ورشة عمل','لقاء حواري','إرشاد مهني','تطوع مهني','محتوى معرفي','خدمة أخرى'] as const;
export const contributionStatuses:Record<ContributionStatus,string>={submitted:'تم الإرسال',under_review:'قيد المراجعة',changes_requested:'بانتظار تعديلك',accepted:'مقبول للتنسيق',rejected:'غير مقبول',published:'تم النشر'};
export function contributionIntent(input:string):Partial<ContributionDraft>|null{
 const q=input.replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');
 if(!/(?:اقدم|اسوي|اساهم|اشارك خبرتي|اشارك بخبرتي|اشارك معرفتي|تقديم|اساهم بخبرتي|ساهم بخبرتك)/.test(q)||!/(?:ورشه|مبادره|لقاء|تطوع|خدمه|خبرت|ارشاد|معرف|محتو)/.test(q))return null;
 if(/(?:كيف|هل يسمح|هل اقدر|هل استطيع|وش شروط|ما شروط)/.test(q)&&!/(?:ابغى|ابي|ارغب|ودي|ابغي)/.test(q))return null;
 const kind=/ورشه/.test(q)?'ورشة عمل':/لقاء/.test(q)?'لقاء حواري':/ارشاد/.test(q)?'إرشاد مهني':/تطوع/.test(q)?'تطوع مهني':/محتو/.test(q)?'محتوى معرفي':'خدمة أخرى';
 const topic=input.match(/(?:عن|حول|في مجال|بموضوع)\s+(.+)/)?.[1]?.replace(/[؟?]+$/,'').trim();
 return {kind,title:topic?.slice(0,120)||'',details:'',experience:'',arrangement:''};
}
function clean(d:ContributionDraft):ContributionDraft{
 const v={...d,title:d.title.trim().slice(0,120),details:d.details.trim().slice(0,1000),experience:d.experience.trim().slice(0,500),arrangement:d.arrangement.trim().slice(0,300)};
 if(!contributionKinds.includes(v.kind)||!v.title||!v.details||!v.experience)throw new Error('أكمل عنوان المساهمة وتفاصيلها وخبرتك.');
 return v;
}
export function submitContribution(db:LammahDatabase,memberId:string,draft:ContributionDraft,id:string):LammahDatabase{
 if(!db.members.some(m=>m.id===memberId)||!id)throw new Error('تعذر تحديد العضو.');
 const rows=db.contributionRequests??[];if(rows.some(r=>r.id===id))return db;
 const v=clean(draft);const now=new Date().toISOString();
 if(rows.some(r=>r.memberId===memberId&&r.title===v.title&&r.kind===v.kind&&r.status!=='rejected'))throw new Error('لديك طلب بهذا العنوان بالفعل.');
 const r:ContributionRequest={...v,id,memberId,status:'submitted',createdAt:now,updatedAt:now};
 return {...db,contributionRequests:[r,...rows]};
}
export function reviewContribution(db:LammahDatabase,id:string,status:ContributionStatus,note:string):LammahDatabase{
 const row=(db.contributionRequests??[]).find(r=>r.id===id);
 if(!row||row.status==='published'||status==='published'||status==='submitted'||!Object.hasOwn(contributionStatuses,status))throw new Error('الإجراء غير متاح.');
 if((status==='changes_requested'||status==='rejected')&&!note.trim())throw new Error('يرجى كتابة سبب القرار أو التعديل المطلوب.');
 return {...db,contributionRequests:(db.contributionRequests??[]).map(r=>r.id===id?{...r,status,reviewNote:note.trim().slice(0,1000),updatedAt:new Date().toISOString()}:r)};
}
export function reviseContribution(db:LammahDatabase,memberId:string,id:string,draft:ContributionDraft):LammahDatabase{
 const row=(db.contributionRequests??[]).find(r=>r.id===id&&r.memberId===memberId&&r.status==='changes_requested');
 if(!row)throw new Error('لا يمكن تعديل هذا الطلب.');
 return {...db,contributionRequests:(db.contributionRequests??[]).map(r=>r.id===id?{...r,...clean(draft),status:'submitted',updatedAt:new Date().toISOString()}:r)};
}

export function publishContribution(db:LammahDatabase,id:string,details:{date:string;time:string;location:string;capacity:number;attendanceMode:'حضوري'|'عن بُعد'|'هجين'}):LammahDatabase{
 const row=(db.contributionRequests??[]).find(r=>r.id===id);
 if(!row||row.status!=='accepted'||row.publishedOpportunityId)throw new Error('يجب قبول المساهمة للتنسيق أولاً.');
 if(!details.date||details.date<new Date().toISOString().slice(0,10)||!details.time||!details.location.trim()||!Number.isInteger(details.capacity)||details.capacity<1)throw new Error('أكمل بيانات الفعالية وموعدها وسعتها.');
 const opportunityId='contribution-'+id;
 if(db.opportunities.some(o=>o.id===opportunityId))throw new Error('المساهمة منشورة بالفعل.');
 const category=row.kind==='ورشة عمل'||row.kind==='لقاء حواري'||row.kind==='تطوع مهني'?row.kind:'إرشاد وتطوير';
 return {...db,opportunities:[{id:opportunityId,title:row.title,shortDescription:row.details,fullDetails:row.details,category,tags:[],...details,status:'published',isDemoData:true,imageVariant:category==='تطوع مهني'?'volunteering':category==='لقاء حواري'?'networking':'workshop',pointsRewardType:category==='تطوع مهني'?'volunteer_activity':'event_attendance'},...db.opportunities],contributionRequests:(db.contributionRequests??[]).map(r=>r.id===id?{...r,status:'published',publishedOpportunityId:opportunityId,updatedAt:new Date().toISOString()}:r)};
}
