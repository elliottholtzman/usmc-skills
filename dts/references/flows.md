# Flows
Last verified: 2026-10-31. Steps run page → control → result; the trailing `<file>.md#<Heading>` (in `references/`) holds the detail.

## What commits at each step
- Book, send or cancel (`dtsClick` refuses each without `{allow}`): flight `#bookFlightId` "Book Flight"; lodging `button.js-confirmation-book-hotel` "Book"; rental `#bookRentalCarId` "Book Car"; rail `#sendTMCRequestId` "Save TMC Request"; "Request TMC Assistance" (`#TMCAssist` on flight, rail and rental pages, opens an inline TMC request form; `button.js-request-tmc-assistance` on lodging, opens a TMC request dialog; sending from either is untested); "Send Email" `#sendEmailBtn`; on group Request Reservations, "Send Request and Continue" (sends to the TMC) and "Cancel Reservations" (cancels reservations).
- Start an adjustment of a submitted document (`dtsClick` refuses each without `{allow}`): the card's "Edit" (`a.adjustment-message-modal`) and Options "Manage Adjustments" (`a.adjustment-modal-link`; what follows is unmapped). On a returned voucher "Edit" opens `#dts-confirmation` (applies an "ADJUSTED" stamp); "Confirm" opens the same voucher editable (`adjustMode=true`). A draft's (`created`) "Edit" opens the editable Review page with no stamp; read a submitted document with "View".
- On a routine TDY authorization these only navigate, hold a client-side choice or run a read-only server check (pre-audit lookup, `allowRental`), and `dtsClick` doesn't refuse them: hotel "Select", room "Select", "Select Car", "Select Flight", "Select Train", "Confirm Selection", "Skip booking", "Skip this flight/train/rental car booking", and "Continue to Booking" (which also saves the TSA fields to the draft).
- On a group authorization, lodging room "Select" (`button.js-lodging-select-room`) and rental "Select Car" (`button#selectionButton`) book at once with no confirm step (page script, untested), and `dtsClick` doesn't refuse them.
- "Book" links on Review Reservation Selections only navigate, but `dtsClick` refuses the label: use the left-nav item.
- Sign and Submit: `#docStatus` "I agree to SIGN this document" and `#signSubmitBtn` "Submit Completed Document" are the user's. "Check document for errors..." only shows its result inline (`div#checkEPAudits`; clean: `.checkNoError` "No errors flagged in this document"): no dialog, navigation or stamp.

---

# Part A: cross-file flows

## Shared steps P1-P5: create a routine TDY draft (used by Flows 1-5)
- P1. Dashboard `/dts-app/pubsite/dashboard` → "Create New Document" `#create-new-button` → "Routine TDY Trip" `#create-routine-TDY-trip` → Create Itinerary page (wait ~3 s). `authorization-create.md#Create New Document menu (dashboard)`
- P2. Create Itinerary → `dtsClick('Continue without Updating', {scope: '#profile_review_update_modal'})`, then the same with `#profile_validation_update_modal` → both profile pop-ups close. `authorization-create.md#Profile pop-ups on the Itinerary page`
- P3. Create Itinerary → `#tdyLocations[0].arrivingDate`, then `#tdyLocations[0].departingDate`, each typed on its own (Tab from Arriving can jump to Traveling By); verify both → Leaving On, Returning On and Trip Duration fill, TDY Location enables. DTS rejects a Leaving On 180 or more days ahead. `#tdyLocations[0].name`: type, click the exact suggestion (unpicked text is rejected at Continue). `authorization-create.md#TDY location table`, `authorization-create.md#Location autocomplete`
- P4. Create Itinerary → `#travel0` (Traveling By) and `#rental0` (Rental Car?; values `no` / `yes`) as the calling flow names them, `#tripDuration` (same-day needs a 12-hour option), `#tripPurposeType` (required), `#description` (the user's text; if set by script, dispatch `input` and `change`); conference defaults to "Not attending a conference". `authorization-create.md#YOUR TRIP DETAILS`, `authorization-create.md#Options`
- P5. Create Itinerary → `#btnSubmitContinue` → document created; if `#gtcc_modal` opens (GTCC expires before the trip ends), "Continue Without Updating"; wait for the overlay → first Reservations page; the left nav shows its "Doc Name:". `authorization-create.md#YOUR TRIP DETAILS`

Other trip shapes (Traveling By "Rental", multi-leg) and their first page: `sitemap.md#Authorization, Reservations group by trip shape`.

## Open an existing document
1. Dashboard `/dts-app/pubsite/dashboard` → wait for `li.document-card` (5-15 s) → the document-type tab (`dtsClick('<N> Authorizations')`, N = the count in the label) → on its first open, wait until `section.doclist.selected .loading-docs` is hidden. Archived document: tick "Show inactive documents" first (Flow 8 step 2). `shell-and-tools.md#My Travel Documents`
2. Find the card (all cards in one read: snippet in `shell-and-tools.md#Document card`). Users name trips loosely: match the destination city (in the Document Name) and the card's "Departing on" date, or the TA number; ask the user when two cards fit. Not on page 1: page-size select (10*, 50, 100) or "Go to Next Page".
3. Card's docId: `c.querySelector('[id$="-options-menu"]').id.replace('-options-menu', '')`; the scope `li.document-card:has([id="<docId>-options-menu"])` matches that one card. Click its primary button with that scope:
   - Draft (`created`): `dtsClick('Edit', {scope: '<card scope>'})` opens the Review page editable: check `viewOnly=false` in the URL (if `true`, reload with `viewOnly=false`).
   - Submitted or archived: `dtsClick('View', {scope: '<card scope>'})` opens it in view mode (`viewOnly=true`). A submitted card can also carry "Edit" (`a.adjustment-message-modal`): it starts an adjustment, not a read.
   - If the click does nothing, navigate to the button's `href`.
4. Reach the page you need through the left nav: `sitemap.md#Document left nav`.

## Flow 1: routine TDY authorization, from the dashboard to Sign and Submit
1. New draft: P1-P5 with the trip's Traveling By and Rental Car? → first Reservations page (TSA Info when the trip has a flight, train or rental car; otherwise Lodging Step 1). Existing draft: Open an existing document, then the left-nav item of the step you need.
2. Reservations: take the left-nav Reservations items in order (per trip shape: `sitemap.md#Authorization, Reservations group by trip shape`); book or skip each.
   - TSA Info: `#continueBtnId` "Continue to Booking" saves it and opens the next item.
   - Flight, train, rental car, lodging: to book, Flows 2-5 from that item's page. To skip: "Skip this flight booking" / "Skip this train booking" (untested) / "Skip this rental car booking" (`a.skipFlightClass`), lodging "Skip booking" `button.js-skip-booking` (appears only after the hotel search finishes). Skipping flight leg 1 opens leg 2; leg 2 opens the Lodging step; skipping a TDY-location car (Rental Car? Yes) opens Review Reservation Selections, not Lodging. Lodging "Skip booking": on a one-location trip → Review Reservation Selections in 10-25 s (the LODGING row keeps its "Book" link; the skip saves nothing); on a multi-leg trip → the next leg's first item (e.g. its Rental Car search). After a skip lands, the left nav shows which items are left.
   - To skip everything left: left nav "Review Reservations".
   `reservations-air-rail.md#Skip air booking`, `reservations-lodging-car.md#Skip the car`, `reservations-lodging-car.md#Skip lodging`
3. Review Reservation Selections → "Continue to Expenses" (or left nav "Expenses") → Expenses (once past the Lodging step, by "Skip booking" or by the left nav from Lodging Step 1, it holds a "Lodging (<city>, <ST>)" card). `finances.md#Expenses page`
4. Expenses → add expenses as needed → "Continue" → Per Diem. `finances.md#Add an expense (family A: standard, e.g. Taxi - TDY Area)`
5. Per Diem → read "PER DIEM SUMMARY"; adjust as needed → "Continue" → Accounting. `finances.md#Per Diem page`, `finances.md#Enter a lodging cost for all nights`, `finances.md#Mark meals provided`
6. Accounting → to add an LOA: "Add LOA" → "From <org code>" / "Shared LOA" / "Cross Org LOA" (or type in `#search-loa-box`) → click the LOA link (added at once, no save). With no LOA the advisory NO ACCT CODE ASSIGNED follows (the document can't be approved until an LOA is added). "Continue" → Review Profile. `finances.md#LOA picker`, `finances.md#Add, split and remove an LOA`
7. Review Profile (`pageState=profile`) → if the URL shows `viewOnly=true`, reload it with `viewOnly=false` → "Continue" `[name=continue]` → Review Authorization. `authorization-create.md#Review pages`
8. Review Authorization (`pageState=tripSummary`) → read totals → "Continue" → Other Auths and Pre-Audits. `authorization-create.md#Review Authorization`
9. Other Auths and Pre-Audits (`pageState=preAudits`) → wait for "N PRE AUDITS" / "N ADVISORIES" → read the flags; justify them or add an authorization as needed. `authorization-create.md#Other Auths and Pre-Audits`, `authorization-create.md#Answer pre-audit flags`, `authorization-create.md#Add an Other Authorization`
10. Other Auths and Pre-Audits → "Continue", or `dtsClick('Sign and Submit', {allow: 'Sign and Submit', scope: '#flow-controller'})` (navigation only) → Sign and Submit pane (`pageState=sign`). If the harness denies either, don't try the other: stay on Other Auths and Pre-Audits and tell the user. `authorization-create.md#Sign and Submit`

Stop point: Sign and Submit. Ticking `#docStatus` "I agree to SIGN this document" and clicking `#signSubmitBtn` "Submit Completed Document" are the user's.

## Flow 2: search and book a flight
Start: new draft, P1-P5 with `#travel0` Air (`#rental0` as the trip needs) → TSA Info (step 1). Existing draft: Open an existing document → left nav "Flight: <from> - <to>" → TSA Info while TSA is unsaved (step 1), else the search (step 2).
1. TSA Info → `#continueBtnId` "Continue to Booking" (saves the prefilled TSA fields to the draft; `#tsaProfileCheckBox`, off by default, would also write them to the profile) → a flight search, results loaded: leg 1 when TSA Info opened from Create Itinerary (`tripLeg=0`); when opened from a flight item, the leg after it (click that item again to search its own leg). `reservations-air-rail.md#TSA Info page`, `reservations-air-rail.md#Left nav, Reservations group (air trip and rail trip)`
2. Flight Step 1 (scope pageMap to `#airSearchContainer`; card snippet: `reservations-air-rail.md#Results: layout of a flight card`) → optional: `#departingAirport` / `#arrivingAirport` (type, click the suggestion), `#departingDate`, `#departingTimeOfDay` (values M, A, E) → `#searchId`; wait for the overlay. `reservations-air-rail.md#Flight search page`
3. "Select Flight" (`dtsClick('Select Flight', {index: n})`, n = the index the card snippet prints, main section first): main-section card → Step 2; Alternative Options card → `#confirmSelectionModal` → "Confirm Selection". `reservations-air-rail.md#Select behavior`
4. Flight Step 2 "Select a Seat" (one page per segment; no unscoped pageMap: hundreds of seat buttons) → optional `#seatId` / `#seatingPreference` → "Confirm" `#continueBtnId` (if `#confirm` "Are you sure?" appears: OK `#confirm_ok`) → next segment, then Step 3. `reservations-air-rail.md#Flight Step 2 of 3`
5. Flight Step 3 (`#content-step-three`) → read the summary; book it here (below) before leaving: leaving, including for the next leg, discards an unbooked pick. Next leg: its left-nav item (e.g. "Flight: <TDY airport> - <home airport>"), repeat 2-5. `reservations-air-rail.md#Flight Step 3 of 3`

Book: on Step 3, `#bookFlightId` "Book Flight" reserves that leg's flight. When the task is to book: `dtsClick('#bookFlightId', {allow: 'Book Flight'})`. What follows the click is unmapped: re-read the page, then check Review Reservation Selections (left nav "Review Reservations"). To leave without booking: "Back" `#backToAirSearchId` or any left-nav item (`#autoCancelWarningModal` "Auto Cancel Warning" can appear; untested); nothing is stored. Then the next Reservations item (Flow 1 step 2). `reservations-air-rail.md#Change a selected flight`

## Flow 3: search and book lodging
Start: new draft, P1-P5 with `#travel0` Other, `#rental0` No → Lodging Step 1. Existing draft: Open an existing document → left nav "Lodging (<city,ST>)". The search runs on load: wait ~8 s for `ul.lodging-list li`. `reservations-lodging-car.md#Lodging Step 1: Select Lodging`
1. Lodging Step 1 → optional: Search By, dates (inside the leg dates) → `button.js-submit-lodging-search`; sort, filters. `reservations-lodging-car.md#Search form`, `reservations-lodging-car.md#Filter and sort lodging results`
2. A card's `button.js-lodging-select-hotel` (every card's button reads "Select": click card i with the script in Lodging Step 1) → "Retrieving room rates..." overlay → Step 2. If `#pre-audits-modal` "Confirm Selection" appears (a Commercial hotel while Official Lodging exists, or a DoD Preferred one while DoD or Official Lodging exists), "Confirm Selection" stays disabled until a reason code (L1-L12) and a justification are filled; "Cancel" stays on Step 1. `reservations-lodging-car.md#Selecting a hotel`
3. Lodging Step 2 → rooms sit in rate-group accordions (the cheapest can be in any group; the Step 1 card price can sit below every room; per diem in `data-after`) → `button.js-lodging-select-room` inside the chosen room's `li.js-room` (books at once on a group authorization) → Step 3. A room over per diem raises `#dts-lodging-confirmation` first: "Cancel" stays; "Confirm Selection" advances (untested). `reservations-lodging-car.md#Lodging Step 2: Select Room`
4. Lodging Step 3 → read the stay card, Payment Summary and Estimated Total Cost. `reservations-lodging-car.md#Lodging Step 3: Confirm Lodging`

Book: on Step 3, `button.js-confirmation-book-hotel` "Book" reserves the room. When the task is to book: `dtsClick('button.js-confirmation-book-hotel', {allow: 'Book'})`. What follows the click is unmapped: re-read the page, then check Review Reservation Selections (left nav "Review Reservations"). To leave without booking: the left nav (no warning dialog); nothing is stored. Then the next Reservations item (Flow 1 step 2). `reservations-lodging-car.md#Search lodging and choose a room up to the Reserve screen`

## Flow 4: search and book a rental car
Start: new draft, P1-P5 with `#travel0` Other, `#rental0` Yes → TSA Info → `#continueBtnId` "Continue to Booking" → rental search. Existing draft: Open an existing document → left nav "Rental Car (<city,ST>)"; while TSA is unsaved it opens TSA Info, whose "Continue to Booking" saves it and opens that item's search. `reservations-lodging-car.md#Search a rental car up to the Reserve screen`
1. Rental Car Step 1 → optional: `#pickupAirport` (type, wait 2 s; Return takes the highlighted first suggestion, ArrowDown moves the highlight; a script click on a lower item takes the first), `#pickupDate` / `#dropOffDate`, `#pickupTimeId` / `#dropOffTimeId`, `#advOptsHref` → `#carTypeId`; one-way: tick `#oneWayRental`, then type and pick `#dropOffAirport` → `#searchId` (AJAX, no reload: wait for `#dts-processing-modal`, up to ~10 s). Dates outside the trip raise `#datePreAuditMessage`: "Cancel" `#trip-date-pre-audit-cancel`, or "Confirm" (searches anyway; justification later). `reservations-lodging-car.md#Rental Car Step 1: Select a Rental Car`
2. "Select Car" (every card's button is `#selectionButton`: click card i with the script in Rental Car Step 1; books at once on a group authorization): recommended card → Step 2; other card → `#confirmSelectionModal` → "Confirm Selection". `reservations-lodging-car.md#Select behavior`
3. Rental Car Step 2 (`#content-step-two`) → read the Payment Summary. `reservations-lodging-car.md#Rental Car Step 2: Confirm Your Rental Car`

Book: on Step 2, `#bookRentalCarId` "Book Car" reserves the car. When the task is to book: `dtsClick('#bookRentalCarId', {allow: 'Book Car'})`. What follows the click is unmapped: re-read the page, then check Review Reservation Selections (left nav "Review Reservations"). To leave without booking: "Back" `#backToRentalCarSearchId` or the left nav; nothing is stored. Then the next Reservations item (Flow 1 step 2).

## Flow 5: search a train and send the TMC request
Start: new draft, P1-P5 with `#travel0` Rail, `#rental0` No → TSA Info → `#continueBtnId` "Continue to Booking" → `rail/show?tripLeg=1`, auto-search from the itinerary origin. To start from a city other than the residence or duty station (rail needs a city with a station): on Create Itinerary tick the unlabelled third Leaving From radio `#l_city_zip` (Returning To follows), then type and pick `#leavingFrom` and `#returningTo` each from its own autocomplete (`authorization-create.md#TRIP OVERVIEW`). Existing draft: Open an existing document → left nav "Train (<city,ST>)" (TSA Info first while unsaved; its Continue lands as in Flow 2 step 1). `reservations-air-rail.md#Search rail up to the Reserve screen`
1. Train Step 1 "Select a Train" → if "Sorry, we couldn't find any trains..." shows: retype `#departingCity` with a city that has a station, click the suggestion, `#searchId`. `reservations-air-rail.md#Rail search page`
2. "Select Train" (`dtsClick('Select Train', {index: n})`; client-side) → Train Step 2 (`#content-step-two`). `reservations-air-rail.md#Train Step 2 of 2`
3. Train Step 2 → optional `#seatpreference`; `#tmcText` comes prefilled and can't be blank.

Send: on Step 2, `#sendTMCRequestId` "Save TMC Request" sends the rail request to the TMC, which books it (whether it goes out before the document is signed is untested). When the task is to send it: `dtsClick('#sendTMCRequestId', {allow: 'Save TMC Request'})`. What follows the click is unmapped: re-read the page, then check Review Reservation Selections (left nav "Review Reservations"). To leave without sending: "Back" `#backToRailSearchId` or the left nav; nothing is stored. Then the next Reservations item (Flow 1 step 2).

## Flow 6: local voucher, created up to Sign and Submit
1. Dashboard → "Create New Document" `#create-new-button` → "Local Voucher" `#create-lvchDoc` → `/dts-app/LocalVoucher/create?progRecId` (wait ~4 s) → dismiss both profile pop-ups as in P2. `local-voucher-and-group.md#Create a local voucher`
2. Create page → `#voucher-date-input` (real keystrokes), `#reference` (the user's text, max 30; focus it by script: Tab from the date lands on the datepicker icon), `#attend-conference-select` (default "No") → "Continue" `[name=continue]` → document created, Expenses page (~5 s); the left nav shows its "Doc Name:". `local-voucher-and-group.md#Local Voucher create page`
3. Expenses → "Add" `#add-expense-modal-button` → pick the expense type → fill its fields → `dtsClick('Add', {scope: '#add-expense'})`. Attach only receipt files the user provided. `local-voucher-and-group.md#Add local expenses (each form family)`
4. Left nav "Accounting" → "Add LOA" → click the LOA link (added at once, no save). Required before the voucher can be approved: the advisory NO ACCT CODE ASSIGNED shows until one is added. "Financial Summary" is read-only. `local-voucher-and-group.md#Accounting page (Local Voucher)`, `local-voucher-and-group.md#Financial Summary page`
5. Left nav "Review Profile" → "Continue" → Review Local Voucher (optional: Reference "Edit" `#referenceButton`, "Add Comments" `#commentsToAOButton`) → "Continue" → Pre-Audits (`pageState=preAudits`): read "N PRE AUDITS" / "N ADVISORIES". `local-voucher-and-group.md#Review Local Voucher page`, `local-voucher-and-group.md#Pre-Audits page (Local Voucher)`
6. Pre-Audits → "Continue", or `dtsClick('Sign and Submit', {allow: 'Sign and Submit', scope: '#flow-controller'})` (navigation only) → Sign and Submit page. If the harness denies either, don't try the other: stay on Pre-Audits and tell the user. `local-voucher-and-group.md#Get to the Sign and Submit page (stop there)`

Stop point: Sign and Submit. Ticking `#docStatus` and clicking `#signSubmitBtn` are the user's.

## Flow 7: create a group authorization
1. Dashboard → `#create-new-button` → "Group Authorization" `#create-gauthDoc` → redirects to `/dts-app/MyItinerary/groupAuthItinerary?progRecId` → dismiss both profile pop-ups as in P2. `local-voucher-and-group.md#Create a group authorization (traveler-level account)`
2. Create Group Itinerary → `#tdyLocations[0].arrivingDate`, then `#tdyLocations[0].departingDate` (select the field text first; Tab alone doesn't replace the default), `#tdyLocations[0].name` (type, click the exact suggestion), `#trip-duration-select` (set and verify), `#tripPurposeType` (required though no message shows: left blank, Continue lands on a "Sorry. We couldn't find the page…" page and creates nothing), `#description` (the user's text). Past dates are accepted; Leaving On must be under 180 days ahead. `local-voucher-and-group.md#Group Authorization create page`
3. `#btnSubmitContinue` → document created (if `#gtcc_modal` opens: "Continue Without Updating") → Group Travelers page (the heading is the reliable sign; the "Travel team successfully created" alert may not show); the left nav shows its "Doc Name:". `local-voucher-and-group.md#Group Travelers page`

Stop point: Group Travelers. Later group pages hold controls that book, send or cancel (What commits at each step). A Manage Travelers search shows other people's personal data; its "Save" changes the traveler list. Deleting the draft: Flow 9.

## Flow 8: read any page of an existing document
Active or archived. "Most recent" = first in the default "Departure Date (Latest)" sort; "most recent archived", "oldest" and the like rank only the matching cards (step 4). Archived and submitted active documents (rejected, authorized, in routing) open in the same view mode (`document-view.md`).
1. Dashboard → wait for `li.document-card` → click tab "N Authorizations" or "N Vouchers" (`dtsClick('<N> Vouchers')` with the count the label shows; a tab not yet opened can read 0). `shell-and-tools.md#My Travel Documents`
2. Archived document only (skip otherwise): tick "Show inactive documents" (`#authorizations-show-inactive-docs` / `#vouchers-show-inactive-docs`; click by script; all four boxes tick together) → wait 5-15 s until `section.doclist.selected .loading-docs` is hidden (the count rises if archived documents exist). It resets on reload. `shell-and-tools.md#Switch document tabs and show inactive documents`
3. Sort (`#authorizations-sort` / `#vouchers-sort`): the default "Departure Date (Latest)" (`departureDate-desc`) is newest first; for the oldest set "Departure Date (Soonest)" (`departureDate-asc`) once and wait for the reload. `shell-and-tools.md#My Travel Documents`
4. Cards (read only `section.doclist.selected li.document-card`: every tab's cards are in the DOM) → status from the hidden "Document Status: <classes>" or the `span.doc-status` class list; archived = `archive accepted` or `archive image accept`. Count down the cards (archived only, if asked for an archived one) in sort order to the one asked for, or match the user's description as in Open an existing document step 2; match it by `h3` "Document Name:" text (`innerText.replace(/\s+/g, " ")`). If page 1 has too few, use the page-size select (10*, 50, 100) or "Go to Next Page". `shell-and-tools.md#Document card`, `shell-and-tools.md#Status values (badge)`
5. Card → `dtsClick('View', {scope: '<card scope>'})` (card scope: Open an existing document step 3; a draft has only "Edit"; a submitted card's "Edit" starts an adjustment) → Review page (`pageState=tripSummary`); confirm `viewOnly=true` in the URL (the Review banner can be empty). `document-view.md#Opening an archived document (dashboard)`
6. Left nav → `dtsClick('<label>', {scope: '#flow-controller'})` → wait 3-5 s → `pageMap({text: true})`, slice after the last nav link. Pick the page from the table.

| To read | Nav label | File#section |
|---|---|---|
| Whole trip and cost | "Review Authorization" / "Review Voucher" | `document-view.md#Review Trip Authorization / Review Trip Voucher` |
| Itinerary | "Itinerary" | `document-view.md#Itinerary (view mode)` |
| Booked lodging or flights (authorization) | "Lodging (<city,ST>)" or "Review Reservations" | `document-view.md#Review Reservation Selections (authorization only)` |
| Expenses (authorization) | "Expenses" | `document-view.md#Expenses (authorization, view mode)` |
| Expenses and receipts (voucher) | "Expenses" | `document-view.md#Voucher-only: Expenses page (view mode)` |
| Per diem by day | "Per Diem" | `document-view.md#Read per diem lodging for a given day` |
| LOA and allocation | "Accounting" | `document-view.md#Read the LOA split` |
| Payments (voucher) | "Financial Summary" | `document-view.md#Read the financial summary of a voucher` |
| Profile copy | "Review Profile" | `document-view.md#Review Profile (authorization and voucher)` |
| Flags and justifications | "Other Auths and Pre-Audits" | `document-view.md#Read pre-audit flags and their justifications` |
| Stamp history; who holds it now | "Sign and Submit" with `{allow: 'Sign and Submit', scope: '#flow-controller'}` | `document-view.md#Sign and Submit (view mode, authorization and voucher)` |
| Paper copy | Dashboard card Options → "Print Authorization" / "Print Voucher" | `document-view.md#Print-preview a document` |
| Earlier amendment version | "View Adjustments" → row → "View" | `document-view.md#Read an earlier amendment version` |

Who holds an in-routing document: Sign and Submit shows it in the pending row after the last stamp (next stamp, NAME "<approver> or N more", LEVEL). Levels and issuers of the whole chain: `shell-and-tools.md#Routing Chain Lookup`.

Stop point: read only. These stay enabled in view mode and can save, send or download: Itinerary and Expenses "Continue" (save in a draft; untested in view mode), the Review page Reference pencil → Save, reservation "Email" → "Send Email", Download buttons. `document-view.md#What changes between view mode and an editable document`

## Flow 9: delete a draft (unsigned) document of each type
Common steps:
1. Dashboard `/dts-app/pubsite/dashboard` → wait for `li.document-card` (5-15 s) → click the document-type tab (label carries the count, e.g. `dtsClick('1 Local Vouchers')`) → on its first open, wait until `section.doclist.selected li.document-card` exists or the empty message shows (5-15 s). `shell-and-tools.md#Find a document and open its Options`
2. Tab → the card whose `h3` "Document Name:" matches the document the user asked to remove and whose status is `created` (its menu holds Print and Remove). Not on page 1: page-size select or "Go to Next Page" (Flow 8 step 4). Not in the list: tick "Show inactive documents" (Flow 8 step 2) to check whether it is archived (an archived card's menu has no Remove item). Two cards fit: ask the user. `shell-and-tools.md#Document card`
3. Card → its Options button (`dtsClick('Option menu for <doc name>')`, or mouse events on the card's `button.options-menu`) → the Remove item, scoped to that card's menu (every card's menu items are in the DOM, closed menus too): `dtsClick('<Remove item>', {allow: '<Remove item>', scope: '[id="<docId>-options-menu"]'})` (read the id from the card's `[id$="-options-menu"]`; a `#` selector fails because the id starts with a digit) → `#dts-confirmation` "Remove Document". `authorization-create.md#Delete a draft`
4. `#dts-confirmation` → verify the text names that document ("Are you sure you want to remove the document <doc name> from this list? This action cannot be undone.") → `dtsClick('Confirm', {scope: '#dts-confirmation'})` → the card goes in 1-20 s; the tab count falls by one or the empty message shows.

| Type | Tab | Remove item | File#section |
|---|---|---|---|
| Authorization | "N Authorizations" (`button.doctype-button.authorizations`) | "Remove Authorization..." | `authorization-create.md#Delete a draft` |
| Voucher | "N Vouchers" (`button.doctype-button.vouchers`) | "Remove Voucher..." | Common steps above (untested on a voucher) |
| Local voucher | "N Local Vouchers" (`button.doctype-button.local-vouchers`) | "Remove Local Voucher..." | `local-voucher-and-group.md#Delete a local voucher` |
| Group authorization | "N Group Authorizations" (`button.doctype-button.group-authorizations`) | "Remove Group Authorization..." | `local-voucher-and-group.md#Create a group authorization (traveler-level account)`, step 4 (empty tab text: "You have no group trip authorizations.") |

Stop point: the document is gone from its tab.

## Flow 10: TDY voucher from an authorization, up to Sign and Submit
1. New voucher: Dashboard → `#create-new-button` → "Voucher" `#create-vchDoc` → `#dts-createVoucher` (~2 s) → the row for the user's authorization (match name, TA number, "Departing on"; Rejected authorizations are offered) → `dtsClick('button.create-voucher-btn', {scope: '#dts-createVoucher li[data-doc-id="<docId>"]'})` → voucher created at once → Review Trip Voucher (~4 s, no pop-ups). Existing draft: Open an existing document ("N Vouchers" tab, card "Edit"). `local-voucher-and-group.md#Create a TDY voucher from an authorization`
2. Review Trip Voucher → read what came over and compare tickets, TMC fees and lodging with the user's receipts: an exchanged ticket and extra TMC fees can be missing. `local-voucher-and-group.md#TDY voucher: what a new voucher holds`
3. Left nav "Expenses" → add missing expenses (a ticket charged to the traveler's GTCC: "Airline Ticket (IBA)"), correct amounts (Lodging amounts come from Per Diem: step 4), attach the receipts the user provided (lodging needs one). Leaving with a required receipt missing opens "Navigate Away?": "Confirm" leaves, but the voucher can't be signed until it is attached. `local-voucher-and-group.md#Expenses (TDY voucher)`, `finances.md#Add an expense (family A: standard, e.g. Taxi - TDY Area)`, `finances.md#Edit an expense`, `finances.md#Receipt on an existing card`
4. Left nav "Per Diem" → actual lodging cost per night, meals → "Save Adjustments" also updates the Lodging expense and the Accounting allocations. ACTL on days the authorization didn't authorize raises one pre-audit flag per day. `local-voucher-and-group.md#Per Diem (TDY voucher)`, `finances.md#Enter a lodging cost for all nights`, `finances.md#Mark meals provided`
5. Left nav "Accounting" → check the LOAs (already present; a fiscal-year crossover has one per FY, auto-allocated); with none, add one as in Flow 1 step 6. "Financial Summary" is read-only. `local-voucher-and-group.md#Accounting (TDY voucher)`
6. Left nav "Review Profile" (if the URL shows `viewOnly=true`, reload with `viewOnly=false`) → "Continue" → Review Voucher → "Continue" → Other Auths and Pre-Audits: read the flags; add justifications and reason codes as needed. `local-voucher-and-group.md#Other Auths and Pre-Audits (TDY voucher)`
7. Other Auths and Pre-Audits → Sign and Submit as in Flow 1 step 10. `local-voucher-and-group.md#Sign and Submit (TDY voucher)`

Stop point: Sign and Submit. Ticking `#docStatus` and clicking `#signSubmitBtn` are the user's.

---

# Part B: flows already written in the area files
Single-area jobs, edits included, sit under each file's `## Flows` heading (heading text below):

| File | Flows |
|---|---|
| `authorization-create.md` | Create a routine TDY authorization up to Sign and Submit (stop there); Add / remove a TDY leg; Edit the itinerary of an existing draft; Answer pre-audit flags; Add an Other Authorization |
| `finances.md` | Add an expense (family A: standard, e.g. Taxi - TDY Area); Edit an expense; Enter a lodging cost for one night; Enter a lodging cost for all nights; Mark meals provided; Add, split and remove an LOA |
| `profile.md` | Open the profile and find a given section (dashboard); What a traveler can and can't edit; Dismiss each profile pop-up without updating (itinerary page); Save a profile edit |
| `reservations-air-rail.md` | Search round-trip flights and choose a fare up to the Reserve screen; Change a selected flight; Skip air booking; Search rail up to the Reserve screen; Back out cleanly |
| `reservations-lodging-car.md` | Search lodging and choose a room up to the Reserve screen; Filter and sort lodging results; Search a rental car up to the Reserve screen; Skip the car; Review reservation selections; Back out cleanly |
| `local-voucher-and-group.md` | Create a local voucher; Add local expenses (each form family); Get to the Sign and Submit page (stop there); Delete a local voucher; Create a group authorization (traveler-level account); Create a TDY voucher from an authorization |
| `document-view.md` | Open an archived document read-only and reach each page; Read per diem lodging for a given day; Read the LOA split; Read pre-audit flags and their justifications; Read the financial summary of a voucher; Print-preview a document; Read a voucher receipt and the stamp history; Read an earlier amendment version |
| `shell-and-tools.md` | Find a document and open its Options; Switch document tabs and show inactive documents; Run a distance calculation; Read system status; Look up a routing chain |
