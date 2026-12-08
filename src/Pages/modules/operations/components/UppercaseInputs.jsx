// src/Pages/modules/operations/components/UppercaseInputs.jsx
// Every typed text input is stored in CAPITAL LETTERS, however the user types it.
// Skipped: e-mail, password, URL, numbers, dates, files, and anything marked data-keep-case (chat messages).
import { useEffect } from 'react';

const SKIP_TYPES = new Set(['email', 'password', 'url', 'number', 'date', 'datetime-local', 'time', 'file', 'checkbox', 'radio', 'range', 'color', 'hidden', 'search']);
const nativeSet = (el) => Object.getOwnPropertyDescriptor(el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype, 'value').set;

// Every text / number input gets a placeholder (taken from its label) when the developer did not write one.
const NO_PH = new Set(['checkbox', 'radio', 'file', 'range', 'color', 'hidden', 'date', 'datetime-local', 'time', 'month', 'week', 'submit', 'button']);
const fillPlaceholders = (root) => {
  root.querySelectorAll('input:not([placeholder]), textarea:not([placeholder])').forEach((el) => {
    const type = (el.type || 'text').toLowerCase();
    if (el.tagName === 'INPUT' && NO_PH.has(type)) return;
    if (type === 'email') { el.setAttribute('placeholder', 'name@example.com'); return; }
    if (type === 'password') { el.setAttribute('placeholder', '••••••••'); return; }
    if (type === 'number') { el.setAttribute('placeholder', '0'); return; }
    const label = el.getAttribute('aria-label') || el.closest('label')?.childNodes[0]?.textContent || el.parentElement?.querySelector(':scope > label')?.textContent || el.getAttribute('name') || '';
    const text = String(label).replace(/[*:]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
    if (text) el.setAttribute('placeholder', `Enter ${text.toLowerCase()}`);
  });
};

const UppercaseInputs = () => {
  useEffect(() => {
    const root = document.getElementById('root') || document.body;
    let raf = 0;
    const run = () => { raf = 0; fillPlaceholders(root); };
    run();
    const obs = new MutationObserver(() => { if (!raf) raf = requestAnimationFrame(run); });
    obs.observe(root, { childList: true, subtree: true });
    return () => { obs.disconnect(); if (raf) cancelAnimationFrame(raf); };
  }, []);
  useEffect(() => {
    const onInput = (e) => {
      const el = e.target;
      if (!el || (el.tagName !== 'INPUT' && el.tagName !== 'TEXTAREA')) return;
      if (el.tagName === 'INPUT' && SKIP_TYPES.has((el.type || 'text').toLowerCase())) return;
      if (el.closest('[data-keep-case]') || el.hasAttribute('data-keep-case')) return;
      const v = el.value;
      const up = v.toUpperCase();
      if (v === up) return;
      const pos = el.selectionStart;
      // native setter keeps React's onChange firing with the upper-case value
      nativeSet(el).call(el, up);
      try { el.setSelectionRange(pos, pos); } catch { /* some input types have no selection */ }
    };
    // Number fields change ONLY by typing: the mouse wheel and the arrow keys never add or subtract.
    const onWheel = (e) => { const el = e.target; if (el && el.tagName === 'INPUT' && el.type === 'number' && document.activeElement === el) el.blur(); };
    const onKey = (e) => { const el = e.target; if (el && el.tagName === 'INPUT' && el.type === 'number' && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) e.preventDefault(); };
    document.addEventListener('input', onInput, true);
    document.addEventListener('wheel', onWheel, { capture: true, passive: true });
    document.addEventListener('keydown', onKey, true);
    return () => { document.removeEventListener('input', onInput, true); document.removeEventListener('wheel', onWheel, true); document.removeEventListener('keydown', onKey, true); };
  }, []);
  return null;
};

export default UppercaseInputs;
