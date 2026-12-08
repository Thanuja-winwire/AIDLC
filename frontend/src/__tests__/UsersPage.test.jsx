import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import UsersPage from "../pages/UsersPage";

const staff = {
  id: 1, name: "Sam Staff", email: "sam@example.com", role: "staff", is_active: true,
};

function res(status, body) {
  return { ok: status < 400, status, statusText: "err", json: async () => body };
}

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <UsersPage />
    </QueryClientProvider>
  );
}

describe("UsersPage", () => {
  let users;
  beforeEach(() => {
    users = [staff];
    global.fetch = vi.fn().mockImplementation(async (url, opts = {}) => {
      const method = opts.method || "GET";
      if (method === "POST") {
        const body = JSON.parse(opts.body);
        if (body.email === "dup@example.com") return res(409, { detail: "Email already registered" });
        const created = { id: 2, ...body, is_active: true };
        users = [...users, created];
        return res(201, created);
      }
      if (method === "PATCH") {
        users = users.map((u) => ({ ...u, is_active: JSON.parse(opts.body).is_active }));
        return res(200, users[0]);
      }
      return res(200, users);
    });
  });
  afterEach(() => vi.restoreAllMocks());

  it("lists staff with role and status", async () => {
    renderPage();
    expect(await screen.findByText("Sam Staff")).toBeInTheDocument();
    expect(screen.getByText("Active")).toBeInTheDocument();
  });

  it("shows the empty state", async () => {
    users = [];
    renderPage();
    expect(await screen.findByText(/No staff or delivery partners yet/)).toBeInTheDocument();
  });

  it("shows an error state when loading fails", async () => {
    global.fetch = vi.fn().mockResolvedValue(res(500, { detail: "boom" }));
    renderPage();
    expect(await screen.findByText("Could not load users")).toBeInTheDocument();
  });

  it("validates the create form", async () => {
    renderPage();
    await screen.findByText("Sam Staff");
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(screen.getByText("Name is required")).toBeInTheDocument();
    expect(screen.getByText("Enter a valid email")).toBeInTheDocument();
    expect(screen.getByText("Use at least 8 characters")).toBeInTheDocument();
  });

  it("creates an account and refreshes the list", async () => {
    renderPage();
    await screen.findByText("Sam Staff");
    const form = screen.getByRole("form", { name: "Create account" });
    const [name, email, , password] = form.querySelectorAll("input");
    await userEvent.type(name, "Dev Partner");
    await userEvent.type(email, "dev@example.com");
    await userEvent.type(password, "temp-pass-123");
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByText("Dev Partner")).toBeInTheDocument();
  });

  it("shows the server error for a duplicate email", async () => {
    renderPage();
    await screen.findByText("Sam Staff");
    const form = screen.getByRole("form", { name: "Create account" });
    const [name, email, , password] = form.querySelectorAll("input");
    await userEvent.type(name, "Dup");
    await userEvent.type(email, "dup@example.com");
    await userEvent.type(password, "temp-pass-123");
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByText("Email already registered")).toBeInTheDocument();
  });

  it("deactivates an account", async () => {
    renderPage();
    await userEvent.click(await screen.findByRole("button", { name: "Deactivate" }));
    await waitFor(() => expect(screen.getByText("Inactive")).toBeInTheDocument());
    expect(screen.getByRole("button", { name: "Activate" })).toBeInTheDocument();
  });
});
