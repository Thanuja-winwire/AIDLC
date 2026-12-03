import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import OrderDetail, { nextStatuses } from "../src/pages/staff/OrderDetail.jsx";

afterEach(() => vi.restoreAllMocks());

describe("nextStatuses", () => {
  it("offers only the next step and cancel before processing", () => {
    expect(nextStatuses("placed")).toEqual(["picked_up", "cancelled"]);
    expect(nextStatuses("processing")).toEqual(["ready"]);
    expect(nextStatuses("delivered")).toEqual([]);
    expect(nextStatuses("cancelled")).toEqual([]);
  });
});

describe("OrderDetail", () => {
  it("renders the status control and history", async () => {
    const order = {
      id: 5, customer_id: 1, customer_name: "Asha", status: "placed", total: 100,
      payment_state: "unpaid",
      history: [{ status: "placed", changed_by_name: "Staff", note: null, changed_at: "2024-01-01T10:00:00+00:00" }],
    };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => order }));
    render(
      <MemoryRouter initialEntries={["/staff/orders/5"]}>
        <Routes><Route path="/staff/orders/:id" element={<OrderDetail />} /></Routes>
      </MemoryRouter>
    );
    expect(await screen.findByText("Order #5")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Picked Up" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Delivered" })).toBeNull();
    expect(screen.getByLabelText("Status history")).toHaveTextContent("Staff");
  });
});
