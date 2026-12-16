import { redirect } from "next/navigation";
import GuestQuiz from "@/components/GuestQuiz";
import { getAuthSession } from "@/lib/nextauth";

export const metadata = {
  title: "Try QuizCraft - QuizCraft",
};

const TryPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string }>;
}) => {
  // Signed-in users get the full experience, with results saved.
  const session = await getAuthSession();
  if (session?.user?.id) {
    redirect("/quiz");
  }

  const { topic } = await searchParams;

  return (
    <GuestQuiz
      initialTopic={typeof topic === "string" ? topic.slice(0, 50) : undefined}
    />
  );
};

export default TryPage;
