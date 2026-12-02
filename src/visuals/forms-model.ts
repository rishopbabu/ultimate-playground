// Typing into an input three ways: controlled, controlled with the onChange forgotten, and uncontrolled.
export type Mode = 'controlled' | 'stuck' | 'uncontrolled';
export interface Step { char: string | null; shown: string; state: string; renders: number; note: string }
export const MODE_LABEL: Record<Mode, string> = {
  controlled: 'Controlled: value={name} onChange={...}',
  stuck: 'Controlled but onChange forgotten: value={name}',
  uncontrolled: 'Uncontrolled: the browser keeps the text (ref)',
};

export function type(text: string, mode: Mode): Step[] {
  const out: Step[] = [{ char: null, shown: '', state: '', renders: 1, note: mode === 'uncontrolled' ? 'The input starts empty. React does not know what is typed in it.' : 'State is "" and the input shows "" (it renders from state).' }];
  let shown = '', state = '', renders = 1;
  for (const ch of text) {
    if (mode === 'controlled') {
      state += ch; renders++; shown = state;
      out.push({ char: ch, shown, state, renders, note: `Key "${ch}": onChange sets state to "${state}", React re-renders, and the input shows "${shown}".` });
    } else if (mode === 'stuck') {
      out.push({ char: ch, shown, state, renders, note: `Key "${ch}": the input must show the state, which is still "${state}". With no onChange nothing updates it, so the key seems to do nothing. React warns in the console.` });
    } else {
      shown += ch;
      out.push({ char: ch, shown, state: '(not tracked)', renders, note: `Key "${ch}": the browser updates the input by itself. React did not re-render and has no copy of the text until you read it (for example on submit).` });
    }
  }
  return out;
}

/** Validation is derived from state while rendering: no extra state, no effect. */
export function validate(name: string): string {
  if (!name.trim()) return 'Name is required';
  if (name.trim().length < 3) return 'At least 3 characters';
  return '';
}
