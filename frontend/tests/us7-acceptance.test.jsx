import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import * as client from "../src/api/client";
import * as endpoints from "../src/api/endpoints";
import { AuthProvider, useAuth } from "../src/auth/AuthContext";
import Certificates from "../src/pages/learner/Certificates";

const CERT = {
  id: 7,
  certificate_code: "CERT-ABC123",
  course_id: 1,
  course_title: "Python Basics",
  learner_name: "Lena Learner",
  issued_at: "2024-05-01T10:00:00Z",
};

function jsonRes(body, status = 200) {
  return {
    ok: status < 400,
    status,
    json: async () => body,
    blob: async () => new Blob(["%PDF"]),
  };
}

// Render the certificates page directly: route guards and layout belong to
// other stories and would redirect an unauthenticated test to the sign-in page.
function renderPage() {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={["/learner/certificates"]}>
        <Certificates />
      </MemoryRouter>
    </AuthProvider>
  );
}

describe("US-7 certificates", () => {
  beforeEach(() => {
    localStorage.clear();
    URL.createObjectURL = vi.fn(() => "blob:fake");
    URL.revokeObjectURL = vi.fn();
  });
  afterEach(() => vi.unstubAllGlobals());

  it("US7-AC1: earned certificates are listed on the certificates page", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonRes([CERT])));
    renderPage();
    expect(await screen.findByText("Python Basics")).toBeInTheDocument();
    expect(screen.getByText("CERT-ABC123")).toBeInTheDocument();
  });

  it("US7-AC2: download requests the certificate PDF", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonRes([CERT]))
      .mockResolvedValueOnce(jsonRes(null));
    vi.stubGlobal("fetch", fetchMock);
    renderPage();
    await userEvent.click(await screen.findByRole("button", { name: /download pdf/i }));
    await waitFor(() =>
      expect(fetchMock.mock.calls.some(([url]) => String(url).endsWith("/certificates/7/pdf"))).toBe(
        true
      )
    );
  });

  it("US7-AC2: endpoints call the certificate API paths with the auth token", async () => {
    client.setToken("tok");
    const fetchMock = vi.fn().mockResolvedValue(jsonRes([CERT]));
    vi.stubGlobal("fetch", fetchMock);
    await endpoints.getMyCertificates();
    await endpoints.downloadCertificatePdf(7);
    expect(String(fetchMock.mock.calls[0][0])).toMatch(/\/certificates\/me$/);
    expect(String(fetchMock.mock.calls[1][0])).toMatch(/\/certificates\/7\/pdf$/);
    expect(fetchMock.mock.calls[1][1].headers.Authorization).toBe("Bearer tok");
  });
});

describe("api client", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.unstubAllGlobals());

  it("throws ApiError with the server detail message", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonRes({ detail: "Forbidden" }, 403)));
    await expect(client.request("/x")).rejects.toMatchObject({
      message: "Forbidden",
      status: 403,
    });
    await expect(client.requestBlob("/x")).rejects.toBeInstanceOf(client.ApiError);
  });

  it("falls back to a generic message on a non-JSON error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: async () => {
          throw new Error("x");
        },
      })
    );
    await expect(client.api.get("/x")).rejects.toThrow("Request failed (500)");
  });

  it("returns null on 204 and supports post/put/delete", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 204 });
    vi.stubGlobal("fetch", fetchMock);
    expect(await client.api.post("/a", { a: 1 })).toBeNull();
    await client.api.put("/a", {});
    await client.api.delete("/a");
    expect(fetchMock.mock.calls.map(([, o]) => o.method)).toEqual(["POST", "PUT", "DELETE"]);
  });

  it("stores and clears the token", () => {
    client.setToken("t");
    expect(client.getToken()).toBe("t");
    client.clearToken();
    expect(client.getToken()).toBeNull();
  });
});

describe("AuthContext", () => {
  function Probe() {
    const auth = useAuth();
    return (
      <div>
        <span>{auth.isAuthenticated ? "in" : "out"}</span>
        <button onClick={() => auth.login("abc")}>login</button>
        <button onClick={auth.logout}>logout</button>
      </div>
    );
  }

  it("logs in and out", async () => {
    localStorage.clear();
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    );
    expect(screen.getByText("out")).toBeInTheDocument();
    await userEvent.click(screen.getByText("login"));
    expect(screen.getByText("in")).toBeInTheDocument();
    expect(client.getToken()).toBe("abc");
    await userEvent.click(screen.getByText("logout"));
    expect(screen.getByText("out")).toBeInTheDocument();
  });

  it("throws outside the provider", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Probe />)).toThrow("useAuth must be used inside AuthProvider");
  });
});
