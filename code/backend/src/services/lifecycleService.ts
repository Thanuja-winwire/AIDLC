import { validationError } from '../errors';
import type { DecisionDetail, FinalInput, ReviewInput, Snapshot } from '../types';
import { changeDecision, detailInclude, get, requireStatus, toDetail } from './decisionService';

export async function decide(
  userId: string,
  decisionId: string,
  input: FinalInput,
): Promise<DecisionDetail> {
  await changeDecision(userId, decisionId, async (tx, decision) => {
    requireStatus(decision, 'open', 'A final decision has already been saved');

    const record = await tx.decision.findUniqueOrThrow({
      where: { id: decisionId },
      include: detailInclude,
    });
    const { criteria, options } = toDetail(record);
    if (!options.some((option) => option.id === input.optionId)) {
      const message = 'Choose an option from this decision';
      throw validationError(message, { optionId: message });
    }

    const snapshot: Snapshot = { criteria, options };
    await tx.finalRecord.create({
      data: {
        decisionId,
        chosenOptionId: input.optionId,
        rationale: input.rationale,
        reviewDate: input.reviewDate,
        snapshot: JSON.stringify(snapshot),
      },
    });
    await tx.decision.update({ where: { id: decisionId }, data: { status: 'decided' } });
  });
  return get(userId, decisionId);
}

export async function reopen(userId: string, decisionId: string): Promise<DecisionDetail> {
  await changeDecision(userId, decisionId, async (tx, decision) => {
    requireStatus(decision, 'decided', 'Only a decided decision can be reopened');
    await tx.finalRecord.delete({ where: { decisionId } });
    await tx.decision.update({ where: { id: decisionId }, data: { status: 'open' } });
  });
  return get(userId, decisionId);
}

export async function recordReview(
  userId: string,
  decisionId: string,
  input: ReviewInput,
): Promise<DecisionDetail> {
  await changeDecision(userId, decisionId, async (tx, decision) => {
    requireStatus(decision, 'decided', 'An outcome can only be recorded for a decided decision');
    await tx.review.create({
      data: {
        decisionId,
        outcome: input.outcome,
        successRating: input.successRating,
        lessons: input.lessons,
      },
    });
    await tx.decision.update({ where: { id: decisionId }, data: { status: 'reviewed' } });
  });
  return get(userId, decisionId);
}
