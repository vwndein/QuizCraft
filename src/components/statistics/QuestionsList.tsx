import React from "react";
import { Question } from "@prisma/client";
import { CheckCircle2, MinusCircle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  questions: Pick<
    Question,
    | "id"
    | "question"
    | "answer"
    | "userAnswer"
    | "isCorrect"
    | "percentageCorrect"
    | "questionType"
  >[];
};

const QuestionsList = ({ questions }: Props) => {
  return (
    <ol className="space-y-4">
      {questions.map((q, index) => {
        const answered = q.userAnswer != null;
        const isMcq = q.questionType === "mcq";
        return (
          <li
            key={q.id}
            className={cn(
              "p-4 border rounded-lg",
              answered && q.isCorrect === true && "border-green-500/50",
              answered && q.isCorrect === false && "border-red-500/50"
            )}
          >
            <div className="flex items-start justify-between gap-4">
              <p className="font-medium">
                <span className="mr-2 text-muted-foreground">{index + 1}.</span>
                {q.question}
              </p>
              <ResultBadge
                answered={answered}
                isCorrect={q.isCorrect}
                percentage={isMcq ? null : q.percentageCorrect}
              />
            </div>
            <dl className="grid gap-2 mt-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">Correct answer</dt>
                <dd className="font-medium text-green-700 dark:text-green-400">
                  {q.answer}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Your answer</dt>
                <dd
                  className={cn(
                    "font-medium",
                    !answered && "italic text-muted-foreground",
                    answered &&
                      q.isCorrect === false &&
                      "text-red-700 dark:text-red-400"
                  )}
                >
                  {answered ? q.userAnswer || "(empty)" : "Not answered"}
                </dd>
              </div>
            </dl>
          </li>
        );
      })}
    </ol>
  );
};

function ResultBadge({
  answered,
  isCorrect,
  percentage,
}: {
  answered: boolean;
  isCorrect: boolean | null;
  percentage: number | null;
}) {
  if (!answered) {
    return (
      <span className="flex items-center gap-1 text-sm shrink-0 text-muted-foreground">
        <MinusCircle className="w-4 h-4" />
        Skipped
      </span>
    );
  }
  const label = percentage != null ? `${Math.round(percentage)}%` : null;
  return isCorrect ? (
    <span className="flex items-center gap-1 text-sm text-green-600 shrink-0">
      <CheckCircle2 className="w-4 h-4" />
      {label ?? "Correct"}
    </span>
  ) : (
    <span className="flex items-center gap-1 text-sm text-red-600 shrink-0">
      <XCircle className="w-4 h-4" />
      {label ?? "Wrong"}
    </span>
  );
}

export default QuestionsList;
