import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import LoginPage from "../pages/LoginPage.jsx";

const login = vi.fn();
const navigate = vi.fn();

vi.mock("../auth/AuthContext.jsx", () => ({ useAuth: () => ({ login }) }));
vi.mock("react-router-dom", async (orig) => ({ ...(await orig()), useNavigate: () => navigate }));

function setup() {
  render(
    <MemoryRouter>
      <LoginPage />
    </MemoryRouter>
  );
}

describe("LoginPage", () => {
  beforeEach(() => {
    login.mockReset();
    navigate.mockReset();
  });

  it("validates required fields", async () => {
    setup();
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));
    expect(screen.getByText("Email is required.")).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  it("signs in and redirects home", async () => {
    login.mockResolvedValue({ role: "customer" });
    setup();
    await userEvent.type(screen.getByLabelText("Email"), "ada@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "s3cretpass");
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));
    await waitFor(() => expect(navigate).toHaveBeenCalledWith("/", { replace: true }));
    expect(login).toHaveBeenCalledWith("ada@example.com", "s3cretpass");
  });

  it("shows an error on bad credentials", async () => {
    login.mockRejectedValue({ status: 401, message: "x" });
    setup();
    await userEvent.type(screen.getByLabelText("Email"), "ada@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "wrongpass1");
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid email or password.");
    expect(navigate).not.toHaveBeenCalled();
  });
});
