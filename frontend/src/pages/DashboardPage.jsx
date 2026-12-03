import { useEffect, useState } from "react";

import CategoryPieChart from "../components/CategoryPieChart.jsx";
import MonthlyBarChart from "../components/MonthlyBarChart.jsx";

export default function DashboardPage() {
  // Bumping this key makes the charts refetch. It changes whenever the user
  // returns to the tab, so expenses added, edited or deleted elsewhere show up.
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") setRefreshKey((k) => k + 1);
    };
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h1>
        <p className="mt-1 text-slate-500">See where your money goes and how it changes over time.</p>
      </div>
      <section aria-label="Spending charts" className="grid gap-6 lg:grid-cols-2">
        <CategoryPieChart refreshKey={refreshKey} />
        <MonthlyBarChart refreshKey={refreshKey} />
      </section>
    </div>
  );
}
