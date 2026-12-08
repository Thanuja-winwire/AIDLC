import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App.jsx";
import { AuthProvider, useAuth } from "../auth/AuthContext.jsx";

function respond(routes) {
  global.fetch = vi.fn(async (url, opts = {}) => {
    const r = routes[`${opts.method || "GET"} ${url}`];
    if (!r) return { ok: false, status: 404, json: async () => ({ detail: "nf" }) };
    return { ok: r.status < 400, status: r.status, json: async () => r.body };
  });
}

const USER = { id: 1, name: "Ada Lovelace", email: "ada@example.com", role: "customer" };

function renderApp(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe("US-1 App routing and AuthContext", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it("US1-AC3 unauthenticated visitors are redirected to the login page", async () => {
    renderApp("/");
    expect(await screen.findByRole("heading", { name: "Welcome back" })).toBeInTheDocument();
  });

  it("US1-AC1 register route renders the registration form", async () => {
    renderApp("/register");
    expect(await screen.findByRole("heading", { name: "Create your account" })).toBeInTheDocument();
  });

  it("US1-AC2 login stores the token and shows the customer home", async () => {
    respond({ "POST /api/auth/login": { status: 200, body: { access_token: "tok", user: USER } } });
    renderApp("/login");
    await userEvent.type(await screen.findByLabelText("Email"), "ada@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "s3cretpass");
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));
    expect(await screen.findByRole("heading", { name: /Welcome, Ada Lovelace/ })).toBeInTheDocument();
    expect(localStorage.getItem("om_token")).toBe("tok");
  });

  it("US1-AC2 a stored token restores the session through /auth/me", async () => {
    localStorage.setItem("om_token", "tok");
    respond({ "GET /api/auth/me": { status: 200, body: USER } });
    renderApp("/");
    expect(await screen.findByRole("heading", { name: /Welcome, Ada Lovelace/ })).toBeInTheDocument();
  });

  it("US1-AC3 an invalid stored token is cleared and sends the user to login", async () => {
    localStorage.setItem("om_token", "bad");
    respond({ "GET /api/auth/me": { status: 401, body: { detail: "Not authenticated" } } });
    renderApp("/");
    expect(await screen.findByRole("heading", { name: "Welcome back" })).toBeInTheDocument();
    expect(localStorage.getItem("om_token")).toBeNull();
  });

  it("US1-AC2 sign out clears the token", async () => {
    localStorage.setItem("om_token", "tok");
    respond({ "GET /api/auth/me": { status: 200, body: USER } });
    renderApp("/");
    await userEvent.click(await screen.findByRole("button", { name: /sign out/i }));
    await waitFor(() => expect(localStorage.getItem("om_token")).toBeNull());
    expect(await screen.findByRole("heading", { name: "Welcome back" })).toBeInTheDocument();
  });

  it("US1-AC2 useAuth outside a provider throws", () => {
    function Bad() {
      useAuth();
      return null;
    }
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Bad />)).toThrow(/AuthProvider/);
    spy.mockRestore();
  });
});
