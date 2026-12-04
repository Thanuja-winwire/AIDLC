import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../src/App.jsx";
import { AuthProvider } from "../src/context/AuthContext.jsx";

const json = (status, body) => ({ status, ok: status < 400, json: async () => body });

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe("auth pages", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.unstubAllGlobals());

  it("US1-AC2: shows 'Email already registered' inline", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json(409, { detail: "Email already registered" })));
    renderAt("/register");
    await userEvent.type(screen.getByLabelText("Email"), "a@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "longenough1");
    await userEvent.click(screen.getByRole("button", { name: /create account/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Email already registered");
  });

  it("US1-AC2: rejects a too-short password before calling the API", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    renderAt("/register");
    await userEvent.type(screen.getByLabelText("Email"), "a@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "short");
    await userEvent.click(screen.getByRole("button", { name: /create account/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/at least 8 characters/i);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("US1-AC3: successful login lands on the protected home page", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url) =>
        url.endsWith("/login")
          ? json(200, { access_token: "tok", token_type: "bearer" })
          : json(200, { id: 1, email: "a@example.com" })
      )
    );
    renderAt("/login");
    await userEvent.type(screen.getByLabelText("Email"), "a@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "longenough1");
    await userEvent.click(screen.getByRole("button", { name: /log in/i }));
    expect(await screen.findByText(/Welcome, a@example.com/)).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBe("tok");
  });

  it("US1-AC4: shows a generic error for bad credentials", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json(401, { detail: "Invalid email or password" })));
    renderAt("/login");
    await userEvent.type(screen.getByLabelText("Email"), "a@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "wrong-password");
    await userEvent.click(screen.getByRole("button", { name: /log in/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid email or password");
    expect(localStorage.getItem("token")).toBeNull();
  });

  it("US1-AC5: unauthenticated visitors to a protected page are sent to login", async () => {
    vi.stubGlobal("fetch", vi.fn());
    renderAt("/");
    expect(await screen.findByRole("button", { name: /log in/i })).toBeInTheDocument();
  });

  it("US1-AC5: logging out clears the token and returns to login", async () => {
    localStorage.setItem("token", "tok");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json(200, { id: 1, email: "a@example.com" })));
    renderAt("/");
    await userEvent.click(await screen.findByRole("button", { name: /log out/i }));
    await waitFor(() => expect(localStorage.getItem("token")).toBeNull());
    expect(await screen.findByRole("button", { name: /log in/i })).toBeInTheDocument();
  });
});
