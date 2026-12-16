"use client";
import { cn, formatTimeDelta, getErrorMessage } from "@/lib/utils";
import { Game, Question } from "@prisma/client";
import { differenceInSeconds } from "date-fns";
import { BarChart, ChevronRight, Loader2, Timer } from "lucide-react";
import React from "react";
import Link from "next/link";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button, buttonVariants } from "./ui/button";
import BlankAnswerInput from "./BlankAnswerInput";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { checkAnswerSchema, endGameSchema } from "@/schemas/form/quiz";
import axios from "axios";
import { useToast } from "@/hooks/use-toast";
import OpenEndedPercentage from "./OpenEndedPercentage";
import { buildBlankTemplate, fillBlankTemplate } from "@/lib/blanks";
import { gradeOpenEnded } from "@/lib/grading";
import GuestResultActions from "./GuestResultActions";

type Props = {
  game: Pick<Game, "id" | "topic" | "timeStarted"> & {
    questions: Pick<
      Question,
      "id" | "question" | "answer" | "userAnswer" | "percentageCorrect"
    >[];
  };
  /** Guest mode: nothing is saved, and answers are checked locally. */
  guest?: { onPlayAgain: () => void };
};

type CheckAnswerResponse = { percentageSimilar: number; answer: string };

const OpenEnded = ({ game, guest }: Props) => {
  const { toast } = useToast();
  const [hasEnded, setHasEnded] = React.useState(false);
  const [questionIndex, setQuestionIndex] = React.useState(() => {
    const index = game.questions.findIndex((q) => q.userAnswer == null);
    return index === -1 ? 0 : index;
  });
  // Scores of the questions answered so far, including earlier sessions.
  const [scores, setScores] = React.useState<number[]>(() =>
    game.questions
      .map((q) => q.percentageCorrect)
      .filter((p): p is number => p != null)
  );
  const [blankValues, setBlankValues] = React.useState<string[]>([]);
  const [now, setNow] = React.useState(() => new Date());
  const [endedAt, setEndedAt] = React.useState<Date | null>(null);

  const currentQuestion = game.questions[questionIndex];

  const parts = React.useMemo(
    () => (currentQuestion ? buildBlankTemplate(currentQuestion.answer) : []),
    [currentQuestion]
  );

  const averagePercentage =
    scores.length > 0
      ? Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length)
      : 0;

  const { mutate: endGame } = useMutation({
    mutationFn: async () => {
      const payload: z.infer<typeof endGameSchema> = { gameId: game.id };
      const response = await axios.post(`/api/endGame`, payload);
      return response.data;
    },
  });

  const { mutate: checkAnswer, isPending: isChecking } = useMutation({
    mutationFn: async (blanks: string[]): Promise<CheckAnswerResponse> => {
      const userAnswer = fillBlankTemplate(parts, blanks);
      if (guest) {
        const answer = currentQuestion.answer;
        return {
          percentageSimilar: gradeOpenEnded(answer, userAnswer, blanks),
          answer,
        };
      }
      const payload: z.infer<typeof checkAnswerSchema> = {
        questionId: currentQuestion.id,
        userAnswer,
        blanks: blanks.map((b) => b.trim()),
      };
      const response = await axios.post<CheckAnswerResponse>(
        `/api/checkAnswer`,
        payload
      );
      return response.data;
    },
  });

  React.useEffect(() => {
    if (hasEnded) return;
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, [hasEnded]);

  const blankCount = parts.filter((p) => p.type === "blank").length;

  const handleNext = React.useCallback(() => {
    if (isChecking || hasEnded || !currentQuestion) return;

    const filled = Array.from({ length: blankCount }, (_, i) =>
      (blankValues[i] ?? "").trim()
    );
    if (filled.every((value) => value === "")) {
      toast({
        title: "Please fill in the blank",
        variant: "destructive",
      });
      return;
    }

    checkAnswer(filled, {
      onSuccess: ({ percentageSimilar, answer }) => {
        toast({
          title: `Your answer is ${percentageSimilar}% similar`,
          description: `Correct answer: ${answer}`,
        });
        setScores((prev) => [...prev, percentageSimilar]);
        setBlankValues([]);
        if (questionIndex === game.questions.length - 1) {
          setEndedAt(new Date());
          if (!guest) endGame();
          setHasEnded(true);
          return;
        }
        setQuestionIndex((prev) => prev + 1);
      },
      onError: (error) => {
        toast({
          title: "Could not check your answer",
          description: getErrorMessage(error, "Please try again."),
          variant: "destructive",
        });
      },
    });
  }, [
    blankCount,
    blankValues,
    checkAnswer,
    currentQuestion,
    endGame,
    game.questions.length,
    guest,
    hasEnded,
    isChecking,
    questionIndex,
    toast,
  ]);

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Enter" && !event.repeat) {
        event.preventDefault();
        handleNext();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleNext]);

  if (hasEnded) {
    return (
      <div className="flex flex-col justify-center max-w-lg py-8 m-auto">
        <div className="px-4 py-2 mt-2 font-semibold text-white bg-green-500 rounded-md text-center">
          You completed in{" "}
          {formatTimeDelta(differenceInSeconds(endedAt ?? now, game.timeStarted))}{" "}
          with an average score of {averagePercentage}%
        </div>
        {guest ? (
          <div className="mt-4">
            <GuestResultActions onPlayAgain={guest.onPlayAgain} />
          </div>
        ) : (
          <>
            <Link
              href={`/statistics/${game.id}`}
              className={cn(buttonVariants({ size: "lg" }), "mt-2")}
            >
              View Statistics
              <BarChart className="w-4 h-4 ml-2" />
            </Link>
            <Link
              href="/quiz"
              className={cn(
                buttonVariants({ size: "lg", variant: "outline" }),
                "mt-2"
              )}
            >
              Play Again
            </Link>
          </>
        )}
      </div>
    );
  }

  if (!currentQuestion) return null;

  return (
    <div className="m-auto py-8 md:w-[80vw] max-w-4xl w-[90vw]">
      <div className="flex flex-row justify-between">
        <div className="flex flex-col">
          <p>
            <span className="text-slate-400">Topic</span> &nbsp;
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
        <OpenEndedPercentage percentage={averagePercentage} />
      </div>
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
      <div className="flex flex-col items-center justify-center w-full mt-4">
        <BlankAnswerInput
          parts={parts}
          values={blankValues}
          onChange={setBlankValues}
          disabled={isChecking}
        />
        <Button
          variant="outline"
          className="mt-4"
          disabled={isChecking}
          onClick={handleNext}
        >
          {isChecking && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {questionIndex + 1 === game.questions.length ? "Finish" : "Next"}
          <ChevronRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
};

export default OpenEnded;
