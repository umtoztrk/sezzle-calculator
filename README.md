# Full-Stack Calculator

A single-display desk calculator. The React keypad handles entry and formatting. A Go JSON API evaluates every operation.

<p>
  <img src="docs/images/calculator-desktop.png" width="72%" alt="Calculator on desktop showing 200 plus 10 percent equals 220">
  <img src="docs/images/calculator-mobile.png" width="22%" alt="Mobile keypad and copy control with the same result of 220">
</p>

## Features

- **Left-to-right arithmetic.** `2 + 3 × 4 =` gives 20. Change a pending operator before entering the next number. Press `=` again to repeat the last operation. Holding Enter or `=` does not repeat it.
- **Powers and roots.** Use xʸ for powers and x² for exponent 2. In `9 + √x =`, the root becomes the second operand, giving 12. A digit after the root replaces it.
- **Percentages.** `25 %` gives 0.25. Addition and subtraction use the first operand as the base, so `200 + 10 % =` gives 220. Multiplication, division and power use fractions. After an operator, % waits for a second operand.
- **Editing.** ± changes the sign even after a calculation. Backspace edits an entry or removes a pending operator. A digit or decimal point starts a new entry after a result.
- **Keyboard.** Use `+ - * / ^ %` and Enter or `=`, or Tab to a key and press Space. AC, Escape and Delete clear the display and cancel pending work.
- **Copy result** copies the displayed number, including any rounding. It is unavailable during requests, on errors and for invalid entries. Browser clipboard access requires localhost or HTTPS and may be denied.

## Technology stack

React 19, TypeScript, Vite and CSS power the UI. Lucide supplies the icons and Fontsource bundles DM Sans and Space Grotesk. The backend uses the Go standard library for HTTP, JSON, math and static files.

## Quick start with Docker

From the repository root, with Docker running, build and start the app.

```sh
docker build -t calculator .
docker run --rm -p 127.0.0.1:8080:8080 calculator
```

Open http://localhost:8080. The multi-stage build packages the compiled UI and a static Go binary in a non-root image. No database, API keys or runtime package installation are needed.

## Local development

Install Go 1.24 or later and Node.js 24 with npm. Start each terminal at the repository root.

**Terminal 1 — Go API**

```sh
cd backend
go run .
```

**Terminal 2 — React UI**

```sh
cd frontend
npm ci
npm run dev
```

Open the URL printed by Vite, normally http://localhost:5173. Vite forwards requests under `/api` to port 8080, so no cross-origin setup is required. For a production build, run `npm run build` in the frontend directory. This type-checks TypeScript and builds `frontend/dist`. The Go process serves that directory at http://localhost:8080 when started from `backend`. Set `STATIC_DIR` to override the directory.

## API examples

Send JSON to `POST /api/v1/calculate`. The examples use a POSIX shell.

```sh
curl -i http://localhost:8080/api/v1/calculate \
  -H 'Content-Type: application/json' \
  -d '{"operation":"divide","a":10,"b":4}'
# 200 {"result":2.5}

curl -i http://localhost:8080/api/v1/calculate \
  -H 'Content-Type: application/json' \
  -d '{"operation":"sqrt","a":81}'
# 200 {"result":9}

curl -i http://localhost:8080/api/v1/calculate \
  -H 'Content-Type: application/json' \
  -d '{"operation":"divide","a":1,"b":0}'
# 422 {"error":{"code":"DIVISION_BY_ZERO","message":"Cannot divide by zero."}}
```

| Operation | Meaning |
| --- | --- |
| `add`, `subtract`, `multiply`, `divide` | A + B, A − B, A × B, A ÷ B |
| `power` | A raised to B. Zero raised to zero returns 1. |
| `sqrt` | Principal square root of A. Omit B entirely. |
| `percentage` | A percent of B. For example, 25 percent of 80 returns 20. |

Use lowercase field names and JSON numbers. The body limit is 1,024 bytes. The API rejects missing or extra fields, nulls, numeric strings, overflowed inputs and trailing data. Go's JSON decoder uses the last value for repeated keys.

| HTTP status | Error codes |
| --- | --- |
| 400 | `INVALID_REQUEST`, `INVALID_OPERATION` |
| 404 | `NOT_FOUND` for unknown paths under `/api/` |
| 405 | `METHOD_NOT_ALLOWED` with `Allow: POST` |
| 413 | `PAYLOAD_TOO_LARGE` above 1,024 bytes |
| 422 | `DIVISION_BY_ZERO`, `INVALID_DOMAIN`, `RESULT_OUT_OF_RANGE` |

Zero raised to a negative power is a division-by-zero error. Negative square roots and non-integer powers of negative bases are outside the real domain.

## Testing and coverage

All 79 frontend tests passed. V8 measured 99% statement, 97.3% branch, 100% function and 99.41% line coverage. Go statement coverage was 95.2% overall and 100% in `calc`. See [COVERAGE.md](COVERAGE.md) for tool versions and per-file counts.

From `frontend` after `npm ci`, run the component and validation tests with Vitest, jsdom and Testing Library.

```sh
npm test
npm run coverage
npm run build
npm audit
```

From the repository root, run the Go package and HTTP tests and generate the coverage report.

```sh
mkdir -p coverage
cd backend
gofmt -l .
go vet ./...
go test -count=1 "-coverprofile=../coverage/go.out" ./...
go tool cover "-func=../coverage/go.out"
go tool cover "-html=../coverage/go.out" -o ../coverage/go.html
go build ./...
```

Generated reports are ignored by Git. Open `frontend/coverage/index.html` and `coverage/go.html` after running the commands above.

## Design decisions and limitations

The pure `calc` package returns errors that the HTTP handler maps to status codes and messages. The server serves individual assets without directory listings. Requests are independent. There is no history, persistence, authentication or expression parser.

React queues input while waiting for the API. A failed request discards queued keys and keeps the expression visible. Press `=` to retry the failed step, including after a five-second timeout. For example, if `200 + 10 %` fails offline, reconnect and press `=` for 20, then `=` for 220. Enter a digit or decimal point to start over.

Entries accept up to 24 characters, including exponents such as `2e-3`. Use a period for decimals. Numpad decimal always enters a period. Ambiguous commas stay visible and invalid. Incomplete entries remain editable, so typing `1` completes `2e+`.

Arithmetic uses IEEE 754 binary64 (Go `float64`). Precision loss and underflow make it unsuitable for exact monetary arithmetic. A JSON number too small to represent, such as `1e-400`, becomes zero in the API. The keypad rejects nonzero input that would convert to zero before sending it.

The server normalizes negative zero and returns the unrounded result. The client keeps a round-trip string for chained and repeated operations. Only the display rounds to 15 significant digits, so **0.1 + 0.2** shows **0.3** and **1 ÷ 3 × 3** still uses the full quotient. Integers through ±2⁵³ display exactly. If rounding would produce infinity, the display uses the original finite string. Live entries retain their typed precision.

## AI usage and prompt documentation

The code and documentation were developed with AI tools. ChatGPT interpreted the brief, coordinated the first sessions and implemented the single-display keypad. GPT-6.3 Astra built the first version and the later fixes, tests and interface polish. Claude planned, audited and verified the work, and Gemini reviewed it independently. [PROMPTS.md](PROMPTS.md) records the prompts and contributions in detail. [PLAN.md](PLAN.md) preserves the initial plan. The final application uses a single Dockerfile without Compose.
