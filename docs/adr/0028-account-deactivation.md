# 28. A person can deactivate their own account

- **Status:** accepted
- **Date:** 2026-12-22
- **Extends:** [ADR 3](0003-tenant-isolation-with-row-level-security.md), [ADR 19](0019-personal-api-tokens.md),
  [ADR 25](0025-studio-permissions.md), [ADR 26](0026-mcp-oauth.md)

## Context

Nobody could switch their own account off. A person who stopped using a studio stayed fully
signed-in-able, kept getting its notices by email, and their API tokens kept working. The phone
app also needs an answer to "how do I close my account" before it goes near a store
([plan 29](../planning/29-app-store-plan.md)).

The owner chose deactivation for now, not deletion (2026-12-22). Deletion is a larger decision:
57 foreign keys point at `account`, and what a studio keeps of a departed member is a retention
policy that isn't written yet.

## Decision

- **Deactivating is the person's own switch,** and reversible by them alone. `POST
  /api/v1/me/deactivate` sets `account.deactivated_at` (V54); `POST /api/v1/me/reactivate` clears
  it. Both are for a signed-in person only. An API token can never reach `/me`, and the controller
  refuses one again.
- **Nothing is removed.** Memberships, roles, duties, tokens, pieces and balances stay exactly as
  they are. That is what makes it reversible, and it is why this is not deletion.
- **A deactivated account is refused everywhere but itself.** Only `GET /api/v1/me` and the two
  calls above answer. Everything else gets a 403 with its own problem code, `account-deactivated`,
  so the apps can offer to reactivate instead of saying "not allowed".
- **One place enforces it.** Every way of calling the API passes through `TenantContextFilter`,
  which already resolves the caller's account. A sign-in, an API token and an MCP OAuth token are
  all refused there. A token is never more than its person (ADR 19), so a deactivated person's
  tokens do nothing until they come back, and then work again without being remade.
- **It costs a signed-in request nothing.** The filter already reads the account row on every
  request to resolve the token; `resolveWithState` returns the switch from that same read. Token
  and MCP calls make one extra indexed read.
- **A studio that others use always has an owner who can sign in.** Deactivating is refused with
  409 while the person is the only owner able to sign in to a studio that has other members. A
  co-owner who is themselves deactivated doesn't count. Someone alone in their studio may
  deactivate: nobody is waiting on it.
- **Stepping down follows the same rule.** `StudioService.removeOwner` already refused the last
  owner. It now also refuses when every owner who would remain is deactivated. Without that, one
  owner could deactivate and the other step down, each allowed on its own.
- **Both owner rules live in `StudioService`.** The account module asks it which studios only this
  owner can run. ADR 25's rule that code outside a short list never compares roles
  (`PermissionArchitectureTests`) is kept: the list didn't grow.
- **Studios see it.** The member list marks a deactivated member, on the web and the phone, so
  staff know why someone has gone quiet. Their role and records are untouched.
- **Notices wait instead of being emailed.** The notice is still written to the person's inbox; the
  email is skipped. They find it when they reactivate. Security mail about their own tokens is
  still sent.
- **Reactivating takes a deliberate press.** Signing in to a deactivated account shows a screen
  with "Reactivate my account" and "Sign out". Signing in alone doesn't switch it back on.

## Consequences

- **This is not what the app stores mean by deleting an account.** Apple's guideline 5.1.1(v) says
  deactivation alone is insufficient, and Google asks for a deletion path too. Plan 29's lane S2
  stays open. Deactivation is the first half of that screen, not a substitute for it.
- The owner check reads each studio's members bound to that studio, as row-level security requires,
  so it isn't one transaction. Two owners of one studio deactivating in the same instant could both
  pass. Either undoes it by signing in. Stepping down as an owner, which can't be undone by the
  person alone, keeps its lock and its database trigger (ADR 25). The trigger still counts roles
  only: "an owner who can sign in" is the API's rule, not the database's.
- **It is not a lock-out.** Any session already signed in as the person can reactivate, so it
  doesn't protect a lost phone. Revoking the device's sign-in at the identity provider does that.
- A deactivated member still counts in `memberCount`, still holds any shift on the roster, and can
  still be assigned a task. Staff see the badge and decide.
- Platform admins are refused like anyone else while deactivated, the admin pages included.
- **Not done:**
  - an entry in each studio's access history when a member deactivates. Their access there
    changed, but no role or permission did;
  - a webhook or stream event for it;
  - a way for an owner to see when someone deactivated, only that they have;
  - deleting the account, in the app or anywhere.

## In an interview

"Deactivation looks like a flag, but the interesting part is where you check it. Every caller, a
browser session, a personal API token or an MCP OAuth token, already passes through one filter that
resolves the account and binds the tenant for row-level security. So the check lives there, once,
and it rides on a read that filter was already making. The rule that a studio can't be left with no
owner able to sign in had to count deactivated co-owners as absent, which is the case a naive
'is there another owner' check gets wrong."
