# SV-M3.2 Membership policy acceptance contract

Status: experimental, not connected to authentication or production routes.

Membership roles are independent of billing currency and plan. Each membership binds an account to a single scope and role. Multiple memberships are evaluated separately. Never accept actor, plan, role, scope, relationshipVerified or membership status from an untrusted client as authorization evidence.

## Required server checks
1. Authenticate the session.
2. Load active membership from authoritative storage.
3. Resolve resource ownership, school enrollment, classroom assignment or guardian relationship from storage.
4. Resolve current subscription entitlement; never trust the displayed currency or client price.
5. Evaluate policy and enforce feature flags before returning protected content.
6. Enforce editorial approval, consent, licensing, seat limits and audit logging independently.
7. Deny when any required evidence is absent.

## Acceptance cases (not executed)
- Free reader cannot read premium content.
- Plus reader cannot manage a family.
- Family guardian cannot access another family.
- Teacher cannot access another school or an unassigned classroom.
- Invited, suspended and revoked memberships deny access.
- Unknown actions and plans deny access.
- Reader cannot publish, even on a paid plan.
- Editor cannot publish solely by holding editor role.
- Author cannot review another author's work by default.
- Changing currency never changes permissions.
- Client-forged identity and relationship claims must fail at the future server boundary.

## Release gates
No production database migration, real checkout, account changes, protected manuscript downloads or public submissions. Existing feature flags remain off. The policy function alone is not a security boundary. Future work: server-side identity adapter, authoritative entitlement repository, lifecycle validation, scoped database policies and automated integration tests.
