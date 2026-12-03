import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "../src/App.jsx";
import Layout from "../src/components/Layout.jsx";
import * as ui from "../src/components/ui.jsx";
import * as fmt from "../src/utils/format.js";

afterEach(() => vi.unstubAllGlobals());

function stubEmptyFetch() {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => [] })
  );
}

test("US4-AC1 App renders the layout and transactions page at /transactions", async () => {
  stubEmptyFetch();
  render(
    <MemoryRouter initialEntries={["/transactions"]}>
      <App />
    </MemoryRouter>
  );
  expect(await screen.findByText("No transactions yet")).toBeInTheDocument();
});

test("US4-AC1 App renders the transactions page at /", async () => {
  stubEmptyFetch();
  render(
    <MemoryRouter initialEntries={["/"]}>
      <App />
    </MemoryRouter>
  );
  expect(await screen.findByText("No transactions yet")).toBeInTheDocument();
});

test("US4-AC3 Layout renders its children", () => {
  render(
    <MemoryRouter>
      <Layout>
        <p>child</p>
      </Layout>
    </MemoryRouter>
  );
  expect(screen.getByText("child")).toBeInTheDocument();
});

test("US4-AC3 ui components render without crashing", () => {
  const Spinner = ui.Spinner;
  render(<Spinner />);
  expect(screen.getByRole("status")).toBeInTheDocument();
});

test("US4-AC1 format helpers format dates and amounts", () => {
  expect(fmt.formatDate("2024-05-20")).toMatch(/2024/);
  const amountFn = fmt.formatAmount || fmt.formatCurrency;
  expect(String(amountFn(12.5))).toMatch(/12\.50/);
});
