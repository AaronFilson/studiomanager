# Store listings: copy, assets and declarations

Drafts for App Store Connect and Play Console ([plan 29](../planning/29-app-store-plan.md)). The
steps are in the [store release runbook](../runbooks/store-release.md). Everything here is a
draft until the owner has read it: the declarations are legal statements made in the owner's name.

Character limits were checked 2026-12-22.

## Name

"Studio Manager" is generic, and App Store names must be unique. Whether it's free wasn't checked;
App Store Connect says so when the app record is created. Candidates, all within both stores' 30
characters:

| Name | Length |
|---|---|
| Studio Manager | 14 |
| Studio Manager for Pottery | 26 |
| Studio Manager: Kiln & Clay | 27 |

**Chosen by the owner, 2026-12-22: "Studio Manager for Pottery".** Whether it's free still isn't
checked.

The name under the icon (`name` in `mobile/app.config.ts`) can stay "Studio Manager" whatever the
store name is.

## Text

| Field | Store | Limit | Draft |
|---|---|---|---|
| Subtitle | Apple | 30 | Pieces, kilns and pickup |
| Short description | Google | 80 | Track pottery from drop-off to pickup, load kilns, and run your studio's day. |
| Keywords | Apple | 100 | pottery,ceramics,kiln,studio,clay,glaze,firing,members,makerspace,co-op,pickup,shelf |
| Promotional text | Apple | 170 | For members and staff of community pottery studios. See where your work is, drop off a piece with a photo, and get a notice when it's ready. |

**Description** (Apple 4,000, Google 4,000):

> Studio Manager is for community pottery studios and the people who make work in them.
>
> **If you're a member**
> - See each of your pieces and where it is: received, bisque fired, glazed, ready for pickup.
> - Drop off a piece from your phone, with a photo and its size.
> - Get a notice when your work comes out of the kiln.
> - Look up the studio's glazes, scale a batch, and check your statement.
> - Book studio time, take a shift, and report a problem with a wheel or a kiln.
>
> **If you run the studio or work a shift**
> - The whole shelf, by stage, with one tap to move a piece on.
> - Load a kiln from the queue, start and unload firings, and tell makers their work is ready.
> - Today's handover: what's in the kilns, who's on, what's low, what's broken.
> - Supplies with par levels, sales to members and purchase requests.
> - Maintenance tasks counted in days or firings, with photos.
> - Members, roles, duties and certifications.
>
> You need an invite from your studio to use the app. Studio Manager is free for studios. It
> doesn't take card payments and it shows no ads.

Every line above is a screen in `mobile/README.md`. Don't add a claim the phone app can't show:
invoices, webhooks, imports and the role editor are web only.

## Categories and audience

| Question | Draft answer |
|---|---|
| Primary category | Business |
| Secondary category (Apple) | Productivity |
| Price | Free, no in-app purchases |
| Ads | None |
| Content rating | No violence, no sexual content, no gambling, no user-to-user chat. Studio notices and notes are user-written text inside one studio |
| Target audience (Google) | **Owner decides.** Studios enrol whoever they like, and the app has no age gate. "18 and over" is the simplest answer if the terms say accounts are for adults |
| Financial features (Google) | None: the app records what a studio is owed and paid. It moves no money |
| Health features (Google) | None |
| Government app | No |
| Countries | **Owner decides.** United States first matches the pilot plan |

## URLs

| Field | Value | State |
|---|---|---|
| Marketing URL | `https://studiomanager.glazecalcapp.com/` | Live |
| Privacy policy URL | `https://studiomanager.glazecalcapp.com/privacy` | Not built (plan 29, lane S3) |
| Support URL | `https://studiomanager.glazecalcapp.com/support` | Not built (lane S3) |
| Account deletion URL (Google) | `https://studiomanager.glazecalcapp.com/account/delete` | Not built (lane S2) |

## Assets

| Asset | Store | Spec | State |
|---|---|---|---|
| App icon | Both | 1024×1024 from `mobile/assets/icon.png`; EAS makes the sizes | Done |
| Play listing icon | Google | 512×512, 32-bit PNG, at most 1,024 KB | To export from the icon |
| Feature graphic | Google | 1024×500, JPEG or 24-bit PNG | To make |
| iPhone screenshots | Apple | A Dynamic Island large set (1290×2796 or 1320×2868) and a medium set (1179×2556 or 1206×2622). Apple's page disagrees with itself about which is mandatory; both covers it | To take, from a `simulator` build |
| iPad screenshots | Apple | Not needed: `supportsTablet` is false | n/a |
| Phone screenshots | Google | At least 2, at most 8; each side 320–3,840 px | To take |

**Shot list,** in Demo Clay Co., light mode: My pieces; a piece with its timeline and photo; Drop
off with the camera; a kiln's queue being loaded; Today; a glaze with its batch sheet.

## Review notes (both stores)

> Studio Manager is for members and staff of pottery studios, and an account must be invited to a
> studio before it shows anything. Please sign in with this account, which is staff at a
> demonstration studio with sample data:
>
> Email: [reviewer account]
> Password: [password]
>
> Sign-in opens the identity provider's page in the system's sign-in sheet. The camera is used only
> when you choose "Take a photo" while dropping off a piece. To delete the account: Studio tab >
> Your account > Delete my account. It is deleted at once and can't be restored, so please use the
> account above only for this review.

The deletion sentences aren't true yet. **Studio tab > Your account** exists and offers to
deactivate (ADR 28), which Apple says isn't enough on its own. Deleting is
[plan 30](../planning/30-account-deletion-plan.md), and its §4 tables are what the declarations
below, the privacy policy and the app's own screen must all be written from.

## Data declarations (draft)

What the phone app sends to the API, from the code. It has no analytics, crash-reporting or
advertising SDK, and it tracks nobody.

| Data | Apple's type | Google's type | Collected | Why |
|---|---|---|---|---|
| Name and email, from the sign-in provider | Contact Info: Name, Email Address | Personal info: Name, Email address | Yes, linked to the person | App functionality: the studio sees who its members are |
| Account id | Identifiers: User ID | Personal info: User IDs | Yes, linked | App functionality |
| Photos the person takes or chooses | User Content: Photos or Videos | Photos and videos: Photos | Yes, linked | App functionality |
| Notes, problem reports, glaze recipes, notices | User Content: Other User Content | App activity: Other user-generated content | Yes, linked | App functionality |
| Clay bought, firing fees, balance, studio credit | Purchases; Financial Info: Other Financial Info | Financial info: Purchase history, Other financial info | **Probably yes. Owner confirms.** The studio records these; the app shows them | App functionality |
| Location, contacts, health, browsing, search history, device id | | | No | |
| Crash logs and diagnostics from the app | Diagnostics | App info and performance | No | |

| Question | Draft answer |
|---|---|
| Used for tracking (Apple) | No |
| Shared with third parties (Google) | No. Azure hosts the data as a service provider. **Check:** a studio's own webhooks can send member names and emails to an address the studio chooses |
| Encrypted in transit | Yes |
| Can people ask for their data to be deleted | Yes, in the app and at the deletion URL, **once lane S2 is built**. Today they can only deactivate, which removes nothing |
| Independent security review | No |

**To check before filing:** whether the API's request logs and traces carry the account id, and
how long they're kept. If they do, say so in the privacy policy, with the retention.

## EU trader status (Apple)

Apple asks every new app whether its developer is a trader under the Digital Services Act, even
when the app isn't sold in the EU. A trader's address or P.O. box, phone and email are shown on EU
product pages. A non-trader supplies nothing. This is the owner's legal call.
