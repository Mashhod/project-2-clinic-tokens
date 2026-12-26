// ui.js: the page and saving. The rules live in logic.js.
// This file may touch the DOM and localStorage; logic.js must not.

var STORAGE_KEY = "clinic-tokens-v1";
var FALLBACK_LIMIT = 20;
var STATUSES = ["waiting", "called", "cancelled"];
var STATUS_LABELS = { waiting: "Waiting", called: "Called", cancelled: "Cancelled" };

var limit = FALLBACK_LIMIT;
var clinic = null;

// ---------- saving and loading (R7) ----------

function emptyState() {
  return { limit: FALLBACK_LIMIT, nextToken: 1, tokens: [] };
}

function isSavedToken(t) {
  return (
    t !== null &&
    typeof t === "object" &&
    typeof t.token === "number" &&
    isFinite(t.token) &&
    t.token >= 1 &&
    typeof t.name === "string" &&
    typeof t.phone === "string" &&
    STATUSES.indexOf(t.status) !== -1
  );
}

// The whole saved record is either usable or it is not. No half-restores.
function isUsableState(data) {
  return (
    data !== null &&
    typeof data === "object" &&
    !Array.isArray(data) &&
    typeof data.limit === "number" &&
    isFinite(data.limit) &&
    data.limit > 0 &&
    typeof data.nextToken === "number" &&
    isFinite(data.nextToken) &&
    data.nextToken >= 1 &&
    Array.isArray(data.tokens) &&
    data.tokens.every(isSavedToken)
  );
}

// Missing or corrupt data resets safely to an empty state instead of crashing.
function loadState() {
  var raw = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch (e) {
    return emptyState();
  }
  if (!raw) return emptyState();

  var data = null;
  try {
    data = JSON.parse(raw);
  } catch (e) {
    return emptyState();
  }

  if (!isUsableState(data)) return emptyState();

  return { limit: data.limit, nextToken: data.nextToken, tokens: data.tokens };
}

function highestToken(tokens) {
  return tokens.reduce(function (max, t) {
    return t.token > max ? t.token : max;
  }, 0);
}

// logic.js keeps the real numbers; the next one is always one past the highest used.
// Returns false when the browser refuses to store, so the caller can keep that message.
function saveState() {
  var tokens = clinic.getTokens();
  var state = {
    limit: limit,
    nextToken: highestToken(tokens) + 1,
    tokens: tokens
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (e) {
    setMessage("Could not save in this browser, so a refresh may lose the list.", "error");
    return false;
  }
}

// ---------- messages ----------

function setMessage(text, kind) {
  var box = document.getElementById("message");
  box.textContent = text;
  box.className = "message" + (kind ? " " + kind : "");
}

// ---------- drawing the page ----------

function cell(text, className) {
  var td = document.createElement("td");
  td.textContent = text;
  if (className) td.className = className;
  return td;
}

function statusCell(status) {
  var td = document.createElement("td");
  var badge = document.createElement("span");
  badge.className = "status status-" + status;
  badge.textContent = STATUS_LABELS[status];
  td.appendChild(badge);
  return td;
}

function actionCell(token) {
  var td = document.createElement("td");
  if (token.status === "waiting") {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-cancel";
    button.textContent = "Cancel";
    button.setAttribute("aria-label", "Cancel token " + token.token);
    button.addEventListener("click", function () {
      handleCancel(token.token);
    });
    td.appendChild(button);
  } else {
    td.textContent = "-";
    td.className = "muted";
  }
  return td;
}

function renderCounts(tokens) {
  var counts = { waiting: 0, called: 0, cancelled: 0 };
  tokens.forEach(function (t) {
    counts[t.status] = counts[t.status] + 1;
  });
  document.getElementById("counts").textContent =
    "Waiting: " + counts.waiting +
    "  |  Called: " + counts.called +
    "  |  Cancelled: " + counts.cancelled +
    "  |  Limit: " + limit;
}

function render() {
  var tokens = clinic.getTokens();
  var rows = document.getElementById("token-rows");
  rows.textContent = "";

  tokens.forEach(function (t) {
    var tr = document.createElement("tr");
    tr.appendChild(cell("#" + t.token, "token"));
    tr.appendChild(cell(t.name));
    tr.appendChild(cell(t.phone));
    tr.appendChild(statusCell(t.status));
    tr.appendChild(actionCell(t));
    rows.appendChild(tr);
  });

  document.getElementById("empty").hidden = tokens.length > 0;
  renderCounts(tokens);
}

// ---------- actions ----------

function handleBook(event) {
  event.preventDefault();

  var nameInput = document.getElementById("patient-name");
  var phoneInput = document.getElementById("patient-phone");

  var result = clinic.book({ name: nameInput.value, phone: phoneInput.value });

  if (!result.ok) {
    setMessage(result.error, "error");
    return;
  }

  var saved = saveState();
  render();
  nameInput.value = "";
  phoneInput.value = "";
  if (saved) setMessage("Token #" + result.token + " booked.", "ok");
  nameInput.focus();
}

function handleCallNext() {
  var result = clinic.callNext();

  if (!result.ok) {
    setMessage(result.error, "error");
    return;
  }

  var saved = saveState();
  render();
  if (saved) setMessage("Now serving token #" + result.token + ".", "ok");
}

function handleCancel(number) {
  var result = clinic.cancel(number);

  if (!result.ok) {
    setMessage(result.error, "error");
    return;
  }

  var saved = saveState();
  render();
  if (saved) setMessage("Token #" + number + " cancelled.", "ok");
}

// ---------- start ----------

function init() {
  var saved = loadState();
  limit = saved.limit;
  clinic = createClinic({ limit: limit, nextToken: saved.nextToken, tokens: saved.tokens });

  document.getElementById("book-form").addEventListener("submit", handleBook);
  document.getElementById("call-next").addEventListener("click", handleCallNext);

  saveState();
  render();
}

init();
