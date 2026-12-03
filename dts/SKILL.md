---
name: dts
description: "Ground-truth map of the Defense Travel System (DTS, dtsproweb.defensetravel.osd.mil) and how to drive it with the claude-in-chrome browser tools: the traveler's pages, menus, dialogs, fields, option lists and flows. Use for ANY DTS work (authorizations, vouchers, local vouchers, flight/rail/lodging/rental-car reservations, expenses, per diem, accounting and LOAs, pre-audits, profile, document lookups, dashboard, distance calculator). Load whenever the user mentions DTS, a TDY trip document, a travel authorization or voucher, a TA number or the DTS dashboard, even without naming this skill, and before touching DTS in the browser. It describes the system, not travel regulations (JTR) or entitlements."
---

# DTS
Last verified: 2026-10-31 · For travelers (Permissions 0). Not mapped: amendments and adjustments (the "Create Amendment..." and "Manage Adjustments" dialogs, a submitted document's card "Edit", and after); on a TDY voucher, Edit Itinerary, GTCC transaction import, and SPP and advance requests. Map new pages per "When DTS changes".

## Safety lines
- Signing, approving and certifying are the user's (CAC and PIN): take the document as far as asked, then hand off. Never tick the signature box (`#docStatus`) or click "Submit Completed Document".
- Removing a document and "Cancel Trip..." can't be undone: only on the user's request. Match the card's name and status first; after the menu click, confirm the "Remove Document" dialog names the same document before Confirm (the Cancel Trip dialog is unmapped: read it the same way).
- `references/flows.md#What commits at each step` lists the controls that book or send. On a group authorization, lodging room "Select" and rental "Select Car" book at once with no confirm step (per the page script), and `dtsClick` doesn't refuse them.
- Save writes the permanent profile in My Profile, in the GTCC pop-up `#gtcc_modal`, and in the editor a create page's profile pop-up "Open Profile" opens. Opened anywhere else, that editor may write only the document copy (untested: `references/profile.md#Save a profile edit`).
- If the harness denies an action, that path is closed: don't reach the same result through another control, URL or script. Stop and tell the user.
- On a login page or CAC/PIN prompt, stop and ask the user to log in; never handle credentials. `/dts-app/privethics` (DoD Privacy and Ethics) is the standard login notice: click Accept without asking. Click Log Out only when the user asks; never click Reset Profile (hidden; unlinks the CAC from the profile).
- Don't copy personal data (SSN, account or card numbers, addresses, date of birth) into files or messages unless the task needs it. pageMap masks long numbers and emails, not names, dates or frequent-flyer numbers (printed unmasked on rental car Step 2): on the TSA Info page, rental car Step 2 and profile pop-ups scope reads to the controls you need, and on document pages, which hold hidden personal-data dialogs, scope `pageMap({hidden: true})` to a region. Attach only files the user provided.

## Driving DTS with the tools
1. Load the browser tools in one ToolSearch call: `tabs_context_mcp, tabs_create_mcp, tabs_close_mcp, navigate, javascript_tool, computer, find, browser_batch` (prefix `mcp__claude-in-chrome__`), plus `file_upload` for receipts. Open your own tab (`tabs_create_mcp`) and pass its `tabId` on every call (a `navigate` without one drives the group's first tab). Start at `https://dtsproweb.defensetravel.osd.mil/dts-app/pubsite/dashboard`, or at any non-document page's URL in `references/sitemap.md`.
2. Read `scripts/page_map.js` and `scripts/click_text.js`, then paste both full texts into one `javascript_tool` call (once per tab). Re-arm after every full page load (each `navigate`, any click that changes the URL): `if (!window.pageMap) eval(sessionStorage.__pm); if (!window.dtsClick) eval(sessionStorage.__dc);`
3. Read pages with `pageMap()` (`get_page_text` on a document page returns its hidden profile forms, not the visible page). `*` marks the selected option; a selected placeholder such as "No Preference" means nothing is set. `scope` takes a region, a dialog, one table or one control. Tables show their first 5 rows unless you pass `{rows: N}`; plain-text cells and instruction text print only with `{text: true}` (lines of 3+ characters). It lists the items of closed menus and accordions (inside `aria-hidden="true"`) as plain controls; `dtsClick` returns NOT FOUND for them until the menu is opened. Identical lines collapse into "xN", detaching values from their rows: for repeating rows (status rows, stamps, per-day tables) use `{dedupe: false}` or a short script. Prefer DOM reads to screenshots. pageMap masks digit runs of 7 or more (phones, card and account numbers): check a number you typed with the element's `.value`.
4. Click with `dtsClick('Exact label')` or `dtsClick('#id')` (selector forms and refused words in its header), never by screen coordinates. It returns REFUSED for labels that sign, submit, approve, certify, book or reserve, send (email, TMC requests), delete, remove, cancel a trip or reservations, create an amendment or log out (a control's `<label>` text counts), and for a submitted document's card "Edit" and "Manage Adjustments", which start an adjustment. Pass `{allow: '<label>'}` with the label the REFUSED message quotes (a control without text uses its value, e.g. "delete") when the task calls for that click; the Safety lines name the few clicks that also need the user's own request (on a sign or submit label, pass it only to open the Sign and Submit page). It treats anything inside `aria-hidden="true"` as hidden: if it returns NOT FOUND for a control you can see, its container may still carry that attribute; click it with `find` + `computer left_click` by ref. A click that loads a new page ends the `javascript_tool` call's page context: click in one call, `computer wait`, read in the next (a `javascript_tool` call sent while the page loads can hang until its 45 s timeout).
5. Type dates and autocomplete text with real keystrokes (DTS's jQuery widgets ignore scripted values). Dates: `find` the field → `computer triple_click` its ref → `computer type` → key `Tab`. Autocomplete: type, wait for the list, click the matching `.ui-autocomplete li.ui-menu-item`. Plain text inputs: type with real keystrokes, or set `.value` and dispatch bubbling `input` and `change` (some fields, e.g. `#description`, need both events). Set native selects by script: assign the option's `.value` (pageMap shows option text; the value often differs, e.g. "GOVCC-Individual" is `GOVCC`), dispatch a bubbling `change`, verify. If a scripted click does nothing, use `find` + `computer left_click` by ref; if `find` misses a field the page shows, focus it by script (`.focus()`) and type. Before any Save, re-read the fields you filled: typed text can be lost if the page reloads or another tab steals focus.
6. After server actions, wait until the "Please wait..." overlay (`#dts-processing` or `#dts-processing-modal`, whichever shows) is gone before reading.
7. The Chrome extension blanks results that look like query strings or secrets (`[BLOCKED: …]`). Return arrays of short strings; avoid `key=value` text and object keys containing "auth", "token" or "session". If one pageMap line is still blocked, read just that element's `innerText`.
8. `location.href` comes back blanked too: read `viewOnly` and `pageState` from the URL in the tool result's tab context. On Review pages key on `pageState`, not `page`. If an editable draft's URL shows `viewOnly=true` (can happen after cancelling Edit Itinerary), reload it with `viewOnly=false`.
9. If a tool reports "not connected", retry once. If calls keep failing with "Cannot access a chrome-extension:// URL of different extension", re-navigate the tab to its current URL (saved DTS data persists). A redirect to `www.defensetravel.osd.mil` with Chrome's "Privacy error" means DTS is down (the header System Status shows a warning): wait and retry; never click through the certificate warning.

## Text you type for the traveler
Justifications, comments to the AO and expense notes: one short sentence with only the facts the flag or field asks for (document, dates, reason), e.g. TRAVEL DATE OVERLAP: "Prior TDY <doc name> ended <date>; this TDY began the same day." Don't restate the flag, retell the trip or argue the entitlement.

## Where to look
All in `references/`; open only the file the task needs.

| You need | Read |
|---|---|
| Which page does what, URL patterns, how to reach a page | `sitemap.md` |
| Step-by-step paths across files (create, open, delete, search and book, read a document), plus an index of the area files' flows (edits) | `flows.md` |
| Which file holds a given option list (trip types, purposes, expense types, reason codes …) | `option-lists.md` |
| Dashboard, header, menus, document list, system status, message center, lookups (traveler, cross-org, routing chain), distance calculator | `shell-and-tools.md` |
| Traveler profile and the profile pop-ups | `profile.md` |
| Reading an existing document (view mode, print preview) | `document-view.md` |
| Creating an authorization: itinerary, trip details, review, other auths, pre-audits, sign page | `authorization-create.md` |
| Expenses, receipts and file uploads, per diem, accounting (LOAs) | `finances.md` |
| Flight and rail search | `reservations-air-rail.md` |
| Lodging and rental car search | `reservations-lodging-car.md` |
| Local vouchers, group authorizations, TDY vouchers (create from an authorization, what carries over, voucher pages and pre-audits) | `local-voucher-and-group.md` |

Common jobs:

| Job | Section |
|---|---|
| Open an existing document | `flows.md#Open an existing document` |
| Read a document's status, approval history or who holds it now | `flows.md#Flow 8` (stamps: `document-view.md#Sign and Submit (view mode, authorization and voucher)`) |
| Delete a document | `flows.md#Flow 9` |
| Create an authorization up to Sign and Submit | `flows.md#Flow 1` |
| Create a TDY voucher from an authorization up to Sign and Submit | `flows.md#Flow 10` |
| Search and book a flight / hotel / car / train | `flows.md#Flow 2` / `flows.md#Flow 3` / `flows.md#Flow 4` / `flows.md#Flow 5` |
| Add an expense or receipt | `finances.md#Add an expense (family A: standard, e.g. Taxi - TDY Area)`; `finances.md#Dialog: Attach Receipt / Attach Document (receipts)` |
| Edit per diem or meals | `finances.md#Per Diem page` ("Editing safely"); `finances.md#Mark meals provided` |
| Add an LOA | `finances.md#Add, split and remove an LOA` |
| Local voucher; group authorization | `flows.md#Flow 6`; `flows.md#Flow 7` |
| Distance between two places | `shell-and-tools.md#Run a distance calculation` |
| Edit the profile | `profile.md#Open the profile and find a given section (dashboard)`; `profile.md#Save a profile edit` |

## When DTS changes
If a handle in the references isn't found or a page looks different:
1. Run `pageMap({text: true})` and compare with the reference entry. Labels usually survive when ids change: try `dtsClick('<label>')` first.
2. No equivalent control after that read: stop and tell the user what changed.
3. If a control moved or was renamed, use the new handle. When the skill folder is writable and the change is lasting, update that reference entry and the file's "Last verified" date; otherwise report the change to the user. A page not in the references: map it in the same format (every control, where it leads, full option lists) and add it to `references/sitemap.md` under the same condition.
