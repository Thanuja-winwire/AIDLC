import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import PaymentForm from "../components/PaymentForm";

function renderForm(props = {}) {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <PaymentForm orderId={7} {...props} />
    </QueryClientProvider>,
  );
}

const jsonResponse = (body, status = 200) =>
  Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) });

afterEach(() => vi.restoreAllMocks());

describe("PaymentForm", () => {
  it("rejects an empty or non-positive amount without calling the API", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch");
    renderForm();
    await userEvent.type(screen.getByLabelText(/amount/i), "0");
    await userEvent.click(screen.getByRole("button", { name: /record payment/i }));
    expect(screen.getByRole("alert")).toHaveTextContent(/greater than 0/i);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("submits the payment and shows the resulting payment status", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockReturnValue(
      jsonResponse({ payment: { id: 1 }, amount_paid: 200, balance: 300, payment_status: "Partially Paid" }, 201),
    );
    renderForm();
    await userEvent.type(screen.getByLabelText(/amount/i), "200");
    await userEvent.selectOptions(screen.getByLabelText(/method/i), "upi");
    await userEvent.click(screen.getByRole("button", { name: /record payment/i }));

    expect(await screen.findByText("Partially Paid")).toBeInTheDocument();
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/orders/7/payments");
    expect(JSON.parse(options.body)).toEqual({ amount: 200, method: "upi", reference: null });
  });

  it("shows the server error message", async () => {
    vi.spyOn(globalThis, "fetch").mockReturnValue(jsonResponse({ detail: "Cannot record a payment on a cancelled order" }, 409));
    renderForm();
    await userEvent.type(screen.getByLabelText(/amount/i), "10");
    await userEvent.click(screen.getByRole("button", { name: /record payment/i }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(/cancelled order/i));
  });

  it("disables the form for a cancelled order", () => {
    renderForm({ disabled: true });
    expect(screen.getByRole("button", { name: /record payment/i })).toBeDisabled();
  });
});
