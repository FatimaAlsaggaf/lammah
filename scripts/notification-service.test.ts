import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NotificationService, type NotificationRequest, type NotificationStore } from '../server/notificationService.js';

test('notification channels respect consent and deduplicate deliveries', async () => {
  const ids = new Set<string>();
  const store: NotificationStore = {
    async claim(d) { if (ids.has(d.id)) return false; ids.add(d.id); return true; },
    async complete() {},
    async fail(id) { ids.delete(id); },
  };
  const service = new NotificationService(store, { 'in-app': async () => {}, email: async () => {}, whatsapp: async () => {} });
  const request: NotificationRequest = { eventId: 'event-1', recipientId: 'member-1', title: 'Update', body: 'New opportunity', channels: ['in-app', 'email', 'whatsapp'], email: 'member@example.com', phone: '+966500000000', consent: { email: true, whatsapp: false } };
  assert.deepEqual((await service.notify(request)).map(r => r.status), ['sent', 'sent', 'skipped']);
  assert.deepEqual((await service.notify(request)).map(r => r.status), ['duplicate', 'duplicate', 'skipped']);
});
