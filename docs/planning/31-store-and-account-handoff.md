# 31. Handoff: the app store and account work, as left on 2026-12-24

_Written 2026-12-24, when the owner moved to other work. It covers 2026-12-22 to 24: plans
[28](28-prove-then-pilot-plan.md), [29](29-app-store-plan.md) and
[30](30-account-deletion-plan.md), [ADR 28](../adr/0028-account-deactivation.md), and the research
report [Member account deletion in studio apps](reports/Member%20account%20deletion%20in%20studio%20apps.md).
Read this one first. It says which parts of those still hold._

## 1. In short

- **Three pieces of work are finished and tested** (§3): the invoice eval relabel, the store build
  configuration, and account deactivation. They were committed on 2026-12-24, with a pull request
  into `main` (§2).
- **Deleting an account is what blocks both stores, and its design is undecided** (§5). Plan 30 is
  on hold and the research is done. The next step is the owner's choice, not code.
- **Nothing has run on a phone or through EAS.**
- **On coming back:** merge the pull request (§2), then answer the questions in §5.5.

## 2. The branch and its commits

| | |
|---|---|
| Branch | `feat/store-config-and-account-deactivation`, from `origin/main` at `25287b7` |
| Pull request | Opened 2026-12-24, into `main` |
| The old branch | The work was done on `docs/readme-post-deploy-sync`, which had already been merged as PR #78. Nothing is left on it |
| Local `main` | Behind `origin/main` |

**`origin/main` moved while the work sat uncommitted.** Dependabot merged a Gradle wrapper bump
and 17 npm updates, which touch `mobile/package.json` and `pnpm-lock.yaml`. The branch starts from
the new `main`. The two new packages were added to its `mobile/package.json`, and the lockfile was
made again with `bash scripts/sync-generated.sh --lockfile`. The regenerated API client and route
tree came out the same as before.

Four commits, one for each change:

| Commit | Files |
|---|---|
| **Eval relabel** (plan 28, lane A1) | `InvoiceEvalReportTests.java`; `docs/evals/invoice-readers.md`, which `bash scripts/invoice-eval-report.sh` generates; `api/src/test/resources/invoices/eval/README.md`; `README.md`; plan 28 |
| **Store build configuration** (plan 29, lane S1) | `mobile/eas.json`, `mobile/app.config.ts`, `mobile/package.json`, `pnpm-lock.yaml`, `mobile/src/storeConfig.test.ts`, `mobile/README.md`, the note in plan 25, plan 29, `docs/runbooks/store-release.md`, `docs/store/listing.md` |
| **Account deactivation** (ADR 28) | Everything else under `api/`, `packages/api-client/src/generated/`, `web/` and `mobile/src/`; ADR 28; `docs/security/threat-model.md`; `docs/guides/connect-an-ai-assistant.md` |
| **Deletion: plan and research** | Plan 30; `docs/planning/reports/Member account deletion in studio apps.md`; the seven files in `docs/planning/research_notes/Member account deletion in studio apps/`; this report |

Two files carry two changes each, and went in whole with the earlier commit. `README.md` has the
eval wording and the ADR count, which goes from 27 to 28. `mobile/README.md` has the store section
and the **Your account** paragraph.

## 3. What is built

### 3.1 The invoice eval says what it is

The README and the eval report claimed 97.5% field accuracy and a 100% catch rate for Claude. No
model produced those numbers: they came from fixture answers run through the pipeline (plan 28
§2.1).

- The generated report now opens with "No number here came from a live reader", and a test fails
  if that sentence goes.
- The README quotes no accuracy, latency or cost figure.
- **Left over:** the fixture files are still named `claude.json`. The case study page on the
  owner's site wasn't checked, and may still quote 97.5%.
- **The real fix is plan 28's lane A2:** run the eval against live readers. It needs an Anthropic
  key and about $15.

### 3.2 The phone app can be built for the stores

- `mobile/eas.json` has the build and submit profiles. `mobile/app.config.ts` has the export
  compliance key, the privacy manifest, the blocked Android permissions and the splash screen.
- `mobile/src/storeConfig.test.ts` pins what the stores check, in nine tests.
- **`EAS_PROJECT_ID` in `mobile/app.config.ts` is empty.** It gets its value when the owner runs
  `eas init` (runbook §2).
- The owner's steps are in [the store release runbook](../runbooks/store-release.md). The listing
  text and the data declarations are drafted in [docs/store/listing.md](../store/listing.md).

### 3.3 A person can switch their account off and back on

- `POST /api/v1/me/deactivate` and `/reactivate`, with migration V54.
- A deactivated account is refused everywhere but its own account, whether it arrives by sign-in,
  API token or MCP token. The problem code is `account-deactivated`.
- The last owner able to sign in to a studio that others use can't deactivate.
- Studios see a "deactivated" mark on the member. Notices wait in the inbox and aren't emailed.
- The web has `/account`. The phone has **Your account**.

**This doesn't satisfy either store.** Both say in their own words that deactivating isn't
deleting (§5.1). The account screens are where a delete button would go.

## 4. Checks

Run on 2026-12-24:

| Command | Result |
|---|---|
| `bash scripts/integration.sh build` | Exit 0. The full API build in WSL, with the tests that need Docker. Run before the branch moved onto the new `main`, so with the older Gradle wrapper |
| `bash scripts/web-linux.sh` | Exit 0, before the move and again after it. The CI "Web, mobile and API client" job in a Linux container |

The pull request's CI runs both on the branch as committed. The test counts weren't read from
today's runs. On 2026-12-22 the API had 1,201 tests with none
failing and four skipped: the three live evals and the startup-time test. Eleven are in
`AccountDeactivationTests`.

**Never checked:**

- a real EAS build, or anything on a phone or a simulator;
- the account screens by hand, in a browser or on a device. Only their tests have run;
- the deployed API. V54 hasn't been applied to dev.

## 5. Deleting an account: where the decision stands

### 5.1 What the stores require

Read on the stores' own pages on 2026-12-24. Plan 30 §11 has the quotes and links.

- **Deletion must start inside the app.** Google also wants a public web page that works without
  the app.
- **Deactivating doesn't count, for either store.** Apple: "only offering to temporarily
  deactivate or disable an account is insufficient". Google: a temporary deactivation "does not
  qualify as account deletion".
- **Something may be kept.** Apple: data the developer is "legally required to maintain". Google:
  data kept "for legitimate reasons such as security, fraud prevention, or regulatory compliance".
  Both want the person told what is kept.
- **Apple counts shared content.** Photos and posts the person shared are part of what goes.
- **A slow or manual process is allowed** if the app says how long it takes and confirms when it's
  done. Apple says an app outside the highly regulated industries shouldn't make people phone,
  email or use a support chat in order to delete.
- **Neither store says anything** about records that belong to an organisation the person joined,
  or about whether agreeing at sign-up can stand in for deletion.

### 5.2 The owner's position, 2026-12-24

- The app shouldn't have to cope with accounts vanishing at random. That is why plan 30 stopped.
- A person who joins a studio gives their information to that studio. That John Doe fired a kiln
  last year on a Wednesday at 8pm is the studio's record, and it stays.
- A studio owner can delete everything of their own.
- Deleting an account doesn't cancel money owed, and it doesn't take a name off the studio's
  books. A gym works the same way.
- Tell people this when they sign up. Let them deactivate from the app or the website.

**The last point is the one the rules don't allow.** Deactivation alone fails both stores, whatever
was agreed at sign-up. The rest of the position is untouched by anything the stores have written.

### 5.3 What the research found

The report covers 92 companies in six groups: fitness platforms, gym software, gym chains, salon
apps, pottery and club tools, and workplace apps.

- **The login and the business's record are separate things** in every group. Deleting the login
  leaves the business's payment, visit and membership history in place.
- **No company says that deleting cancels money owed.** Thirteen hold the deletion until money or
  memberships are settled. Six say in their terms that fees already owed survive.
- **The business decides about its own records,** not the software company.
- **They split on the name.** Four say plainly that it stays. Eleven strip it or put a placeholder
  in its place, mostly only when the business itself deletes the record. Two do both. Most don't
  say.
- **MudBuddy is the closest match:** a pottery app in both stores. Its studios keep firing records
  "even after a Potter leaves the Studio".
- **How reviewers treat this is close to unknown.** Neither store has stated a position.
  Developers' reports go both ways. One developer reports being rejected twice because the person
  could still sign in during a 28-day grace period.

**Limits.** The quotes were read through an automated page reader, and need checking against the
live pages before anyone reuses them. Planet Fitness couldn't be read at all. The wording from
Mindbody's support articles is from search snippets.

### 5.4 The recommended shape

This is the assistant's recommendation. The owner hasn't accepted it. It is option B in the report.

- **"Delete my account" removes the login for good,** at once, with no way back. No grace period
  in which the person can still sign in.
- **What is only the person's goes too:** API tokens, linked identities, the Glazecalc connection,
  notices and private recipes.
- **Each studio's records stay with the studio, name included.** Money owed stays owed.
- **The delete screen and the public web page say exactly that,** before the person confirms. The
  report's "Wording worth borrowing" section has ten sentences to start from.
- **A person in no studio, or alone in their own,** loses everything, the studio included.

**Why it's a small build.** It is close to deactivation made permanent. Plan 30 re-pointed 53
history columns at a placeholder. This shape leaves them alone. What it needs:

- a permanent mark on the `account` row, with the sign-in identity replaced, so that nobody can
  reactivate it;
- the person's own rows deleted;
- the Entra user removed (§5.5, question 7);
- the public page at `/account/delete`, and the words.

That is an estimate, not a design.

**The risk is Apple.** Its page says people expect "all data associated with their account" to
go. No report was found of a reviewer accepting or refusing this shape for a new app. Apple's
staff answer questions like this one by pointing to a "Meet with Apple" session with App Review.

### 5.5 Questions that remain the owner's

1. **The name.** Does it stay on all of a studio's records, only on money records, or become a
   placeholder? For how long?
2. **The email address.** Does the studio keep it, so that it can settle an account, or does it
   go with the login?
3. **Money owed.** Block the deletion until it's settled, or let it go ahead and say the debt
   stays? Thirteen companies block. Apple fails an app that makes deleting "unnecessarily
   difficult".
4. **The last owner of a studio that others use.** Must they hand it over first, which is the
   rule built for deactivation? Or does the studio go too, which is what the owner answered on
   2026-12-22?
5. **Photos a member uploaded of their own pieces.** Apple names shared photos as part of what
   goes. The photo tables record who uploaded each one, so they can be told apart from staff's.
6. **Immediate, or a request that a person handles?** A request needs a stated time and a
   confirmation. A request that a studio may refuse isn't deletion in either store's words.
7. **The Entra user.** The owner's answer on 2026-12-22 was to delete it through Microsoft Graph
   only if that needs no stored secret and costs nothing. Whether it does was never found out.
   The fallback is a queue for the platform admin, with the wait stated on the screen.
8. **Ask App Review before building?**
9. **Someone who can't sign in.** Never put to the owner. Plan 30 recommends a support address
   and a runbook.

### 5.6 Answers the owner gave on 2026-12-22

These were given for plan 30's design, and written down nowhere else. During them the owner said
"I probably need to start over", and stopped the design two days later. They aren't decisions for
whatever replaces it. The last four don't depend on the design.

| Question | Answer |
|---|---|
| The last owner of a studio that others use | Delete the studio too |
| What a deleted person's history points at | A new id, so that no name, email or old id remains. Warn the person about work in progress. Clean up the rest |
| The owners' notice | It carries the name and contact details, so that accounts can be settled. A notice sent out isn't part of the app's records. No personal id is left in the system |
| Money | Tell the owner, with the details. The account stays under the new id until it is settled |
| "Done by" fields on studio records | They stay |
| Payees who were members | Keep the name and the W-9 date |
| The Entra sign-in record | Through Graph only if keyless and free |
| The store name | "Studio Manager for Pottery" |

## 6. The queue from here

| # | What | Who | Waits on |
|---|---|---|---|
| 1 | Merge the pull request (§2) | Owner | Its CI |
| 2 | The Expo project: `eas init`, then the id into `EAS_PROJECT_ID` (runbook §2) | Owner | Nothing |
| 3 | Enrol in the Apple Developer Program and Play Console. Start finding 12 testers | Owner | Nothing. Verification takes days |
| 4 | Decide the deletion shape (§5.5) | Owner | Nothing |
| 5 | Build deletion: plan 29's lane S2 | Code | 4 |
| 6 | Privacy, terms and support pages: lane S3 | Code, with the owner's text | 4, for the wording on what is kept |
| 7 | The device pass: lane S4, the first Android build on a phone | Owner's phone, then code | 2 |
| 8 | Test tracks and the reviews: lanes S5 to S7 | Owner | 5 and 6 |

**Still open in plan 29 §6:** the app's id, which can never change after the first upload;
individual or organisation accounts; sign-in on the phone; audience and countries; EU trader
status.

**Untouched in plan 28:** the fixture rename left over from A1, and lanes A2 (the live eval), B
(owner steps on dev), C (studio zero), E (the pilot readiness tail), F (recruiting) and G
(housekeeping).

## 7. Documents that go stale when deletion is decided

- **Plan 30.** Rewrite it or replace it. Its §4 retention tables and §11 store quotes are worth
  keeping.
- **Plan 29,** §5 and decisions 1 to 3 in §6. Both describe a design that predates plan 30.
- **`docs/store/listing.md`.** The review notes say the account "is deleted at once and can't be
  restored". The deletion URL row and the Data safety answers depend on the design too.
- **`docs/runbooks/store-release.md`,** §7, which tells the owner to expect Apple's reviewer to
  delete the reviewer's account.
- **`docs/security/threat-model.md`,** the open row "An account can be deactivated but not
  deleted".
- **`mobile/README.md`,** which says deleting isn't built.

## 8. Known gaps

- **The iPhone screenshot sizes** weren't confirmed again on 2026-12-24. Apple's page didn't come
  through whole.
- **Whether Graph calls in an external tenant need Microsoft's paid add-on** isn't confirmed.
- **Four things were said wrongly in updates while the research ran.** The report has them right,
  and the owner has been told:
  - A gym members app was rejected in December 2026 for having no delete in the app, not for
    keeping payment records. Its fix kept payments and invoices, and no outcome is reported.
  - "The button only sends a request" is true of seven companies, not of every studio platform.
  - Gymdesk and GymMaster don't call the gym the controller.
  - "Data can't be deleted" appears on 6 of the 33 Google Play listings read.
- **The Google sentence on deactivation** is in Google's User Data policy, not on its account
  deletion page. Plans 29 and 30 said until 2026-12-24 that Google was silent on it.
