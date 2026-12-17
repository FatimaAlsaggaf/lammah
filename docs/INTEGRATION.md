# Lammah integration foundation | أساس التكامل

**This branch is a reviewable foundation, not a live CXA connection.** Current production UI still uses browser-local demo state; the new API uses a separate, read-only fictional seed. It never accepts actual members, raw database snapshots, or client-selected admin roles. Registration preview does not register or award points.

## Try it
On a Vercel preview of this branch, GET /api/platform lists operations and fictional IDs.
POST /api/platform with JSON:
- {"operation":"member","memberId":"mem-1"}
- {"operation":"goals","memberId":"mem-1"}
- {"operation":"notes","memberId":"mem-1"}
- {"operation":"points","memberId":"mem-1"}
- {"operation":"leaderboard"}
- {"operation":"opportunities"}
- {"operation":"renewal","memberId":"mem-1"}
- {"operation":"registration_preview","memberId":"mem-1","opportunityId":"<published demo event ID>"}

Every response identifies demo mode, no persistence and no CXA connection.
Run npm install --legacy-peer-deps then node --import tsx --test scripts/platform-api.test.ts.
The mock adapter can be replaced behind AssociationAdapter once CXA supplies an approved contract. Setting LAMMAH_ASSOCIATION_MODE=live fails closed; no live implementation yet.

## Data ownership and handover
- CXA remains source of truth for verified identity, membership, expiry, renewal/payment, official event catalog and confirmed attendance.
- Lammah owns goals, interests, feedback notes, point rules and immutable point transactions, leaderboard opt-in, proposals and audit events.
- A verified mapping from CXA external member ID to Lammah Auth user ID is required. Never link by unverified email or accept member ID or role from a live client.
- For integration, implement a CXA adapter for actual API / SSO or approved CSV import. Preserve provenance, idempotency keys, audit events, validation and error handling. For actual registration/renewal use approved destination or authorized API with explicit confirmation. Never imply payment completed based on intent.
- The current synchronous local repository contract is not a drop-in async database interface. Introduce asynchronous feature repositories, migrate incrementally and test with separate authenticated member/admin accounts.
- Start with independent Supabase project (see SUPABASE_SETUP.md). Existing SQL is only a partial proposal: extend it for notes, attendance, points, proposals, role assignments and audit records; enforce RLS and server-only writes to authoritative fields and point ledger. Test before storing any real data. Do not use Wasla databases.
- Existing demo agent API accepts browser-controlled state and must be replaced or disabled before any real data is admitted. Live API must derive actor from verified session, fetch only permitted rows, and never give broad database access to Gemini.
- Transfer source code, dependency lockfile, migrations, environment variable template (not secrets), setup instructions, tests and operational ownership to CXA; rotate credentials and agree data residency, retention and hosting policy.

## Questions for the mentor
1. What system owns membership, events, attendance and renewal? Can we get a sandbox/API specification or sample anonymized export?
2. Which login mechanism is supported (SSO/OIDC or another verified identity flow)?
3. Who approves events, points rules, leaderboard visibility, proposals and renewal communications?
4. Which hosting, privacy, data residency and handover requirements must be met?
5. What is the minimum pilot workflow and evidence of success for adoption?

Do not claim integration or authentication is live until independently verified.
