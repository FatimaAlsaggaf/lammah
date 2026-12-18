export type NotificationChannel = 'in-app' | 'email' | 'whatsapp';
export interface NotificationRequest {
  eventId: string;
  recipientId: string;
  title: string;
  body: string;
  channels: NotificationChannel[];
  email?: string;
  phone?: string;
  consent: { email: boolean; whatsapp: boolean };
}
export interface NotificationDelivery {
  id: string;
  recipientId: string;
  channel: NotificationChannel;
  title: string;
  body: string;
  destination?: string;
}
export interface NotificationStore {
  // Atomically claim a unique delivery ID; return false if already claimed.
  claim(delivery: NotificationDelivery): Promise<boolean>;
  complete(id: string): Promise<void>;
  fail(id: string): Promise<void>;
}
export type NotificationTransport = (delivery: NotificationDelivery) => Promise<void>;
export type NotificationResult = { channel: NotificationChannel; status: 'sent' | 'skipped' | 'failed' | 'duplicate' };
export class NotificationService {
  constructor(private store: NotificationStore, private transports: Partial<Record<NotificationChannel, NotificationTransport>>) {}
  async notify(request: NotificationRequest): Promise<NotificationResult[]> {
    const results: NotificationResult[] = [];
    for (const channel of new Set(request.channels)) {
      const transport = this.transports[channel];
      const destination = channel === 'email' ? request.email : channel === 'whatsapp' ? request.phone : undefined;
      if (!transport || (channel !== 'in-app' && (!request.consent[channel] || !destination))) {
        results.push({ channel, status: 'skipped' }); continue;
      }
      const delivery: NotificationDelivery = {
        id: JSON.stringify([request.eventId, request.recipientId, channel]),
        recipientId: request.recipientId, channel, title: request.title, body: request.body, destination,
      };
      if (!(await this.store.claim(delivery))) { results.push({ channel, status: 'duplicate' }); continue; }
      try { await transport(delivery); }
      catch { await this.store.fail(delivery.id); results.push({ channel, status: 'failed' }); continue; }
      await this.store.complete(delivery.id);
      results.push({ channel, status: 'sent' });
    }
    return results;
  }
}
// Connect an approved server-side delivery gateway; never expose credentials to the client.
export function webhookTransport(endpoint: string, token: string): NotificationTransport {
  const url = new URL(endpoint);
  if (url.protocol !== 'https:' || url.username || url.password || !token) throw new Error('Invalid notification gateway configuration');
  return async delivery => {
    const response = await fetch(url, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(8000),
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token, 'Idempotency-Key': encodeURIComponent(delivery.id) },
      body: JSON.stringify(delivery),
    });
    if (!response.ok) throw new Error('Notification gateway rejected delivery');
  };
}
export function createNotificationService(store: NotificationStore, saveInApp: NotificationTransport, env: Record<string, string | undefined> = process.env): NotificationService {
  const transports: Partial<Record<NotificationChannel, NotificationTransport>> = { 'in-app': saveInApp };
  if (env.NOTIFICATION_EMAIL_URL && env.NOTIFICATION_EMAIL_TOKEN) transports.email = webhookTransport(env.NOTIFICATION_EMAIL_URL, env.NOTIFICATION_EMAIL_TOKEN);
  if (env.NOTIFICATION_WHATSAPP_URL && env.NOTIFICATION_WHATSAPP_TOKEN) transports.whatsapp = webhookTransport(env.NOTIFICATION_WHATSAPP_URL, env.NOTIFICATION_WHATSAPP_TOKEN);
  return new NotificationService(store, transports);
}
