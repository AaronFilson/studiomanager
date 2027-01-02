# Store enforcement in practice, and legal grounds for keeping records

Research date: 2026-12-24. Everything below was read on a web page on that date unless it is marked otherwise.
This file reports what sources say. It is not legal advice and draws no conclusion about any particular app.

## Summary

- **No Apple or Google statement on business-owned records was found.** No help page, news post, WWDC session or staff forum reply read today says how account deletion applies to records that belong to a business (a gym's member ledger, a merchant's orders, an employer's workspace).
- **Six Apple forum threads (Dec 2021 to Sep 2025) ask whether the rule covers accounts the user did not create in the app. Apple staff replied in three and never stated a position.** Jun 2022: pointed to the "guest accounts" FAQ. May 2025 (accounts made only on a website) and Sep 2025 (employee-only app): both referred to a private App Review consultation.
- **Developer reports on organisation-issued accounts conflict, one each way.** A B2B developer (2023) says Apple told them verbally the rule "does not apply"; an employee-only app with no public sign-up (Sep 2025) was rejected under 5.1.1(v). Weak evidence.
- **Apple's rejection template (quoted Oct 2024) has an escape route:** if the app "is unable to offer account deletion … for some other reason", reply with "additional information or documentation". The one report of a developer doing so (2022, email flow, an industry not on Apple's list) says Apple refused. No report of it being used for business-owned records was found.
- **Deactivate-only and "can still sign in" deletion are rejected** (template text plus one developer report, 2026). This matches the written rule.
- **Keeping financial records after deletion:** one gym-app developer (Dec 2026) answered a 5.1.1(v) rejection by deleting the login and soft-deleting the member while keeping payments and invoices. Outcome not reported. Forum questions on payment data (2022) and anonymising (2022, 2026) have no Apple reply.
- **A deletion request that a human then processes:** the only enforcement report is from 2021 (before the rule took effect): a developer says App Review accepted an in-app button, a customer-care follow-up for pending payments, and deletion within a stated 30 days. Nothing from 2023 onward was found.
- **Google says more in writing:** accounts "created and operated offline" are out of scope; "permanently private" apps are exempt; the Data safety form offers "My app does not allow users to create an account". One vendor reports Google challenging that answer; two developers report deletion links rejected (a generic policy page; a page behind login).
- **Legal grounds (Part 2) are well documented in primary sources:** GDPR Art. 17(3)(b) and (e); Cal. Civ. Code 1798.105(d)(1), (7), (8); the CCPA rule that a service provider may decline a request sent to it directly; IRS periods of 3 to 7 years; ICO and EDPB guidance that the controller answers requests and the processor assists.
- **Could not read:** many Apple forum threads (HTTP 429), Stack Overflow and Reddit (blocked to the search tool), Google Play community thread bodies, and two official PDFs. See "Could not verify".

## Part 1: enforcement in practice

Source-quality labels used: **Apple or Google official**; **Apple staff reply on forum**; **developer's own account (anecdote)**.
Apple's forum shows month and year only, so forum dates are given that way.

### 1.1 Apple: what the official page says, and does not say, about accounts an organisation provides

- **Source quality:** Apple or Google official. **Date:** page as served 2026-12-24 (no date shown on page).
- The App Review help page for 5.1.1(v) has no text on accounts provided by an organisation, employer, school or business.
- Nearest text, on accounts the user did not create themselves: "People should have the option to delete automatically generated accounts (sometimes called 'guest' accounts) and the data associated with those accounts."
  https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion
- Nearest text, on data others can see: asked whether user-generated content shared with others must be deleted, the page answers "Yes. People expect that all data associated with their account will be deleted when the account is deleted." It adds that if law requires keeping some of it, the app should tell people (paraphrase).
  https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion
- On retention: "Follow applicable legal requirements for storing and retaining user account information and for handling account deletion."
  https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion
- On support flows: apps outside highly regulated industries "should not require people to make a phone call, send an email, use a chat support flow, or go through other support flows".
  https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion
- On sign-up in a browser: an app that links out to the browser to sign in or register must still offer in-app deletion (paraphrase). The page says linking out for this "provides a poor user experience and isn't appropriate, per App Review Guideline 4."
  https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion

### 1.2 Apple: the rejection message developers receive (template text)

- **Source quality:** developer's own account (anecdote), quoting Apple's message. **Date:** Oct 2024. E-learning app; 0 replies, outcome unknown.
- "Only offering to temporarily deactivate or disable an account is insufficient."
  https://developer.apple.com/forums/thread/765160
- "If users need to visit a website to finish deleting their account, include a link directly to the website page where they can complete the process."
  https://developer.apple.com/forums/thread/765160
- "only apps in highly-regulated industries may require users to use customer service resources, such as making a phone call or sending an email, to complete account deletion."
  https://developer.apple.com/forums/thread/765160
- The message offers a route for apps that cannot comply: "If the app is unable to offer account deletion or needs to provide additional customer service flows … reply to App Review in App Store Connect and provide additional information or documentation."
  https://developer.apple.com/forums/thread/765160
  The elided words are "to facilitate and confirm account deletion, either because the app operates in a highly-regulated industry or for some other reason,". The phrase "or for some other reason" is in Apple's message as the developer quoted it.
- The message closes: "For questions regarding legal obligations, check with legal counsel."
  https://developer.apple.com/forums/thread/765160
- The "Only offering to temporarily deactivate…" sentence is quoted independently in a Sep 2026 pull request (entry 1.12), so the template is stable across two reports two years apart.

### 1.3 Apple: B2B app, accounts created by the client for its employees. Developer reports Apple said the rule does not apply

- **Source quality:** developer's own account (anecdote). The Apple answer is second-hand and verbal; no Apple post is in the thread. **Date:** question Sep 2023, follow-up Nov 2023.
- "A user does not create an account through the app. An account is created for every employee by the client."
  https://developer.apple.com/forums/thread/738232
- On ownership: "Any and all data generated by the employee is owned by the client as its business data"
  https://developer.apple.com/forums/thread/738232
- Follow-up by the same developer: "I spoke with someone from Apple regarding this and their response was that account deletion requirement does not apply in this case."
  https://developer.apple.com/forums/thread/738232
- Independent reports that agree: none found. The app was pre-release ("We'll be releasing a B2B app next year"), so no actual review outcome is recorded.

### 1.4 Apple: employee and partner app with corporate login and no public sign-up. Rejected under 5.1.1(v) anyway

- **Source quality:** developer's own account (anecdote) for the rejection; Apple staff reply on forum for the response. **Date:** Sep 2025.
- The developer described "an employee/partner-privileged app (not public)" that "uses corporate domain login / Microsoft login, no public sign up."
  https://developer.apple.com/forums/thread/801768
- The developer's summary of the rejection: "App allows account creation but there is no user-initiated delete account option."
  https://developer.apple.com/forums/thread/801768
- The same review cited guideline 3.2: "Your app is intended to be used by a specific business … but you've selected public distribution …" (developer's excerpt of Apple's message).
  https://developer.apple.com/forums/thread/801768
- **Apple staff reply (account "App Review", Apple staff badge), Sep 2025:** "We recommend that you sign up for a session with App Review during the weekly Meet with Apple event."
  https://developer.apple.com/forums/thread/801768
  The reply does not say whether 5.1.1(v) applies to organisation-issued accounts. No outcome is recorded.
- Independent reports that agree (login-only organisational app cited under 5.1.1(v)): this one only. It contradicts entry 1.3, so the count is one report each way.

### 1.5 Apple staff reply: accounts created only on the developer's website. Referred to a private consultation

- **Source quality:** Apple staff reply on forum. **Date:** May 2025.
- The developer's facts: "users must create an account via our website before using the app, and are unable to create an account via the app"
  https://developer.apple.com/forums/thread/783535
- The question: "Given this, must our app provide \"delete account\" functionality?"
  https://developer.apple.com/forums/thread/783535
- **App Review (Apple staff badge):** "We recommend that you sign up for a session with App Review during the weekly Meet with Apple event."
  https://developer.apple.com/forums/thread/783535
  and: "A member of the App Review team will help you with your questions regarding the review process and the App Review Guidelines."
  https://developer.apple.com/forums/thread/783535
- No further replies. This is the same stock reply as in entry 1.4. Two staff replies in 2025 to the "accounts are not created in the app" question, and neither states a position in public.

### 1.6 Apple staff reply: accounts pre-populated by an organisation, user sets a password by deep link

- **Source quality:** Apple staff reply on forum. **Date:** Jun 2022 (older than the preferred 2023+ window; kept because it is the only staff reply found that points to a rule).
- The developer's flow: "we prepopulate a users profile using a CVS upload to our backend. We provide a deep link that requires the user to set a password in the app"
  https://developer.apple.com/forums/thread/707258
- **Apple Staff:** "There is an FAQ about Offering Account Deletion in Your App, that covers your scenario. Look for the section about \"guest accounts\"."
  https://developer.apple.com/forums/thread/707258
- A second poster pushed back: "these are not guest accounts, but invites created by an organization's admin user using web-app"
  https://developer.apple.com/forums/thread/707258
  Apple did not reply again. The FAQ section the staff member named is the line quoted in entry 1.1 about automatically generated accounts. Apple did not say the requirement was inapplicable.

### 1.7 Apple: work account owned by an employer, and admin-managed users. Questions left unanswered

- **Source quality:** developer's own account (anecdote); no Apple reply in either thread. **Dates:** Dec 2021 and Jan 2022.
- Dec 2021: "what about if the account is owned by a different entity than the user itself, such as for someone using a work account that is owned by their employer?"
  https://developer.apple.com/forums/thread/697179
- Only reply, from another developer: "Does your app support creating that work account, or just use it to sign in?"
  https://developer.apple.com/forums/thread/697179
- Jan 2022, a separate thread: "If there is no option to create an account in the app, is there no need to provide the option to delete an account?"
  https://developer.apple.com/forums/thread/699114
- Only reply, from a second developer: "We have a LOB app and admins manage users, a user can't register and create an account themselves."
  https://developer.apple.com/forums/thread/699114
  (LOB: line-of-business.) No Apple reply; 642 views.
- Counting entries 1.3 to 1.7, the question appears in six forum threads (eight posters) between Dec 2021 and Sep 2025. Apple staff replied in three of them: one pointer to the guest-account FAQ and two referrals to a private consultation. No reply states whether the rule applies.

### 1.8 Apple: gym members app rejected; the fix deletes the login and keeps financial records

- **Source quality:** developer's own account (anecdote), GitHub issue and pull request. **Date:** 2026-12-12.
- "Apple rejected iOS 1.0.0 (58): the app supports account creation but offers no in-app way to start deleting the account."
  https://github.com/cordel-app/gymdesk/issues/4342
- The fix as merged: the API "soft-deletes and unlinks every live member row of that login."
  https://github.com/cordel-app/gymdesk/pull/4343
- What is kept: "Payments, invoices and fiscal records are kept (soft delete); staff can restore the member, but the login is gone."
  https://github.com/cordel-app/gymdesk/pull/4343
- "Deletion is not blocked by active plans or pending payments."
  https://github.com/cordel-app/gymdesk/pull/4343
- Staff are excluded: deletion is refused "for a login that is also staff or superadmin (contact the gym)."
  https://github.com/cordel-app/gymdesk/issues/4342
- **Outcome with App Review: not reported.** The pull request was merged the same day and asks for a screen recording to be added to the review notes. This is the closest fact pattern found to a membership app, but it shows what one developer shipped, not what Apple accepted.

### 1.9 Apple: must payment data be deleted? Asked, not answered

- **Source quality:** developer's own account (anecdote); no Apple reply. **Date:** Jul 2022.
- "What about the transactional data which is legally not needed for the user? Such as payments Will that also needs to be deleted since it is associated with the user?"
  https://developer.apple.com/forums/thread/709767
- The only other poster, a developer and not Apple staff, said records on the backend must be deleted and added: "you still need to comply to any local laws regarding data retention."
  https://developer.apple.com/forums/thread/709767
- The payments question has no reply.
- An earlier thread (Aug 2021, before enforcement) asked the same about orders: "What happens if someone inadvertently deletes an account but placed an order, or need to return an item.."
  https://developer.apple.com/forums/thread/688614
  It asked whether "disabling the account is acceptable to Apple." One reply from another developer asking Apple to answer; no Apple reply.

### 1.10 Apple: soft delete, anonymising, and a support-team process. Asked twice, not answered

- **Source quality:** developer's own account (anecdote); no Apple reply in either thread. **Dates:** Mar 2022 and Nov 2026.
- Mar 2022: "Can a soft delete be considered \"Account Deletion\"?" and "What if all the User's data is anonymized, leaving only a UserID for referential integrity?"
  https://developer.apple.com/forums/thread/702912
- Same post, on a human-processed request: "explaining that we will process the request through the Customer Support team, and get back to them with a confirmation (e.g. via email) within a given period of time?"
  https://developer.apple.com/forums/thread/702912
  The poster wrote that they had "been trying for a couple of weeks to get a clear answer". Replies: 0.
- Nov 2026, after a rejection: "App Review cited Guideline 5.1.1(v) because users could not initiate account deletion in the app."
  https://developer.apple.com/forums/thread/858085
  The developer then asks: "If a user has posted content, should that content be deleted, anonymized, or handled separately when their account is deleted?"
  https://developer.apple.com/forums/thread/858085
  Replies: 0.
- **First-hand report of Apple accepting or rejecting anonymisation in place of row deletion: NOT FOUND.**

### 1.11 Apple: storefront apps on a commerce platform, rejected for no delete-account feature

- **Source quality:** developer's own account (anecdote), two posters in one thread. **Date:** 2024-01-04 and 2024-07-25.
- First developer: "This is required to meet Apple App Store guidelines (5.1.1(v)) for app registration"
  https://community.shopify.com/t/ios-app-creation-to-meet-apple-app-store-guidelines-5-1-1-v/282019
- Second developer: "since the app is rejected by Apple because I do not have a delete account feature."
  https://community.shopify.com/t/ios-app-creation-to-meet-apple-app-store-guidelines-5-1-1-v/282019
- Advice in the thread was to delete the customer through the platform's Admin API and to "clearly inform users what data will be deleted".
  https://community.shopify.com/t/ios-app-creation-to-meet-apple-app-store-guidelines-5-1-1-v/282019
- The thread does not say whether the merchant's order records are deleted or kept, and reports no outcome. It is included because the customer records there belong to a merchant; the reviewer asked for a delete feature regardless.

### 1.12 Apple: deletion with a grace period during which the user can still sign in was treated as not deleted

- **Source quality:** developer's own account (anecdote), GitHub pull request. **Date:** 2026-09-22.
- The old route set a deletion status but left the account enabled for a 28-day grace period (paraphrase). The author says App Review "reads that as the account not being deleted."
  https://github.com/Junaili/chess/pull/7
- Apple text the author quotes: "Only offering to temporarily deactivate or disable an account is insufficient."
  https://github.com/Junaili/chess/pull/7
- Fix: route deletions through a path that disables sign-in at once (paraphrase). The author says the finding was repeated across two rejections. Approval after the fix is not confirmed on the page.

### 1.13 Apple: website link for a deletion request

- **Source quality:** developer's own account (anecdote). **Dates:** Oct 2024 and Nov 2026.
- An e-learning developer asked whether "a button that links to the account data deletion request page on our website" would be enough. No reply.
  https://developer.apple.com/forums/thread/765160
- Apple's message in that thread allows a website step only as a direct link to "the website page where they can complete the process."
  https://developer.apple.com/forums/thread/765160
- A second developer asked the same in Nov 2026 ("open a dedicated web page where the user can complete the deletion process"). No reply.
  https://developer.apple.com/forums/thread/858085

### 1.14 Apple: what developers say App Review told them in meetings (2021, before enforcement began)

- **Source quality:** developer's own account (anecdote), second-hand reports of what Apple said; no Apple staff post in the thread. **Dates:** Oct to Dec 2021, in a thread opened Jun 2021. This predates enforcement (2022-06-30) and Apple's current FAQ, so treat it as background.
- Developer A, Dec 2021: "Met with App Review today, the spirit of the rule is that if you have an account creation feature, you need to have a matching deletion feature."
  https://developer.apple.com/forums/thread/681790
- Developer A: "Account deletion does not necessarily need to be instant, but the timeline and what happens with the customer's data must be clear."
  https://developer.apple.com/forums/thread/681790
- Developer B, Dec 2021, listing what Apple told them: "the deletion request does not necessary need to be instant (but you should provide the average time to complete that - in our case 30 days)"
  https://developer.apple.com/forums/thread/681790
- Developer B described a flow of an in-app button, an information page, a confirmation step, a customer-care follow-up for pending payments or orders, and deletion within 30 days (paraphrase), and wrote: "Apple confirms this flow is acceptable"
  https://developer.apple.com/forums/thread/681790
- Developer B also relayed "WebView and Safari link are not allowed." That conflicts with the Oct 2024 rejection template in entry 1.2, which permits a direct link to a web page that completes deletion; the later Apple text should be preferred.
  https://developer.apple.com/forums/thread/681790
- Two developers in one thread agree that deletion may be deferred if the timeline is stated, which matches Apple's current help page. Neither report mentions employer, enterprise or B2B accounts, or records kept by law.

### 1.15 Apple: email deletion flow rejected; documentation of industry regulation did not change the result

- **Source quality:** developer's own account (anecdote); the Apple answer is relayed by the developer, no Apple staff post. **Date:** Sep to Oct 2022 (after enforcement began).
- The app's flow: "we use a customer service flow (email) to initiate account deletion."
  https://developer.apple.com/forums/thread/714841
- What the developer tried: "we have provided additional information and documentation citing various regulatory acts that govern the industry. We were told we cannot use email"
  https://developer.apple.com/forums/thread/714841
- The answer they report, two months later: the examples listed in 5.1.1(ix) "are the ONLY industries that Apple considers to be highly regulated. Apple does not consider commercial fishing to be a highly regulated industry."
  https://developer.apple.com/forums/thread/714841
  The examples the developer quotes from 5.1.1(ix) are "banking and financial services, healthcare, gambling, legal cannabis use, and air travel".
  https://developer.apple.com/forums/thread/714841
- This is the only report found of a developer using the "provide additional information or documentation" route from entry 1.2. It failed for an industry outside the listed examples. One report; it concerns the customer-service-flow exception, not business-owned records.

### 1.16 Apple, adjacent point: the sign-in limb of 5.1.1(v), and how far a written explanation gets

- **Source quality:** developer's own account (anecdote), two reports; one Apple staff reply on forum. **Date:** Dec 2025 reply in a thread opened Feb 2023. This concerns mandatory login, not deletion; it is noted because the same guideline paragraph is being applied to a business-software app.
- "We already have a SaaS running on web and Android and we require user login so they can access their data and Apple is rejecting the app."
  https://developer.apple.com/forums/thread/724336
- The developer expected to add a guest login to pass review (paraphrase). No Apple reply; no outcome.
- A second report, Jun 2026, from a consumer app rejected twice on the same sign-in limb after written explanations: "We have now received the same generic rejection message twice, with no indication that our previous responses were reviewed or considered."
  https://developer.apple.com/forums/thread/835254
  **Apple staff reply (App Review, Apple badge), Jun 2026:** "The App Review Board is investigating and will contact you in App Store Connect to provide further assistance."
  https://developer.apple.com/forums/thread/835254
- Two reports on the sign-in limb. They bear on how far a written explanation to App Review gets, not on deletion as such.

### 1.17 Apple: an in-app "Account Deletion Request" option, resubmitted after a rejection (outcome pending)

- **Source quality:** developer's own account (anecdote); 0 replies. **Date:** Oct 2026.
- "Our initial submission was rejected under Guideline 5.1.1(v) regarding account deletion."
  https://developer.apple.com/forums/thread/852083
- The developer says a configuration fault had hidden the option, and describes the flow they explained to App Review: "submitting a request initiates the account deletion process, including account deactivation and authorization token invalidation, followed by permanent removal of the user's account data."
  https://developer.apple.com/forums/thread/852083
- "No phone call, email, or customer service interaction is required."
  https://developer.apple.com/forums/thread/852083
- Ten days after replying, the build was still "Waiting for Review". Whether Apple accepted a request-style flow is not recorded.

### 1.18 Apple: statements on business or enterprise apps, or on data belonging to another party

- **NOT FOUND.** Searched: Apple Developer Forums (web search restricted to developer.apple.com) for 5.1.1(v) with "employer", "school", "company administrator", "B2B", "enterprise", "custom app", "unlisted app", "Apple Business Manager"; Apple developer news; "WWDC" or "Tech Talk" with account deletion and enterprise. No WWDC session, news post or staff reply stating a position on business or enterprise apps and account deletion was found.
- The staff replies that exist are entries 1.4 and 1.5 (referrals to a consultation) and 1.6 (a pointer to the guest-account FAQ).
- No Apple statement was found on data owned by a merchant, employer or other organisation. The nearest official text is the user-generated-content answer in entry 1.1.

### 1.19 Google: official scope, exemptions, web link and retention

- **Source quality:** Apple or Google official. **Date:** help page as served 2026-12-24 (footer "©2026 Google", no revision date).
- Scope: "Your app supports account creation within the app if a user can complete creating an app account directly in the app"
  https://support.google.com/googleplay/android-developer/answer/13327111?hl=en
  and the sentence continues: "or if the app directs the user to an app account creation flow outside of the app."
  https://support.google.com/googleplay/android-developer/answer/13327111?hl=en
- Out of scope: "accounts that are created and operated offline are not app accounts and do not fall within policy scope."
  https://support.google.com/googleplay/android-developer/answer/13327111?hl=en-GB
- Exempt: "Permanently private and enterprise device management apps are exempt from this policy requirement."
  https://support.google.com/googleplay/android-developer/answer/13327111?hl=en-GB
  Google's Custom App Publishing API page describes permanently private apps as ones that "can't be made public."
  https://developers.google.com/android/work/play/custom-app-api
- The page does not discuss accounts created for a user by an employer, school or other organisation, and has no FAQ on data that belongs to another party. Nearest text: "If your app relies on service providers to process user data, you should delete the data from your own servers and request the service provider to do the same."
  https://support.google.com/googleplay/android-developer/answer/13327111?hl=en
- Web link: "The weblink must be functional (for example, loads without error), relevant in scope"
  https://support.google.com/googleplay/android-developer/answer/13327111?hl=en
  The page also says the link must reference the app or developer name shown on the store listing, and lists as acceptable pathways an additional link that starts deletion, a customer service email, or a request form (paraphrase).
- The web resource must work "without sending the user back to the app and requiring them to re-download it to submit their request."
  https://support.google.com/googleplay/android-developer/answer/13327111?hl=en
- Retention: "It is possible that your app may need to retain certain data for legitimate reasons such as security, fraud prevention or regulatory compliance."
  https://support.google.com/googleplay/android-developer/answer/13327111?hl=en
  "In that case, you must clearly inform users about your data retention practices, for example, within your privacy policy."
  https://support.google.com/googleplay/android-developer/answer/13327111?hl=en
- Android Developers Blog, 2023-04-05: "For apps that enable app account creation, developers will soon need to provide an option to initiate account and data deletion from within the app and online."
  https://android-developers.googleblog.com/2023/04/giving-people-more-control-over-their-data.html
- Android Developers Blog, 2024-03-06, on non-automated handling: "consider a step-by-step deletion request form or a dedicated page to connect users with customer support."
  https://android-developers.googleblog.com/2024/03/designing-your-account-deletion-experience-google-play.html

### 1.20 Google: Data safety form, deletion request mechanism (anonymisation and retention)

- **Source quality:** Apple or Google official. **Date:** help page as served 2026-12-24.
- The deletion-request badge may be selected where the developer will "automatically initiate deletion or anonymization of collected data within 90 days of collection."
  https://support.google.com/googleplay/android-developer/answer/10787469?hl=en
- "You may select the deletion request mechanism badge even if you need to retain certain data"
  https://support.google.com/googleplay/android-developer/answer/10787469?hl=en
- On the mechanism: "There is no prescribed mechanism, however as best practice the request mechanism should be easily discoverable"; examples given are "in-app features, contact forms, or a dedicated email alias."
  https://support.google.com/googleplay/android-developer/answer/10787469?hl=en
- This page does not list the account-creation question or its answer options.

### 1.21 Google: the "My app does not allow users to create an account" answer, and a rejection for using it

- **Source quality:** developer's own account (anecdote), vendor documentation. **Date:** page updated 2025-03-20. A publishing-app vendor whose apps let readers sign in with accounts made elsewhere.
- Rejection notice as the vendor reproduces it: "You have declared that your app does not allow users to create an account in your app's Data safety form"
  https://docs.pugpig.com/en_US/app-stores/common-app-store-rejections
  and: "You have provided log-in credentials in Play Console, indicating presence of app account."
  https://docs.pugpig.com/en_US/app-stores/common-app-store-rejections
- The vendor's position: "we allow users to log in with accounts that are created outside of the app."
  https://docs.pugpig.com/en_US/app-stores/common-app-store-rejections
- The reply the vendor tells its customers to send: "Despite being able to log in with an account, it is not possible to create an account via the app."
  https://docs.pugpig.com/en_US/app-stores/common-app-store-rejections
- The page lists this as the resolution step but does not state how Google responded. One vendor's report.
- **Corroboration that the form option exists (not that Google accepts it):** a pull request dated 2026-11-04 changes a Data safety answer from "Username and password" to "My app does not allow users to create an account", with the reason "Neither app lets users sign up; accounts are created on the web."
  https://github.com/putdotio/putio-android/pull/544
  A second pull request, 2026-12-06, mentions the same option when changing away from it.
  https://github.com/anujabbi/kept/pull/291
  Neither reports a response from Google. Three independent mentions of the option label; one report of Google challenging the answer.

### 1.22 Google: deletion links rejected, and what replaced them

- **Source quality:** developer's own account (anecdote). Two independent reports.
- **Report A, 2024-12-14 (rejection) and 2025-05-03 (fix).** Google's notice as quoted: "URL provided [Privacy Policy Hub] does not link to a valid page"
  https://discussions.unity.com/t/data-deletion-request-link-on-google-play/1569781
  and: "missing reference to the app or to the entity (for example, developer, company) named in the app's Google Play listing."
  https://discussions.unity.com/t/data-deletion-request-link-on-google-play/1569781
  The fix: "Ultimately I just made a custom webpage that mentions my app by name and asks the user to email"
  https://discussions.unity.com/t/data-deletion-request-link-on-google-play/1569781
  The developer presents this as what worked; there is no explicit "Google approved it" line. It is consistent with the official wording in entry 1.19 that a customer service email is an acceptable pathway.
- **Report B, opened 2026-11-12, closed 2026-12-09.** The app was rejected; Google's message as quoted: "HTTP server is returning 0: Internal Server Error."
  https://github.com/johnpooch/diplicity-react/issues/1890
  The developer's diagnosis: "`/delete-account` only exists in the authenticated route tree."
  https://github.com/johnpooch/diplicity-react/issues/1890
  A logged-out reviewer was sent to the login page (paraphrase). The fix considered was "a logged-out public deletion page". Approval is not reported.
- Both reports agree with the official text: the link has to load for someone who is not signed in and has to name the app or developer.

### 1.23 Published deletion pages of apps whose accounts an organisation manages (not store statements)

- **Source quality:** developer's own account (vendor pages; not reports of a review decision). They show what such apps publish, not what a reviewer said.
- **Organisation-membership platform, undated page.** It says it exists "to meet Google Play's user data deletion requirements."
  https://orgo.space/account-deletion/
  After in-app deletion, "the organization may still lawfully hold membership records, payment history or attendance data about you."
  https://orgo.space/account-deletion/
  Where an organisation has switched self-service deletion off, the user is told to "contact the administrator of your organization".
  https://orgo.space/account-deletion/
  The page describes the organisation as the data controller for those records and states payment and invoicing records are kept 10 years (paraphrase).
- **Employer-provisioned app, page updated 2026-05-14.** "User accounts are created and managed by your organization's license administrator."
  https://www.nutrasoft.ca/account-deletion
  Deletion is by asking that administrator, or by emailing support, which aims to "process the deletion within 30 days."
  https://www.nutrasoft.ca/account-deletion
  Business records stay with the organisation, described as "required to preserve the integrity of business and regulatory records."
  https://www.nutrasoft.ca/account-deletion
- **Fitness platform, 2026-07-17.** "If your gym has a MMS (Member Management System) connected to us via API, please ask the gym to also delete your account there."
  https://help.egym.com/en/articles/9817068-how-can-i-cancel-delete-my-account
  "Otherwise, your account might be recreated after syncing the MMS with our system."
  https://help.egym.com/en/articles/9817068-how-can-i-cancel-delete-my-account
  "If you want to cancel your gym membership, please reach out to your gym."
  https://help.egym.com/en/articles/9817068-how-can-i-cancel-delete-my-account
- Whether these apps are currently listed on either store, and what reviewers said about these pages, was not checked.

### 1.24 How the Part 1 evidence adds up

| Question | Reports found | Agreement |
|---|---|---|
| Deactivate-only, or deletion that still allows sign-in | Apple template (1.2); one developer, two rejections (1.12) | Rejected; matches the written rule |
| "Request deletion" processed by a human | Apple: one 2021 developer says App Review accepted an in-app button with customer-care follow-up and a stated 30-day timeline (1.14); asked again Mar 2022, no reply (1.10); one Oct 2026 resubmission with an in-app "Account Deletion Request" option, outcome pending (1.17). Google: official text allows a form or support email (1.19, 1.20) | Apple: one pre-enforcement anecdote; one 2026 case with no outcome yet |
| Email or website link | Apple: email flow rejected and industry documentation not accepted (1.15, 2022); template allows a direct link to a page that completes deletion (1.2); two developers asked about a web page, no reply (1.13). Google: generic and login-gated links rejected (1.22) | Apple: email rejected (template plus one report); web-page outcome not reported. Google consistent across two reports |
| Deletion that keeps payment and invoice records | One developer shipped it after a rejection (1.8); two unanswered questions, 2021 and 2022 (1.9); a 2021 flow with customer-care follow-up for pending payments reported as accepted (1.14) | Apple outcome not reported for 2023 onward |
| Deletion that anonymises instead of removing rows | Apple: asked 2022 and 2026, no reply (1.10). Google accepts "anonymization" for its deletion badge (1.20) | NOT FOUND for Apple |
| Organisation-issued accounts, no sign-up: is a delete button demanded? | Apple: one "does not apply" (1.3); one rejected (1.4); two staff referrals to a consultation (1.4, 1.5); one staff pointer to the guest-account FAQ (1.6); two unanswered threads (1.7). Google: one challenge to the "no account creation" answer (1.21) | Conflicting; one report each way; no public Apple position |
| Apple or Google statement on another party's records | None | NOT FOUND |

## Part 2: legal grounds

Primary sources, operative words quoted. Reported as written; no view is taken on how they apply to any app.

### 2.1 GDPR Article 17(3): exceptions to erasure

- Article 17(1) gives the right "to obtain from the controller the erasure of personal data concerning him or her".
  https://gdpr-info.eu/art-17-gdpr/
- Article 17(3) opens: "Paragraphs 1 and 2 shall not apply to the extent that processing is necessary:"
  https://gdpr-info.eu/art-17-gdpr/
- (b), legal obligation: "for compliance with a legal obligation which requires processing by Union or Member State law to which the controller is subject"
  https://gdpr-info.eu/art-17-gdpr/
- (e), legal claims: "for the establishment, exercise or defence of legal claims."
  https://gdpr-info.eu/art-17-gdpr/
- The other limbs are (a) freedom of expression and information, (c) public health, (d) archiving, research and statistics.
- Source note: gdpr-info.eu reproduces the Official Journal text. EUR-Lex returned an empty page to the fetch tool today.

### 2.2 EDPB guide for small business: refusing erasure, and who answers

- "Your organisation can only refuse to erase personal data in a limited number of cases, such as:" followed by "the establishment, exercise or defence of a legal claims;" and compliance with a legal obligation.
  https://www.edpb.europa.eu/sme-data-protection-guide/respect-individuals-rights_en
- "The data controller is under an obligation to respond to requests of data subjects who exercise their rights and must facilitate the exercise of these rights."
  https://www.edpb.europa.eu/sme-data-protection-guide/respect-individuals-rights_en
- "When data subjects exercise one of their rights, the controller must respond within one month."
  https://www.edpb.europa.eu/sme-data-protection-guide/respect-individuals-rights_en
- "The data processor must assist the data controller in this task."
  https://www.edpb.europa.eu/sme-data-protection-guide/respect-individuals-rights_en

### 2.3 GDPR Article 28(3) and the EDPB on controller and processor roles

- Art. 28(3)(e): the processor "assists the controller by appropriate technical and organisational measures, insofar as this is possible, for the fulfilment of the controller's obligation to respond to requests for exercising the data subject's rights"
  https://gdpr-info.eu/art-28-gdpr/
- Art. 28(3)(g): the processor "at the choice of the controller, deletes or returns all the personal data to the controller after the end of the provision of services relating to processing"
  https://gdpr-info.eu/art-28-gdpr/
  and "deletes existing copies unless Union or Member State law requires storage of the personal data;"
  https://gdpr-info.eu/art-28-gdpr/
- Art. 28(10): "if a processor infringes this Regulation by determining the purposes and means of processing, the processor shall be considered to be a controller in respect of that processing."
  https://gdpr-info.eu/art-28-gdpr/
- EDPB guide for small business: "A data controller determines the purposes and means of processing personal data."
  https://www.edpb.europa.eu/sme-data-protection-guide/data-controller-data-processor_en
- "A processor acts under the instructions of the controller only"
  https://www.edpb.europa.eu/sme-data-protection-guide/data-controller-data-processor_en
- EDPB Guidelines 07/2020 on the concepts of controller and processor (final version dated 2021-07-07) is the fuller text. Its landing page was read; the PDF could not be read by the fetch tool. See "Could not verify".
  https://www.edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-072020-concepts-controller-and-processor-gdpr_en

### 2.4 UK ICO: who answers a request when a processor holds the data

- The ICO pages below carry the notice: "Due to changes made by the Data (Use and Access) Act, this guidance is under review and may be subject to change." They were read on the ICO's Welsh-language host (cy.ico.org.uk), which served the English text; ico.org.uk returned HTTP 403 to the fetch tool.
- Right of access guidance, updated 2025-12-08: "Controllers are responsible for complying with SARs."
  https://cy.ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/right-of-access/what-is-the-right-of-access
- "If you use a processor, you must have a contractual agreement in place to make sure that you can deal with SARs properly, whether they are sent to you or the processor."
  https://cy.ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/right-of-access/what-is-the-right-of-access
- "The processor must help you meet your SAR obligations." … "You are responsible for deciding how to deal with SARs."
  https://cy.ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/right-of-access/what-is-the-right-of-access
  This passage is about access requests (SARs). No ICO page read today says the same thing in terms about erasure requests; the contract guidance below treats access, rectification and erasure together.
- Contract guidance: the contract must provide for the processor "to help the controller respond to requests from individuals to exercise their rights."
  https://cy.ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/accountability-and-governance/contracts-and-liabilities-between-controllers-and-processors-multi/what-needs-to-be-included-in-the-contract/
  The page names those requests: "subject access requests, requests for the rectification or erasure of personal data, and objections to processing."
  https://cy.ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/accountability-and-governance/contracts-and-liabilities-between-controllers-and-processors-multi/what-needs-to-be-included-in-the-contract/
- End of contract: the processor must "delete existing copies of the personal data unless UK law requires it to be stored."
  https://cy.ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/accountability-and-governance/contracts-and-liabilities-between-controllers-and-processors-multi/what-needs-to-be-included-in-the-contract/
- "it is ultimately for the controller to decide what should happen to the personal data being processed, once processing is complete."
  https://cy.ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/accountability-and-governance/contracts-and-liabilities-between-controllers-and-processors-multi/what-needs-to-be-included-in-the-contract/
- Processor guidance: "you can only process the personal data on instructions from a controller (unless otherwise required by law)."
  https://cy.ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/controllers-and-processors/controllers-and-processors/what-does-it-mean-if-you-are-a-processor/
- "If you act outside your instructions or process for your own purposes, you will step outside your role as a processor and become a controller for that processing."
  https://cy.ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/controllers-and-processors/controllers-and-processors/what-does-it-mean-if-you-are-a-processor/
- Right to erasure guidance, when the right does not apply: "to comply with a legal obligation;" and "for the establishment, exercise or defence of legal claims."
  https://cy.ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/individual-rights/right-to-erasure/
- On telling others: "If you have disclosed the personal data to others, you must contact each recipient and inform them of the erasure, unless this proves impossible or involves disproportionate effort."
  https://cy.ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/individual-rights/right-to-erasure/
- On backups: "The key issue is to put the backup data 'beyond use', even if it cannot be immediately overwritten."
  https://cy.ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/individual-rights/right-to-erasure/

### 2.5 California Civil Code 1798.105: exceptions to a deletion request

- Text source: the official leginfo.legislature.ca.gov page returned HTTP 403 today. The wording below was read on california.public.law, which reproduces the leginfo text (its source note says the section was last updated 2020-12-16). Check against leginfo before relying on exact wording.
- (d), lead-in: a business, service provider or contractor "shall not be required to comply with a consumer's request to delete the consumer's personal information if it is reasonably necessary … to maintain the consumer's personal information in order to:"
  https://california.public.law/codes/ca_civ_code_section_1798.105
- (d)(1), completing the transaction: "Complete the transaction for which the personal information was collected, fulfill the terms of a written warranty or product recall conducted in accordance with federal law, provide a good or service requested by the consumer"
  https://california.public.law/codes/ca_civ_code_section_1798.105
  and the paragraph ends: "or otherwise perform a contract between the business and the consumer."
  https://california.public.law/codes/ca_civ_code_section_1798.105
- (d)(7), internal uses: "To enable solely internal uses that are reasonably aligned with the expectations of the consumer based on the consumer's relationship with the business and compatible with the context in which the consumer provided the information."
  https://california.public.law/codes/ca_civ_code_section_1798.105
- (d)(8), legal obligation: "Comply with a legal obligation."
  https://california.public.law/codes/ca_civ_code_section_1798.105
- Other paragraphs of (d), as summarised on the page: security and integrity (2), debugging (3), free speech (4), the California Electronic Communications Privacy Act (5), research with informed consent (6).
- (c)(3), requests sent to a service provider: "A service provider or contractor shall not be required to comply with a deletion request submitted by the consumer directly to the service provider or contractor"
  https://california.public.law/codes/ca_civ_code_section_1798.105
  The sentence continues "to the extent that the service provider or contractor has collected, used, processed, or retained the consumer's personal information in its role as a service provider or contractor to the business."
  https://california.public.law/codes/ca_civ_code_section_1798.105

### 2.6 California Attorney General, CCPA FAQ (official)

- "However, there are many exceptions (see FAQ D.5) that allow businesses to keep your personal information."
  https://oag.ca.gov/privacy/ccpa
- Listed common reasons include: "To complete your transaction, provide a reasonably anticipated product or service"; "To comply with legal obligations, exercise legal claims or rights, or defend legal claims"; "For certain internal uses that are compatible with reasonable consumer expectations".
  https://oag.ca.gov/privacy/ccpa
- On service providers (FAQ D.6): "If you submit a request to delete to a service provider of a business instead of the business itself, the service provider may deny the request."
  https://oag.ca.gov/privacy/ccpa
- "You must submit your request to the business itself."
  https://oag.ca.gov/privacy/ccpa

### 2.7 CCPA regulations, 11 CCR 7050(c) and 7022: what a service provider does with a deletion request

- Text source: Cornell Legal Information Institute's reproduction of the California Code of Regulations (history note: operative 2023-03-29). The CPPA's own PDF could not be read by the fetch tool.
- § 7050(c): "If a service provider or contractor receives a request made pursuant to the CCPA directly from the consumer, the service provider or contractor shall either act on behalf of the business"
  https://www.law.cornell.edu/regulations/california/11-CCR-7050
  and the sentence continues: "in accordance with the business's instructions for responding to the request or inform the consumer that the request cannot be acted upon because the request has been sent to a service provider or contractor."
  https://www.law.cornell.edu/regulations/california/11-CCR-7050
- § 7022(c): on notification by the business, a service provider or contractor shall "cooperate with the business in responding to a request to delete".
  https://www.law.cornell.edu/regulations/california/11-CCR-7022
- § 7022(c)(1), method: "Permanently and completely erasing the personal information from its existing systems except archived or backup systems," or deidentifying or aggregating it (the alternatives are paraphrased from the page).
  https://www.law.cornell.edu/regulations/california/11-CCR-7022
- § 7022(c)(2): "To the extent that an exception applies to the deletion of personal information," the provider deletes what is not covered and does not use retained data for other purposes (second half paraphrased).
  https://www.law.cornell.edu/regulations/california/11-CCR-7022
- § 7022(e): "A business, service provider, contractor, or third party may retain a record of the request" to ensure the information stays deleted (purpose paraphrased).
  https://www.law.cornell.edu/regulations/california/11-CCR-7022
- § 7022(f)(1), as summarised on the page: a business that denies a request in whole or in part must explain the basis for the denial.

### 2.8 IRS: how long a business should keep records

- "How long should I keep records?", page last reviewed or updated 2026-06-30: "Keep records for 3 years if situations (4), (5), and (6) below do not apply to you."
  https://www.irs.gov/businesses/small-businesses-self-employed/how-long-should-i-keep-records
- "Keep records for 7 years if you file a claim for a loss from worthless securities or bad debt deduction."
  https://www.irs.gov/businesses/small-businesses-self-employed/how-long-should-i-keep-records
- Six years applies "if you do not report income that you should report" and it is more than 25% of the gross income shown on the return (second half paraphrased).
  https://www.irs.gov/businesses/small-businesses-self-employed/how-long-should-i-keep-records
- "Keep records indefinitely if you do not file a return." "Keep records indefinitely if you file a fraudulent return."
  https://www.irs.gov/businesses/small-businesses-self-employed/how-long-should-i-keep-records
- "Keep employment tax records for at least 4 years after the date that the tax becomes due or is paid, whichever is later."
  https://www.irs.gov/businesses/small-businesses-self-employed/how-long-should-i-keep-records
- Non-tax reasons: "For example, your insurance company or creditors may require you to keep them longer than the IRS does."
  https://www.irs.gov/businesses/small-businesses-self-employed/how-long-should-i-keep-records
- Publication 583 (rev. 12/2024): "keep your records as long as they may be needed for the administration of any provision of the Internal Revenue Code"
  https://www.irs.gov/publications/p583

### 2.9 IRS: Forms W-9 and 1099 information

- Form W-9, irs.gov page last reviewed 2026-09-11: "The W-9 should be kept in your files for four years for future reference in case of any questions from the worker or the IRS."
  https://www.irs.gov/businesses/small-businesses-self-employed/forms-and-associated-taxes-for-independent-contractors
- The Instructions for the Requester of Form W-9 (rev. 03/2024) state no retention period. Looked for "retain", "keep" and "years" on the page: NOT FOUND.
  https://www.irs.gov/instructions/iw9
- Treasury regulation 26 CFR 31.3406(h)-3(g)(1) (read on Cornell LII; ecfr.gov redirected to a block page): a payor or broker who receives a Form W-9 "must retain the form in its records for 3 years from the date the account is opened or the instrument is purchased."
  https://www.law.cornell.edu/cfr/text/26/31.3406(h)-3
  The two figures differ: the irs.gov guidance page says four years; the regulation, for the accounts it covers, says 3 years.
- Information returns (1099 series), General Instructions for Certain Information Returns (2025), "Keeping copies": "Generally, keep copies of information returns you filed with the IRS, or have the ability to reconstruct the data, for at least 3 years (4 years for Form 1099-C) from the due date of the returns."
  https://www.irs.gov/instructions/i1099gi
- "Keep copies of information returns for 4 years if backup withholding was imposed."
  https://www.irs.gov/instructions/i1099gi

## Could not verify

- **Many Apple Developer Forums threads.** developer.apple.com/forums returned HTTP 429 (rate limit) on most requests today. Threads found by search but not read: 713596, 760885, 751650, 824259, 791387, 699159, 682325, 709985, 706792, 702293, 692065, 696627, 775209, 748820, 704811. Search-engine summaries (not page reads, so not findings) suggested: 713596 is a developer who says the app has no native accounts and was rejected because an in-app web view reached a site page that offers sign-up; 682325 asks about finance-sector retention and has no answers. Thread 713596 is the most relevant unread item and is worth opening in a browser.
- **Apple Support Communities thread 254032717** (a bank app using a message-to-support button) redirected to support.apple.com and could not be read.
- **Stack Overflow and Reddit.** Both are blocked to the search tool used ("not accessible to our user agent"). No report from r/iOSProgramming, r/reactnative, r/androiddev or r/SaaS was read.
- **Google Play Developer Community threads.** Thread bodies are not served to the fetch tool (only the title loads). Not read: "About the Data Safety Form and Account Deletion" (community guide 246344978), "Data safety: How do I answer account creation?" (thread 250654374), "Invalid account/data deletion link on your Data safety form" (threads 288981974 and 456967231). A search-engine excerpt attributed to the community guide said a developer who does not create accounts can select "My app does not allow users to create an account"; this was not read on the page.
- **The exact Data safety form question and its follow-ups.** A search excerpt mentioned a follow-up question, "Can users log in to your app with accounts created outside of the app?". The source page returned 404 and an exact-phrase search found nothing. The existence and wording of that follow-up are unverified. Google's Data safety help page does not list the account-creation options.
- **Whether Apple approved** the gym app in 1.8, the chess app in 1.12, the storefront apps in 1.11, or the "Account Deletion Request" flow in 1.17; and **whether Google accepted** the vendor's reply in 1.21 or the fixes in 1.22. None of the pages say.
- **What Apple says in a one-on-one consultation.** The only accounts are second-hand: the verbal report in 1.3 (2023) and the meeting reports in 1.14 (2021).
- **An Apple statement, WWDC session or news post on business or enterprise apps and account deletion.** NOT FOUND (see 1.18).
- **Any Apple or Google statement on records belonging to another party.** NOT FOUND.
- **A first-hand Apple report on anonymising instead of deleting rows, or (from 2023 onward) on the outcome of a human-processed deletion request.** NOT FOUND in pages that could be read.
- **EDPB Guidelines 07/2020 full text** and **the CPPA's official regulations and statute PDFs**: the fetch tool returned undecoded PDF bytes. The Article 28 wording and the EDPB small-business guide were used instead; the CCPA regulation text comes from Cornell LII.
- **leginfo.legislature.ca.gov** (HTTP 403), **ico.org.uk** (HTTP 403; cy.ico.org.uk used), **ecfr.gov** (redirect to a block page; Cornell LII used), **eur-lex.europa.eu** (empty page), **help.docebo.com** and **support.gogetcorp.com** (HTTP 403).
- Quotes were extracted from each page by the fetch tool's reader, which returns long passages in segments. Segments were rejoined here; punctuation such as curly versus straight quotation marks may differ from the page.

## Sources

Read today (content retrieved):

- https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion
- https://developer.apple.com/forums/thread/765160
- https://developer.apple.com/forums/thread/738232
- https://developer.apple.com/forums/thread/697179
- https://developer.apple.com/forums/thread/707258
- https://developer.apple.com/forums/thread/801768
- https://developer.apple.com/forums/thread/783535
- https://developer.apple.com/forums/thread/858085
- https://developer.apple.com/forums/thread/709767
- https://developer.apple.com/forums/thread/702912
- https://developer.apple.com/forums/thread/699114
- https://developer.apple.com/forums/thread/681790
- https://developer.apple.com/forums/thread/714841
- https://developer.apple.com/forums/thread/724336
- https://developer.apple.com/forums/thread/852083
- https://developer.apple.com/forums/thread/688614
- https://developer.apple.com/forums/thread/835254
- https://github.com/cordel-app/gymdesk/issues/4342
- https://github.com/cordel-app/gymdesk/pull/4343
- https://github.com/Junaili/chess/pull/7
- https://github.com/putdotio/putio-android/pull/544
- https://github.com/anujabbi/kept/pull/291
- https://github.com/johnpooch/diplicity-react/issues/1890
- https://community.shopify.com/t/ios-app-creation-to-meet-apple-app-store-guidelines-5-1-1-v/282019
- https://discussions.unity.com/t/data-deletion-request-link-on-google-play/1569781
- https://docs.pugpig.com/en_US/app-stores/common-app-store-rejections
- https://help.egym.com/en/articles/9817068-how-can-i-cancel-delete-my-account
- https://orgo.space/account-deletion/
- https://www.nutrasoft.ca/account-deletion
- https://support.google.com/googleplay/android-developer/answer/13327111?hl=en
- https://support.google.com/googleplay/android-developer/answer/13327111?hl=en-GB
- https://support.google.com/googleplay/android-developer/answer/10787469?hl=en
- https://android-developers.googleblog.com/2023/04/giving-people-more-control-over-their-data.html
- https://android-developers.googleblog.com/2024/03/designing-your-account-deletion-experience-google-play.html
- https://developers.google.com/android/work/play/custom-app-api
- https://gdpr-info.eu/art-17-gdpr/
- https://gdpr-info.eu/art-28-gdpr/
- https://www.edpb.europa.eu/sme-data-protection-guide/respect-individuals-rights_en
- https://www.edpb.europa.eu/sme-data-protection-guide/data-controller-data-processor_en
- https://www.edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-072020-concepts-controller-and-processor-gdpr_en
- https://cy.ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/right-of-access/what-is-the-right-of-access
- https://cy.ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/individual-rights/right-to-erasure/
- https://cy.ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/accountability-and-governance/contracts-and-liabilities-between-controllers-and-processors-multi/what-needs-to-be-included-in-the-contract/
- https://cy.ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/accountability-and-governance/contracts-and-liabilities-between-controllers-and-processors-multi/responsibilities-and-liabilities-for-controllers-using-a-processor/
- https://cy.ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/controllers-and-processors/controllers-and-processors/what-does-it-mean-if-you-are-a-processor/
- https://california.public.law/codes/ca_civ_code_section_1798.105
- https://oag.ca.gov/privacy/ccpa
- https://www.law.cornell.edu/regulations/california/11-CCR-7022
- https://www.law.cornell.edu/regulations/california/11-CCR-7050
- https://www.irs.gov/businesses/small-businesses-self-employed/how-long-should-i-keep-records
- https://www.irs.gov/publications/p583
- https://www.irs.gov/instructions/iw9
- https://www.irs.gov/instructions/i1099gi
- https://www.irs.gov/businesses/small-businesses-self-employed/forms-and-associated-taxes-for-independent-contractors
- https://www.law.cornell.edu/cfr/text/26/31.3406(h)-3

Read today but not used as evidence (general advice, commentary from before the rules took effect, or off-topic):

- https://www.revenuecat.com/blog/engineering/app-store-account-deletion (2022-05-26; vendor guide, no review reports)
- https://news.ycombinator.com/item?id=27444656 (2021-06-09; commentary)
- https://news.ycombinator.com/item?id=28776960 (2021-10-06; commentary, first 100,000 characters only)
- https://learn.microsoft.com/en-us/answers/questions/2140637/i-have-a-question-about-google-play-s-app-account (2025-01-05; question about a web deletion link, unanswered)
- https://www.webtonative.com/blog/fixing-invalid-data-safety-form-android-app-rejection (2026-07-03; general advice)
- https://www.johnnybytes.com/en/blog/google-play-app-store-notices-what-to-do/ (2026-12-02; general advice)
- https://onstart.app/blog/google-play-data-safety-form-guide (updated 2026-09-30; general advice)
- https://futigo.io/insights/google-play-data-safety-section-2026 (2026-12-06; general advice)

Requested but not readable (error noted in "Could not verify"):

- https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=CIV&sectionNum=1798.105 (403)
- https://cppa.ca.gov/regulations/pdf/ccpa_statute_eff_20260101.pdf (PDF not decoded)
- https://www.edpb.europa.eu/system/files/documents/2023-10/EDPB_guidelines_202007_controllerprocessor_final_en.pdf (PDF not decoded)
- https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng (empty page)
- https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/individual-rights/right-to-erasure/ (403)
- https://www.ecfr.gov/current/title-26/chapter-I/subchapter-C/part-31/subpart-E/section-31.3406(h)-3 (redirect to block page)
- https://support.google.com/googleplay/android-developer/community-guide/246344978/about-the-data-safety-form-and-account-deletion (body not served)
- https://support.google.com/googleplay/android-developer/thread/250654374/data-safety-how-do-i-answer-account-creation (body not served)
- https://support.google.com/googleplay/android-developer/thread/288981974/violation-account-deletion-requirement-invalid-account-data-deletion-link-on-your-data-safety-form (body not served)
- https://help.docebo.com/hc/en-us/articles/16040993419154-Compiling-the-Google-data-safety-form (403)
- https://support.gogetcorp.com/hc/en-us/articles/11560816658460-Request-to-delete-your-mobile-app-account-and-data (403)
- https://discussions.apple.com/thread/254032717 (redirect)
- https://github.com/globalonlinedeveloper/Nikatru_Platform_Public/pull/1215 (404)
- https://github.com/anecoicastudio/athanor/issues/908 (404)
- https://github.com/Village-Platform/village-platform/pull/167 (404)
- https://orangeoma.zendesk.com/hc/en-us/articles/8506417648924-Google-Play-User-Data-policy-Account-Deletion-requirement (403)
- https://origin-devforums.apple.com/forums/thread/697179 (502; mirror of the Apple forum)
- developer.apple.com/forums threads listed in "Could not verify" (429)
