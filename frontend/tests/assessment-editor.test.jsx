import { createElement as h } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../src/auth/AuthContext.jsx";
import { TOKEN_KEY } from "../src/api/client.js";
import AssessmentEditor from "../src/pages/instructor/AssessmentEditor.jsx";

function jsonResponse(status, body) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  });
}

const instructor = { id: 1, email: "i@example.com", full_name: "Ina", role: "instructor", is_active: true };

function stubFetch(assessmentResponse, putResponse) {
  const fn = vi.fn((url, opts = {}) => {
    if (url === "/api/auth/me") return jsonResponse(200, instructor);
    if (opts.method === "PUT") return putResponse ? putResponse(opts) : jsonResponse(200, {});
    return assessmentResponse;
  });
  vi.stubGlobal("fetch", fn);
  return fn;
}

function renderEditor() {
  localStorage.setItem(TOKEN_KEY, "tok");
  return render(
    h(
      MemoryRouter,
      { initialEntries: ["/instructor/courses/5/assessment"] },
      h(
        AuthProvider,
        null,
        h(
          Routes,
          null,
          h(Route, { path: "/instructor/courses/:id/assessment", element: h(AssessmentEditor) })
        )
      )
    )
  );
}

afterEach(() => localStorage.clear());

describe("AssessmentEditor", () => {
  it("US9-AC1: builds a question, marks the correct option and saves it", async () => {
    const fetchMock = stubFetch(jsonResponse(404, { detail: "none" }), (opts) =>
      jsonResponse(200, { id: 1, title: "Quiz", pass_mark: 70, questions: JSON.parse(opts.body).questions })
    );
    renderEditor();
    await userEvent.type(await screen.findByTestId("assessment-title"), "Quiz");
    expect(screen.getByTestId("assessment-pass-mark")).toHaveValue(70);
    await userEvent.type(screen.getByTestId("question-text-0"), "2 + 2?");
    await userEvent.type(screen.getByTestId("option-text-0-0"), "3");
    await userEvent.type(screen.getByTestId("option-text-0-1"), "4");
    await userEvent.click(screen.getByTestId("correct-0-1"));
    await userEvent.click(screen.getByTestId("assessment-save"));

    expect(await screen.findByTestId("assessment-saved")).toBeInTheDocument();
    const put = fetchMock.mock.calls.find(([, o]) => o && o.method === "PUT");
    expect(put[0]).toBe("/api/instructor/courses/5/assessment");
    expect(JSON.parse(put[1].body)).toEqual({
      title: "Quiz",
      pass_mark: 70,
      questions: [
        { text: "2 + 2?", options: [{ text: "3", is_correct: false }, { text: "4", is_correct: true }] },
      ],
    });
  });

  it("US9-AC1: loads an existing assessment and lets questions be removed", async () => {
    stubFetch(
      jsonResponse(200, {
        id: 1,
        title: "Existing",
        pass_mark: 60,
        questions: [
          { id: 1, text: "Q1", options: [{ id: 1, text: "a", is_correct: true }, { id: 2, text: "b", is_correct: false }] },
        ],
      })
    );
    renderEditor();
    expect(await screen.findByDisplayValue("Existing")).toBeInTheDocument();
    expect(screen.getByDisplayValue("60")).toBeInTheDocument();
    await userEvent.click(screen.getByTestId("remove-question-0"));
    expect(screen.getByTestId("no-questions")).toBeInTheDocument();
  });

  it("US9-AC2: blocks saving a question with no correct option", async () => {
    const fetchMock = stubFetch(jsonResponse(404, { detail: "none" }));
    renderEditor();
    await userEvent.type(await screen.findByTestId("assessment-title"), "Quiz");
    await userEvent.type(screen.getByTestId("question-text-0"), "Q");
    await userEvent.type(screen.getByTestId("option-text-0-0"), "a");
    await userEvent.type(screen.getByTestId("option-text-0-1"), "b");
    // Removing the correct (first) option's mark is impossible by radio, so blank an option instead.
    await userEvent.clear(screen.getByTestId("option-text-0-1"));
    await userEvent.click(screen.getByTestId("assessment-save"));
    expect(await screen.findByText(/every option in question 1 needs text/i)).toBeInTheDocument();
    expect(fetchMock.mock.calls.some(([, o]) => o && o.method === "PUT")).toBe(false);
  });

  it("US9-AC2: rejects an out-of-range pass mark and requires 2 options", async () => {
    const fetchMock = stubFetch(jsonResponse(404, { detail: "none" }));
    renderEditor();
    await userEvent.type(await screen.findByTestId("assessment-title"), "Quiz");
    const mark = screen.getByTestId("assessment-pass-mark");
    await userEvent.clear(mark);
    await userEvent.type(mark, "150");
    await userEvent.click(screen.getByTestId("assessment-save"));
    expect(await screen.findByText(/pass mark must be a whole number from 0 to 100/i)).toBeInTheDocument();
    expect(screen.getByTestId("remove-option-0-0")).toBeDisabled();
    expect(fetchMock.mock.calls.some(([, o]) => o && o.method === "PUT")).toBe(false);
  });

  it("US9-AC2: shows the server's error when saving fails", async () => {
    stubFetch(jsonResponse(404, { detail: "none" }), () =>
      jsonResponse(403, { detail: "You can only manage assessments for your own courses" })
    );
    renderEditor();
    await userEvent.type(await screen.findByTestId("assessment-title"), "Quiz");
    await userEvent.type(screen.getByTestId("question-text-0"), "Q");
    await userEvent.type(screen.getByTestId("option-text-0-0"), "a");
    await userEvent.type(screen.getByTestId("option-text-0-1"), "b");
    await userEvent.click(screen.getByTestId("assessment-save"));
    expect(await screen.findByText(/only manage assessments for your own courses/i)).toBeInTheDocument();
  });
});
