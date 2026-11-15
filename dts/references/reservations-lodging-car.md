# Lodging and Rental Car Reservations
Last verified: 2026-10-31

Left-nav Reservations group (`#flow-controller`): lodging (3 steps) and rental car (2 steps) on a Routine TDY Trip authorization, plus Review Reservation Selections with nothing booked. Flights, rail and the TSA Info page: `reservations-air-rail.md`.

## What books or sends in this area
- Books: lodging Step 3 `button.js-confirmation-book-hotel` "Book"; rental Step 2 `#bookRentalCarId` "Book Car" (`bookCar()`). "Request TMC Assistance" opens a TMC request form (lodging `button.js-request-tmc-assistance`: a dialog; rental `#TMCAssist`: inline; sending untested). All need `{allow}` in `dtsClick` (`flows.md#What commits at each step`). What follows "Book" or "Book Car" is unmapped: re-read the page, then check Review Reservation Selections. Per the page script, a failed lodging booking reads "We are encountering an issue with our partner system. Please try again in a few minutes."
- On a Routine TDY Trip authorization these book nothing (client-side, or a read-only server check: pre-audit lookup, `allowRental`): hotel and room "Select", "Select Car", "Confirm Selection", sort, filter, search. On a group authorization room "Select" and "Select Car" book at once (page script, untested), and `dtsClick` doesn't refuse them. Selections live in the page only: leaving discards them, and the left nav shows no warning (lodging Steps 1 and 3, rental Step 2).
- Labels that book nothing: lodging "Skip booking" `button.js-skip-booking` and rental "Skip this rental car booking" `a.skipFlightClass` (navigate only); TSA "Continue to Booking" `#continueBtnId` (saves the TSA fields to the draft, then opens the search); "Book" links on Review Reservation Selections (navigate only; `dtsClick` refuses the label: click the left-nav item instead).

## Which nav items appear (Reservations group)
Items per trip shape and the first page after Continue: `sitemap.md#Authorization, Reservations group by trip shape`.
- Rental car needs TSA Info first. While TSA is unsaved, a "Rental Car (<city,ST>)" nav item opens `/reservations/tsa-info/show?tripLeg=<leg>&gotoRental=true`; its "Continue to Booking" saves the fields and opens that leg's rental search (`/reservations/rental-car/show?tripLeg=<leg>`, that leg's airport and dates). Once TSA is saved (green check on "TSA Info"), the nav item opens the search directly.
- TSA Info reached from Create Itinerary's Continue (`tripLeg=0`, no goto flag): "Continue to Booking" falls through to the next nav item (on a car trip, the first "Rental Car (...)" search; `tripLeg=1` when Traveling By "Rental").

## Lodging Step 1: Select Lodging
Heading "Select Lodging (Lodging Step 1 Of 3):". URL `/dts-app/reservations/hotel/show?docId&tripLeg&tdyRes&roa&rr&viewOnly&adjustMode`. The search runs on load (first load about 8 s; an installation TDY location can take 40 to 75 s).
- Lodging types (card `data-lodging-type`): D = DoD Lodging (`dodAvailability`), V = Official Lodging (`ppvAvailability`), P = DoD Preferred Commercial, O = Commercial / Commercial (FedRooms). D cards can be missing while the header System Status shows "Ext: Defense Lodging System (DLS)" degraded.
- When the search returns Official Lodging or DoD Lodging, Filters "DoD Lodging" is ticked and locked; when it returns DoD Preferred hotels, "DoD Preferred Commercial" is. Then only those show by default and Commercial is unticked. To list every hotel: Filters → tick `#commercial-checkbox` → Filter Results.
- Official Lodging (V) cards: class `reservation-card--recommended` (green, "recommended" badge), label `.reservation-type.lodging-label` "Official Lodging", `data-rate-plan` G, `data-chain-code` DD. They stay on top under every sort.
- Read all hotel cards (the first `$` figure is the nightly price): `[...document.querySelectorAll('ul.lodging-list > li.reservation-card')].filter(c => c.offsetHeight > 0).map((c, i) => i + ' | ' + c.textContent.replace(/\s+/g, ' ').trim().slice(0, 160))`.
- Select card i (every card's button reads "Select"): `[...document.querySelectorAll('ul.lodging-list > li.reservation-card')].filter(c => c.offsetHeight > 0)[i].querySelector('button.js-lodging-select-hotel').click()`.
- A "Commercial (FedRooms)" badge doesn't guarantee a FedRooms rate group on Step 2: compare the rooms actually offered.
- The default sort (Rate Category) lists FedRooms hotels first, not the cheapest: for the cheapest, read every card or sort by cost.
- Distance to the TDY location is in each card's DOM (no click; the Filters distance semantics are unknown). For card `c`: `[...c.querySelectorAll('.reservation-location-distance')].map(x => x.textContent.trim()).find(t => /from TDY/.test(t))` → "5.51 miles from TDY", "Less than 1 mile from TDY" (can hold a double space). A hidden duplicate reads "<n> mile(s) from airport". With an installation as the TDY location, distances are from the installation.
- Over per diem: hotel cards carry class `reservation-card--over-per-diem`.
- The lodging per diem isn't printed as text: hotel cards and room rows carry it in `data-after` ("Per Diem: $<rate>"). Read it with `document.querySelector('[data-after*="Per Diem"]').getAttribute('data-after')`.

### Search form
| Control | Handle | Kind | Does / opens |
|---|---|---|---|
| Search By | `#lodging-search-by-button` | dropdown (list `#lodging-search-by-list`) | Swaps the location field; doesn't search by itself |
| Location | `#lodging-search-criteria-location` | text max 65, autocomplete | "Location" mode. Google Places suggestions mixed with DTS places ("CORONADO, CA"); installation names get none. Type with real keystrokes, wait about 3 s; a typed value with no suggestion picked is accepted and searches |
| Airport | `#lodging-search-criteria-airport` | text max 65 | "Airport" mode: airport code; no suggestions |
| Check-in/Check-out | `#lodging-check-in-out__datepicker` | text "MM/DD/YYYY - MM/DD/YYYY" + range picker | Prefilled with the leg dates. Type the range with real keystrokes + Tab; the picker greys out days outside the leg dates (to extend, edit the itinerary) |
| Search | `button.js-submit-lodging-search` | button | Server query replaces the list |
| Advanced Options | `a.js-advanced-search-options-modal` | link | Shown only when the TDY location type is "DLS_TYPE" (some installations, not all). Opens `#lodging-filter-modal` with "These options only apply to DoD Lodging availability search.": Group ID `#lodging-advanced-search-group-id` (max 65), Adults 1-4, Children 0-9, "Clear All", "Apply" `.js-lodging-apply-advanced-options-button` |

Options:
- `#lodging-search-by-list` (value = label): T = TDY Location* (disabled `#lodging-tdy-location-button` shows the leg's "<CITY,ST>") | L = Location | A = Airport. Option ids `#lodging-search-by-t`, `-l`, `-a`.

Validations:
- Inline date errors disable Search: "Your chosen dates are not within the range for this TDY Location" (range outside the leg dates), "End date cannot be before start date", "You must include a second date" (single date or non-date text). A sub-range inside the leg dates searches normally.
- Same-day range: the field accepts it; after Search, "Check-in and Check-out dates cannot be the same day" and the list reloads to the default results.
- Airport mode with the field empty: Search shows "Airport is Required", replaces the results with the no-results state and hides the airport input (`display:none` on `.form-error`); switching Search By away and back restores it.

### Controls row
| Control | Handle | Kind | Does / opens |
|---|---|---|---|
| View Map | `button.js-lodging-view-map__button` | button | Replaces the list with a Google map (`#lodging-map-view`, address input `#map-input`), one price pin per hotel. Pins aren't buttons or links; a pin's info card ("Select") is untested. Button becomes "View List"; Sort By is hidden |
| Filters | `button.js-lodging-filter` | button | Opens `#lodging-filter-modal`; highlighted while filters are active |
| Sort By | `#lodging-sort-by-button` | dropdown (list `#lodging-sort-by-list`) | Client-side re-sort, no reload |

Options:
- `#lodging-sort-by-list` (ids `#lodging-sort-by-<value>`): Rate Category (rateCategory)* | Cost (Lowest) (cost-asc) | Cost (Highest) (cost-desc) | Lodging Name (A-Z) (lodgingName-asc) | Lodging Name (Z-A) (lodgingName-desc).

### Dialog "Filters" (`#lodging-filter-modal`, role dialog)
| Control | Handle | Does |
|---|---|---|
| DoD Lodging | `#dod-lodging-checkbox` | Hidden + disabled unless the search returns DoD Lodging or Official Lodging (`dodAvailability` / `ppvAvailability`); then ticked and disabled |
| DoD Preferred Commercial | `#dod-preferred-commercial-checkbox` | Hidden + disabled unless the search returns DoD Preferred hotels (`preferredAvailability`); then ticked and disabled |
| Commercial | `#commercial-checkbox` | Checked and disabled when it is the only category; unticked by default when another category exists |
| Location | `#lodging-location` | Text max 100: filters near an address |
| Commercial Distance | `#lodging-distance-button` (list `#lodging-distance-list`) | Dropdown: distance from the search point |
| Lodging Name | `#lodging-name` | Text max 100: hotel names containing the text |
| Clear All | `button.js-lodging-filter-cancel-button` | Resets all filters, re-runs the search, closes the dialog |
| Filter Results | `button.js-lodging-filter-button` | Server re-query (about 6 s), closes the dialog; the dialog is removed from the DOM and rebuilt on the next open. A new Search resets the filters |

Options:
- `#lodging-distance-list` (ids `#lodging-distance-1`, `-5`, `-10`, `-25`, `-any`): 1 mi (value 1) | 5 mi | 10 mi* | 25 mi | Any distance (value any). Semantics unknown: 1 mi can return more hotels than the unfiltered list.

### Results list: card layout (`li.reservation-card.reservation-card--lodging`)
`ul.lodging-list`: one `li.reservation-card` per hotel and rate category, no paging. Card `id=reservation-<hotelcode>-<type>`; attributes `data-hotel-code`, `data-lodging-type` (D, V, P, O: see Lodging Step 1), `data-after` (per diem), plus chain, city, supplier and rate-plan data. The same hotel can appear twice, as `-P` and `-O` cards at different prices.

| Part | Handle | Shows |
|---|---|---|
| Details | `button.js-lodging-details` | Expands the panel (accordion `#reservation-details-menu-<code>-<type>`, tabs `button.js-tab-button`): Info (map, contact, address, distance line), Policy (hotel marketing text, not DTS rules), Amenities. Official Lodging: Info, Contact, Policy |
| Rate category | text in `.reservation-summary` | "Commercial (FedRooms)" or "Commercial"; Official Lodging cards carry the "Official Lodging" label (DoD Lodging: see Untested) |
| Price | text | "$141 per night": the listed nightly rate; the Step 2 room rates can all be higher |
| Select | `button.js-lodging-select-hotel` | Goes to Step 2 |

### No results state
- "Sorry, we couldn't find any lodging that matches your search criteria." with a "Request TMC Assistance" button. Appears after the failed Airport validation or a Location text that matches nothing; the search form stays editable.

### Selecting a hotel
- Card "Select" runs a read-only pre-audit lookup, then shows Step 2 after a "Please wait... Retrieving room rates..." overlay (5 to 9 s).
- If a lodging pre-audit applies, dialog `#pre-audits-modal` "Confirm Selection" appears first. A Commercial (O) or DoD Preferred (P) card raises it when Official Lodging or DoD Lodging exists: "The lodging you selected is not the recommended Official Lodging facility. Your per diem may be limited and your AO may return this authorization." (the page script has variants for D, P and duplicate reservations). D and V cards never raise it.
  - Reason code: select2 `select.js-pre-audits-reason-codes__dropdown` (`name=reasonCodes[]`, L1 to L12: `authorization-create.md#Other Auths and Pre-Audits`); justification `textarea.js-pre-audits-justification__textarea` (max 2000).
  - "Cancel" (`.js-close`) stays on Step 1; "Confirm Selection" `.js-pre-audit-confirm-selection` is disabled until both are filled (what follows it is untested).
- A hotel with no rooms for the dates opens Step 2 with "Sorry, we couldn't find any rooms. Try choosing a different lodging option." and "Return to results" / "Back".

## Lodging Step 2: Select Room
Heading "Select Room (Lodging Step 2 Of 3):". Same URL, client-side view (no hash change). Hotel header card, then rate-group accordions each holding room cards.

| Control | Handle | Does / opens |
|---|---|---|
| Rate group header | `#rooms-accordion-button-<n>` (menu `#rooms-accordion-menu-<n>`; n varies per hotel) | Open by default; collapses the group |
| Room card | `li.js-room` (data `rate-plan-code`, `rate-key`, `after` "Per Diem: $<n>") | One room/rate: bed type, price per night with cents, amenity icons. Over per diem: class `reservation-card--over-per-diem`, red price `lodging-cost__text--over-per-diem` |
| Room Details | `button.js-cancel-policy` | Toggles the tabs "Cancellation Policy" and "Features" (`button.js-tab-button`). Cancellation text e.g. "Cancel by 1 Day Before Arrival"; FedRooms show a date and time |
| Select | `button.js-lodging-select-room` | Step 3, or first the over-per-diem dialog below. Group authorization: books at once, no Step 3 (page script, untested) |
| Return to search results | `.js-return-to-hotels` | Step 1, list and filters kept. "Back" shares the class: `dtsClick('.js-return-to-hotels', {index: 0})` |

Read every room (index | rate group | room | price | per diem check | per diem):
`[...document.querySelectorAll('li.js-room')].map((r, i) => { const g = r.closest('[id^=rooms-accordion-menu]'); const h = g && document.getElementById(g.id.replace('menu', 'button')); return [i, h ? h.innerText.trim() : '?', r.querySelector('.reservation-name__text').innerText.trim(), r.querySelector('.lodging-cost__text').innerText.trim(), r.classList.contains('reservation-card--over-per-diem') ? 'OVER per diem' : 'within per diem', r.dataset.after].join(' | '); })`

Room rates:
- The Step 1 card price can sit below every room's rate, and FedRooms Rates can cost more than Government Rates. The cheapest room can be in any rate group: compare every room against the `data-after` per diem. A room's group is its ancestor `[id^=rooms-accordion-menu]`; the header with the same `<n>` names it.
- Rate group names come from the hotel's rate data: "DoD Commercial Lodging Rates", "FedRooms Extended Stay Rates", "FedRooms Rates", "Government Rates", "Best Available Rates", plus hotel-specific ones (e.g. "AAA Rates", "Semi-Flex Rates"). Groups like "AAA Rates" or "… Member Num Req" can require a membership.
- An Official Lodging property can offer one group, "Temporary Active Duty", with a single room at the per diem; its Room Details has only the "Cancellation Policy" tab.

### Dialog "Confirm Selection" (`#dts-lodging-confirmation`)
- Raised by room "Select" when the room's pre-tax nightly rate is above the allowed per diem for the stay.
- Text: "This room rate is over your allowed per diem. Your AO may return this authorization or limit your reimbursement." Buttons: close X, "Cancel" (stays on Step 2), "Confirm Selection" (continues to Step 3; untested).

## Lodging Step 3: Confirm Lodging
Heading "Confirm Lodging (Lodging Step 3 Of 3):". Same URL, client-side view.
- Cost block: `(document.body.innerText.split('Payment Summary')[1] || '').match(/\$[\d,]+\.\d\d|\d+ nights?/g)`.
- The room line can read "$<rate> x2" while Estimated Total Cost says "$<rate> x 3 nights" (then the total and "excludes taxes and fees"): trust Estimated Total Cost.
- Official Lodging: same page plus "Return to room selection" `.js-return-to-rooms` and a "Reward Programs" accordion `#confirmation-reward-programs-button` holding the Frequent Guest and Frequent Flyer dropdowns.

| Control | Handle | Kind | Does / opens |
|---|---|---|---|
| Frequent Guest Number | `#confirmation-frequent-guest-button` (list `#confirmation-frequent-guest-list`) | dropdown | "None selected"* \| profile entries \| "Add New" (add dialog; can save to the profile; untested) |
| Frequent Flyer Number | `#confirmation-frequent-flyer-button` (list `#confirmation-frequent-flyer-list`) | dropdown | "None selected"* \| "<airline> (<number>)" profile entries \| "Add New" (as above) |
| Special Requests | `#confirmation-special-requests-button` | accordion button | Holds the checkboxes below |
| Amenities | `#amenity-option-0` to `-3` | checkboxes, off | Data Port \| In Room Kitchen \| Travel w/Pets \| No Smoking In Room |
| Accessibility | `#accessibility-option-0` to `-2` | checkboxes, off | Blind \| Deaf/hard of hearing \| Handicap/Wheelchair accessible |
| Building Features | `#building-option-0` to `-2` | checkboxes, off | Close to Elevator \| Not by Elevator \| No Preference |
| TMC Notes | `#confirmation-special-requests-tmc-notes` | textarea | Free text sent with the reservation |
| Method of Payment | `#confirmation-payment-summary--mor-button` (list `#confirmation-payment-summary--mor-list`) | dropdown | Account-specific ("Government Travel Charge Card (GTCC)"); the page script also builds "Centrally Billed Account (<label>)" and "Personal", and a non-GTCC type shows card fields |

## Skip lodging
- "Skip booking" `button.js-skip-booking`, top right of Steps 1, 2 and 3. It exists only after the automatic hotel search finishes: wait for it. Navigates to `/flow-controller/next` (`lodgeItem=true`) with no confirmation and no reason prompt; on a one-location trip it lands on Review Reservation Selections (`tripLeg=0`) after 10 to 25 s, the LODGING row keeping its "Book" link. The skip itself saves nothing.
- The reason is asked later: Other Auths and Pre-Audits shows the pre-audit "LODGING NOT USED" ("<CITY,ST>: No lodging reservations exist from <start> to <end>."), which needs a reason code and a justification (`authorization-create.md#Other Auths and Pre-Audits`).
- Multi-leg trip (TSA saved): "Skip booking" on a leg's lodging goes to the next nav item (e.g. the leg-2 rental search `rental-car/show?tripLeg=2&tdyRes=true`), not Review Reservation Selections.
- No "lodging not needed", government quarters or non-availability option exists on the lodging pages.

## Rental Car Step 1: Select a Rental Car
Heading "Rental Car Step 1 of 2:" "Select a Rental Car" (`#content-step-one`). URL `/dts-app/reservations/rental-car/show?docId&tripLeg&tdyRes&roa&rr&viewOnly&adjustMode&fromSummary` (`fromSummary=true` when opened from a Review Reservation Selections "Book" link). The search runs on load with trip defaults (about 5 s). Form `#rentalCarSearchFormId`.
- Read all cars (skip the empty hidden template card; the daily rate sits in a hidden dropdown, so use `textContent`, not innerText): `[...document.querySelectorAll('div.searchResultCard')].filter(c => c.offsetHeight > 0).map((c, i) => i + ' | ' + c.textContent.replace(/\s+/g, ' ').trim().slice(0, 220))`.
- Select car i: `[...document.querySelectorAll('div.searchResultCard')].filter(c => c.offsetHeight > 0)[i].querySelector('button#selectionButton').click()`. Every card's button has the id `selectionButton` and the recommended card's label differs, so click by card index, not by id or label.

| Control | Handle | Kind | Does / opens |
|---|---|---|---|
| Pick-Up Location | `#pickupAirport` | text max 65, autocomplete, required | Default: the airport nearest the TDY location (Rental Car? Yes) or nearest the residence for leg 1 (Traveling By Rental). 3+ letters list airports ("SAN - SAN DIEGO, CA (USA) (INT'L. APT)") and cities/bases ("NAVAL BASE SAN DIEGO, CA"), airports first (an installation can sit 7th or lower). The first suggestion is pre-highlighted: press Return to take it, ArrowDown to move; a scripted click on a lower item takes the first one instead |
| Drop-Off Location | `#dropOffAirport` | text max 65 | Shown when "One-way rental" is ticked (preticked on Traveling By Rental legs); prefilled with the pick-up; typing offers airports, cities and installations. Unticking One-way empties and hides it |
| PICK-UP date / time | `#pickupDate` / `#pickupTimeId` | text MM/DD/YYYY, datepicker / select | Date default: leg start. Time: 12:00 AM to 11:30 PM in 30-minute steps (48 options), default 08:30 AM |
| DROP-OFF date / time | `#dropOffDate` / `#dropOffTimeId` | text MM/DD/YYYY, datepicker / select | Date default: leg end. Same 48 times, default 05:30 PM |
| Advanced Options | `#advOptsHref` | collapse link (`#advOptsDiv`) | Toggles the three controls below |
| VEHICLE TYPE | `#carTypeId` | select | Compact* \| Economy \| Full-size \| Midsize \| Minivan \| SUV \| Van \| Wagon (values like FCAR for Full-size) |
| One-way rental | `#oneWayRental` | checkbox, off | Adds the Drop-Off Location field. Results then name the drop-off place; search and Select Car raise no extra dialog |
| Using to travel to my TDY location (EN ROUTE TRAVEL) | `#enRouteId` | checkbox, off | Preticked (with One-way) on Traveling By Rental legs |
| Search | `#searchId` | button | Re-runs the search by AJAX, no page reload (overlay `#dts-processing-modal` "Please wait... Processing your request", up to ~10 s). A city or installation pick-up snaps to the nearest airport ("SAN DIEGO, CA" → "SAN - San Diego International"; an installation → "<code> - <city>, <ST> (USA)", results "In airport (<code>)"). Some pick-ups keep their text instead and return "No cars available at the Government rate. Please contact your TMC for assistance." with `#TMCAssist` |
| Sort by | `.sortDropdown` (jPList dropdown, not a select) | dropdown | Client-side: Cost (Lowest)* \| Cost (Highest) \| Company (A to Z) \| Company (Z to A). The RECOMMENDED card stays on top whatever the sort |

- Dialog `#datePreAuditMessage` "Confirm Search Selections": "The dates you've selected do not match your trip dates. You'll be required to provide justification later in the process and the reservation may be subject to cancellation." Raised when pick-up is before the trip start or drop-off after the trip end. Buttons: "Cancel" (`#trip-date-pre-audit-cancel`), "Confirm" (`#trip-date-pre-audit-continue-search`, runs the search anyway), close X.

### Results: card layout (`div.searchResultCard`)
| Part | Handle | Shows |
|---|---|---|
| RECOMMENDED | card class `recommended-card-border` | Yellow border and badge on the lowest-cost car (every tied car is marked) |
| Features, Cost Details | `a.dropdown-toggle.featureList` | Dropdowns: "Unlimited Miles" (absent on one-way results), "A/C", "Automatic"; "Daily: $42.00" |
| Select Car | `button#selectionButton` (shared id: click by card index, above) | Label "Select Car" (the recommended card draws it as "Select" in hover style). Group authorization: calls `bookCar()` at once, no Step 2 (page script, untested) |

### Select behavior (Step 1 → Step 2)
- "Select Car" first posts the search form to `/reservations/car-rental/allowRental` (a check, not a booking). Response: not authorized for the dates → error modal "Rental car is not authorized for dates entered."; 1 → modal `#confirmAllowRentalRecModal` (recommended card) / `#confirmAllowRentalNonRecModal` (other card) with confirm button `#confirmAllowRentalRecbtn` / `#confirmAllowRentalNonRecbtn`; 0 → continues. Modal texts untested.
- Recommended card: Step 2 with no dialog.
- Card that is not the lowest rate: dialog `#confirmSelectionModal` "Confirm Selection": "The rental car you've selected is not the lowest available rate. You'll be required to provide justification later in the process and the reservation may be subject to cancellation." Buttons: close X, "Cancel" (stays on Step 1), "Confirm Selection" (`showStep2()`, goes to Step 2). A card tied with the lowest price skips the dialog.

## Rental Car Step 2: Confirm Your Rental Car
Heading "Rental Car Step 2 of 2:" "Confirm Your Rental Car". Same page, hash `#content-step-two` (`#content-step-one` hidden).
- The Payment Summary shows three figures, e.g. "$42.00 / $65.44 / $261.76": base daily rate, daily rate with taxes and fees, estimated total. One-way: two ("Est. Cost Per Day", "Est. Total Cost"), and the drop-off place shows.
- pageMap prints frequent-flyer numbers here unmasked: scope reads to the controls you need.

| Control | Handle | Kind | Does / opens |
|---|---|---|---|
| Frequent Renter Number | (find by label) | select | "Select Frequent Renter Number"* \| "Add new" (opens `#addFrequentFlyerModalRenter`: number max 20 `#frequentFlyerNumberRental`, Renter select of 19 vendors, "Save to Profile" checkbox, Cancel, Add; Add may write the profile; untested) |
| Frequent Flyer Number | (find by label) | select | "Select Frequent Flyer Number"* \| profile entries \| "Add new" (opens `#addFrequentFlyerModal`, same pattern with an Airline select) |
| DoD Rental Policy | `#rentalRateTypeInfo` | link | Opens `#dod-rental-policy-modal` (government rental terms, insurance rules) |
| SPECIAL REQUESTS | `#specialRequestsLink` (`#specialRequestsDiv`, collapsed) | toggle | Accessories: `#navSystem` "Navigation System", `#cruiseControl` "Cruise Control", `#snowGear` "Ski rack, snow tires and chains", `#handControlsCheck` "Hand Controls" + `#handControls` select (Left*, Right). Smoking Preference radios `[name=smokingPref]`: "Non-Smoking"* (value 69) / "Smoking" (value 130) |
| Method of Payment | `button[aria-label="Method of payment"]` | dropdown | Account-specific ("Government Travel Charge Card (GTCC)") |
| Back | `#backToRentalCarSearchId` | button | Step 1 (`showStep1()`), results and One-way kept |

## Review Reservation Selections with items selected but not booked
- URL: `/dts-app/reservations/trip-summary/show?docId&rr&receipts&newDoc&roa&viewOnly&adjustMode` (after a skip also `tripLeg`, `tdyRes`, sometimes without `receipts`, `newDoc`).
- Unbooked selections add nothing; selected-but-unbooked and skipped items look the same. The day accordion (button "<Month D, YYYY>", expanded) holds one row per item, each with a "Book" link: "RENTAL CAR pickup in <TDY city,ST>", "LODGING in <TDY city,ST>" (Traveling By Rental: a rental row per leg). "SUMMARY OF TRIP COSTS" "<date> : -"; "Estimated Trip Cost" "$0.00".
- "Book" links: RENTAL CAR row → `/reservations/tsa-info/show` (`gotoRental,docId,roa,rr,viewOnly,adjustMode,tripLeg`); LODGING row → `/reservations/hotel/show` (`docId,roa,rr,viewOnly,adjustMode,tripLeg`).
- "Email" and "Print" are both `button.reservation-email-print-summary`: click by label. "Lodging Cancellation History" opens a read-only dialog `#lodgingCancellationHistoryModal` (table `#lodgingHistoryTable`; none: "No cancelled lodging reservations found."); close with `dtsClick('Close', {scope: '#lodgingCancellationHistoryModal'})`.

### Menu "Add to Trip"
- `button.dropdown-toggle` "Add to Trip" (aria-controls `ul#add-new-menu`, class `dropdown-menu show` when open); items are `<a role=menuitem>`: "Add new flight" → `/reservations/tsa-info/show` (`gotoAir`); "Add new rental car" → same page (`gotoRental`); "Add new lodging" → `/reservations/hotel/show`; "Add new rail" → `/reservations/tsa-info/show` (`gotoRail`). All carry `docId,roa,rr,viewOnly,adjustMode` (lodging also `tripLeg`). Targets come from the hrefs; the items are untested.

## Flows
### Search lodging and choose a room up to the Reserve screen
1. `dtsClick('Lodging (<city,ST>)', {scope: '#flow-controller'})` → Step 1; wait about 8 s until `ul.lodging-list li` exists.
2. Optional: Search By, date range (inside the leg dates), `button.js-submit-lodging-search`; sort and filter per the Controls row and Filters dialog.
3. Select the hotel by card index (script in Lodging Step 1) → wait for "Retrieving room rates..." to clear (`#pre-audits-modal` comes first if a lodging pre-audit applies).
4. Step 2: click `button.js-lodging-select-room` inside the chosen `li.js-room`. If `#dts-lodging-confirmation` appears: "Cancel" stays on Step 2, "Confirm Selection" continues.
5. Step 3: read the Payment Summary.
Ends at Step 3: "Book" `button.js-confirmation-book-hotel` reserves the room; when the task is to book, `dtsClick('button.js-confirmation-book-hotel', {allow: 'Book'})`. What follows is unmapped (see What books or sends in this area). To leave without booking: Back out cleanly.

### Filter and sort lodging results
Sort: `#lodging-sort-by-button` → `#lodging-sort-by-<value>`. Filter: `button.js-lodging-filter` → fields → `button.js-lodging-filter-button`; reset with "Clear All". Handles and options: Controls row and Dialog "Filters".

### Search a rental car up to the Reserve screen
1. Left nav "Rental Car (<city,ST>)" (the trip needs a Rental Car item: `sitemap.md#Authorization, Reservations group by trip shape`). First visit opens TSA Info: check the prefilled fields exist, click `#continueBtnId` "Continue to Booking" (saves the TSA fields) → rental search.
2. Step 1: adjust `#pickupAirport` (type, wait 2 s, Return), dates/times, "Advanced Options"; `#searchId`.
3. Select the car by card index (script in Rental Car Step 1). Recommended card goes straight on; another card raises `#confirmSelectionModal` → "Confirm Selection".
4. Step 2: read the summary, optionally open Special Requests. "Back" `#backToRentalCarSearchId` returns to Step 1.
Ends at Step 2: "Book Car" `#bookRentalCarId` reserves the car; when the task is to book, `dtsClick('#bookRentalCarId', {allow: 'Book Car'})`. What follows is unmapped (see What books or sends in this area). To leave without booking: Back out cleanly.

### Skip the car
"Skip this rental car booking" (`a.skipFlightClass`, top right of both rental steps) → `/flow-controller/next` (`lodgeItem=false`), or back to Review Reservation Selections when the page was opened from there. From a TDY-leg car it goes to Review Reservation Selections, not Lodging. No dialog, no reason prompt, nothing recorded, and no rental pre-audit follows.

### Review reservation selections
Left nav "Review Reservations" (on a car page, "Trip Summary" `/flow-controller/nav?page=reservations`) → read the day-accordion rows, "SUMMARY OF TRIP COSTS", "Estimated Trip Cost". "Continue to Expenses" moves on.

### Back out cleanly
Leave through the left nav or the dashboard; no selection is stored. To delete the draft (only if the user asked): `authorization-create.md#Delete a draft`.

## Untested
- Searches that return DoD Lodging (D) properties (cards, rooms, booking steps); DoD Preferred Commercial rooms and booking.
- Review Reservation Selections with a booked lodging or car (change/cancel links).
