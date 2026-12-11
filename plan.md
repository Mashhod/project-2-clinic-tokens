# plan.md: HOW we will build it

## Files
(What does each file do?)
- `index.html` - Page structure for a clean, card-based English UI. Contains booking form (name, phone), “Call next” action, message area, and token list. Loads `logic.js` then `ui.js` with normal script tags (no `type="module"`).
- `style.css` - Simple card-based styling for readability (layout, cards, status labels, message styles).
- `logic.js` - Rules only. No DOM, no localStorage, no alerts. Exposes `createClinic(...)` and the required API used by tests.
- `ui.js` - DOM events/rendering and localStorage persistence. Calls logic functions, shows clear success/error messages, renders the token list, and saves/loads state.
- `tests.html`, `tests.js`, `test-tool.js` - Existing test harness/files. Do not redesign them and do not alter T1-T8 or `test-tool.js`.

## Data
(What do we save, and what does it look like?)
- localStorage key: `clinic-tokens-v1`.
- Saved JSON shape:
  ```json
  {
    "limit": 20,
    "nextToken": 4,
    "tokens": [
      { "token": 1, "name": "Patient 1", "phone": "0300-1", "status": "called" },
      { "token": 2, "name": "Patient 2", "phone": "0300-2", "status": "cancelled" },
      { "token": 3, "name": "Patient 3", "phone": "0300-3", "status": "waiting" }
    ]
  }
  ```
- `status` values: `"waiting" | "called" | "cancelled"`.
- `nextToken` starts at 1, increases by 1 for each successful booking, and is never reused (including after cancel).
- On load: if data is missing, corrupt, or invalid shape, reset safely to empty state: `{ limit: 20, nextToken: 1, tokens: [] }`.

## Functions
(Which function follows which rule?)
- `createClinic({ limit = 20, tokens = [] } = {})` - Creates clinic state. Uses normal limit 20 by default. Accepts optional saved tokens/data for restore. Returns the API below.
- `book({ name, phone })` (R1, R2, R3, R6) - Trims inputs; validates name (non-empty, letters/spaces/digits only) and phone (non-empty, digits/`-` only, 4-11 digits). Rejects duplicate waiting phone using trimmed value as entered. Rejects when `waiting + called >= limit`. On success creates a waiting token with `nextToken`, increments `nextToken`, returns `{ ok: true, token }`. On refusal returns `{ ok: false, error: "..." }` and changes nothing.
- `cancel(token)` (R4, R6) - Finds token by number. Only a waiting token can be cancelled. Marks it cancelled; never reuses its number. Returns `{ ok: true }` or `{ ok: false, error: "..." }` and changes nothing on refusal.
- `callNext()` (R5, R6) - Finds the lowest waiting token number. If none, returns `{ ok: false, error: "No patients are waiting" }` (clear message) and changes nothing. Otherwise marks it called and returns `{ ok: true, token }`.
- `getTokens()` - Returns a copy of the token list in stored order: `[{ token, name, phone, status }]`.
- `ui.js` responsibilities (R7, UI) - `loadState()` reads/parses `clinic-tokens-v1` and safely resets on missing/corrupt data; `saveState()` writes current state; render functions show tokens/messages; event handlers wire book/cancel/call-next to logic and then save+render.

## How we will test
- Run given tests T1-T8 in `tests.html` (must remain unchanged and pass).
- Add my own tests in `tests.js` only in the “MY TESTS” section (after client change) for agreed validation/edge cases.
- Manual browser smoke test: valid/invalid booking, duplicate waiting phone, limit reached, cancel rules, call-next when empty/non-empty, refresh persistence, and corrupt-storage reset.
- After each task, report what changed, which rule it covers, and how to verify it.
