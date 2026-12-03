import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi, test, expect } from "vitest";

vi.mock("../src/AuthContext.jsx", () => ({
  AuthProvider: ({ children }) => children,
  useAuth: () => ({
    user: { id: 1, name: "Staff", role: "staff", is_active: true },
    token: "abc",
    isAuthenticated: true,
    loading: false,
    login: vi.fn(),
    logout: vi.fn(),
  }),
}));

import App from "../src/App.jsx";

test("US10-AC1: staff order route renders the assignment page", async () => {
  global.fetch = vi.fn(async (path) => ({
    ok: true,
    status: 200,
    json: async () => [],
  }));
  render(
    <MemoryRouter initialEntries={["/staff/orders/7"]}>
      <App />
    </MemoryRouter>
  );
  expect(await screen.findByText("Order #7")).toBeInTheDocument();
});
