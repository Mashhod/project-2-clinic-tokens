# spec.md: WHAT we are building

## Goal
Build a simple one-day clinic token page for a small clinic. It gives patients token numbers in order and helps staff call the next patient, reducing desk crowding and turn disputes.

## Features
- Book a token (name, phone).
- Cancel a token.
- Call the next patient.
- Show all tokens with status: waiting, called, or cancelled.
- Show clear error messages when an action is refused.
- Keep data after page refresh (same day).

## Rules
(Use the same numbers as client-brief.md.)
- R1: A booking needs a valid name and a valid phone number. Name is trimmed, non-empty, and may contain letters, spaces, and digits only (no symbols). Phone is trimmed, non-empty, may contain digits and `-` only (no letters), and must contain 4 to 11 digits total. Tokens start at 1 and go up by 1.
- R2: One phone number cannot have two waiting tokens. Phone comparison uses the trimmed phone value as entered. After being called or cancelled, the same phone can book again.
- R3: The daily limit is 20 patients. Counted as `waiting + called <= 20`; cancelled tokens do not count. A cancelled slot frees capacity.
- R4: Only a waiting token can be cancelled. A cancelled token's status becomes cancelled and its number is never used again.
- R5: “Call next” picks the lowest waiting token number and marks it called.
- R6: If something is refused, or nobody is waiting, nothing changes and the page shows a clear message. `callNext()` returns `{ ok: false, error: "..." }` when nobody is waiting.
- R7: The data is still there after refreshing the page. Storage key is `clinic-tokens-v1`. If stored data is missing or corrupt, the app resets safely to an empty state.

## Edge cases
(What can go wrong? What should the app do then?)
- Invalid input: name/phone is empty or whitespace-only; name contains symbols (e.g. `@#!`); phone contains letters/invalid characters or has fewer than 4 / more than 11 digits. -> Refuse, change nothing, show a clear error.
- Duplicate waiting booking (R2): same trimmed phone tries to book again while it already has a waiting token. -> Refuse (but allow rebooking after that token is called/cancelled).
- Daily limit reached (R3): `waiting + called` is already 20 and someone books. -> Refuse with a clear error; cancelled tokens must not count (cancelling frees capacity).
- Invalid cancel (R4): cancel is requested for a missing token, or one already called/cancelled. -> Refuse; only a waiting token can be cancelled, and its number must never be reused.
- No one waiting (R5/R6): “Call next” is clicked when no waiting tokens exist. -> Return/show a clear error (`ok: false, error: "..."`), change nothing.
- State/numbering bugs: a refused action must not mutate state; tokens must start at 1 and go up by 1; a cancelled number must never be reused; “call next” must pick the lowest waiting token.
- Persistence issues (R7): data must not disappear on refresh; missing/corrupt `clinic-tokens-v1` localStorage must not crash the app and must reset safely to an empty state.
- UI/logic mismatch: the page must not show stale tokens or hide messages; UI state must follow `logic.js` (logic is the source of truth; UI only displays/saves it).

## Not included
(What are we NOT building?)
- Login, SMS, automatic new day. This version is for one day only.
- No backend, no install/build step, no frameworks.

## Change log
- Version 1: first version (R1-R7 clarified with validation, limit counting, error, storage, and UI decisions).
