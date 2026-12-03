import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../src/App.jsx";
import { AuthProvider } from "../src/AuthContext.jsx";

const CUSTOMER = { id: 5, name: "Cara", email: "c@x.com", role: "customer" };
const ORDERS = [
  { id: 7, customer_id: 1, customer_name: "Cara", status: "delivered", total: 20, payment_state: "paid" },
  { id: 8, customer_id: 1, customer_name: "Cara", status: "processing", total: 10, payment_state: "unpaid" },
];

const reply = (data, status = 200) =>
  Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(data) });

let posts;

function mockFetch({ orders = ORDERS, post = () => reply({ id: 1 }, 201) } = {}) {
  posts = [];
  global.fetch = vi.fn((url, opts = {}) => {
    if (url === "/api/auth/me") return reply(CUSTOMER);
    if (url.startsWith("/api/orders")) return orders instanceof Error ? reply({ detail: "boom" }, 500) : reply(orders);
    if (url === "/api/feedback" && opts.method === "POST") {
      posts.push(JSON.parse(opts.body));
      return post();
    }
    return reply({ detail: "not found" }, 404);
  });
}

function renderPage() {
  localStorage.setItem("laundry_token", "t");
  return render(
    <MemoryRouter initialEntries={["/feedback"]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe("US-19 feedback page", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it("lists only delivered orders", async () => {
    mockFetch();
    renderPage();
    expect(await screen.findByText("Order #7")).toBeTruthy();
    expect(screen.queryByText("Order #8")).toBeNull();
  });

  it("submits the rating and comment and shows success", async () => {
    mockFetch();
    renderPage();
    await screen.findByText("Order #7");
    await userEvent.click(screen.getByRole("radio", { name: "4 stars" }));
    await userEvent.type(screen.getByLabelText("Comment (optional)"), "Great");
    await userEvent.click(screen.getByRole("button", { name: "Submit feedback" }));
    expect(await screen.findByText(/Your feedback for order #7 was submitted/)).toBeTruthy();
    expect(posts).toEqual([{ order_id: 7, rating: 4, comment: "Great" }]);
  });

  it("requires a rating before submitting", async () => {
    mockFetch();
    renderPage();
    await screen.findByText("Order #7");
    await userEvent.click(screen.getByRole("button", { name: "Submit feedback" }));
    expect(await screen.findByText("Please choose a rating from 1 to 5.")).toBeTruthy();
    expect(posts).toHaveLength(0);
  });

  it("shows the 409 error when feedback already exists", async () => {
    mockFetch({ post: () => reply({ detail: "Feedback already submitted for this order" }, 409) });
    renderPage();
    await screen.findByText("Order #7");
    await userEvent.click(screen.getByRole("radio", { name: "5 stars" }));
    await userEvent.click(screen.getByRole("button", { name: "Submit feedback" }));
    expect(await screen.findByText("Feedback already submitted for this order")).toBeTruthy();
  });

  it("shows the 400 error from the server", async () => {
    mockFetch({ post: () => reply({ detail: "Feedback can only be given for delivered orders" }, 400) });
    renderPage();
    await screen.findByText("Order #7");
    await userEvent.click(screen.getByRole("radio", { name: "2 stars" }));
    await userEvent.click(screen.getByRole("button", { name: "Submit feedback" }));
    expect(
      await screen.findByText("Feedback can only be given for delivered orders")
    ).toBeTruthy();
  });

  it("shows an empty state with no delivered orders", async () => {
    mockFetch({ orders: [ORDERS[1]] });
    renderPage();
    expect(await screen.findByText("No delivered orders yet")).toBeTruthy();
  });

  it("shows an error banner when loading fails", async () => {
    mockFetch({ orders: new Error("x") });
    renderPage();
    await waitFor(() => expect(screen.getByRole("alert")).toBeTruthy());
    expect(screen.getByText("boom")).toBeTruthy();
  });
});
