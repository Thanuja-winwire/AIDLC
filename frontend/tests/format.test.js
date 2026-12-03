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

describe("chart format helpers", () => {
  it("US6-AC1: formatCurrency renders dollars with cents", () => {
    expect(formatCurrency(1234.5)).toBe("$1,234.50");
    expect(formatCurrency("abc")).toBe("");
  });

  it("US6-AC2: formatMonth renders YYYY-MM as short month and year", () => {
    expect(formatMonth("2024-05")).toBe("May 2024");
    expect(formatMonth("2024-13")).toBe("");
    expect(formatMonth("")).toBe("");
  });
});
