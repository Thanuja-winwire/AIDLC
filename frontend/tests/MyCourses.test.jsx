import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

vi.mock("../src/api/endpoints.js", () => ({ getMyCourses: vi.fn() }));
import { getMyCourses } from "../src/api/endpoints.js";
import MyCourses from "../src/pages/learner/MyCourses.jsx";

const renderPage = () => render(<MemoryRouter><MyCourses /></MemoryRouter>);

describe("MyCourses", () => {
  beforeEach(() => vi.clearAllMocks());

  it("US5-AC1 shows progress per enrolled course", async () => {
    getMyCourses.mockResolvedValue([
      { course_id: 1, title: "Python 101", percent_complete: 50, completed_lessons: 1, total_lessons: 2, assessment_status: "none", certificate_id: null },
    ]);
    renderPage();
    expect(await screen.findByText("Python 101")).toBeTruthy();
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("50");
    expect(screen.getByText("Continue")).toBeTruthy();
  });

  it("US5-AC1 shows empty state when not enrolled anywhere", async () => {
    getMyCourses.mockResolvedValue([]);
    renderPage();
    expect(await screen.findByText("No courses yet")).toBeTruthy();
  });

  it("US5-AC1 shows an error with retry", async () => {
    getMyCourses.mockRejectedValue(new Error("boom"));
    renderPage();
    expect(await screen.findByText("boom")).toBeTruthy();
    expect(screen.getByText("Retry")).toBeTruthy();
  });
});
