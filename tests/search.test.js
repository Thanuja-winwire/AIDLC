// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { renderBooks, searchBooks } from "../app/static/app.js";

beforeEach(() => {
  document.body.innerHTML = `
    <p id="loading" hidden></p>
    <p id="error" hidden></p>
    <p id="empty" hidden>No books found</p>
    <ul id="results"></ul>`;
});

const books = [
  { id: 1, title: "Dune", author: "Frank Herbert", genre: "Sci-Fi",
    publication_date: "1965-08-01", borrowed: false, availability: "Available" },
  { id: 2, title: "Emma", author: "Jane Austen", genre: "Classic",
    publication_date: "1815-12-23", borrowed: true, availability: "Borrowed" },
];

describe("search UI", () => {
  it("US3-AC3 lists all books for an empty query", async () => {
    const fetchFn = async (url) => {
      expect(url).toBe("/api/books?q=");
      return { ok: true, json: async () => books };
    };
    renderBooks(await searchBooks("", fetchFn));
    expect(document.querySelectorAll("#results .book-item").length).toBe(2);
    expect(document.getElementById("empty").hidden).toBe(true);
    expect(document.querySelector(".badge-available").textContent).toBe("Available");
    expect(document.querySelector(".badge-borrowed").textContent).toBe("Borrowed");
  });

  it("US3-AC4 shows 'No books found' when nothing matches", async () => {
    const fetchFn = async () => ({ ok: true, json: async () => [] });
    renderBooks(await searchBooks("zzz", fetchFn));
    expect(document.querySelectorAll("#results .book-item").length).toBe(0);
    expect(document.getElementById("empty").hidden).toBe(false);
    expect(document.getElementById("empty").textContent).toContain("No books found");
  });
});
