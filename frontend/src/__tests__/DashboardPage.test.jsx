import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import DashboardPage from "../pages/DashboardPage";
import { api } from "../api/client";

vi.mock("../api/client", () => ({ api: vi.fn() }));

const renderPage = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <DashboardPage />
    </QueryClientProvider>
  );

// The value is the sibling of the label's header row inside the card.
const valueOf = (label) => screen.getByText(label).parentElement.nextSibling.textContent;

const counts = { Placed: 2, "Picked Up": 0, "In Process": 0, Ready: 0, "Out for Delivery": 0, Delivered: 1, Cancelled: 0 };

describe("DashboardPage", () => {
  beforeEach(() => vi.clearAllMocks());

  it("shows a loading state", () => {
    api.mockReturnValue(new Promise(() => {}));
    renderPage();
    expect(screen.getByRole("status", { name: /loading dashboard/i })).toBeInTheDocument();
  });

  it("shows counts, revenue and average rating", async () => {
    api.mockResolvedValue({ order_counts: counts, total_orders: 3, revenue: 130, average_rating: 4.5, feedback_count: 2 });
    renderPage();
    expect(await screen.findByText("130.00")).toBeInTheDocument();
    expect(screen.getByText("4.50")).toBeInTheDocument();
    expect(valueOf("Placed")).toBe("2");
    expect(valueOf("Delivered")).toBe("1");
  });

  it("shows empty state when there are no orders or ratings", async () => {
    api.mockResolvedValue({
      order_counts: Object.fromEntries(Object.keys(counts).map((k) => [k, 0])),
      total_orders: 0, revenue: 0, average_rating: null, feedback_count: 0,
    });
    renderPage();
    expect(await screen.findByText(/no orders yet/i)).toBeInTheDocument();
    expect(screen.getByText("No feedback yet")).toBeInTheDocument();
  });

  it("shows an error state", async () => {
    api.mockRejectedValue(new Error("Insufficient permissions"));
    renderPage();
    expect(await screen.findByRole("alert")).toHaveTextContent("Insufficient permissions");
  });
});
