// Search UI for the library catalogue. Calls GET /api/books?q=

export async function searchBooks(query = "", fetchFn = globalThis.fetch) {
  const response = await fetchFn(`/api/books?q=${encodeURIComponent(query)}`);
  if (!response.ok) {
    throw new Error(`Search failed with status ${response.status}`);
  }
  return response.json();
}

function text(value) {
  return String(value ?? "");
}

// Renders books into the document. Shows "No books found" when the list is empty.
export function renderBooks(books, doc = globalThis.document) {
  const results = doc.getElementById("results");
  const empty = doc.getElementById("empty");
  const error = doc.getElementById("error");
  const loading = doc.getElementById("loading");

  results.innerHTML = "";
  if (loading) loading.hidden = true;
  if (error) error.hidden = true;

  if (!books || books.length === 0) {
    empty.hidden = false;
    return;
  }
  empty.hidden = true;

  for (const book of books) {
    const li = doc.createElement("li");
    li.className = "book-item";

    const info = doc.createElement("div");
    const title = doc.createElement("p");
    title.className = "book-title";
    title.textContent = text(book.title);
    const meta = doc.createElement("p");
    meta.className = "book-meta";
    meta.textContent = `${text(book.author)} · ${text(book.genre)} · ${text(book.publication_date)}`;
    info.append(title, meta);

    const badge = doc.createElement("span");
    const available = book.availability
      ? String(book.availability).toLowerCase() === "available"
      : !book.borrowed;
    badge.className = `badge ${available ? "badge-available" : "badge-borrowed"}`;
    badge.textContent = book.availability || (available ? "Available" : "Borrowed");

    li.append(info, badge);
    results.append(li);
  }
}

export function showError(doc = globalThis.document) {
  doc.getElementById("results").innerHTML = "";
  doc.getElementById("empty").hidden = true;
  doc.getElementById("loading").hidden = true;
  doc.getElementById("error").hidden = false;
}

export async function runSearch(query, doc = globalThis.document, fetchFn = globalThis.fetch) {
  const loading = doc.getElementById("loading");
  doc.getElementById("empty").hidden = true;
  doc.getElementById("error").hidden = true;
  if (loading) loading.hidden = false;
  try {
    renderBooks(await searchBooks(query, fetchFn), doc);
  } catch (e) {
    showError(doc);
  }
}

export function init(doc = globalThis.document) {
  const input = doc.getElementById("search-input");
  const button = doc.getElementById("search-button");
  if (!input || !button) return;

  let timer = null;
  const trigger = () => runSearch(input.value.trim(), doc);
  button.addEventListener("click", trigger);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") trigger();
  });
  input.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(trigger, 250);
  });
  trigger();
}

if (typeof document !== "undefined" && document.getElementById("search-input")) {
  init();
}
