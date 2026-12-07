# Launch checklist

Where the project stands and what is left before a public launch. Everything here is either **automated** (a command tells you), **verified by hand in a browser** (done during development, listed so you know its limits), or **needs a person**.

## Contents today
| Area | Count |
|---|---|
| Lessons | 92: Frontend Web 38 (HTML, CSS, JavaScript, 8 React), DSA 23 (D0 to D5), System Design 8, Backend FastAPI 9, Backend SQL 7, Swift 7 (started) |
| DSA problems | 93, each with Python and JavaScript reference solutions checked against shared tests |
| Capstone projects | 7 (portfolio page, habit tracker, React task board, React recipe finder, FastAPI library API, SQL library reports, FastAPI secure notes) |
| Interactive visuals | 69, each with a tested model where it computes something |
| Level exams | D1 to D5 (`/dsa/exam/D1` … `/dsa/exam/D5`) |

All of it is `status: preview`. Nothing has been human-reviewed, so nothing is `stable`.

## 1. Automated gates (run these before every push)
```bash
pnpm check    # types, ID lock, design tokens and contrast, lesson linter, solution validator (real Python + Node), unit tests
pnpm build    # builds the React bundle, the static site and the search index
pnpm a11y     # static accessibility lint of every built page
```
CI (`.github/workflows/ci.yml`) runs the same three on every push and pull request.

`pnpm check` does **not** catch an MDX syntax error: only `pnpm build` does. Always run both.

## 2. Needs a person
1. **Review the content.** `pnpm review` writes `content/REVIEW.md`, a checklist of every `preview` item with a link and what to check. Tick `[x]` the ones you have read, then run `pnpm promote` to flip them to `stable`. Suggested order, highest risk first:
   - **Factual claims and numbers** in the System Design lessons (latency, capacity, availability figures), the DSA complexity statements, and anything that names a real product or standard.
   - **Start with the short list:** `docs/LAUNCH-REVIEW.md` (12 lessons and 2 problems, about 4 to 5 hours) with a ready-made `pnpm promote` command.
- **The first lessons a new learner sees:** Frontend Web "What is the web?", "Your first page", and DSA "Big-O". They set the tone.
   - **Problem statements:** confirm they are in original wording and unambiguous. The tests were generated from reference solutions and cross-checked, but a human should read each statement once.
   - **The seven capstone briefs:** build each yourself from the brief.
2. **Keyboard and screen-reader pass of the site itself.** `pnpm a11y` is a static lint (landmarks, headings, labels, alt text). It does not test focus order, focus visibility on every component, or what a screen reader actually says. Try VoiceOver or NVDA on: the home page, one lesson, a problem page, the quiz, and one visual.
3. **Connect Netlify.** Push `main`, create a site from the repository, and keep the defaults from `netlify.toml` (`pnpm build`, publish `dist`, Node 24). Then open the deploy preview and run section 3 against it.
4. **Decide the licence and contact details** in `README.md` and `CONTRIBUTING.md` are what you want public.

## 3. Check on the deployed site
- Open `/`, `/labs`, a lesson with a visual, a DSA problem in Python **and** JavaScript, `/dsa/exam/D3`, `/projects/react-task-board`, and `/search`.
- Run a Python problem: Pyodide loads from a CDN, so this needs internet and is the one thing that cannot be checked offline.
- On a phone-sized screen: no horizontal scroll, tap targets usable.
- Try the React playground on a slow connection: the first load downloads the editor (about 610 KB) and the React bundle (about 560 KB).

## 4. What was verified by hand, and its limits
Verified during development in the desktop app's built-in browser (Chromium-based), against the production build served locally:
- Visuals render and respond; the React playground renders, handles clicks, typing, syntax errors, React warnings and errors; the Python and JavaScript problem runners run; level exams load and count down.
- Real behaviours claimed in React lessons were reproduced: stuck state with index keys, hooks error when called conditionally, counter reset when a wrapper changes type, `memo` plus `useCallback` skipping renders, Tab skipping a clickable `div`.

**Not tested:** Safari, Firefox, mobile devices, a real screen reader, a slow or offline connection, Netlify itself, and the Pyodide runner on every problem (the solutions are validated by CI with real Python, but not through the in-browser runner for all 93).

## 5. Known limitations
- Pages with a code editor load CodeMirror (large). The React playground also loads React's development build, so learners see React's helpful warnings; it is bigger than a production build.
- The sandboxed previews cannot use `localStorage` (they run in an isolated frame). Capstones that need persistence say so and treat it as a stretch goal for a real project. The plain HTML capstones can be downloaded as a single file; the React capstone offers a Copy code button instead.
- The reconciliation, performance and accessibility visuals are **models of React's and HTML's rules**, not the real engines. They say so on the page and are checked against real behaviour in the playground exercises.
- Reading time is capped at 25 minutes per lesson by the schema; some lessons are dense and a reviewer may want to split them.
- The `status: preview` banner/labels should stay until each item is reviewed.

## 6. After launch
- **The Backend tracks (FastAPI 9 lessons + 2 capstones, SQL 7 lessons + 1 capstone) are complete for v0.1 and ship as `preview`.** Architecture decisions: `docs/decisions/ADR-0001` (FastAPI in Pyodide), `ADR-0002` (SQL via sqlite3), `ADR-0003` (JWT and argon2/bcrypt, not hashlib's missing PBKDF2/scrypt), `ADR-0004` (a pytest-style runner, because `TestClient` needs threads).
- **How the Backend content was verified:** every runnable example, preset and exercise was run in Chrome against the real libraries (FastAPI 0.136.1, PyJWT, argon2-cffi, pydantic-settings, httpx, SQLite 3.39). Models behind visuals are checked against real output by tests (SQLite, hashlib/hmac, pytest 9.0.2 test ids, captured FastAPI/PyJWT/argon2 results). The two FastAPI and SQL capstones with a built-in check were run with a reference solution (all green), the untouched starter (almost all red) and deliberately broken versions (each caught).
- **Limits you should know:** only Chrome was used; Safari, Firefox and phones are untested. Packages are downloaded at run time from PyPI and jsDelivr, so the Backend labs need internet and their first run is slow (not timed). The test runner is a teaching runner, not pytest (no `monkeypatch`, `tmp_path`, `skip`/`xfail`, scopes). The "Running it for real" part of the settings lesson (uvicorn, containers) is explanation only and was not run. The SQL editor has no syntax highlighting. Browser-demo hashing settings are deliberately weak and labelled as such.
- Backend review pass (2026-12-09): lesson order and prerequisites are consistent, 3,682 internal links in the built site resolve, and three promises to "a later lesson" that no lesson kept were corrected.
