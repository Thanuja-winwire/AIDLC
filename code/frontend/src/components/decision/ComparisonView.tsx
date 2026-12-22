import type { Criterion, OptionView, PointType } from '../../api/types';
import { Badge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';

type Props = { criteria: Criterion[]; options: OptionView[]; chosenOptionId?: string };

const rowHeading = 'sticky left-0 z-10 w-32 min-w-32 bg-white p-3 text-left align-top font-semibold text-slate-700';

export function ComparisonView({ criteria, options, chosenOptionId }: Props) {
  if (options.length === 0 || criteria.length === 0) {
    const missing = [options.length === 0 && 'options', criteria.length === 0 && 'criteria'].filter(Boolean).join(' and ');
    return (
      <EmptyState
        title="Nothing to compare yet"
        description={`This decision has no ${missing}. Add options on the Options tab and weighted criteria on the Scoring tab.`}
      />
    );
  }

  const highlight = (option: OptionView) => (option.isHighest ? 'bg-emerald-50' : '');

  const pointRow = (type: PointType, label: string) => (
    <tr className="border-t border-slate-100">
      <th scope="row" className={rowHeading}>
        {label}
      </th>
      {options.map((option) => {
        const points = option.points.filter((point) => point.type === type);
        return (
          <td key={option.id} className={`p-3 align-top ${highlight(option)}`}>
            {points.length === 0 ? (
              <span className="text-slate-400">None</span>
            ) : (
              <ul className="list-disc space-y-1 pl-4">
                {points.map((point) => (
                  <li key={point.id}>{point.text}</li>
                ))}
              </ul>
            )}
          </td>
        );
      })}
    </tr>
  );

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-card">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            <th scope="col" className={rowHeading}>
              <span className="sr-only">Criterion</span>
            </th>
            {options.map((option) => (
              <th key={option.id} scope="col" className={`min-w-44 break-words p-3 text-left align-top ${highlight(option)}`}>
                <span className="block text-base text-slate-900">{option.name}</span>
                <span className="mt-1 flex flex-wrap gap-1">
                  {option.isHighest && <Badge tone="success">Highest score</Badge>}
                  {!option.complete && <Badge tone="warning">Incomplete</Badge>}
                  {option.id === chosenOptionId && <Badge tone="info">Your choice</Badge>}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {criteria.map((criterion) => (
            <tr key={criterion.id} className="border-t border-slate-100">
              <th scope="row" className={rowHeading}>
                {criterion.name}
                <span className="block text-xs font-normal text-slate-500">Weight {criterion.weight}</span>
              </th>
              {options.map((option) => (
                <td key={option.id} className={`p-3 align-top ${highlight(option)}`}>
                  {option.ratings[criterion.id] ?? <span className="text-slate-400">Not rated</span>}
                </td>
              ))}
            </tr>
          ))}
          <tr className="border-t-2 border-slate-300">
            <th scope="row" className={rowHeading}>
              Total score
            </th>
            {options.map((option) => (
              <td key={option.id} className={`p-3 align-top ${highlight(option)}`}>
                <span className="text-xl font-bold text-slate-900">{option.total}</span>
                {option.percentage !== null ? (
                  <>
                    <span className="ml-2 text-slate-500">{option.percentage}%</span>
                    <span aria-hidden="true" className="mt-2 block h-1.5 overflow-hidden rounded-full bg-slate-200">
                      <span className="block h-full rounded-full bg-brand-500" style={{ width: `${option.percentage}%` }} />
                    </span>
                  </>
                ) : (
                  <span className="ml-2 text-slate-500">so far</span>
                )}
              </td>
            ))}
          </tr>
          {pointRow('pro', 'Pros')}
          {pointRow('con', 'Cons')}
        </tbody>
      </table>
    </div>
  );
}
