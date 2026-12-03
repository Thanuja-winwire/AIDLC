import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Orders from "../src/pages/staff/Orders.jsx";

const customers = [{ id: 1, name: "Ada Lovelace" }];
const services = [{ id: 7, name: "Wash & Fold", unit: "kg", price: "2.50", is_active: true }];

function jsonResponse(data, status = 200) {
  return Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(data) });
}

describe("Orders create form", () => {
  let fetchMock;

  beforeEach(() => {
    fetchMock = vi.fn((url, opts = {}) => {
      if (url === "/api/customers") return jsonResponse(customers);
      if (url === "/api/services") return jsonResponse(services);
      if (url === "/api/orders" && opts.method === "POST") {
        return jsonResponse({ id: 42, total: "5.00" }, 201);
      }
      return jsonResponse({ detail: "not found" }, 404);
    });
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => vi.unstubAllGlobals());

  it("US7-AC1: computes the live total and posts the order", async () => {
    const user = userEvent.setup();
    render(<Orders />);

    await screen.findByLabelText("Customer");
    await user.selectOptions(screen.getByLabelText("Customer"), "1");
    await user.selectOptions(screen.getByLabelText("Service"), "7");
    const qty = screen.getByLabelText("Quantity");
    await user.clear(qty);
    await user.type(qty, "2");

    expect(screen.getByTestId("order-total")).toHaveTextContent("$5.00");

    await user.click(screen.getByRole("button", { name: "Create order" }));

    await waitFor(() => expect(screen.getByText(/Order #42 created/)).toBeInTheDocument());
    const post = fetchMock.mock.calls.find(([u, o]) => u === "/api/orders" && o?.method === "POST");
    expect(JSON.parse(post[1].body)).toEqual({
      customer_id: 1,
      items: [{ service_id: 7, quantity: 2 }],
    });
  });

  it("US7-AC2: disables submit until a customer and item are chosen", async () => {
    render(<Orders />);
    await screen.findByLabelText("Customer");
    expect(screen.getByRole("button", { name: "Create order" })).toBeDisabled();
  });

  it("US7-AC3: shows the server error when creation fails", async () => {
    fetchMock.mockImplementation((url, opts = {}) => {
      if (url === "/api/customers") return jsonResponse(customers);
      if (url === "/api/services") return jsonResponse(services);
      return jsonResponse({ detail: "Service 7 is unknown or inactive" }, 400);
    });
    const user = userEvent.setup();
    render(<Orders />);
    await screen.findByLabelText("Customer");
    await user.selectOptions(screen.getByLabelText("Customer"), "1");
    await user.selectOptions(screen.getByLabelText("Service"), "7");
    await user.click(screen.getByRole("button", { name: "Create order" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("unknown or inactive");
  });
});
