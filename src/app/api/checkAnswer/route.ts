import prisma from "@/lib/db";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { checkAnswerSchema } from "@/schemas/form/quiz";
import { getAuthSession } from "@/lib/nextauth";
import {
  gradeMcq,
  gradeOpenEnded,
  OPEN_ENDED_PASS_MARK,
} from "@/lib/grading";

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { questionId, userAnswer, blanks } = checkAnswerSchema.parse(body);

    const question = await prisma.question.findUnique({
      where: { id: questionId },
      include: { game: { select: { userId: true } } },
    });

    if (!question || question.game.userId !== session.user.id) {
      return NextResponse.json(
        { error: "Question not found" },
        { status: 404 }
      );
    }

    if (question.questionType === "mcq") {
      // Already answered (e.g. a double submit): return the stored result.
      if (question.userAnswer != null) {
        return NextResponse.json({
          isCorrect: question.isCorrect === true,
          answer: question.answer,
          alreadyAnswered: true,
        });
      }

      const isCorrect = gradeMcq(question.answer, userAnswer);

      await prisma.question.update({
        where: { id: questionId },
        data: { userAnswer, isCorrect },
      });

      return NextResponse.json({ isCorrect, answer: question.answer });
    }

    if (question.userAnswer != null) {
      return NextResponse.json({
        percentageSimilar: question.percentageCorrect ?? 0,
        answer: question.answer,
        alreadyAnswered: true,
      });
    }

    const percentageSimilar = gradeOpenEnded(
      question.answer,
      userAnswer,
      blanks
    );

    await prisma.question.update({
      where: { id: questionId },
      data: {
        userAnswer,
        percentageCorrect: percentageSimilar,
        isCorrect: percentageSimilar >= OPEN_ENDED_PASS_MARK,
      },
    });

    return NextResponse.json({ percentageSimilar, answer: question.answer });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }

    console.error("/api/checkAnswer error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
