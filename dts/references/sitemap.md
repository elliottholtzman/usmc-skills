# Sitemap
Last verified: 2026-10-31. Index: each row points to the section (`<file>.md#<Heading>`, all in `references/`) that holds the detail. Query parameters are names only (values are document-specific); `P` = `docId&rr&receipts&newDoc&roa&viewOnly&adjustMode`. Page shells (modern, legacy, public header) and their handles: `shell-and-tools.md#0. Three page shells`.

## Document left nav (`#flow-controller`)
On every document page except Edit Itinerary and Edit Group Itinerary. Click items with `dtsClick('<label>', {scope: '#flow-controller'})`: each click is a full page load (wait 3-5 s, re-arm the helpers) and drops unsaved edits on the page you leave, usually with no warning. Links carry the current page's `viewOnly` value (SKILL.md, Driving step 8). Detail: `authorization-create.md#Document left nav`, `document-view.md#Common frame of every document view`. Item targets: "Document pages" and "Reservations" below.
- Groups: `#trip-authorization-button`, `#reservations-button`, `#finances-button`, `#review-button`. "View Adjustments" (`a.flow-adjustment-modal-link`, first group) opens `#adjustment-selection-modal`.
- Most items route through `/dts-app/flow-controller/nav?docId&page&roa&rr&viewOnly&adjustMode`; `page` = `itinerary`, `edititinerary`, `vchitinerary`, `reservations`, `expenses`, `perdiem`, `accounting`, `financialsummary`, `review` (used by Accounting "Continue"; lands on Review Profile). "Skip" target: `/dts-app/flow-controller/next?docId&tripLeg&roa&rr&tdyRes&lodgeItem&viewOnly&adjustMode`.

### Authorization, editable draft
- "Trip Authorization Info": "View Adjustments"; "Edit Itinerary".
- "Reservations": items depend on trip shape (below).
- "Finances": "Expenses"; "Per Diem"; "Accounting".
- "Review": "Review Profile"; "Review Authorization"; "Other Auths and Pre-Audits"; "Sign and Submit".
- Archived or submitted authorization (view mode): "Itinerary" replaces "Edit Itinerary" (`showVchItinerary`, not `showItinerary`); "Lodging (<city,ST>)" and "Review Reservations" both open `reservations/trip-summary/show` (not `hotel/show`); a trip with flights also lists "TSA Info" and "Flight: <from> - <to>" (view-mode targets unmapped); other items keep their paths, read-only.

### Authorization, Reservations group by trip shape
| Trip shape | Itinerary settings | Items in order |
|---|---|---|
| Other-only | one leg; `#travel0` "Other"; `#rental0` "No" | "Lodging (<city,ST>)"; "Review Reservations" |
| Air | `#travel0` "Air" | "TSA Info"; "Flight: <home airport> - <TDY airport>"; "Flight: <TDY airport> - <home airport>"; "Lodging (<city,ST>)"; "Review Reservations" |
| Rail | `#travel0` "Rail" | "TSA Info"; "Train (<TDY city,ST>)"; "Train (<home city,ST>)"; "Lodging (<city,ST>)"; "Review Reservations" |
| Air, with rental car | `#travel0` "Air"; `#rental0` "Yes" | "TSA Info"; "Flight: <home airport> - <TDY airport>"; "Flight: <TDY airport> - <home airport>"; "Rental Car (<city,ST>)"; "Lodging (<city,ST>)"; "Review Reservations" (inferred from the multi-leg shapes; untested) |
| Rental car, with Other | `#travel0` "Other"; `#rental0` "Yes" | "TSA Info"; "Rental Car (<TDY city,ST>)"; "Lodging (<city,ST>)"; "Review Reservations" |
| Rental car, Traveling By Rental | `#travel0` "Rental" (value Car); `#rental0` "No" | "TSA Info"; "Rental Car (<home city,ST>)" (`tripLeg=1`); "Rental Car (<TDY city,ST>)" (`tripLeg=2`); "Lodging (<city,ST>)"; "Review Reservations" |
| Multi-leg | leg 1 Air + `#rental0` "Yes", leg 2 Other | "TSA Info"; "Flight: <home airport> - <leg 1 airport>"; "Flight: <leg 2 airport> - <home airport>"; "Rental Car (<city,ST>)"; "Lodging (<city,ST>)" (leg 1); "Lodging (<city,ST>)" (leg 2); "Review Reservations" |
| Multi-leg, Air with rental car on both legs | each leg Air, Rental Car? "Yes" | "TSA Info"; "Flight: <home airport> - <leg 1 airport>" (`tripLeg=1`); "Flight: <leg 1 airport> - <leg 2 airport>" (`tripLeg=2`); "Flight: <leg 2 airport> - <home airport>" (`tripLeg=3`); "Rental Car (<leg 1 city,ST>)"; "Lodging (<leg 1 city,ST>)"; "Rental Car (<leg 2 city,ST>)"; "Lodging (<leg 2 city,ST>)"; "Review Reservations" |

First page after Create Itinerary's Continue (Edit Itinerary's Continue lands on Review Authorization instead): TSA Info (`tripLeg=0`) when listed, else the Lodging step. Until TSA Info is saved, Flight, Train and Rental Car items open the TSA page first, with their own `tripLeg` (leg-2 flight: `tsa-info/show?tripLeg=2`; "Rental Car (<leg 2 city,ST>)": `tsa-info/show?tripLeg=2&gotoRental=true`, whose "Continue to Booking" opens that leg's rental search, `rental-car/show?tripLeg=2`). Lodging "Skip booking" opens the next item (multi-leg: the next leg's first item, e.g. `rental-car/show?tripLeg=2&tdyRes=true`); on a one-location trip, Review Reservation Selections. Untested: multi-leg Rail; Traveling By "Rental" with `#rental0` "Yes". Walk order, `tripLeg` values, and what to do when "TSA Info" lands on Review Reservation Selections: `reservations-air-rail.md#Left nav, Reservations group`; rental car: `reservations-lodging-car.md#Which nav items appear`.

### TDY voucher
- "Trip Voucher Info": Doc Name, Traveler, "View Adjustments"; then "Edit Itinerary" (editable; target unmapped) or "Itinerary" (view mode, `page=vchitinerary`).
- "Finances": "Expenses"; "Per Diem"; "Accounting" (title "Review Accounting"); "Financial Summary".
- "Review": "Review Profile"; "Review Voucher" (title "Review Trip Voucher"); "Other Auths and Pre-Audits"; "Sign and Submit".
- No "Reservations" group. Page detail: `local-voucher-and-group.md#TDY voucher pages (differences from the authorization)`.

### Local voucher
- "Local Voucher Info": "View Adjustments"; "Create Local Voucher" (plain label after creation, not clickable).
- "Finances": "Expenses"; "Accounting"; "Financial Summary".
- "Review": "Review Profile"; "Review Local Voucher"; "Pre-Audits"; "Sign and Submit".
- No Itinerary, Reservations, Per Diem or Other Auths item.

### Group authorization
- "Group Authorization Info": "View Adjustments"; "Group Itinerary"; "Group Travelers (N)".
- "Reservation Preferences" (`#reservations-button`): "Flight: <from code> - <to code>" per air leg (`/dts-app/reservations/tsa-info/show?docId&tripLeg&gotoAir&roa&rr&viewOnly&adjustMode`, then `/dts-app/reservations/air/show`); "Lodging (<city,ST>)" on a single-location trip; "Review Reservations"; "Request Reservations".
- "Finances": "Expenses"; "Per Diem"; "Accounting"; "Cost Distribution".
- "Review": "Review Profile"; "Review Group Authorization"; "Other Auths and Pre-Audits"; "Sign and Submit".

## Dashboard, header and tools
| Page or dialog | URL or handle | Detail |
|---|---|---|
| Dashboard (also "Home") | `/dts-app/pubsite/dashboard` (post-login may add `?li`); same page at `/dts-app/pubsite/all/view` | `shell-and-tools.md#Dashboard` |
| Document tabs and cards (a submitted card's "Edit" `a.adjustment-message-modal` starts an adjustment; unmapped) | tabs `button.doctype-button` + `authorizations`, `vouchers`, `local-vouchers` or `group-authorizations`; cards `li.document-card` | `shell-and-tools.md#My Travel Documents`; `shell-and-tools.md#Document card`; `local-voucher-and-group.md#Dashboard: Local Voucher menu item and cards`; `local-voucher-and-group.md#Dashboard card for a group authorization` |
| Card Options menu and its injected dialogs (Create Amendment..., Manage Adjustments, Cancel Trip...; unmapped). Closed menus stay in the DOM and in pageMap output: scope to the card | `button.options-menu` (aria-label "Option menu for <doc name>") opens `.options-menu-panel`; dialogs injected into `section#popup-modal` / `section#dialog` | `shell-and-tools.md#Document card` |
| Dialog "Remove Document" | `#dts-confirmation` on the dashboard | `authorization-create.md#Delete a draft` |
| Create New Document menu | `.create-document-dropdown__menu`, opened by `#create-new-button` | `shell-and-tools.md#Create New Document menu` |
| Header panels: System Status, message bell, user menu | `#dts-status-accordion-panel`, `#mc-bell-panel`, `#user-profile-accordion-panel` (modern shell) | `shell-and-tools.md#Global header, modern shell`; `profile.md#User menu on the dashboard` |
| Trips and Travel Tools menus (Travel Tools also lists four external rate pages) | `#trips-navigation-button`, `#travel-tools-navigation-button` | `shell-and-tools.md#Main navigation, modern shell` |
| Dialogs Reset Profile (hidden link; unlinks the login certificate) and Log Out | `#dts-reset-profile-modal`, `#dts-logout-modal` (legacy shell) | `shell-and-tools.md#Global header and nav, legacy shell` |
| System Status page | `/dts-app/pubsite/all/dtsSystemStatus`; header: `dtsClick('#dts-status-accordion-button')`, then `dtsClick('More Details link', {scope: '#dts-status-accordion-panel'})` | `shell-and-tools.md#System Status page` |
| Message Center | `/dts-app/messagecenter/show`; public `/dts-app/messagecenter/public/show` | `shell-and-tools.md#Message Center` |
| Traveler Lookup, with results dialog | `/dts-app/ManageTrips/showManageTripsForTraveler`; dialog `#traveler-lookup-modal` | `shell-and-tools.md#Traveler Lookup` |
| Cross-Org Document Lookup (funding by TA number) | `/dts-app/CrossOrgLookup/show` | `shell-and-tools.md#Cross-Org Document Lookup` |
| Routing Chain Lookup | `/dts-app/RoutingChainLookup/lookup` | `shell-and-tools.md#Routing Chain Lookup` |
| Distance Calculator | `/dts-app/Distance/view` | `shell-and-tools.md#Distance Calculator` |
| Public pages: About DTS; Accessibility; Privacy Policy & Security Notice; Accessing DTS / Browser Support; Self Registration (error page when logged in) | `/dts-app/pubsite/all/about`, `/dts-app/pubsite/all/accessibility`, `/dts-app/pubsite/all/privacy`, `/dts-app/pubsite/all/first`, `/dts-app/SelfRegistration/Welcome` | `shell-and-tools.md#Public pages` |
| Trips Awaiting Action | `/dts-app/routeReview/DocumentsInRouting` | `shell-and-tools.md#Hidden-link pages` |
| DTA Maintenance Tool | `/dtamaint/dtaMain` (separate app, SSO hop; 403 for a traveler) | `shell-and-tools.md#Hidden-link pages` |

## Profile
Pop-ups 1 and 2 (below) open on load of Create and Edit Itinerary, Local Voucher create, Group Authorization create and Edit Group Itinerary.

| Dialog | Handle | Detail |
|---|---|---|
| My Profile, dashboard and other modern-shell pages (user menu `li#MyProfile > button`) | `#profile-modal` (no URL change) | `profile.md#Dashboard My Profile dialog` |
| Section panes (16, Personal Information to Remarks) | `li#<id> > button` per section, e.g. `#personalInformation`, `#remarks` | `profile.md#Dashboard My Profile dialog` (id table; one `## Section: <name>` heading each) |
| My Profile, legacy-shell pages (opened by header `#MyProfile`, pop-up "Open Profile" `#travelerProfileModal`, Review Profile "Open Profile" `#documentProfileModal`) | `#myProfileModal` | `profile.md#Itinerary-page profile dialog`; `document-view.md#Dialog "Personal Information"` |
| 1. Review and Update Profile | `#profile_review_update_modal` | `profile.md#Dialog: Review and Update Profile` |
| 2. Profile Validation | `#profile_validation_update_modal` | `profile.md#Dialog: Profile Validation` |
| Update Permanent Profile: GTCC | `#gtcc_modal` (itinerary "Continue" when the GTCC expires before trip end) | `profile.md#Dialog: Update Permanent Profile: GTCC` |
| Traveler's GTCC Expired | `#gtcc_expired_modal` (hidden) | `profile.md#Dialog: Traveler's GTCC Expired` |

## Creating a document
| Page or dialog | URL or handle | Detail |
|---|---|---|
| Create Itinerary (routine TDY) | `/dts-app/MyItinerary/showItinerary?progRecId` (menu link `/dts-app/document/createAuth?progRecId&legacy` lands here) | `authorization-create.md#Create Itinerary page` |
| Dialog "Itinerary" (special-approval trip type) | `#e12type-modal` | `authorization-create.md#Trip Type behaviour` |
| Dialog "Add Dependents" | `#dep-modal` (`#dependentsLink`) | `authorization-create.md#Trip Type behaviour` |
| Dialog "Restricted fares" (blocks a second TDY location) | `#restrictedFlight-modal` | `authorization-create.md#Add / remove a TDY leg` |
| Local Voucher create | `/dts-app/LocalVoucher/create?progRecId` | `local-voucher-and-group.md#Local Voucher create page` |
| Group Authorization create | `/dts-app/MyItinerary/groupAuthItinerary?progRecId` (menu link `/dts-app/document/createGroupAuth?progRecId` redirects here) | `local-voucher-and-group.md#Group Authorization create page` |
| Dialog "Create Voucher from authorization" ("Create Voucher" creates the voucher at once and opens Review Trip Voucher) | `#dts-createVoucher` on the dashboard (removed from the DOM on close) | `local-voucher-and-group.md#PART 3: CREATE VOUCHER FROM AUTHORIZATION` |

## Document pages
One row per page; Detail lists the section for each document type.

| Page | URL | Detail |
|---|---|---|
| Itinerary, view mode (authorization, voucher) | `/dts-app/MyItinerary/showVchItinerary?P` | `document-view.md#Itinerary (view mode)` |
| Edit Itinerary | `/dts-app/MyItinerary/editItinerary?P` | `authorization-create.md#Edit Itinerary` |
| Edit Group Itinerary | `/dts-app/MyItinerary/showGroupAuthItinerary?P` | `local-voucher-and-group.md#Edit Group Itinerary page` |
| Group Travelers | `/dts-app/GroupTravelers/show?P` | `local-voucher-and-group.md#Group Travelers page` |
| Request Reservations (group) | `/dts-app/request-reservations/page?P` | `local-voucher-and-group.md#Request Reservations page (group)` |
| Expenses | `/dts-app/MyExpenses/showExpenses?P` | `finances.md#Expenses page`; TDY voucher `local-voucher-and-group.md#Expenses (TDY voucher)`; view mode `document-view.md#Expenses (authorization, view mode)`, `document-view.md#Voucher-only: Expenses page (view mode)`; local voucher `local-voucher-and-group.md#Expenses page (Local Voucher)`; group `local-voucher-and-group.md#Expenses, Per Diem, Accounting, Cost Distribution (group)` |
| Per Diem | `/dts-app/PerDiem/showPerDiem?P` | `finances.md#Per Diem page`; TDY voucher `local-voucher-and-group.md#Per Diem (TDY voucher)`; view mode `document-view.md#Per Diem (authorization and voucher)`; group `local-voucher-and-group.md#Expenses, Per Diem, Accounting, Cost Distribution (group)` |
| Accounting | `/dts-app/MyAccounting/showAccounting?P` | `finances.md#Accounting page`; TDY voucher `local-voucher-and-group.md#Accounting (TDY voucher)`; view mode `document-view.md#Accounting (authorization and voucher)`; local voucher `local-voucher-and-group.md#Accounting page (Local Voucher)`; group `local-voucher-and-group.md#Expenses, Per Diem, Accounting, Cost Distribution (group)` |
| Financial Summary (voucher, local voucher) | `/dts-app/financialsummary/show?P` | `document-view.md#Financial Summary (voucher only)`; `local-voucher-and-group.md#Financial Summary page` |
| Cost Distribution (group) | `/dts-app/MyCostDistributions/showCostDistributions?docId` (other parameters unmapped) | `local-voucher-and-group.md#Expenses, Per Diem, Accounting, Cost Distribution (group)` |
| Review Profile | `/dts-app/reviewsign/show?docId&page=1&roa&rr&viewOnly&adjustMode&pageState=profile` | `authorization-create.md#Review Profile`; `document-view.md#Review Profile (authorization and voucher)`; `local-voucher-and-group.md#Review Profile page (Local Voucher)` |
| Review Authorization / Voucher / Local Voucher | `/dts-app/reviewsign/show?docId&page=2&roa&rr&viewOnly&adjustMode&pageState=tripSummary` | `authorization-create.md#Review Authorization`; TDY voucher `local-voucher-and-group.md#Review Trip Voucher (TDY voucher)`; view mode `document-view.md#Review Trip Authorization / Review Trip Voucher`; local voucher `local-voucher-and-group.md#Review Local Voucher page` |
| Review Group Authorization | `/dts-app/reviewsign/show?docId&rr&roa&viewOnly&page=2&adjustMode&editable&pageState=tripSummary` | `local-voucher-and-group.md#Review Group Authorization page` |
| Other Auths and Pre-Audits (local voucher: "Pre-Audits") | `/dts-app/reviewsign/show?docId&page=3&roa&rr&viewOnly&adjustMode&pageState=preAudits` | `authorization-create.md#Other Auths and Pre-Audits`; TDY voucher `local-voucher-and-group.md#Other Auths and Pre-Audits (TDY voucher)`; view mode `document-view.md#Other Auths and Pre-Audits (authorization and voucher)`; local voucher `local-voucher-and-group.md#Pre-Audits page (Local Voucher)`; group `local-voucher-and-group.md#Other Auths and Pre-Audits (group)` |
| Sign and Submit | `/dts-app/reviewsign/show?docId&page=4&roa&rr&viewOnly&adjustMode&pageState=sign` | `authorization-create.md#Sign and Submit`; TDY voucher `local-voucher-and-group.md#Sign and Submit (TDY voucher)`; view mode `document-view.md#Sign and Submit (view mode, authorization and voucher)`; local voucher `local-voucher-and-group.md#Sign and Submit page (Local Voucher)`; group `local-voucher-and-group.md#Sign and Submit (group)` |
| Print preview (PDF) | `/dts-app/Review/PrintPreview/PrintDocument?docId&tanum&roa` (version rows: `?docId&rr&roa`) | `document-view.md#Print preview (authorization and voucher)` |
| Earlier amendment version (view) | `/dts-app/document/viewAdjustment?docId&rr&roa` | `document-view.md#Dialog "View Adjustments"` |

## Dialogs on document pages
| Dialog | Handle | Detail |
|---|---|---|
| View Adjustments | `#adjustment-selection-modal` (every document page) | `document-view.md#Dialog "View Adjustments"` |
| Itinerary Updated | `#itinerary-cancel-reservations-warning-modal` on Edit Itinerary and Edit Group Itinerary | `authorization-create.md#Edit Itinerary`; `local-voucher-and-group.md#Edit Group Itinerary page` |
| View File (receipt image) | `#view-attached-modal` (voucher Review and Expenses) | `document-view.md#Dialog "View File"` |
| View Documents / Assign Documents; Import Expense (voucher Expenses, view mode) | in `#popup-modal`; opened by alert `.js-aw` and `#view-gtcc-transactions-button` | `document-view.md#Voucher-only: Expenses page (view mode)` |
| Add New (expense type picker and form) | `#popup-modal` section `#add-expense` on Expenses | `finances.md#Dialog: Add New (expense entry)`; local voucher types `local-voucher-and-group.md#Add New dialog` |
| Attach Receipt / Attach Document, image cropper, View Attached Receipts | sections `#select-attachment`, `#attachment-cropper`, `#attachment-viewer`, `#attach-document` in `#popup-modal` | `finances.md#Dialog: Attach Receipt / Attach Document` |
| Import Expense (local voucher "Add Expense From GTCC") | `section#import-gtcc-page` in `#popup-modal` | `local-voucher-and-group.md#Add New dialog` |
| Import PDF; Assign Documents (staged PDF pages, or the attachments of a deleted expense) | `#import-pdf-modal`; `#assign-documents-modal` | `finances.md#Dialog: Import PDF` |
| Delete Expense?; Delete Attachment | `#dialog`; scope clicks to it | `finances.md#Dialog: Delete Expense?`; `finances.md#Attachments on a card` |
| Navigate Away? (leaving voucher Expenses with a required receipt missing; Confirm leaves, signing stays blocked) | unmapped: `pageMap` the open dialog | `local-voucher-and-group.md#Expenses (TDY voucher)` |
| Currency Converter (popover) | `.modern-currency-converter-form` (Expenses, Per Diem dialog) | `finances.md#Currency Converter` |
| Adjust Per Diem Amounts | `#per-diem-modal-window` on Per Diem | `finances.md#Dialog: Adjust Per Diem Amounts`; view mode `document-view.md#Dialog "Adjust Per Diem Amounts"` |
| Reset One / Reset All Adjustments | `#reset-one-confirm-modal`, `#reset-all-confirm-modal` | `finances.md#Per Diem page` |
| LOA picker (menu) | drill-down in the "Add LOA" dropdown (`#search-loa-box`) | `finances.md#LOA picker` |
| Allocate Lines of Accounting | `.modal.accounting-modal.allocation-modal` | `finances.md#Dialog: Allocate Lines of Accounting` |
| Edit LOA | `.modal.accounting-modal` | `finances.md#Dialog: Edit LOA` |
| View LOA | `.accounting-modal.edit-loa-modal` | `document-view.md#Dialog "View LOA"` |
| Confirm (remove LOA) | `#dts-confirmation-modal` | `finances.md#Dialog: Remove LOA confirmation` |
| An Error Has Occurred (validation; Close) | `#dts-legacy-error-modal` | `finances.md#Dialog: Adjust Per Diem Amounts`; `profile.md#Validations` |
| Add Other Authorizations | `#addOtherAuthModal` | `authorization-create.md#Other Auths and Pre-Audits` |
| Add Reason Code | `#addReasonCodeModal` | `authorization-create.md#Other Auths and Pre-Audits` |
| Manage Travelers (group) | `#manage-travelers-modal` | `local-voucher-and-group.md#Group Travelers page` |
| Raised on submit (hidden): Justification Required; View Other Auths; Confirm Submit (offers to send reservation requests to the TMC) | `#preauditSignAlertModal`, `#signAlertModal`, `#gauthTmcRequestModal` | `authorization-create.md#Sign and Submit`; `document-view.md#Hidden dialogs in the page template` |
| Edit Trip Authorization (hidden; its "Edit" applies an ADJUSTED stamp and requires re-signing) | `#dts-adjustment-modal`, `#adjusted-message-modal` | `document-view.md#Hidden dialogs in the page template` |

## Reservations
`R` = `docId&tripLeg&tdyRes&roa&rr&viewOnly&adjustMode`.

| Page or dialog | URL or handle | Detail |
|---|---|---|
| TSA Info | `/dts-app/reservations/tsa-info/show?R` (plus `gotoAir`, `gotoRental` or `gotoRail` when opened for that search) | `reservations-air-rail.md#TSA Info page` |
| Flight search, Steps 1-3 (select, seat, confirm) | `/dts-app/reservations/air/show?R`, hash `#content-step-one`, `#content-step-two`, `#content-step-three` | `reservations-air-rail.md#Flight search page`; `reservations-air-rail.md#Flight Step 2 of 3`; `reservations-air-rail.md#Flight Step 3 of 3` |
| Fare Rules; Check seat availability | `#govFareRulesModal`; `#seatAvailabilityModal` | `reservations-air-rail.md#Dialog "Fare Rules"`; `reservations-air-rail.md#Dialog "Check seat availability"` |
| Flight select dialogs (Confirm Selection variants, TMC and CTO intervention, notices) | `#confirmSelectionModal`, `#confirmRestrictedSelectionModal`, `#confirmNotRecommendedAndRestrictedSelectionModal`, `#confirmNonGDSSelectionModal`, `#southwestAirNoticeModal`, `#needCTOAssistanceModal`, `#duplicateSegmentModal`, `#preventRestrictedFlightAdd-modal` | `reservations-air-rail.md#Select behavior` |
| Flight page-load modals (GTCC out of date, not a card holder) | `#invalidGTCCModal`, `#notCardHolderModal` | `reservations-air-rail.md#Flight search page` |
| Special Requests (flight) | `#selectAirSpecialRequests` (Step 3), `#summaryAirSpecialRequestsModal` (summary) | `reservations-air-rail.md#Dialog "Special Requests"` |
| Add Frequent Flyer Number | `#addFrequentFlyerModal` (Step 3) | `reservations-air-rail.md#Dialog "Add Frequent Flyer Number"` |
| Train search, Steps 1-2 (select, confirm) | `/dts-app/reservations/rail/show?R`, Step 2 hash `#content-step-two` | `reservations-air-rail.md#Rail search page`; `reservations-air-rail.md#Train Step 2 of 2` |
| Lodging Step 1: Select Lodging | `/dts-app/reservations/hotel/show?R` | `reservations-lodging-car.md#Lodging Step 1: Select Lodging` |
| Lodging Steps 2-3 (room, confirm) | same URL, client-side views (no hash) | `reservations-lodging-car.md#Lodging Step 2: Select Room`; `reservations-lodging-car.md#Lodging Step 3: Confirm Lodging` |
| Filters; lodging Advanced Options (DoD Lodging search; shown for some installation TDY locations) | `#lodging-filter-modal` (shared) | `reservations-lodging-car.md#Dialog "Filters"` |
| Lodging pre-audit dialog "Confirm Selection" (reason code and justification for a non-recommended hotel) | `#pre-audits-modal` (built on demand) | `reservations-lodging-car.md#Selecting a hotel` |
| Confirm Selection (room over per diem) | `#dts-lodging-confirmation` | `reservations-lodging-car.md#Dialog "Confirm Selection"` |
| Rental Car Step 1: Select a Rental Car | `/dts-app/reservations/rental-car/show?R&fromSummary` | `reservations-lodging-car.md#Rental Car Step 1: Select a Rental Car` |
| Rental select dialogs (search dates, non-lowest car, allowed or not authorized) | `#datePreAuditMessage`, `#confirmSelectionModal`, `#confirmAllowRentalRecModal`, `#confirmAllowRentalNonRecModal`, error modal | `reservations-lodging-car.md#Rental Car Step 1: Select a Rental Car`; `reservations-lodging-car.md#Select behavior` |
| Rental Car Step 2: Confirm Your Rental Car, with Add Frequent Renter, Add Frequent Flyer, DoD Rental Policy dialogs | same URL, hash `#content-step-two`; `#addFrequentFlyerModalRenter`, `#addFrequentFlyerModal`, `#dod-rental-policy-modal` | `reservations-lodging-car.md#Rental Car Step 2: Confirm Your Rental Car` |
| Review Reservation Selections | `/dts-app/reservations/trip-summary/show?P` (after skips: `?P&tripLeg&tdyRes` or `?R`) | `reservations-air-rail.md#Review Reservation Selections (Review Reservations)`; `reservations-lodging-car.md#Review Reservation Selections with items selected but not booked`; `authorization-create.md#Review Reservation Selections`; view mode `document-view.md#Review Reservation Selections (authorization only)`; group `local-voucher-and-group.md#Review Reservations page (group)` |
| Email Reservation Selections | `#reservationEmailSummaryModal` | `reservations-air-rail.md#Review Reservation Selections (Review Reservations)`; view mode `document-view.md#Review Reservation Selections (authorization only)` |
| Lodging Cancellation History; Additional Lodging Info (view mode) | `#lodgingCancellationHistoryModal`; title `#additional-hotel-info-title` | `document-view.md#Review Reservation Selections (authorization only)` |
| Add to Trip menu | `ul#add-new-menu` on Review Reservation Selections | `reservations-lodging-car.md#Menu "Add to Trip"` |
