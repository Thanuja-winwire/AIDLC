import { describe, expect, it } from "vitest";
import { formatCurrency, formatMonth } from "../src/utils/format.js";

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
