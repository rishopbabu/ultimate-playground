# DevLadder

**Free, visual, zero-install lessons for web development, DSA and system design.** Every lesson has something to **see**, something to **play** with, and real code to **run**, all in the browser, with no account.

| Track | Levels | What's inside |
|---|---|---|
| Frontend Web | L0–L3 | 30 lessons on HTML, CSS, JavaScript, async and the event loop, with a live HTML/CSS/JS playground, plus the start of the **React** track (a live in-browser React editor and a re-render visual) |
| DSA | D0–D3 | 14 lessons (Big-O, memory, recursion, linked lists, trees, two pointers, graphs, DP, backtracking, union-find, greedy, tries, bits) + 71 problems, each solvable in **Python** (Pyodide) or **JavaScript** with instant tests and a 4-step hint ladder. Level exams for D1–D3 and a Complexity Lab that times your own code |
| Backend: FastAPI | L2 (started) | 1 lesson so far: write a real FastAPI app and send it requests in an in-browser API Explorer (Python runs in your browser via Pyodide; nothing leaves the page) |
| System Design | S0–S1 | 8 lessons with a capacity estimator, request-journey waterfall, availability, scaling and cache simulators |

38 interactive visuals live at `/labs`. Each one encodes its settings in the URL, so any configuration can be shared as a link.

## Quick start

```bash
pnpm install
pnpm dev          # http://localhost:4321
```

Requires Node 22+ and pnpm. Python 3 is needed only for `pnpm check` (it verifies the Python reference solutions).

## Commands

| Command | What it does |
|---|---|
| `pnpm dev` | Local dev server |
| `pnpm build` | Static site in `dist/` + Pagefind search index |
| `pnpm preview` | Serve the production build (search works here, not in dev) |
| `pnpm vendor` | Builds the React bundle used by the React playground (runs automatically before `dev` and `build`) |
| `pnpm a11y` | Static accessibility lint of the built pages (run `pnpm build` first; also runs in CI) |
| `pnpm review` / `pnpm promote` | Write a review checklist of all `preview` content; promote the items you ticked to `stable` |
| `pnpm check` | Type check, ID lock, design tokens and contrast, lesson linter, solution validator and unit tests: **run before every commit** |

## How it's built

- **Astro + MDX + React islands + TypeScript (strict) + Tailwind v4.** The site is static; interactive parts hydrate only when they become visible.
- **Code runners:** JavaScript in a Web Worker, Python in Pyodide (downloaded on first Run), and HTML/CSS/JS in a sandboxed `<iframe>` with no same-origin access. Learner code never runs on a server.
- **Design system "Blueprint Workbench":** every colour, size and motion value comes from `src/styles/tokens.css`. CI fails on raw colours or a token pair below WCAG contrast. Light, dark and high-contrast themes are included. See `/design-system`.
- **Progress** is stored locally (`localStorage`, versioned with migrations). There's no login and no tracking.

```
src/
  content/lessons|problems|quizzes|solutions   ← all content (MDX / YAML / code)
  visuals/        ← interactive visuals + their tested models (*.ts + *.test.ts)
  runners/        ← JS worker, Pyodide worker, shared test comparator, list/tree helpers
  islands/        ← ProblemRunner, WebPlayground, Quiz, progress widgets
  core/           ← registry, progress store (+ migrations), tracks
content/ids.lock.json   ← every published URL; removing one without a redirect fails CI
content/STATUS.md       ← what's done / todo
```

## Contributing

Launch status and what is left to do: [LAUNCH.md](LAUNCH.md). See [CONTRIBUTING.md](CONTRIBUTING.md). Short version: one lesson or problem per PR, `pnpm check` must pass, and problem statements must be **original wording**.

## Licence

Code: [MIT](LICENSE). Lesson and problem content: [CC BY-SA 4.0](CONTENT_LICENSE).

Swift, Kotlin, Flutter, React, Python and other names are trademarks of their owners. DevLadder is not affiliated with or endorsed by them.
