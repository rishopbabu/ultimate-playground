import { useEffect, useState } from 'react';
import { load } from '../core/progress';

// "Continue where you left off": most recently touched item that has a known URL.
export default function ContinueCard({ urls, titles }: { urls: Record<string, string>; titles: Record<string, string> }) {
  const [last, setLast] = useState<string | null>(null);
  useEffect(() => {
    const items = Object.entries(load().items).filter(([id]) => urls[id.replace(/^quiz:/, '')]);
    items.sort((a, b) => (b[1].lastSeen ?? '').localeCompare(a[1].lastSeen ?? ''));
    setLast(items[0]?.[0].replace(/^quiz:/, '') ?? null);
  }, []);
  if (!last) return <p className="m-0 text-muted">New here? Start with <a className="text-brand underline" href="/learn/frontend-web">Frontend Web</a> — no installs needed.</p>;
  return <p className="m-0">▸ Continue: <a className="font-bold text-brand underline" href={urls[last]}>{titles[last]}</a></p>;
}
