import OpenEnded from "@/components/OpenEnded";
import { loadPlayableGame } from "@/lib/load-game";

export const metadata = {
  title: "Open Ended - QuizCraft",
};

const OpenEndedPage = async ({
  params,
}: {
  params: Promise<{ gameId: string }>;
}) => {
  const { gameId } = await params;

  // The answer is needed in the browser to draw the fill-in-the-blank text.
  const game = await loadPlayableGame(gameId, "open_ended");

  const questions = game.questions.map((q) => ({
    id: q.id,
    question: q.question,
    answer: q.answer,
    userAnswer: q.userAnswer,
    percentageCorrect: q.percentageCorrect,
  }));

  return <OpenEnded game={{ ...game, questions }} />;
};

export default OpenEndedPage;
