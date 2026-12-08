import { render, screen, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import Layout from "./components/Layout";
import { AuthProvider, useAuth } from "./auth/AuthContext";

const customer = { id: 1, email: "c@example.com", full_name: "Cora Customer", role: "customer" };

function ok(body) {
  return { ok: true, status: 200, json: async () => body };
}

function renderSignedIn(ui, path = "/") {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <AuthProvider>
        <MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

describe("app shell", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem("token", "tok");
    global.fetch = vi.fn().mockImplementation(async (url) =>
      String(url).includes("/auth/me") ? ok(customer) : ok([])
    );
  });
  afterEach(() => vi.restoreAllMocks());

  it("App redirects unknown routes to the orders list inside the Layout", async () => {
    renderSignedIn(<App />, "/nowhere");
    expect(await screen.findByText("No orders yet")).toBeInTheDocument();
    expect(screen.getByText(/Laundry Service/)).toBeInTheDocument();
  });

  it("Layout renders the header navigation", async () => {
    renderSignedIn(<Layout />);
    const link = await screen.findByRole("link", { name: /My orders/ });
    expect(link).toHaveAttribute("href", "/orders");
  });

  it("AuthProvider exposes login and logout state", () => {
    let auth;
    function Probe() {
      auth = useAuth();
      return <span>{auth.isAuthenticated ? "in" : "out"}</span>;
    }
    localStorage.clear();
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    );
    expect(screen.getByText("out")).toBeInTheDocument();
    act(() => auth.login("tok"));
    expect(screen.getByText("in")).toBeInTheDocument();
    act(() => auth.logout());
    expect(screen.getByText("out")).toBeInTheDocument();
  });

  it("useAuth outside a provider throws", () => {
    function Bad() {
      useAuth();
      return null;
    }
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Bad />)).toThrow(/AuthProvider/);
    spy.mockRestore();
  });
});
