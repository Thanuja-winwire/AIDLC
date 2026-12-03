import "@testing-library/jest-dom/vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TransactionsPage from "../src/pages/TransactionsPage.jsx";
import * as api from "../src/api/transactions.js";

vi.mock("../src/api/transactions.js");

const sample = [
  { id: 1, date: "2024-05-20", category: "Food", description: "Lunch", amount: 12.5 },
];

beforeEach(() => {
  api.listCategories.mockResolvedValue(["Food", "Transport"]);
  api.listExpenses.mockResolvedValue(sample);
});

test("US4-AC2 changing filters refetches with category and month", async () => {
  render(<TransactionsPage />);
  await screen.findByText("Lunch");
  await userEvent.selectOptions(await screen.findByLabelText("Category"), "Food");
  await waitFor(() =>
    expect(api.listExpenses).toHaveBeenLastCalledWith({ category: "Food", month: "" })
  );
  const monthSelect = screen.getByLabelText("Month");
  const target = monthSelect.querySelectorAll("option")[1].value;
  await userEvent.selectOptions(monthSelect, target);
  await waitFor(() =>
    expect(api.listExpenses).toHaveBeenLastCalledWith({ category: "Food", month: target })
  );
});

test("US4-AC3 shows an empty state when there are no transactions", async () => {
  api.listExpenses.mockResolvedValue([]);
  render(<TransactionsPage />);
  expect(await screen.findByText("No transactions yet")).toBeInTheDocument();
});

test("US4-AC3 shows a loading state, then an error state on failure", async () => {
  api.listExpenses.mockRejectedValue(new Error("boom"));
  render(<TransactionsPage />);
  expect(screen.getByRole("status")).toBeInTheDocument();
  expect(await screen.findByRole("alert")).toHaveTextContent(/could not load/i);
});
