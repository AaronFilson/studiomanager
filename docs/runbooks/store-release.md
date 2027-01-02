# Releasing the phone app: builds, test tracks and the stores

[Plan 29](../planning/29-app-store-plan.md). The owner's steps, in order. Store rules were checked
on 2026-12-22; both stores change them often, so check the dated ones again before submitting. The
listing text and the declarations are drafted in [docs/store/listing.md](../store/listing.md).

`eas` commands run from `mobile/`, with `npx eas-cli@latest <command>`. Expo says not to add
`eas-cli` to the project; `mobile/eas.json` pins the range it accepts.

## 1. Enrol first: it takes days

| | Apple Developer Program | Google Play Console |
|---|---|---|
| Cost | US$99 a year | US$25 once |
| As an individual | Your legal name is shown as the seller | Legal name, country and developer email are public |
| As an organisation | Needs a D-U-N-S number | Needs a D-U-N-S number |
| Verification | Apple ID with two-factor sign-in | Government ID, a verified phone and email, and a check from an Android phone with the Play Console app |
| Before production | Nothing extra | **A personal account must run a closed test with at least 12 testers opted in for 14 days in a row,** then apply for production access |

Google's 14 days is the longest wait in this runbook. Start finding twelve testers now.

## 2. The EAS project (once)

1. Make an Expo account at expo.dev.
2. In `mobile/`: `npx eas-cli@latest login`, then `npx eas-cli@latest init`.
3. `init` prints a project id and says it can't write it, because `app.config.ts` is code. Paste it
   into `EAS_PROJECT_ID` at the top of `mobile/app.config.ts` and commit. It isn't a secret.

## 3. Sign-in settings for builds

The app reads four `EXPO_PUBLIC_*` values at build time (`mobile/README.md`). EAS doesn't read
`.env.local`. Set them as EAS environment variables, on expo.dev under the project's Environment
variables or with `eas env --help`, for each of `development`, `preview` and `production`, as plain
text:

| Variable | From |
|---|---|
| `EXPO_PUBLIC_ENTRA_CLIENT_ID`, `EXPO_PUBLIC_ENTRA_ISSUER`, `EXPO_PUBLIC_API_SCOPES` | `terraform output mobile_env` in `infra/identity` |
| `EXPO_PUBLIC_API_BASE_URL` | `terraform output api_url` in `infra/envs/dev` |

There's one environment today, so all three point at it. None of the four is a secret: they're
compiled into the app.

## 4. Builds

| Profile | Command | What you get | Needs |
|---|---|---|---|
| `preview` | `eas build --profile preview --platform android` | An APK to install from a link | Nothing: no Play account |
| `simulator` | `eas build --profile simulator --platform ios` | An app for the iOS Simulator on a Mac | No paid Apple account |
| `preview` | `eas build --profile preview --platform ios` | An ad hoc build for registered iPhones | The paid Apple account; `eas device:create` for each phone |
| `development` | `eas build --profile development --platform android` | A debug build that loads JavaScript from `pnpm --filter @studiomanager/mobile run start` | As for `preview` |
| `production` | `eas build --profile production --platform all` | A store build. EAS raises the build number each time | Both store accounts |

The free EAS plan gives 15 Android and 15 iOS builds a month.

**The first build is also the first time this app meets a real toolchain.** If it fails:
- **Installing packages:** the profiles turn Corepack on, so EAS should use the pnpm version in the
  root `package.json`. How EAS picks pnpm in a workspace wasn't confirmed from its docs.
- **Native build under pnpm:** Expo's fix is `nodeLinker: hoisted` in `pnpm-workspace.yaml`.
- **16 KB page sizes (Android):** Play has refused non-compliant builds since 2025-11-01. Expo 58
  with React Native 0.88 should comply; Play Console's bundle explorer says for certain.

## 5. The device pass

Do this with the first Android `preview` build. It's plan 25's list, and nothing below has ever run
on a phone:

1. Sign in. The identity provider's page opens in a sign-in sheet and comes back to the app.
2. Open `studiomanager://invites/<code>` from an invite email.
3. Drop off a piece with the camera, and again with a chosen photo. The photo shows on the shelf.
4. Every screen in the Studio tab, in light and dark mode.
5. Force-quit and reopen: still signed in. Sign out: back at the start.

Write what broke in plan 25.

## 6. Before any tester outside the team

These are not built yet (plan 29, lanes S2 and S3). Both stores check them:

- Deleting the account from inside the app, and Google's web page for the same. Deactivating is
  built (ADR 28: Studio tab > Your account, and `/account` on the web). Apple says deactivation
  alone isn't enough, so this is still open.
- A privacy policy on the web, linked from the app and both listings.
- A support page.

Apple's TestFlight internal testers and Play's internal testing track don't need them. External
TestFlight testers, Play's closed test and both reviews do.

## 7. The reviewer's account

Both stores need a way past sign-in. Apple wants a demo account; a built-in demo mode needs its
approval first, so the web's `?demo=1` sandbox isn't an answer here.

1. Check the user flow in the External ID tenant is **Email with password**. A reviewer can't read
   a one-time passcode sent to a mailbox.
2. Make an account with an address you control, and invite it to Demo Clay Co. as Staff.
3. Put its email and password in App Store Connect's review notes and Play Console's "App access".
4. **Don't reset the demo studio during a review.** A reset makes a new studio, and the reviewer's
   membership goes with the old one. After any reset, invite the account again.
5. **Expect Apple's reviewer to delete it.** Deleting is something they test. Staff, not owner, so
   the last-owner rule can't block them, and have a second account ready for the next submission.
   Google's reviewer opens the web deletion link instead; check it loads signed out
   ([plan 30](../planning/30-account-deletion-plan.md) §2).

## 8. The store records

**Apple, in App Store Connect:**
1. New app: the bundle id from `app.config.ts`, the name, a SKU.
2. Add its numeric Apple ID to `mobile/eas.json` as `submit.production.ios.ascAppId`.
3. Fill in the listing, App Privacy, the age rating questions and the EU trader status.
4. `eas submit --profile production --platform ios`. The build appears in TestFlight.

**Google, in Play Console:**
1. Create the app.
2. Fill in the listing, Data safety, content rating, target audience, ads, and the financial and
   health declarations. Add the reviewer's account under App access.
3. Make a service account key for uploads and give it to EAS (`eas credentials`).
4. `eas submit --profile production --platform android`. It lands on the internal track as a
   draft. If Google refuses the very first upload from its API, upload that one AAB by hand.
5. Internal testing, then the closed test (12 testers, 14 days), then apply for production.

For the first store release, set `version` in `app.config.ts` to `1.0.0`.

## 9. If sign-in with Google or GitHub is turned on

Apple's guideline 4.8: an app that offers a third-party sign-in must also offer one that limits
data to name and email and lets people hide their address. Sign in with Apple is that. External ID
supports Apple as a provider; its client secret has to be renewed every six months. Email-only
sign-in, as now, is exempt.

## 10. Dates that will break an update

| When | What |
|---|---|
| 2027-01-12 | Apple: the new age-rating questions answered for every app |
| 2027-02-01 | Google: updates that don't support 16 KB pages can't be released |
| April 2027 | Apple: built with the iOS 27 SDK, targeting iOS 15 or later |
| April 2027 | Google: apps with sign-in must restore it on a new device (Restore Credentials) |
| August 2027 | Google: target API 37 |

After each Expo SDK upgrade, check the required-reason entries in `app.config.ts` against the
`PrivacyInfo.xcprivacy` files of the app's dependencies. `mobile/src/storeConfig.test.ts` pins the
current list.
