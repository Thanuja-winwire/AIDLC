import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "../src/App";
import { AuthProvider } from "../src/context/AuthContext";
import { request } from "../src/api/client";

function jsonResponse(status, body) {
  return {
    status,
    ok: status >= 200 && status < 300,
    json: async () => body,
  };
}

function renderApp(path = "/") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );
}

let routes;

beforeEach(() => {
  routes = {};
  globalThis.fetch = vi.fn(async (url, opts = {}) => {
    const key = `${opts.method || "GET"} ${url}`;
    const handler = routes[key];
    if (!handler) return jsonResponse(401, { detail: "Not authenticated" });
    return handler(opts);
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("auth UI", () => {
  it("US1-AC5: unauthenticated visit to a protected page redirects to login", async () => {
    renderApp("/");
    expect(await screen.findByRole("heading", { name: /welcome back/i })).toBeInTheDocument();
  });

  it("US1-AC3: login succeeds and shows the dashboard with the user's email", async () => {
    routes["POST /api/auth/login"] = () => jsonResponse(200, { id: 1, email: "alex@example.com" });
    routes["GET /api/summary/monthly"] = () => jsonResponse(200, []);
    routes["GET /api/summary/by-category"] = () => jsonResponse(200, []);
    renderApp("/login");
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText("Email"), "alex@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: /log in/i }));
    expect(await screen.findByRole("heading", { level: 1, name: "Dashboard" })).toBeInTheDocument();
    expect(screen.getByTestId("user-email")).toHaveTextContent("alex@example.com");
    const call = globalThis.fetch.mock.calls.find(([u]) => u === "/api/auth/login");
    expect(call[1].credentials).toBe("include");
  });

  it("US1-AC4: wrong credentials show an error and stay on the login page", async () => {
    routes["POST /api/auth/login"] = () => jsonResponse(401, { detail: "Invalid email or password" });
    renderApp("/login");
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText("Email"), "alex@example.com");
    await user.type(screen.getByLabelText("Password"), "wrongpass");
    await user.click(screen.getByRole("button", { name: /log in/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid email or password");
    expect(screen.getByRole("heading", { name: /welcome back/i })).toBeInTheDocument();
  });

  it("US1-AC1: registering signs the user in", async () => {
    routes["POST /api/auth/register"] = () => jsonResponse(201, { id: 2, email: "new@example.com" });
    routes["GET /api/summary/monthly"] = () => jsonResponse(200, []);
    routes["GET /api/summary/by-category"] = () => jsonResponse(200, []);
    renderApp("/register");
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText("Email"), "new@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: /create account/i }));
    expect(await screen.findByRole("heading", { level: 1, name: "Dashboard" })).toBeInTheDocument();
  });

  it("US1-AC2: duplicate email shows the server error", async () => {
    routes["POST /api/auth/register"] = () => jsonResponse(409, { detail: "Email is already registered" });
    renderApp("/register");
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText("Email"), "dup@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: /create account/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent("already registered");
  });

  it("US1-AC1: short password is rejected client-side without calling the API", async () => {
    renderApp("/register");
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText("Email"), "new@example.com");
    await user.type(screen.getByLabelText("Password"), "short");
    await user.click(screen.getByRole("button", { name: /create account/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent("at least 8 characters");
    expect(globalThis.fetch.mock.calls.some(([u]) => u === "/api/auth/register")).toBe(false);
  });

  it("US1-AC5: logging out returns to the login page", async () => {
    routes["GET /api/auth/me"] = () => jsonResponse(200, { id: 1, email: "alex@example.com" });
    routes["POST /api/auth/logout"] = () => jsonResponse(204, null);
    routes["GET /api/summary/monthly"] = () => jsonResponse(200, []);
    routes["GET /api/summary/by-category"] = () => jsonResponse(200, []);
    renderApp("/");
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: /log out/i }));
    await waitFor(() =>
      expect(screen.getByRole("heading", { name: /welcome back/i })).toBeInTheDocument()
    );
  });
});

describe("api client", () => {
  it("US1-AC4: reports a network failure as a friendly error", async () => {
    globalThis.fetch = vi.fn(async () => {
      throw new TypeError("fetch failed");
    });
    await expect(request("/api/auth/me")).rejects.toThrow(/unable to reach the server/i);
  });

  it("US1-AC1: formats validation errors from the API", async () => {
    globalThis.fetch = vi.fn(async () =>
      jsonResponse(422, { detail: [{ loc: ["body", "password"], msg: "too short" }] })
    );
    await expect(request("/api/auth/register", { method: "POST", body: {} })).rejects.toThrow(
      "password: too short"
    );
  });
});
