import { cloneElement } from "react";
import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

// jsdom has no layout, so give the responsive wrapper a fixed size.
vi.mock("recharts", async () => {
  const actual = await vi.importActual("recharts");
  return {
    ...actual,
    ResponsiveContainer: ({ children }) => cloneElement(children, { width: 400, height: 300 }),
  };
});

vi.mock("../src/api/client.js", () => ({
  api: { getCategoryTotals: vi.fn(), getMonthlyTotals: vi.fn() },
}));

import { api } from "../src/api/client.js";
import CategoryPieChart from "../src/components/CategoryPieChart.jsx";
import MonthlyBarChart from "../src/components/MonthlyBarChart.jsx";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("CategoryPieChart", () => {
  it("US6-AC1: legend shows each category with amount and share", async () => {
    api.getCategoryTotals.mockResolvedValue([
      { category: "Transport", total: 60, percentage: 60 },
      { category: "Food", total: 40, percentage: 40 },
    ]);
    render(<CategoryPieChart />);
    const legend = await screen.findByRole("list", { name: "Category legend" });
    expect(within(legend).getByText("Transport")).toBeInTheDocument();
    expect(within(legend).getByText("$60.00 · 60%")).toBeInTheDocument();
    expect(within(legend).getByText("$40.00 · 40%")).toBeInTheDocument();
  });

  it("US6-AC3: refetches when the refresh key changes", async () => {
    api.getCategoryTotals.mockResolvedValue([{ category: "Food", total: 10, percentage: 100 }]);
    const { rerender } = render(<CategoryPieChart refreshKey={0} />);
    await screen.findByRole("list", { name: "Category legend" });
    expect(api.getCategoryTotals).toHaveBeenCalledTimes(1);

    api.getCategoryTotals.mockResolvedValue([{ category: "Food", total: 25, percentage: 100 }]);
    rerender(<CategoryPieChart refreshKey={1} />);
    expect(await screen.findByText("$25.00 · 100%")).toBeInTheDocument();
    expect(api.getCategoryTotals).toHaveBeenCalledTimes(2);
  });

  it("US6-AC4: shows an empty state when there is no spending", async () => {
    api.getCategoryTotals.mockResolvedValue([]);
    render(<CategoryPieChart />);
    expect(await screen.findByText("No spending yet")).toBeInTheDocument();
  });

  it("shows an error when loading fails", async () => {
    api.getCategoryTotals.mockRejectedValue(new Error("boom"));
    render(<CategoryPieChart />);
    expect(await screen.findByRole("alert")).toHaveTextContent("boom");
  });
});

describe("MonthlyBarChart", () => {
  it("US6-AC2: lists a total per month", async () => {
    api.getMonthlyTotals.mockResolvedValue([
      { month: "2024-04", total: 20 },
      { month: "2024-05", total: 10.5 },
    ]);
    render(<MonthlyBarChart />);
    const list = await screen.findByRole("list", { name: "Monthly totals" });
    const items = within(list).getAllByRole("listitem");
    expect(items.map((i) => i.textContent)).toEqual(["April 2024: $20.00", "May 2024: $10.50"]);
  });

  it("US6-AC3: refetches when the refresh key changes", async () => {
    api.getMonthlyTotals.mockResolvedValue([{ month: "2024-05", total: 10 }]);
    const { rerender } = render(<MonthlyBarChart refreshKey={0} />);
    await screen.findByRole("list", { name: "Monthly totals" });

    api.getMonthlyTotals.mockResolvedValue([{ month: "2024-05", total: 30 }]);
    rerender(<MonthlyBarChart refreshKey={1} />);
    expect(await screen.findByText("May 2024: $30.00")).toBeInTheDocument();
    expect(api.getMonthlyTotals).toHaveBeenCalledTimes(2);
  });

  it("US6-AC4: shows an empty state when there is no data", async () => {
    api.getMonthlyTotals.mockResolvedValue([]);
    render(<MonthlyBarChart />);
    expect(await screen.findByText("No monthly data yet")).toBeInTheDocument();
  });
});
