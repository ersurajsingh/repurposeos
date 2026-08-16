import { Readability } from "@mozilla/readability";
import { JSDOM } from "jsdom";

export interface ParsedContent {
  title: string;
  content: string;
  excerpt?: string;
}

/**
 * Fetch a URL server-side and extract readable article content using Readability.
 */
export async function parseUrl(url: string): Promise<ParsedContent> {
  let html: string;
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; RepurposeOS/1.0; +https://repurposeos.app)",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status} when fetching ${url}`);
    }

    html = await res.text();
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`Failed to fetch URL: ${msg}`);
  }

  let dom: JSDOM;
  try {
    dom = new JSDOM(html, { url });
  } catch {
    throw new Error("Failed to parse HTML from URL");
  }

  const reader = new Readability(dom.window.document);
  const article = reader.parse();

  if (!article || !article.textContent || article.textContent.trim().length < 100) {
    throw new Error(
      "Could not extract readable content from the URL. The page may require JavaScript or block scrapers. Please paste the article text instead."
    );
  }

  // Clean up the text content
  const content = article.textContent
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();

  return {
    title: article.title || "Untitled Article",
    content,
    excerpt: article.excerpt ?? undefined,
  };
}

/**
 * Normalize pasted text — trim and enforce minimum length.
 */
export function normalizePastedText(text: string): ParsedContent {
  const trimmed = text.trim();
  if (trimmed.length < 100) {
    throw new Error(
      "Content is too short. Please provide at least 100 characters."
    );
  }
  return {
    title: "Pasted Content",
    content: trimmed,
  };
}
