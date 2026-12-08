import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import OrdersPage from "../pages/OrdersPage";

const order = {
  id: 7,
  status: "Placed",
  pickup_date: "2025-01-10",
  pickup_window: "9-11",
  delivery_date: "2025-01-12",
  delivery_window: "9-11",
  total: "25.00",
  created_at: "2025-01-09T10:00:00",
  payment_state: "Unpaid",
};

function mockFetch(response, ok = true, status = 200) {
  global.fetch = vi.fn().mockResolvedValue({
    ok,
    status,
    statusText: "err",
    json: async () => response,
  });
}

const renderPage = () =>
  render(
    <MemoryRouter>
      <OrdersPage />
    </MemoryRouter>
  );

afterEach(() => vi.restoreAllMocks());

describe("OrdersPage", () => {
  it("shows a loading state first", () => {
    global.fetch = vi.fn(() => new Promise(() => {}));
    renderPage();
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("US3-AC1: lists the returned orders with status and payment state", async () => {
    mockFetch([order, { ...order, id: 8 }]);
    renderPage();
    expect(await screen.findByText("Order #7")).toBeInTheDocument();
    expect(screen.getByText("Order #8")).toBeInTheDocument();
    expect(screen.getAllByText("Placed")).toHaveLength(2);
  });

  it("shows an empty state", async () => {
    mockFetch([]);
    renderPage();
    expect(await screen.findByText("No orders yet")).toBeInTheDocument();
  });

  it("shows an error state", async () => {
    mockFetch({ detail: "Boom" }, false, 500);
    renderPage();
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Boom"));
  });
});
