import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../src/App.jsx";
import { AuthProvider } from "../src/AuthContext.jsx";

function mockApi(role, feedback) {
  global.fetch = vi.fn().mockImplementation(async (url) => {
    if (String(url).endsWith("/auth/me")) {
      return {
        ok: true,
        json: async () => ({ id: 1, name: "Sam", email: "s@x.com", role }),
      };
    }
    return { ok: true, json: async () => feedback };
  });
}

function renderAs(role, feedback) {
  localStorage.setItem("laundry_token", "t");
  mockApi(role, feedback);
  return render(
    <MemoryRouter initialEntries={["/feedback"]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe("US-5 feedback list", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it("US5-AC1: staff sees rating, comment, order and customer", async () => {
    renderAs("staff", [
      {
        id: 1,
        order_id: 7,
        customer_name: "Asha Rao",
        rating: 4,
        comment: "Neat folding",
        created_at: "2024-05-01T10:00:00+00:00",
      },
    ]);
    expect(await screen.findByText("Neat folding")).toBeInTheDocument();
    expect(screen.getByText("#7")).toBeInTheDocument();
    expect(screen.getByText("Asha Rao")).toBeInTheDocument();
    expect(screen.getByLabelText("4 out of 5")).toBeInTheDocument();
  });

  it("US5-AC2: admin sees an empty state when there is no feedback", async () => {
    renderAs("admin", []);
    expect(await screen.findByText("No feedback yet")).toBeInTheDocument();
  });

  it("US5-AC3: customers are refused access to the feedback page", async () => {
    renderAs("customer", []);
    expect(await screen.findByText("Welcome, Sam")).toBeInTheDocument();
    expect(screen.queryByText("Customer feedback")).toBeNull();
  });
});
