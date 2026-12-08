import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, authApi, tokenStore } from "../api/authApi.js";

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

describe("authApi", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it("stores, reads and clears the token", () => {
    tokenStore.set("abc");
    expect(tokenStore.get()).toBe("abc");
    tokenStore.clear();
    expect(tokenStore.get()).toBeNull();
  });

  it("login posts JSON without a bearer token", async () => {
    tokenStore.set("tok");
    mockFetch(200, { access_token: "t" });
    const out = await authApi.login({ email: "a@b.c", password: "pw" });
    expect(out).toEqual({ access_token: "t" });
    const [url, opts] = fetch.mock.calls[0];
    expect(url).toBe("/api/auth/login");
    expect(opts.headers.Authorization).toBeUndefined();
    expect(opts.body).toBe(JSON.stringify({ email: "a@b.c", password: "pw" }));
  });

  it("register posts to the register route", async () => {
    mockFetch(201, {});
    await authApi.register({ email: "a@b.c" });
    expect(fetch.mock.calls[0][0]).toBe("/api/auth/register");
  });

  it("me sends the bearer token", async () => {
    tokenStore.set("tok");
    mockFetch(200, { id: 1 });
    await authApi.me();
    expect(fetch.mock.calls[0][1].headers.Authorization).toBe("Bearer tok");
  });

  it("raises ApiError with a string detail", async () => {
    mockFetch(401, { detail: "Invalid credentials" });
    await expect(authApi.me()).rejects.toMatchObject({ status: 401, message: "Invalid credentials" });
  });

  it("joins validation messages from an array detail", async () => {
    mockFetch(422, { detail: [{ msg: "bad email" }, { msg: "short" }] });
    await expect(authApi.me()).rejects.toThrow("bad email; short");
  });

  it("falls back to a generic message", async () => {
    mockFetch(500, undefined);
    const err = await authApi.me().catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.message).toBe("Something went wrong.");
  });

  it("reports network failure", async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error("down"));
    await expect(authApi.me()).rejects.toMatchObject({ status: 0 });
  });
});
