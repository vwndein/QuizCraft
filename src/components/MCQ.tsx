"use client";
import React from "react";
import Link from "next/link";
import { Game, Question } from "@prisma/client";
import { differenceInSeconds } from "date-fns";
import { BarChart, ChevronRight, Loader2, Timer } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Button } from "./ui/button";
import MCQCounter from "@/components/MCQCounter";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { checkAnswerSchema, endGameSchema } from "@/schemas/form/quiz";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import {
  cn,
  formatTimeDelta,
  getErrorMessage,
  parseQuestionOptions,
} from "@/lib/utils";
import { gradeMcq } from "@/lib/grading";
import GuestResultActions from "./GuestResultActions";

type Props = {
  game: Pick<Game, "id" | "topic" | "timeStarted"> & {
    questions: (Pick<
      Question,
      "id" | "options" | "question" | "isCorrect" | "userAnswer"
    > & {
      /** Only sent in guest mode, where answers are checked in the browser. */
      answer?: string;
    })[];
  };
  /** Guest mode: nothing is saved, and answers are checked locally. */
  guest?: { onPlayAgain: () => void };
};

type CheckAnswerResponse = { isCorrect: boolean; answer: string };

/** How long the right/wrong colours stay up before the next question. */
const FEEDBACK_MS = 1200;

const MCQ = ({ game, guest }: Props) => {
  const { toast } = useToast();

  // Resume at the first question that has no answer yet.
  const [questionIndex, setQuestionIndex] = React.useState(() => {
    const index = game.questions.findIndex((q) => q.userAnswer == null);
    return index === -1 ? 0 : index;
  });
  const [selectedChoice, setSelectedChoice] = React.useState<number | null>(
    null
  );
  const [correctAnswers, setCorrectAnswers] = React.useState(
    () => game.questions.filter((q) => q.isCorrect === true).length
  );
  const [wrongAnswers, setWrongAnswers] = React.useState(
    () => game.questions.filter((q) => q.isCorrect === false).length
  );
  const [feedback, setFeedback] = React.useState<CheckAnswerResponse | null>(
    null
  );
  const [hasFinished, setHasFinished] = React.useState(false);
  const [now, setNow] = React.useState(() => new Date());
  const [endedAt, setEndedAt] = React.useState<Date | null>(null);

  React.useEffect(() => {
    if (hasFinished) return;
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, [hasFinished]);

  const currentQuestion = game.questions[questionIndex];

  const options = React.useMemo(() => {
    if (!currentQuestion) return [];
    // Drop duplicates, but keep the original spelling for display.
    const seen = new Set<string>();
    return parseQuestionOptions(currentQuestion.options)
      .filter((option) => {
        const key = option.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, 4);
  }, [currentQuestion]);

  const { mutate: endGame } = useMutation({
    mutationFn: async () => {
      const payload: z.infer<typeof endGameSchema> = { gameId: game.id };
      const response = await axios.post("/api/endGame", payload);
      return response.data;
    },
  });

  const { mutate: checkAnswer, isPending: isChecking } = useMutation({
    mutationFn: async (choice: number): Promise<CheckAnswerResponse> => {
      if (guest) {
        const answer = currentQuestion.answer ?? "";
        return { isCorrect: gradeMcq(answer, options[choice]), answer };
      }
      const payload: z.infer<typeof checkAnswerSchema> = {
        questionId: currentQuestion.id,
        userAnswer: options[choice],
      };
      const response = await axios.post<CheckAnswerResponse>(
        "/api/checkAnswer",
        payload
      );
      return response.data;
    },
    onSuccess: (data) => {
      setFeedback(data);
      if (data.isCorrect) {
        setCorrectAnswers((prev) => prev + 1);
      } else {
        setWrongAnswers((prev) => prev + 1);
      }

      const isLast = questionIndex + 1 >= game.questions.length;
      if (isLast) {
        setEndedAt(new Date());
        if (!guest) endGame();
      }

      setTimeout(() => {
        setFeedback(null);
        setSelectedChoice(null);
        if (isLast) {
          setHasFinished(true);
        } else {
          setQuestionIndex((prev) => prev + 1);
        }
      }, FEEDBACK_MS);
    },
    onError: (error) => {
      toast({
        title: "Could not check your answer",
        description: getErrorMessage(error, "Please try again."),
        variant: "destructive",
      });
    },
  });

  const isLocked = isChecking || feedback !== null;

  const handleNext = React.useCallback(() => {
    if (isLocked) return;
    if (selectedChoice === null) {
      toast({ title: "Please select an answer", variant: "destructive" });
      return;
    }
    checkAnswer(selectedChoice);
  }, [checkAnswer, isLocked, selectedChoice, toast]);

  // Keyboard: 1-4 picks an option, Enter submits.
  React.useEffect(() => {
    if (hasFinished) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
      const number = Number(event.key);
      if (Number.isInteger(number) && number >= 1 && number <= options.length) {
        if (!isLocked) setSelectedChoice(number - 1);
      } else if (event.key === "Enter") {
        event.preventDefault();
        handleNext();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleNext, hasFinished, isLocked, options.length]);

  if (hasFinished) {
    const total = game.questions.length;
    const accuracy = total > 0 ? Math.round((correctAnswers / total) * 100) : 0;

    return (
      <div className="m-auto py-8 w-[90vw] max-w-[500px]">
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-center">
              Quiz Completed! 🎉
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 text-center">
            <div className="flex justify-around">
              <div>
                <div className="text-4xl font-bold text-green-500">
                  {correctAnswers}
                </div>
                <div className="text-sm text-muted-foreground">Correct</div>
              </div>
              <div>
                <div className="text-4xl font-bold text-red-500">
                  {wrongAnswers}
                </div>
                <div className="text-sm text-muted-foreground">Wrong</div>
              </div>
              <div>
                <div className="text-4xl font-bold text-blue-500">
                  {accuracy}%
                </div>
                <div className="text-sm text-muted-foreground">Accuracy</div>
              </div>
            </div>

            <div>
              <div className="text-sm text-muted-foreground">Completed in</div>
              <div className="text-2xl font-semibold text-purple-500">
                {formatTimeDelta(
                  differenceInSeconds(endedAt ?? now, game.timeStarted)
                )}{" "}
                ⏱️
              </div>
            </div>

            {guest ? (
              <GuestResultActions onPlayAgain={guest.onPlayAgain} />
            ) : (
              <div className="flex flex-wrap justify-center gap-3">
                <Button asChild>
                  <Link href={`/statistics/${game.id}`}>
                    <BarChart className="w-4 h-4" />
                    View Statistics
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/quiz">Play Again</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="m-auto py-8 w-full max-w-md px-4">
        <Card>
          <CardHeader>
            <CardTitle>Quiz not available</CardTitle>
            <CardDescription>
              This quiz has no questions. Please try creating a new one.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/quiz">Create a Quiz</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const optionVariant = (index: number) => {
    if (feedback) {
      const isAnswer =
        options[index].toLowerCase() === feedback.answer.toLowerCase();
      if (isAnswer)
        return "bg-green-600 text-white hover:bg-green-600 disabled:opacity-100";
      if (index === selectedChoice)
        return "bg-red-600 text-white hover:bg-red-600 disabled:opacity-100";
    }
    return "";
  };

  return (
    <div className="m-auto py-8 md:w-[80vw] max-w-4xl w-[90vw]">
      {/* Header */}
      <div className="flex flex-row justify-between">
        <div className="flex flex-col">
          <p>
            <span className="mr-2 text-slate-400">Topic</span>
            <span className="px-2 py-1 text-white rounded-lg bg-slate-800">
              {game.topic}
            </span>
          </p>
          <div className="flex self-start mt-3 text-slate-400">
            <Timer className="mr-2" />
            <span suppressHydrationWarning>
              {formatTimeDelta(differenceInSeconds(now, game.timeStarted))}
            </span>
          </div>
        </div>
        <MCQCounter
          correctAnswers={correctAnswers}
          wrongAnswer={wrongAnswers}
        />
      </div>

      {/* Question */}
      <Card className="w-full mt-4">
        <CardHeader className="flex flex-row items-center">
          <CardTitle className="mr-5 text-center divide-y divide-zinc-600/50">
            <div>{questionIndex + 1}</div>
            <div className="text-base text-slate-400">
              {game.questions.length}
            </div>
          </CardTitle>
          <CardDescription className="flex-grow text-lg">
            {currentQuestion.question}
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Options */}
      <div className="flex flex-col items-center justify-center w-full mt-4">
        {options.length === 0 ? (
          <p className="text-red-500">Error: No options available</p>
        ) : (
          options.map((option, index) => (
            <Button
              key={`${currentQuestion.id}-${index}`}
              className={cn(
                "justify-start w-full h-auto py-4 mb-4 whitespace-normal cursor-pointer",
                optionVariant(index)
              )}
              variant={selectedChoice === index ? "default" : "secondary"}
              onClick={() => setSelectedChoice(index)}
              disabled={isLocked}
            >
              <div className="flex items-center justify-start">
                <div className="p-2 px-3 mr-5 border rounded-md">
                  {index + 1}
                </div>
                <div className="text-start">{option}</div>
              </div>
            </Button>
          ))
        )}

        <Button
          onClick={handleNext}
          disabled={isLocked || selectedChoice === null}
          className="mt-2"
        >
          {isChecking && <Loader2 className="w-4 h-4 animate-spin" />}
          {isChecking
            ? "Checking..."
            : questionIndex + 1 === game.questions.length
              ? "Finish"
              : "Next"}
          <ChevronRight className="w-4 h-4" />
        </Button>
        <p className="hidden mt-3 text-xs text-muted-foreground md:block">
          Tip: press 1–{options.length || 4} to choose, Enter to submit.
        </p>
      </div>
    </div>
  );
};

export default MCQ;
