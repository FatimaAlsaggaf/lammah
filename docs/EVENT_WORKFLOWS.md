# Event experience and communications

## Guest journey
Published events can be designated as open to non-members. The demonstration supports registration, self-reported attendance on or after the event date, event feedback and optional consent to membership-related follow-up by a selected contact channel. The guest records are distinct from member points and membership records. The event-quality view combines member ratings after verified attendance and guest ratings after self-reported attendance; these sources are distinguished, and neither registration nor feedback alone awards attendance points. Goal-linked participation counts use verified distinct events with matching goal categories or topics; they are not achievement percentages. Only synthetic contact information is accepted by the guest form in the demonstration. The administration interface displays interest and consent separately from attendance, then opens a prefilled email draft or a phone dialer for an eligible contact. Placeholder phone numbers do not initiate calls. Opening a link neither sends a message nor marks the guest as contacted; the administrator records the outcome separately.

## Content calendar
The administration interface prepares editable LinkedIn event drafts using a bounded generation service or a deterministic template. Administrators may save, approve a proposed publication time, edit or cancel a draft. Scheduling is internal; external publishing is not enabled.

Production publishing requires an approved LinkedIn organization integration, OAuth authorization with the applicable organization posting permission, verified administrator approval, a persistent job queue, idempotency and retry controls, and confirmation of the external post identifier. The application does not automatically send messages or publish posts. External communication is initiated and confirmed by the operator in the selected application.

## Inference efficiency
Exact read-only requests are routed to deterministic queries before model invocation. Event content uses a bounded response and a template fallback. Needs discovery can use a deterministic rules engine when the model service is unavailable. The model remains responsible for open-ended language generation and tool-assisted conversation. Rule-based outputs are identified as such.

Production requires an authenticated backend, durable shared rate and spend limits, usage monitoring, scoped records and approved data processing. The proposed schema includes guest feedback, consent, communication drafts and participation records. Current demonstration state is browser-local; database activation and external interfaces are separate deployment requirements.
