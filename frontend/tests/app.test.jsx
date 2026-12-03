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

function mockApi(role, feedback) {
  global.fetch = vi.fn().mockImplementation(async (url) => {
    if (String(url).endsWith("/auth/me")) {
      return {
        ok: true,
        json: async () => ({ id: 1, name: "Sam", email: "s@x.com", role }),
      };
    }
    return { ok: true, json: async () => feedback };
  });
}

function renderAs(role, feedback) {
  localStorage.setItem("laundry_token", "t");
  mockApi(role, feedback);
  return render(
    <MemoryRouter initialEntries={["/feedback"]}>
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

describe("US-5 feedback list", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it("US5-AC1: staff sees rating, comment, order and customer", async () => {
    renderAs("staff", [
      {
        id: 1,
        order_id: 7,
        customer_name: "Asha Rao",
        rating: 4,
        comment: "Neat folding",
        created_at: "2024-05-01T10:00:00+00:00",
      },
    ]);
    expect(await screen.findByText("Neat folding")).toBeInTheDocument();
    expect(screen.getByText("#7")).toBeInTheDocument();
    expect(screen.getByText("Asha Rao")).toBeInTheDocument();
    expect(screen.getByLabelText("4 out of 5")).toBeInTheDocument();
  });

  it("US5-AC2: admin sees an empty state when there is no feedback", async () => {
    renderAs("admin", []);
    expect(await screen.findByText("No feedback yet")).toBeInTheDocument();
  });

  it("US5-AC3: customers are refused access to the feedback page", async () => {
    renderAs("customer", []);
    expect(await screen.findByText("Welcome, Sam")).toBeInTheDocument();
    expect(screen.queryByText("Customer feedback")).toBeNull();
  });
});
