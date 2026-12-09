import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

vi.mock("../src/api/endpoints.js", () => ({ getLearnCourse: vi.fn(), completeLesson: vi.fn() }));
import { getLearnCourse, completeLesson } from "../src/api/endpoints.js";
import LessonView from "../src/pages/learner/LessonView.jsx";

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={["/learn/1"]}>
      <Routes><Route path="/learn/:courseId" element={<LessonView />} /></Routes>
    </MemoryRouter>
  );

const course = {
  course_id: 1, title: "Python 101", description: "", percent_complete: 0, completed_lessons: 0, total_lessons: 2,
  lessons: [
    { id: 10, title: "Intro", content: "Hello", external_url: null, position: 1, completed: false },
    { id: 11, title: "Loops", content: "For", external_url: null, position: 2, completed: false },
  ],
};

describe("LessonView", () => {
  beforeEach(() => vi.clearAllMocks());

  it("US5-AC1 marking a lesson complete updates the percentage", async () => {
    getLearnCourse.mockResolvedValue(course);
    completeLesson.mockResolvedValue({ lesson_id: 10, course_id: 1, percent_complete: 50, completed_lessons: 1, total_lessons: 2 });
    renderPage();
    fireEvent.click(await screen.findByText("Mark as complete"));
    await waitFor(() => expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("50"));
    expect(completeLesson).toHaveBeenCalledWith(10);
  });

  it("US5-AC2 shows a not-enrolled message on 403", async () => {
    getLearnCourse.mockRejectedValue({ status: 403, message: "forbidden" });
    renderPage();
    expect(await screen.findByText("You are not enrolled in this course")).toBeTruthy();
  });
});
