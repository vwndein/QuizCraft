import { NextResponse } from "next/server";
import { quizCreationSchema } from "@/schemas/form/quiz";
import { ZodError } from "zod";
import { generateQuestions } from "@/lib/generate-questions";
import { getAuthSession } from "@/lib/nextauth";

export const POST = async (req: Request) => {
  try {
    // Each call spends AI credits, so only signed-in users may use it.
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { amount, topic, type } = quizCreationSchema.parse(body);

    const questions = await generateQuestions({ amount, topic, type });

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
