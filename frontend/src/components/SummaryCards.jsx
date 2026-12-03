import { CalendarDays, Wallet } from "lucide-react";

import { formatCurrency } from "../utils/format.js";
import { Card } from "./ui.jsx";

function StatCard({ icon: Icon, label, value, tone }) {
  return (
    <Card className="flex items-center gap-4 p-5">
      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${tone}`}>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <p className="mt-0.5 text-2xl font-bold tabular-nums tracking-tight text-slate-900">{value}</p>
      </div>
    </Card>
  );
}

export default function SummaryCards({ totalAllTime, totalThisMonth }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <StatCard
        icon={Wallet}
        label="Total spent"
        value={formatCurrency(totalAllTime)}
        tone="bg-indigo-50 text-indigo-600"
      />
      <StatCard
        icon={CalendarDays}
        label="This month"
        value={formatCurrency(totalThisMonth)}
        tone="bg-emerald-50 text-emerald-600"
      />
    </div>
  );
}
