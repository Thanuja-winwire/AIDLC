import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import client from "../src/api/client";
import VerifyCertificate from "../src/pages/VerifyCertificate";
import Certificates from "../src/pages/student/Certificates";

vi.mock("../src/api/client", () => ({
  default: { get: vi.fn(), post: vi.fn() },
  TOKEN_KEY: "lms_token",
  errorMessage: () => "Could not load your certificates.",
}));

beforeEach(() => vi.clearAllMocks());

describe("US11-AC2: Certificates page", () => {
  it("US11-AC2: lists certificates with ID and download button", async () => {
    client.get.mockResolvedValue({
      data: [{ code: "ABC123", course_id: 1, course_title: "Intro to Math", issued_at: "2024-05-01T00:00:00" }],
    });
    render(<Certificates />);
    await waitFor(() => expect(screen.getByText("Intro to Math")).toBeInTheDocument());
    expect(screen.getByTestId("certificate-code")).toHaveTextContent("ABC123");
    expect(screen.getByTestId("certificate-download-button")).toBeInTheDocument();
  });

  it("US11-AC2: downloads the stored PDF through the API", async () => {
    client.get.mockImplementation((url) =>
      Promise.resolve(
        url === "/certificates/me"
          ? { data: [{ code: "ABC123", course_id: 1, course_title: "Intro", issued_at: null }] }
          : { data: new Blob(["%PDF"]) }
      )
    );
    URL.createObjectURL = vi.fn(() => "blob:x");
    URL.revokeObjectURL = vi.fn();
    render(<Certificates />);
    await userEvent.click(await screen.findByTestId("certificate-download-button"));
    await waitFor(() => expect(client.get).toHaveBeenCalledWith("/certificates/ABC123/download", { responseType: "blob" }));
  });

  it("shows an empty state when there are none", async () => {
    client.get.mockResolvedValue({ data: [] });
    render(<Certificates />);
    await waitFor(() => expect(screen.getByText("No certificates yet")).toBeInTheDocument());
  });

  it("shows an error with retry", async () => {
    client.get.mockRejectedValue(new Error("boom"));
    render(<Certificates />);
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Could not load your certificates."));
  });
});

function renderVerify(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/verify/:code?" element={<VerifyCertificate />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("US11-AC3: VerifyCertificate page", () => {
  it("US11-AC3: shows the name, course and date for a valid ID", async () => {
    client.get.mockResolvedValue({
      data: { valid: true, student_name: "Ada Lovelace", course_title: "Intro to Math", issued_at: "2024-05-01T00:00:00" },
    });
    renderVerify("/verify/ABC123");
    await waitFor(() => expect(screen.getByTestId("verify-result")).toHaveTextContent("Ada Lovelace"));
    expect(screen.getByTestId("verify-result")).toHaveTextContent("Intro to Math");
  });

  it("US11-AC3: shows a not-found state for an unknown ID", async () => {
    client.get.mockRejectedValue({ response: { status: 404 } });
    renderVerify("/verify/NOPE");
    await waitFor(() => expect(screen.getByTestId("verify-notfound")).toBeInTheDocument());
  });

  it("shows a generic error for other failures", async () => {
    client.get.mockRejectedValue({ response: { status: 500 } });
    renderVerify("/verify/X");
    await waitFor(() => expect(screen.getByRole("alert")).toBeInTheDocument());
  });

  it("lets the user enter an ID and verify it", async () => {
    client.get.mockResolvedValue({
      data: { valid: true, student_name: "Bo", course_title: "C", issued_at: null },
    });
    renderVerify("/verify");
    await userEvent.type(screen.getByTestId("verify-code-input"), "ZZ9");
    await userEvent.click(screen.getByTestId("verify-submit-button"));
    await waitFor(() => expect(client.get).toHaveBeenCalledWith("/certificates/verify/ZZ9"));
    await waitFor(() => expect(screen.getByTestId("verify-result")).toBeInTheDocument());
  });
});
