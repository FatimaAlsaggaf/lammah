import type {
  AgentPendingAction,
  ExecutedToolTrace,
  FeedbackSummaryResult,
  LammahDatabase,
  UserRole,
} from '../types/domain';

export interface AgentChatApiResponse {
  reply: string;
  updatedDb: LammahDatabase;
  executedTools: ExecutedToolTrace[];
  recommendedOpportunityIds?: string[];
  pendingAction?: AgentPendingAction;
}

type ApiObject = Record<string, unknown>;

async function readAgentApiResponse(response: Response): Promise<ApiObject> {
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('مسار API الخاص بوكيل لمّاح غير متاح على الخادم. تحقق من نشر وظائف Vercel.');
  }
  let data: unknown;
  try { data = await response.json(); }
  catch { throw new Error('الخادم أرسل استجابة غير صالحة. يرجى إعادة المحاولة.'); }
  const body = data && typeof data === 'object' && !Array.isArray(data) ? data as ApiObject : {};
  if (!response.ok) {
    throw new Error(typeof body.error === 'string'
      ? body.error
      : 'تعذر تنفيذ الطلب عبر الوكيل. يرجى إعادة المحاولة.');
  }
  return body;
}

export async function sendAgentChatMessage(payload: {
  db: LammahDatabase;
  activeMemberId: string;
  actorRole: UserRole;
  history: { role: 'user' | 'assistant'; content: string }[];
  message: string;
}): Promise<AgentChatApiResponse> {
  const response = await fetch('/api/agent/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await readAgentApiResponse(response);
  if (!data || typeof data.reply !== 'string' || !data.updatedDb || !Array.isArray(data.executedTools)) {
    throw new Error('استجابة وكيل لمّاح غير مكتملة. يرجى إعادة المحاولة.');
  }
  return data as unknown as AgentChatApiResponse;
}

export async function requestFeedbackSummary(
  db: LammahDatabase
): Promise<{ summary: FeedbackSummaryResult; updatedDb: LammahDatabase }> {
  const response = await fetch('/api/agent/summarize-feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ db }),
  });

  const data = await readAgentApiResponse(response);
  if (!data.summary || !data.updatedDb) throw new Error('تعذر استلام ملخص الملاحظات من الوكيل.');
  return data as { summary: FeedbackSummaryResult; updatedDb: LammahDatabase };
}

export async function requestAdminUnmetNeedsDiscovery(
  db: LammahDatabase
): Promise<AgentChatApiResponse> {
  const response = await fetch('/api/agent/discover-needs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ db }),
  });

  const data = await readAgentApiResponse(response);
  if (!data.updatedDb || typeof data.reply !== 'string') throw new Error('تعذر استلام تحليل الاحتياجات من الوكيل.');
  return data as unknown as AgentChatApiResponse;
}
