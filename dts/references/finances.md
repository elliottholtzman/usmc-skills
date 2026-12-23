# Finances on an Editable Document: Expenses, Per Diem, Accounting
Last verified: 2026-10-31

Placeholders `<LOA label>`, `<org code>`, `<last4>` stand for account-specific values (LOA lists, CBA accounts, GTCC data): read them live.

Reach the pages from the document left nav `#flow-controller`, group `#finances-button` ("Finances"): `dtsClick('Expenses', {scope: '#flow-controller'})`, "Per Diem", "Accounting". All three page URLs take the query `?docId&rr&receipts&newDoc&roa&viewOnly&adjustMode`.

---

## Expenses page
URL: `/dts-app/MyExpenses/showExpenses`. Cards: `ul#expenses-list li.expenses-card`, each `#expenses-card-<expId>`. Adding or deleting an expense re-renders the list and removes the Add dialog's DOM nodes: re-query handles after each save. A read right after Add, Update or Delete can still show the old state: re-read after a second. A new draft with no lodging booked (lodging "Skip booking", or left-nav "Expenses" straight from Lodging Step 1) already shows one card, "Lodging (<city>, <ST>)": trip start through trip end, nights × locality lodging rate, paid "IBA", "Receipt required". Its amount follows the Per Diem lodging costs.

On a voucher, leaving Expenses while any expense lacks required documentation opens "Navigate Away?": "One or more expenses are missing the required documentation. You will not be able to sign this document. Are you sure you want to continue?" "Cancel" stays; "Confirm" leaves.

| Control | Handle | Does / opens |
|---|---|---|
| Sort By | `#expenses-sort-by-button` (custom list) | Re-sorts; options below |
| Add | `#add-expense-modal-button` | Opens the Add New dialog. A `find`-ref click sometimes does nothing: check `#add-expense` is visible, else retry with `dtsClick('#add-expense-modal-button')` |
| Import PDF | button "Import PDF" | Opens `#import-pdf-modal` |
| Card Options Menu | `#expenses-card-menu-button-<expId>` (`button.options-menu`, aria-label "Options Menu", no text) | Panel `#expenses-card-menu-list-<expId>` (`aria-hidden="true"` until open, so its items are NOT FOUND before). Expense cards: "Duplicate Expense" `li.js-duplicate-expense`, "Delete Expense" `li.js-delete-expense` (`li[role=menuitem]`, no inner link). Lodging card: "Edit Per Diem" (goes to the Per Diem page) |
| Card Details | `button.js-toggle-expenses-details` | Expands the card (`is-expanded`): tabs Info / Notes, attachments drop zone (text "Drag And Drop", link "browse", "+" button, hidden `input.js-add-image-file`), and the card's attachments (Attachments on a card) |
| Receipt icon (card header) | `.expenses-attachment-icon .js-attachment-icon` | Title "Receipt required" (lodging and EFT Return always; other types at $75.00 or more: a $50 ticket is not), class `expenses-requires-attachment-icon` while missing; "Receipt attached" (class `expenses-has-attachment-icon`); "Receipts not required for mileage expenses" (mileage types); or hidden |
| Expand All / Download All Attachments | buttons by label | Expand every card / download every attachment (a file download) |

Sort By options (* default): Date (Newest)* | Date (Oldest) | Has No Attachments | Name (A-Z) | Name (Z-A) | Amount (Highest) | Amount (Lowest) | Reservation Expenses | Non-reservation Expenses | Documents

### Saved-expense card
- Payment label: "IBA" (Method of Reimbursement = GTCC), "N/A EFT" (mileage, Personal), "EFT" (Personal; EFT Return).
- Expanded expense card, Info tab = the Add form's fields for that type, prefilled; its input ids carry the expense id `<n>`: `#expense-amount-<n>`, `#expense-date-<n>`, tickets `#ticket-date-<n>`, `#ticket-issued-date-<n>`. Ticket types add an "Expense Type" selector (`#expenses-type-<n>-input`, the 12 Ticketed Expenses types, "Clear Selection"); their Ticket Number, Ticket Value and Description have no id (`find` by label).
- Expanded lodging card = read-only month calendar, one amount per night ("Amounts reflect allowed per diem lodging costs.", "Previous Month" / "Next Month"). Edit lodging on the Per Diem page.

### Expense Summary box
"Reservation Expenses" (the lodging card), "Other Expenses" (everything else), "Total Expenses"; `$1,234.56` format (thousands separator).

### Dialog: Delete Expense?
1. `dtsClick('#expenses-card-menu-button-<expId>')` (`<expId>`: the suffix of the card's id), then `dtsClick('Delete Expense', {scope: '#expenses-card-<expId>', allow: 'Delete Expense'})`.
2. Dialog `#dialog` "Delete Expense?": "Are you sure you want to delete this expense?" (it doesn't name the expense: open it from the right card), "Cancel" / "Delete". `dtsClick('Delete', {scope: '#dialog', allow: 'Delete'})` deletes it: the card goes and the Expense Summary updates within 6 s, no overlay.
- The expense's attachments move to the unassigned pool (see Assign Documents).

---

## Dialog: Add New (expense entry)
Dialog `#popup-modal` → section `#add-expense` on the Expenses page. A card's "Duplicate Expense" opens it prefilled (same type, date, amount, method, notes); "Add" creates the copy.

| Control | Handle | Does / opens |
|---|---|---|
| Select Type | `#add-new-expense-input` inside `#add-new-expense` (placeholder "Type to filter") | Super-selector: click shows 14 categories; click a category to drill into its submenu (`[id="add-new-expense-dropdown<Key>"]`, each with a "Back" row); click a type to render its form in `#expenses-type-form`. Typing filters. "Clear Selection" (`.js-clear-super-selector`) appears once a type is chosen; choosing again replaces the form with no confirmation |
| Attach Receipt / Attach Document | button in `.form-group--attach-receipt-button` ("Attach Document" for document types) | Opens `#select-attachment` (Receipts) |
| View Attachments ( ) | `button.js-open-attachments-viewer`, hidden until a file is attached (count in parentheses) | Opens `#attachment-viewer` |
| Add | button "Add" in `.page-controls` | Validates: inline errors and stays open on failure; on success closes and adds the card |

### Categories and types (full list; 14 categories, 104 expense types + 5 document types)
Types split by where the cost happened: "- TDY Area" (around the TDY site) vs "- To/From Terminal". Taxi → "Taxi - TDY Area" / "Taxi - To/From Terminal"; parking → "Parking - TDY Area" / "Parking - At the Terminal"; car mileage → "Private Auto - At TDY Area" / "Private Auto - To/From Terminal" (miles typed; the Distance Calculator gives official mileage), "Private Auto - To/From TDY" (miles looked up from two locations).

Category (submenu key in parentheses, count). Every type name is exact. Submenu id = `add-new-expense-dropdown` + key; keys can contain spaces, so select by attribute (`[id="add-new-expense-dropdownRentar Car"]`) or `getElementById`, never `#…`. `[id^=add-new-expense-dropdown]` lists them all.

1. **Government Automobile** (Govt Auto, 4): GOV Auto - Fuel/Oil/Charging | GOV Auto - Insurance Traveling in Foreign Locations | GOV Auto - Parking Fees | GOVT Auto-Ferry Fares, Storage Fees, Guard Fees, and Repairs
2. **GTCC** (4): ATM Fees OCONUS Only Approved in Advance by O-6 level | Credit Card Surcharge up to 4% | Cross Border Processing Fee | Late Fee Due to No Personal Fault of the Traveler
3. **International Travel Expenses** (International, 6): Foreign Currency Conv Fees | International Drivers Permit Fees | International Entry/Exit Fees | International Guide Services/Driver | Interpreter Services | Passport/Visa Fees/Birth Certificate
4. **Lodging Expenses** (Lodging, 14): Dual Lodging (Lodging Retained While at Alt. Location) | Internet at Lodging Facility (Official Business) | Lodging - Tourism Tax | Lodging Airport Daytime | Lodging Cancellation Fee | Lodging Early Check-In Fee | Lodging International Date Line (IDL) | Lodging Late Check-Out Fee | Lodging No Show Fee (Requires Justification) | Lodging Resort Fees | Lodging Retained on Leave (Long Term TDY Only) | Lodging Safe Fee (When a Mandatory Charge) | Lodging Service Fee | Lodging Tax (CONUS/Non-Foreign) DO NOT USE FOREIGN LOCATION
5. **Mileage Expenses** (Mileage, 10): Other Mileage Rate POV - GOV Available & Authorized | Other Mileage Rate POV - IDT outside local comm distance | Other Mileage Rate POV - Medical Travel | Private Auto - At TDY Area | Private Auto - To/From TDY | Private Auto - To/From Terminal | Private Motorcycle - At TDY Area | Private Motorcycle - To/From TDY | Private Motorcycle - To/From Terminal | Private Plane
6. **Misc. Expenses Medical or Special Needs** (MISC, 6): Baggage Check-In Fee Curbside | Baggage Handling Tips for Traveler with a Disability | Breast Milk Shipment While on TDY | Extra Leg Room | Renting/Transporting Specialized Equipment e.g., Wheelchair | Specialized Services Provided by a Commercial Carrier
7. **Other Expenses** (Other, 19): Accompanied Baggage | Baggage - 1st Checked Bag | Baggage - Excess | Baggage Transfer Fee (Must Include Justification) | Conference Registration (NOT FOR TRAINING) | Driver (Vehicle Services) When Authorized/Approved by the AO | Energy Surcharge Fees | Extra Cost of a Paper Ticket Add-on Fee | Immunizations/Inoculations/Mandatory Disease Testing | Internet - In Flight (Official Business) | Military Guards - Meals Purchased Behalf Prisoner | Military Working Dog - Airfare | Military Working Dog - Cleaning Fees for Rental Car | Military Working Dog - Kennel Handle Fee | Military Working Dog - Lodging Fee | POV Tax/License Fees if Required by the State (Civ Emp Only) | Storage of Baggage or Property Used on Official Business | TDY Household Goods - Military | VAT Form (Exemption Certificate)
8. **POV Boat, Helicopter, and Airplane** (Other Trans, 6): Aero Club - Rental and Fees | Aircraft - Helicopter - Landing and Tie Down Fees | Aircraft - Helicopter - Parking | Boat - Docking Fees | Boat - Helicopter - Fuel | Boat - Helicopter - Oil
9. **Rental Car Expenses** (Rentar Car [sic], 4): Rental Car - Fuel/Charging | Rental Car - Terminal | Rental Car - To/From TDY | Rental Car - at TDY Area
10. **Ticketed Expenses** (Ticketed, 12): Airfare Cancellation Fee | Airline Ticket (CBA) | Airline Ticket (IBA) | Airline Ticket (Self-Procure) | Bus Ticket (CBA) | Bus Ticket (IBA) | Bus Ticket (Self-Procure) | TMC Fee (CBA) | TMC Fee (IBA) | Train Ticket (CBA) | Train Ticket (IBA) | Train Ticket (Self-Procure)
11. **Transportation Expenses** (Transportation, 10): Bridge, Road, or Tunnel Tolls (Not High Occ Toll Lanes) | Ferry Fees/Fares | Parking - At the Terminal | Parking - TDY Area | Public Transit-TDY Area Includes ALL forms of Public Transit | Public Transit-To/From Terminal ALL Forms of Public Transit | TNC Fares (Rideshare) - TDY Area | TNC Fares (Rideshare) - To/From Terminal | Taxi - TDY Area | Taxi - To/From Terminal
12. **Z-Financial Reconciliation used by DTA** (Financial, 5): $0.00 CBA Expense Reconciliation | Debt Collection (CCV) | Debt Over Collected (CCV) | EFT Return | GTCC EFT Return
13. **ZZ - Other Per Diem** (Other Per Diem, 4): IDL - Guam to Hawaii M&IE | IDL - In Transit Day M&IE | IN PLACE - AEA Lodging | OCONUS Incidental - AEA Lodging
14. **Documents** (5): Constructed Travel Worksheet (CTW) | Travel Authorization (Form 1610) | Memo | Other | Travel Orders

### Form families (all 109 types)
Common fields ("max n" = character limit):
- Expense Date: `#expense-date-new-modal`, MM/DD/YYYY, default = trip start.
- Expense Amount: `#expense-amount-new-modal`, free text, no default.
- Method of Reimbursement: button `#expenses-mor-button-new-modal` + custom list `.js-mor-dropdown li`, required. Standard types: `GTCC ending in **<last4>` (default, value `GOVCC`) | `Personal` (value `PERSONAL`). "Personal" shows the warning "Travel card policy requires cardholders to use the travel card for all official travel expenses." A method other than the default raises the pre-audit "DFLT PMT METHOD NOT SELECTED" (one per expense; needs a justification).
- Notes: textarea max 500; optional on expenses, required on documents. Non-ASCII characters are rejected.

| Family | Types | Fields in order (`*` = required) | Extras |
|---|---|---|---|
| **A. Standard** (69) | Categories 1-4, 6, 9, 11 (all); category 7 except Immunizations; "Airfare Cancellation Fee"; "IN PLACE - AEA Lodging"; "OCONUS Incidental - AEA Lodging" | Expense Date*, Expense Amount*, Method of Reimbursement*, Notes | |
| **A-PHI** (1) | Immunizations/Inoculations/Mandatory Disease Testing | Same as A | Alert: "Do not upload documents containing PHI." |
| **A-CTW** (6) | All of category 8 | Same as A | Alert: "This expense requires a Constructed Travel Worksheet to be submitted with this document." |
| **A-Personal** (7) | "$0.00 CBA Expense Reconciliation", "Debt Collection (CCV)", "Debt Over Collected (CCV)", "EFT Return", "GTCC EFT Return", "IDL - Guam to Hawaii M&IE", "IDL - In Transit Day M&IE" | Same as A, but Method of Reimbursement lists only "Personal" (default) | |
| **M-Loc** (3) | "Other Mileage Rate POV - GOV Available & Authorized", "Other Mileage Rate POV - IDT outside local comm distance", "Other Mileage Rate POV - Medical Travel" | Expense Date*, Start Location*, End Location*, miles (read-only) × rate = cost (read-only), Method of Reimbursement* (only "Personal"), Notes | See Distance lookup |
| **M-Loc-CTW** (2) | "Private Auto - To/From TDY", "Private Motorcycle - To/From TDY" | Same as M-Loc | Alert: "Requires a Constructed Travel Worksheet when mileage exceeds 400 one-way/800 roundtrip." |
| **M-Manual** (4) | "Private Auto - At TDY Area", "Private Auto - To/From Terminal", "Private Motorcycle - At TDY Area", "Private Motorcycle - To/From Terminal" | Expense Date*, miles (editable, default 0, max 10), × rate = cost (read-only), Method of Reimbursement* (only "Personal"), Notes | Miles 0 → "Please enter a valid mileage cost." |
| **M-Plane** (1) | "Private Plane" | Same as M-Manual | Same CTW alert as A-CTW |
| **T-CBA** (4) | "Airline Ticket (CBA)", "Bus Ticket (CBA)", "TMC Fee (CBA)", "Train Ticket (CBA)" | Expense Amount*, Description* (textarea max 45, default = type name), Ticket Number* (max 30, must be unique; left blank it errors "This ticket number already exists. Please enter a unique ticket number"), Ticket Value* (max 10), Ticket Date* (`#ticket-date-new-modal`, the date the ticket was issued, default trip start), Issued Date (`#ticket-issued-date-new-modal`, optional, the date it was invoiced, default trip start), CBA Account* (`#expenses-cba-button-new-modal`), Notes | No Expense Date, no Method of Reimbursement. CBA Account is disabled and empty when the profile has no CBA account (error "CBA is required"), so the expense cannot be saved |
| **T-IBA** (7) | "Airline Ticket (IBA)", "Airline Ticket (Self-Procure)", "Bus Ticket (IBA)", "Bus Ticket (Self-Procure)", "TMC Fee (IBA)", "Train Ticket (IBA)", "Train Ticket (Self-Procure)" | Same as T-CBA without CBA Account | Saved card shows "IBA" |
| **D. Document** (4) | "Constructed Travel Worksheet (CTW)", "Travel Authorization (Form 1610)", "Memo", "Travel Orders" | Submit Date (`#expense-date-new-modal`, default trip start, on a voucher today; not required), Notes* (max 500) | "Attach Document" instead of "Attach Receipt"; a file is mandatory (Add with nothing errors "Please select one or more files to attach"). Saved card: type name, date, no amount |
| **D-Other** (1) | "Other" | Document Name* (max 26), Submit Date, Notes* | As D |

### Currency Converter (link under Expense Amount; also on Per Diem dialog)
Link "Currency Converter" (`button.js-currency-converter`) opens an inline popover `.modern-currency-converter-form`: amount `.js-modern-currency-converter-value`, combobox `#modern-currency-converter-new-input` (about 438 currencies, type to filter), result "= $X U.S. Dollars", "Insert" (`.js-insert`, disabled until a rate loads). "Insert" writes the converted dollars into Expense Amount and closes the popover. Enter currency and amount with real keystrokes: scripted events leave the rate at 1:1 and Insert disabled.

### Distance lookup (M-Loc and M-Loc-CTW types)
1. Start Location `#starting-location-far-new-modal-input` and End Location `#ending-location-far-new-modal-input` (max 50) are super-selector autocompletes. Type a city or zip (3+ letters), wait about 2 s; options read "<zip> <City>, <ST>, <County>". Click one option per field: `.selector-option` inside `#starting-location-far-new-modal` / `#ending-location-far-new-modal`. Scripted typing also works here: set `.value`, dispatch `input`/`keyup`, wait, then click the option.
2. With both chosen, DTS fills miles (`#miles-new-modal`, read-only) and cost (`#miles-cost-new-modal` = miles × rate) from a server lookup. Allow 2-3 s.

---

## Dialog: Attach Receipt / Attach Document (receipts)
Panels of `#popup-modal`: `#select-attachment` (title "Attach Receipt" for expense types, "Attach Document" for document types), `#attachment-cropper`, `#attachment-viewer`, `#attach-document`, `#attach-image`. The class on `#popup-modal-content` names the panel showing: `page-0` form (`page-0 attach-image` for a card's image), `page-1` select, `page-2` cropper, `page-3` viewer. Each step takes about 1 s.

**Uploading a file (read first).** Attach only files the user provided; a renamed copy of one is fine (the filename rule may require it).
- Filename limit: 48 characters or fewer, no special characters. DTS rejects a name that breaks either rule with "Filename can't contain special characters or be more than 48 characters long". Count the whole name including the extension, and rename locally to letters, digits, hyphens and underscores before uploading; DTS doesn't list which characters it rejects ("$" passes). Import PDF has the same rule.
- Don't click "Browse", "browse" or "+": they open the OS file picker. `find` the hidden file input (it returns a ref) and pass the ref to the claude-in-chrome `file_upload` tool.
- `#js-attach-as-pdf` "Retain as PDF (e.g., CTW, Digitally Signed PDFs)" appears once a PDF is chosen, usually unticked (it can come ticked, e.g. for a PDF on a Travel Orders entry: read it). Unticked, DTS converts PDF pages to images, which flattens a digital (CAC) signature; ticked, the file stays a PDF. Tick it for a CTW or a digitally signed PDF; other files can stay unticked.
- The "Attachments (N)" count is PAGES, not files.

### Receipt on a new expense (Add New dialog)
1. Pick the type and fill the form, then "Attach Receipt" (document types: "Attach Document") → `#select-attachment`.
2. `find` its input `#select-attachment input.js-browse-file-target` (`find` names it "Browse") → `file_upload`. "Select" enables.
3. "Select". A PDF (Retain as PDF on or off) skips the cropper: back on the form, "View Attachments (1)" shows. An image opens `#attachment-cropper` (Rotate, Zoom, Panning, Back, Attach): `dtsClick('Attach', {scope: '#attachment-cropper'})` returns to the form.
4. "Add" saves the expense with its receipt.

### Receipt on an existing card
1. Expand only that card ("Details"), `find` its hidden `input.js-add-image-file` (every card has one, lodging included; one file, `.jpg .jpeg .png .bmp .gif .tif .pdf`) → `file_upload`.
2. A PDF opens panel `#attach-document`, titled "Attach Document" even for an expense: `#attach-file-name` (prefilled), `#js-attach-as-pdf`, "Close", "Attach" (`.js-select-file`). `dtsClick('Attach', {scope: '#attach-document'})` saves it at once (no overlay, no Update).
3. An image opens panel `section#attach-image`, titled "Attach Receipt" (not `#attachment-cropper`): Disable Panning Mode, Rotate Left/Right, Zoom In/Out, "Close", "Attach" (`button.expenses-attach-receipt__attachButton`); no filename field, no Retain as PDF. `dtsClick('Attach', {scope: '#attach-image'})` saves it at once.
The card then shows "Attachments (N)" and the "Receipt attached" icon.

### Attachments on a card
- Expanded card: "Attachments (N)", "Download Attachments" (a file download), Rotate, Zoom, "Delete Document" (`button.js-remove-image`), "Add".
- `#attachment-viewer` "View Attached Receipts": from "View Attachments ( )" in the Add New dialog (the card's "Attachment (N)" tab `.js-attachment-tab` is hidden at desktop width). A file kept as PDF shows a PDF icon, "Image Preview Not Available" and only "Delete Document".
- Delete one: "Delete Document" (expand only that card, or scope to it; `{allow: 'Delete Document'}`) opens `#dialog` "Delete Attachment" ("Are you sure you want to delete this attachment?", Cancel / Delete) → `dtsClick('Delete', {scope: '#dialog', allow: 'Delete'})`.

### Dialog: Import PDF
`#import-pdf-modal`, from "Import PDF": stages a PDF's pages on the server, then attaches them to a new or existing expense/document. For one receipt on an existing card, the card's file input (above) is simpler.
1. `find` `#file-to-upload` (`accept=application/pdf`; `#upload-button` opens the OS picker) → `file_upload` → `#select-pdf` (disabled until a PDF is chosen); "Importing pages from PDF..." while it stages.
2. `#import-pdf-modal-2`: tick pages (`[name=image]`) or `#select-all-pages`, "Next".
3. `#import-pdf-modal-3`: `#add-new-expense-input` lists "Attach to Existing" / "Create New"; choose, then "Attach". "Attach to Existing" can hang on "Attaching pages to expense..." (2+ min): reload. Poll with short calls (a `javascript_tool` call times out at 45 s).
Staged pages stay on the server until assigned (see Assign Documents).

### Assign Documents (unassigned pages)
Pages staged by Import PDF, or left by deleting an expense that had attachments, wait in a pool; the Expenses page shows "You have uploaded documents waiting to be assigned. Assign documents now." until none remain.
- The link opens "Assign Documents" `#assign-documents-modal`: "All pages" checkbox, "Grid View", page thumbnails each with a checkbox and a trash icon, "Next" → `#assign-documents-modal-2`, "Assign".
- Assigning to an existing expense can fail with `.js-expense-server-error` "The <type> expense is expired as of <date>". "Create New" works: expense type, amount, "Assign" → "Attached", "Done"; a new card with the receipt appears.
- A thumbnail's trash icon opens "Delete Attachment" ("Are you sure you want to delete this document?", Cancel / Delete). The thumbnail stays until the dialog is closed and the page reloaded; then the banner is gone if the pool is empty.

---

## Per Diem page
URL: `/dts-app/PerDiem/showPerDiem`.

**Editing safely (read first):**
- Open the Adjust Per Diem Amounts dialog from a row's menu → "Edit", `dtsClick('Location Group Actions Menu', {index: n})` (n = the row's 0-based position in the table; a row can instead read "Location Day Actions Menu" (seen on a voucher), with the same Edit and Reset...), then `dtsClick('button.edit-entitlement-group')` (dtsClick matches only visible elements: the open menu's Edit). That loads the row's real values (lodging, locality, reimbursement); then set `#config-date-range-calendar` to the day(s) you want. Opened any other way (the "Adjust Per Diem Amounts" button, or picking a range first) it can load blanks (lodging $0.00, locality $0.00, reimbursement empty), and saving would zero the lodging.
- Before "Save Adjustments", re-read lodging cost, locality and reimbursement. Blank means a bad open: Cancel and reopen from the row's Edit. A range typed over days with different settings keeps the FIRST day's values (meal radio, lodging cost, reimbursement, M&IE), with no blank and no error. Save writes them to every day in the range, replacing per-day lodging costs, meal deductions and codes: OMLS, SPEC and Field Conditions days silently reset to Full Rate. When days need different values (meals provided on some days, different nightly costs), edit one day or group row at a time, and redo per-day edits after a range Save.
- To edit one day grouped with others (e.g. 04/06 inside 04/06–04/07), use that group row's Edit and narrow the range.
- Set the range by typing: focus `#config-date-range-calendar`, select its text, type "MM/DD/YYYY - MM/DD/YYYY" with real keystrokes (one day: the same date twice), press Tab; DTS accepts the range. Rows show dates without the year (e.g. 04/06-04/08): take the year from the trip dates. The two-month calendar ignores scripted clicks and `find` may not return its day cells. Never click it by screen coordinates.
- The meal radios share `[name=optradio]` with hidden Male/Female radios: set meals by id (e.g. `#meal-full-rate`, `#meal-tdy-government`).
- After a save, grouped rows can split apart or merge (neighbouring ranges with identical settings become one row): re-read the rows before opening the next row menu.

| Control | Handle | Does / opens |
|---|---|---|
| Adjust Per Diem Amounts | button "Adjust Per Diem Amounts" | Opens `#per-diem-modal-window` with the whole trip range preselected (unsafe start, see above) |
| Reset all adjustments | link "Reset all adjustments" | Opens `#reset-all-confirm-modal` (`#reset-all-button` "Reset All") |
| Group similar days | `#group-similar-days-icon`, default on | On: consecutive identical days merge. Off: one row per date |
| Row menu | link aria "Location Group Actions Menu" (one per row; or "Location Day Actions Menu") | "Edit" (`button.edit-entitlement-group`), "Reset..." (`button.reset-entitlement-group`; opens `#reset-one-confirm-modal`, button `#reset-one-button` "Reset ...") |

- Both resets "cannot be undone" and return rows to defaults.
- One table per location, "TDY: <LOCATION> (<N> days)" (N counts the first and last day; lodging nights = N − 1). Columns: DATE | LODGING COST | LODGING ALLOWED | M&IE ALLOWED. The date cell shows "First Day"/"Last Day" badges ("First Day IDL West" / "Last Day IDL East" on International Date Line trips) and, after edits, "Code: MEAL" / "ACTL" / "OMLS" / "SPEC" and meal letters B, L, D. Expanded rows (chevron, "Expand all") add MEALS, DUTY CONDITIONS, OTHER ENTITLEMENTS, reimbursement and "Locality Rate: $X".
- First and last day M&IE = 75% of the M&IE locality rate; last day lodging $0.00, and the first day's too on IDL trips ("First Day IDL West").
- A trip across October 1 has no fiscal-year break here: rows keep grouping at the same rates, which change only where the locality rate does.
- Totals box "PER DIEM SUMMARY": "Total Lodging Cost", "Total Lodging Allowed", "Total M&IE Allowed".

### Dialog: Adjust Per Diem Amounts
Dialog `#per-diem-modal-window` (scrolling body `.per-diem-modal-panel`). Open it from a row menu → "Edit" (see Editing safely).

| Control | Handle | Does / opens |
|---|---|---|
| Adjustment Date Range* | `#config-date-range-calendar` | Set by typing (see Editing safely). A typed range over mixed days keeps the first day's values |
| LODGING COST (Locality rate: $X) | `#lodging-cost-value` (+ "Currency Converter" link) | Cost per night for every day in the range; may exceed the locality rate with no warning (LODGING ALLOWED stays capped unless ACTL) |
| M&IE COST (Locality rate: $X) | static text (+ "Currency Converter" link) | Calculated; not live while checking meals; refreshed after Save |
| Save Adjustments | `#save-per-diem-changes` | Saves, shows "Please wait...", re-renders the table; also recalculates the PER DIEM SUMMARY, the "Lodging (<location>)" expense card and the Accounting allocations |

**Meals:**

| Option | Handle | Does |
|---|---|---|
| Receive Full Meal Rate | `#meal-full-rate` (default) | Clears meal deductions |
| Meals Available at TDY Location | `#meal-tdy-location` | Reveals checkboxes `#meal-tdy-location-breakfast`, `-lunch`, `-dinner`. Can be disabled depending on the day and other choices |
| Government Meals Provided at TDY Location | `#meal-tdy-government` | Reveals `#meal-tdy-government-breakfast`, `-lunch`, `-dinner` |
| Occasional Meals Required | `#meal-occasional` | Disabled until Duty Condition Field Conditions or Group Travel is ticked. Reveals "Meal Cost" `#meal-occasional-cost` (default 0). Save (no dialog): row "Code: OMLS", M&IE = the meal cost (lodging $0.00 / $0.00 came from Field Conditions) |
| Special Meal Rate | `#meal-special-rate` | Reveals `#meal-special-rate-cost` (default 0); `#certify-meals` and "Reset defaults" stay hidden. Save (no dialog): row "Code: SPEC", lodging unchanged, M&IE = the cost; on the first travel day a cost of 0 or 0.01 left M&IE at 75% of the locality rate unless In Place Travel (`#entitlements-in-place`) is also ticked: with both, a cost of 0 gives M&IE $0.00 and keeps the lodging |

**Duty Conditions** (10 checkboxes, unchecked by default): `#duty-field-conditions` Field Conditions (ticks and locks Quarters Available, sets Lodging Cost 0, enables Occasional Meals) | `#duty-quarters-available` Quarters Available (disables Adverse Effects) | `#duty-adverse-effects` Adverse Effects (Commercial Qtrs) | `#duty-group-travel` Group Travel (enables Occasional Meals) | `#duty-inactive-training` Inactive Duty Training (Local) (enables "Non-duty Days (no per diem)") | `#duty-essential-messing` Essential Unit Messing | `#duty-permissive-tdy` Permissive TDY (hidden at open) | `#duty-aboard-vessel` Aboard a U.S. Vessel | `#duty-hospital-stay` Hospital Stay | `#duty-trip-home` Authorized Trip Home
- Training Type select `#duty-training-type`: Select* | Annual training | Active duty training | Inactive duty training to a non-local area.
- Hidden radio group "Quarters and Meals Available" (what reveals it is unknown): `#duty-quarters` "Quarters" | `#duty-quarters-meals` "Quarters and Meals Available" | `#duty-quarters-commercial` "Commercial Qtrs".

**Other Entitlements** (9 checkboxes): `#entitlements-allowed-leave` Allowed Leave (no per diem) | `#entitlements-sick-leave-npd` Sick Leave (no per diem) (disabled at open) | `#entitlements-sick-leave` Sick Leave (disabled at open) | `#entitlements-duty-days` Duty Days (no per diem) | `#entitlements-non-duty-days` Non-duty Days (no per diem) (disabled at open) | `#entitlements-authorized-delay` Authorized Delay (disabled at open) | `#entitlements-actual-cost` Actual Lodging Cost (over per diem) | `#entitlements-oconus` OCONUS Incidental Amount (reduced rate) (disabled at open) | `#entitlements-in-place` In Place Travel (receive full per diem) (disabled at open)
- Duty Days (no per diem), code DUTY, zeroes lodging and M&IE for the day; on the first day it also moves the 75% M&IE to the next day. Unticking it resets `#lodging-cost-value` to the locality rate: retype the cost before Save.
- Which entitlements start disabled depends on the trip and document (on an OCONUS voucher Authorized Delay and OCONUS Incidental Amount are enabled).
- Allowed Leave reveals Leave Type radios `#entitlements-annual-leave` "Annual" / `#entitlements-other-leave` "Other" and Number of Hours `#entitlements-leave-hours` (1-24, default 8). It disables Training Type, Actual Lodging Cost and Adverse Effects. The Sick Leave rows have the same radios plus `#sick-leave-npd-hours` / `#sick-leave-hours` (1-24, default 8).
- Actual Lodging Cost (code ACTL) shows the note "Actual lodging costs are limited to: $X ... (Maximum per diem amount * 300%) - M&IE amount". Checked: LODGING ALLOWED = the entered cost and the row shows "Code: ACTL"; otherwise LODGING ALLOWED is capped at the locality rate. Unticking it resets `#lodging-cost-value` to the locality rate: retype the cost before Save.
- An ACTL range raises the pre-audits "ACTUALS EXPENSE" ("ACTUAL EXPENSE ALLOWANCE REQUESTED.") and, on a voucher whose authorization didn't authorize actuals, one "ACTUALS AUTHORIZED" flag per day ("ACTUALS NOT AUTHORIZED - <date> ACTL"). Removing the entitlement clears them all.

**Expense Details:** `#expense-lodging-reimbursement` "Method of Reimbursement*" [GOVCC-Individual (default, value `GOVCC`) | Personal], blank after a bad open.

**Validation:** "An Error Has Occurred" (`#dts-legacy-error-modal`, button "Close") lists "* Meals selection is required" and "* Method of Reimbursement selection is required". It fires on Save when no meal radio or lodging reimbursement is chosen (a range that loaded blank). Fix: choose one meal radio for the whole range (e.g. "Receive Full Meal Rate"), set `#expense-lodging-reimbursement` by value, Save again.

---

## Accounting page
URL: `/dts-app/MyAccounting/showAccounting`. Advance and SPP controls appear only for trips over 45 days. The "Lines of Accounting (LOA)" rows show ACCOUNTING LABEL and ORGANIZATION truncated with "...".

| Control | Handle | Does / opens |
|---|---|---|
| Add LOA | button "Add LOA" | Opens the LOA picker |
| LOA Menu (one per LOA row) | button aria "LOA Menu <LOA label>" (`.dropdown-toggle.tooltip-button`) | Items "Edit" (`a.edit-loa`), "Remove" (`a.remove-loa`). The `<li>` wrappers do nothing: click the inner `<a>` |
| Edit LOA Allocations | link, only with 2+ LOAs | Opens "Allocate Lines of Accounting" |

### LOA picker (opened by "Add LOA")
A drill-down menu inside the "Add LOA" dropdown: `.dropdown-menu:has(#search-loa-box)`.
1. Top level: the search box `#search-loa-box` (aria "Search LOA"), then rows "From <org code>" (the traveler's own organization), "Shared LOA", "Cross Org LOA".
2. A row opens its list of LOA links "<FY> <accounting label> (<org>)" with a "Back" link ("Shared LOA" lists other organizations' LOAs). Typing in `#search-loa-box` at any level filters all lists into one flat list. Escape closes the dropdown without adding anything.
3. Read the labels with pageMap first (they are account-specific), then click by prefix, scoped to the menu: `dtsClick('From ', {prefix: true, scope: '.dropdown-menu:has(#search-loa-box)'})`, then the LOA link the same way with its label start.
4. Clicking an LOA link adds the LOA to the document at once; the page updates after about 3 s. No save step. If nothing changes, give the link a real click (`find` → `computer left_click` its ref).

### Allocations block
- One LOA: green alert "This trip is 100% allocated to <LOA label>" and a "Hide Details" table CATEGORY | ALLOWED | ACTUAL plus "Sub Total".
- Allocation categories (only those with expenses): Airline Ticket (IBA) → "COM. CARR.-I"; EFT Return → "EFT RETURN"; mileage types → "MILEAGE"; Breast Milk → "MISC"; Immunizations → "OTHER"; Boat - Docking Fees → "OTHER TRANS"; Taxi → "TRANSPORT"; GTCC fees → "GTCC"; lodging card → "LODGING"; per diem → "M&IE".
- 2+ LOAs: info alert "Ensure All LOA's are allocated"; after allocating, a green alert names the method ("Allocated by Category", "Allocated by Percentage") and the detail table has one column group per LOA; an LOA with no allocations shows the warning "This LOA has no allocations". Adding the second LOA defaults the method to Category with every category on the first LOA.
- Fiscal-year crossover (trip spans October 1): one LOA per fiscal year (labels start with the 2-digit FY) and the alert "Allocated by Fiscal Year Auto This trip involves a fiscal year crossover and will be automatically allocated…". Each LOA block shows "Date Range:" (trip start–09/30, then 10/01–trip end) and its categories as text lines ("Category:" / "Allowed Amount:" / "Actual Amount:"), not a table.

### Dialog: Allocate Lines of Accounting
Dialog `.modal.accounting-modal.allocation-modal`, from "Edit LOA Allocations". `#allocationMethodSelect` "Allocation Method*" switches the panel below; "Save" saves method and allocations, closes and updates the block.

Allocation Method options (value = label): CATEGORY = Category* (default) | DATE = Date | CATEGORY_AND_DATE = Category and Date | PERCENTAGE = Percentage | SPECIFIC_EXPENSE = Specific Expense | FISCAL_YEAR_AUTO = Fiscal Year Auto.

Panels (one per method):
- Category: a select per expense category present, `#allocation_category_<n>`, each listing the LOAs; default = first LOA.
- Date: a date-range input per LOA, `#date_range_<n>` ("Format: MM/DD/YYYY hyphen MM/DD/YYYY"), "Total: $x" per LOA.
- Category and Date: repeating rows: Expense Category `#catdate_expense_category_<n>` [Select* | LODGING | EFT RETURN | MILEAGE | COM. CARR.-I | M&IE | TRANSPORT | OTHER TRANS | MISC | OTHER | ALL], Date Range `#catdate_date_range_<n>`, line of accounting `#catdate_loa_<n>` [Select* | LOAs…], remove icon (aria "Remove Allocation"), "Show Details", "Total Amount", link "Add Another".
- Percentage: a number input per LOA `#percentage_<n>` (default 0, labelled "<LOA label> allocate by percentage") and read-only `#percentage-not-allocated-id` "Percentage Not Allocated" (starts 100). The red note "Must be allocated 100%" stays visible even when the split is complete: "Percentage Not Allocated" at 0 is the real check, and Save works. Save with nothing allocated (every input 0) keeps the dialog open.
- Specific Expense: per date, each expense ("Category: <CAT>Cost: $x Ticket Number: <n>") with a radio per LOA (`[name=loa_<day>_<expense>]`, default first LOA); read-only `[name=specificNotAllocated]` "Specific Expenses Not Allocated".
- Fiscal Year Auto: only a notice that a fiscal-year crossover is allocated automatically (shown for any trip when chosen).

### Dialog: Edit LOA
`.modal.accounting-modal` "Edit LOA", from LOA Menu → "Edit". Read-only header (Organization, Format Map, Accounting Label); one required input per accounting-line segment labelled "<NAME> field: Length <n>" (the set depends on the format map; some are pre-filled read-only); read-only `#sdn` "SDN". Footer: link "Cancel", button "Save" (modifies the LOA; untested).

### Dialog: Remove LOA confirmation
`#dts-confirmation-modal` "Confirm": warns that DTS reassigns the removed LOA's expenses to a remaining LOA (check and reallocate). Buttons: link "Cancel", button "Ok". It doesn't name the LOA. Removing the second LOA returns the page to one LOA at 100%.

### Accounting Summary
"Expense Summary" (Non-Reimbursable, Reimbursable, Total Expenses), "Disbursement Summary" (Advances Paid, SPP Paid, Total Prior Payments), "Calculated Trip Cost" (Allowed, Actual). Totals include lodging, M&IE and every expense. No thousands separator here (`$1234.56`), unlike the Expenses page.

---

## Flows

### Add an expense (family A: standard, e.g. Taxi - TDY Area)
1. Expenses: `#add-expense-modal-button` → Add New dialog.
2. Click `#add-new-expense-input`, then pick the type (a taxi to or from an airport or other terminal is "Taxi - To/From Terminal"). `dtsClick` does not reach the list items. Script: all types sit flat in the DOM, so no drill-down is needed: `[...document.querySelectorAll('#add-new-expense .selector-option')].find(o => o.innerText.trim() === 'Taxi - TDY Area').click()`. Or click `li.selector-option` inside `[id="add-new-expense-dropdown<Key>"]`, or type to filter with real keystrokes.
3. Set `#expense-amount-new-modal` (e.g. 25.00). Expense Date (default trip start), Method of Reimbursement (default GTCC) and Notes as needed.
4. `dtsClick('Add', {scope: '#add-expense'})` (the page's own Add button also reads "Add") → dialog closes, card appears, Expense Summary updates. Add saves the expense to the draft; the Expenses page has no separate Save.
Other families: same steps with that family's fields. Map the form with `pageMap({scope: '#expenses-type-form'})`, not `#add-expense` (that prints about 140 lines of hidden type lists). Mileage with locations: choose both locations (Distance lookup), then Add. Manual mileage: type miles; the cost fills only after Tab leaves the miles field. Tickets: Description, Ticket Number (unique), Ticket Value, Expense Amount.

### Edit an expense
1. Card → "Details" → tab "Info".
2. Amount: inside that card, read the `[id^=expense-amount-]` input's id (suffix = expense id) with a short script, focus and select it by script, type with real keystrokes (`find` can return the Expense Date field instead). Verify the value. "Cancel" and "Update" appear once a field changes.
3. "Update" saves: card collapses, header and Expense Summary refresh. "Cancel" reverts. One Update saves Info and Notes tab edits together.

### Enter a lodging cost for one night
1. Per Diem → the night's row menu → "Edit" (see Editing safely; narrow the range to that night).
2. Set `#lodging-cost-value` (e.g. 250). To allow the full amount, tick "Actual Lodging Cost (over per diem)" (`#entitlements-actual-cost`) before saving.
3. "Save Adjustments" → row shows LODGING COST $250.00 and LODGING ALLOWED capped at the locality rate (the full $250.00 with ACTL).

### Enter a lodging cost for all nights
1. Per Diem → the FIRST row's menu → "Edit" (loads real values; see Editing safely).
2. `#config-date-range-calendar` → type "<first night> - <last night with lodging>" (the departure day has no lodging) with real keystrokes, Tab.
3. The range keeps the first day's meal radio and reimbursement; check both (blank: choose `#meal-full-rate` and set `#expense-lodging-reimbursement` to `GOVCC`, or Save errors, see Validation). Save writes the meal choice to every day in the range, clearing meal deductions and resetting OMLS, SPEC and Field Conditions days to Full Rate: run this flow before Mark meals provided and other per-day edits, or redo them after.
4. Set `#lodging-cost-value` (e.g. 200) → "Save Adjustments" → "Total Lodging Cost" = nights × cost. "Total Lodging Allowed" stays capped at nights × locality rate unless ACTL is ticked.

### Mark meals provided
1. Per Diem → row menu → "Edit" (see Editing safely; narrow the range to the day(s)).
2. "Government Meals Provided at TDY Location" (`#meal-tdy-government`) → tick Breakfast / Lunch / Dinner (`#meal-tdy-government-breakfast` etc.).
3. "Save Adjustments" → row shows "Code: MEAL" and letters B/L/D; M&IE ALLOWED reduced.
Undo: row menu → "Reset..." → "Reset ..." (returns that row to defaults), or "Reset all adjustments" → "Reset All".

### Add, split and remove an LOA
1. Accounting → "Add LOA" → pick an LOA link (see LOA picker). It appears with "This trip is 100% allocated to <LOA label>".
2. Add a second LOA the same way; Allocations now show "Ensure All LOA's are allocated".
3. "Edit LOA Allocations" → `#allocationMethodSelect` value `PERCENTAGE` ("Percentage") → enter 60 and 40 in `#percentage_0`, `#percentage_1` ("Percentage Not Allocated" → 0) → "Save". The block shows "Allocated by Percentage" with per-LOA columns.
4. Remove: the confirm dialog doesn't name the LOA, so start from the right row. Open that row's LOA Menu and click that row's own `a.remove-loa` (every row has one, so `document.querySelector` gets the first; `dtsClick` needs `{allow: 'Remove'}`), then "Ok". Expenses move to the remaining LOA (100%).

---

## Untested
- Saving a D-Other ("Other") document and T-CBA tickets (CBA Account options unknown).
- Currency Converter "Insert" with a live rate typed by real keystrokes.
- Lodging cost above the ACTL cap.
- Trips over 45 days (advances, SPP); whether trips with air or rental legs list other expense types.
- What Duty Conditions other than Field Conditions do to the rates.
