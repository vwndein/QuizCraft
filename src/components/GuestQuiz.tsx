"use client";

import React from "react";
import QuizCreation from "./QuizCreation";
import MCQ from "./MCQ";
import OpenEnded from "./OpenEnded";
import { GuestQuestion } from "@/lib/guest";

type GuestGame = {
  /** Changes for every new quiz, so the players start from a clean state. */
  key: number;
  topic: string;
  type: "mcq" | "open_ended";
  timeStarted: Date;
  questions: GuestQuestion[];
};

type Props = {
  initialTopic?: string;
};

/** Create and play a quiz without an account. Nothing is saved. */
const GuestQuiz = ({ initialTopic }: Props) => {
  const [game, setGame] = React.useState<GuestGame | null>(null);
  const [lastTopic, setLastTopic] = React.useState(initialTopic);

  const playAgain = React.useCallback(() => setGame(null), []);

  if (!game) {
    return (
      <QuizCreation
        initialTopic={lastTopic}
        onGuestQuiz={(input, questions) => {
          setLastTopic(input.topic);
          setGame({
            key: Date.now(),
            topic: input.topic,
            type: input.type,
            timeStarted: new Date(),
            questions,
          });
        }}
      />
    );
  }

  const base = {
    id: `guest-${game.key}`,
    topic: game.topic,
    timeStarted: game.timeStarted,
  };

  if (game.type === "mcq") {
    return (
      <MCQ
        key={game.key}
        guest={{ onPlayAgain: playAgain }}
        game={{
          ...base,
          questions: game.questions.map((q) => ({
            id: q.id,
            question: q.question,
            answer: q.answer,
            options: q.options ?? [],
            isCorrect: null,
            userAnswer: null,
          })),
        }}
      />
    );
  }

  return (
    <OpenEnded
      key={game.key}
      guest={{ onPlayAgain: playAgain }}
      game={{
        ...base,
        questions: game.questions.map((q) => ({
          id: q.id,
          question: q.question,
          answer: q.answer,
          userAnswer: null,
          percentageCorrect: null,
        })),
      }}
    />
  );
};

export default GuestQuiz;
