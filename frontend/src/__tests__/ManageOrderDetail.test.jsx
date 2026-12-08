import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "../App";
import { AuthProvider, useAuth } from "../auth/AuthContext";

function jsonResponse(body, status = 200) {
  return Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) });
}

// Staff pages sit behind the app's role guard, so these tests restore a staff session.
const STAFF = { id: 2, name: "Sam Staff", role: "staff" };
const signInAsStaff = () => localStorage.setItem("token", "tok");

function mockFetch(order) {
  global.fetch = vi.fn((url) => {
    if (url === "/api/auth/me") return jsonResponse(STAFF);
    if (url === "/api/orders/7") return jsonResponse(order);
    if (String(url).startsWith("/api/users")) return jsonResponse([{ id: 3, name: "Dev Partner" }]);
    return jsonResponse({ detail: "not found" }, 404);
  });
}

function renderAt(path) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <AuthProvider>
        <MemoryRouter initialEntries={[path]}>
          <App />
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>,
  );
}

beforeEach(() => localStorage.clear());
afterEach(() => cleanup());

describe("ManageOrderDetail via App", () => {
  it("US6-AC1: shows the payment form and US6-AC3 assignment panel for an order", async () => {
    mockFetch({
      id: 7,
      status: "Received",
      tasks: [{ kind: "pickup", partner_id: 3, partner_name: "Dev Partner", is_completed: false }],
    });
    signInAsStaff();
    renderAt("/manage/orders/7");
    expect(await screen.findByText("Order #7")).toBeInTheDocument();
    expect(screen.getByText("Record payment", { selector: "h2" })).toBeInTheDocument();
    expect(await screen.findByText("Assigned to Dev Partner")).toBeInTheDocument();
  });

  it("US6-AC2: disables payments and assignments on a cancelled order", async () => {
    mockFetch({ id: 7, status: "Cancelled", tasks: [] });
    signInAsStaff();
    renderAt("/manage/orders/7");
    expect(await screen.findByText(/Payments cannot be recorded/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Record payment" })).toBeDisabled();
  });

  it("shows an error when the order cannot be loaded", async () => {
    global.fetch = vi.fn((url) =>
      url === "/api/auth/me" ? jsonResponse(STAFF) : jsonResponse({ detail: "Order not found" }, 404),
    );
    signInAsStaff();
    renderAt("/manage/orders/7");
    expect(await screen.findByRole("alert")).toHaveTextContent("Order not found");
  });

  it("sends unknown routes back to the start, which asks a visitor to sign in", async () => {
    renderAt("/nowhere");
    expect(await screen.findByRole("heading", { name: "Welcome back" })).toBeInTheDocument();
  });
});

describe("AuthContext", () => {
  function Probe() {
    const { user, loading, login, logout } = useAuth();
    return (
      <div>
        <span data-testid="state">{loading ? "loading" : user ? user.email : "anon"}</span>
        <button onClick={() => login("a@b.com", "pw")}>login</button>
        <button onClick={logout}>logout</button>
      </div>
    );
  }

  it("logs in, stores the token and logs out", async () => {
    global.fetch = vi.fn(() =>
      jsonResponse({ access_token: "tok", user: { email: "a@b.com" } }),
    );
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );
    expect(screen.getByTestId("state")).toHaveTextContent("anon");
    screen.getByText("login").click();
    await waitFor(() => expect(screen.getByTestId("state")).toHaveTextContent("a@b.com"));
    expect(localStorage.getItem("token")).toBe("tok");
    screen.getByText("logout").click();
    await waitFor(() => expect(screen.getByTestId("state")).toHaveTextContent("anon"));
    expect(localStorage.getItem("token")).toBeNull();
  });

  it("restores the user from a stored token, and clears a bad token", async () => {
    localStorage.setItem("token", "good");
    global.fetch = vi.fn(() => jsonResponse({ email: "me@x.com" }));
    const first = render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );
    await waitFor(() => expect(screen.getByTestId("state")).toHaveTextContent("me@x.com"));
    first.unmount();

    localStorage.setItem("token", "bad");
    global.fetch = vi.fn(() => jsonResponse({ detail: "bad token" }, 401));
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );
    await waitFor(() => expect(screen.getByTestId("state")).toHaveTextContent("anon"));
    expect(localStorage.getItem("token")).toBeNull();
  });
});
