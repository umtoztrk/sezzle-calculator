# Test coverage

Measured on 17 December 2026. The [README](README.md#testing-and-coverage) lists the commands for regenerating the reports.

## Backend

The local Go toolchain (`go version go1.27.5 windows/amd64`) measured statement coverage. Both packages also passed with `go version go1.26.12 linux/amd64` in `golang:1.26-alpine`, the toolchain that builds the shipped binary.

| File | Covered | Total | Coverage |
| --- | ---: | ---: | ---: |
| `calc/calc.go` | 25 | 25 | 100% |
| `main.go` | 55 | 59 | 93.2% |
| **Total** | **80** | **84** | **95.2%** |

The 34 calculation cases include signed zero, precision limits, overflow, underflow and domain errors. HTTP tests cover request validation, body read errors, response codes, static files and routing. The four uncovered statements select the default static directory and start the server.

## Frontend

All 79 tests passed on Node.js v24.12.0 with npm 11.6.2 and Vitest 4.1.12 (win32-x64). V8 measured the React components, keypad and API client. The mount entry point, CSS and build configuration are excluded.

| File | Statements | Branches | Functions | Lines |
| --- | ---: | ---: | ---: | ---: |
| `src/App.tsx` | 89/91 | 64/67 | 15/15 | 81/82 |
| `src/CopyButton.tsx` | 21/21 | 18/18 | 6/6 | 16/16 |
| `src/api.ts` | 9/9 | 14/14 | 2/2 | 7/7 |
| `src/keypad.ts` | 79/79 | 121/124 | 10/10 | 65/65 |
| **Total** | **99%** | **97.3%** | **100%** | **99.41%** |

The component tests use mocked responses to check full-precision request bodies, retries, queue order, cancellation, timeouts, errors and keyboard input. The 11 new tests cover clipboard results and failures, delayed feedback, focus and key releases. The report includes the new copy component. No aggregate coverage metric decreased.

## Production checks

TypeScript 6.0.3, Vite 8.4.4 and Docker 29.6.2 (client and server) built the application. Chrome 159.0.8154.107 exercised the container with its real API, including offline recovery and delayed requests. Clipboard checks covered both granted and denied permissions. The display stayed at 111px at 320×568 and 140px at 390×844, 768×1024 and 1440×900. Long expressions, errors and pending requests left the keypad in place. These checks are separate from the coverage measurements.
