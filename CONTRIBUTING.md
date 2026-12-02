# Contributing to DevLadder

Thanks for helping. The bar is **quality over quantity**: one excellent lesson beats five thin ones.

## Ground rules

1. **Add, don't edit published contracts.** Never rename or remove a published content `id` or URL (see `content/ids.lock.json`). If a URL must move, add a redirect in `content/redirects.json`.
2. **Problem tests are append-only.** Add new tests and bump `revision`; never change or delete existing ones.
3. **Original wording only.** Don't copy problem statements or explanations from LeetCode, books or vendor docs. Common problem names are fine.
4. **Design tokens only.** No raw hex/rgb colours in components or lessons; use the tokens in `src/styles/tokens.css`. (Lesson text that *teaches* colour syntax can mark the line with `{/* design-ok */}`.)
5. **New work ships as `status: preview`.** A maintainer promotes it to `stable` after review: `pnpm review` writes a checklist to `content/REVIEW.md`; tick `[x]` the items you reviewed and run `pnpm promote` (or `pnpm promote lesson:<id> problem:<id>`; add `--dry` to preview).
6. Run **`pnpm check`** before opening a PR.

## Adding a lesson

1. Create `src/content/lessons/<track>/<module>/<slug>.mdx`. Copy a neighbouring lesson for the frontmatter.
2. Follow the section order (the linter enforces it):
   `What is it?` → `Why do we need it?` → `How does it work?` → `See it` → `Real-world examples` (≥ 3: an everyday analogy, mini code, a production story) → `Play with it` → `Try it` → `Common mistakes` → `Interview angle` → `Recap` → `Quiz`.
3. Add at least one `visuals:` and one `playables:` id (from `src/visuals/manifest.ts`).
4. Add `src/content/quizzes/<id>.yaml` with **≥ 5 questions**. Every wrong option needs a `why`.
5. Add the id and URL to `content/ids.lock.json`, and update `content/STATUS.md`.

## Adding a DSA problem

1. `src/content/problems/<id>.yaml`: statement, constraints, examples, `signature`, **≥ 6 tests** (include edge cases), 4 hints, approaches, 3 real-world uses.
   - Linked lists and trees are plain arrays in tests (trees in level order with `null`), with types `ListNode` / `TreeNode`.
   - Use `compareMode: unordered` or `unordered-deep` when any order is valid.
2. Reference solutions: `src/content/solutions/python/<id>.py` and `src/content/solutions/javascript/<id>.js`.
3. `pnpm solutions` runs them against the tests with real Python and Node. A solution isn't done until it passes.

## Adding a visual

1. Put the logic in a plain `src/visuals/<name>.ts` with a `*.test.ts`, and the UI in `<Name>.tsx`, wrapped in `VisualFrame`.
2. Use `usePermalink` for state (shareable links) and `useTimeline` for step-through animations.
3. Write a caption that describes the current state in words (screen readers read it).
4. Register it in `src/visuals/manifest.ts` and `src/components/Visual.astro`, and add it to `/labs`.
5. Never render user-supplied HTML with `innerHTML`.

## Review checklist (for maintainers promoting to `stable`)

- [ ] Technically accurate; code runs; numbers in examples are right
- [ ] Clear for a beginner: jargon defined at first use, short sentences
- [ ] Visual works by keyboard, has a meaningful caption, and works in light, dark and high-contrast themes
- [ ] Quiz explanations teach, not just mark
