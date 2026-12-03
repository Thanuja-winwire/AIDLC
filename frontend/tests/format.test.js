import {
  formatCurrency,
  formatTransactionDate,
  monthOptions,
} from "../src/utils/transactions.js";

test("formatCurrency formats USD", () => {
  expect(formatCurrency(1234.5)).toBe("$1,234.50");
});

test("formatTransactionDate does not shift the day", () => {
  expect(formatTransactionDate("2024-05-01")).toBe("May 1, 2024");
});

test("monthOptions returns newest first across year boundary", () => {
  const opts = monthOptions(3, new Date(2024, 0, 15));
  expect(opts.map((o) => o.value)).toEqual(["2024-01", "2023-12", "2023-11"]);
});
