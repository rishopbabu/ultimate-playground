import { registerVisual, type VisualManifest } from '../core/registry';

// PLAN §8.7. Lessons reference these IDs in frontmatter `visuals`/`playables`; the content linter checks they exist.
export const manifests: VisualManifest[] = [
  { id: 'box-model', version: '1.0.0', tracks: ['frontend-web'], a11yDescription: 'Adjust margin, border, padding and width to see how each layer changes the rendered box size.' },
  { id: 'flexbox', version: '1.0.0', tracks: ['frontend-web'], a11yDescription: 'Change flex container properties and watch items rearrange along the main and cross axes.' },
  { id: 'big-o', version: '1.0.0', tracks: ['dsa'], a11yDescription: 'Plot operation counts of common complexity classes as n grows, on linear or log scale.' },
  { id: 'binary-search', version: '1.0.0', tracks: ['dsa'], a11yDescription: 'Step through binary search halving the search range on a sorted array.' },
  { id: 'capacity', version: '1.0.0', tracks: ['system-design'], a11yDescription: 'Estimate QPS, storage and bandwidth from daily volume, read ratio and item size.' },
];
manifests.forEach(registerVisual);
