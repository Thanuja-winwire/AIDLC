import type { Decision, Prisma } from '@prisma/client';
import { notFound } from '../errors';
import type { CriterionUpdate, DecisionDetail, PointType } from '../types';
import { changeDecision, get, requireStatus } from './decisionService';

type Tx = Prisma.TransactionClient;

const requireOpen = (decision: Decision) =>
  requireStatus(decision, 'open', 'Reopen the decision before changing its options or criteria');

async function requireOption(tx: Tx, decisionId: string, optionId: string): Promise<void> {
  const option = await tx.option.findFirst({ where: { id: optionId, decisionId } });
  if (!option) throw notFound('Option');
}

async function requireCriterion(tx: Tx, decisionId: string, criterionId: string): Promise<void> {
  const criterion = await tx.criterion.findFirst({ where: { id: criterionId, decisionId } });
  if (!criterion) throw notFound('Criterion');
}

async function requirePoint(tx: Tx, optionId: string, pointId: string): Promise<void> {
  const point = await tx.point.findFirst({ where: { id: pointId, optionId } });
  if (!point) throw notFound('Pro or con');
}

/** Applies a content change and returns the fresh decision view. */
async function changeContent(
  userId: string,
  decisionId: string,
  work: (tx: Tx, decision: Decision) => Promise<unknown>,
): Promise<DecisionDetail> {
  await changeDecision(userId, decisionId, async (tx, decision) => {
    await work(tx, decision);
  });
  return get(userId, decisionId);
}

export const addOption = (userId: string, decisionId: string, name: string) =>
  changeContent(userId, decisionId, async (tx, decision) => {
    requireOpen(decision);
    await tx.option.create({ data: { decisionId, name } });
  });

export const updateOption = (userId: string, decisionId: string, optionId: string, name: string) =>
  changeContent(userId, decisionId, async (tx, decision) => {
    await requireOption(tx, decisionId, optionId);
    requireOpen(decision);
    await tx.option.update({ where: { id: optionId }, data: { name } });
  });

export const removeOption = (userId: string, decisionId: string, optionId: string) =>
  changeContent(userId, decisionId, async (tx, decision) => {
    await requireOption(tx, decisionId, optionId);
    requireOpen(decision);
    await tx.option.delete({ where: { id: optionId } });
  });

export const addPoint = (
  userId: string,
  decisionId: string,
  optionId: string,
  type: PointType,
  text: string,
) =>
  changeContent(userId, decisionId, async (tx, decision) => {
    await requireOption(tx, decisionId, optionId);
    requireOpen(decision);
    await tx.point.create({ data: { optionId, type, text } });
  });

export const updatePoint = (
  userId: string,
  decisionId: string,
  optionId: string,
  pointId: string,
  text: string,
) =>
  changeContent(userId, decisionId, async (tx, decision) => {
    await requireOption(tx, decisionId, optionId);
    await requirePoint(tx, optionId, pointId);
    requireOpen(decision);
    await tx.point.update({ where: { id: pointId }, data: { text } });
  });

export const removePoint = (userId: string, decisionId: string, optionId: string, pointId: string) =>
  changeContent(userId, decisionId, async (tx, decision) => {
    await requireOption(tx, decisionId, optionId);
    await requirePoint(tx, optionId, pointId);
    requireOpen(decision);
    await tx.point.delete({ where: { id: pointId } });
  });

export const addCriterion = (userId: string, decisionId: string, name: string, weight: number) =>
  changeContent(userId, decisionId, async (tx, decision) => {
    requireOpen(decision);
    await tx.criterion.create({ data: { decisionId, name, weight } });
  });

export const updateCriterion = (
  userId: string,
  decisionId: string,
  criterionId: string,
  input: CriterionUpdate,
) =>
  changeContent(userId, decisionId, async (tx, decision) => {
    await requireCriterion(tx, decisionId, criterionId);
    requireOpen(decision);
    await tx.criterion.update({
      where: { id: criterionId },
      data: { name: input.name, weight: input.weight },
    });
  });

export const removeCriterion = (userId: string, decisionId: string, criterionId: string) =>
  changeContent(userId, decisionId, async (tx, decision) => {
    await requireCriterion(tx, decisionId, criterionId);
    requireOpen(decision);
    await tx.criterion.delete({ where: { id: criterionId } });
  });

export const setRating = (
  userId: string,
  decisionId: string,
  optionId: string,
  criterionId: string,
  value: number,
) =>
  changeContent(userId, decisionId, async (tx, decision) => {
    await requireOption(tx, decisionId, optionId);
    await requireCriterion(tx, decisionId, criterionId);
    requireOpen(decision);
    await tx.rating.upsert({
      where: { optionId_criterionId: { optionId, criterionId } },
      create: { optionId, criterionId, value },
      update: { value },
    });
  });
