# Lammah: independent Supabase foundation

**Current status: NOT DEPLOYED.** The Supabase organization has 2 active free projects (WASLA and WASLA-EU). Supabase refused creation of a third free project. Do not pause, modify, or reuse a Wasla project. A Lammah database requires an additional slot or a user-approved plan upgrade.

## Setup steps (only after independent project exists)
1. Confirm a region and legal data-residency needs with CXA; demo data only until approved.
2. Review and apply \`docs/supabase-schema-proposal.sql\` on **Lammah only**, then verify every RLS policy using separate member accounts.
3. Seed fictional data and public association knowledge, including source, review date and publication status. Do not import CXA real member records.
4. Enable Supabase Auth; server must validate the user's session and derive user_id and authorized role itself, never trust \`actorRole\` or \`activeMemberId\` sent by the client.
5. Keep service/admin credentials exclusively on the server, use publishable keys in browser, and expose only member-owned rows using RLS.
6. Implement permission-controlled server endpoints for attendance verification, admin proposals, renewals and membership synchronisation.
7. Obtain CXA approval for source systems, retention, synchronization frequency, and processing actual personal data.

## Boundaries of the current prototype
Current \`/api/agent/chat\` receives demo database state from the browser and uses browser-local storage. It is NOT an authenticated enterprise endpoint, and must not receive or expose live association member data. This proposed SQL is not integrated into the frontend and cannot be used as-is to replace the existing repository.

## Public sources
The first implementation uses curated public knowledge with explicit links instead of a fabricated RAG index. If CXA supplies additional approved official documents, add source metadata and verification tests before publishing. Keep historical files and current website prices distinct. Payments and live membership status require CXA APIs and authenticated authorization.
