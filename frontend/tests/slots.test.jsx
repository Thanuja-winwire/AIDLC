import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Slots from "../src/pages/admin/Slots.jsx";

function jsonResponse(body, status = 200) {
  return Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) });
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Slots admin page", () => {
  it("shows the empty state when there are no slots", async () => {
    vi.stubGlobal("fetch", vi.fn(() => jsonResponse([])));
    render(<Slots />);
    expect(await screen.findByText("No time slots yet")).toBeInTheDocument();
  });

  it("US3-AC1: adding a slot lists it", async () => {
    const created = { id: 1, label: "Morning", start_time: "08:00", end_time: "10:00", is_active: true };
    const fetchMock = vi.fn((url, opts = {}) =>
      opts.method === "POST" ? jsonResponse(created, 201) : jsonResponse([]),
    );
    vi.stubGlobal("fetch", fetchMock);
    render(<Slots />);
    await screen.findByText("No time slots yet");

    await userEvent.type(screen.getByLabelText("Label"), "Morning");
    await userEvent.type(screen.getByLabelText("Start time"), "08:00");
    await userEvent.type(screen.getByLabelText("End time"), "10:00");
    await userEvent.click(screen.getByRole("button", { name: "Add slot" }));

    expect(await screen.findByText("Morning")).toBeInTheDocument();
    expect(screen.getByText("Active")).toBeInTheDocument();
    const post = fetchMock.mock.calls.find(([, o]) => o && o.method === "POST");
    expect(post[0]).toBe("/api/slots");
    expect(JSON.parse(post[1].body)).toEqual({ label: "Morning", start_time: "08:00", end_time: "10:00" });
  });

  it("rejects an end time that is not after the start time", async () => {
    vi.stubGlobal("fetch", vi.fn(() => jsonResponse([])));
    render(<Slots />);
    await screen.findByText("No time slots yet");

    await userEvent.type(screen.getByLabelText("Label"), "Bad");
    await userEvent.type(screen.getByLabelText("Start time"), "10:00");
    await userEvent.type(screen.getByLabelText("End time"), "09:00");
    await userEvent.click(screen.getByRole("button", { name: "Add slot" }));

    expect(await screen.findByText("End time must be after start time.")).toBeInTheDocument();
  });

  it("requires all fields", async () => {
    vi.stubGlobal("fetch", vi.fn(() => jsonResponse([])));
    render(<Slots />);
    await screen.findByText("No time slots yet");
    await userEvent.click(screen.getByRole("button", { name: "Add slot" }));
    expect(await screen.findByText("Label, start time and end time are required.")).toBeInTheDocument();
  });

  it("shows the server error when adding fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((url, opts = {}) =>
        opts.method === "POST" ? jsonResponse({ detail: "Nope" }, 422) : jsonResponse([]),
      ),
    );
    render(<Slots />);
    await screen.findByText("No time slots yet");
    await userEvent.type(screen.getByLabelText("Label"), "X");
    await userEvent.type(screen.getByLabelText("Start time"), "08:00");
    await userEvent.type(screen.getByLabelText("End time"), "09:00");
    await userEvent.click(screen.getByRole("button", { name: "Add slot" }));
    expect(await screen.findByText("Nope")).toBeInTheDocument();
  });

  it("US3-AC2: deactivating a slot marks it inactive", async () => {
    const slot = { id: 2, label: "Evening", start_time: "17:00", end_time: "19:00", is_active: true };
    vi.stubGlobal(
      "fetch",
      vi.fn((url, opts = {}) =>
        opts.method === "PATCH" ? jsonResponse({ ...slot, is_active: false }) : jsonResponse([slot]),
      ),
    );
    render(<Slots />);
    await userEvent.click(await screen.findByRole("button", { name: "Deactivate Evening" }));

    await waitFor(() => expect(screen.getByText("Inactive")).toBeInTheDocument());
    expect(screen.getByRole("button", { name: "Activate Evening" })).toBeInTheDocument();
  });

  it("shows an error when toggling fails and keeps the slot", async () => {
    const slot = { id: 3, label: "Night", start_time: "20:00", end_time: "22:00", is_active: true };
    vi.stubGlobal(
      "fetch",
      vi.fn((url, opts = {}) =>
        opts.method === "PATCH" ? jsonResponse({ detail: "Cannot update" }, 500) : jsonResponse([slot]),
      ),
    );
    render(<Slots />);
    await userEvent.click(await screen.findByRole("button", { name: "Deactivate Night" }));
    expect(await screen.findByText("Cannot update")).toBeInTheDocument();
    expect(screen.getByText("Active")).toBeInTheDocument();
  });

  it("shows an error when loading fails", async () => {
    vi.stubGlobal("fetch", vi.fn(() => jsonResponse({ detail: "Server exploded" }, 500)));
    render(<Slots />);
    expect(await screen.findByText("Server exploded")).toBeInTheDocument();
  });
});
