import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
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
import { LAMMAH_EASE, LAMMAH_SPRING } from './motion/LammahMotion';
import { BrandLogo } from './BrandLogo';
import { MemberAvatar } from './MemberAvatar';
import { AssociationLogo } from './AssociationLogo';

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

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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
  ).length;

  const memberNav: NavItem<MemberRoute>[] = [
    { id: 'dashboard', label: 'الرئيسية', shortLabel: 'الرئيسية', icon: LayoutDashboard },
    { id: 'agent', label: 'وكيل لمّاح الذكي', shortLabel: 'لمّاح', icon: Bot },
    { id: 'opportunities', label: 'الفرص والفعاليات', shortLabel: 'الفرص', icon: Compass },
    { id: 'points', label: 'نقاط المشاركة', shortLabel: 'النقاط', icon: Award },
    { id: 'notes', label: 'لوحة الملاحظات', shortLabel: 'ملاحظات', icon: StickyNote },
    { id: 'renewal', label: 'تقييم التجديد', shortLabel: 'التجديد', icon: ClipboardCheck },
    { id: 'profile', label: 'الملف والأهداف', shortLabel: 'ملفي', icon: User },
  ];

  const adminNav: NavItem<AdminRoute>[] = [
    { id: 'overview', label: 'نظرة عامة', shortLabel: 'الرئيسية', icon: LayoutDashboard },
    {
      id: 'proposals',
      label: 'مقترحات الوكيل',
      shortLabel: 'المقترحات',
      icon: Lightbulb,
      badge: newProposalsCount > 0 ? newProposalsCount : undefined,
    },
    { id: 'opportunities', label: 'الفعاليات والفرص', shortLabel: 'الفعاليات', icon: CalendarDays },
    { id: 'gamification', label: 'الحضور والنقاط', shortLabel: 'النقاط', icon: Award },
    { id: 'feedback', label: 'الملاحظات والتجديد', shortLabel: 'الملاحظات', icon: MessageSquareText },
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
    <div className="flex flex-col h-full bg-[#FFFDF9] dark:bg-[#161616] text-[#1A1A1A] dark:text-[#FFFAF5] select-none transition-colors">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-5 min-h-[82px] py-2 border-b border-[#1A1A1A]/8 dark:border-[#FFE6D0]/10">
        <div className="flex items-center gap-3 min-w-0">
          <AssociationLogo className="!w-[120px]" />
          <BrandLogo compact size="sm" />
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="إغلاق القائمة الجانبية"
          className="lg:hidden p-2 rounded-xl text-[#524B44] dark:text-[#D8CFC6] hover:bg-[#FFE6D0]/60 dark:hover:bg-[#2B2B2B]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Demo account controls; five main routes live in the mobile dock. */}
      <div className="px-4 pt-4 pb-4 border-b border-[#1A1A1A]/8 dark:border-[#FFE6D0]/10 space-y-3">
        <div
          role="group"
          aria-label="تبديل نوع الحساب التجريبي"
          className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#FFE6D0]/55 dark:bg-[#232323] border border-[#1A1A1A]/8 dark:border-[#FFE6D0]/12"
        >
          <button
            type="button"
            onClick={() => handleSelectRole('member')}
            className={`px-2.5 py-2 text-[13px] font-semibold rounded-lg transition-all whitespace-nowrap ${
              role === 'member'
                ? 'bg-[#2038E2] text-[#FFFAF5] shadow-sm'
                : 'text-[#524B44] dark:text-[#D8CFC6] hover:text-[#1A1A1A] dark:hover:text-[#FFFAF5]'
            }`}
          >
            بوابة العضو
          </button>
          <button
            type="button"
            onClick={() => handleSelectRole('admin')}
            className={`px-2.5 py-2 text-[13px] font-semibold rounded-lg transition-all whitespace-nowrap ${
              role === 'admin'
                ? 'bg-[#1A1A1A] dark:bg-[#FF5A00] text-[#FFFAF5] shadow-sm'
                : 'text-[#524B44] dark:text-[#D8CFC6] hover:text-[#1A1A1A] dark:hover:text-[#FFFAF5]'
            }`}
          >
            إدارة الجمعية
          </button>
        </div>

        {role === 'member' && (
          <div ref={memberPickerRef} className="relative">
            <span id="member-picker-label" className="mb-1.5 block text-[12px] font-medium text-[#524B44] dark:text-[#D8CFC6]">
              حسابك
            </span>
            <button
              type="button"
              aria-label="قائمة حساب العضو"
              aria-haspopup="menu"
              aria-expanded={memberPickerOpen}
              aria-controls="demo-member-list"
              onClick={() => setMemberPickerOpen((value) => !value)}
              className={`flex w-full items-center gap-2.5 rounded-2xl border bg-white px-2.5 py-2.5 text-right shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2038E2] dark:bg-[#262626] ${memberPickerOpen ? 'border-[#2038E2] ring-2 ring-[#2038E2]/10 dark:border-[#8CA4FF]' : 'border-[#1A1A1A]/12 hover:border-[#2038E2]/45 dark:border-white/15'}`}
            >
              <MemberAvatar memberId={activeMember.id} size="sm" />
              <span id="member-picker-value" className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">{activeMember.fullName}</span>
                <span className="block truncate text-[11px] text-[#787067] dark:text-[#B8AAA0]">{activeMember.city} · عضو تجريبي</span>
              </span>
              <ChevronDown className={`h-4 w-4 shrink-0 text-[#63718B] transition-transform duration-200 ${memberPickerOpen ? 'rotate-180' : ''}`} />
            </button>
            {memberPickerOpen && (
              <div
                id="demo-member-list"
                role="menu"
                aria-label="قائمة حساب العضو"
                className="absolute inset-x-0 top-[calc(100%+8px)] z-50 max-h-[min(310px,46dvh)] overflow-y-auto rounded-2xl border border-[#1A1A1A]/10 bg-white p-1.5 shadow-[0_18px_48px_-18px_rgba(26,26,50,.32)] dark:border-white/15 dark:bg-[#272727]"
              >
                <button type="button" role="menuitem" onClick={() => { setMemberRoute('profile'); setMemberPickerOpen(false); setMobileMenuOpen(false); }} className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-right text-[13px] font-semibold text-[#243A88] hover:bg-[#EEF2FF] dark:text-[#B7C8FF] dark:hover:bg-white/10"><User className="h-4 w-4" />الملف والأهداف</button>
                <p className="border-t border-[#1A1A1A]/10 px-2.5 pb-1 pt-3 text-[11px] text-[#787067] dark:border-white/10 dark:text-[#C7BEB7]">تبديل العضو التجريبي</p>
                {db.members.map((m) => {
                  const selected = activeMember.id === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={selected}
                      onClick={() => { setActiveMemberId(m.id); setMemberPickerOpen(false); setMobileMenuOpen(false); }}
                      className={`flex min-h-12 w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-right transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2038E2] ${selected ? 'bg-[#EAF0FF] text-[#2038E2] dark:bg-[#283660] dark:text-[#C8D6FF]' : 'text-[#1A1A1A] hover:bg-[#FFF3E8] dark:text-[#FFFAF5] dark:hover:bg-[#39302B]'}`}
                    >
                      <MemberAvatar memberId={m.id} size="sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-semibold">{m.fullName}</span>
                        <span className="block truncate text-[11px] opacity-70">{m.city} · {m.jobTitle}</span>
                      </span>
                      {selected && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                    </button>
                  );
                })}
                {onReturnToLanding && (
                  <button type="button" role="menuitem" onClick={() => { setMemberPickerOpen(false); setMobileMenuOpen(false); onReturnToLanding(); }} className="mt-2 flex min-h-11 w-full items-center gap-2 rounded-xl border-t border-[#1A1A1A]/10 px-3 text-right text-[13px] font-semibold text-[#B23C42] hover:bg-[#FFF0F1] dark:border-white/10 dark:text-[#FFB4B6] dark:hover:bg-white/10"><LogOut className="h-4 w-4" />تسجيل الخروج</button>
                )}
              </div>
            )}
          </div>
        )}
        {role === 'admin' && (
          <div ref={memberPickerRef} className="relative">
            <button type="button" aria-label="قائمة حساب الإدارة" aria-haspopup="menu" aria-expanded={memberPickerOpen} aria-controls="admin-account-menu" onClick={() => setMemberPickerOpen((v) => !v)} className="flex w-full items-center gap-2.5 rounded-2xl border border-[#1A1A1A]/10 bg-white px-3 py-3 text-right shadow-sm hover:border-[#2038E2]/40 focus-visible:ring-2 focus-visible:ring-[#2038E2] dark:border-white/15 dark:bg-[#262626]">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2038E2] text-white"><ShieldCheck className="h-4 w-4" /></span>
              <span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-bold">فريق إدارة الجمعية</span><span className="text-[11px] text-[#787067] dark:text-[#B8AAA0]">حساب إداري تجريبي</span></span>
              <ChevronDown className={'h-4 w-4 text-[#63718B] transition-transform ' + (memberPickerOpen ? 'rotate-180' : '')} />
            </button>
            {memberPickerOpen && (
              <div id="admin-account-menu" role="menu" aria-label="خيارات حساب الإدارة" className="absolute inset-x-0 top-[calc(100%+8px)] z-50 rounded-2xl border border-[#1A1A1A]/10 bg-white p-2 shadow-xl dark:border-white/15 dark:bg-[#272727]">
                <button type="button" role="menuitem" onClick={() => { setAdminRoute('settings'); setMemberPickerOpen(false); setMobileMenuOpen(false); }} className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-right text-[13px] hover:bg-[#EEF2FF] dark:hover:bg-white/10"><Settings className="h-4 w-4" />إعدادات الإدارة</button>
                {onReturnToLanding && <button type="button" role="menuitem" onClick={() => { setMemberPickerOpen(false); setMobileMenuOpen(false); onReturnToLanding(); }} className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-right text-[13px] font-semibold text-[#B23C42] hover:bg-[#FFF0F1] dark:text-[#FFB4B6] dark:hover:bg-white/10"><LogOut className="h-4 w-4" />تسجيل الخروج</button>}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Navigation Links with smooth spring indicator */}
      <nav aria-label={mobileMenuOpen ? 'خيارات إضافية' : 'التنقل الرئيسي'} className="min-h-0 flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {mobileMenuOpen && (
          <p className="px-3.5 pb-2 text-[12px] font-bold text-[#787067] dark:text-[#B0A9A2]">المزيد</p>
        )}
        {role === 'member'
          ? (mobileMenuOpen ? memberNav.slice(5) : memberNav).map((item) => {
              const Icon = item.icon;
              const active = memberRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMemberRoute(item.id);
                    setMobileMenuOpen(false);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`relative min-h-11 w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-[15px] font-medium transition-colors text-right ${
                    active
                      ? 'text-[#2038E2] dark:text-[#FFFAF5] font-semibold'
                      : 'text-[#524B44] dark:text-[#D8CFC6] hover:text-[#1A1A1A] dark:hover:text-[#FFFAF5] hover:bg-[#FFE6D0]/45 dark:hover:bg-[#232323]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="member-nav-indicator"
                      transition={LAMMAH_SPRING}
                      className="absolute inset-0 rounded-xl bg-[#FFE6D0]/75 dark:bg-[#2038E2]/22 border border-[#2038E2]/25 dark:border-[#007BFF]/45"
                    />
                  )}
                  <span className="relative flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active
                          ? 'text-[#2038E2] dark:text-[#007BFF]'
                          : 'text-[#787067] dark:text-[#9E958C]'
                      }`}
                    />
                    <span className="min-w-0 whitespace-normal break-words text-right leading-snug">{item.label}</span>
                  </span>
                </button>
              );
            })
          : (mobileMenuOpen ? adminNav.slice(5) : adminNav).map((item) => {
              const Icon = item.icon;
              const active = adminRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setAdminRoute(item.id);
                    setMobileMenuOpen(false);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`relative min-h-11 w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-[15px] font-medium transition-colors text-right ${
                    active
                      ? 'text-[#1A1A1A] dark:text-[#FFFAF5] font-semibold'
                      : 'text-[#524B44] dark:text-[#D8CFC6] hover:text-[#1A1A1A] dark:hover:text-[#FFFAF5] hover:bg-[#FFE6D0]/45 dark:hover:bg-[#232323]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-nav-indicator"
                      transition={LAMMAH_SPRING}
                      className="absolute inset-0 rounded-xl bg-[#FFE6D0]/80 dark:bg-[#FF5A00]/18 border border-[#FF5A00]/30 dark:border-[#FF5A00]/45"
                    />
                  )}
                  <span className="relative flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active
                          ? 'text-[#FF5A00] dark:text-[#FF5A00]'
                          : 'text-[#787067] dark:text-[#9E958C]'
                      }`}
                    />
                    <span className="min-w-0 whitespace-normal break-words text-right leading-snug">{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span className="relative text-[13px] font-mono tabular-nums font-bold text-[#FFFAF5] bg-[#FF5A00] px-2 py-0.5 rounded-md shrink-0">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
      </nav>


    </div>
  );

  return (
    <div className="min-h-screen flex lammah-workspace-bg text-[#1A1A1A] dark:text-[#FFFAF5] transition-colors">
      {/* Desktop Fixed Studio Sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 sticky top-0 h-screen border-l border-[#1A1A1A]/10 dark:border-[#FFE6D0]/10">
        {sidebarContent}
      </aside>

      {/* Mobile Animated Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-[#1A1A1A]/65 backdrop-blur-xs"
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
        <header className="sticky top-0 z-30 h-16 bg-[#FFFAF5]/90 dark:bg-[#1A1A1A]/90 backdrop-blur-md border-b border-[#1A1A1A]/8 dark:border-[#FFE6D0]/10 px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4 transition-colors">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="فتح القائمة الجانبية"
              className="lg:hidden min-h-11 min-w-11 p-2 -mr-2 rounded-xl text-[#1A1A1A] dark:text-[#FFFAF5] hover:bg-[#FFE6D0]/60 dark:hover:bg-[#2B2B2B]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-[15px] min-w-0">
              <span className="text-[#787067] dark:text-[#D8CFC6] hidden sm:inline whitespace-nowrap">
                {role === 'member' ? 'بوابة العضو' : 'لوحة إدارة الجمعية'}
              </span>
              <span className="text-[#1A1A1A]/25 dark:text-[#FFE6D0]/25 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <h1 className="text-[15px] sm:text-base font-bold text-[#1A1A1A] dark:text-[#FFFAF5] truncate">
                {currentTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden sm:inline text-xs font-medium text-[var(--cxa-slate)]">جمعية تجربة العميل · لمّاح</span>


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
              className="fixed bottom-18 lg:bottom-5 left-4 right-4 sm:right-auto sm:left-5 z-50 max-w-md bg-[#1A1A1A] dark:bg-[#2B2B2B] text-[#FFFAF5] px-4 py-3.5 rounded-2xl shadow-xl border border-[#FFE6D0]/20 flex items-center gap-3"
            >
              <CheckCircle2
                className={`w-5 h-5 shrink-0 ${
                  toast.tone === 'error'
                    ? 'text-[#FF5A00]'
                    : toast.tone === 'info'
                      ? 'text-[#007BFF]'
                      : 'text-emerald-400'
                }`}
              />
              <p className="text-sm leading-relaxed flex-1">{toast.message}</p>
              <button
                type="button"
                onClick={dismissToast}
                aria-label="إغلاق الإشعار"
                className="text-[#D8CFC6] hover:text-[#FFFAF5] p-1 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Viewport Body */}
        <main className="flex-1 w-full min-w-0 max-w-[1220px] mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 pb-36 lg:pb-10">
          {children}
        </main>

        {/* Quiet Demo Attribution Footer */}
        <footer className="border-t border-[#1A1A1A]/8 dark:border-[#FFE6D0]/10 bg-[#FFE6D0]/30 dark:bg-[#161616]/80 px-4 sm:px-6 lg:px-8 py-4 mt-auto mb-28 lg:mb-0 transition-colors">
          <div className="mx-auto max-w-[1220px] text-center text-[12px] leading-relaxed text-[#524B44] dark:text-[#D8CFC6]">
            لمّاح — نموذج أولي لجمعية تجربة العميل السعودية · البيانات المعروضة تجريبية لأغراض التقييم.
          </div>
        </footer>

        {/* Five-item floating glass navigation (iOS-inspired). Account and extras remain in the menu. */}
        <nav
          aria-label="التنقل السريع للجوال"
          className="fixed bottom-[max(12px,env(safe-area-inset-bottom))] left-3 right-3 z-40 mx-auto grid h-[74px] max-w-[450px] grid-cols-5 items-stretch gap-1 overflow-hidden rounded-[27px] border border-white/85 bg-white/[0.78] p-1.5 shadow-[0_16px_46px_-16px_rgba(17,30,80,0.35),0_2px_12px_rgba(17,30,80,0.12)] backdrop-blur-[26px] backdrop-saturate-150 dark:border-white/20 dark:bg-[#1B2233]/[0.86] lg:hidden"
        >
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent dark:via-white/50" />
          {(role === 'member' ? mobileQuickMemberNav : mobileQuickAdminNav).map((item) => {
            const Icon = item.icon;
            const active = role === 'member' ? memberRoute === item.id : adminRoute === item.id;
            const accent = role === 'member' ? 'text-[#2038E2] dark:text-[#C4D6FF]' : 'text-[#C35319] dark:text-[#FFD0B5]';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (role === 'member') setMemberRoute(item.id as MemberRoute);
                  else setAdminRoute(item.id as AdminRoute);
                }}
                aria-current={active ? 'page' : undefined}
                className={[
                  'group relative flex min-w-0 min-h-14 flex-col items-center justify-center gap-1 rounded-[19px] outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#2038E2]',
                  active ? accent : 'text-[#667187] hover:text-[#283D82] dark:text-[#AEBAD1] dark:hover:text-white',
                ].join(' ')}
              >
                {active && (
                  <motion.span
                    layoutId={role === 'member' ? 'mobile-member-glass-indicator' : 'mobile-admin-glass-indicator'}
                    transition={LAMMAH_SPRING}
                    className={role === 'member'
                      ? 'absolute inset-0 rounded-[19px] border border-[#2038E2]/15 bg-[#E9EEFF]/95 shadow-[0_3px_12px_rgba(32,56,226,0.10)] dark:border-[#7C9DFF]/20 dark:bg-[#35436D]/80'
                      : 'absolute inset-0 rounded-[19px] border border-[#FF5A00]/15 bg-[#FFF0E4]/95 shadow-sm dark:border-[#FFAE70]/20 dark:bg-[#573A32]/75'}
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
