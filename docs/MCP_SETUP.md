# Official MCP workstream — actual status

Phase II reverified the real local read-only fixture in the 25 unit/contract and 32 browser suites. Authorized live access remains unavailable; no live call, OAuth lifecycle or official Student Rewards integration is claimed. Proposed campus credits are local simulation data. [Current QA](./PHASE_II_QA.md), [remaining implementation/external work](./PHASE_II_ACCEPTANCE.md).

## Verified locally

- Official TypeScript MCP SDK client/server with initialize → tools/list → tools/call contract tests.
- Separate authenticated local Streamable HTTP fixture at `/api/mcp-fixture`, read-only `search_restaurants` only. Fixture server name and UI explicitly identify independent local content.
- `/beyond-campus` keeps provider status, fetched time, empty/error results and fixture provenance visible. No silent live-to-fixture fallback.
- Authorized adapter targets only the documented Food endpoint and discovers the actual tool before invoking the read-only discovery name. It validates `structuredContent`, enforces a timeout, distinguishes 401/403/429 and includes Retry-After in the surfaced rate-limit error. It does not mutate a cart or place/pay/book anything.

## Access blocked / not claimed

No approved OAuth redirect access or authorized user session was provided. **No real Swiggy read-only tool call has succeeded or been attempted in this app.** The production OAuth callback/session-storage integration has therefore not been enabled. There is no nonfunctional connect button in the normal experience, no request for OTP/cookies/password, no private endpoint call, and no fake attribution badge on campus or fixture data.

## Steps before enabling an authorized provider

1. Review current [access](https://mcp.swiggy.com/builders/docs/operate/access/), [OAuth](https://mcp.swiggy.com/builders/docs/start/authenticate/), [protocol](https://mcp.swiggy.com/builders/docs/reference/protocol/), [brand](https://mcp.swiggy.com/builders/docs/operate/brand-guidelines/) and [data rules](https://mcp.swiggy.com/builders/docs/operate/data-and-compliance/).
2. Obtain competition-specific confirmation of permitted staging/production read-only scope and an approved exact callback URI. Register through the documented path only with the user's approval; no application has been sent.
3. Implement provider-owned OAuth 2.1 authorization-code/PKCE S256, cryptographic state, one-time secure callback, server-side encrypted token/session storage and disconnect/revocation for the approved registration. Never call internal OTP APIs.
4. Use tool discovery against that user's authorized session, preserve identifiers/availability, apply service-specific approved attribution immediately beside actual provider content, and respect rate limits and data retention/residency rules.
5. Record a real, redacted read-only discovery proof and negative/expired-session cases. Keep results out of analytics/training/logs. No real commerce is permitted by this prototype's scope.

This checklist describes future integration work, not completed OAuth support. The fixture does not prove official access works. No optional Campus MCP extension is exposed yet.

## Unsent organizer draft

> We are building a private ANITS-campus self-pickup competition concept with a separate read-only Beyond Campus discovery demonstration. Local MCP fixture tests work; no live credentials or actual commerce are used. Could you confirm the approved read-only staging access path, callback allowlisting requirements, competition-specific attribution/data restrictions and whether a private demonstration is sufficient? We will not publish or submit materials until our team completes the required approvals.

This draft has not been sent to anyone.
