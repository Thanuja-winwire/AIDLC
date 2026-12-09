import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AdminCourses from "../src/pages/admin/AdminCourses.jsx";
import AdminDashboard from "../src/pages/admin/AdminDashboard.jsx";
import AdminUsers from "../src/pages/admin/AdminUsers.jsx";

const json = (data, status = 200) =>
  Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(data) });

const USERS = [
  { id: 1, email: "ann@example.com", full_name: "Ann Admin", role: "admin", is_active: true },
  { id: 2, email: "bob@example.com", full_name: "Bob Learner", role: "learner", is_active: true },
];
const COURSES = [
  { id: 5, title: "Python 101", description: "Intro", is_published: true, instructor_name: "Ina", enrollment_count: 3 },
];

let calls;
function mockApi(routes) {
  calls = [];
  global.fetch = vi.fn((url, opts = {}) => {
    const method = opts.method || "GET";
    calls.push({ url, method, body: opts.body });
    const key = Object.keys(routes).find((k) => `${method} ${url}`.endsWith(k));
    return key ? json(routes[key]) : json({ detail: "not mocked" }, 404);
  });
}

const renderPage = (ui) => render(<MemoryRouter>{ui}</MemoryRouter>);

describe("admin console (US-11)", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it("US11-AC1 lists users, searches and deactivates", async () => {
    mockApi({
      "GET /api/admin/users": USERS,
      "GET /api/admin/users?q=bob": [USERS[1]],
      "PATCH /api/admin/users/2": { ...USERS[1], is_active: false },
    });
    renderPage(<AdminUsers />);
    expect(await screen.findByText("Bob Learner")).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText("Search users"), "bob");
    await userEvent.click(screen.getByRole("button", { name: "Search" }));
    await waitFor(() => expect(screen.queryByText("Ann Admin")).toBeNull());

    await userEvent.click(screen.getByRole("button", { name: "Deactivate" }));
    await waitFor(() =>
      expect(calls.some((c) => c.method === "PATCH" && c.body === JSON.stringify({ is_active: false }))).toBe(true)
    );
  });

  it("US11-AC1 creates a user", async () => {
    mockApi({ "GET /api/admin/users": USERS, "POST /api/admin/users": USERS[1] });
    renderPage(<AdminUsers />);
    await screen.findByText("Bob Learner");
    await userEvent.type(screen.getByLabelText("Full name"), "Cy New");
    await userEvent.type(screen.getByLabelText("Email"), "cy@example.com");
    await userEvent.type(screen.getByLabelText("Temporary password"), "Password1!");
    await userEvent.click(screen.getByRole("button", { name: "Create user" }));
    await waitFor(() => expect(calls.some((c) => c.method === "POST")).toBe(true));
  });

  it("US11-AC2 unpublishes and deletes a course after confirming", async () => {
    mockApi({
      "GET /api/admin/courses": COURSES,
      "PATCH /api/admin/courses/5": { ...COURSES[0], is_published: false },
      "DELETE /api/admin/courses/5": null,
    });
    renderPage(<AdminCourses />);
    expect(await screen.findByText("Python 101")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Unpublish" }));
    await waitFor(() =>
      expect(calls.some((c) => c.method === "PATCH" && c.body === JSON.stringify({ is_published: false }))).toBe(true)
    );

    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Delete course" }));
    await waitFor(() => expect(calls.some((c) => c.method === "DELETE")).toBe(true));
  });

  it("US11-AC3 shows platform totals", async () => {
    mockApi({ "GET /api/admin/totals": { users: 12, courses: 4, enrollments: 30, certificates: 7 } });
    renderPage(<AdminDashboard />);
    expect(await screen.findByTestId("total-users")).toHaveTextContent("12");
    expect(screen.getByTestId("total-courses")).toHaveTextContent("4");
    expect(screen.getByTestId("total-enrollments")).toHaveTextContent("30");
    expect(screen.getByTestId("total-certificates")).toHaveTextContent("7");
  });
});
