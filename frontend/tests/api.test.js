import * as client from "../src/api/client.js";
import * as tx from "../src/api/transactions.js";

afterEach(() => vi.unstubAllGlobals());

function stubFetch(ok = true, status = 200, body = []) {
  const fn = vi.fn().mockResolvedValue({ ok, status, json: async () => body });
  vi.stubGlobal("fetch", fn);
  return fn;
}

describe.each([
  ["client", client],
  ["transactions", tx],
])("%s api", (_name, api) => {
  test("US4-AC2 listExpenses sends only set filters with credentials", async () => {
    const fn = stubFetch(true, 200, [{ id: 1 }]);
    const out = await api.listExpenses({ category: "Food", month: "" });
    expect(out).toEqual([{ id: 1 }]);
    expect(fn).toHaveBeenCalledWith("/api/expenses?category=Food", {
      credentials: "include",
    });
  });

  test("US4-AC1 listExpenses without filters has no query string", async () => {
    const fn = stubFetch();
    await api.listExpenses();
    expect(fn.mock.calls[0][0]).toBe("/api/expenses");
  });

  test("US4-AC1 listCategories calls /api/categories", async () => {
    const fn = stubFetch(true, 200, ["Food"]);
    expect(await api.listCategories()).toEqual(["Food"]);
    expect(fn.mock.calls[0][0]).toBe("/api/categories");
  });

  test("US4-AC3 failed request rejects with status", async () => {
    stubFetch(false, 401);
    await expect(api.listExpenses()).rejects.toMatchObject({ status: 401 });
  });
});
