# Option lists
Last verified: 2026-10-31. Index of where each fixed option list lives (`<file>.md#<Heading>`, all in `references/`); some short lists shared across files are inline. Count = options, placeholders included. `*` = default. Lists no file spells out (rank, airlines, hotel chains): read live with `[...document.getElementById('<id>').options].map(o=>o.text)`.

## Inline lists
| List | Control handle | Count | File#section | Values |
|---|---|---|---|---|
| Page size | `select.dts-pagination-dropdown` (dashboard); Cross-Org results; Distance Calculator results; Manage Travelers dialog | 3 | `shell-and-tools.md#My Travel Documents` | 10*; 50; 100 |
| Traveling By / Returning By | `#travel0`, `#travel-1` (rows 2+ all use this id: scope to `tr#addrN`), `#travel_return`; group `#travelN` | 4 | `authorization-create.md#TDY location table` | Labels Air*; Rail; Rental; Other. Authorization form values Air, Rail, Car, Other: the label "Rental" is value `Car` (group form values not recorded). Authorization create leg 2 and later: label "Car" replaces "Rental" |
| Time of Day | `#time0`, `#time-1`, `#time_return`; group `#timeN`; flight and rail search `#departingTimeOfDay` | 3 | `authorization-create.md#TDY location table` | Morning*; Afternoon; Evening (values M, A, E on flight search) |

## Index
| List | Control handle | Count | File#section |
|---|---|---|---|
| Document sort (same on all four tabs; values and labels) | `#authorizations-sort`, `#vouchers-sort`, `#local-vouchers-sort`, `#group-authorizations-sort` | 8 | `shell-and-tools.md#My Travel Documents` |
| Card Options menu items by document state | `li.options-menu-item` in `div.document-card--options-menu` | 7 states | `shell-and-tools.md#Document card` |
| Traveler Lookup SEARCH BY | `#search-by`, `#search-by-modal` | 3 | `shell-and-tools.md#Traveler Lookup` |
| Trip Type | `#tripTypeId`; group `#trip-type-select` | 5; 2 | `authorization-create.md#Options`; `local-voucher-and-group.md#Group Authorization create page` |
| Purpose | `#tripPurposeType` (authorization, group, view mode) | 6 incl. blank (view mode 5, no blank) | `authorization-create.md#YOUR TRIP DETAILS`; `document-view.md#Itinerary (view mode)` |
| Trip Duration | `#tripDuration`; group and view mode `#trip-duration-select` | same-day 4, one night 5, longer 2; Edit Itinerary 5; group 5 (same-day 4) | `authorization-create.md#Options`; `local-voucher-and-group.md#Group Authorization create page` |
| Leaving From / Returning To | radios `[name=leavingLocationType]`, `[name=returningLocationType]`; group and view mode `#leaving-location-type-select`, `#returning-location-type-select` | 3 each | `authorization-create.md#TRIP OVERVIEW`; `local-voucher-and-group.md#Group Authorization create page` |
| Rental Car? | `#rental0`, `#rental-1`; group `#rentalN` | 2 | `authorization-create.md#TDY location table` |
| Conference attendance | radios `[name=attendConf]`; selects `#attend-conference-select` (group create, local voucher create, view mode) | 2 | `authorization-create.md#YOUR TRIP DETAILS`; `local-voucher-and-group.md#Local Voucher create page` |
| Dependent relationship | `#relationship` in `#dep-modal` | 3 | `authorization-create.md#Trip Type behaviour` |
| Other Authorizations | `[name=otherAuthTypeNames]` in `#addOtherAuthModal` | 28 | `authorization-create.md#Other Auths and Pre-Audits` |
| Lodging reason codes (LODGING NOT USED; lodging Step 1 pre-audit) | `[name=reasonCodeNames<id>]` in `#addReasonCodeModal`; select2 `select.js-pre-audits-reason-codes__dropdown` in `#pre-audits-modal` | 12 (L1 to L12) | `authorization-create.md#Other Auths and Pre-Audits`; `reservations-lodging-car.md#Selecting a hotel` |
| Seat preference | flight Step 2 `#seatingPreference`; train Step 2 `#seatpreference` | 3 each | `reservations-air-rail.md#Flight Step 2 of 3`; `reservations-air-rail.md#Train Step 2 of 2` |
| Add to Trip menu | `ul#add-new-menu` (`button.dropdown-toggle` "Add to Trip") | 4 | `reservations-lodging-car.md#Menu "Add to Trip"` |
| Flight fare labels | `.fareDescription` | 4 | `reservations-air-rail.md#Results: layout of a flight card` |
| Flight sort (main and alternative dropdowns) | `div.jplist-drop-down.sortDropdown` | 10 each | `reservations-air-rail.md#Results: sort` |
| Train sort | `div.jplist-drop-down` | 6 | `reservations-air-rail.md#Rail search page` |
| Flight special requests | `#wheelChairRequest`, `#wheelChair2Type`, `#wheelChair1Type`, `#specialMealType` | 2, 4, 4, 19 | `reservations-air-rail.md#Dialog "Special Requests"` |
| Frequent flyer airline | `#frequentFlyerDialog` in `#addFrequentFlyerModal` | about 1,070 | `reservations-air-rail.md#Dialog "Add Frequent Flyer Number"` |
| Lodging Search By; Sort By | `#lodging-search-by-list`; `#lodging-sort-by-list` | 3; 5 | `reservations-lodging-car.md#Search form`; `reservations-lodging-car.md#Controls row` |
| Lodging filters: distance; rate-category checkboxes | `#lodging-distance-list`; `#dod-lodging-checkbox`, `#dod-preferred-commercial-checkbox`, `#commercial-checkbox` | 5; 3 | `reservations-lodging-car.md#Dialog "Filters"` |
| Lodging Step 3 special requests | `#amenity-option-0` to `-3`, `#accessibility-option-0` to `-2`, `#building-option-0` to `-2` | 4, 3, 3 | `reservations-lodging-car.md#Lodging Step 3: Confirm Lodging` |
| Rental pick-up and drop-off time; vehicle type; sort | `#pickupTimeId`, `#dropOffTimeId`; `#carTypeId`; `.sortDropdown` | 48 each; 8; 4 | `reservations-lodging-car.md#Rental Car Step 1: Select a Rental Car` |
| Expenses sort | `#expenses-sort-by-button` (custom listbox) | 10 (local voucher 8, without Reservation and Non-reservation Expenses) | `finances.md#Expenses page`; `local-voucher-and-group.md#Expenses page (Local Voucher)` |
| Method of Reimbursement | `#expenses-mor-button-new-modal` (list `.js-mor-dropdown li`) | 2 | `finances.md#Form families` |
| Expense categories and types | `#add-new-expense-input` (two-level super-selector) | 14 categories, 109 types (104 expense, 5 document) | `finances.md#Categories and types` |
| Local expense categories and types | `#add-new-expense-input` (top-level `ul.selector-menu-list`, one `ul.sub-menu-list` per category) | 12 top-level rows ("Add Expense From GTCC" plus 11 categories); 42 types | `local-voucher-and-group.md#Add New dialog` |
| Mileage Start / End presets | `#starting-location-local-new-modal-input`, `#ending-location-local-new-modal-input` | 2 | `local-voucher-and-group.md#Add New dialog` |
| Adjust Per Diem Amounts: meals; Duty Conditions; Training Type; Other Entitlements; lodging reimbursement; leave hours | meal radios `#meal-full-rate` etc. (set by id: `[name=optradio]` also holds hidden Male/Female radios); duty checkboxes; `#duty-training-type`; entitlement checkboxes; `#expense-lodging-reimbursement`; `#entitlements-leave-hours`, `#sick-leave-npd-hours`, `#sick-leave-hours` | 5; 10; 4; 9; 2; 24 each | `finances.md#Dialog: Adjust Per Diem Amounts` |
| Allocation Method; allocation expense category | `#allocationMethodSelect`; `#catdate_expense_category_<n>` | 6; 11 | `finances.md#Dialog: Allocate Lines of Accounting` |
| Currency | `#modern-currency-converter-new-input` (combobox, type to filter) | about 438 | `finances.md#Currency Converter` |
| Manage Travelers: Search By; Sort By | selects in `#manage-travelers-modal` | 2; 4 | `local-voucher-and-group.md#Group Travelers page` |
| Service or Agency Info (DTA-managed; Air Crew Status is editable in the dashboard dialog) | `#profile-agency-rank`, `-tech-status`, `-air-crew-status`, `-active-reserve-category`, `-reserve-category`; radios `[name=profile-agency-type]` | 584, 2, 2, 4, 25; 3 | `profile.md#Section: Service or Agency Info` |
| Duty Station: work hours; time zone | `#profile-duty-work-hours`; `#profile-duty-time-zone` | 25 incl. blank (itinerary dialog 24, no blank); 24 | `profile.md#Section: Duty Station` |
| Form Printing: Cash Advance; Group Authorization Preferences | `#profile-print-cash-advance-preferences`; `#profile-printgroup--auth-preferences` | 2 each | `profile.md#Section: Form Printing Preferences` |
| Flight: seat preference; special meal | `#profile-flight-seat-preference`; `#profile-flight-special-meal-request` | 3 (itinerary dialog 4); 19 (itinerary dialog "Select" + 18) | `profile.md#Section: Flight` |
| Preferred Rental Car | `#profile-rentar-car-preferred-rental-car` | 60 | `profile.md#Section: Rental Car` |
| Preferred Lodging (hotel chains) | `#profile-lodging-preferred-lodging` | 369, no "Nothing selected" | `profile.md#Section: Lodging` |
| Rewards: airline; rental company; hotel | `#profile-rewards-airline__flight`; `__rental`; `__lodging` | 1,068; 59; 370 | `profile.md#Section: Rewards Programs` |
| Itinerary-dialog variants of the profile lists | `#myProfileModal` handles (`flight-seat-preference`, `flight-special-meal-request`, `preferred-rental-car`, `preferred-lodging`, `profile-info-duty-station-work-hours`, `-time-zone`) | see section | `profile.md#Itinerary-page profile dialog` |

## Account-specific lists (read live)
| List | Control handle | Read it | File#section |
|---|---|---|---|
| Default Accounting Code Label | `#profile-accounting-information-default-accounting-code` (dashboard dialog); custom dropdown `#accounting-info-default-accounting-code` (itinerary dialog) | Dashboard dialog: native select, recipe above; itinerary dialog: click the trigger and read panel `#left-dropdown-menu` | `profile.md#Section: Accounting Information` |
| LOAs | `#search-loa-box`; `#allocation_category_<n>`, `#catdate_loa_<n>` | "Add LOA" → click a source row ("From <org code>", "Shared LOA", "Cross Org LOA") → `pageMap` the LOA link labels (clicking an LOA link adds it to the document at once); allocation selects: "Edit LOA Allocations" (2 or more LOAs), read each select's options | `finances.md#LOA picker`; `finances.md#Dialog: Allocate Lines of Accounting` |
| Routing List | `#routingList` (Sign and Submit, all document types); `#select-routing-list` (Group Travelers) | Recipe above; first entry preselected. Sign and Submit shows it only with `viewOnly=false` | `authorization-create.md#Sign and Submit`; `local-voucher-and-group.md#Group Travelers page` |
| Routing Chain Lookup: Organization, Routing List | `div#organizations select`, `div#routingList select` (no ids) | Read `.options` text. The Routing List select exists only after an organization is chosen: set the Organization `.value` (= its text), dispatch bubbling `input` and `change`, wait 3-5 s | `shell-and-tools.md#Routing Chain Lookup`; `shell-and-tools.md#Look up a routing chain` |
| Conference/Event name | `#confEventId` (authorization create), `#conference-select` (group create) | Choose Yes first, then read `.options` (can be just "Other") | `authorization-create.md#YOUR TRIP DETAILS`; `local-voucher-and-group.md#Group Authorization create page` |
| Method of Payment (reservations) | `button[aria-label="Method of payment"]` (flight Step 3, rental Step 2); `#confirmation-payment-summary--mor-button` (lodging Step 3) | Open the dropdown (harmless): "Government Travel Charge Card (GTCC)" preselected; CBA or Personal may follow | `reservations-air-rail.md#Flight Step 3 of 3`; `reservations-lodging-car.md#Lodging Step 3: Confirm Lodging`; `reservations-lodging-car.md#Rental Car Step 2: Confirm Your Rental Car` |
| Frequent Flyer / Guest / Renter Number | flight Step 3 select; `#confirmation-frequent-flyer-button`, `#confirmation-frequent-guest-button`; rental Step 2 selects | Open the dropdown; entries come from the profile's Rewards Programs | `reservations-air-rail.md#Flight Step 3 of 3`; `reservations-lodging-car.md#Lodging Step 3: Confirm Lodging`; `reservations-lodging-car.md#Rental Car Step 2: Confirm Your Rental Car` |

Typeahead fields (locations, airports, rail cities, rental pick-up, expense type, profile state/service/airport) are not fixed lists: handles and behavior are in each page's section; recipe: SKILL.md, Driving DTS with the tools, step 5.
