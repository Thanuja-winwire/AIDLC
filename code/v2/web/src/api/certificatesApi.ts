import { request, segment } from './client';
import type { Certificate } from './types';

export const certificatesApi = {
  list: () => request<{ certificates: Certificate[] }>('GET', '/api/me/certificates'),
  /** Used as a link target: the browser downloads the file and sends the session cookie itself. */
  pdfUrl: (certificateId: string) => `/api/certificates/${segment(certificateId)}/pdf`,
};
