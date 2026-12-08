const STYLES = {
  Placed: "bg-blue-50 text-blue-700 ring-blue-600/20",
  "Picked Up": "bg-amber-50 text-amber-700 ring-amber-600/20",
  Processing: "bg-amber-50 text-amber-700 ring-amber-600/20",
  Ready: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
  "Out for Delivery": "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
  Delivered: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  Cancelled: "bg-red-50 text-red-700 ring-red-600/20",
  Unpaid: "bg-red-50 text-red-700 ring-red-600/20",
  Partial: "bg-amber-50 text-amber-700 ring-amber-600/20",
  Paid: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
};

export default function StatusBadge({ status }) {
  const style = STYLES[status] || "bg-slate-100 text-slate-700 ring-slate-500/20";
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${style}`}>
      {status}
    </span>
  );
}
