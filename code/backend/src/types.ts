export type User = { id: string; email: string };
export type Status = 'open' | 'decided' | 'reviewed';
export type ReviewState = 'none' | 'due' | 'overdue';
export type PointType = 'pro' | 'con';

export type DecisionSummary = {
  id: string;
  title: string;
  status: Status;
  reviewDate: string | null;
  reviewState: ReviewState;
  updatedAt: string;
};

export type Point = { id: string; type: PointType; text: string };
export type Criterion = { id: string; name: string; weight: number };

export type OptionView = {
  id: string;
  name: string;
  points: Point[];
  /** Keyed by criterion id */
  ratings: Record<string, number>;
  total: number;
  percentage: number | null;
  complete: boolean;
  isHighest: boolean;
};

export type Snapshot = { criteria: Criterion[]; options: OptionView[] };

export type FinalRecord = {
  chosenOptionId: string;
  rationale: string | null;
  reviewDate: string;
  decidedAt: string;
  snapshot: Snapshot;
};

export type Review = {
  outcome: string;
  successRating: number;
  lessons: string | null;
  reviewedAt: string;
};

export type DecisionDetail = DecisionSummary & {
  description: string | null;
  criteria: Criterion[];
  options: OptionView[];
  final: FinalRecord | null;
  review: Review | null;
};

export type DecisionInput = { title: string; description?: string | null };
export type CriterionUpdate = { name?: string; weight?: number };
export type FinalInput = { optionId: string; rationale?: string | null; reviewDate: string };
export type ReviewInput = { outcome: string; successRating: number; lessons?: string | null };

export type SessionResult = { user: User; token: string; expiresAt: Date };
