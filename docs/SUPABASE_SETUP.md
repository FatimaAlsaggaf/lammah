# Database deployment

## Status
The schema is a preliminary PostgreSQL design for a dedicated Lammah environment. Centralized persistence and authentication are not enabled in the current demonstration.

## Deployment procedure
1. Provision a dedicated database environment in an approved region.
2. Review the schema in [supabase-schema-proposal.sql](supabase-schema-proposal.sql) and prepare versioned migrations.
3. Extend the schema to cover attendance, notes, point transactions, proposals, authorization and audit records.
4. Configure authentication and associate verified external membership identifiers with internal user identifiers.
5. Apply least-privilege access policies and validate them using separate member and administrator accounts.
6. Load synthetic demonstration records and approved public reference material.
7. Configure server-side credentials through environment variables and verify deployment, backup and recovery procedures.

## Security and integration
Production services must derive identity and authorization from a verified session. Database credentials must remain server-side; row-level security must enforce record ownership and administrative permissions. The demonstration uses browser-local state and is not intended for production member records. Integration with external membership, events and renewal systems requires approved interfaces and data-governance controls.
