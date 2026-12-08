import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import HomeRedirect from "../components/HomeRedirect";
import { useAuth } from "../auth/AuthContext";

vi.mock("../auth/AuthContext", () => ({ useAuth: vi.fn() }));

function renderAt(authState) {
  useAuth.mockReturnValue(authState);
  render(
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/admin/dashboard" element={<p>admin home</p>} />
        <Route path="/manage/orders" element={<p>staff home</p>} />
        <Route path="/orders" element={<p>customer home</p>} />
        <Route path="/tasks" element={<p>partner home</p>} />
        <Route path="/login" element={<p>login page</p>} />
      </Routes>
    </MemoryRouter>
  );
}

describe("HomeRedirect", () => {
  it.each([
    ["admin", "admin home"],
    ["staff", "staff home"],
    ["customer", "customer home"],
    ["delivery_partner", "partner home"],
  ])("sends %s to their home", (role, text) => {
    renderAt({ user: { role }, loading: false });
    expect(screen.getByText(text)).toBeInTheDocument();
  });

  it("sends anonymous visitors to login", () => {
    renderAt({ user: null, loading: false });
    expect(screen.getByText("login page")).toBeInTheDocument();
  });

  it("renders nothing while the session loads", () => {
    renderAt({ user: null, loading: true });
    expect(screen.queryByText("login page")).not.toBeInTheDocument();
  });
});
