// The 8 given tests. Do not change them. Add your own at the bottom.
function p(n) { return { name: "Patient " + n, phone: "0300-" + n }; }
function clinic(n) { const c = createClinic({ limit: 3 }); for (let i = 1; i <= n; i++) accepted(c.book(p(i)), "Booking " + i); return c; }
function statusOf(c, token) { const t = c.getTokens().find(x => x.token === token); return t ? t.status : "missing"; }

test("T1 (R1) The first patient gets token 1", () => {
  const r = clinic(0).book(p(1)); accepted(r); equal(r.token, 1, "Token");
});
test("T2 (R1) The second patient gets token 2", () => {
  const r = clinic(1).book(p(2)); accepted(r); equal(r.token, 2, "Token");
});
test("T3 (R2) The same phone cannot have two waiting tokens", () => {
  const c = clinic(1); refused(c.book(p(1))); equal(c.getTokens().length, 1, "Number of tokens");
});
test("T4 (R3) With a limit of 3, the fourth booking is refused", () => {
  const c = clinic(3); refused(c.book(p(4))); equal(c.getTokens().length, 3, "Number of tokens");
});
test("T5 (R4) Token 2 can be cancelled", () => {
  const c = clinic(3); accepted(c.cancel(2)); equal(statusOf(c, 2), "cancelled", "Status");
});
test("T6 (R3, R4) After token 2 is cancelled, the next booking gets token 4, not 2", () => {
  const c = clinic(3); refused(c.book(p(4)), "Booking when full"); c.cancel(2); const r = c.book(p(4)); accepted(r); equal(r.token, 4, "Token");
});
test("T7 (R5) Call next picks the lowest waiting token", () => {
  const c = clinic(3); c.cancel(1); const r = c.callNext(); accepted(r); equal(r.token, 2, "Token"); equal(statusOf(c, 2), "called", "Status");
});
test("T8 (R6) Nobody waiting gives a clear message", () => {
  refused(clinic(0).callNext());
});

// MY TESTS (write these after the client change)
test("T9 (R1) An empty or spaces-only name is refused", () => {
  const c = createClinic({ limit: 3 });
  refused(c.book({ name: "", phone: "0300-1" }), "Empty name");
  refused(c.book({ name: "   ", phone: "0300-1" }), "Spaces-only name");
  equal(c.getTokens().length, 0, "Number of tokens");
});
test("T10 (R1) A name with symbols is refused", () => {
  const c = createClinic({ limit: 3 });
  refused(c.book({ name: "Ali@#!", phone: "0300-1" }));
  equal(c.getTokens().length, 0, "Number of tokens");
});
test("T11 (R1) A phone with letters, 3 digits or 12 digits is refused", () => {
  const c = createClinic({ limit: 3 });
  refused(c.book({ name: "Ali", phone: "0300abc" }), "Phone with letters");
  refused(c.book({ name: "Ali", phone: "123" }), "Phone with 3 digits");
  refused(c.book({ name: "Ali", phone: "123456789012" }), "Phone with 12 digits");
  equal(c.getTokens().length, 0, "Number of tokens");
});
test("T12 (R1) Name and phone are saved trimmed", () => {
  const c = createClinic({ limit: 3 });
  accepted(c.book({ name: "  Ali Khan  ", phone: " 0300-1 " }));
  equal(c.getTokens()[0].name, "Ali Khan", "Name");
  equal(c.getTokens()[0].phone, "0300-1", "Phone");
});
test("T13 (R2) The same phone can book again after being called or cancelled", () => {
  const d = clinic(1);
  accepted(d.callNext());
  accepted(d.book(p(1)), "Rebook after called");
  const e = clinic(1);
  accepted(e.cancel(1));
  accepted(e.book(p(1)), "Rebook after cancelled");
});
test("T14 (R3) A called token still counts toward the limit", () => {
  const c = clinic(3);
  accepted(c.callNext());
  refused(c.book(p(4)), "Booking when full of called tokens");
  equal(c.getTokens().length, 3, "Number of tokens");
});
test("T15 (R4) Cancelling a missing, already cancelled or already called token is refused", () => {
  const c = clinic(2);
  refused(c.cancel(99), "Cancelling a missing token");
  accepted(c.cancel(1));
  refused(c.cancel(1), "Cancelling a cancelled token");
  accepted(c.callNext());
  refused(c.cancel(2), "Cancelling a called token");
  equal(statusOf(c, 2), "called", "Status");
});
test("T16 (R4) A cancelled number is never reused", () => {
  const c = clinic(3);
  accepted(c.cancel(3));
  const r = c.book(p(4));
  accepted(r);
  equal(r.token, 4, "Token");
  equal(statusOf(c, 3), "cancelled", "Status");
});
test("T17 (R5, R6) Call next with nobody waiting changes nothing", () => {
  const c = clinic(1);
  accepted(c.callNext());
  const before = JSON.stringify(c.getTokens());
  refused(c.callNext(), "Call next with nobody waiting");
  equal(JSON.stringify(c.getTokens()), before, "Tokens");
});
test("T18 (R1, R6) A refused booking does not use up a token number", () => {
  const c = clinic(1);
  refused(c.book({ name: "Bad@", phone: "0300-9" }), "Bad name");
  refused(c.book(p(1)), "Waiting duplicate");
  const r = c.book(p(2));
  accepted(r);
  equal(r.token, 2, "Token");
});
