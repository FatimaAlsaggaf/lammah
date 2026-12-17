import assert from 'node:assert/strict';
import { test } from 'node:test';
import { platformApi } from '../server/platformApi';
import { createAssociationAdapter } from '../server/integration';
import { INITIAL_DEMO_DATABASE } from '../src/data/seed';

const send = (body: unknown) => platformApi(new Request('http://localhost/api/platform', { method: 'POST', body: JSON.stringify(body) }), createAssociationAdapter());
test('status labels fictional data and no real connection', async () => {
  const res = await platformApi(new Request('http://localhost/api/platform'));
  const out = await res.json();
  assert.equal(out.mode, 'demo'); assert.equal(out.cxaConnected, false); assert.equal(out.persistent, false);
});
test('member and notes are scoped to selected fictional member', async () => {
  const res = await send({ operation: 'member', memberId: 'mem-1' });
  assert.equal(res.status, 200);
  const out = await res.json(); assert.equal(out.data.externalMemberId, 'mem-1'); assert.equal(out.data.email, undefined);
  const notes = await (await send({ operation: 'notes', memberId: 'mem-1' })).json();
  assert.equal(notes.data.length, INITIAL_DEMO_DATABASE.stickyNotes.filter(n => n.memberId === 'mem-1').length);
  assert.equal((await send({ operation: 'member', memberId: 'unknown' })).status, 404);
});
test('leaderboard and point totals derive from the seed', async () => {
  const out = await (await send({ operation: 'leaderboard' })).json();
  assert.ok(out.data.every((x: { memberId: string }) => INITIAL_DEMO_DATABASE.members.some(m => m.id === x.memberId && m.leaderboardOptIn === true)));
  const points = await (await send({ operation: 'points', memberId: 'mem-1' })).json();
  assert.equal(points.data.total, INITIAL_DEMO_DATABASE.pointsTransactions.filter(t => t.memberId === 'mem-1').reduce((s,t)=>s+t.points,0));
});
test('rejects live mode, role spoofing, invalid requests and writes nothing', async () => {
  assert.throws(() => createAssociationAdapter('live'));
  assert.equal((await send({ operation:'member', mode:'live', memberId:'mem-1' })).status, 503);
  assert.equal((await send({ operation:'member', memberId:'mem-1', actorRole:'admin' })).status, 400);
  assert.equal((await send({ operation:'unknown' })).status, 400);
  const event = INITIAL_DEMO_DATABASE.opportunities.find(o => o.status === 'published')!;
  const before = JSON.stringify(INITIAL_DEMO_DATABASE);
  const preview = await (await send({ operation:'registration_preview', memberId:'mem-1', opportunityId:event.id })).json();
  assert.equal(preview.data.executed, false); assert.equal(preview.data.pointsAwarded, 0);
  assert.equal(JSON.stringify(INITIAL_DEMO_DATABASE), before);
});
