import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import SlotPicker from "../src/components/SlotPicker.jsx";

const SLOTS = [
  { id: 1, label: "Morning", start_time: "09:00", end_time: "11:00", is_active: true },
  { id: 2, label: "Evening", start_time: "17:00", end_time: "19:00", is_active: true },
];

const json = (data, ok = true) =>
  Promise.resolve({ ok, status: ok ? 200 : 500, json: () => Promise.resolve(data) });

const iso = (offset) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

afterEach(() => vi.restoreAllMocks());

describe("US-16 SlotPicker", () => {
  it("US16 shows only active slots from the API", async () => {
    global.fetch = vi.fn(() => json([...SLOTS, { id: 3, label: "Night", start_time: "20:00", end_time: "22:00", is_active: false }]));
    render(<SlotPicker />);
    const select = await screen.findByLabelText("Pickup slot");
    expect(select.textContent).toContain("Morning");
    expect(select.textContent).not.toContain("Night");
    expect(global.fetch.mock.calls[0][0]).toBe("/api/slots?active_only=true");
  });

  it("US16 blocks past and reversed dates and reports validity", async () => {
    global.fetch = vi.fn(() => json(SLOTS));
    const onChange = vi.fn();
    render(<SlotPicker onChange={onChange} />);
    await screen.findByLabelText("Pickup date");

    fireEvent.change(screen.getByLabelText("Pickup date"), { target: { value: iso(-1) } });
    expect(screen.getByText("Pickup date cannot be in the past")).toBeTruthy();

    fireEvent.change(screen.getByLabelText("Pickup date"), { target: { value: iso(3) } });
    fireEvent.change(screen.getByLabelText("Delivery date"), { target: { value: iso(2) } });
    expect(screen.getByText("Delivery date cannot be before pickup date")).toBeTruthy();
    expect(onChange.mock.calls.at(-1)[0].valid).toBe(false);

    fireEvent.change(screen.getByLabelText("Delivery date"), { target: { value: iso(4) } });
    fireEvent.change(screen.getByLabelText("Pickup slot"), { target: { value: "1" } });
    fireEvent.change(screen.getByLabelText("Delivery slot"), { target: { value: "2" } });
    const last = onChange.mock.calls.at(-1)[0];
    expect(last.valid).toBe(true);
    expect(last.pickup_slot_id).toBe(1);
    expect(last.delivery_slot_id).toBe(2);
  });

  it("US16 shows empty and error states", async () => {
    global.fetch = vi.fn(() => json([]));
    const { unmount } = render(<SlotPicker />);
    expect(await screen.findByText(/No time slots are available/)).toBeTruthy();
    unmount();
    global.fetch = vi.fn(() => json({ detail: "boom" }, false));
    render(<SlotPicker />);
    expect(await screen.findByText("boom")).toBeTruthy();
  });
});
