import { createElement } from "react";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import DashboardPage from "../pages/DashboardPage";
import { api } from "../api/client";

vi.mock("../api/client", () => ({ api: vi.fn() }));

function renderDashboard() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    createElement(QueryClientProvider, { client: qc }, createElement(DashboardPage))
  );
}

// The value is the sibling of the label's header row inside the card.
const valueOf = (label) => screen.getByText(label).parentElement.nextSibling.textContent;

const ZERO = {
  Placed: 0,
  "Picked Up": 0,
  "In Process": 0,
  Ready: 0,
  "Out for Delivery": 0,
  Delivered: 0,
  Cancelled: 0
};

describe("US-9 dashboard acceptance", () => {
  beforeEach(() => vi.clearAllMocks());

  it("US9-AC1: counts show Placed 2 and Delivered 1", async () => {
    api.mockResolvedValue({
      order_counts: Object.assign({}, ZERO, { Placed: 2, Delivered: 1 }),
      total_orders: 3,
      revenue: 0,
      average_rating: null,
      feedback_count: 0
    });
    renderDashboard();
    await screen.findByText("Placed");
    expect(valueOf("Placed")).toBe("2");
    expect(valueOf("Delivered")).toBe("1");
  });

  it("US9-AC2: revenue shows 130 and average rating shows 4.5", async () => {
    api.mockResolvedValue({
      order_counts: Object.assign({}, ZERO, { Delivered: 2 }),
      total_orders: 2,
      revenue: 130,
      average_rating: 4.5,
      feedback_count: 2
    });
    renderDashboard();
    expect(await screen.findByText("130.00")).toBeInTheDocument();
    expect(screen.getByText("4.50")).toBeInTheDocument();
  });

  it("US9-AC3: a forbidden dashboard response is shown as an error, no figures", async () => {
    api.mockRejectedValue(Object.assign(new Error("Insufficient permissions"), { status: 403 }));
    renderDashboard();
    expect(await screen.findByRole("alert")).toHaveTextContent("Insufficient permissions");
    expect(screen.queryByText("130.00")).not.toBeInTheDocument();
  });
});
