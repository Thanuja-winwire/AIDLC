import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api, getToken, setToken, setUnauthorizedHandler } from "../src/api/client.js";

describe("api client", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    vi.restoreAllMocks();
    setUnauthorizedHandler(null);
  });

  it("US1-AC5: a 401 on a protected call clears the token and redirects to login", async () => {
    setToken("stale");
    const handler = vi.fn();
    setUnauthorizedHandler(handler);
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ status: 401, ok: false, json: async () => ({ detail: "Not authenticated" }) })
    );

    await expect(api("/api/auth/me")).rejects.toMatchObject({ status: 401 });
    expect(getToken()).toBeNull();
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("US1-AC5: sends the bearer token on protected calls", async () => {
    setToken("abc");
    const fetchMock = vi.fn().mockResolvedValue({ status: 200, ok: true, json: async () => ({}) });
    vi.stubGlobal("fetch", fetchMock);
    await api("/api/auth/me");
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe("Bearer abc");
  });
});
