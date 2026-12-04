import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import TransactionsPage from "../src/pages/TransactionsPage.jsx";

const row = (i) => ({
  id: i,
  date: "2024-05-10",
  category: "Food",
  description: `item ${i}`,
  amount: "12.50",
});

function mockFetch(handler) {
  global.fetch = vi.fn((url) => {
    const body = handler(new URL(url, "http://localhost"));
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) });
  });
}

describe("TransactionsPage", () => {
  beforeEach(() => localStorage.setItem("token", "t"));
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it("US4-AC1 shows page controls and requests the next page", async () => {
    mockFetch((u) => ({
      items: [row(1), row(2)],
      total: 45,
      page: Number(u.searchParams.get("page") || 1),
      page_size: 20,
    }));
    render(<TransactionsPage />);
    expect(await screen.findByText(/Page 1 of 3/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /previous/i })).toBeDisabled();

    await userEvent.click(screen.getByRole("button", { name: /next/i }));
    await waitFor(() => expect(screen.getByText(/Page 2 of 3/)).toBeInTheDocument());
    const lastUrl = global.fetch.mock.calls.at(-1)[0];
    expect(lastUrl).toContain("page=2");
  });

  it("US4-AC4 shows an empty state whose clear-filters action resets filters", async () => {
    mockFetch((u) =>
      u.searchParams.get("category")
        ? { items: [], total: 0, page: 1, page_size: 20 }
        : { items: [row(1)], total: 1, page: 1, page_size: 20 }
    );
    render(<TransactionsPage />);
    await screen.findByText("item 1");

    await userEvent.selectOptions(screen.getByLabelText("Category"), "Health");
    expect(await screen.findByText(/No transactions match your filters/)).toBeInTheDocument();

    const clear = screen.getAllByRole("button", { name: /clear filters/i });
    await userEvent.click(clear[clear.length - 1]);
    expect(await screen.findByText("item 1")).toBeInTheDocument();
    expect(screen.getByLabelText("Category")).toHaveValue("");
  });
});
