import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import App from "../src/App.jsx";

afterEach(() => delete global.fetch);

describe("App", () => {
  it("US6-AC1 renders the layout and a fallback for unknown routes", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByText("Learning Management System")).toBeInTheDocument();
    expect(screen.getByText("Nothing here yet")).toBeInTheDocument();
  });

  it("US6-AC3 routes /courses/:id/quiz to the quiz page without answer hints", async () => {
    global.fetch = vi.fn(async (url) => ({
      ok: true,
      status: 200,
      json: async () =>
        url.endsWith("/quiz")
          ? {
              assessment_id: 1,
              title: "Quiz",
              pass_mark: 70,
              questions: [{ id: 1, text: "Q?", options: [{ id: 0, text: "Yes" }] }],
            }
          : { best_score: null, latest_score: null, attempt_count: 0, passed: false },
    }));
    render(
      <MemoryRouter initialEntries={["/courses/5/quiz"]}>
        <App />
      </MemoryRouter>,
    );
    expect(await screen.findByLabelText("Yes")).toBeInTheDocument();
    expect(screen.queryByText(/correct/i)).not.toBeInTheDocument();
  });
});
