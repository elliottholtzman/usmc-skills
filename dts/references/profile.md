# Traveler Profile (My Profile, profile pop-ups, GTCC pop-ups)
Last verified: 2026-10-31

## Read this first: two different profile UIs
Same 16 sections and labels, different DOM, handles and some rules. The page's header shell decides which opens (`shell-and-tools.md#0. Three page shells`): modern-header pages (dashboard, Message Center, Routing Chain Lookup…) open `#profile-modal`; legacy-header pages (document pages, itinerary, Distance Calculator…) open `#myProfileModal`.

| | Dashboard dialog | Itinerary-page dialog |
|---|---|---|
| Dialog | `#profile-modal`, created on open, removed on Cancel | `#myProfileModal`, always in the DOM, hidden |
| Handles | `profile-<section>-<field>` | `profile-info-*`, `tsa-info-*`, `eft-credit-*`, `flight-*` … |
| Section nav | `li#<id> > button.js-profile-page-button` | `li > a` by text (selected `li` has class `selected`) |
| X / Cancel | `.modal-header__close.js-close` (aria-label "close") / `.js-profile-cancel-button` | `button.btn-close` / `.modal-cancel` |
| Save | `.js-profile-save-button` | `#save-my-profile-changes` (`disabled` while a field has an error) |

## User menu on the dashboard
The header is built 2-5 s after load. `document.querySelector('#user-profile-accordion-button').click()` expands `#user-profile-accordion-panel`: sign-on info, "My Profile" (`li#MyProfile > button`), "Log Out". The panel is `aria-hidden="true"` until expanded (`dtsClick` returns NOT FOUND for its items before). Then `dtsClick('My Profile', {scope:'#user-profile-accordion-panel'})`; wait ~2.5 s → `#profile-modal.modal--open` on "Personal Information".

### Same menu on legacy-header pages
Header `.header-user-name` (`div.dropdown.dts-header-status-dropdown`: toggle `a.dropdown-toggle`, name in `span.dts-header-login-text`) needs a real click on the toggle (`find` → `computer left_click` its ref); a script click on the inner span does nothing. It opens `.dts-header-profile-dropdown-menu` with `#MyProfile` "My Profile" (opens `#myProfileModal`), `#LogOut`, and hidden `#ResetProfile` (never click: `shell-and-tools.md#Global header and nav, legacy shell`).

---

## Dashboard My Profile dialog (frame)
`#profile-modal` on `/dts-app/pubsite/dashboard` (no URL change). One section form shows at a time (the active one has class `is-active`); all 16 are in the DOM, the others hidden. Read only the open section: `pageMap({scope:'#profile-modal'})` without `hidden` (which would print every section's personal data), or scope to its form `#profile-<x>-form` (e.g. `#profile-card-accounts-form`). pageMap shows required, max length and locked state (`req`, `max=`, `disabled`, `ro`); DTA-locked fields: "What a traveler can and can't edit".

pageMap prints every option of a select on one line; Title / Rank (584 options), Preferred Lodging (369) and the Rewards airline list (1068) make very long lines. Read the selected value instead: `document.getElementById('<id>').selectedOptions[0].text` (all options: `[...document.getElementById('<id>').options].map(o=>o.text)`).

Switch sections with `document.querySelector('#<id> button').click()` or `dtsClick('#<id>')` (`<id>` from the table), then wait 0.7 s. Switching is blocked while the current section has an error (see Validations).

Text inputs: type with real keystrokes (`find` → `computer triple_click` → `computer type` → Tab; checks run on blur); scripted `.value` is untested here. pageMap masks digit runs of 7 or more: check a typed phone or account number against the input's `.value`.

| Group | Section label → `li` id |
|---|---|
| User Profile | Personal Information `#personalInformation` · Addresses `#addresses` · Passport Information `#passportInformation` · Emergency Contact `#emergencyContact` · Service or Agency Info `#serviceAgency` · Duty Station `#dutyStation` · Form Printing Preferences `#printingPreferences` |
| Accounting | Accounting Information `#accountingInformation` · EFT and Credit Card Accounts `#cardAccounts` |
| Travel Preferences | TSA Secure Flight Information `#tsaInformation` · Flight `#flight` · Rental Car `#rentalCar` · Lodging `#lodging` · Smoking Preference `#smokingPreferences` · Rewards Programs `#rewardsPrograms` · Remarks `#remarks` |

---

## Section: Personal Information (`#personalInformation`)
`#profile-first-name`, `-last-name`, `-middle-initial`, `-home-phone`, `-email`, `-ssn` (masked). Sex radios `#profile-gender-male`, `#profile-gender-female` (name `profile-gender`).

## Section: Addresses (`#addresses`)
Mailing `#profile-mailing-{address-1,address-2,city,state,zip}`; residence `#profile-residence-{address-1,address-2,city,state,zip}`; checkbox `#profile-same-as-mailing` (ticking it leaves the residence fields enabled; whether it copies the values is untested).

State / Province / Region is a free-text lookup (max 2), not a select. Type e.g. "C", wait 2 s for `.ui-autocomplete` rows. Rows mix states and countries ("CA - CALIFORNIA", "CT - CONNECTICUT"…, then "CA - CANADA"…): two rows start "CA". Same widget on `#profile-residence-state` and `#profile-duty-state` (untested).

## Section: Passport Information (`#passportInformation`)
Blocks "Official Passport (No Fee)" and "Regular Passport (Tourist)": `#profile-official-passport-<f>` and `#profile-regular-passport-<f>`, `<f>` = `number`, `expiration`, `first-name`, `middle-name`, `last-name`, `birthdate`, `city`, `country`. Country is a free-text 3-character code (no lookup).

## Section: Emergency Contact (`#emergencyContact`)
`#profile-emergency-contact-name`, `#profile-emergency-contact-phone`.

## Section: Service or Agency Info (`#serviceAgency`)
- Type radios Civilian `#profile-agency-type-civilian`, Officer `-officer`, Enlisted `-enlisted` (name `profile-agency-type`).
- Selects `#profile-agency-rank`, `-tech-status`, `-air-crew-status`, `-active-reserve-category`, `-reserve-category`.
- `#profile-agency-service` (text + lookup: type a code prefix; rows "<CODE> - <name>", e.g. "MAR" → "MARINE CORPS - United States Marine Corps"), `#profile-agency-unit`.

Options:
- Title / Rank (584): grade strings such as "GS-12", "MG-02", "NA-07"; first "Nothing selected"
- Tech Status, Air Crew Status: YES | NO
- Active/Reserve Category: Nothing selected | A-Active Duty | N-National Guard | V-Reserve
- Reserve Category (25, labels "<code> - <description>"): Nothing selected, then codes II, PJ, PK, RE, RH, RM, RU, SA, SG, TB, UF, UP, UQ, US, UT, UX, V1, V2, V3, V4, V5, YD, YL, YN

## Section: Duty Station (`#dutyStation`)
`#profile-duty-` + `present-station`, `organization`, `printed-org`, `routing-list`, `self-ao-approval`, `advance-auth`, `mandatory-gtcc`, `address-1`, `address-2`, `city`, `state` (lookup), `zip`, `contact-phone`, `fax`, `mail-code`, `clearance`, `work-hours`, `time-zone`.

Options:
- `#profile-duty-work-hours`: (blank) | 1 | 2 | … | 24
- `#profile-duty-time-zone` (no blank): GMT (01) | CIT (02) | MAT (03) | BST (04) | ATL (05) | EST (06) | CST (07) | MST (08) | PST (09) | AST (10) | HST (11) | MIT (12) | WPT (13) | GST (14) | ART (15) | JST (16) | OST (17) | CCT (18) | IST (19) | PAT (20) | CRT (21) | MET (22) | EET (23) | CET (24)

## Section: Form Printing Preferences (`#printingPreferences`)
- Radios (No | Yes): `#profile-print-authorizations-ssn-no` / `-yes` "Display full SSN?" (authorizations); `#profile-print-itinerary-no` / `-yes` "Print itinerary information for reservations?"; `#profile-print-vouchers-ssn-no` / `-yes` "Display full SSN?" (voucher); `#profile-print-vouchers-itinerary-no` / `-yes` "Print a list of receipts that are attached to the voucher?".
- `#profile-print-cash-advance-preferences` select: Default | None
- `#profile-printgroup--auth-preferences` select (double hyphen is real): Summary | Summary and Individual
- Attachments checkboxes: Document History `#profile-print-history`, Accounting Detail `#profile-print-accounting-detail`, Privacy Act `#profile-print-privacy-act`

## Section: Accounting Information (`#accountingInformation`)
One select, `#profile-accounting-information-default-accounting-code` "Default Accounting Code Label": "Nothing selected", then the LOA labels set up for the traveler's organization.

## Section: EFT and Credit Card Accounts (`#cardAccounts`)
`table.profile-accounts-table` is a read-only summary of the accounts on file (Account Type, Account Number, Routing Number, Expiration Date); numbers are unmasked in the DOM, and editing the inputs below does not change it until saved.
GTCC expiry on file: read only the Expiration Date cell of the "GOVCC" row: `[...document.querySelectorAll('#profile-modal table.profile-accounts-table tr')].filter(r => /GOVCC/.test(r.cells[0]?.innerText)).map(r => r.cells[3].innerText.trim())`. Untested: the cell's date format, and whether the expiry input below is prefilled with the saved value.
`#profile-card-accounts-` + inputs `gtcc-account-number`, `gtcc-expiration-date` (`MM/YY`), `checking-routing-number`, `checking-account-number`, `saving-routing-number`, `saving-account-number`, and radios `mandatory-etf-payment-yes` / `-no` ("etf" typo is real).

## Section: TSA Secure Flight Information (`#tsaInformation`)
On-screen rule: enter data exactly as on the government ID; no suffix (Jr) in the last name.
`#profile-tsa-information-` + `first-name`, `last-name`, `middle-initial` (Middle Name), `gender-male` / `-female`, `date-of-birth`, `known-traveler-number`, `redress-number`.

## Section: Flight (`#flight`)
`#profile-flight-` + `preferred-airport` (lookup), `seat-preference`, `special-meal-request`, `accessibility-disabilities-blind` / `-deaf` / `-meet-and-assist` (checkboxes), `accessibility-special-needs`, `miles-from-home`, `miles-from-office`.

Preferred Airport lookup: type 3 letters; rows "<CODE> - <name>, <ST> (<country>)" also match inside names ("SAN" gives "SAN - San Diego International, CA (USA)", "PUS - PUSAN, REP. OF KOREA", "SAF - SANTA FE, NM (USA)"). Untested: what the field holds after a row is picked.

Options:
- Seat: No Preference | Aisle Seat | Window Seat
- Special Meal Request (19): No Preference | Asian Vegetarian | Baby Food/Infant | Bland | Child's Meal | Diabetic | Fruit Plate | Gluten Free | Hindu - Non-Vegetarian | Kosher | Low Calorie | Low Cholesterol/Low Fat | Low Sodium | Muslim | Lactose Free | Raw Vegetarian | Seafood | Vegetarian | Vegetarian/Lacto-ovo

## Section: Rental Car (`#rentalCar`)
`#profile-rentar-car-preferred-rental-car` and `#profile-rentar-car-special-needs` ("rentar" typo is real).

Options (60): Nothing selected | Able Rent-A-Car | Ace Rent-A-Car | ACO Rent A Car | Advantage Rent-A-Car | Alamo | Americar Rental System | Austrian Car Rental | Auto Europe | Autorent | Avis Rent-A-Car | Budget | Capps Van Rental | Continental Car Rental | County Car | Discount Car Rentals | Dollar Rent-A-Car | Econo Car | Enterprise Rent-A-Car | Europcar | European Car Resv | Executive Car | Exoticar Express | EZ Rent A Car | Fox Rent-A-Car | Hayat Car Rentals System | Hertz | Holiday Rent A Car | I.T.S. | I.T.S. | Imperial | Interamerica | Kemwel | Kenning Car & Van Rental | L and M Rental | Localiza | Magic Rent A Car | Malone Rental Cars | Midway Rent-A-Car | National Car Rental | New Frontier Cars | Next Car | Nissan Rent A Car | Ofran Cars | Payless Car Rentals | Practical Car Rental | Preferred Rent A Car | Red and Blue | Rent Rite | Routes Car Rental | Royal Rent A Car | Sakura Rent A Car | Sixt Rent A Car | Southwest Car Rental | Specialty Van | Sunshine Rental | Thrifty Rent-A-Car | U-Save Auto Rental | Unidas Rent A Car | US Rent-A-Car

## Section: Lodging (`#lodging`)
`#profile-lodging-preferred-lodging`; checkboxes `#profile-lodging-accessibility-disabilities-blind` / `-deaf` / `-handicap`; `#profile-lodging-special-needs`. The select has 369 hotel-chain names, alphabetical (first "Abotel", last "Wyndham Resorts"), with no "Nothing selected" entry, so a profile with no saved preference shows the first chain selected.

## Section: Smoking Preference (`#smokingPreferences`)
Radios, name `profile-smoking-preferences-smoking`: Yes | No.

## Section: Rewards Programs (`#rewardsPrograms`)
Blocks: Flight, Rental Car, Lodging. Add stages the entry in the dialog. Untested: the row Edit's Save and Delete, and whether staged Rewards changes need the footer Save.

| Control | Handle | Does |
|---|---|---|
| Edit (row) | `.js-edit-reward-button` | Inline edit: airline shown as text (fixed), number input `#profile-rewards-reward-number__flight1`, Cancel `.js-cancel-add-reward-button`, Save `.js-add-reward-button` |
| Delete (row) | `.js-delete-reward-button` | Untested (presumably removes the saved program) |
| Add New Frequent Flyer / Renter / Guest | `.js-to-add-reward-button` (one per block: click by label) | Shows an inline form: select `#profile-rewards-airline__flight` (AIRLINE), `__rental` (RENTAL CAR COMPANY) or `__lodging` (HOTEL), input `#profile-rewards-reward-number__flight` / `__rental` / `__lodging`, Cancel `.js-cancel-add-reward-button`, Add `.js-add-reward-button` |

Options: airline `__flight` 1068 ("Select", "40-Mile Air", "Action Airlines" … "Zambian Airways"); `__rental` 59 ("Select" + the Rental Car list without "Nothing selected" and "Fox Rent-A-Car"); `__lodging` 370 ("Select" + the 369 Lodging chains).

## Section: Remarks (`#remarks`)
Textareas `#profile-remarks-personal` (2000), `#profile-remarks-other` (2000), `#profile-remarks-travel-agency` (150).

---

## Validations (without saving)
Checks run on blur (Tab after real keystrokes). A failing field gets class `form-input--error` (itinerary dialog: `myerror`).
- `#profile-duty-fax` with anything except digits, hyphens and X: "The Duty Station Fax Number field is restricted to numbers, hyphens, and the letter ‘X’" (under the field and as an `.alert` line).
- Dates take `MM/DD/YYYY` only (no datepicker). Passport expiration as letters or `2030-12-31`: "The input for Expiration Date field is invalid". No past-date or range check: an expiration of `01/01/2000` or a Date of Birth of `12/31/2099` passes.
- Passport Number takes letters and digits; punctuation gives "The input for Passport Number field is invalid".
- No inline message: Mail Code, Clearance, Redress Number, and lookup fields (state, Service / Agency, Preferred Airport) when the typed text isn't picked from the list. Messages for an emptied required field are untested.
- A section in error: its button gets class `has-error` and aria-label "Error on <Section> Form". In the dashboard dialog, clicking another section silently does nothing (dtsClick still returns "clicked") until the field is fixed or the dialog closed.
- Itinerary dialog: switching sections with an error opens `#dts-legacy-error-modal` "An Error Has Occurred": "Please clear error(s) in current category." Two controls both read "Close" (`.btn.btn-primary` and the X `.btn-close`): `dtsClick('#dts-legacy-error-modal .btn-primary')`.

## Leaving the profile without saving
X or Cancel (handles in the table at the top) closes at once with no "unsaved changes" warning, and edits are discarded. Cancel works even with a field in error. On the dashboard, Cancel also removes `#profile-modal` from the DOM and collapses the user menu (no reload): reopen through the menu.

---

## Itinerary-page profile dialog (`#myProfileModal`), differences from the dashboard dialog
Opens on "Personal Information". Every field has a hidden `compare-*` twin: ignore them (don't pass `hidden:true`). On a document's Review Profile page the same modal has Document/Permanent Profile columns and a Compare Profile button: `document-view.md#Review Profile (authorization and voucher)`.

Differences by section:
- **Personal Information, Emergency Contact, TSA**: `profile-info-first-name` / `-last-name` / `-middle-initial` / `-male` / `-female` / `-ssn` / `-home-phone` / `-email`; `profile-info-emergency-contact-name` / `profile-info-emergency-contact-phone`; `tsa-info-first-name` / `-last-name` / `-middle-initial` / `-male` / `-female` / `-birth-date` / `-traveler-number` / `-redress-number`.
- **Addresses**: `profile-info-mailing-last-address-primary` / `-secondary`, `profile-info-mailing-city` / `-state` / `-zipcode`; residence `profile-info-residence-last-address-primary` / `-secondary` / `-city` / `-state` / `-zipcode`. Ticking `#profile-info-residence-same-mailing` hides the residence fields.
- **Passport Information**: prefix `profile-info-official-passport-` / `profile-info-regular-passport-` + `first-number` (Passport Number), `first-name`, `middle-name`, `last-name`, `birth-date`, `city`, `state-country` (Country), `expiration-date`.
- **Service or Agency Info**: disabled: type radios `profile-info-service-agency-civilian` / `-officer` / `-enlisted`, Title / Rank (a text input `#profile-info-service-agency-title-rank`, not a select), Tech Status, Air Crew Status, Active/Reserve Category (same options, blank first) and Reserve Category. Not disabled: `profile-info-service-agency` (Service / Agency), `profile-info-service-agency-unit` (Unit).
- **Duty Station**: Present Station `#profile-info-present-sation` (typo is real). Organization, Printed Org, Routing List, Self AO Approval, Advance Authorization and Mandatory use of GTCC are plain text, not inputs. Prefix `profile-info-duty-station-` + `address-primary`, `address-secondary`, `address-city`, `state-province-region`, `zipcode`, `phone-number`, `fax-number`, `mail-code`, `clearance`, `work-hours` (select, 1..24, no blank), `time-zone` (select, same 24 options).
- **Form Printing Preferences**: same options. Radios `authMaskSsn` / `authUnmaskSsn`, `printItineraryNo` / `printItineraryYes`, `vchMaskSsn` / `vchUnmaskSsn`, `printReceiptNo` / `printReceiptYes`; two unnamed selects (Cash Advance Preferences, Group Authorization Preferences); checkboxes `#DocumentHistory`, `#AccountingDetail`, `#PrivacyAct`.
- **Accounting Information**: not a native select. Click the trigger button `#accounting-info-default-accounting-code` (class `dropdown-input-button-trigger`) to open panel `#left-dropdown-menu`: search box `#left-dropdown-search-input`, a "← Back" link (closes the list) and the organization's LOA labels. A second panel `#right-dropdown-menu` has `#right-dropdown-search-input`.
- **EFT and Credit Card Accounts**: accounts are read-only text columns. On-screen rule: "Enter only one account with a routing number." Radios `#eft-credit-yes` / `#eft-credit-no` (disabled). Inputs `eft-credit-` + the dashboard suffixes (`gtcc-account-number` …).
- **Flight**: `flight-preferred-airport` (max 5), `flight-seat-preference` (Select | No Preference | Aisle Seat | Window Seat), `flight-special-meal-request` ("Select" first, then the 18 meals; no "No Preference"), checkboxes `flight-disabilities-blind` / `-deaf` / `-meet`, `flight-special-needs`, `flight-miles-from-home` / `flight-miles-from-office`.
- **Rental Car, Lodging, Smoking**: `preferred-rental-car` ("Select" first, 60 options), `rental-special-needs`; `preferred-lodging` ("Select" first, 370 options), checkboxes `lodging_disabilities-blind` / `-deaf` / `-handicap` (underscore is real), `lodging-special-needs`; radios `smoking-preference-yes` / `smoking-preference-no`.
- **Rewards Programs**: saved programs are cards with text links "Edit" and "Delete"; "Add New Frequent Flyer/Renter/Guest" are buttons. Add form: select (first option ". . .", airline list 1068) + number input (max 20) + "Add" `.save-rewards-program-card-button`; no inline Cancel. "Add" with empty fields stages a blank row (airline ". . .") that the dialog's Cancel discards. Hidden cards: edit card `.rewards-programs-editable-card` (Cancel, Add) and removal card `.rewards-programs-removal-card` ("Are you sure you want to delete this frequent flyer program? This action cannot be undone." with Cancel and "Remove Program", which removes the program).
- **Remarks**: `travel-preferences-personal-remarks`, `-other-remarks`, `-travel-agency-remarks` (all 2000 here; travel agency is 150 on the dashboard).

---

## Dialog: Review and Update Profile (`#profile_review_update_modal`)
Opens by itself on every load and reload of Create Itinerary (`/dts-app/MyItinerary/showItinerary?progRecId`), Edit Itinerary, Local Voucher create, Group Authorization create and Edit Group Itinerary. Sits above Profile Validation; a backdrop blocks the page until both are closed. Text: "It has been 60 days since your profile was updated. Do you need to open your profile to make any updates?" plus a summary of personal data.
- X (`button.btn-close`) and "Continue without Updating" (`button.btn.btn-link`) close only this pop-up; the other stays open.
- "Open Profile" `#travelerProfileModal` (onclick `openUserProfileModal()`; the other pop-up's button has the same id, so scope the click to one pop-up): closes both pop-ups and opens `#myProfileModal` on "Personal Information". After the profile closes, the pop-ups stay closed until the page reloads.

## Dialog: Profile Validation (`#profile_validation_update_modal`)
Same trigger, summary block and three controls as Review (its X has aria-label "Close Modal"). Text: "Please review and confirm profile information before creating a document for the first time. Contact your DTA to update read-only information."

## Dialog: Update Permanent Profile: GTCC (`#gtcc_modal`)
Hidden on load; X is `button.btn-close.gtcc-modal-action`. Appears after "Continue" (`#btnSubmitContinue`) on Create or Edit Itinerary (also group authorization) when the trip ends after the GTCC's expiry. Its text says "Your Government Travel Charge Card (GTCC) will expire in less than 30 days. Please update it now." On Edit Itinerary it is titled "Update Document Profile: GTCC" and has an "Update Permanent Profile" checkbox (`#gtcc-doc-to-permanent`), ticked by default, so Save there also changes the permanent profile.

| Control | Handle | Does |
|---|---|---|
| Credit Card | `#gtccaccountNumber` (max 16) | New GTCC number |
| Expiration Date | `#gtccexpirationDate` (`MM/YY`, max 5) | New expiration |
| Continue Without Updating | `button.btn.btn-link.gtcc-modal-action` | Dismisses the pop-up, no change; document creation continues |
| Save | `button.btn.btn-primary.gtcc-modal-action-save`, onclick `saveGTCC()` | Writes the GTCC to the permanent profile. Starts `disabled`; whether filling the fields enables it is untested |

## Dialog: Traveler's GTCC Expired (`#gtcc_expired_modal`)
Hidden on load on the itinerary page and document pages; trigger untested. Text: "The traveler's Government Travel Charge Card (GTCC) has expired. To book air or rail reservations, their GTCC must be up-to-date. Please contact the traveler or their DTA to update." X, "Close" and "Continue without Updating" (all `.gtcc-modal-action`) only dismiss; no fields.

---

## Flows

### Open the profile and find a given section (dashboard)
1. Open the menu and "My Profile" (see "User menu on the dashboard").
2. Switch to the section (id table under "Dashboard My Profile dialog").
3. Read: `pageMap({scope:'#profile-modal', text:true})`; the section's lines come after "Collapse Navigation".
4. Close with the X or Cancel.

### What a traveler can and can't edit
- DTA-managed fields are `disabled` or `ro` in pageMap. DTA-only: SSN; Service or Agency Type, Title / Rank, Tech Status, Active/Reserve Category, Reserve Category (the Officer type radio is only `ro`, not `disabled`: treat it as locked too); Organization, Printed Org, Routing List, Self AO Approval, Advance Authorization, Mandatory use of GTCC; Mandatory EFT Payment. Air Crew Status is editable in the dashboard dialog and locked in the itinerary dialog.
- Everything else is traveler-editable, including GTCC and bank account numbers and Default Accounting Code Label.

### Dismiss each profile pop-up without updating (itinerary page)
1. Dashboard → `#create-new-button` → "Routine TDY Trip" (`#create-routine-TDY-trip`) → itinerary page; wait ~3 s. Both pop-ups are open, Review on top.
2. `dtsClick('Continue without Updating', {scope:'#profile_review_update_modal'})`, then the same with `{scope:'#profile_validation_update_modal'}`. No backdrop remains.
3. Both come back on every reload of the page; dismiss again.
Stop point: both pop-ups closed, no document yet. "Continue" `#btnSubmitContinue` creates the document (then `#gtcc_modal` may open: dialog above). The "Cancel" link at the bottom of the itinerary page leaves without creating a document → `/dts-app/pubsite/all/view` (dashboard).

### Save a profile edit
- Footer Save (`.js-profile-save-button` / `#save-my-profile-changes`) writes the permanent profile. Every dashboard section shows: "Changes to the permanent profile do not affect any existing travel documents."
- From a document's Review Profile page ("Open Profile" `#documentProfileModal`), or from the pop-ups' "Open Profile" on Edit Itinerary or Edit Group Itinerary: untested whether Save writes the document copy or the permanent profile. The modal carries an "Update Permanent Profile" checkbox `#doc-to-permanent` (hidden on Create Itinerary).
- Untested: whether Save writes only the current section or all 16 (Rewards: see that section), and what Save shows afterwards: reopen the section and re-read the fields to confirm.
