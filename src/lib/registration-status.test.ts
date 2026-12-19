import { describe, it, expect } from "vitest";
import { deriveRegistrationState as d, canShowRegisterButton as show, acceptsRegistration as accepts } from "./registration-status";
const today = "2027-01-10";
describe("registration state", () => {
  it("cancelled wins", () => expect(d({ cancelled: true, defaultOpen: true, date: "2027-05-01", today })).toBe("cancelled"));
  it("past start is closed", () => expect(d({ explicit: "open", date: "2027-01-01", today })).toBe("closed"));
  it("future opening date is expected", () => expect(d({ explicit: "open", opensOn: "2027-02-01", date: "2027-05-01", today })).toBe("expected"));
  it("expected becomes open after opening date", () => expect(d({ explicit: "expected", opensOn: "2027-01-05", date: "2027-05-01", today })).toBe("open"));
  it("external start without verification is unknown", () => expect(d({ date: "2027-05-01", today })).toBe("unknown"));
  it("platform event is open by default", () => expect(d({ defaultOpen: true, date: "2027-05-01", today })).toBe("open"));
  it("platform announcement waits for opening without inventing a date", () => expect(d({ explicit: "expected", opensOn: null, defaultOpen: true, date: "2027-05-01", today })).toBe("expected"));
  it("platform announcement opens on the specified date", () => expect(d({ explicit: "expected", opensOn: today, defaultOpen: true, date: "2027-05-01", today })).toBe("open"));
  it("card hides register button when admin closed registration", () => expect(show({ explicit: "closed", date: "2027-05-01", today })).toBe(false));
  it("card hides register button for cancelled start", () => expect(show({ explicit: "cancelled", date: "2027-05-01", today })).toBe(false));
  it("card hides register button on event day", () => expect(show({ date: today, today })).toBe(false));
  it("card keeps register button the day before the start", () => expect(show({ date: "2027-01-11", today })).toBe(true));
  it("owner override keeps register button the day before the start", () => expect(show({ date: "2027-01-11", openUntil: "2027-01-11", today })).toBe(true));
  it("owner override keeps register button on the event day itself", () => expect(show({ date: today, openUntil: today, today })).toBe(true));
  it("owner override stops working after its date", () => expect(show({ date: "2027-01-10", openUntil: "2027-01-09", today })).toBe(false));
  it("owner override keeps a past start open until its date", () => expect(show({ date: "2027-01-01", openUntil: "2027-02-01", today })).toBe(true));
  it("owner override keeps a past start registered as open", () => expect(d({ explicit: "open", date: "2027-01-01", openUntil: "2027-02-01", today })).toBe("open"));
  it("closed registration still wins over the override", () => expect(d({ explicit: "closed", date: "2027-05-01", openUntil: "2027-02-01", today })).toBe("closed"));
  it("override never revives a cancelled start", () => expect(d({ explicit: "cancelled", date: "2027-05-01", openUntil: "2027-02-01", today })).toBe("cancelled"));
  it("card keeps register button two days before the start", () => expect(show({ date: "2027-01-12", today })).toBe(true));
  it("card hides register button for past start", () => expect(show({ explicit: "open", date: "2027-01-01", today })).toBe(false));
  it("card keeps register button for unconfirmed future start", () => expect(show({ date: "2027-05-01", today })).toBe(true));
});

describe("entries are accepted only while registration is open", () => {
  const base = { defaultOpen: true, date: "2027-03-21", today: "2026-12-18" };
  it("an announced registration without an opening date takes no entries", () => {
    expect(accepts({ ...base, explicit: "expected" })).toBe(false);
  });
  it("an opening date in the future takes no entries, one that has come does", () => {
    expect(accepts({ ...base, explicit: "expected", opensOn: "2027-01-10" })).toBe(false);
    expect(accepts({ ...base, explicit: "expected", opensOn: "2026-12-01" })).toBe(true);
  });
  it("an open platform event takes entries; a closed, cancelled or finished one does not", () => {
    expect(accepts(base)).toBe(true);
    expect(accepts({ ...base, closed: true })).toBe(false);
    expect(accepts({ ...base, cancelled: true })).toBe(false);
    expect(accepts({ ...base, date: "2026-12-19" })).toBe(true);
    expect(accepts({ ...base, date: "2026-12-18" })).toBe(false);
  });
});
