import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, expect, test, vi } from "vitest";
import App from "../src/App.jsx";
import { AuthProvider, useAuth } from "../src/AuthContext.jsx";

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({ ok: true, status: 200, json: async () => [] }))
  );
});

function renderApp(path = "/") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );
}

test("US2-AC1: app shell redirects to the admin catalog and shows navigation", async () => {
  renderApp("/unknown");
  expect(screen.getByText("Laundry Admin")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Service catalog" })).toBeInTheDocument();
  expect(await screen.findByText(/no services/i)).toBeInTheDocument();
});

test("US2-AC1: sign out is shown only when a token exists and clears it", async () => {
  localStorage.setItem("access_token", "tok");
  renderApp("/admin/catalog");
  await userEvent.click(screen.getByRole("button", { name: "Sign out" }));
  expect(localStorage.getItem("access_token")).toBeNull();
  expect(screen.queryByRole("button", { name: "Sign out" })).not.toBeInTheDocument();
});

test("US2-AC1: AuthProvider signIn stores the token", async () => {
  function Probe() {
    const { isAuthenticated, signIn } = useAuth();
    return <button onClick={() => signIn("abc")}>{isAuthenticated ? "in" : "out"}</button>;
  }
  render(
    <AuthProvider>
      <Probe />
    </AuthProvider>
  );
  await userEvent.click(screen.getByRole("button", { name: "out" }));
  expect(localStorage.getItem("access_token")).toBe("abc");
  expect(screen.getByRole("button", { name: "in" })).toBeInTheDocument();
});
