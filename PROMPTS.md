# AI prompts

> **Translation note**
> ChatGPT translated the Turkish user messages into English for this log, including quotations in later prompts. The English text preserves the intent of those messages. The T3 Code comparison described below took place before translation.

Local paths and private thread identifiers have been replaced with visible redaction markers. The interface was branded "Forma" until the last phase, so earlier prompts use that name.

## Contributions

- **ChatGPT** interpreted the brief, coordinated the first T3 Code sessions and prepared the audit prompt. It also implemented the change from two input fields to the single-display keypad in `App.tsx` and `keypad.ts`, and wrote the first coverage report.
- **GPT-6.3 Astra** built the first full-stack version, rewrote the component tests for the keypad, and later implemented the correctness fixes, interaction polish, result copying and most documentation updates.
- **Claude Opus 5.5** wrote the initial plan, audited the project, made the design decisions for the later phases, wrote the delegation prompts and verified the results. It also made the final header, naming and favicon changes and wrote this contribution summary.
- **Gemini 4 Neon** proposed acceptance tests and reviewed the code twice. It did not edit files.

The T3 Code prompts below were compared with the original sessions. ChatGPT's part in the keypad is based on its own prompt to Astra and on T3 Code's record of the files changed while Astra edited only the tests. The ChatGPT conversation itself was not available for this check, so the user messages quoted from it could not be compared with the original.

## ChatGPT conversation

The project-related user prompts at the start of that chat were:

- Please review the latest email in my Gmail inbox with the subject "Fw: Sezzle | ACTION REQUIRED - Technical Assessment" and summarize what I need to do.
- Would you recommend using T3 Code again for this project? How would you approach the work?
- Let’s get started in T3 Code. Set the reasoning effort to High for Opus 5.5 and Medium for both Astra 6.3 and Neon.

## T3 Code sessions

The following prompts were sent by the coordinating assistant. Suggested checks are separate from measured test results.

### Claude Opus 5.5 · High

Calculator architecture | Plan only. In this new repository, design a small take-home calculator for a 2–4 hour budget. React + TypeScript responsive UI must call a Go REST microservice for all arithmetic. Require add, subtract, multiply, divide, input validation on both sides, JSON errors including zero division, unit tests and coverage for both layers, README with setup, API examples and decisions, actual AI prompts. Optional power, sqrt, percentage and Docker. Write only a concise English PLAN.md (max 400 words) with the API contract, numerical policy, UX edge cases and prioritized acceptance checks. Keep it simple and testable. No code, no other files, no installs, no git changes beyond that file, no external actions or delegation. Reply with the contract in brief.

### Gemini 4 Neon · Medium

Independent calculator QA | Review the proposed approach in PLAN.md if available. In chat only, give 8 concise, high-value acceptance tests with expected results for a responsive React calculator whose Go JSON API performs the arithmetic. Include invalid input, division by zero, keyboard, decimals, network errors and stale responses. No file changes, no commands other than reading the plan, no installs, no delegation or external actions. Do not claim tests ran.

### GPT-6.3-Astra · Medium

Build the full-stack calculator | Implement the actual app now in this repository only. Read PLAN.md as design input. Own frontend, backend, README and Dockerfile, leave PLAN.md and PROMPTS.md to others. Use React + TypeScript and Go REST with JSON. All arithmetic on server. Cover four basic operations, invalid data and division by zero. Prioritize a beautiful usable mobile-friendly calculator, clear visual hierarchy, keyboard controls, pending/error recovery and accessible validation. Keep dependencies and architecture lean for a 2–4 hour take-home. Include meaningful unit tests for both layers, actual coverage reports if possible and production build check. Document installation, running both layers, examples, tests, decisions and assumptions in English. Optional advanced operations and a single Dockerfile if practical. You may use project-local dependencies and existing developer tools. No system changes, no purchases, no account actions, no external publication, no git commit/push, no other agents. Report files, results and concrete blockers truthfully. Do not stall if Go is unavailable: finish source and tests.

### Gemini 4 Neon · Medium · Code review

Read-only review of the current frontend/src/App.tsx, frontend/src/api.ts and backend Go source against PLAN.md. The rest is still in progress. Identify up to three concrete user-visible correctness bugs with repro steps. Do not edit files, run builds, delegate or use external services. Respond briefly.

### GPT-6.3-Astra · Medium · Browser fixes

Please fix both browser-confirmed regressions and add tests: (1) Number.MAX_VALUE times 1 shows Infinity because the rounded string overflows. Fall back to the exact finite string when needed, including negative values. (2) In square root mode with A focused, entering 9, then + then 5 leaves A=95 instead of A=9 and B=5. Ensure focus moves when B mounts. Rerun frontend coverage and build, update the final reports. Keep all work local as before.

### ChatGPT · Display revision

Why did you choose to place two separate number fields at the top of the calculator?

Yes, let’s use a traditional calculator layout. Would you recommend adding more advanced mathematical operations?

### GPT-6.3-Astra · Medium · Keypad tests

Classic keypad regression tests. I am replacing the two fields with one display in parallel. You own ONLY frontend/src/App.test.tsx. Rewrite the tests now to exercise the new public behavior, keeping useful API, timeout, error recovery and stale response checks. Keep the existing accessible button names, except Swap values is replaced by Square, and Percentage of becomes Percent. No textboxes or select. Result is one output labelled Result (initial 0) and a separate line labelled Expression. Enter or = calculates, Esc or Clear all cancels even pending requests. Digits replace a result. Collapse duplicate decimals. Arithmetic stays server-side via unchanged api.ts. Include 8 × 7 = 56, repeated = repeats last operation, left-to-right 2 + 3 × 4 = 20, changing pending operator, unary square root after a number, Square via power with b:2, standalone 25% via percentage with b:1, 200 + 10 % = 220 via percentage(10,200) then add(200,20), +/- sign, keyboard and both signs of MAX_VALUE. Mock fetch and wait for visible results, avoid testing private state. Write tests only, no other files, no installs/commits or external actions. I will run them when the implementation lands. Report when written.

## Audit and follow-up

The ChatGPT messages have no exact timestamps. Quoted prompts inside later messages are part of the originals.

### User messages to ChatGPT before the audit

Aren’t we already using Opus in T3 Code?

---

Yes, that’s right. Please give me just the prompt to send to Opus.

Have we tested how the calculator handles division by zero and other mathematical errors?

### Audit · Claude Opus 5.5 · High

<details>
<summary>Audit prompt · prepared with ChatGPT at the user's request and sent by the user</summary>

```text
You are Claude Opus 5.5 High, acting as the lead software architect and technical orchestrator for our Sezzle Technical Assessment project.

Project directory: [redacted: local path]

TEAM
- Claude Opus 5.5 High (you): Architecture, technical decisions, task delegation, and final quality control.
- Codex GPT-6.3 Astra Medium: Implementation, bug fixes, automated tests, and documentation.
- Gemini 4 Neon Medium: Independent code review, adversarial testing, and UX evaluation.

Do not write implementation code yourself. Coordinate the other agents through T3 Code where supported. If direct delegation is unavailable, provide exact prompts for me to forward to each agent. Never claim another agent completed work without receiving its actual results.

CURRENT STATUS
The application is already implemented using React, TypeScript and Go REST API. The interface was recently redesigned into a traditional single-display calculator. The latest local commit is 4f3d67a.

Read the entire repository, including README.md, PLAN.md, PROMPTS.md, COVERAGE.md, implementation files and tests. Treat PLAN.md as the initial design because some decisions have changed since then.

ORIGINAL SEZZLE REQUIREMENTS
- Full-stack calculator with React frontend and backend microservice.
- React with TypeScript preferred.
- Go backend preferred.
- All arithmetic performed through the backend REST API.
- Addition, subtraction, multiplication and division.
- Optional exponentiation, square root and percentage.
- Intuitive, responsive user interface.
- Input validation and proper error handling on both layers.
- JSON API responses.
- Clean, idiomatic, readable and maintainable code.
- Unit tests and coverage reports for both layers.
- README with setup, execution instructions, API examples and design decisions.
- Optional Dockerfile for full-stack deployment.
- AI tools are explicitly permitted, but all prompts used must be shared.
- Approximately 2–4 hours of development effort.
- Prioritize correctness, clarity and maintainability over additional features.

YOUR FIRST TASK — COMPREHENSIVE TECHNICAL AUDIT

Evaluate this repository as if you were a senior Sezzle engineer reviewing a candidate's submission.

Do not assume that existing tests passing means the calculator is correct. Independently verify mathematical correctness, edge cases, API behavior and real user interactions.

1. MATHEMATICAL CORRECTNESS

Inspect existing test coverage and identify missing cases. Verify at minimum:

- Division by zero, including 0/0 and division by negative zero.
- Negative numbers and sign changes.
- Negative square roots.
- Square root of zero.
- Zero raised to negative powers.
- Zero raised to zero and whether the chosen behavior is documented.
- Negative bases with fractional exponents.
- Negative and fractional exponents.
- Floating-point precision, including 0.1 + 0.2.
- Repeating decimals, including 1/3.
- Precision loss during chained calculations.
- Very large and very small numbers.
- Overflow, underflow, Infinity, NaN and negative zero.
- Percentage calculations in different contexts:

  200 + 10% = 220
  200 - 10% = 180
  200 × 10% = 20
  200 ÷ 10% = 2000
  25% = 0.25
- Chained percentage calculations.
- Mathematical behavior near floating-point limits.

2. TRADITIONAL CALCULATOR BEHAVIOR

Verify that the redesigned calculator behaves intuitively:

- Sequential arithmetic and left-to-right evaluation.
- Repeated equals operations.
- Consecutive operator presses and operator replacement.
- Starting a new calculation after receiving a result.
- Continuing calculations using a previous result.
- Multiple decimal points and leading zeros.
- Backspace, AC and sign toggle behavior.
- Switching between unary and binary operations.
- Negative second operands.
- Empty or incomplete inputs.
- Recovery after mathematical errors.
- Rapid button presses while a request is pending.
- Keyboard and mouse interaction consistency.
- Scientific notation input.
- Long expressions and results on small screens.

Clearly distinguish actual bugs from intentional calculator design choices.

3. BACKEND AND API REVIEW

Verify:
- Malformed JSON and unexpected fields.
- Missing operands, null values and incorrect data types.
- Unsupported operations.
- Invalid HTTP methods.
- Request body limits.
- Appropriate HTTP status codes.
- Consistent JSON error responses.
- Numerical validation before and after calculations.
- Concurrent requests and statelessness.
- Timeouts and error recovery.
- Whether any arithmetic is incorrectly performed by the frontend.
- Basic security, dependency hygiene and production configuration.

4. FRONTEND AND UX REVIEW

Evaluate:
- Visual quality and consistency.
- Traditional calculator usability.
- Mobile responsiveness, including 320px width.
- Accessibility and screen-reader behavior.
- Keyboard navigation.
- Loading and error states.
- Network failures and malformed API responses.
- Cancellation, race conditions and stale responses.
- Whether normal users can understand every button without instructions.

5. CODE QUALITY

Review:
- Separation of concerns.
- State management complexity.
- Idiomatic React, TypeScript and Go.
- Unnecessary abstractions and dependencies.
- Naming, readability and maintainability.
- Dead code and redundant logic.
- Whether the project is appropriately scoped for a 2–4 hour take-home assignment.
- Whether a new graduate could confidently explain every architectural decision during an interview.

6. TESTING AND DELIVERY

Review the quality of the tests, not just the coverage percentages.

Require actual execution of:
- Frontend unit tests and coverage.
- Backend unit tests and coverage.
- TypeScript type checking.
- Production build.
- Go vet and formatting checks.
- Docker build and end-to-end verification of the latest revision.
- Browser-based checks against the real backend.

Verify that documentation, coverage reports and prompt records accurately reflect the final implementation.

7. FEATURE SCOPE

Give an independent recommendation on whether we should add any further mathematical operations, such as logarithms, factorials, trigonometry or parentheses.

Do not add features simply to make the project look more impressive. Evaluate their benefit against Sezzle's explicit priorities, increased complexity and testing requirements.

8. AGENT WORKFLOW

First, conduct your own independent audit.

Then prepare a separate independent adversarial review task for Gemini 4 Neon Medium without revealing your conclusions beforehand.

Compare both reviews and validate findings before accepting them.

Afterward, prepare a prioritized implementation task for Codex GPT-6.3 Astra Medium covering confirmed issues and missing tests.

After implementation, perform a final review and require regression testing.

IMPORTANT RULES
- Do not modify any files during the initial audit.
- Do not introduce unnecessary features or dependencies.
- Preserve the existing retro physical calculator design.
- Preserve the traditional single-display interaction model.
- Never fabricate test results, execution times, coverage numbers or agent responses.
- Record actual AI prompts accurately in PROMPTS.md during the implementation phase.
- Do not change historical timestamps or Git history.
- Do not push to GitHub, publish, deploy or submit anything to Sezzle.
- Do not make purchases or use additional paid APIs.
- Keep all work within the project directory.

FIRST RESPONSE FORMAT

Respond in Turkish, keeping code and repository documentation in English.

Provide:
1. Current project assessment.
2. Sezzle requirements compliance matrix.
3. Confirmed bugs with reproduction steps and evidence.
4. Missing mathematical edge cases and tests.
5. Findings classified as Critical, High, Medium or Low.
6. Recommended improvements and their justification.
7. Features we should deliberately avoid.
8. Your independent assessment of submission readiness.
9. The exact next prompt for Gemini 4 Neon Medium.

Start with the audit only. Wait for my approval before implementation begins.
```

</details>

### User message to ChatGPT after the audit prompt

The exact position of this message is unknown.

Please share the prompt and walk me through the results I sent you. What happened, and what do the findings mean?

### Review approval · Claude Opus 5.5 · High

<details>
<summary>Review approval · sent by the user in T3 Code</summary>

```text
Yes, proceed with the independent Gemini 4 Neon Medium review using the prompt you prepared. Do not reveal your findings to Gemini before its review is complete.

I approve the following design decisions:

1. Preserve raw numerical results internally and round only for display. Preserve exact representable integers where possible.
2. After mathematical or network errors, entering a digit should start a fresh calculation. Preserve explicit retry and incomplete-input correction behavior.
3. Completed results must not be accidentally modified by digit entry or backspace.
4. Unary operations should preserve pending binary operations consistently.
5. Every intentional press of "=" should repeat the previous operation, regardless of network latency. Ignore keyboard auto-repeat caused by holding the key down.
6. Preserve the traditional calculator's left-to-right evaluation model.
7. Do not add logarithms, trigonometry, factorials, parentheses, history or memory functions.
8. Review decimal comma handling carefully. Avoid silently interpreting ambiguous numeric input incorrectly.

After Gemini completes its review:

- Compare both independent audits.
- Deduplicate findings and independently validate disagreements.
- Produce a consolidated, prioritized issue list.
- Include confirmed High and Medium issues and worthwhile Low issues that can be resolved without unnecessary complexity.
- Prepare an exact implementation prompt for GPT-6.3 Astra Medium.
- Require regression tests for every confirmed correctness bug.
- Ensure documentation, coverage reports and actual AI prompt records are updated accurately.
- Preserve the current retro visual design and existing technology stack.
- Keep the architecture simple and appropriate for a 2–4 hour take-home assessment.

Our goal is a polished, reliable and maintainable submission that I can confidently explain during a technical interview.

You remain responsible for orchestration and final technical decisions. Do not implement changes yourself.

You have my approval to send the Gemini review prompt now. Wait for my approval of the consolidated implementation plan before instructing Codex to modify the repository.

Report back in Turkish.
```

</details>

### AI delegation · Gemini 4 Neon · Medium

<details>
<summary>Independent review · written by Claude Opus 5.5, High</summary>

```text
Act as the review sub-agent for this task.

Independent adversarial review | Read-only. Repository: [redacted: local path], commit 4f3d67a.

Act as a senior Sezzle engineer reviewing a candidate's take-home: a full-stack calculator with a React + TypeScript UI and a Go REST API that must perform all arithmetic. Required: add, subtract, multiply, divide; validation and error handling on both layers; JSON responses; responsive, intuitive UI; unit tests with coverage for both layers; README with setup, API examples and design decisions; shared AI prompts. Optional: power, square root, percentage, Docker. Expected effort: 2-4 hours. Correctness, clarity and maintainability matter more than extra features.

Read all source, tests and documentation. PLAN.md is the initial design and some decisions have changed since. Form your own conclusions. Do not read other T3 threads, and do not assume passing tests or documentation claims are correct.

Run the app and try to break it:
1. Mathematics: every operation, boundary values, floating-point behaviour, percentages and multi-step calculations. Work out expected values independently.
2. Calculator interaction: realistic and unusual key sequences by mouse and keyboard, compared with a common desktop or phone calculator.
3. API: malformed, unexpected and extreme requests, methods, status codes and response consistency.
4. Failure handling: math errors, network failures, slow or malformed responses, and what the user can do next.
5. UX and accessibility: 320px, mobile and desktop widths, keyboard navigation, screen-reader semantics, contrast and clarity of every control.
6. Code and tests: readability, state management, idiomatic Go/React/TypeScript, unnecessary complexity, and important behaviour the tests would not catch.
7. Documentation: check each verifiable claim against the repository and your own runs.
8. Scope: say whether any feature should be added or removed, and why.

Rules:
- Do not modify, create or delete files in the repository. No commits, pushes, publishing, deployment, purchases, paid APIs or delegation.
- Go is not on PATH; Docker is available. Build and test from a `git archive HEAD` copy inside containers. Bind any server to 127.0.0.1 on an unused port, and remove only the containers and images you create.
- Put temporary scripts in the system temp directory, outside the repository.
- Report only what you observed. Mark anything you did not execute as "not verified". Never invent results.

Report in English:
A. Commands and checks actually run, with results.
B. Findings ordered Critical, High, Medium, Low. For each: exact reproduction steps, actual result, expected result, evidence, file and line, and confidence.
C. Behaviours that look odd but are reasonable design choices.
D. Missing tests, most valuable first.
E. Scope recommendation.
F. Submission verdict: ready, ready after fixes, or not ready, with the main reason.
Finish with the output of `git status --short`.
```

</details>

### Implementation approval · Claude Opus 5.5 · High

<details>
<summary>Implementation approval · sent by the user in T3 Code</summary>

```text
I have reviewed your consolidated audit and implementation plan.

You have my approval to proceed with the implementation phase using GPT-6.3 Astra Medium through T3 Code.

Preserve your existing comprehensive implementation prompt and incorporate the following decisions and amendments before delegating the task.

1. APPROVED FINDINGS

I approve fixing all confirmed High and Medium severity findings, along with worthwhile Low severity improvements that do not introduce unnecessary complexity.

2. FAILED PERCENTAGE OPERATIONS

Reclassify the failed percentage recovery issue as High severity.

A failed mathematical operation must never be silently skipped or replaced by another operation after a network failure.

Verify the following behavior with regression tests:

200 + 10 % [offline] = 20
Subsequent = produces 220.

Apply the same recovery principle consistently to other operations.

3. INPUT VALIDATION AND HTTP STATUS CODES

I approve your proposed comma validation behavior and HTTP 413 response for oversized request bodies.

Preserve NumpadDecimal support.

Ensure invalid numerical input is never silently interpreted as a different numerical value.

4. BACKSPACE BEHAVIOR

I approve the proposed behavior:

12 + Backspace 3 should display 3 instead of 123.

Completed results must remain protected from accidental digit-by-digit editing.

5. REPEATED EQUALS

I approve processing every intentional equals press independently of network latency.

Ignore keyboard auto-repeat events caused by holding down Enter or the equals key.

Preserve deterministic behavior under both immediate and delayed API responses.

6. PERCENTAGE SEMANTICS

Reconsider the proposed behavior of 200 + % = 600 before implementation.

Evaluate whether applying a percentage without explicitly entering a second operand is intuitive and consistent with conventional calculator behavior.

Choose the simplest defensible behavior, document the rationale and include regression tests for the selected behavior.

7. STATIC ASSET DIRECTORY LISTING

Disable directory listing under /assets/ if this can be achieved without introducing dependencies or significant architectural complexity.

Preserve normal static asset delivery and application functionality.

8. GO VERSION CLARIFICATION

ChatGPT independently rechecked the portable Go installation on my computer and confirmed the following output:

go version go1.27.5 windows/amd64

The installation is located at:

[redacted: local path]

The previous coverage-final.out file also exists.

Therefore, the previous Go 1.27.5 verification was legitimate. Your Docker environment uses Go 1.26.12, which explains the discrepancy.

Document the exact tool versions used during the final verification run. Do not characterize the previous verification as fabricated or unsupported.

Do not include personal filesystem paths in the public documentation.

9. AI PROMPT DOCUMENTATION

ChatGPT has inspected PROMPTS.md and confirmed that the original implementation prompts and the traditional calculator redesign prompts are already recorded.

The following additional user messages were subsequently provided through ChatGPT:

"Aren’t we already using Opus in T3 Code?"

"Yes, that’s right. Please give me just the prompt to send to Opus.

Have we tested how the calculator handles division by zero and other mathematical errors?"

"Please share the prompt and walk me through the results I sent you. What happened, and what do the findings mean?"

Record these appropriately alongside the actual audit, review and implementation prompts used through T3 Code.

Requirements:

- Preserve original prompt wording and language.
- Maintain chronological order.
- Identify the model and reasoning effort where known.
- Avoid duplicate entries.
- Never reconstruct unavailable prompts.
- Clearly distinguish user-authored prompts from AI-generated delegation prompts.
- Redact sensitive information, credentials, private identifiers and unnecessary personal filesystem paths.
- Clearly indicate any redactions.
- Keep repository documentation in English, except for original prompts written in Turkish.

10. TEST QUALITY

Prioritize meaningful behavioral tests over artificially increasing coverage percentages.

Do not weaken existing tests to make the implementation pass.

Update existing expectations only when the approved behavior has intentionally changed, and explain each change.

Every confirmed correctness defect must have an appropriate regression test.

11. CODE QUALITY AND MAINTAINABILITY

Keep the implementation appropriate for a 2–4 hour take-home assessment.

The final code should be straightforward enough for a recent Computer Engineering graduate to understand, explain and defend during a technical interview.

Avoid unnecessary abstractions, excessive state flags, redundant references, overly defensive code and premature optimization.

Prefer clear, idiomatic and maintainable solutions.

12. FEATURE AND DESIGN FREEZE

Preserve the current retro physical calculator appearance, single-display experience and existing technology stack.

Do not introduce additional mathematical features, third-party dependencies, frameworks or unnecessary architectural layers.

IMPLEMENTATION WORKFLOW

1. Incorporate these amendments into your existing implementation prompt.

2. Delegate the implementation to GPT-6.3 Astra Medium through T3 Code.

3. Remain the technical lead, orchestrator and independent reviewer. Do not implement the changes yourself.

4. Once Astra completes its work, independently verify the implementation rather than relying solely on its report.

5. Run the complete regression suite against the actual Go API, production build and Docker container.

6. Verify the application in a real browser at desktop and mobile viewport sizes.

7. Compare the previous and updated test results and coverage reports.

8. Check for unintended regressions introduced by the fixes.

9. Perform a final assessment against every original Sezzle requirement.

10. If additional correctness issues are discovered, report them and propose a narrowly scoped correction.

FINAL REPORT

Provide the final report in Turkish, including:

1. Every resolved issue with before-and-after behavior.
2. Modified files and the reasons for each modification.
3. Previous and updated test counts.
4. Previous and updated coverage percentages.
5. Actual browser, API and Docker verification results.
6. Remaining limitations and intentional design decisions.
7. Documentation completeness, including PROMPTS.md.
8. An honest submission-readiness assessment from the perspective of a senior Sezzle engineer.
9. Any areas of the implementation that may be difficult to explain during a technical interview.

RESTRICTIONS

- No Git commits or pushes.
- No Git history or timestamp manipulation.
- No GitHub publication.
- No submission to Sezzle.
- No deployment to external services.
- No purchases or paid API usage.
- No system configuration changes.
- No fabricated test results, execution times or verification claims.
- Do not modify unrelated projects or files.

You have my approval to begin the implementation phase now.
```

</details>

### AI delegation · GPT-6.3 Astra · Medium

<details>
<summary>Implementation · written by Claude Opus 5.5, High</summary>

```text
Act as the implementation sub-agent for this task.

Calculator correctness and polish | Implement in [redacted: local path], starting from commit 4f3d67a. Work only in this repository. Read the source, tests, README.md, COVERAGE.md and PROMPTS.md first. PLAN.md is the historical initial design: do not edit it.

GOAL
Fix the confirmed issues below for a 2-4 hour take-home that a recent Computer Engineering graduate must be able to explain and defend in an interview. Prefer removing code to adding it. Avoid unnecessary abstractions, extra state flags, redundant refs, overly defensive code and premature optimization. Keep React + TypeScript, the Go standard library, the retro physical design, the single display and left-to-right evaluation. No new dependencies, frameworks, layers, operations, history, memory or parentheses. All arithmetic stays in Go; the browser may only edit input and round for display.

A. FRONTEND BEHAVIOUR
Write a failing regression test for each item before fixing it. In the examples, names such as sqrt, square and ± mean pressing that key, and [error] or [offline] means the preceding request failed.

1. Precision (High). api.ts returns the server's number unrounded, as a round-trip string. Operands, pending values and repeated operands keep that raw value. Round only when rendering: 15 significant digits, except that integers with magnitude up to 2^53 are shown exactly, a finite value must never display as Infinity, and -0 displays as 0. Show live typed input exactly as typed; format every other displayed number, including numbers in the expression line.
   1 / 3 * 3 = 1; 10 / 3 * 3 = 10; 2 sqrt square = 2; 2 ^ 53 = 9007199254740992; 0.1 + 0.2 = 0.3. Pressing - twice from the initial state must not show "-0 −".
2. Recovery (High). After a failed calculation (math error, network error, timeout or malformed response), a digit or decimal point starts a completely fresh calculation.
   8 / 0 = [error] 3 + 4 = gives 7; 9 ± sqrt [error] 4 shows 4; 10 ^ 400 = [error] 5 shows 5; 8 * 7 = [offline] 5 shows 5.
   The local "Enter a valid number" error is different: input stays editable, so 2e+ [error] 1 continues as 2e+1.
3. Retry (High). A failed operation must never be silently skipped or replaced by another one. "=" after a failure retries the exact step that failed, whichever key started it: %, sqrt, square, =, or an operator that resolved a pending pair.
   200 + 10 % [offline] = shows 20, then = gives 220. Today the second step gives 210, because the percentage is lost. Cover sqrt, square and a chained operator such as 2 + 3 * [offline] = 4 = gives 20 in the same way. The retried request must have the same body as the failed one.
   Backspace after a failure dismisses the error and edits the typed operand. Keys queued behind a failed request are still discarded.
4. Visible errors. While an error is shown, the expression line shows the input that failed, for example "8 ÷ 0", "√(-9)", "200 + 10%" or "2e+". The message stays a role="alert".
5. Completed results. A server result is never edited digit by digit. Backspace on a result, or on the result of a unary operation, does nothing. Change sign negates it, but the next digit starts a new number: 8 * 7 = ± 5 shows 5. After that sign change, "=" still repeats the last operation: 8 * 7 = ± = gives -392. Change sign on the result of a unary operation keeps the pending operation.
   Backspace after an operator removes the operator and keeps the number as a completed value: 5 + 3 = + Backspace 2 shows 2, and 12 + Backspace 3 shows 3. Existing 2 / Backspace + 3 * 4 = 20 must still work.
   "e" only extends a number being typed; otherwise ignore it.
6. Unary operations keep the pending operation. With an operator just pressed, sqrt and square use the displayed number as the second operand: 9 + sqrt = gives 12; 3 + square = gives 12. A digit typed next replaces that second operand: 5 + sqrt 9 = gives 14.
   Percent is different: it describes the second operand, so it does nothing until one exists. 200 + % changes nothing and sends no request, and then 10 % = still gives 220. The same applies after every other binary operator. Using 200 as a percentage of itself would give a surprising 600. Document this reason briefly in the README.
   Keep the existing sign behaviour: 8 / ± 2 = gives -4.
7. Equals. Every separate press of "=" counts, whatever the latency. Remove the coalescing and any state that becomes unnecessary, and update the tests that encoded it. Ignore auto-repeat (event.repeat) of "=" and Enter, including Enter held on a focused button. 8 * 7 = = = gives 2744 with instant and delayed responses.
8. Help dialog. After opening and closing it with the mouse, typing 8*7 and Enter must calculate 56, not reopen it. Opening it by keyboard must still return focus to its button. Releasing the button's focus on a pointer click (event.detail > 0) before showModal was tried in Chrome and works.
9. Input validation. Never interpret invalid or ambiguous input as a different number. A typed comma appears in the number and makes it invalid, so 1,000+1 and 1,5+1 send no request and show the validation message. The numpad decimal key (event.code "NumpadDecimal") always enters a period. A typed non-zero number that becomes 0 in float64, such as 1e-400, is also invalid; 0, 0.00 and 0e5 stay valid. Use this message: "Enter a valid number, such as 1000.5."
10. Polish (Low). White on the equals key needs at least 3:1 across its gradient and FC-01 at least 4.5:1; change only those colours, minimally, and keep the orange. #f05a22 measured 3.39:1 with white, and #5f6057 measured 4.78:1 on #e2dfd5. Give the expression line a role that permits its label. List scientific notation (e) and Delete in the shortcuts dialog. Remove the unreachable form submit handler and the unused button:disabled rule. Otherwise keep the appearance unchanged.

Keep keypad.ts pure and free of arithmetic. Prefer one small, clearly named state model. For example, a single field recording the key that failed can drive both retry and fresh entry. Comment only non-obvious decisions.

B. BACKEND
1. Bodies over 1,024 bytes return 413 with code PAYLOAD_TOO_LARGE in the existing error shape. Check the read error before decoding. Exactly 1,024 bytes is accepted.
2. Unknown paths under /api/ return a JSON 404 with code NOT_FOUND.
3. Static directories such as /assets/ return 404 instead of a file listing. A few lines around the existing file server are enough. / and the individual asset files must keep working with their content types.
4. Use net/http status constants. Make calc errors idiomatic lower-case Go errors, and let the HTTP layer own the user-facing messages. Apart from 413, every existing code, status and message must stay identical.
Do not add frameworks, middleware packages or configuration.

C. TESTS
Prioritize meaningful behaviour over coverage percentages.
- Go calc: 0/0; division by -0; sqrt of 0 and -0; 0^0; 0 and -0 to a negative power; negative base with odd, even, negative and fractional exponents; fractional exponent; 0.1+0.2; 1/3; underflow to 0; MaxFloat64 * 1; addition and power overflow; percentage(1e308,100), percentage(100,1e308) and percentage overflow; no result may be negative zero. Give cases readable names.
- Go HTTP: boolean and array operands; NaN; wrong-case keys and operation; the 1,024/1,025-byte boundary; Allow header; other methods; JSON 404; no directory listing, with a normal asset still served.
- Frontend: every example in section A. Mocked responses must use raw float64 values, such as 0.3333333333333333, and assert that the next request body carries that raw value. Also cover 200 - 10% = 180, 200 / 10% = 2000, chained 100 + 10% + 10% = 121, an HTTP 5xx response, the Delete key and the input length limit.
Test visible behaviour, not private state. Do not weaken or delete a test to make it pass. Change an expectation only where this prompt intentionally changes behaviour, and explain each change.

D. VERIFICATION
Run everything on the final working tree. Go is not on PATH. Use the existing portable toolchain at [redacted: local path] (go1.27.5 windows/amd64) for gofmt -l, go vet, Go tests and coverage, so results are comparable with the previous report. Also run the Go tests in Docker golang:1.26-alpine, which builds the shipped binary. Run npm ci, frontend tests with coverage, tsc, the production build and the Docker build. Then check the built container with Chrome against the real Go API: the examples in section A, offline recovery, a delayed response, and 320x568, 390x844 and 1000x810 without horizontal scrolling. You may use the existing ignored .local/ folder for scripts. Bind to 127.0.0.1 on an unused port and remove the containers and images you create.

E. DOCUMENTATION
- README.md: update behaviour, API table, number handling, decisions and verified results. Explain that the server value is kept raw and only rounded for display, comma handling, retry behaviour, percent without a second operand, and that the API follows float64, so a JSON number too small for it becomes zero. Remove the outdated statement that Docker was verified before the keypad revision.
- COVERAGE.md: replace all numbers with this run's results and state the exact tool versions printed during it. The earlier Go 1.27.5 measurement was legitimate; do not describe it as wrong. Say clearly which toolchain measured coverage and which one builds the Docker image.
- Do not put personal filesystem paths in any documentation.
- PROMPTS.md: keep the existing entries and wording, and add the missing prompts in chronological order without duplicates. Sources:
  a) These messages, which the user wrote to ChatGPT:
     "Aren’t we already using Opus in T3 Code?"
     "Yes, that’s right. Please give me just the prompt to send to Opus.

     Have we tested how the calculator handles division by zero and other mathematical errors?"
     "Please share the prompt and walk me through the results I sent you. What happened, and what do the findings mean?"
     Their exact times are not available. The first two asked for the audit prompt, so place them before it. Place the third after the audit prompt and note that its exact position is unknown.
  b) The unrecorded user messages in T3 thread [redacted: thread ID] (Claude Opus 5.5, High): the audit prompt, the approval of the review, and the approval of the implementation. The second message in (a) shows that the user asked ChatGPT for the audit prompt, so label it "prepared with ChatGPT at the user's request and sent by the user". Label the two approvals "sent by the user in T3 Code". Skip automatic messages such as tool-loaded or task-completed notices.
  c) The review prompt, the first message in thread [redacted: thread ID] (Gemini 4 Neon, Medium), written by Claude.
  d) This prompt (GPT-6.3 Astra, Medium), written by Claude.
  Read the T3 messages with t3_thread_read, following textOffset until each is complete. Copy them verbatim in their original language. Clearly separate user messages from AI-generated delegation prompts, and give model and effort where known. Replace personal filesystem paths, thread identifiers and any other private identifiers with a visible marker such as [redacted: local path], and say at the top of the file that this was done. If you cannot read a message in full, say so in the file and in your report; never reconstruct it. Use collapsible sections for long prompts if that keeps the file readable.
Repository documentation stays in English, apart from prompts originally written in Turkish.

RULES
No commits, pushes, Git history or timestamp changes, publishing, deployment, purchases, paid APIs, system configuration changes or delegation. Do not touch other projects. Never invent results. If an instruction conflicts with another or needs significant complexity, choose the simplest option that meets the examples and report it.

REPORT
List files changed, each item with its regression test, changed test expectations with reasons, the commands run with actual results, and anything not verified.
```

</details>

### Final UX approval · Claude Opus 5.5 · High

<details>
<summary>Final phase · sent by the user in T3 Code</summary>

```text
I have reviewed your final audit report and approve the implementation results.

Before finalizing the repository, I would like to make one last focused UX improvement pass, followed by final verification, documentation and a local commit.

The original assessment requirements remain our highest priority.

TEAM RESPONSIBILITIES

- Claude Opus 5.5 High: Technical lead, orchestration, design decisions and independent final verification.
- GPT-6.3 Astra Medium: Implementation, regression tests and documentation updates.
- Gemini 4 Neon Medium: Independent visual and usability review, if necessary.

Delegate implementation to Astra through T3 Code. Do not implement application code yourself.

PHASE 1 — FINAL UX AND VISUAL POLISH

Preserve the existing retro physical calculator identity, Forma branding, warm color palette, single-display layout and traditional calculator behavior.

Do not redesign the application from scratch.

1. DISPLAY REFINEMENT

Review the current display and make subtle improvements where justified:

- Improve the visual hierarchy between the expression and the result.
- Keep the main result prominent and easy to read.
- Maintain excellent readability for long numbers.
- Preserve sufficient contrast and accessibility.
- Maintain consistent typography, alignment and spacing.
- Ensure the display remains stable when results change.

2. PHYSICAL BUTTON INTERACTIONS

Inspect the existing button interactions before making changes.

Refine the physical keypress effect where necessary:

- Subtle downward movement.
- Realistic shadow compression.
- Immediate visual feedback.
- Smooth release behavior.
- Consistent feedback for mouse, touch and keyboard input.
- Respect prefers-reduced-motion.

Keep interactions fast, restrained and natural.

Do not introduce decorative animations, excessive motion or unnecessary dependencies.

3. COPY RESULT FEATURE

Add a small, unobtrusive copy-to-clipboard control within the calculator display.

Requirements:

- Use a suitable icon from the existing lucide-react dependency.
- Preserve the current visual identity.
- Copy the displayed numerical result.
- Do not copy the expression or error message.
- Provide subtle temporary success feedback, such as a checkmark.
- Handle clipboard failures gracefully.
- Do not falsely indicate success when copying fails.
- Provide an accessible label and keyboard support.
- Avoid layout shifts.
- Ensure the control does not overlap long numbers.
- Do not interfere with calculator keyboard shortcuts or pending calculations.
- Add meaningful unit tests for success, failure and relevant edge cases.

Do not introduce a new dependency for this feature.

4. FEATURE FREEZE

Do not add:

- Logarithms.
- Trigonometric functions.
- Factorials.
- Parentheses.
- Scientific calculator mode.
- Calculation history.
- Memory buttons.
- Dark mode.
- Authentication or persistence.
- Any additional mathematical operations.

The existing mathematical feature set is sufficient.

PHASE 2 — FINAL REGRESSION VERIFICATION

Preserve every previously approved mathematical, numerical precision, error recovery and keyboard behavior fix.

You previously reported that 361 out of 362 checks passed and that the remaining failure was caused by an incorrect expected value in your verification script.

Independently establish the correct mathematical expectation, correct the verification script and rerun the affected check.

Do not modify the application to satisfy an incorrect expectation.

After the UX improvements, perform final verification:

- Frontend unit tests and coverage.
- Backend unit tests and coverage.
- TypeScript type checking.
- Go vet and formatting checks.
- Production build.
- Docker build.
- Dependency audit.
- Real browser testing against the actual Go service.
- Clipboard functionality and failure handling.
- Keyboard navigation and accessibility.
- Mathematical regression cases.
- Rapid input and delayed network response handling.
- Mobile and desktop responsiveness.

Verify at least these viewport sizes:

- 320 × 568
- 390 × 844
- 768 × 1024
- 1440 × 900

Compare the final results with the previous verified baseline:

- 68 frontend tests.
- 97.64% frontend statement coverage.
- 96.17% frontend branch coverage.
- 100% frontend function coverage.
- 99.31% frontend line coverage.
- 95.2% overall Go statement coverage.
- 100% Go arithmetic package coverage.

Do not artificially optimize coverage percentages. Explain any meaningful reduction.

PHASE 3 — README AND SCREENSHOTS

Improve the README so that a technical reviewer can immediately understand the project and run it without unnecessary effort.

Capture genuine screenshots of the final running application using the real browser and backend.

Include:

- One high-quality desktop screenshot.
- One high-quality mobile screenshot.

Use the actual application interface with a meaningful example calculation displayed.

Do not generate mockups or artificially modify the screenshots.

Store them inside:

docs/images/

Use clear filenames and relative Markdown paths.

Ensure screenshots:

- Render correctly on GitHub.
- Do not expose personal information.
- Do not include browser chrome, unrelated applications or development tools.
- Are appropriately sized and optimized.
- Accurately represent the final implementation.

Keep the README concise, professional and written in natural English.

Recommended structure:

1. Project title and short description.
2. Desktop and mobile screenshots.
3. Features.
4. Technology stack.
5. Quick start using Docker.
6. Local development setup.
7. API examples.
8. Testing and coverage.
9. Design decisions and limitations.
10. AI usage and prompt documentation.

Avoid excessive badges, marketing language and unnecessary sections.

Update COVERAGE.md with the latest measured results.

Update PROMPTS.md with all actual prompts used during this final phase.

The previous audit prompt was indeed prepared by ChatGPT at my request. Your existing attribution is correct.

Preserve accurate AI disclosure and original prompt wording, while redacting sensitive information, credentials, personal paths and internal identifiers where appropriate.

PHASE 4 — FINAL REPOSITORY HYGIENE

Inspect every file that will be committed.

Check for:

- API keys, secrets and credentials.
- Personal information.
- Unnecessary local filesystem paths.
- Internal T3 Code identifiers.
- Temporary scripts and debugging artifacts.
- node_modules and generated build directories.
- Unnecessary logs and binaries.
- Accidental development files.
- Outdated documentation.
- Unnecessary dependencies.
- Dead code.
- AI-generated Git commit signature trailers.

Keep the intentional AI usage disclosure and PROMPTS.md.

Review whether PLAN.md still provides meaningful value to the evaluator, given that it describes the historical initial design. If retained, clearly identify its historical purpose and ensure it cannot be mistaken for the current specification.

Do not delete existing project documentation without my approval.

Confirm that all files required to build, run and test the application are tracked by Git.

PHASE 5 — LOCAL COMMIT

Once all checks pass, you have my approval to create local commits.

Use two logically separated commits if practical:

1. Fix calculator precision, error recovery and input handling

2. Polish calculator interactions, add result copying and document the final UI

If the changes cannot be separated cleanly, use a single meaningful commit instead.

Do not fabricate development history or artificially split changes.

Do not add Co-Authored-By trailers or AI-generated signatures.

Do not rewrite existing commits, change timestamps or squash previous commits.

Report:

- Full commit hashes.
- Complete Git history for this project.
- Final tracked file list.
- Git status.
- Confirmation that the working tree is clean.

PHASE 6 — CLEAN BUILD AND LOCAL DEMO

Verify that the committed repository builds successfully from a clean copy without relying on ignored or locally generated files.

Rebuild the local Docker image using the final committed source.

Use the image tag:

forma-calculator:local

Start the application locally on an available loopback port.

Confirm that the frontend communicates with the actual backend and that all latest fixes and UX improvements are present.

Provide the local application URL and keep the demo running for my manual review.

PHASE 7 — FINAL REPORT

Provide a concise report in Turkish containing:

1. Final visual and UX changes.
2. Before-and-after comparison of relevant improvements.
3. Copy feature implementation and test results.
4. Final test counts and coverage percentages.
5. Resolution of the previous 361/362 verification discrepancy.
6. Actual browser and Docker verification results.
7. README screenshots and documentation status.
8. Commit hashes and repository hygiene results.
9. Local demo URL.
10. Remaining limitations.
11. Any remaining concerns from a senior Sezzle engineer's perspective.
12. Your honest assessment of submission readiness.

IMPORTANT CONSTRAINTS

- Preserve the original 2–4 hour assessment scope as much as possible.
- Prioritize correctness, clarity and maintainability.
- Keep the implementation understandable for a recent Computer Engineering graduate.
- Avoid unnecessary architectural complexity.
- Do not introduce new dependencies.
- Do not push to GitHub.
- Do not create a remote repository.
- Do not publish externally.
- Do not submit anything to Sezzle.
- Do not send emails.
- Do not make purchases or use paid APIs.
- Do not modify unrelated projects or system configuration.
- Never fabricate results, execution times or verification claims.

You have my approval to proceed with the complete workflow described above.

After completing these phases, stop and wait for my review before any external publication or submission.
```

</details>

### AI delegation · GPT-6.3 Astra · Medium

<details>
<summary>Final UX implementation · written by Claude Opus 5.5, High</summary>

```text
Act as the implementation sub-agent for this task.

Final UX polish for Forma, a small take-home calculator (React + TypeScript UI, Go API) in this repository. Claude Opus 5.5 made the design decisions below and will verify your work independently.

The working tree has 13 uncommitted modified files. They are the approved, verified correctness fixes. Build on them. Do not revert, stash, commit or reformat them. Backend code and all calculation, precision, retry and keyboard rules stay exactly as they are: do not change backend/, api.ts or the logic in keypad.ts.

Keep the retro look, the Forma branding, the palette, the single display and the key layout. The code must stay easy for a recent graduate to explain. No new dependencies, features or decorative animation.

MEASURED PROBLEMS (Chrome, current build)
- The result font jumps from 60px to 30px at the 11th character. 0.333333333333333 uses only part of the available width and looks cramped.
- A long expression such as 123456789012345 × 123456789012345 = wraps to a second line. The display then grows by 17-24px and the keys move by 8-18px.
- Every calculation briefly replaces the number with "…", so the display flickers even when the API answers at once.
- Pressing a key on the physical keyboard gives no feedback on the matching on-screen key.
- A pressed key keeps no edge: the bevel disappears in one step while only the movement is animated.

A. DISPLAY
1. Size the result from its length so that it shrinks gradually and always stays on one line inside the display: up to 60px on desktop for short numbers, and as large as fits for long ones. A CSS custom property holding the character count plus container query units replaces the long/compact classes and is probably the simplest way. Use tabular digits and slightly looser letter spacing for long numbers.
2. Give the expression line a fixed height that holds one line of normal text or two lines of smaller text for long expressions (at least 13px). Give the readout a fixed height too, large enough for two-line error messages. The .screen height and the key positions must be identical for every value, expression, error and pending state at a given viewport size. Keep the total display height at or below today's 140px (111px on small screens). The expression stays visibly secondary, with at least 4.5:1 contrast.
   Worst cases: -1.79769313486232e+308 × -1.79769313486232e+308 =, a pending 1.23456789012346e+100 with √(-1.23456789012346e+100), and a 24-character entry, all at 320px width.
3. While a request is pending, keep the previous number visible instead of "…". Keep aria-busy, and dim the number only when the wait exceeds about 150ms (a CSS transition delay is enough, no timer).

B. KEYS
1. Pressing moves the key down about 3px immediately, and its shadow compresses to the small edge that is still visible, so the base of the key appears to stay in place. Releasing eases back in about 120ms. CSS variables for the edge colours can replace the four repeated shadow lists. The pressed state must look right on light, grey, dark and orange keys.
2. Physical keyboard input gives the matching on-screen key the same pressed look while the key is held: Enter and = press the equals key, Escape and Delete press AC. Use one small piece of state, set on keydown and cleared on any keyup and on window blur, so that releasing Shift before + never leaves a key stuck. Enter on a focused on-screen key should show the pressed look too. Characters without a key (e, comma) show nothing.
3. With prefers-reduced-motion: reduce there is no movement and no transition, but a visible pressed state remains.
4. Remove the mobile tap highlight on the keys if it shows over the pressed state.

C. COPY RESULT
Add a small component in frontend/src/CopyButton.tsx and place it at the left of the expression line inside the display, with space always reserved so it never overlaps the expression or the number and never shifts anything.
1. Use the Copy icon from lucide-react, about 16px, in a hit area of at least 28×28px, in a muted display colour with at least 3:1 contrast, and the existing visible focus style adapted to the dark display. Accessible name: "Copy result".
2. It copies exactly the number on the display, for example 0.3 or 9007199254740992, never the expression or an error message.
3. It is unavailable while a request is pending, while an error is shown, and while the entry is not a valid number (2e+ or 1,000). Use aria-disabled and ignore the click instead of the disabled attribute, so keyboard focus is not lost. The dimmed look must not flicker on fast requests; use the same delay as A3.
4. Success shows a Check icon for about 1.5 seconds. If navigator.clipboard is missing or writeText rejects, show a distinct failure icon for the same time and never the checkmark. A visually hidden role="status" element announces "Result copied" or "Couldn't copy the result". The button keeps its name.
5. The feedback belongs to the copied value. Storing the copied text with the outcome and showing it only while it equals the displayed value handles both later key presses and a late clipboard reply. Clean up the timer in an effect.
6. After a mouse or touch click the button releases focus, as the other keys do, so that Enter calculates afterwards. A keyboard user keeps focus on it, and Enter or Space copies. Copying never sends a request, changes the calculation or touches the key queue. Do not intercept Ctrl+C or add a shortcut.

D. TESTS
Keep every existing test. Change an expectation only where this prompt intentionally changes behaviour ("…"), and say so. Add focused tests for visible behaviour: copying a rounded display value (response 0.30000000000000004 copies "0.3"); no success state when writeText rejects and when navigator.clipboard is undefined; nothing copied while pending, on an error and for an invalid entry; feedback disappears after the delay and as soon as the value changes; a late clipboard reply after the value changed shows no checkmark; click then Enter still calculates; keyboard activation copies without calculating; pressed state on keydown, keyup, Shift released before +, and window blur. Do not write tests only to raise coverage.

E. DOCUMENTATION
1. README.md: rewrite for a technical reviewer who has two minutes. Natural, concise, professional English, no badges or marketing. Use this order: title and short description; desktop and mobile screenshots side by side; features; technology stack; quick start with Docker; local development; API examples; testing and coverage; design decisions and limitations; AI usage and prompt documentation. Keep the technical facts and commands that are there now, but shorten the long usage paragraphs. Mention copying, and that browsers only allow clipboard access on localhost or HTTPS.
2. Screenshots: genuine captures of the final UI served by the Docker image with its real API, after all code changes are finished. Save docs/images/forma-desktop.png (viewport about 1280×860) and docs/images/forma-mobile.png (viewport 390×844, device scale factor 2). Show the same meaningful calculation made with real input, for example 200 + 10% = 220. No browser chrome, focus ring or edited pixels. Aim for under about 400 KB each without new project tools. Give them useful alt text and relative paths, with sizes that look balanced on GitHub.
3. COVERAGE.md: replace the numbers with this run's measurements and keep the exact tool versions. Explain any meaningful reduction from 97.64% statements, 96.17% branches, 100% functions and 99.31% lines (frontend) or 95.2% total and 100% calc (Go).
4. PLAN.md: keep the content unchanged and add a short note directly under the title saying that it is the historical initial plan, that parts such as the two-field form, the UI behaviour and Compose were later replaced, and that README.md describes the current application.
5. PROMPTS.md: keep all existing entries. Append, verbatim and in order, (a) the user's final-phase message, which is the latest user message in T3 thread [redacted: thread ID] (Claude Opus 5.5, High, begins "I have reviewed your final audit report and approve the implementation results."), labelled as sent by the user in T3 Code, and (b) this prompt, labelled as written by Claude for GPT-6.3 Astra, Medium. Read the thread with t3_thread_read and follow textOffset until the message is complete. Replace local paths, thread IDs and other private identifiers with the visible redaction markers already in use. The user confirmed that the audit prompt's existing attribution to ChatGPT is correct, so leave it.
No personal paths or identifiers in any documentation.

F. VERIFICATION
Go is not on PATH; use the existing portable toolchain at [redacted: local path]. Run gofmt -l, go vet, Go tests with coverage, npm ci, frontend tests with coverage, the production build (includes tsc), npm audit and a Docker build under a new temporary tag. Use the existing ignored .local/ tools (playwright-core with installed Chrome) against the container. Check the fixed display height and key positions with the worst cases at 320×568, 390×844, 768×1024 and 1440×900, that nothing overflows or overlaps, real clipboard success and denied permission, keyboard focus, pressed states with the mouse and keyboard, reduced motion, and that .local/regression.mjs still passes. Look at your own screenshots and fix what looks wrong. Remove only containers and images you created. Leave the container forma-ux-base, the image forma-calculator:local and everything belonging to other projects alone.

RULES
No commits, pushes, Git history changes, publishing, purchases, paid APIs, system changes or delegation. Never invent results. Put temporary files only in .local/. If something here needs significant complexity, choose the simplest option that meets the goal and report it.

REPORT
Files changed, how each item was solved, changed test expectations, commands run with actual results, coverage before and after, image sizes, and anything not verified.
```

</details>

### AI delegation · GPT-6.3 Astra · Medium

<details>
<summary>Final UX follow-up · written by Claude Opus 5.5, High</summary>

```text
Act as the implementation sub-agent for this task.

Small follow-up to the final UX pass of Forma, the React + TypeScript and Go calculator in this repository. Claude Opus 5.5 reviewed the uncommitted working tree in Chrome. Behaviour, copying, key feedback and display stability passed. Only these visual points remain. Change frontend/src/style.css, App.tsx and CopyButton.tsx only as needed; leave backend/, api.ts, keypad.ts and all behaviour alone.

1. Short windows (max-height 740px with a wide viewport, for example 1366×650 and 844×390): the result is still 60px in a 58px readout, so it almost touches the expression and its box covers part of the copy button. Cap the result at about 46px in that media query, so the line box fits inside the readout.
2. The expression drops from 20px straight to 13px at 17 characters, although 0.333333333333333 × 3 = would fit at a larger size on desktop. Size it from its length with the same container-query technique as the result: normal size when it fits, shrinking gradually to 13px, and only 13px text wraps to two lines. This replaces data-small and its magic threshold.
3. The result's right edge is about 3px further right than the expression's, because of the trailing negative letter-spacing. Align both edges. Also replace the clamp() on letter-spacing with one constant (about -0.03em) so the CSS is easy to explain, and adjust the width constant if needed. Long values must still stay on one line.
4. The failure icon is a small muted ×, which reads like a multiplication sign on a calculator. Use CircleAlert from lucide-react in the display's existing error colour.
5. The copy icon sits about 6px further from the left display edge than the expression does from the right edge. Align them optically without reducing the 28×28px hit area.

Then: run the existing .local prettier on the changed frontend files and keep the repository's current style (no semicolons, single quotes, 100 columns). Run frontend tests with coverage, the production build and a Docker build under a temporary tag. Recheck 320×568, 390×844, 768×1024, 1440×900, 1366×650 and 844×390: display height and key positions constant for all values, results on one line, nothing overlapping the copy button, no horizontal scrolling. Retake both README screenshots from the final container in the same way and size as before. Update COVERAGE.md and README.md if any number changed. Append this prompt verbatim to PROMPTS.md after your previous one, labelled as written by Claude for GPT-6.3 Astra, Medium, with the usual redactions.

Rules: no commits, pushes, Git history changes, publishing, new dependencies, system changes or delegation. Temporary files only in .local/. Remove only containers and images you created; leave forma-ux-base, forma-ux-new, forma-calculator:local and other projects alone. Never invent results. Report the changes, the actual results and anything not verified.
```

</details>

### Submission cleanup · Claude Opus 5.5 · High

<details>
<summary>Final cleanup · sent by the user in T3 Code</summary>

```text
The current design and feature set are approved. We are now
freezing the application scope and preparing for submission.

Please complete one final, strictly limited cleanup pass yourself.
Do not delegate to Codex, Gemini or any other agent.

1. Favicon
- Add a small custom SVG favicon inspired by the existing three

  orange diagonal strokes in the Forma logo.
- Prefer an inline SVG data URI in frontend/index.html.
- Ensure it is recognizable at small browser-tab sizes.
- Verify that it works in both development and the production

  Docker build without failed automatic favicon requests.
- Do not introduce dependencies or change the application layout.

2. AI transparency
- Compare the previously unverified delegated Astra prompt in

  PROMPTS.md against the original T3 conversation, if accessible.
- Verify that the descriptions of each AI model's contributions

  accurately reflect the actual development process, including
  ChatGPT's implementation contributions where applicable.
- Preserve the original prompts and legitimate redactions.
- Do not shorten the archive merely because it is long.
- Include this prompt according to the existing documentation

  convention.
- If anything cannot be verified, explicitly report it instead

  of reconstructing or inventing content.

3. Final verification
- Run the existing frontend and backend tests.
- Verify the production build and Docker application.
- Check the README instructions and screenshot references.
- Confirm that no credentials, personal filesystem paths,

  temporary files or internal conversation identifiers are
  exposed in tracked files.
- Report whether commit metadata contains a personal email

  address, without printing the address or rewriting history.

4. Scope restrictions
- No additional calculator features.
- No logarithms, trigonometry, history, memory or dark mode.
- No redesign, architectural refactoring or dependency upgrades.
- Do not modify existing calculator behaviour.
- Do not change passing test expectations.
- Do not rewrite Git history.

If all checks pass, create one final local commit containing
only the approved favicon and documentation changes.

Suggested commit message:
Add Forma favicon and finalize AI usage documentation

Rebuild and restart the local demo at http://localhost:8080
using the final committed version.

Do not push, publish, deploy, create a remote repository,
or submit anything.

Provide a concise final report in Turkish containing:
- Changes made
- Verification results
- Remaining limitations
- Final commit hash
- Git status
- Submission readiness

After this, stop. Do not propose additional features or
another development iteration unless a genuine submission
blocker is discovered.
```

</details>

### Neutral naming · Claude Opus 5.5 · High

<details>
<summary>Branding removal · sent by the user in T3 Code</summary>

```text
I have reviewed the final application and decided to remove
the fictional product branding.

The original Sezzle assignment does not require a product
name, brand identity or model number. I want the application
to feel like a clean, professional calculator while retaining
its existing retro physical calculator aesthetic.

Please handle this small change yourself without delegating
to Codex, Gemini or another agent.

1. Remove the product branding
- Remove the "Forma" wordmark.
- Remove the "FC-01" model number.
- Remove the decorative brand logo from the calculator body.
- Preserve the solar panel detail, existing colors, typography,

  button design, shadows and physical calculator appearance.
- Carefully rebalance the header spacing so it looks intentional

  and does not leave an awkward empty area.
- Do not replace Forma with another fictional brand.
- Do not add Sezzle branding or their corporate logo.

2. Update project naming
- Browser tab title: "Calculator".
- README title: "Full-Stack Calculator".
- Use neutral, descriptive naming throughout the current

  application and documentation.
- Replace the branded favicon with a simple calculator icon.
- Update Docker image naming examples to "calculator".
- Update screenshot filenames and references where appropriate.

3. Preserve historical accuracy
- Do not rewrite Git history.
- Do not modify previously recorded prompts or remove historical

  references to Forma from PROMPTS.md.
- Append this prompt according to the existing convention.
- Preserve accurate AI contribution disclosures.

4. Refresh the README screenshots
- Capture new desktop and mobile screenshots from the actual

  updated application.
- Keep the existing 200 + 10% = 220 example.

5. Verification
- Run existing frontend and backend tests.
- Verify the production build and Docker application.
- Check desktop and mobile layouts, including 320px width.
- Ensure no calculator functionality has changed.
- Check for obsolete branding in current user-facing content.

Do not add features, refactor unrelated code, introduce
dependencies or redesign the calculator.

Rebuild and restart the local demo at http://localhost:8080.

Show me the updated desktop and mobile screenshots and
summarize the changes in Turkish.

Do not commit yet. I want to visually approve the updated
design first.

Do not push, publish or submit anything.
```

</details>

### Final design approval · Claude Opus 5.5

<details>
<summary>Commit instructions prepared in ChatGPT</summary>

```text
I approve the updated design. The unbranded version looks
cleaner and the full-width solar panel works well.

Please commit the current changes using the proposed message:

Remove product branding and use neutral calculator naming

Before committing, ensure both new screenshots are tracked,
the old screenshots are removed, and all README image
references are correct.

Do not make any additional design changes or add features.

After committing, confirm:
- Final commit hash
- Clean working tree
- Total tracked files
- Final submission readiness

Do not push, publish or submit anything yet. Do not delegate
to other agents.

Report briefly in Turkish.
```

</details>

### Documentation review · ChatGPT

> Will we be uploading the project to GitHub? Will it be publicly accessible? Please also translate the Turkish prompts in PROMPTS.md into professional English.

> Update PROMPTS.md directly, without committing the changes.
