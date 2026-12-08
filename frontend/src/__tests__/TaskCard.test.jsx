import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import TaskCard from "../components/TaskCard";

const task = {
  id: 4,
  order_id: 9,
  kind: "pickup",
  is_completed: false,
  order_status: "Placed",
  customer_name: "Anita",
  customer_phone: "555-0100",
  customer_address: "12 Main St",
  slot_date: "2025-01-10",
  slot_window: "10:00-12:00",
};

describe("TaskCard", () => {
  it("shows customer contact, address and slot", () => {
    render(<ul><TaskCard task={task} onComplete={() => {}} /></ul>);
    expect(screen.getByText("Anita")).toBeInTheDocument();
    expect(screen.getByText("555-0100")).toBeInTheDocument();
    expect(screen.getByText("12 Main St")).toBeInTheDocument();
    expect(screen.getByText("2025-01-10 · 10:00-12:00")).toBeInTheDocument();
  });

  it("calls onComplete with the task id", async () => {
    const onComplete = vi.fn();
    render(<ul><TaskCard task={task} onComplete={onComplete} /></ul>);
    await userEvent.click(screen.getByRole("button", { name: /mark completed/i }));
    expect(onComplete).toHaveBeenCalledWith(4);
  });

  it("hides the action and shows a badge when completed", () => {
    render(<ul><TaskCard task={{ ...task, is_completed: true }} onComplete={() => {}} /></ul>);
    expect(screen.getByText("Completed")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("falls back for missing details and shows pending and error", () => {
    const sparse = { ...task, customer_phone: null, customer_address: null, slot_date: null, slot_window: null };
    render(<ul><TaskCard task={sparse} onComplete={() => {}} pending error="Nope" /></ul>);
    expect(screen.getAllByText("Not provided")).toHaveLength(2);
    expect(screen.getByText("Not scheduled")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /saving/i })).toBeDisabled();
    expect(screen.getByRole("alert")).toHaveTextContent("Nope");
  });
});
