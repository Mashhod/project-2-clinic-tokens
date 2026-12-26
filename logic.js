// logic.js: the rules only.
// No DOM, no localStorage, no alerts.

const DEFAULT_LIMIT = 20;
const STATUS = ["waiting", "called", "cancelled"];

const NAME_RULE = /^[A-Za-z0-9 ]+$/;
const PHONE_RULE = /^[0-9-]+$/;

function trimText(value) {
  return typeof value === "string" ? value.trim() : "";
}

// R1: name is trimmed, non-empty, letters/spaces/digits only.
function nameError(name) {
  if (name === "") return "Please enter a name.";
  if (!NAME_RULE.test(name)) return "Name can use letters, spaces and digits only (no symbols).";
  return "";
}

// R1: phone is trimmed, non-empty, digits and "-" only, 4 to 11 digits total.
function phoneError(phone) {
  if (phone === "") return "Please enter a phone number.";
  if (!PHONE_RULE.test(phone)) return "Phone can use digits and - only (no letters or other symbols).";
  const digits = phone.replace(/-/g, "").length;
  if (digits < 4 || digits > 11) return "Phone must have 4 to 11 digits.";
  return "";
}

// Keeps a stored token only if it still looks like a token.
function readToken(raw) {
  if (!raw || typeof raw !== "object") return null;
  if (typeof raw.token !== "number" || raw.token < 1) return null;
  if (STATUS.indexOf(raw.status) === -1) return null;
  return {
    token: raw.token,
    name: typeof raw.name === "string" ? raw.name : "",
    phone: typeof raw.phone === "string" ? raw.phone : "",
    status: raw.status
  };
}

function copyTokens(tokens) {
  return tokens.map(function (t) {
    return { token: t.token, name: t.name, phone: t.phone, status: t.status };
  });
}

function createClinic(options) {
  const given = options || {};
  const limit = typeof given.limit === "number" && given.limit > 0 ? given.limit : DEFAULT_LIMIT;

  const saved = Array.isArray(given.tokens) ? given.tokens.map(readToken).filter(Boolean) : [];
  const tokens = copyTokens(saved);

  // R1: tokens start at 1 and go up by 1, so a new number is one past the highest used.
  let highest = 0;
  tokens.forEach(function (t) {
    if (t.token > highest) highest = t.token;
  });
  const savedNext = typeof given.nextToken === "number" && given.nextToken > highest ? given.nextToken : highest + 1;
  let nextToken = Math.max(savedNext, 1);

  // R3: cancelled tokens do not count, so a cancelled slot frees capacity.
  function activeCount() {
    return tokens.filter(function (t) {
      return t.status !== "cancelled";
    }).length;
  }

  // R2: the same trimmed phone cannot hold two waiting tokens.
  function hasWaitingToken(phone) {
    return tokens.some(function (t) {
      return t.status === "waiting" && t.phone === phone;
    });
  }

  // R1, R2, R3, R6: validate, then book. A refused booking changes nothing.
  function book(booking) {
    const input = booking || {};
    const name = trimText(input.name);
    const phone = trimText(input.phone);

    const badName = nameError(name);
    if (badName) return { ok: false, error: badName };

    const badPhone = phoneError(phone);
    if (badPhone) return { ok: false, error: badPhone };

    if (hasWaitingToken(phone)) {
      return { ok: false, error: "This phone already has a waiting token." };
    }

    if (activeCount() >= limit) {
      return { ok: false, error: "Today is full: the limit is " + limit + " patients. A cancelled token frees a place." };
    }

    const token = nextToken;
    tokens.push({ token: token, name: name, phone: phone, status: "waiting" });
    nextToken = nextToken + 1;
    return { ok: true, token: token };
  }

  // R4, R6: only a waiting token can be cancelled, and its number is never reused.
  function cancel(number) {
    if (typeof number !== "number" || !isFinite(number)) {
      return { ok: false, error: "Please give a valid token number." };
    }

    const found = tokens.find(function (t) {
      return t.token === number;
    });

    if (!found) return { ok: false, error: "There is no token with the number " + number + "." };
    if (found.status === "called") {
      return { ok: false, error: "Token " + number + " was already called, so it cannot be cancelled." };
    }
    if (found.status === "cancelled") {
      return { ok: false, error: "Token " + number + " is already cancelled." };
    }

    found.status = "cancelled";
    return { ok: true };
  }

  // R5, R6: call the lowest waiting token. Nobody waiting means nothing changes.
  function callNext() {
    let next = null;
    tokens.forEach(function (t) {
      if (t.status === "waiting" && (next === null || t.token < next.token)) next = t;
    });

    if (next === null) return { ok: false, error: "No patients are waiting." };

    next.status = "called";
    return { ok: true, token: next.token };
  }

  // Returns a copy, so callers cannot change the clinic's own list.
  function getTokens() {
    return copyTokens(tokens);
  }

  return { book: book, cancel: cancel, callNext: callNext, getTokens: getTokens };
}
