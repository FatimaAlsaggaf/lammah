/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { MotionConfig } from 'motion/react';
import { LammahProvider, useLammah } from './context/LammahContext';
import type { UserRole } from './types/domain';
import { LayoutShell } from './components/LayoutShell';
import { OnboardingModal } from './components/OnboardingModal';
import { BrandIntroSplash } from './components/BrandIntroSplash';
import { GuestPortal } from './components/GuestPortal';
import { LandingPage } from './components/LandingPage';
import { PageTransition } from './components/motion/LammahMotion';

// Member Portal Pages
import { MemberDashboardPage } from './pages/member/MemberDashboardPage';
import { OpportunitiesPage } from './pages/member/OpportunitiesPage';
import { AgentChatPage } from './pages/member/AgentChatPage';
import { PointsGamificationPage } from './pages/member/PointsGamificationPage';
import { StickyNotesBoardPage } from './pages/member/StickyNotesBoardPage';
import { RenewalEvaluationPage } from './pages/member/RenewalEvaluationPage';
import { MemberProfilePage } from './pages/member/MemberProfilePage';

// Admin Dashboard Pages
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminFollowupPage } from './pages/admin/AdminFollowupPage';
import { AdminOpportunitiesPage } from './pages/admin/AdminOpportunitiesPage';
import { AdminProposalsPage } from './pages/admin/AdminProposalsPage';
import { AdminGamificationPage } from './pages/admin/AdminGamificationPage';
import { AdminFeedbackPage } from './pages/admin/AdminFeedbackPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

function LammahRouter() {
  const { role, memberRoute, adminRoute } = useLammah();
  const pageKey = role === 'member' ? `member-${memberRoute}` : `admin-${adminRoute}`;

  const renderView = () => {
    if (role === 'member') {
      switch (memberRoute) {
        case 'dashboard':
          return <MemberDashboardPage />;
        case 'opportunities':
          return <OpportunitiesPage />;
        case 'agent':
          return <AgentChatPage />;
        case 'points':
          return <PointsGamificationPage />;
        case 'notes':
          return <StickyNotesBoardPage />;
        case 'renewal':
          return <RenewalEvaluationPage />;
        case 'profile':
          return <MemberProfilePage />;
        default:
          return <MemberDashboardPage />;
      }
    }

    switch (adminRoute) {
      case 'overview':
        return <AdminOverviewPage />;
      case 'followup':
        return <AdminFollowupPage />;
      case 'opportunities':
        return <AdminOpportunitiesPage />;
      case 'proposals':
        return <AdminProposalsPage />;
      case 'gamification':
        return <AdminGamificationPage />;
      case 'feedback':
        return <AdminFeedbackPage />;
      case 'settings':
        return <AdminSettingsPage />;
      default:
        return <AdminOverviewPage />;
    }
  };

  return <PageTransition pageKey={pageKey}>{renderView()}</PageTransition>;
}

const PORTAL_SESSION_KEY = 'lammah_demo_portal_entered_v1';

function readPortalEntry(): boolean {
  if (typeof window === 'undefined') return false;
  const query = new URLSearchParams(window.location.search);
  // Preserve direct demo/filming links used before the new landing screen.
  if (query.get('autostart') === '1' || query.get('journey') === '1') return true;
  try {
    return window.sessionStorage.getItem(PORTAL_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function LammahExperience() {
  const {
    role, activeMember, setRole, setMemberRoute,
    setAdminRoute, setOnboardingOpen,
  } = useLammah();
  const [entered, setEntered] = useState(readPortalEntry);
  const [guestOpen, setGuestOpen] = useState(false);

  const enter = (nextRole: UserRole) => {
    setRole(nextRole);
    setMemberRoute('dashboard');
    setAdminRoute('overview');
    // Let judges experience the full 3-step journey on each new member demo entry.
    setOnboardingOpen(nextRole === 'member');
    try { window.sessionStorage.setItem(PORTAL_SESSION_KEY, '1'); }
    catch { /* Session storage is only a convenience. */ }
    setEntered(true);
  };

  const returnToLanding = () => {
    setOnboardingOpen(false);
    setEntered(false);
    try { window.sessionStorage.removeItem(PORTAL_SESSION_KEY); }
    catch { /* Still return to landing when storage is unavailable. */ }
    // A demo deep link should not silently log the user back in after a refresh.
    const url = new URL(window.location.href);
    if (url.searchParams.has('autostart') || url.searchParams.has('journey')) {
      url.searchParams.delete('autostart');
      url.searchParams.delete('journey');
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    }
  };

  return (
    <>
      {guestOpen ? <GuestPortal onBack={()=>setGuestOpen(false)} /> : entered ? (
        <LayoutShell onReturnToLanding={returnToLanding}>
          <LammahRouter />
        </LayoutShell>
      ) : (
        <LandingPage
          memberId={activeMember.id}
          memberName={activeMember.fullName}
          onEnterMember={() => enter('member')}
          onEnterAdmin={() => enter('admin')}
          onEnterGuest={()=>setGuestOpen(true)}
        />
      )}
      {entered && role === 'member' && <OnboardingModal />}
      <BrandIntroSplash />
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LammahProvider>
        <LammahExperience />
      </LammahProvider>
    </MotionConfig>
  );
}
