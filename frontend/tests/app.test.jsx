import React from "react";
import { MemoryRouter } from "react-router-dom";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../src/AuthContext.jsx";
import Login from "../src/pages/Login.jsx";
import Users from "../src/pages/admin/Users.jsx";

const json = (status, body) =>
  Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) });

const ADMIN = { id: 1, name: "Admin", email: "admin@x.com", role: "admin", is_active: true };
const STAFF = { id: 2, name: "Sam Staff", email: "sam@x.com", role: "staff", is_active: true };

function renderWithAuth(ui) {
  return render(
    <MemoryRouter>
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
});

describe("Login page", () => {
  it("renders the sign-in form", () => {
    localStorage.clear();
    renderWithAuth(<Login />);
    expect(screen.getByRole("heading", { name: "Sign in" })).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
  });

  it("shows the server message for a deactivated account", async () => {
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
  it("lists users with their status", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((url) => (url === "/api/auth/me" ? json(200, ADMIN) : json(200, [ADMIN, STAFF])))
    );
    renderWithAuth(<Users />);
    expect(await screen.findByText("Sam Staff")).toBeInTheDocument();
    expect(screen.getAllByText("Active").length).toBe(2);
  });

  it("shows an empty state when there are no users", async () => {
    vi.stubGlobal("fetch", vi.fn((url) => (url === "/api/auth/me" ? json(200, ADMIN) : json(200, []))));
    renderWithAuth(<Users />);
    expect(await screen.findByText("No users yet")).toBeInTheDocument();
  });

  it("creates a user and shows a server error for a duplicate email", async () => {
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

  it("deactivates a user", async () => {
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
