import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import AssignmentPanel from "../components/AssignmentPanel";

function renderPanel(props = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <AssignmentPanel orderId={7} tasks={[]} {...props} />
    </QueryClientProvider>,
  );
}

const jsonResponse = (body, status = 200) =>
  Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) });

const partners = [
  { id: 3, name: "Ravi", is_active: true },
  { id: 4, name: "Asha", is_active: true },
  { id: 5, name: "Gone", is_active: false },
];

afterEach(() => vi.restoreAllMocks());

describe("AssignmentPanel", () => {
  it("shows a loading state, then only active partners", async () => {
    vi.spyOn(globalThis, "fetch").mockReturnValue(jsonResponse(partners));
    renderPanel();
    expect(screen.getByText(/loading partners/i)).toBeInTheDocument();
    expect(await screen.findAllByRole("option", { name: "Ravi" })).toHaveLength(2);
    expect(screen.queryByRole("option", { name: "Gone" })).not.toBeInTheDocument();
  });

  it("shows an empty state when there are no partners", async () => {
    vi.spyOn(globalThis, "fetch").mockReturnValue(jsonResponse([]));
    renderPanel();
    expect(await screen.findByText(/no active delivery partners/i)).toBeInTheDocument();
  });

  it("shows an error when partners cannot be loaded", async () => {
    vi.spyOn(globalThis, "fetch").mockReturnValue(jsonResponse({ detail: "Forbidden" }, 403));
    renderPanel();
    expect(await screen.findByRole("alert")).toHaveTextContent(/forbidden/i);
  });

  it("assigns a partner to the pickup task", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation((url) =>
      url.startsWith("/api/users")
        ? jsonResponse(partners)
        : jsonResponse({ id: 1, order_id: 7, kind: "pickup", partner_id: 3, partner_name: "Ravi", is_completed: false }),
    );
    renderPanel();
    await screen.findAllByRole("option", { name: "Ravi" });
    await userEvent.selectOptions(screen.getByLabelText("Pickup partner"), "3");
    await userEvent.click(screen.getAllByRole("button", { name: /assign/i })[0]);

    await waitFor(() => expect(screen.getByText(/assigned to ravi/i)).toBeInTheDocument());
    const call = fetchMock.mock.calls.find(([u]) => u.includes("/assignments/pickup"));
    expect(call[1].method).toBe("PUT");
    expect(JSON.parse(call[1].body)).toEqual({ partner_id: 3 });
  });

  it("locks a completed task", async () => {
    vi.spyOn(globalThis, "fetch").mockReturnValue(jsonResponse(partners));
    renderPanel({ tasks: [{ kind: "pickup", partner_id: 3, partner_name: "Ravi", is_completed: true }] });
    await screen.findAllByRole("option", { name: "Ravi" });
    expect(screen.getByText("Completed")).toBeInTheDocument();
    expect(screen.getByLabelText("Pickup partner")).toBeDisabled();
  });
});
