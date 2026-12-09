import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/api/instructor.js", () => ({ getRoster: vi.fn() }));

import { getRoster } from "../src/api/instructor.js";
import Roster from "../src/pages/instructor/Roster.jsx";

function renderRoster() {
  return render(
    <MemoryRouter initialEntries={["/instructor/courses/7/roster"]}>
      <Routes>
        <Route path="/instructor/courses/:id/roster" element={<Roster />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("learner roster (US-10)", () => {
  beforeEach(() => {
    // Block body on purpose: returning the mock would make vitest call it as a cleanup hook.
    getRoster.mockReset();
  });

  it("US10-AC1 renders learner, percent, best score and certificate status", async () => {
    getRoster.mockResolvedValue([
      {
        user_id: 1,
        full_name: "Ada Lovelace",
        email: "ada@example.com",
        percent_complete: 50,
        best_score: 80,
        certificate_issued: true,
        enrolled_at: "2024-01-02T00:00:00Z",
      },
      {
        user_id: 2,
        full_name: "Bob Brown",
        email: "bob@example.com",
        percent_complete: 0,
        best_score: null,
        certificate_issued: false,
        enrolled_at: "2024-01-03T00:00:00Z",
      },
    ]);
    renderRoster();
    expect(await screen.findByText("Ada Lovelace")).toBeInTheDocument();
    expect(getRoster).toHaveBeenCalledWith("7");
    expect(screen.getByText("50%")).toBeInTheDocument();
    expect(screen.getByText("80%")).toBeInTheDocument();
    expect(screen.getByText(/Issued/)).toBeInTheDocument();
    expect(screen.getByText("Bob Brown")).toBeInTheDocument();
    expect(screen.getByText("Not issued")).toBeInTheDocument();
  });

  it("US10-AC1 shows an empty state when nobody is enrolled", async () => {
    getRoster.mockResolvedValue([]);
    renderRoster();
    expect(await screen.findByText("No learners yet")).toBeInTheDocument();
  });

  it("US10-AC2 shows a no-access message on 403", async () => {
    getRoster.mockImplementation(() =>
      Promise.reject(Object.assign(new Error("forbidden"), { status: 403 }))
    );
    renderRoster();
    expect(await screen.findByText("No access")).toBeInTheDocument();
  });
});
