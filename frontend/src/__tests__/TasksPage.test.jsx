import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import TasksPage from "../pages/TasksPage";

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <TasksPage />
    </QueryClientProvider>,
  );
}

const jsonResponse = (body, status = 200) =>
  Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) });

const open = {
  id: 4,
  order_id: 9,
  kind: "pickup",
  is_completed: false,
  order_status: "Placed",
  customer_name: "Anita",
  customer_phone: "555-0100",
  customer_address: "12 Main St",
  slot_date: null,
  slot_window: null,
};

afterEach(() => vi.restoreAllMocks());

describe("TasksPage", () => {
  it("shows a loading state then the partner's tasks", async () => {
    vi.spyOn(globalThis, "fetch").mockReturnValue(jsonResponse([open]));
    renderPage();
    expect(screen.getByText(/loading your tasks/i)).toBeInTheDocument();
    expect(await screen.findByText("Anita")).toBeInTheDocument();
  });

  it("shows an empty state", async () => {
    vi.spyOn(globalThis, "fetch").mockReturnValue(jsonResponse([]));
    renderPage();
    expect(await screen.findByText(/no tasks assigned yet/i)).toBeInTheDocument();
  });

  it("shows an error when tasks cannot be loaded", async () => {
    vi.spyOn(globalThis, "fetch").mockReturnValue(jsonResponse({ detail: "Forbidden" }, 403));
    renderPage();
    expect(await screen.findByRole("alert")).toHaveTextContent(/forbidden/i);
  });

  it("completes a task and refreshes the list", async () => {
    let completed = false;
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation((url, opts) => {
      if (opts?.method === "POST") {
        completed = true;
        return jsonResponse({ id: 4, is_completed: true, order_status: "Picked Up" });
      }
      return jsonResponse([{ ...open, is_completed: completed }]);
    });
    renderPage();
    await userEvent.click(await screen.findByRole("button", { name: /mark completed/i }));
    await waitFor(() => expect(screen.getByText("Completed")).toBeInTheDocument());
    expect(fetchMock.mock.calls.some(([u, o]) => u === "/api/deliveries/4/complete" && o.method === "POST")).toBe(true);
  });

  it("shows the server error when completing fails", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation((url, opts) =>
      opts?.method === "POST" ? jsonResponse({ detail: "This task is not assigned to you" }, 403) : jsonResponse([open]),
    );
    renderPage();
    await userEvent.click(await screen.findByRole("button", { name: /mark completed/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/not assigned to you/i);
  });
});
