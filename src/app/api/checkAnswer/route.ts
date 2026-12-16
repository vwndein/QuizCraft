import prisma from "@/lib/db";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { checkAnswerSchema } from "@/schemas/form/quiz";
import { getAuthSession } from "@/lib/nextauth";
import { calculateSimilarity, isSameAnswer } from "@/lib/similarity";
import { buildBlankTemplate } from "@/lib/blanks";

/** An open-ended answer counts as correct from this score up. */
const OPEN_ENDED_PASS_MARK = 80;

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

      const isCorrect = isSameAnswer(question.answer, userAnswer);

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

    // Grade each blank against the word it hides when we can; otherwise fall
    // back to comparing the whole sentence. Grading the whole sentence would
    // give a high score even with every blank left empty.
    const expectedBlanks = buildBlankTemplate(question.answer).flatMap((p) =>
      p.type === "blank" ? [p.answer] : []
    );
    let percentageSimilar: number;
    if (blanks && blanks.length === expectedBlanks.length && blanks.length > 0) {
      const scores = expectedBlanks.map((expected, i) =>
        calculateSimilarity(blanks[i], expected)
      );
      percentageSimilar = Math.round(
        scores.reduce((sum, s) => sum + s, 0) / scores.length
      );
    } else {
      percentageSimilar = calculateSimilarity(userAnswer, question.answer);
    }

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
