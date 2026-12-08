import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import RegisterPage from "../pages/RegisterPage.jsx";

const login = vi.fn();
const navigate = vi.fn();
const register = vi.fn();

vi.mock("../auth/AuthContext.jsx", () => ({ useAuth: () => ({ login }) }));
vi.mock("../api/authApi.js", () => ({ authApi: { register: (...a) => register(...a) } }));
vi.mock("react-router-dom", async (orig) => ({ ...(await orig()), useNavigate: () => navigate }));

async function fill() {
  await userEvent.type(screen.getByLabelText("Full name"), "Ada Lovelace");
  await userEvent.type(screen.getByLabelText("Email"), "ada@example.com");
  await userEvent.type(screen.getByLabelText("Password"), "s3cretpass");
  await userEvent.click(screen.getByRole("button", { name: /create account/i }));
}

describe("RegisterPage", () => {
  beforeEach(() => {
    login.mockReset();
    navigate.mockReset();
    register.mockReset();
    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>
    );
  });

  it("validates password length", async () => {
    await userEvent.type(screen.getByLabelText("Full name"), "Ada");
    await userEvent.type(screen.getByLabelText("Email"), "ada@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "short");
    await userEvent.click(screen.getByRole("button", { name: /create account/i }));
    expect(screen.getByText("Password must be at least 8 characters.")).toBeInTheDocument();
    expect(register).not.toHaveBeenCalled();
  });

  it("registers, signs in and redirects", async () => {
    register.mockResolvedValue({});
    login.mockResolvedValue({});
    await fill();
    await waitFor(() => expect(navigate).toHaveBeenCalledWith("/", { replace: true }));
    expect(register).toHaveBeenCalledWith({ name: "Ada Lovelace", email: "ada@example.com", password: "s3cretpass" });
  });

  it("shows a duplicate email error", async () => {
    register.mockRejectedValue({ status: 409, message: "x" });
    await fill();
    expect(await screen.findByRole("alert")).toHaveTextContent("already exists");
    expect(navigate).not.toHaveBeenCalled();
  });
});
