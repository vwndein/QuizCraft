import { buildBlankTemplate } from "@/lib/blanks";
import { calculateSimilarity, isSameAnswer } from "@/lib/similarity";

/** An open-ended answer counts as correct from this score up. */
export const OPEN_ENDED_PASS_MARK = 80;

export function gradeMcq(correctAnswer: string, userAnswer: string) {
  return isSameAnswer(correctAnswer, userAnswer);
}

/**
 * Scores an open-ended answer from 0 to 100.
 *
 * Each blank is compared with the word it hides when we have the blanks;
 * otherwise the whole sentence is compared. Grading the whole sentence would
 * give a high score even with every blank left empty.
 */
export function gradeOpenEnded(
  correctAnswer: string,
  userAnswer: string,
  blanks?: string[]
) {
  const expected = buildBlankTemplate(correctAnswer).flatMap((p) =>
    p.type === "blank" ? [p.answer] : []
  );
  if (blanks && blanks.length > 0 && blanks.length === expected.length) {
    const scores = expected.map((word, i) => calculateSimilarity(blanks[i], word));
    return Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length);
  }
  return calculateSimilarity(userAnswer, correctAnswer);
}
