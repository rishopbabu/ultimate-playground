// What does the browser and a screen reader get from different ways of writing the same UI? Rules are simplified but follow HTML and ARIA.
export type Group = 'click' | 'field' | 'image';
export interface Variant { id: string; group: Group; code: string; role: string | null; name: string | null; focusable: boolean; keyboard: boolean; fix?: string }
export interface Check { label: string; ok: boolean }

export const VARIANTS: Variant[] = [
  { id: 'div', group: 'click', code: '<div onClick={save}>Save</div>', role: null, name: null, focusable: false, keyboard: false, fix: 'Use a <button>.' },
  { id: 'div-role', group: 'click', code: '<div role="button" onClick={save}>Save</div>', role: 'button', name: 'Save', focusable: false, keyboard: false, fix: 'A role alone adds no behaviour: it is still not focusable. Use a <button>.' },
  { id: 'div-tab', group: 'click', code: '<div role="button" tabIndex={0} onClick={save}>Save</div>', role: 'button', name: 'Save', focusable: true, keyboard: false, fix: 'You would also have to handle Enter and Space yourself. Use a <button>.' },
  { id: 'button', group: 'click', code: '<button onClick={save}>Save</button>', role: 'button', name: 'Save', focusable: true, keyboard: true },
  { id: 'input-none', group: 'field', code: '<input value={email} onChange={...} />', role: 'textbox', name: null, focusable: true, keyboard: true, fix: 'Give it a label.' },
  { id: 'input-placeholder', group: 'field', code: '<input placeholder="Email" ... />', role: 'textbox', name: 'Email (from the placeholder, which disappears and is often not announced reliably)', focusable: true, keyboard: true, fix: 'A placeholder is a hint, not a label. Add a real <label>.' },
  { id: 'input-label', group: 'field', code: '<label htmlFor="email">Email</label>\n<input id="email" ... />', role: 'textbox', name: 'Email', focusable: true, keyboard: true },
  { id: 'input-aria', group: 'field', code: '<input aria-label="Email" ... />', role: 'textbox', name: 'Email', focusable: true, keyboard: true, fix: 'Fine when a visible label is not possible; a visible <label> is better for everyone.' },
  { id: 'img-none', group: 'image', code: '<img src="chart.png" />', role: 'img', name: null, focusable: false, keyboard: true, fix: 'Add an alt attribute.' },
  { id: 'img-alt', group: 'image', code: '<img src="chart.png" alt="Sales rose 20% in May" />', role: 'img', name: 'Sales rose 20% in May', focusable: false, keyboard: true },
  { id: 'img-decor', group: 'image', code: '<img src="divider.png" alt="" />', role: 'presentation', name: '(skipped: decorative)', focusable: false, keyboard: true },
];

export const checks = (v: Variant): Check[] => {
  const base: Check[] = [{ label: 'Has the right role', ok: v.role !== null }, { label: 'Has an accessible name', ok: v.name !== null }];
  if (v.group === 'click') return [...base, { label: 'Reachable with the Tab key', ok: v.focusable }, { label: 'Activates with Enter and Space', ok: v.keyboard }];
  if (v.group === 'field') return [...base, { label: 'Reachable with the Tab key', ok: v.focusable }];
  return base;
};
export const passes = (v: Variant) => checks(v).every((c) => c.ok);
/** What a screen reader announces. */
export const announce = (v: Variant): string => (v.role === null ? '(nothing useful: not announced as a control)' : v.role === 'presentation' ? '(ignored on purpose)' : `${v.role}${v.name ? `, "${v.name}"` : ', unlabelled'}`);
