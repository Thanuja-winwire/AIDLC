import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import App from "../src/App.jsx";
import { TOKEN_KEY } from "../src/api/client.js";
import { AuthProvider } from "../src/context/AuthContext.jsx";
import CourseEditor from "../src/pages/instructor/CourseEditor.jsx";

function makeToken(role = "instructor") {
  const b64 = (o) => btoa(JSON.stringify(o)).replace(/=/g, "");
  return `${b64({ alg: "HS256" })}.${b64({ sub: "1", role, exp: Math.floor(Date.now() / 1000) + 3600 })}.sig`;
}

function jsonResponse(data, status = 200) {
  return Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(data) });
}

function renderAt(path, ui) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>{ui}</AuthProvider>
    </MemoryRouter>
  );
}

beforeEach(() => {
  localStorage.setItem(TOKEN_KEY, makeToken());
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});

describe("instructor courses page", () => {
  it("lists my courses with status badges", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        jsonResponse([
          { id: 1, title: "Python 101", description: "Intro", status: "draft", instructor_id: 1 },
          { id: 2, title: "Go 101", description: "", status: "published", instructor_id: 1 },
        ])
      )
    );
    renderAt("/instructor/courses", <App />);
    expect(await screen.findByText("Python 101")).toBeTruthy();
    expect(screen.getByText("Draft")).toBeTruthy();
    expect(screen.getByText("Published")).toBeTruthy();
  });

  it("shows an empty state when there are no courses", async () => {
    vi.stubGlobal("fetch", vi.fn(() => jsonResponse([])));
    renderAt("/instructor/courses", <App />);
    expect(await screen.findByText("No courses yet")).toBeTruthy();
  });

  it("publishes a draft course", async () => {
    const fetchMock = vi.fn((url, opts = {}) => {
      if (opts.method === "PUT") return jsonResponse({ id: 1, title: "Python 101", description: "", status: "published", instructor_id: 1 });
      return jsonResponse([{ id: 1, title: "Python 101", description: "", status: "draft", instructor_id: 1 }]);
    });
    vi.stubGlobal("fetch", fetchMock);
    renderAt("/instructor/courses", <App />);
    await userEvent.click(await screen.findByRole("button", { name: /publish/i }));
    await waitFor(() => expect(screen.getByText("Published")).toBeTruthy());
    const put = fetchMock.mock.calls.find(([, o]) => o && o.method === "PUT");
    expect(put[0]).toBe("/api/courses/1");
    expect(JSON.parse(put[1].body)).toEqual({ status: "published" });
  });
});

describe("course form", () => {
  it("requires a title and posts a new draft course", async () => {
    const fetchMock = vi.fn(() => jsonResponse({ id: 5, title: "New", description: "", status: "draft", instructor_id: 1 }, 201));
    vi.stubGlobal("fetch", fetchMock);
    renderAt(
      "/instructor/courses/new",
      <Routes>
        <Route path="/instructor/courses/new" element={<CourseEditor />} />
        <Route path="/instructor/courses" element={<div>list page</div>} />
      </Routes>
    );

    await userEvent.click(screen.getByRole("button", { name: /create course/i }));
    expect(screen.getByText("Title is required.")).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();

    await userEvent.type(screen.getByLabelText("Title"), "New");
    await userEvent.click(screen.getByRole("button", { name: /create course/i }));

    await waitFor(() => expect(screen.getByText("list page")).toBeTruthy());
    const [url, opts] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/courses");
    expect(opts.method).toBe("POST");
    expect(JSON.parse(opts.body)).toMatchObject({ title: "New", status: "draft" });
  });
});
