import React from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../src/App.jsx";
import { AuthProvider } from "../src/AuthContext.jsx";

const ADMIN = { id: 1, name: "Admin", email: "a@x.com", role: "admin" };

const ORDERS = [
  {
    id: 2, customer_id: 1, customer_name: "Asha", status: "processing", total: 30,
    payment_state: "unpaid", assigned_partner_name: "Ravi",
  },
  {
    id: 1, customer_id: 2, customer_name: "Ben", status: "delivered", total: 20,
    payment_state: "paid", assigned_partner_name: null,
  },
];

const json = (data, ok = true) => Promise.resolve({ ok, status: ok ? 200 : 500, json: () => Promise.resolve(data) });

let calls;

function mockFetch(listHandler) {
  calls = [];
  global.fetch = vi.fn((url) => {
    calls.push(url);
    if (url === "/api/auth/me") return json(ADMIN);
    if (url.startsWith("/api/orders")) return listHandler(url);
    return json({ detail: "not found" }, false);
  });
}

function renderApp() {
  localStorage.setItem("laundry_token", "t");
  return render(
    <MemoryRouter initialEntries={["/orders"]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe("US-4 orders list", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it("US4-AC1 list renders rows with status and payment state", async () => {
    mockFetch(() => json(ORDERS));
    renderApp();
    expect(await screen.findByText("Asha")).toBeTruthy();
    expect(screen.getByText("Ben")).toBeTruthy();
    const ashaRow = within(screen.getByText("Asha").closest("tr"));
    expect(ashaRow.getByText("processing")).toBeTruthy();
    expect(ashaRow.getByText("unpaid")).toBeTruthy();
    expect(ashaRow.getByText("Ravi")).toBeTruthy();
    const benRow = within(screen.getByText("Ben").closest("tr"));
    expect(benRow.getByText("delivered")).toBeTruthy();
    expect(benRow.getByText("paid")).toBeTruthy();
    expect(benRow.getByText("Unassigned")).toBeTruthy();
  });

  it("US4-AC2 filter sends the status and shows only those", async () => {
    mockFetch((url) =>
      url.includes("status=processing") ? json([ORDERS[0]]) : json(ORDERS)
    );
    renderApp();
    await screen.findByText("Ben");
    await userEvent.selectOptions(screen.getByLabelText("Filter by status"), "processing");
    await waitFor(() => expect(screen.queryByText("Ben")).toBeNull());
    expect(calls).toContain("/api/orders?status=processing");
    expect(screen.getByText("Asha")).toBeTruthy();
  });

  it("US4-AC3 empty state is shown when there are no orders", async () => {
    mockFetch(() => json([]));
    renderApp();
    expect(await screen.findByText("No orders found")).toBeTruthy();
  });
});
