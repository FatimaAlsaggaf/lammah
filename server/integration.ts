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

/** Normalized REST transport for an approved integration contract.
 * URL paths and source-field mappings are supplied by the integrating organization.
 * This class is not exposed by the public demonstration endpoint. */
export interface AssociationRestConfig {
  baseUrl:string;
  memberPath:(externalMemberId:string)=>string;
  eventsPath:string;
  token:()=>Promise<string>;
  mapMember:(payload:unknown)=>AssociationMember|null;
  mapEvents:(payload:unknown)=>AssociationEvent[];
}
export class RestAssociationAdapter implements AssociationAdapter {
  readonly mode='live' as const;
  private readonly origin:URL;
  constructor(private config:AssociationRestConfig,private transport:typeof fetch=fetch){
    this.origin=new URL(config.baseUrl);
    if(this.origin.protocol!=='https:'||this.origin.username||this.origin.password)throw new Error('Approved HTTPS integration origin required.');
  }
  private async read(path:string,allowMissing=false):Promise<unknown>{
    if(!path.startsWith('/')||path.startsWith('//'))throw new Error('Invalid integration path.');
    const url=new URL(path,this.origin);
    if(url.origin!==this.origin.origin)throw new Error('Unexpected integration origin.');
    const token=await this.config.token();
    if(!token)throw new Error('Integration authorization is required.');
    const result=await this.transport(url,{method:'GET',headers:{Accept:'application/json',Authorization:'Bearer '+token},redirect:'error',signal:AbortSignal.timeout(8000)});
    if(result.status===404&&allowMissing)return null;
    if(!result.ok)throw new Error('External integration request failed: '+result.status);
    return result.json();
  }
  async getMember(externalMemberId:string):Promise<AssociationMember|null>{
    if(!externalMemberId.trim()||externalMemberId.length>200)throw new Error('Invalid external identity.');
    const raw=await this.read(this.config.memberPath(externalMemberId),true);
    if(raw===null)return null;
    const member=this.config.mapMember(raw);
    if(!member||member.externalMemberId!==externalMemberId||!member.fullName||!['منتسب','سفير','داعم'].includes(member.membershipTier)||!/^\d{4}-\d{2}-\d{2}$/.test(member.renewalDate))throw new Error('Invalid external member mapping.');
    return member;
  }
  async listEvents():Promise<AssociationEvent[]>{
    const events=this.config.mapEvents(await this.read(this.config.eventsPath));
    if(!Array.isArray(events)||events.some(e=>!e.externalEventId||!e.title||!/^\d{4}-\d{2}-\d{2}$/.test(e.date)||!['حضوري','عن بُعد','هجين'].includes(e.attendanceMode)))throw new Error('Invalid external event mapping.');
    return events;
  }
}
