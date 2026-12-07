import { beforeEach, describe, expect, it, vi } from "vitest";
import client, { TOKEN_KEY, errorMessage } from "../src/api/client";

function runRequest(config) {
  const handler = client.interceptors.request.handlers[0].fulfilled;
  return handler(config);
}

function runResponseError(error) {
  const handler = client.interceptors.response.handlers[0].rejected;
  return handler(error);
}

describe("api client (US1-AC2, US1-AC3)", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("US1-AC2 attaches the bearer token to requests when logged in", () => {
    localStorage.setItem(TOKEN_KEY, "abc123");
    const config = runRequest({ headers: {} });
    expect(config.headers.Authorization).toBe("Bearer abc123");
  });

  it("US1-AC2 sends no Authorization header without a token", () => {
    const config = runRequest({ headers: {} });
    expect(config.headers.Authorization).toBeUndefined();
  });

  it("US1-AC3 clears the token on a 401 from a protected endpoint", async () => {
    localStorage.setItem(TOKEN_KEY, "abc123");
    const assign = vi.fn();
    vi.stubGlobal("location", { pathname: "/student", assign });
    await expect(
      runResponseError({ response: { status: 401 }, config: { url: "/courses" } })
    ).rejects.toBeDefined();
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(assign).toHaveBeenCalledWith("/login");
    vi.unstubAllGlobals();
  });

  it("US1-AC3 keeps the token for a failed login attempt", async () => {
    localStorage.setItem(TOKEN_KEY, "abc123");
    await expect(
      runResponseError({ response: { status: 401 }, config: { url: "/auth/login" } })
    ).rejects.toBeDefined();
    expect(localStorage.getItem(TOKEN_KEY)).toBe("abc123");
  });

  it("US1-AC3 passes successful responses through", () => {
    const handler = client.interceptors.response.handlers[0].fulfilled;
    const res = { data: 1 };
    expect(handler(res)).toBe(res);
  });

  it("US1-AC2 errorMessage reads string, list and fallback details", () => {
    expect(errorMessage({ response: { data: { detail: "Bad" } } })).toBe("Bad");
    expect(errorMessage({ response: { data: { detail: [{ msg: "Invalid" }] } } })).toBe("Invalid");
    expect(errorMessage({}, "fb")).toBe("fb");
  });
});
