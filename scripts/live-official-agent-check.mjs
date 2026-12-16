import assert from 'node:assert/strict';
import { INITIAL_DEMO_DATABASE } from '../src/data/seed.ts';

const endpoint = 'https://lammahh.vercel.app/api/agent/chat';
const scenarios = [
  { message: 'كم سعر عضوية سفير في جمعية تجربة العميل؟ أجب من مصدر رسمي مع الرابط.', mustContain: ['750', 'cxa.sa'], tool: 'lookupAssociationKnowledge' },
  { message: 'سددت الرسوم وما وصلت رسالة تفعيل عضويتي. هل تأكدت من حسابي؟ وش أسوي؟', mustContain: ['pr@cxa.sa'], tool: 'lookupAssociationKnowledge' },
];

// Wait for Vercel to publish the matching main commit before evaluating live answers.
await new Promise(resolve => setTimeout(resolve, 10000));
for (const testCase of scenarios) {
  const request = {
    db: structuredClone(INITIAL_DEMO_DATABASE),
    activeMemberId: 'mem-1',
    actorRole: 'member',
    message: testCase.message,
    history: [],
  };
  let result;
  for (let retry = 0; retry < 7; retry++) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
        signal: AbortSignal.timeout(55000),
      });
      const data = await response.json();
      assert.equal(response.status, 200, 'HTTP ' + response.status + ': ' + JSON.stringify(data).slice(0, 250));
      for (const expected of testCase.mustContain) {
        assert.ok(data.reply?.includes(expected),
          'Expected public assistant response to include ' + expected + '; got: ' + String(data.reply).slice(0, 700));
      }
      assert.ok(data.executedTools?.some(x => x.name === testCase.tool),
        'Expected a real source-lookup trace: ' + JSON.stringify(data.executedTools).slice(0, 600));
      result = data;
      break;
    } catch (error) {
      if (retry === 6) throw error;
      await new Promise(resolve => setTimeout(resolve, 7000));
    }
  }
  assert.equal(typeof result.reply, 'string');
  for (const expected of testCase.mustContain) {
    assert.ok(result.reply.includes(expected),
      'Expected public assistant response to include ' + expected + '; got: ' + result.reply.slice(0, 700));
  }
  assert.ok(result.executedTools?.some(x => x.name === testCase.tool),
    'Expected a real Function Calling trace: ' + JSON.stringify(result.executedTools).slice(0, 600));
  console.log('PASS: Official association response and citations for: ' + testCase.message);
}
