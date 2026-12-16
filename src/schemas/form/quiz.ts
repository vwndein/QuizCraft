import { z } from "zod";

export const quizCreationSchema = z.object({
  topic: z
    .string()
    .trim()
    .min(4, { message: "Topic must be at least 4 characters long" })
    .max(50, { message: "Topic must be at most 50 characters long" }),
  type: z.enum(["mcq", "open_ended"]),
  amount: z
    .number({ message: "Please enter a number" })
    .int({ message: "Please enter a whole number" })
    .min(1, { message: "At least 1 question" })
    .max(10, { message: "At most 10 questions" }),
});

export const checkAnswerSchema = z.object({
  questionId: z.string().min(1),
  userAnswer: z.string().max(1000),
  // Open-ended only: what the user typed into each blank, in order.
  blanks: z.array(z.string().max(200)).max(10).optional(),
});

export const endGameSchema = z.object({
  gameId: z.string().min(1),
});
