# Fitness and studio booking platforms

Research date: 2026-12-24. Question: when a member deletes their account in a studio or gym app, what happens to the business's records about that member?

How to read these notes:

- Every quote was read today through the web fetch tool, which returns extracted text and splits long sentences. Where two halves of one sentence were returned separately they are joined here, so punctuation at the join may differ slightly from the page. Check the page before reusing a quote in public copy.
- **[snippet]** marks wording that came only from a search-result summary because the page itself would not open. Treat it as a pointer, not as a verified quote.
- NOT FOUND means I looked and the company's pages did not say. COULD NOT OPEN means the page exists but returned an error.

## Summary

1. Two account models exist. Platform-held accounts span many businesses (Mindbody, ClassPass, Arketa, Momence). Per-business accounts live inside one studio's database (Mariana Tek, Glofox, Walla, Hapana, ABC Ignite).
2. In every business-run platform, the in-app "delete account" button sends a request. The business, named as the controller, decides. The platform says it is a processor and stays out of it.
3. Deletion is blocked or deferred while the member has an active membership, upcoming bookings, or an unpaid balance (Mariana Tek, Hapana, Glofox, Walla, Mindbody's guidance to businesses).
4. The business's records survive. Personal fields are removed or anonymised; reporting, payment and booking records stay (Mariana Tek, Hapana, Arketa, Mindbody).
5. Stated reasons for keeping data: legal obligations, transaction records, accounting, disputes, statutes of limitations, fraud prevention. Arketa gives a number: "Financial data — typically 7 years".
6. Stated timings: ClassPass 30 days; Mindbody up to 10 business days [snippet]; Walla and Hapana give the business 30 days; ABC one month.
7. Clearest example 1, Walla: "You have the right to delay or deny deletion based on billing status or contract terms."
8. Clearest example 2, Hapana: "It will be your business that decides when and if you will honour their request."
9. Clearest example 3, Mariana Tek: "Once an account is removed, all reporting data, including the customer's name, remains intact".
10. Money owed: Mindbody's consumer terms say termination "does not relieve you of any obligations to pay any fees or costs accrued prior to the termination".

## Mindbody (and Booker)

Pages read: Privacy Policy ("Last updated: December 16, 2026"), Consumer Agreement ("Last updated: July 01, 2025"), Privacy Annex for Mindbody Services (last updated December 16, 2026), Google Play Data safety. The support-centre articles are JavaScript pages that COULD NOT OPEN; their wording below is [snippet] only.

1. **What it is, who holds the account.** A platform that businesses ("Subscribers") use to run clients, plus the consumer Mindbody app and branded studio apps. There are two layers: a Mindbody account held by Mindbody, and a client profile held by each business.
   - "Mindbody shall act as your Processor when processing Personal Information that is considered Your Data." "Mindbody shall act as an independent Controller of Consumer Identity Data and Mindbody Data." https://www.mindbodyonline.com/terms-of-service/privacy-annex
   - Consumer Identity Data is defined as "Personal Information associated with a Mindbody Account that Mindbody processes as an independent Controller." https://www.mindbodyonline.com/terms-of-service/privacy-annex
   - The Privacy Policy defines an "End User" as any individual who interacts with the Mindbody Services and a "Subscriber" as a business that uses the software (paraphrase). https://www.mindbodyonline.com/legal/privacy-policy

2. **How a member deletes.** In the app, or by a support request, or by email.
   - "you can terminate your Mindbody App Account by selecting "Delete your account" within the Profile Settings within the Mindbody App or by submitting a request to terminate" (the link goes to https://support.mindbody.io/s/contactsupport?language=en_US). https://www.mindbodyonline.com/consumer-agreement
   - "you may submit a request through the Mindbody Services themselves or contact us at" [address hidden in page text] "with the subject line "Data Subject Request"." https://www.mindbodyonline.com/legal/privacy-policy
   - [snippet] "Select this option to request the deletion of all your identifiable information. In the Mindbody app, Mindbody web app, and branded app, this option is called Delete my account." https://support.mindbodyonline.com/s/article/How-do-I-manage-my-data?language=en_US
   - [snippet] On iOS the option sits under More in Settings and sends "a request to have your Mindbody app account and associated profile data deleted"; on Android it is under Data Preferences. https://support.mindbody.io/s/article/Settings-screen-Mindbody-Marketplace-app?language=en_US
   - [snippet] If the person can't sign in, they ask Mindbody consumer support to open a case and give the account email. Same article as above.

3. **What is deleted.**
   - [snippet] "all your identifiable information"; once approved the account and login are removed. https://support.mindbodyonline.com/s/article/How-do-I-manage-my-data?language=en_US
   - After termination Mindbody says "we reserve the right (but have no obligation) to delete all of your information and account data stored on our servers". https://www.mindbodyonline.com/consumer-agreement

4. **What is kept, and by whom.**
   - Mindbody: "For example, we may need to retain Personal Information for recordkeeping purposes, to complete a transaction you initiated, or for compliance with legal obligations." https://www.mindbodyonline.com/legal/privacy-policy
   - Mindbody: "We may also retain residual information to demonstrate that we have fulfilled your request." https://www.mindbodyonline.com/legal/privacy-policy
   - [snippet] The consumer support article says "some details need to remain on file for financial or record-keeping purposes". https://support.mindbodyonline.com/s/article/How-do-I-manage-my-data?language=en_US
   - [snippet] The business: "In order to maintain accurate records, client profiles cannot be permanently deleted from your site." https://support.mindbodyonline.com/s/article/210141166-Can-I-delete-a-client-through-the-app?language=en_US
   - [snippet] The business: "Mindbody does not delete the profile or its information. Clients cannot be permanently deleted from any Mindbody site, but you can hide their profile by deactivating it." https://support.mindbodyonline.com/s/article/203257863-How-do-I-delete-deactivate-a-client?language=en_US
   - [snippet] Profiles are deactivated automatically 24 months after the last booking. Same article.

5. **Deleting does not cancel what is owed.**
   - "Any termination of this Agreement does not relieve you of any obligations to pay any fees or costs accrued prior to the termination and any other amounts owed by you as provided in this Agreement." https://www.mindbodyonline.com/consumer-agreement
   - "Third-party merchants, including Mindbody Subscribers, and not Mindbody, provide those goods and services." https://www.mindbodyonline.com/consumer-agreement
   - "MINDBODY WILL NOT BE A PARTY TO OR IN ANY WAY MONITOR ANY TRANSACTION BETWEEN YOU AND THIRD-PARTY PROVIDERS OF PRODUCTS OR SERVICES." https://www.mindbodyonline.com/consumer-agreement
   - [snippet] Before approving an erasure, businesses are told to check and settle "upcoming visits, outstanding account balances or unpaid visits, active contracts, or documents you need for your records". https://support.mindbodyonline.com/s/article/Data-Privacy-screen?language=en_US
   - [snippet] Mindbody recommends the business deny a request when the client has a non-zero account balance, an upcoming visit, a visit in the last 90 days, an unused gift card or one redeemed in the last 5 years, usable pricing options, or a membership that has not run its first autopay. Same article.

6. **Who decides.**
   - "Moreover, where you are an End User, Mindbody may need to forward your request and refer you to your Subscriber who may be better placed to address your request." https://www.mindbodyonline.com/legal/privacy-policy
   - "Please contact the Subscriber you interact with directly for more information on that Subscriber's privacy practices." https://www.mindbodyonline.com/legal/privacy-policy
   - "This Privacy Policy does not address, and we are not responsible for, the privacy, information or other practices of any third parties, including our Subscribers" https://www.mindbodyonline.com/legal/privacy-policy
   - To the business: "You are responsible for complying with the obligations of a Controller under Applicable Data Protection Laws." https://www.mindbodyonline.com/terms-of-service/privacy-annex
   - To the business: "Mindbody may refer such request and individual to you directly" https://www.mindbodyonline.com/terms-of-service/privacy-annex
   - [snippet] "You can view, approve, or deny all pending Erasure requests directly from your Mindbody software." Path: Settings > Clients > Data Privacy; needs the "Manage data privacy requests" permission. https://support.mindbodyonline.com/s/article/Data-Privacy-screen?language=en_US

7. **Timing.**
   - [snippet] Deleting the Mindbody account "can take up to 10 business days". https://support.mindbodyonline.com/s/article/How-do-I-manage-my-data?language=en_US
   - [snippet] For a profile with a business, the owner "needs to review and approve or deny your request within 14 days. Once approved, their response is forwarded to Mindbody for processing." Same article.
   - "We will respond to your request consistent with applicable law." https://www.mindbodyonline.com/legal/privacy-policy
   - No fixed retention period is stated. No grace or waiting period is stated.

8. **Reasons for keeping data** (the three retention criteria).
   - "The length of time we have an ongoing relationship with you and provide the Mindbody Services to you (for example, for as long as you have an account with us or keep using the Mindbody Services);" https://www.mindbodyonline.com/legal/privacy-policy
   - "Whether there is a legal obligation to which we are subject (for example, certain laws require us to keep records of your transactions for a certain period of time before we can delete them); or" https://www.mindbodyonline.com/legal/privacy-policy
   - "Whether retention is advisable in light of our legal position (such as in regard to applicable statutes of limitations, litigation or regulatory investigations)." https://www.mindbodyonline.com/legal/privacy-policy

9. **Google Play Data safety** (app "Mindbody: Fitness & Wellness", developer "MINDBODY Inc", package com.mindbodyonline.connect).
   - "You can request that data be deleted" and "The developer provides a way for you to request that your data be deleted". No separate deletion link is shown; the page links only to the privacy policy. Collected data includes name, email, phone, user IDs and purchase history. https://play.google.com/store/apps/datasafety?id=com.mindbodyonline.connect&hl=en_US

**Booker** (Mindbody's salon and spa product). Page COULD NOT OPEN; [snippet] only.
   - [snippet] "Deleting a customer permanently removes their contact information, payment information, and documents." "Once an Admin processes a customer's delete request, the customer's profile can't be recovered." Past orders stay in the business's records (paraphrase of the snippet). The selected admin is notified and deletes the account manually. https://support.mindbodyonline.com/s/article/How-do-I-delete-a-customer?language=en_US

## ClassPass

Pages read: two help-centre articles (through the help centre's public article API) and Google Play Data safety. The privacy policy and terms COULD NOT OPEN (HTTP 403).

1. **What it is, who holds the account.** A consumer subscription app for booking classes at many venues. The account, credits and membership are with ClassPass; both cancellation and deletion are handled by ClassPass. https://help.classpass.com/hc/en-us/articles/204578119-How-do-I-cancel-my-ClassPass-membership

2. **How a member deletes.** A contact form. No in-app delete path was found.
   - "You can request for personal data associated with your account to be deleted at any time from by contacting us here with your account details." The link is https://classpass.com/contact?type=account_deletion. https://help.classpass.com/hc/en-us/articles/4412815891853-How-do-I-request-to-have-my-data-deleted-from-ClassPass
   - [snippet] "You may delete your personal information by contacting us as explained in the "How to Contact Us" section below." https://classpass.com/privacy/usa

3. **What is deleted.**
   - "Upon confirmation, we will permanently erase the personal data associated with your account" https://help.classpass.com/hc/en-us/articles/4412815891853-How-do-I-request-to-have-my-data-deleted-from-ClassPass

4. **What is kept, and by whom.**
   - "with the exception of information that we may maintain subject to applicable laws, within 30 days." https://help.classpass.com/hc/en-us/articles/4412815891853-How-do-I-request-to-have-my-data-deleted-from-ClassPass
   - [snippet] "When we have no ongoing legitimate business need to process your personal information, we will either delete or anonymize it" or, where that is not possible (backups), store it securely and isolate it until deletion is possible. https://classpass.com/privacy/usa
   - What partner venues keep about a ClassPass visitor after deletion: NOT FOUND.

5. **Deleting versus cancelling.** The two are separate articles and separate actions. No sentence linking deletion to fees owed was found.
   - Cancel in the app: "Tap Profile on the bottom right of your screen." "Select Settings." "Under Billing select the Cancel my membership link." https://help.classpass.com/hc/en-us/articles/204578119-How-do-I-cancel-my-ClassPass-membership
   - "once an account is cancelled you no longer have access to any unused credits, including rollover credits." https://help.classpass.com/hc/en-us/articles/204578129-Is-there-a-fee-for-cancelling-my-ClassPass-membership
   - "If you do not receive a cancellation confirmation email, your request was not received." https://help.classpass.com/hc/en-us/articles/204578119-How-do-I-cancel-my-ClassPass-membership

6. **Who decides.** ClassPass itself. No controller or processor wording was found (policy not readable).

7. **Timing.** "within 30 days" of confirmation. "Please note that once actioned, deletion is irreversible." No grace period stated. https://help.classpass.com/hc/en-us/articles/4412815891853-How-do-I-request-to-have-my-data-deleted-from-ClassPass

8. **Reasons.** "applicable laws" (help article); "ongoing legitimate business need" [snippet] (privacy policy).

9. **Google Play Data safety** (app "ClassPass: Fitness & Wellness", developer "ClassPass, LLC", package com.classpass.classpass).
   - "You can request that data be deleted" and "The developer provides a way for you to request that your data be deleted". No separate deletion link; the page links to http://classpass.com/privacy. https://play.google.com/store/apps/datasafety?id=com.classpass.classpass&hl=en_US

Dates: the deletion article says "Last updated: November 2025" (API edited_at 2025-11-20). The cancellation article was edited 2026-12-22.

## Mariana Tek (Xplor)

Pages read: two studio-facing help articles (dated October 28, 2026 and September 22, 2026), the Customer API reference, and the Xplor Privacy Notice ("Last Updated: March 2026").

1. **What it is, who holds the account.** Studio software with a branded app and website for each studio. The account sits with the studio.
   - "Accounts can be removed by your studio employee or by the customer in the studio app or website." https://support.marianatek.com/en/articles/3433039-how-can-i-remove-or-delete-a-customer-s-account
   - The Xplor notice lists marianatek.com among the products it covers. https://xplor.com/?p=470

2. **How a member deletes.** Inside the app or website, with a password.
   - "Customers can remove their account by logging in and going to Profile > Personal Information > Delete Account." https://support.marianatek.com/en/articles/3433039-how-can-i-remove-or-delete-a-customer-s-account
   - "In the mobile app, customers can go to the Profile icon in the bottom right" then "Personal Information > Delete Account, below the save button." Same article.
   - "The customer will insert their password and confirm the action is permanent and cannot be undone." Same article.
   - Staff path: "Remove a customer account from Personal Information > Edit Personal Information > Remove Account." Same article.
   - API: `DELETE /api/customer/v1/me/account`, "Deleting a user's own account, requires the user to submit password to continue." https://docs.marianatek.com/docs/customer-api.html

3. **What is deleted.**
   - "The user will no longer be available, and the customer can no longer log in with this username and password." https://support.marianatek.com/en/articles/3433039-how-can-i-remove-or-delete-a-customer-s-account
   - Which personal fields are erased: NOT FOUND.

4. **What is kept, and by whom.** The studio's reports keep the name.
   - "Once an account is removed, all reporting data, including the customer's name, remains intact" and "however, the customer is no longer searchable in the system." https://support.marianatek.com/en/articles/3433039-how-can-i-remove-or-delete-a-customer-s-account

5. **Deleting does not cancel a membership: the membership blocks deletion.**
   - "Accounts cannot be removed if the" ... "customer has any upcoming reservations." ... "customer has any "deferred/pending" orders (add-ons, etc.)." https://support.marianatek.com/en/articles/3433039-how-can-i-remove-or-delete-a-customer-s-account
   - "Customer's membership status is either Active, Expiring, Pending Customer Activation, Frozen, or Declined." Same article. (Note "Declined": a failed payment also blocks removal.)
   - "account is an employee account." Same article.
   - "Cancellations are allowed once the minimum membership commitment is met." "Once canceled, memberships will remain active until the final payment cycle." https://support.marianatek.com/en/articles/11060467-how-can-customers-cancel-their-memberships

6. **Who decides.**
   - "In most of those situations, Xplor is acting as a processor or service provider, and this Privacy Notice does not apply." https://xplor.com/?p=470
   - "If you are a Consumer of one of our Customers, you should read that organization's privacy notice." https://xplor.com/?p=470
   - "If you are a Consumer and we are processing your Personal Data on behalf of our Customer as a service provider, you should direct your request to the appropriate Customer" https://xplor.com/?p=470
   - Staff side: "Account removal depends on your role's permissions." https://support.marianatek.com/en/articles/3433039-how-can-i-remove-or-delete-a-customer-s-account

7. **Timing.** Immediate once the blocks are cleared. "Once you remove an account, you can't undo it." No grace period and no retention period stated. https://support.marianatek.com/en/articles/3433039-how-can-i-remove-or-delete-a-customer-s-account

8. **Reasons.**
   - "We retain Personal Data for as long as necessary to provide the Product and Services and fulfill the transactions" ... "or for other essential purposes such as complying with legal obligations, resolving disputes, and enforcing our agreements." https://xplor.com/?p=470
   - "If you are a Consumer receiving services from a Customer, you may direct questions about the Customer's retention of your Personal Data to them or to privacy@xplortechnologies.com" https://xplor.com/?p=470
   - Xplor's own deletion contact: "To make a request to delete, including a request to delete personal data related to your use of a mobile application, contact us at yourdata@xplortechnologies.com" https://xplor.com/?p=470

## ABC Glofox

Pages read: the "End User Account Deletion" page (no date; © 2026), two help articles (through the help centre's public article API), the ABC Fitness privacy policy that glofox.com/privacy-policy now redirects to (effective 2026-02-20), and Google Play Data safety.

1. **What it is, who holds the account.** Gym and studio software with a member app. The member's account belongs to one gym or studio; the request goes to "your gym/studio's Admin team". http://glofox.com/legal/end-user-account-deletion/

2. **How a member deletes.** In the app, or a web form.
   - "Navigate to Your profile." "Tap the Edit icon located in the top right corner." "Scroll down to find the "Delete account" option." "Confirm your choice by tapping "Delete my account."" http://glofox.com/legal/end-user-account-deletion/
   - "Your account deletion request will then be automatically sent to your gym/studio's Admin team for processing." http://glofox.com/legal/end-user-account-deletion/
   - No app access: submit the form at https://support.glofox.com/hc/en-us/requests/new using "the email address registered with your gym/studio" and the subject "Account deletion request." It is then "redirected to your gym/studio's Admin team for processing." http://glofox.com/legal/end-user-account-deletion/
   - To the studio: "we have now added a delete account button within the Member App on both Apple & Android devices." https://support.glofox.com/hc/en-us/articles/46433417176596-How-can-a-member-delete-their-profile-in-the-Member-App
   - The button "sends an email with the deletion request to to the email address associated with the Studio in your Studio Settings" (sic). Same article.

3. **What is deleted.**
   - "The deletion of your account will also include the removal of all associated personal data, in compliance with our data retention policies and applicable laws." http://glofox.com/legal/end-user-account-deletion/

4. **What is kept, and by whom.**
   - "If certain data needs to be retained for legal reasons, such as security, fraud prevention, or regulatory compliance, we will inform you accordingly." http://glofox.com/legal/end-user-account-deletion/
   - Staff deletion is a soft delete: "When you delete a lead or client, they move to a deleted list and can't log in until they're restored." "Their profile isn't permanently removed." https://support.glofox.com/hc/en-us/articles/46432879467284-How-to-Delete-a-Member-or-Lead
   - Full erasure is a second step by the studio: "delete the member from your clients list and request full deletion of the members details from our Glofox support team" at support@glofox.com. https://support.glofox.com/hc/en-us/articles/46433417176596-How-can-a-member-delete-their-profile-in-the-Member-App
   - What happens to payment and attendance history: NOT FOUND.

5. **Deleting does not cancel a subscription.**
   - "Please be aware that if you have an active or future subscription with the studio/gym, it must be canceled prior to account deletion." http://glofox.com/legal/end-user-account-deletion/

6. **Who decides.** The studio; ABC is the processor.
   - "your gym or fitness business controls the personal information collected about you" https://abcfitness.com/privacy-policy/
   - "ABC processes that information solely on behalf of and under the instructions of the applicable gym or fitness business." https://abcfitness.com/privacy-policy/
   - "To exercise privacy rights relating to information processed within the application" ... "please contact that gym or fitness business directly." https://abcfitness.com/privacy-policy/
   - "When you receive a notification that the member's data has been deleted from the database, you should let the member know" https://support.glofox.com/hc/en-us/articles/46433417176596-How-can-a-member-delete-their-profile-in-the-Member-App

7. **Timing.** No time is stated on the deletion page. Until the studio acts, "the members will stay logged-in and will be able to access their account." For requests sent to ABC itself: "We will respond within one month unless otherwise required by law." https://support.glofox.com/hc/en-us/articles/46433417176596-How-can-a-member-delete-their-profile-in-the-Member-App and https://abcfitness.com/privacy-policy/

8. **Reasons.** "security, fraud prevention, or regulatory compliance" (deletion page). The studio cannot hide the button: "it is not possible to remove this option from the Member App," "as it is required to ensure the App remains available on the Apple & Play store". https://support.glofox.com/hc/en-us/articles/46433417176596-How-can-a-member-delete-their-profile-in-the-Member-App

9. **Google Play Data safety** (app "Glofox", package ie.zappy.fennec.oneapp_glofox).
   - "You can request that data be deleted" and "The developer provides a way for you to request that your data be deleted". The page links to https://www.glofox.com/privacy-policy/. https://play.google.com/store/apps/datasafety?id=ie.zappy.fennec.oneapp_glofox&hl=en_US

Dates: the member-delete article was edited 2026-02-23; the staff delete-and-restore article 2026-12-17.

## ABC Trainerize

Pages read: two help articles (through the help centre's public article API) and trainerize.com/privacy (the ABC policy, "Effective Date: 2026-03-11").

1. **What it is, who holds the account.** Coaching software a trainer or gym uses with its clients. "ABC Trainerize is the software utilized by your Trainer". https://help.trainerize.com/hc/en-us/articles/21437037081236-Client-of-Trainer-How-Do-I-Cancel-My-Training-Program

2. **How a member deletes.** A client self-delete path was NOT FOUND in the help centre. The published route is the trainer.
   - "to cancel your account, we recommend reaching out to your Trainer directly." https://help.trainerize.com/hc/en-us/articles/21437037081236-Client-of-Trainer-How-Do-I-Cancel-My-Training-Program
   - The "How Do I Delete My Account?" article is for the business: "As an account owner, you can permanently delete your account." "through the Settings > Billing section of your ABC Trainerize web account." https://help.trainerize.com/hc/en-us/articles/212461363-How-Do-I-Delete-My-Account

3. **What is deleted.** When the business deletes itself: "This action is permanent and your account, including client information, cannot be restored." https://help.trainerize.com/hc/en-us/articles/212461363-How-Do-I-Delete-My-Account

4. **What is kept.** The trainer's normal tool is deactivation, which "Retains their historical data, including progress, messages and past workouts." https://help.trainerize.com/hc/en-us/articles/208689116-How-to-Deactivate-and-Reactivate-Clients

5. **Payments.** The client can stop charges without the trainer: "you have the option to remove your credit card information from the desktop version of their site." For a billing disagreement: "you may consider initiating a dispute with your financial institution." https://help.trainerize.com/hc/en-us/articles/21437037081236-Client-of-Trainer-How-Do-I-Cancel-My-Training-Program

6. **Who decides.** "ABC acts as a processor or service provider." "the customer controls the personal information and is responsible for its privacy practices." https://www.trainerize.com/privacy/

7. **Timing.** "We will respond within one month unless otherwise required by law." https://www.trainerize.com/privacy/

8. **Reasons.** "We retain personal information as long as necessary to fulfill the purposes described in this Policy, comply with legal obligations, and resolve disputes." https://www.trainerize.com/privacy/

Dates: the client-cancel article was last edited 2023-12-01; the delete-account article 2025-08-26.

## ABC Fitness (ABC Ignite, MYiCLUBonline)

Pages read: ABC privacy policy ("Effective Date: 2026-02-20"), ABC Ignite Data Processing Addendum (no date; © 2025), Ignite help page "Delete Member App Accounts" (no date), MYiCLUBonline help home.

1. **What it is, who holds the account.** Club management and billing software for gyms. The club holds the member relationship.
   - "ABC provides white-labeled mobile applications and related services to gyms, fitness studios, and trainers." https://abcfitness.com/privacy-policy/
   - "You must have a club membership to use MYiCLUBonline." "If you have any questions or need assistance, please contact the club." https://help.abcfinancial.com/help/myiclubonline/Home.htm

2. **How a member deletes.** A member-facing path for Ignite or MYiCLUBonline was NOT FOUND. Club staff can delete app accounts: "On the web portal, you can delete individual member app accounts from the member list or from a member's profile card." https://help.abcfitness.com/ignite/Engagement/Setup/Club/Members/Delete-App-Accounts.htm

3. **What is deleted.** The app account only.
   - "Once a member's app account is deleted, it deletes ALL data associated with that app account." "This data is not recoverable and it is not transferable to another app account." https://help.abcfitness.com/ignite/Engagement/Setup/Club/Members/Delete-App-Accounts.htm
   - The page does not mention the membership agreement, billing record or club member record.

4. **What is kept, and by whom.** "For personal information processed within white-labeled mobile applications, retention is determined by the applicable customer and ABC processes such information in accordance with contractual instructions." https://abcfitness.com/privacy-policy/

5. **Deleting versus the membership contract.** NOT FOUND on ABC's own pages.

6. **Who decides.**
   - "Customer is the Controller of Customer Data" and "ABC will be the Processor of such Customer Data on Customer's behalf." https://abcfitness.com/data-protection-agreement/
   - "ABC can only verify a request from Customer and not from any of Customer's End Users or any third party." https://abcfitness.com/data-protection-agreement/
   - "ABC will assist its Customers in responding to such requests in accordance with applicable law and contractual obligations." https://abcfitness.com/privacy-policy/
   - "For information about how your personal information is handled, please consult your gym's or fitness business's privacy policy." https://abcfitness.com/privacy-policy/

7. **Timing.** "We will respond within one month unless otherwise required by law." [snippet] The California notice says ABC confirms receipt within 10 days. https://abcfitness.com/privacy-policy/ and https://abcfitness.com/privacy-policy-ca/

8. **Reasons.** "Retention periods depend on the amount, nature, and sensitivity of data, the purposes for processing, and legal requirements." At the end of the club's contract, ABC deletes data "to the extent permitted by law" ... "unless applicable law requires or permits storage of such Personal Data." https://abcfitness.com/privacy-policy/ and https://abcfitness.com/data-protection-agreement/

## Momence

Pages read: three help-centre articles and the HTML privacy policy ("Last Revised: April 1, 2025").

1. **What it is, who holds the account.** Studio software. One Momence customer account can be attached to several businesses: the help centre has an entry "Remove a business from my Momence account". https://help.momence.com/en/articles/11943074-customer-experience-faqs

2. **How a member deletes.** Through the business, with an in-app request also present.
   - "To delete your account, contact the business you're a customer of." "Typically, a staff member with front desk permissions or higher can handle this request." https://help.momence.com/en/articles/11943074-customer-experience-faqs
   - "To remove a business from your Momence customer account, contact the business directly" and "ask them to delete your customer profile." Same article.
   - An in-app request exists: "If you accidentally requested to delete your customer account from the Momence app and can no longer log in," "follow these steps to reinstate it." Same article.
   - [snippet] An older article (now HTTP 404) gave the path Account > Support > "Request account deletion". https://help.momence.com/en/articles/10610996-how-do-i-delete-my-account-as-a-customer
   - To the business: "Personal data access and deletion specifically can be requested in your Member portal." https://help.momence.com/en/articles/11467153-momence-and-gdpr-compliance

3. **What is deleted.** When staff delete a customer ("click Actions > Delete customer."), it "will also cancel future renewing payments for this customer," "cancel all of their memberships," and "cancel any scheduled payments." https://help.momence.com/en/articles/12028601-customer-info-collection-management-faqs

4. **What is kept, and by whom.**
   - "We may retain your information if it is required for compliance with legal obligations" https://momence.com/privacy-policy/
   - "we may keep pseudonyms of your Personal Data solely as a record of the data removal" https://momence.com/privacy-policy/
   - "We may also have copies of your information in application logs, weblogs, and/or backups" https://momence.com/privacy-policy/
   - What stays in the business's payment and attendance reports: NOT FOUND.

5. **Deleting and memberships.** The opposite of a block: staff deletion cancels memberships and scheduled payments (point 3). Nothing found about money already owed.

6. **Who decides.**
   - "We are a 'Data Processor' of Personal Data when providing Purchased Services to Subscribers." https://momence.com/privacy-policy/
   - "A Subscriber is considered the Data Controller of its own Subscriber Data" https://momence.com/privacy-policy/
   - "Subscribers are responsible for preparing their own privacy policies" https://momence.com/privacy-policy/
   - "We will help handle data subject requests, such as access, correction, or deletion." https://help.momence.com/en/articles/11467153-momence-and-gdpr-compliance

7. **Timing.** No time stated. Deletion looks reversible for a while: "If you've deleted your customer account by mistake, we may be able to recover it." https://help.momence.com/en/articles/11943074-customer-experience-faqs

8. **Reasons.** Legal obligations, "defense in the event of a violation of the Momence Terms of Use", and "Further, we may keep the data to protect ourselves from damage in the event of litigation". https://momence.com/privacy-policy/

## Arketa

Pages read: help-centre article "Search, edit, and remove clients" (no date), Privacy Policy ("Last updated: November 4, 2026"), Privacy Annex ("Last Updated: 6/3/2025").

1. **What it is, who holds the account.** Studio software. The login belongs to the person and spans studios.
   - "An Arketa account belongs to the client, not to your studio and the same account can be used at other studios" https://help.arketa.com/clients/profiles/search-edit-remove

2. **How a member deletes.** In the app or site, or through Arketa.
   - "If a client wants their account deleted entirely, they need to request it themselves with Delete my account in their account settings on your client site or branded app, or by contacting Arketa support." https://help.arketa.com/clients/profiles/search-edit-remove
   - "Email privacy@arketa.com or use our form at https://www.arketa.com/privacy-requests." https://www.arketa.com/legal/privacy

3. **What is deleted.** The studio can only remove the person from its own list: "The client no longer appears in your client list." "Removing a client does not delete their Arketa account." Removal can be undone with "Restore next to the Removed badge". https://help.arketa.com/clients/profiles/search-edit-remove

4. **What is kept, and by whom.**
   - The studio: "Their booking history and payment records may be retained for accounting purposes." https://help.arketa.com/clients/profiles/search-edit-remove
   - Arketa: "Account data — while your account is active, plus a reasonable period after closure" and "Financial data — typically 7 years". https://www.arketa.com/legal/privacy
   - On leads: "Records already created from earlier leads remain in that business's account" "because they are the business's own customer records". https://www.arketa.com/legal/privacy

5. **Deleting versus memberships or money owed.** NOT FOUND.

6. **Who decides.**
   - "Customer is the Controller." "Arketa is the Processor." https://www.arketa.com/legal/privacy-annex
   - "Customer is responsible for responding to data-subject requests from its end users." https://www.arketa.com/legal/privacy-annex

7. **Timing.** "We will verify your request and respond within the time required by law." When a studio closes its Arketa account: "Customer Personal Data is retained for 90 days and then deleted from active systems." "Backup deletion occurs on a rolling schedule." https://www.arketa.com/legal/privacy and https://www.arketa.com/legal/privacy-annex

8. **Reasons.** "accounting purposes" (help article); "unless retention is legally required" (annex).

## Walla

Pages read: support article "Client Account Deletion Request" (dated June 10, 2026) and the Walla Privacy Policy ("Last Revised: August 21, 2026").

1. **What it is, who holds the account.** Studio software with the Walla app, branded apps and web widgets. The account and data sit in "your studio's records". https://support.hellowalla.com/client-account-deletion-request-walla-support-center

2. **How a member deletes.** In the app or widget; it is a request.
   - App: "Navigate to the Settings or Account section" then "Tap Delete Your Account." Widget: "Navigate to the Your Profile section of a Walla Widget," then "Delete Your Account." https://support.hellowalla.com/client-account-deletion-request-walla-support-center
   - "An email is sent to the studio once a request is submitted." Same article.
   - The email reads: "[Client] has requested that their account and associated personal information be permanently deleted from your studio's records." Same article.

3. **What is deleted.** Nothing automatically.
   - "No. Walla does not take any action on the client's account." https://support.hellowalla.com/client-account-deletion-request-walla-support-center

4. **What is kept, and by whom.** Whatever the studio decides. The studio "may factor in things like:" "Active memberships or billing" "Outstanding balances" "Signed agreements or legal retention requirements". Same article.

5. **Deleting does not cancel a contract or billing.**
   - "Yes, clients can submit a request, but that does not require you to fulfill it immediately." https://support.hellowalla.com/client-account-deletion-request-walla-support-center
   - "You have the right to delay or deny deletion based on billing status or contract terms." Same article.
   - The studio is told to check whether the client has "An active membership or billing", "A signed contract or agreement", "Any unpaid balances". Same article.

6. **Who decides.**
   - "Walla does not process the deletion." "We simply pass the request along to you." https://support.hellowalla.com/client-account-deletion-request-walla-support-center
   - "The studio is responsible for reviewing the request and determining what action to take." Same article.
   - "Whether you approve, delay, or decline the request—base your decision on your studio's own policies, contracts, and legal obligations." Same article.

7. **Timing.**
   - "To remain compliant with data privacy standards and regulations, please ensure this request is processed within 30 days." (text of the email to the studio) https://support.hellowalla.com/client-account-deletion-request-walla-support-center
   - "Not necessarily. You are encouraged to respond to the request within 30 days" Same article.
   - Requests are not tracked: "Deletion requests are sent via email only and are not logged in the Walla dashboard." Same article.

8. **Reasons.** Billing, contracts, "legal retention requirements". The article cites GDPR and CCPA and adds: "This article is for informational purposes only and does not constitute legal advice." Same article.

Walla's own privacy policy: "You may also send us an email at support@hellowalla.com to request access to, correct or delete" and "We cannot delete your personal information except by also deleting your user account." It has no controller or processor wording. https://www.hellowalla.com/privacy-policy

## Hapana

Pages read: two knowledge-base articles (no dates; © 2026).

1. **What it is, who holds the account.** Gym and studio software with a branded member app for each fitness brand. The brand holds the account: "Client's of your brand are able to request deletion of their member data." (sic) https://support.hapana.com/kb/article/15

2. **How a member deletes.** A toggle in the app; it is a request.
   - "In the branded app, navigate to More > View Profile > Edit Profile" "Here the client will have the option to toggle the Request Delete of Account option." https://support.hapana.com/kb/article/15
   - "An email will be generated and sent to administrators at your fitness brands facility." Same article.

3. **What is deleted** (when staff later act, in Hapana Core).
   - "In Hapana Core, businesses can delete client accounts safely, ensuring demographic and biographical data is permanently anonymized while protecting business records." https://support.hapana.com/kb/article/184
   - Fields wiped: "First Name and Last Name," "Address fields," "Email and Password," "Date of Birth (DOB)," "Gender," "Occupation," "Phone numbers," "Medical information" and "Stored payment method tokens". Same article.

4. **What is kept, and by whom.**
   - "The anonymized record is moved to the Deleted Clients section for reference but is read-only." https://support.hapana.com/kb/article/184
   - The article does not list which transaction or attendance records remain; it says only "protecting business records".

5. **Deleting does not override the contract or a balance.**
   - "Each request will be evaluated independently to determine if a deletion of account makes sense or is it in conflict with the contractual obligations your client has signed with you." https://support.hapana.com/kb/article/15
   - "Client must have no outstanding payments, credits, or active memberships" https://support.hapana.com/kb/article/184
   - The deletion checklist scans for "Outstanding or failed payments," "Future scheduled sessions," "Unused account credits," and "Active packages or memberships." Same article.
   - "You must resolve all outstanding items before deletion. Otherwise, the system blocks deletion with an alert." Same article.

6. **Who decides.**
   - "Hapana will not weigh in or delete your clients' information for you." https://support.hapana.com/kb/article/15
   - "It will be your business that decides when and if you will honour their request." Same article.
   - "Only Admins with Delete Accounts permission enabled in their Team Access Group settings." https://support.hapana.com/kb/article/184

7. **Timing.** "The operators and admin team at your fitness brand will have up to 30 days to respond to your request." Once done it is final: "No. Once deleted, all demographic and sensitive information is permanently anonymized." https://support.hapana.com/kb/article/15 and https://support.hapana.com/kb/article/184

8. **Reasons.** Contractual obligations and business records. The member article links Apple's rule, quoted as "Apps submitted to the App Store that support account creation must also include an option in the app to initiate account deletion.", and the GDPR right to erasure. https://support.hapana.com/kb/article/15

## Could not verify

- **Mindbody support articles** (support.mindbodyonline.com and support.mindbody.io): "How to manage your personal data…", "Settings screen (Mindbody app)", "Data Privacy screen", "How to manage active and inactive client profiles", "Reason clients cannot be deleted", and Booker's "How to delete a customer's account". All are JavaScript pages that returned only "Loading … CSS Error". A reader proxy (r.jina.ai) returned the same. Everything marked [snippet] under Mindbody needs a human to open the page in a browser. This includes the 10-business-day and 14-day figures and the "cannot be permanently deleted" wording.
- **Mindbody**: the privacy contact email is hidden in the page text. https://www.mindbodyonline.com/business/developer-tools returned HTTP 403. https://www.mindbodyonline.com/education/blog/mindbody-and-ccpa-readiness loaded without article text.
- **Mindbody**: whether purchase and visit history is anonymised or erased after an approved erasure: NOT FOUND.
- **ClassPass**: privacy policy and terms returned HTTP 403 at https://classpass.com/privacy/usa, https://classpass.com/privacy, https://classpass.com/terms and https://classpass.de/privacy/usa. So: no last-updated date, no retention periods, no wording on what partner venues keep, and no clause on fees surviving account closure. No in-app delete path was found either.
- **Mariana Tek**: which personal fields are erased, and whether payment history is covered by "reporting data", is not stated. The newer Customer API reference (https://docs.marianatek.com/api/customer/v1/redoc/) was not read.
- **Glofox**: what happens to a deleted member's payment and attendance history; any processing time.
- **ABC Trainerize**: a client-side delete-account path. The help search returned only the business-owner article.
- **ABC Ignite / MYiCLUBonline**: a member-facing deletion path, and any statement tying app-account deletion to the membership agreement or billing record. https://abcfitness.com/privacy-policy-ca/ was seen only as a search snippet.
- **Momence**: articles 10610996, 9273459 and 9273466 returned HTTP 404 (they appear to have been folded into the customer FAQ). The PDF policy at https://momence.com/privacy-policy/documents/Momence-Privacy-Policy.pdf came back as unreadable binary; the HTML version was read instead. The privacy contact email is hidden in the page text.
- **Arketa**: https://help.sutrapro.com articles ("Remove client", "Customer erase their own account") returned HTTP 404; their link to Arketa is unconfirmed, so they are not used.
- **Hapana**: https://support.hapana.com/kb/article/451 (November 2022 release notes) returned HTTP 404. Hapana's privacy policy was not found.
- **Walla**: no controller or processor wording in its privacy policy.
- **Google Play Data safety** was checked for three apps only (Mindbody, ClassPass, Glofox). None shows a dedicated account-deletion URL in the text returned.
- No company's pages stated a waiting or grace period before deletion takes effect.

## Sources

Read successfully:

- https://www.mindbodyonline.com/legal/privacy-policy
- https://www.mindbodyonline.com/consumer-agreement
- https://www.mindbodyonline.com/terms-of-service/privacy-annex
- https://play.google.com/store/apps/datasafety?id=com.mindbodyonline.connect&hl=en_US
- https://help.classpass.com/hc/en-us/articles/4412815891853-How-do-I-request-to-have-my-data-deleted-from-ClassPass (read as https://help.classpass.com/api/v2/help_center/en-us/articles/4412815891853.json)
- https://help.classpass.com/hc/en-us/articles/204578119-How-do-I-cancel-my-ClassPass-membership (read as https://help.classpass.com/api/v2/help_center/en-us/articles/204578119.json)
- https://help.classpass.com/api/v2/help_center/articles/search.json?query=delete%20account&locale=en-us (includes article 204578129)
- https://play.google.com/store/apps/datasafety?id=com.classpass.classpass&hl=en_US
- https://support.marianatek.com/en/articles/3433039-how-can-i-remove-or-delete-a-customer-s-account
- https://support.marianatek.com/en/articles/11060467-how-can-customers-cancel-their-memberships
- https://docs.marianatek.com/docs/customer-api.html
- https://xplor.com/?p=470 (Xplor Privacy Notice; https://www.xplortechnologies.com/?p=470 redirects here)
- http://glofox.com/legal/end-user-account-deletion/ (https://glofox.com/end-user-account-deletion redirects here)
- https://support.glofox.com/hc/en-us/articles/46433417176596-How-can-a-member-delete-their-profile-in-the-Member-App (read as https://support.glofox.com/api/v2/help_center/en-us/articles/46433417176596.json)
- https://support.glofox.com/hc/en-us/articles/46432879467284-How-to-Delete-a-Member-or-Lead (read as https://support.glofox.com/api/v2/help_center/en-us/articles/46432879467284.json; current title "How to Delete and Restore Customers")
- https://support.glofox.com/api/v2/help_center/articles/search.json?query=delete%20account%20GDPR&locale=en-us
- https://play.google.com/store/apps/developer?id=Glofox
- https://play.google.com/store/apps/datasafety?id=ie.zappy.fennec.oneapp_glofox&hl=en_US
- https://abcfitness.com/privacy-policy/ (https://glofox.com/privacy-policy redirects here)
- https://abcfitness.com/data-protection-agreement/
- https://www.trainerize.com/privacy/
- https://help.trainerize.com/hc/en-us/articles/212461363-How-Do-I-Delete-My-Account (read as https://help.trainerize.com/api/v2/help_center/en-us/articles/212461363.json)
- https://help.trainerize.com/hc/en-us/articles/21437037081236-Client-of-Trainer-How-Do-I-Cancel-My-Training-Program (read as https://help.trainerize.com/api/v2/help_center/en-us/articles/21437037081236.json)
- https://help.trainerize.com/api/v2/help_center/articles/search.json?query=delete%20my%20account&locale=en-us (includes article 208689116)
- https://help.trainerize.com/api/v2/help_center/articles/search.json?query=client%20delete%20account%20request%20data%20deletion&locale=en-us&per_page=10
- https://help.abcfitness.com/ignite/Engagement/Setup/Club/Members/Delete-App-Accounts.htm
- https://help.abcfinancial.com/help/myiclubonline/Home.htm
- https://help.momence.com/en/
- https://help.momence.com/en/collections/3288193-customer-management-communication
- https://help.momence.com/en/articles/11943074-customer-experience-faqs
- https://help.momence.com/en/articles/12028601-customer-info-collection-management-faqs
- https://help.momence.com/en/articles/11467153-momence-and-gdpr-compliance
- https://momence.com/privacy-policy/
- https://help.arketa.com/clients/profiles/search-edit-remove
- https://help.arketa.com/clients/profiles/merge-accounts
- https://www.arketa.com/legal/privacy
- https://www.arketa.com/legal/privacy-annex
- https://support.hellowalla.com/client-account-deletion-request-walla-support-center
- https://www.hellowalla.com/privacy-policy
- https://support.hapana.com/kb/article/15
- https://support.hapana.com/kb/article/184

Tried and could not open (wording, where used, is [snippet] only):

- https://support.mindbodyonline.com/s/article/How-do-I-manage-my-data?language=en_US
- https://support.mindbody.io/s/article/How-do-I-manage-my-data?language=en_US
- https://support.mindbody.io/s/article/Settings-screen-Mindbody-Marketplace-app?language=en_US
- https://support.mindbodyonline.com/s/article/Data-Privacy-screen?language=en_US
- https://support.mindbodyonline.com/s/article/203257863-How-do-I-delete-deactivate-a-client?language=en_US
- https://support.mindbodyonline.com/s/article/210141166-Can-I-delete-a-client-through-the-app?language=en_US (not fetched; same site)
- https://support.mindbodyonline.com/s/article/How-do-I-delete-a-customer?language=en_US (not fetched; same site)
- https://www.mindbodyonline.com/business/developer-tools (403)
- https://www.mindbodyonline.com/education/blog/mindbody-and-ccpa-readiness (no article text)
- https://classpass.com/privacy/usa (403), https://classpass.com/privacy (403), https://classpass.com/terms (403), https://classpass.de/privacy/usa (403)
- https://help.classpass.com/hc/en-us/articles/4412815891853-How-do-I-request-to-have-my-data-deleted-from-ClassPass (403 as HTML; read through the API URL above)
- https://support.glofox.com/hc/en-us/articles/46433417176596-How-can-a-member-delete-their-profile-in-the-Member-App (403 as HTML; read through the API URL above)
- https://www.marianatek.com/privacy-policy/ (404)
- https://help.momence.com/en/articles/10610996-how-do-i-delete-my-account-as-a-customer (404)
- https://help.momence.com/en/articles/9273459-as-a-customer-can-i-remove-a-host-from-my-momence-account (404)
- https://help.momence.com/en/articles/9273466-how-do-i-reinstate-my-customer-account-on-the-momence-app (404)
- https://momence.com/privacy-policy/documents/Momence-Privacy-Policy.pdf (binary, unreadable)
- https://help.sutrapro.com/en/articles/8277021-remove-client (404), https://help.sutrapro.com/en/articles/8277018-customer-erase-their-own-account (404)
- https://support.hapana.com/kb/article/451 (404)
- https://abcfitness.com/privacy-policy-ca/ (search snippet only; not fetched)
