# 29. Getting the phone app into the App Store and Google Play

_Written 2026-12-22. It takes over plan 25's "Remaining" list and plan 28's lane D. The store
rules were checked that day on Apple's and Google's own pages (§7); several are newer than a
year. The owner's steps are in the [store release runbook](../runbooks/store-release.md), and the
listing text and declarations are drafted in [docs/store/listing.md](../store/listing.md)._

## 1. Where it stands

- The app has 20 screens and has never run on a phone (plan 28 §2.3).
- **The build and upload configuration is done** (§3).
- **Two things the stores require aren't built:** deleting an account, and the privacy and support
  pages. Neither store will pass a review without them (§2).
- **The longest wait is Google's.** A new personal developer account must run a closed test with
  12 testers for 14 days before it can publish. Nothing in the code shortens that.

## 2. What the stores require, and where the app is

### Both stores

| Requirement | Rule | State |
|---|---|---|
| **Deleting an account** | Apple 5.1.1(v): it must start inside the app. Google: a path in the app, and a web page that works without the app. Both say that switching the account off isn't enough | **Not built. The blocker.** Deactivating is built (see Status), which the rule says isn't enough. No operation deletes an account. 57 foreign keys point at `account`, and nothing lets a person leave a studio either (§5) |
| **Privacy policy** | A URL on the listing and a link inside the app, for every app | **Not built** (lane S3) |
| **A way past sign-in for reviewers** | Apple 2.1(a): a demo account. A demo mode needs Apple's approval first, so the web's `?demo=1` sandbox doesn't carry over. Google: "App access" | Owner (runbook §7). It needs a password sign-in, not a one-time passcode |
| **Data declarations** | Apple's App Privacy, Google's Data safety | Drafted in `docs/store/listing.md` |
| **Sign-in in a system sheet, not an embedded web view** | Apple and Google's OAuth policy | Done since plan 04: `expo-auth-session` uses the system's sign-in session |

### Apple

| Requirement | Rule | State |
|---|---|---|
| A reason for each "required reason" API | Since 2024-05-01, for the app's code and its SDKs | **Done today** |
| Export compliance | `ITSAppUsesNonExemptEncryption`, or questions on every upload | **Done today** |
| Xcode 26 and the iOS 26 SDK | Since 2026-04-28 | Expo 58's default. Not yet proven by a build |
| Sign in with Apple, or an equal | Guideline 4.8, when any third-party sign-in is offered | Doesn't apply while sign-in is email only. It applies the day Google or GitHub sign-in reaches the phone app (runbook §9) |
| Screenshots | Two iPhone sizes. No iPad set, because the app is phone-only | Owner, from a `simulator` build |
| Age rating, EU trader status | New questions since 2026-01-31; trader status for every new app | Owner |

### Google

| Requirement | Rule | State |
|---|---|---|
| Target API 36 | Since 2026-08-31 | Expo 58's default |
| 16 KB memory pages | Every app that targets Android 15 or later. From 2027-02-01 an update without it can't be released | Expected with React Native 0.88. Play Console confirms it on the first upload |
| No `READ_MEDIA_IMAGES` or `READ_MEDIA_VIDEO` | Since 2025-05-28, unless Google approves a declaration | **Done today:** blocked in the config, and a test pins it. The app uses the system photo picker |
| Closed test before production | Personal accounts: 12 testers, 14 days | Owner. Start finding testers now |
| Listing assets | A 512 px icon, a 1024×500 feature graphic, at least 2 screenshots | Owner |
| Declarations | Ads, audience, content rating, financial and health features | Owner; answers drafted |

## 3. Done today: lane S1, build and upload configuration

- **`mobile/eas.json`.** Five build profiles:
  - `development`: a debug build with the dev client;
  - `preview`: an installable APK, or an ad hoc iPhone build;
  - `simulator`: an iOS Simulator build, which needs no paid Apple account and is enough for
    screenshots;
  - `production`: store builds, with EAS keeping the build numbers;
  - `base`, which the others extend: Node 24 and Corepack, so the pnpm version in the root
    `package.json` is used.

  A submit profile puts Android uploads on the internal track as drafts.
- **`mobile/app.config.ts`:**
  - the export-compliance key;
  - a privacy manifest with the seven reasons, across four API categories, that its dependencies
    declare in their own `PrivacyInfo.xcprivacy` files (React Native, `expo-file-system`,
    `expo-constants`, `expo-application`);
  - `supportsTablet: false`, said out loud;
  - the microphone and broad media permissions blocked on Android;
  - no Face ID usage string, because nothing prompts for Face ID;
  - the splash screen wired to `splash-icon.png`, light and dark (plan 25 left this for "when the
    native splash package is added");
  - a place for the EAS project id.
- **Two packages:** `expo-splash-screen` and `expo-dev-client`, at the versions Expo 58 pins.
- **`mobile/src/storeConfig.test.ts`:** nine tests that pin what the stores check, because an Expo
  upgrade or a new native module can undo any of it without a failing build.
- **Verified:** `bash scripts/web-linux.sh` passes: typecheck, lint, every test and `expo export`.
  That script tests tracked files only. The first run that day left the new files out, so they
  were staged and it was run again.
  **Not verified:** a real EAS build. That takes the owner's Expo account.

## 4. The queue

| # | Lane | What | Who | Size |
|---|---|---|---|---|
| S2 | **Delete an account** | The API, a web page, the button in the app, an ADR (§5) | Code, after the owner's decisions | L |
| S3 | **Privacy, terms and support pages** | Public web routes, and links from the app's sign-in screen and Studio tab | Code; the owner's text | S–M |
| S4 | **The device pass** | The first Android build on a phone; fix what breaks (runbook §5) | Owner's phone, then code | M |
| S5 | **Accounts and listings** | Enrol in both programmes, create the app records, screenshots, declarations | Owner | Days of waiting |
| S6 | **Test tracks** | TestFlight; Play internal, then the closed test | Owner and 12 testers | 14 days at least |
| S7 | **Submit** | Both reviews | Owner | Days |

**Order.** S5's enrolment starts now, because verification takes days and finding testers takes
longer. S4 needs only an Expo account. S2 and S3 must be done before the closed test and before
either review; Play's internal track and TestFlight's internal testers don't need them. So the
earliest Android release is about three weeks after S2 to S4 are done.

## 5. Deleting an account: the design to decide

**What it has to do.** Apple and Google both mean the account and the personal data that goes with
it, not a switch that hides it. The account here is two things: the row in `account`, and the
person's record in the Entra External ID tenant, which holds their email and password.

**Recommended shape:**

1. **`DELETE /api/v1/me`,** for a signed-in person only. API tokens and MCP tokens can never reach
   it, like the other `/me` operations.
2. **A studio keeps its own records, without the name.** Pieces, firings, ledger entries and
   maintenance records belong to the studio's books. The `account` row stays as a stub so the 57
   foreign keys still hold: no name, no email, no sign-in identity, and a `deleted_at`. It shows as
   "Former member".
3. **What goes entirely:** memberships, roles, duties and certifications; API tokens and linked
   identities; the person's private glaze recipes and their photos; their Glazecalc connection;
   their notices.
4. **The last owner can't delete while others depend on the studio.** If the studio has other
   members, the answer is 409 and "make someone else an owner first". If they're alone in it, the
   studio goes too. The demo reset already deletes a studio, so that code path exists.
5. **The sign-in record.** Delete the Entra user through Microsoft Graph, which keeps it
   restorable for 30 days and then removes it. Graph's least permission for this is
   `User.DeleteRestore.All`, granted to an app in the external tenant; it can't be narrowed to one
   user. **Not confirmed:** whether app-only Graph calls in an external tenant need Microsoft's
   paid machine-to-machine add-on.
6. **The clients.** In the app: Studio tab > Account > Delete account, then a screen that says what
   goes and what the studio keeps, then sign out. On the web: `/account/delete`, which is the URL
   Google asks for.
7. **The paperwork:** an ADR, a threat model entry, the privacy policy's wording, and a line in the
   studio guide.

**If Graph turns out to cost money or time,** the first version can do steps 1 to 4 at once and
queue step 5 for the platform admin, with the wait stated on the screen. Apple allows a deletion
that takes time, as long as the app says how long.

## 6. Decisions for the owner

| # | Question | Recommendation |
|---|---|---|
| 1 | What does a studio keep when a member deletes their account? | Its own records with the name removed (§5.2). The privacy policy then says so |
| 2 | The last owner of a studio with other members | Block until they hand it over |
| 3 | Graph now, or a manual queue first? | Find out whether the add-on applies. If it does, the queue first |
| 4 | The app's id: keep `io.github.aaronfilson.studiomanager`? | Decide before the first upload; it can never change after. The sign-in redirect doesn't depend on it |
| 5 | The store name | **Answered 2026-12-22: "Studio Manager for Pottery".** Whether it's free on the App Store isn't checked |
| 6 | Individual or organisation accounts | Individual is faster to open. It shows your legal name, and on Google it brings the 12-tester rule. An organisation needs a D-U-N-S number and skips that rule |
| 7 | Sign-in on the phone | Email only for the first release. Adding Google or GitHub later means adding Apple too |
| 8 | Audience and countries | 18 and over, United States first |
| 9 | EU trader status | Your legal call (`docs/store/listing.md`) |

## 7. Not in this plan

| Left out | Why |
|---|---|
| Universal links for invites | The `studiomanager://` scheme works. Real links need two files served by the web app and the stores' signing fingerprints |
| A demo mode in the phone app | Apple wants to approve one first. A reviewer's account is simpler |
| iPad layouts | They'd make iPad screenshots mandatory |
| Push notifications | The owner deferred them for v1 |
| Over-the-air updates | Nothing to update yet |
| Scripted screenshots | Six screens by hand is quicker than a Maestro setup |

## 8. Sources, checked 2026-12-22

- Apple: [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) (updated
  2026-10-16), [account deletion](https://developer.apple.com/support/offering-account-deletion-in-your-app/),
  [submitting](https://developer.apple.com/app-store/submitting/),
  [screenshot sizes](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/),
  [export compliance](https://developer.apple.com/documentation/security/complying-with-encryption-export-regulations),
  [third-party SDK requirements](https://developer.apple.com/support/third-party-SDK-requirements/),
  [EU trader status](https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-trader-requirements/).
- Google: [account deletion](https://support.google.com/googleplay/android-developer/answer/13327111),
  [target API level](https://support.google.com/googleplay/android-developer/answer/11926878),
  [testing for new personal accounts](https://support.google.com/googleplay/android-developer/answer/14151465),
  [photo and video permissions](https://support.google.com/googleplay/android-developer/answer/14115180),
  [16 KB pages](https://developer.android.com/guide/practices/page-sizes),
  [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469),
  [listing assets](https://support.google.com/googleplay/android-developer/answer/9866151).
- Expo: [eas.json](https://docs.expo.dev/eas/json/), [monorepos](https://docs.expo.dev/build-reference/build-with-monorepos/),
  [app versions](https://docs.expo.dev/build-reference/app-versions/),
  [privacy manifests](https://docs.expo.dev/guides/apple-privacy/),
  [environment variables](https://docs.expo.dev/eas/environment-variables/).
- Microsoft: [Apple as a provider in external tenants](https://learn.microsoft.com/en-us/entra/external-id/customers/how-to-apple-federation-customers),
  [deleting a user with Graph](https://learn.microsoft.com/en-us/graph/api/user-delete).

**Checked again on 2026-12-24.** The rules and dates in §2 stand, with two changes: the 16 KB row
now says what Google's page says today, and Google's
[User Data policy](https://support.google.com/googleplay/android-developer/answer/10144311) is
added as the source for "switching the account off isn't enough". Not re-confirmed: the iPhone
screenshot sizes, because that page didn't come through whole. Plan 30 §11 has the deletion rules
in the stores' own words.

**Not confirmed from an official page:** how EAS chooses the pnpm version in a workspace; whether
Play's "government apps" declaration is asked of every app; the start date of Apple's rule that
listed SDKs ship their own privacy manifest.

## Status

**S1, 2026-12-22: done** (§3). Nothing is committed yet.

**S2, 2026-12-22: the owner chose deactivation for now, not deletion.** Built the same day
([ADR 28](../adr/0028-account-deactivation.md), V54):
- `POST /api/v1/me/deactivate` and `/reactivate`, and `deactivatedAt` on the account;
- a deactivated account is refused everywhere but itself, by sign-in, API token and MCP token
  alike, with the problem code `account-deactivated`;
- the last owner able to sign in to a studio that others use can't deactivate (§5.4's rule, with
  deactivated co-owners counted as absent), and an owner can't step down and leave only
  deactivated owners;
- studios see a "deactivated" mark on the member, and notices wait in the inbox instead of being
  emailed;
- the web has `/account`, linked from the name in the header, and shows a deactivated account one
  screen with "Reactivate my account";
- the phone has **Your account**, from the Studio tab and the studio picker, and the same screen
  on signing in.

Verified: all 1,201 API tests pass against real Postgres and Kafka in WSL (11 new; 4 skipped, the
three live evals and the startup-time test), and `bash scripts/web-linux.sh` passes with the new
web and phone tests. Not verified: on a phone, or against the deployed API.

**This doesn't unblock the stores.** Apple's 5.1.1(v) says deactivating alone is insufficient, and
Google asks for deletion too. What's still open in S2 is everything in §5 that removes something:
the stub row, what goes entirely, the Entra record, and Google's web URL. Decisions 1 to 3 in §6
are still the owner's. The account screens are where the delete button will go.

**The plan for deletion is [plan 30](30-account-deletion-plan.md),** which replaces §5 here.

**2026-12-24: plan 30 is on hold, and the work stopped here.**
[Plan 31](31-store-and-account-handoff.md) says what is built, what isn't committed, and which
questions about deletion are still the owner's.
