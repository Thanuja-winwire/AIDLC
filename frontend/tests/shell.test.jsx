import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "../src/App.jsx";
import Layout from "../src/components/Layout.jsx";
import { AuthProvider, useAuth } from "../src/AuthContext.jsx";

function jsonResponse(data, status = 200) {
  return Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(data) });
}

describe("app shell", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn((url) => {
        if (url === "/api/customers") return jsonResponse([{ id: 1, name: "Ada" }]);
        if (url === "/api/services") return jsonResponse([]);
        return jsonResponse({}, 404);
      })
    );
  });
  afterEach(() => vi.unstubAllGlobals());

  it("US7-AC1: Layout renders the shell around its children", () => {
    render(
      <Layout>
        <p>child content</p>
      </Layout>
    );
    expect(screen.getByText("child content")).toBeInTheDocument();
    expect(screen.getByText("Staff")).toBeInTheDocument();
  });

  it("US7-AC1: App redirects unknown paths to the staff order form", async () => {
    render(
      <MemoryRouter initialEntries={["/anything"]}>
        <App />
      </MemoryRouter>
    );
    expect(await screen.findByLabelText("Customer")).toBeInTheDocument();
  });

  it("US7-AC1: AuthProvider exposes sign in and sign out", () => {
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
    act(() => auth.signIn("tok"));
    expect(screen.getByText("in")).toBeInTheDocument();
    act(() => auth.signOut());
    expect(screen.getByText("out")).toBeInTheDocument();
  });

  it("US7-AC1: useAuth outside a provider throws", () => {
    function Bad() {
      useAuth();
      return null;
    }
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Bad />)).toThrow(/AuthProvider/);
    spy.mockRestore();
  });
});
