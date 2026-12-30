import { useState } from 'react';
import { errorMessage } from '../../api/client';
import type { GapReport, SkillGap } from '../../api/types';
import { LEVEL_LABELS } from '../../api/types';
import { Badge, StatusBadge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { Alert, EmptyState } from '../../ui/States';

interface Props {
  report: GapReport;
  isOwn: boolean;
  /** Given only in a manager's view of a direct report. Resolves when the program is assigned. */
  onAssign?: (programId: number) => Promise<void>;
}

/** Gaps first, then met skills, each by name (WR-20). */
function ordered(skills: SkillGap[]): SkillGap[] {
  return [...skills].sort(
    (a, b) => Number(a.met) - Number(b.met) || a.skill_name.localeCompare(b.skill_name),
  );
}

export function GapReportView({ report, isOwn, onAssign }: Props) {
  const [assigningId, setAssigningId] = useState<number | null>(null);
  const [errors, setErrors] = useState<Record<number, string>>({});

  async function assign(programId: number) {
    if (!onAssign) return;
    setAssigningId(programId);
    setErrors((current) => {
      const { [programId]: _removed, ...rest } = current;
      return rest;
    });
    try {
      await onAssign(programId);
    } catch (failure) {
      setErrors((current) => ({ ...current, [programId]: errorMessage(failure) }));
    } finally {
      setAssigningId(null);
    }
  }

  if (report.state === 'no_job_role') {
    return (
      <Card>
        <EmptyState
          title="No job role yet"
          message={
            isOwn
              ? 'Skill gaps are compared against your job role. An administrator can assign one.'
              : 'There is nothing to compare until a job role is assigned.'
          }
        />
      </Card>
    );
  }
  if (report.state === 'no_required_skills') {
    return (
      <Card>
        <EmptyState
          title="This job role has no required skills yet"
          message="Skill gaps appear once an administrator adds required skills to the job role."
        />
      </Card>
    );
  }

  const metCount = report.skills.filter((skill) => skill.met).length;

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center justify-between gap-3 p-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Job role</p>
          <p className="text-lg font-semibold">{report.employee.job_role_name ?? 'Job role'}</p>
        </div>
        <p className="text-sm font-medium text-slate-600">
          {metCount} of {report.skills.length} requirements met
        </p>
      </Card>

      <ul className="space-y-3">
        {ordered(report.skills).map((skill) => (
          <li key={skill.skill_id}>
            <Card className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-base font-semibold">{skill.skill_name}</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Required: {LEVEL_LABELS[skill.required_level]}
                    <span aria-hidden="true"> · </span>
                    {skill.current_level ? `Current: ${LEVEL_LABELS[skill.current_level]}` : 'Not recorded'}
                  </p>
                </div>
                {skill.met ? (
                  <Badge tone="success">
                    <span aria-hidden="true" className="mr-1">✓</span>Met
                  </Badge>
                ) : (
                  <Badge tone="warning">
                    <span aria-hidden="true" className="mr-1">!</span>Gap
                  </Badge>
                )}
              </div>

              {!skill.met && (
                <div className="mt-4 border-t border-slate-100 pt-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Suggested training</p>
                  {skill.programs.length === 0 ? (
                    <p className="mt-2 text-sm text-slate-500">No training program available</p>
                  ) : (
                    <ul className="mt-2 space-y-2">
                      {skill.programs.map((program) => (
                        <li key={program.id}>
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <span className="text-sm text-slate-700">{program.title}</span>
                            {program.assignment_status ? (
                              <StatusBadge status={program.assignment_status} />
                            ) : onAssign ? (
                              <Button
                                size="sm"
                                variant="secondary"
                                aria-label={`Assign ${program.title} for ${skill.skill_name}`}
                                disabled={assigningId !== null}
                                onClick={() => void assign(program.id)}
                              >
                                Assign
                              </Button>
                            ) : null}
                          </div>
                          {errors[program.id] && (
                            <div className="mt-2">
                              <Alert>{errors[program.id]}</Alert>
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
