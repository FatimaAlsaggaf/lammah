# Lammah integration architecture

## Overview

Lammah separates its user interface, application services, and external system adapters. This architecture supports interoperability with the association's membership and event management systems.

The current integration module operates in demonstration mode using synthetic records. Persistent storage, authenticated identities and live external connectivity are not enabled.

## Components

| Component | Responsibility |
| --- | --- |
| Application API | Member profile, opportunities, goals, notes, point ledger, leaderboard, renewal information and registration preview |
| Association adapter | Provider-neutral contract for membership and published event retrieval |
| Mock adapter | Synthetic membership and event records for development and contract testing |
| Persistence layer | Proposed dedicated PostgreSQL environment |
| Authentication and authorization | Verified session and role-based access controls for production deployment |

## Demonstration API

GET `/api/platform` returns API capabilities and demonstration identifiers.

POST `/api/platform` accepts a JSON operation and, where applicable, a synthetic member identifier.

| Operation | Required parameters |
| --- | --- |
| member | memberId |
| opportunities | None |
| goals | memberId |
| notes | memberId |
| points | memberId |
| leaderboard | None |
| renewal | memberId |
| registration_preview | memberId, opportunityId |

Example:

```json
{"operation":"member","memberId":"mem-1"}
```

Responses include mode, data source, persistence status and connectivity status. The registration preview is read-only and does not create a registration or award points. The demonstration API is separate from the current browser-local application repository.

## Integration and data ownership

The association's authoritative systems provide verified member identity, membership status, expiry, official events, attendance and renewal records. Lammah manages member goals, interests, feedback, participation rules, point transactions, consent settings, contribution requests and initiative proposals.

An external adapter implements the approved interface contract, including identifier mapping, input validation, synchronization, idempotency and auditability. Supported integration mechanisms are determined by the external system's available interfaces.

## Production deployment requirements

- Dedicated persistence environment and versioned database migrations.
- Verified authentication, server-derived permissions, and row-level security.
- Server-side business rules and access-scoped AI tool calls.
- Approved external interface specifications and integration credentials.
- Data protection, retention, audit logging, backup and recovery controls.
- Contract, authorization, integration and end-to-end acceptance tests.

## Development verification

Install project dependencies and run `npm run test:platform`. For the full validation suite, run `npm run check`.

Contract verification is performed through the API tests. The configurable REST adapter supports HTTPS requests, bearer authorization, bounded request time and source-specific field mapping. Live activation requires the approved source contract and verified identity flow.

See [Event experience and communications](EVENT_WORKFLOWS.md) for guest participation and the content calendar.

See [Database deployment](SUPABASE_SETUP.md) for the proposed persistence and authentication setup.

See [AI providers and operational readiness](AI_PROVIDERS.md) for model portability and deployment gates.
