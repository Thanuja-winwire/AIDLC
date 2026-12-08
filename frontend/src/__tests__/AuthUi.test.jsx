import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AuthLayout, ErrorAlert, Field, FullPageSpinner } from "../components/AuthUi.jsx";

describe("US-1 auth UI components (AuthUi.jsx)", () => {
  it("US1-AC2 AuthLayout renders title, subtitle, children and footer", () => {
    render(
      <AuthLayout title="Welcome" subtitle="Sub" footer={<span>Foot</span>}>
        <p>Body</p>
      </AuthLayout>
    );
    expect(screen.getByRole("heading", { name: "Welcome" })).toBeInTheDocument();
    expect(screen.getByText("Sub")).toBeInTheDocument();
    expect(screen.getByText("Body")).toBeInTheDocument();
    expect(screen.getByText("Foot")).toBeInTheDocument();
  });

  it("US1-AC3 ErrorAlert shows the message and hides when empty", () => {
    const { rerender } = render(<ErrorAlert message="Invalid email or password." />);
    expect(screen.getByRole("alert")).toHaveTextContent("Invalid email or password.");
    rerender(<ErrorAlert message="" />);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("US1-AC1 Field links its label to the input and shows an error", () => {
    render(
      <Field label="Email" id="e" error="Required">
        <input id="e" />
      </Field>
    );
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByText("Required")).toBeInTheDocument();
  });

  it("US1-AC2 FullPageSpinner exposes a loading status", () => {
    render(<FullPageSpinner />);
    expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
  });
});
