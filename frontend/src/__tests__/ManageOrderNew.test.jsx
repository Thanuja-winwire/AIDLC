import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ManageOrderNew from "../pages/ManageOrderNew";

const json = (body, status = 200) =>
  Promise.resolve({ ok: status !== 400 && status !== 404, status, json: () => Promise.resolve(body) });

function mockFetch(createFails = false) {
  global.fetch = vi.fn((url, init) => {
    const method = init?.method ?? "GET";
    if (url === "/api/services") return json([{ id: 1, name: "Wash", price: 10 }]);
    if (String(url).startsWith("/api/manage/customers") && method === "GET") {
      return json([{ id: 4, name: "Asha", email: "asha@x.com" }]);
    }
    if (url === "/api/manage/orders" && method === "POST") {
      if (createFails) return json({ detail: "Unknown service" }, 400);
      return json({ id: 55 }, 201);
    }
    return json({ detail: "not found" }, 404);
  });
}

function OpenedOrder() {
  return <p>Opened order</p>;
}

function renderIt() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  const tree = (
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={["/manage/orders/new"]}>
        <Routes>
          <Route path="/manage/orders/new" element={<ManageOrderNew />} />
          <Route path="/manage/orders/:id" element={<OpenedOrder />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
  return render(tree);
}

async function fillForm() {
  const picker = await screen.findByRole("combobox", { name: "Customer" });
  await screen.findByRole("option", { name: /Asha/ });
  await userEvent.selectOptions(picker, "4");
  await userEvent.type(await screen.findByLabelText("Quantity of Wash"), "2");
  await userEvent.type(screen.getByLabelText("Pickup date"), "2030-02-01");
  await userEvent.type(screen.getByLabelText("Delivery date"), "2030-02-03");
  await userEvent.click(screen.getByRole("button", { name: "Create order" }));
}

afterEach(() => cleanup());

describe("ManageOrderNew", () => {
  it("asks for a customer before creating", async () => {
    mockFetch();
    renderIt();
    await userEvent.click(screen.getByRole("button", { name: "Create order" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Choose a customer.");
  });

  it("creates an order and opens it", async () => {
    mockFetch();
    renderIt();
    await fillForm();
    expect(await screen.findByText("Opened order")).toBeInTheDocument();
    const call = global.fetch.mock.calls.find((c) => c[0] === "/api/manage/orders");
    expect(JSON.parse(call[1].body)).toMatchObject({ customer_id: 4, items: [{ service_id: 1, quantity: 2 }] });
  });

  it("shows the server error when creation fails", async () => {
    mockFetch(true);
    renderIt();
    await fillForm();
    expect(await screen.findByRole("alert")).toHaveTextContent("Unknown service");
  });
});
