import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import OrderDetailPage from "../pages/OrderDetailPage";

const base = {
  id: 7,
  status: "Placed",
  pickup_date: "2025-01-10",
  pickup_window: "9-11",
  delivery_date: "2025-01-12",
  delivery_window: "9-11",
  total: "25.00",
  created_at: "2025-01-09T10:00:00",
  payment_state: "Unpaid",
  notes: "",
  amount_paid: "0.00",
  balance: "25.00",
  items: [{ id: 1, service_id: 1, service_name: "Wash & Fold", quantity: "5", unit_price: "5.00", line_total: "25.00" }],
  history: [{ status: "Placed", note: "", changed_at: "2025-01-09T10:00:00" }],
};
const payments = { total: "25.00", amount_paid: "0.00", balance: "25.00", state: "Unpaid", payments: [] };

function mockApi(order) {
  let current = order;
  global.fetch = vi.fn(async (url, opts = {}) => {
    const json = (body) => ({ ok: true, status: 200, json: async () => body });
    if (url.endsWith("/cancel") && opts.method === "POST") {
      current = {
        ...current,
        status: "Cancelled",
        history: [...current.history, { status: "Cancelled", note: "", changed_at: "2025-01-09T11:00:00" }],
      };
      return json(current);
    }
    if (url.endsWith("/payments")) return json(payments);
    return json(current);
  });
}

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={["/orders/7"]}>
      <Routes>
        <Route path="/orders/:id" element={<OrderDetailPage />} />
      </Routes>
    </MemoryRouter>
  );

afterEach(() => vi.restoreAllMocks());

describe("OrderDetailPage", () => {
  it("shows items, history and payment state", async () => {
    mockApi(base);
    renderPage();
    expect(await screen.findByText("Order #7")).toBeInTheDocument();
    expect(screen.getByText(/Wash & Fold/)).toBeInTheDocument();
    expect(screen.getByText("Status history")).toBeInTheDocument();
    expect(await screen.findByText("No payments recorded yet.")).toBeInTheDocument();
  });

  it("US3-AC2: cancelling a Placed order after confirmation makes its status Cancelled", async () => {
    mockApi(base);
    renderPage();
    await userEvent.click(await screen.findByRole("button", { name: "Cancel order" }));
    await userEvent.click(screen.getByRole("button", { name: "Yes, cancel order" }));
    await waitFor(() => expect(screen.queryByRole("button", { name: "Cancel order" })).not.toBeInTheDocument());
    expect(screen.getAllByText("Cancelled").length).toBeGreaterThan(0);
  });

  it("US3-AC3: an In Process order offers no cancel and its status stays", async () => {
    mockApi({ ...base, status: "In Process" });
    renderPage();
    await screen.findByText("Order #7");
    expect(screen.queryByRole("button", { name: "Cancel order" })).not.toBeInTheDocument();
    expect(screen.getAllByText("In Process").length).toBeGreaterThan(0);
  });

  it("hides cancel once the order is picked up", async () => {
    mockApi({ ...base, status: "Picked Up" });
    renderPage();
    await screen.findByText("Order #7");
    expect(screen.queryByRole("button", { name: "Cancel order" })).not.toBeInTheDocument();
  });

  it("shows a not-found error", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      statusText: "Not Found",
      json: async () => ({ detail: "Order not found" }),
    });
    renderPage();
    expect(await screen.findByText("Order not found.")).toBeInTheDocument();
  });
});
