import { providerConfigured,modelConfig } from './modelProvider.js';
import { discoverWithRules, fallbackMemberDiscovery } from './fallbackAgent.js';
import { directAnswer } from './directAnswers.js';
import type { LammahDatabase } from '../src/types/domain';
import { runAdminFeedbackSummary, runAdminUnmetNeedsDiscovery, runLammahAgentChat } from './agent.js';

const MAX_BODY_BYTES = 1_500_000;
const responseHeaders = { 'Cache-Control': 'no-store', 'Content-Type': 'application/json; charset=utf-8' };

export function geminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY');
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: responseHeaders });
}

function error(message: string, status: number): Response {
  return json({ error: message }, status);
}

function validDb(db: unknown): db is LammahDatabase {
  if (!db || typeof db !== 'object') return false;
  const value = db as Record<string, unknown>;
  return ['members', 'opportunities', 'memberGoals', 'registrations', 'attendanceRecords',
    'pointsTransactions', 'initiativeProposals', 'stickyNotes', 'renewalFeedbacks',
    'agentActionLogs', 'pointsRules'].every((key) => Array.isArray(value[key]))
    && (value.contributionRequests===undefined||Array.isArray(value.contributionRequests))
    && typeof value.settings === 'object' && value.settings !== null;
}

async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  const headerSize = Number(request.headers.get('content-length'));
  if (Number.isFinite(headerSize) && headerSize > MAX_BODY_BYTES) return null;
  const bodyText = await request.text();
  if (new TextEncoder().encode(bodyText).length > MAX_BODY_BYTES) return null;
  try {
    const parsed: unknown = JSON.parse(bodyText);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed as Record<string, unknown> : null;
  } catch { return null; }
}

function methodCheck(request: Request): Response | null {
  if (request.method !== 'POST') return error('هذه الخدمة تقبل طلبات POST فقط.', 405);
  return null;
}

function configurationCheck(): Response | null {
  if (!providerConfigured()) return error(
    'لمّاح غير متاح مؤقتًا. حاول مرة أخرى.',
    503
  );
  return null;
}

function serviceFailure(err: unknown, label: string): Response {
  // Record full diagnostics only in server-side logs, not in member responses.
  const detail = err instanceof Error ? err.message : String(err);
  console.error('[Lammah ' + label + ']', detail);
  if (/API_KEY_INVALID|API key not valid|permission.denied|PERMISSION_DENIED|UNAUTHENTICATED|401|403/i.test(detail)) {
    return error('لمّاح غير متاح مؤقتًا. حاول مرة أخرى.', 502);
  }
  if (/429|RESOURCE_EXHAUSTED|quota|rate.limit/i.test(detail)) {
    return error('لمّاح مشغول حاليًا. حاول بعد قليل.', 429);
  }
  if (/404|NOT_FOUND|model.*not found/i.test(detail)) {
    return error('لمّاح غير متاح مؤقتًا. حاول مرة أخرى.', 502);
  }
  if (/timed.out|timeout|DEADLINE_EXCEEDED|504/i.test(detail)) {
    return error('استغرق الوكيل وقتًا أطول من المتوقع. أعد المحاولة برسالة أقصر.', 504);
  }
  return error('تعذر إكمال الطلب. حاول مرة أخرى.', 502);
}

export async function health(request: Request): Promise<Response> {
  if (request.method !== 'GET') return error('هذه الخدمة تقبل طلبات GET فقط.', 405);
  return json({
    status: providerConfigured() ? 'ready' : 'needs_configuration',
    provider: process.env.AI_PROVIDER?.trim()||'gemini',
    service: 'lammah-cx-platform',
    geminiConfigured: geminiConfigured(),
    apiRoutesAvailable: true,
  });
}

export async function chat(request: Request): Promise<Response> {
  const blocked = methodCheck(request);
  if (blocked) return blocked;
  const payload = await readBody(request);
  if (!payload) return error('الطلب غير صالح أو أكبر من الحد المسموح.', 400);
  const { db, activeMemberId, actorRole, history, message } = payload;
  if (!validDb(db)) return error('بيانات النموذج المرسلة غير مكتملة أو غير صالحة.', 400);
  if (typeof message !== 'string' || !message.trim() || message.length > 2000) {
    return error('يرجى كتابة رسالة صالحة لا تتجاوز 2000 حرف.', 400);
  }
  const safeHistory = Array.isArray(history)
    ? history.filter((item): item is { role: 'user' | 'assistant'; content: string } => {
        if (!item || typeof item !== 'object') return false;
        const entry = item as Record<string, unknown>;
        return (entry.role === 'user' || entry.role === 'assistant')
          && typeof entry.content === 'string' && entry.content.length <= 4000;
      }).slice(-4)
    : [];
  const memberId = typeof activeMemberId === 'string' && db.members.some((m) => m.id === activeMemberId)
    ? activeMemberId : db.activeMemberId;
  if (actorRole !== 'admin') {
    const direct = directAnswer(db, memberId, message.trim());
    if (direct) return json(direct);
  }
  const missing = configurationCheck();
  if (missing) {
    const fallback = actorRole !== 'admin' ? fallbackMemberDiscovery(db, memberId, message.trim()) : null;
    return fallback ? json(fallback) : missing;
  }
  try {
    const result = await runLammahAgentChat({
      db,
      activeMemberId: memberId,
      actorRole: actorRole === 'admin' ? 'admin' : 'member',
      history: safeHistory,
      message: message.trim(),
    });
    return json(result);
  } catch (err) {
    const fallback = actorRole !== 'admin' ? fallbackMemberDiscovery(db, memberId, message.trim()) : null;
    return fallback ? json(fallback) : serviceFailure(err, 'Chat');
  }
}

export async function summarizeFeedback(request: Request): Promise<Response> {
  const blocked = methodCheck(request);
  if (blocked) return blocked;
  const payload = await readBody(request);
  if (!payload || !validDb(payload.db)) return error('بيانات النموذج غير صالحة.', 400);
  const db = payload.db;
  if (db.stickyNotes.length === 0 && db.renewalFeedbacks.length === 0) {
    return error('لا توجد ملاحظات أو تقييمات كافية للتلخيص بعد.', 400);
  }
  const missing = configurationCheck();
  if (missing) return missing;
  try { return json(await runAdminFeedbackSummary(db)); }
  catch (err) { return serviceFailure(err, 'Feedback Summary'); }
}

export async function discoverNeeds(request: Request): Promise<Response> {
  const blocked = methodCheck(request);
  if (blocked) return blocked;
  const payload = await readBody(request);
  if (!payload || !validDb(payload.db)) return error('بيانات النموذج غير صالحة.', 400);
  const missing = configurationCheck();
  if (missing) return json(discoverWithRules(payload.db));
  try { return json(await runAdminUnmetNeedsDiscovery(payload.db)); }
  catch (err) { console.warn('[Discovery] Model unavailable; using rule-based analysis.'); return json(discoverWithRules(payload.db)); }
}
