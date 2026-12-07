# Launch-critical review shortlist

The full checklist (`content/REVIEW.md`, made by `pnpm review`) has 185 items. This is the short list to do **first**: 12 lessons and 2 problems, about **4 to 5 hours** in total. It is chosen for three reasons: a new learner meets these first, wrong advice or wrong numbers here would do the most harm, or they are the first time a learner runs code in the browser.

Nothing on this list has been promoted. Ticking a box means *you* read it and stand behind it.

## How to work
1. `pnpm build && pnpm preview`, then open each page. Read it as a beginner would. Run the visual, run the "Try it" editor, answer the quiz, and tab through it with the keyboard.
2. Tick the box here when you are happy. If something is wrong, fix the lesson (text edits are fine; never rename an id or URL) and tick it afterwards.
3. When you have ticked items, run the dry run first, then the real one (see the end).

## A. The front door (what a new learner sees first) · about 62 min
- [ ] [What is the web?](/learn/frontend-web/what-is-the-web) · 12 min. *Look for:* tone, any jargon used before it is explained, and whether the analogies are right.
- [ ] [Your First Page in 60 Seconds](/learn/frontend-web/first-page) · 10 min. *Look for:* try it as a total beginner with a stopwatch. Is "60 seconds" honest? Does the editor behave on a slow connection?
- [ ] [How Computers Store Data](/learn/dsa/dsa-memory) · 20 min. *Look for:* the first DSA a beginner meets. Is the memory picture correct and is the Python and JavaScript wording consistent?
- [ ] [Big-O Notation](/learn/dsa/big-o-notation) · 20 min. *Look for:* every complexity statement, the growth-rate visual, and whether the quiz answers are defensible.

## B. Facts and numbers only a person can judge (System Design) · about 75 min
These contain the figures (latency, capacity, availability) that I could not verify against a source. Check each number against a source you trust and fix or soften anything doubtful.
- [ ] [How the Web and Apps Work](/learn/system-design/sd-how-the-web-works) · 15 min. *Look for:* the 8 numeric claims.
- [ ] [Latency, Throughput and Availability](/learn/system-design/sd-core-vocabulary) · 20 min. *Look for:* the availability ("nines") figures and the latency examples.
- [ ] [Caching](/learn/system-design/sd-caching) · 20 min. *Look for:* hit-rate and speed-up numbers; is the "cache" visual's model a fair simplification?
- [ ] [Back-of-the-envelope estimation](/learn/system-design/sd-back-of-envelope) · 20 min. *Look for:* the worked estimates: do the powers of ten and the arithmetic hold?

## C. Security advice and first-run experience (Backend) · about 92 min
Wrong advice in a security lesson matters most. These were checked against real libraries in Chrome, but wording and judgement are yours.
- [ ] [FastAPI: Your First Endpoint](/learn/backend-fastapi/fastapi-first-endpoint) · 25 min. *Look for:* the first time a learner runs Python in the browser: the "downloads about 10 MB" message, the wait, what happens on a failed download. Try it offline too.
- [ ] [FastAPI: Storing Passwords Safely](/learn/backend-fastapi/fastapi-password-hashing) · 22 min. *Look for:* is the advice correct and complete enough? Are the deliberately weak browser-demo settings clearly labelled as demo-only?
- [ ] [FastAPI: Login Tokens (JWT) and Protected Routes](/learn/backend-fastapi/fastapi-jwt-auth) · 25 min. *Look for:* 401 versus 403, the "payload is readable" warning, and the note that refresh tokens are not covered.
- [ ] [SQL: Reading Data with SELECT](/learn/backend-sql/sql-select-where) · 20 min. *Look for:* the first SQL lesson: the NULL explanation, the playground's first run, and the plain-text editor (no highlighting).

## D. Problems: the first ones people try · about 30 min
- [ ] Binary Search (D1, easy): [Python](/dsa/python/binary-search) · [JavaScript](/dsa/javascript/binary-search)
- [ ] Two Sum (D1, easy): [Python](/dsa/python/two-sum) · [JavaScript](/dsa/javascript/two-sum)

*For each problem:* is the statement clear and in original wording? Run the starter in **both** Python and JavaScript, read the hints in order, and check the tests cover the edge cases. (The in-browser Python runner has not been tried on every problem, so this also confirms it works for a beginner.)

## When you have ticked items
Edit the ids to match what you ticked, then:

```bash
pnpm promote --dry lesson:what-is-the-web lesson:first-page lesson:dsa-memory lesson:big-o-notation lesson:sd-how-the-web-works lesson:sd-core-vocabulary lesson:sd-caching lesson:sd-back-of-envelope lesson:fastapi-first-endpoint lesson:fastapi-password-hashing lesson:fastapi-jwt-auth lesson:sql-select-where problem:binary-search problem:two-sum
```

The dry run lists what would change and writes nothing. Remove `--dry` to promote. Run `pnpm check` afterwards and commit.

## Optional, not launch-critical
- **Capstones:** the portfolio page is a 4-hour build, so it is not on this list. The two FastAPI and SQL projects have a built-in requirements check that I ran against a reference solution, the starter and deliberately broken versions, so they are lower risk.
- **The rest of the Backend lessons:** their examples, presets and exercises were all run for real; what remains is a read for clarity.
- **Accessibility:** a keyboard and screen-reader pass on a few pages (the playgrounds and visuals especially) is still needed. `pnpm a11y` is only a static lint.
