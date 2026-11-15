// click_text.js: click a visible DTS control by exact label or CSS selector; labels that sign, commit or delete need {allow}.
// Inject once per tab with javascript_tool (it saves itself to sessionStorage); after a full page load re-arm
// with:  eval(sessionStorage.__dc)
//   dtsClick('Continue')                         exact visible text, aria-label or value
//   dtsClick('#btnSubmitContinue')               any CSS selector starting with # . [ or tag.class / tag#id / tag[attr]
//                                                (visible matches only; a '#id' with no visible match falls back to the
//                                                element with that id, hidden or not; ids with brackets/dots work as-is)
//   dtsClick('Expenses', {scope: '#flow-controller'})   limit to a region (left nav, a dialog, a card)
//   dtsClick('Options', {index: 2})              pick one of several matches (0-based)
//   dtsClick('From ', {prefix: true})            labels that start with the text (account-specific labels)
// <li> menu items and profile tabs: the helper clicks the inner <a>/<button>, which is what fires.
// Returns 'clicked: <label>', 'NOT FOUND', 'AMBIGUOUS: n matches', or 'REFUSED: …'.
// REFUSED = the matched element's text (value if it has none) or aria-label, or its title if all are empty, contains one
// of these whole words (selector matches included):
//   sign, submit, approve, certify: the user does these with CAC and PIN; {allow} only to open the Sign and Submit page.
//     #docStatus (signature box, or its label) and #signSubmitBtn are refused whatever their label, even with {allow}.
//   Reset Profile (#ResetProfile, its #dts-reset-profile-modal confirm, any "reset profile" label): always refused.
//   remove, cancel trip, log out: removing a document or cancelling a trip can't be undone; {allow} only on the user's
//     request, after checking the name in the confirmation dialog.
//   reserve, book, hold, purchase, tmc, send, delete, create amendment, cancel reservation(s): commits something (a
//     booking, a TMC request or email, a deletion, an amendment, cancelled reservations); pass {allow: '<exact label>'}
//     when the click is intended. Plain "Cancel" (dialog close) is not guarded.
//   A card's "Edit" that starts an adjustment (`a.adjustment-message-modal`, on submitted documents) and Manage
//     Adjustments (`a.adjustment-modal-link`): pass {allow} when an adjustment is intended. A draft's "Edit" is not guarded.
// Elements inside aria-hidden="true" (closed menus) count as hidden. A control's <label> text counts toward refusal.
// Generic labels such as group-authorization lodging "Select" and rental "Select Car" (which book there) are NOT guarded.
window.dtsClick = function (what, o = {}) {
  // Closed menus and dialogs keep their size but sit inside aria-hidden="true": treat those as hidden.
  const vis = e => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length) && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[aria-hidden="true"]');
  // A scope that matches several elements (e.g. [role=dialog]) resolves to the first VISIBLE one.
  const root = o.scope ? ([...document.querySelectorAll(o.scope)].find(vis) || document.querySelector(o.scope)) : document;
  if (!root) return 'NOT FOUND: scope ' + o.scope;
  const clean = s => String(s || '').replace(/\s+/g, ' ').trim();
  const SEL = 'a,button,input[type=button],input[type=submit],[role=button],[role=menuitem],[role=tab],[role=link],[onclick]';
  const bySel = sel => { try { return [...root.querySelectorAll(sel)].filter(vis); } catch (_) { return []; } };
  let els;
  if (/^([#.\[]|[a-z][a-z0-9]*[.#\[])/.test(what)) {
    els = bySel(what);
    const byId = !els.length && what[0] === '#' && document.getElementById(what.slice(1));
    if (byId && root.contains(byId)) els = [byId];
  } else {
    els = [...root.querySelectorAll(SEL)].filter(e => [e.innerText, e.value, e.getAttribute('aria-label')].some(t => o.prefix ? clean(t).startsWith(what) : clean(t) === clean(what)) && vis(e));
  }
  els = els.filter(e => !els.some(p => p !== e && p.contains(e) && p.matches('[role=menuitem]')) || e.matches('[role=menuitem]'));
  if (!els.length) return 'NOT FOUND: ' + what;
  if (els.length > 1 && o.index == null) return 'AMBIGUOUS: ' + els.length + ' matches for ' + what + ' (pass {index} or {scope})';
  let e = els[o.index || 0];
  if (!e) return 'NOT FOUND: index ' + o.index;
  // An input's label is its value; a <button>'s value is hidden form data, so value counts only when there is no text.
  const txt = clean(e.innerText), texts = [txt, txt ? '' : clean(e.value), clean(e.getAttribute('aria-label'))];
  const label = texts.find(Boolean) || clean(e.getAttribute('title'));
  // A checkbox's or icon button's visible <label> counts toward refusal too.
  const words = texts.join(' ') + ' ' + label + ' ' + [...(e.labels || [])].map(l => clean(l.innerText)).join(' ');
  // <li> menu items and profile tabs: the inner <a>/<button> is what fires; guard both it and the item.
  const t = (e.matches('[role=menuitem], li') && e.querySelector('a,button')) || e, is = sel => e.matches(sel) || t.matches(sel);
  const SIGN = '#docStatus, #signSubmitBtn, label[for=docStatus]'; // signature box and Submit Completed Document
  const NEVER = '#ResetProfile, #resetProfile, #dts-reset-profile-modal'; // Reset Profile unlinks the CAC from the profile
  if (is(NEVER) || e.querySelector(NEVER) || e.closest('#dts-reset-profile-modal') || /\breset profile\b/i.test(words))
    return 'REFUSED: "' + label + '" resets the profile (unlinks the CAC). Never clicked; no {allow} unlocks it.';
  if (is(SIGN) || e.querySelector(SIGN) || /\b(sign|submit|approve|certify)\b/i.test(words) && o.allow !== label)
    return 'REFUSED: "' + label + '" signs, submits, approves or certifies: the user does that with their CAC and PIN. Pass {allow} only to open the Sign and Submit page, never to submit.';
  if (/\b(remove|cancel trip|log ?out)\b/i.test(words) && o.allow !== label)
    return 'REFUSED: "' + label + '" removes something, cancels a trip or logs out. Removing a document or cancelling a trip can\'t be undone: only on the user\'s request, after checking the name in the confirmation dialog; then pass {allow: "' + label + '"}.';
  if (is('a.adjustment-message-modal, a.adjustment-modal-link') && o.allow !== label)
    return 'REFUSED: "' + label + '" starts an adjustment of a submitted document (the card "Edit" on anything but a draft, or Manage Adjustments). Use "View" to read it. If an adjustment is intended, pass {allow: "' + label + '"}.';
  if (/\b(reserve|book|hold|purchase|tmc|send|delete|create amendment|cancel reservations?)\b/i.test(words) && o.allow !== label)
    return 'REFUSED: "' + label + '" books, cancels reservations, sends (TMC request or email), deletes or starts an amendment. If that is intended, pass {allow: "' + label + '"}.';
  t.scrollIntoView({ block: 'center' });
  t.click();
  return 'clicked: ' + label;
};
sessionStorage.__dc = 'window.dtsClick=' + window.dtsClick.toString();
'dtsClick ready';
