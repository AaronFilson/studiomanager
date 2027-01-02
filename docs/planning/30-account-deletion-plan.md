# 30. Deleting an account

_Written 2026-12-22, after [ADR 28](../adr/0028-account-deactivation.md) (deactivation). It
replaces [plan 29](29-app-store-plan.md) §5 and is plan 29's lane S2. Revised twice the same day:
first against Apple's and Google's own deletion pages (§6, §11), then for the owner's decision
below._

> **On hold since 2026-12-24.** The owner stopped this design: the app shouldn't have to cope with
> accounts vanishing at once, and the stores ask for less than this plan builds. The stores' rules
> were read again that day (§11). What replaces this plan is the owner's to choose. Until then
> nothing below is being built, and "Decided by the owner" describes 2026-12-22, not today. The
> review notes in `docs/store/listing.md` still describe this design and change with it.
> [Plan 31](31-store-and-account-handoff.md) §5 has where the decision stands, and the owner's
> answers of 2026-12-22 that this plan never recorded.

**Decided by the owner, 2026-12-22:**
- **No wait.** Deleting is one call that has finished when it returns.
- **Fast and permanent.** There is no undo and no restore.
- **The same everywhere.** The web, the iPhone app and the Android app make the same call and get
  the same result.
- **The system copes with what the person leaves behind:** things pending, things in progress, and
  what they owned (§3, §5).

## 1. Where it stands

- **Built:** deactivation. The account screens exist on the web (`/account`) and the phone
  (**Your account**), and one filter refuses a switched-off account everywhere. Deactivation stays
  as the reversible choice, offered beside delete.
- **Not built:** anything that removes data.
- **Why it isn't a one-line delete.** 57 columns in 28 migrations point at `account`. Four cascade
  (`api_token`, `api_call_log`, `glazecalc_connection`, `account_identity`). The other 53 would
  refuse the delete, and most of them are a studio's own history: who made a piece, who fired a
  kiln, whose balance a ledger line is.
- **The account is two records.** The row in `account`, and the person's user in the Entra
  External ID tenant, which holds their email and password. The API can't delete the second today.

## 2. The shape: one call, done when it returns

| Call | What it does |
|---|---|
| `GET /api/v1/me/deletion` | Says what deleting would do, studio by studio, and the one thing that would block it. The screen is drawn from this |
| `DELETE /api/v1/me` | Deletes the account. Answers 204 when the account and everything of the person's is gone from the database |

**In order, inside the one request:**

1. **Who may call it.** A signed-in person, for themselves. Never an API token or an MCP token.
   A deactivated account may: nobody should have to switch back on in order to leave.
2. **The one block.** If they are the only owner able to sign in to a studio that other people
   use, the answer is 409 and names the studio (ADR 28's rule). Nothing else stops a deletion.
3. **One database transaction** does every row change, in every studio they belong to:
   - lock the account row, so nothing else can write a new reference to it meanwhile;
   - work out what they leave behind in each studio, for the notice in §3;
   - delete what is theirs, release what was waiting on them, and re-point the studios' history at
     "Former member" (§4);
   - delete any studio they were alone in;
   - write a notice to each remaining studio's owners;
   - record a hash of the sign-in identity, and delete the account row.
4. **Answer 204.** The app clears what it cached, signs out, and shows "Your account has been
   deleted."
5. **Straight after the commit, through the outbox:** delete the Entra user and the photos that
   went with the person. These are outside the database, so they can't be in the transaction.
   They normally finish within seconds and are retried until they do (ADR 11).

**All or nothing.** The transaction is one security-definer function, the way this codebase does
work that crosses studios (ADR 10). If any step fails, nothing has changed and the person can try
again.

**Asking twice is safe.** If the answer is lost on the way back and the app asks again, the
identity is already in the erased list, so the answer is 204 again.

**The time it takes.** About sixty statements, most of them touching a handful of rows. At a
pilot's size that is well under a second. Two things could make it slow, and lane D1 measures both
on a studio ten times the demo's size:
- most of the 53 referencing columns have no index, so each re-point reads a whole table;
- deleting a studio the person was alone in cascades through everything in it.

**What replaces the safety net.** With no wait there is no way back from a mistake. So the screen
shows what will happen before asking, the button stays off until the person ticks "I understand
this can't be undone", and **Deactivate instead** sits beside it.

## 3. What a person can leave behind, and what deleting does with it

The preview call reports each of these. The delete call acts on them. The owners' notice lists
what's left, **without the person's name**: "A member deleted their account. They left pieces #41
and #57 on the shelf, owed $12.40, and held $20.00 in prepaid firing credit. Two shifts are now
open."

### Their pots

| State | What happens |
|---|---|
| Not yet fired, bisque fired or glazed (`RECEIVED`, `BISQUE_FIRED`, `GLAZED`) | The piece stays where it is, shown as made by "Former member". Its timeline gets a line saying the maker deleted their account. Whether to keep firing it is the studio's call |
| In a kiln that is loaded or firing | Nothing changes. The firing finishes as it would |
| Ready and not picked up (`READY`) | Stays ready. No ready notice goes out, because there is nobody to send it to. The hold period runs and the piece becomes unclaimed as any other would |
| Picked up, unclaimed, disposed | History. Kept, re-pointed |
| Photos of their pieces | Kept with the piece (§9, decision 5) |

### Money

| State | What happens |
|---|---|
| They owe the studio | The ledger lines stay, under "Former member". The amount is in the owners' notice and was on the person's screen. The studio can't chase it; it writes it off as it sees fit |
| The studio owes them, or they hold prepaid credit, a firing card or a deposit | Stays on the studio's books as a liability under "Former member". The person was told it isn't refunded by deleting, and to ask the studio first |
| A fee not charged yet, for a piece still to be fired | When it's charged, it lands on "Former member" |
| An opening balance waiting on an invite to their address at another studio | The invite and the balance are dropped with it |

### Work they sell through the studio

| State | What happens |
|---|---|
| They are a payee: consigned items on the shelf, money the studio owes them, payments made | The payee record is the studio's own, and its tax record. It keeps the name and the W-9 date, and loses the link to the account and the email (§9, decision 4). Items stay for sale and what's owed stays owed |
| Their "My work for sale" page | Gone with the account. The screen says the rest is between them and the studio |

### The schedule

| State | What happens |
|---|---|
| A shift they hold in the future | Becomes an open shift, which Today already flags as uncovered |
| A cover request they made, or cover they agreed to give | Withdrawn; the shift is open |
| A seat or slot reserved for them in the future | Deleted. The seat is free |
| A class, closure or other studio booking they entered as staff | Stays. It is the studio's, re-pointed |
| Shifts worked and hours credited | History. Kept, re-pointed |
| Duties and certifications they hold | Deleted |
| Certifications they gave other people | Kept. The others stay certified |

### Work assigned to them, and things they asked for

| State | What happens |
|---|---|
| A maintenance task assigned to them by name | Unassigned. It falls to the duty it names, then to staff, as reminders already work |
| Maintenance they recorded; problems they reported, open or resolved | Kept, re-pointed. An open report stays open |
| A purchase request they made that is waiting, approved or ordered | Stays in progress. The studio still needs the clay |
| A suggestion their assistant made that is waiting for approval | Stays for staff to decide |

### Things being processed at that moment

| State | What happens |
|---|---|
| An invoice they uploaded that is being read | The read finishes. It was never done as them (ADR 16) |
| A photo upload they started and didn't finish | Left for the existing sweep, which removes an abandoned upload's row and its file together. Deleting the row here would strand the file |
| Another request of theirs in flight, in another tab or on another phone | It waits for the lock, then fails, because the account is gone |
| An import they started | It is all-or-nothing already. It either finished first or rolls back |
| A notice queued to be emailed to them | Dropped. The sender has to cope with an account that isn't there (§5) |
| A webhook not yet delivered whose payload names them | **To settle in D1.** Recommended: drop it. Ones already delivered are the studio's, and age out in 30 days |

### Their own things, and their access

| State | What happens |
|---|---|
| Their glaze recipes, private or shared, and those recipes' test-tile photos | Deleted |
| A recipe of theirs the studio promoted | The studio's copy is the studio's. It stays, with its link to the original cleared |
| Their Glazecalc connection | Deleted, as disconnecting does today |
| Their notice inbox | Deleted |
| Their API tokens and any assistant using them | Deleted. The assistant's next call is refused |
| Sessions on other devices | The next call is refused with its own code, `account-deleted`. The apps sign out and say why |
| A token that outlives the account, up to an hour | Refused against the erased list. Without that it would create a fresh account with the name and email back in it |

### Their place in each studio

| State | What happens |
|---|---|
| A member or staff | The membership is deleted. The studio's member count drops by one |
| One of several owners | The same. If they were the billing contact, the studio has none until the others pick one, as stepping down works now |
| The only owner able to sign in, and others use the studio | **Blocked**, the one case. The screen names the studio and offers to make someone an owner right there, then carries on |
| Alone in the studio | The studio is deleted with them, with its photos and invoices. The preview says so in plain words, and offers the studio's export first: its books go too, and there is no getting them back |
| The platform's admin | Allowed. The runbook notes that Terraform's list of admins then names a user who is gone |

## 4. What erasing does to the data

The rule: **a studio keeps its own records, and nothing in them says whose they were.**

| Kind | What happens |
|---|---|
| The `account` row: name, email, sign-in identity | **Deleted** |
| The person's own rows (§3, "their own things") and their memberships | Deleted |
| What waited on them (§3: shifts, bookings, tasks, invites) | Released or deleted |
| The studio's history: pieces, firings, ledger lines, stored value, supply sales, purchase requests, maintenance, problem reports, hours, invoices, the access history | Kept, re-pointed at the shared account |
| The studio's `payee` record | Kept as the studio's; unlinked (§9, decision 4) |
| Text that names them: generated notices to others ("Pat is now an owner"), ledger memos that quote a payee's name, anything someone else typed | Found by the test in §7. Generated text is rewritten or deleted. What other people typed is theirs |
| The Entra user | Deleted through Microsoft Graph, or queued for the operator (lane D4) |

**One shared account, not a stub per person.** Apple's words are that deleting "removes the account
from the developer's records". So the 53 references are re-pointed at a single seeded account,
"Former member", and the person's own row is really deleted. Nothing left says which former member
a record belonged to.

**What outlives the erase.** The app's screen, the web page, the privacy policy and both stores'
declarations are all written from this table:

| Where | How long | Set in |
|---|---|---|
| Database backups | 7 days | `backup_retention_days` |
| Deleted photos, recoverable | 7 days | the storage module's `delete_retention_policy` |
| Request logs and traces | 30 days | `log_retention_days` |
| The Entra user | Not kept: removed permanently at once, not left in Entra's 30-day restorable state. "Permanent" has to mean the sign-in record too | lane D4 |
| A hash showing the identity was erased | 35 days | this plan |
| Webhook payloads a studio already received, and exports it already downloaded | Out of our hands | Say so |

## 5. Making the rest of the system cope

Deleting is the small part. The larger part is that code written for "a member" will now meet
"Former member", and code that looks up a person will sometimes find nobody.

**Rules that count per member must not count the shared account as one member:**
- a kiln's `max_pieces_per_member` cap: every former member's pots would otherwise share one
  allowance;
- statements, and anything that reminds a member about a balance: there is nobody to tell;
- the balances list: "Former member" appears as one line, the sum of everyone who left, labelled
  as such;
- pickers for a maker, an assignee or a payee's member: it isn't offered;
- the member count: it isn't a member of anything.

**Nothing is ever sent to it.** Ready notices, studio notices, shift cover requests and reminders
skip it. It has no inbox and no email address.

**Looking up a person can come back empty.** Every listener that runs after a commit (notice
emails, webhook fan-out, the token-revoked email, the activity stream) may be handling an event
about someone who has since gone. Each must skip quietly, not fail and retry forever.

**The outbox keeps what it sent.** A search of the code found nothing that purges finished entries
from `event_publication`, and a serialized event can carry a notice's text. Lane D1 confirms it.
If so, finished entries need an age limit, or deleted people stay readable there.

**Two requests at once.** The account row is locked first. A request writing a new reference to
the account waits, then fails cleanly when the row is gone. Without the lock the delete itself
would fail on a foreign key, or miss a row.

**Deactivation's gate gets one more exception:** `DELETE /api/v1/me`, beside reading the account
and reactivating.

**Two audit trails lose their "who".** A studio's access history and the platform's settings
history both exist to say who changed what (ADRs 24 and 25), and the second is written by a
trigger so that it can't be edited. For a deleted person both will say "Former member", and the
erase function is the one thing allowed to make that edit. That is what deletion means, but it is a
change to what those ADRs promise, and ADR 29 has to say so.

## 6. One method for both stores, and where they differ

One screen in the app, one call, one public web page. The stores differ in what they ask to see
around it.

| Point | Apple (guideline 5.1.1(v)) | Google Play | What we build |
|---|---|---|---|
| **In the app** | Deletion must start in the app. A link may only finish it, and must go "directly to the page" | An in-app path | One native screen, the same on both, calling the API |
| **On the web** | Not required | Required: a working link where someone can ask without the app | One public page, `/account/delete` |
| **What that page must show** | Nothing stated | The way to delete "prominently featured"; the app or developer name as on the Play listing; a support route | Public, not behind sign-in: the name, the steps, what is kept, then **Sign in to delete**, and a support address |
| **Email, phone or chat** | Not allowed as the way to delete | Allowed as the web route | Both delete directly. Email is only for someone who can't sign in |
| **How fast** | A slow process must say how long and confirm when done | "Within a reasonably quick period of time" | Immediate. The last screen is the confirmation, so no email is needed |
| **What may be kept** | Only what the law requires. Say "what information will and won't be retained" | Security, fraud prevention or regulatory reasons, disclosed | Written to Apple's rule, the narrower one (§4) |
| **Obstacles** | Making it "unnecessarily difficult" fails review. Confirming intent is fine | Nothing stated | One screen and a tick box. The one block offers its own fix |
| **Where it's declared** | Review notes; App Privacy answers | The Data safety form's deletion questions, with the URL | The same facts, from §4's table |
| **Sign in with Apple** | Apps that offer it "should" revoke its tokens on deletion | Nothing | Doesn't arise while the phone app is email-only (plan 29, decision 7) |

**Handled differently per store:**

| | Apple | Google |
|---|---|---|
| **When it's needed** | Before external TestFlight testers and before review | Before the closed test, so before the 12 testers' 14 days can start |
| **What a reviewer does** | Likely to delete the demo account, which is now permanent at once. It must not be a studio's only owner, and each submission needs a fresh account | Opens the web link and checks it loads and shows how |
| **A token left on the phone** | The Keychain survives an uninstall, so a reinstalled app can still hold one | Removed with the app |
| **Later** | Nothing known | From April 2027 sign-in must be restored on a new device. A restored credential for an erased account must be refused |

Both phone cases are covered by the erased list in §2.

## 7. How we'll know it worked

- **A no-trace test.** Seed a member with an unmistakable name and email. Have them touch every
  module. Delete them. Then read every text and JSON column of every table, found from the catalog
  as `TenantIsolationTests` finds tables, and fail on any hit that isn't on a short, explained list.
  The same for their blobs.
- **A registry of the 57 references.** Each column that points at `account` is listed as "delete",
  "release" or "re-point". A test fails when the catalog has one the list doesn't, so a new table
  can't forget the question.
- **The id, not only the name.** Some places hold an account's id as plain text, where no foreign
  key and no registry can see it. The access history is one: a change to a member's role or duties
  records their id as its target. Serialized outbox events and webhook bodies may be others. So the
  no-trace test searches for the deleted account's id as well as its name and email.
- **One test per row of §3.** Each state is set up, the account deleted, and the stated outcome
  checked: the piece is still on the shelf, the shift is open, the balance is under "Former
  member", and so on.
- **The preview tells the truth.** For the same setup, what `GET /api/v1/me/deletion` promised is
  what the delete did.
- **The edges:** deleting twice answers 204 twice; a failure partway changes nothing; a request in
  flight fails cleanly; a deactivated account can delete; an API token can't; an old token is
  refused; two former members' pots don't share one kiln cap.
- **The web page, signed out:** it loads, names the app and shows the steps. The Playwright smoke
  test that runs after every deploy checks it, so Google's link can't quietly break.
- **On both phones** (plan 29's device pass): delete, then uninstall, reinstall and open. On an
  iPhone the old token is still in the Keychain; the app must land on sign-in, not on an error.

## 8. Lanes

| # | Lane | What | Size |
|---|---|---|---|
| D0 | **Decisions and a spike** | §9's decisions, the store name among them. A spike on calling Graph (D4) | S |
| D1 | **The data map** | The registry of references and its test. Personal data that isn't a reference. Each row of §3 checked against the code. What breaks when rows merge onto one account. The timing in §2 | M |
| D2 | **The preview** | `GET /api/v1/me/deletion`: per studio, what's left behind and what blocks | S–M |
| D3 | **The delete** | V55: the shared account, the erased list, and the security-definer function. `DELETE /api/v1/me`. The lock, the 204 on a repeat, the `account-deleted` code. The owners' notice. The no-trace test | L |
| D4 | **After the commit** | An `AccountErased` event through the outbox: the Entra user through Graph's `User.DeleteRestore.All`, and the blobs. Or, first, a queue on the admin page and a runbook | M, or S for the queue |
| D5 | **The system copes** | Everything in §5: the per-member rules, nothing sent to the shared account, listeners that find nobody, an age limit on the outbox, pending webhooks | M |
| D6 | **The screens** | Phone: **Delete my account** on Your account, drawn from the preview, with the tick box and **Deactivate instead**; the signed-out "deleted" screen. Web: the same, and the public page at `/account/delete`. Both: signing out when another device meets `account-deleted` | S–M |
| D7 | **The words** | ADR 29. The privacy policy's retention section (plan 29, lane S3). Threat model. Both stores' declarations and review notes, from §4's table. A runbook for someone who can't sign in | S |

**Order.** D0, then D1. D2, D3 and D5 ship together: a delete without D5 leaves the rest of the
system meeting a member it can't handle. D4 with them if the spike allows, or within days after.
D6 goes out with D3. D7 last, when the facts are settled.

**Against the stores' calendars.** Google needs all of it before the closed test opens, and that
test then takes 14 days. Apple needs it before external testers or review. So this plan sits on
Android's critical path.

**D4's unknowns, to settle in D0:**
- whether an app-only Graph call into an external tenant needs Microsoft's paid machine-to-machine
  add-on (not confirmed either way);
- how the API authenticates to another tenant without a stored secret, which ADR 5 rules out
  everywhere else;
- the permission is tenant-wide and can't be narrowed to one user. Making the delete immediate
  means the running API holds it, which the threat model has to say.

**If D4 has to be the queue:** the account and its data are still gone at once, but the Entra user
waits for the operator. Then Apple's rule for a slow process applies to that part. The screen says
how long, and an email confirms it, so the address is kept with the queue entry until then.

## 9. Decisions for the owner

| # | Question | Recommendation |
|---|---|---|
| 1 | The owners' notice: with the person's name, or without? | Without. A name in a notice is a name the system still holds. It lists piece numbers and amounts, which is what staff act on |
| 2 | Pots still in progress | Leave them where they are, with a line in the timeline. The studio decides whether to fire them |
| 3 | A balance owed, or credit unspent | Leave both on the books under "Former member". Show the person the amounts first. No automatic write-off |
| 4 | Payees who were members | Keep the name and W-9 date as the studio's tax record. Drop the email and the link. Delete a payee who was never paid |
| 5 | Photos of their pieces | Keep, with the piece. They show the pot, and the studio identifies work by them |
| 6 | How firm the confirmation is | A tick box, "I understand this can't be undone", then the button. No second sign-in |
| 7 | Graph, or the queue first? | Graph if the spike finds no cost and no stored secret. Otherwise the queue |
| 8 | The store name | Needed before the web page is written: Google wants the page to carry it |
| 9 | Someone who can't sign in | A support address and a runbook: verify by a reply from their address, then delete as the platform admin |

## 10. Not in this plan

- **Leaving one studio** while keeping the account. Nothing offers it, and it's the studio's
  question, not the stores'. Lane D3's function does the same work per studio, so it would be a
  short step afterwards.
- **An owner removing a member.** The same.
- **A data export for one person.** Neither store asks for it.
- **A webhook when a member leaves.** A studio's own tools, a mailing list for one, would want to
  drop the person too. It would have to carry only the account's id, which those tools got when
  the member joined.
- **Deleting a studio from the app.** The code path exists for the demo reset. This plan fixes its
  blob cleanup and leaves the button for later.

## 11. Sources

Read on 2026-12-22. The quoted words in §4 and §6 are from these two pages.

- Apple, [Offering account deletion in your app](https://developer.apple.com/support/offering-account-deletion-in-your-app/).
- Google Play, [Understanding the account deletion requirements](https://support.google.com/googleplay/android-developer/answer/13327111).

**Read again on 2026-12-24,** with Google's
[User Data policy](https://support.google.com/googleplay/android-developer/answer/10144311) added.
The quotes in §4 and §6 stand. Corrections and additions:

- **Google rules out deactivation too.** The policy itself, not the page above, says a temporary
  deactivation, disabling or "freezing" of the account "does not qualify as account deletion".
- **What triggers the rule.** Apple: an app that "supports account creation", including one that
  sends people to a browser to sign up. Google: an app where an account can be created "from
  within your app", or that sends the user to a sign-up flow outside it. Neither page covers an
  app that only signs in to accounts made elsewhere.
- **For Apple, content the person shared goes too.** "This includes user-generated content that's
  shared with others, such as photos, videos, text posts, and reviews." §3 keeps the photos a
  person uploaded of their own pieces, and §9's decision 5 recommends that. It needs another look.
- **Support routes.** Apple: outside highly regulated industries an app "should not require people
  to make a phone call, send an email, use a chat support flow, or go through other support
  flows". Google accepts "a customer service email or a form" on the web page.
- **A manual or slow deletion is allowed.** Apple: a process that "is manual or otherwise takes a
  reasonable amount of time" is acceptable. Say how long, and confirm when it's done. Neither
  store gives a number of days.
- **Not on any of the pages:** records that belong to an organisation the person joined, and
  whether agreeing at sign-up can stand in for deletion.

**Not on either page:**
- Whether Google's web link may ask for sign-in. The page is public for that reason.
- From which testing track Google applies this. Plan 29's "from closed testing" comes from the Data
  safety form's own rule.
- Anything on Apple's page about a precondition such as handing over ownership. Only that deletion
  must not be "unnecessarily difficult".
