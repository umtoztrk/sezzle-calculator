# Calculator Plan

> This is the historical initial plan. The two-field form, UI behavior and Compose setup were later replaced. See [README.md](README.md) for the current application.

Budget: 2–4 hours. Build P0 first, and cut from P2 upward.

## Shape

- `backend/`: Go standard library; pure `calc` package plus thin HTTP handler.
- `frontend/`: Vite, React, TypeScript; form, validator, API client. No arithmetic.
- Vite proxies `/api` to `:8080`, avoiding CORS.

## API contract

`POST /api/v1/calculate`

```json
{"operation":"divide","a":10,"b":4}
```

`200`: `{"result":2.5}`

Errors: `{"error":{"code":"DIVISION_BY_ZERO","message":"Cannot divide by zero."}}`

| Status | Codes |
|---|---|
| 400 | `INVALID_REQUEST`, `INVALID_OPERATION` |
| 405 | `METHOD_NOT_ALLOWED` |
| 422 | `DIVISION_BY_ZERO`, `INVALID_DOMAIN`, `RESULT_OUT_OF_RANGE` |

- Operations: `add`, `subtract`, `multiply`, `divide`.
- Optional: `power` (a^b), `sqrt` (a only; `b` is rejected), `percentage` (a% of b).
- Operands are JSON numbers. Missing, null, string, unknown or trailing data returns 400. Body limit: 1 KB.

## Numerical policy

- Use float64; document that it is unsuitable for exact money calculations.
- Return the unrounded result. The UI displays up to 15 significant digits, so 0.1 + 0.2 shows 0.3.
- Out-of-range input returns 400. Infinite results return 422.
- Negative square roots and NaN powers return `INVALID_DOMAIN`; zero to a negative power returns `DIVISION_BY_ZERO`.
- Normalize -0 to 0.

## UX edge cases

- Two labelled text inputs, operation select, Calculate button. Avoid decimal keypads, as iOS omits minus.
- Accept signs, decimals and exponents. Reject blanks, `1,5`, `0x10` and `Infinity` inline without a request.
- The server owns math errors; show its message and preserve inputs.
- Disable submission while pending. Editing clears the old result and discards late responses.
- Network failure, 5-second timeout or non-JSON response shows a retryable message.
- Hide `b` for `sqrt`. Announce results and errors to screen readers.
- Long results wrap; no horizontal scroll at 320px.

## Acceptance checks

**P0**
1. Four operations work through the UI, including negatives and decimals.
2. Division by zero returns the exact 422 JSON and appears in the UI.
3. Table-driven Go tests cover operations, overflow and every error code.
4. Frontend tests cover validation, request payload, success, server error and network failure.
5. Coverage commands run for both layers: target 90% Go, 80% frontend.
6. README contains setup, curl examples, decisions and coverage results; `PROMPTS.md` contains actual AI prompts.

**P1**
7. Stale responses never replace newer state.
8. Keyboard-only use and 320px layout work.

**P2**
9. Optional operations, with tests.
10. `docker compose up` serves the app.

Out of scope: history, authentication, persistence, expression parsing.
