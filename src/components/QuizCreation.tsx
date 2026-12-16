"use client";

import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { useForm, useWatch } from "react-hook-form";
import { quizCreationSchema } from "@/schemas/form/quiz";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { BookOpen, CopyCheck, Loader2 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { useRouter } from "next/navigation";
import type { GameType } from "@prisma/client";
import { useToast } from "@/hooks/use-toast";
import { getErrorMessage } from "@/lib/utils";
import { GUEST_MAX_QUESTIONS, GuestQuestion } from "@/lib/guest";

type InputType = z.infer<typeof quizCreationSchema>;

type Props = {
  fromQuizMe?: boolean;
  initialTopic?: string;
  suggestedDefaults?: {
    topic: string;
    type: GameType;
    amount: number;
  } | null;
  /** Guest mode: generate without saving and hand the questions back. */
  onGuestQuiz?: (input: InputType, questions: GuestQuestion[]) => void;
};

const QuizCreation = ({
  fromQuizMe = false,
  initialTopic,
  suggestedDefaults,
  onGuestQuiz,
}: Props) => {
  const isGuest = onGuestQuiz != null;
  const maxQuestions = isGuest ? GUEST_MAX_QUESTIONS : 10;
  const router = useRouter();
  const { toast } = useToast();

  const { mutate, isPending } = useMutation({
    mutationFn: async (input: InputType) => {
      if (isGuest) {
        const res = await axios.post<{ questions: GuestQuestion[] }>(
          "/api/questions",
          input
        );
        return { questions: res.data.questions, gameId: null };
      }
      const res = await axios.post<{ gameId: string }>("/api/game", input);
      return { gameId: res.data.gameId, questions: null };
    },
  });

  // Stays true after success while the play page loads.
  const [isRedirecting, setIsRedirecting] = React.useState(false);
  const isBusy = isPending || isRedirecting;

  const form = useForm<InputType>({
    resolver: zodResolver(quizCreationSchema),
    defaultValues: {
      amount: suggestedDefaults?.amount ?? 3,
      topic: initialTopic ?? suggestedDefaults?.topic ?? "",
      type: suggestedDefaults?.type ?? "open_ended",
    },
  });

  const type = useWatch({ control: form.control, name: "type" });

  function onSubmit(input: InputType) {
    mutate(input, {
      onSuccess: ({ gameId, questions }) => {
        if (questions) {
          onGuestQuiz?.(input, questions);
          return;
        }
        setIsRedirecting(true);
        router.push(
          input.type === "open_ended"
            ? `/play/open-ended/${gameId}`
            : `/play/mcq/${gameId}`
        );
      },
      onError: (error) => {
        toast({
          title: "Could not create the quiz",
          description: getErrorMessage(
            error,
            "Something went wrong. Please try again."
          ),
          variant: "destructive",
        });
      },
    });
  }

  const description = isGuest
    ? `Guest mode: up to ${GUEST_MAX_QUESTIONS} questions, results are not saved`
    : fromQuizMe && suggestedDefaults
      ? `Suggested from your history: ${suggestedDefaults.topic}`
      : fromQuizMe
        ? "No quiz history yet — choose a topic to get started"
        : "Choose a topic";

  return (
    <div className="m-auto py-8 w-[90vw] max-w-md">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Quiz Creation</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>

        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="topic"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Topic</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="React, World History, Algebra..."
                        disabled={isBusy}
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>Enter the quiz topic</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Number of Questions</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        max={maxQuestions}
                        disabled={isBusy}
                        {...field}
                        value={Number.isNaN(field.value) ? "" : field.value}
                        onChange={(e) => field.onChange(e.target.valueAsNumber)}
                      />
                    </FormControl>
                    <FormDescription>Between 1 and {maxQuestions}</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex">
                <Button
                  type="button"
                  className="w-1/2 rounded-none rounded-l-lg"
                  variant={type === "mcq" ? "default" : "secondary"}
                  disabled={isBusy}
                  onClick={() => form.setValue("type", "mcq")}
                >
                  <CopyCheck className="w-4 h-4 mr-2" />
                  Multiple Choice
                </Button>

                <Button
                  type="button"
                  className="w-1/2 rounded-none rounded-r-lg"
                  variant={type === "open_ended" ? "default" : "secondary"}
                  disabled={isBusy}
                  onClick={() => form.setValue("type", "open_ended")}
                >
                  <BookOpen className="w-4 h-4 mr-2" />
                  Open Ended
                </Button>
              </div>

              <Button disabled={isBusy} type="submit" className="w-full">
                {isBusy && <Loader2 className="w-4 h-4 animate-spin" />}
                {isBusy ? "Generating questions..." : "Create Quiz"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default QuizCreation;
