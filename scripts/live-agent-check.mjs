import assert from 'node:assert/strict';
import { INITIAL_DEMO_DATABASE } from '../src/data/seed.ts';

const url = 'https://lammahh.vercel.app/api/agent/chat';
const examples = [
  'ما هي أهدافي؟ اقرأ بيانات ملف العضو باستخدام الأدوات ثم لخصها.',
  'أبحث عن ورشة تطبيقية في الذكاء الاصطناعي وتجربة العميل. إذا لم توجد، تحقق من وجود احتياج مشترك لدى الأعضاء وارفع مقترحا للإدارة إن كانت الشروط متحققة.'
];

for (let index = 0; index < examples.length; index++) {
  const db = structuredClone(INITIAL_DEMO_DATABASE);
  const payload = {
    db, activeMemberId: db.activeMemberId, actorRole: 'member',
    history: [], message: examples[index],
  };
  const response = await fetch(url, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload), signal: AbortSignal.timeout(90000)
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    console.error('Live agent request #' + (index + 1) + ' HTTP ' + response.status + ': ' + String(body.error || 'no JSON error'));
    process.exit(1);
  }
  assert.equal(typeof body.reply, 'string');
  assert.ok(body.reply.length > 10, 'Gemini returned no useful response');
  assert.ok(Array.isArray(body.executedTools), 'Gemini returned no tool trace');
  assert.ok(body.executedTools.length > 0, 'Gemini did not invoke actual tools');
  assert.ok(body.updatedDb && typeof body.updatedDb === 'object', 'No database state returned');
  console.log('LIVE AGENT PASS scenario ' + (index + 1) + ': tools=' + body.executedTools.map(x => x.name).join(',') + '; reply length=' + body.reply.length + '; proposals=' + body.updatedDb.initiativeProposals.length);
}
