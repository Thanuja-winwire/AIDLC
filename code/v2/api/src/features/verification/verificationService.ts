import { errors } from '../../errors';
import type { VerifiedCertificate } from '../../types';
import type { CertificateRepository } from '../certificates/certificateRepository';

// Matched before upper-casing, so that no other character can turn into a valid one.
const CERTIFICATE_NUMBER = /^MLP-\d{4}-[2-9A-HJ-NP-Z]{8}$/i;

interface Dependencies {
  certificates: Pick<CertificateRepository, 'findByNumber'>;
}

/** Public certificate lookup. It only reads: it never issues or changes a certificate. */
export function createVerificationService({ certificates }: Dependencies) {
  return {
    async verify(input: string): Promise<VerifiedCertificate> {
      const number = input.trim();
      if (!CERTIFICATE_NUMBER.test(number)) throw errors.notFound('Certificate');

      const record = await certificates.findByNumber(number.toUpperCase());
      if (!record) throw errors.notFound('Certificate');

      // Listed one by one so that no other stored field can reach a visitor.
      return {
        number: record.number,
        learnerName: record.learnerName,
        courseTitle: record.courseTitle,
        completedAt: record.completedAt.toISOString(),
      };
    },
  };
}

export type VerificationService = ReturnType<typeof createVerificationService>;
