import { createElement } from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import HomeRedirect from "../components/HomeRedirect";
import { useAuth } from "../auth/AuthContext";

vi.mock("../auth/AuthContext", () => ({ useAuth: vi.fn() }));

function page(path, text) {
  return createElement(Route, { path, element: createElement("p", null, text) });
}

function renderAt(authState) {
  useAuth.mockReturnValue(authState);
  const routes = createElement(
    Routes,
    null,
    createElement(Route, { path: "/", element: createElement(HomeRedirect) }),
    page("/admin/dashboard", "admin home"),
    page("/manage/orders", "staff home"),
    page("/orders", "customer home"),
    page("/tasks", "partner home"),
    page("/login", "login page"),
  );
  render(createElement(MemoryRouter, { initialEntries: ["/"] }, routes));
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
