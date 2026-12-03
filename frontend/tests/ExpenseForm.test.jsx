import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";

import ExpenseForm, { validate } from "../src/components/ExpenseForm.jsx";
import { api } from "../src/api/client.js";

const CATS = ["Food", "Transport"];

describe("ExpenseForm", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("US2-AC2: shows an inline message when the amount is zero or less", async () => {
    const spy = vi.spyOn(api, "createExpense");
    render(<ExpenseForm categories={CATS} />);
    await userEvent.type(screen.getByLabelText("Amount"), "0");
    await userEvent.click(screen.getByRole("button", { name: /save expense/i }));
    expect(await screen.findByText("Amount must be greater than zero")).toBeInTheDocument();
    expect(spy).not.toHaveBeenCalled();
  });

  it("US2-AC3: shows an inline message when the date is missing", async () => {
    const spy = vi.spyOn(api, "createExpense");
    render(<ExpenseForm categories={CATS} />);
    await userEvent.type(screen.getByLabelText("Amount"), "5");
    await userEvent.clear(screen.getByLabelText("Date"));
    await userEvent.click(screen.getByRole("button", { name: /save expense/i }));
    expect(await screen.findByText("Date is required")).toBeInTheDocument();
    expect(spy).not.toHaveBeenCalled();
  });

  it("submits a valid expense and calls onSaved", async () => {
    const saved = { id: 1, amount: "5.00", category: "Food", date: "2024-01-02", note: null };
    vi.spyOn(api, "createExpense").mockResolvedValue(saved);
    const onSaved = vi.fn();
    render(<ExpenseForm categories={CATS} onSaved={onSaved} />);
    await userEvent.type(screen.getByLabelText("Amount"), "5");
    await userEvent.click(screen.getByRole("button", { name: /save expense/i }));
    await vi.waitFor(() => expect(onSaved).toHaveBeenCalledWith(saved));
  });

  it("shows the server error when saving fails", async () => {
    vi.spyOn(api, "createExpense").mockRejectedValue(new Error("boom"));
    render(<ExpenseForm categories={CATS} />);
    await userEvent.type(screen.getByLabelText("Amount"), "5");
    await userEvent.click(screen.getByRole("button", { name: /save expense/i }));
    expect(await screen.findByText(/could not save/i)).toBeInTheDocument();
  });

  it("validate flags empty amount and category", () => {
    expect(validate({ amount: "", date: "2024-01-01", category: "" })).toEqual({
      amount: "Enter an amount",
      category: "Choose a category",
    });
  });
});
