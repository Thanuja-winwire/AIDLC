import { createElement } from "react";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import App from "../src/App.jsx";
import { TOKEN_KEY } from "../src/api/client.js";
import { AuthProvider } from "../src/context/AuthContext.jsx";
import CourseEditor from "../src/pages/instructor/CourseEditor.jsx";
import { Alert, Badge, Button, Card, Field, Spinner, inputClass } from "../src/components/ui.jsx";

const NEW_PATH = "/instructor/courses/new";
const LIST_PATH = "/instructor/courses";

function makeToken(role = "instructor") {
  const b64 = (o) => btoa(JSON.stringify(o)).replace(/=/g, "");
  return `${b64({ alg: "HS256" })}.${b64({ sub: "1", role, exp: Math.floor(Date.now() / 1000) + 3600 })}.sig`;
}

function jsonResponse(data, status = 200) {
  return Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(data) });
}

function renderAt(path, ui) {
  return render(createElement(MemoryRouter, { initialEntries: [path] }, createElement(AuthProvider, null, ui)));
}

function editorRoutes() {
  return createElement(
    Routes,
    null,
    createElement(Route, { path: NEW_PATH, element: createElement(CourseEditor) }),
    createElement(Route, { path: LIST_PATH, element: createElement("div", null, "list page") })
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
    const rows = [
      { id: 1, title: "Python 101", description: "Intro", status: "draft", instructor_id: 1 },
      { id: 2, title: "Go 101", description: "", status: "published", instructor_id: 1 },
    ];
    vi.stubGlobal("fetch", vi.fn(() => jsonResponse(rows)));
    renderAt(LIST_PATH, createElement(App));
    expect(await screen.findByText("Python 101")).toBeTruthy();
    expect(screen.getByText("Draft")).toBeTruthy();
    expect(screen.getByText("Published")).toBeTruthy();
  });

  it("shows an empty state when there are no courses", async () => {
    vi.stubGlobal("fetch", vi.fn(() => jsonResponse([])));
    renderAt(LIST_PATH, createElement(App));
    expect(await screen.findByText("No courses yet")).toBeTruthy();
  });

  it("publishes a draft course", async () => {
    const draft = { id: 1, title: "Python 101", description: "", status: "draft", instructor_id: 1 };
    const published = { ...draft, status: "published" };
    const fetchMock = vi.fn((url, opts = {}) => {
      if (opts.method === "PUT") return jsonResponse(published);
      return jsonResponse([draft]);
    });
    vi.stubGlobal("fetch", fetchMock);
    renderAt(LIST_PATH, createElement(App));
    await userEvent.click(await screen.findByRole("button", { name: /publish/i }));
    await waitFor(() => expect(screen.getByText("Published")).toBeTruthy());
    const put = fetchMock.mock.calls.find(([, o]) => o && o.method === "PUT");
    expect(put[0]).toBe("/api/courses/1");
    expect(JSON.parse(put[1].body)).toEqual({ status: "published" });
  });
});

describe("course form", () => {
  it("requires a title and posts a new draft course", async () => {
    const created = { id: 5, title: "New", description: "", status: "draft", instructor_id: 1 };
    const fetchMock = vi.fn(() => jsonResponse(created, 201));
    vi.stubGlobal("fetch", fetchMock);
    renderAt(NEW_PATH, editorRoutes());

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

describe("shared ui components", () => {
  it("renders every component", () => {
    const input = createElement("input", { id: "name", className: inputClass });
    render(
      createElement(
        "div",
        null,
        createElement(Button, { variant: "secondary" }, "Cancel"),
        createElement(Button, { loading: true }, "Saving"),
        createElement(Card, null, "card body"),
        createElement(Badge, { tone: "success" }, "Live"),
        createElement(Alert, null, "Something failed"),
        createElement(Spinner, { label: "Fetching" }),
        createElement(Field, { label: "Name", htmlFor: "name", hint: "Your name" }, input)
      )
    );
    expect(screen.getByRole("button", { name: "Cancel" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /saving/i }).disabled).toBe(true);
    expect(screen.getByText("card body")).toBeTruthy();
    expect(screen.getByText("Live")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain("Something failed");
    expect(screen.getByRole("status").textContent).toContain("Fetching");
    expect(screen.getByLabelText("Name")).toBeTruthy();
    expect(screen.getByText("Your name")).toBeTruthy();
  });
});
