import { Award } from "lucide-react";
import { Badge } from "../../components/ui";

// Read-only score and feedback block for a graded submission. Used by the grading page and
// reusable by a student view that has a submission object (score, feedback, graded_at).
export default function GradeResult({ submission }) {
  if (!submission || submission.score == null) {
    return <p className="text-sm text-slate-500">Not graded yet.</p>;
  }
  return (
    <div className="rounded-lg border border-green-200 bg-green-50 p-4" data-testid="grade-result">
      <div className="flex items-center gap-2">
        <Award className="h-5 w-5 text-green-600" aria-hidden="true" />
        <Badge tone="green">Score: {submission.score} / 100</Badge>
      </div>
      {submission.feedback && <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{submission.feedback}</p>}
    </div>
  );
}
