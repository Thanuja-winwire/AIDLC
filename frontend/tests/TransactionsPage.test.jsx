import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import TransactionsPage from "../src/pages/TransactionsPage.jsx";
import { api } from "../src/api/client.js";

const sample = [
  { id: 1, date: "2024-05-20", category: "Food", note: "Lunch", amount: 12.5 },
];

describe("TransactionsPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(api, "listCategories").mockResolvedValue(["Food", "Transport"]);
  });

  it("US2-AC1: a saved expense appears in the list immediately", async () => {
    vi.spyOn(api, "listExpenses").mockResolvedValue([]);
    vi.spyOn(api, "createExpense").mockResolvedValue({
      id: 7,
      amount: "9.99",
      category: "Food",
      date: "2024-05-01",
      note: "Snack",
    });
    render(<TransactionsPage />);
    await userEvent.click(await screen.findByRole("button", { name: /add expense/i }));
    await userEvent.type(screen.getByLabelText("Amount"), "9.99");
    await userEvent.click(screen.getByRole("button", { name: /save expense/i }));
    expect(await screen.findByText("$9.99")).toBeInTheDocument();
    expect(screen.getByText("Snack")).toBeInTheDocument();
    expect(screen.queryByRole("form", { name: /add expense/i })).not.toBeInTheDocument();
  });

  it("shows an error banner when loading fails", async () => {
    vi.spyOn(api, "listExpenses").mockRejectedValue(new Error("nope"));
    render(<TransactionsPage />);
    expect(await screen.findByText("nope")).toBeInTheDocument();
  });

  it("US4-AC2 changing filters refetches with category and month", async () => {
    const list = vi.spyOn(api, "listExpenses").mockResolvedValue(sample);
    render(<TransactionsPage />);
    await screen.findByText("Lunch");
    await userEvent.selectOptions(await screen.findByLabelText("Category"), "Food");
    await waitFor(() =>
      expect(list).toHaveBeenLastCalledWith({ category: "Food", month: "" })
    );
    const monthSelect = screen.getByLabelText("Month");
    const target = monthSelect.querySelectorAll("option")[1].value;
    await userEvent.selectOptions(monthSelect, target);
    await waitFor(() =>
      expect(list).toHaveBeenLastCalledWith({ category: "Food", month: target })
    );
  });

  it("US4-AC3 shows an empty state when there are no transactions", async () => {
    vi.spyOn(api, "listExpenses").mockResolvedValue([]);
    render(<TransactionsPage />);
    expect(await screen.findByText("No expenses yet")).toBeInTheDocument();
  });

  it("US4-AC3 shows a loading state, then an error state on failure", async () => {
    vi.spyOn(api, "listExpenses").mockRejectedValue(new Error("boom"));
    render(<TransactionsPage />);
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(await screen.findByRole("alert")).toHaveTextContent("boom");
  });
});
