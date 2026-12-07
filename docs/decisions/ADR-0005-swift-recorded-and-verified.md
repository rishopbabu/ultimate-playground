# ADR-0005: Teach Swift with recorded, verified output (no in-browser Swift yet)

- **Status:** Accepted
- **Date:** 2026-12-09
- **Plan reference:** PLAN §2 (Swift language: "Swift to WebAssembly, with a fallback"), §9.1 (Swift language track `ios-swift`)

## Question
How do learners run Swift in DevLadder, when Python and SQL run inside the page but a browser cannot compile Swift?

## What was checked
- A full Swift compiler does not run in a browser tab. SwiftWasm produces WebAssembly programs, but compiling them still needs the toolchain on a computer or a server, which breaks the "static and in-browser" rule (CLAUDE.md).
- This computer has the real toolchain: `swift --version` gives Apple Swift 6.4.2 (the Swift Programming Language book it matches is the 6.4 edition).
- The official documentation site is a JavaScript page, so chapter order and topics were taken from the book's public source repository (`swiftlang/swift-book`, directory `TSPL.docc`). Only the structure was used; all explanations are written fresh.

## Decision
Swift lessons use **recorded, verified output** instead of live execution:
1. Every Swift example is a real file, `src/swift/<group>/<name>.swift`. The lesson shows it with the `SwiftRun` component.
2. `pnpm swift:record` compiles and runs each file with the real toolchain and writes the result next to it (`<name>.out`). The reader sees the code, is invited to predict, and then reveals the recorded output ("Predict, then run").
3. `pnpm swift:verify` (part of `pnpm check`) compiles and runs every snippet again and fails if a recorded output no longer matches, if a snippet that should compile does not, or if it compiles with warnings. Results are cached by source hash and compiler version, so unchanged snippets are not re-run.
4. Compiler errors and runtime traps are taught too: a snippet can declare `// expect: compile-error` (the compiler's message is recorded) or `// expect: trap` (the fatal error text is recorded).
5. Lessons never contain unverified Swift in code fences; a lint rule fails the build if a `swift` fence appears in the Swift track.
6. Each lesson tells the reader how to run the code themselves (Swift Playgrounds, Xcode, or `swift file.swift`).

## Consequences
- Learners cannot edit and re-run Swift on the page. The UI says so ("recorded from real Swift 6.4.2"), and offers copy-to-run instructions. This matches the PLAN fallback.
- Every example is guaranteed to compile and to print what the page says, as of the recorded compiler version.
- A future in-browser or remote runner (PLAN: `swift-wasm` or `remote` adapter) can reuse the same snippet files unchanged.
- If `swift` is missing (for example on a CI machine), `pnpm swift:verify` skips re-running and reports that, but still checks that every snippet has a recorded output.

## Limits
- Only macOS command-line Swift 6.4.2 was used; Linux and other versions are untested.
- Snippets that need UIKit or SwiftUI cannot be run this way (they belong to the later SwiftUI track and its simulated preview).
- Language mode: the compiler's default (Swift 5 language mode) is used unless a snippet says otherwise, to keep basics free of concurrency-checking noise.
