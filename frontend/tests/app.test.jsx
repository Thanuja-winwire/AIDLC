import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "../src/App";
import client from "../src/api/client";
import { AuthProvider } from "../src/context/AuthContext";

vi.mock("../src/api/client", async () => {
  const mod = {
    get: vi.fn(),
    post: vi.fn(),
  };
  return { default: mod, TOKEN_KEY: "lms_token", errorMessage: () => "error" };
});

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );
}

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
});

describe("US1-AC2 login lands on role home", () => {
  it("sends an instructor to their courses after login", async () => {
    const instructor = { id: 1, name: "Ina", email: "i@x.com", role: "instructor" };
    client.post.mockResolvedValue({ data: { access_token: "tok", user: instructor } });
    // After login the token changes and AuthContext re-reads /auth/me.
    client.get.mockResolvedValue({ data: instructor });
    renderAt("/login");
    await userEvent.type(screen.getByLabelText("Email"), "i@x.com");
    await userEvent.type(screen.getByLabelText("Password"), "password123");
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));
    await waitFor(() => expect(screen.getByText("Instructor courses")).toBeInTheDocument());
    expect(localStorage.getItem("lms_token")).toBe("tok");
  });
});

describe("US1-AC3 protected routes block the wrong role", () => {
  it("redirects unauthenticated visitors to login", async () => {
    renderAt("/admin");
    await waitFor(() => expect(screen.getByText("Welcome back")).toBeInTheDocument());
  });

  it("redirects a student away from admin to their home", async () => {
    localStorage.setItem("lms_token", "tok");
    client.get.mockResolvedValue({ data: { id: 2, name: "Stu", email: "s@x.com", role: "student" } });
    renderAt("/admin");
    await waitFor(() => expect(screen.getByText("My courses", { selector: "h3" })).toBeInTheDocument());
    expect(screen.queryByText("Admin dashboard")).not.toBeInTheDocument();
  });
});
