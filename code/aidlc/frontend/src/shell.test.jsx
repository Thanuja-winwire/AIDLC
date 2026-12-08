import { render, screen, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import Layout from "./components/Layout";
import { AuthProvider, useAuth } from "./auth/AuthContext";

describe("app shell", () => {
  beforeEach(() => {
    localStorage.clear();
    global.fetch = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => [] });
  });
  afterEach(() => vi.restoreAllMocks());

  it("App redirects unknown routes to the orders list inside the Layout", async () => {
    render(
      <MemoryRouter initialEntries={["/nowhere"]}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByText(/Laundry Service/)).toBeInTheDocument();
    expect(await screen.findByText("No orders yet")).toBeInTheDocument();
  });

  it("Layout renders the header navigation", () => {
    render(
      <MemoryRouter>
        <Layout />
      </MemoryRouter>
    );
    expect(screen.getByRole("link", { name: /My orders/ })).toHaveAttribute("href", "/orders");
  });

  it("AuthProvider exposes login and logout state", () => {
    let auth;
    function Probe() {
      auth = useAuth();
      return <span>{auth.isAuthenticated ? "in" : "out"}</span>;
    }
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
