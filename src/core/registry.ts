// PLAN §17.3 — the only extension surface. ponytail: plain Maps; add lazy loaders when a visual/runner needs one.
export interface TrackManifest { id: string; title: string; status: 'draft' | 'preview' | 'stable' | 'deprecated' }
export interface RunnerManifest { id: string; languages: string[]; apiVersion: number }
export interface VisualManifest { id: string; version: string; a11yDescription: string; tracks: string[] }

export const tracks = new Map<string, TrackManifest>();
export const runners = new Map<string, RunnerManifest>();
export const visuals = new Map<string, VisualManifest>();

function add<T extends { id: string }>(map: Map<string, T>, m: T) {
  if (map.has(m.id)) throw new Error(`duplicate id: ${m.id}`);
  map.set(m.id, m);
}
export const registerTrack = (m: TrackManifest) => add(tracks, m);
export const registerRunner = (m: RunnerManifest) => add(runners, m);
export const registerVisual = (m: VisualManifest) => add(visuals, m);
