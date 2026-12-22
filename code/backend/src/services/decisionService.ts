import type { Decision, Prisma } from '@prisma/client';
import { prisma } from '../db';
import { invalidStatus, notFound } from '../errors';
import type {
  Criterion,
  DecisionDetail,
  DecisionInput,
  DecisionSummary,
  FinalRecord,
  PointType,
  Snapshot,
  Status,
} from '../types';
import { localToday, reviewState } from './reviewState';
import { scoreOptions } from './scoring';

const inOrderAdded = [{ createdAt: 'asc' as const }, { id: 'asc' as const }];

export const detailInclude = {
  criteria: { orderBy: inOrderAdded },
  options: {
    orderBy: inOrderAdded,
    include: { points: { orderBy: inOrderAdded }, ratings: true },
  },
  finalRecord: true,
  review: true,
} satisfies Prisma.DecisionInclude;

type DetailRecord = Prisma.DecisionGetPayload<{ include: typeof detailInclude }>;

function toSummary(
  decision: Decision & { finalRecord: { reviewDate: string } | null },
): DecisionSummary {
  const status = decision.status as Status;
  const reviewDate = decision.finalRecord?.reviewDate ?? null;
  return {
    id: decision.id,
    title: decision.title,
    status,
    reviewDate,
    reviewState: reviewState(status, reviewDate, localToday()),
    updatedAt: decision.updatedAt.toISOString(),
  };
}

export function toDetail(record: DetailRecord): DecisionDetail {
  const criteria: Criterion[] = record.criteria.map(({ id, name, weight }) => ({ id, name, weight }));
  const options = record.options.map((option) => ({
    id: option.id,
    name: option.name,
    points: option.points.map((point) => ({
      id: point.id,
      type: point.type as PointType,
      text: point.text,
    })),
    ratings: Object.fromEntries(option.ratings.map((rating) => [rating.criterionId, rating.value])),
  }));
  const scores = scoreOptions(criteria, options);

  const final: FinalRecord | null = record.finalRecord && {
    chosenOptionId: record.finalRecord.chosenOptionId,
    rationale: record.finalRecord.rationale,
    reviewDate: record.finalRecord.reviewDate,
    decidedAt: record.finalRecord.decidedAt.toISOString(),
    snapshot: JSON.parse(record.finalRecord.snapshot) as Snapshot,
  };

  return {
    ...toSummary(record),
    description: record.description,
    criteria,
    // scoreOptions returns one score per option, in the same order.
    options: options.map((option, index) => ({ ...option, ...scores[index] })),
    final,
    review: record.review && {
      outcome: record.review.outcome,
      successRating: record.review.successRating,
      lessons: record.review.lessons,
      reviewedAt: record.review.reviewedAt.toISOString(),
    },
  };
}

export async function list(userId: string): Promise<DecisionSummary[]> {
  const decisions = await prisma.decision.findMany({
    where: { userId },
    include: { finalRecord: { select: { reviewDate: true } } },
    orderBy: { updatedAt: 'desc' },
  });
  return decisions.map(toSummary);
}

export async function get(userId: string, decisionId: string): Promise<DecisionDetail> {
  const record = await prisma.decision.findFirst({
    where: { id: decisionId, userId },
    include: detailInclude,
  });
  if (!record) throw notFound();
  return toDetail(record);
}

export async function create(userId: string, input: DecisionInput): Promise<DecisionDetail> {
  const record = await prisma.decision.create({
    data: { userId, title: input.title, description: input.description },
    include: detailInclude,
  });
  return toDetail(record);
}

/**
 * Runs a change to one of the user's decisions in a transaction. The first
 * statement is a write, which takes SQLite's write lock so that two requests
 * cannot both pass a status check. Anything thrown rolls everything back,
 * including the new `updatedAt`.
 */
export async function changeDecision(
  userId: string,
  decisionId: string,
  work: (tx: Prisma.TransactionClient, decision: Decision) => Promise<void>,
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const { count } = await tx.decision.updateMany({
      where: { id: decisionId, userId },
      data: { updatedAt: new Date() },
    });
    if (count === 0) throw notFound();
    const decision = await tx.decision.findUniqueOrThrow({ where: { id: decisionId } });
    await work(tx, decision);
  });
}

export function requireStatus(decision: Decision, status: Status, message: string): void {
  if (decision.status !== status) throw invalidStatus(message);
}

export async function update(
  userId: string,
  decisionId: string,
  input: Partial<DecisionInput>,
): Promise<DecisionDetail> {
  await changeDecision(userId, decisionId, async (tx) => {
    await tx.decision.update({
      where: { id: decisionId },
      data: { title: input.title, description: input.description },
    });
  });
  return get(userId, decisionId);
}

export async function remove(userId: string, decisionId: string): Promise<void> {
  const { count } = await prisma.decision.deleteMany({ where: { id: decisionId, userId } });
  if (count === 0) throw notFound();
}
