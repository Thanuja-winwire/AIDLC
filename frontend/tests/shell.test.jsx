import "@testing-library/jest-dom/vitest";
import { afterEach, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "../src/App.jsx";
import { AuthProvider } from "../src/context/AuthContext.jsx";
import Layout from "../src/components/Layout.jsx";
import * as ui from "../src/components/ui.jsx";
import * as fmt from "../src/utils/format.js";

afterEach(() => vi.unstubAllGlobals());

const EMPTY = /no (expenses|transactions) yet/i;

function stubFetch() {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockImplementation(async (url) => {
      const body = String(url).includes("/auth/me")
        ? { id: 1, email: "a@b.co" }
        : [];
      return {
        ok: true,
        status: 200,
        json: async () => body,
        text: async () => JSON.stringify(body),
      };
    })
  );
}

function renderAt(path, ui_) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>{ui_}</AuthProvider>
    </MemoryRouter>
  );
}

test("US4-AC1 App renders the layout and transactions page at /transactions", async () => {
  stubFetch();
  renderAt("/transactions", <App />);
  expect(
    await screen.findByText(EMPTY, {}, { timeout: 3000 })
  ).toBeInTheDocument();
});

test("US4-AC1 App renders the app shell at /", async () => {
  stubFetch();
  const { container } = renderAt("/", <App />);
  // "/" is the dashboard in the merged app; the shell (header) must render.
  expect(
    await screen.findByText("a@b.co", {}, { timeout: 3000 })
  ).toBeInTheDocument();
  expect(container.querySelector("header")).toBeInTheDocument();
});

test("US4-AC3 Layout renders its children", async () => {
  stubFetch();
  renderAt(
    "/",
    <Layout>
      <p>child</p>
    </Layout>
  );
  expect(await screen.findByText("child")).toBeInTheDocument();
});

test("US4-AC3 ui components render without crashing", () => {
  const { Spinner } = ui;
  const { container } = render(<Spinner label="Loading" />);
  expect(container.querySelector("svg")).toBeInTheDocument();
});

test("US4-AC1 format helpers format dates and amounts", () => {
  expect(fmt.formatDate("2024-05-20")).toMatch(/2024/);
  expect(String(fmt.formatAmount(12.5))).toMatch(/12\.50/);
});
