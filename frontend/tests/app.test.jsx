import React from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../src/App.jsx";
import { AuthProvider } from "../src/AuthContext.jsx";

const CUSTOMER = { id: 5, name: "Asha", email: "asha@x.com", role: "customer" };
const PROFILE = { id: 1, name: "Asha", email: "asha@x.com", phone: "555", address: "1 Main St" };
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

const json = (data, ok = true, status = 200) =>
  Promise.resolve({ ok, status: ok ? status : status === 200 ? 400 : status, json: () => Promise.resolve(data) });

let calls;

function mockFetch(listHandler) {
  calls = [];
  global.fetch = vi.fn((url) => {
    calls.push(url);
    if (url === "/api/auth/me") return json(ADMIN);
    if (url.startsWith("/api/orders")) return listHandler(url);
    return json({ detail: "not found" }, false, 404);
  });
}

function renderApp() {
  localStorage.setItem("laundry_token", "t");
  return renderAt("/orders");
}

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe("US-14 accounts", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it("US14-AC1 register creates the account then signs in", async () => {
    const seen = [];
    global.fetch = vi.fn((url, opts) => {
      seen.push(url);
      if (url === "/api/auth/register") return json(CUSTOMER, true, 201);
      if (url === "/api/auth/login") return json({ access_token: "t", token_type: "bearer", user: CUSTOMER });
      return json({ detail: "nf" }, false, 404);
    });
    renderAt("/register");
    await userEvent.type(screen.getByLabelText("Full name"), "Asha");
    await userEvent.type(screen.getByLabelText("Email"), "asha@x.com");
    await userEvent.type(screen.getByLabelText("Password"), "Secret123!");
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));
    await waitFor(() => expect(seen).toContain("/api/auth/login"));
    expect(seen[0]).toBe("/api/auth/register");
    expect(localStorage.getItem("laundry_token")).toBe("t");
  });

  it("US14-AC1 register rejects a short password without calling the API", async () => {
    global.fetch = vi.fn();
    renderAt("/register");
    await userEvent.type(screen.getByLabelText("Password"), "short");
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByText(/at least 8 characters/)).toBeTruthy();
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it("US14-AC2 login shows the error for wrong credentials", async () => {
    global.fetch = vi.fn(() => json({ detail: "Invalid email or password" }, false, 401));
    renderAt("/login");
    await userEvent.type(screen.getByLabelText("Email"), "asha@x.com");
    await userEvent.type(screen.getByLabelText("Password"), "wrongpass");
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByText("Invalid email or password")).toBeTruthy();
  });

  it("US14-AC3 profile loads and saves changes", async () => {
    localStorage.setItem("laundry_token", "t");
    const seen = [];
    global.fetch = vi.fn((url, opts = {}) => {
      seen.push([url, opts.method || "GET"]);
      if (url === "/api/auth/me") return json(CUSTOMER);
      if (url === "/api/customers/me" && opts.method === "PATCH")
        return json({ ...PROFILE, address: "2 Side Rd" });
      if (url === "/api/customers/me") return json(PROFILE);
      return json({ detail: "nf" }, false, 404);
    });
    renderAt("/profile");
    const address = await screen.findByLabelText("Address");
    expect(address.value).toBe("1 Main St");
    await userEvent.clear(address);
    await userEvent.type(address, "2 Side Rd");
    await userEvent.click(screen.getByRole("button", { name: "Save changes" }));
    expect(await screen.findByText("Profile updated")).toBeTruthy();
    expect(seen).toContainEqual(["/api/customers/me", "PATCH"]);
  });
});

function renderAs(role, feedback) {
  localStorage.setItem("laundry_token", "t");
  global.fetch = vi.fn().mockImplementation(async (url) => {
    if (String(url).endsWith("/auth/me")) {
      return {
        ok: true,
        status: 200,
        json: async () => ({ id: 1, name: "Sam", email: "s@x.com", role }),
      };
    }
    return { ok: true, status: 200, json: async () => feedback };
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
    expect(await screen.findByText("Neat folding")).toBeTruthy();
    expect(screen.getByText("#7")).toBeTruthy();
    expect(screen.getByText("Asha Rao")).toBeTruthy();
    expect(screen.getByLabelText("4 out of 5")).toBeTruthy();
  });

  it("US5-AC2: admin sees an empty state when there is no feedback", async () => {
    renderAs("admin", []);
    expect(await screen.findByText("No feedback yet")).toBeTruthy();
  });

  it("US5-AC3: customers are refused access to the feedback page", async () => {
    renderAs("customer", []);
    expect(await screen.findByText("Welcome, Sam")).toBeTruthy();
    expect(screen.queryByText("Customer feedback")).toBeNull();
  });
});
