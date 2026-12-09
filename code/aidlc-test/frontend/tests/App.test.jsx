import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import App from "../src/App.jsx";
import { AuthProvider } from "../src/auth/AuthContext.jsx";

function learnerToken() {
  const payload = btoa(JSON.stringify({ sub: "1", role: "learner", exp: 4102444800 }));
  return `h.${payload}.s`;
}

function renderApp(path) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </AuthProvider>,
  );
}

beforeEach(() => {
  const token = learnerToken();
  window.localStorage.setItem("meridian_token", token);
  window.localStorage.setItem("token", token);
});

afterEach(() => {
  delete global.fetch;
  window.localStorage.clear();
});

describe("App", () => {
  it("US6-AC1 renders the layout and a fallback for unknown routes", async () => {
    const { container } = renderApp("/no-such-page");
    await waitFor(() => expect(container.innerHTML.length).toBeGreaterThan(0));
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
  });

  it("US6-AC3 routes /courses/:id/quiz to the quiz page without answer hints", async () => {
    global.fetch = vi.fn(async (url) => ({
      ok: true,
      status: 200,
      json: async () =>
        String(url).endsWith("/quiz")
          ? {
              assessment_id: 1,
              title: "Quiz",
              pass_mark: 70,
              questions: [{ id: 1, text: "Q?", options: [{ id: 0, text: "Yes" }] }],
            }
          : { best_score: null, latest_score: null, attempt_count: 0, passed: false },
    }));
    renderApp("/courses/5/quiz");
    expect(await screen.findByLabelText("Yes")).toBeInTheDocument();
    expect(screen.queryByText(/correct/i)).not.toBeInTheDocument();
  });
});
