import React from "react";
import { MemoryRouter } from "react-router-dom";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider, useAuth } from "../src/AuthContext.jsx";
import App from "../src/App.jsx";
import Login from "../src/pages/Login.jsx";
import Users from "../src/pages/admin/Users.jsx";

const json = (status, body) =>
  Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) });

const ADMIN = { id: 1, name: "Admin", email: "admin@x.com", role: "admin", is_active: true };
const STAFF = { id: 2, name: "Sam Staff", email: "sam@x.com", role: "staff", is_active: true };

function renderWithAuth(ui, path = "/") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>{ui}</AuthProvider>
    </MemoryRouter>
  );
}

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("laundry_token", "tok");
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Login page", () => {
  it("US1-AC1: renders the sign-in form", () => {
    localStorage.clear();
    renderWithAuth(<Login />);
    expect(screen.getByRole("heading", { name: "Sign in" })).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
  });

  it("US1-AC2: shows the server message for a deactivated account", async () => {
    localStorage.clear();
    vi.stubGlobal(
      "fetch",
      vi.fn(() => json(403, { detail: "This account has been deactivated" }))
    );
    renderWithAuth(<Login />);
    await userEvent.type(screen.getByLabelText("Email"), "sam@x.com");
    await userEvent.type(screen.getByLabelText("Password"), "Passw0rd!");
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));
    expect(await screen.findByText(/deactivated/i)).toBeInTheDocument();
  });
});

describe("Admin Users page", () => {
  it("US1-AC1: lists users with their status", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((url) => (url === "/api/auth/me" ? json(200, ADMIN) : json(200, [ADMIN, STAFF])))
    );
    renderWithAuth(<Users />);
    expect(await screen.findByText("Sam Staff")).toBeInTheDocument();
    expect(screen.getAllByText("Active").length).toBe(2);
  });

  it("US1-AC1: shows an empty state when there are no users", async () => {
    vi.stubGlobal("fetch", vi.fn((url) => (url === "/api/auth/me" ? json(200, ADMIN) : json(200, []))));
    renderWithAuth(<Users />);
    expect(await screen.findByText("No users yet")).toBeInTheDocument();
  });

  it("US1-AC1: creates a user and shows a server error for a duplicate email", async () => {
    const fetchMock = vi.fn((url, opts = {}) => {
      if (url === "/api/auth/me") return json(200, ADMIN);
      if (url === "/api/users" && opts.method === "POST") {
        return json(409, { detail: "Email is already registered" });
      }
      return json(200, [ADMIN]);
    });
    vi.stubGlobal("fetch", fetchMock);
    renderWithAuth(<Users />);
    await userEvent.click(await screen.findByRole("button", { name: /add user/i }));
    await userEvent.type(screen.getByLabelText("Full name"), "Sam Staff");
    await userEvent.type(screen.getByLabelText("Email"), "sam@x.com");
    await userEvent.type(screen.getByLabelText("Phone"), "555");
    await userEvent.type(screen.getByLabelText(/Temporary password/), "Temp1234!");
    await userEvent.click(screen.getByRole("button", { name: /create user/i }));
    expect(await screen.findByText("Email is already registered")).toBeInTheDocument();
  });

  it("US1-AC2: deactivates a user", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((url, opts = {}) => {
        if (url === "/api/auth/me") return json(200, ADMIN);
        if (opts.method === "PATCH") return json(200, { ...STAFF, is_active: false });
        return json(200, [ADMIN, STAFF]);
      })
    );
    renderWithAuth(<Users />);
    await screen.findByText("Sam Staff");
    const buttons = await screen.findAllByRole("button", { name: "Deactivate" });
    await waitFor(() => expect(buttons[0]).toBeDisabled()); // own account
    await userEvent.click(buttons[1]);
    expect(await screen.findByText("Inactive")).toBeInTheDocument();
  });
});

describe("App routing and layout", () => {
  it("US1-AC3: admin is routed to the Users page inside the layout", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((url) => (url === "/api/auth/me" ? json(200, ADMIN) : json(200, [ADMIN, STAFF])))
    );
    renderWithAuth(<App />, "/");
    expect(await screen.findByText("Sam Staff")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Users" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign out" })).toBeInTheDocument();
  });

  it("US1-AC3: staff cannot open the admin Users page", async () => {
    vi.stubGlobal("fetch", vi.fn((url) => (url === "/api/auth/me" ? json(200, STAFF) : json(200, []))));
    renderWithAuth(<App />, "/admin/users");
    expect(await screen.findByText(/Welcome, Sam Staff/)).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Users" })).not.toBeInTheDocument();
    expect(screen.getByText("Staff")).toBeInTheDocument();
  });

  it("US1-AC3: unauthenticated visitor is sent to the login page", async () => {
    localStorage.clear();
    vi.stubGlobal("fetch", vi.fn(() => json(401, { detail: "Not authenticated" })));
    renderWithAuth(<App />, "/admin/users");
    expect(await screen.findByRole("heading", { name: "Sign in" })).toBeInTheDocument();
  });

  it("US1-AC2: signing out returns to the login page", async () => {
    vi.stubGlobal("fetch", vi.fn((url) => (url === "/api/auth/me" ? json(200, STAFF) : json(200, []))));
    renderWithAuth(<App />, "/");
    await userEvent.click(await screen.findByRole("button", { name: "Sign out" }));
    expect(await screen.findByRole("heading", { name: "Sign in" })).toBeInTheDocument();
  });
});

describe("Time slots route (US-03)", () => {
  it("US3-AC1: admin sees the slot page and a Time slots nav link", async () => {
    vi.stubGlobal("fetch", vi.fn((url) => (url === "/api/auth/me" ? json(200, ADMIN) : json(200, []))));
    renderWithAuth(<App />, "/admin/slots");
    expect(await screen.findByText("No time slots yet")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Time slots" })).toBeInTheDocument();
  });

  it("US3-AC1: staff are redirected away from the slot page", async () => {
    vi.stubGlobal("fetch", vi.fn((url) => (url === "/api/auth/me" ? json(200, STAFF) : json(200, []))));
    renderWithAuth(<App />, "/admin/slots");
    expect(await screen.findByText(/Welcome, Sam Staff/)).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Time slots" })).not.toBeInTheDocument();
  });

  it("US3-AC1: anonymous visitors are sent to sign in", async () => {
    localStorage.clear();
    vi.stubGlobal("fetch", vi.fn(() => json(401, { detail: "Not authenticated" })));
    renderWithAuth(<App />, "/admin/slots");
    expect(await screen.findByRole("heading", { name: "Sign in" })).toBeInTheDocument();
  });

  it("useAuth throws outside the provider", () => {
    function Probe() {
      useAuth();
      return null;
    }
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Probe />)).toThrow("useAuth must be used inside AuthProvider");
    spy.mockRestore();
  });
});
