import { createElement as h } from "react";
import { AlertCircle, MessageSquare, Star } from "lucide-react";
import { useFeedback } from "../hooks/useFeedback";

const STAR_VALUES = [1, 2, 3, 4, 5];
const SKELETON_ROWS = [1, 2, 3, 4];

function Stars(props) {
  const rating = props.rating;
  const label = String(rating) + " out of 5";
  const stars = STAR_VALUES.map(function (n) {
    const cls = n <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300";
    return h(Star, { key: n, size: 14, className: cls });
  });
  return h("span", { className: "inline-flex items-center gap-0.5", "aria-label": label }, stars);
}

function FeedbackRow(props) {
  const item = props.item;
  const comment = item.comment
    ? item.comment
    : h("span", { className: "text-slate-400" }, "No comment");
  return h(
    "tr",
    { className: "hover:bg-slate-50" },
    h("td", { className: "px-4 py-3 font-medium" }, item.order_reference),
    h("td", { className: "px-4 py-3" }, h(Stars, { rating: item.rating })),
    h("td", { className: "px-4 py-3 text-slate-600" }, comment)
  );
}

function LoadingState() {
  const rows = SKELETON_ROWS.map(function (i) {
    return h("div", { key: i, className: "h-12 animate-pulse rounded-lg bg-slate-200" });
  });
  return h(
    "div",
    { role: "status", "aria-label": "Loading feedback", className: "mt-8 space-y-3" },
    rows
  );
}

function ErrorState(props) {
  const message = props.error ? props.error.message : "";
  return h(
    "div",
    {
      role: "alert",
      className:
        "mt-8 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800",
    },
    h(AlertCircle, { size: 20, className: "mt-0.5 shrink-0" }),
    h(
      "div",
      null,
      h("p", { className: "font-medium" }, "Could not load feedback"),
      h("p", { className: "text-sm" }, message),
      h(
        "button",
        {
          onClick: props.onRetry,
          className:
            "mt-2 rounded-md bg-red-600 px-3 py-1 text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500",
        },
        "Try again"
      )
    )
  );
}

function EmptyState() {
  return h(
    "div",
    {
      className:
        "mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center",
    },
    h(MessageSquare, { className: "mx-auto text-slate-400", size: 28 }),
    h("p", { className: "mt-3 font-medium" }, "No feedback yet"),
    h(
      "p",
      { className: "text-sm text-slate-500" },
      "Feedback appears here after customers rate delivered orders."
    )
  );
}

function FeedbackTable(props) {
  const rows = props.items.map(function (f) {
    return h(FeedbackRow, { key: f.id, item: f });
  });
  const headCell = "px-4 py-3 font-medium";
  return h(
    "div",
    { className: "mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm" },
    h(
      "table",
      { className: "w-full text-left text-sm" },
      h(
        "thead",
        { className: "bg-slate-50 text-xs uppercase tracking-wide text-slate-500" },
        h(
          "tr",
          null,
          h("th", { className: headCell }, "Order"),
          h("th", { className: headCell }, "Rating"),
          h("th", { className: headCell }, "Comment")
        )
      ),
      h("tbody", { className: "divide-y divide-slate-100" }, rows)
    )
  );
}

export default function FeedbackPage() {
  const result = useFeedback();
  const data = result.data;
  const hasData = Array.isArray(data);
  const retry = function () {
    void result.refetch();
  };

  return h(
    "div",
    null,
    h("h1", { className: "text-2xl font-semibold tracking-tight" }, "Customer feedback"),
    h(
      "p",
      { className: "mt-1 text-sm text-slate-500" },
      "Ratings and comments from delivered orders."
    ),
    result.isLoading ? h(LoadingState) : null,
    result.isError ? h(ErrorState, { error: result.error, onRetry: retry }) : null,
    hasData && data.length === 0 ? h(EmptyState) : null,
    hasData && data.length > 0 ? h(FeedbackTable, { items: data }) : null
  );
}
