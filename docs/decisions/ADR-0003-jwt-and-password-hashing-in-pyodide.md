# ADR-0003: JWT and password hashing in the in-browser FastAPI runner

- **Status:** Accepted as *go with conditions* (spike only; no product code written yet)
- **Date:** 2026-12-07
- **Plan reference:** Backend track, auth lessons (after ADR-0001 and the FastAPI lessons)

## Question
Can learners build real token-based login (JWT plus hashed passwords) in the in-browser FastAPI runner, with no server?

## What was tested
In Chrome, in the existing runner (Pyodide v314.0.8, Python 3.14), from inside the learner's own app code using top-level `await micropip.install(...)` (the runner executes user code with `runPythonAsync`, so this works without changing the runner).

## Results (all observed)
| Check | Result |
|---|---|
| `micropip.install("pyjwt")` | Works. PyJWT 2.15.1 |
| `jwt.encode` / `jwt.decode` with HS256 | Works; a token has 3 dot-separated parts; `decode` returns the claims |
| Wrong secret | `InvalidSignatureError: Signature verification failed` |
| Expired `exp` claim | `ExpiredSignatureError: Signature has expired` |
| Short HMAC key (6 bytes) | Works but PyJWT emits `InsecureKeyLengthWarning` (minimum recommended 32 bytes for SHA-256). Lessons must use a key of at least 32 bytes |
| `hashlib.pbkdf2_hmac` | **Missing** in Pyodide's `hashlib` |
| `hashlib.scrypt` | **Missing** |
| `hashlib.sha256`, `hmac.compare_digest` | Present |
| `passlib` (`pbkdf2_sha256`) | Installs but fails: `AttributeError: module 'hashlib' has no attribute 'pbkdf2_hmac'`. Do not use |
| `argon2-cffi` (argon2id) | Works. With `time_cost=1, memory_cost=8192, parallelism=1`: hashing about 4 ms, correct password verifies, wrong password raises `VerifyMismatchError` |
| `bcrypt` | Works. With `rounds=4`: about 2 ms, correct and wrong passwords check correctly, hash prefix `$2b$04$` |

## Decision
Teach password hashing with **argon2id** (`argon2-cffi`), and mention bcrypt as the other common choice. Teach tokens with **PyJWT** and HS256. Use `fastapi.security.HTTPBearer` (header `Authorization: Bearer <token>`) and a JSON login body, so no form parsing package (`python-multipart`) is needed.

## Conditions and unknowns
- **The API Explorer cannot send custom headers yet.** A Bearer token needs an `Authorization` header, so the explorer (UI, worker message and ASGI shim in `src/runners/fastapi-shim.ts`) must gain a headers field first, with a test.
- The low cost settings used in the spike (`memory_cost=8192`, `rounds=4`) are for the browser demo only; lessons must say real systems use much stronger settings.
- Installing these packages needs internet at run time (from PyPI, like FastAPI) and adds start-up time that was **not measured**.
- Only HS256 was tested. Asymmetric algorithms (RS256, ES256) need the `cryptography` package and were not tested.
- `OAuth2PasswordRequestForm` (form-encoded login) needs `python-multipart` and was not tested.
- Cookies, refresh tokens and OAuth flows were not tested and are out of scope for the first lessons.
