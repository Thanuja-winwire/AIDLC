import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import FeedbackPage from "../pages/FeedbackPage";
import { api } from "../api/client";

vi.mock("../api/client", () => ({ api: vi.fn() }));

const renderPage = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <FeedbackPage />
    </QueryClientProvider>
  );

describe("FeedbackPage", () => {
  beforeEach(() => vi.clearAllMocks());

  it("shows a loading state", () => {
    api.mockReturnValue(new Promise(() => {}));
    renderPage();
    expect(screen.getByRole("status", { name: /loading feedback/i })).toBeInTheDocument();
  });

  it("lists feedback with order reference, rating and comment", async () => {
    api.mockResolvedValue([
      { id: 1, order_id: 7, order_reference: "#7", rating: 5, comment: "Great service", created_at: null },
      { id: 2, order_id: 3, order_reference: "#3", rating: 2, comment: null, created_at: null },
    ]);
    renderPage();
    expect(await screen.findByText("#7")).toBeInTheDocument();
    expect(screen.getByText("Great service")).toBeInTheDocument();
    expect(screen.getByLabelText("5 out of 5")).toBeInTheDocument();
    expect(screen.getByText("No comment")).toBeInTheDocument();
  });

  it("shows an empty state", async () => {
    api.mockResolvedValue([]);
    renderPage();
    expect(await screen.findByText("No feedback yet")).toBeInTheDocument();
  });

  it("shows an error state", async () => {
    api.mockRejectedValue(new Error("Boom"));
    renderPage();
    expect(await screen.findByRole("alert")).toHaveTextContent("Boom");
  });
});
