import { displayDate, displayDateTime } from '../../services/displayDate';
import { MemberEventRating } from '../../components/EventQualityFeedback';
import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { MemberContributions } from '../../components/ContributionPanels';
import { useLammah } from '../../context/LammahContext';
import {
  getOpportunityRegistrationCount,
  normalizeArabic,
  recommendOpportunitiesForMember,
} from '../../services/analytics';
import type { AttendanceMode, Opportunity, OpportunityCategory } from '../../types/domain';
import { OpportunityVisual } from '../../components/OpportunityVisual';
import {
  BrandLight,
  LAMMAH_EASE,
  LAMMAH_SPRING,
  StaggerCard,
  StaggerGrid,
} from '../../components/motion/LammahMotion';

const CATEGORY_FILTERS: ('الكل' | OpportunityCategory)[] = [
  'الكل',
  'ورشة عمل',
  'لقاء حواري',
  'تطوع مهني',
  'تواصل مهني',
  'إرشاد وتطوير',
  'فرصة مهنية',
];

const MODE_FILTERS: ('الكل' | AttendanceMode)[] = ['الكل', 'حضوري', 'عن بُعد', 'هجين'];

export function OpportunitiesPage() {
  const {
    db,
    activeMember,
    focusedOpportunityId,
    setFocusedOpportunityId,
    registerOpportunity,
    cancelRegistration,
  } = useLammah();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'الكل' | OpportunityCategory>('الكل');
  const [selectedMode, setSelectedMode] = useState<'الكل' | AttendanceMode>('الكل');
  const [selectedOpp, setSelectedOpp] = useState<Opportunity | null>(null);
  const [confirmingRegistration, setConfirmingRegistration] = useState(false);

  useEffect(() => {
    if (!focusedOpportunityId) return;
    const match = db.opportunities.find((o) => o.id === focusedOpportunityId);
    if (match) {
      setSelectedOpp(match);
      setConfirmingRegistration(false);
    }
    setFocusedOpportunityId(null);
  }, [focusedOpportunityId, db.opportunities, setFocusedOpportunityId]);

  const allRecommendations = useMemo(
    () => recommendOpportunitiesForMember(db, activeMember.id, db.opportunities.length),
    [db, activeMember.id]
  );

  const isUnfiltered =
    !searchQuery.trim() && selectedCategory === 'الكل' && selectedMode === 'الكل';

  const filtered = useMemo(() => {
    const q = normalizeArabic(searchQuery);
    return allRecommendations.filter((rec) => {
      const opp = rec.opportunity;
      if (selectedCategory !== 'الكل' && opp.category !== selectedCategory) return false;
      if (selectedMode !== 'الكل' && opp.attendanceMode !== selectedMode) return false;
      if (!q) return true;
      const hay = normalizeArabic(
        `${opp.title} ${opp.shortDescription} ${opp.location} ${opp.tags.join(' ')}`
      );
      return hay.includes(q);
    });
  }, [allRecommendations, searchQuery, selectedCategory, selectedMode]);

  const topSpotlight = isUnfiltered && filtered[0]?.matchScore >= 20 ? filtered[0] : undefined;
  const gridItems = topSpotlight ? filtered.slice(1) : filtered;

  const getActiveRegistrationForOpp = (opportunityId: string) =>
    db.registrations.find(
      (r) =>
        r.memberId === activeMember.id &&
        r.opportunityId === opportunityId &&
        r.status === 'registered'
    );

  const isVerifiedForOpp = (opportunityId: string) =>
    db.attendanceRecords.some(
      (a) => a.memberId === activeMember.id && a.opportunityId === opportunityId && a.verified
    );

  const handleConfirmRegister = () => {
    if (!selectedOpp) return;
    registerOpportunity(selectedOpp.id, 'portal');
    setConfirmingRegistration(false);
  };

  return (
    <div className="space-y-6">
      <MemberContributions/>
      {/* Page Intro */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[var(--cxa-indigo)] dark:text-[var(--cxa-indigo)]">
            مرتّبة ذكيًا حسب أهدافك واهتماماتك
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] mt-0.5">
            الفرص والفعاليات
          </h2>
          <p className="text-sm text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mt-1">
            اكتشف فرصًا تناسب اهتماماتك.
          </p>
        </div>
        <p className="text-xs font-semibold text-[var(--cxa-slate)] dark:text-[var(--cxa-lavender)] tabular-nums whitespace-nowrap">
          إجمالي الفرص المتاحة: {filtered.length}
        </p>
      </div>

      {/* Featured Top-Match Spotlight Banner */}
      {topSpotlight && (
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, ease: LAMMAH_EASE }}
          className="lammah-hero-surface rounded-[var(--cxa-radius-lg)] overflow-hidden text-[var(--cxa-white)] grid grid-cols-1 lg:grid-cols-12 items-stretch relative"
        >
          <BrandLight />
          <div className="lg:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-5 relative">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs text-[var(--cxa-gold)] font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-[var(--cxa-amber-text)]" />
                <span>الأعلى توافقًا مع أهدافك · {topSpotlight.opportunity.category}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold leading-snug text-[var(--cxa-white)]">
                {topSpotlight.opportunity.title}
              </h3>
              <p className="text-sm text-[var(--cxa-lavender)] leading-relaxed max-w-xl">
                {topSpotlight.opportunity.shortDescription}
              </p>
              <p className="text-xs text-[var(--cxa-gold)] pt-1">
                سبب ترشيح لمّاح: {topSpotlight.reasons.join('، ')}.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[var(--cxa-gold)]/15">
              <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--cxa-lavender)] tabular-nums">
                <span>{displayDate(topSpotlight.opportunity.date)}</span>
                <span aria-hidden="true">·</span>
                <span>{topSpotlight.opportunity.attendanceMode}</span>
                <span aria-hidden="true">·</span>
                <span>{topSpotlight.opportunity.location}</span>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setSelectedOpp(topSpotlight.opportunity);
                  setConfirmingRegistration(false);
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-indigo)] text-[var(--cxa-white)] text-xs sm:text-sm font-semibold hover:bg-[var(--cxa-indigo)] transition-colors whitespace-nowrap shrink-0"
              >
                <span>التفاصيل والتسجيل</span>
                <ArrowLeft className="w-4 h-4" />
              </motion.button>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[210px] bg-[var(--cxa-ink)]">
            <OpportunityVisual
              variant={topSpotlight.opportunity.imageVariant}
              alt={topSpotlight.opportunity.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-[var(--cxa-ink)]/75 via-transparent to-transparent lg:block hidden" />
          </div>
        </motion.section>
      )}

      {/* Search & Filter Controls */}
      <div className="lammah-card rounded-[var(--cxa-radius-md)] p-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--cxa-slate)] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="ابحث في الفرص والفعاليات"
              placeholder="ابحث بالعنوان أو المجال مثل: رحلة العميل، الذكاء الاصطناعي، تطوع..."
              className="w-full rounded-[var(--cxa-radius-sm)] border border-[var(--cxa-ink-text)]/12 dark:border-[var(--cxa-gold)]/15 bg-[var(--cxa-paper)] dark:bg-[var(--cxa-ink)] pr-10 pl-3.5 py-2.5 text-sm text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] placeholder:text-[var(--cxa-slate)] dark:placeholder:text-[var(--cxa-slate)] focus:outline-none focus:ring-2 focus:ring-[var(--cxa-indigo)] dark:focus:ring-[var(--cxa-indigo)]"
            />
          </div>

          <div
            role="group"
            aria-label="تصفية حسب طريقة الحضور"
            className="flex items-center gap-1 p-1 bg-[var(--cxa-mist)]/55 dark:bg-[var(--cxa-ink)] border border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/12 rounded-[var(--cxa-radius-sm)] shrink-0 overflow-x-auto"
          >
            {MODE_FILTERS.map((mode) => {
              const active = selectedMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setSelectedMode(mode)}
                  className={`relative px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] font-semibold'
                      : 'text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] hover:text-[var(--cxa-ink-text)] dark:hover:text-[var(--cxa-white)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="opp-mode-active"
                      transition={LAMMAH_SPRING}
                      className="absolute inset-0 rounded-lg bg-[var(--cxa-white)] dark:bg-[var(--cxa-ink)] shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{mode}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div
          role="group"
          aria-label="تصفية حسب التصنيف"
          className="flex items-center gap-1.5 flex-wrap"
        >
          {CATEGORY_FILTERS.map((cat) => (
            <motion.button
              key={cat}
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-[var(--cxa-indigo)] border-[var(--cxa-indigo)] text-[var(--cxa-white)]'
                  : 'bg-[var(--cxa-paper)] dark:bg-[var(--cxa-ink)] border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/12 text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] hover:bg-[var(--cxa-mist)]/55 dark:hover:bg-[var(--cxa-ink)] hover:text-[var(--cxa-ink-text)] dark:hover:text-[var(--cxa-white)]'
              }`}
            >
              {cat}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="lammah-card rounded-[var(--cxa-radius-md)] p-10 text-center">
          <p className="text-base font-semibold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
            لا توجد فرص مطابقة لمعايير البحث الحالية
          </p>
          <p className="text-sm text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mt-1">
            جرّب إزالة بعض الفلاتر أو اطلب من وكيل لمّاح فحص الاحتياج واقتراح ورشة جديدة للإدارة.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('الكل');
              setSelectedMode('الكل');
            }}
            className="mt-4 px-4 py-2 text-sm font-semibold rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-indigo)] text-[var(--cxa-white)] hover:bg-[var(--cxa-indigo)]"
          >
            إعادة ضبط البحث
          </button>
        </div>
      ) : (
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {gridItems.map((rec) => {
            const opp = rec.opportunity;
            const regCount = getOpportunityRegistrationCount(db, opp.id);
            const activeReg = getActiveRegistrationForOpp(opp.id);
            const verified = isVerifiedForOpp(opp.id);

            return (
              <StaggerCard key={opp.id} className="flex">
                <article className="lammah-card rounded-[var(--cxa-radius-lg)] overflow-hidden flex flex-col justify-between w-full group transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--cxa-indigo)]/35 dark:hover:border-[var(--cxa-indigo)]/45">
                  <div>
                    <div className="overflow-hidden h-36 bg-[var(--cxa-ink)]">
                      <OpportunityVisual
                        variant={opp.imageVariant}
                        alt={opp.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="p-5">
                      <div className="text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-lavender)] flex items-center gap-1.5 flex-wrap mb-2">
                        <span className="font-semibold text-[var(--cxa-indigo)] dark:text-[var(--cxa-indigo)]">
                          {opp.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{opp.attendanceMode}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{displayDate(opp.date)}</span>
                        {opp.sourceProposalId && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-[var(--cxa-amber-text)]">
                              مقترحة من لمّاح
                            </span>
                          </>
                        )}
                      </div>

                      <h3 className="text-base font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] leading-snug">
                        {opp.title}
                      </h3>
                      <p className="text-sm text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mt-2 leading-relaxed line-clamp-2">
                        {opp.shortDescription}
                      </p>

                      <div className="mt-3 text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)] space-y-1">
                        <p className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{opp.location}</span>
                        </p>
                        <p className="flex items-center gap-1.5 tabular-nums">
                          <Users className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            المسجلون: {regCount} / {opp.capacity}
                          </span>
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-[var(--cxa-ink-text)]/8 dark:border-[var(--cxa-gold)]/10">
                        <p className="text-xs font-semibold text-[var(--cxa-amber-text)] flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5 shrink-0" />
                          <span>{rec.matchScore >= 20 ? 'سبب الترشيح:' : 'ماذا تستفيد؟'}</span>
                        </p>
                        <p className="text-xs text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mt-1 leading-relaxed">
                          {rec.matchScore >= 20 ? rec.reasons.join('، ') : opp.shortDescription}.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 py-3.5 bg-[var(--cxa-mist)]/35 dark:bg-[var(--cxa-ink)] border-t border-[var(--cxa-ink-text)]/8 dark:border-[var(--cxa-gold)]/10 flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-semibold ${
                        verified
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : activeReg
                            ? 'text-[var(--cxa-indigo)] dark:text-[var(--cxa-indigo)]'
                            : 'text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)]'
                      }`}
                    >
                      {verified
                        ? 'تم اعتماد حضورك'
                        : activeReg
                          ? 'مسجّل'
                          : 'متاح للتسجيل'}
                    </span>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => {
                        setSelectedOpp(opp);
                        setConfirmingRegistration(false);
                      }}
                      className="px-3.5 py-1.5 rounded-lg bg-[var(--cxa-indigo)] text-[var(--cxa-white)] text-xs font-semibold hover:bg-[var(--cxa-indigo)] transition-colors whitespace-nowrap"
                    >
                      {activeReg ? 'عرض التفاصيل' : 'التفاصيل والتسجيل'}
                    </motion.button>
                  </div>
                </article>
              </StaggerCard>
            );
          })}
        </StaggerGrid>
      )}

      {/* Opportunity Detail & Explicit Confirmation Modal */}
      <AnimatePresence>
        {selectedOpp && (
          <motion.div
            key="opp-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="opp-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--cxa-ink)]/70 backdrop-blur-sm overflow-y-auto"
          >
            <motion.div
              key={selectedOpp.id}
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.26, ease: LAMMAH_EASE }}
              className="bg-[var(--cxa-paper)] dark:bg-[var(--cxa-ink)] border border-[var(--cxa-ink-text)]/12 dark:border-[var(--cxa-gold)]/15 rounded-[var(--cxa-radius-lg)] w-full max-w-xl my-8 overflow-hidden shadow-2xl"
            >
              <div className="relative h-44 bg-[var(--cxa-ink)]">
                <OpportunityVisual
                  variant={selectedOpp.imageVariant}
                  alt={selectedOpp.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--cxa-ink)]/90 via-[var(--cxa-ink)]/35 to-transparent" />
                <button
                  type="button"
                  onClick={() => setSelectedOpp(null)}
                  aria-label="إغلاق تفاصيل الفعالية"
                  className="absolute top-3 left-3 p-2 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-ink)]/70 text-[var(--cxa-white)] hover:bg-[var(--cxa-ink)]/90 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="absolute bottom-4 right-5 left-5 text-[var(--cxa-white)]">
                  <p className="text-xs text-[var(--cxa-gold)]">
                    {selectedOpp.category} · {selectedOpp.attendanceMode}
                  </p>
                  <h3 id="opp-modal-title" className="text-lg font-bold mt-1">
                    {selectedOpp.title}
                  </h3>
                </div>
              </div>

              <div className="p-6 space-y-5">
                <p className="text-sm text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] leading-relaxed whitespace-pre-line">
                  {selectedOpp.fullDetails}
                </p>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm bg-[var(--cxa-mist)]/45 dark:bg-[var(--cxa-ink)] border border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/12 rounded-[var(--cxa-radius-sm)] p-4">
                  <div className="flex items-center gap-2 text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
                    <CalendarDays className="w-4 h-4 text-[var(--cxa-indigo)] dark:text-[var(--cxa-indigo)] shrink-0" />
                    <span className="tabular-nums">{displayDate(selectedOpp.date)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
                    <Clock className="w-4 h-4 text-[var(--cxa-indigo)] dark:text-[var(--cxa-indigo)] shrink-0" />
                    <span>{selectedOpp.time}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] sm:col-span-2">
                    <MapPin className="w-4 h-4 text-[var(--cxa-amber-text)] shrink-0" />
                    <span>{selectedOpp.location}</span>
                  </div>
                </dl>

                {selectedOpp.requirements && (
                  <div>
                    <p className="text-xs font-semibold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] mb-1">
                      شروط وملاحظات المشاركة:
                    </p>
                    <p className="text-xs text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] leading-relaxed">
                      {selectedOpp.requirements}
                    </p>
                  </div>
                )}

                {(() => {
                  const activeReg = getActiveRegistrationForOpp(selectedOpp.id);
                  const verified = isVerifiedForOpp(selectedOpp.id);

                  if (verified) {
                    return (
                      <div className="space-y-3"><div className="p-4 rounded-[var(--cxa-radius-sm)] bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 text-emerald-900 dark:text-emerald-200 text-sm flex items-center gap-2.5">
                        <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                        <span>تم اعتماد حضورك لهذه الفعالية واحتساب نقاطها في رصيدك.</span>
                      </div><MemberEventRating key={activeMember.id+selectedOpp.id} eventId={selectedOpp.id}/></div>
                    );
                  }

                  if (activeReg) {
                    return (
                      <div className="space-y-3">
                        <div className="p-4 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-mist)]/55 dark:bg-[var(--cxa-indigo)]/20 border border-[var(--cxa-indigo)]/25 dark:border-[var(--cxa-indigo)]/35 text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] text-sm">
                          <p className="font-semibold">أنت مسجّل في هذه الفعالية</p>
                          <p className="text-xs text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mt-1">
                            تُضاف نقاط المشاركة إلى رصيدك بعد اعتماد الحضور الفعلي من لوحة إدارة الجمعية.
                          </p>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              cancelRegistration(activeReg.id);
                              setSelectedOpp(null);
                            }}
                            className="text-xs font-semibold text-[var(--cxa-amber-text)] hover:opacity-80"
                          >
                            إلغاء التسجيل
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedOpp(null)}
                            className="px-4 py-2 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-ink)] dark:bg-[var(--cxa-ink)] text-[var(--cxa-white)] text-sm font-medium hover:opacity-90"
                          >
                            إغلاق
                          </button>
                        </div>
                      </div>
                    );
                  }

                  if (confirmingRegistration) {
                    return (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-4 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-mist)]/70 dark:bg-[var(--cxa-indigo)]/15 border border-[var(--cxa-amber-text)]/35 space-y-3"
                      >
                        <p className="text-sm font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
                          تأكيد التسجيل
                        </p>
                        <p className="text-xs text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] leading-relaxed">
                          هل ترغب بالتسجيل في &quot;{selectedOpp.title}&quot;؟ لا يمثل هذا الطلب حجزًا رسميًا.
                        </p>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <button
                            type="button"
                            onClick={handleConfirmRegister}
                            className="px-4 py-2 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-indigo)] text-[var(--cxa-white)] text-sm font-semibold hover:bg-[var(--cxa-indigo)]"
                          >
                            تأكيد
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmingRegistration(false)}
                            className="px-4 py-2 rounded-[var(--cxa-radius-sm)] border border-[var(--cxa-ink-text)]/15 dark:border-[var(--cxa-gold)]/20 bg-[var(--cxa-white)] dark:bg-[var(--cxa-ink)] text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] text-sm font-medium hover:bg-[var(--cxa-mist)]/40 dark:hover:bg-[var(--cxa-ink)]"
                          >
                            تراجع
                          </button>
                        </div>
                      </motion.div>
                    );
                  }

                  return (
                    <div className="flex items-center justify-between gap-3 pt-3 border-t border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/12">
                      <button
                        type="button"
                        onClick={() => setSelectedOpp(null)}
                        className="px-4 py-2 text-sm font-medium text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] hover:text-[var(--cxa-ink-text)] dark:hover:text-[var(--cxa-white)]"
                      >
                        إغلاق
                      </button>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setConfirmingRegistration(true)}
                        className="px-5 py-2.5 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-indigo)] text-[var(--cxa-white)] text-sm font-semibold hover:bg-[var(--cxa-indigo)] shadow-sm transition-colors"
                      >
                        التسجيل في الفعالية
                      </motion.button>
                    </div>
                  );
                })()}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
