import keyword_extractor from "keyword-extractor";

export type AnswerPart =
  | { type: "text"; value: string }
  | { type: "blank"; answer: string };

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Turns an answer into a fill-in-the-blank template.
 *
 * The choice of blanks is deterministic (the longest keywords win), so the
 * server-rendered and client-rendered markup match, and the server can rebuild
 * the same template to grade each blank on its own.
 */
export function buildBlankTemplate(answer: string, maxBlanks = 2): AnswerPart[] {
  const text = answer.trim();
  if (!text) return [];

  const keywords = keyword_extractor
    .extract(text, {
      language: "english",
      remove_digits: false,
      return_changed_case: false,
      remove_duplicates: true,
    })
    .filter((word) => word.length > 1);

  const ranked = keywords
    .map((word, index) => ({ word, index }))
    .sort((a, b) => b.word.length - a.word.length || a.index - b.index);

  const ranges: { start: number; end: number; word: string }[] = [];
  for (const { word } of ranked) {
    if (ranges.length >= maxBlanks) break;
    // Match whole words only, so "art" does not blank part of "start".
    const pattern = new RegExp(
      `(^|[^\\p{L}\\p{N}])(${escapeRegExp(word)})(?=$|[^\\p{L}\\p{N}])`,
      "u"
    );
    const match = pattern.exec(text);
    if (!match) continue;
    const start = match.index + match[1].length;
    const end = start + word.length;
    if (ranges.some((r) => start < r.end && end > r.start)) continue;
    ranges.push({ start, end, word });
  }

  // No usable keyword (e.g. the answer is only stop words): blank it all.
  if (ranges.length === 0) {
    return [{ type: "blank", answer: text }];
  }

  ranges.sort((a, b) => a.start - b.start);
  const parts: AnswerPart[] = [];
  let cursor = 0;
  for (const range of ranges) {
    if (range.start > cursor) {
      parts.push({ type: "text", value: text.slice(cursor, range.start) });
    }
    parts.push({ type: "blank", answer: range.word });
    cursor = range.end;
  }
  if (cursor < text.length) {
    parts.push({ type: "text", value: text.slice(cursor) });
  }
  return parts;
}

/** Rebuilds the full sentence with the user's words in the blanks. */
export function fillBlankTemplate(parts: AnswerPart[], blanks: string[]) {
  let blankIndex = 0;
  return parts
    .map((part) =>
      part.type === "text" ? part.value : (blanks[blankIndex++] ?? "").trim()
    )
    .join("");
}
