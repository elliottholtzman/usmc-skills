# Flight and Rail Reservations
Last verified: 2026-10-31

## What books or sends in this area
`#bookFlightId` "Book Flight" (flight Step 3) reserves the flight. `#sendTMCRequestId` "Save TMC Request" (rail Step 2) sends a request to the TMC; `#TMCAssist` "Request TMC Assistance" (air and rail) opens an inline TMC request form (untested); `#sendEmailBtn` "Send Email" (Review Reservations) sends mail. All need `{allow}` in `dtsClick` (`flows.md#What commits at each step`).

"Select Flight", "Confirm Selection", the seat pages and "Select Train" are client-side: nothing is saved until Book Flight (rail: Save TMC Request). Leaving the page, including for the other leg, discards an unbooked pick.

## Left nav, Reservations group (air trip and rail trip)
Click by exact label: `dtsClick('<label>', {scope:'#flow-controller'})`. Walk order (round trip, one TDY location):

| Air label | Rail label | Opens |
|---|---|---|
| "TSA Info" | "TSA Info" | TSA page (`tripLeg=0`); green check once saved. If it lands on Review Reservation Selections, reach the TSA page through Create Itinerary's Continue (Edit Itinerary's Continue lands on Review Authorization) or, while TSA is unsaved, the leg 1 item below |
| "Flight: <home airport> - <TDY airport>" | "Train (<TDY city,ST>)" | leg 1 (outbound) search. While TSA is unsaved: the TSA page (`tripLeg=1`), whose "Continue to Booking" lands on leg 2; click this item again for leg 1 |
| "Flight: <TDY airport> - <home airport>" | "Train (<home city,ST>)" | leg 2 (return) search. While TSA is unsaved: the TSA page (`tripLeg=2`) |
| "Lodging (<TDY city,ST>)" | same | Lodging step |
| "Review Reservations" | same | Review Reservation Selections |

- `tripLeg`: 0 = TSA, then one per flight in order: 1 = outbound, 2 = return. Two TDY locations, both Air: "Flight: <home> - <leg 1>" (1), "<leg 1> - <leg 2>" (2), "<leg 2> - <home>" (3). While TSA is unsaved every flight and rental item links to the TSA page with its own `tripLeg`. The TSA page's "Continue to Booking" opens flight leg N+1 of the `tripLeg=N` it was opened with (with `gotoRental=true`, that leg's rental search: `reservations-lodging-car.md#Which nav items appear`).

## TSA Info page
- URL: `/dts-app/reservations/tsa-info/show?docId&tripLeg&tdyRes&roa&rr&viewOnly&adjustMode`
- Form `#tsaFormId`, prefilled from the profile. The air, rail and rental nav items open it until TSA info is saved; then they go straight to the search.

| Control | Handle | Notes |
|---|---|---|
| First / Last / Middle name | `#firstName` / `#lastName` / `#middleInitial` | |
| Sex | `[name=gender]` (`#genderMale`, `#genderFemale`) | radio |
| Date of Birth | `#birthDate` | |
| Known Traveler Number / Redress Number | `#knownTravelerNumber` / `#redressNumber` | |
| Save this TSA information to my profile | `#tsaProfileCheckBox` | default off; ticked, it writes these fields to the permanent profile |
| Continue to Booking | `#continueBtnId` (`tsaSubmit()`) | validates (blank first or last name, sex or birth date: `#tsaError` "TSA Secure Flight Information is required before booking."), POSTs the fields to the draft (`/reservations/tsa/updateInfo`), then redirects to the air search (`/reservations/air/show`), rail (`/reservations/rail/show`), rental (`/reservations/rental-car/show`) or `/flow-controller/next`, depending on how the page was opened |

## Flight search page (one page per flight leg)
- URL: `/dts-app/reservations/air/show?docId&tripLeg&tdyRes&roa&rr&viewOnly&adjustMode` (`tripLeg=1` outbound, `2` return; hash `#content-step-one|two|three` follows the step).
- Flight Step 1 of 3. One-way search per leg; no trip-type selector (extra legs come from extra TDY locations).
- Prefills the form from the itinerary and auto-searches on load (`#autoSearch=true`), so results are already on screen. Prefill: airports (home side from the itinerary's Leaving From / Returning To residence or duty station, untested with a city/zip origin; TDY side from the TDY location; cities resolve to the nearest commercial airport), date (leave date for leg 1, return date for leg 2), time of day (the itinerary's Time of Day for that leg).
- Containers: form `#airSearchFormId` in `#airSearchContainer`; main cards `#recommentedFlights` (sic) / `#nonRecommendedResults`; Alternative Options cards `#alternativeFlights` / `#alternativeNonRecommendedDiv`. The page warns that a lower-cost government fare may sit under Alternative Options.

| Control | Handle | Notes |
|---|---|---|
| Departing From / Arriving At | `#departingAirport` / `#arrivingAirport` | required autocomplete; see Airport lookup |
| Include nearby airports | `#includeNearbyDepAirports` / `#includeNearbyArrAirports` | checkboxes, default off |
| Departing On | `#departingDate` | must be inside the trip's date range ("Must be within trip range"); any date in range passes for either leg |
| Time of day | `#departingTimeOfDay` | Morning*; Afternoon; Evening (values M; A; E) |
| Search | `#searchId` | POST `/reservations/air-availability/searchAirAvailability`; redraws both result sections; wait for the overlay (~3-8 s). A failed validation ("Field is Required", "Must be within trip range") leaves the previous results on screen |
| Request TMC Assistance | `#TMCAssist` | inline TMC form (untested; comments `#tmc-comments-field`, max 2000); blank airport or date blocks it |

- Time of day is a search window, not a strict filter (an Afternoon search can return departures from about 8 AM to 5 PM), and fares and fare labels differ by window ("GSA Contract Rate w/ Limited Availability" may show only in Afternoon/Evening). For the cheapest or earliest flight, search all three and compare.
- Airport lookup: type 3+ letters, wait about 2 s, click the matching suggestion. Airport rows come first as `<IATA> - <CITY>, <ST> (USA) (<AIRPORT NAME>)`, then city/county rows (a city makes DTS use its nearest airport). Typing an IATA code lists that airport first.
- A new search keeps the page's `tripLeg`; changing airports re-searches only that leg (the itinerary is unchanged).
- `pageMap()` is huge here (dozens of cards): map the form with `pageMap({scope:'#airSearchContainer'})` and read cards with the script below.
- No results: `#noResultDiv` "Sorry, we couldn't find any flights that matched your search criteria." hides the results, alternatives and sort; the "<ORIG> to <DEST>" title can still show the previous route.
- Page-load modals that disable the form and Search: `#invalidGTCCModal` (GTCC out of date or incomplete: update it or "Skip this flight booking"); `#notCardHolderModal` (not a GTCC holder and no CBAs: contact the DTA).

### Results: layout of a flight card
Each card is `div.searchResultCard`; the first in the DOM is a hidden template, so count only `offsetHeight > 0`. All "Select Flight" buttons share `id="selectionButton"`: use `dtsClick('Select Flight', {index: n})` (n = the index the card script below prints; main section first) or, in a script, `visibleCards[n].querySelector('button#selectionButton').click()`.

| Element | Selector |
|---|---|
| Expand chevron | `a.expandTripLink` |
| Stops | text "<n> Stop(s)"; hidden `.numberOfStops` = number of segments (2 shows "1 Stop") |
| Fare label | `.fareDescription` (includes tooltip text) |
| Fare Rules | `a.fareRules` → `#govFareRulesModal` |

Read all visible cards in one call (prints index | MAIN/ALT | carrier | depart | arrive | duration | fare label | price; the carrier, time, duration and cost selectors are in it):
`[...document.querySelectorAll('div.searchResultCard')].filter(c => c.offsetHeight > 0).map((c, i) => { const q = s => (c.querySelector(s)?.innerText || '').replace(/\s+/g, ' ').trim(); return [i, c.closest('#alternativeFlights,#alternativeNonRecommendedDiv') ? 'ALT' : 'MAIN', q('.carrierNameLabel'), q('.departureAirportCode') + ' ' + q('.formattedDepartingTime'), q('.arrivingAirportCode') + ' ' + q('.formattedArrivingTime'), q('.totalTripDuration'), q('.fareDescription').split(/ (Discounted|Further|Competitive|Fares)/)[0], q('.totalCostLabel')].join(' | ') })`

Flight numbers: click the card's `a.expandTripLink`, then read its `.subCardDetailTemplate` segment rows (`.flightNumber`, `.departureDate`, `.departureTime`, `.departureAirportText`, layover text).

Fare labels (exact text):

| Label | Section | Meaning |
|---|---|---|
| "GSA Contract Rate" | main | discounted GSA city-pair fare; applicable to last seat available; fully refundable and changeable |
| "GSA Contract Rate w/ Limited Availability" | main | further-discounted city-pair fare; fully refundable and changeable |
| "Other Gov't Rate" | Alternative Options | competitive airline fares (may combine city pairs); may need justification and Authorizing Official approval |
| "Other Rate" | Alternative Options | general-public fares; refundable, may need advance purchase; selecting requires justification and Authorizing Official approval |

No "YCA", "DG", "CTO" or "Contract/Non-contract" label exists on the cards.

### Results: sort (no filters, no paging)
- Narrow results by re-searching with other airports, "Include nearby airports", date or time of day.
- Two independent jPList dropdowns, `div.jplist-drop-down.sortDropdown`: the first sorts the main cards, the second the Alternative Options cards.
- Operate: click the dropdown's `.jplist-dd-panel`, then the `li span` with the option text.
- Options (both): Cost (Lowest)*; Cost (Highest); Arrival (Earliest); Arrival (Latest); Departure (Earliest); Departure (Latest); Duration (Shortest); Stops (Fewest); Carrier (A to Z); Carrier (Z to A).

### Dialog "Fare Rules" (`#govFareRulesModal` on the flight page)
- From a card's or Step 3's "Fare Rules" link. Read-only textarea, about 23,000 characters: `document.querySelector('#govFareRulesModal textarea').value`.

### Dialog "Check seat availability" (`#seatAvailabilityModal`)
- From `a.seatAvailabilityClass` "Seat Availability" in an expanded segment row. Read-only.

### Select behavior (Step 1 → Step 2)
- Main-section card (GSA fares): no dialog; Step 2 opens at once.
- Alternative Options card ("Other Gov't Rate" / "Other Rate"): `#confirmSelectionModal` "Confirm Selection": the flight is not the lowest available rate, justification is required later, and the reservation may be subject to cancellation. Buttons "Cancel" (back to results, nothing selected) and "Confirm Selection" (→ Step 2). The justification is not asked on any flight step; it comes later in Other Auths and Pre-Audits.
- Other dialogs in the page script (untested):
  - `#confirmRestrictedSelectionModal`: restricted fare, may be nonrefundable; see Fare Rules.
  - `#confirmNotRecommendedAndRestrictedSelectionModal`: not the lowest restricted fare; justification later.
  - Restricted fares carry "Nonrefundable - Restrictions Apply" / "Refundable - Restrictions Apply". DTS warns that a change after booking means cancelling the authorization and creating a new one, and that the travel card must be activated before AO approval.
  - `#confirmNonGDSSelectionModal` "TMC Intervention Required."
  - `#southwestAirNoticeModal` "CTO Intervention Required. CTO intervention will be required to book the Southwest flight(s)."
  - `#needCTOAssistanceModal` "Notice - Your current selections are not available. Would you like CTO assistance booking this flight?" (Cancel / OK).
  - `#duplicateSegmentModal`: duplicate air segment; delete the existing segment first.
  - `#preventRestrictedFlightAdd-modal`: a trip with a restricted flight cannot add another air reservation; contact the TMC.

## Flight Step 2 of 3: Select a Seat (`#content-step-two`)
- One page per flight segment. Don't run an unscoped pageMap (hundreds of seat buttons); read `#seatId` and `#seatingPreference` directly.

| Control | Handle | Notes |
|---|---|---|
| Select a Seat | `#seatId` | text, e.g. 15A; invalid or unavailable shows "Seat selection invalid" |
| Select a General Seat Preference | `#seatingPreference` | Select*; Aisle Seat; Window Seat |
| Seat map | one button per seat | clicking an available seat fills `#seatId` |
| Back | `.btn-secondary` link | previous segment's seat page, or Step 1 (results kept, no re-search) from the first |
| Confirm | `#continueBtnId` (`nextPage()`) | next segment (brief overlay), or Step 3 after the last |

- Confirm may raise `#confirm` "Are you sure?" (Cancel / OK) for no seat or preference, or an unavailable seat; it does not always appear. OK: `dtsClick('#confirm_ok')`.
- No seat map: only the preference dropdown works. Carrier disallows seats: "…Click Continue to proceed to booking." (the button reads Confirm).

## Flight Step 3 of 3: Confirm Your Flight (`#content-step-three`)

| Control | Handle | Notes |
|---|---|---|
| Special Requests | link per segment (aria "Flight leg special requests") | opens `#selectAirSpecialRequests` |
| Frequent Flyer Number | select (no id) | "Select Frequent Flyer Number"; one `<airline> - <number>` per number on the profile; "Add new" opens `#addFrequentFlyerModal` |
| Method of Payment | `button[aria-label="Method of payment"]` | account-specific list; "Government Travel Charge Card (GTCC)" preselected |
| Back | `#backToAirSearchId` | last segment's seat page; keep pressing Back to reach Step 1 |
| Book Flight | `#bookFlightId` (`bookFlight()`) | reserves the flight (POST `/reservations/air/bookAirTicket`). Per the page script (untested), a fare error such as "NO COMBINABLE FARES" returns to the search |

- International flights (`#isInternationalId` true) add an "International Flight Information" block: Passport Information (`#passportNumber`, `#issuingCountry`, `#passportExpDate`, plus name, sex, date of birth) and Contact Information (Emergency Contact `#emergencyContactName`, Country, Phone; Point of Contact at Destination name, country, phone). Phone fields accept digits, hyphens and "X" only.

### Dialog "Special Requests" (`#selectAirSpecialRequests` on the flight page, `#summaryAirSpecialRequestsModal` on Review Reservations)
- Baggage checkboxes `#xtraBag` "Extra baggage", `#bulkBag` "Bulky baggage", `#dipBag` "Diplomat baggage"; Pets `#shipPet` "Shipping a pet in cargo", `#carryPet` "Carrying on a pet"; Accessibility `#blind` "Blind", `#deaf` "Deaf/hard of hearing", `#assist` "Meet and assist".
- Selects: `#wheelChairRequest` (Select a Wheelchair Service*; Bringing a wheelchair on board the plane); `#wheelChair2Type` (Select a Wheelchair Type*; Wheelchair with dry cell battery; Wheelchair with wet cell battery; Manual Wheelchair); `#wheelChair1Type` (Select a Mobility Need*; Must be carried or assisted to seat; Requires assistance but is able to walk up stairs; Can walk to seat but not up stairs); `#specialMealType` (Select a Meal Request*; Raw Vegetarian; Seafood; Vegetarian; Vegetarian/Lacto-ovo; Asian Vegetarian; Baby Food/Infant; Bland; Child's Meal; Diabetic; Fruit Plate; Gluten Free; Hindu - Non-Vegetarian; Kosher; Low Calorie; Low Cholesterol/Low Fat; Low Sodium; Muslim; Lactose Free).
- Checkbox `#applyToAll` "Apply request for all flights on this trip"; "Save" stores the choice in the page.

### Dialog "Add Frequent Flyer Number" (`#addFrequentFlyerModal`)
- `#frequentFlyerNumber` (max 20, no special characters), `#frequentFlyerDialog` "Airline" select (about 1,070 airlines, first "Select"), `#saveFrequentFlyerToProfileId` "Save to Profile" (ticked, writes the number to the profile), "Add" `#saveFrequentTravelerId`.

## Review Reservation Selections (Review Reservations)
- URL: `/dts-app/reservations/trip-summary/show?docId&rr&receipts&newDoc&roa&viewOnly&adjustMode`
- Reached from: nav "Review Reservations"; the "Trip Summary" link on any reservation page.
- Per-date accordions with rows "FLIGHT to <city>", "LODGING in <city>", "FLIGHT to <home city,ST>"; SUMMARY OF TRIP COSTS; "Estimated Trip Cost". Unbooked rows show a "Book" link; with nothing booked, Estimated Trip Cost is "$0.00".
- A booked FLIGHT row in view mode has no change, cancel or Book link: "Fare Rules" `a.fareRulesLink`, a disabled Frequent Flyer select and a disabled payment-method button. Booked rows on an editable draft are unmapped.

| Control | Handle | Notes |
|---|---|---|
| Email | `button.reservation-email-print-summary` (`showReservationEmailSummaryModal()`; "Print" shares the class: click by label) | `#reservationEmailSummaryModal`: `#emailTo` (prefilled with the traveler's email), `#emailCC`, `#emailComments`, "Send Email" `#sendEmailBtn` (sends mail) |
| Add to Trip | `button.dropdown-toggle` → `ul#add-new-menu` | Add new flight; Add new rental car; Add new lodging; Add new rail (targets: `reservations-lodging-car.md#Menu "Add to Trip"`) |
| Book (per row) | link | goes to `/reservations/tsa-info/show` (flights) or `/reservations/hotel/show` (lodging), same as the nav; `dtsClick` refuses the label, so use the nav item |

## Rail search page
- URL: `/dts-app/reservations/rail/show?docId&tripLeg&tdyRes&roa&rr&viewOnly&adjustMode` (`tripLeg=1` outbound, `2` return; leg 2 not mapped).
- Train Step 1 of 2. Auto-searches on load (`#autoSearch=true`) from the itinerary. DTS never books rail: the TMC books it, subject to availability, and may add costs.
- Origin: the search pre-fills the itinerary's origin. If that city has no station: "Sorry, we couldn't find any trains that matched your search criteria." with the "Request TMC Assistance" link. Retyping the origin or arrival as a station city and searching again works; the itinerary's third Leaving From option sets a custom origin.
- Time-of-day windows overlap and are not clock ranges (Morning and Afternoon can both start at 09:00, Evening at 12:00). For the earliest train, search all three and compare. A search can offer nothing before 09:00 in any window, so the earliest train offered is not necessarily the earliest that runs.

| Control | Handle | Notes |
|---|---|---|
| Departing From / Arriving At | `#departingCity` / `#arrivingCity` | autocomplete, prefilled `CITY,ST` (leg 1: origin / TDY city); lookup `/reservation/railStationLookup` lists only cities with stations (e.g. "WASHINGTON, DC", "NEW YORK CITY, NY (Pennsylvania Station)"); the text must keep the city-comma-state form (no comma: "Invalid Departing City") |
| Departing On | `#departingDate` | no trip-range check (dates outside the trip still return trains) |
| Time of day | `#departingTimeOfDay` | Morning*; Afternoon; Evening |
| Search | `#searchId` | POST `/reservations/rail-availability/searchRailAvailability` |
| Sort by | `div.jplist-drop-down` (one; operate as the flight sort) | Departure (Earliest); Departure (Latest); Arrival (Earliest); Arrival (Latest); Duration (Shortest); Duration (Longest) |
| Request TMC Assistance | `#TMCAssist` | inline TMC form as in air; the form's own note says it may add fees and "The document must be SIGNED to send the TMC request" |

- Card (`div.searchResultCard`; the hidden template is present as in air, so count only visible cards): `.carrierNameLabel` ("Amtrak"), `.trainNumber`, departure and arrival time/station/date, `.totalTripDuration`, "Select Train" `button#selectionButton`. Read each card's `innerText` (`.departureDateLabel` holds only the date). No fare class, price, stops or cabin is shown. DOM order is the sort order.

### Train Step 2 of 2: Confirm Your Train Request (`#content-step-two`)
- "Select Train" opens it instantly, no dialog.

| Control | Handle | Notes |
|---|---|---|
| Seat Preference | `#seatpreference` | No Preference*; Window; Aisle |
| TMC please assist traveler with | `#tmcText` | textarea prefilled "the rail request from <city> at <time> on <date> to <city> at <time> on <date>."; blank gives "This field cannot be blank" |
| Back | `#backToRailSearchId` | back to results (kept) |
| Save TMC Request | `#sendTMCRequestId` | sends the rail request to the TMC (POST `/reservations/tmc-request/send-rail`). On an unsigned draft, whether it goes out at once or only after signing is untested |

## Flows
### Search round-trip flights and choose a fare up to the Reserve screen
1. Itinerary (Traveling By Air, Returning By Air) → Continue → TSA page (`tripLeg=0`) → `dtsClick('#continueBtnId')` → outbound search (`tripLeg=1`), results loaded.
2. Optional: change airports, date, time of day or the nearby-airport boxes → `dtsClick('#searchId')`, wait for the overlay to clear.
3. "Select Flight" on the chosen card (Alternative Options: "Confirm Selection" in `#confirmSelectionModal`) → Step 2 seat page per segment ("Confirm") → Step 3.
4. Return leg: nav "Flight: <TDY airport> - <home airport>" (this discards an unbooked outbound pick); repeat 2-3.
Ends at each leg's Step 3: "Book Flight" `#bookFlightId` reserves that leg; when the task is to book, `dtsClick('#bookFlightId', {allow: 'Book Flight'})` (book leg 1 before step 4, which discards an unbooked pick). What follows the click is unmapped: re-read the page, then check Review Reservation Selections. To leave without booking: Back out cleanly.

### Change a selected flight
1. Click "Back" (`#backToAirSearchId` on Step 3, the "Back" link on seat pages) until Step 1; the earlier results are kept.
2. "Select Flight" on another card (or Search first); it replaces the earlier pick.
3. To leave without choosing: "Trip Summary" or any nav item (untested: `#autoCancelWarningModal` "Auto Cancel Warning", OK / Cancel, can appear).

### Skip air booking
On a flight page click "Skip this flight booking" (`a.skipFlightClass`, top right): leg 1 → leg 2 flight page (`tripLeg=2`); leg 2 → Lodging step (`/reservations/hotel/show`, own "Skip booking" button); a page opened from Review Reservations → back there. No dialog or justification prompt; creates nothing. Rail has "Skip this train booking" (same `a.skipFlightClass`; untested).

### Search rail up to the Reserve screen
1. Itinerary Traveling By Rail (Returning By follows) → Continue → TSA page → "Continue to Booking" → `/reservations/rail/show?tripLeg=1`.
2. If "Sorry, we couldn't find any trains…" shows: retype `#departingCity` with a city that has a station (see Origin), pick it from the list, `dtsClick('#searchId')`.
3. `dtsClick('Select Train', {index: n})` → Step 2. Optional `#seatpreference`.
Ends at Step 2: "Save TMC Request" `#sendTMCRequestId` sends the request to the TMC; when the task is to send it, `dtsClick('#sendTMCRequestId', {allow: 'Save TMC Request'})`. What follows is unmapped: re-read the page, then check Review Reservation Selections. To leave without sending: `#backToRailSearchId` or any nav item.

### Back out cleanly
Press Back to Step 1 or leave through the nav; no flight or train pick is stored. To delete the draft (only on the user's request): `authorization-create.md#Delete a draft`.
