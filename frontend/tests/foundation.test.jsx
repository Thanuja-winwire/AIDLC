import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";
import ProgressBar from "../src/components/ui/ProgressBar.jsx";
import EmptyState from "../src/components/ui/EmptyState.jsx";
import ErrorState from "../src/components/ui/ErrorState.jsx";
import RequireRole from "../src/auth/RequireRole.jsx";
import { apiFetch, ApiError, setToken } from "../src/api/client.js";

vi.mock("../src/auth/AuthContext.jsx", () => ({ useAuth: vi.fn() }));
import { useAuth } from "../src/auth/AuthContext.jsx";

describe("foundation", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("ProgressBar clamps and shows the percentage", () => {
    render(<ProgressBar percent={140} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
    expect(screen.getByText("100%")).toBeInTheDocument();
  });

  it("EmptyState and ErrorState render their copy", () => {
    render(
      <>
        <EmptyState title="Nothing here" message="Come back later" />
        <ErrorState message="Boom" />
      </>
    );
    expect(screen.getByText("Nothing here")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Boom");
  });

  it("apiFetch sends the bearer token and parses error detail", async () => {
    setToken("abc");
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 403,
      json: async () => ({ detail: "Not enrolled" }),
    });
    vi.stubGlobal("fetch", fetchMock);
    await expect(apiFetch("/x")).rejects.toMatchObject({ status: 403, message: "Not enrolled" });
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe("Bearer abc");
    expect(ApiError).toBeDefined();
  });

  it("RequireRole redirects users without the role", () => {
    useAuth.mockReturnValue({ user: { role: "admin" }, loading: false });
    render(
      <MemoryRouter initialEntries={["/secret"]}>
        <Routes>
          <Route path="/" element={<div>home</div>} />
          <Route
            path="/secret"
            element={
              <RequireRole roles={["learner"]}>
                <div>secret</div>
              </RequireRole>
            }
          />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText("home")).toBeInTheDocument();
    expect(screen.queryByText("secret")).not.toBeInTheDocument();
  });
});
