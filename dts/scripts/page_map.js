// page_map.js: one-line-per-control text inventory of the current DTS page.
// Inject the whole file once per tab with javascript_tool (it saves itself to sessionStorage); after a full page
// load re-arm with:  eval(sessionStorage.__pm)
//   pageMap()                                    visible elements only, site chrome skipped
//   pageMap({scope: '.modal.show', text: true, rows: 3})
// Options: scope (element, or CSS selector: first visible match, else first match), chrome (include header/footer/nav),
//   hidden (include invisible elements), raw (skip redaction), text (include short instruction text of 3+ characters), textMax (cut text
//   lines at N chars, default 160), rows (table rows to expand, default 5), max (line cap, default 400), dedupe:false
//   (keep repeated lines in order instead of collapsing them to 'xN').
// Lines: "## " section heading, "=== DIALOG" open dialog, "! " alert/validation text, "· " text (text:true), otherwise
//   control type, "label", handle (#id or [name=]), state. Link targets print as path + query parameter names only.
window.pageMap = function (o = {}) {
  const vis = e => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length) && getComputedStyle(e).visibility !== 'hidden';
  const root = !o.scope ? document.body : typeof o.scope !== 'string' ? o.scope
    : [...document.querySelectorAll(o.scope)].find(vis) || document.querySelector(o.scope);
  if (!root) return ['scope not found: ' + o.scope];
  const max = o.max || 400, rowsToShow = o.rows == null ? 5 : o.rows;
  const clean = s => (s || '').replace(/\s+/g, ' ').trim();
  const cut = (s, n = 70) => { s = clean(s); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const autoId = id => /\d{4,}|^(mat-|cdk-|ng-|ember|react|ui-id|j_id)/i.test(id);
  const CHROME = 'header, footer, #dtsMainNavId, .dts-footer-menu-section, #skip-nav, .skip-link, [role=banner], [role=contentinfo]';
  const labelOf = e => {
    let t = e.getAttribute('aria-label');
    const lb = e.getAttribute('aria-labelledby');
    if (!t && lb) t = lb.split(/\s+/).map(i => document.getElementById(i)).filter(Boolean).map(x => x.innerText).join(' ');
    if (!t && e.id) { const l = document.querySelector('label[for="' + CSS.escape(e.id) + '"]'); if (l) t = l.innerText; }
    if (!t) { const l = e.closest('label'); if (l) t = l.innerText; }
    if (!t) { // table cell: use the column header
      const td = e.closest('td'), tb = td && td.closest('table');
      const th = tb && tb.querySelectorAll('thead th')[[...td.parentElement.children].indexOf(td)];
      if (th) t = th.innerText;
    }
    for (let n = e, hops = 0; !t && n && hops < 3; n = n.parentElement, hops++) { // nearest preceding text
      for (let p = n.previousElementSibling; p; p = p.previousElementSibling) {
        if (p.matches('input:not([type=hidden]),select,textarea,button') || p.querySelector('input,select,textarea,button')) break;
        const x = clean(p.innerText); if (x) { if (x.length < 50) t = x; break; }
      }
    }
    if (!t) t = e.getAttribute('placeholder') || e.getAttribute('title');
    return cut(t, 60);
  };
  const handle = e => e.id && !autoId(e.id) ? '#' + e.id : (e.getAttribute('name') ? '[name=' + e.getAttribute('name') + ']' : '');
  const target = h => {
    if (!h || h === '#' || /^javascript:/i.test(h)) return '';
    try {
      const u = new URL(h, location.href), q = [...u.searchParams.keys()];
      return (u.origin === location.origin ? '' : u.host) + u.pathname + (q.length ? '?' + q.join('&') : '') + (u.hash.length > 1 ? u.hash : '');
    } catch (_) { return ''; }
  };
  const state = e => {
    const s = [];
    if (e.disabled || e.getAttribute('aria-disabled') === 'true') s.push('disabled');
    if (e.required || e.getAttribute('aria-required') === 'true') s.push('req');
    if (e.readOnly) s.push('ro');
    if (e.getAttribute('aria-expanded')) s.push('expanded=' + e.getAttribute('aria-expanded'));
    if (e.getAttribute('aria-selected') === 'true' || (e.getAttribute('aria-current') || 'false') !== 'false') s.push('current');
    if (e.getAttribute('aria-invalid') === 'true') s.push('INVALID');
    if (e.maxLength > 0 && e.maxLength < 100000) s.push('max=' + e.maxLength);
    return s.length ? ' {' + s.join(',') + '}' : '';
  };
  // Redact: long digit runs (card, account, SSN, phone, doc IDs) keep only the last 4; emails are dropped.
  const redact = s => o.raw ? s : s.replace(/\b\d(?:[\d -]{5,}\d)\b/g, m => { const d = m.replace(/\D/g, ''); return d.length >= 7 ? '••••' + d.slice(-4) : m; })
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[email]');
  const out = [], seenRadio = new Set(), counts = new Map();
  const emit = line => { line = redact(line); const k = o.dedupe === false ? Math.random() : section + '\u0000' + line; if (counts.has(k)) { counts.get(k).n++; return; } const r = { line, n: 1 }; counts.set(k, r); out.push(r); };
  let section = '';
  const u = new URL(location.href);
  out.push({ line: 'URL ' + u.pathname + ([...u.searchParams.keys()].length ? '?' + [...u.searchParams.keys()].join('&') : '') + ' | title: ' + cut(document.title), n: 1 });

  const CTRL = 'a,button,input,select,textarea,[role=button],[role=link],[role=tab],[role=menuitem],[role=checkbox],[role=radio],[role=switch],[role=combobox],[onclick]';
  const walk = el => {
    for (const e of el.children) {
      if (!o.hidden && !vis(e)) continue;
      if (!o.chrome && e !== root && e.matches(CHROME) && !e.closest('[role=dialog],[role=alertdialog],.modal,.ui-dialog')) continue; // a dialog's own header/footer stays
      const tag = e.tagName.toLowerCase(), role = e.getAttribute('role') || '';
      if (/^(script|style|noscript|template|svg)$/.test(tag)) continue;
      if (role === 'dialog' || role === 'alertdialog' || e.matches('.modal,.ui-dialog')) {
        if (!clean(e.innerText)) continue;
        const t = e.querySelector('h1,h2,h3,h4,.modal-title,.ui-dialog-title,[role=heading]');
        out.push({ line: '=== DIALOG ' + cut(t ? t.innerText : labelOf(e)) + (handle(e) ? ' ' + handle(e) : ''), n: 1 });
        const prev = section; walk(e); section = prev;
        out.push({ line: '=== END DIALOG', n: 1 });
        continue;
      }
      if (/^h[1-6]$/.test(tag) || tag === 'legend' || role === 'heading' || tag === 'caption') {
        const t = cut(e.innerText, 90);
        if (t) { section = t; out.push({ line: '## ' + t + (handle(e) ? ' ' + handle(e) : ''), n: 1 }); }
        if (!e.querySelector(CTRL)) continue;
      }
      // A form field can carry an error class (e.g. select.error): list it as a control, not as alert text.
      if (!/^(input|select|textarea)$/.test(tag) && (role === 'alert' || e.matches('.alert,.error,.errors,.invalid-feedback,.text-danger,.help-block.error,.errorMessage,.validation-message,.field-error'))) {
        const t = cut(e.innerText, 200);
        if (t) { emit('! ' + t); if (!e.querySelector(CTRL)) continue; }
      }
      if (tag === 'table') { // table and row markers bypass dedupe so each table keeps its own rows
        const hs = [...e.querySelectorAll('thead th, tr:first-child th')].map(th => cut(th.innerText, 30)).filter(Boolean);
        const body = [...e.querySelectorAll('tr')].filter(r => r.querySelector('td') && r.closest('table') === e && (o.hidden || vis(r)));
        out.push({ line: 'table' + (handle(e) ? ' ' + handle(e) : '') + ' cols[' + hs.join(' | ') + '] rows=' + body.length, n: 1 });
        body.slice(0, rowsToShow).forEach((r, i) => { out.push({ line: '  row' + (i + 1) + ':', n: 1 }); walk(r); });
        continue;
      }
      if (e.matches(CTRL)) {
        control(e, tag, role);
        // A non-form wrapper with an onclick (e.g. a div) can contain real inputs: keep walking into it.
        if (!/^(a|button|input|select|textarea|label)$/.test(tag) && e.querySelector('input,select,textarea,button')) walk(e);
        continue;
      }
      if (o.text && /^(p|li|span|div|label|dt|dd|td|th|small|strong)$/.test(tag) && !e.querySelector('*:not(br):not(b):not(i):not(strong):not(em):not(span)') && !e.querySelector(CTRL)) {
        const t = cut(e.innerText, o.textMax || 160); if (t && t.length > 2) emit('· ' + t);
        continue;
      }
      walk(e);
    }
  };
  const control = (e, tag, role) => {
    const h = handle(e), H = h ? ' ' + h : '';
    if (tag === 'select') {
      const opts = [...e.options].map(op => cut(op.text, 50) + (op.selected ? '*' : ''));
      emit('select "' + labelOf(e) + '"' + H + state(e) + (e.multiple ? ' multi' : '') + ' [' + opts.join(' | ') + ']');
      return;
    }
    if (tag === 'input' && e.type === 'radio' || role === 'radio') {
      const rg = e.closest('[role=radiogroup]'), key = e.name || rg || e;
      if (seenRadio.has(key)) return; seenRadio.add(key);
      const grp = e.name ? [...document.querySelectorAll('input[type=radio][name="' + CSS.escape(e.name) + '"]')]
        : rg ? [...rg.querySelectorAll('input[type=radio],[role=radio]')] : [e];
      const rh = e.name ? '[name=' + e.name + ']' : handle(rg || e);
      emit('radio' + (rh ? ' ' + rh : '') + state(e) + ' (' + grp.map(r => labelOf(r) + (r.checked || r.getAttribute('aria-checked') === 'true' ? '*' : '')).join(' | ') + ')');
      return;
    }
    if (tag === 'input' && e.type === 'checkbox' || role === 'checkbox' || role === 'switch') {
      const on = e.checked || e.getAttribute('aria-checked') === 'true';
      emit('check "' + labelOf(e) + '"' + H + state(e) + (on ? ' =on' : ' =off'));
      return;
    }
    if (tag === 'input' && /^(button|submit|reset|image)$/.test(e.type)) { emit('btn "' + cut(e.value || labelOf(e)) + '"' + H + state(e)); return; }
    if (tag === 'input' && e.type === 'hidden') { if (o.hidden) emit('hidden' + H); return; }
    if (tag === 'input' || tag === 'textarea' || role === 'combobox') {
      const ac = (e.getAttribute('aria-autocomplete') || 'none') !== 'none' || e.getAttribute('list') ? ' autocomplete' : '';
      const val = e.value ? ' ="' + cut(e.value, 40) + '"' : '';
      emit((role === 'combobox' ? 'combo' : tag === 'textarea' ? 'textarea' : 'input:' + (e.type || 'text')) + ' "' + labelOf(e) + '"' + H + state(e) + ac + val);
      return;
    }
    const text = cut(e.innerText || e.getAttribute('aria-label') || e.getAttribute('title') || '', 60) || '(icon ' + cut(e.className, 40) + ')';
    const aria = e.getAttribute('aria-label') && clean(e.getAttribute('aria-label')) !== clean(e.innerText) ? ' aria="' + cut(e.getAttribute('aria-label'), 50) + '"' : '';
    const kind = role === 'tab' ? 'tab' : role === 'menuitem' ? 'menuitem' : tag === 'a' || role === 'link' ? 'link' : 'btn';
    const inner = !e.getAttribute('href') && e.querySelector('a[href]');
    const t = target(e.getAttribute('href') || (inner ? inner.getAttribute('href') : '')) + (inner ? ' (click inner <a>)' : '');
    emit(kind + ' "' + text + '"' + aria + H + state(e) + (t.trim() ? ' -> ' + t : '') + (e.getAttribute('target') === '_blank' ? ' (new tab)' : ''));
  };
  walk({ children: [root] }); // include the root itself, so a scope that is one control or one table still maps
  // Returns an array: the Chrome extension blanks any result it thinks holds query-string data,
  // and an array confines that to the offending line instead of the whole map.
  const lines = out.map(r => redact(r.line) + (r.n > 1 ? ' x' + r.n : ''));
  return lines.length > max ? lines.slice(0, max).concat('…TRUNCATED ' + (lines.length - max) + ' more lines (narrow with scope)') : lines;
};
sessionStorage.__pm = 'window.pageMap=' + window.pageMap.toString();
'pageMap ready';
