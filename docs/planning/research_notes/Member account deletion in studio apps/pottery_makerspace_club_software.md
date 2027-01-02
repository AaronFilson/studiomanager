# Pottery, makerspace, club and membership software

Research date: 2026-12-24. Everything below was read on that date unless marked otherwise.

How to read the quotes: pages were read through a fetch tool that returns extracts, capped at about 120 characters per quote. Long sentences therefore appear as consecutive fragments, joined here with " / ". Quotes are as the tool returned them; check the live page before reusing any wording in legal copy. Items marked **(search snippet only)** come from a search-result summary of a page that could not be opened directly.

## Summary

1. The dominant pattern is two records with two owners: the member's **login/account** (the member can delete it) and the **organisation's record of that member** (the organisation keeps it and decides). Deleting the account removes the login and contact details, not the organisation's history.
2. Almost every vendor says the organisation is the controller and the vendor the processor, and sends a member's deletion request back to the organisation (MudBuddy, WheelOwl, Fabman, Nexudus, Cobot, OfficeRnD, iClassPro, Amilia, Wild Apricot, Planning Center).
3. Financial records survive deletion everywhere it is addressed: invoices (Cobot), "immutable" billing records (WheelOwl), transaction records for tax (Amilia; MudBuddy, up to 7 years), anonymise-instead-of-delete where financial data exists (SportsEngine Motion), archive-only once there is billing history (Brightwheel).
4. Money owed and running subscriptions are handled before or outside deletion: TeamSnap ONE requires paying "any outstanding balance owed to a sports organization" first; Glofox requires subscriptions cancelled first; Sawyer sends the member to the provider; LeagueApps bills outstanding balances on cancellation; MudBuddy says removing a card "does not affect amounts ... already owed to the Studio".
5. Administrator help pages steer organisations to archive / inactivate / "Former" rather than delete (Nexudus, OfficeRnD, Planning Center, Jackrabbit, Brightwheel, Kiln Fire).
6. Stated periods are rare and varied: TeamSnap 7-day cancel window; Glue Up 90 days after closure; OfficeRnD 60 days (backups 150); Fabman backups 2 months; Nexudus 30 days after termination; MudBuddy up to 7 years for transactions; Planning Center 18 months after a church cancels.
7. Clearest example 1, **Planning Center (Church Center)**: "Your church records will remain with the church as these belong to the church."
8. Clearest example 2, **MudBuddy** (pottery, in both stores): "historical firing records at a Studio are retained by that Studio for its business records, / even after a Potter leaves the Studio".
9. Clearest example 3, **WheelOwl** (pottery): name, email and phone are deleted or overwritten, while "Billing records of firings that were already charged ... remain stored as immutable records / (billing and statutory retention)."
10. Kiln Fire, the closest named match, is web-only, publishes "You cannot delete user accounts", and its privacy policy text could not be opened. All four Google Play Data safety pages read say "You can request that data be deleted".

---

# Group A: pottery and maker spaces

## Kiln Fire (kilnfire.com)

1. **What it is.** Pottery studio management web app (piece tracking, firing fees, memberships, classes, reservations, Stripe payments). Not in the app stores: the home page says so (paraphrase), and the FAQ says "Yes, kind of! Kiln Fire, by design, is a web-based app." https://kilnfire.com/docs/kiln-fire-faqs . The account is held by the **platform** and shared across studios: "You cannot delete user accounts as they can be used across any Kiln Fire studios." https://kilnfire.com/docs/kiln-fire-faqs . Footer: "©2026 Kiln Fire, Inc. All rights reserved." https://kilnfire.com/
2. **How a member deletes.** No member-side deletion is published. A member cannot even leave a studio: "you cannot technically remove yourself from the previous studio at this time" https://kilnfire.com/docs/switching-studios . An existing account is reused when a second studio invites the same email: "you get a notification that “This email is already in use,”" (same page).
3. **What is deleted.** Nothing; the studio can only mark the user Inactive, which "removes them from your view and prevents them from being able to log into your studio from that point on." https://kilnfire.com/docs/kiln-fire-faqs . Path (paraphrase): Users > All Users > select person > Edit > App Status = Inactive.
4. **What is kept.** Not stated. By implication everything, since nothing is deleted.
5. **Membership and money.** Separate from the account: "Cancelling membership immediately stops membership fees and perks." https://kilnfire.com/docs/kiln-fire-faqs . On a prorated cancellation "it will add Account Funds to their account for that time/money." https://kilnfire.com/docs/pausingorcancellingmembership
6. **Who decides.** The studio manager for Inactive status. Controller/processor wording: COULD NOT OPEN (see below).
7. **Timing.** Not stated.
8. **Reasons.** The only stated reason is the shared account: "they can be used across any Kiln Fire studios".
- **COULD NOT OPEN:** the privacy policy, terms of use and cookie policy pages return only navigation and footer, with no policy text: https://kilnfire.com/privacy-policy , https://www.kilnfire.com/privacy-policy , https://kilnfire.com/terms-of-use , https://kilnfire.com/cookie-policy . https://kilnfire.com/privacy returned 404.

## MudBuddy (mudbuddypottery.com) — pottery, in both app stores

Privacy policy and terms both "Last updated: 19 October 2026". Australian company (MudBuddy Pottery Pty Ltd; the terms refer to the ACL).

1. **What it is.** A potter app that tracks pieces, plus a studio app for the firing queue, members, credit and payments. "Free on iOS and Android" (paraphrase of home page) https://www.mudbuddypottery.com/ ; App Store listing https://apps.apple.com/app/mudbuddy/id6754602350 ; Play package com.thetinkershed.mudbuddy. The potter holds a **platform** account and joins studios; for what the potter gives a studio, "the Studio is the controller of personal information you provide to the Studio through the Platform, / and is responsible for its own privacy practices;" and "MudBuddy acts as the Studio's processor in respect of that information," https://www.mudbuddypottery.com/privacy
2. **How a member deletes.** No in-app path is described in the policy, terms or help page. Deletion is a request: "you may ask us to delete your personal information, / subject to any legal or operational reason we may have to retain it." Contact "Email privacy@mudbuddypottery.com". https://www.mudbuddypottery.com/privacy . Leaving a studio is self-service: "you can leave a Studio at any time through your Account settings; and" https://www.mudbuddypottery.com/terms
3. **What is deleted.** "when we no longer need personal information, we will take reasonable steps to delete or anonymise it" https://www.mudbuddypottery.com/privacy
4. **What is kept, and by whom.** By the studio: "historical firing records at a Studio are retained by that Studio for its business records, / even after a Potter leaves the Studio (for accounting, dispute resolution and operational continuity purposes)." By the platform: "information about transactions, firings and payments may be retained for up to 7 years / after the relevant transaction for tax, accounting and legal compliance purposes;" Also "every charge the Studio initiates against your saved card is recorded in the Platform / with the date, amount and what it was for;" https://www.mudbuddypottery.com/privacy . What the studio sees: "the Studio will be able to see your name, email address, profile photo, pieces you submit for firing, / and your firing and purchase history with that Studio;" https://www.mudbuddypottery.com/terms
5. **Membership and money.** Removing a saved card "does not affect amounts you have already incurred or that are already owed to the Studio." And "if you leave the Studio, unspent Studio Credit remains with the Studio / and is dealt with in accordance with the Studio's own policies;" https://www.mudbuddypottery.com/terms . No sentence says what happens to debts on account deletion itself.
6. **Who decides.** "if you want a Studio to delete your information, you should contact the Studio directly." https://www.mudbuddypottery.com/privacy . On the studio–potter relationship: "We are not a party to that relationship." https://www.mudbuddypottery.com/terms . Studio side: "You may remove Members from your Studio for legitimate business reasons." (terms).
7. **Timing.** Requests answered "within a reasonable timeframe (and in any event within 30 days where required by law)" (privacy). After account termination: "We will give you reasonable access (and in any event no less than 30 days) to download or export your User Data," (terms). No grace period for deletion is stated.
8. **Reasons.** "comply with our legal obligations, resolve disputes and enforce our agreements" ; "tax, accounting and legal compliance purposes" ; "accounting, dispute resolution and operational continuity purposes" (privacy). When a studio closes its account: "historical transaction records will be retained as required by Law; and" / "you must delete any exported Member Data in your possession or control." (terms).
9. **Google Play Data safety** (https://play.google.com/store/apps/datasafety?id=com.thetinkershed.mudbuddy): "You can request that data be deleted" / "The developer provides a way for you to request that your data be deleted." Collected data includes Personal info (name, email, user IDs) and "Financial info: Purchase history" for app functionality and account management (paraphrase). "Data is encrypted in transit".

## WheelOwl (wheelowl.com) — pottery, browser-based

Privacy "Last updated: November 2026"; terms "Last updated October 2026." German company; the wording is GDPR wording throughout (English version of an EU policy).

1. **What it is.** Kiln firing cost billing and member management for ceramic studios; used in a browser on phone, tablet or laptop; no native apps mentioned (paraphrase) https://wheelowl.com/ . Operator: "ByteZoo Labs UG (haftungsbeschränkt), Domenica-Niehoff-Twiete 2, 22765 Hamburg, Germany." Hosting: "The infrastructure is located in the EU (Frankfurt)." https://wheelowl.com/en/privacy . Roles: "that studio is the data controller — we process this data on its behalf as a processor." (same page).
2. **How a member deletes.** Two routes: "Account and studio deletion: you can delete your user account in the account settings; / studio admins can delete the entire studio in the studio settings." and "Erasure of member data: studio admins remove members from the members page" / "personal details are cleaned up as described above." https://wheelowl.com/en/privacy
3. **What is deleted.** "When a member is removed, we delete or overwrite their name, email address, phone number, and profile-picture link / and disconnect the login." (same page).
4. **What is kept.** "Billing records of firings that were already charged / and the recipient address of notifications that were already sent remain stored as immutable records / (billing and statutory retention)." For course customers when a studio is deleted: "Other customer details (name, phone number, notes) remain stored with the studio's order and booking records." (same page). The policy does not say separately what a member's own account deletion removes beyond this.
5. **Membership and money.** For a deleted studio: "we do not refund payments already made". Terms: questions about a studio's bookings or orders are settled "with that studio directly." https://wheelowl.com/en/terms . Nothing on a member's unpaid firings.
6. **Who decides.** The studio: "Studios are responsible for collecting their members' data lawfully and being permitted to enter it into WheelOwl." https://wheelowl.com/en/terms
7. **Timing.** "Data is stored for as long as the account or studio is active." No waiting period; backups not mentioned.
8. **Reasons.** "(billing and statutory retention)". Terms advise: "Export your data before deleting a studio or account."

## Kilnfox, Ceramispace and other pottery tools

- **Kilnfox** (kilnfox.com): the home page returned only its title, "Pottery studio management software." https://kilnfox.com/ . https://kilnfox.com/privacy returned 404. A directory page describes it as web-based with no apps listed https://alternativeto.net/software/kilnfox/about/ . **Finding: nothing published that could be read.**
- **Ceramispace**: COULD NOT OPEN, https://ceramispace.app/privacy (DNS lookup failed).
- A search also listed Classly and Zenamu as pottery-capable booking tools; not read.

## Fabman (fabman.io) — makerspace access and billing

1. **What it is.** Makerspace/workshop member, equipment and billing management. App-store presence not checked. Member data sits in the **space's** account: "Any information you provide is stored in the customer's account." https://fabman.io/terms/privacy ("Last revised: 2021-04-01").
2. **How a member deletes.** Through the space: "Please contact the customer that invited you to update, delete, or correct this data." (same page).
3. **What is deleted.** "When you delete a member, all their data is immediately removed." https://fabman.io/terms/gdpr ("Last revised: 2018-05-04"). "We store your members' information until you delete a member or delete your account." (privacy).
4. **What is kept.** Backups: "Whenever any data is deleted ... it may still be contained in our encrypted server backups." Whether invoices or charges survive a member deletion: NOT FOUND.
5. **Membership and money.** NOT FOUND.
6. **Who decides.** "the customer is the controller with respect to consumer personal data." / "Fabman is the processor of the personal data we process about your consumers." https://fabman.io/terms/dpa ("Last revised: 2021-05-06"). "You can update, delete, or correct this data at any time via the admin interface." (privacy). "You decide how long we should store you activity log and booking records for you." https://help.fabman.io/article/51-data-retention
7. **Timing.** "Server backups and database backups are deleted after at most 2 months." "Server logs are encrypted after two days and automatically deleted after 60 days." (privacy). Activity older than the space's setting: "Any information older then the specified duration is automatically deleted." (gdpr). On the space closing its account: "Upon termination of your account Fabman will delete, destroy, or anonymize the personal data" / "normally, no later than 60 days" (dpa).
8. **Reasons.** "unless we are required to retain personal data due to EU or Member State laws" (dpa); server logs are "required to investigate, prevent, or take action regarding illegal activities" (privacy). No tax or accounting reason stated.

## Nexudus (nexudus.com) — coworking

1. **What it is.** Coworking and flex-space management platform with a member portal. App-store presence not checked. The operator holds the data: "Customer will be the Controller and Nexudus will be a Processor for the purposes of the Data Protection Laws." https://learn.nexudus.com/legal/terms-and-conditions (no date shown).
2. **How a member deletes.** Member self-deletion: NOT FOUND. Requests are routed to the operator: "Nexudus shall promptly notify Customer and not respond to such Data Subject Request" / "Customer is solely responsible for responding to Data Subject Requests." (same page).
3. **What is deleted (when the operator deletes).** "The customer and all their data, including bookings, invoices and other transactions, are permanently removed." https://learn.nexudus.com/platform/operations/members/suspend-archive-delete
4. **What is kept.** With Archive: "The customer is suspended and hidden from your lists, but all their history is kept." (same page). The page adds (paraphrase) that if invoice deletion is turned off for a location, no customers can be deleted at all.
5. **Membership and money.** Suspend: "Billing stops and the customer loses member status, so member-only bookings are refused." Contracts keep running until cancelled (paraphrase). (same page).
6. **Who decides.** The operator. Advice: "Archive former customers rather than deleting them." Blocks: "a customer with an administrator account can't be deleted" (same page).
7. **Timing.** On the operator leaving Nexudus: "Nexudus shall delete all relevant Personal Data Processed on behalf of Customer within thirty (30) days" / "subject to Nexudus retaining any copies required by applicable laws" (terms).
8. **Reasons.** "as necessary to comply with any legal, regulatory, judicial, audit, or internal compliance requirements" ; "on electronic back-up media made in the ordinary course of business" (terms). The GDPR page says only that Nexudus has "Implemented a detailed procedure to deal with data subject access requests, deletion requests" https://learn.nexudus.com/legal/gdpr

## Cobot (cobot.me) — coworking

1. **What it is.** Coworking management software; each space runs its own Cobot site. App-store presence not checked. Roles: "Space operators are the data controllers and Cobot is the data processor." https://www.cobot.me/en/features/ensure-compliance-with-ease
2. **How a member deletes.** A Cobot-level member deletion page: NOT FOUND. Individual spaces publish their own privacy policies on cobot.me subdomains **(search snippet only)**.
3. **What is deleted (by the admin).** "Deleting removes the member and their data from Cobot permanently." / "It removes the member from Cobot, including from your analytics." https://helpcenter.cobot.me/en/articles/642096-managing-membership-cancelations-and-deletions ("Updated over 3 weeks ago").
4. **What is kept.** "Deleting a member doesn't delete their invoices." (same page). Invoices can be deleted manually (paraphrase).
5. **Membership and money.** Cancel is the normal route: "Canceling ends the membership on a date you choose and keeps the member's history in Cobot." Deletion is recommended mainly for duplicates, tests and people who never started (paraphrase).
6. **Who decides.** The space. Operators can remove "all data linked to any individual member from your Cobot account" (compliance page). Definitions at https://helpcenter.cobot.me/en/articles/5017106-gdpr-regulations (December 15, 2025): "“Data Controllers” are organizations that collect data and decide why, how, and for how long".
7. **Timing / 8. Reasons.** NOT FOUND on the pages read.

## Optix (optixapp.com) — coworking, mobile-first

1. **What it is.** Coworking/flex-space platform with a mobile app (including white-label apps, per the help centre). Store pages not read. A user account can belong to an organisation; Optix "complies with this regulation as a 'data processor'." https://support.optixapp.com/en/articles/2056129-how-optix-complies-with-gdpr
2. **How a member deletes.** By email: "To submit your request, please send an email titled 'User Data Deletion Request' to support@optixapp.com / being sure to send the request from the email linked to your account." https://support.optixapp.com/en/articles/2056091-how-do-i-request-that-my-user-data-be-deleted (November 20, 2026).
3. **What is deleted.** "In compliance with privacy regulations we will happily accommodate requests to delete your user data / from our database." The page does not list what goes.
4. **What is kept.** The key distinction: "Note that removing a user account from an Optix organization does not constitute the deletion of all data points / from the database." What the organisation keeps after a full deletion (invoices, bookings): NOT FOUND.
5. **Membership and money.** When an admin removes a user, a final invoice is generated for pending items and can be charged or voided **(search snippet only**; https://support.optixapp.com/en/articles/4755688-how-do-i-remove-users-from-my-organization returned 404).
6. **Who decides.** "As a 'data collector' you should already have taken steps to ensure you are compliant with this regulation." (GDPR article). Optix lists "Implementing a process by which users can request all their personal data be deleted from our servers".
7. **Timing / 8. Reasons.** NOT FOUND.

## OfficeRnD (officernd.com) — coworking

1. **What it is.** Flex-space management with a member portal and a members mobile app (the policy covers "the Mobile Application developed by us,"). Store pages not read. Roles: member data "is processed by us as a Data Processor where the Subscriber is the Data Controller" https://www.officernd.com/privacy/ ("Effective: April 21, 2026").
2. **How a member deletes.** Through the operator: users "need to contact their employer or workspace administrator." A request sent to OfficeRnD is passed on: "OfficeRnD will notify and redirect such requests to the Subscriber" (same page). No in-app deletion page found.
3. **What is deleted (by the admin).** "Deleting a company erases all historical data attached to it." Deleting a member also wipes booking and billing history (paraphrase). https://help-flex.officernd.com/en/articles/248609 (September 23, 2026).
4. **What is kept.** With Former status: "Setting a member to Former removes their access and keeps every record." (same page).
5. **Membership and money.** "End its memberships first, then delete the profile." (same page).
6. **Who decides.** The operator, with strong guidance: "We strongly recommend not deleting members." / "Deleting a profile erases the record, so it suits test data and profiles created by mistake." (same page).
7. **Timing.** After the operator's service ends, account information is deleted "no later than 60 /sixty/ days of Service termination." Backups are purged within 150 days (paraphrase). (privacy).
8. **Reasons.** "unless we are obliged to keep it to comply with applicable law." Also while a claim or dispute is unresolved (paraphrase).

---

# Group B: sports clubs and classes

## TeamSnap

1. **What it is.** Team and club management; iOS and Android apps. The **platform** holds one account used across teams and organisations.
2. **How a member deletes.** In the app: "Tap the account icon (Android/iOS) to open the side drawer." then "Tap Delete Account." https://helpme.teamsnap.com/article/306-deleting-your-teamsnap-account ("Last updated on February 18, 2026"). That article says "Currently, accounts cannot be deleted from the web app." The newer TeamSnap ONE article gives both: "Scroll to the bottom of the Your account screen and tap Delete Account." and, on the web, "Under the Login information section, click Delete account." https://teams-help.teamsnap.com/article/2972-deleting-your-teamsnap-one-account (November 16, 2026). The two articles disagree about the web.
3. **What is deleted.** "your account and billing information will be permanently removed." (306). Deletion "permanently erases all profile information, team history, and personal data." (2972).
4. **What is kept.** For a roster member an admin deletes: "Invoices will still appear for deleted roster members, unless the team is using Classic Payments." https://helpme.teamsnap.com/article/289-delete-roster-members (December 28, 2021). Privacy policy: "We may retain any Account information or User Content for internal purposes" and "we may retain residual copies on our servers and back-up systems" https://www.teamsnap.com/privacy-policy ("Last Updated: November 14, 2025"). What an organisation keeps after a member's self-deletion: not stated.
5. **Membership and money.** "You must pay any outstanding balance owed to a sports organization before deleting your account." (2972). "TeamSnap Plus customers will also need to cancel their TeamSnap Plus subscription." and "An account with active team or organization roles associated with it cannot be deleted." (306). Owners: "you must transfer ownership to another administrator before your account can be deleted." (2972).
6. **Who decides.** For team data, the team: "Team Admins have general control and discretion regarding their use and disclosure of Player Data" and "Please contact the relevant Team Admin or Organization to request any changes" (privacy policy).
7. **Timing.** "Deletion requests can be canceled via the app or the confirmation email up to 7 days after the request is submitted." (306). "Once deleted, accounts cannot be recovered or restored."
8. **Reasons.** "as reasonably necessary to comply with our legal obligations, resolve disputes and enforce our agreements" ; "such as for tax or other record keeping purposes" ; "Note that deletion requests are subject to certain limitations" (privacy policy).
9. **Google Play Data safety** (https://play.google.com/store/apps/datasafety?id=com.teamsnap.teamsnap): "You can request that data be deleted" / "The developer provides a way for you to request that your data be deleted." Financial info and purchase history are not listed (paraphrase).

## SportsEngine (HQ and Motion)

1. **What it is.** Club, league and swim-team management; a mobile app exists (help article "Mobile: How to Remove Accounts"). Platform-level account plus organisation-level account and member records.
2. **How a member deletes.** By privacy request form: "please submit the request online using the Data Subject Request Portal" / "The portal allows us to verify your identity and provide an overview of your request." https://help.sportsengine.com/en/articles/6304659-can-i-permanently-delete-my-account (August 6, 2026); same wording at https://motion-help.sportsengine.com/en/articles/10258218-can-i-permanently-delete-my-account (modified 2026-11-30). Contact "privacy@versantmedia.com".
3. **What is deleted.** The company will "strive to honor their requests to delete their accounts and information". "This process can not be undone!"
4. **What is kept (organisation side, Motion).** "Users with associated financial data in their account data cannot be deleted to preserve our database integrity." The alternative is anonymising, which "cannot be undone and will hide the account information from the organization admin." The account name can stay: "This allows you to see their name in billing reports if needed." A later step "replaces the name with an Anonymised Account; all traces of their identity will no longer exist." For members, "this will replace all fields with data with random characters or blanks." https://motion-help.sportsengine.com/en/articles/8537824-how-to-hard-delete-accounts-anonymise-data (modified 2026-11-30).
5. **Membership and money.** Not stated on the pages read.
6. **Who decides.** The platform for the account (portal); the organisation's admins for their records ("Permissions are required to manage accounts."). An ordinary admin delete is reversible: the filter "Include Deleted Records?" and "Click **Edit > Undelete**." https://motion-help.sportsengine.com/en/articles/8538294-how-to-delete-and-undelete-accounts-members (August 6, 2026).
7. **Timing.** Not stated.
8. **Reasons.** "to preserve our database integrity"; anonymising is offered for GDPR requests (paraphrase; the Motion article uses UK spelling).

## LeagueApps

1. **What it is.** Youth sports registration and payments; the policy covers its mobile app. Members hold a "Member Account".
2. **How a member deletes.** By email: "You may do so by e-mailing us at: privacy@leagueapps.com." https://leagueapps.com/privacy-policy/ ("Last Updated: March 1, 2025"; the last 8,497 characters of the page were not read). No in-app path found. An admin's "Delete User" removes the member's account for that organisation, and requests are handled within fifteen business days **(search snippet only)**.
3. **What is deleted.** Terms warning: "ANY AND ALL DATA INPUT, SUBMITTED OR OTHERWISE PROVIDED THROUGH THE SERVICES BY YOU MAY BE DELETED AND DESTROYED" https://leagueapps.com/terms/ (no date shown).
4. **What is kept.** "we may retain information and content for backup, archival, audit or other business purposes" and "residual copies may take a period of time before they are deleted from our active servers" (privacy policy).
5. **Membership and money.** "you will be billed for and will pay any outstanding balances if you cancel your Member Account" (terms). "Sports organizers may process refunds directly without utilizing the App/Platform" (terms).
6. **Who decides.** "please contact the applicable sports organizer." and "sports organizers agree to provide their respective sports registrants with at least the same level of protection" (privacy policy).
7. **Timing.** US state rights requests are generally answered within 45 days (paraphrase).
8. **Reasons.** "backup, archival, audit or other business purposes".

## PlayMetrics

- COULD NOT OPEN: https://privacy-center.playmetrics.com/ returned only the heading "Privacy Center"; https://help.playmetrics.com/hc/en-us/articles/360063582593-How-do-I-Delete-a-Player-as-a-Parent returned 403.
- **(search snippet only)**: parents are directed to their club to delete a player ("Club Admins can remove player profiles from the system"); the privacy notice lets a parent ask PlayMetrics to delete personal information but allows retention where law requires, to resolve disputes, or to enforce agreements.

## Jackrabbit Class

1. **What it is.** Class management for dance, gymnastics and swim schools with a web Parent Portal. App-store presence not checked. Records are the organisation's.
2. **How a member deletes.** Parent self-deletion: NOT FOUND. A "Data Subject Access Request Form" page exists but its body did not load: https://www.jackrabbitclass.com/dsar-form/ . Privacy policy: COULD NOT OPEN (https://www.jackrabbitclass.com/privacy-policy/ returned 404).
3. **What is deleted (by the organisation).** Order is fixed: "Drop students from all classes." / "Delete all students." / "Delete the family." Then a choice: "Delete Family and Transactions" deletes everything. "Once deleted, family information is not recoverable." https://help.jackrabbitclass.com/help/delete-a-family ("Last modified: 05/26/2023").
4. **What is kept.** "Delete Family and Save Transactions" keeps the financial information; the transactions then appear on reports without a family name (paraphrase). With archiving: "a family's transactions are left intact in your system to preserve your revenue history/transaction history." and "An archived family's transactions ARE included in all financial reporting in your main system." Attendance, skills, notes and policy-agreement history are kept but hidden; card and bank details are not kept (paraphrase). https://help.jackrabbitclass.com/help/lead-file-family-info ("Last modified: 11/18/2024").
5. **Membership and money.** "If a family has no students and no enrollment, it may be deleted" (delete-a-family). Balances are not mentioned.
6. **Who decides.** The organisation: "As a Best Practice, consider archiving a family to the Lead File instead."
7. **Timing.** Registration information is stored for up to 5 years **(search snippet only)**.
8. **Reasons.** "to preserve your revenue history/transaction history."

## iClassPro

1. **What it is.** Class management for gyms, swim and dance schools with a customer portal and mobile app (help titles refer to "Customer Portal/Mobile App"). Roles: "iClassPro acts as a processor (or "service provider" under applicable U.S. state privacy laws)" and "The Operator is the controller of this information" https://iclasspro.com/notice/privacy-policy ("Updated and Effective Date: April 30, 2026").
2. **How a member deletes.** Not described in the policy. Families "should refer to the privacy policy of the Operator through which they access iClassPro services". A portal deletion request reaches staff only as a notification and triggers no automatic deletion; iClassPro suggests suspending the account and noting the request **(search snippet only**; https://support.iclasspro.com/hc/en-us/articles/360058827874-How-Do-I-Process-Online-Activity-Items returned 403).
3. **What is deleted / 4. kept.** Staff delete a family or student after enabling a delete button; deleted data cannot be recovered **(search snippet only**; https://support.iclasspro.com/hc/en-us/articles/228081688-How-Do-I-Delete-a-Family-or-Student returned 403).
5. **Membership and money.** NOT FOUND.
6. **Who decides.** The operator: "iClassPro retains information on behalf of the Operator for the duration the Operator directs".
7. **Timing.** Marketing-attribution data only: up to 36 months (paraphrase).
8. **Reasons.** Retention "may include additional periods required by legal, accounting, or reporting obligations".

## Sawyer (hisawyer.com)

1. **What it is.** Marketplace and booking software for children's activity providers. The **platform** holds one parent account across providers: "Each provider on Sawyer is an independently owned business" https://support.hisawyer.com/en/articles/15283724-managing-your-sawyer-account (November 4, 2026). No app deletion path described.
2. **How a member deletes.** "If you'd like to proceed with deleting your account, contact the Sawyer support team" / "or through the chat." (same page).
3. **What is deleted.** "Deleting your account will permanently remove your access to your order history." / "deleted accounts cannot be recovered."
4. **What is kept.** Provider side: "Deleting a profile removes the customer from your contacts" but "it does not remove their account from the Sawyer database" ; "This removes the profile from your contacts only." ; "Accounts added to your site before you launched with Sawyer are owned by you." https://help.hisawyer.com/en/articles/11105863-managing-customer-accounts-profiles-issues ("Updated over a month ago"). What a provider keeps after Sawyer deletes the account: not stated.
5. **Membership and money.** "If you have any recurring payments, active billing, or an in-progress program" / "Sawyer will connect you with the provider to discuss canceling future payments before proceeding." (parent page). Provider page: "Sawyer will direct them to you to discuss canceling future payments."
6. **Who decides.** Sawyer support deletes the account; the provider settles billing first.
7. **Timing / 8. Reasons.** Not stated.

## Amilia (SmartRec)

Canadian company; the retention reason cited is Canadian tax law.

1. **What it is.** Registration and e-commerce for recreation organisations; a mobile app exists (help title "How to use the Amilia mobile app"). The **platform** holds a personal account, with consent given per organisation: "An organization must have your consent to share your data in order to make a purchase in their SmartRec store." https://help.amilia.com/en/articles/3430296-your-data-privacy (November 23, 2026).
2. **How a member deletes.** In account settings: "In the **Settings** tab, scroll down to the **Additional Information** section." then "To request to delete your profile, scroll further down to the Data Deletion section." (same page).
3. **What is deleted.** "most (if not all) of your information stored with Amilia will be deleted." / "Once completed, your user account will be deleted."
4. **What is kept.** "Amilia reserves the right to continue storing transaction records (including name, address and email address)" / "in accordance with Canadian taxation laws." On withdrawing consent for one organisation (paraphrase): with no purchases, the account is removed from that organisation's client list; with purchases, the profile is archived and no longer appears in active searches.
5. **Membership and money.** Not stated.
6. **Who decides.** "we collect and use information about you on behalf of that particular Merchant." and "you need to directly contact the Merchant you interacted with." https://www.amilia.com/Legal/Privacy ("Last update: October 26, 2026").
7. **Timing.** "Requests for data deletion are not processed immediately." / "You will receive a follow-up when your request has been addressed."
8. **Reasons.** Tax law (above); "Personal information will be retained as long as necessary for the fulfillment of the Purposes"; at the end "we destroy or anonymize such information" (privacy policy).

## Brightwheel

1. **What it is.** Childcare/preschool management app; parents and staff sign in to the same app. The **platform** holds the account, which can be linked to several programs.
2. **How a member deletes.** Through support, then a link: "To begin, contact brightwheel Support to start the deactivation process" ; "click Deactivate My Account in the email or text and log in to the account you wish to delete." ; "Select Yes, Deactivate My Account to finish." https://help.mybrightwheel.com/en/articles/942423-delete-your-brightwheel-account (July 13, 2026). The article uses "delete" and "deactivate" for the same process.
3. **What is deleted.** "Once your account is deactivated, you'll lose access to your profile and past data."
4. **What is kept.** A parent removing themselves from a child "you'll lose access to that student's profile and all associated historical data" / "including activity history, messages, and billing records", but "This does not delete the student's profile from the program's records." https://help.mybrightwheel.com/en/articles/1110924-remove-a-student-profile-or-school-from-your-account (July 14, 2026). School side: "Only profiles with **no billing history** can be deactivated." / "If there was billing activity for the student at any point in time, the profile must be archived." https://help.mybrightwheel.com/en/articles/10035544-delete-students (February 24, 2026).
5. **Membership and money.** Primary payer: "Your provider must unlink you first and then you can click the deactivation link again." (942423). Open invoices: "you'll need to resolve those with the program before removing the profile" (1110924). "Deactivating an Administrator account alone will not cancel the school subscription." (942423).
6. **Who decides.** The program for its records: others "will need to contact the program Administrator to request removal". Families cannot delete a profile from the school's account (paraphrase, 10035544).
7. **Timing.** Not stated. "Removing yourself as a contact is permanent."
8. **Reasons.** Archived records stay available for licensing, audits and record-keeping (paraphrase). "It's highly recommended to archive instead of deleting".

---

# Group C: membership and community organisations

## Planning Center (Church Center app)

1. **What it is.** Church management suite; members use the Church Center app (App Store id1357742931; Play package com.ministrycentered.churchcenter). The login is per church, and the profile sits in the church's People database. Roles: "we act as a Data Processor under the General Data Protection Regulation" and "Your organization (such as your place of worship) is the Data Controller or Business." Of congregants: "They are not our customers." https://www.planningcenter.com/privacy ("Last updated December 3, 2026").
2. **How a member deletes.** In the app only: "Select your profile picture or initials at the top of the app." / "Scroll down to the bottom of the Me page." / "Select delete your account." / "Select Yes, delete my account in the pop-up." ; "This option is only available in the Church Center mobile app." https://help.planningcenter.com/en/141277-connect-your-churches.html (section "Delete your account for a church you no longer attend"; last modified April 20, 2026).
3. **What is deleted.** "Your contact info you use to log in and all email addresses and phone numbers are removed from your profile." / "Church Center app data for that church is removed from your device." The stated purpose: "This option exists so you can remove your Church Center login credentials".
4. **What is kept.** "Your church records will remain with the church as these belong to the church." (same page). Admin side: if a profile is deleted, "attendance history will remain in a specific product" / "but a profile will not be attached to the history." https://help.planningcenter.com/en/138580-inactivate-or-delete-a-profile.html (last modified October 15, 2026).
5. **Membership and money.** Giving is not cancelled by account deletion on the pages read; donations stay with the church and, if a profile is deleted, can be reassigned by a Giving administrator (paraphrase).
6. **Who decides.** The church: to have records removed "you'll need to contact them directly." The church is told: "The church's organization administrators are notified via email that you've deleted your account in Church Center." and "The deletion shows up on your profile's activity feed in your church's people database." Middle route: where "your church needs to retain their profile due to donation or attendance records", an administrator can "permanently delete email addresses, phone numbers, or physical addresses". Guidance: "Only delete profiles that are test data or were created by accident." / "set that profile as inactive rather than delete it." / "**Deleting a profile cannot be undone**. There is no way to undo it."
7. **Timing.** Immediate as described; no grace period stated. When a church cancels Planning Center, its data is deleted 18 months later or sooner on written request (paraphrase, privacy notice).
8. **Reasons.** "these belong to the church"; "to comply with our legal obligations"; tax and accounting, disputes, enforcing agreements (paraphrase).
9. **Google Play Data safety** (https://play.google.com/store/apps/datasafety?id=com.ministrycentered.churchcenter): "You can request that data be deleted" / "The developer provides a way for you to request that your data be deleted." ; "No data shared with third parties."

## Wild Apricot (Personify)

1. **What it is.** Membership management for associations and clubs; "Wild Apricot for members" app (App Store id1220348450; Play package com.wildapricot.appformembers). Records are the organisation's: "such personal data is controlled by our customer, with WildApricot acting as a data processor." https://www.wildapricot.com/legal-center/privacy-policy (Personify policy "Effective Date: October 6, 2026"; the WildApricot section shows no date).
2. **How a member deletes.** Through the organisation: "you can delete your profile, including all your personal data, by contacting your site administrator." (same page). EU residents: "please contact WildApricot by emailing wa.privacy@personifycorp.com" (EU section). No in-app path found.
3. **What is deleted (by an admin).** Deleting a contact permanently removes it "along with their event registrations, invoices, and payment records"; contacts must be archived before they can be deleted **(search snippet only**: https://gethelp.wildapricot.com/en/articles/151-deleting-and-archiving-contacts and https://gethelp.wildapricot.com/en/articles/1755-how-do-i-cancel-or-remove-a-membership returned a title with no body).
4. **What is kept.** Archiving is reversible and keeps the record **(search snippet only)**. The policy points to the organisation: "please review the privacy policy of the customer who administers the WildApricot Site that you have visited."
5. **Membership and money.** Archiving stops recurring donations or membership fees **(search snippet only)**.
6. **Who decides.** The organisation's site administrator.
7. **Timing.** "WildApricot will retain your personal data for only as long as needed for the purposes".
8. **Reasons.** "as necessary to comply with our legal obligations, regulatory requests, resolve disputes, and enforce our agreements." ; "to comply with our tax, accounting, operational and recordkeeping obligations" (Personify California section).
9. **Google Play Data safety** (https://play.google.com/store/apps/datasafety?id=com.wildapricot.appformembers): "You can request that data be deleted" / "The developer provides a way for you to request that your data be deleted."

## Join It

1. **What it is.** Membership database and payments for clubs and non-profits. App-store presence not checked. The policy says "Join It, Inc. is the controller of your personal data for the purposes of EU data protection law." https://joinit.com/privacy ("Effective: 2019-02-07", "Updated: 2026-05-27"), while the framework page says "we are acting as a data processor and will process the personal information on behalf of and under the direction of our partners and/or agents." https://joinit.com/data-privacy-framework . The two are not reconciled on the pages read.
2. **How a member deletes.** "request deletion of your Personal Data directly within your account settings section" or "if you want it to be removed from our systems, please contact us" (privacy). A request about an organisation's data is referred back: "Join It will refer such Data Subject to the Individual Customer." (framework page).
3. **What is deleted (by an admin).** "Confirm your choice to permanently delete the membership record." ; "Deleting a membership record is irreversible. Be sure before proceeding." ; "No, deleted membership records cannot be recovered. Exercise caution when deleting members." https://support.joinit.com/en/articles/1007051-deleting-a-member-from-your-organization (July 29, 2025).
4. **What is kept.** Not stated for single-member deletion (payments and Stripe subscriptions are not mentioned).
5. **Membership and money.** Not stated.
6. **Who decides.** The organisation's admin for the membership record.
7. **Timing.** No periods; data kept "only for as long as is necessary for the purposes set out in this Privacy Policy".
8. **Reasons.** "to the extent necessary to comply with our legal obligations" ; "resolve disputes, and enforce our legal agreements and policies".

## Glue Up (My Glue app)

1. **What it is.** Association and chamber membership, events and CRM; members use the My Glue app. Store pages not read. Glue Up describes itself "in the position of the controller to certain personal data." and does not use the word processor (paraphrase). https://glueup.com/legal/privacy-policy ("Last Updated: July 28, 2026").
2. **How a member deletes.** By email: "send us a detailed message by email to support@glueup.com". No My Glue menu path found. Terms: "You may also request account closure or deletion, subject to applicable law" https://www.glueup.com/legal/user-agreement ("Last Updated: March 23, 2026").
3. **What is deleted.** Not itemised.
4. **What is kept.** "Even if your account is closed or deleted, Glue Up may retain certain information as reasonably necessary to:" comply with law, keep security and fraud records, resolve disputes, enforce agreements, and keep financial, tax or audit records (paraphrase of the list).
5. **Membership and money.** "You are responsible for applicable taxes, fees, and charges associated with your transaction". Refund and billing questions go first to the organisation (paraphrase).
6. **Who decides.** Deletion is subject to "the rights and obligations of organizations that collected or manage data about you through the Service" (user agreement). For organiser-collected data: "you should contact the Organizers to withdraw such authorization" (privacy).
7. **Timing.** Glue Up will "typically retain your Personal Data for a period of 90 days after you have requested that your account is closed." Inactive accounts: "for up to seven years after your account becomes inactive but is not closed."
8. **Reasons.** "retention periods required by trade or tax regulations, or to resolve disputes."

## memberplanet

- COULD NOT OPEN: https://www.memberplanet.com/privacy (403), https://www.memberplanet.com/MP_Registration/PrivacyPolicy.htm (403), https://support.memberplanet.com/hc/en-us/articles/360005459034-How-to-Cancel-Your-Group-Membership (403).
- **(search snippet only)**: privacy policy dated August 24, 2017 sends deletion requests to info@memberplanet.com; cancelling a group membership "will only cancel your membership to the selected group" and the account profile remains; a company blog says some information "may remain in our records, for example in our archives" after a deletion request.

---

# Extra examples found while searching (not on the requested list)

## Glofox (gym and studio software with a member app)

- Member starts in the Member app (profile > edit icon > delete account > confirm; paraphrase) or by web form: "If you no longer have access to the app or are unable to use it, please visit". https://glofox.com/legal/end-user-account-deletion/ (no date; © 2026).
- The studio handles it: "Your account deletion request will then be automatically sent to your gym/studio".
- Subscriptions first: "if you have an active or future subscription with the studio/gym, it must be canceled prior to account deletion."
- Scope and exceptions: "The deletion of your account will also include the removal of all associated personal data" ; "certain data needs to be retained for legal reasons, such as security, fraud prevention".
- **(search snippet only**; https://support.glofox.com/hc/en-us/articles/46433417176596-How-can-a-member-delete-their-profile-in-the-Member-App returned 403): the in-app option emails the studio; the studio removes the member from its client list; permanent deletion needs Glofox support; a dashboard delete is a soft delete and can be restored.

## MembershipWorks (membership software)

- "Simply deleting an account does not erase personal data that is stored with linked event or form transactions." ; "you should anonymize an account first before deleting it." ; "The following information will be retained which provides you with financial records for accounting purposes". https://membershipworks.com/processing-a-right-to-be-forgotten-request-from-a-member/ (posted May 7, 2018; page also shows Apr 3, 2025). Retained after anonymising (paraphrase): join dates, invoices, payment entries, amounts and card transaction IDs, without personal fields.

---

## Could not verify

- **Kiln Fire privacy policy, terms and cookie policy**: pages load without policy text (URLs above). So Kiln Fire's controller/processor wording, retention and deletion rights are unknown.
- **Kilnfox**: no readable pages. **Ceramispace**: domain did not resolve. **Capterra's MudBuddy page**: https://www.capterra.co.uk/software/1107549/MudBuddy returned 403.
- **MudBuddy**: no in-app "delete account" menu path is published; whether the app has one was not verified. The Play store listing page https://play.google.com/store/apps/details?id=com.thetinkershed.mudbuddy came back truncated.
- **What the organisation still sees after a member's own account deletion** is stated outright only by Planning Center, MudBuddy, WheelOwl and Brightwheel. Not found for TeamSnap, SportsEngine, Optix, Sawyer, Glue Up, Join It.
- **A sentence saying "deleting your account does not cancel your membership or what you owe"**: not found in those words anywhere. The nearest are TeamSnap ONE (pay balance first), Glofox (cancel subscription first), LeagueApps (outstanding balances billed), MudBuddy (amounts already owed unaffected by removing a card).
- **Member self-deletion pages** not found for Nexudus, Cobot, OfficeRnD, Fabman, Jackrabbit, iClassPro, Wild Apricot.
- **Nexudus privacy policy and Cobot privacy policy/DPA**: not read. **Planning Center** un-numbered help URLs returned 404; the numbered URLs worked.
- **Sawyer**: https://support.hisawyer.com/en/articles/11326154-how-to-delete-your-sawyer-account and https://help.hisawyer.com/en/articles/11105860-how-to-delete-your-customer-s-account returned 404; the old Zendesk help centre is closed.
- **ClubExpress** "Right to be Forgotten" article: 403.
- **App Store / Google Play presence** was confirmed from pages read only for MudBuddy, TeamSnap, Church Center and Wild Apricot. For the others it rests on the vendor's own help pages or was not checked.
- **Google Play Data safety** was read for four apps only (MudBuddy, Church Center, TeamSnap, Wild Apricot for Members). None of the four says anything about what the organisation keeps.
- **LeagueApps privacy policy**: last 8,497 characters not read; the 15-business-day figure is from a search snippet.

## Sources

Read directly:

- https://kilnfire.com/
- https://kilnfire.com/docs
- https://kilnfire.com/docs/kiln-fire-faqs
- https://kilnfire.com/docs/switching-studios
- https://kilnfire.com/docs/pausingorcancellingmembership
- https://kilnfire.com/docs/all-users
- https://kilnfire.com/docs/users
- https://kilnfire.com/privacy-policy (no policy text)
- https://www.kilnfire.com/privacy-policy (no policy text)
- https://kilnfire.com/terms-of-use (no policy text)
- https://kilnfire.com/cookie-policy (no policy text)
- https://www.mudbuddypottery.com/
- https://www.mudbuddypottery.com/privacy
- https://www.mudbuddypottery.com/terms
- https://www.mudbuddypottery.com/help
- https://www.mudbuddypottery.com/studios
- https://apps.apple.com/app/mudbuddy/id6754602350
- https://play.google.com/store/apps/datasafety?id=com.thetinkershed.mudbuddy
- https://wheelowl.com/
- https://wheelowl.com/en/privacy
- https://wheelowl.com/en/terms
- https://kilnfox.com/ (title only)
- https://alternativeto.net/software/kilnfox/about/
- https://fabman.io/terms/privacy
- https://fabman.io/terms/gdpr
- https://fabman.io/terms/dpa
- https://help.fabman.io/article/51-data-retention
- https://learn.nexudus.com/platform/operations/members/suspend-archive-delete
- https://learn.nexudus.com/legal/gdpr
- https://learn.nexudus.com/legal/terms-and-conditions
- https://helpcenter.cobot.me/en/articles/642096-managing-membership-cancelations-and-deletions
- https://helpcenter.cobot.me/en/articles/5017106-gdpr-regulations
- https://www.cobot.me/en/features/ensure-compliance-with-ease
- https://support.optixapp.com/for-users/account/how-can-i-request-that-my-user-data-be-deleted
- https://support.optixapp.com/en/articles/2056091-how-do-i-request-that-my-user-data-be-deleted
- https://support.optixapp.com/en/articles/2056129-how-optix-complies-with-gdpr
- https://help-flex.officernd.com/en/articles/248609
- https://www.officernd.com/privacy/
- https://helpme.teamsnap.com/article/306-deleting-your-teamsnap-account
- https://teams-help.teamsnap.com/article/2972-deleting-your-teamsnap-one-account
- https://helpme.teamsnap.com/article/289-delete-roster-members
- https://www.teamsnap.com/privacy-policy
- https://play.google.com/store/apps/datasafety?id=com.teamsnap.teamsnap
- https://help.sportsengine.com/en/articles/6304659-can-i-permanently-delete-my-account
- https://motion-help.sportsengine.com/en/articles/10258218-can-i-permanently-delete-my-account
- https://motion-help.sportsengine.com/en/articles/8537824-how-to-hard-delete-accounts-anonymise-data
- https://motion-help.sportsengine.com/en/articles/8538294-how-to-delete-and-undelete-accounts-members
- https://leagueapps.com/privacy-policy/
- https://leagueapps.com/terms/
- https://privacy-center.playmetrics.com/ (heading only)
- https://help.jackrabbitclass.com/help/delete-a-family
- https://help.jackrabbitclass.com/help/lead-file-family-info
- https://www.jackrabbitclass.com/dsar-form/ (title only)
- https://iclasspro.com/notice/privacy-policy
- https://support.hisawyer.com/en/articles/15283724-managing-your-sawyer-account
- https://help.hisawyer.com/en/articles/11105863-managing-customer-accounts-profiles-issues
- https://help.amilia.com/en/articles/3430296-your-data-privacy
- https://www.amilia.com/Legal/Privacy
- https://help.mybrightwheel.com/en/articles/942423-delete-your-brightwheel-account
- https://help.mybrightwheel.com/en/articles/1110924-remove-a-student-profile-or-school-from-your-account
- https://help.mybrightwheel.com/en/articles/10035544-delete-students
- https://help.planningcenter.com/en/141277-connect-your-churches.html
- https://help.planningcenter.com/en/138580-inactivate-or-delete-a-profile.html
- https://www.planningcenter.com/privacy
- https://play.google.com/store/apps/datasafety?id=com.ministrycentered.churchcenter
- https://www.wildapricot.com/legal-center/privacy-policy
- https://play.google.com/store/apps/datasafety?id=com.wildapricot.appformembers
- https://gethelp.wildapricot.com/en/articles/151-deleting-and-archiving-contacts (title only)
- https://gethelp.wildapricot.com/en/articles/1755-how-do-i-cancel-or-remove-a-membership (title only)
- https://joinit.com/privacy
- https://joinit.com/data-privacy-framework
- https://support.joinit.com/en/articles/1007051-deleting-a-member-from-your-organization
- https://glueup.com/legal/privacy-policy
- https://www.glueup.com/legal/user-agreement
- https://glofox.com/legal/end-user-account-deletion/
- https://membershipworks.com/processing-a-right-to-be-forgotten-request-from-a-member/

Tried and failed (404, 403, DNS or closed):

- https://kilnfire.com/privacy
- https://kilnfox.com/privacy
- https://ceramispace.app/privacy
- https://www.capterra.co.uk/software/1107549/MudBuddy
- https://play.google.com/store/apps/details?id=com.thetinkershed.mudbuddy (truncated)
- https://support.optixapp.com/en/articles/4755688-how-do-i-remove-users-from-my-organization
- https://help.playmetrics.com/hc/en-us/articles/360063582593-How-do-I-Delete-a-Player-as-a-Parent
- https://www.jackrabbitclass.com/privacy-policy/
- https://support.iclasspro.com/hc/en-us/articles/228081688-How-Do-I-Delete-a-Family-or-Student
- https://support.iclasspro.com/hc/en-us/articles/360058827874-How-Do-I-Process-Online-Activity-Items
- https://support.hisawyer.com/en/articles/11326154-how-to-delete-your-sawyer-account
- https://help.hisawyer.com/en/articles/11105860-how-to-delete-your-customer-s-account
- https://sawyersupport.zendesk.com/hc/en-us/articles/15970907082263-How-to-Delete-Your-Sawyer-Account
- https://help.planningcenter.com/en/inactivate-or-delete-a-profile.html
- https://help.planningcenter.com/en/connect-your-churches.html
- https://www.memberplanet.com/privacy
- https://www.memberplanet.com/MP_Registration/PrivacyPolicy.htm
- https://support.memberplanet.com/hc/en-us/articles/360005459034-How-to-Cancel-Your-Group-Membership
- https://support.glofox.com/hc/en-us/articles/46433417176596-How-can-a-member-delete-their-profile-in-the-Member-App
- https://help.clubexpress.com/hc/en-us/articles/21729355733147-Right-to-be-Forgotten-Removing-Yourself-from-the-Database
