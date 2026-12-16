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

type InputType = z.infer<typeof quizCreationSchema>;

type Props = {
  fromQuizMe?: boolean;
  initialTopic?: string;
  suggestedDefaults?: {
    topic: string;
    type: GameType;
    amount: number;
  } | null;
};

const QuizCreation = ({
  fromQuizMe = false,
  initialTopic,
  suggestedDefaults,
}: Props) => {
  const router = useRouter();
  const { toast } = useToast();

  const { mutate, isPending } = useMutation({
    mutationFn: async (input: InputType) => {
      const res = await axios.post<{ gameId: string }>("/api/game", input);
      return res.data;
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
      onSuccess: ({ gameId }) => {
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

  const description =
    fromQuizMe && suggestedDefaults
      ? `Suggested from your history: ${suggestedDefaults.topic}`
      : fromQuizMe
        ? "No quiz history yet — choose a topic to get started"
        : "Choose a topic";

  return (
    <div className="absolute w-[90vw] max-w-md -translate-x-1/2 -translate-y-1/2 top-1/2 left-1/2">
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
                        max={10}
                        disabled={isBusy}
                        {...field}
                        value={Number.isNaN(field.value) ? "" : field.value}
                        onChange={(e) => field.onChange(e.target.valueAsNumber)}
                      />
                    </FormControl>
                    <FormDescription>Between 1 and 10</FormDescription>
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
