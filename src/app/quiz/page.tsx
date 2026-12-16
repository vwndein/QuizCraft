import QuizCreation from "@/components/QuizCreation";
import { getAuthSession } from "@/lib/nextauth";
import { getQuizMeSuggestions } from "@/lib/quiz-me-suggestions";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Quiz - QuizCraft",
};

const QuizPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ source?: string; topic?: string }>;
}) => {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    redirect("/");
  }

  const { source, topic } = await searchParams;
  const fromQuizMe = source === "quiz-me";

  const suggestedDefaults = fromQuizMe
    ? await getQuizMeSuggestions(session.user.id)
    : null;

  return (
    <QuizCreation
      fromQuizMe={fromQuizMe}
      suggestedDefaults={suggestedDefaults}
      initialTopic={typeof topic === "string" ? topic.slice(0, 50) : undefined}
    />
  );
};

export default QuizPage;
