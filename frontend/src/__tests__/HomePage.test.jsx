import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import HomePage from "../pages/HomePage.jsx";

const logout = vi.fn();
const navigate = vi.fn();

vi.mock("../auth/AuthContext.jsx", () => ({
  useAuth: () => ({ user: { name: "Ada Lovelace", email: "ada@example.com" }, logout }),
}));
vi.mock("react-router-dom", async (orig) => ({ ...(await orig()), useNavigate: () => navigate }));

describe("HomePage", () => {
  it("greets the user by name", () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );
    expect(screen.getByRole("heading", { name: /Welcome, Ada Lovelace/ })).toBeInTheDocument();
  });

  it("signs out and goes to login", async () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );
    await userEvent.click(screen.getByRole("button", { name: /sign out/i }));
    expect(logout).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith("/login", { replace: true });
  });
});
