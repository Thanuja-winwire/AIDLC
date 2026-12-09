import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import App from "../src/App.jsx";
import { AuthProvider } from "../src/auth/AuthContext.jsx";
import { setToken, clearToken } from "../src/api/client.js";

function makeToken(role) {
  const b64 = (o) => btoa(JSON.stringify(o)).replace(/=/g, "");
  const exp = Math.floor(Date.now() / 1000) + 3600;
  return `${b64({ alg: "HS256" })}.${b64({ sub: "1", role, exp })}.sig`;
}

function renderAt(path, role) {
  clearToken();
  if (role) setToken(makeToken(role));
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe("role-based access (US-2)", () => {
  beforeEach(() => clearToken());

  it("US2-AC2 learner sees only the learner navigation", () => {
    renderAt("/learner", "learner");
    expect(screen.getByRole("link", { name: "My learning" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "My courses" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Administration" })).toBeNull();
  });

  it("US2-AC2 instructor sees only the instructor navigation", () => {
    renderAt("/instructor", "instructor");
    expect(screen.getByRole("link", { name: "My courses" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "My learning" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Administration" })).toBeNull();
  });

  it("US2-AC2 admin sees only the admin navigation", () => {
    renderAt("/admin", "admin");
    expect(screen.getByRole("link", { name: "Administration" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "My learning" })).toBeNull();
    expect(screen.queryByRole("link", { name: "My courses" })).toBeNull();
  });

  it("US2-AC2 RequireRole sends a learner away from the admin area", () => {
    renderAt("/admin", "learner");
    expect(screen.getByRole("heading", { name: "Learner area" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Admin area" })).toBeNull();
  });

  it("US2-AC2 RequireRole sends an instructor away from the learner area", () => {
    renderAt("/learner", "instructor");
    expect(screen.getByRole("heading", { name: "Instructor area" })).toBeInTheDocument();
  });

  it("US2-AC2 a signed-out visitor is redirected to sign in", () => {
    renderAt("/admin", null);
    expect(screen.getByRole("heading", { name: "Sign in" })).toBeInTheDocument();
  });
});
