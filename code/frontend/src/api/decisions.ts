import { request } from './client';
import type {
  CriterionUpdate,
  DecisionDetail,
  DecisionInput,
  DecisionSummary,
  FinalInput,
  PointType,
  ReviewInput,
} from './types';

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

const BASE = '/api/decisions';
const path = (...segments: string[]) => [BASE, ...segments.map(encodeURIComponent)].join('/');

/** Every endpoint that returns one decision wraps it as `{ decision }`. */
const decisionRequest = async (method: Method, url: string, body?: unknown) =>
  (await request<{ decision: DecisionDetail }>(method, url, body)).decision;

export const listDecisions = async (): Promise<DecisionSummary[]> =>
  (await request<{ decisions: DecisionSummary[] }>('GET', BASE)).decisions;

export const getDecision = (id: string) => decisionRequest('GET', path(id));
export const createDecision = (input: DecisionInput) => decisionRequest('POST', BASE, input);
export const updateDecision = (id: string, input: Partial<DecisionInput>) =>
  decisionRequest('PATCH', path(id), input);
export const deleteDecision = (id: string) => request<void>('DELETE', path(id));

export const addOption = (id: string, name: string) =>
  decisionRequest('POST', path(id, 'options'), { name });
export const updateOption = (id: string, optionId: string, name: string) =>
  decisionRequest('PATCH', path(id, 'options', optionId), { name });
export const removeOption = (id: string, optionId: string) =>
  decisionRequest('DELETE', path(id, 'options', optionId));

export const addPoint = (id: string, optionId: string, type: PointType, text: string) =>
  decisionRequest('POST', path(id, 'options', optionId, 'points'), { type, text });
export const updatePoint = (id: string, optionId: string, pointId: string, text: string) =>
  decisionRequest('PATCH', path(id, 'options', optionId, 'points', pointId), { text });
export const removePoint = (id: string, optionId: string, pointId: string) =>
  decisionRequest('DELETE', path(id, 'options', optionId, 'points', pointId));

export const addCriterion = (id: string, name: string, weight: number) =>
  decisionRequest('POST', path(id, 'criteria'), { name, weight });
export const updateCriterion = (id: string, criterionId: string, input: CriterionUpdate) =>
  decisionRequest('PATCH', path(id, 'criteria', criterionId), input);
export const removeCriterion = (id: string, criterionId: string) =>
  decisionRequest('DELETE', path(id, 'criteria', criterionId));

export const setRating = (id: string, optionId: string, criterionId: string, value: number) =>
  decisionRequest('PUT', path(id, 'options', optionId, 'ratings', criterionId), { value });

export const saveFinalDecision = (id: string, input: FinalInput) =>
  decisionRequest('POST', path(id, 'final'), input);
export const reopenDecision = (id: string) => decisionRequest('POST', path(id, 'reopen'));
export const recordReview = (id: string, input: ReviewInput) =>
  decisionRequest('POST', path(id, 'review'), input);
