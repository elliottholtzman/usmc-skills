# Read-only document views (archived and submitted authorizations and vouchers)
Last verified: 2026-10-31

View mode = `viewOnly=true` in the URL. `<TANUM>` = travel authorization number; MOR = Method of Reimbursement.

---

## Opening an archived document (dashboard)
- URL: `/dts-app/pubsite/dashboard`. Tabs, sort, "Show inactive documents" and card fields: `shell-and-tools.md#My Travel Documents`, `shell-and-tools.md#Document card`. Archived = status class `archive accepted` or `archive image accept` (both occur on authorizations and vouchers).
- Cards of every tab are in the DOM at once, hidden ones too: search the open tab only (`section.doclist.selected`), match the card by its exact `<doc name>`, and confirm a single match before clicking.

| Control | Handle | Does / opens |
|---|---|---|
| View (submitted and archived documents) | `dtsClick('View', {scope: '<card>'})` (`a.button.view`; authorized voucher `a.button.button--primary.view-adjusted`; `/dts-app/reviewsign/show?docId&page&rr&roa&viewOnly`) | Opens the document view-only on the Review page (`page=2`, `pageState=tripSummary`); if a click does nothing, navigate to its `href`. A draft has "Edit" instead (editable); a submitted card's "Edit" (`a.adjustment-message-modal`) starts an adjustment, not a read |
| Options | button "Option menu for `<doc name>`" | Archived authorization: "Print Authorization", "Manage Adjustments". Archived voucher: "Print Voucher", "Create Amendment...", "Manage Adjustments". "Create Amendment..." opens the amendment dialog (item `data-url` `/dts-app/Amendment/amend`), "Manage Adjustments" an adjustment dialog (both unmapped). Earlier versions are read through the left-nav "View Adjustments" |
| Print Authorization / Print Voucher | `a` → `/dts-app/Review/PrintPreview/PrintDocument?docId&tanum&roa`, `target=_blank` | Print preview PDF in a new tab (see Print preview) |

---

## Common frame of every document view (left nav, banner, title)
- Left nav `#flow-controller`, accordion buttons (all expanded in view mode): `#trip-authorization-button` ("Trip Authorization Info" on an authorization, "Trip Voucher Info" on a voucher), `#reservations-button` ("Reservations", authorization only; a trip with flights also lists "TSA Info" and "Flight: <from> - <to>", targets unmapped), `#finances-button`, `#review-button`. "View Adjustments" link (first group, under Trip Authorization Info / Trip Voucher Info): `a.flow-adjustment-modal-link`.
- Banner on every page: `div.banner.banner--info` "This document is view-only." (Review Authorization page: `div.exemption-notification`, and the first `.banner--info` there can be empty or hold another note). Test view mode by the URL, not by the banner.
- Nav links (`a.accordion-menu-link`, no real href; most route through `/dts-app/flow-controller/nav`) do a full page load: click with `dtsClick('<label>', {scope: '#flow-controller'})`, wait 3-5 s. In-page Back/Continue on the `reviewsign` pages change `pageState` with no full reload.

| Nav label | Path | `page` value | Landing page title |
|---|---|---|---|
| Itinerary | `/dts-app/MyItinerary/showVchItinerary` | `itinerary` (voucher: `vchitinerary`) | "Update Itinerary" |
| Lodging (`<city>`) (authorization only) | `/dts-app/reservations/trip-summary/show` (`tripLeg=1`) | n/a | "Review Reservation Selections" |
| Review Reservations (authorization only) | same page, no `tripLeg` | `reservations` | "Review Reservation Selections" |
| Expenses | `/dts-app/MyExpenses/showExpenses` | `expenses` | "Enter Expenses" |
| Per Diem | `/dts-app/PerDiem/showPerDiem` | `perdiem` | "Review Per Diem Amounts" |
| Accounting | `/dts-app/MyAccounting/showAccounting` | `accounting` | "Accounting" (voucher: "Review Accounting") |
| Financial Summary (voucher only) | `/dts-app/financialsummary/show` | `financialsummary` | "Review Financial Summary" |
| Review Profile | `/dts-app/reviewsign/show` | `page=1`, `pageState=profile` | "Review Profile" |
| Review Authorization / Review Voucher | `/dts-app/reviewsign/show` | `page=2`, `pageState=tripSummary` | "Review Trip Authorization" / "Review Trip Voucher" |
| Other Auths and Pre-Audits | `/dts-app/reviewsign/show` | `page=3`, `pageState=preAudits` | "Other Auths and Pre Audits" |
| Sign and Submit | `/dts-app/reviewsign/show` | `page=4`, `pageState=sign` | "Digital Signature" |

---

## Review Trip Authorization / Review Trip Voucher (trip summary)
- URL: `/dts-app/reviewsign/show?docId&page=2&rr&roa&viewOnly&pageState=tripSummary` (authorization adds `adjustMode`)

| Control | Handle | Does / opens |
|---|---|---|
| Reference (pencil icon) | `#referenceButton` | Still works in view mode: opens an inline editor, `input#referenceId` visible and ENABLED, with "Cancel" and "Save" (`input[name=save]`). Save writes the Reference to the document (untested) |
| Print | `a` (href `javascript:showReviewTripPrintSummaryWindow();`) | Opens a new tab (from a view-only authorization: `/dts-app/MyAccounting/PrintPreview/ShowAdvances?docId&roa&rr`, page text empty). The PDF copy is under Print preview |
| Expand All / Collapse All; Hide Details / Show Details | `#ExpandBtn` / `#CollapseBtn` (one pair per card with collapsibles, e.g. Itinerary, Expenses, Accounting; a new draft has Per Diem instead of Accounting); `a[data-toggle=collapse]` for `#reservationDiv1`, `#reservationExpensesDiv`, `#otherExpensesDiv`, `#AccountingCodesDiv0` (one `#AccountingCodesDiv<n>` per LOA) | Open/close that section's collapsibles |
| Location | `a[data-toggle=popover]` on a mileage expense | Popover "FROM `<address>` TO `<address>`" |
| View (voucher receipts) | `a`, aria "View receipts for Expense `<name>`" (next to "N Receipt Attached"); `a`, aria ". View document" (per substantiating document row) | Opens "View File" dialog `#view-attached-modal` |
| Back / Continue | `button[name=continue]` (Continue) | Back → Review Profile. Continue → Other Auths and Pre-Audits (navigation only, no save) |

Content (read-only text):
- Trip Details: Trip Type (with purpose), Trip Description, Dates, Conference/Event Name, Reference, Comments to the Approving Official.
- Itinerary: TRIP START, "TDY LOCATION n" (date range + lodging card: Confirmation, hotel, Check-In/Out, address, phone, Cost Per Day; an authorization adds "Estimated Total Cost $<amount>", excluding taxes and fees), TRIP END.
- Expenses: "RESERVATION EXPENSES" (lodging row with MOR and COST; authorization shows "Receipt Required", voucher "N Receipt Attached" + View); "OTHER EXPENSES Total: $<amount>" (one row per expense: name, MOR, date, amount, miles); "SUBSTANTIATING DOCUMENTS" ("No Substantiating Documents", or a table DOCUMENT NAME (+ View) | SUBMIT DATE | NOTES ("Added mm/dd/yy at hh:mm:ss") | CNA).
- Per Diem: TOTAL LODGING COST, TOTAL LODGING ALLOWED, TOTAL M&IE ALLOWED. Accounting: ACCOUNTING LABEL, CIC, ORGANIZATION, SDN, ALLOWED, ACTUAL. Fiscal-year crossover (trip spans Oct 1): one collapsed `#AccountingCodesDiv<n>` per fiscal-year LOA ("Show Details"), reading "FISCAL YEAR AUTO" and "FY <yy>: <start>-09/30/<yyyy>" / "FY <yy>: 10/01/<yyyy>-<end>".
- Cost table CATEGORY | ALLOWED | ACTUAL (rows such as LODGING, M&IE, MILEAGE): "ESTIMATED TRIP COST" with "TOTAL ESTIMATED ALLOWED / ACTUAL" (authorization); "ACTUAL TRIP COST" with "ALLOWED TRIP COST / ACTUAL TRIP COST" (voucher).

### Dialog "View Adjustments" (`#adjustment-selection-modal`)
- Opened by: nav link "View Adjustments" (any page of the document). Lists the amendment history: columns ADJUSTER, LEVEL, AMENDMENT (A0n), CREATE TIMESTAMP, APPROVED ON; first row badged "CURRENT", then "Original". Close: `#close-view-adjustments`.

| Control | Handle | Does / opens |
|---|---|---|
| View | `a` → `/dts-app/document/viewAdjustment?docId&rr&roa` | Opens that version view-only in the same tab, same Review page layout (`/dts-app/reviewsign/show`, different `docId`) |
| Print | `a` → `/dts-app/Review/PrintPreview/PrintDocument?docId&rr&roa` | Print preview PDF of that version |
| Print List / Print All Documents | `#adjustments-print-list`, `#adjustments-print-all-docs` | Print the version list / every version (untested) |

### Hidden dialogs in the page template (not shown in view mode)
- `#dts-adjustment-modal` and `#adjusted-message-modal` "Edit Trip Authorization": editing applies an "ADJUSTED" stamp and requires re-signing. Buttons Cancel, `#adjustmentedit` / `#edit-adjustment` "Edit" (modifies the document). Other hidden edit entry points: `#dts-banner-edit`, `#confirmation-edit-btn`.
- `#signAlertModal` and `#preauditSignAlertModal`: raised on sign when Other Auths was not viewed or a justification is missing (`authorization-create.md#Sign and Submit`).

### Dialog "View File" (`#view-attached-modal`, voucher receipts)
- Opened by: voucher Review or Expenses page → View next to a receipt count. Left list "Attached File"; right pane: selected file's name, "Notes: Added mm/dd/yy at hh:mm:ss", the image.
- Rotate Left / Right `#rotateLeftOpt`, `#rotateRightOpt`; Zoom In / Out `#zoomInOpt`, `#zoomOutOpt` (client side); `#downloadFileLink` downloads the file. Close: the X, `button.close-attached-modal` (there is no "Close" text button).

---

## Itinerary (view mode)
- URL: `/dts-app/MyItinerary/showVchItinerary?docId&rr&receipts&newDoc&roa&viewOnly&adjustMode` (both authorization and voucher; NOT `showItinerary`)
- Every field is locked (disabled, values shown), Add/Delete row included. Trip Type and TANUM are static text. The TDY ids contain brackets and dots: read them with `document.getElementById`, not `querySelector`.

| Field | Handle |
|---|---|
| Arriving / Departing / TDY Location (table `#TYD_Location_table`, one row per TDY location) | `#tdyLocations[0].arrivingDate`, `#tdyLocations[0].departingDate`, `#tdyLocations[0].name` |
| Leaving On / From | `#leaving-date-input`, `#leaving-location-type-select` (the `<city>` text sits beneath) |
| Returning On / To / city or zipcode | `#returning-date-input`, `#returning-location-type-select`, `#returning-location-input` |
| Purpose | `#tripPurposeType` (the five purposes, no blank) |
| Description | `#description` |
| Trip Duration | `#trip-duration-select` |
| Reference | `#reference` |
| Conference or Event | `#attend-conference-select` |

"Continue" `#btnSubmitContinue` (`input type=submit name=save`) stays VISIBLE AND ENABLED in view mode (untested there); in an editable draft it saves the itinerary.

---

## Review Reservation Selections (authorization only)
- URL: `/dts-app/reservations/trip-summary/show?docId&tripLeg&roa&rr&viewOnly&adjustMode` (nav "Lodging (`<city>`)") or `…?docId&rr&receipts&newDoc&roa&viewOnly&adjustMode` (nav "Review Reservations"); same page
- Booked lodging, read-only: one collapsible date card per reservation date (`button[data-toggle=collapse]`, all expanded); lodging card ("Booked!", Confirmation, "N nights total", hotel, Check-In/Out, Daily Cost, "Estimated Total Cost $<amount>" excluding taxes and fees); "SUMMARY OF TRIP COSTS" ("Estimated Trip Cost" including taxes and fees).
- Booked FLIGHT row: no change, cancel or Book links; "Fare Rules" `a.fareRulesLink`, a disabled Frequent Flyer select and a disabled payment-method button.

| Control | Handle | Does / opens |
|---|---|---|
| Email | `button.reservation-email-print-summary` (Print has the same class: click by label) | Dialog "Email Reservation Selections" `#reservationEmailSummaryModal`: To `#emailTo` (prefilled), CC `#emailCC`, Comments `#emailComments`, `#sendEmailBtn` "Send Email" (sends mail) |
| Print | `button.reservation-email-print-summary` (`showReservationPrintSummaryWindow()`) | Print-summary popup window (untested) |
| Lodging Cancellation History | `a.lodgingCancellationHistoryLink` | Read-only dialog `#lodgingCancellationHistoryModal` with table `#lodgingHistoryTable` (Cancellation Date \| Type \| Lodging Name \| Check-In Date \| Check-Out Date \| Cancellation Number; empty: "No cancelled lodging reservations found."). Close: `dtsClick('Close', {scope: '#lodgingCancellationHistoryModal'})` |
| Additional Lodging Info | `a.additionalHotelInfoLink` | Dialog (title `#additional-hotel-info-title`): hotel description, dining, facilities text; close X |
| `<room type>`; Address & Contact | `button.studioInfo`; `button.hotelAddressContactInfo` | Expand room details / address and phone inline |

---

## Expenses (authorization, view mode)
- URL: `/dts-app/MyExpenses/showExpenses?docId&rr&receipts&newDoc&roa&viewOnly&adjustMode`
- One card per expense, then "Expense Summary" (Reservation Expenses, Other Expenses, Total Expenses). Card fields and Notes are disabled. Sort By `#expenses-sort-by-button` (listbox); sort options, payment labels and receipt icon: `finances.md#Expenses page`.

| Control | Handle | Does / opens |
|---|---|---|
| Details (per card); Expand All / Collapse All | `button.js-toggle-expenses-details`; page-level buttons | Expands that card; all cards |
| Info / Notes | `button.js-tab-button` (`data-tab-group`, `data-panel-id`) | Two tabs per expanded card |
| Continue | `button.js-continue` aria "Continue to Next Page" | Enabled in view mode (untested there). In a draft it saves expenses and moves on |

- Card header row `.expenses-card-header-row`: Details toggle, date or range, attachment icon `span.js-attachment-icon`, MOR shorthand `.expenses-mor-shorthand`, amount.
- Lodging card (reservation expense): Info tab = month calendar starting on the trip's LAST month, with the allowed per-day lodging cost under each date and the alert "Amounts reflect allowed per diem lodging costs."; "Previous Month" / "Next Month" page the calendar (client side).

---

## Voucher-only: Expenses page (view mode)
- URL: `/dts-app/MyExpenses/showExpenses?docId&rr&receipts&newDoc&roa&viewOnly&adjustMode`. Loads slowly: wait for the `#dialog` "Processing your request" overlay (5-15 s) to clear.
- Same as the authorization Expenses page (Sort By, Expand All, cards, Continue) plus the items below.

| Control | Handle | Does / opens |
|---|---|---|
| Unassigned-documents alert | `.alert.js-aw` with `span.js-assign-docs-now` "View documents now." | Dialog in `#popup-modal`: "View Documents" (file names grouped by document, "Grid View" toggle, Close) and "Assign Documents" (autocomplete `#add-new-expense-input`, `button.js-assign-back` Back, "Assign" DISABLED) |
| Download All Attachments | icon button, title "Download all attachments" | Downloads every attachment |
| View GTCC Transactions | `#view-gtcc-transactions-button` | Dialog "Import Expense" in `#popup-modal`: "Transactions for GTCC ending in **####", one accordion button per date, each row = merchant + `$<amount>` and "This expense cannot be imported." in view mode. Close with "Close Modal" (`.js-popup-modal-close`) |

Cards (mixed, sorted by date; "Attachments (n)" counts pages, not files):
- Document cards (paperclip icon): Info tab "Document Name" (disabled) and "Submit Date"; right panel "Attachments (n)" with rotate/zoom, "Download Attachments", image preview, "Next" arrow.
- Lodging (`<city>`): right panel "Attachments (n)"; the Info tab calendar shows the ACTUAL lodging cost per day (the alert still reads "Amounts reflect allowed per diem lodging costs.").
- Other expense cards (e.g. "Lodging Tax (CONUS/Non-Foreign) DO NOT USE FOREIGN LOCATION"): date, amount, MOR (e.g. "GTCC ending in **####"), "Attachments (n)".

---

## Per Diem (authorization and voucher)
- URL: `/dts-app/PerDiem/showPerDiem?docId&rr&receipts&newDoc&roa&viewOnly&adjustMode`. An inactive voucher's Per Diem loaded straight from its URL renders an empty table: reach it through the left nav.
- Table under "TDY: `<city>` (N days)": DATE | LODGING COST | LODGING ALLOWED | M&IE ALLOWED. Row cells: date or range, badge "First Day" / "Last Day" on the end rows, three dollar amounts. "PER DIEM SUMMARY": Total Lodging Cost, Total Lodging Allowed, Total M&IE Allowed.
- Expanded row ("Expand all" or the row chevron) adds MEALS (e.g. "Full Rate"), DUTY CONDITIONS (e.g. "None"), OTHER ENTITLEMENTS (e.g. "None", "Actual Lodging"), and under the lodging and M&IE amounts "Reimbursement: <method>" (e.g. GOVCC-Individual, Personal) + "Locality Rate: $<amount>". Edited rows show a code beside the date: "Code: ACTL" (Actual Lodging Cost: LODGING ALLOWED = the cost, even above the locality rate), MEAL, OMLS, SPEC (`finances.md#Per Diem page`).
- End-row badges can carry a suffix (e.g. "First Day IDL West", "Last Day IDL East"). A fiscal-year crossover doesn't split the table: grouped rows run on across Oct 1 with the same rates; rates change only on locality dates.

| Control | Handle | Does / opens |
|---|---|---|
| Group similar days | `label#group-similar-days-icon` (`role=checkbox`, `aria-checked`) | On (default): consecutive identical days merge into one row with a date range (`.tdy-location-group`). Off: one row per day (`.tdy-location-day`) |
| Row menu | `a[role=button]` aria "Location Group Actions Menu" → `div.entitlement-menu.view-only` | ONE item in view mode: "View" (`button.edit-entitlement-group`, attributes `location`, `startday`, `endday`). Click the `button`, not the wrapper |

Reading rows by script: both row sets are always in the DOM; only the set matching the toggle is visible. Print a few rows at a time; all rows can overflow the tool output.
- Visible set: `[...document.querySelectorAll('.tdy-location-day, .tdy-location-group')].filter(r => r.offsetHeight).slice(0, N).map(r => r.innerText.replace(/\s+/g, ' '))`
- Specific dates: read the `.tdy-location-day` rows, visible or not (each carries its own date and three amounts), not the grouped ranges.
- First night with lodging (a row's first dollar amount is its LODGING COST): `[...document.querySelectorAll('.tdy-location-day')].map(r => r.innerText.replace(/\s+/g, ' ').trim()).find(t => { const m = t.match(/\$[\d,]+\.\d\d/); return m && m[0] !== '$0.00'; })`

What a row means: each day row's LODGING COST is the night that begins on that date; the "Last Day" row has no lodging. Leading days can legitimately show $0.00 lodging (government quarters, a night not claimed), so "the first night with lodging" is the first row with a non-zero LODGING COST. Lodging tax is a separate expense, not a Per Diem amount: on a voucher the Accounting and Financial Summary LODGING category can exceed Total Lodging Cost.

### Dialog "Adjust Per Diem Amounts" (`#per-diem-modal-window`, view mode)
- Opened by: row menu → "View". Heading `#entitlement-modal-heading`. Shows the row's stored meal, duty condition, other entitlement and expense choices, every control disabled. Footer: only "Cancel" (`button.btn.modal-cancel`) and the X; no "Save Adjustments".
- Controls and option lists are the editable dialog's: `finances.md#Dialog: Adjust Per Diem Amounts`.

---

## Accounting (authorization and voucher)
- URL: `/dts-app/MyAccounting/showAccounting?docId&rr&receipts&newDoc&roa&viewOnly&adjustMode`
- Sections: "Lines of Accounting (LOA)"; "Allocations"; "SCHEDULED PARTIAL PAYMENTS (SPP)" ("No SPP(s) have been requested." when none; a voucher lists each as "PAYMENT n", date range, STATUS e.g. "Paid"); "ACCOUNTING SUMMARY" (Expense Summary, Disbursement Summary: Advances Paid, SPP Paid, Total Prior Payments; Calculated Trip Cost: Allowed, Actual).
- The allocation sentence (green banner "This trip is N% allocated to `<LOA label>`", or "Allocated by Percentage" per LOA) can be missing from pageMap output: read it with `document.body.innerText.split('Allocations')[1].slice(0, 300)`. With several LOAs it lists each label with its split (multi-LOA layout unverified). Under it, per LOA: table CATEGORY | ALLOWED | ACTUAL (one row per category present, e.g. LODGING, M&IE, MILEAGE) and "Sub Total".
- Fiscal-year crossover (trip spans Oct 1): one LOA per fiscal year (label starts with the 2-digit FY); alert "Allocated by Fiscal Year Auto This trip involves a fiscal year crossover and will be automatically allocated…"; each LOA block shows "Date Range:" (trip start-09/30, then 10/01-trip end) and its categories as text lines ("Category:", "Allowed Amount:", "Actual Amount:") instead of the table.
- LOA row: ACCOUNTING LABEL `<LOA label>`, ORGANIZATION `<org code>` (truncated). LOA menu: `button.dropdown-toggle`, aria "LOA Menu `<LOA label>` `<org code>`" → ONE item "View" (`li[data-label][data-org] > a.edit-loa`); click the inner `a`, not the `li`.

### Dialog "View LOA" (`.accounting-modal.edit-loa-modal`)
- Read-only: Organization, "Format Map" (SFIS version), "Accounting Label", Account 1 to Account 10 input groups (SFIS field name and length in each label), "Standard Document Number" SDN `#sdn`. Footer "Close" and X; no Save/Remove.

---

## Financial Summary (voucher only)
- URL: `/dts-app/financialsummary/show?docId&rr&receipts&newDoc&roa&viewOnly&adjustMode`
- Four cards; the first three have a "Show Details" toggle (`a.financial-summary-link` / `span.show-details`) that expands that card only.

| Card | Summary lines | "Show Details" content |
|---|---|---|
| Expense Summary | Reimbursable Expenses, Non-Reimbursable Expenses, Total Expenses | Per-category table (Total Expenses, MILEAGE, M&IE, LODGING) by accounting label and reimbursable / non-reimbursable amount. LODGING = the lodging expense plus any lodging tax expense |
| Disbursement Summary | Advances Paid, Scheduled Partial Payments Paid, Previous Voucher Payments, Total Prior Payments | Tables of advances, scheduled partial payments and previous voucher payments (transaction ID, label, date paid, DSSN, DOV #, TCN, amounts), each with a total |
| Credit Summary | Collections, Waiver/Appeals, Net To Traveler, Balance Due US | "COLLECTIONS" Total Debt + collections table; "WAIVER/APPEALS" table |
| Entitlement Summary | Table (blank) \| Personal \| GTCC \| Total; rows Total Expenses, Prior Payments, Collections, Net to Traveler; second table rows Previous Pmt Adjustments, Net Distribution | none |

Cards are not split by fiscal year; on a fiscal-year crossover the Expense Summary detail lists each category once per FY label. pageMap prints each card's "Show Details" line as `[BLOCKED]`.

"Personal" is what is paid to the traveler (e.g. M&IE, mileage); "GTCC" is what goes to the card (e.g. lodging billed to the card); "Total" is both.

---

## Review Profile (authorization and voucher)
- URL: `/dts-app/reviewsign/show?docId&page=1&roa&rr&viewOnly&adjustMode&pageState=profile`
- Document copy of the traveler profile: summary (name, residence address, Permanent Duty Station, Email, GTCC "Exp. Date", Checking Account "Account ending in ####").
- "Open Profile" `#documentProfileModal` is ENABLED in view mode and opens `#myProfileModal`.

### Dialog "Personal Information" (`#myProfileModal`, view mode)
- All visible controls are disabled/read-only. Footer: "Cancel", `#compare-profile` "Compare Profile", `#save-my-profile-changes` "Save" (HIDDEN).
- Left tabs = the profile sections, Personal Information … Remarks (`profile.md#Itinerary-page profile dialog`); each shows a "Document Profile" column and a "Permanent Profile" column (`compare-*` field ids) side by side.

---

## Other Auths and Pre-Audits (authorization and voucher)
- URL: `/dts-app/reviewsign/show?docId&page=3&roa&rr&viewOnly&adjustMode&pageState=preAudits`
- "Other Authorizations": a grey bar "No Other Authorizations have been added." or one block per authorization. "Pre-Audit": "N PRE AUDITS" cards, then "N ADVISORIES" cards (yellow-edged, title + text, no justification box; e.g. TRIP DURATION EXCEEDS 45 DAYS, PERSONAL INFO HAS CHANGED).
- Flag card (blue left border): bold flag title + description line (some flags repeat per day, e.g. "ACTUALS NOT AUTHORIZED - mm/dd/yyyy ACTL"). Some show a grey bar with the chosen reason code ("`<code>` - `<label>`") and "Previously entered Justification" with the saved text. Then the bordered box "Justification to Approving Official" (red `*` when required).
- The saved justification can sit only under "Previously entered Justification" (sometimes printed twice) with the box below empty and unstarred, or, on a flag with no such label, in the box. Report whichever holds text.
- In `innerText` the counts can lose their space ("2PRE AUDITS", "0ADVISORIES"): match `/(\d+)\s*PRE AUDITS/`.
- Read each flag whole: `[...document.querySelectorAll('.AuditInnerPanels')].map(p => p.innerText.replace(/\s+/g, ' '))`. One `.AuditInnerPanels` per flag and per advisory (advisories add `.advisoryPanel`; flags only: `.AuditInnerPanels:not(.advisoryPanel)`); saved text sits in `.defaultJustification`; `.preAuditCard` is the whole section, not one flag. Default pageMap text lines are cut at 160 characters and do not show which card a line belongs to.

---

## Sign and Submit (view mode, authorization and voucher)
- URL: `/dts-app/reviewsign/show?docId&page=4&roa&rr&viewOnly&adjustMode&pageState=sign`
- The stamp history (approval date, returns, payment) exists only on this page. Open it with `dtsClick('Sign and Submit', {allow: 'Sign and Submit', scope: '#flow-controller'})` (navigation only) or Continue on Other Auths. Some permission setups deny opening it, even on an archived view-only document and not consistently: if denied, stop and tell the user the stamp history is only on Sign and Submit and opening it needs their approval; don't try the other route, a URL or a script.
- "Digital Signature" `#dsig-sign-page-header`; "Trip Authorization Status" ("Trip Voucher Status"); stamp timeline, one row per stamp: date/time (+ time zone), stamp name, NAME, COMMENT. The list fills in 3-6 s after the page: poll for it. Older stamps hide behind `a.dsigToggle` ("Hide Previous Stamp" / "Show Previous Stamp"). "Show Details" under the OBLIG SUBMITTED stamp expands that stamp's detail (untested).
- Stamp comments: RETURNED = reviewer's reason; PAID = DOV Number, Disbursing Station Number, Trace/Check Number, Total Payment Amount, Amount Paid to Traveler, interest.
- In-routing document: after the last stamp a highlighted pending row `div.row.dsig-status.dsig-status-hilite` shows who holds it now: the next stamp (e.g. "APPROVED"), NAME "<approver> or N more", LEVEL. Its `a.dsigToggle` (aria "toggle approver list": `dtsClick('toggle approver list')`) lists the alternates.
- View mode has no signature, certify, Submit or route controls in the DOM (`#docStatus`, `#signSubmitBtn` absent), archived or in routing. "Check document for errors..." (`dsigSignature.checkDocumentStatus()`) shows its result inline, e.g. `div#checkEPAudits .checkNoError` "No errors flagged in this document"; no dialog, navigation or stamp.

Reading the stamp history: each stamp is a `.stamp-name` inside a `div.row` whose three children are date+stamp, NAME and COMMENT; the pending row has no `.stamp-name`. Read stamps and pending row in order with `[...document.querySelectorAll('.stamp-name, .dsig-status-hilite')].map(x => (x.matches('.dsig-status-hilite') ? 'PENDING: ' : '') + x.closest('.row').innerText.replace(/\s+/g, ' '))` (or `pageMap({text: true, dedupe: false})`). Time-zone suffixes are inconsistent (PST, EST or none); report them as shown.

---

## Print preview (authorization and voucher)
- URL: `/dts-app/Review/PrintPreview/PrintDocument?docId&tanum&roa` (version rows in View Adjustments use `?docId&rr&roa`)
- Reached from: dashboard card Options → "Print Authorization" / "Print Voucher" (new tab); View Adjustments dialog → Print. To keep your own tab, set `window.location.href` to the link's `href` instead of clicking it; take the link from inside the matched card (every card's menu links are in the DOM, so a page-wide `querySelector` can return another document's).
- The response is `application/pdf` in Chrome's PDF viewer (tab title "PrintDocument"). The page has NO DTS DOM (`document.body` is empty), so `pageMap` returns nothing: read it with screenshots/zoom only. After navigating, confirm `document.contentType === 'application/pdf'` and wait 2-3 s before the screenshot (an early capture can still show the previous page). Page count = the viewer's page box "n / N".
- Authorization print (page count varies, 4-5+): header "TRAVEL AUTHORIZATION | DOC NO: `<doc name>` | PAGE n ** Read Privacy Act On Last Page ** | AUTH NO: `<TANUM>`". Trip dates: section 2 (AUTH NO, DATE, TYPE, TRAVEL PERIOD start/end, TRAVEL TYPE, SDN, CIC). Also: 4 GENERAL ITINERARY (with PER DIEM RATE), 6 EST COST / ADV AMT (LODGING, M&IE, MILEAGE, TOTAL, ADVANCE AUTHORIZED), 7 PRE-AUDIT JUSTIFICATIONS (flag, text, "JUSTIFICATIONS:"), 8 ACCOUNTING CLASSIFICATIONS / EST COST, 13 ITINERARY AND TRANSPORTATION EXPENSES, 14 per-day PERDIEM table with totals.
- Voucher print (page count varies): header "TRAVEL VOUCHER | Voucher: `<doc name>` | PAGE nn ** Read Privacy Act On Last Page ** | Auth. No: `<TANUM>`". Page 1: NAME block, TRAVEL TYPE, SDN, CIC; FROM, TO, TA NUMBER, TA DATE, TRIP PURPOSE, TRIP TYPE; ACCOUNTING CLASS CODE (columns TRIP 3, TRIP 2, TRIP 1); TOTAL AMOUNT CLAIMED, ADVANCE OUTSTANDING, ADVANCE APPLIED, PREV PMTS TO GOVCC, NET TO TRAVELER (GOVT); signature blocks (blank). From page 2: itinerary and transportation expenses, then the per-day subsistence table. Last pages: pre-audit flags with "JUSTIFICATIONS:" text, and the Privacy Act text.

---

## What changes between view mode and an editable document (differences visible here)
- Fields are disabled, not removed. Removed or hidden: "Save Adjustments" in the Per Diem dialog, "Save" in the profile modal; pre-audit justification and Comments-to-AO editors; Add/edit/delete expense, attachment upload; Add LOA, advances, SPP request; Reserve/Change/Cancel lodging; Sign/Submit/certify. The Reference editor is NOT removed.
- Still enabled in view mode: Itinerary "Continue" (`#btnSubmitContinue`) and Expenses "Continue" (both save in a draft), the Review page Reference pencil → Save, reservation "Email" → "Send Email", Download buttons, "Check document for errors..." (inline result only), the Review page and reservation Print buttons (popups; the dashboard Options print opens the PDF preview instead).

---

## Flows

### Open an archived document read-only and reach each page
1. Steps (dashboard → inactive tab → card → View → nav label → `pageMap({text: true})` sliced after the last nav link): `flows.md#Flow 8: read any page of an existing document`.
2. Sign and Submit: open and read it as in the Sign and Submit section above.
3. Finish: untick "Show inactive documents" (or reload; it resets).
Stop point: read only. The controls that still work in view mode are under "What changes between view mode and an editable document".

### Read per diem lodging for a given day
1. Per Diem page. Grouped rows (default): find the `.tdy-location-group` row whose range contains the day; its LODGING COST, LODGING ALLOWED and M&IE ALLOWED cells hold the values. For one exact day, read its `.tdy-location-day` row (in the DOM even while grouped; snippets in the Per Diem section).
2. "Expand all" (or the row chevron) adds the expanded-row fields; row menu → "View" shows the stored choices. A row with "Code: ACTL" / "Actual Lodging" is an actual-expense day (allowed = the entered cost, even above the locality rate).
3. Cross-check: Expenses page → expand the Lodging card (calendar shows the per-day amount: allowed on an authorization, actual on a voucher).

### Read the LOA split
1. Accounting page: "Lines of Accounting (LOA)" lists each `<LOA label>` and `<org code>`; read the allocation sentence with the snippet in the Accounting section; with several LOAs read each block's label and subtotal.
2. LOA menu → "View" gives the SFIS field breakdown and SDN. The Review page Accounting block repeats label, CIC, SDN, allowed and actual.

### Read pre-audit flags and their justifications
1. Nav → Other Auths and Pre-Audits (`pageState=preAudits`); wait for the heading "N PRE AUDITS".
2. Read each card with the `.AuditInnerPanels` snippet (see Other Auths and Pre-Audits). The same flags and justifications are printed on the print preview (authorization section 7; voucher last pages).

### Read the financial summary of a voucher
1. Voucher nav → Finances → "Financial Summary". Read the four cards; click each "Show Details" for the detail tables (card contents: Financial Summary section).
2. The PAID stamp comment on Sign and Submit gives payment identifiers and the amount paid to the traveler.

### Print-preview a document
1. Open it as under Print preview ("Reached from"); confirm the PDF and wait as described there.
2. Read pages with screenshots, `computer scroll` and zoom. Close the tab, or navigate back if you opened it in your own tab.

### Read a voucher receipt and the stamp history
1. Voucher Review or Expenses page → View next to "N Receipt Attached" → `#view-attached-modal`; pick a file in "Attached File"; close with the X.
2. Sign and Submit: wait for the stamp rows, "Show Previous Stamp" if collapsed, read with the stamp snippet (it includes the pending row of an in-routing document).

### Read an earlier amendment version
1. Any page → nav "View Adjustments" → row "Original" (or an earlier A0n) → View (see Dialog "View Adjustments").
