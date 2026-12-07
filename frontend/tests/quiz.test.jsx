import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import client from "../src/api/client";
import QuizEditor from "../src/components/QuizEditor";
import QuizTake from "../src/pages/student/QuizTake";

vi.mock("../src/api/client", () => ({
  default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
  TOKEN_KEY: "lms_token",
  errorMessage: () => "error",
}));

beforeEach(() => vi.clearAllMocks());

describe("QuizTake", () => {
  it("shows the score after submitting", async () => {
    client.get.mockImplementation((url) =>
      Promise.resolve({
        data: url.endsWith("/attempts")
          ? []
          : { id: 1, title: "Basics", course_id: 1, questions: [{ id: 10, text: "2+2?", options: ["3", "4"] }] },
      })
    );
    client.post.mockResolvedValue({ data: { id: 5, quiz_id: 1, score: 1, total: 1, percent: 100 } });
    render(
      <MemoryRouter initialEntries={["/quizzes/1"]}>
        <Routes>
          <Route path="/quizzes/:quizId" element={<QuizTake />} />
        </Routes>
      </MemoryRouter>
    );
    await waitFor(() => expect(screen.getByText("Basics")).toBeInTheDocument());
    await userEvent.click(screen.getByLabelText("4"));
    await userEvent.click(screen.getByRole("button", { name: /submit answers/i }));
    await waitFor(() => expect(screen.getByTestId("score")).toHaveTextContent("1 / 1 (100%)"));
  });
});

describe("QuizEditor", () => {
  it("shows the empty state and opens the form", async () => {
    client.get.mockResolvedValue({ data: [] });
    render(<QuizEditor courseId={1} />);
    await waitFor(() => expect(screen.getByText("No quizzes yet")).toBeInTheDocument());
    await userEvent.click(screen.getByRole("button", { name: /new quiz/i }));
    expect(screen.getByLabelText("Quiz title")).toBeInTheDocument();
  });
});
