# Shell and Tools: header, nav, footer, dashboard, lookups, public pages
Last verified: 2026-10-31

"Mouse events" = dispatch bubbling `mousedown`, `mouseup`, `click` on the element: `['mousedown', 'mouseup', 'click'].forEach(t => el.dispatchEvent(new MouseEvent(t, {bubbles: true})))`. Dashboard tab buttons and card Options buttons: click them with `dtsClick`; if one doesn't respond (tab not `selected`, Options wrapper not `is-expanded`), use mouse events, which they respond to reliably.

## 0. Three page shells (read this first)
Same labels in every shell, different handles. `pageMap` skips header, nav and footer unless `{chrome: true}`.

| Shell | Pages | Recognize it by |
|---|---|---|
| Modern header | Dashboard, `/dts-app/pubsite/all/view` (Home, same page as the dashboard), `/all/about`, `/all/accessibility`, `/all/privacy`, both Message Centers, Routing Chain Lookup | `#user-profile-accordion-button`, `#dts-status-accordion-button`. JS builds the header 2-5 s after load: a `pageMap({chrome: true})` before then shows no header |
| Legacy Bootstrap header | `/all/dtsSystemStatus`, Traveler Lookup (also served with the modern header), Cross-Org Document Lookup, Distance Calculator, Trips Awaiting Action, every document page | `.dts-header-status-dropdown`, `#MyProfile[data-bs-toggle=modal]`, `nav#dtsMainNavId` with plain `<a>` dropdowns (no `#trips-navigation-button`) |
| Public/minimal header | `/all/first` (only Home + "News & Notices"), `/SelfRegistration/Welcome` error page | No user menu, no Trips/Travel Tools |

## Global header, modern shell
Accordions (status, bell, user, Trips, Travel Tools, Create New Document, card Options): clicking the button adds class `is-expanded` to the wrapper; a second click collapses it. `aria-expanded` is not maintained. The status and user panels carry `aria-hidden="true"` until open, so `dtsClick` finds their items only after the button is clicked.

| Control | Handle | Does / opens |
|---|---|---|
| "System Status: DTS status is currently <state> DTS" | `#dts-status-accordion-button` (`dtsClick('#dts-status-accordion-button')`) | Toggles `.dts-status-accordion`; panel `#dts-status-accordion-panel`: overall item `#dtsSystemStatus` ("DTS is <state> Updated: <date>") and 12 service items `li.dts-status-entry__item[role=menuitem]` (`aria-label` "<name> is currently <state>"; clicking one only collapses the menu). Ids are the service name without spaces and keep slashes, colons and parentheses (`Import/ExportServices`, `Ext:AirAvailability(GoogleITA)`): select with `[id="…"]` or `getElementById`, not `#…` |
| "More Details link" | `div#systemMoreItems[role=menuitem]` (inner same-tab `<a>`): `dtsClick('More Details link', {scope: '#dts-status-accordion-panel'})` | `/dts-app/pubsite/all/dtsSystemStatus` |
| "Notification Counter Total Items <N>" | `#dts-message-center-button` | Toggles `.dts-message-center`; panel `#mc-bell-panel`, list `.js-mc-bell-dropdown-messages` |
| "View all messages" | `#viewAllMessages` (click inner `<a>`) | `/dts-app/messagecenter/show` |
| `<traveler name>` | `#user-profile-accordion-button` (name in `span.user-name-dropdown__text`) | Panel `#user-profile-accordion-panel`; text `#org`, `#orgAccess`, `#groupAccess`, `#permissionNums` |
| "My Profile" | `li#MyProfile` > `button`: `dtsClick('My Profile', {scope: '#user-profile-accordion-panel'})` with the panel open | No navigation; opens dialog `#profile-modal` in about 2.5 s (profile.md) |
| "Log Out" | `li#LogOut` > `button` | Logs out |

Service states: Operational, Partially Impacted, Degraded, Unavailable.

## Main navigation, modern shell

| Control | Handle | Opens |
|---|---|---|
| "Home" | link | `/dts-app/pubsite/all/view` (the dashboard) |
| "Trips" | `#trips-navigation-button` | Menu: "Traveler Lookup" → `/dts-app/ManageTrips/showManageTripsForTraveler`; "Cross-Org Document Lookup" → `/dts-app/CrossOrgLookup/show` |
| "Travel Tools" | `#travel-tools-navigation-button` | Menu: "Distance Calculator" → `/dts-app/Distance/view`; "Routing Chain Lookup" → `/dts-app/RoutingChainLookup/lookup`; four external travel.dod.mil rate pages (not DTS): "Government Meal Rate Table", "Mileage Rate Table", "Per Diem Rate Lookup", "Per Diem Rate Notes" |
| "Message Center" | link | `/dts-app/messagecenter/show` |

Menu item ids are the destination URL itself. Open the menu with `dtsClick` on its button, then click the item by id, e.g. `dtsClick('#/dts-app/Distance/view')`: `dtsClick('<label>')` can return AMBIGUOUS where the page repeats the label (dashboard quick links, Travel Tools sidebar).

## Global header and nav, legacy shell (differences)
Header: a plain `<header>` on document pages (no `.dts-header` class):

| Control | Handle | Does / opens |
|---|---|---|
| "System Status: DTS" | `a.dropdown-toggle` → dropdown `.dts-header-status-dropdown` | Overall row, 12 service rows, "More details" → `/dts-app/pubsite/all/dtsSystemStatus` |
| bell | `a.dts-header-message-center-bell` → dropdown `.mc-bell-dropdown` | "View all messages" |
| `<traveler name>` | `.header-user-name` (a `div.dropdown.dts-header-status-dropdown`, the status dropdown's class too); name in `span.dts-header-login-text`; click its child `a.dropdown-toggle` with a real click: `find` → `computer left_click` its ref | Panel `.dts-header-profile-dropdown-menu`: sign-on, organization, access and permission lines, then the three items below |
| "My Profile" | `#MyProfile` (`data-bs-toggle=modal`, target `#myProfileModal`) | Profile editor (profile.md) |
| "Reset Profile" | `#ResetProfile` (class `hidden`; target `#dts-reset-profile-modal`, confirm `#resetProfile`) | Unlinks the login certificate from the profile. Never click |
| "Log Out" | `#LogOut` (target `#dts-logout-modal`, confirm `#logout`) | Logs out |

- Nav `nav#dtsMainNavId`: same items as the modern nav. "Trips" and "Travel Tools" are `a.dropdown-toggle` with plain `<a href>` items: open the dropdown, then `dtsClick('<label>')`, or navigate by URL. The four rate links have `target=_blank`.
- Document pages add the left nav `#flow-controller` (sitemap.md).

## Dashboard
- URL: `/dts-app/pubsite/dashboard` (post-login may carry `?li`). `/dts-app/pubsite/all/view` renders the identical page.

### Quick links (`section.dashboard-quicklinks`)
Visible group `.dashboard-quicklinks--civilian`: "Per Diem Rate Lookup" (new tab), "Distance Calculator", "Routing Chain Lookup" (new tab), "Cross-Org Document Lookup", "Message Center". Hidden (`display:none`) for a traveler-level account: `.dashboard-quicklinks--selfregistration` ("Self Registration"); `.dashboard-quicklinks--ao` ("Trips Awaiting Action", "Traveler Lookup", "Cross-Org Document Lookup", "Per Diem Rate Lookup", "Message Center"); `a.js-quicklink___DTA-maintenance` ("DTA Maintenance Tool"). Self Registration is under Public pages; Trips Awaiting Action and DTA Maintenance Tool under Hidden-link pages.

### Create New Document menu

| Control | Handle | Opens |
|---|---|---|
| "Create New Document" | `#create-new-button` | Menu `.create-document-dropdown__menu` |
| "Routine TDY Trip" | `#create-routine-TDY-trip` | `/dts-app/document/createAuth?progRecId&legacy` (itinerary page; authorization-create.md) |
| "Voucher" | `#create-vchDoc` (`a.create-voucher-link`) | Dialog to create a voucher from an authorization (`local-voucher-and-group.md#PART 3: CREATE VOUCHER FROM AUTHORIZATION`) |
| "Local Voucher" | `#create-lvchDoc` | `/dts-app/LocalVoucher/create?progRecId` |
| "Group Authorization" | `#create-gauthDoc` | `/dts-app/document/createGroupAuth?progRecId` |

### My Travel Documents
- Tab buttons: `button.doctype-button` plus a variant class (`authorizations`, `vouchers`, `local-vouchers`, `group-authorizations`; the active one also has `selected`); no ids. Labels "N Authorizations", "N Vouchers", "N Local Vouchers", "N Group Authorizations": N counts only active documents until "Show inactive documents" is ticked. Select with `dtsClick('<N> Vouchers')` (N is the count in the label) or mouse events on `button.doctype-button.vouchers`.
- Each tab is `section.doclist.<variant>` (the open one also has `selected`; every tab's cards stay in the DOM, so scope reads to `section.doclist.selected`): `h2.doc-total`, `.no-docs`, `.loading-docs` ("Please wait..." / "Loading documents"), `.has-docs` (controls + `ul.document-list` + pagination). Empty tab: `.no-docs-message` ("You have no trip authorizations." etc.).
- Loading: lists load asynchronously (5-15 s) after page load, every sort, inactive toggle and first open of a tab; until then tab buttons can read "0 ..." even with documents. Wait until `section.doclist.selected .loading-docs` has `display:none` and `section.doclist.selected li.document-card` exists (empty tab: `.no-docs` shows). Trust a count only for a tab you have opened whose `.loading-docs` is hidden. After ticking or unticking "Show inactive documents", headings and button counts update at once but the cards in tabs you are not viewing stay stale: re-open each tab and wait before reading its cards.

| Control | Handle | Does |
|---|---|---|
| "Sort by" (per tab) | `#authorizations-sort`, `#vouchers-sort`, `#local-vouchers-sort`, `#group-authorizations-sort` (hidden native select wrapped by select2) | Re-sorts server-side and reloads the list. Set `.value` to an option value and dispatch a bubbling `change` on the native select. Change once and wait for the load: rapid changes leave stale order |
| "Show inactive documents" (per tab) | `#authorizations-show-inactive-docs`, `#vouchers-show-inactive-docs`, `#local-vouchers-show-inactive-docs`, `#group-authorizations-show-inactive-docs` (checkbox) | The four are linked: ticking one ticks all, reloads all lists and adds archived documents. Untick the same way; resets on reload |
| Page size | `select.dts-pagination-dropdown` (select2, label "Show N entries") | 10* \| 50 \| 100 |
| Pagination | `nav.dts-pagination-navigation` in `div.pagination.dts-pagination` | `li.page-link` items "Go to Page N", "Go to Previous Page", "Go to Next Page". Untested |

Sort values (same on all four tabs; `*` default): `documentName-asc` Document Name (A to Z); `documentName-desc` Document Name (Z to A); `departureDate-asc` Departure Date (Soonest); `departureDate-desc` Departure Date (Latest)*; `documentStatus-asc` Status (A to Z); `documentStatus-desc` Status (Z to A); `taNum-asc` TA Number (A to Z); `taNum-desc` TA Number (Z to A).

### Document card (`li.document-card`)
Read every card of the open tab in one call (name | status classes | departing / TA); map the classes to labels with "Status values" below:
`[...document.querySelectorAll('section.doclist.selected li.document-card')].map(c => [c.querySelector('h3').innerText.replace(/\s+/g, ' ').replace(/^Document Name: ?/, ''), c.querySelector('.doc-status').className.replace('doc-status', '').trim(), (c.querySelector('.doc-info') || {}).innerText?.replace(/\s+/g, ' ')].join(' | '))`
Fields in order: `h3` "Document Name: <doc name>" (the prefix is visually hidden and innerText has a newline after the colon: match on `h3.innerText.replace(/\s+/g, " ")` or on the doc name alone); status badge `span.doc-status.<classes>`; Options button; `.doc-info` "Departing on MM/DD/YYYY" and "TA Number: <TA>" (a draft with no TA yet shows no TA line); `.doc-actions` primary button.
- Document Name is generated: routine authorization `<initials><CITY><ST><MMDDYY>_A01` (`_A02` for a second trip with the same city and start date), group `<initials><CITY><ST><MMDDYY>_G01`, local voucher `<initials><MMDDYY of voucher date>_L<nn>`; an amended authorization adds a suffix (e.g. `_A01-07`); a TDY voucher keeps its authorization's name with its `_A<nn>` and any amendment suffix replaced by `_V<nn>` (e.g. `_V01`). Users name trips loosely: match the city in the name and the card's "Departing on" date, or the TA number; ask the user when two cards fit.
- Buttons in `.doc-actions`: a draft (`created`) has "Edit", which opens the Review page editable (`/dts-app/reviewsign/show?docId&page&rr&roa&viewOnly`; check `viewOnly=false`). Submitted and archived documents have "View" (`a.button.view` on authorizations; `a.button.button--primary.view-adjusted` on an authorized voucher), which opens the same URL with `viewOnly=true`. A submitted document can also have a secondary "Edit" `a.adjustment-message-modal` (`data-url` `/dts-app/Adjustment/adjust?docId&rr&adjustMode`): it STARTS AN ADJUSTMENT (unmapped; `dtsClick` refuses it without `{allow}`). Read with "View". Card-scoped click: `flows.md#Open an existing document`.
- Options: `button.options-menu` (text "Options", aria-label "Option menu for <doc name>") in `div.document-card--options-menu`; open it with `dtsClick('Option menu for <doc name>')` (fallback: mouse events on that card's `button.options-menu`). Click toggles `is-expanded` on the wrapper; items: `.options-menu-panel` > `ul.options-menu-list[role=menu]` > `li.options-menu-item` > `a`. Every card's menu items are in the DOM, some twice. A closed panel (`max-height:0`, `aria-hidden="true"`) still counts as visible to `pageMap`, which lists every card's items with no menu open; `dtsClick` returns NOT FOUND for them until that card's menu is open. Open the menu, then scope item reads and clicks to the card, `dtsClick('<item>', {scope: '[id="<docId>-options-menu"]'})` (the wrapper `div.document-card--options-menu`; read the id inside the card with `[id$="-options-menu"]`; a `#` selector fails because the id starts with a digit).

Options items, examples (the list varies per document, not only per state; menus for other statuses are unmapped):

| State | Items (in order) |
|---|---|
| Active authorization, "Rejected" | Print Authorization; Create Amendment...; Manage Adjustments; separator (`li.separator`); Cancel Trip... |
| Active authorization, "Rejected", voucher already started | Print Authorization; Manage Adjustments |
| Active authorization, "Created" (unsigned draft) | Print Authorization; Remove Authorization... |
| Archived authorization ("Archive Accepted", "Archive Img Acpt") | Print Authorization; Manage Adjustments |
| Active voucher, "Created" (unsigned) | Print Voucher; Remove Voucher... |
| Voucher, "Authorized" | Print Voucher; Manage Adjustments |
| Archived voucher | Print Voucher; Create Amendment...; Manage Adjustments |

Item handles:
- Print ...: link, `target=_blank`; to stay in your tab, set `window.location.href` to its `href` (document-view.md).
- Create Amendment...: `a.amendment-modal-link`. DTS's own warning text: amending cancels the remaining advance payments and requires another digital signature.
- Manage Adjustments: `a.adjustment-modal-link`; starts an adjustment (`dtsClick` refuses it without `{allow}`).
- Cancel Trip...: `a.cancel-modal-link`.
- Remove Authorization... / Remove Voucher...: `a.delete-modal-link`; opens `#dts-confirmation` "Remove Document" (authorization-create.md#Delete a draft).

The amend, adjustment, cancel and remove dialogs are not in the dashboard DOM until their item is clicked; they are injected into the empty containers `section#popup-modal` and `section#dialog` (`div#dialog-content.page-0`). All but the remove dialog are unmapped.

### Status values (badge)
`span.doc-status` has no text: the class list holds the status (`<span class="doc-status reject">`), and a visually-hidden sibling inside the card reads "Document Status: <classes>". The label is CSS-generated: read it with `getComputedStyle(badge, '::after').content` (e.g. `"Rejected"`); this also works for badges in the Create Voucher dialog.
Class list → label, examples on cards: `reject` → Rejected; `created` → Created (both the unsigned authorization draft and the unsigned voucher); `authorized` → Authorized; `archive accepted` → Archive Accepted; `archive image accept` → Archive Img Acpt. About 100 other classes exist: read their labels from CSS as above.

## System Status page
- URL: `/dts-app/pubsite/all/dtsSystemStatus` (legacy shell, no `main`/`#main-content`).

| Control | Handle | Does |
|---|---|---|
| "Expand all" / "Collapse all" | `a[onclick*=expandAll]` / `a[onclick*=collapseAll]` | Expands / collapses every row |
| row toggles (12) | `#ToggleId1` ... `#ToggleId12` | Expands row N; `#ContentIdN` holds "Updated: <date>" and the message or "No message at this time" |

Row text: "<service> is currently: <state>".
Read all rows tied to their names, after "Expand all" (plain pageMap collapses the repeated "Updated"/"No message at this time" lines): `[...Array(12)].map((_, i) => (document.getElementById('ToggleId' + (i + 1))?.closest('.row, li, div')?.innerText || '').replace(/\s+/g, ' ').slice(0, 80) + ' || ' + (document.getElementById('ContentId' + (i + 1))?.innerText || '').replace(/\s+/g, ' '))`
The overall state and its message sit above the rows: `document.body.innerText.match(/DTS is currently:[\s\S]{0,500}/)[0]` ("DTS System Status" occurs several times: don't split on it). Overall line: "DTS is currently: <state>", "Updated: <date>", then free-text message.

## Message Center
- URL: `/dts-app/messagecenter/show` (modern shell). Container `#message-center-placeholder.message-center-page`.

| Control | Handle | Does |
|---|---|---|
| "Search Message Center" | `#message-center-search` (`.mc-search__input`) | Text input; read-only/disabled while the list is empty |
| search icon | `button.mc-icon--search.js-notice-search` | Runs the search (`is-disabled` while empty) |
| "Mark all as read" | `button.button--icon-only` (title "Mark all as read") | Marks messages read (`is-disabled` with no messages) |
| message list | `.js-mc-list` (pinned: `.js-mc-pinned-list`, hidden) | Empty state: "There are no notices." |

Opening a message and the message-row layout are unmapped.
Public variant `/dts-app/messagecenter/public/show` (modern shell, from "News & Notices" on `/all/first`): "DTS Notices" and "DoD Travel News".

## Traveler Lookup
- URL: `/dts-app/ManageTrips/showManageTripsForTraveler` (legacy shell, sometimes modern). Search for a traveler and manage their documents on their behalf.

| Control | Handle | Does |
|---|---|---|
| "SEARCH BY" | `#search-by` (Name* `name` \| TA Number `tanum` \| SSN `ssn`) | Switches the input fields |
| Inputs, shown per SEARCH BY | `#first-name` (max 15), `#last-name` (max 25), `#tanum` (max 6), `#ssn` (max 14) | Text |
| "Search" | `button.search` (type submit; no form wrapper) | Opens dialog `#traveler-lookup-modal` |

Dialog `#traveler-lookup-modal` "Traveler Lookup Results": repeats the form with `-modal` ids (`#search-by-modal`, `#first-name-modal`, `#last-name-modal`, `#tanum-modal`, SSN field, "Search"), table `#traveler-table` (Traveler Name | Organization | SSN masked), per-row "Select" `button.select-traveler`, pagination, "Close" `#close-traveler-lookup`.
- A traveler-level account finds only itself: a Name search returns exactly 1 row, the logged-in traveler, whatever name is typed. To look up the logged-in traveler, type their own name, read from whichever header the page has: modern `#user-profile-accordion-button span.user-name-dropdown__text`; legacy `.header-user-name span.dts-header-login-text`. An empty Name search shows "No travelers were found." and opens no dialog. TA Number and SSN searches untested.
- "Select" closes the dialog and renders below the form `## Managing Trips for: <traveler name>` plus the dashboard document widget (`#create-new-button`, 4 tabs, sort, show-inactive, cards, pagination; same behavior as My Travel Documents); URL unchanged.

## Cross-Org Document Lookup
- URL: `/dts-app/CrossOrgLookup/show` (legacy shell). Look up a trip by TA number to view cross-organization funding.

| Control | Handle | Does |
|---|---|---|
| "TA NUMBER" | `#crossOrgDocLookupInput` (size 6, no maxlength) | Text |
| "Search" (magnifier) | `#btnSubmitID` (no form) | Runs the lookup in place |

Results: heading `#crossOrgDocLookupSearchedTextDiv` "TA Number: <TA>", then `#crossOrgDocLookupResultsDiv` (page-size select 10* \| 50 \| 100, "Pagination Navigation"). `#crossOrgDocLookupNoResults` ("Search for a trip to view documents and cross-organization funding.") is the pre-search placeholder. A nonexistent TA and a TA without cross-org funding both show only the heading and an empty results area: no error, no "no results" text. The layout of result rows is unmapped.

## Routing Chain Lookup
- URL: `/dts-app/RoutingChainLookup/lookup` (modern shell, left "Travel Tools" sidebar). Read-only: shows a routing list's chain of command.

| Control | Handle | Does |
|---|---|---|
| "Organization" | native `<select>` in `div#organizations` (no id/name) | Account-specific: blank first, then each organization the user belongs to. Choosing one fills `div#routingList` |
| "Routing List" | native `<select>` in `div#routingList` | Account-specific: blank, then each list for the organization. Choosing one reveals results. Not in the DOM until an organization is chosen; re-choosing the blank organization removes it |

Results (`.routingChainLookup__results-container`, hidden until a list is chosen): cards "Authorization Routing List" `#authorizationRoutingListCard`, "Voucher Routing List" `#voucherRoutingListCard`, "Local Voucher Routing List" `#localVoucherRoutingListCard`. Each: header row STATUS | STATUS ISSUER | LEVEL | PROCESS NAME, then one block per status (e.g. AUTHORIZED, APPROVED, CERTIFIED, REVIEWED, CTO SUBMIT, CTO BOOKED), with issuers (account-specific names/groups), a numeric level and a process-name code (can be empty).
Issuers listed under one level are alternates: any one acts (Sign and Submit's pending row reads "<approver> or N more"). Lower LEVEL numbers act first (inferred: the page doesn't say).
Only the first `.row` of a block carries STATUS and LEVEL; issuer rows below have empty cells. Flattened innerText loses the grouping. Read blocks with `[...document.querySelectorAll('#voucherRoutingListCard .row')].map(r => [...r.querySelectorAll('p')].map(p => p.innerText.trim()).join(' | '))` and carry the last non-empty STATUS/LEVEL down.

## Distance Calculator
- URL: `/dts-app/Distance/view` (legacy shell, left "Travel Tools" sidebar). DTOD mileage between two locations.

| Control | Handle | Does |
|---|---|---|
| "TRAVELING FROM" | `#locFrom` (placeholder "Zip Code or City"; accepted formats per its aria-label: `22030`, `Fairfax, VA`, `Paris, France`, `Paris`) | Text; type a city or a zip with real keystrokes; no autocomplete or suggestion dropdown |
| start search icon | `#locFromSrchBtn` (span; inner `a`, aria "Starting Location Search Button"; pageMap prints the icon with no handle) | Runs the search; the list shows in 0.5-2 s. `dtsClick('#locFromSrchBtn')`, `dtsClick('Starting Location Search Button')`, or Enter in the field |
| "TRAVELING TO" / end search icon | `#locTo` / `#locToSrchBtn` (`dtsClick('#locToSrchBtn a')`) | Same as the From field and icon |
| "Select" (per result row) | `a.select` with `data-city data-zip data-state-country data-name data-region` | Sets that location; the field group collapses to a summary (CITY, STATE/COUNTRY, OFFICIAL DTOD LOCATION). `dtsClick('Select')` is AMBIGUOUS: `dtsClick('a.select', {index: i})` |
| "Choose a different location" | `a.chooseNewStartLoc` / `a.chooseNewEndLoc` | Reopens that side's search. By label it is AMBIGUOUS: scope to `#startLocationCard` / `#endLocationCard` |
| "Calculate Distance" | `button.calcBtn` (two copies, desktop and mobile; `dtsClick('Calculate Distance')` takes the visible one) | Disabled until both locations are set. Result within 0.5 s (overlay "Please wait... Calculating Distance") |
| "Reset Page" | `a.pull-right` (`dtsClick('Reset Page')`) | Clears both locations and the result |

Result list: columns CITY, STATE/COUNTRY, OFFICIAL DTOD LOCATION (e.g. "92101 San Diego, CA, San Diego"), "Select"; page-size select (10* \| 50 \| 100) and pagination ("Go to Page N", Previous, Next). The rows are divs, not a table, and pageMap's dedupe folds the End summary into the Start lines: map this page with `pageMap({dedupe: false})`.
- A city search returns one row per zip. A bare zip search (`92055`) works but returns several rows per zip: alias city names in the same zip (92055 → Camp Pendleton, Cmp Pendleton, Oceanside) plus foreign places whose postal code has the same digits. Installation names work: "Camp Pendleton" → rows 92055 and 92054; "Twentynine Palms" → 3 rows, one with city "Twentynine Palms MCB" (92278).
- Select on zip AND city. Each row exists twice, a desktop copy `.d-none.d-lg-block` and a mobile copy; `i` counts visible `a.select` only. List the visible rows with their `i`: `[...document.querySelectorAll('a.select')].filter(a=>a.offsetHeight).map((a,i)=>[i,a.dataset.city,a.dataset.zip,a.dataset.stateCountry].join(' | '))`. Find one: `[...document.querySelectorAll('a.select')].filter(a => a.offsetHeight).findIndex(a => a.dataset.zip === '<zip>' && a.dataset.city.toUpperCase() === '<CITY>')`. Then `dtsClick('a.select', {index: i})`.
- Wanted row not on page 1: "Go to Next Page", or search "City, ST" instead.
- No match: "Sorry, we couldn't find a matching location." and no list.

Result: heading "DISTANCE CALCULATION", "Total Distance" (`<N> mi`), then "FROM <location> TO <location>" (e.g. `92101 San Diego, CA, San Diego`); "Copy to Clipboard" `#copyMilesToClipboardId`. The page has no route, unit or option controls and doesn't say whether Total Distance is one-way or round trip, or which route it measures.

## Public pages
Footer links (all shells) "About DTS", "Browser Support", "Accessibility", "Privacy Policy & Security Notice" open these in a new tab; navigate by URL to stay in your tab.
- `/dts-app/pubsite/all/about`, `/dts-app/pubsite/all/accessibility`, `/dts-app/pubsite/all/privacy`: read-only, no inputs.
- `/dts-app/pubsite/all/first`: "Accessing DTS" / browser support. Browser-compatibility table ("Your browser is: Compatible", "Last checked: <date> at <time>"), pop-up and DTA help. Target of the dashboard "Compatibility Details" alert link (`a.dts-alert-link`) and footer "Browser Support".
- `/dts-app/SelfRegistration/Welcome`: when logged in, renders an error page ("Sorry." / "We couldn't find the page you were looking for...", "Go Back" link); no registration form.

## Hidden-link pages (traveler-level account)
- Trips Awaiting Action: `/dts-app/routeReview/DocumentsInRouting` (legacy shell). Shows a disabled "Search" input and `#submit-search` button (in `#taa-search`) and "Trip documents that were routed to you for review and signature."; no rows. Loads without error: the link is only hidden in the UI.
- DTA Maintenance Tool: `/dtamaint/dtaMain` (separate app). The request bounces through a single sign-on redirect that completes by itself with no prompt, then lands on "DTA Maintenance Tool Application - HTTP Status Code 403 Error" ("You are not authorized to view the requested item."). Its "Logout" (`/dtamaint/logout`): never click. If a tool call fails with "page navigated to a different domain", that is this SSO hop: re-read tab state.

## Flows
### Find a document and open its Options
1. Dashboard: wait for `li.document-card` (lists load 5-15 s).
2. Pick the tab (`dtsClick('<N> Authorizations')`); optionally set the sort and tick "Show inactive documents" for archived items.
3. Find the card by its `h3` "Document Name" text; open its Options with `dtsClick('Option menu for <doc name>')` (fallback: mouse events on `button.options-menu` inside that card).
4. Read the items in that card's `li.options-menu-item` (table above).
Stop point: the menu is open. "Remove ..." and "Cancel Trip..." only on the user's request (SKILL.md, Safety lines); "Create Amendment..." opens the amendment dialog (unmapped; the item's `data-url` is `/dts-app/Amendment/amend`); "Manage Adjustments" starts an adjustment (unmapped). Both need `{allow}` in `dtsClick`.

### Switch document tabs and show inactive documents
1. Dashboard: click the tab button (`dtsClick('<N> Vouchers')`); on first open wait until `.loading-docs` is hidden.
2. Tick `#authorizations-show-inactive-docs` (or the checkbox on any tab: all four follow). Wait 5-15 s until the loader is hidden; the section heading count rises by the archived documents added ("Archive Accepted" / "Archive Img Acpt"), if any.
3. For each other tab: open it and wait for its loader again before reading its cards (they stay stale after the toggle).

### Run a distance calculation
1. Open `/dts-app/Distance/view`.
2. Focus `#locFrom` by script, type the origin with real keystrokes (computer `type`; accepted formats in the `#locFrom` row) → `dtsClick('#locFromSrchBtn')` (or Enter) → list in 0.5-2 s.
3. Find the visible row matching the wanted zip AND city (e.g. `92101` + `San Diego`) with the row snippets under Distance Calculator → `dtsClick('a.select', {index: i})`.
4. Same for the destination: `#locTo`, `dtsClick('#locToSrchBtn a')`, select a row.
5. `dtsClick('Calculate Distance')` → read "Total Distance" under "DISTANCE CALCULATION" (within 0.5 s). `dtsClick('Reset Page')` to start over.

### Read system status
1. Any modern page: `dtsClick('#dts-status-accordion-button')`; read `#dtsSystemStatus` and the 12 `li.dts-status-entry__item` (state in each item's `aria-label`), or just the button label for the overall state.
2. For detail: `dtsClick('More Details link', {scope: '#dts-status-accordion-panel'})` → `/dts-app/pubsite/all/dtsSystemStatus`; "Expand all" shows each row's "Updated" date and message.
3. Planned outages: when DTS publishes one, the dashboard shows a banner such as "DTS will be unavailable for a Scheduled DOWNTIME maintenance on <day, date> from <time> ET to <time> ET on <day, date>."

### Look up a routing chain
0. An organization can have several routing lists. Unless the user named one, first read theirs from My Profile → Duty Station `#profile-duty-routing-list` (close with Cancel).
1. Open `/dts-app/RoutingChainLookup/lookup` and wait for the header.
2. Set `#organizations select` to the user's organization (value = its text); dispatch bubbling `input` + `change`.
3. Wait 3-5 s; set `#routingList select` to the wanted list; dispatch `input` + `change`.
4. Read the three cards (STATUS, STATUS ISSUER, LEVEL, PROCESS NAME).
Stop point: read-only; nothing to submit.
