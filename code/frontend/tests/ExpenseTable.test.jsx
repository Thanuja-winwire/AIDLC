import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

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
});
