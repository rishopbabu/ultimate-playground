import { registerVisual, type VisualManifest } from '../core/registry';

// PLAN §8.7. Lessons reference these IDs in frontmatter `visuals`/`playables`; the content linter checks they exist.
export const manifests: VisualManifest[] = [
  { id: 'box-model', version: '1.0.0', tracks: ['frontend-web'], a11yDescription: 'Adjust margin, border, padding and width to see how each layer changes the rendered box size.' },
  { id: 'flexbox', version: '1.0.0', tracks: ['frontend-web'], a11yDescription: 'Change flex container properties and watch items rearrange along the main and cross axes.' },
  { id: 'big-o', version: '1.0.0', tracks: ['dsa'], a11yDescription: 'Plot operation counts of common complexity classes as n grows, on linear or log scale.' },
  { id: 'binary-search', version: '1.0.0', tracks: ['dsa'], a11yDescription: 'Step through binary search halving the search range on a sorted array.' },
  { id: 'capacity', version: '1.0.0', tracks: ['system-design'], a11yDescription: 'Estimate QPS, storage and bandwidth from daily volume, read ratio and item size.' },
  { id: 'specificity', version: '1.0.0', tracks: ['frontend-web'], a11yDescription: 'Compare two CSS selectors column by column to see which one wins.' },
  { id: 'grid', version: '1.0.0', tracks: ['frontend-web'], a11yDescription: 'Change grid columns, gap, container width and named areas and watch the layout update.' },
  { id: 'dom-tree', version: '1.0.0', tracks: ['frontend-web'], a11yDescription: 'Edit HTML and see the DOM tree and rendered page side by side, linked by hover and focus.' },
  { id: 'event-loop', version: '1.0.0', tracks: ['frontend-web'], a11yDescription: 'Step through the call stack, Web APIs, microtask and task queues as JavaScript code runs.' },
  { id: 'closures', version: '1.0.0', tracks: ['frontend-web'], a11yDescription: 'Create counters and call them to see each closure keep its own scope and variable.' },
  { id: 'event-propagation', version: '1.0.0', tracks: ['frontend-web'], a11yDescription: 'Toggle capture and bubble listeners and step a click event down and back up the DOM.' },
  { id: 'request-journey', version: '1.0.0', tracks: ['system-design', 'frontend-web'], a11yDescription: 'Step a web request through DNS, TCP, TLS, CDN, load balancer, app, cache and database with a latency waterfall.' },
  { id: 'availability', version: '1.0.0', tracks: ['system-design'], a11yDescription: 'Combine tiers in series and replicas in parallel to see system availability and yearly downtime.' },
  { id: 'scaling', version: '1.0.0', tracks: ['system-design'], a11yDescription: 'Increase traffic and compare one bigger server with more servers behind a load balancer.' },
  { id: 'cache', version: '1.0.0', tracks: ['system-design'], a11yDescription: 'Change cache size and traffic skew and watch the LRU hit rate and average latency.' },
  { id: 'selector-tester', version: '1.0.0', tracks: ['frontend-web'], a11yDescription: 'Type a CSS selector and see which elements of a sample page it matches, with its specificity.' },
  { id: 'contrast', version: '1.0.0', tracks: ['frontend-web'], a11yDescription: 'Pick text and background colours, read the WCAG contrast ratio, and simulate colour-vision deficiencies.' },
  { id: 'position', version: '1.0.0', tracks: ['frontend-web'], a11yDescription: 'Switch an element between static, relative, absolute, fixed and sticky and adjust offsets and z-index.' },
  { id: 'responsive', version: '1.0.0', tracks: ['frontend-web'], a11yDescription: 'Drag the viewport width across breakpoints and watch a mobile-first layout adapt.' },
  { id: 'bezier', version: '1.0.0', tracks: ['frontend-web'], a11yDescription: 'Edit a cubic-bezier easing curve and compare its animation with linear timing.' },
  { id: 'references', version: '1.0.0', tracks: ['frontend-web'], a11yDescription: 'Step through code and see variables on the stack, objects on the heap, and which variables share a reference.' },
  { id: 'array-pipeline', version: '1.0.0', tracks: ['frontend-web'], a11yDescription: 'Choose filter, map and reduce steps and watch a list of products transform at each stage.' },
  { id: 'css-variables', version: '1.0.0', tracks: ['frontend-web'], a11yDescription: 'Edit CSS custom properties, override one locally, and use :has() to style a parent from its child.' },
  { id: 'storage', version: '1.0.0', tracks: ['frontend-web'], a11yDescription: 'Save a value in memory, sessionStorage, localStorage and cookies, then reload, open tabs or restart to see what survives.' },
  { id: 'recursion-tree', version: '1.0.0', tracks: ['dsa'], a11yDescription: 'Step through the call tree of fib or factorial, with and without memoization, and watch the call stack.' },
  { id: 'memory-layout', version: '1.0.0', tracks: ['dsa'], a11yDescription: 'Compare how an array and a linked list sit in memory and how many steps common operations take.' },
  { id: 'ds-toolbox', version: '1.0.0', tracks: ['dsa'], a11yDescription: 'Pick a task and a language to see which built-in data structure to use, with code and Big-O.' },
  { id: 'complexity-lab', version: '1.0.0', tracks: ['dsa'], a11yDescription: 'Time two solutions on growing inputs, plot both on log-log axes and read off each one\'s measured growth exponent.' },
];
manifests.forEach(registerVisual);
