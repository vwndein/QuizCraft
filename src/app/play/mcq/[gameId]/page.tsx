import MCQ from "@/components/MCQ";
import { loadPlayableGame } from "@/lib/load-game";

export const metadata = {
  title: "Multiple Choice - QuizCraft",
};

const MCQPage = async ({ params }: { params: Promise<{ gameId: string }> }) => {
  const { gameId } = await params;

  const game = await loadPlayableGame(gameId, "mcq");

  // Never send the correct answers to the browser for multiple choice.
  const questions = game.questions.map((q) => ({
    id: q.id,
    question: q.question,
    options: q.options,
    userAnswer: q.userAnswer,
    isCorrect: q.isCorrect,
  }));

  return <MCQ game={{ ...game, questions }} />;
};

export default MCQPage;
