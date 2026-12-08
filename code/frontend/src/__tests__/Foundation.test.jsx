import { createElement } from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as client from "../api/client";
import { AuthProvider, useAuth } from "../auth/AuthContext";
import Layout from "../components/Layout";
import App from "../App";

const api = client.api;
const store = client.tokenStore || {
  get: client.getToken,
  set: client.setToken,
  clear: () => client.setToken(null),
};

function jsonResponse(body, status = 200) {
  return { ok: status < 400, status, json: () => Promise.resolve(body) };
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("api client", () => {
  it("sends the bearer token and returns JSON", async () => {
    store.set("abc");
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ ok: 1 }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await api("/x")).toEqual({ ok: 1 });
    expect(fetchMock.mock.calls[0][0]).toBe("/api/x");
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe("Bearer abc");
  });

  it("returns null on 204 and omits auth without a token", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 204 });
    vi.stubGlobal("fetch", fetchMock);
    expect(await api("/x")).toBeNull();
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });

  it("throws the server detail with status", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ detail: "Nope" }, 403)));
    await expect(api("/x")).rejects.toMatchObject({ message: "Nope", status: 403 });
  });

  it("falls back to a generic message for non-JSON errors", async () => {
    const bad = { ok: false, status: 500, json: () => Promise.reject(new Error("x")) };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(bad));
    await expect(api("/x")).rejects.toMatchObject({ message: "Request failed (500)" });
  });
});

function Probe() {
  const { user, loading, signIn, signOut } = useAuth();
  const label = loading ? "loading" : user ? user.role : "anon";
  return createElement(
    "div",
    null,
    createElement("span", null, label),
    createElement("button", { onClick: () => signIn("tok", { role: "admin" }) }, "in"),
    createElement("button", { onClick: signOut }, "out"),
  );
}

describe("AuthContext", () => {
  it("loads the current user when a token exists", async () => {
    store.set("tok");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ role: "staff" })));
    render(createElement(AuthProvider, null, createElement(Probe)));
    await waitFor(() => expect(screen.getByText("staff")).toBeInTheDocument());
  });

  it("signs in and out", () => {
    render(createElement(AuthProvider, null, createElement(Probe)));
    fireEvent.click(screen.getByText("in"));
    expect(screen.getByText("admin")).toBeInTheDocument();
    fireEvent.click(screen.getByText("out"));
    expect(screen.getByText("anon")).toBeInTheDocument();
  });

  it("throws when used outside the provider", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(createElement(Probe))).toThrow(/AuthProvider/);
    spy.mockRestore();
  });
});

function wrap(ui, path = "/") {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    createElement(
      QueryClientProvider,
      { client: qc },
      createElement(
        MemoryRouter,
        { initialEntries: [path] },
        createElement(AuthProvider, null, ui),
      ),
    ),
  );
}

describe("Layout", () => {
  it("shows admin navigation and signs out", async () => {
    store.set("tok");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ role: "admin" })));
    wrap(createElement(Layout));
    await waitFor(() => expect(screen.getByText("Dashboard")).toBeInTheDocument());
    expect(screen.getByText("Feedback")).toBeInTheDocument();
    fireEvent.click(screen.getByText("Sign out"));
    await waitFor(() => expect(screen.queryByText("Dashboard")).not.toBeInTheDocument());
  });
});

describe("App routing", () => {
  it("redirects an anonymous visitor away from the dashboard", () => {
    wrap(createElement(App), "/admin/dashboard");
    expect(screen.queryByText("Customer feedback")).not.toBeInTheDocument();
  });

  it("lets staff open the feedback page", async () => {
    store.set("tok");
    const fetchMock = vi.fn((url) =>
      Promise.resolve(url === "/api/auth/me" ? jsonResponse({ role: "staff" }) : jsonResponse([])),
    );
    vi.stubGlobal("fetch", fetchMock);
    wrap(createElement(App), "/admin/feedback");
    await waitFor(() => expect(screen.getByText("Customer feedback")).toBeInTheDocument());
  });

  it("keeps staff off the admin dashboard", async () => {
    store.set("tok");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ role: "staff" })));
    wrap(createElement(App), "/admin/dashboard");
    await waitFor(() => expect(screen.getByText("Orders")).toBeInTheDocument());
  });
});
