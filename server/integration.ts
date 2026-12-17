import { INITIAL_DEMO_DATABASE } from '../src/data/seed.js';
import type { Member, Opportunity } from '../src/types/domain';

/** Provider-neutral CXA boundary. A future adapter must validate identity and map the actual CXA contract. */
export interface AssociationMember {
  externalMemberId: string;
  fullName: string;
  membershipTier: Member['membershipTier'];
  renewalDate: string;
}
export interface AssociationEvent {
  externalEventId: string;
  title: string;
  date: string;
  location: string;
  attendanceMode: Opportunity['attendanceMode'];
}
export interface AssociationAdapter {
  readonly mode: 'mock' | 'live';
  getMember(externalMemberId: string): Promise<AssociationMember | null>;
  listEvents(): Promise<AssociationEvent[]>;
}

/** Read-only fictional provider; never calls CXA or takes credentials. */
export class MockAssociationAdapter implements AssociationAdapter {
  readonly mode = 'mock' as const;
  async getMember(id: string): Promise<AssociationMember | null> {
    const m = INITIAL_DEMO_DATABASE.members.find(x => x.id === id);
    return m ? { externalMemberId: m.id, fullName: m.fullName, membershipTier: m.membershipTier, renewalDate: m.renewalDate } : null;
  }
  async listEvents(): Promise<AssociationEvent[]> {
    return INITIAL_DEMO_DATABASE.opportunities.filter(o => o.status === 'published').map(o => ({
      externalEventId: o.id, title: o.title, date: o.date, location: o.location, attendanceMode: o.attendanceMode,
    }));
  }
}

export function createAssociationAdapter(mode = 'mock'): AssociationAdapter {
  if (mode !== 'mock') throw new Error('Live CXA adapter is not implemented; approved API and identity contract required.');
  return new MockAssociationAdapter();
}
