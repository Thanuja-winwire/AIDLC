import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi, beforeEach, test, expect } from "vitest";
import AssignPartner from "../src/components/AssignPartner.jsx";
import { api } from "../src/api.js";

vi.mock("../src/api.js", () => ({ api: { post: vi.fn(), get: vi.fn() } }));

const partners = [
  { id: 5, name: "Asha" },
  { id: 6, name: "Ravi" },
];
const task = { id: 1, type: "pickup", status: "unassigned", partner_id: null };

beforeEach(() => vi.resetAllMocks());

test("US10-AC1: staff picks a partner and assigns", async () => {
  api.post.mockResolvedValue({ ...task, partner_id: 5, status: "assigned" });
  const onAssigned = vi.fn();
  render(<AssignPartner task={task} partners={partners} onAssigned={onAssigned} />);
  expect(screen.getByRole("button", { name: "Assign" })).toBeDisabled();
  await userEvent.selectOptions(screen.getByLabelText("Partner for task 1"), "5");
  await userEvent.click(screen.getByRole("button", { name: "Assign" }));
  await waitFor(() => expect(onAssigned).toHaveBeenCalled());
  expect(api.post).toHaveBeenCalledWith("/api/tasks/1/assign", { partner_id: 5 });
  expect(screen.getByText("Assigned to Asha")).toBeInTheDocument();
});

test("US10-AC2: assigned task shows current partner and offers Reassign", () => {
  render(
    <AssignPartner task={{ ...task, partner_id: 5, status: "assigned" }} partners={partners} />
  );
  expect(screen.getByText("Current: Asha")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Reassign" })).toBeInTheDocument();
});

test("US10-AC3: server rejection is shown as an error", async () => {
  api.post.mockRejectedValue(new Error("Partner must be an active delivery partner"));
  render(<AssignPartner task={task} partners={partners} />);
  await userEvent.selectOptions(screen.getByLabelText("Partner for task 1"), "6");
  await userEvent.click(screen.getByRole("button", { name: "Assign" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("active delivery partner");
});

test("shows an empty-state message when no partners exist", () => {
  render(<AssignPartner task={task} partners={[]} />);
  expect(screen.getByRole("alert")).toHaveTextContent("No active delivery partners");
});
