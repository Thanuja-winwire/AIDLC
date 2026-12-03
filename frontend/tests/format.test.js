import { describe, expect, it } from "vitest";
import {
  formatCurrency,
  formatDate,
  formatMonth,
  monthOptions,
} from "../src/utils/format.js";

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

describe("transaction format helpers", () => {
  it("US4-AC1: formatCurrency formats USD", () => {
    expect(formatCurrency(1234.5)).toBe("$1,234.50");
  });

  it("US4-AC1: formatDate does not shift the day", () => {
    expect(formatDate("2024-05-01")).toBe("May 1, 2024");
  });

  it("US4-AC2: monthOptions returns newest first across year boundary", () => {
    const opts = monthOptions(3, new Date(2024, 0, 15));
    expect(opts.map((o) => o.value)).toEqual(["2024-01", "2023-12", "2023-11"]);
  });
});
