import { INITIAL_DEMO_DATABASE } from '../src/data/seed.js';
import { calculateMemberPoints, getParticipationLeaderboard } from '../src/services/analytics.js';
import { createAssociationAdapter, type AssociationAdapter } from './integration.js';

const operations = ['member', 'opportunities', 'goals', 'notes', 'points', 'leaderboard', 'renewal', 'registration_preview'] as const;
const meta = { mode: 'demo', source: 'fictional_seed', persistent: false, cxaConnected: false, authentication: 'not_enabled' } as const;
function reply(data: unknown, status = 200): Response {
  return new Response(JSON.stringify({ ...meta, data }), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
}
function failure(message: string, status: number): Response { return reply({ error: message }, status); }

/** Demo-only API: no browser-submitted DB, no writes, no real member data. */
export async function platformApi(request: Request, adapter?: AssociationAdapter): Promise<Response> {
  if (request.method === 'GET') return reply({ version: '1', operations, demoMemberIds: INITIAL_DEMO_DATABASE.members.map(m => m.id), liveModeAvailable: false });
  if (request.method !== 'POST') return failure('Only GET and POST are supported.', 405);
  let input: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).length > 4096) return failure('Request too large.', 413);
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return failure('Invalid body.', 400);
    input = parsed as Record<string, unknown>;
  } catch { return failure('Invalid JSON.', 400); }
  if (input.mode !== undefined && input.mode !== 'demo') return failure('Live integration is not configured.', 503);
  if (Object.keys(input).some(k => !['mode', 'operation', 'memberId', 'opportunityId'].includes(k))) return failure('Unsupported field. Do not send personal data, roles or database snapshots.', 400);
  if (typeof input.operation !== 'string' || !operations.some(o => o === input.operation)) return failure('Unknown operation.', 400);
  let provider: AssociationAdapter;
  try { provider = adapter ?? createAssociationAdapter(process.env.LAMMAH_ASSOCIATION_MODE ?? 'mock'); }
  catch { return failure('Live integration is not configured.', 503); }
  if (provider.mode !== 'mock') return failure('Live data is not allowed on the demo endpoint.', 503);
  const db = structuredClone(INITIAL_DEMO_DATABASE);
  if (input.operation === 'opportunities') return reply(await provider.listEvents());
  if (input.operation === 'leaderboard') return reply(getParticipationLeaderboard(db));
  const member = db.members.find(m => m.id === input.memberId);
  if (!member) return failure('Unknown fictional member.', 404);
  switch (input.operation) {
    case 'member': return reply(await provider.getMember(member.id));
    case 'goals': return reply(db.memberGoals.filter(g => g.memberId === member.id));
    case 'notes': return reply(db.stickyNotes.filter(n => n.memberId === member.id).map(({ id, type, topic, content, createdAt }) => ({ id, type, topic, content, createdAt })));
    case 'points': return reply({ total: calculateMemberPoints(db.pointsTransactions, member.id), transactions: db.pointsTransactions.filter(t => t.memberId === member.id) });
    case 'renewal': return reply({ membershipTier: member.membershipTier, renewalDate: member.renewalDate, feedback: db.renewalFeedbacks.filter(f => f.memberId === member.id), canExecuteRenewal: false });
    case 'registration_preview': {
      if (typeof input.opportunityId !== 'string' || !db.opportunities.some(o => o.id === input.opportunityId && o.status === 'published')) return failure('Unknown published opportunity.', 404);
      const alreadyRegistered = db.registrations.some(r => r.memberId === member.id && r.opportunityId === input.opportunityId && r.status === 'registered');
      return reply({ wouldCreate: !alreadyRegistered, opportunityId: input.opportunityId, pointsAwarded: 0, confirmationRequired: true, executed: false });
    }
    default: return failure('Unknown operation.', 400);
  }
}
