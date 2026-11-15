# Authorization creation and review steps (Routine TDY)
Last verified: 2026-10-31

## Create New Document menu (dashboard)
- "Create New Document" `#create-new-button` → "Routine TDY Trip" `#create-routine-TDY-trip` → `/dts-app/document/createAuth?progRecId&legacy`, which lands on the Itinerary page `/dts-app/MyItinerary/showItinerary?progRecId`.
- Nothing exists in DTS until Continue succeeds. `progRecId` is the traveler's record id (same every time), not a document id.

## Profile pop-ups on the Itinerary page (and on Edit Itinerary)
- Two dialogs open on every load of `showItinerary` and `editItinerary`: `#profile_review_update_modal` "Review and Update Profile" and `#profile_validation_update_modal` "Profile Validation".
- Dismiss both: `dtsClick('Continue without Updating', {scope: '#profile_review_update_modal'})`, then the same with `'#profile_validation_update_modal'`. "Open Profile" in either closes both and opens the profile editor `#myProfileModal`, whose Save writes the permanent profile on Create (on Edit Itinerary untested; it may write the document copy: `profile.md#Save a profile edit`).
- `#gtcc_modal` opens after Continue (create or edit) when the GTCC expires before the trip ends. "Continue Without Updating" dismisses it and the create or edit goes on; the dialog's Save writes the GTCC to the permanent profile. Fields and the Edit Itinerary variant: `profile.md#Dialog: Update Permanent Profile: GTCC`.

## Create Itinerary page
- URL: `/dts-app/MyItinerary/showItinerary?progRecId`
- Handles are for the authorization Create form. Group-authorization create and view-mode itinerary differ (e.g. `#trip-duration-select`, selects instead of radios): local-voucher-and-group.md, document-view.md. Edit Itinerary reuses these ids for the fields it keeps (confirm with pageMap).

### TDY location table `#TYD_Location_table` (columns: Arriving | Departing | TDY Location | Traveling By | Time of Day | Rental Car?)
| Control | Handle | Notes |
|---|---|---|
| Arriving | `#tdyLocations[0].arrivingDate` | datepicker, MM/DD/YYYY; fills the other dates (see Date and field dependencies) |
| Departing | `#tdyLocations[0].departingDate` | datepicker |
| TDY Location | `#tdyLocations[0].name` | autocomplete (see Location autocomplete); disabled until Departing is typed (+ Tab), even typed equal to Arriving; Arriving's pre-fill doesn't count |
| Traveling By | `#travel0` | Air* / Rail / Rental / Other (option values Air, Rail, Car, Other) |
| Time of Day | `#time0` | Morning* / Afternoon / Evening |
| Rental Car? | `#rental0` | No* / Yes (values no, yes) |
| Add another TDY location | `button.add_row` (aria-label "Add another TDY location to your itinerary") | last row only; appends a row. Does nothing, with no message, while that row's Departing is empty |
| Delete this TDY location | `button.delete_row` (aria-label "Delete this TDY location from your itinerary") | removes that row at once, no confirmation. Shown on every row only when 2 or more rows exist |

- Row buttons: click the visible inner `button.add_row` / `button.delete_row`, not the wrapper anchors `#addButton` / `#dltButton` (clicking those does nothing). Scope to the row: Edit Itinerary also holds hidden template rows with extra `delete_row` buttons. The delete button has no text, so `dtsClick` labels it by its value: `dtsClick('button.delete_row', {scope: '#addr2', allow: 'delete'})`. Edit Itinerary rows are `tdyLocations[0]`, `tdyLocations[1]`… (0-based).
- Every row after the first on Create (row 2, 3, …) uses index -1 in id and name: `tdyLocations[-1].arrivingDate`, `.departingDate`, `.name`, `#travel-1`, `#time-1`, `#rental-1`. A hidden template `tr#dummyRow` repeats those ids, and `#tdyLocations[-1].x` finds row 2 only. Rows are `tr#addr0`, `#addr1`, `#addr2`…: scope every field to its row, e.g. `#addr2 [name="tdyLocations[-1].departingDate"]`. Row 2+ Traveling By: Air* / Rail / Car / Other ("Car" replaces "Rental"); Rental Car? is still No/Yes. Row 2 Arriving is pre-filled with row 1's Departing. A new row's dates can be prefilled even when pageMap shows them empty: focus the field and `select()` its text before typing.

### TRIP OVERVIEW
| Control | Handle | Notes |
|---|---|---|
| Leaving On | `#leavingDate` | datepicker; follows Arriving until edited |
| Leaving From radios | `[name=leavingLocationType]`: `#l_residence` (value R, "My Residence", default) / `#l_duty` (value D, "My Duty Station") / `#l_city_zip` (value empty, no label text) | the unlabelled third radio enables `#leavingFrom` |
| Leaving From city/zip | `#leavingFrom` | autocomplete; disabled unless the third radio is on |
| Returning On | `#returningDate` | datepicker; follows the last leg's Departing |
| Returning To radios | `[name=returningLocationType]`: `#r_residence` / `#r_duty` / `#r_city_zip` | same pattern |
| Returning To city/zip | `#returningTo` | autocomplete; enabled by `#r_city_zip` |
| Trip Duration | `#tripDuration` | required; see Options |
| Returning By | `#travel_return` | Air* / Rail / Rental / Other (values Air, Rail, Car, Other). Follows leg 1's Traveling By; changing leg 2's does not change it |
| Time of Day | `#time_return` | Morning* / Afternoon / Evening |

Radios: clicking a Leaving From radio copies the choice to Returning To; clicking a Returning To radio leaves Leaving From alone. The city/zip choice enables both text fields, but `#returningTo` can stay empty when its radio followed Leaving From: type and pick it separately.

### YOUR TRIP DETAILS
| Control | Handle | Notes |
|---|---|---|
| Type | `#tripTypeId` | see Options and Trip Type behaviour |
| Purpose | `#tripPurposeType` | Blank* / Conference- Non-training / Emergency - Personal / Mission - Operational / Special Agency Mission / Training. Required, no default. Same list for every trip type |
| Description (optional) | `#description` | textarea max 2000 (set it with `input` and `change` events) |
| Conference/Event Name radios | `[name=attendConf]`: `#no_conf` ("Not attending a conference", value N, default) / `#yes_conf` (value Y, unlabelled) | Yes enables `#confEventId` |
| Conference/Event select | `#confEventId` | disabled while "Not attending"; account-specific list (can be just "Other") |
| Continue | `#btnSubmitContinue` | validates, then creates the document, named `<initials><CITY><ST><MMDDYY>_A01` (a second trip with the same city and start date gets `_A02`; an amendment adds a suffix, e.g. `_A01-07`), and opens its first Reservations step |

### Options
- `#tripTypeId` (each item: option value = label): AA-ROUTINE TDY/TAD = Temporary Duty Travel (Routine)* | E-INVITATIONAL = Invitational Travel | E1-ITA FAMILY TRANS ONLY = Dependent Invitational Travel - Transportation Expenses Only | E2-ITA FAMILY FULL REIMB = Dependent Invitational Travel | PRE EMPLOY TRANS ONLY = Invitational Travel - Transportation Expenses Only
- `#tripDuration` by date span (`*` default):
  - same-day (Arriving = Departing), or Departing cleared/invalid: (blank)* | 12 Hours or Less | 12 - 24 Hours - With Lodging | 12 - 24 Hours - No Lodging
  - one night apart: those four plus Multi-Day*
  - two or more nights apart: (blank) | Multi-Day* (value MULTI)
  - Edit Itinerary: (blank), the three 12-hour choices, Multi-Day; current one selected

### Trip Type behaviour
| Type | What changes |
|---|---|
| Temporary Duty Travel (Routine) | Default, nothing extra |
| Invitational Travel | A "Dependents" row appears with link "Add Dependents" (`#dependentsLink`, opens `#dep-modal`) |
| Dependent Invitational Travel - Transportation Expenses Only; Dependent Invitational Travel | Open `#e12type-modal` |
| Invitational Travel - Transportation Expenses Only | Nothing extra: no dialog, no Dependents row |

`#e12type-modal` (title "Itinerary"): the type needs special approval authority, and the trip type can't be changed after leaving the itinerary screen. "OK" `#e12typeConfirm` only hides the dialog and adds the "Add Dependents" link: nothing is saved, the select stays enabled, and reselecting "Temporary Duty Travel (Routine)" removes the link. "Cancel" `#e12Cancel` closes the dialog but leaves the special type selected: reselect "Temporary Duty Travel (Routine)" before Continue to stay routine.

`#dep-modal` "Add Dependents": "Create New Dependent" form: Name* `#firstName` (max 15), `#middleName` (1), `#lastName` (25); Relationship `#relationship` (Spouse* | Child | Other); DOB* `#dob`; Passport ID `#passportId` (9); Passport Exp Date `#passportExpDate`; TSA KTN `#knowntravelerNumber` (10); TSA Redress Number `#redressNumber` (7); "Create" `#createDependent`; "Select An Existing Dependent" table `#dependentsTable`; "Save" `#saveDependents`. Create and Save untested.

### Date and field dependencies (real keystrokes + Tab)
- Typing Arriving fills Departing, Leaving On and Returning On with the same date; Trip Duration becomes the same-day list; TDY Location stays disabled.
- Typing Departing (+ Tab) sets Returning On to it and enables TDY Location, also when it equals Arriving (Trip Duration: the same-day list, blank selected). A later date also sets Trip Duration (one night apart: Multi-Day preselected; further: Multi-Day only).
- Changing Arriving afterwards moves Leaving On with it; Returning On keeps its value.
- Datepicker floor: a Departing earlier than Arriving, a Returning On earlier than Leaving On, or non-date text such as "abc" empties the field. An empty Departing also empties Returning On and disables TDY Location again.
- Client validation accepts Leaving On earlier or later than Arriving and an Arriving date in the past; server-side handling untested.
- Multi-leg: "Add another TDY location" blanks Returning On until the new row's Departing is set; afterwards Returning On = last row's Departing. Deleting a row restores Returning On to the new last row's Departing.

### Location autocomplete (TDY Location, Leaving From, Returning To)
Type 3 or more letters, wait ~2 to 3 s, click the `.ui-autocomplete li.ui-menu-item` whose text matches exactly (a script `click()` on the item's inner `<div>` also selects it). Kinds: CONUS cities "SAN DIEGO, CA", installations "NAVAL BASE SAN DIEGO, CA", foreign "OSAN AB, KOR", free-form foreign "[OTHER], NOR". A city and an installation in it are separate entries: pick the one that matches the user's words. Text typed without picking a result is rejected at Continue.

### Validations and warnings (all client-side, page stays, nothing created)
- Banner (class `itinerary-alert-error`): "There are errors with this itinerary. Please correct the errors and try submitting again."
- Continue on an untouched form: "Invalid Date" under Arriving, Departing, Leaving On, Returning On; "Trip Duration is required"; "Purpose is required".
- Dates valid but TDY Location empty, or typed and not picked: "Arriving, Departing and TDY locations are required fields" under TDY Location.
- Departing emptied: "Invalid Date" (Departing, Returning On) and "Invalid TDY Location".
- Leaving On later than Returning On: "Your overall Returning date cannot be earlier than your overall Leaving date" under both fields.
- Leaving From / Returning To third radio chosen with empty text: "Leaving From is required" / "Returning To is required".
- Leaving On 180 or more days ahead: "Your overall Leaving date must be less than 180 days in the future" under Leaving On; Continue then shows the banner.

## Document left nav (`#flow-controller`)
Present on every document step except Edit Itinerary. Click with `dtsClick('<label>', {scope: '#flow-controller'})`.
- "Trip Authorization Info": Doc Name, Traveler, an info icon (`button.info-button`, popover of traveler facts: personal data), link "View Adjustments" (opens `#adjustment-selection-modal`; empty on a new draft), link "Edit Itinerary".
- Other groups (Reservations, Finances, Review) and their items per trip shape and document type: `sitemap.md#Document left nav`.

Nav links carry the current page's `viewOnly` value (see Review pages quirk). Leaving the itinerary or a review page discards unsaved edits (an open justification or comment box, the Edit Itinerary form) with no warning. Leaving a reservation page with unfinished work can raise `#autoCancelWarningModal` "Auto Cancel Warning" (untested; lodging and rental pages show none).

## Review Reservation Selections
- URL: `/dts-app/reservations/trip-summary/show`; the query depends on the way in (after a skip it carries `tripLeg` and `tdyRes`; forms: `sitemap.md#Reservations`), so key on the path. Heading `#step-title`.
- Day accordions hold one row per reservation item (e.g. "LODGING in <CITY,ST>"). An unbooked row's "Book" link only navigates (lodging → hotel/show), but `dtsClick` refuses the label: use the matching left-nav item, e.g. "Lodging (<CITY,ST>)". "Email" → "Send Email" `#sendEmailBtn` sends mail. "Add to Trip" menu: `reservations-lodging-car.md#Menu "Add to Trip"`.
- "Continue to Expenses" → `/dts-app/flow-controller/nav?docId&page&roa&rr&viewOnly&adjustMode` (Expenses step, finances.md).

## Edit Itinerary
- URL: `/dts-app/MyItinerary/editItinerary?docId&rr&receipts&newDoc&roa&viewOnly&adjustMode`
- No left nav on this page. The two profile pop-ups appear first (dismiss both).
- Differences from Create:
  - TDY table has only Arriving | Departing | TDY Location; no Traveling By, Rental Car?, Returning By or Time of Day. To add a flight, rail, car or lodging item to the draft: Review Reservation Selections → "Add to Trip" (untested: `reservations-lodging-car.md#Menu "Add to Trip"`). Changing an existing leg's mode is unmapped.
  - `#tripTypeId` disabled, lists only "Temporary Duty Travel (Routine)"; Trip Duration has the five-option list.
  - Add/Delete TDY location buttons work as on Create (see "Row buttons" under the TDY location table).
  - Cancel link → Review Authorization (`/dts-app/reviewsign/show?docId&page&rr&roa&viewOnly&pageState`, no `adjustMode`), no confirmation, edits discarded. The page reached afterwards can carry `viewOnly=true` (see Review pages quirk).
- Continue (`#btnSubmitContinue`) on any change, even Purpose only:
  1. Dialog "Itinerary Updated" (says to check booked reservations and expenses against the new dates, and that per diem entitlements were reset): "OK" `#itinerary-cancel-reservations-warning-modal-button`. The page then loads: `computer wait` a few seconds before the next `javascript_tool` call (one sent at once can time out at 45 s).
  2. After OK, `#gtcc_modal` if the GTCC expires before the trip ends: "Continue Without Updating".
  3. Lands on Review Authorization (`pageState=tripSummary`, `viewOnly=false`) with the new values. Purpose shows in the Trip Type line in capitals, e.g. "Temporary Duty Travel (Routine) (TRAINING)".

## Review pages (`/dts-app/reviewsign/show?docId&page&roa&rr&viewOnly&adjustMode&pageState`)
One page, four panes switched in place; `pageState` selects the pane. Each pane's Back link and Continue `[name=continue]` move to the neighbour pane.

| Pane | `pageState` | Left nav item |
|---|---|---|
| Review Profile | `profile` (page=1) | Review Profile |
| Review Authorization | `tripSummary` (page=2) | Review Authorization |
| Other Auths and Pre Audits | `preAudits` (page=3) | Other Auths and Pre-Audits |
| Digital Signature | `sign` (page=4) | Sign and Submit |

Quirk, `viewOnly`: with `viewOnly=true` in the URL the panes load read-only. Other Auths shows "0 PRE AUDITS", "0 ADVISORIES" and no "Add Other Authorization" button; Sign and Submit loses the checkbox, routing list and submit button. Check `viewOnly` in the URL after arriving; if true on a draft, load the same URL with `viewOnly=false` (or return through Edit Itinerary → Continue).

### Review Profile (`pageState=profile`)
- "Open Profile" `#documentProfileModal` opens `#myProfileModal` with Document Profile and Permanent Profile columns. Its Save writes the document copy or the permanent profile (untested which: `profile.md#Save a profile edit`).

### Review Authorization (`pageState=tripSummary`)
Read-only summary; links "Go to Itinerary / Expenses / Per Diem / Accounting" jump to those steps.

| Control | Handle | Notes |
|---|---|---|
| Add Reference | `#referenceButton` | inline form: input `#referenceId` (max 30), Cancel, Save `[name=save]` |
| Add Comments | `#commentsToAOButton` | inline textarea `#commentsToAOTextAreaTripDetails` (max 2000), Cancel, Save `#btnSave` ("Comments to the Approving Official") |
| Expand All / Collapse All | `#ExpandBtn` / `#CollapseBtn` (one pair per card with collapsibles: scope to the card) | Itinerary, Expenses, Per Diem cards on a new draft; which cards have a pair varies by document (archived: Itinerary, Expenses, Accounting) |

- Header: "Trip Details for: <doc name>", "Trip Type: <type> (<PURPOSE>)", "Dates: <start> - <end>", "Conference/Event Name: Not Applicable" (when No). Cards: Itinerary, Expenses ("No …" when empty), Per Diem (TOTAL LODGING COST, TOTAL LODGING ALLOWED, TOTAL M&IE ALLOWED; amounts show even with no lodging booked), Accounting ("No LOA allocations" when empty), then ESTIMATED TRIP COST (TOTAL ESTIMATED ALLOWED, TOTAL ESTIMATED ACTUAL).

### Other Auths and Pre-Audits (`pageState=preAudits`)
- Counts show as "<n> PRE AUDITS" and "<n> ADVISORIES"; `innerText` can drop the space ("2PRE AUDITS"): match `/(\d+)\s*PRE AUDITS/`.
- "Continue" to Sign and Submit works with justifications missing; they are enforced at submit (`#preauditSignAlertModal`, see Sign and Submit).

| Control | Handle | Notes |
|---|---|---|
| Add Other Authorization | `#addAuth` | only when `viewOnly=false`; opens `#addOtherAuthModal` (list loads in 2 to 10 s) |
| Selected other-auth card | | title (shown twice), "Remove" (`span.removeOtherAuth`; needs `computer left_click` by ref), "Comments" with "Add Comments" (`a.addComment`; inline textarea max 2000, Cancel, Save `button.saveComment`). See Add an Other Authorization |
| Add Justification / Edit Justification | `a.addJustification` | inline textarea "Justification to Approving Official*" (max 2000), Cancel, Save `button.saveJustification` |
| Add Reason Code | `a.js-addReasonCodeModal` | opens `#addReasonCodeModal` |
| Remove (reason code) | `.removeReasonCode` | removes the chosen code |

`#addOtherAuthModal` "Add Other Authorizations": checkboxes `[name=otherAuthTypeNames]` (ids `#otherAuthTypeNames<id>`), "Cancel", "Add Selected" (`#addOtherAuthBtnId`). Items already added drop out of the list; several can be ticked at once. Full list (28):
BAGGAGE - EXCESS | EXTRA AIR OR RAIL FARE | Fiscal Year Funds | GOVT-OWNED VEHICLE AVAILABLE | NON COMPACT CAR AUTHORIZED | NON-CONTRACT AIR FARE | Non-ATM Advance Authorized | OFFICIAL TMC NOT USED | OTHER (See remarks below) | PER DIEM LOCATION FOOTNOTES | PERSONAL DEVIATION-ITINERARY/TRANS MODE | PERSTEMPO CODE A (Operation) | PERSTEMPO CODE B (Exercise) | PERSTEMPO CODE C (Unit Trng) | PERSTEMPO CODE D (Mission Support TDY) | PERSTEMPO CODE E (Individual Trng) | PERSTEMPO CODE F (Home Station Trng) | PERSTEMPO CODE G (Duty in Garrison) | PERSTEMPO CODE H (Hosp in area of PDS) | PERSTEMPO CODE I (Disciplinary Event) | PERSTEMPO CODE J (Inactive Duty Trng) | PERSTEMPO CODE K (Muster Duty) | PERSTEMPO CODE L (Funeral Honors Duty) | PERSTEMPO CODE Z (Unknown) | POV USE NOT ADVANTAGEOUS TO GOVERNMENT | TRAVEL IS FOR A FAMILY MEMBER | TRAVEL IS FOR A FAMILY MEMBER (TRANS) | VARIATIONS AUTHORIZED

Known pre-audit flags (which appear depends on GTCC expiry, bookings, LOA, expenses and per diem; others can appear):

| Flag | Kind | Message | What must be supplied |
|---|---|---|---|
| GTCC EXPIRING WARNING | pre-audit | "Your Government Travel Charge Card (GTCC) is set to expire on <MM/YY>" | "Justification to Approving Official*" |
| LODGING NOT USED | pre-audit | "<CITY,ST>: No lodging reservations exist from <start> to <end>." | "Reason Codes*" (one code) and "Justification to Approving Official*" |
| ACTUALS EXPENSE | pre-audit | "ACTUAL EXPENSE ALLOWANCE REQUESTED." (an ACTL range on Per Diem) | "Justification to Approving Official*" |
| DFLT PMT METHOD NOT SELECTED | pre-audit | "<expense type> ON <date> HAS PMT METHOD OF <method> - NOT USING DEFAULT PAYMENT METHOD - <default method>", one per expense | "Justification to Approving Official*" |
| IDL IN PER DIEM | pre-audit | "Trip itinerary indicates travel across the International Date Line (IDL). If incorrect, adjust the itinerary to include a connection location on the day of travel. …" | "Justification to Approving Official*" |
| GTCC EXPIRING NOTICE | advisory | "Failure to update the expiration date of your Government Travel Charge Card (GTCC) will prevent payment …" | nothing |
| NO ACCT CODE ASSIGNED | advisory | "NO LINE OF ACCOUNTING (LOA) HAS BEEN SELECTED ON THIS DOCUMENT. …" | nothing (fix on Accounting) |

`#addReasonCodeModal` "Add Reason Code" ("Pre-Audit Reason Codes for: LODGING NOT USED"): search box `#myInput`, radios `[name=reasonCodeNames<id>]` (value = code), "Cancel", "Add Selected" (`#addReasonCodeBtnId`, disabled until a code is picked). After adding, the "Add Reason Code" link is disabled (one code per flag) and the code shows with "Remove". Codes:
L1 - Too far away | L2 - Mission requirements | L3 - Lower rate available | L4 - Personal choice/limited reimbursement | L5 - Military Lodging | L6 - Lodging with family or friends | L7 - Conference or Event | L8 - Contract Lodging | L9 - Rental/leased Housing | L10 - Not required, in accordance with JTR | L11 - CTO lodging assistance requested | L12 - Group lodging required

Each code shows JTR guidance. L1 to L3, L5, L6, L10 ask for the property name and address in the comments; L2 the mission reason; L7 the conference or event name; L9 says to adjust the cost on Per Diem Entitlements; L10 says to cite the JTR reference.

### Sign and Submit (`pageState=sign`)
- Open with `dtsClick('Sign and Submit', {allow: 'Sign and Submit', scope: '#flow-controller'})` or Other Auths "Continue".
- With `viewOnly=false`:

| Control | Handle | Notes |
|---|---|---|
| Check document for errors... | `button.dts-btn-as-link` (`dsigSignature.checkDocumentStatus()`) | runs a check; the result shows inline in `div#checkEPAudits` (`.checkNoError` "No errors flagged in this document" when clean). No dialog, navigation or stamp; `dtsClick` doesn't refuse it |
| I agree to SIGN this document | `#docStatus` | checkbox, default off; the user's to tick |
| ROUTING LIST * | `#routingList` | account-specific, first entry preselected. Read: `[...document.getElementById('routingList').options].map(o=>o.text)` |
| Add Comments | `#commentsToAOButton` | comments to the approving official (same id as on Review Authorization) |
| Submit Completed Document | `#signSubmitBtn` | `dsigSignature.verifydbsign()`; signs and submits. The user's to click |

Hidden dialogs raised on submit (others: `document-view.md#Hidden dialogs in the page template`):
- `#signAlertModal` "View Other Auths and Pre Audit": Other Auths and Pre-Audits must be viewed before signing (Stay on this Page / Go There Now).
- `#preauditSignAlertModal` "Pre Audit and Other Authorization Justification Required": justify pre-audits and other authorizations before signing (Stay on this Page / Provide Justification).
- `#gauthTmcRequestModal` "Confirm Submit": reservation requests not sent to the TMC; "Submit without Sending" / "Send and Submit".

## Delete a draft
- Steps for every document type: `flows.md#Flow 9`. Open the card's menu with `dtsClick('Option menu for <doc name>')` (the Options button's aria-label; fallback: mouse events on the card's `button.options-menu`). A draft's menu has "Print Authorization" and "Remove Authorization..."; click the latter with `{allow: 'Remove Authorization...'}` only when the user asked to delete this draft and the card's name matches. Every card's menu items sit in the DOM at once: scope the click to that card's `[id="<docId>-options-menu"]`.
- Dialog `#dts-confirmation` "Remove Document": "Are you sure you want to remove the document <doc name> from this list? This action cannot be undone." Buttons "Cancel", "Confirm": check the name, then `dtsClick('Confirm', {scope: '#dts-confirmation'})`. Removal takes 5 to 20 s; the tab count drops by one.

## Flows
### Create a routine TDY authorization up to Sign and Submit (stop there)
Steps with handles: `flows.md#Flow 1` (its step 1 is `flows.md#Shared steps P1-P5`). Outline:
1. Create Itinerary: Traveling By "Other" with Rental Car? "No" adds no flight, rail or car steps. Note the document name from Trip Authorization Info once Continue creates it.
2. Reservations: an Other trip opens the Lodging step (booking: reservations-lodging-car.md). "Skip booking" `button.js-skip-booking` (appears only after the automatic hotel search finishes; the move takes 10 to 25 s) → Review Reservation Selections (multi-leg: the next leg's first item). Air, Rail or rental trips open TSA Info (`reservations-air-rail.md#TSA Info page`); left nav "Review Reservations" leaves without booking.
3. Finances (finances.md) → Review Profile → Review Authorization → Other Auths and Pre-Audits (check `viewOnly=false`; answer flags) → Sign and Submit.
Stop at the Sign and Submit pane: don't tick "I agree to SIGN this document" or click "Submit Completed Document".

### Add / remove a TDY leg
- On Create: plus button on the last row (its Departing must be set), enter the new row's Departing (Arriving is pre-filled), pick the location, set that leg's Traveling By (Air/Rail/Car/Other); the trash button on any row deletes it at once. Rows 2+ share `tdyLocations[-1]` ids: scope each field to its row `#addr<n>` (TDY location table).
- On an existing draft: use "Edit the itinerary of an existing draft" below. Reservations items for a removed leg disappear; a new leg gets a Lodging item (and flight items if its mode needs them). Re-check Reservations and Per Diem afterwards: the dialog says per diem was reset.
- `#restrictedFlight-modal` (untested) blocks adding a TDY location when a restricted fare is already booked: restricted fares are for single-location trips only; the TMC must cancel the fare, or the authorization must be trip-cancelled and a new one created.

### Edit the itinerary of an existing draft
1. Left nav "Edit Itinerary" (or Review Authorization "Go to Itinerary", which raises no warning on a draft); dismiss the two profile pop-ups.
2. Change fields (dates with real keystrokes; Purpose/Description with change events). Cancel discards silently.
3. Continue → the three steps under Edit Itinerary (OK dialog, GTCC pop-up, Review Authorization).
4. Re-answer anything the change invalidated (pre-audit text, per diem).

### Answer pre-audit flags
Each flag has its own `.AuditInnerPanels` panel, "Add Justification" link and save. Advisories are `.AuditInnerPanels.advisoryPanel`: skip them when listing flags.
1. Open Other Auths and Pre-Audits with `viewOnly=false` (URL check).
2. Per flag: get its panel, `window.panel=[...document.querySelectorAll('.AuditInnerPanels')].find(p=>p.innerText.includes('<FLAG TITLE>'))` (some flags repeat, one panel per day: include the date in the match), and click its "Add Justification" `a.addJustification` (skip if its textarea is already open). Each panel also holds a hidden textarea, so focus the VISIBLE one: `window.ta=[...panel.querySelectorAll('textarea')].find(t=>t.offsetHeight); ta.focus(); ta.click();`. Don't return the textarea's id from a script (it looks like a token and gets blanked); it starts with `justificationComment` (`[id^=justificationComment]` inside the panel).
3. In a separate call, type with real keystrokes (`computer type`), then check `ta.value` by script. Focus can fail silently (by script or by `find` ref): if the value is empty, focus again and retype.
4. Click `panel.querySelector('button.saveJustification')`. The text shows under the flag with "Edit Justification" and persists across reloads.
5. LODGING NOT USED also needs a reason code: "Add Reason Code" → one L-code → "Add Selected" (wait for the overlay) → the code appears with "Remove". Only flags that show an "Add Reason Code" link take one.

### Add an Other Authorization
1. Other Auths and Pre-Audits (`viewOnly=false`) → "Add Other Authorization" `#addAuth`.
2. Tick one or more items in `#addOtherAuthModal` → "Add Selected" (wait up to ~30 s).
3. The card appears; click its "Add Comments" `a.addComment` (comments, not "justification"). The textarea id is dynamic (`appendRemarksId<N>`) and a hidden modal's `#appendRemarksId` matches the prefix first, so take the visible one: `[...document.querySelectorAll('textarea[id^=appendRemarksId]')].find(t => t.offsetWidth)`. Focus it by script, type with real keystrokes, then click the card's `button.saveComment`. After saving, the link still reads "Add Comments"; the card text showing the comment is the confirmation.
4. Remove: the card's `span.removeOtherAuth`. A scripted click does nothing: `find` + `computer left_click` by ref. No dialog; the card may vanish at once or linger up to ~20 s (reload to confirm).
