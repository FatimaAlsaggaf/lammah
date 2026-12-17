import type {FollowupCandidate} from './renewalFollowup';

export const DEMO_CONTACT_PHONE='+12025550123';
export function isDemoContact(email:string):boolean {
 return email.toLowerCase().endsWith('@lammah.example');
}
export function buildRenewalContactDraft(candidate:FollowupCandidate):{subject:string;message:string}{
 const first=candidate.member.fullName.trim().split(/\s+/)[0]||'عضونا العزيز';
 const inactivity=candidate.reasons.some(r=>r.includes('مشاركة مسجلة'));
 const opening=inactivity?'لاحظنا أن مشاركاتك المسجلة خلال الفترة الأخيرة محدودة.':'يهمنا معرفة تجربتك مع العضوية قبل موعد التجديد.';
 return {subject:'نود الاستماع إلى تجربتك مع العضوية',message:
 'السلام عليكم '+first+'،\nمعك فريق جمعية تجربة العميل السعودية. '+opening+
 '\nنسعد بمعرفة رأيك: هل واجهت أي عوائق في المشاركة؟ وما الفعاليات أو الخدمات التي تود أن نوفرها لك؟\nرأيك يساعدنا في تحسين تجربتك وتقديم فرص أقرب لاهتماماتك.\nشكرًا لك،\nفريق جمعية تجربة العميل السعودية'};
}
export function buildRenewalContactLinks(email:string,phone:string,subject:string,message:string){
 const address=email.trim();
 const validEmail=/^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9.-]*[A-Z0-9])?\.[A-Z]{2,}$/i.test(address);
 const number=phone.trim().replace(/[\s()-]/g,'');
 const validPhone=/^\+[1-9]\d{7,14}$/.test(number);
 return {
  email:validEmail?'mailto:'+encodeURIComponent(address)+'?subject='+encodeURIComponent(subject.replace(/[\r\n]/g,' '))+'&body='+encodeURIComponent(message):null,
  whatsapp:validPhone?'https://wa.me/'+number.slice(1)+'?text='+encodeURIComponent(message):null,
 };
}
