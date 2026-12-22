import { ApiError, request, segment } from './client';
import type { VerifiedCertificate } from './types';

export const verifyApi = {
  async lookup(number: string): Promise<{ certificate: VerifiedCertificate }> {
    // "." and ".." would be read as parts of the address and reach a different API path.
    if (number === '.' || number === '..') {
      throw new ApiError(404, 'NOT_FOUND', 'Certificate not found.');
    }
    return request('GET', `/api/verify/${segment(number)}`);
  },
};
