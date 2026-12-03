import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Catalog from "../src/pages/admin/Catalog.jsx";

const wash = { id: 1, name: "Wash", description: "", unit: "kg", price: "50.00", active: true };

function mockFetch(handler) {
  global.fetch = vi.fn(async (url, opts = {}) => handler(url, opts));
}
const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });

const renderCatalog = () =>
  render(
    <MemoryRouter>
      <Catalog />
    </MemoryRouter>
  );

describe("Catalog screen", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it("US2-AC1: shows a loading state then the services", async () => {
    mockFetch(() => json([wash]));
    renderCatalog();
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(await screen.findByText("Wash")).toBeInTheDocument();
    expect(screen.getByText("50.00")).toBeInTheDocument();
  });

  it("US2-AC1: shows an empty state when there are no services", async () => {
    mockFetch(() => json([]));
    renderCatalog();
    expect(await screen.findByText("No services yet")).toBeInTheDocument();
  });

  it("US2-AC1: shows an error with retry when loading fails", async () => {
    mockFetch(() => json({ detail: "Not authenticated" }, 401));
    renderCatalog();
    expect(await screen.findByRole("alert")).toHaveTextContent("Not authenticated");
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });

  it("US2-AC3: rejects a price of 0 or less without calling the API", async () => {
    mockFetch(() => json([wash]));
    renderCatalog();
    await screen.findByText("Wash");
    await userEvent.click(screen.getByRole("button", { name: "+ Add service" }));
    await userEvent.type(screen.getByLabelText("Name"), "Iron");
    await userEvent.type(screen.getByLabelText("Price"), "-5");
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("Price must be greater than 0")).toBeInTheDocument();
    expect(global.fetch.mock.calls.some(([, o]) => o.method === "POST")).toBe(false);
  });

  it("US2-AC1: creates a service and reloads the list", async () => {
    let services = [wash];
    mockFetch((url, opts) => {
      if (opts.method === "POST") {
        services = [...services, { id: 2, name: "Iron", description: "", unit: "item", price: "20.00", active: true }];
        return json(services[1], 201);
      }
      return json(services);
    });
    renderCatalog();
    await screen.findByText("Wash");
    await userEvent.click(screen.getByRole("button", { name: "+ Add service" }));
    await userEvent.type(screen.getByLabelText("Name"), "Iron");
    await userEvent.type(screen.getByLabelText("Price"), "20");
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("Iron")).toBeInTheDocument();
  });

  it("US2-AC2: edits a price via PATCH", async () => {
    mockFetch((url, opts) => (opts.method === "PATCH" ? json({ ...wash, price: "80.00" }) : json([wash])));
    renderCatalog();
    await screen.findByText("Wash");
    await userEvent.click(screen.getByRole("button", { name: "Edit Wash" }));
    const price = screen.getByLabelText("Price");
    await userEvent.clear(price);
    await userEvent.type(price, "80");
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => {
      const call = global.fetch.mock.calls.find(([, o]) => o.method === "PATCH");
      expect(call[0]).toBe("/api/services/1");
      expect(JSON.parse(call[1].body).price).toBe(80);
    });
  });

  it("US2-AC4: deactivates a service", async () => {
    mockFetch((url, opts) => (opts.method === "PATCH" ? json({ ...wash, active: false }) : json([wash])));
    renderCatalog();
    await screen.findByText("Wash");
    await userEvent.click(screen.getByRole("button", { name: "Deactivate Wash" }));
    await waitFor(() => {
      const call = global.fetch.mock.calls.find(([, o]) => o.method === "PATCH");
      expect(JSON.parse(call[1].body)).toEqual({ active: false });
    });
  });
});
