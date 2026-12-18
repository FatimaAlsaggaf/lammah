import { PageGuide } from './PageGuide';
import { getRenewalFollowupCandidates, countRenewalFollowups } from '../services/renewalFollowup';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Award,
  BellRing,
  Bot,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Compass,
  LayoutDashboard,
  House,
  Lightbulb,
  LogOut,
  Menu,
  MessageSquareText,
  Settings,
  ShieldCheck,
  StickyNote,
  User,
  X,
} from 'lucide-react';
import { type AdminRoute, type MemberRoute, useLammah } from '../context/LammahContext';
import { LAMMAH_EASE, LAMMAH_SPRING, LammahOrb } from './motion/LammahMotion';
import { BrandLogo } from './BrandLogo';
import { MemberAvatar } from './MemberAvatar';
import { AssociationLogo } from './AssociationLogo';

function CompassNavIcon({className=''}:{className?:string}){
 return <svg className={className+' lammah-compass'} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path className="lammah-compass-needle" d="m16 8-2.4 5.6L8 16l2.4-5.6Z" fill="currentColor" fillOpacity=".22"/><circle cx="12" cy="12" r=".7" fill="currentColor" stroke="none"/></svg>
}
interface NavItem<T extends string> {
  id: T;
  label: string;
  shortLabel?: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export function LammahLogoMark({ light = false }: { light?: boolean }) {
  return <BrandLogo onDark={light} />;
}

function AgentNavIcon({className=''}:{className?:string}){return <span className={'inline-flex items-center justify-center '+className}><LammahOrb size="xs"/></span>}

export function LayoutShell({ children, onReturnToLanding }: { children: React.ReactNode; onReturnToLanding?: () => void }) {
  const {
    db,
    role,
    setRole,
    memberRoute,
    setMemberRoute,
    adminRoute,
    setAdminRoute,
    activeMember,
    setActiveMemberId,
    toast,
    dismissToast,
  } = useLammah();

  const reducedMotion = useReducedMotion();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [memberPickerOpen, setMemberPickerOpen] = useState(false);
  const memberPickerRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!memberPickerOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !memberPickerRef.current?.contains(event.target)) {
        setMemberPickerOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMemberPickerOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [memberPickerOpen]);

  const newProposalsCount = db.initiativeProposals.filter(
    (p) => p.status === 'new' || p.status === 'under_review'
  ).length+(db.contributionRequests??[]).filter(r=>r.status==='submitted'||r.status==='under_review').length;

  const memberNav: NavItem<MemberRoute>[] = [
    { id: 'dashboard', label: 'الرئيسية', shortLabel: 'الرئيسية', icon: CompassNavIcon },
    { id: 'agent', label: 'وكيل لمّاح الذكي', shortLabel: 'لمّاح', icon: AgentNavIcon },
    { id: 'opportunities', label: 'الفرص والفعاليات', shortLabel: 'الفرص', icon: CalendarDays },
    { id: 'points', label: 'نقاط المشاركة', shortLabel: 'النقاط', icon: Award },
    { id: 'notes', label: 'لوحة الملاحظات', shortLabel: 'ملاحظات', icon: StickyNote },
    { id: 'renewal', label: 'تقييم التجديد', shortLabel: 'التجديد', icon: ClipboardCheck },
    { id: 'profile', label: 'الملف والأهداف', shortLabel: 'ملفي', icon: User },
  ];

  const followupPending=useMemo(()=>role==='admin'?countRenewalFollowups(getRenewalFollowupCandidates(db)).pending:0,[db,role]);
  const adminNav: NavItem<AdminRoute>[] = [
    { id: 'overview', label: 'نظرة عامة', shortLabel: 'الرئيسية', icon: LayoutDashboard },
    {
      id: 'proposals',
      label: 'المبادرات والمقترحات',
      shortLabel: 'المقترحات',
      icon: Lightbulb,
      badge: newProposalsCount > 0 ? newProposalsCount : undefined,
    },
    { id: 'opportunities', label: 'الفعاليات والفرص', shortLabel: 'الفعاليات', icon: CalendarDays },
    { id: 'gamification', label: 'الحضور والنقاط', shortLabel: 'النقاط', icon: Award },
    { id: 'feedback', label: 'الملاحظات والتجديد', shortLabel: 'الملاحظات', icon: MessageSquareText },
    { id: 'followup', label: 'متابعة الأعضاء', shortLabel: 'المتابعة', icon: BellRing, badge: followupPending || undefined },
    { id: 'settings', label: 'الإعدادات', shortLabel: 'الإعدادات', icon: Settings },
  ];

  // Five accessible destinations, intentionally odd and uncluttered on mobile.
  const mobileQuickMemberNav = memberNav.slice(0, 5);
  const mobileQuickAdminNav = adminNav.slice(0, 5);

  const currentTitle =
    role === 'member'
      ? memberNav.find((n) => n.id === memberRoute)?.label ?? 'الرئيسية'
      : adminNav.find((n) => n.id === adminRoute)?.label ?? 'نظرة عامة';

  const handleSelectRole = (nextRole: 'member' | 'admin') => {
    setRole(nextRole);
    setMemberPickerOpen(false);
    setMobileMenuOpen(false);
  };

  const sidebarContent = (
    <div className="lammah-sidebar flex flex-col h-full text-[var(--cxa-ink-text)] select-none transition-colors">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-5 min-h-16 py-2">
        <div className="flex items-center gap-3 min-w-0">
          <AssociationLogo className="!w-[136px]" />
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="إغلاق القائمة الجانبية"
          className="lg:hidden p-2 rounded-[var(--cxa-radius-sm)] text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] hover:bg-[var(--cxa-mist)]/60 dark:hover:bg-[var(--cxa-ink)]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Demo account controls; five main routes live in the mobile dock. */}
      <div className="px-4 pt-4 pb-4 border-b border-[var(--cxa-ink-text)]/8 dark:border-[var(--cxa-gold)]/10 space-y-3">
        <div
          role="group"
          aria-label="تبديل نوع الحساب"
          className="grid grid-cols-2 gap-1 p-1 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-mist)]/55 dark:bg-[var(--cxa-ink)] border border-[var(--cxa-ink-text)]/8 dark:border-[var(--cxa-gold)]/12"
        >
          <button
            type="button"
            onClick={() => handleSelectRole('member')}
            className={`px-2.5 py-2 text-[13px] font-semibold rounded-lg transition-all whitespace-nowrap ${
              role === 'member'
                ? 'bg-[var(--cxa-indigo)] text-[var(--cxa-white)] shadow-sm'
                : 'text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] hover:text-[var(--cxa-ink-text)] dark:hover:text-[var(--cxa-white)]'
            }`}
          >
            بوابة العضو
          </button>
          <button
            type="button"
            onClick={() => handleSelectRole('admin')}
            className={`px-2.5 py-2 text-[13px] font-semibold rounded-lg transition-all whitespace-nowrap ${
              role === 'admin'
                ? 'bg-[var(--cxa-indigo)] text-[var(--cxa-white)] shadow-sm'
                : 'text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] hover:text-[var(--cxa-ink-text)] dark:hover:text-[var(--cxa-white)]'
            }`}
          >
            إدارة الجمعية
          </button>
        </div>

        {role === 'member' && (
          <div ref={memberPickerRef} className="relative">
            <span id="member-picker-label" className="mb-1.5 block text-[12px] font-medium text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)]">
              حسابك
            </span>
            <button
              type="button"
              aria-label="قائمة حساب العضو"
              aria-haspopup="menu"
              aria-expanded={memberPickerOpen}
              aria-controls="demo-member-list"
              onClick={() => setMemberPickerOpen((value) => !value)}
              className={`flex w-full items-center gap-2.5 rounded-[var(--cxa-radius-md)] border bg-white px-2.5 py-2.5 text-right shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cxa-indigo)] dark:bg-[var(--cxa-ink)] ${memberPickerOpen ? 'border-[var(--cxa-indigo)] ring-2 ring-[var(--cxa-indigo)]/10 dark:border-[var(--cxa-indigo)]' : 'border-[var(--cxa-ink-text)]/12 hover:border-[var(--cxa-indigo)]/45 dark:border-white/15'}`}
            >
              <MemberAvatar memberId={activeMember.id} size="sm" />
              <span id="member-picker-value" className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">{activeMember.fullName}</span>
                <span className="block truncate text-[11px] text-[var(--cxa-slate)] dark:text-[var(--cxa-lavender)]">عضوية {activeMember.membershipTier}</span>
              </span>
              <ChevronDown className={`h-4 w-4 shrink-0 text-[var(--cxa-indigo)] transition-transform duration-200 ${memberPickerOpen ? 'rotate-180' : ''}`} />
            </button>
            {memberPickerOpen && (
              <div
                id="demo-member-list"
                role="menu"
                aria-label="قائمة حساب العضو"
                className="absolute inset-x-0 top-[calc(100%+8px)] z-50 max-h-[min(360px,52dvh)] overflow-y-auto rounded-2xl lammah-menu-in border border-[var(--cxa-ink-text)]/10 bg-white p-1.5 shadow-[0_18px_48px_-18px_rgba(26,26,50,.32)] dark:border-white/15 dark:bg-[var(--cxa-ink)]"
              >
                <button type="button" role="menuitem" onClick={() => { setMemberRoute('profile'); setMemberPickerOpen(false); setMobileMenuOpen(false); }} className="flex min-h-11 w-full items-center gap-2 rounded-[var(--cxa-radius-sm)] px-3 text-right text-[13px] font-semibold text-[var(--cxa-indigo)] hover:bg-[var(--cxa-surface)] dark:text-[var(--cxa-lavender)] dark:hover:bg-white/10"><User className="h-4 w-4" />الملف والأهداف</button>
                <p className="border-t border-[var(--cxa-ink-text)]/10 px-2.5 pb-1 pt-3 text-[11px] text-[var(--cxa-slate)] dark:border-white/10 dark:text-[var(--cxa-lavender)]">الحسابات</p>
                {db.members.map((m) => {
                  const selected = activeMember.id === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={selected}
                      onClick={() => { setActiveMemberId(m.id); setMemberPickerOpen(false); setMobileMenuOpen(false); }}
                      className={`flex min-h-12 w-full items-center gap-2.5 rounded-[var(--cxa-radius-sm)] px-2.5 py-2 text-right transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cxa-indigo)] ${selected ? 'bg-[var(--cxa-mist)] text-[var(--cxa-indigo)] dark:bg-[var(--cxa-ink)] dark:text-[var(--cxa-lavender)]' : 'text-[var(--cxa-ink-text)] hover:bg-[var(--cxa-surface)] dark:text-[var(--cxa-white)] dark:hover:bg-[var(--cxa-ink)]'}`}
                    >
                      <MemberAvatar memberId={m.id} size="sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-semibold">{m.fullName}</span>
                        <span className="block truncate text-[11px] opacity-70">{m.membershipTier} · {m.city}</span>
                      </span>
                      {selected && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                    </button>
                  );
                })}
                {onReturnToLanding && (
                  <button type="button" role="menuitem" onClick={() => { setMemberPickerOpen(false); setMobileMenuOpen(false); onReturnToLanding(); }} className="mt-2 flex min-h-11 w-full items-center gap-2 rounded-[var(--cxa-radius-sm)] border-t border-[var(--cxa-ink-text)]/10 px-3 text-right text-[13px] font-semibold text-[var(--cxa-error-text)] hover:bg-[var(--cxa-surface)] dark:border-white/10 dark:text-[var(--cxa-lavender)] dark:hover:bg-white/10"><LogOut className="h-4 w-4" />تسجيل الخروج</button>
                )}
              </div>
            )}
          </div>
        )}
        {role === 'admin' && (
          <div ref={memberPickerRef} className="relative">
            <button type="button" aria-label="قائمة حساب الإدارة" aria-haspopup="menu" aria-expanded={memberPickerOpen} aria-controls="admin-account-menu" onClick={() => setMemberPickerOpen((v) => !v)} className="flex w-full items-center gap-2.5 rounded-[var(--cxa-radius-md)] border border-[var(--cxa-ink-text)]/10 bg-white px-3 py-3 text-right shadow-sm hover:border-[var(--cxa-indigo)]/40 focus-visible:ring-2 focus-visible:ring-[var(--cxa-indigo)] dark:border-white/15 dark:bg-[var(--cxa-ink)]">
              <span className="flex h-9 w-9 items-center justify-center rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-indigo)] text-white"><ShieldCheck className="h-4 w-4" /></span>
              <span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-bold">فريق إدارة الجمعية</span><span className="text-[11px] text-[var(--cxa-slate)] dark:text-[var(--cxa-lavender)]">حساب الإدارة</span></span>
              <ChevronDown className={'h-4 w-4 text-[var(--cxa-indigo)] transition-transform ' + (memberPickerOpen ? 'rotate-180' : '')} />
            </button>
            {memberPickerOpen && (
              <div id="admin-account-menu" role="menu" aria-label="خيارات حساب الإدارة" className="absolute inset-x-0 top-[calc(100%+8px)] z-50 rounded-2xl lammah-menu-in border border-[var(--cxa-ink-text)]/10 bg-white p-2 shadow-xl dark:border-white/15 dark:bg-[var(--cxa-ink)]">
                <button type="button" role="menuitem" onClick={() => { setAdminRoute('settings'); setMemberPickerOpen(false); setMobileMenuOpen(false); }} className="flex min-h-11 w-full items-center gap-2 rounded-[var(--cxa-radius-sm)] px-3 text-right text-[13px] hover:bg-[var(--cxa-surface)] dark:hover:bg-white/10"><Settings className="h-4 w-4" />إعدادات الإدارة</button>
                {onReturnToLanding && <button type="button" role="menuitem" onClick={() => { setMemberPickerOpen(false); setMobileMenuOpen(false); onReturnToLanding(); }} className="flex min-h-11 w-full items-center gap-2 rounded-[var(--cxa-radius-sm)] px-3 text-right text-[13px] font-semibold text-[var(--cxa-error-text)] hover:bg-[var(--cxa-surface)] dark:text-[var(--cxa-lavender)] dark:hover:bg-white/10"><LogOut className="h-4 w-4" />تسجيل الخروج</button>}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Navigation Links with smooth spring indicator */}
      <nav aria-label={mobileMenuOpen ? 'خيارات إضافية' : 'التنقل الرئيسي'} className="min-h-0 flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {mobileMenuOpen && (
          <p className="px-3.5 pb-2 text-[12px] font-bold text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">المزيد</p>
        )}
        {role === 'member'
          ? (mobileMenuOpen ? memberNav.slice(5) : memberNav).map((item) => {
              const Icon = item.icon;
              const active = memberRoute === item.id;
              return (
                <motion.button
                  key={item.id}
                  whileHover={reducedMotion ? undefined : { x: -2 }}
                  whileTap={reducedMotion ? undefined : { scale: 0.985 }}
                  transition={{ type: 'spring', stiffness: 390, damping: 30 }}
                  type="button"
                  onClick={() => {
                    setMemberRoute(item.id);
                    setMobileMenuOpen(false);
                  }}
                  aria-current={active ? 'page' : undefined}
                  data-nav-item={item.id}
                  className={`lammah-sidebar-link group relative min-h-11 w-full flex items-center justify-between gap-3 px-3 py-2 rounded-[var(--cxa-radius-md)] text-[15px] font-medium transition-colors text-right ${
                    active
                      ? 'text-white font-semibold'
                      : 'text-[var(--cxa-ink-text)] hover:text-[var(--cxa-indigo)] hover:bg-[var(--cxa-indigo-soft)]/35'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="member-nav-indicator"
                      transition={LAMMAH_SPRING}
                      className="lammah-sidebar-active-indicator absolute inset-0 rounded-[var(--cxa-radius-md)]"
                    />
                  )}
                  <span className="relative flex items-center gap-2.5 min-w-0">
                    <span className="lammah-sidebar-icon relative flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--cxa-radius-sm)]">
                      <Icon className="h-[19px] w-[19px] shrink-0" />
                    </span>
                    <span className="min-w-0 whitespace-normal break-words text-right leading-snug">{item.label}</span>
                  </span>
                </motion.button>
              );
            })
          : (mobileMenuOpen ? adminNav.slice(5) : adminNav).map((item) => {
              const Icon = item.icon;
              const active = adminRoute === item.id;
              return (
                <motion.button
                  key={item.id}
                  whileHover={reducedMotion ? undefined : { x: -2 }}
                  whileTap={reducedMotion ? undefined : { scale: 0.985 }}
                  transition={{ type: 'spring', stiffness: 390, damping: 30 }}
                  type="button"
                  onClick={() => {
                    setAdminRoute(item.id);
                    setMobileMenuOpen(false);
                  }}
                  aria-current={active ? 'page' : undefined}
                  data-nav-item={item.id}
                  className={`lammah-sidebar-link group relative min-h-11 w-full flex items-center justify-between gap-3 px-3 py-2 rounded-[var(--cxa-radius-md)] text-[15px] font-medium transition-colors text-right ${
                    active
                      ? 'text-white font-semibold'
                      : 'text-[var(--cxa-ink-text)] hover:text-[var(--cxa-indigo)] hover:bg-[var(--cxa-indigo-soft)]/35'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-nav-indicator"
                      transition={LAMMAH_SPRING}
                      className="lammah-sidebar-active-indicator absolute inset-0 rounded-[var(--cxa-radius-md)]"
                    />
                  )}
                  <span className="relative flex items-center gap-2.5 min-w-0">
                    <span className="lammah-sidebar-icon relative flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--cxa-radius-sm)]">
                      <Icon className="h-[19px] w-[19px] shrink-0" />
                    </span>
                    <span className="min-w-0 whitespace-normal break-words text-right leading-snug">{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span className="relative text-[13px] font-mono tabular-nums font-bold text-[var(--cxa-white)] bg-[var(--cxa-indigo)] px-2 py-0.5 rounded-md shrink-0">
                      {item.badge}
                    </span>
                  )}
                </motion.button>
              );
            })}
      </nav>


    </div>
  );

  return (
    <div className="min-h-screen flex lammah-workspace-bg text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] transition-colors">
      {/* Desktop Fixed Studio Sidebar */}
      <AnimatePresence initial={false}>
        {desktopSidebarOpen && (
          <motion.aside
            key="desktop-sidebar"
            initial={reducedMotion ? false : { width: 0, opacity: 0 }}
            animate={{ width: 264, opacity: 1 }}
            exit={reducedMotion ? { width: 0, opacity: 0, transition: { duration: 0 } } : { width: 0, opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.27, ease: LAMMAH_EASE }}
            className="hidden lg:block shrink-0 sticky top-0 h-screen overflow-hidden"
          >
            <div className="w-[264px] h-full">{sidebarContent}</div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Mobile Animated Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-[var(--cxa-ink)]/65 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.25, ease: LAMMAH_EASE }}
              className="relative z-10 h-[100dvh] w-[min(320px,88vw)] max-w-[88vw] shadow-2xl"
            >
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Contextual Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-[var(--cxa-paper)]/95 backdrop-blur-md px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4 transition-colors">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                if (window.matchMedia('(min-width: 1024px)').matches) {
                  setDesktopSidebarOpen(value => !value);
                } else {
                  setMobileMenuOpen(true);
                }
              }}
              aria-label="فتح القائمة الجانبية"
              aria-expanded={desktopSidebarOpen}
              className="min-h-11 min-w-11 p-2 -mr-2 rounded-[var(--cxa-radius-sm)] text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] hover:bg-[var(--cxa-mist)]/60 dark:hover:bg-[var(--cxa-ink)]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-[15px] min-w-0">
              <span className="text-[var(--cxa-slate)] dark:text-[var(--cxa-lavender)] hidden sm:inline whitespace-nowrap">
                {role === 'member' ? 'بوابة العضو' : 'لوحة إدارة الجمعية'}
              </span>
              <span className="text-[var(--cxa-ink-text)]/25 dark:text-[var(--cxa-gold)]/25 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <h1 className="text-[15px] sm:text-base font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] truncate">
                {currentTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <PageGuide />
            <AssociationLogo className="!w-[100px] lg:hidden" />



          </div>
        </header>

        {/* Animated Toast Notification */}
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.22, ease: LAMMAH_EASE }}
              className="fixed bottom-18 lg:bottom-5 left-4 right-4 sm:right-auto sm:left-5 z-50 max-w-md bg-[var(--cxa-ink)] dark:bg-[var(--cxa-ink)] text-[var(--cxa-white)] px-4 py-3.5 rounded-[var(--cxa-radius-md)] shadow-xl border border-[var(--cxa-gold)]/20 flex items-center gap-3"
            >
              <CheckCircle2
                className={`w-5 h-5 shrink-0 ${
                  toast.tone === 'error'
                    ? 'text-[var(--cxa-amber-text)]'
                    : toast.tone === 'info'
                      ? 'text-[var(--cxa-indigo)]'
                      : 'text-emerald-400'
                }`}
              />
              <p className="text-sm leading-relaxed flex-1">{toast.message}</p>
              <button
                type="button"
                onClick={dismissToast}
                aria-label="إغلاق الإشعار"
                className="text-[var(--cxa-lavender)] hover:text-[var(--cxa-white)] p-1 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Viewport Body */}
        <main data-portal-role={role} className="flex-1 w-full min-w-0 max-w-[1220px] mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 pb-36 lg:pb-10">
          {children}
        </main>

        {/* Five-item floating glass navigation (iOS-inspired). Account and extras remain in the menu. */}
        <nav
          aria-label="التنقل السريع للجوال"
          className="fixed bottom-[max(12px,env(safe-area-inset-bottom))] left-3 right-3 z-40 mx-auto grid h-[74px] max-w-[450px] grid-cols-5 items-stretch gap-1 overflow-hidden rounded-[var(--cxa-radius-lg)] border border-white/85 bg-white/[0.78] p-1.5 shadow-[0_16px_46px_-16px_rgba(17,30,80,0.35),0_2px_12px_rgba(17,30,80,0.12)] backdrop-blur-[26px] backdrop-saturate-150 dark:border-white/20 dark:bg-[var(--cxa-ink)]/[0.86] lg:hidden"
        >
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent dark:via-white/50" />
          {(role === 'member' ? mobileQuickMemberNav : mobileQuickAdminNav).map((item) => {
            const Icon = item.icon;
            const active = role === 'member' ? memberRoute === item.id : adminRoute === item.id;
            const accent = 'text-[var(--cxa-indigo)]';
            return (
              <button
                key={item.id}
                type="button"
                data-nav-item={item.id}
                onClick={() => {
                  if (role === 'member') setMemberRoute(item.id as MemberRoute);
                  else setAdminRoute(item.id as AdminRoute);
                }}
                aria-current={active ? 'page' : undefined}
                className={[
                  'lammah-mobile-tab group relative flex min-w-0 min-h-14 flex-col items-center justify-center gap-1 rounded-[var(--cxa-radius-lg)] outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[var(--cxa-indigo)]',
                  active ? accent : 'text-[var(--cxa-indigo)] hover:text-[var(--cxa-indigo-hover)]',
                ].join(' ')}
              >
                {active && (
                  <motion.span
                    layoutId={role === 'member' ? 'mobile-member-glass-indicator' : 'mobile-admin-glass-indicator'}
                    transition={LAMMAH_SPRING}
                    className={role === 'member'
                      ? 'absolute inset-0 rounded-[var(--cxa-radius-lg)] border border-[var(--cxa-indigo)]/15 bg-[var(--cxa-indigo-soft)]/65 shadow-[0_3px_12px_rgba(61,61,150,.08)]'
                      : 'absolute inset-0 rounded-[var(--cxa-radius-lg)] border border-[var(--cxa-indigo)]/15 bg-[var(--cxa-indigo-soft)]/65 shadow-[0_3px_12px_rgba(61,61,150,.08)]'}
                  />
                )}
                <Icon className="relative h-5 w-5 shrink-0" />
                <span className="relative block max-w-full truncate px-0.5 text-center text-[10px] font-semibold leading-tight min-[375px]:text-[11px]">
                  {item.shortLabel ?? item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
