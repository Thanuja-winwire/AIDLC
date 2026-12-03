import "@testing-library/jest-dom/vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ExpenseTable from "../src/components/ExpenseTable.jsx";

const rows = [
  { id: 2, date: "2024-05-20", category: "Food", description: "Lunch", amount: 12.5 },
  { id: 1, date: "2024-05-01", category: "Transport", description: "Bus", amount: 3 },
];

test("US4-AC1 shows date, category, description and amount in given order", () => {
  render(<ExpenseTable expenses={rows} />);
  const body = screen.getAllByRole("row").slice(1);
  expect(body).toHaveLength(2);
  expect(within(body[0]).getByText("May 20, 2024")).toBeInTheDocument();
  expect(within(body[0]).getByText("Food")).toBeInTheDocument();
  expect(within(body[0]).getByText("Lunch")).toBeInTheDocument();
  expect(within(body[0]).getByText("$12.50")).toBeInTheDocument();
  expect(within(body[1]).getByText("Bus")).toBeInTheDocument();
});

test("US4-AC4 edit and delete buttons call handlers with the expense", async () => {
  const onEdit = vi.fn();
  const onDelete = vi.fn();
  render(<ExpenseTable expenses={rows} onEdit={onEdit} onDelete={onDelete} />);
  await userEvent.click(screen.getByRole("button", { name: /edit expense lunch/i }));
  await userEvent.click(screen.getByRole("button", { name: /delete expense bus/i }));
  expect(onEdit).toHaveBeenCalledWith(rows[0]);
  expect(onDelete).toHaveBeenCalledWith(rows[1]);
});
