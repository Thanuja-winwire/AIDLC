import { describe, expect, it } from "vitest";
import { formatQty, fromLocalInput, label, timeLeft, toLocalInput } from "./format";

describe("format helpers", () => {
  it("shows time left in sensible units", () => {
    const now = Date.parse("2030-01-01T00:00:00Z");
    expect(timeLeft("2029-12-31T23:00:00Z", now)).toBe("Expired");
    expect(timeLeft("2030-01-01T00:30:00Z", now)).toBe("30m left");
    expect(timeLeft("2030-01-01T05:10:00Z", now)).toBe("5h left");
    expect(timeLeft("2030-01-03T02:00:00Z", now)).toBe("2d 2h left");
  });

  it("formats quantities and labels", () => {
    expect(formatQty(5, "kg")).toBe("5 kg");
    expect(formatQty(2.5, "kg")).toBe("2.5 kg");
    expect(label("FULLY_RESERVED")).toBe("Fully reserved");
  });

  it("round-trips local datetime input", () => {
    const iso = "2030-06-15T10:30:00.000Z";
    expect(fromLocalInput(toLocalInput(iso))).toBe(iso);
  });
});
