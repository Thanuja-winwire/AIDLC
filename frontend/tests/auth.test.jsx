import { createElement as h } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AuthProvider, useAuth } from "../src/auth/AuthContext.jsx";
import { TOKEN_KEY, parseError, request } from "../src/api/client.js";
import Login from "../src/pages/Login.jsx";
import Register from "../src/pages/Register.jsx";

function jsonResponse(status, body) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  });
}

function renderApp(initial = "/login") {
  const routes = h(
    Routes,
    null,
    h(Route, { path: "/login", element: h(Login) }),
    h(Route, { path: "/register", element: h(Register) }),
    h(Route, { path: "/", element: h("div", { "data-testid": "home" }, "home") })
  );
  return render(
    h(MemoryRouter, { initialEntries: [initial] }, h(AuthProvider, null, routes))
  );
}

describe("api client", () => {
  it("US1-AC2: parses string and validation-list errors", () => {
    expect(parseError({ detail: "Invalid email or password" })).toBe("Invalid email or password");
    expect(parseError({ detail: [{ loc: ["body", "password"], msg: "too short" }] })).toBe(
      "password: too short"
    );
    expect(parseError(null)).toMatch(/something went wrong/i);
  });

  it("US1-AC3: sends the stored bearer token", async () => {
    localStorage.setItem(TOKEN_KEY, "abc");
    const fetchMock = vi.fn(() => jsonResponse(200, {}));
    vi.stubGlobal("fetch", fetchMock);
    await request("/auth/me");
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe("Bearer abc");
  });
});

describe("Register", () => {
  it("US1-AC1: shows field errors and does not call the API when invalid", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    renderApp("/register");
    await userEvent.click(screen.getByTestId("register-submit"));
    expect(screen.getByText("Enter your full name.")).toBeInTheDocument();
    expect(screen.getByText("Enter a valid email address.")).toBeInTheDocument();
    expect(screen.getByText("Use at least 8 characters.")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("US1-AC1: submits the chosen role and goes to sign-in", async () => {
    const fetchMock = vi.fn(() => jsonResponse(201, { id: 1 }));
    vi.stubGlobal("fetch", fetchMock);
    renderApp("/register");
    await userEvent.type(screen.getByTestId("register-name"), "Ada Lovelace");
    await userEvent.type(screen.getByTestId("register-email"), "ada@example.com");
    await userEvent.type(screen.getByTestId("register-password"), "Password1!");
    await userEvent.selectOptions(screen.getByTestId("register-role"), "instructor");
    await userEvent.click(screen.getByTestId("register-submit"));

    await waitFor(() => expect(screen.getByTestId("login-form")).toBeInTheDocument());
    expect(screen.getByTestId("registered-notice")).toBeInTheDocument();
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body).toMatchObject({
      email: "ada@example.com",
      role: "instructor",
      full_name: "Ada Lovelace",
    });
  });

  it("US1-AC1: shows the duplicate-email error from the server", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => jsonResponse(409, { detail: "Email already registered" }))
    );
    renderApp("/register");
    await userEvent.type(screen.getByTestId("register-name"), "Ada");
    await userEvent.type(screen.getByTestId("register-email"), "ada@example.com");
    await userEvent.type(screen.getByTestId("register-password"), "Password1!");
    await userEvent.click(screen.getByTestId("register-submit"));
    expect(await screen.findByText("Email already registered")).toBeInTheDocument();
  });
});

describe("Login", () => {
  it("US1-AC2: submit is disabled until both fields are filled", async () => {
    renderApp("/login");
    expect(screen.getByTestId("login-submit")).toBeDisabled();
    await userEvent.type(screen.getByTestId("login-email"), "a@example.com");
    await userEvent.type(screen.getByTestId("login-password"), "x");
    expect(screen.getByTestId("login-submit")).toBeEnabled();
  });

  it("US1-AC2: shows an error on wrong credentials and stores no token", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => jsonResponse(401, { detail: "Invalid email or password" }))
    );
    renderApp("/login");
    await userEvent.type(screen.getByTestId("login-email"), "a@example.com");
    await userEvent.type(screen.getByTestId("login-password"), "wrong");
    await userEvent.click(screen.getByTestId("login-submit"));
    expect(await screen.findByText("Invalid email or password")).toBeInTheDocument();
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  it("US1-AC3: stores the token and lands on the signed-in page", async () => {
    const session = {
      access_token: "tok",
      token_type: "bearer",
      user: { id: 1, email: "a@example.com", full_name: "A", role: "learner", is_active: true },
    };
    vi.stubGlobal("fetch", vi.fn(() => jsonResponse(200, session)));
    renderApp("/login");
    await userEvent.type(screen.getByTestId("login-email"), "a@example.com");
    await userEvent.type(screen.getByTestId("login-password"), "Password1!");
    await userEvent.click(screen.getByTestId("login-submit"));
    await waitFor(() => expect(screen.getByTestId("home")).toBeInTheDocument());
    expect(localStorage.getItem(TOKEN_KEY)).toBe("tok");
  });
});

function Probe() {
  const { user, loading, logout } = useAuth();
  if (loading) return h("div", null, "loading");
  return h(
    "div",
    null,
    h("span", { "data-testid": "who" }, user ? `${user.email}:${user.role}` : "anon"),
    h("button", { onClick: logout }, "out")
  );
}

describe("AuthContext", () => {
  it("US1-AC3: restores the session from a stored token, and logout clears it", async () => {
    localStorage.setItem(TOKEN_KEY, "tok");
    vi.stubGlobal(
      "fetch",
      vi.fn(() => jsonResponse(200, { id: 1, email: "a@example.com", role: "admin" }))
    );
    render(h(AuthProvider, null, h(Probe)));
    expect(await screen.findByText("a@example.com:admin")).toBeInTheDocument();
    await userEvent.click(screen.getByText("out"));
    expect(screen.getByTestId("who")).toHaveTextContent("anon");
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  it("US1-AC3: drops an invalid stored token", async () => {
    localStorage.setItem(TOKEN_KEY, "bad");
    vi.stubGlobal("fetch", vi.fn(() => jsonResponse(401, { detail: "Invalid token" })));
    render(h(AuthProvider, null, h(Probe)));
    await waitFor(() => expect(screen.getByTestId("who")).toHaveTextContent("anon"));
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });
});
