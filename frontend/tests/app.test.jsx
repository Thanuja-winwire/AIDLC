import { createElement } from "react";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import App from "../src/App";
import client from "../src/api/client";
import { AuthProvider } from "../src/context/AuthContext";
import CourseEditor from "../src/pages/instructor/CourseEditor.jsx";
import {
  Alert,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  Field,
  ProgressBar,
  Spinner,
  inputClass,
} from "../src/components/ui";

// Keep the real module (fetch helpers, TOKEN_KEY) but replace the axios client used by AuthContext.
vi.mock("../src/api/client", async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, default: { get: vi.fn(), post: vi.fn() }, errorMessage: () => "error" };
});

const NEW_PATH = "/instructor/courses/new";
const LIST_PATH = "/instructor/courses";
const INSTRUCTOR = { id: 1, name: "Ina", email: "i@x.com", role: "instructor" };

function jsonResponse(data, status = 200) {
  return Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(data) });
}

function renderAt(path, ui) {
  return render(
    createElement(
      MemoryRouter,
      { initialEntries: [path] },
      createElement(AuthProvider, null, ui || createElement(App))
    )
  );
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
  localStorage.clear();
  vi.clearAllMocks();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("US1-AC2 login lands on role home", () => {
  it("sends an instructor to their courses after login", async () => {
    client.post.mockResolvedValue({ data: { access_token: "tok", user: INSTRUCTOR } });
    client.get.mockResolvedValue({ data: INSTRUCTOR });
    vi.stubGlobal("fetch", vi.fn(() => jsonResponse([])));
    renderAt("/login");
    await userEvent.type(screen.getByLabelText("Email"), "i@x.com");
    await userEvent.type(screen.getByLabelText("Password"), "password123");
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));
    await waitFor(() => expect(screen.getByText("No courses yet")).toBeInTheDocument());
    expect(localStorage.getItem("lms_token")).toBe("tok");
  });
});

describe("US1-AC3 protected routes block the wrong role", () => {
  it("redirects unauthenticated visitors to login", async () => {
    renderAt("/admin");
    await waitFor(() => expect(screen.getByText("Welcome back")).toBeInTheDocument());
  });

  it("redirects a student away from admin to their home", async () => {
    localStorage.setItem("lms_token", "tok");
    client.get.mockResolvedValue({ data: { id: 2, name: "Stu", email: "s@x.com", role: "student" } });
    renderAt("/admin");
    await waitFor(() => expect(screen.getByText("My courses", { selector: "h3" })).toBeInTheDocument());
    expect(screen.queryByText("Admin dashboard")).not.toBeInTheDocument();
  });
});

describe("instructor courses page", () => {
  beforeEach(() => {
    localStorage.setItem("lms_token", "tok");
    client.get.mockResolvedValue({ data: INSTRUCTOR });
  });

  it("lists my courses with status badges", async () => {
    const rows = [
      { id: 1, title: "Python 101", description: "Intro", status: "draft", instructor_id: 1 },
      { id: 2, title: "Go 101", description: "", status: "published", instructor_id: 1 },
    ];
    vi.stubGlobal("fetch", vi.fn(() => jsonResponse(rows)));
    renderAt(LIST_PATH);
    expect(await screen.findByText("Python 101")).toBeTruthy();
    expect(screen.getByText("Draft")).toBeTruthy();
    expect(screen.getByText("Published")).toBeTruthy();
  });

  it("shows an empty state when there are no courses", async () => {
    vi.stubGlobal("fetch", vi.fn(() => jsonResponse([])));
    renderAt(LIST_PATH);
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
    renderAt(LIST_PATH);
    await userEvent.click(await screen.findByRole("button", { name: /publish/i }));
    await waitFor(() => expect(screen.getByText("Published")).toBeTruthy());
    const put = fetchMock.mock.calls.find(([, o]) => o && o.method === "PUT");
    expect(put[0]).toBe("/api/courses/1");
    expect(JSON.parse(put[1].body)).toEqual({ status: "published" });
  });
});

describe("course form", () => {
  it("requires a title and posts a new draft course", async () => {
    localStorage.setItem("lms_token", "tok");
    client.get.mockResolvedValue({ data: INSTRUCTOR });
    const created = { id: 5, title: "New", description: "", status: "draft", instructor_id: 1 };
    const fetchMock = vi.fn(() => jsonResponse(created, 201));
    vi.stubGlobal("fetch", fetchMock);
    renderAt(NEW_PATH, editorRoutes());

    await userEvent.click(await screen.findByRole("button", { name: /create course/i }));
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
    const onCancel = vi.fn();
    render(
      createElement(
        "div",
        null,
        createElement(Button, { variant: "secondary" }, "Cancel"),
        createElement(Button, { loading: true }, "Saving"),
        createElement(Card, null, "card body"),
        createElement(Badge, { tone: "success" }, "Live"),
        createElement(Alert, null, "Something failed"),
        createElement(ErrorBanner, { message: "Banner failed", onRetry: () => {} }),
        createElement(Spinner),
        createElement(Field, { label: "Name", id: "name", error: "Name is bad" }),
        createElement("input", { "aria-label": "plain", className: inputClass }),
        createElement(EmptyState, { title: "Nothing here", text: "Add one" }),
        createElement(ProgressBar, { percent: 40 }),
        createElement(ConfirmDialog, { open: true, title: "Sure?", onConfirm: () => {}, onCancel })
      )
    );
    expect(screen.getAllByRole("button", { name: "Cancel" }).length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: /saving/i }).disabled).toBe(true);
    expect(screen.getByText("card body")).toBeTruthy();
    expect(screen.getByText("Live")).toBeTruthy();
    expect(screen.getByText("Something failed")).toBeTruthy();
    expect(screen.getByText("Banner failed")).toBeTruthy();
    expect(screen.getByRole("status")).toBeTruthy();
    expect(screen.getByLabelText("Name")).toBeTruthy();
    expect(screen.getByText("Name is bad")).toBeTruthy();
    expect(screen.getByText("Nothing here")).toBeTruthy();
    expect(screen.getByRole("progressbar")).toBeTruthy();
    expect(screen.getByText("Sure?")).toBeTruthy();
  });
});
