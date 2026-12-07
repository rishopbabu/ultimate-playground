# Phase 2 (v0.1) content status

Legend: ✅ published (preview) · 🟡 drafted · ⬜ todo. Every item must pass `pnpm check` and get a human review before `status: stable`.

## Frontend Web L0–L2 (target ≈ 30 lessons)
| # | Lesson | Visual / playable | Status |
|---|---|---|---|
| 1 | What is the web? | request-journey | ✅ |
| 2 | HTML, CSS, JS: skeleton, skin, muscles | dom-tree | ✅ |
| 3 | Your first page in 60 seconds | dom-tree | ✅ |
| 4 | Reading errors & DevTools | dom-tree | ✅ |
| 5 | Elements, tags, attributes | dom-tree | ✅ |
| 6 | Text, links, images, lists, tables | dom-tree | ✅ |
| 7 | Semantic HTML | dom-tree | ✅ |
| 8 | Forms & validation | dom-tree | ✅ |
| 9 | Accessibility fundamentals | contrast | ✅ |
| 10 | How CSS works: selectors → declarations | selector-tester | ✅ |
| 11 | Colours, units, typography | contrast | ✅ |
| 12 | The box model | box-model | ✅ |
| 13 | Display & positioning | position | ✅ |
| 14 | Cascade, specificity, inheritance | specificity | ✅ |
| 15 | Flexbox | flexbox | ✅ |
| 16 | Grid | grid | ✅ |
| 17 | Responsive design & media queries | responsive | ✅ |
| 18 | Transitions & animations | bezier | ✅ |
| 19 | CSS variables & modern CSS | css-variables | ✅ |
| 20 | JS variables, types, operators | references | ✅ |
| 21 | Control flow & functions | references | ✅ |
| 22 | Arrays & objects | references | ✅ |
| 23 | Higher-order functions | array-pipeline | ✅ |
| 24 | Scope & closures | closures | ✅ |
| 25 | The DOM | dom-tree | ✅ |
| 26 | Events & delegation | event-propagation | ✅ |
| 27 | Callbacks → Promises → async/await | event-loop | ✅ |
| 28 | The event loop | event-loop | ✅ |
| 29 | fetch & JSON | request-journey | ✅ |
| 30 | Web storage | storage | ✅ |
Capstones ✅: react-task-board (React) · portfolio page (/projects/portfolio-page) · habit tracker (/projects/habit-tracker)

## Phase 3: React (started)
Runner ✅ (sucrase compiles JSX in the page; React is bundled by `pnpm vendor` and inlined into a sandboxed iframe via an import map, no network or CORS needed) · Lesson 1 ✅ React: components, props and state (react-render visual) · Lesson 2 ✅ Effects, dependencies and cleanup (effects visual) · Lesson 3 ✅ Lists and keys (keys visual) · Lesson 4 ✅ Forms and controlled inputs (forms visual) · Lesson 5 ✅ Hooks, rules and custom hooks (hook-slots visual) · Lesson 6 ✅ How updates work / reconciliation (reconcile visual) · Lesson 7 ✅ Performance and when not to optimise (perf visual) · Lesson 8 ✅ Accessibility (a11y-lab visual)
Capstone 1 ✅ Task board in React (/projects/react-task-board) · Capstone 2 ✅ Recipe finder, async data (/projects/react-recipe-finder)
Next ⬜: a form-heavy React capstone; React Native/Next.js tracks are later phases

## DSA D0–D2, Python + JavaScript (target ≈ 35 problems)
Foundations ✅: Big-O · How computers store data · Recursion · DS toolbox · D3: Graphs BFS/DFS (graph-traversal) · Dynamic programming (dp-table) · Backtracking (backtracking) · Union-Find (union-find) · Greedy (greedy) · Tries (trie) · Bit manipulation (bits)
D4 advanced ✅: Fenwick & segment trees (fenwick) + range-sum-query-mutable, count-smaller-after-self, reverse-pairs · Weighted graphs: Dijkstra & MST (weighted-graph) + network-delay-time, min-cost-connect-points, path-minimum-effort · String search: KMP (kmp) + find-first-occurrence, longest-happy-prefix, shortest-palindrome · Advanced DP: bitmask & tree (bitmask-dp) + partition-k-subsets, shortest-path-visiting-all-nodes, house-robber-iii · Number theory (number-theory) + count-primes, modular-power, permutation-sequence · Amortized analysis (amortized) + queue-using-stacks (D3), max-frequency-stack
D5 expert ✅: Hard problems: P, NP & heuristics (hardness) + russian-doll-envelopes, minimum-window-substring, regular-expression-matching · Balanced trees: AVL (avl) + recover-bst, kth-ancestor · Correctness & invariants (invariant). D5 exam ✅
D2 core ✅: Linked lists (linked-list) · Trees & BSTs (tree) · Two pointers & sliding window (sliding-window)
Batch 1 ✅ (11): two-sum, contains-duplicate, valid-anagram, valid-palindrome, best-time-to-buy-sell-stock, valid-parentheses, binary-search, missing-number, majority-element (D1) · maximum-subarray, climbing-stairs (D2)
Batch 2 ✅ (23): group-anagrams, top-k-frequent, product-except-self, longest-consecutive, three-sum, container-most-water, longest-substring-no-repeat, search-rotated-array, find-min-rotated, reverse-linked-list, merge-two-lists, middle-of-linked-list, invert-tree, max-depth-tree, level-order, validate-bst, kth-largest, merge-intervals, insert-interval, number-of-1-bits, counting-bits, house-robber, coin-change
Complexity Lab v1 ✅ (/labs + Big-O lesson; JS in a Worker, 3 challenges, log-log plot, fitted exponent)
Batch 3 (D3) ✅ (10): number-of-islands, subsets, permutations, combination-sum, generate-parentheses, longest-increasing-subsequence, unique-paths, edit-distance, word-break, course-schedule
Batch 4 (D3) ✅ (10): longest-common-subsequence, decode-ways, partition-equal-subset-sum, house-robber-ii, min-path-sum, rotting-oranges, flood-fill, number-of-provinces, shortest-path-binary-matrix, is-graph-bipartite
Batch 5 (D3) ✅ (4): redundant-connection, graph-valid-tree, count-components, path-exists-in-graph
Batch 6 (D3) ✅ (5): jump-game, jump-game-ii, gas-station, non-overlapping-intervals, partition-labels
Batch 7 (D3) ✅ (6): implement-trie, word-dictionary, longest-common-prefix, single-number, power-of-two, hamming-distance
linked-list-cycle ✅ (new CycleList test type: {values, pos})
min-stack ✅ (new `Ops` class-design test type: script of method calls)

## System Design S0–S1 (target 8 lessons)
All 8 ✅: how the web works · client-server & APIs · what is system design · latency/throughput/availability · estimation · networking basics · scaling · caching
Tools ✅: capacity calculator · request journey · availability · scaling · cache simulator

## Platform
Track pages ✅ · Home dashboard ✅ · Pagefind search ✅ · Landing page ✅ · README/CONTRIBUTING/licences ✅ · 404 + footer + meta ✅ · Netlify headers ✅ · Mobile (375px) overflow check ✅
Level exams ✅ (/dsa/exam/D1–D5: mixed quiz + 3 timed problems + timer)
Static a11y lint ✅ (`pnpm a11y` after `pnpm build`, also in CI: lang, title, h1, heading order, alt, names, labels, duplicate ids)
Review tooling ✅ (`pnpm review` → tick items in content/REVIEW.md → `pnpm promote`)
Before public launch ⬜: manual keyboard + screen-reader pass, real-browser check of every visual, human review → `status: stable`, connect Netlify

## Backend: FastAPI (started)
Runner ✅ (worker + pinned FastAPI, API Explorer; shim tested with real Python in CI) · Lesson 1 ✅ Your first endpoint (/learn/backend-fastapi/fastapi-first-endpoint) · Lesson 2 ✅ Request bodies and validation (body-validation visual, model checked against 28 real FastAPI responses in validation-fixtures.json)
Done ✅: errors and status codes (replies captured from real FastAPI 0.136.1 in the browser; fixture src/visuals/status-fixtures.json).
Done ✅: dependencies (call orders recorded from real FastAPI; fixture src/visuals/dependency-fixtures.json).
Done ✅: CRUD capstone /projects/fastapi-library-api (reference solution in content/solutions/ was run against every rubric item on real FastAPI).
Spike ✅: SQL runs in the browser via Python's built-in sqlite3 inside Pyodide (docs/decisions/ADR-0002-sql-in-pyodide.md).
Done ✅: SQL track started (track backend-sql): in-browser SQL runner (src/runners/sql-*.ts, tested against real sqlite3), lesson sql-select-where, SELECT visual whose model matches real SQLite on every filter/sort/limit combination.
Done ✅: sql-aggregates-group-by (COUNT/SUM/AVG, GROUP BY, HAVING, NULL; group visual model matches real SQLite on every combination; the lesson notes the real floating-point noise seen in the browser).
Done ✅: sql-joins (INNER/LEFT, IS NULL for missing matches, COUNT(*) vs COUNT(col), filter in ON vs WHERE; join visual model matches real SQLite on all 18 combinations; presets checked in the browser).
Done ✅: sql-insert-update-delete (CRUD writes, no-WHERE danger, constraints; write-lab outcomes for 8 statements match real SQLite; presets checked in the browser).
Done ✅: sql-indexes (EXPLAIN QUERY PLAN checked in the browser's SQLite 3.39 and locally; index-lab plan text equals real SQLite for all 28 query/index combinations).
Done ✅: sql-transactions (atomicity: commit, rollback, crash with and without a transaction; transaction-lab steps match real SQLite using two connections to one file; presets checked in the browser; playground no longer shows '-1 rows changed' for BEGIN/COMMIT).
Done ✅: sql-from-python (placeholders, SQL injection; injection-lab results come from real SQLite and are re-checked by a test; the lesson's app was run in the browser on real FastAPI and 6 presets matched).
Done ✅: SQL capstone /projects/sql-library-reports (9 questions; reference solution content/solutions/sql-library-reports.sql matches content/solutions/sql-library-reports.expected.json on real SQLite in a test, and was run in the browser's SQLite 3.39 with every answer matching). Project pages now support SQL starters.
Spike ✅: JWT and password hashing in the browser (docs/decisions/ADR-0003-jwt-and-password-hashing-in-pyodide.md): PyJWT, argon2-cffi and bcrypt work; hashlib.pbkdf2_hmac/scrypt and passlib PBKDF2 do not.
Done ✅: API Explorer headers field (request headers parsed by src/runners/http-headers.ts, passed through the worker to the ASGI shim; response headers shown; tested with real Python and in the browser with HTTPBearer: no token gives 401 Not authenticated, a Bearer token reaches the app, 401 replies show www-authenticate).
Done ✅: fastapi-password-hashing (argon2id, salts, same-error login; password-storage visual: SHA-256 values equal real hashlib, argon2 strings captured from and verified with the real library in the browser; all 8 presets and the change-password exercise run in the browser).
Done ✅: fastapi-jwt-auth (JWT with PyJWT, Bearer tokens, 401 vs 403, protected routes; jwt-lab computes HS256 in TypeScript and matches real PyJWT tokens captured in the browser and Python's hmac; all 10 presets, the login-then-use-token flow and the /refresh exercise were run in the browser).
Spike ✅ + Done ✅: testing in the browser (ADR-0004: TestClient needs threads, so a small pytest-style runner with httpx; fastapi-testing lesson; the runner is tested with real Python and the lesson's tests, the nine broken app versions and the exercise were run in the browser).
Done ✅: fastapi-settings (pydantic-settings: env vars, .env, precedence, type errors, extra=ignore, SecretStr; settings-resolver rules match real pydantic-settings on every offered value; app, 9 requests and the max_todos exercise run in the browser; the 'Running it for real' part is explanation only and says so).
Done ✅: FastAPI capstone 2 /projects/fastapi-secure-notes (auth + tests + settings). New: a built-in requirements check that runs the project's 19 acceptance tests against the learner's own app (content/solutions/fastapi-secure-notes.acceptance.py); the reference solution meets 19/19, the untouched starter 0/19, and ten deliberately broken versions were each caught by the right requirement, all run in the browser.
Done ✅: fastapi-testing-database (parametrize, pytest.raises, a fresh in-memory SQLite database per test, overriding the DB dependency; the runner's test ids equal real pytest 9.0.2's, checked against a captured fixture; the lesson's starter showed exactly the two boundary failures, and the fixed version plus the two TODO tests passed 15/15 in the browser).
Next ⬜: the backend track review (read every Backend lesson once for clarity and consistency) and the manual review of preview items. SQL editor has no syntax highlighting (a SQL language package would be a new dependency: ask first).

## Spikes
Pyodide + FastAPI ✅ (see docs/decisions/ADR-0001-fastapi-in-pyodide.md): go with conditions. Sync `def` endpoints need the anyio thread-pool workaround. No product code yet.

## Swift language track (`ios-swift`) — started
Decision: `docs/decisions/ADR-0005-swift-recorded-and-verified.md`. A browser cannot compile Swift, so every example is a real file in `src/swift/<group>/<name>.swift` whose output is recorded (`<name>.out`) by running it with the real toolchain (Swift 6.4.2 here). `pnpm swift:record` writes the outputs; `pnpm swift:verify` (part of `pnpm check`) re-runs every snippet and fails if a recorded output, a compile error or a trap no longer matches. Options live in an optional `<name>.expect` file (`compile-error`, `trap`, `allow-warnings`). Lessons may not contain ```swift fences (lint): use `<SwiftRun id="group/name" />` or `<SwiftCases items=[...] />`.
Structure follows the official book *The Swift Programming Language* (6.4), chapter order from its public source (`swiftlang/swift-book`, `TSPL.docc`); every explanation is original wording. The docs site itself is JavaScript-only, so the "Official reference" links at the end of each lesson follow its URL pattern and were not opened.

Done ✅: 1 Your First Program (Guided Tour) · 2 Constants and Variables · 3 Numbers, Text and True/False (The Basics) · 4 Operators (Basic Operators) · 5 Strings and Characters · 6 Arrays, Sets and Dictionaries (Collection Types, with a first look at optionals so lookups make sense) · 7 Making Decisions and Repeating Things (Control Flow).
Roadmap ⬜ (order = the book's order, grouped by level):
- L1 Foundations (continued): 8 Functions · 9 Optionals in depth (nil, if let, guard let, ??, optional chaining) · 10 Closures · 11 Enumerations · 12 Structures and Classes · 13 Properties · 14 Methods and Subscripts · 15 Initialization and Deinitialization · 16 Inheritance · 17 Error Handling
- L2 Builder: 18 Protocols · 19 Extensions and Nested Types · 20 Generics · 21 Type Casting · 22 Automatic Reference Counting · 23 map/filter/reduce · 24 Codable and JSON · 25 Property wrappers and result builders (intro)
- L3 Professional: 26 Concurrency (async/await, Task, actors, Sendable) · 27 Opaque and Boxed Types (some/any) · 28 Memory Safety · 29 Access Control · 30 Macros (intro) · 31 Testing (Swift Testing) · 32 Swift Package Manager
- L4 Expert: 33 Advanced Operators · 34 Performance and copy-on-write · 35 API design guidelines · 36 Swift interview questions
Limits: no in-browser Swift (a future remote or WebAssembly runner can reuse the snippet files); only macOS command-line Swift 6.4.2 was used; UIKit/SwiftUI examples belong to the later SwiftUI track.
