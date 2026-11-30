import { useEffect, useRef, useState } from 'react';
import { VisualFrame, usePermalink } from './frame';

// The mock page uses CSS container queries (see .rv-* in global.css), so resizing the frame
// behaves exactly like resizing a browser window with media queries.
const BP = [{ at: 640, name: 'tablet' }, { at: 1024, name: 'desktop' }];

export default function Responsive() {
  const [s, set, reset] = usePermalink('responsive', { width: 380 });
  const box = useRef<HTMLDivElement>(null);
  const [avail, setAvail] = useState(800);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setAvail(e.contentRect.width));
    ro.observe(box.current!);
    return () => ro.disconnect();
  }, []);
  // Shrink the mock visually to fit; container queries still see the real (unscaled) width.
  const scale = Math.min(1, avail / s.width);
  const active = BP.filter((b) => s.width >= b.at);
  const label = active.length ? active[active.length - 1].name : 'mobile';
  return (
    <VisualFrame title="Responsive viewport" onReset={reset}
      caption={`At ${s.width}px the ${label} layout applies${active.length ? ` (min-width: ${active.map((b) => b.at + 'px').join(' and ')} matched)` : ' — the mobile-first base styles, no queries matched'}. The heading uses clamp() and scales smoothly.`}>
      <div className="relative mb-1 h-6 text-xs">
        <input type="range" min={320} max={1280} step={10} value={s.width} onChange={(e) => set({ width: +e.target.value })} aria-label="Viewport width" className="w-full" />
        {BP.map((b) => <span key={b.at} className="absolute top-5 -translate-x-1/2 text-muted" style={{ left: `${((b.at - 320) / 960) * 100}%` }}>▲ {b.at}px</span>)}
      </div>
      <div ref={box} className="mt-6">
        <p className="m-0 mb-1 text-right text-xs text-muted">{scale < 1 ? `shown at ${Math.round(scale * 100)}% to fit` : 'actual size'}</p>
        <div className="rv mx-auto rounded-md border-2 border-line-strong bg-surface" style={{ width: s.width, zoom: scale }}>
          <header className="flex items-center justify-between border-b border-line p-2">
            <strong>Bakery</strong>
            <span className="rv-burger text-lg" aria-hidden="true">☰</span>
            <nav className="rv-nav-links gap-3 text-sm text-brand"><span>Menu</span><span>Order</span><span>Contact</span></nav>
          </header>
          <div className="rv-layout grid gap-2 p-2">
            <main>
              <h3 className="rv-title m-0 font-display font-bold">Fresh bread daily</h3>
              <div className="rv-cards mt-2 grid gap-2">
                {['Sourdough', 'Rye', 'Brioche'].map((c) => <div key={c} className="rounded-sm bg-brand p-3 text-sm font-bold text-on-brand">{c}</div>)}
              </div>
            </main>
            <aside className="rv-side rounded-sm bg-canvas p-2 text-xs">Opening hours<br />Mon–Sat 7–18</aside>
          </div>
        </div>
      </div>
      <pre className="mt-3 rounded-md border border-line bg-surface p-2 text-xs">{`.cards { grid-template-columns: 1fr; }            /* base: mobile */\n@media (min-width: 640px)  { .cards { grid-template-columns: repeat(2, 1fr); } }${s.width >= 640 ? '   ← active' : ''}\n@media (min-width: 1024px) { .cards { grid-template-columns: repeat(3, 1fr); } }${s.width >= 1024 ? '   ← active' : ''}\nh1 { font-size: clamp(1.25rem, 4vw, 2.5rem); }`}</pre>
    </VisualFrame>
  );
}
