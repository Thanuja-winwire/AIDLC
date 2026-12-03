import React, { useEffect, useState } from "react";
import { api } from "../api.js";
import { Card, Spinner } from "../components/ui.jsx";

const h = React.createElement;
const HASH = String.fromCharCode(35);

function Stars(props) {
  const text = "★".repeat(props.rating) + "☆".repeat(5 - props.rating);
  return h("span", { className: "stars", "aria-label": props.rating + " out of 5" }, text);
}

function FeedbackRow(props) {
  const item = props.item;
  const comment = item.comment || h("span", { className: "muted" }, "No comment");
  return h(
    "tr",
    null,
    h("td", null, h(Stars, { rating: item.rating })),
    h("td", null, comment),
    h("td", null, HASH + item.order_id),
    h("td", null, item.customer_name),
    h("td", null, new Date(item.created_at).toLocaleDateString())
  );
}

function EmptyFeedback() {
  return h(
    "div",
    { className: "empty" },
    h("div", { className: "icon", "aria-hidden": "true" }, "💬"),
    h("h2", null, "No feedback yet"),
    h("p", null, "Ratings and comments will appear here once customers submit them.")
  );
}

function FeedbackTable(props) {
  const head = h(
    "thead",
    null,
    h(
      "tr",
      null,
      h("th", null, "Rating"),
      h("th", null, "Comment"),
      h("th", null, "Order"),
      h("th", null, "Customer"),
      h("th", null, "Date")
    )
  );
  const body = h(
    "tbody",
    null,
    props.rows.map(function (r) {
      return h(FeedbackRow, { key: r.id, item: r });
    })
  );
  return h("table", { className: "table" }, head, body);
}

export default function Feedback() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");

  useEffect(function () {
    let active = true;
    api("/feedback")
      .then(function (data) {
        if (active) setRows(data);
      })
      .catch(function (e) {
        if (active) setError(e.message);
      });
    return function () {
      active = false;
    };
  }, []);

  const children = [
    h("h1", { key: "title" }, "Customer feedback"),
    h(
      "p",
      { key: "sub", className: "subtitle" },
      "Ratings and comments left by customers on their orders."
    ),
  ];
  if (error) {
    children.push(
      h(
        "div",
        { key: "err", className: "error-banner", role: "alert" },
        h("span", { "aria-hidden": "true" }, "⚠️"),
        h("div", null, error)
      )
    );
  } else if (rows === null) {
    children.push(h(Spinner, { key: "spin" }));
  } else {
    const inner = rows.length === 0 ? h(EmptyFeedback) : h(FeedbackTable, { rows: rows });
    children.push(h(Card, { key: "card", flush: true }, inner));
  }
  return h(React.Fragment, null, ...children);
}
