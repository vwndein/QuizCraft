/** Limits for people trying QuizCraft without an account. */
export const GUEST_MAX_QUESTIONS = 5;
export const GUEST_QUIZZES_PER_HOUR = 5;

/** A generated question for the guest mode, which is never saved. */
export type GuestQuestion = {
  id: string;
  question: string;
  answer: string;
  options?: string[];
};
