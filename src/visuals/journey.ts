// Life of an HTTP request as a list of hops with rough, typical latencies (order-of-magnitude teaching numbers).
export interface Opts { far: boolean; dnsCached: boolean; https: boolean; cdn: boolean; staticAsset: boolean; cacheHit: boolean }
export interface Hop { from: string; to: string; label: string; ms: number; note: string }

export function journey(o: Opts): Hop[] {
  const rtt = o.far ? 150 : 20; // client ↔ server round trip
  const edgeRtt = 10; // client ↔ nearby CDN edge
  const hops: Hop[] = [];
  hops.push(o.dnsCached
    ? { from: 'Browser', to: 'DNS', label: 'DNS (cached)', ms: 0, note: 'The address was already cached by the browser/OS, so no lookup is needed.' }
    : { from: 'Browser', to: 'DNS', label: 'DNS lookup', ms: 40, note: 'Translate the name (shop.example) into an IP address via DNS resolvers.' });
  const viaEdge = o.cdn && o.staticAsset;
  const r = viaEdge ? edgeRtt : rtt;
  const target = viaEdge ? 'CDN edge' : 'Load balancer';
  hops.push({ from: 'Browser', to: target, label: 'TCP handshake', ms: r, note: `Open a connection: SYN → SYN-ACK → ACK costs one round trip (${r} ms).` });
  if (o.https) hops.push({ from: 'Browser', to: target, label: 'TLS handshake', ms: r, note: 'Agree on encryption keys (TLS 1.3: one more round trip).' });
  if (viaEdge) {
    hops.push({ from: 'Browser', to: 'CDN edge', label: 'GET + response', ms: edgeRtt + 2, note: 'The CDN edge near the user already has the file: it answers without touching the origin.' });
    return hops;
  }
  hops.push({ from: 'Browser', to: 'Load balancer', label: 'HTTP request', ms: r / 2, note: 'The request travels to the data centre; the load balancer picks a healthy app server.' });
  hops.push({ from: 'Load balancer', to: 'App server', label: 'forward', ms: 1, note: 'Inside the data centre, hops take about a millisecond.' });
  hops.push(o.cacheHit
    ? { from: 'App server', to: 'Cache', label: 'cache hit', ms: 1, note: 'The answer is in the in-memory cache (e.g. Redis): about 1 ms.' }
    : { from: 'App server', to: 'Database', label: 'DB query', ms: 10, note: 'Cache miss: query the database (disk + query work, ~10 ms).' });
  hops.push({ from: 'App server', to: 'Browser', label: 'HTTP response', ms: r / 2 + 5, note: 'The app renders JSON/HTML and the response travels back.' });
  return hops;
}
