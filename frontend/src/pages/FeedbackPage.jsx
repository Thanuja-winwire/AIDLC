import { AlertCircle, MessageSquare, Star } from "lucide-react";
import { useFeedback } from "../hooks/useFeedback";

function Stars({ rating }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={14}
          className={n <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300"}
        />
      ))}
    </span>
  );
}

export default function FeedbackPage() {
  const { data, isLoading, isError, error, refetch } = useFeedback();

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Customer feedback</h1>
      <p className="mt-1 text-sm text-slate-500">Ratings and comments from delivered orders.</p>

      {isLoading && (
        <div role="status" aria-label="Loading feedback" className="mt-8 space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-12 animate-pulse rounded-lg bg-slate-200" />
          ))}
        </div>
      )}

      {isError && (
        <div role="alert" className="mt-8 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
          <AlertCircle size={20} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-medium">Could not load feedback</p>
            <p className="text-sm">{error?.message}</p>
            <button
              onClick={() => refetch()}
              className="mt-2 rounded-md bg-red-600 px-3 py-1 text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {data && data.length === 0 && (
        <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <MessageSquare className="mx-auto text-slate-400" size={28} />
          <p className="mt-3 font-medium">No feedback yet</p>
          <p className="text-sm text-slate-500">Feedback appears here after customers rate delivered orders.</p>
        </div>
      )}

      {data && data.length > 0 && (
        <div className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Rating</th>
                <th className="px-4 py-3 font-medium">Comment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((f) => (
                <tr key={f.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium">{f.order_reference}</td>
                  <td className="px-4 py-3">
                    <Stars rating={f.rating} />
                  </td>
                  <td className="px-4 py-3 text-slate-600">{f.comment || <span className="text-slate-400">No comment</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
