import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { quizCreationSchema } from "@/schemas/form/quiz";
import { ZodError } from "zod";
import { generateQuestions } from "@/lib/generate-questions";
import { getAuthSession } from "@/lib/nextauth";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { shuffle } from "@/lib/utils";
import {
  GUEST_MAX_QUESTIONS,
  GUEST_QUIZZES_PER_HOUR,
  GuestQuestion,
} from "@/lib/guest";

/**
 * Generates questions without saving them: used by the guest mode. Signed-in
 * users save their quizzes through /api/game instead.
 */
export const POST = async (req: Request) => {
  try {
    const session = await getAuthSession();
    const isGuest = !session?.user?.id;

    const body = await req.json();
    const { amount, topic, type } = quizCreationSchema.parse(body);

    if (isGuest) {
      if (amount > GUEST_MAX_QUESTIONS) {
        return NextResponse.json(
          {
            error: `Guests can create up to ${GUEST_MAX_QUESTIONS} questions per quiz. Sign in for more.`,
          },
          { status: 400 }
        );
      }

      // Each call spends AI credits, so limit guests per IP address.
      const limit = rateLimit(
        `guest:${getClientIp(req)}`,
        GUEST_QUIZZES_PER_HOUR,
        60 * 60 * 1000
      );
      if (!limit.ok) {
        const minutes = Math.ceil(limit.retryAfterMs / 60_000);
        return NextResponse.json(
          {
            error: `You have reached the guest limit. Sign in with Google to keep playing, or try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`,
          },
          { status: 429 }
        );
      }
    }

    let questions: GuestQuestion[];
    if (type === "mcq") {
      questions = (await generateQuestions({ amount, topic, type })).map(
        (q) => ({
          id: randomUUID(),
          question: q.question,
          answer: q.answer,
          options: shuffle([q.answer, q.option1, q.option2, q.option3]),
        })
      );
    } else {
      questions = (await generateQuestions({ amount, topic, type })).map(
        (q) => ({
          id: randomUUID(),
          question: q.question,
          answer: q.answer,
        })
      );
    }

    return NextResponse.json({ questions }, { status: 200 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }

    console.error("/api/questions error:", error);
    return NextResponse.json(
      { error: "Could not generate questions. Please try again." },
      { status: 500 }
    );
  }
};
