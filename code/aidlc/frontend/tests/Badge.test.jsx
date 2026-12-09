import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Badge from "../src/components/ui/Badge.jsx";

describe("Badge (US-5)", () => {
  it("renders children with the default neutral tone", () => {
    render(<Badge>Draft</Badge>);
    const el = screen.getByText("Draft");
    expect(el.className).toContain("bg-slate-100");
  });

  it("applies the success tone", () => {
    render(<Badge tone="success">Done</Badge>);
    expect(screen.getByText("Done").className).toContain("bg-emerald-50");
  });
});
