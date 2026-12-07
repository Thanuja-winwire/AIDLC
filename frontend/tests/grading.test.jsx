import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import client from "../src/api/client";
import GradeResult from "../src/pages/instructor/GradeResult";
import Grading from "../src/pages/instructor/Grading";

vi.mock("../src/api/client", () => ({
  default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() },
  TOKEN_KEY: "lms_token",
  errorMessage: (_e, fallback) => fallback || "error",
}));

const sub = { id: 7, student_name: "Sam", text: "my answer", filename: "a.pdf", submitted_at: null, score: null, feedback: null };

function renderPage() {
  return render(
    <MemoryRouter initialEntries={["/instructor/assignments/3/grading"]}>
      <Routes>
        <Route path="/instructor/assignments/:assignmentId/grading" element={<Grading />} />
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => vi.clearAllMocks());

describe("Grading", () => {
  it("US9-AC1: lists submissions and saves a grade, then shows it", async () => {
    client.get.mockResolvedValue({ data: [sub] });
    client.patch.mockResolvedValue({ data: { ...sub, score: 80, feedback: "Good" } });
    renderPage();
    await waitFor(() => expect(screen.getByText("Sam")).toBeInTheDocument());
    await userEvent.type(screen.getByLabelText("Score (0-100)"), "80");
    await userEvent.type(screen.getByLabelText("Feedback"), "Good");
    await userEvent.click(screen.getByRole("button", { name: /save grade/i }));
    await waitFor(() => expect(screen.getByTestId("grade-result")).toHaveTextContent("Score: 80 / 100"));
    expect(client.patch).toHaveBeenCalledWith("/submissions/7/grade", { score: 80, feedback: "Good" });
  });

  it("US9-AC2: rejects a score outside 0-100 without calling the API", async () => {
    client.get.mockResolvedValue({ data: [sub] });
    renderPage();
    await waitFor(() => expect(screen.getByText("Sam")).toBeInTheDocument());
    await userEvent.type(screen.getByLabelText("Score (0-100)"), "150");
    await userEvent.click(screen.getByRole("button", { name: /save grade/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/0 to 100/);
    expect(client.patch).not.toHaveBeenCalled();
  });

  it("shows the empty state when there are no submissions", async () => {
    client.get.mockResolvedValue({ data: [] });
    renderPage();
    await waitFor(() => expect(screen.getByText("No submissions yet")).toBeInTheDocument());
  });
});

describe("GradeResult", () => {
  it("US9-AC4: shows the student's score and feedback", () => {
    render(<GradeResult submission={{ score: 92, feedback: "Great work" }} />);
    expect(screen.getByTestId("grade-result")).toHaveTextContent("Score: 92 / 100");
    expect(screen.getByText("Great work")).toBeInTheDocument();
  });
});
