import { describe, expect, it } from "vitest";

import { formatCurrency, formatMonth } from "../src/utils/format.js";

describe("format helpers", () => {
  it("US5-AC1: formats currency with two decimals", () => {
    expect(formatCurrency("1234.5")).toBe("$1,234.50");
    expect(formatCurrency(0)).toBe("$0.00");
  });

  it("US5-AC2: formats a YYYY-MM month label", () => {
    expect(formatMonth("2024-03")).toBe("March 2024");
  });
});
