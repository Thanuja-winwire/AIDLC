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

describe("US-1 api layer (authApi.js)", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it("US1-AC2 login posts credentials without a token and returns the body", async () => {
    mockFetch(200, { access_token: "t", user: { role: "customer" } });
    const res = await authApi.login({ email: "a@b.co", password: "pw" });
    expect(res.access_token).toBe("t");
    const [url, opts] = fetch.mock.calls[0];
    expect(url).toBe("/api/auth/login");
    expect(opts.method).toBe("POST");
    expect(JSON.parse(opts.body)).toEqual({ email: "a@b.co", password: "pw" });
    expect(opts.headers.Authorization).toBeUndefined();
  });

  it("US1-AC1 register posts the payload", async () => {
    mockFetch(201, { id: 1 });
    await authApi.register({ name: "A", email: "a@b.co", password: "12345678" });
    expect(fetch.mock.calls[0][0]).toBe("/api/auth/register");
    expect(fetch.mock.calls[0][1].method).toBe("POST");
  });

  it("US1-AC2 me sends the stored bearer token and GET has no body", async () => {
    tokenStore.set("abc");
    expect(tokenStore.get()).toBe("abc");
    mockFetch(200, { name: "Ada" });
    await authApi.me();
    expect(fetch.mock.calls[0][1].headers.Authorization).toBe("Bearer abc");
    expect(fetch.mock.calls[0][1].body).toBeUndefined();
    tokenStore.clear();
    expect(tokenStore.get()).toBeNull();
  });

  it("US1-AC3 maps a 401 string detail to an ApiError", async () => {
    mockFetch(401, { detail: "Invalid email or password" });
    await expect(authApi.login({ email: "x@y.co", password: "z" })).rejects.toMatchObject({
      status: 401,
      message: "Invalid email or password",
    });
  });

  it("US1-AC1 joins validation messages from a 422 list detail", async () => {
    mockFetch(422, { detail: [{ msg: "too short" }, { msg: "bad email" }] });
    const err = await authApi.register({}).catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.message).toBe("too short; bad email");
  });

  it("US1-AC3 falls back to a generic message when there is no body", async () => {
    mockFetch(500, undefined);
    await expect(authApi.me()).rejects.toMatchObject({ status: 500, message: "Something went wrong." });
  });

  it("US1-AC3 reports an unreachable server as status 0", async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error("down"));
    await expect(authApi.me()).rejects.toMatchObject({ status: 0 });
  });
});
