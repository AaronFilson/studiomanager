# 28. What's next after the public demo: prove what's claimed, then put a studio on it

_Written 2026-12-22, after PR #78. It reviews every plan against `main` as it stands, and lists the
next lanes in order. It replaces the queue in plan 23 §5 and the "still to do" lists in plan 22 §4.
Section 5 lists the decisions that are the owner's._

## 1. Where the plans stand

| Plan | State | Still open |
|---|---|---|
| 04 pilot readiness | Built | No pilot studio. The kit's contact details are TBD. The restore drill has never been run |
| 07, 08 queues | Done | Card payments, live QuickBooks, payout import from a provider's API, class bookings: all wait for a pilot's accounts |
| 09 kiln log import | Built | The Genesis and TAP presets are still "unverified": no real export file has been tried |
| 14 glaze book | Done | |
| 16, 24 invoices | Built | The live eval has never been run and committed (§2.1). Google's reader isn't set up in dev |
| 17 MCP and tokens | Built | MCP OAuth is off in dev, because it needs the GitHub bridge on |
| 18 sign-in | Built | Google and GitHub sign-in are off in dev. ADR 20's "Unverified" list stands |
| 20, 22 cleanup and finish | Done | Lane D's measurements on dev (k6, row sizes, trace volume) were never recorded. No email domain |
| 21 RBAC | Done | |
| 23 cold start | Measured | About 60 s from cold. Fine for a demo with "Warm for an hour", not for a studio's morning |
| 25 mobile parity | Built | Never run on a device. No `eas.json`. No store accounts |
| 26 UX and Workbench B | Done | Both UIs stay until a pilot's task counts pick one |
| 27 public demo, OTel, eval, benchmark | Done | The eval table's numbers (§2.1) |

**The code queue is empty.** Everything still open is one of three kinds:
1. a claim that hasn't been measured on the real thing;
2. an owner step that was never done, or never written down;
3. a question only real use can answer.

So the next wave isn't features. It's proof, then a studio.

## 2. What this review found

### 2.1 The published invoice accuracy didn't come from a model

The README (lines 199–202) and `docs/evals/invoice-readers.md` §2 report "97.5% Claude Opus 5.5
field accuracy, 100% discrepancy catch rate, 0 silent misses" over 9 recorded cases. Checked
2026-12-22:

- **Seven of the nine recordings are the answer key.** Six `synth-*/claude.json` files are
  byte-for-byte their `expected.json`. The seventh (`synth-printed-clay-invoice`) differs only in
  the supplier's name being in capitals, which the scorer ignores. The generator writes them:
  `generate-eval-invoices.mjs --with-recorded` copies the key to `claude.json` (line 690).
- **None of the nine synthetic cases has a document in the repo,** so no reader could have read
  them. `LiveInvoiceEval` skips a case with no file (line 139).
- **The other two were written by hand.** Plan 24 says so, and adds "quote numbers only from a real
  eval run". Google's and Azure's one recording each come from the same case and the same commit as
  the adapters (2026-11-06).
- **The 22 public documents have no recording from any reader.**
- **The model name and the latency column are fixed text** in `InvoiceEvalReportTests` (lines 206
  and 334). Nothing measured them.
- **`docs/evals/` has no dated live-run report,** which `LiveInvoiceEval` writes whenever it runs.

**Found while relabelling (A1), the same day:**
- **"7 of 7 discrepancies caught, 0 false alarms" was circular.** The report counted a document as
  having a discrepancy exactly when the checks flagged it, so "caught" equalled "flagged" by
  construction, and the false-alarm counter was never incremented. Only one of the seven
  (`ipp-clean-us-wrong-total`) is tagged as a deliberate error. The other six are documents that a
  perfect read still sends to "needs a look".
- **The cost column disagreed with the code.** It gave Google $10 per 1,000 one-page invoices.
  `DocumentServiceCalls.googleCost` bills one $0.10 block per document, which is $100. Claude's
  $10.96–14.80 came from assumed token counts, and plan 24 estimated $0.05–0.12 a photo.
- **A quoted check message didn't match its fixture.** The report quoted "Paid 100.00 … and 77.70".
  The fixture's payments are 95.00 and 82.70.

**What is real in that document:**
- The corpus: 31 documents with hand-checked answer keys, 22 of them with the document in the repo.
- What the checks say about each key (7 flagged, 24 not), which CI pins.
- The CI test is a true regression test of the mapper, the sanitiser, the checks and the scorer.

**Why it comes first.** It's the number an applied-AI interviewer will ask about, and the honest
answer today is that no model produced it. Not checked here: whether the case study page repeats
it.

### 2.2 Owner steps that aren't done on dev

`infra/envs/dev/dev.tfvars` turns on none of the optional features: it sets the region, the web
domain, the Entra ids and the database admin group.

| Step | Evidence | Unblocks |
|---|---|---|
| GitHub sign-in (`github_sign_in`) | Not in `dev.tfvars` | ADR 20's "Unverified" list; the interviewer's sign-in path |
| MCP OAuth (`mcp_oauth`) | Not in `dev.tfvars`; needs the bridge | The README's "OAuth 2.1" working on the live site |
| Google sign-in through Entra | Plan 18 step 1 has no status | Members mostly have Google accounts |
| Google Document AI (`google_invoice_reader`) | Not in `dev.tfvars`; `infra/gcp` is applied by hand | The third reader in a real Compare, and in the eval |
| Email domain (`email_custom_domain`) | Not in `dev.tfvars` | Mail that doesn't land in junk |
| Restore drill | The log says "not yet run" | "The backups work" as a fact |
| `SMOKE_TOKEN`, then k6, row sizes, trace volume | Plan 22 §4 says "their numbers go here"; none are there | Plan 20 §4's caps; the threat model's "trace sampling unverified" |

The last row may be partly done: the GitHub environment can't be read from the repo.

### 2.3 The phone app has never run on a phone

Plan 04 said so on 2026-10-20, and plan 25's "remaining" list still has the device check. About 20
screens have only ever run under Jest. Sign-in redirects, deep links, the camera and uploads are
the parts tests can't show.

### 2.4 What a real studio would meet first

- **A 60-second wait every morning.** The public demo hides the cold start from visitors. A studio
  signing in to the real API doesn't get that.
- **Mail from `azurecomm.net`,** which lands in junk. Invites are the first thing a pilot sends.
- **No privacy or terms page.** The studio guide promises "we delete your studio's data when you
  ask", and the contract has no operation that deletes a studio or an account. The demo reset
  already deletes a studio, so the code path exists.
- **No way to stop notice emails.** Plan 04 left an opt-out "for the pilot to decide". There's none
  in the API or the web app.
- **Every member needs an Entra account to see one mug.** Google sign-in softens it. A link that
  needs no account would remove it (§4).

### 2.5 Two things the plans still call blocked aren't

- **The email domain.** Plan 22 says "not chosen yet". The web app now runs on
  `studiomanager.glazecalcapp.com`, so a sending subdomain under `glazecalcapp.com` is available
  today.
- **A real Genesis file.** Plan 09 waits for "a pilot studio" to send one. Plan 22 notes the owner
  has two Genesis controllers.

### 2.6 Housekeeping

- **13 unmerged Dependabot branches.** Some are superseded: jsdom 31 and jest-dom 8 went in with
  `89331c5`. Two are real decisions: TypeScript 7.0.2 (the workspace is on 6.0.3) and
  `@types/node` 26 (Node is 24, so its types should stay on 24).
- **About 50 merged branches** are still on the remote. `rbac-plan` has two commits that aren't on
  `main`, both drafts of plan 21. Check it before deleting.
- **Local state:** `main` is two commits behind `origin/main`, and `docs/readme-post-deploy-sync`
  is merged (PR #78).
- **The benchmark's raw k6 summaries aren't in the repo.** The script writes them to a temp folder.
- **Two web UIs:** 27 route files branch on the variant, so each new web feature is built twice.

## 3. The queue

Sizes as in plan 21: S is about a day, M two to four days, L a week.

| # | Lane | What | Who | Size |
|---|---|---|---|---|
| A1 | **Say what the eval numbers are** | Relabel the table and the README | Code | S |
| A2 | **Run the eval for real** | All 31 documents plus the private set, through every reader that's set up | Owner's keys, then code | M |
| B | **Owner steps on dev** | The table in §2.2 | Owner | About half a day in all |
| C | **Studio zero** | The owner's own studio as a real tenant on dev | Owner, plus S of code | Ongoing |
| D | **The phone app on a phone** | An Android development build against dev; fix what breaks | Owner's device, then code | M |
| E | **Pilot readiness tail** | Warm window, email domain, privacy and terms, deletion, opt-out | Both | M |
| F | **Recruit** | Send the first email to studios 1–4 | Owner | Weeks of waiting |
| G | **Housekeeping** | §2.6 | Code | S |

A1 goes first and alone. B, C, D and G can run side by side after it. F starts as soon as A1 is
merged, because recruiting takes three weeks by the pilot kit's own timetable. E must be done before
a pilot's setup day.

### A1. Say what the eval numbers are (S, no key needed)

- In `InvoiceEvalReportTests`: call §2's table what it is, pipeline fixtures. Take the model name
  off the fixture rows. Drop the latency column until something measures it. Regenerate with
  `bash scripts/invoice-eval-report.sh`.
- README, "Quantitative evals": say what exists. That's the 31-document corpus with answer keys,
  and a pipeline test in CI. Say that no live reader has been scored yet. Don't quote a catch rate:
  §2.1 explains why the 7 of 7 was circular.
- The same change on the case study page, if it quotes 97.5%.
- Rename the fixture files (for example `fixture-answer.json`), so that `claude.json` only ever
  means "Claude answered this". That touches `InvoiceEvalTests`, the report test, the generator's
  `--with-recorded` and the eval folder's README.

### A2. Run the eval for real (M)

1. **Render and commit the nine synthetic documents.** The generator already renders them. They
   were never committed, so a live run today would cover only the 22 public cases.
2. **Run `LiveInvoiceEval`** over all 31 and `invoices/private`. Commit the real `claude.json`
   files and the dated report. It already records the time and cost of each case, which gives a
   measured latency column.
3. **Check the models first.** The harness defaults to `claude-opus-5-5`, and its prices are
   constants in the test. Check the current model list and prices in the Claude docs, then run the
   current Opus, Sonnet and Haiku for the cost table plan 24 wanted. Plan 24 estimated $10–15 for
   four configurations of 40 cases.
4. **Azure** through `LiveDocumentServiceEval`, with `az login` and dev's endpoint. **Google** once
   lane B has set it up.
5. **Set the floors from the baseline,** per split (plan 24, scoring change 4). Today's 0.85 was set
   on two hand-written cases.
6. **Then the README quotes the test split,** with the run's date and model.

If the real numbers are lower than 97.5%, that's still the better README line. Plan 24's story is
"the first real invoice taught me more than the synthetic ones", and a real table backs it.

### B. Owner steps on dev

Each has its runbook. In order of payoff:

1. `SMOKE_TOKEN` and `SMOKE_STUDIO_ID`, then one Load test run, the row sizes and the trace-volume
   query (`smoke-and-load.md`). Write the numbers into plan 22 §4 and plan 20 §4.
2. The restore drill (`restore-drill.md`). Fill in its log.
3. GitHub sign-in, then MCP OAuth (`github-sign-in.md`). Update ADR 20's "Unverified" list with
   what the real sign-in showed.
4. Google sign-in through Entra (plan 18 step 1).
5. `infra/gcp` and `google_invoice_reader` (`google-document-ai.md`, steps 1–6).

### C. Studio zero: the owner's own studio on dev

This assumes the owner's studio has what the plans mention: two Genesis kilns (plan 22), supplier
invoices (plan 24) and recipes in Glazecalc. If it doesn't work that way, drop this lane.

- Make it a real studio on dev, with its real kilns and their maintenance counted in firings.
- **Export a log from each Genesis controller** and import it. Fix the preset if the headers
  differ, commit a redacted sample as the fixture, and take "unverified" off the preset. That closes
  plan 09.
- **Upload real invoices as they arrive.** Each confirmed one exports as a private eval case
  (`eval-export`), which feeds A2.
- Sync the recipes from Glazecalc. Log a glaze mix from the phone at the bucket (lane D).
- Keep a friction log in the format of `docs/pilot/diary.md`.

**What it can't show:** a queue under pressure, how often members ask "is it ready?", a front desk,
or roles shared among several people. It turns "unverified" into "verified" in a few places. It
isn't a pilot.

### D. The phone app on a phone (M)

- **Android first.** It needs no paid account. Make a development build on the owner's phone,
  pointed at dev (`mobile/README.md`).
- Walk plan 25's list: Entra sign-in with PKCE, `studiomanager://invites/<code>`, camera intake and
  the upload, then each screen in the studio hub.
- Fix what breaks. Record what was found in plan 25.
- Add `eas.json` with a preview profile, so a pilot's staff can install a build without a store.
- iOS and the store accounts wait until a pilot asks for an app.

### E. Pilot readiness tail (M in all)

In the order a studio would notice:

1. **A warm window.** `api_min_replicas` exists and defaults to 0. Either a scheduled workflow that
   sets it to 1 during studio hours (plan 23 §3), or 1 for the pilot's weeks. Price it first: plan
   20's $34 a month for 24/7 was for half the size the API runs at now. S.
2. **The email domain.** `email-domain.md`, two applies, with a sending subdomain under
   `glazecalcapp.com`. Owner's DNS, S.
3. **Privacy and terms pages,** linked from the landing page. The owner writes the text. S.
4. **Deleting on request.** A runbook for removing a studio and its blobs, and an account, is enough
   for one pilot. A button for owners can wait. S.
5. **An "email me notices" switch per member.** Ready notices are transactional. Staff broadcasts
   are the ones a member may want to stop. S–M.
6. **The pilot kit's contact details,** and the demo link in the first email (`outreach.md`).

### F. Recruit

The kit has been ready since 2026-10-21 and the app has been live since November. Nothing in A–E
has to finish before the first email goes out, apart from A1. Studios 1–4 in `outreach.md` first.

### G. Housekeeping (S)

- Close the superseded Dependabot branches. Add an ignore rule for `@types/node` majors, so it
  follows Node. Try TypeScript 7 on a branch: the linter, the client generator and Expo's toolchain
  all have to accept it.
- Delete the merged remote branches, after a look at `rbac-plan`.
- Commit the benchmark's two k6 summary files beside `docs/benchmarks/load-test.md`.
- Add this plan to the README's list of recent plans.

## 4. Not next, and why

| Candidate | Why it waits |
|---|---|
| Card payments and membership billing | The provider is the pilot's choice (plan 02) |
| Live QuickBooks posting | Needs an Intuit app and a studio on QuickBooks. The CSV export covers a first month |
| Class bookings from storefronts, waitlists | Depends on the pilot's storefront |
| Push notifications | The owner deferred them for v1 |
| Spring AOT or a native image | Plan 23 made it its own plan. A warm window is cheaper |
| More readers, pgvector search, kiln-load pictures, AR measuring | Resume features. The resume doesn't need another feature; it needs lane A |
| Choosing UI A or B | The pilot's task counts decide (plan 26). Until then, add nothing that exists in B only |

**If there's building time while studios reply,** these have the best evidence behind them. Each
needs the owner's go-ahead:

1. **A piece status link that needs no account,** in the ready email and as a QR code on the firing
   slip. Only 6 of 84 studios publish status at all, and today a member must create an account to
   see one mug. It would be the first unauthenticated read of a studio's data, so it needs an ADR (a
   signed, expiring link to one piece) and a threat model entry. M.
2. **An iCalendar feed** for the roster and bookings. Plan 02 listed it and it was never built. The
   same signed-link mechanism. S–M.
3. **Payout import from Square,** tried on the owner's own account. Matching payouts to sales is
   the research's top bookkeeping complaint. M–L.

## 5. Decisions for the owner

| # | Question | Recommendation |
|---|---|---|
| 1 | Which leads now, the job search or the pilot? | The order above serves both. If the job search leads: A, then B's items 1 and 3, then G. If the pilot leads: A1, then C to F |
| 2 | Change the README's eval line now, before the live run? | Yes. A1 is a day, and it stops the README overclaiming in the meantime |
| 3 | An Anthropic key and about $15 for A2? | Yes |
| 4 | Is the owner's studio a fair studio zero? | Yes, if it fires kilns and buys from suppliers. It isn't a substitute for F |
| 5 | Which sending domain? | `mail.studiomanager.glazecalcapp.com`, so its SPF and DMARC touch nothing else |
| 6 | Warm window: which hours, what budget? | Decide when a pilot studio names its hours. Until then, "Warm for an hour" |
| 7 | TypeScript 7 now or later? | Later, on its own branch. Nothing waits on it |

## 6. Done means

Each lane ends with its result written where an earlier plan said it would go:

- **A:** a dated report in `docs/evals/`, real recordings, and a README line that matches them.
- **B:** numbers in plan 22 §4 and plan 20 §4, a row in the restore drill's log, and ADR 20's
  "Unverified" list resolved.
- **C:** plan 09's presets verified against a real file.
- **D:** plan 25's device checks ticked, with what was found.
- **E:** the threat model's "Open" table updated: email domain, trace sampling.
- **F:** a studio and a named contact, or ten sent emails and what came back.

## Status

**A1, 2026-12-22: done, apart from the rename.**
- `InvoiceEvalReportTests` now generates a report that says what each number is. It opens with "No
  number here came from a live reader". §2–3 are labelled pipeline fixtures, with where each
  fixture came from. §4 gives counts, not a catch rate, and shows each case's tags and whether its
  document is in the repo.
- The latency column is gone. The cost column is now the configured rate card, taken from
  `application.yaml`.
- The three examples under §3 quote what the pipeline really says. They're read from the run, not
  typed into the template.
- The test fails if the report stops saying "No number here came from a live reader", so the label
  can't be dropped by accident. Remove that assertion when A2's real answers are committed.
- README: the "Quantitative evals" bullet, the invoice readers link and "Further reading".
- **Not done:** renaming the fixture files, so `claude.json` still means "an answer in Claude's
  format". The eval folder's README now says so. The case study page wasn't checked.

**Lane D, 2026-12-22: moved to [plan 29](29-app-store-plan.md),** which covers the device pass and
everything else the App Store and Google Play require. Its `eas.json` is in.

## In an interview

Once the queue is done:

"Before adding anything, I audited my own README. The invoice eval's headline number came from
fixtures, not from a model, so I relabelled it the same day and then ran the real thing: every
document, every reader, with the date and the model on the table. The rest of that wave was the
same idea: restore the backup, run the phone app on a phone, import a log from my own kiln. Built
and proven are different columns, and I track both."
