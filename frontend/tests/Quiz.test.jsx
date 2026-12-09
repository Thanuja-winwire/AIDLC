import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import Quiz from "../src/pages/learner/Quiz.jsx";

const QUIZ = {
  assessment_id: 1,
  title: "Course quiz",
  pass_mark: 70,
  questions: [
    {
      id: 11,
      text: "2 + 2?",
      options: [
        { id: 0, text: "3" },
        { id: 1, text: "4" },
      ],
    },
  ],
};

function mockApi({ summaries, attempt }) {
  const queue = [...summaries];
  global.fetch = vi.fn(async (url, init = {}) => {
    const json = (data, status = 200) => ({ ok: status < 400, status, json: async () => data });
    if (url.endsWith("/quiz")) return json(QUIZ);
    if (url.endsWith("/attempts/summary")) return json(queue.length > 1 ? queue.shift() : queue[0]);
    if (url.endsWith("/attempts") && init.method === "POST") return json(attempt, 201);
    return json({ detail: "not found" }, 404);
  });
}

function renderQuiz() {
  return render(
    <MemoryRouter initialEntries={["/courses/5/quiz"]}>
      <Routes>
        <Route path="/courses/:courseId/quiz" element={<Quiz />} />
      </Routes>
    </MemoryRouter>,
  );
}

const EMPTY = { best_score: null, latest_score: null, attempt_count: 0, passed: false };

beforeEach(() => vi.restoreAllMocks());
afterEach(() => delete global.fetch);

describe("Quiz", () => {
  it("US6-AC1 submit shows score and pass/fail, and retake resets the form", async () => {
    mockApi({
      summaries: [EMPTY],
      attempt: { id: 1, score: 100, passed: true, pass_mark: 70, certificate_id: null, created_at: "now" },
    });
    const user = userEvent.setup();
    renderQuiz();

    await user.click(await screen.findByLabelText("4"));
    await user.click(screen.getByRole("button", { name: /submit answers/i }));

    expect(await screen.findByTestId("result-score")).toHaveTextContent("100%");
    expect(screen.getByText("Passed")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /retake quiz/i }));
    expect(await screen.findByLabelText("4")).not.toBeChecked();
  });

  it("US6-AC1 shows a failed result below the pass mark", async () => {
    mockApi({
      summaries: [EMPTY],
      attempt: { id: 2, score: 0, passed: false, pass_mark: 70, certificate_id: null, created_at: "now" },
    });
    const user = userEvent.setup();
    renderQuiz();

    await user.click(await screen.findByLabelText("3"));
    await user.click(screen.getByRole("button", { name: /submit answers/i }));

    expect(await screen.findByText("Failed")).toBeInTheDocument();
  });

  it("US6-AC2 shows best and latest score after an attempt", async () => {
    mockApi({
      summaries: [
        EMPTY,
        { best_score: 100, latest_score: 50, attempt_count: 2, passed: true },
      ],
      attempt: { id: 3, score: 50, passed: false, pass_mark: 70, certificate_id: null, created_at: "now" },
    });
    const user = userEvent.setup();
    renderQuiz();

    expect(await screen.findByTestId("best-score")).toHaveTextContent("—");
    await user.click(screen.getByLabelText("3"));
    await user.click(screen.getByRole("button", { name: /submit answers/i }));

    await waitFor(() => expect(screen.getByTestId("best-score")).toHaveTextContent("100%"));
    expect(screen.getByTestId("latest-score")).toHaveTextContent("50%");
  });

  it("US6-AC3 shows no correct-answer hints before submit", async () => {
    mockApi({ summaries: [EMPTY], attempt: {} });
    renderQuiz();

    await screen.findByLabelText("4");
    expect(screen.queryByText(/correct/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/passed|failed/i)).not.toBeInTheDocument();
  });

  it("shows an error state when the quiz cannot be loaded", async () => {
    global.fetch = vi.fn(async () => ({
      ok: false,
      status: 403,
      json: async () => ({ detail: "Not enrolled" }),
    }));
    renderQuiz();

    expect(await screen.findByRole("alert")).toHaveTextContent("Not enrolled");
  });
});
