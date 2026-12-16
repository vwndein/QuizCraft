import { getAuthSession } from "@/lib/nextauth";
import { NextResponse } from "next/server";
import { quizCreationSchema } from "@/schemas/form/quiz";
import { ZodError } from "zod";
import prisma from "@/lib/db";
import { generateQuestions } from "@/lib/generate-questions";
import { shuffle } from "@/lib/utils";

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { amount, topic, type } = quizCreationSchema.parse(body);

    // Generate the questions before creating the game, so a failed AI call
    // does not leave an empty game in the user's history.
    const questionData =
      type === "mcq"
        ? (await generateQuestions({ amount, topic, type })).map((q) => ({
            question: q.question,
            answer: q.answer,
            options: shuffle([q.answer, q.option1, q.option2, q.option3]),
            questionType: "mcq" as const,
          }))
        : (await generateQuestions({ amount, topic, type })).map((q) => ({
            question: q.question,
            answer: q.answer,
            questionType: "open_ended" as const,
          }));

    const game = await prisma.game.create({
      data: {
        gameType: type,
        timeStarted: new Date(),
        userId: session.user.id,
        topic,
        questions: { create: questionData },
      },
    });

    return NextResponse.json({ gameId: game.id });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }

    console.error("/api/game error:", error);
    return NextResponse.json(
      {
        error: "Could not generate the quiz. Please try again.",
      },
      { status: 500 }
    );
  }
}
