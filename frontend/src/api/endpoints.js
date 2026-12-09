import { request, requestBlob } from "./client";

export const getMyCertificates = () => request("/certificates/me");
export const downloadCertificatePdf = (id) => requestBlob(`/certificates/${id}/pdf`);
