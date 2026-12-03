import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Customers from "../src/pages/staff/Customers.jsx";

function jsonResponse(status, body) {
  return { ok: status < 400, status, json: async () => body };
}

let store;
let fetchMock;

beforeEach(() => {
  store = [];
  fetchMock = vi.fn(async (url, opts = {}) => {
    const method = opts.method || "GET";
    if (method === "POST") {
      const body = JSON.parse(opts.body);
      if (body.email && store.some((c) => c.email === body.email)) {
        return jsonResponse(409, { detail: "A customer with this email already exists" });
      }
      const c = { id: store.length + 1, phone: "", address: "", ...body };
      store.push(c);
      return jsonResponse(201, c);
    }
    if (method === "PATCH") {
      const id = Number(url.split("/").pop());
      const c = store.find((x) => x.id === id);
      Object.assign(c, JSON.parse(opts.body));
      return jsonResponse(200, c);
    }
    const q = new URL(url, "http://x").searchParams.get("q");
    const rows = q ? store.filter((c) => (c.phone || "").includes(q) || c.name.includes(q)) : store;
    return jsonResponse(200, rows);
  });
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => vi.unstubAllGlobals());

describe("Customers screen", () => {
  it("shows empty state", async () => {
    render(<Customers />);
    expect(await screen.findByTestId("customers-empty")).toBeInTheDocument();
  });

  it("US6-AC1 registers a customer and lists it", async () => {
    const user = userEvent.setup();
    render(<Customers />);
    await screen.findByTestId("customers-empty");
    await user.type(screen.getByLabelText("Name"), "Asha Rao");
    await user.type(screen.getByLabelText("Email"), "asha@example.com");
    await user.click(screen.getByRole("button", { name: "Register customer" }));
    expect(await screen.findByText("Asha Rao")).toBeInTheDocument();
    expect(screen.getAllByTestId("customer-row")).toHaveLength(1);
  });

  it("US6-AC2 shows the duplicate email message", async () => {
    store.push({ id: 1, name: "Old", email: "dup@example.com", phone: "" });
    const user = userEvent.setup();
    render(<Customers />);
    await screen.findByTestId("customers-table");
    await user.type(screen.getByLabelText("Name"), "New");
    await user.type(screen.getByLabelText("Email"), "dup@example.com");
    await user.click(screen.getByRole("button", { name: "Register customer" }));
    expect(await screen.findByText("A customer with this email already exists")).toBeInTheDocument();
  });

  it("US6-AC3 searching by phone sends q", async () => {
    store.push({ id: 1, name: "A", email: "a@x.com", phone: "9876543210" });
    store.push({ id: 2, name: "B", email: "b@x.com", phone: "1112223333" });
    const user = userEvent.setup();
    render(<Customers />);
    await screen.findByTestId("customers-table");
    await user.type(screen.getByTestId("customer-search"), "987");
    await user.click(screen.getByRole("button", { name: "Search" }));
    await waitFor(() => expect(screen.getAllByTestId("customer-row")).toHaveLength(1));
    expect(fetchMock.mock.calls.some(([u]) => String(u).includes("q=987"))).toBe(true);
  });

  it("edits a customer", async () => {
    store.push({ id: 1, name: "Old Name", email: "o@x.com", phone: "" });
    const user = userEvent.setup();
    render(<Customers />);
    await user.click(await screen.findByRole("button", { name: "Edit" }));
    const name = screen.getByLabelText("Name");
    await user.clear(name);
    await user.type(name, "New Name");
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(await screen.findByText("New Name")).toBeInTheDocument();
  });

  it("shows a load error", async () => {
    fetchMock.mockImplementation(async () => jsonResponse(500, { detail: "Server exploded" }));
    render(<Customers />);
    expect(await screen.findByText("Server exploded")).toBeInTheDocument();
  });
});
