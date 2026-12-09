import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/api/endpoints", () => ({
  getMyCertificates: vi.fn(),
  downloadCertificatePdf: vi.fn(),
}));

import { downloadCertificatePdf, getMyCertificates } from "../src/api/endpoints";
import Certificates from "../src/pages/learner/Certificates";

const CERT = {
  id: 7,
  certificate_code: "CERT-ABC123",
  course_id: 1,
  course_title: "Python Basics",
  learner_name: "Lena Learner",
  issued_at: "2024-05-01T10:00:00Z",
};

describe("Certificates page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    URL.createObjectURL = vi.fn(() => "blob:fake");
    URL.revokeObjectURL = vi.fn();
  });

  it("lists earned certificates", async () => {
    getMyCertificates.mockResolvedValue([CERT]);
    render(<Certificates />);
    expect(await screen.findByText("Python Basics")).toBeInTheDocument();
    expect(screen.getByText("CERT-ABC123")).toBeInTheDocument();
  });

  it("shows an empty state", async () => {
    getMyCertificates.mockResolvedValue([]);
    render(<Certificates />);
    expect(await screen.findByText("No certificates yet")).toBeInTheDocument();
  });

  it("shows an error state", async () => {
    getMyCertificates.mockRejectedValue(new Error("boom"));
    render(<Certificates />);
    expect(await screen.findByText("boom")).toBeInTheDocument();
  });

  it("requests the PDF when download is clicked", async () => {
    getMyCertificates.mockResolvedValue([CERT]);
    downloadCertificatePdf.mockResolvedValue(new Blob(["%PDF"]));
    render(<Certificates />);
    await userEvent.click(await screen.findByRole("button", { name: /download pdf/i }));
    await waitFor(() => expect(downloadCertificatePdf).toHaveBeenCalledWith(7));
  });
});
