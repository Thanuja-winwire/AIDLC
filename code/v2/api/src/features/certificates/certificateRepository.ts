import { Db, isUniqueViolation } from '../../db';

export interface NewCertificate {
  learnerId: string;
  courseId: string;
  number: string;
  learnerName: string;
  courseTitle: string;
}

export interface CertificateRecord extends NewCertificate {
  id: string;
  completedAt: Date;
}

export interface CertificateRepository {
  find(learnerId: string, courseId: string): Promise<CertificateRecord | null>;
  findOwned(certificateId: string, learnerId: string): Promise<CertificateRecord | null>;
  /** Exact match on the whole certificate number. */
  findByNumber(number: string): Promise<CertificateRecord | null>;
  /** Newest first. */
  listByLearner(learnerId: string): Promise<CertificateRecord[]>;
  /**
   * Returns the new certificate, or the existing one if another request issued it first.
   * Returns null if the number is already taken, so the caller can generate another.
   */
  create(certificate: NewCertificate): Promise<CertificateRecord | null>;
}

export function createCertificateRepository(db: Db): CertificateRepository {
  const find = (learnerId: string, courseId: string) =>
    db.certificate.findUnique({ where: { learnerId_courseId: { learnerId, courseId } } });

  return {
    find,

    findOwned: (certificateId, learnerId) =>
      db.certificate.findFirst({ where: { id: certificateId, learnerId } }),

    findByNumber: (number) => db.certificate.findUnique({ where: { number } }),

    listByLearner: (learnerId) =>
      db.certificate.findMany({ where: { learnerId }, orderBy: { completedAt: 'desc' } }),

    async create(certificate) {
      try {
        return await db.certificate.create({ data: certificate });
      } catch (error) {
        if (!isUniqueViolation(error)) throw error;
        return find(certificate.learnerId, certificate.courseId);
      }
    },
  };
}
