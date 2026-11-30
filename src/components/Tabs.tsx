import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';

// WAI-ARIA tabs pattern: arrows move, Home/End jump, roving tabindex.
export default function Tabs({ tabs }: { tabs: { label: string; content: ReactNode }[] }) {
  const [active, setActive] = useState(0);
  const id = useId();
  const onKey = (e: KeyboardEvent) => {
    const next = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const i = (next + tabs.length) % tabs.length;
    setActive(i);
    document.getElementById(`${id}-tab-${i}`)?.focus();
  };
  return (
    <div>
      <div role="tablist" className="flex gap-1 border-b border-line" onKeyDown={onKey}>
        {tabs.map((t, i) => (
          <button key={t.label} id={`${id}-tab-${i}`} role="tab" aria-selected={i === active} aria-controls={`${id}-panel-${i}`}
            tabIndex={i === active ? 0 : -1} onClick={() => setActive(i)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm ${i === active ? 'border-brand font-bold text-ink' : 'border-transparent text-muted'}`}>
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <div key={t.label} id={`${id}-panel-${i}`} role="tabpanel" aria-labelledby={`${id}-tab-${i}`} hidden={i !== active} className="py-4">{t.content}</div>
      ))}
    </div>
  );
}
