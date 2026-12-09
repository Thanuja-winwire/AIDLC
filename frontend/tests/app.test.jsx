import { createElement as h } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import App from "../src/App.jsx";
import { AuthProvider } from "../src/auth/AuthContext.jsx";
import RequireRole from "../src/auth/RequireRole.jsx";
import { TOKEN_KEY } from "../src/api/client.js";

function jsonResponse(status, body) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  });
}

const LEARNER = { id: 1, email: "a@example.com", full_name: "Ada Lovelace", role: "learner" };

function renderAt(path, element = h(App)) {
  return render(h(MemoryRouter, { initialEntries: [path] }, h(AuthProvider, null, element)));
}

describe("App routes, RequireRole and Layout", () => {
  it("US1-AC3: a visitor without a token is sent to sign-in", async () => {
    vi.stubGlobal("fetch", vi.fn());
    renderAt("/");
    expect(await screen.findByTestId("login-form")).toBeInTheDocument();
  });

  it("US1-AC1: the register route renders the registration form", () => {
    vi.stubGlobal("fetch", vi.fn());
    renderAt("/register");
    expect(screen.getByTestId("register-form")).toBeInTheDocument();
  });

  it("US1-AC3: unknown paths fall back to the guarded landing page", async () => {
    vi.stubGlobal("fetch", vi.fn());
    renderAt("/nowhere");
    expect(await screen.findByTestId("login-form")).toBeInTheDocument();
  });

  it("US1-AC3: shows a loading state while the stored session is restored", async () => {
    localStorage.setItem(TOKEN_KEY, "tok");
    let resolveMe;
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise((r) => (resolveMe = r)))
    );
    renderAt("/");
    expect(screen.getByTestId("auth-loading")).toBeInTheDocument();
    resolveMe({ ok: true, status: 200, json: () => Promise.resolve(LEARNER) });
    expect(await screen.findByTestId("welcome")).toBeInTheDocument();
  });

  it("US1-AC3: signed-in landing shows name and role in the Layout header", async () => {
    localStorage.setItem(TOKEN_KEY, "tok");
    vi.stubGlobal("fetch", vi.fn(() => jsonResponse(200, LEARNER)));
    renderAt("/");
    expect(await screen.findByTestId("welcome")).toHaveTextContent("Welcome, Ada Lovelace");
    expect(screen.getByTestId("user-name")).toHaveTextContent("Ada Lovelace");
    expect(screen.getByTestId("user-role")).toHaveTextContent("learner");
  });

  it("US1-AC3: sign out clears the token and returns to sign-in", async () => {
    localStorage.setItem(TOKEN_KEY, "tok");
    vi.stubGlobal("fetch", vi.fn(() => jsonResponse(200, LEARNER)));
    renderAt("/");
    await userEvent.click(await screen.findByTestId("sign-out"));
    expect(await screen.findByTestId("login-form")).toBeInTheDocument();
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  it("US1-AC3: RequireRole sends a user without the required role back to the landing page", async () => {
    localStorage.setItem(TOKEN_KEY, "tok");
    vi.stubGlobal("fetch", vi.fn(() => jsonResponse(200, LEARNER)));
    const routes = h(
      Routes,
      null,
      h(Route, {
        path: "/admin",
        element: h(RequireRole, { roles: ["admin"] }, h("div", { "data-testid": "admin-area" }, "admin")),
      }),
      h(Route, { path: "/", element: h("div", { "data-testid": "landing" }, "landing") })
    );
    renderAt("/admin", routes);
    await waitFor(() => expect(screen.getByTestId("landing")).toBeInTheDocument());
    expect(screen.queryByTestId("admin-area")).toBeNull();
  });

  it("US1-AC3: RequireRole lets a user with a matching role through", async () => {
    localStorage.setItem(TOKEN_KEY, "tok");
    vi.stubGlobal("fetch", vi.fn(() => jsonResponse(200, LEARNER)));
    const routes = h(
      Routes,
      null,
      h(Route, {
        path: "/",
        element: h(RequireRole, { roles: ["learner", "admin"] }, h("div", { "data-testid": "ok" }, "ok")),
      })
    );
    renderAt("/", routes);
    expect(await screen.findByTestId("ok")).toBeInTheDocument();
  });
});
