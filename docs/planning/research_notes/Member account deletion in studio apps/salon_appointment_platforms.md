# Salon, spa and appointment platforms

Research date: 2026-12-24. Question: when a customer deletes their account in a booking or membership app, what happens to the business's records about that customer (name, payments, debts, visit history)?

Method notes, so the quotes can be weighed correctly:

- Every quote below was read on the live page on 2026-12-24 through an automated page reader. Long sentences are sometimes given as two or three consecutive fragments. Curly quotes and apostrophes are normalised to straight ones. Spot-check a quote on the source page before reusing it in legal text.
- The Vagaro, Booksy and Acuity help centres returned HTTP 403 for the normal article page. I read the same articles through each help centre's public JSON endpoint (`/api/v2/help_center/en-us/articles/ID.json`). Both URLs are given. `updated_at` and `edited_at` come from that JSON.
- "NOT FOUND" means I searched and found no official page. "COULD NOT OPEN" means the page exists but would not load.

## Summary

1. Every platform separates two things: the customer's login or profile, which the platform deletes, and the business's own records about that customer, which the business keeps and controls. Customers are told to contact the business for those.
2. Sales, payment and appointment records stay with the business after deletion (Fresha, Vagaro, Square, Jane). Where the platform strips anything business-side, it strips identity only (Booksy and Vagaro remove name, phone, email and leave the record).
3. Money owed survives. Vagaro requires invoices and IOUs to be settled before deletion. Booksy says cancellation fees "can still be charged". StyleSeat says termination "does not relieve you" of fees already accrued.
4. Several block or condition deletion on open business: future appointments, active memberships and packages, unpaid balances (Vagaro; Zenoti per search snippets only).
5. Stated reasons for keeping data: tax and accounting rules, legal claims, fraud prevention, disputes, collecting fees owed.
6. Stated timings: Booksy 7 days for in-platform data and 30 days to answer a request; Vagaro up to 45 days; StyleSeat 45 days; Fresha one calendar month (GDPR wording) and up to six years' retention.
7. Clearest example 1, Acuity: "any Acuity business with which you previously booked" "will still have personal information about you stored in the Acuity platform."
8. Clearest example 2, Booksy: "that Service Provider keeps its own copy of your appointment history." "If you want those records deleted, contact the Service Provider directly."
9. Clearest example 3, Vagaro: before deleting you must have "settled outstanding invoices and IOUS", and the business is told "You will not lose customer transaction data for your business reports".
10. Google Play Data safety pages for Vagaro, Booksy and Fresha all say "You can request that data be deleted". None of the three showed a dedicated deletion URL in the text I could read.

## Vagaro

Sources read: privacy policy ("Last Updated/Effective: Dec 16, 2025"), terms ("Last Updated/Effective: Dec 9, 2026"), GDPR page (undated, written for the 25 May 2018 GDPR start), four support articles.

1. **What it is, who holds the account.** A marketplace and business-management product for salons, spas and fitness. The customer has one Vagaro account across businesses: "An account is required to book with businesses on Vagaro." (https://support.vagaro.com/hc/en-us/articles/1260806204150-Close-Your-Vagaro-Account-for-Customers-of-a-Vagaro-Business). Each business also has its own customer profile for that person, which Vagaro says it holds as a service provider: "We process that information on behalf of those Businesses and only in accordance with their written instructions." (https://www.vagaro.com/pro/privacy)

2. **How a customer deletes.** In the app or on the web, self-service.
   - App: "Open the Vagaro app, then select the Profile button at the bottom of the screen." then "Under Account, select My Profile", then "Scroll down to Account Management section, then select Delete Account.", then "In the confirmation popup, select Delete Account." (article 1260806204150, URL above)
   - Web: "Go to https://vagaro.com and select Login at the top-right corner of the screen.", "Hover over your profile icon in the top-right corner, then select My Profile.", then Account Management, Delete Account (same article).
   - Closing the account and erasing the data are two separate steps: "After closing your account, you can also request that your information be deleted from Vagaro." (same article). The second step goes through support: "To request a removal of your data from Vagaro, contact our Support Team." (https://support.vagaro.com/hc/en-us/articles/25812760654875-Request-for-GDPR-and-Information-Privacy-for-Customers-of-a-Vagaro-Business)
   - Privacy policy routes: "You can access, correct, and delete certain information stored within your Vagaro account at any time by filling out our web form located in the website footer." and "please submit your request to support@vagaro.com or call our toll-free number at 1-800-919-0157." (https://www.vagaro.com/pro/privacy)

3. **What is deleted.** The close-account article does not say what closing removes. The erasure request removes identity: "customers can send a request to Vagaro to have their personal, identifying information removed from a business's system." (article 25812760654875). The older GDPR page, written for business owners, lists it: "all data that can identify that customer such as their name, address, email address, phone numbers" "as well as credit card information that may be on file will be removed from our databases." (https://www.vagaro.com/pro/general-data-protection-regulation)

4. **What is kept, and by whom.** The business keeps its transaction data even after a "be forgotten" request: "You will not lose customer transaction data for your business reports" (GDPR page, URL above). The same page lists the business's stored history as "Personal history data (e.g. appointments/classes, memberships, packages, gift certificates, and products)." and gives its retention period as "Forever, unless Right to be Forgotten (right for individuals to have personal data erased) is requested". Vagaro's own cleanup tool refuses to remove customers with open business: "To protect important records, Vagaro won't remove a customer who has any of the following:" followed by "Future appointments", "Memberships or packages (active or inactive)", "Purchased products from your business", "Outstanding IOUs and invoices", "Customer notes" (https://support.vagaro.com/hc/en-us/articles/204348140-Merge-and-Clean-Up-Customers). A business that deletes a customer profile can restore it: "You can delete more customer profiles or restore them if you made a mistake." (https://support.vagaro.com/hc/en-us/articles/115004765994-Delete-a-Customer-Profile)

5. **Bookings and money owed.** Deletion is conditional on a clean slate: "Before you can delete your account, make sure you have cancelled all future appointments or classes," "cancelled your recurring memberships or packages, and settled outstanding invoices and IOUS." (article 1260806204150). The erasure request repeats it: "Cancel all active and recurring memberships.", "Cancel or redeem all recurring and active packages.", "Pay any outstanding IOUs and invoices." (article 25812760654875). On the business side, open items stay the business's call: "It will be up to you to decide to Void, Refund, Collect or do nothing with these items." and "It will also be your responsibility to delete any future appointments or classes booked by this customer." (GDPR page)

6. **Who decides.** The business, for its own records: "The collection, use, retention, and deletion of that information is controlled by the Businesses" and "Please refer to the Businesses' privacy policies for more information." (https://www.vagaro.com/pro/privacy). "This Privacy Policy does not apply to information about you that we collect and process when we act as a service provider." (same). To business owners: "Ultimately, you are responsible for following the GDPR and ensuring that you and your employees are compliant." (GDPR page). Customers are told: "You may need to contact the business directly to fully cancel certain packages or memberships." (article 1260806204150). Terms: dealings with third parties "ARE SOLELY BETWEEN YOU AND THE APPLICABLE THIRD PARTY, NOT US." (https://www.vagaro.com/terms, section 1(e)(i))

7. **Timing.** "Please allow up to 45 days to process and respond to your privacy request." and "Do not schedule any appointments or classes within seven days prior to your request." (article 25812760654875). Privacy policy: "We will try to comply with your request as soon as reasonably practicable and meet statutory timelines." (https://www.vagaro.com/pro/privacy). No grace or undo period is stated for the customer.

8. **Reasons for keeping data.** "We store personal information associated with your account for as long as your account remains active." and "We store other personal information for as long as necessary to carry out the purposes for which we originally collected it and for other business purposes explained in this Privacy Policy." (privacy policy). Listed uses include "Comply with our legal and financial obligations." (same). The only reason given to businesses is their reports (point 4). No tax-specific wording found.

9. **Google Play Data safety** (package `com.vagaro`, developer Vagaro Inc). "You can request that data be deleted" with "The developer provides a way for you to request that your data be deleted." No deletion URL appeared in the text I could read; the page links the privacy policy at https://www.vagaro.com/pro/privacy. Purchase history is listed as collected. (https://play.google.com/store/apps/datasafety?id=com.vagaro&hl=en_US)

## Booksy

Sources read: customer privacy policy ("Last update: 06.05.2026", header "May 6th, 2026", US version), customer terms ("Last update: December 11, 2026"), Booksy Biz US privacy policy ("Last update: September 08, 2026"), three help articles.

1. **What it is, who holds the account.** A marketplace and booking app for barbers, salons and similar. One Booksy customer account across businesses, held by Booksy. Each business ("Service Provider") holds its own client card and appointment copy. "Booksy discloses your personal information to them so they can manage and carry out your visit." (https://booksy.com/en-us/p/privacy)

2. **How a customer deletes.** In the app, or by email.
   - "On an iOS device: Profile > Account Details > Account deletion process." and "On an Android device: Profile > Account & Settings > Account Details > Account deletion process." (https://help.booksy.com/hc/en-us/articles/21595880211730-How-can-I-delete-my-Booksy-account, edited 2024-09-27)
   - "please send a request to privacy@booksy.com from the email address registered with Booksy" and "We will delete the account for you." (same)
   - "If you decide to delete your account, and you use both the Booksy app and website, you only need to delete your account in one place - either the app or the browser." (https://booksy.com/en-us/p/privacy)
   - Terms: "You may terminate these Terms of Service at any time for any reason by requesting to delete your Account" (https://booksy.com/en-us/p/terms, section 17.5)

3. **What is deleted.** "When you delete your account, we start deleting your personal information right away" except what Booksy is allowed or required to keep (privacy policy). Card details: "We only store the last four digits of your card and expiry date, which is erased once your account is deleted." (same). On the business side the identity is stripped from the client card: "The client's card won't be deleted, but all the data on them will, for example their name, phone number, email address." (https://support.booksy.com/hc/en-us/articles/16484394078866-Can-my-client-delete-their-account, edited 2024-07-31)

4. **What is kept, and by whom.**
   - By the business: "When you book with a Service Provider on Booksy, that Service Provider keeps its own copy of your appointment history." (privacy policy, "A note about your Service Provider's records"). The business cannot erase past appointments either: "Booksy does not allow you to delete data on historical appointments." and "Be cautious if any booking platform offers you this option, as it may expose you to legal consequences." (https://support.booksy.com/hc/en-ie/articles/21854712265746, Irish help centre, edited 2025-05-14)
   - By Booksy: "Records for tax, accounting, and regulatory purposes (in accordance with US tax and financial rules)."; "Records for defending or bringing legal claims (depending on the state and type of claim)."; "Records for fraud prevention and safety (so we can detect if a banned user tries to come back)." (privacy policy)
   - The business owner is notified and asked to clean up its off-platform copies: "you'll receive a notification and an email" "with a request to delete all the data regarding this client that you may have stored outside of Booksy" (article 16484394078866)

5. **Bookings and money owed.** "All appointments scheduled for later than within 7 days will be canceled automatically," "the ones within 7 days won't be affected." and "Deposits won't be refunded and any cancellation fees, if due, can still be charged." (article 16484394078866). Terms: a payment method tied to a deposit or fee "may remain on file and unavailable for deletion until the Booking is completed" (https://booksy.com/en-us/p/terms, section 3.6.10). The contract is with the business: "Your agreement for Services is solely with the Service Provider." (section 6.2.1) and "For the avoidance of doubt, we are not a party to these agreements and are not responsible for their performance." (section 3.1.2)

6. **Who decides.** "If you want those records deleted, contact the Service Provider directly." (privacy policy). On provider marketing messages: "The Service Provider is responsible for how your personal information is used." and "please contact the Service Provider directly, as they control how your personal data is used." (same). To businesses: "we process that entrusted information only on your behalf" and "you are the one in charge of the personal information" (https://booksy.com/pro/privacy/us.html). The customer policy does not use the words controller or processor for Service Providers.

7. **Timing.** In-platform data: "all the data within Booksy will be deleted within 7 days." (article 16484394078866). Rights requests: "We'll reply to your request within 30 days after making sure it's really you." with a possible extension to "send the full response within another 30 days, if allowed by law." (privacy policy). Business accounts differ: "Your Account will be permanently deleted within 3 months after your request." (https://booksy.com/pro/privacy/us.html). Stated retention periods: "Support tickets and communications with our team: up to 3 years after the issue is resolved." (privacy policy). After retention ends: "we either delete the information or de-identify it so it can no longer be linked back to you" (same).

8. **Reasons for keeping data.** Tax, accounting and regulatory rules; legal claims; fraud prevention and safety (quotes in point 4). For business accounts: "When the Account is deleted, some information may still be stored to meet legal obligations" and to "pursue our legitimate business purposes" (https://booksy.com/pro/privacy/us.html).

9. **Google Play Data safety** (package `net.booksy.customer`, "Booksy for Customers", Booksy International sp. z o.o.). "You can request that data be deleted" with "The developer provides a way for you to request that your data be deleted." No deletion URL appeared in the text I could read; the page links https://booksy.com/en-us/p/privacy. It also says "No data shared with third parties." (https://play.google.com/store/apps/datasafety?id=net.booksy.customer&hl=en_US)

## Fresha

Sources read: privacy policy ("Last updated: 07 December 2026", UK/EU-framed, no separate US section), client Terms of Service ("last updated on 11 Feb 2022"), Partner Terms of Business (no date shown), Data Protection Addendum (no date shown), three help articles (no dates shown).

1. **What it is, who holds the account.** A marketplace and salon/spa management product. The customer has one Fresha account, and each business ("Partner") holds its own client list. Fresha is processor for the Partner's client data and controller for the customer's own account and cross-business booking history: "then we may process this information as a data processor of Partners." and "We do this in order to provide users of our Site with a history of purchases they have made with our Partners." (https://terms.fresha.com/privacy-policy). Partner terms: "the Partner is the data controller, Fresha is the data processor", but "in respect of Fresha Clients' personal data, the Partner and Fresha each act as independent data controllers" (https://terms.fresha.com/partner-terms)

2. **How a customer deletes.** NOT FOUND for marketplace customers: no customer-facing help article. The published article is for business owners and staff: "From your Personal settings, select Login & security to access your account details.", then "Delete your account", choose a reason, tick the confirmation boxes, enter a 4-digit SMS code (https://www.fresha.com/help-center/knowledge-base/personal-account/237-delete-your-personal-account). The privacy policy gives only an email route: "you can contact us at hello@fresha.com" (https://terms.fresha.com/privacy-policy). The business help centre confirms customers can self-delete (point 3).

3. **What is deleted.** The customer's Fresha account. Business owners can tell when it happened: "If no name is shown, it means the client deleted their own Fresha account." (https://www.fresha.com/help-center/knowledge-base/clients/60-delete-client-profiles). The published article does not list what a customer's self-deletion removes from the Partner's workspace.

4. **What is kept, and by whom.** By the business: "Deleted clients are removed from your client list, but their past sales, appointments, and reviews stay in your records." (article 60, URL above; this sentence describes a business deleting a client profile). By Fresha: "for up to six years after that to identify any issues and resolve any legal proceedings." and "we may keep a record of your opt-out or objection so we can respect your preferences." (privacy policy)

5. **Bookings and money owed.** No statement tied to account deletion found. The contract is with the business: "your contract for the Partner Services is only between you and the Partner." and "Fresha is not a party to the Partner Contract you have with the Partner." (https://terms.fresha.com/terms-service). Fees: "Fresha may automatically charge your card an amount determined by the Partner" (same, cancellations and no-shows). Business owners deleting their own workspace are told to refund deposits, gift cards and memberships first (article 237).

6. **Who decides.** "If your request relates to information held in a Partner's client records" "(for example consultation forms or details you gave the business directly)," "the Partner is the controller of that information: we will pass your request to them, or you can contact them directly." and "We will still deal with any part of your request" "that relates to information Fresha controls (such as your Fresha account)." (privacy policy, rights section, GDPR-framed). DPA: "Fresha is the processor of Partner Clients' Personal Data." and "Fresha will promptly notify Partner if it receives a Data Subject Request." (https://terms.fresha.com/data-protection)

7. **Timing.** "You receive an email confirming the deletion of your account, usually on the same day." (article 237, business users). "We will respond to your request within one calendar month of receipt." and "we may extend the one month deadline for up to two further months" (privacy policy, GDPR-framed). Client terms: "Fresha shall, as soon as reasonably practicable following, and in any event within thirty (30) days of, termination of the agreement" "delete (including by putting beyond practicable use) or return to the Client" the personal data (https://terms.fresha.com/terms-service). Business offboarding: "Partner will have up to thirty (30) days following termination or expiry of the Agreement." "after which period Fresha may delete such Partner Client Data." (https://terms.fresha.com/data-protection)

8. **Reasons for keeping data.** Legal proceedings (six-year quote above); "We may retain your personal data for a longer period in the event of a complaint"; "In some circumstances, we may keep data longer if applicable law says we have to." (privacy policy). Client terms: retention only where data "must be retained in order to comply with applicable law." (terms-service). No tax or accounting wording found.

9. **Google Play Data safety** (package `com.fresha.Fresha`, "Fresha for customers", Fresha.com). "You can request that data be deleted" with "The developer provides a way for you to request that your data be deleted". No deletion URL appeared in the text I could read; the page links https://terms.fresha.com/privacy-policy. (https://play.google.com/store/apps/datasafety?id=com.fresha.Fresha&hl=en_US)

## Square (Square Appointments, Square profile, buyer data held by sellers)

Sources read: buyer-features privacy notice ("Last updated: March 16, 2026"), no-account privacy notice ("Last Updated: Sept 15, 2026"), seller privacy notice ("Last Updated: September 15, 2026"), Data Processing Agreement ("Last Updated: November 10, 2026"), Buyer Account Terms ("Last updated: March 16, 2026"), Square Go Terms ("Effective date: July 21, 2023"), help articles 6750, 8401, 7802, developer docs, two GDPR help articles (UK and Ireland).

1. **What it is, who holds the account.** A payments and point-of-sale platform; Square Appointments is its booking product and Square Go its consumer booking app. The buyer's "Square profile" (Square Buyer Account) is held by Square: "Square Profile enables you to securely store your personal and payment information directly with Square." (https://squareup.com/us/en/legal/general/buyer-account-terms). Each seller separately holds a Customer Directory entry, with Square as its service provider: "This Privacy Notice does not apply when Square is processing your information as a service provider to Your Sellers" (https://squareup.com/us/en/legal/general/buyer-features)

2. **How a customer deletes.** In the Square profile web portal: "Click Delete > Delete account to delete your Square profile and all data associated with the buyer features." (https://squareup.com/help/us/en/article/6750-square-profile). Also: "You can also use our Square profile portal to download, update or delete your contact information that we have on file." (buyer-features notice). Square Go: "you may also terminate the Square Go Terms by deleting your Square Buyer Account at any time" (https://squareup.com/us/en/legal/general/square-go-terms). No in-app menu path found for Square Go.

3. **What is deleted.** The Square profile and buyer-feature data: "Deleting your account cannot be undone." and "You'll no longer receive automatic receipts, and your information won't be available to check out online with Square Pay." (article 6750). Saved cards: "requests to delete Square profiles will also delete all saved cards used for Square Pay" (https://squareup.com/help/us/en/article/7802-customer-accounts-for-square-online)

4. **What is kept, and by whom.**
   - By each seller: everything in its own directory, until the seller acts. "If you'd like to remove your data from individual sellers, please contact them directly." (article 6750)
   - By Square: "Because Square is a regulated financial institution, we may retain some data where permitted by law, including transaction information for our compliance and fraud teams." (article 6750). "If you have completed order transactions with a merchant that uses Square Pay, we will retain your Square Pay Information in order to provide services to the merchant" (buyer-features notice)
   - Even when a seller deletes the customer, sales records stay: "Order and payment records aren't deleted." and "Bookings associated with the customer aren't canceled." and "Invoices associated with the customer that are scheduled for automatic payment aren't canceled." (https://developer.squareup.com/docs/customers-api/use-the-api/keep-records). Seller deletions can be reversed for a while: "If you or an employee accidentally deleted a customer profile within the last 30 days," "please contact Square customer support to undo this action." (https://squareup.com/help/us/en/article/8401-edit-merge-or-delete-customer-profiles)

5. **Bookings and money owed.** NOT FOUND: no Square page says what happens to a buyer's existing bookings when the buyer deletes their Square profile. The seller-side documentation says bookings and scheduled invoices survive deletion of the customer profile (point 4). Retention wording covers debts: Square keeps information "for as long as we need it to do things like fight fraud, collect fees you owe" (buyer-features notice). Buyer terms: "You are solely responsible for your interactions with Sellers." (buyer-account-terms, section 11)

6. **Who decides.** The seller, for seller-held data. "We obtain this information on Your Sellers' behalf to provide them with our payment processing services." and "If you have questions about a Seller's privacy practices, please direct those questions to the Seller." (buyer-features notice). "When we are acting as service providers for (or provide services on behalf of) the sellers with whom you interact", "you can exercise these rights directly with the seller(s)." (https://squareup.com/us/en/legal/general/privacy-no-account). DPA: "Whenever Square acts as a Processor under this DPA, Square is deemed a "service provider" under the CCPA." and Square will, "To the extent required by Applicable Data Protection Law, assist Seller in responding to data subject rights requests;" (https://squareup.com/us/en/legal/general/data-processing). GDPR wording, UK/Ireland help pages: "Businesses that use Square are classified as data controllers of their customers' data under GDPR." (https://squareup.com/help/gb/en/article/6420-gdpr-for-customers-of-square-sellers) and "As a Square seller, you are the data controller of your customers' personal data." (https://squareup.com/help/ie/en/article/6450-gdpr-for-sellers-a-guide-to-the-buyer-request-portal)

7. **Timing.** No number of days stated. Square Pay data is removed "within a reasonable period of time." (buyer-features notice). Retention is "for a period of time that is consistent with certain criteria, such as applicable law, applicable statute of limitations" (same).

8. **Reasons for keeping data.** "We keep your information as long as you keep using our products and services." then "for as long as we need it to do things like fight fraud, collect fees you owe" "resolve disputes with (or involving) you, follow the law, enforce our agreements and defend our rights in court." (buyer-features notice). Processor side: "At the end of service provision, delete or return Personal Data, unless retention is required by law;" (DPA)

## StyleSeat

Sources read: privacy policy ("Updated as of November 5, 2026"), Terms of Service ("Updated: October, 2026"), client help article (dated September 21, 2026).

1. **What it is, who holds the account.** A marketplace for independent beauty professionals. One client account held by StyleSeat. "StyleSeat does not provide or contract for Styling Services, and Professionals and Clients contract independently" (https://www.styleseat.com/tos)

2. **How a customer deletes.** In the app: "Tap Profile.", "Under the Support section go to 'Delete Account'", "Select Delete Account.", "Follow the prompts to confirm your request." (https://help.styleseat.com/articles/14051974-delete-your-client-acccount). Privacy requests by email to quality@StyleSeat.com (https://www.styleseat.com/privacy).

3. **What is deleted.** "Your client profile will be removed", "Your appointment history will be deleted", "You will no longer be able to access past bookings" (article 14051974). This describes the client's view. The article says nothing about the professional's client list.

4. **What is kept, and by whom.** By StyleSeat: "StyleSeat may retain and use your information and account data as needed to comply with investigations and applicable law." (https://www.styleseat.com/tos, Termination Effects). "We retain some Client information in a depersonalized or aggregated form." (https://www.styleseat.com/privacy). Data already passed on stays where it went: deleting the account "does not delete Personal Data an assistant has already received." (privacy policy, linked AI assistants). What the professional keeps: NOT FOUND.

5. **Bookings and money owed.** "Upon closure of an Account, any pending transactions will be cancelled." and termination "does not relieve you of any obligations to pay any Fees or costs accrued prior to the termination" (https://www.styleseat.com/tos). Fees: "your Card may still be charged in accordance with the cancellation policy of such Professional" (same). A search-engine snippet of an older help article said "Your account cannot be deleted if you have upcoming appointments or pending payments for a professional"; the live URL no longer shows that text (see Could not verify).

6. **Who decides.** Not stated for professional-held records. "Any information you provide to a User outside of the Services is not subject to this Privacy Policy." (privacy policy)

7. **Timing.** "Once confirmed, your account will be deleted." (article 14051974). "We will work to respond to your Valid Request within 45 days of receipt." (privacy policy)

8. **Reasons for keeping data.** "we retain Personal Data for longer, if doing so is necessary to comply with our legal obligations," and to "resolve disputes or collect fees owed." (privacy policy). Deletion requests can be refused: "we may need to retain your Personal Data to provide you with the Services" (same, California section).

## Schedulicity

1. Schedulicity's own privacy-policy URL now returns a 301 redirect to Vagaro's policy: https://www.schedulicity.com/essentials/privacy-policy/ redirects to https://www.vagaro.com/pro/privacy. A search-engine listing titled the Schedulicity home page "From Schedulicity to Vagaro".
2. to 8. NOT FOUND: no Schedulicity-specific page on a client deleting their account. I searched support.schedulicity.com and schedulicity.com. Treat the Vagaro section above as the rules that now apply to the legal documents; I did not verify whether the Schedulicity product still runs separately.

## GlossGenius

Sources read: privacy policy ("October 25, 2026"), consumer requests page, one help article ("Updated 5 months ago").

1. **What it is, who holds the account.** Booking and payments software for independent beauty professionals, US only. Client data sits in each professional's account. No client account spanning professionals was found. "In most cases, we process Client information on behalf of the Professional as a service provider or processor" (https://glossgenius.com/legal/privacy)

2. **How a customer deletes.** By contacting the business: "please contact your salon or professional directly for any questions or requests related to your personal information." (https://glossgenius.com/legal/consumerrequests)

3. and 4. **Deleted and kept.** Not specified for clients. For the business's own account: "Cancelling your account does not delete any of your data." and "Your website setup, client information, appointment history, and reports are all retained." and "Your data is only permanently erased if you specifically request account deletion." (https://glossgenius.help/en/articles/54-how-to-cancel-your-glossgenius-account)

5. **Bookings and money owed.** NOT FOUND.

6. **Who decides.** The professional: "requests to exercise your data privacy rights must be made to your GlossGenius salon or professional." (consumerrequests page). Clients should "consult the Professional's privacy policy and contact the Professional if you have questions" (privacy policy).

7. **Timing.** Not stated.

8. **Reasons for keeping data.** "We keep your information for the time necessary for the purposes for which it is processed." and "as necessary to comply with our legal obligations, resolve disputes, and enforce our agreements." Deleting content "removes it from view but may not immediately delete it from our systems or those of our service providers, including backups." (privacy policy)

## Boulevard

Sources read: privacy policy, Client Privacy Notice and Data Privacy Addendum (each "Last updated: July 08, 2026").

1. **What it is, who holds the account.** Salon and spa management software. Client data is held per business. No cross-business client account is described. "Boulevard acts as a service provider processing information on behalf of that Boulevard Customer." (https://www.joinblvd.com/legal/client-privacy-notice-regarding-boulevard-services)

2. **How a customer deletes.** Through the business: "please contact your Boulevard Customer." (client privacy notice). The notice lists "The right to delete the data maintained about the Client" but gives no process.

3. and 4. **Deleted and kept.** "Boulevard will retain personal information as required in accordance with its agreement with the Boulevard Customer" (client privacy notice). For Boulevard's own (website) data: "even if you submit a data deletion request, we may be required to retain your personal information" to "comply with the law", "maintain records of transactions", "exercise, establish, or defend legal claims", "protect against fraud or abuse of our systems" (https://www.joinblvd.com/legal/privacy)

5. **Bookings and money owed.** NOT FOUND in the pages read.

6. **Who decides.** The business. "We process Client Personal Information as a service provider on behalf of our Customers." (https://www.joinblvd.com/legal/privacy). "Boulevard acts as a Service Provider to Customer and will process such data only on Customer's behalf" and "Boulevard shall assist Customer in fulfilling its obligation to respond to Privacy Rights Requests" (https://www.joinblvd.com/legal/data-privacy-addendum, sections 2.1 and 6)

7. **Timing.** None for clients. After a business leaves, its data stays available for up to 30 days, then may be deleted "unless retention is required by applicable law, regulation, valid court order, or as otherwise agreed in writing." (addendum, section 8)

8. **Reasons for keeping data.** Law, transaction records, legal claims, fraud (quotes in points 3 and 4).

## Zenoti

Sources read: privacy notice ("Last updated: September 15, 2026"). Help-centre articles COULD NOT OPEN (see Could not verify); their content below is from search-engine snippets only and is marked as such.

1. **What it is, who holds the account.** Enterprise salon, spa and med-spa software. Each business ("Subscriber") has its own guest records and usually its own branded consumer app. "Guest refers to our Subscriber's customer." and "we process such Personal Data as a processor on behalf of our Subscriber." (https://www.zenoti.com/trust/privacy-notice)

2. **How a customer deletes.** Through the business: "please inquire with them directly." If a guest writes to Zenoti: "please provide us the name of the Subscriber who submitted your Personal Data to us." and "We will refer your request to that Subscriber." (privacy notice). Snippet only, not opened: the business can enable deletion inside its consumer mobile app and webstore.

3. to 5. **Deleted, kept, money owed (search snippets only, not verified on the page).** Snippets of help.zenoti.com articles describe (a) a business-level setting with two options, "Delete PII data" (the default, which permanently deletes the guest profile and personal data) and "Retain PII data" (the profile is marked deleted and staff still see the personal data), with a warning to use the second only where local data protection law permits; and (b) deletion being blocked while the guest has pending payments, active memberships, loyalty points, gift cards or packages. Article URLs tried are listed under Could not verify.

6. **Who decides.** The business. "we are not the data controller of this information" (privacy notice, Subscriber Data).

7. **Timing.** Not stated.

8. **Reasons for keeping data.** "We retain your personal data for as long as it is required for the purposes stated in this Privacy Policy." and longer "if required in connection with a legal claim or proceeding." Then "we will delete or anonymize your data from our active databases" (privacy notice)

## Jane App

Sources read: privacy notice ("Updated: May 2026"), four guide pages (no dates shown). Jane serves health clinics, so record-retention law weighs more heavily here than in a gym or studio.

1. **What it is, who holds the account.** Clinic practice-management software. A patient has a separate profile at each clinic, plus an optional mobile-app login held by Jane. "Your Jane profile for each clinic you visit is separate." and "Your Jane Account with a clinic is separate from your account in the Mobile App for Clients." (https://jane.app/guide/for-patients-how-to-request-deletion-of-personal-information)

2. **How a customer deletes.** In the clinic's patient portal, as a request that the clinic reviews: "In the upper-right corner of the screen, select My Account.", "On the menu to the left, select Sign-in Settings.", then "click Request to delete my account and data.", confirm, verify by emailed code, "click the red Confirm and send request button." (same page). The mobile-app login is deleted by emailing Jane with the Mobile App ID (https://jane.app/guide/jane-s-mobile-app-for-clients-faq).

3. **What is deleted.** Whatever the clinic decides. "No, while you can request data and account deletion through Jane, the request goes to your clinic," "and only they can delete your account or information." (deletion-request page)

4. **What is kept, and by whom.** By the clinic: "Your clinic may be required to retain medical and billing records as needed for compliance reasons." (deletion-request page). The software blocks deleting a profile that has history: "You will only be able to delete a patient or client profile if they have no data attached to their name" and "Jane will give you an error message when attempting to delete the patient profile" "if there any appointments, chart, billing data, or message history present on the profile." (https://jane.app/guide/deleting-a-patient-profile). The offered alternatives are marking the profile discharged, or anonymising: "you can anonymize or de-identify it by editing or removing the data in the patient profile fields" (https://jane.app/guide/category/privacy-and-security)

5. **Bookings and money owed.** No statement on debts. Billing data blocks profile deletion (point 4).

6. **Who decides.** The clinic. "Please note that your deletion request will be sent to your clinic for review." (deletion-request page). "The Jane Account Owner is the legal custodian of all data in the account." and "Jane cannot make decisions to delete or change a patient's data independently" (https://jane.app/guide/category/privacy-and-security). "your clinic or practitioner controls your patient information," and "Jane is a service provider to Subscribers." (https://jane.app/privacy). "If you'd like your data deleted at multiple clinics," "you'll need to make that request separately with each clinic." (deletion-request page)

7. **Timing.** "You'll receive an email confirmation shortly after submitting your request." (deletion-request page). No deadline for the clinic. "retention periods are determined by the Subscriber clinic," (privacy notice)

8. **Reasons for keeping data.** Compliance (medical and billing records, point 4). Privacy notice: Subscribers "may not always be permitted to delete or remove Patient Data."; Jane's own records are kept "to meet legal requirements and internal record retention policies."

## Acuity Scheduling (Squarespace)

Sources read: three help articles (edited 2026-12-16, 2026-12-02 and 2026-03-05), Squarespace privacy policy ("Effective Date: July 15, 2026").

1. **What it is, who holds the account.** Online scheduling for any appointment business, owned by Squarespace. A client may create an optional "client account" held by Acuity. Each business holds its own client list. "Clients use client accounts to track appointments, review active package codes, and more." (https://help.acuityscheduling.com/hc/en-us/articles/16676934966157-Using-an-Acuity-Scheduling-client-account). "Clients create their own accounts. You can't create accounts for them." (https://help.acuityscheduling.com/hc/en-us/articles/16676924729997-Using-client-accounts-with-your-business)

2. **How a customer deletes.** By contacting support: "To request deletion of your client account, visit our contact page" "or click Chat to send an email to our Customer Support team." (article 16676934966157). No in-app path stated.

3. **What is deleted.** Only what Acuity itself controls: "Deleting your client account will only delete your personal information from our systems" "to the extent Acuity/Squarespace is the legal owner of that personal information" "(this is also known as the "data controller" under the GDPR)." (article 16676934966157)

4. **What is kept, and by whom.** By every business the client booked with: "After your client account is deleted, any Acuity business with which you previously booked" "will still have personal information about you stored in the Acuity platform." "This could include your name and contact information, what services you booked," "any custom intake forms you completed, and more." (article 16676934966157). The business view: "These are how you see client details, like appointments, codes, intake forms, and notes." (article 16676924729997)

5. **Bookings and money owed.** No statement on fees or debts. Unlinking an appointment from a client account leaves the business record: "After you remove an appointment from a client account, it still appears in the client list, but the client no longer sees it in their account." (article 16676924729997). Only the business can remove its own records, and that is total: "Deleting a client permanently deletes all of their appointments and removes them from your client list." and "It's not possible to undo after deleting a client." (https://help.acuityscheduling.com/hc/en-us/articles/16676896712589-Managing-your-client-list-in-Acuity-Scheduling)

6. **Who decides.** The business, for its records: "To request the deletion of any Acuity-business-owned personal information, you'll need to contact each business directly." (article 16676934966157). The article tells the client how to list those businesses first: "To identify which Acuity businesses you've booked appointments with before you delete your client account," (same). Squarespace policy: "Squarespace acts as a data processor, service provider or similar term under applicable law." and End Users "should contact the applicable Customer to exercise your rights" (https://www.squarespace.com/privacy)

7. **Timing.** Not stated. "there will likely be a delay in deleting your personal information from our systems." (Squarespace privacy policy, section 6)

8. **Reasons for keeping data.** Ownership rather than a legal reason: the business is the controller of its records (point 3). "We retain your information for as long as your account is active." (Squarespace privacy policy, section 8)

## Could not verify

- **Zenoti help articles: COULD NOT OPEN.** These URLs redirect (301) to answers.zenoti.com, which returned 404; web.archive.org is blocked for my reader. Tried: https://help.zenoti.com/en/configuration/cma-configurations/guest-profile-deletion-behavior-on-cma-and-webstore.html , https://help.zenoti.com/en/configuration/cma-configurations/configure-guest-account-deletion-policy.html , https://help.zenoti.com/en/loyalty/other-tasks/zenoti-and-gdpr-compliance.html , https://help.zenoti.com/en/loyalty/other-tasks/manage-guest-details.html , https://help.zenoti.com/en/consumer-experience/consumer-mobile-app--cma-/set-up-basic-configurations.html . The Zenoti points 3 to 5 rest on search-engine snippets only.
- **StyleSeat "cannot be deleted if you have upcoming appointments or pending payments".** Seen only in a search snippet for https://help.styleseat.com/support/solutions/articles/69000469777-delete-your-client-account . That URL now serves an unrelated article ("How Do I Create a StyleSeat Client Account?"). The current deletion article does not contain the sentence.
- **StyleSeat: what a professional still sees** after a client deletes their account. NOT FOUND. The page I tried (https://help.styleseat.com/support/solutions/articles/69000860540-managing-your-client-list-as-a-professional) served unrelated content.
- **Fresha: a deletion article for marketplace customers.** NOT FOUND. Articles 237 and 37 are for business owners and staff. Also not found: what a customer's self-deletion removes from the Partner's client list beyond the "If no name is shown" line. Old support URL https://support.fresha.com/api/v2/help_center/en-us/articles/360012785633.json returned 404.
- **Fresha Partner Terms and DPA:** no "last updated" date shown on either page.
- **Vagaro: what the business sees** after a customer closes their account. Not stated in any article read. The "be forgotten" web form on the GDPR page was not opened, and I could not confirm it is still the live route; the newer support article names the Support Team.
- **Vagaro terms:** the reader covered the page in two passes; I found no account-deletion or post-termination data clause, but sections 16.6(f) to (n) were only partly read.
- **Square: effect of deleting a Square profile on existing bookings, memberships, packages or unpaid invoices.** NOT FOUND. Also not found: a Square Appointments or Square Go in-app deletion path. Help article 8401 does not say what happens to transaction history; the developer documentation does.
- **Square Ireland help article 6450** contains an unfilled "[include link]" placeholder, so it may be an unfinished page.
- **Schedulicity:** no Schedulicity-specific client deletion rules found; the privacy URL redirects to Vagaro.
- **GlossGenius and Boulevard:** no client-facing account deletion flow found; both send clients to the business. Boulevard's privacy email address is obfuscated on the page.
- **Jane:** the mobile-app FAQ does not say what deleting the app login removes. No clinic response deadline found.
- **Acuity:** no timeframe for client-account deletion found.
- **Google Play Data safety:** for all three apps the readable text showed "You can request that data be deleted" but no deletion-request URL. The Play page may show a link that my reader did not surface. https://play.google.com/store/apps/datasafety?id=com.vagaro.vagaro returned "not found" (wrong package ID; the correct one is `com.vagaro`).
- **No platform published a general statement** in the form "deleting your account does not cancel what you owe the business". The nearest are Vagaro's settle-first rule, Booksy's "cancellation fees, if due, can still be charged", and StyleSeat's "does not relieve you of any obligations to pay any Fees".
- https://www.appbrain.com/dev/Vagaro+Inc/ returned 403 (used only to look for a package ID).

## Sources

Vagaro
- https://www.vagaro.com/pro/privacy
- https://www.vagaro.com/terms
- https://www.vagaro.com/pro/general-data-protection-regulation
- https://www.vagaro.com/pro/updates/clean-up-customers
- https://support.vagaro.com/hc/en-us/articles/1260806204150-Close-Your-Vagaro-Account-for-Customers-of-a-Vagaro-Business (read via https://support.vagaro.com/api/v2/help_center/en-us/articles/1260806204150.json ; edited 2025-10-02)
- https://support.vagaro.com/hc/en-us/articles/25812760654875-Request-for-GDPR-and-Information-Privacy-for-Customers-of-a-Vagaro-Business (read via the JSON endpoint; edited 2025-10-02)
- https://support.vagaro.com/hc/en-us/articles/115004765994-Delete-a-Customer-Profile (read via the JSON endpoint; edited 2026-07-01)
- https://support.vagaro.com/hc/en-us/articles/115000296213-Restore-a-Deleted-Customer (read via the JSON endpoint; edited 2026-07-01)
- https://support.vagaro.com/hc/en-us/articles/204348140-Merge-and-Clean-Up-Customers (read via the JSON endpoint; edited 2026-07-01)
- https://play.google.com/store/apps/datasafety?id=com.vagaro&hl=en_US
- https://play.google.com/store/search?q=vagaro&c=apps&hl=en_US

Booksy
- https://booksy.com/en-us/p/privacy
- https://booksy.com/en-us/p/terms
- https://booksy.com/pro/privacy/us.html
- https://help.booksy.com/hc/en-us/articles/21595880211730-How-can-I-delete-my-Booksy-account (read via https://help.booksy.com/api/v2/help_center/en-us/articles/21595880211730.json)
- https://support.booksy.com/hc/en-us/articles/16484394078866-Can-my-client-delete-their-account (read via https://support.booksy.com/api/v2/help_center/en-us/articles/16484394078866.json)
- https://support.booksy.com/hc/en-ie/articles/21854712265746-Can-I-delete-historical-data-from-my-Booksy-account-at-my-own-risk-or-upon-my-request (read via https://support.booksy.com/api/v2/help_center/en-ie/articles/21854712265746.json)
- https://play.google.com/store/apps/datasafety?id=net.booksy.customer&hl=en_US

Fresha
- https://terms.fresha.com/privacy-policy
- https://terms.fresha.com/terms-service
- https://terms.fresha.com/partner-terms
- https://terms.fresha.com/data-protection
- https://www.fresha.com/help-center/knowledge-base/personal-account/237-delete-your-personal-account
- https://www.fresha.com/help-center/knowledge-base/personal-account/37-delete-your-personal-account
- https://www.fresha.com/help-center/knowledge-base/clients/60-delete-client-profiles
- https://play.google.com/store/apps/datasafety?id=com.fresha.Fresha&hl=en_US

Square
- https://squareup.com/us/en/legal/general/buyer-features
- https://squareup.com/us/en/legal/general/privacy-no-account
- https://squareup.com/us/en/legal/general/privacy
- https://squareup.com/us/en/legal/general/data-processing
- https://squareup.com/us/en/legal/general/buyer-account-terms
- https://squareup.com/us/en/legal/general/square-go-terms
- https://squareup.com/help/us/en/article/6750-square-profile
- https://squareup.com/help/us/en/article/8401-edit-merge-or-delete-customer-profiles
- https://squareup.com/help/us/en/article/7802-customer-accounts-for-square-online
- https://developer.squareup.com/docs/customers-api/use-the-api/keep-records
- https://squareup.com/help/gb/en/article/6420-gdpr-for-customers-of-square-sellers
- https://squareup.com/help/ie/en/article/6450-gdpr-for-sellers-a-guide-to-the-buyer-request-portal

StyleSeat
- https://www.styleseat.com/privacy
- https://www.styleseat.com/tos
- https://help.styleseat.com/articles/14051974-delete-your-client-acccount

Schedulicity
- https://www.schedulicity.com/essentials/privacy-policy/ (301 redirect to https://www.vagaro.com/pro/privacy)

GlossGenius
- https://glossgenius.com/legal/privacy
- https://glossgenius.com/legal/consumerrequests
- https://glossgenius.help/en/articles/54-how-to-cancel-your-glossgenius-account

Boulevard
- https://www.joinblvd.com/legal/privacy
- https://www.joinblvd.com/legal/client-privacy-notice-regarding-boulevard-services
- https://www.joinblvd.com/legal/data-privacy-addendum

Zenoti
- https://www.zenoti.com/trust/privacy-notice

Jane App
- https://jane.app/privacy
- https://jane.app/guide/for-patients-how-to-request-deletion-of-personal-information
- https://jane.app/guide/deleting-patient-data
- https://jane.app/guide/deleting-a-patient-profile
- https://jane.app/guide/category/privacy-and-security
- https://jane.app/guide/jane-s-mobile-app-for-clients-faq

Acuity Scheduling
- https://help.acuityscheduling.com/hc/en-us/articles/16676934966157-Using-an-Acuity-Scheduling-client-account (read via https://help.acuityscheduling.com/api/v2/help_center/en-us/articles/16676934966157.json)
- https://help.acuityscheduling.com/hc/en-us/articles/16676924729997-Using-client-accounts-with-your-business (read via the JSON endpoint)
- https://help.acuityscheduling.com/hc/en-us/articles/16676896712589-Managing-your-client-list-in-Acuity-Scheduling (read via the JSON endpoint)
- https://developers.acuityscheduling.com/reference/delete-clients
- https://www.squarespace.com/privacy
