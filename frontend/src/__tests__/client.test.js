import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, authApi, request, tokenStore } from "../api/client.js";

function mockFetch(status, body) {
  global.fetch = vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => {
      if (body === undefined) throw new Error("no body");
      return body;
    },
  });
}

describe("api client", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it("stores, reads and clears the token", () => {
    tokenStore.set("abc");
    expect(tokenStore.get()).toBe("abc");
    tokenStore.clear();
    expect(tokenStore.get()).toBeNull();
  });

  it("sends JSON body and bearer token", async () => {
    tokenStore.set("tok");
    mockFetch(200, { ok: true });
    const out = await request("/x", { method: "POST", body: { a: 1 } });
    expect(out).toEqual({ ok: true });
    const [url, opts] = fetch.mock.calls[0];
    expect(url).toBe("/api/x");
    expect(opts.headers.Authorization).toBe("Bearer tok");
    expect(opts.headers["Content-Type"]).toBe("application/json");
    expect(opts.body).toBe(JSON.stringify({ a: 1 }));
  });

  it("omits the token when auth is false", async () => {
    tokenStore.set("tok");
    mockFetch(200, {});
    await authApi.login({ email: "a@b.c", password: "pw" });
    expect(fetch.mock.calls[0][0]).toBe("/api/auth/login");
    expect(fetch.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });

  it("calls register and me", async () => {
    mockFetch(200, {});
    await authApi.register({ email: "a@b.c" });
    expect(fetch.mock.calls[0][0]).toBe("/api/auth/register");
    await authApi.me();
    expect(fetch.mock.calls[1][0]).toBe("/api/auth/me");
  });

  it("raises ApiError with a string detail", async () => {
    mockFetch(401, { detail: "Invalid credentials" });
    await expect(request("/auth/login")).rejects.toMatchObject({ status: 401, message: "Invalid credentials" });
  });

  it("joins validation messages from an array detail", async () => {
    mockFetch(422, { detail: [{ msg: "bad email" }, { msg: "short password" }] });
    await expect(request("/x")).rejects.toThrow("bad email; short password");
  });

  it("falls back to a generic message", async () => {
    mockFetch(500, undefined);
    const err = await request("/x").catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.message).toBe("Something went wrong.");
  });

  it("reports network failure", async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error("down"));
    await expect(request("/x")).rejects.toMatchObject({ status: 0 });
  });
});
