# Gym and membership management software

Research date: 2026-12-24. Question: when a member deletes their account in a gym or studio app, what happens to the business's records about that member?

How to read this file:
- Text in quotation marks is the company's own wording, read on the page on 2026-12-24 unless marked otherwise. Each quote is followed by its URL.
- The page reader returns long sentences in pieces. Where a quote was rejoined from pieces, the wording is the page's; "…" marks words left out.
- "SNIPPET ONLY" means the wording came from a search-result extract and the page itself could not be opened. Treat those as leads, not as verified quotes.
- Before reusing any quote in a store submission or a published policy, open the URL and check it by eye.

## Summary

1. Every vendor separates two things: the member's app login, and the business's record of that member. The vendor calls the business the "controller" or "Client" and itself the "processor" or "service provider", and sends deletion requests about the business's records to the business.
2. Where the app has a delete button, it does one of three things: deletes only the login (TeamUp), sends a request the business must act on (Glofox, ClubRight, GymMaster), or removes the profile at one chosen business if nothing blocks it (WellnessLiving).
3. Money owed blocks deletion almost everywhere: pending payments (TeamUp), outstanding balance, payment plan or active membership (WellnessLiving), active plan or payment due (PushPress), live membership (ClubRight), active subscription (Glofox).
4. When the business does delete a member, history stays without the identity: initials on rosters and reports (Pike13), "Deleted Client #XXXXX" (WellnessLiving), "Deleted Customer" in feeds (TeamUp), payment history kept (ClubRight).
5. Only two say outright that deleting an account does not cancel what is owed: WellnessLiving's privacy policy and ClubRight's help centre.
6. Reasons given for keeping data are general: legal obligations, disputes, enforcing agreements, legal claims, accounting, limitation periods. None names a tax rule or a number of years. Stated times: 45 days (Daxko, WellnessLiving), one month (Pike13, Wodify), 30 days (ClubRight), 8 weeks in backups (GymMaster).
7. Google Play "Data safety": Wodify, PushPress, Zen Planner, Gymdesk and Pike13 all show "Data can't be deleted". WellnessLiving Achieve, GymMaster and TeamUp show "You can request that data be deleted".
8. Clearest examples: TeamUp (in-app delete removes "only … your app login credentials"), Pike13 (exact list of what is cleared and what stays), WellnessLiving (blockers, placeholder name, "does not automatically cancel").

## Zen Planner (Daxko)

1. What it is, who holds the account. Gym software owned by Daxko, with a "Zen Planner Member App". The account belongs to the member's gym, not to Zen Planner:
   - "You cannot create or access an account through Zen Planner's main website." and "Only your gym's owner or manager can provide login credentials." https://zenplanner.com/education-2/teaching-new-members-how-to-use-zen-planner (blog, published September 1, 2019)
   - "User acknowledges access to the App is only provided at the request of Customer according to the terms of the Service Agreement." https://www.zenplanner.com/mobile-app-terms-of-use ("Updated on February 21, 2024"; "Customer" is the gym)
2. How a member deletes. NOT FOUND: no in-app path and no account-deletion page. What is published:
   - The app terms treat "termination" as removing the app: "The Terms of Use may be terminated by User or Customer by deleting the App and all copies from User's Mobile Device." https://www.zenplanner.com/mobile-app-terms-of-use
   - Daxko's privacy policy (which zenplanner.com/privacy-policy redirects to) takes requests by email: "You may submit verifiable requests concerning any of your rights by contacting us by e-mail to legal@daxko.com," https://www.daxko.com/company/privacy-policy
   - "For requests to delete made electronically, you may be required to submit the request to delete" (sentence continues; a second confirming step) https://www.daxko.com/company/privacy-policy
3. What is deleted. Not stated for members. The policy says only: "You have the right to request deletion of Personal Information under certain circumstances." https://www.daxko.com/company/privacy-policy
4. What is kept, by whom.
   - Daxko: "We retain your Personal Information for the length of the customer relationship, plus the length of applicable statutory limitations periods, or as necessary to fulfill the purposes set out in this disclosure or as required by applicable law." https://www.daxko.com/company/privacy-policy
   - The gym (SNIPPET ONLY, help page would not load): when all memberships are cancelled the person becomes "alumni" and "all information will remain in Zen Planner, including personal information and attendance history." Search extract of https://daxkoneworg.my.site.com/ZenPlanner/s/article/ZEN-PLANNER-How-do-I-Cancel-a-Membership
   - Same extract (SNIPPET ONLY): unpaid bills due before the cancel date "and all paid bills attached to the membership, will remain."
5. Deletion does not cancel. No statement found about account deletion. On cancelling: "Membership cancellations must be handled through your gym's staff or owner." https://zenplanner.com/education-2/teaching-new-members-how-to-use-zen-planner
6. Who decides.
   - SNIPPET ONLY, from Daxko's GDPR policy (PDF, could not be read): "if you are a member of one of our customers, your requests must go directly through the customer." Search extract of https://zenplanner.com/gdpr-policy (search result title: "DAXKO GDPR PRIVACY POLICY Last Updated: December 28, 2021"). GDPR wording.
   - SNIPPET ONLY, from the terms of service (PDF, could not be read): Daxko follows the customer's written instructions and "will not generally communicate directly with the consumer regarding any such requests." Search extract of https://zenplanner.com/terms-of-use/
   - The US privacy policy itself does not say this. It names no controller or processor and tells no one to contact their gym.
7. How long. "We will (i) confirm receipt of requests … within ten [10] business days of the request; and (ii) generally respond to requests … to delete within forty-five [45] calendar days of the request." https://www.daxko.com/company/privacy-policy (CCPA section). No grace period stated.
8. Reasons for keeping.
   - "…we may not be required to delete Personal Information if we need to retain the information to complete the transaction for which the Personal Information was collected, perform on a contract with us, or to comply with a legal obligation." https://www.daxko.com/company/privacy-policy
   - "…we may delay deletion with respect to data stored on an archived or backup system, until the archived or backup system relating to that data is restored to an active system or next accessed…" https://www.daxko.com/company/privacy-policy
   - Policy dates: "Effective Date: January 1, 2020", "Last Updated: September 9, 2025". It covers "Daxko, Zen Planner, Club Automation, CSI Spectrum, Motionsoft, FitnessForce, and Exercise.com." https://www.daxko.com/company/privacy-policy
9. Google Play Data safety (Zen Planner Member App, com.zenplanner.memberapp, developer "Zen Planner, LLC"): "Data can't be deleted" and "The developer doesn't provide a way for you to request that your data be deleted". No deletion URL. Collected: name, email, phone, payment info, purchase history, fitness info, photos. https://play.google.com/store/apps/datasafety?id=com.zenplanner.memberapp&hl=en_US

## Wodify

1. What it is, who holds the account. Gym software with a "Wodify" client app. Each gym holds its own client profiles; Wodify calls itself the processor and the gym the controller (see point 6).
2. How a member deletes. No member route is published. The gym must ask Wodify:
   - "Customers must submit a request to gdpr@wodify.com with their client's name and email" https://help.wodify.com/hc/en-us/articles/360005034834-Understand-Your-GDPR-Rights (GDPR article, updated November 21, 2025; "Customers" are gyms)
   - Access requests likewise come from the gym; the article says clients cannot submit them directly.
   - The App Store listing does not mention account deletion in its description, What's New or privacy section. https://apps.apple.com/us/app/wodify/id1563729830
3. What is deleted.
   - By Wodify on the gym's request: "so we can look up the user in our system and delete all personal data." https://help.wodify.com/hc/en-us/articles/360005034834-Understand-Your-GDPR-Rights
   - By the gym in its admin screens: "Once a client is deleted, their profile and all associated data are removed from Wodify and cannot be recovered." https://help.wodify.com/hc/en-us/articles/40160264419223-Delete-Client-Profiles (updated December 04, 2026)
   - "Make sure you no longer need the client's records before deleting." Same URL.
4. What is kept, by whom. The normal path is deactivation, which keeps everything with the gym:
   - "You will not lose any information on inactive clients and can reactivate them at any time should they decide to come back." https://help.wodify.com/hc/en-us/articles/209427317-Deactivate-and-Reactivate-Clients (updated December 04, 2026)
   - "Once a client is deactivated, they will no longer be able to sign in to Wodify or log results against WODs." Same URL.
   - Neither article says what happens to invoices, payments or attendance after a full delete.
5. Deletion does not cancel. No statement found. Related: "Deactivating a client automatically makes their membership inactive." and "Inactive memberships cannot be restored." https://help.wodify.com/hc/en-us/articles/209427317-Deactivate-and-Reactivate-Clients
6. Who decides.
   - "As a processor, we will not delete our customer's client data without the consent of our customer (controller)." https://help.wodify.com/hc/en-us/articles/360005034834-Understand-Your-GDPR-Rights
   - "Prerequisite: Only inactive clients can be deleted." and "Your admin role may also need the appropriate permissions to delete clients." https://help.wodify.com/hc/en-us/articles/40160264419223-Delete-Client-Profiles
   - SNIPPET ONLY, privacy policy (403): Wodify "acts as a data processor on behalf of the Organization, which is the data controller for information processed through the Wodify Apps in connection with its members or clients". Search extract of https://wodify.com/privacy, which the extract dates "October 21, 2025".
7. How long. Addressed to gyms, GDPR: "You have one month to respond to a request." https://help.wodify.com/hc/en-us/articles/360005034834-Understand-Your-GDPR-Rights. No retention period found.
8. Reasons for keeping. NOT FOUND (privacy policy could not be opened).
9. Google Play Data safety (Wodify, com.wodify.client.prd, "Wodify Technologies"): "Data can't be deleted" and "The developer doesn't provide a way for you to request that your data be deleted". Shares name, email, address, phone. https://play.google.com/store/apps/datasafety?id=com.wodify.client.prd&hl=en

## PushPress

1. What it is, who holds the account. Gym software with a "PushPress Members" app. The member is an "End User" of a gym; the gym is the "Client" or "Subscriber".
   - "If you are a customer of a subscriber or a PushPress Member App user (“End User”), when you create an account on the PushPress Member App, we may ask for Personal Information…" https://www.pushpress.com/privacy-policy ("Updated July 11, 2025")
2. How a member deletes. Not in the app. Contact the gym:
   - "No, members cannot delete their own profiles directly in the PushPress system." http://help.pushpress.com/en/articles/3415630-frequently-asked-questions-about-the-members-app-by-pushpress ("Updated over 3 weeks ago")
   - "Contact your gym directly as the first step. The gym's admin team has the ability to manage account deletion requests." Same URL.
   - "For members no longer associated with a gym, contact the last gym you were linked with, as they typically handle account deletion requests." Same URL.
   - "Profile deletion can only be done by gym staff." and "Please contact them directly for removal of your information." https://help.pushpress.com/en/articles/3281785-how-to-use-the-pushpress-member-app
3. What is deleted. Not described for members. For gym staff: "The Delete Account button appears in the same Settings section on a member profile." and "This action is permanent and cannot be undone without help from PushPress Support." https://help.pushpress.com/en/articles/508541-how-to-manage-user-roles-in-pushpress-core
4. What is kept, by whom.
   - "PushPress can only remove payment information as long as there is not an active plan and/or outstanding payment due." http://help.pushpress.com/en/articles/3415630-frequently-asked-questions-about-the-members-app-by-pushpress
   - "Members are not able to delete their billing information on their own." and "This action can only be performed by the business staff." Same URL.
   - "We retain End User data for marketing purposes." https://www.pushpress.com/privacy-policy
   - "We retain aggregate and de-deidentified usage and operational statistics as PushPress owns such data." Same URL.
5. Deletion does not cancel. No statement about account deletion. Cancelling is also the gym's: "Membership cancellations can only be processed by gym staff." https://help.pushpress.com/en/articles/3281785-how-to-use-the-pushpress-member-app
6. Who decides.
   - "When offering services to its Clients, PushPress acts as a “service provider” under the CCPA." https://www.pushpress.com/privacy-policy
   - "Our receipt and collection of any consumer Personal Information is completed on behalf of our Clients in order for us to provide the Service." Same URL.
   - "Any requests for access or deletion of your Personal Information under the CCPA should be directed to the Client with whom you have a direct relationship." Same URL.
7. How long. No response time or grace period stated. For the gym's own data after it leaves: "…for a period of no greater than thirty (30) days following notice of termination." https://pushpress.com/gdpr (this URL shows the Terms of Service, "Effective as of July 31, 2025")
8. Reasons for keeping. "We will only retain Personal Information as long as necessary for the fulfillment of those purposes." https://www.pushpress.com/privacy-policy. From the terms: "PushPress may retain, but not display, distribute, or perform, server copies of your removed or deleted Content." https://pushpress.com/gdpr
9. Google Play Data safety (PushPress Members, com.pushpress.memberportal, "PushPress, Inc."): "Data can't be deleted" and "The developer doesn't provide a way for you to request that your data be deleted". The page also says "No data collected." https://play.google.com/store/apps/datasafety?id=com.pushpress.memberportal&hl=en_US. The App Store listing does not mention account deletion. https://apps.apple.com/us/app/pushpress-members/id1309909578

## WellnessLiving (Achieve member app)

1. What it is, who holds the account. Studio software with the "Achieve" client app. A person has a separate profile at each business; the delete step makes them pick one.
   - "Achieve (Basic) is our free WellnessLiving-branded consumer application." https://www.wellnessliving.com/privacy-policy/ ("Effective starting: December 15, 2026")
   - "Data Ownership: WellnessLiving does not manage client data or accounts directly. Each business using the platform has full control, which is why account deactivation requires contacting the business." https://help.wellnessliving.com/en/articles/9807170-wellnessliving-for-clients-faqs (updated October 20, 2025)
2. How a member deletes. In the app, per business:
   - "Open the Achieve Client App." "Navigate to My Profile." "Tap Settings." "Select Delete Account." "Choose the business you wish to remove your profile from." https://help.wellnessliving.com/en/articles/9807170-wellnessliving-for-clients-faqs
   - Or by email: "…please email us at privacy@wellnessliving.com with the subject "Data Request" and Your request in the body of the email along with Your Account details, we will then advise of next steps and timing." https://www.wellnessliving.com/privacy-policy/
   - Why it exists: "In adherence with section 5.1.1 of the Apple App Store Review Guidelines, your clients can now delete their client accounts with WellnessLiving businesses from the Achieve Client App." https://www.wellnessliving.com/blog/release-notes-august-2022-version-22-54 (page "Last Updated on 25 February, 2026")
3. What is deleted. The pages disagree, so both are recorded:
   - 2022 release note: "Deleting a client profile will remove that client's information from the associated business in WellnessLiving." https://www.wellnessliving.com/blog/release-notes-august-2022-version-22-54
   - Client FAQ: "Important Note: Deleting your account will remove your access to that business and prevent you from booking services through them in the future." https://help.wellnessliving.com/en/articles/9807170-wellnessliving-for-clients-faqs
   - Client FAQ: "Why Deactivation? Once you've had activity with a business, your profile cannot be permanently erased due to WellnessLiving's policies." and "Instead, a deactivated profile will no longer be active or accessible." Same URL.
   - Owner guide: "Deleted clients no longer appear anywhere in your business and all client data is permanently removed, but you can re-add them later if needed." https://help.wellnessliving.com/en/articles/9792533-deactivate-a-client ("Updated this week")
4. What is kept, by whom.
   - Past records under a placeholder: "The client's name is also replaced with Deleted Client #XXXXX so any past records remain accurate while keeping the client's identity private." https://help.wellnessliving.com/en/articles/9792533-deactivate-a-client
   - An audit entry: "When a client is deleted, the system records the staff member who performed the deletion, the client ID, the time the action occurred, and the related details in the Edit log." Same URL.
   - Deactivation keeps everything: "Deactivating a client temporarily hides their profile from your active client list while keeping all their data, purchases, and history intact." Same URL.
   - Saved cards are the business's to remove: "If you want to have your payment information removed from your profile, please contact the business that you have a profile with. The business can remove your information." https://help.wellnessliving.com/en/articles/9807170-wellnessliving-for-clients-faqs
   - "A provider may retain its clinical records where required by law." https://www.wellnessliving.com/privacy-policy/
5. Deletion does not cancel.
   - "Deletion of a WellnessLiving account does not automatically cancel a provider treatment relationship, an order or a separately accepted subscription." https://www.wellnessliving.com/privacy-policy/
   - Deletion is blocked while money or bookings are open: "Certain conditions can prevent client profiles from being deleted." The listed conditions: "The client has an outstanding account balance." "The client has an active payment plan." "The client has an active membership or upcoming booking." "The client pays for the transactions of a relationship." "The client is also a staff member." https://help.wellnessliving.com/en/articles/9792533-deactivate-a-client
6. Who decides.
   - "When We host or process a Customer's client, booking, membership or other records solely to provide that Customer's services, We act under the relevant agreement and lawful instructions…" https://www.wellnessliving.com/privacy-policy/
   - "A provider or Customer that controls a record may need to respond directly; We assist within our actual role and do not disclaim our own obligations." Same URL.
   - "Only staff with the Delete Client Profiles permission can delete client profiles." https://help.wellnessliving.com/en/articles/9792533-deactivate-a-client
   - "It's recommended to use deletion sparingly, while deactivation should be the preferred action for managing client profiles without impacting historical data." Same URL.
   - "Deletion is only allowed under specific circumstances, such as removing new profiles without activity or suspected spam/phishing profiles." Same URL.
7. How long.
   - "If You make a request, We will try our best to respond to You as soon as possible." https://www.wellnessliving.com/privacy-policy/
   - State-law section: "…within 45 days of receiving Your verifiable request." and "may be extended once by an additional 45 days when reasonably necessary and with prior notice". Same URL.
   - "Deleting a client profile can't be undone." https://help.wellnessliving.com/en/articles/9792533-deactivate-a-client. No grace period stated.
8. Reasons for keeping.
   - "We will retain and use Your Personal Data to the extent necessary to comply with our legal obligations … resolve disputes, and enforce our legal agreements and policies." https://www.wellnessliving.com/privacy-policy/
   - "…We may need to retain certain information when we have a legal obligation or lawful basis to do so." Same URL.
   - "Backup retention is limited to applicable legal exceptions, secure isolation and the normal deletion cycle, not indefinite reuse." Same URL.
9. Google Play Data safety (WellnessLiving Achieve, com.wellnessliving.achieve, "WellnessLiving"): "You can request that data be deleted" and "The developer provides a way for you to request that your data be deleted". No deletion URL shown in the text read. https://play.google.com/store/apps/datasafety?id=com.wellnessliving.achieve&hl=en_US

## Gymdesk

1. What it is, who holds the account. Gym and martial-arts software with a "Gymdesk - Members" app. Accounts are created by, and sit with, each gym:
   - "Member accounts are automatically created whenever someone is enrolled in a membership at your gym." https://docs.gymdesk.com/help/member-accounts
   - "Member accounts are the central hub for managing each person's relationship with your gym." Same URL. The page lists what the gym keeps there: memberships, attendance, billing and invoices, signed waivers and documents, notes.
2. How a member deletes. NOT FOUND in the app documentation; the member-app feature page has nothing on deletion. https://docs.gymdesk.com/en/help/docs/member-app-features. The privacy notice gives an email route to Gymdesk:
   - "You may request to exercise the rights above by reaching out to us:" followed by "Email: support @ gymdesk.com". https://gymdesk.com/page/privacy ("Last updated: October 6, 2026")
3. What is deleted. Not described. The right is stated as "The right to request that we delete your Personal Information that we have collected from or about you." https://gymdesk.com/page/privacy
4. What is kept, by whom.
   - Gym side: "Canceled: Members that had their account canceled. You can reactivate their account still." https://docs.gymdesk.com/en/help/docs/member-list
   - SNIPPET ONLY: staff can pick "Freeze, Cancel, Delete, Transfer" on a member, and bulk "Delete members: Delete selected members". Search extracts of https://docs.gymdesk.com/en/help/docs/members and https://docs.gymdesk.com/help/mass-member. Neither says what happens to payment or attendance records.
5. Deletion does not cancel. NOT FOUND.
6. Who decides. The notice does not describe gyms as controllers and does not tell members to contact their gym. It says: "Gymdesk and our affiliates may each process Personal Information as independent controllers." https://gymdesk.com/page/privacy
7. How long. No response time stated. "Gymdesk will retain your Personal Information for as long as needed to provide you with our Services." and "We are under no obligation to store Personal Information indefinitely." https://gymdesk.com/page/privacy
8. Reasons for keeping.
   - "…to comply with our legal obligations, including any applicable rules on statute of limitations, any relevant litigation, or regulatory investigations, to enable us to defend or bring potential legal claims, resolve disputes, enforce our agreements…" https://gymdesk.com/page/privacy
   - "Please note that we reserve the right to not delete your Personal Information if it is necessary to:" The list includes "complete the transaction for which the Personal Information was collected;" and "comply with an existing legal obligation; or". Same URL.
9. Google Play Data safety (Gymdesk - Members, com.gymdesk.mobile, "Gymdesk"): "Data can't be deleted" and "The developer doesn't provide a way for you to request that your data be deleted". https://play.google.com/store/apps/datasafety?id=com.gymdesk.mobile&hl=en_US

## Pike13

1. What it is, who holds the account. Studio and gym software with a "Pike13" client app. Profiles belong to each business: "They will still have an active profile with this business and recurring plans will remain on autopayment." (about a dependent removed from a family) https://help.pike13.com/hc/en-us/articles/39170048716941-Editing-your-Pike13-Profile
2. How a member deletes. No member route is published. The business deletes, under "Advanced Actions" then "Delete [client's name]'s profile". https://help.pike13.com/hc/en-us/articles/360045794031-How-do-I-remove-a-client-from-my-client-list. A person who writes to Pike13 is sent back to the business (point 6).
3. What is deleted.
   - "Pike13 permanently clears their personal information: name, email, address, phone, bio, birthdate, guardian name and email, and pronouns." https://help.pike13.com/hc/en-us/articles/360045794031-How-do-I-remove-a-client-from-my-client-list
   - "Values in the client's custom fields are cleared too, but the custom fields themselves stay in your settings." Same URL.
4. What is kept, by whom. The business keeps the history without the identity:
   - "Deleting a client removes their profile from your client list but their history remains in your Pike13 business reports and service attendance lists." Same URL.
   - "Names on past invoices and transactions stay as they were." Same URL.
   - "Wherever a deleted client still appears, such as on past rosters and reports, their name is replaced with their initials." Same URL.
   - "Because the client's personal data is erased during the delete, you will have to re-enter their name, address, etc." (on undoing a delete) Same URL.
5. Deletion does not cancel. Not stated for deletion. For hiding a client: "Hiding a client does not stop billing the client, nor does it cancel their registration in future appointments, classes, and courses." and "To stop that client's billing process, cancel each of their plans and passes." Same URL. The article does not say what happens to active plans or unpaid invoices on delete.
6. Who decides.
   - "In these circumstances, Pike13 is acting as a data processor and our business customers remain the data controller in respect of personal information they provide to us." https://www.pike13.com/policies/security-privacy-policy ("LAST UPDATED: 14 NOVEMBER 2025")
   - "…we therefore act in accordance with the instructions of such customers regarding the collection, processing, storage, deletion and transfer of customer information…" Same URL.
   - "Where Pike13 is acting as a data processor, we will refer any request from an individual for access to personal information, which we hold about them to our customer." and "We will not respond directly to the request." Same URL.
   - Who may delete in the business: Primary Owner, Owner and Manager roles; Staff and Limited Staff cannot (paraphrase of the help article).
7. How long.
   - "We try to respond to all legitimate requests within one month." https://www.pike13.com/policies/security-privacy-policy (applies where Pike13 is the controller)
   - "We will retain personal information which we process on behalf of our customers for as long as needed to provide services and products to our customers and in accordance with any agreement in place with our customers." Same URL.
   - "If the deletion can't be completed, nothing is cleared." https://help.pike13.com/hc/en-us/articles/360045794031-How-do-I-remove-a-client-from-my-client-list
8. Reasons for keeping.
   - "Your information may be retained for as long as necessary to fulfill the purposes we collected it for, including for the purposes of satisfying any legal, accounting, or reporting requirement." https://www.pike13.com/policies/security-privacy-policy
   - "Note that we may refuse a request for erasure, for example, where the processing is necessary to comply with a legal obligation or necessary for the establishment, exercise or defense of legal claims." Same URL.
9. Google Play Data safety (Pike13, com.pikethirteen.client.pickerapp, "Pike13 Inc"): "Data can't be deleted" and "The developer doesn't provide a way for you to request that your data be deleted". https://play.google.com/store/apps/datasafety?id=com.pikethirteen.client.pickerapp&hl=en_US

## TeamUp (a DaySmart company)

1. What it is, who holds the account. Class-booking and membership software with a member booking app. Two layers: one app login, and a separate customer account at each business.
   - "Each business acts as the data controller for the information they collect and manage within TeamUp, and they are responsible for handling data deletion requests in line with their legal and regulatory obligations." https://support.goteamup.com/en/articles/13715199-how-to-get-support (dated May 14, 2026)
2. How a member deletes.
   - In the app (New Member Booking App, ☰ menu, Settings): the settings list ends "…and find the option to delete your account." https://support.goteamup.com/en/articles/9327412-app-the-menu (dated January 14, 2026)
   - For the business's record, ask the business: "Our Support team is unable to delete customer accounts on a business's behalf." https://support.goteamup.com/en/articles/14998572-how-to-delete-your-account-with-a-gym-or-studio (dated October 19, 2026). The request should give full name, account email and a clear request to delete (paraphrase).
3. What is deleted.
   - By the app button, the login only: "If you delete your account from within the App Settings, this action will only delete your app login credentials, and it will not delete your account with any gym/studio you're a registered customer of." https://support.goteamup.com/en/articles/9327412-app-the-menu
   - By the business: "Deleting a customer permanently removes their profile from your account, along with their failed payments, upcoming event registrations, and active memberships." https://support.goteamup.com/deleting-a-customer-profile ("Updated over 2 weeks ago")
   - "Not from your dashboard, as the profile and its payment history are gone." (answer to whether a deleted customer can be refunded) Same URL.
4. What is kept, by whom.
   - Everything, until the business acts: "If you would like your personal data deleted from a gym or studio's records when you close your TeamUp account, you will need to contact the business you attend classes directly." https://support.goteamup.com/en/articles/13715199-how-to-get-support
   - After the business deletes: "Afterwards, feeds show "Deleted Customer" in place of their name, because the customer's name has been removed from the system." https://support.goteamup.com/deleting-a-customer-profile
   - The payment processor still has the payment: "You can still issue the refund from your account with the payment processor, such as Stripe or GoCardless." Same URL.
   - "TeamUp may retain, but not display, distribute, or perform, server copies of User Content that have been removed or deleted." https://goteamup.com/company/terms ("last revised on February 14, 2023")
5. Deletion does not cancel, and money owed blocks deletion.
   - "A customer profile cannot be deleted while it has pending payments, because the customer could still owe you money." https://support.goteamup.com/deleting-a-customer-profile
   - "The most common reason is a pending payment on their account, which blocks deletion so that money owed to you is not lost." Same URL.
   - "If you have an active recurring membership, it is removed when the business deletes your account." https://support.goteamup.com/en/articles/14998572-how-to-delete-your-account-with-a-gym-or-studio
   - "To avoid a payment being taken in the meantime, we recommend cancelling your recurring membership first where possible, either yourself from your account or by asking the business to do it." Same URL.
   - "If you have already been charged for an upcoming period, refunds are decided by the business under its own policies, so raise any refund request with them directly." Same URL.
   - "Authorization to charge your chosen payment method will remain in effect until you cancel or modify your preferences." https://goteamup.com/company/terms
6. Who decides.
   - "TeamUp cannot delete or remove your data from a business's account on their behalf." https://support.goteamup.com/en/articles/13715199-how-to-get-support
   - "For privacy and security reasons, TeamUp Support cannot edit or override customer information on behalf of a business." Same URL.
   - "We are each independent "data controllers" for the data related to customers, and so we each have our own separate responsibilities for ensuring that payer data is protected legally and technically." https://goteamup.com/company/terms
   - Parent company policy: "…a person engaging with one of our customers, then your interactions with respect to that customer (including any associated Personal Information) are controlled by that customer and we act as a Processor on their behalf." https://www.daysmart.com/privacy-policy/ (last updated "November 18th, 2026"; goteamup.com/company/privacy redirects here)
   - "If we act as “Processor” with respect to your Personal Information, we will communicate your request to the appropriate data controller." Same URL.
7. How long. No response time stated. "Deleting a customer cannot be undone." https://support.goteamup.com/deleting-a-customer-profile. If the business does not reply, TeamUp Support will ask it to (paraphrase of the delete-account article).
8. Reasons for keeping.
   - "…we retain and delete Personal Information in compliance with the terms of any applicable data processing agreement or otherwise at the direction of any controller of such Personal Information," https://www.daysmart.com/privacy-policy/
   - Kept after the account ends only as needed: "To respond to any questions, complaints or claims made by you or on your behalf;" "To show that we treated you fairly; or" "To keep records required by law." Same URL.
   - "When it is no longer necessary to retain your Personal Information, we will delete or anonymize it." Same URL.
9. Google Play Data safety (TeamUp Member Booking, teamup.customer.v2, "TeamUp Sports"): "You can request that data be deleted". No deletion URL shown in the text read. Collected: name, email, crash logs, diagnostics. https://play.google.com/store/apps/datasafety?id=teamup.customer.v2

## Virtuagym

COULD NOT OPEN. The privacy statement and the support article both load as an empty "Loading" screen.
- https://support.virtuagym.com/s/privacy-statement?language=en_US (virtuagym.com/virtuagym-privacy, sales.digifit.eu/software/en/privacy-statement and business.virtuagym.com/privacy-statement all redirect here)
- https://support.virtuagym.com/s/article/I-would-like-to-delete-my-account

SNIPPET ONLY, from search extracts of those two pages; none of this was read on the pages:
2. A removal link, with the club as a blocker: "If you get an error, get in touch with your sport facility, because your account is still linked to them."
3. "Upon your request to terminate your account, we will deactivate or delete your account and information from our active databases."
7. "No purpose in this notice will require us keeping your personal information for longer than the period of time in which users have an account with us."
8. Data kept longer only where "required or permitted by law (such as tax, accounting, or other legal requirements)."
Points 1, 4, 5, 6 and 9: NOT FOUND.

## GymMaster

1. What it is, who holds the account. Gym software from Treshna Enterprises (New Zealand) with a "GymMaster Member Portal" app. The app policy covers "how we treat personal information collected by facilities and their members via our mobile applications." and names the vendor as controller: "Controller for the purposes of GDPR:" "Treshna Enterprises". https://www.gymmaster.com/members-app-privacy-policy (no policy date; footer "2026 © Treshna Enterprises Ltd.")
2. How a member deletes. In the app, as a request: "You can initiate a deletion request directly within the Members App by navigating to Settings > Account > Request Account Deletion, or by emailing our support team at support [at] gymmaster.com." Same URL.
3. What is deleted. "You have the right to ask for a copy of any personal information we hold about you, and to ask for it to be deleted from our records." Same URL. Nothing more specific.
4. What is kept, by whom. "Retention Period: We retain your personal and health data for as long as you have an active membership." Same URL. The page does not say what the club keeps or sees afterwards. No gym-owner article on handling these requests was found.
5. Deletion does not cancel. NOT FOUND. The retention sentence ties data to "an active membership" but says nothing about money owed.
6. Who decides. Not stated. The path is named "Request Account Deletion", which implies someone acts on it; the page does not say who. It does not tell members to contact their club.
7. How long. "Following a deletion request or membership termination, we may retain your data for a period of up to 8 weeks in our secure backups for legal and administrative purposes before it is permanently purged." Same URL. No response time stated.
8. Reasons for keeping. "for legal and administrative purposes" (backups only). Same URL.
9. Google Play Data safety (GymMaster Member Portal, com.treshna.memberportal, "GymMaster"): "You can request that data be deleted" and "The developer provides a way for you to request that your data be deleted". No deletion URL shown in the text read. https://play.google.com/store/apps/datasafety?id=com.treshna.memberportal&hl=en_US

## Exercise.com (Daxko)

1. What it is. Trainer and gym software, now a Daxko brand; covered by the Daxko privacy policy quoted under Zen Planner, which names "Exercise.com". https://www.daxko.com/company/privacy-policy
2. How a member deletes. The support page titled for account deletion has no instructions today, only "Contact support via this link and we'll get your questions answered!" https://www.exercise.com/support/delete-account (posted and updated September 10, 2020). The GDPR help page is the same. https://www.exercise.com/support/gdpr-help (updated June 6, 2025)
   - SNIPPET ONLY, from a search extract of that support page: "NOTE: You will not see this link if you have an active subscription." and "Once confirmed, your Exercise.com account will be deleted. You will no longer have access to your account, including any purchases."
3 to 8. As the Daxko policy under Zen Planner. Nothing specific to Exercise.com found.
9. Not checked.

## ClubReady

COULD NOT OPEN (403 or 404) at every URL tried:
- https://www.clubready.club/privacy-policy-html/
- https://www.clubready.club/wp-content/uploads/2023/04/CR-Privacy-Policy-2020.pdf
- https://www.clubready.club/faq/
- https://www.clubready.com/privacy-policy

Unverified lead only. A search summary of the first two pages reported, in paraphrase with no exact wording: ClubReady acts as a processor for its subscriber clubs for much member data; members are told to send deletion requests to the club; account holders may also use account settings or a privacy email; deletion can be refused where law requires retention. None of this was read on a page.

## Daxko / Club Automation member apps

1. What they are. Daxko brands for YMCAs and health clubs. Both are named in the Daxko privacy policy, so points 2 to 8 under Zen Planner apply as published. https://www.daxko.com/company/privacy-policy
2. NOT FOUND: any page about deleting an account in the Daxko or Club Automation member apps.
6. That US policy does not call clubs controllers and does not tell members to contact their club. The only such wording found is the GDPR-policy snippet under Zen Planner.
9. Not checked.

## Other companies found along the way (not on the list)

### ClubRight (UK gym software)

The clearest gym-owner article found. https://help.clubright.co.uk/en/articles/15550430-handling-member-data-requests-deletion-and-data-export-gdpr (updated 22 December 2026; UK, GDPR context)
- In the app: My Profile, bottom of personal details, "Delete my account"; the profile then shows "Account is pending deletion." The member keeps using the app.
- "This is a request to your club, not an automatic action: nothing is deleted until you action it."
- "ClubRight does not delete or release member data automatically on your behalf."
- "A deletion request does not cancel the member's membership or stop their payments, and cancelling a membership does not delete a member's data."
- "Anyone who still has a membership can't be deleted until it's cancelled."
- "…one that's set to cancel and hasn't reached its end date yet does, so if they owe money on it, take the payment first."
- "Deleting a member removes them from your club and redacts their personal data, while their payment history is kept for your records."
- "Payments and till sales from before you delete a member are kept, so money you've already taken stays in your revenue and payment reports…"
- "…their name is kept, but their photo is removed straight away, and their contact details, address, date of birth and notes are cleared overnight."
- Task shown to the club: "Please delete this member account within the next 30 days and confirm the deletion with the member."
- "We are not legal professionals, so if you are unsure of your obligations, take your own legal advice."

### Glofox (ABC Fitness)

https://glofox.com/legal/end-user-account-deletion/ (no date; footer "© 2026 ABC Fitness Solutions, LLC or its affiliates.")
- In the app: "Open the Member app." "Navigate to Your profile." "Tap the Edit icon located in the top right corner." "Scroll down to find the “Delete account” option." "Confirm your choice by tapping “Delete my account.”"
- "Your account deletion request will then be automatically sent to your gym/studio's Admin team for processing."
- "Please be aware that if you have an active or future subscription with the studio/gym, it must be canceled prior to account deletion."
- "The deletion of your account will also include the removal of all associated personal data, in compliance with our data retention policies and applicable laws."
- "If certain data needs to be retained for legal reasons, such as security, fraud prevention, or regulatory compliance, we will inform you accordingly."
- A web form and an email route exist for people who cannot use the app (paraphrase).
- SNIPPET ONLY, studio-side help article (403): "Until the account deletion process is completed the members will stay logged-in and will be able to access their account and use the app." and the delete option "is required to ensure the App remains available on the Apple & Play store." Search extract of https://support.glofox.com/hc/en-us/articles/46433417176596-How-can-a-member-delete-their-profile-in-the-Member-App

### PerfectGym

SNIPPET ONLY (help centre returns 403): "Deleting the account from the mobile app DOES NOT result in deleting user's data from the club database. The controller of the member's personal data is the club." Search extract of https://help.perfectgym.com/hc/en-001/articles/39318423332113-How-to-delete-Account-from-Mobile-App

### Mindbody

SNIPPET ONLY (support site would not load): some details "need to remain on file for financial or record-keeping purposes"; a request to delete a profile at one business must be reviewed by the owner "within 14 days"; client profiles "cannot be permanently deleted from your site in order to maintain accurate records." Search extract of https://support.mindbodyonline.com/s/article/How-do-I-manage-my-data?language=en_US

## Google Play "Data safety" at a glance

| App | Package | Deletion line shown |
|---|---|---|
| Zen Planner Member App | com.zenplanner.memberapp | "Data can't be deleted" |
| Wodify | com.wodify.client.prd | "Data can't be deleted" |
| PushPress Members | com.pushpress.memberportal | "Data can't be deleted" |
| Gymdesk - Members | com.gymdesk.mobile | "Data can't be deleted" |
| Pike13 | com.pikethirteen.client.pickerapp | "Data can't be deleted" |
| WellnessLiving Achieve | com.wellnessliving.achieve | "You can request that data be deleted" |
| GymMaster Member Portal | com.treshna.memberportal | "You can request that data be deleted" |
| TeamUp Member Booking | teamup.customer.v2 | "You can request that data be deleted" |

No page showed a deletion web address in the text that could be read. That may be a limit of the reader, so check the three "can request" listings in a browser before relying on it.

## Could not verify

- Zen Planner, in-app deletion: no help article, store text or policy found that describes one. The Zen Planner help centre (help.daxko.com and daxkoneworg.my.site.com) loads as a blank "Loading" screen, so its articles on cancelling memberships and alumni status are SNIPPET ONLY.
- Daxko documents that are PDFs and could not be read as text: the GDPR privacy policy (https://zenplanner.com/gdpr-policy, redirects to a PDF on uploads-ssl.webflow.com), the Boutique Market MSA (https://zenplanner.com/terms-of-use/, redirects to https://www.daxko.com/Daxko_MSA_Boutique_Market_06162026.pdf) and https://daxko.com/service-agreement. The fetch tool saved copies in its own tool-results folder outside the repo; they were not opened, under the repo-only rule. These are the most likely place for Daxko's written "requests go to the customer" and data-return clauses.
- Wodify privacy policy: 403 at https://wodify.com/privacy, https://www.wodify.com/privacy and https://www.wodify.com/privacy-policy. Whether the Wodify app has a delete button: not found.
- PushPress: the public page https://pushpress.com/member-app-faq (and www.) returned 404; https://help.pushpress.com/en/articles/11604732-pushpress-terms-of-service-privacy-policy returned 404. A search extract of that article said users can delete their account "by contacting customer support" and that gym membership is separate from account deletion; not verified. A gym-hosted policy page (https://psp3.pushpress.com/open/policy/privacypolicy) returned no text.
- WellnessLiving: what a business sees after a client uses Delete Account in Achieve, and whether the app delete is stopped by the same blockers as the staff delete. The three WellnessLiving pages do not agree (see point 3). The "soft and hard delete" in release 25.70 is announced but not explained on the pages found.
- Gymdesk: any member-facing deletion path, and what a staff "Delete" does to payments and attendance. Note: a GitHub project named cordel-app/gymdesk appeared in search; it is a different product and was not used.
- Pike13: https://pike13.com/terms-and-conditions and https://profit.pike13.com/support/privacy returned 403. A search extract said the business's data need not be kept more than 30 days after termination; not verified. What happens to active plans or unpaid invoices when a client is deleted: not stated.
- GymMaster: who processes an in-app deletion request and what the club retains. No policy date shown.
- Virtuagym, ClubReady: nothing could be opened (see their sections).
- Exercise.com, Club Automation, Daxko member apps: no app-specific deletion page found.
- PerfectGym, Glofox support, Mindbody support, Hapana, Xoda: 403, 404 or blank pages.
- No vendor page states a number of years for keeping payment records, or cites a tax law.
- web.archive.org is not reachable with this tool, so no archived copies were used.

## Sources

Read today:
- https://www.daxko.com/company/privacy-policy
- https://www.zenplanner.com/mobile-app-terms-of-use
- https://zenplanner.com/education-2/teaching-new-members-how-to-use-zen-planner
- https://help.wodify.com/hc/en-us/articles/360005034834-Understand-Your-GDPR-Rights
- https://help.wodify.com/hc/en-us/articles/40160264419223-Delete-Client-Profiles
- https://help.wodify.com/hc/en-us/articles/209427317-Deactivate-and-Reactivate-Clients
- https://help.wodify.com/hc/en-us/articles/360005037974-GDPR-What-personal-data-does-Wodify-collect
- https://apps.apple.com/us/app/wodify/id1563729830
- https://www.pushpress.com/privacy-policy
- http://help.pushpress.com/en/articles/3415630-frequently-asked-questions-about-the-members-app-by-pushpress
- https://help.pushpress.com/en/articles/3281785-how-to-use-the-pushpress-member-app
- https://help.pushpress.com/en/articles/508541-how-to-manage-user-roles-in-pushpress-core
- https://pushpress.com/gdpr
- https://apps.apple.com/us/app/pushpress-members/id1309909578
- https://www.wellnessliving.com/privacy-policy/
- https://help.wellnessliving.com/en/articles/9807170-wellnessliving-for-clients-faqs
- https://help.wellnessliving.com/en/articles/9792533-deactivate-a-client
- https://www.wellnessliving.com/blog/release-notes-august-2022-version-22-54
- https://gymdesk.com/page/privacy
- https://docs.gymdesk.com/help/member-accounts
- https://docs.gymdesk.com/en/help/docs/members
- https://docs.gymdesk.com/en/help/docs/member-list
- https://docs.gymdesk.com/en/help/docs/member-app-features
- https://www.pike13.com/policies/security-privacy-policy
- https://help.pike13.com/hc/en-us/articles/360045794031-How-do-I-remove-a-client-from-my-client-list
- https://help.pike13.com/hc/en-us/articles/39170048716941-Editing-your-Pike13-Profile
- https://support.goteamup.com/en/articles/14998572-how-to-delete-your-account-with-a-gym-or-studio
- https://support.goteamup.com/en/articles/13715199-how-to-get-support
- https://support.goteamup.com/en/articles/9327412-app-the-menu
- https://support.goteamup.com/deleting-a-customer-profile
- https://goteamup.com/company/terms
- https://www.daysmart.com/privacy-policy/
- https://www.gymmaster.com/members-app-privacy-policy
- https://www.exercise.com/support/delete-account
- https://www.exercise.com/support/gdpr-help
- https://www.exercise.com/support/?p=263
- https://glofox.com/legal/end-user-account-deletion/
- https://help.clubright.co.uk/en/articles/15550430-handling-member-data-requests-deletion-and-data-export-gdpr
- https://help.clubright.co.uk/en/articles/6414300-customer-deletion-request
- https://play.google.com/store/apps/datasafety?id=com.zenplanner.memberapp&hl=en_US
- https://play.google.com/store/apps/datasafety?id=com.wodify.client.prd&hl=en
- https://play.google.com/store/apps/datasafety?id=com.pushpress.memberportal&hl=en_US
- https://play.google.com/store/apps/datasafety?id=com.gymdesk.mobile&hl=en_US
- https://play.google.com/store/apps/datasafety?id=com.pikethirteen.client.pickerapp&hl=en_US
- https://play.google.com/store/apps/datasafety?id=com.wellnessliving.achieve&hl=en_US
- https://play.google.com/store/apps/datasafety?id=com.treshna.memberportal&hl=en_US
- https://play.google.com/store/apps/datasafety?id=teamup.customer.v2

Tried and not readable (403, 404, blank page, or PDF without text):
- https://wodify.com/privacy, https://www.wodify.com/privacy, https://www.wodify.com/privacy-policy
- https://pushpress.com/member-app-faq, https://www.pushpress.com/member-app-faq
- https://help.pushpress.com/en/articles/11604732-pushpress-terms-of-service-privacy-policy
- https://psp3.pushpress.com/open/policy/privacypolicy
- https://zenplanner.com/terms-of-use/ and https://www.daxko.com/Daxko_MSA_Boutique_Market_06162026.pdf
- https://zenplanner.com/gdpr-policy and its PDF on uploads-ssl.webflow.com
- https://daxko.com/service-agreement, https://www.daxko.com/legal/daxko-master-service-agreement-old
- https://daxkoneworg.my.site.com/ZenPlanner/s/article/ZEN-PLANNER-How-do-I-Cancel-a-Membership
- https://help.daxko.com/s/article/ZEN-PLANNER-How-Do-I-Give-Members-Access-to-Zen-Planner
- https://pike13.com/terms-and-conditions, https://profit.pike13.com/support/privacy
- https://support.virtuagym.com/s/privacy-statement?language=en_US, https://support.virtuagym.com/s/article/I-would-like-to-delete-my-account, https://virtuagym.com/privacy
- https://www.clubready.club/privacy-policy-html/, https://www.clubready.club/wp-content/uploads/2023/04/CR-Privacy-Policy-2020.pdf, https://www.clubready.club/faq/, https://www.clubready.com/privacy-policy
- https://support.glofox.com/hc/en-us/articles/46433417176596-How-can-a-member-delete-their-profile-in-the-Member-App
- https://support.glofox.com/hc/en-us/articles/46432879467284-How-to-Delete-a-Member-or-Lead
- https://help.perfectgym.com/hc/en-001/articles/39318423332113-How-to-delete-Account-from-Mobile-App
- https://help.perfectgym.com/hc/en-001/articles/39318656886289-How-to-delete-an-account-from-Pro-App
- https://support.mindbodyonline.com/s/article/How-do-I-manage-my-data?language=en_US
- https://support.hapana.com/kb/article/15-requesting-deletion-of-data-as-a-member
- https://xoda.crunch.help/en/member-app/removing-your-account
- https://play.google.com/store/apps/datasafety?id=com.wodify.wodifyclient, ?id=com.pushpress.members, ?id=com.gymmaster.member (wrong package names, 404)
- https://play.google.com/store/apps/details?id=com.wellnessliving.achieve&hl=en_US (page text cut off)
- https://web.archive.org (blocked for this tool)
