/** CXA public knowledge, linked to its source. Verified 2026-12-16. */

export interface AssociationArticle { id:string; title:string; answer:string; tags:string[]; sourceUrl:string; sourceTitle:string; }

export const OFFICIAL_MEMBERSHIP_PLANS = [
  {
    "slug": "associate",
    "name": "منتسب",
    "priceSar": 250,
    "perks": [
      "بطاقة عضوية منتسب",
      "المشاركة في أنشطة وفعاليات الجمعية",
      "عروض الشركاء"
    ]
  },
  {
    "slug": "ambassador",
    "name": "سفير",
    "priceSar": 750,
    "perks": [
      "بطاقة عضوية سفير",
      "فعاليات الجمعية الحصرية",
      "عروض الشركاء",
      "ترحيب على منصات الجمعية والبريد والبوابة"
    ]
  },
  {
    "slug": "supporter",
    "name": "داعم",
    "priceSar": 100000,
    "perks": [
      "بطاقة عضوية داعم",
      "المشاركة في أنشطة الجمعية",
      "عروض الشركاء",
      "حق الحضور والتصويت في الجمعية العمومية"
    ]
  }
] as const;

export const OFFICIAL_MEMBERSHIP_SOURCE = "https://cxa.sa/membership";

export const ASSOCIATION_SUPPORT_EMAIL = 'pr@cxa.sa';

export const ASSOCIATION_KNOWLEDGE: AssociationArticle[] = [
  {
    "id": "fees",
    "title": "فئات العضوية الفردية ورسومها",
    "answer": "يظهر على موقع الجمعية: منتسب 250 ر.س سنويًا، سفير 750 ر.س سنويًا، وداعم 100,000 ر.س سنويًا. راجع الرسوم عند التقديم الرسمي.",
    "tags": [
      "عضوية",
      "اشتراك",
      "اسعار",
      "أسعار",
      "رسوم",
      "سعر",
      "كم",
      "منتسب",
      "سفير",
      "داعم",
      "فئات"
    ],
    "sourceUrl": "https://cxa.sa/membership",
    "sourceTitle": "الموقع الرسمي لجمعية تجربة العميل"
  },
  {
    "id": "associate",
    "title": "عضوية منتسب",
    "answer": "بطاقة عضوية منتسب والمشاركة في أنشطة وفعاليات الجمعية والخصومات والعروض لدى الشركاء؛ السعر المنشور 250 ريالًا سنويًا.",
    "tags": [
      "منتسب",
      "المنتسب",
      "مزايا",
      "مميزات",
      "رسوم",
      "250",
      "عضوية"
    ],
    "sourceUrl": "https://cxa.sa/membership",
    "sourceTitle": "الموقع الرسمي لجمعية تجربة العميل"
  },
  {
    "id": "ambassador",
    "title": "عضوية سفير",
    "answer": "تشمل بطاقة السفير، والمشاركة في فعاليات الجمعية الحصرية، وعروض الشركاء، والترحيب عبر المنصات والبريد والبوابة؛ السعر المنشور حاليًا 750 ريالًا سنويًا.",
    "tags": [
      "سفير",
      "السفير",
      "مزايا",
      "ترحيب",
      "750",
      "رسوم",
      "عضوية"
    ],
    "sourceUrl": "https://cxa.sa/membership",
    "sourceTitle": "الموقع الرسمي لجمعية تجربة العميل"
  },
  {
    "id": "supporter",
    "title": "عضوية داعم",
    "answer": "تشمل البطاقة والفعاليات وعروض الشركاء وحق الحضور والتصويت في الجمعية العمومية؛ السعر المنشور 100,000 ريال سنويًا.",
    "tags": [
      "داعم",
      "الداعم",
      "تصويت",
      "العمومية",
      "100000",
      "رسوم",
      "عضوية"
    ],
    "sourceUrl": "https://cxa.sa/membership",
    "sourceTitle": "الموقع الرسمي لجمعية تجربة العميل"
  },
  {
    "id": "corporate",
    "title": "عضويات المنشآت",
    "answer": "فئات المنشآت: الناشئة، والذهبية، والماسية. تختلف المزايا بحسب الفئة ويجب تأكيد رسوم المنشآت مع الجمعية قبل أي سداد.",
    "tags": [
      "شركات",
      "شركة",
      "منشآت",
      "منشات",
      "ناشئة",
      "ذهبية",
      "ماسية"
    ],
    "sourceUrl": "https://drive.google.com/file/d/1BD-2oisr7hu0C3MUiqCgqQbac7fPDj8S/view",
    "sourceTitle": "إجابات الجمعية على الاستفسارات الرسمية"
  },
  {
    "id": "joining",
    "title": "طلب العضوية",
    "answer": "للفرد: اختيار عضوية من الموقع الرسمي، ثم إدخال البيانات الشخصية والمهنية، والسداد والتفعيل وإتاحة الحساب والبطاقة. السفير قد يحتاج صورة شخصية ورابط LinkedIn. عضويات المنشآت تتطلب مراجعة الجمعية.",
    "tags": [
      "انضمام",
      "تسجيل",
      "طلب",
      "العضوية",
      "انضم",
      "اشتراك",
      "كيف",
      "اسجل",
      "بيانات",
      "تقديم",
      "دفع"
    ],
    "sourceUrl": "https://drive.google.com/file/d/1BD-2oisr7hu0C3MUiqCgqQbac7fPDj8S/view",
    "sourceTitle": "إجابات الجمعية على الاستفسارات الرسمية"
  },
  {
    "id": "renewal",
    "title": "تجديد العضوية",
    "answer": "التجديد سنوي، وقد تُحسب رسوم نسبة المدة المتبقية عند الانضمام خلال السنة المالية. لا يستطيع لمّاح حاليًا تجديد عضويتك أو معرفة حالة دفعك؛ استخدم نظام الجمعية الرسمي أو تواصل مع pr@cxa.sa.",
    "tags": [
      "تجديد",
      "تجدد",
      "تجديدي",
      "سنة",
      "انتهاء",
      "انتهت",
      "الاشتراك"
    ],
    "sourceUrl": "https://drive.google.com/file/d/1BD-2oisr7hu0C3MUiqCgqQbac7fPDj8S/view",
    "sourceTitle": "إجابات الجمعية على الاستفسارات الرسمية"
  },
  {
    "id": "upgrade",
    "title": "ترقية منتسب إلى سفير",
    "answer": "بحسب ملف الجمعية، تتم الترقية من منتسب إلى سفير بسداد فرق الرسوم وإرسال إيصال السداد. لا نحسب الفرق تلقائيًا ولا نعتمد الترقية دون مراجعة الجمعية.",
    "tags": [
      "ترقية",
      "ترقيه",
      "ارقي",
      "ارقى",
      "احول",
      "تحويل",
      "منتسب",
      "سفير",
      "ايصال",
      "فرق"
    ],
    "sourceUrl": "https://drive.google.com/file/d/1BD-2oisr7hu0C3MUiqCgqQbac7fPDj8S/view",
    "sourceTitle": "إجابات الجمعية على الاستفسارات الرسمية"
  },
  {
    "id": "activation",
    "title": "تعذر التفعيل والتحقق من السداد",
    "answer": "إذا لم تصل رسالة التفعيل، تواصل مع pr@cxa.sa باستخدام البريد أو الجوال الذي سجلت به. لا تشارك كلمة مرور أو رمز تحقق. لمّاح لا يستطيع الوصول إلى حالة حسابك الفعلية أو مدفوعاتك حاليًا.",
    "tags": [
      "تفعيل",
      "رسالة",
      "ايميل",
      "بريد",
      "سداد",
      "دفعت",
      "دفعت",
      "سددت",
      "حالة",
      "الطلب",
      "حسابي"
    ],
    "sourceUrl": "https://drive.google.com/file/d/1BD-2oisr7hu0C3MUiqCgqQbac7fPDj8S/view",
    "sourceTitle": "إجابات الجمعية على الاستفسارات الرسمية"
  },
  {
    "id": "card",
    "title": "تحميل بطاقة العضوية",
    "answer": "بطاقة العضوية متاحة من الحساب الشخصي بخيار «تحميل كصورة»، ويُنصح بالكمبيوتر إذا صعب تحميلها من الجوال.",
    "tags": [
      "بطاقة",
      "البطاقة",
      "تحميل",
      "صوره",
      "صورة",
      "الجوال"
    ],
    "sourceUrl": "https://drive.google.com/file/d/1BD-2oisr7hu0C3MUiqCgqQbac7fPDj8S/view",
    "sourceTitle": "إجابات الجمعية على الاستفسارات الرسمية"
  },
  {
    "id": "welcome",
    "title": "نشر الترحيب بالسفير",
    "answer": "ترحيب سفير يُنشر حسب جدول الجمعية المعتمد. لا تتوفر للمساعد مواعيد الأعضاء الفردية؛ تواصل مع pr@cxa.sa للاستفسار.",
    "tags": [
      "ترحيب",
      "نشر",
      "بوست",
      "موعد",
      "سفير",
      "السفير"
    ],
    "sourceUrl": "https://drive.google.com/file/d/1BD-2oisr7hu0C3MUiqCgqQbac7fPDj8S/view",
    "sourceTitle": "إجابات الجمعية على الاستفسارات الرسمية"
  },
  {
    "id": "events",
    "title": "الفعاليات الرسمية للجمعية",
    "answer": "تنظم الجمعية لقاءات ومجالس تجربة العميل وجوائز وندوات وبرامج معرفية. لا توجد في مكتبة لمّاح مواعيد مؤكدة لفعاليات الجمعية القادمة؛ اعتمد جدول الموقع الرسمي، ولا تخلط بينه وبين فرص لمّاح التجريبية.",
    "tags": [
      "دورة",
      "دورات",
      "ورشة",
      "ورش",
      "فعاليات",
      "فعالياتكم",
      "لقاء",
      "لقاءات",
      "جدول",
      "مواعيد",
      "قادمة"
    ],
    "sourceUrl": "https://drive.google.com/file/d/1BD-2oisr7hu0C3MUiqCgqQbac7fPDj8S/view",
    "sourceTitle": "إجابات الجمعية على الاستفسارات الرسمية"
  },
  {
    "id": "offers",
    "title": "عروض الشركاء",
    "answer": "توجد عروض الشركاء في قسم العروض بالحساب الشخصي، بحسب شروط فئة العضوية.",
    "tags": [
      "عروض",
      "خصم",
      "خصومات",
      "الشركاء"
    ],
    "sourceUrl": "https://drive.google.com/file/d/1BD-2oisr7hu0C3MUiqCgqQbac7fPDj8S/view",
    "sourceTitle": "إجابات الجمعية على الاستفسارات الرسمية"
  },
  {
    "id": "contact",
    "title": "التواصل مع الجمعية",
    "answer": "للدعم والاستفسارات التي تتطلب مراجعة أو صلاحيات، استخدم البريد pr@cxa.sa أو الرسائل المباشرة في حسابات الجمعية الرسمية. الموقع: https://cxa.sa/.",
    "tags": [
      "تواصل",
      "اتصل",
      "اتصال",
      "هاتف",
      "رقم",
      "جوال",
      "دعم",
      "بريد",
      "ايميل",
      "شكوى",
      "استفسار",
      "المساعدة",
      "الموظف"
    ],
    "sourceUrl": "https://cxa.sa/",
    "sourceTitle": "الموقع الرسمي لجمعية تجربة العميل"
  }
];

const STOP = new Set(['انا','اني','هو','هي','في','عن','وش','ايش','ابي','ابغي','عندي','مع','من','الى','علي','كيف','هل','ما','ماذا','اذا','هذا','هذي','اللي','بغيت','اريد','عشان','عندكم']);

export function normalizeAssociationText(value: string): string {
  return value.normalize('NFKC').toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[إأآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
    .replace(/[^\p{L}\p{N}\s]/gu,' ')
    .replace(/\s+/g,' ').trim();
}

export function searchAssociationKnowledge(query:string,limit=4): AssociationArticle[] {
  const tokens = normalizeAssociationText(query).split(' ').filter(x=>x.length>1&&!STOP.has(x))
    .map(x=>x.startsWith('ال')&&x.length>4?x.slice(2):x);
  if(/استرداد|استرجاع|الغاء|refund|refunds|reimbursement|ضريبة|استعاده الرسوم|استعاده الاشتراك/.test(normalizeAssociationText(query))) return [];
  if(!tokens.length)return [];
  return ASSOCIATION_KNOWLEDGE.map(a=>{
    const tags=a.tags.map(x=>normalizeAssociationText(x)).map(x=>x.startsWith('ال')&&x.length>4?x.slice(2):x);
    const title=normalizeAssociationText(a.title);
    const hits=tokens.filter(x=>tags.some(t=>t===x||t.includes(x)||x.includes(t))||title.includes(x));
    const score=hits.reduce((sum,x)=>sum+(tags.includes(x)?3:1),0)/tokens.length;
    return {a,score,hitCount:hits.length};
  }).filter(x=>x.hitCount>0&&x.score>=0.5)
    .sort((a,b)=>b.score-a.score||b.hitCount-a.hitCount)
    .slice(0,Math.min(Math.max(1,limit),6)).map(x=>x.a);
}

export function lookupAssociationKnowledge(query:string){
  const articles=searchAssociationKnowledge(query);
  return {
    found:articles.length>0,
    articles:articles.map(({sourceUrl,...a})=>({...a,sourceUrl:sourceUrl.startsWith('https://cxa.sa/')?sourceUrl:''})),
    publicChannels:{website:'https://cxa.sa/',membership:OFFICIAL_MEMBERSHIP_SOURCE,email:ASSOCIATION_SUPPORT_EMAIL},
    guidance:articles.length
      ? 'استخدم المعلومات الموثقة فقط. اعرض صفحة العضويات للمزايا والأسعار أو قناة التواصل الرسمية للإجراءات التي تحتاج مراجعة. لا تعرض روابط المستندات الداخلية أو تدع تنفيذ إجراء خارجي.'
      : 'لا تتوفر إجابة مؤكدة. اعتذر بلطف ووجّه العضو إلى القنوات الرسمية https://cxa.sa/ أو pr@cxa.sa دون تخمين.'
  };
}
