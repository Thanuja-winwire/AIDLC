import React from "react";
import { MemoryRouter } from "react-router-dom";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../src/AuthContext.jsx";
import App from "../src/App.jsx";

const json = (status, body) =>
  Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) });

const ADMIN = { id: 1, name: "Admin", email: "admin@x.com", role: "admin", is_active: true };
const STAFF = { id: 2, name: "Sam Staff", email: "sam@x.com", role: "staff", is_active: true };
const CUSTOMER = { id: 3, name: "Cy Customer", email: "cy@x.com", role: "customer", is_active: true };

function mount(me, path) {
  vi.stubGlobal(
    "fetch",
    vi.fn((url) => {
      if (url === "/api/auth/me") return json(200, me);
      return json(200, [{ id: 9, name: "Asha Rao", email: "asha@x.com", phone: "123" }]);
    })
  );
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );
}

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("laundry_token", "tok");
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Customers route and nav link", () => {
  it("US6-AC1 staff can open the Customers screen and sees the nav link", async () => {
    mount(STAFF, "/staff/customers");
    expect(await screen.findByText("Asha Rao")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Customers" })).toBeInTheDocument();
  });

  it("US6-AC1 admin can open the Customers screen", async () => {
    mount(ADMIN, "/staff/customers");
    expect(await screen.findByText("Asha Rao")).toBeInTheDocument();
  });

  it("US6-AC3 a customer-role user is redirected away and has no Customers link", async () => {
    mount(CUSTOMER, "/staff/customers");
    expect(await screen.findByText(/Welcome, Cy Customer/)).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Customers" })).not.toBeInTheDocument();
  });
});
