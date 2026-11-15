# Local Vouchers, Group Authorizations, TDY Vouchers
Last verified: 2026-10-31

Left nav (`#flow-controller`): `dtsClick('<label>', {scope: '#flow-controller'})`; items per document type: `sitemap.md#Local voucher`, `sitemap.md#Group authorization`, `sitemap.md#TDY voucher`. "Continue" on the Review and Pre-Audits panes is `[name=continue]`.

# PART 1: LOCAL VOUCHER

## Dashboard: Local Voucher menu item and cards
- Menu: `dtsClick('#create-new-button')`, then `dtsClick('#create-lvchDoc')` (navigates to the create page).
- Tab `button.doctype-button.local-vouchers` ("N Local Vouchers"); empty text "You have no local trip vouchers."
- Unsigned card: `h3` "Document Name: <doc name>", status `created`, "Departing on MM/DD/YYYY" (no TA Number line), primary "Edit", `button.options-menu` → "Print Local Voucher", "Remove Local Voucher..." (`a.delete-modal-link`; opens `#dts-confirmation` "Remove Document"; steps: flow "Delete a local voucher").
- Name pattern: `<initials><MMDDYY of voucher date>_L<nn>` (`<nn>` is a running number, not always 01).

## Local Voucher create page
- URL: `/dts-app/LocalVoucher/create?progRecId`. No document exists until Continue succeeds.
- Two profile pop-ups open on every load: `dtsClick('Continue without Updating', {scope: '#profile_review_update_modal'})`, then the same with `#profile_validation_update_modal`.

| Control | Handle | Notes |
|---|---|---|
| Voucher date | `#voucher-date-input` {req} | Default today; type MM/DD/YYYY |
| Reference | `#reference` {max=30} | Optional. After the date, Tab lands on the datepicker icon, not here: focus `#reference` by script, then `type` |
| Are You Attending a Conference or Event? | `#attend-conference-select` {req} | No* (value `N`) \| Yes. Yes reveals `#event-name` {req, 3-32 chars} |
| Continue | `[name=continue]` | Creates the document and opens its Expenses page |

Validation messages stay on screen until the next Continue, even after the field is fixed.

## Expenses page (Local Voucher)
- URL: `/dts-app/MyExpenses/showExpenses?docId&rr&receipts&newDoc&roa&viewOnly&adjustMode`. Same layout as `finances.md#Expenses page` (cards, Sort By, Import PDF, Expense Summary), but its Add dialog differs (below): drill-down type picker, 42 local types, a Purpose field, Expense Date defaulting to the voucher date, mileage typed by hand.
- Sort By `#expenses-sort-by-button`: Date (Newest)* \| Date (Oldest) \| Has No Attachments \| Name (A-Z) \| Name (Z-A) \| Amount (Highest) \| Amount (Lowest) \| Documents.
- Add `#add-expense-modal-button` opens "Add New". Import PDF `button.js-import-pdf`: `finances.md#Dialog: Import PDF`.

### Add New dialog (`#popup-modal`, section `#add-expense`)
Always opens as a "Select Type" picker: top-level `ul.selector-menu-list` (12 rows) and one `ul.sub-menu-list` per category (first row "Back"). Pick by script: click the category row's inner `div`, then the `li.selector-option--sub-menu` whose text matches (carries `data-mode`, `data-expensetype`). Typing in `#add-new-expense-input` ("Type to filter") instead filters all types into one list.

Top-level rows: "Add Expense From GTCC" (`data-value=import-from-gtcc`; a button row, see below) and the 11 categories below (Documents last).

42 local expense types (`data-mode` code in brackets):

| Category | Types | Family |
|---|---|---|
| Conference Registration Fee | Conference in the Local Area Not Held at the PDS [CLANP] | A |
| Government Automobile | GOV Auto - Fuel/Oil/Charging [GAFOC]; GOV Auto - Insurance Traveling in Foreign Locations [ITFL]; GOV Auto - Parking Fees [GAPF]; GOV Auto-Ferry Fares, Storage Fees, Guard Fees, and Repairs [FSGR] | A |
| GTCC | Credit Card Surcharge up to 4% [CCSU]; Cross Border Processing Fee [CBPF]; Late Fee Due to No Personal Fault of the Traveler [LFNPF] | A |
| International Travel Expenses | Foreign Currency Conv Fees [CCFEE] | A |
| Mileage Expenses | Other Mileage Rate POV - GOV Available and Authorized [DGV3]; Other Mileage Rate POV - Medical Travel [POV]; Private Auto - Local Area [6POC]; Private Motorcycle - Local Area [7POC] | B |
| Occasional Meals and Lodging | Military Guards - Meals Purchased Behalf Prisoner [MGM]; Occasional Lodging - Not Provided In-Kind [OLNIK]; Occasional Meals - Not Provided In-Kind [OMNIK] | A |
| Recruiting Expense | Recruiter - Meals Purchased at non-Government Events [RMEAL]; Recruiter - Official Telephone Calls [RPHON]; Recruiter - Other Small Required Expenses [ROTHE]; Recruiter - Parking [RPARK]; Recruiter - Photographic Copies of Vital Docs [RPHOT]; Recruiter - Snack [SNACK] | A |
| Rental Car Expenses | Rental Car - Ferry Fees/Fares [RCFF]; Rental Car - Fuel/Charging [RCFC]; Rental Car - Local Area [RCLA]; Rental Car - Parking [RCP]; Rental Car - TMC Fee [RCTF] | A |
| Transportation Expenses | Bridge, Road, or Tunnel Tolls (Not High Occ Toll Lanes) [BRTT]; Ferry Fees/Fares [FFL]; Local Public Transit When Tokens, TKT, Fares are not Given [LPT]; Parking - Local Area [PLA]; TNC Fares (Rideshare) - Local Area [TNCFR]; Taxi - Local Area [TLA] | A |
| Z-Financial Reconciliation used by DTA | Debt Collection (CCV) [CCV]; Debt Over Collected (CCV) [DOC]; EFT Return [EFTR]; GTCC EFT Return [GEFTR] | C |
| Documents | Constructed Travel Worksheet (CTW); Local Voucher (Form 1164); Memo; Travel Orders | D |
| Documents | Other | E |

Form families (fields in order):
- **A** (29 types): "Attach Receipt"; Purpose* `#expense-purpose-new-modal-input` (free text, press Return to commit; no preset list); Expense Date* `#expense-date-new-modal` {max=10} (default = voucher date); Expense Amount* `#expense-amount-new-modal`; "Currency Converter" (`finances.md#Currency Converter`); Method of Reimbursement `#expenses-mor-button-new-modal` (button + list `.js-mor-dropdown li`: `GTCC ending in **<last4>` = `GOVCC`, default; "Personal" = `PERSONAL`); Notes (max 500).
- **B** (4 mileage types): "Attach Receipt"; Expense Date*; Purpose* `#expense-purpose-new-modal-input` (as A); Start Location* `#starting-location-local-new-modal-input` {max=50}; End Location* `#ending-location-local-new-modal-input` {max=50}; miles `#miles-new-modal` {max=10, default 0}; cost `#miles-cost-new-modal` (read-only, miles x rate; the rate is the `data-rate` attribute of `#miles-rate-new-modal`, not an input: read it, don't assume one); Method of Reimbursement (default Personal); checkbox "Create a separate expense for round trip" `#round-trip`; Notes.
- `#round-trip` changes nothing on the form (cost not doubled). On Add it creates TWO cards: the one entered and a return card with Start and End swapped (same date, miles, cost, purpose); neither card shows a round-trip flag. Ticked: type the one-way miles. Unticked: type the round-trip total.
- **C** (4 Z-Financial types): as A, but Method of Reimbursement defaults to "Personal".
- **D** (CTW, Local Voucher (Form 1164), Memo, Travel Orders): "Attach Document"; Submit Date `#expense-date-new-modal` (default today); Notes* (max 500). No amount, no purpose.
- **E** ("Other"): as D plus Document Name* `input.expenses-form__name` {max=26}.
- Add needs: A/B/C a Purpose and a nonzero amount (B: the computed cost); D/E an attached file and Notes (E also Document Name). Otherwise the dialog stays open.

Mileage Start/End location widget (family B):
- Start and End each open their own list, and both can be open at once. Scope option clicks to that field's container: `#starting-location-local-new-modal` (Start) or `#ending-location-local-new-modal` (End). Rows are `li.selector-option` ("My Residence", "Duty Station"); click the row's inner `div`:
  `[...document.querySelectorAll('#starting-location-local-new-modal li.selector-option')].find(li => li.innerText.trim() === 'Duty Station').querySelector('div').click()`
- Typing filters the two presets. Free text: type it and press Return; kept as typed (no geocode).
- Picking locations does not fill `#miles-new-modal`: focus it by script, type the miles with real keystrokes, then Tab to fill the cost. Focus the Purpose input the same way: `find` can miss both while they are on screen. If the user gave no mileage, look it up in Travel Tools → Distance Calculator (`/dts-app/Distance/view`, `shell-and-tools.md#Distance Calculator`).
- Start "Duty Station" + End "My Residence" replaces the miles row with "If traveling to or from your residence, you won't be reimbursed for your daily commute." (other orders untested).
- "Clear Selection" on Start/End is `.js-clear-super-selector`; the first one on the form belongs to Select Type, so scope clicks.

Dates: an Expense Date one day after the voucher date is accepted (larger gaps untested) and widens the voucher's dates to cover it (Review shows "Local Voucher Dates: MM/DD/YYYY - MM/DD/YYYY"). Add one expense per date to cover several days.

Receipts: "Attach Receipt" (A/B/C) or "Attach Document" (D/E) swaps the dialog to the attach panel. Its hidden `input[type=file]` takes one file, accept `.jpg,.jpeg,.png,.bmp,.gif,.tif,.pdf`. Upload steps and the 48-character filename limit: `finances.md#Dialog: Attach Receipt / Attach Document` ("Uploading a file").

"Add Expense From GTCC" opens panel "Import Expense" (`section#import-gtcc-page`): one accordion per transaction date (`.gtcc-date-header__title`), a checkbox `[name=gtcc-checkbox-...]` per transaction, "Import" (disabled until one is ticked). Checkboxes may all be disabled ("This expense cannot be imported."). Transactions are the traveler's card data: do not record.

Closing the dialog: footer "Cancel" (visible once a type is picked) or "Close Modal" X (two buttons share the label; use the first visible). `#popup-modal` stays in the DOM and reports a size when closed: test for `.expenses-card` rows or the form fields, not the container.

### Expense card (`li.expenses-card`)
Collapsed row shows the Method of Reimbursement code ("IBA" for the GTCC option, "EFT" for Personal). "Details" expands an inline edit form (same fields, plus Attachments). "Options Menu" (kebab): "Duplicate Expense" `li.js-duplicate-expense`, "Delete Expense" `li.js-delete-expense` (dialog: `finances.md#Dialog: Delete Expense?`).

## Accounting page (Local Voucher)
- URL: `/dts-app/MyAccounting/showAccounting?docId&rr&receipts&newDoc&roa&viewOnly&adjustMode`.
- "Add LOA" opens the LOA picker (`finances.md#LOA picker`); clicking an LOA link adds it to the document at once, no save step. With none added the page reads "No Lines of Accounting (LOA) have been added."
- The user's "default LOA" is the profile's Default Accounting Code Label (`profile.md#Section: Accounting Information`). With it unset ("Nothing selected"), no LOA is added, even after expenses are added. Whether a set default is added by itself is untested: check the LOA list; if empty, Add LOA and pick the link whose label matches it.

## Financial Summary page
- URL: `/dts-app/financialsummary/show?docId&rr&receipts&newDoc&roa&viewOnly&adjustMode`. Read-only.
- Totals can read $0.00 while expenses exist (e.g. with no LOA assigned; cause unconfirmed). Read the total from Accounting or Review Local Voucher instead.

## Review Profile page (Local Voucher)
- URL: `/dts-app/reviewsign/show?docId&page&roa&rr&viewOnly&adjustMode&pageState` (page=1, pageState=profile).
- Read-only profile summary (personal data: do not record). "Open Profile" `#documentProfileModal` opens the profile dialog; its Save writes the document copy or the permanent profile (untested which: `profile.md#Save a profile edit`).

## Review Local Voucher page
- URL: same `reviewsign/show` (pageState=tripSummary).
- Totals: Expenses Total and Calculated Trip Cost. With no LOA assigned, Balance Due and Net Distribution read 0.00 while Calculated Trip Cost holds the real total.

| Control | Handle | Notes |
|---|---|---|
| Edit (Reference) | `#referenceButton` | Inline editor: `#referenceId` (max 30), "Save" `#save` |
| Add Comments | `#commentsToAOButton` | Inline textarea `#commentsToAOTextAreaTripDetails` (max 2000), "Save" `#btnSave` |

## Pre-Audits page (Local Voucher)
- URL: same `reviewsign/show` (page=3, pageState=preAudits). Left-nav label "Pre-Audits" (authorizations: "Other Auths and Pre-Audits").
- Counters "N PRE AUDITS" and "N ADVISORIES" (`innerText` can drop the space: match `/(\d+)\s*PRE AUDITS/`); `#ctwLink` opens the Constructed Travel page in a new tab.
- Advisory "NO ACCT CODE ASSIGNED" shows while no LOA is selected: the document can't be approved until at least one LOA is selected and all expenses are allocated to an LOA (fix on Accounting).
- No "Other Authorizations" section. Reason-code and justification controls appear only when a pre-audit is raised (their labels: "Other Auths and Pre-Audits (group)" below).
- "Continue" opens Sign and Submit.

## Sign and Submit page (Local Voucher)
- URL: same `reviewsign/show` (page=4, pageState=sign). Steps: "Get to the Sign and Submit page" below.
- Controls as `authorization-create.md#Sign and Submit`: `#docStatus` checkbox (the user's to tick), `#routingList` (account-specific, first option preselected), `#commentsToAOButton`, and `#signSubmitBtn` "Submit Completed Document" (SIGNS AND SUBMITS: the user's to click; `dtsClick` refuses it).

# PART 2: GROUP AUTHORIZATION (traveler-level account, Group Access None)
Not blocked at traveler level: Continue creates a real group document with the logged-in traveler as its only traveler, and every group page opens.

## Group Authorization create page ("Create Group Itinerary")
- URL: `/dts-app/MyItinerary/groupAuthItinerary?progRecId` (menu link `#create-gauthDoc` points to `/dts-app/document/createGroupAuth?progRecId`, which redirects here).
- The same two profile pop-ups as the local voucher create page. After Continue, `#gtcc_modal` opens when the GTCC expires before the trip ends: "Continue Without Updating" (`profile.md#Dialog: Update Permanent Profile: GTCC`).

| Control | Handle | Options / behavior |
|---|---|---|
| Arriving (row N) | `#tdyLocations[N].arrivingDate` | Typing it fills "Leaving On" with the same date and defaults Departing to today |
| Departing (row N) | `#tdyLocations[N].departingDate` | Typing it sets "Returning On" to the same date. Select its text first: Tab alone does not replace the default |
| TDY Location | `#tdyLocations[N].name` | Autocomplete: type 3+ letters, wait ~2 s, click the exact suggestion (e.g. "SAN DIEGO, CA") |
| Traveling By / Returning By | `#travelN` / `#travel_return` | Air* \| Rail \| Rental \| Other (labels; option values not recorded here: on the authorization form "Rental" is value `Car`) |
| Time of Day / Return Time | `#timeN` / `#time_return` | Morning* \| Afternoon \| Evening |
| Rental Car? | `#rentalN` | No* \| Yes |
| add / delete row | `button.add_row` / `button.delete_row` | TDY location rows, max 20; the first row's add button has class `add-button-disabled` until the row is filled |
| Leaving On / Returning On | `#leaving-date-input` / `#returning-date-input` {req} | Auto-filled from Arriving / Departing (above) |
| Trip Duration | `#trip-duration-select` {req} | blank* \| 12 Hours or Less \| 12 - 24 Hours - With Lodging \| 12 - 24 Hours - No Lodging \| Multi-Day. Multi-Day appears only when Returning > Leaving and is not always auto-selected: set it and verify. Same-day dates drop Multi-Day and reset to blank |
| Leaving From / Returning To | `#leaving-location-type-select` / `#returning-location-type-select` {req} | My Duty Station \| My Residence* \| City or Zip. City or Zip shows `#leaving-location-input` / `#returning-location-input` {req} |
| Type | `#trip-type-select` | Temporary Duty Travel (Routine)* (value `AA-ROUTINE TDY/TAD`) \| Invitational Travel (value `E-INVITATIONAL`) |
| Purpose | `#tripPurposeType` | blank* \| Conference- Non-training \| Emergency - Personal \| Mission - Operational \| Special Agency Mission \| Training. Required, though the form shows no validation message: left blank, Continue lands on a "Sorry. We couldn't find the page…" page (`/dts-app/flow-controller/nav?page=gauthgrouptravelers&newDoc=true`) and creates nothing |
| Description (optional) | `#description` {max=2000} | |
| Are You Attending a Conference or Event? | `#attend-conference-select` {req} | No* \| Yes. Yes shows `#conference-select` {req} with the single option "Other" |
| Continue | `#btnSubmitContinue` | Validates; on success creates the document and opens Group Travelers |

Past dates are accepted; Leaving On must be under 180 days ahead. Name pattern: `<initials><CITY><ST><MMDDYY>_G01`.

## Group Travelers page
- URL: `/dts-app/GroupTravelers/show?docId&rr&receipts&newDoc&roa&viewOnly&adjustMode`. The "Travel team successfully created" alert may not show; the Group Travelers heading is the reliable sign.
- Left-nav "Flight: <from code> - <to code>" pages: `reservations-air-rail.md`.
- Manage Travelers `button.js-manage-trav` opens `#manage-travelers-modal`. Routing List `#select-routing-list` (account-specific; first selected).
- Dialog `#manage-travelers-modal`: Search By Name* \| SSN; First Name / Last Name (or SSN) inputs; "Search"; "Add to Group"; "Total Travelers: N (Max. 40)"; undefined travelers: `#undefined-travler-count` (sic), "Add Undefined Traveler", "Remove Undefined Traveler"; Sort By Last Name (A-Z)* \| Last Name (Z-A) \| First Name (A-Z) \| First Name (Z-A); page size 10* \| 50 \| 100; "Cancel" / "Save" (Save changes the traveler list). Search with empty fields finds nobody. Search results show other people's personal data.

## Edit Group Itinerary page
- URL: `/dts-app/MyItinerary/showGroupAuthItinerary?docId&rr&receipts&newDoc&roa&viewOnly&adjustMode`; reached from left nav "Group Itinerary", but has no left nav itself. The profile pop-ups appear again.
- Same form as create, titled "Edit Group Itinerary", but the TDY table has only Arriving | Departing | TDY Location (Traveling By, Time of Day, Rental Car?, Returning By, Return Time moved to Reservation Preferences); Type shows only "Temporary Duty Travel (Routine)". Continue `#btnSubmitContinue`.
- Hidden dialog `#itinerary-cancel-reservations-warning-modal` "Itinerary Updated" (says to check booked reservations and expense dates against the new itinerary, and that per diem entitlements were reset). OK `#itinerary-cancel-reservations-warning-modal-button`.

## Review Group Authorization page
- URL: `/dts-app/reviewsign/show?docId&rr&roa&viewOnly&page&adjustMode&editable&pageState` (page=2, pageState=tripSummary).
- Handles: "Add Reference" `#referenceButton`, "Add Comments" `#commentsToAOButton`, "Expand All" `#ExpandBtn`, "Collapse All" `#CollapseBtn`. Reservation Request shows "Reservation email has not been sent to the TMC." with disabled TMC/POC fields.

## Request Reservations page (group)
- URL: `/dts-app/request-reservations/page?docId&rr&receipts&newDoc&roa&viewOnly&adjustMode`.
- Fields (prefilled from the profile): `#contact-full-name` {req, max=50}, `#contact-phone-number` {req, max=20}, `#contact-email` {req, max=50}; `#tmc-group-id`, `#tmc-additional-comments` {max=250}.
- The group's TMC request: sends all group travelers' reservation preferences to the TMC. Distinct from the search pages' "Request TMC Assistance" (a TMC form for one search).
- "Send Request and Continue" sends to the TMC (where it leads next is unmapped); "Cancel Reservations" cancels reservations (`dtsClick` refuses both without `{allow}`); "Continue without Sending" only navigates.

## Review Reservations page (group)
- URL: `/dts-app/reservations/trip-summary/show?docId&rr&receipts&newDoc&roa&viewOnly&adjustMode`; heading "Group Reservation Preferences" (`#step-title`). Each "FLIGHT to <city>" row has a "Book" link to `/dts-app/reservations/tsa-info/show?gotoAir&docId&roa&rr&viewOnly&adjustMode&tripLeg`, which starts the booking flow (untested). `dtsClick` refuses "Book"; the left-nav "Flight: ..." item opens the same page.

## Expenses, Per Diem, Accounting, Cost Distribution (group)
- Expenses `/dts-app/MyExpenses/showExpenses?docId...`: same chrome as the local voucher page (`#add-expense-modal-button`); the group Add dialog's type list is unmapped.
- Per Diem `/dts-app/PerDiem/showPerDiem?docId...`: "Review Group Per Diem Amounts"; "Adjust Per Diem Amounts" button, "Reset all adjustments" link, "Group similar days" toggle `#group-similar-days-icon` (default on); location groups "TDY: <city>, <ST> (n days)" with DATE | LODGING COST | LODGING ALLOWED | M&IE ALLOWED.
- Accounting `/dts-app/MyAccounting/showAccounting?docId...`: as the local voucher Accounting page; also advances and scheduled partial payments (SPP) for trips over 45 days.
- Cost Distribution `/dts-app/MyCostDistributions/showCostDistributions?docId...`: heading "Distribute Costs"; all costs must be distributed before the group authorization can be approved. Accordions "Distributed Expenses" `#distributed-expenses-accordion-button` and "Per Diem" `#distributed-perdiem-expenses-accordion-button` (rows with "View Details").

## Other Auths and Pre-Audits (group)
- URL: `/dts-app/reviewsign/show?docId&page&roa&rr&viewOnly&adjustMode&pageState` (page=3, pageState=preAudits).
- "Add Other Authorization" `#addAuth` (untested here; dialog: `authorization-create.md#Other Auths and Pre-Audits`); "Constructed Travel Worksheet" `#ctwLink`; counters "N PRE AUDITS" / "N ADVISORIES".
- Pre-audits: "APPROVAL AFTER TRIP START DATE" (past-dated trip; the traveler must give the AO's name and the date of oral approval) and "GROUP TRAVEL OVERLAP" (the traveler has an overlapping trip on another document, named in the text). Each has "Reason Codes*" with link "Add Reason Code" and "Justification to Approving Official*" with link "Add Justification" (untested here; authorization version: `authorization-create.md#Answer pre-audit flags`).

## Sign and Submit (group)
- URL: `reviewsign/show` (page=4, pageState=sign). Same handles as the local voucher Sign page (`#signSubmitBtn` signs: the user's).

## Dashboard card for a group authorization
`section.doclist.group-authorizations` (tab `button.doctype-button.group-authorizations`); card `h3` "Document Name: <doc name>", status `created`, primary "Edit", Options: "Print Group Authorization", "Remove Group Authorization..." (`a.delete-modal-link`; same `#dts-confirmation` "Remove Document" dialog).

# PART 3: CREATE VOUCHER FROM AUTHORIZATION
A TDY voucher is created from its authorization and then runs on the authorization's pages (Expenses, Per Diem, Accounting, the `reviewsign` panes; shared controls in `finances.md` and `authorization-create.md#Review pages`). Left nav: `sitemap.md#TDY voucher`.

## Dialog `#dts-createVoucher` "Create Voucher from authorization"
- Open from the dashboard (flow "Create a TDY voucher from an authorization" below). It is injected on open and REMOVED from the DOM on close: re-open it each time. Footer "Close", X (aria "close").
- Rows `li.create-voucher__document-card.auth-item`, 5 per page with pagination. Rejected authorizations are listed (other statuses unmapped); empty state "No Authorizations to Voucher" (untested).

| Control | Handle | Notes |
|---|---|---|
| Name | `h3` | `<doc name>` |
| Status badge | `span.doc-status.<status>` (e.g. `reject`) | Label via `getComputedStyle(badge,'::after').content` |
| Departing / TA | `span.depart-date`, `span.ta-number` | "Departing on MM/DD/YYYY", "TA Number: <TA>" |
| Create Voucher | `button.create-voucher-btn` (`data-doc-id` on the `li`) | Creates the voucher at once (no confirm, no profile or GTCC pop-up) and opens its Review Trip Voucher page within ~4 s; a server error shows "Error: <message>" in the dialog. The label is CSS-generated (innerText empty): click by selector scoped to the row. `dtsClick` does not refuse it |

- The voucher keeps the authorization's name, with the amendment suffix replaced by a voucher suffix. With a voucher started, a Rejected authorization's card Options show only Print Authorization and Manage Adjustments (`shell-and-tools.md#Document card`).

## TDY voucher: what a new voucher holds
Copied from the authorization at creation:

| Area | Comes with | Gaps |
|---|---|---|
| Trip details (Review) | Trip Type, Description, Dates, Conference/Event, Reference ("Add Reference") | |
| Comments (Review) | "Comments From Travel Agent" (Air Comments); "Comments to the Approving Official" holding the accumulated text of every amendment ("Edit Comments") | |
| Itinerary (Review) | TRIP START, each TDY LOCATION (dates, time zone), "Flight Booked", TRIP END; "Hide Details" shows each flight's Confirmation and Ticket | No times of day |
| Expenses | Airline ticket "<Airline> (Flight <n> - <ORIG> to <DEST>)" paid IBA, dated on the ticket date, not the travel date; "TMC Fee (IBA)"; one "Lodging (<TDY location>)" per location, amount = Per Diem lodging cost | Can be incomplete: a ticket exchanged before travel (original and exchange) was missing, and only one of several TMC fees came over. No receipts: lodging cards show the missing-receipt warning |
| Per Diem | Every row with its badges, codes, meals and reimbursement | |
| Accounting | LOAs; on a fiscal-year crossover one per FY, "Allocated by Fiscal Year Auto" | Whether copied or added by DTS: unmapped |
| Pre-audits | Flags, some already holding the authorization's justifications and reason codes | |
| History (Sign and Submit) | One stamp, CREATED, comment "(Pending)"; "The pending action is SIGNED" | |

## TDY voucher pages (differences from the authorization)

### Review Trip Voucher (TDY voucher)
- `reviewsign/show`, `pageState=tripSummary`: the landing page after Create Voucher. Content as in the table above, plus "Go to Itinerary" (target unmapped on a voucher) and "Print".
- "Add Reference" and "Edit Comments" open the Review Authorization editors (`authorization-create.md#Review Authorization`; handles unconfirmed on a voucher).

### Expenses (TDY voucher)
- Banner: an airfare itinerary, rental car booking estimate, hotel online booking confirmation or DTS reservation booking details is NOT a receipt.
- "Lodging (<location>)" takes its amount from Per Diem: change nightly costs there (left nav "Per Diem", or the card's "Edit Per Diem"); saving updates the card.
- A ticket missing from the voucher goes in through Add New as the ticket type that matches how it was paid (charged to the traveler's GTCC: "Airline Ticket (IBA)"; `finances.md#Dialog: Add New (expense entry)`), with the receipts the user provided.
- "Navigate Away?": leaving the page (Continue or left nav) while any expense lacks a required receipt opens it: "One or more expenses are missing the required documentation. You will not be able to sign this document. Are you sure you want to continue?" "Confirm" leaves, "Cancel" stays (handle unmapped: `pageMap` the open dialog). Signing stays blocked until the receipts are attached. Which types require one: `finances.md#Expenses page` (Receipt icon).

### Per Diem (TDY voucher)
- Rows arrive as on the authorization. Enter actual nightly lodging costs here (`finances.md#Enter a lodging cost for all nights`): Save recalculates PER DIEM SUMMARY, the matching Lodging expense and the Accounting allocations.
- "Actual Lodging Cost (over per diem)" (row "Code: ACTL") on days the authorization didn't authorize actuals raises one ACTUALS AUTHORIZED flag per day. Unticking it clears them, and resets Lodging Cost to the locality rate: retype the cost before saving.

### Accounting (TDY voucher)
- Heading "Review Accounting". LOAs arrive already present (above); controls: `finances.md#Accounting page`.
- "Total Prior Payments" includes earlier scheduled partial payments (SPP). SPP and advance controls: unmapped.

### Other Auths and Pre-Audits (TDY voucher)
- Banner "DoD mandates split disbursement for transportation, lodging and rental cars expenses by default." "Other Authorizations" with "Add Other Authorization"; "Constructed Travel Worksheet" link; "N PRE AUDITS"; then ADVISORIES (e.g. FOREIGN TRAVEL: see the DTA for special processing requirements).
- Each flag: title, description, "Justification to Approving Official*" with "Add Justification" (once saved: "Edit Justification" and the text). LODGING NOT USED also has "Reason Codes*" ("Add Reason Code"; the chosen code with "Remove"). Editors: `authorization-create.md#Answer pre-audit flags` (handles unconfirmed on a voucher). Read all flags with the `.AuditInnerPanels` snippet (`document-view.md#Other Auths and Pre-Audits (authorization and voucher)`).
- "Continue" opens Sign and Submit.

Voucher flags (others can appear):

| Flag | Description | Raised by |
|---|---|---|
| ACTUALS AUTHORIZED | "ACTUALS NOT AUTHORIZED - <date> ACTL", one flag per day | ACTL days the authorization didn't authorize; removing the entitlement clears all |
| ACTUALS EXPENSE | "ACTUAL EXPENSE ALLOWANCE REQUESTED." | Actual lodging requested; cleared with the entitlement |
| CTO FEE DATA UPDATED | "Editing system-generated ticket/fee information requires justification to the AO." | Seen after ticket and fee expenses were added by hand and a system-generated TMC fee's note was edited (which alone triggers it is untested) |
| DFLT PMT METHOD NOT SELECTED | "<expense type> ON <date> HAS PMT METHOD OF <method> - NOT USING DEFAULT PAYMENT METHOD - <default method>" | One per expense paid other than its default (a ticket on GTCC where Central Bill is the default; a fare paid Personal where GTCC is) |
| IDL IN PER DIEM | "Trip itinerary indicates travel across the International Date Line (IDL). If incorrect, adjust the itinerary to include a connection location on the day of travel. See help." | An itinerary across the IDL |
| LODGING NOT USED | "<LOCATION>: No lodging reservations exist from <date> to <date>." | One per location without DTS-booked lodging; needs a reason code too |
| TRANSPORTATION MODE CHANGE | "The voucher indicates a transportation mode that was not approved on the authorization. A constructed travel cost-comparison worksheet may be required … Travel Mode(s) Changed: <codes>" | An expense in a mode not on the authorization (bus tickets: "CB") |
| TRAVEL MODE MISMATCH | "MODE NOT ON APPROVED AUTHORIZATION: <code>" | Same cause, per mode ("CB-P" = self-procured bus); clears when that expense is deleted |
| TRAVEL DATE OVERLAP | "TRAVEL DATE FOR TRIP# <document> OVERLAPS TRIP# <document>" | Another trip's dates touch this one's (a previous voucher ending on this trip's start date) |

### Sign and Submit (TDY voucher)
- "Trip Voucher Status", history table, "I agree to SIGN this document", ROUTING LIST, "Additional Comments" ("Add Comments"), "Submit Completed Document" (signs and submits: the user's). Handles: `authorization-create.md#Sign and Submit`.

## Flows

### Create a local voucher
1. Dashboard menu (above); wait ~4 s. Dismiss both profile pop-ups ("Continue without Updating").
2. `#voucher-date-input`: type "MM/DD/YYYY". `#reference`: focus by script, type (max 30). `#attend-conference-select`: default No; Yes needs `#event-name`.
3. `dtsClick('Continue')`: the document is created and the Expenses page opens (~5 s). Read the name from `#flow-controller` ("Doc Name").

### Add local expenses (each form family)
1. Expenses page: `dtsClick('#add-expense-modal-button')`; wait ~2 s. Pick the type (Add New dialog above).
2. Fill the family's fields. Family B: if the user gave no mileage, look it up in the Distance Calculator before step 1.
3. `dtsClick('Add', {scope: '#add-expense'})`: the dialog closes and a card appears. Repeat per expense/date.
4. Receipts: only with a user-supplied file (Receipts above).

### Get to the Sign and Submit page (stop there)
1. Left nav "Accounting" → "Add LOA" → pick an LOA (the voucher can't be approved without one: Pre-Audits shows "NO ACCT CODE ASSIGNED" until it is added); "Financial Summary" (read-only).
2. "Review Profile" → Continue; "Review Local Voucher" (Edit reference / Add Comments optional) → Continue; "Pre-Audits": read the counters and advisories.
3. Pre-Audits "Continue", or `dtsClick('Sign and Submit', {allow: 'Sign and Submit', scope: '#flow-controller'})` (left-nav navigation only), opens the Sign and Submit page. If the harness denies either, don't try the other: stay on Pre-Audits and tell the user.
Stop point: the Sign and Submit page. Do not tick `#docStatus` or click `#signSubmitBtn`; hand off to the user.

### Delete a local voucher
1. Dashboard: select the tab with `dtsClick('<N> Local Vouchers')`; wait until `section.doclist.local-vouchers li.document-card` exists (about 8 s).
2. The card whose `h3` shows the name of the local voucher the user asked to remove → `dtsClick('Option menu for <doc name>')` (fallback: mouse events on the card's `button.options-menu`) → `dtsClick('Remove Local Voucher...', {allow: 'Remove Local Voucher...', scope: '[id="<docId>-options-menu"]'})` (every card's menu is in the DOM; read the id from the card's `[id$="-options-menu"]`).
3. `#dts-confirmation` "Remove Document": "Are you sure you want to remove the document <doc name> from this list? This action cannot be undone." Verify the name → `dtsClick('Confirm', {scope: '#dts-confirmation'})`. The card goes within about 1 s.
4. Verify: the tab count falls by one (empty tab: "You have no local trip vouchers.").

### Create a group authorization (traveler-level account)
1. Dashboard: `dtsClick('#create-new-button')`, then `dtsClick('#create-gauthDoc')` → `/dts-app/MyItinerary/groupAuthItinerary?progRecId`; dismiss both profile pop-ups.
2. Arriving date, then Departing (select its text first), TDY Location (type, wait, click the exact suggestion), Trip Duration (set and verify), Purpose (required), optional Description.
3. `dtsClick('#btnSubmitContinue')` (if `#gtcc_modal` opens: "Continue Without Updating"): lands on `/dts-app/GroupTravelers/show?docId...`.
4. Delete (only on the user's request): dashboard tab `button.doctype-button.group-authorizations` (select and wait for `section.doclist.group-authorizations li.document-card` as in Delete a local voucher) → `dtsClick('Option menu for <doc name>')` → `dtsClick('Remove Group Authorization...', {allow: 'Remove Group Authorization...', scope: '[id="<docId>-options-menu"]'})` (scope as in Delete a local voucher) → verify the name in `#dts-confirmation` → `dtsClick('Confirm', {scope: '#dts-confirmation'})` → the tab count falls by one (empty tab: "You have no group trip authorizations.").

### Create a TDY voucher from an authorization
1. Dashboard: `dtsClick('#create-new-button')`, then `dtsClick('#create-vchDoc')`; wait ~2 s for `#dts-createVoucher`.
2. Read the rows in `#dts-createVoucher li.auth-item` (name, status, TA, `data-doc-id`); page through if the pagination shows more pages. Match the authorization the user named (a Rejected one can be vouchered).
3. `dtsClick('button.create-voucher-btn', {scope: '#dts-createVoucher li[data-doc-id="<docId>"]'})` creates the voucher and opens Review Trip Voucher (~4 s). Next: `flows.md#Flow 10`.
