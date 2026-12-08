import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, api, getToken, setToken } from "../api/client.js";

function mockFetch(status, body) {
  global.fetch = vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    statusText: "Status",
    json: async () => {
      if (body === undefined) throw new Error("no body");
      return body;
    },
  });
}

describe("api client", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it("stores and reads the token", () => {
    setToken("abc");
    expect(getToken()).toBe("abc");
    localStorage.clear();
    expect(getToken()).toBeNull();
  });

  it("sends the bearer token and JSON content type", async () => {
    setToken("tok");
    mockFetch(200, { ok: true });
    const out = await api("/x", { method: "POST", body: JSON.stringify({ a: 1 }) });
    expect(out).toEqual({ ok: true });
    const [url, opts] = fetch.mock.calls[0];
    expect(url).toBe("/api/x");
    expect(opts.headers.Authorization).toBe("Bearer tok");
    expect(opts.headers["Content-Type"]).toBe("application/json");
  });

  it("omits the Authorization header without a token", async () => {
    mockFetch(200, {});
    await api("/auth/me");
    expect(fetch.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });

  it("returns null for 204 responses", async () => {
    mockFetch(204, {});
    expect(await api("/x", { method: "DELETE" })).toBeNull();
  });

  it("raises ApiError with a string detail", async () => {
    mockFetch(401, { detail: "Invalid credentials" });
    await expect(api("/auth/me")).rejects.toMatchObject({ status: 401, message: "Invalid credentials" });
  });

  it("falls back to the status text when the body is not JSON", async () => {
    mockFetch(500, undefined);
    const err = await api("/x").catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.message).toBe("Status");
  });
});
