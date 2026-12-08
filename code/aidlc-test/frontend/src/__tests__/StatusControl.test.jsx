import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, cleanup, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import StatusControl, { nextStatuses } from "../components/StatusControl";

const json = (body, status = 200) => Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) });

function renderIt(props) {
  const qc = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <StatusControl orderId={7} {...props} />
    </QueryClientProvider>,
  );
}

afterEach(() => cleanup());

describe("StatusControl", () => {
  it("nextStatuses follows the forward path and ends at Delivered or Cancelled", () => {
    expect(nextStatuses("Placed")).toEqual(["Picked Up", "Cancelled"]);
    expect(nextStatuses("Delivered")).toEqual([]);
    expect(nextStatuses("Cancelled")).toEqual([]);
  });

  it("US5-AC1: sends the next status with the note", async () => {
    global.fetch = vi.fn(() => json({ id: 7, status: "Picked Up" }));
    renderIt({ status: "Placed" });
    await userEvent.type(screen.getByLabelText(/Note/), "Collected");
    await userEvent.click(screen.getByRole("button", { name: "Mark as Picked Up" }));
    await waitFor(() => expect(global.fetch).toHaveBeenCalled());
    const [url, init] = global.fetch.mock.calls[0];
    expect(url).toBe("/api/orders/7/status");
    expect(JSON.parse(init.body)).toEqual({ status: "Picked Up", note: "Collected" });
  });

  it("US5-AC2: offers no buttons for a Delivered order", () => {
    renderIt({ status: "Delivered" });
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText(/can no longer change/)).toBeInTheDocument();
  });

  it("shows the server error when a move is rejected", async () => {
    global.fetch = vi.fn(() => json({ detail: "Cannot change an order from Placed to Ready" }, 409));
    renderIt({ status: "Placed" });
    await userEvent.click(screen.getByRole("button", { name: "Cancel order" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Cannot change");
  });
});
