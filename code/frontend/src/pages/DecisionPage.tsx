import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ComparisonView } from '../components/decision/ComparisonView';
import { CriteriaRatingsEditor } from '../components/decision/CriteriaRatingsEditor';
import { DecidePanel } from '../components/decision/DecidePanel';
import { DecisionHeader } from '../components/decision/DecisionHeader';
import { OptionsEditor } from '../components/decision/OptionsEditor';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Skeleton } from '../components/ui/Skeleton';
import { Tabs, type Tab } from '../components/ui/Tabs';
import { useDecision } from '../hooks/useDecision';

type TabId = 'options' | 'scoring' | 'compare' | 'decide';

const tabs: Tab<TabId>[] = [
  { id: 'options', label: 'Options' },
  { id: 'scoring', label: 'Scoring' },
  { id: 'compare', label: 'Compare' },
  { id: 'decide', label: 'Decide' },
];

export function DecisionPage() {
  const { id = '' } = useParams();
  // A new id gets fresh state, so one decision is never shown under another's address.
  return <DecisionView key={id} id={id} />;
}

function DecisionView({ id }: { id: string }) {
  const { decision, error, missing, reload, mutate } = useDecision(id);
  const [params, setParams] = useSearchParams();
  const active = tabs.find((tab) => tab.id === params.get('tab'))?.id ?? 'options';

  if (missing) {
    return (
      <EmptyState
        title="Decision not found"
        description="It may have been deleted."
        action={
          <Link to="/" className="text-sm font-semibold text-brand-700 hover:underline">
            Back to your decisions
          </Link>
        }
      />
    );
  }

  const loadError = error && (
    <Alert tone="error" title="Could not load this decision">
      <p>{error}</p>
      <Button variant="secondary" size="sm" className="mt-3" onClick={reload}>
        Try again
      </Button>
    </Alert>
  );

  if (!decision) return loadError || <Skeleton label="Loading decision" lines={4} />;

  const locked = decision.status !== 'open';

  return (
    <div className="space-y-6">
      <Link to="/" className="text-sm font-medium text-slate-500 hover:text-slate-900">
        ← All decisions
      </Link>
      {loadError}
      <DecisionHeader decision={decision} mutate={mutate} />
      <Tabs label="Decision steps" tabs={tabs} active={active} onChange={(tab) => setParams({ tab }, { replace: true })}>
        {locked && (active === 'options' || active === 'scoring') && (
          <div className="mb-4">
            <Alert tone="info">
              {decision.status === 'decided'
                ? 'Locked because a final decision is saved. Reopen it on the Decide tab to make changes.'
                : 'Locked because the outcome has been reviewed.'}
            </Alert>
          </div>
        )}
        {active === 'options' && <OptionsEditor decision={decision} mutate={mutate} />}
        {active === 'scoring' && <CriteriaRatingsEditor decision={decision} mutate={mutate} />}
        {active === 'compare' && (
          <ComparisonView
            criteria={decision.criteria}
            options={decision.options}
            chosenOptionId={decision.final?.chosenOptionId}
          />
        )}
        {active === 'decide' && <DecidePanel decision={decision} mutate={mutate} />}
      </Tabs>
    </div>
  );
}
