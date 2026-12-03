import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import ExpenseTable from "../src/components/ExpenseTable.jsx";

const addButton = <button type="button">Add</button>;

describe("ExpenseTable", () => {
  it("shows an empty state with no expenses", () => {
    render(<ExpenseTable expenses={[]} action={addButton} />);
    expect(screen.getByText("No expenses yet")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add" })).toBeInTheDocument();
  });

  it("renders a row per expense with formatted amount", () => {
    const expenses = [
      { id: 1, amount: "12.5", category: "Food", date: "2024-03-05", note: "Lunch" },
      { id: 2, amount: "3", category: "Transport", date: "2024-03-06", note: null },
    ];
    render(<ExpenseTable expenses={expenses} />);
    expect(screen.getByText("$12.50")).toBeInTheDocument();
    expect(screen.getByText("Lunch")).toBeInTheDocument();
    expect(screen.getByText("Transport")).toBeInTheDocument();
    expect(screen.getByText("—")).toBeInTheDocument();
  });

  const rows = [
    { id: 2, date: "2024-05-20", category: "Food", note: "Lunch", amount: 12.5 },
    { id: 1, date: "2024-05-01", category: "Transport", note: "Bus", amount: 3 },
  ];

  it("US4-AC1 shows date, category, description and amount in given order", () => {
    render(<ExpenseTable expenses={rows} />);
    const body = screen.getAllByRole("row").slice(1);
    expect(body).toHaveLength(2);
    expect(within(body[0]).getByText("May 20, 2024")).toBeInTheDocument();
    expect(within(body[0]).getByText("Food")).toBeInTheDocument();
    expect(within(body[0]).getByText("Lunch")).toBeInTheDocument();
    expect(within(body[0]).getByText("$12.50")).toBeInTheDocument();
    expect(within(body[1]).getByText("Bus")).toBeInTheDocument();
  });

  it("US4-AC4 edit and delete buttons call handlers with the expense", async () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    render(<ExpenseTable expenses={rows} onEdit={onEdit} onDelete={onDelete} />);
    await userEvent.click(screen.getByRole("button", { name: /edit expense lunch/i }));
    await userEvent.click(screen.getByRole("button", { name: /delete expense bus/i }));
    expect(onEdit).toHaveBeenCalledWith(rows[0]);
    expect(onDelete).toHaveBeenCalledWith(rows[1]);
  });
});
