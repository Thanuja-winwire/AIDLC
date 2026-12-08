import { createElement } from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as client from "../api/client";
import { AuthProvider } from "../auth/AuthContext";
import Layout from "../components/Layout";
import App from "../App";

function setToken(value) {
  if (client.tokenStore) client.tokenStore.set(value);
  else client.setToken(value);
}

function jsonResponse(body, status = 200) {
  return { ok: status < 400, status, json: () => Promise.resolve(body) };
}

function mount(ui, path) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    createElement(
      QueryClientProvider,
      { client: qc },
      createElement(
        MemoryRouter,
        { initialEntries: [path] },
        createElement(AuthProvider, null, ui)
      )
    )
  );
}

beforeEach(() => {
  localStorage.clear();
  setToken("tok");
});
afterEach(() => vi.unstubAllGlobals());

describe("US9-AC1: admin reaches the dashboard through the real shell", () => {
  it("US9-AC1: admin sees order counts per status on the dashboard route", async () => {
    const counts = { Placed: 2, Delivered: 1 };
    vi.stubGlobal(
      "fetch",
      vi.fn((url) => {
        if (String(url).includes("/dashboard")) {
          return Promise.resolve(
            jsonResponse({
              order_counts: counts,
              total_orders: 3,
              revenue: 0,
              average_rating: null,
              feedback_count: 0
            })
          );
        }
        return Promise.resolve(jsonResponse({ role: "admin" }));
      })
    );
    mount(createElement(App), "/admin/dashboard");
    expect(await screen.findByText("Placed")).toBeInTheDocument();
    expect(screen.getByText("Delivered")).toBeInTheDocument();
  });
});

describe("US9-AC3: non-admin is kept away from the dashboard", () => {
  it("US9-AC3: staff cannot see the dashboard figures", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ role: "staff" }));
    vi.stubGlobal("fetch", fetchMock);
    mount(createElement(App), "/admin/dashboard");
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(screen.queryByText("Revenue collected")).not.toBeInTheDocument();
    expect(screen.queryByText("Orders by status")).not.toBeInTheDocument();
    expect(screen.queryByText("Placed")).not.toBeInTheDocument();
    // the dashboard data endpoint is never requested for staff
    const urls = fetchMock.mock.calls.map((c) => String(c[0]));
    expect(urls.some((u) => u.includes("/dashboard"))).toBe(false);
  });

  it("US9-AC3: layout shows admin navigation and signs out", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ role: "admin" })));
    mount(createElement(Layout), "/");
    await waitFor(() => expect(screen.getByText("Dashboard")).toBeInTheDocument());
    fireEvent.click(screen.getByText("Sign out"));
    await waitFor(() => expect(screen.queryByText("Dashboard")).not.toBeInTheDocument());
  });

  it("US9-AC3: api client surfaces a 403 with its status", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ detail: "Nope" }, 403)));
    await expect(client.api("/dashboard")).rejects.toMatchObject({ status: 403 });
  });
});
