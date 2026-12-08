import { createElement } from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import HomeRedirect from "../components/HomeRedirect";
import { useAuth } from "../auth/AuthContext";

vi.mock("../auth/AuthContext", () => ({ useAuth: vi.fn() }));

const DESTINATIONS = [
  ["/admin/dashboard", "admin home"],
  ["/manage/orders", "staff home"],
  ["/orders", "customer home"],
  ["/tasks", "partner home"],
  ["/login", "login page"]
];

function renderAt(authState) {
  useAuth.mockReturnValue(authState);
  const children = DESTINATIONS.map(function (d) {
    return createElement(Route, {
      key: d[0],
      path: d[0],
      element: createElement("p", null, d[1])
    });
  });
  children.unshift(
    createElement(Route, { key: "root", path: "/", element: createElement(HomeRedirect) })
  );
  const routes = createElement(Routes, null, children);
  render(createElement(MemoryRouter, { initialEntries: ["/"] }, routes));
}

describe("HomeRedirect", () => {
  it.each([
    ["admin", "admin home"],
    ["staff", "staff home"],
    ["customer", "customer home"],
    ["delivery_partner", "partner home"]
  ])("sends %s to their home", (role, text) => {
    renderAt({ user: { role: role }, loading: false });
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
