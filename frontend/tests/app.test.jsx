import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "../src/App.jsx";
import { AuthProvider, useAuth } from "../src/AuthContext.jsx";
import { tokenStore } from "../src/api.js";

function makeToken(role, expOffsetSec = 3600) {
  const payload = { sub: "7", role, exp: Math.floor(Date.now() / 1000) + expOffsetSec };
  return `h.${btoa(JSON.stringify(payload))}.s`;
}

function renderApp(path = "/") {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </AuthProvider>,
  );
}

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal(
    "fetch",
    vi.fn(() => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve([]) })),
  );
});
afterEach(() => vi.restoreAllMocks());

describe("App, AuthContext and Layout", () => {
  it("asks anonymous visitors to sign in", () => {
    renderApp("/admin/slots");
    expect(screen.getByText("Sign in required")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Sign out" })).not.toBeInTheDocument();
  });

  it("blocks staff from the slot page", () => {
    tokenStore.set(makeToken("staff"));
    renderApp("/");
    expect(screen.getByText("Only administrators can manage time slots.")).toBeInTheDocument();
    expect(screen.getByText("staff")).toBeInTheDocument();
  });

  it("shows the slot page to admins and signs out", async () => {
    tokenStore.set(makeToken("admin"));
    renderApp("/unknown");
    expect(await screen.findByText("No time slots yet")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Sign out" }));
    expect(tokenStore.get()).toBeNull();
    expect(screen.getByText("Sign in required")).toBeInTheDocument();
  });

  it("treats expired or malformed tokens as signed out", () => {
    tokenStore.set(makeToken("admin", -10));
    renderApp("/");
    expect(screen.getByText("Sign in required")).toBeInTheDocument();
    tokenStore.set("garbage");
    renderApp("/");
    expect(screen.getAllByText("Sign in required").length).toBeGreaterThan(0);
  });

  it("signIn stores the token and useAuth throws outside the provider", async () => {
    function Probe() {
      const { user, signIn } = useAuth();
      return (
        <button onClick={() => signIn(makeToken("admin"))}>{user ? user.role : "anon"}</button>
      );
    }
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "anon" }));
    expect(screen.getByRole("button", { name: "admin" })).toBeInTheDocument();
    expect(tokenStore.get()).not.toBeNull();

    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Probe />)).toThrow("useAuth must be used inside AuthProvider");
    spy.mockRestore();
  });
});
