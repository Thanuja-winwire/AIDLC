import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AuthLayout, ErrorAlert, Field, FullPageSpinner, Spinner } from "../components/Layout.jsx";

describe("Layout components", () => {
  it("renders AuthLayout with title, subtitle, children and footer", () => {
    render(
      <AuthLayout title="Sign in" subtitle="Welcome back" footer={<span>Need an account?</span>}>
        <p>child</p>
      </AuthLayout>
    );
    expect(screen.getByRole("heading", { name: "Sign in" })).toBeInTheDocument();
    expect(screen.getByText("Welcome back")).toBeInTheDocument();
    expect(screen.getByText("child")).toBeInTheDocument();
    expect(screen.getByText("Need an account?")).toBeInTheDocument();
  });

  it("renders AuthLayout without optional subtitle and footer", () => {
    render(<AuthLayout title="Only title">x</AuthLayout>);
    expect(screen.getByRole("heading", { name: "Only title" })).toBeInTheDocument();
  });

  it("renders an alert only when there is a message", () => {
    const { rerender } = render(<ErrorAlert message="" />);
    expect(screen.queryByRole("alert")).toBeNull();
    rerender(<ErrorAlert message="Boom" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Boom");
  });

  it("renders Field with label and error", () => {
    render(
      <Field label="Email" id="email" error="Required">
        <input id="email" />
      </Field>
    );
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByText("Required")).toBeInTheDocument();
  });

  it("renders Field without error", () => {
    render(
      <Field label="Name" id="name">
        <input id="name" />
      </Field>
    );
    expect(screen.getByLabelText("Name")).toBeInTheDocument();
  });

  it("renders spinners", () => {
    const { container } = render(<Spinner />);
    expect(container.querySelector("svg")).not.toBeNull();
    render(<FullPageSpinner />);
    expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
  });
});
