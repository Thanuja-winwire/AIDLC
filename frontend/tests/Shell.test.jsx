import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import App from "../src/App.jsx";
import Layout from "../src/components/Layout.jsx";
import { AuthProvider, useAuth } from "../src/context/AuthContext.jsx";

function jsonResponse(status, body) {
  return { ok: status < 400, status, json: async () => body };
}

function stubFetch(meStatus) {
  const fn = vi.fn(async (path) => {
    if (path === "/api/auth/me") {
      return meStatus === 200
        ? jsonResponse(200, { id: 1, email: "a@b.com" })
        : jsonResponse(401, { detail: "Not authenticated" });
    }
    if (path === "/api/categories") {
      return jsonResponse(200, ["Food", "Transport"]);
    }
    return jsonResponse(200, []);
  });
  vi.stubGlobal("fetch", fn);
  return fn;
}

function Probe() {
  const { status, user } = useAuth();
  return <div>{`status:${status}:${user ? user.email : "none"}`}</div>;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Layout", () => {
  it("renders the brand and its children", async () => {
    stubFetch(200);
    render(
      <MemoryRouter>
        <AuthProvider>
          <Layout>
            <p>Inside</p>
          </Layout>
        </AuthProvider>
      </MemoryRouter>
    );
    expect(screen.getByText("Expense Tracker")).toBeInTheDocument();
    expect(screen.getByText("Inside")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByTestId("user-email")).toHaveTextContent("a@b.com"));
  });
});

describe("AuthContext", () => {
  it("becomes authenticated when /api/auth/me succeeds", async () => {
    stubFetch(200);
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    );
    expect(screen.getByText("status:loading:none")).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByText("status:authenticated:a@b.com")).toBeInTheDocument()
    );
  });

  it("becomes anonymous when /api/auth/me fails", async () => {
    stubFetch(401);
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    );
    await waitFor(() => expect(screen.getByText("status:anonymous:none")).toBeInTheDocument());
  });

  it("throws when useAuth is used outside the provider", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Probe />)).toThrow("useAuth must be used within an AuthProvider");
    spy.mockRestore();
  });
});

describe("App routing", () => {
  it("sends an anonymous visitor to the sign-in page", async () => {
    stubFetch(401);
    render(
      <MemoryRouter initialEntries={["/transactions"]}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MemoryRouter>
    );
    await waitFor(() => expect(screen.getByText("Welcome back")).toBeInTheDocument());
  });

  it("shows the transactions page to a signed-in user", async () => {
    stubFetch(200);
    render(
      <MemoryRouter initialEntries={["/transactions"]}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MemoryRouter>
    );
    await waitFor(() => expect(screen.getByText("No expenses yet")).toBeInTheDocument());
  });
});
