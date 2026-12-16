import React, { useEffect, useId, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpLeft, Check, ChevronUp, CreditCard, Sparkles } from 'lucide-react';
import type { Member } from '../types/domain';
import { OFFICIAL_MEMBERSHIP_PLANS, OFFICIAL_MEMBERSHIP_SOURCE } from '../services/associationKnowledge';
import { AssociationLogo } from './AssociationLogo';

// Adapted for CXA from the Pocket Pass reference shared by the project team:
// stacked pull-out cards, curved thumb notch, stitched suede pocket, spring
// movement and reversible tap/drag interaction. No tokens/keys or fake ID cards.
const POCKET = 'M6 0H35.2C39.6 0 41 1.6 42.6 4.2C44.2 6.9 46.6 8.2 50 8.2C53.4 8.2 55.8 6.9 57.4 4.2C59 1.6 60.4 0 64.8 0H94Q100 0 100 6V60Q100 66 94 66H6Q0 66 0 60V6Q0 0 6 0Z';
const STITCH = 'M6.4 2.7H34.2C38.2 2.7 39.4 4.2 40.8 6.4C42.8 9.6 46 10.9 50 10.9C53.4 10.9 57.2 9.6 59.2 6.4C60.6 4.2 61.8 2.7 65.8 2.7H93.6Q97.3 2.7 97.3 6.4V59.6Q97.3 63.3 93.6 63.3H6.4Q2.7 63.3 2.7 59.6V6.4Q2.7 2.7 6.4 2.7Z';
const COLORS: Record<string, string> = {
  associate: '#4F68B2',
  ambassador: '#4B45B5',
  supporter: '#7962BF',
};

type MembershipPlan = (typeof OFFICIAL_MEMBERSHIP_PLANS)[number];

export function MembershipWallet({ member }: { member: Member }) {
  const [selected, setSelected] = useState<string | null>(null);
  const reduced = useReducedMotion();
  const gradientId = 'lammah-wallet-gradient-' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const grainId = gradientId + '-grain';
  const clipId = gradientId + '-clip';

  const plans = useMemo(() => [
    ...OFFICIAL_MEMBERSHIP_PLANS.filter(plan => plan.name !== member.membershipTier),
    ...OFFICIAL_MEMBERSHIP_PLANS.filter(plan => plan.name === member.membershipTier),
  ], [member.membershipTier]);

  useEffect(() => setSelected(null), [member.id]);
  const plan = OFFICIAL_MEMBERSHIP_PLANS.find(item => item.slug === selected);
  const isCurrent = plan?.name === member.membershipTier;

  return (
    <section className="lammah-card rounded-[var(--cxa-radius-lg)] p-5 sm:p-6" aria-labelledby="membership-wallet-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 id="membership-wallet-title" className="flex items-center gap-2 text-lg font-extrabold text-[var(--cxa-ink-text)]">
            <CreditCard className="h-5 w-5 text-[var(--cxa-indigo)]" aria-hidden="true" />
            محفظة العضوية
          </h3>
          <p className="mt-1 text-xs text-[var(--cxa-slate)]">اسحب بطاقة للأعلى أو اضغط عليها لاستعراض تفاصيلها.</p>
        </div>
        <a href={OFFICIAL_MEMBERSHIP_SOURCE} target="_blank" rel="noopener noreferrer"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[var(--cxa-indigo)]/20 px-4 text-xs font-bold text-[var(--cxa-indigo)] transition-colors hover:bg-[var(--cxa-mist)]">
          العضويات الرسمية <ArrowUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      <div className="mt-4 grid items-center gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:gap-8">
        <div className="lammah-wallet-stage relative mx-auto w-full max-w-[420px] touch-pan-x"
          dir="ltr" role="group" aria-label="محفظة بطاقات العضوية"
          onKeyDown={event => { if (event.key === 'Escape' && selected) setSelected(null); }}>
          {plans.map((item: MembershipPlan, index) => {
            const open = selected === item.slug;
            const owned = item.name === member.membershipTier;
            const top = 48 + index * 47;
            return (
              <motion.div
                key={item.slug}
                data-wallet-card={item.slug}
                data-open={open ? 'true' : 'false'}
                data-current={owned ? 'true' : 'false'}
                className="lammah-wallet-card absolute overflow-hidden"
                dir="rtl"
                style={{ top, backgroundColor: COLORS[item.slug], zIndex: open ? 60 : index + 3, right: '6%', width: '88%' }}
                initial={false}
                animate={{ y: open ? -top + 5 : 0, rotate: open ? 0 : (index - 1) * 0.35, scale: open ? 1.01 : 1 }}
                transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 24, mass: 0.9 }}
                drag={reduced ? false : 'y'}
                dragMomentum={false}
                dragConstraints={{ top: -205, bottom: 150 }}
                dragElastic={0.1}
                onDragEnd={(_, info) => {
                  if (info.offset.y < -32 || info.velocity.y < -170) setSelected(item.slug);
                  else if (info.offset.y > 34 || info.velocity.y > 170) setSelected(null);
                }}
              >
                <button type="button" aria-expanded={open}
                  aria-label={'عرض تفاصيل عضوية ' + item.name}
                  onClick={() => setSelected(open ? null : item.slug)}
                  className="lammah-wallet-tab flex w-full items-center justify-between gap-2 px-4 text-right text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white">
                  <span className="min-w-0 truncate text-sm font-extrabold sm:text-base">عضوية {item.name}</span>
                  <span className="flex shrink-0 items-center gap-1.5 text-[10px] font-medium text-white/90">
                    {owned ? <><Check className="h-3 w-3" /> حسابك</> : 'فئة أخرى'}
                    <ChevronUp className={'h-3.5 w-3.5 transition-transform ' + (open ? 'rotate-180' : '')} />
                  </span>
                </button>
                <div className="lammah-wallet-card-body px-5 pb-4 pt-2 text-white" aria-hidden={!open}>
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-lg bg-white p-1.5 shadow-sm">
                      <AssociationLogo className="!w-[85px]" />
                    </span>
                    <Sparkles className="h-5 w-5 text-white/70" aria-hidden="true" />
                  </div>
                  <div className="mt-3">
                    <p className="text-[11px] text-white/75">{owned ? 'حساب العضو الحالي' : 'فئة عضوية متاحة'}</p>
                    <p className="mt-0.5 truncate text-xl font-extrabold">{owned ? member.fullName : item.name}</p>
                    <p className="mt-1 text-xs font-medium text-white/85">
                      {item.priceSar.toLocaleString('ar-SA')} ر.س / سنة
                    </p>
                  </div>
                  <div className="mt-3 border-t border-white/25 pt-2">
                    <p className="line-clamp-2 text-xs leading-relaxed text-white/90">
                      {owned ? 'التجديد المسجل: ' + member.renewalDate : item.perks.slice(0, 2).join(' · ')}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}

          <button type="button"
            data-wallet-pocket
            aria-label={selected ? 'إعادة البطاقة إلى المحفظة' : 'سحب بطاقة عضويتي'}
            onClick={() => setSelected(selected ? null : plans[plans.length - 1]?.slug ?? null)}
            className="lammah-wallet-pocket absolute inset-x-0 z-40 text-right focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--cxa-indigo)]">
            <svg viewBox="0 0 100 66" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
              <defs>
                <linearGradient id={gradientId} x1="0" x2="0.95" y1="0" y2="1">
                  <stop offset="0" stopColor="#514DA2" />
                  <stop offset=".52" stopColor="#333174" />
                  <stop offset="1" stopColor="#242354" />
                </linearGradient>
                <clipPath id={clipId}><path d={POCKET}/></clipPath>
                <filter id={grainId} x="0" y="0" width="100%" height="100%">
                  <feTurbulence type="fractalNoise" baseFrequency="0.68" numOctaves="2" seed="7" />
                  <feColorMatrix type="saturate" values="0" />
                </filter>
              </defs>
              <path d={POCKET} fill={'url(#' + gradientId + ')'} />
              <g clipPath={'url(#' + clipId + ')'}>
                <rect width="100" height="66" filter={'url(#' + grainId + ')'} opacity=".13" />
                <path d={POCKET} fill="none" stroke="#D3D0F5" strokeOpacity=".18" strokeWidth="2.4" />
                <path d={STITCH} fill="none" stroke="#D7CFF6" strokeOpacity=".85"
                  strokeWidth=".38" strokeDasharray="1.25 .8" strokeLinecap="round" />
              </g>
            </svg>
            <span className="pointer-events-none absolute bottom-8 right-8 flex items-center gap-2 text-lg font-extrabold text-white drop-shadow-sm sm:text-xl">
              <CreditCard className="h-5 w-5" aria-hidden="true" /> عضويتي
            </span>
            <span className="pointer-events-none absolute bottom-5 right-8 text-[10px] font-medium text-[#DCD8FB]">
              جمعية تجربة العميل · لمّاح
            </span>
          </button>
        </div>

        <div className="rounded-[var(--cxa-radius-md)] border border-[var(--cxa-indigo)]/10 bg-[var(--cxa-mist)]/35 p-5 sm:p-6" aria-live="polite">
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[var(--cxa-indigo)] shadow-sm">
            <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
            {plan ? (isCurrent ? 'بطاقة حسابك النشط' : 'استكشاف عضوية أخرى') : 'بطاقتك الحالية'}
          </span>
          <h4 className="mt-4 text-2xl font-extrabold text-[var(--cxa-ink-text)]">
            {plan ? 'عضوية ' + plan.name : 'عضوية ' + member.membershipTier}
          </h4>
          <p className="mt-1 text-xs leading-relaxed text-[var(--cxa-slate)]">
            {plan ? (isCurrent ? member.fullName + ' · حساب عرض' : 'فئة متاحة للاطلاع، وليست مفعّلة في حسابك')
              : member.fullName + ' · حساب عرض'}
          </p>

          {plan ? (
            <>
              <p className="mt-4 text-lg font-extrabold text-[var(--cxa-indigo)]">
                {plan.priceSar.toLocaleString('ar-SA')} <span className="text-xs font-medium">ر.س سنويًا</span>
              </p>
              <ul className="mt-4 space-y-2">
                {plan.perks.map(perk => (
                  <li key={perk} className="flex items-start gap-2 text-sm leading-relaxed text-[var(--cxa-ink-text)]">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-[var(--cxa-indigo)]" aria-hidden="true" />{perk}
                  </li>
                ))}
              </ul>
              {isCurrent && (
                <p className="mt-4 text-xs text-[var(--cxa-slate)]">
                  تاريخ التجديد المسجل: <strong className="text-[var(--cxa-ink-text)]">{member.renewalDate}</strong>
                </p>
              )}
              <button type="button" onClick={() => setSelected(null)}
                className="mt-5 min-h-10 rounded-full bg-white px-4 text-xs font-bold text-[var(--cxa-indigo)] shadow-sm hover:bg-[var(--cxa-mist)]">
                إعادة البطاقة
              </button>
            </>
          ) : (
            <p className="mt-4 text-sm leading-relaxed text-[var(--cxa-slate)]">
              بطاقة عضويتك ضمن المحفظة. افتحيها للاطلاع على المزايا والتفاصيل، أو استعرضي الفئات الأخرى للمقارنة.
            </p>
          )}
          <p className="mt-4 border-t border-[var(--cxa-indigo)]/10 pt-3 text-[11px] leading-relaxed text-[var(--cxa-slate)]">
            عرض تعريفي؛ البطاقة ليست إثبات عضوية رسمية. تُراجع الأسعار النهائية في موقع الجمعية.
          </p>
        </div>
      </div>
    </section>
  );
}
