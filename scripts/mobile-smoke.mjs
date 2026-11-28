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
    await page.getByRole('heading', { name: /كل عضو له طموح/ }).waitFor();
    await checkWidth(page, 'landing ' + width);
    const entry = page.getByRole('button', { name: 'الدخول كتجربة عضو' });
    await entry.click();
    const dialog = page.getByRole('dialog');
    await dialog.waitFor();
    await checkWidth(page, 'member onboarding ' + width);
    await page.getByRole('button', { name: 'إغلاق نافذة تحديد الأهداف' }).click();
    await checkWidth(page, 'member dashboard ' + width);

    if (width < 1024) {
      const nav = page.getByRole('navigation', { name: 'التنقل السريع للجوال' });
      await nav.waitFor();
      assert.equal(await nav.getByRole('button').count(), 5, 'expected exactly five glass tabs');
      await nav.getByRole('button', { name: 'ملاحظات' }).click();
      await nav.getByRole('button', { name: 'الرئيسية' }).click();
      await page.getByRole('button', { name: 'فتح القائمة الجانبية' }).click();
      await page.getByRole('button', { name: 'الملف والأهداف' }).waitFor();
      await page.getByRole('button', { name: 'العودة لصفحة البداية' }).click();
      await page.getByRole('heading', { name: /كل عضو له طموح/ }).waitFor();
      await checkWidth(page, 'return to landing ' + width);
      await page.getByRole('button', { name: 'استكشاف لوحة إدارة الجمعية' }).click();
      const adminNav = page.getByRole('navigation', { name: 'التنقل السريع للجوال' });
      assert.equal(await adminNav.getByRole('button').count(), 5, 'expected five admin glass tabs');
      await checkWidth(page, 'admin dashboard ' + width);
    } else {
      await page.getByRole('button', { name: 'العودة لصفحة البداية' }).click();
      await page.getByRole('button', { name: 'استكشاف لوحة إدارة الجمعية' }).click();
      await checkWidth(page, 'desktop admin dashboard ' + width);
    }

    assert.equal(jsErrors.length, 0, 'JavaScript page errors at ' + width + ': ' + jsErrors.join('; '));
    console.log('PASS viewport ' + width + 'px: landing, demo login, navigation, admin');
    await page.close();
  }
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
}
