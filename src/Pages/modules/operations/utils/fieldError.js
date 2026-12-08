// src/Pages/modules/operations/utils/fieldError.js
// When an error / warning toast appears, ALSO mark the exact line that caused it:
//   • the input whose label matches the message gets a red outline + a short message and a suggestion right under it
//   • if no field matches (an action failed), the same note appears right under the button that was just pressed
const norm = (s) => String(s || '').toLowerCase().replace(/[*:()/\-–—_.,]/g, ' ').replace(/\s+/g, ' ').trim();

const SUGGEST = [
  [/is required|required|cannot be empty|enter the|write /i, 'Fill this field to continue.'],
  [/greater than 0|must be greater|positive/i, 'Enter a number above 0, for example 1.'],
  [/valid e-?mail/i, 'Use the format name@example.com.'],
  [/whole number/i, 'Use a whole number such as 1, 2 or 3 (no decimals).'],
  [/iata|3-letter/i, 'Use the 3-letter airport code, for example DAC or LHR.'],
  [/outside bangladesh/i, 'Choose a country other than Bangladesh.'],
  [/expiry/i, 'Pick the expiry date from the calendar.'],
  [/already in|already assigned|already chosen/i, 'This was done before and cannot be repeated. Open it from the list instead.'],
  [/tracking number/i, 'Type the tracking number exactly as the airline / principal gave it.'],
  [/manifest/i, 'Open the Documents tab → Manifest and add this shipment to one manifest.'],
  [/document|draft|complete/i, 'Open the Documents tab, finish every document, then try again.'],
  [/approval|approve/i, 'Wait for the Operations Head decision, then try again.'],
  [/password/i, 'Use at least 8 characters with a number and a symbol.'],
  [/select|choose/i, 'Pick one option from the list.'],
];
const suggestionFor = (msg) => (SUGGEST.find(([re]) => re.test(msg)) || [null, 'Correct this and try again.'])[1];

let lastClick = { el: null, at: 0 };
if (typeof document !== 'undefined') {
  document.addEventListener('click', (e) => { const b = e.target.closest?.('button, a, [role="button"]'); if (b) lastClick = { el: b, at: Date.now() }; }, true);
}

const clearHints = () => {
  document.querySelectorAll('[data-field-hint]').forEach((n) => n.remove());
  document.querySelectorAll('.field-error, .action-error').forEach((n) => n.classList.remove('field-error', 'action-error'));
};

const controlOf = (label) => {
  if (label.htmlFor) { const el = document.getElementById(label.htmlFor); if (el) return el; }
  return label.querySelector('input, select, textarea') || label.parentElement?.querySelector('input, select, textarea') || label.closest('div')?.querySelector('input, select, textarea');
};

const findControl = (message) => {
  // subject = the words before "is required" / "must" / ":" … , without "Row 2:" prefixes
  const raw = message.replace(/^row \d+:?\s*/i, '');
  const subject = norm(raw.split(/ is | must | cannot | should | needs | not |:/i)[0]);
  if (subject.length < 3) return null;
  let best = null; let score = 0;
  document.querySelectorAll('label').forEach((l) => {
    if (!l.offsetParent) return;
    const t = norm(l.firstChild?.textContent && l.childNodes.length ? [...l.childNodes].filter((n) => n.nodeType === 3 || n.tagName === 'SPAN').map((n) => n.textContent).join(' ') : l.textContent);
    if (t.length < 3) return;
    const s = t === subject ? 100 : subject.includes(t) || t.includes(subject) ? Math.min(t.length, subject.length) : 0;
    if (s > score) { const c = controlOf(l); if (c && c.offsetParent !== null) { best = c; score = s; } }
  });
  if (best) return best;
  // fall back to placeholders / aria-labels
  document.querySelectorAll('input, select, textarea').forEach((c) => {
    if (!c.offsetParent) return;
    const t = norm(c.getAttribute('aria-label') || c.getAttribute('placeholder'));
    if (t.length >= 3 && (subject.includes(t) || t.includes(subject)) && t.length > score) { best = c; score = t.length; }
  });
  return best;
};

export const markErrorOnPage = (message, type = 'error') => {
  if (typeof document === 'undefined' || !['error', 'warning'].includes(type)) return;
  window.setTimeout(() => {
    // the form already marked its own field → nothing more to do
    if (document.querySelector('[role="alert"].anim-pop, .field-error')) return;
    const text = `${message}`.slice(0, 160);
    const tip = suggestionFor(message);
    const ctl = findControl(message);
    const target = ctl || (lastClick.el && Date.now() - lastClick.at < 2500 && document.contains(lastClick.el) ? lastClick.el : null);
    if (!target) return;
    clearHints();
    target.classList.add(ctl ? 'field-error' : 'action-error');
    const note = document.createElement('p');
    note.setAttribute('data-field-hint', '');
    note.setAttribute('role', 'alert');
    note.className = 'field-hint';
    note.innerHTML = '';
    const b = document.createElement('b'); b.textContent = `⚠ ${text}`;
    const s = document.createElement('span'); s.textContent = ` 💡 ${tip}`;
    note.append(b, s);
    target.insertAdjacentElement('afterend', note);
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (ctl) { try { ctl.focus({ preventScroll: true }); } catch { /* not focusable */ } }
    const off = () => { clearHints(); document.removeEventListener('input', off, true); document.removeEventListener('change', off, true); };
    document.addEventListener('input', off, true); document.addEventListener('change', off, true);
    window.setTimeout(off, 12000);
  }, 60);
};