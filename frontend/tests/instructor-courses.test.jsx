import { createElement as h } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../src/auth/AuthContext.jsx";
import { TOKEN_KEY } from "../src/api/client.js";
import CourseEditor from "../src/pages/instructor/CourseEditor.jsx";
import InstructorCourses from "../src/pages/instructor/InstructorCourses.jsx";

const USER = { id: 1, email: "i@example.com", full_name: "Ines", role: "instructor", is_active: true };

function res(status, body) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  });
}

/** Route fetch calls by "METHOD /path". */
function mockApi(handlers) {
  const calls = [];
  vi.stubGlobal(
    "fetch",
    vi.fn((url, opts = {}) => {
      const key = `${opts.method || "GET"} ${url}`;
      calls.push({ key, body: opts.body ? JSON.parse(opts.body) : undefined });
      if (key === "GET /api/auth/me") return res(200, USER);
      const fn = handlers[key];
      return fn ? fn(opts) : res(404, { detail: `unmocked ${key}` });
    })
  );
  return calls;
}

function renderAt(path) {
  localStorage.setItem(TOKEN_KEY, "tok");
  return render(
    h(
      MemoryRouter,
      { initialEntries: [path] },
      h(
        AuthProvider,
        null,
        h(
          Routes,
          null,
          h(Route, { path: "/instructor/courses", element: h(InstructorCourses) }),
          h(Route, { path: "/instructor/courses/:courseId", element: h(CourseEditor) })
        )
      )
    )
  );
}

const lesson = (id, title, position) => ({
  id, course_id: 5, title, content: "", external_url: null, position,
});

afterEach(() => localStorage.clear());

describe("InstructorCourses", () => {
  it("US8-AC1: shows an empty state, then the created course in the editor", async () => {
    const calls = mockApi({
      "GET /api/instructor/courses": () => res(200, []),
      "POST /api/instructor/courses": () =>
        res(201, { id: 5, title: "Py", description: "", is_published: false, lessons: [] }),
      "GET /api/instructor/courses/5": () =>
        res(200, { id: 5, title: "Py", description: "", is_published: false, lessons: [] }),
    });
    renderAt("/instructor/courses");
    expect(await screen.findByTestId("courses-empty")).toBeInTheDocument();

    await userEvent.click(screen.getByTestId("create-course"));
    expect(screen.getByText("Enter a course title.")).toBeInTheDocument();

    await userEvent.type(screen.getByTestId("course-title"), "Py");
    await userEvent.click(screen.getByTestId("create-course"));
    expect(await screen.findByTestId("course-status")).toHaveTextContent("Draft");
    expect(calls.find((c) => c.key === "POST /api/instructor/courses").body.title).toBe("Py");
  });

  it("US8-AC1: lists courses with status and deletes one", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    mockApi({
      "GET /api/instructor/courses": () =>
        res(200, [
          { id: 5, title: "Py", description: "d", is_published: true, lesson_count: 2 },
        ]),
      "DELETE /api/instructor/courses/5": () => res(204, null),
    });
    renderAt("/instructor/courses");
    expect(await screen.findByText("Published")).toBeInTheDocument();
    await userEvent.click(screen.getByTestId("delete-course-5"));
    await waitFor(() => expect(screen.getByTestId("courses-empty")).toBeInTheDocument());
  });
});

describe("CourseEditor", () => {
  it("US8-AC1: publishing updates the status", async () => {
    const base = { id: 5, title: "Py", description: "", lessons: [lesson(1, "A", 0)] };
    mockApi({
      "GET /api/instructor/courses/5": () => res(200, { ...base, is_published: false }),
      "POST /api/instructor/courses/5/publish": () => res(200, { ...base, is_published: true }),
    });
    renderAt("/instructor/courses/5");
    await userEvent.click(await screen.findByTestId("publish-course"));
    await waitFor(() => expect(screen.getByTestId("course-status")).toHaveTextContent("Published"));
  });

  it("US8-AC1: shows the server error when publishing fails", async () => {
    mockApi({
      "GET /api/instructor/courses/5": () =>
        res(200, { id: 5, title: "Py", description: "", is_published: false, lessons: [] }),
      "POST /api/instructor/courses/5/publish": () =>
        res(422, { detail: "Add at least one lesson before publishing" }),
    });
    renderAt("/instructor/courses/5");
    await userEvent.click(await screen.findByTestId("publish-course"));
    expect(await screen.findByText("Add at least one lesson before publishing")).toBeInTheDocument();
  });

  it("US8-AC2: adds a lesson and refreshes the list", async () => {
    let lessons = [];
    const calls = mockApi({
      "GET /api/instructor/courses/5": () =>
        res(200, { id: 5, title: "Py", description: "", is_published: false, lessons }),
      "POST /api/instructor/courses/5/lessons": () => {
        lessons = [lesson(1, "Intro", 0)];
        return res(201, lessons[0]);
      },
    });
    renderAt("/instructor/courses/5");
    expect(await screen.findByTestId("lessons-empty")).toBeInTheDocument();
    await userEvent.click(screen.getByTestId("lesson-submit"));
    expect(screen.getByText("Enter a lesson title.")).toBeInTheDocument();

    await userEvent.type(screen.getByTestId("lesson-title"), "Intro");
    await userEvent.click(screen.getByTestId("lesson-submit"));
    expect(await screen.findByTestId("lesson-1")).toHaveTextContent("Intro");
    expect(calls.find((c) => c.key.startsWith("POST") && c.key.endsWith("/lessons")).body.title).toBe("Intro");
  });

  it("US8-AC2: edits a lesson", async () => {
    let lessons = [lesson(1, "Intro", 0)];
    mockApi({
      "GET /api/instructor/courses/5": () =>
        res(200, { id: 5, title: "Py", description: "", is_published: false, lessons }),
      "PUT /api/instructor/lessons/1": (opts) => {
        lessons = [lesson(1, JSON.parse(opts.body).title, 0)];
        return res(200, lessons[0]);
      },
    });
    renderAt("/instructor/courses/5");
    await userEvent.click(await screen.findByText("Edit", { selector: "li button" }));
    const input = screen.getByTestId("lesson-title");
    await userEvent.clear(input);
    await userEvent.type(input, "Renamed");
    await userEvent.click(screen.getByTestId("lesson-submit"));
    expect(await screen.findByText("Renamed")).toBeInTheDocument();
  });

  it("US8-AC2: reorders lessons by sending the new id order", async () => {
    let lessons = [lesson(1, "A", 0), lesson(2, "B", 1)];
    const calls = mockApi({
      "GET /api/instructor/courses/5": () =>
        res(200, { id: 5, title: "Py", description: "", is_published: false, lessons }),
      "PUT /api/instructor/courses/5/lessons/order": (opts) => {
        const ids = JSON.parse(opts.body).lesson_ids;
        lessons = ids.map((id, i) => lesson(id, id === 1 ? "A" : "B", i));
        return res(200, { id: 5, title: "Py", description: "", is_published: false, lessons });
      },
    });
    renderAt("/instructor/courses/5");
    await userEvent.click(await screen.findByLabelText("Move A down"));
    await waitFor(() => {
      const items = screen.getByTestId("lesson-list").querySelectorAll("li");
      expect(items[0]).toHaveTextContent("B");
    });
    expect(calls.find((c) => c.key.startsWith("PUT") && c.key.endsWith("/order")).body).toEqual({
      lesson_ids: [2, 1],
    });
  });

  it("US8-AC2: deletes a lesson", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    let lessons = [lesson(1, "A", 0)];
    mockApi({
      "GET /api/instructor/courses/5": () =>
        res(200, { id: 5, title: "Py", description: "", is_published: false, lessons }),
      "DELETE /api/instructor/lessons/1": () => {
        lessons = [];
        return res(204, null);
      },
    });
    renderAt("/instructor/courses/5");
    await userEvent.click(await screen.findByLabelText("Delete A"));
    expect(await screen.findByTestId("lessons-empty")).toBeInTheDocument();
  });
});
