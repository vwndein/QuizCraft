import { z } from "zod";
import { strict_output } from "@/lib/groq";

const text = z.preprocess(
  (value) => (typeof value === "number" ? String(value) : value),
  z.string().trim().min(1)
);

const mcqQuestionSchema = z.object({
  question: text,
  answer: text,
  option1: text,
  option2: text,
  option3: text,
});

const openQuestionSchema = z.object({
  question: text,
  answer: text,
});

export type McqQuestion = z.infer<typeof mcqQuestionSchema>;
export type OpenQuestion = z.infer<typeof openQuestionSchema>;

const PLACEHOLDER_PATTERNS = [
  /max length of \d+ words/i,
  /^\d+(st|nd|rd|th) option/i,
  /^answer with/i,
  /^questions?$/i,
  /^<.*>$/,
];

function isPlaceholderText(value: string): boolean {
  return PLACEHOLDER_PATTERNS.some((pattern) => pattern.test(value.trim()));
}

function hasPlaceholder(item: Record<string, string>) {
  return Object.values(item).some(isPlaceholderText);
}

/** Keeps the well-formed items and drops duplicates and placeholder output. */
function cleanQuestions<T extends Record<string, string>>(
  raw: unknown,
  schema: z.ZodType<T>
): T[] {
  const items = Array.isArray(raw) ? raw : [raw];
  const seen = new Set<string>();
  const result: T[] = [];
  for (const item of items) {
    const parsed = schema.safeParse(item);
    if (!parsed.success || hasPlaceholder(parsed.data)) continue;
    const key = parsed.data.question.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(parsed.data);
  }
  return result;
}

function hasDistinctOptions(q: McqQuestion) {
  const options = [q.answer, q.option1, q.option2, q.option3].map((o) =>
    o.toLowerCase()
  );
  return new Set(options).size === options.length;
}

export async function generateQuestions(params: {
  amount: number;
  topic: string;
  type: "mcq";
}): Promise<McqQuestion[]>;
export async function generateQuestions(params: {
  amount: number;
  topic: string;
  type: "open_ended";
}): Promise<OpenQuestion[]>;
export async function generateQuestions(params: {
  amount: number;
  topic: string;
  type: "mcq" | "open_ended";
}): Promise<McqQuestion[] | OpenQuestion[]>;
export async function generateQuestions({
  amount,
  topic,
  type,
}: {
  amount: number;
  topic: string;
  type: "mcq" | "open_ended";
}): Promise<McqQuestion[] | OpenQuestion[]> {
  const userPrompts = Array.from(
    { length: amount },
    (_, i) => `Generate unique question ${i + 1} of ${amount} about "${topic}".`
  );

  let questions: McqQuestion[] | OpenQuestion[];

  if (type === "open_ended") {
    const raw = await strict_output(
      "You are a quiz generator. Create challenging open-ended questions with concise correct answers (max 15 words each). Replace every <placeholder> in the JSON template with real quiz content. Never copy the placeholder text itself.",
      userPrompts,
      {
        question: "<the quiz question>",
        answer: "<the correct answer>",
      }
    );
    questions = cleanQuestions(raw, openQuestionSchema);
  } else {
    const raw = await strict_output(
      "You are a quiz generator. Create multiple choice questions with one correct answer and three plausible, distinct wrong options (max 15 words each). Replace every <placeholder> in the JSON template with real quiz content. Never copy the placeholder text itself.",
      userPrompts,
      {
        question: "<the quiz question>",
        answer: "<the correct answer>",
        option1: "<a wrong answer option>",
        option2: "<a wrong answer option>",
        option3: "<a wrong answer option>",
      }
    );
    questions = cleanQuestions(raw, mcqQuestionSchema).filter(
      hasDistinctOptions
    );
  }

  if (questions.length === 0) {
    throw new Error("The AI did not return any usable questions");
  }

  return questions.slice(0, amount);
}
