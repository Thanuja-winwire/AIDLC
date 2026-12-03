import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import DashboardPage from "../src/pages/DashboardPage.jsx";
import { api } from "../src/api/client.js";

function renderPage() {
  return render(
    <MemoryRouter>
      <DashboardPage />
    </MemoryRouter>
  );
}

describe("DashboardPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("US5-AC1: shows all-time and this-month totals", async () => {
    vi.spyOn(api, "summary").mockResolvedValue({
      total_all_time: "114.75",
      total_this_month: "14.75",
      recent: [{ id: 1, amount: "14.75", category: "Food", date: "2024-05-01", note: "Lunch" }],
    });
    vi.spyOn(api, "monthly").mockResolvedValue([{ month: "2024-05", total: "14.75" }]);
    renderPage();
    expect(await screen.findByText("$114.75")).toBeInTheDocument();
    expect(screen.getByText("Total spent")).toBeInTheDocument();
    expect(screen.getByText("This month")).toBeInTheDocument();
  });

  it("US5-AC2: lists monthly totals", async () => {
    vi.spyOn(api, "summary").mockResolvedValue({
      total_all_time: "30.00",
      total_this_month: "0.00",
      recent: [{ id: 1, amount: "10.00", category: "Food", date: "2024-01-05", note: "A" }],
    });
    vi.spyOn(api, "monthly").mockResolvedValue([
      { month: "2024-01", total: "10.00" },
      { month: "2024-03", total: "20.00" },
    ]);
    renderPage();
    expect(await screen.findByText("January 2024")).toBeInTheDocument();
    expect(screen.getByText("March 2024")).toBeInTheDocument();
    expect(screen.getByText("$20.00")).toBeInTheDocument();
  });

  it("US5-AC3: shows recent transactions with a link to full history", async () => {
    vi.spyOn(api, "summary").mockResolvedValue({
      total_all_time: "10.00",
      total_this_month: "10.00",
      recent: [{ id: 1, amount: "10.00", category: "Food", date: "2024-05-01", note: "Coffee beans" }],
    });
    vi.spyOn(api, "monthly").mockResolvedValue([{ month: "2024-05", total: "10.00" }]);
    renderPage();
    expect(await screen.findByText("Coffee beans")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /view all/i })).toHaveAttribute("href", "/transactions");
  });

  it("US5-AC4: shows a friendly empty state", async () => {
    vi.spyOn(api, "summary").mockResolvedValue({
      total_all_time: "0.00",
      total_this_month: "0.00",
      recent: [],
    });
    vi.spyOn(api, "monthly").mockResolvedValue([]);
    renderPage();
    expect(await screen.findByText("No expenses yet")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /add your first expense/i })).toHaveAttribute(
      "href",
      "/transactions"
    );
  });

  it("shows an error banner when loading fails", async () => {
    vi.spyOn(api, "summary").mockRejectedValue(new Error("boom"));
    vi.spyOn(api, "monthly").mockResolvedValue([]);
    renderPage();
    expect(await screen.findByText("boom")).toBeInTheDocument();
  });
});
