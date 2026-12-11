# tasks.md: small steps in order

Write 5 to 8 tasks. Each one needs its rule numbers and a check.

- [x] Task 1 (R1-R7): Fill in `spec.md`, `plan.md`, and `tasks.md` from the confirmed discussion (validation, 4-11 digit phone rule, limit counting, clear errors, storage key/reset, card-based UI). Check: all three files are complete, keep their headings, use R1-R7, and no app code is changed.
- [ ] Task 2 (R1, R6): Implement `logic.js` with `createClinic` + `book` + `getTokens`; trim inputs; validate name/phone; start tokens at 1 and increment by 1; return clear errors and change nothing on refusal. Check: T1 and T2 pass; invalid name/phone is refused with `{ ok: false, error }`.
- [ ] Task 3 (R2, R3, R6): Add duplicate-waiting-phone check (trimmed value as entered) and daily limit enforcement (`waiting + called <= 20`, cancelled excluded). Check: T3 and T4 pass; a cancelled slot frees capacity.
- [ ] Task 4 (R3, R4, R6): Implement `cancel(token)` so only waiting tokens can be cancelled; cancelled numbers are never reused and cancelled tokens do not count toward limit. Check: T5 and T6 pass; cancelling missing/already-called/cancelled token is refused with a clear error.
- [ ] Task 5 (R5, R6): Implement `callNext()` to pick the lowest waiting token and mark it called; when nobody is waiting return `{ ok: false, error: "..." }` and change nothing. Check: T7 and T8 pass.
- [ ] Task 6 (R7, UI): Build `index.html`, `style.css`, and `ui.js` (clean card-based English UI) wired to logic; save/load `clinic-tokens-v1`; safely reset on missing/corrupt data; show clear messages. Check: manual browser test confirms booking/cancel/call-next work, messages show, and data survives refresh/corrupt-data reset.
- [ ] Task 7 (R1-R7): Run full regression and add my own tests in `tests.js` only under the “MY TESTS” section for agreed edge cases (validation, duplicate rebook after called/cancelled, limit/counting, cancel/call-next refusals). Check: T1-T8 still pass unchanged and new tests pass in `tests.html`.
