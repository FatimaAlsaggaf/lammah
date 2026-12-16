import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as wait } from 'node:timers/promises';
import { chromium } from 'playwright';

const url = 'http://127.0.0.1:4173';
const server = spawn('node', ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '4173', '--strictPort'], {
  stdio: 'inherit',
});

async function waitForServer() {
  for (let i = 0; i < 90; i++) {
    try { if ((await fetch(url)).ok) return; } catch { /* waiting for dev server */ }
    await wait(400);
  }
  throw new Error('Vite server failed to start');
}

async function checkWidth(page, label) {
  const dimensions = await page.evaluate(() => ({
    viewport: window.innerWidth,
    html: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
  }));
  assert(dimensions.html <= dimensions.viewport + 2,
    label + ': horizontal overflow ' + JSON.stringify(dimensions));
}

let browser;
try {
  await waitForServer();
  browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  for (const width of [320, 375, 390, 430, 768, 1024, 1440]) {
    const page = await browser.newPage({
      viewport: { width, height: width <= 430 ? 700 : 850 },
      reducedMotion: 'reduce',
      deviceScaleFactor: 1,
    });
    const jsErrors = [];
    page.on('pageerror', error => jsErrors.push(error.message));

    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.getByRole('heading', { name: /العضوية، ليست بطاقة/ }).waitFor();
    await checkWidth(page, 'landing ' + width);
    assert((await page.locator('.lammah-landing-gradient').evaluate(el => getComputedStyle(el).backgroundImage)).includes('radial-gradient'),
      'soft pastel brand gradient must render at ' + width);
    const associationLogo = page.getByRole('img', { name: 'جمعية تجربة العميل' }).first();
    await associationLogo.waitFor();
    assert(await associationLogo.evaluate(img => img.complete && img.naturalWidth > 0),
      'official CXA logo must load at ' + width);
    const cxTokens = await page.evaluate(() => ({
      indigo: getComputedStyle(document.documentElement).getPropertyValue('--cxa-indigo').trim().toUpperCase(),
      body: getComputedStyle(document.body).backgroundColor,
    }));
    assert.equal(cxTokens.indigo, '#3D3D96', 'official CXA tokens must be loaded');
    const ctaColor = await page.getByRole('button', { name: 'الدخول كتجربة عضو' })
      .evaluate(el => getComputedStyle(el).backgroundColor);
    assert.equal(ctaColor, 'rgb(154, 106, 30)', 'primary landing action must use the CXA amber token');
    assert(!await page.locator('html').evaluate(el => el.classList.contains('dark')), 'CXA default UI must be light');
    const entry = page.getByRole('button', { name: 'الدخول كتجربة عضو' });
    await entry.click();
    const dialog = page.getByRole('dialog');
    await dialog.waitFor();
    await checkWidth(page, 'member onboarding ' + width);
    await page.getByRole('button', { name: 'إغلاق نافذة تحديد الأهداف' }).click();
    await checkWidth(page, 'member dashboard ' + width);
    await page.getByRole('heading', { name: 'سارة العتيبي' }).waitFor();
    await page.getByText('عضوية سفير', { exact: true }).first().waitFor();
    await page.getByText('هدفك الحالي', { exact: true }).waitFor();
    await page.getByRole('button', { name: 'ملفي ومزايا عضويتي' }).waitFor();
    await page.getByRole('button', { name: 'ملفي ومزايا عضويتي' }).click();
    await page.getByRole('heading', { name: 'محفظة العضوية' }).waitFor();
    const wallet = page.getByRole('group', { name: 'محفظة بطاقات العضوية' });
    assert.equal(await wallet.locator('[data-wallet-card]').count(), 3, 'three real CXA membership categories');
    assert.equal(await wallet.locator('[data-wallet-card][data-current="true"]').count(), 1, 'exactly one active demo tier');
    const activeWalletCard = wallet.getByRole('button', { name: 'عرض تفاصيل عضوية سفير' });
    await activeWalletCard.click();
    assert.equal(await activeWalletCard.getAttribute('aria-expanded'), 'true', 'tap should pull active membership card');
    await page.getByText('بطاقة حسابك النشط', { exact: true }).waitFor();
    await wallet.getByRole('button', { name: 'إعادة البطاقة إلى المحفظة' }).click({ position: { x: 20, y: 180 } });
    assert.equal(await activeWalletCard.getAttribute('aria-expanded'), 'false', 'wallet pocket tucks card back');
    await wallet.getByRole('button', { name: 'عرض تفاصيل عضوية منتسب' }).click();
    await page.getByText('فئة متاحة للاطلاع، وليست مفعّلة في حسابك').waitFor();
    await checkWidth(page, 'membership wallet ' + width);
    if (width < 1024) {
      await page.getByRole('navigation', { name: 'التنقل السريع للجوال' })
        .getByRole('button', { name: 'الرئيسية' }).click();
    } else {
      await page.getByRole('navigation', { name: 'التنقل الرئيسي' })
        .getByRole('button', { name: 'الرئيسية' }).click();
    }
    if (width >= 1024) {
      const sidebarBrand = page.locator('.lammah-sidebar').first();
      assert.equal(await sidebarBrand.getByRole('img', { name: 'شعار لمّاح' }).count(), 0,
        'association logo is dominant in sidebar');
      await sidebarBrand.getByRole('img', { name: 'جمعية تجربة العميل' }).waitFor();
    }

    if (width >= 1024) {
      const activeSidebarButton = page.getByRole('navigation', { name: 'التنقل الرئيسي' })
        .getByRole('button', { name: 'الرئيسية' });
      assert.equal(await activeSidebarButton.getAttribute('aria-current'), 'page');
      const indicator = activeSidebarButton.locator('.lammah-sidebar-active-indicator');
      const visual = await indicator.evaluate(el => getComputedStyle(el).backgroundImage);
      assert(visual.includes('linear-gradient'), 'active sidebar should use a vivid indigo gradient');
      const iconBackground = await activeSidebarButton.locator('.lammah-sidebar-icon')
        .evaluate(el => getComputedStyle(el).backgroundColor);
      assert.notEqual(iconBackground, 'rgba(0, 0, 0, 0)', 'active icon needs a visible visual container');
      const agentNav = page.getByRole('navigation', { name: 'التنقل الرئيسي' })
        .getByRole('button', { name: 'وكيل لمّاح الذكي' });
      const inactiveIcon = await agentNav.locator('.lammah-sidebar-icon')
        .evaluate(el => getComputedStyle(el).color);
      assert.notEqual(inactiveIcon, 'rgb(99, 97, 110)', 'inactive icons must no longer be muted grey');
      await page.getByRole('button', { name: 'فتح القائمة الجانبية' }).click();
      await page.getByRole('navigation', { name: 'التنقل الرئيسي' }).waitFor({ state: 'hidden' });
      await checkWidth(page, 'collapsed desktop sidebar ' + width);
      await page.getByRole('button', { name: 'فتح القائمة الجانبية' }).click();
      await page.getByRole('navigation', { name: 'التنقل الرئيسي' }).waitFor({ state: 'visible' });
    }


    if (width === 390) {
      // Other goals must be editable on the very step in which "هدف آخر" is chosen.
      await page.getByRole('button', { name: 'تعديل الأهداف' }).click();
      await page.getByRole('button', { name: 'ابدأ تخصيص رحلتي' }).click();
      const customButton = page.getByRole('button', { name: /هدف آخر/ });
      if ((await customButton.getAttribute('aria-pressed')) !== 'true') await customButton.click();
      const customInput = page.getByRole('textbox', { name: /وش هدفك الآخر/ });
      await customInput.waitFor({ state: 'visible' });
      // Check that an empty custom goal cannot be submitted, even when the member has saved goals.
      await customInput.fill('');
      await page.getByRole('button', { name: 'متابعة وتحديد المجالات' }).click();
      await page.getByText('اكتب هدفك الآخر في الحقل الظاهر أسفل الخيارات للمتابعة.').waitFor();
      await customInput.fill('أرغب في تطوير تجربة كبار السن في الخدمات الرقمية');
      await page.getByRole('button', { name: 'متابعة وتحديد المجالات' }).click();
      await page.getByRole('button', { name: 'حفظ الأهداف وتفعيل توصيات لمّاح' }).click();
      await page.getByText('أرغب في تطوير تجربة كبار السن في الخدمات الرقمية').first().waitFor();
      const savedGoal = await page.evaluate(() => {
        const saved = JSON.parse(localStorage.getItem('lammah_cx_demo_db_v1') || '{}');
        return saved.memberGoals?.find(goal => goal.memberId === 'mem-1' && goal.category === 'custom')?.title;
      });
      assert.equal(savedGoal, 'أرغب في تطوير تجربة كبار السن في الخدمات الرقمية', 'custom goal must be saved in demo data');
    }

    if (width < 1024) {
      const nav = page.getByRole('navigation', { name: 'التنقل السريع للجوال' });
      await nav.waitFor();
      assert.equal(await nav.getByRole('button').count(), 5, 'expected exactly five glass tabs');
      await nav.getByRole('button', { name: 'النقاط' }).click();
      await page.getByRole('heading', { name: 'لوحة المتصدرين' }).waitFor();
      await page.getByRole('img', { name: 'مساعد لمّاح الذكي' }).first().waitFor();
      const avatar = page.getByRole('img', { name: 'مساعد لمّاح الذكي' }).first();
      assert.equal(await avatar.locator('.lammah-avatar-eye').count(), 2,
        'agent should have two independent blinking eyes');
      const avatarSkin = await avatar.locator('[style*="radial-gradient"]').first()
        .evaluate(el => getComputedStyle(el).backgroundImage);
      assert(avatarSkin.includes('radial-gradient'),
        '21st.dev-style orb must keep the layered radial-gradient skin');
      assert(avatarSkin.includes('79, 70, 229'),
        'orb should have the vivid indigo highlight from the agreed palette');
      const animationsReduced = await avatar.locator('.lammah-avatar-eye').first()
        .evaluate(el => getComputedStyle(el).animationName);
      assert.equal(animationsReduced, 'none', 'reduced-motion setting must suppress blinking');
      await checkWidth(page, 'leaderboard ' + width);
      assert.equal(await page.locator('.lammah-podium-step').count(), 3,
        'leaderboard podium should present 3 valid participants');
      const podiumRanks = await page.locator('.lammah-podium-step [aria-label^="المركز"]').allTextContents();
      assert.deepEqual(podiumRanks, ['2', '1', '2'], 'equal totals should show tied second places');
      if (width === 390) {
        const consent = page.getByRole('checkbox', { name: /أوافق على إظهار اسمي/ });
        assert.equal(await consent.isChecked(), true, 'fictional demo participant is initially opted in');
        await consent.uncheck();
        assert.equal(await consent.isChecked(), false, 'member can withdraw public ranking consent');
        await consent.check();
        assert.equal(await consent.isChecked(), true, 'member can opt back in');
        await page.getByRole('button', { name: 'آخر 30 يومًا' }).click();
        await checkWidth(page, '30-day leaderboard ' + width);
      }
      await nav.getByRole('button', { name: 'ملاحظات' }).click();
      await page.getByRole('heading', { name: 'لوحة أفكاري' }).waitFor();
      assert((await page.locator('.lammah-paper-note').count()) > 0, 'saved notes should render as paper');
      const paperBackground = await page.locator('.lammah-paper-note').first()
        .evaluate(el => getComputedStyle(el).backgroundColor);
      assert.notEqual(paperBackground, 'rgba(0, 0, 0, 0)', 'notes should have a real paper color');
      const noteTexture = await page.locator('.lammah-paper-note').first()
        .evaluate(el => getComputedStyle(el).backgroundImage);
      assert(noteTexture.includes('repeating-linear-gradient'),
        'paper notes should keep ruled-paper texture');
      await checkWidth(page, 'sticky note canvas ' + width);
      await nav.getByRole('button', { name: 'الرئيسية' }).click();
      await page.getByRole('button', { name: 'فتح القائمة الجانبية' }).click();
      const extras = page.getByRole('navigation', { name: 'خيارات إضافية' });
      assert.equal(await extras.getByRole('button').count(), 2,
        'drawer should show only profile and renewal instead of duplicating mobile dock');
      await extras.getByRole('button', { name: 'الملف والأهداف' }).waitFor();
      assert.equal(await extras.getByRole('button', { name: 'الرئيسية' }).count(), 0,
        'main tabs must not be repeated in the drawer');
      await page.getByRole('button', { name: 'قائمة حساب العضو' }).click();
      await page.getByRole('menuitem', { name: 'تسجيل الخروج' }).click();
      await page.getByRole('heading', { name: /العضوية، ليست بطاقة/ }).waitFor();
      await checkWidth(page, 'return to landing ' + width);
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.getByRole('heading', { name: /العضوية، ليست بطاقة/ }).waitFor();
      await page.getByRole('button', { name: 'استكشاف لوحة إدارة الجمعية' }).click();
      const adminNav = page.getByRole('navigation', { name: 'التنقل السريع للجوال' });
      assert.equal(await adminNav.getByRole('button').count(), 5, 'expected five admin glass tabs');
      await page.getByRole('button', { name: 'فتح القائمة الجانبية' }).click();
      const adminExtras = page.getByRole('navigation', { name: 'خيارات إضافية' });
      assert.equal(await adminExtras.getByRole('button').count(), 1, 'admin drawer should only show settings');
      await adminExtras.getByRole('button', { name: 'الإعدادات' }).waitFor();
      await page.getByRole('button', { name: 'إغلاق القائمة الجانبية' }).click();
      await checkWidth(page, 'admin dashboard ' + width);
    } else {
      await page.getByRole('button', { name: 'قائمة حساب العضو' }).click();
      await page.getByRole('menuitem', { name: 'تسجيل الخروج' }).click();
      await page.getByRole('button', { name: 'استكشاف لوحة إدارة الجمعية' }).click();
      await checkWidth(page, 'desktop admin dashboard ' + width);
    }

    // Administration decides; agent analysis does not await a text reply.
    if (width === 390 || width === 1440) {
      if (width < 1024) {
        await page.getByRole('navigation', { name: 'التنقل السريع للجوال' })
          .getByRole('button', { name: 'المقترحات' }).click();
      } else {
        await page.getByRole('navigation', { name: 'التنقل الرئيسي' })
          .getByRole('button', { name: /مقترحات الوكيل/ }).click();
      }
      await page.getByRole('heading', { name: 'مقترحات المبادرات' }).waitFor();
      await page.getByText('اكتشاف الاحتياج', { exact: true }).waitFor();
      await page.getByText('مراجعة الإدارة', { exact: true }).waitFor();
      await page.getByText('نشر المبادرة', { exact: true }).waitFor();
      const reviewNotes = page.locator('details').filter({ has: page.locator('#review-note-prop-seed-1') }).first();
      await reviewNotes.locator('summary').click();
      const field = reviewNotes.getByRole('textbox', { name: /ملاحظة داخلية للقرار/ });
      await field.fill('مراجعة الجدول الزمني مع فريق الفعاليات.');
      await reviewNotes.getByRole('button', { name: 'حفظ الملاحظة' }).click();
      await reviewNotes.getByText('حُفظت').waitFor();
      const review = await page.evaluate(() => {
        const saved = JSON.parse(localStorage.getItem('lammah_cx_demo_db_v1') || '{}');
        return saved.initiativeProposals?.find(p => p.id === 'prop-seed-1');
      });
      assert.equal(review.adminNotes, 'مراجعة الجدول الزمني مع فريق الفعاليات.');
      assert.equal(review.status, 'under_review', 'writing an admin note must not publish the proposal');
      await checkWidth(page, 'admin proposal review ' + width);
    }

    assert.equal(jsErrors.length, 0, 'JavaScript page errors at ' + width + ': ' + jsErrors.join('; '));
    console.log('PASS viewport ' + width + 'px: landing, demo login, navigation, admin');
    await page.close();
  }
  // The regular-motion experience must actually blink, not just look correct.
  const motionPage = await browser.newPage({
    viewport: { width: 390, height: 760 },
    reducedMotion: 'no-preference',
  });
  await motionPage.goto(url, { waitUntil: 'domcontentloaded' });
  await motionPage.getByRole('button', { name: 'الدخول كتجربة عضو' }).click();
  await motionPage.getByRole('button', { name: 'إغلاق نافذة تحديد الأهداف' }).click();
  await motionPage.getByRole('navigation', { name: 'التنقل السريع للجوال' })
    .getByRole('button', { name: 'النقاط' }).click();
  const regularEye = motionPage.getByRole('img', { name: 'مساعد لمّاح الذكي' }).first()
    .locator('.lammah-avatar-eye').first();
  const regularAnimation = await regularEye.evaluate(el => ({
    name: getComputedStyle(el).animationName,
    duration: getComputedStyle(el).animationDuration,
  }));
  assert.equal(regularAnimation.name, 'lammah-avatar-blink',
    'normal motion must use the original blink animation');
  assert.equal(regularAnimation.duration, '3.6s',
    'normal blink cadence should match the supplied component');
  await checkWidth(motionPage, 'animated avatar viewport');
  await motionPage.close();
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
}
