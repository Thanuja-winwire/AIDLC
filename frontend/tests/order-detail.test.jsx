import { render, screen, waitFor, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { vi, beforeEach, test, expect } from "vitest";
import OrderDetail from "../src/pages/staff/OrderDetail.jsx";
import App from "../src/App.jsx";
import { AuthProvider, useAuth } from "../src/AuthContext.jsx";
import { api } from "../src/api.js";

const partners = [{ id: 5, name: "Asha" }];
const tasks = [{ id: 1, type: "pickup", status: "unassigned", partner_id: null }];

function mockFetch(responses) {
  global.fetch = vi.fn(async (path) => responses[String(path).split("?")[0]]);
}
const ok = (data) => ({ ok: true, status: 200, json: async () => data });

beforeEach(() => {
  localStorage.clear();
});

function renderPage() {
  return render(
    <MemoryRouter initialEntries={["/staff/orders/7"]}>
      <Routes>
        <Route path="/staff/orders/:orderId" element={<OrderDetail />} />
      </Routes>
    </MemoryRouter>
  );
}

test("US10-AC1: order page lists tasks and lets staff assign a partner", async () => {
  mockFetch({
    "/api/tasks": ok(tasks),
    "/api/tasks/partners": ok(partners),
    "/api/tasks/1/assign": ok({ ...tasks[0], partner_id: 5, status: "assigned" }),
  });
  renderPage();
  expect(await screen.findByText("Order #7")).toBeInTheDocument();
  await userEvent.selectOptions(await screen.findByLabelText("Partner for task 1"), "5");
  await userEvent.click(screen.getByRole("button", { name: "Assign" }));
  expect(await screen.findByText("Assigned to Asha")).toBeInTheDocument();
});

test("US10-AC2: order page shows current partner and Reassign", async () => {
  mockFetch({
    "/api/tasks": ok([{ ...tasks[0], partner_id: 5, status: "assigned" }]),
    "/api/tasks/partners": ok(partners),
  });
  renderPage();
  expect(await screen.findByText("Current: Asha")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Reassign" })).toBeInTheDocument();
});

test("US10-AC3: order page shows server error", async () => {
  mockFetch({
    "/api/tasks": { ok: false, status: 403, json: async () => ({ detail: "Forbidden" }) },
    "/api/tasks/partners": ok(partners),
  });
  renderPage();
  expect(await screen.findByRole("alert")).toHaveTextContent("Forbidden");
});

test("US10-AC1: order page shows empty state when no tasks", async () => {
  mockFetch({ "/api/tasks": ok([]), "/api/tasks/partners": ok([]) });
  renderPage();
  expect(await screen.findByText("No tasks yet")).toBeInTheDocument();
});

test("US10-AC1: App redirects to the staff order page", async () => {
  mockFetch({ "/api/tasks": ok([]), "/api/tasks/partners": ok([]) });
  render(
    <MemoryRouter initialEntries={["/"]}>
      <App />
    </MemoryRouter>
  );
  expect(await screen.findByText("Order #1")).toBeInTheDocument();
  expect(screen.getByText("Laundry Service")).toBeInTheDocument();
});

test("US10-AC2: AuthContext login and logout toggle authentication", async () => {
  let ctx;
  function Probe() {
    ctx = useAuth();
    return <span>{String(ctx.isAuthenticated)}</span>;
  }
  render(
    <AuthProvider>
      <Probe />
    </AuthProvider>
  );
  expect(screen.getByText("false")).toBeInTheDocument();
  act(() => ctx.login("abc"));
  await waitFor(() => expect(screen.getByText("true")).toBeInTheDocument());
  act(() => ctx.logout());
  await waitFor(() => expect(screen.getByText("false")).toBeInTheDocument());
});

test("US10-AC3: api post sends JSON body and throws the server detail", async () => {
  global.fetch = vi.fn(async () => ({
    ok: false,
    status: 400,
    json: async () => ({ detail: "Partner must be an active delivery partner" }),
  }));
  await expect(api.post("/api/tasks/1/assign", { partner_id: 9 })).rejects.toMatchObject({
    message: "Partner must be an active delivery partner",
  });
  expect(global.fetch.mock.calls[0][1].body).toBe(JSON.stringify({ partner_id: 9 }));
});
