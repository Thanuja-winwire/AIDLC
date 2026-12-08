import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, cleanup, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ScheduleForm from "../components/ScheduleForm";

const json = (body, status = 200) => Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) });
const order = {
  status: "Placed",
  pickup_date: "2030-01-10",
  pickup_window: "Morning",
  delivery_date: "2030-01-12",
  delivery_window: "Evening",
};

function renderIt(props = {}) {
  const qc = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <ScheduleForm orderId={7} order={order} {...props} />
    </QueryClientProvider>,
  );
}

afterEach(() => cleanup());

describe("ScheduleForm", () => {
  it("US5-AC3: saves a new delivery window", async () => {
    global.fetch = vi.fn(() => json({ id: 7 }));
    renderIt();
    await userEvent.selectOptions(screen.getByLabelText("Delivery window"), "Afternoon");
    await userEvent.click(screen.getByRole("button", { name: "Save schedule" }));
    expect(await screen.findByText("Schedule updated.")).toBeInTheDocument();
    const [url, init] = global.fetch.mock.calls[0];
    expect(url).toBe("/api/orders/7/schedule");
    expect(init.method).toBe("PUT");
    expect(JSON.parse(init.body).delivery_window).toBe("Afternoon");
  });

  it("rejects a delivery date before the pickup date without calling the API", async () => {
    global.fetch = vi.fn();
    renderIt();
    const delivery = screen.getByLabelText("Delivery date");
    await userEvent.clear(delivery);
    await userEvent.type(delivery, "2030-01-05");
    await userEvent.click(screen.getByRole("button", { name: "Save schedule" }));
    expect(screen.getByRole("alert")).toHaveTextContent("on or after the pickup date");
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it("is disabled for a finished order", () => {
    renderIt({ disabled: true, order: { ...order, status: "Delivered" } });
    expect(screen.getByRole("button", { name: "Save schedule" })).toBeDisabled();
    expect(screen.getByText(/cannot be rescheduled/)).toBeInTheDocument();
  });

  it("shows the server error", async () => {
    global.fetch = vi.fn(() => json({ detail: "The pickup is already done" }, 409));
    renderIt();
    await userEvent.click(screen.getByRole("button", { name: "Save schedule" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("already done"));
  });
});
