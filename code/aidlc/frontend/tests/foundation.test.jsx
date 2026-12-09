import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import ProgressBar from "../src/components/ui/ProgressBar.jsx";
import EmptyState from "../src/components/ui/EmptyState.jsx";

vi.mock("../src/api/client.js", () => ({
  api: { get: vi.fn().mockResolvedValue({ ok: 1 }), post: vi.fn().mockResolvedValue({ ok: 2 }) },
}));
import { api } from "../src/api/client.js";
import { getMyCourses, getLearnCourse, completeLesson } from "../src/api/endpoints.js";

describe("foundation (US-5)", () => {
  beforeEach(() => vi.clearAllMocks());

  it("ProgressBar clamps and shows the percentage", () => {
    render(<ProgressBar percent={140} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
    expect(screen.getByText("100%")).toBeInTheDocument();
  });

  it("EmptyState renders its copy", () => {
    render(<EmptyState title="Nothing here" message="Come back later" />);
    expect(screen.getByText("Nothing here")).toBeInTheDocument();
  });

  it("endpoints call the expected API paths", async () => {
    await getMyCourses();
    await getLearnCourse(3);
    await completeLesson(9);
    expect(api.get).toHaveBeenCalledWith("/enrollments/me");
    expect(api.get).toHaveBeenCalledWith("/learn/courses/3");
    expect(api.post).toHaveBeenCalledWith("/lessons/9/complete");
  });
});
