import { redirect } from "next/navigation";
import { GameType } from "@prisma/client";
import prisma from "@/lib/db";
import { getAuthSession } from "@/lib/nextauth";

/**
 * Loads a game for its owner to play. Sends anyone else back to /quiz, and
 * sends the owner to the statistics page once every question is answered.
 */
export async function loadPlayableGame(gameId: string, gameType: GameType) {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    redirect("/");
  }

  const game = await prisma.game.findUnique({
    where: { id: gameId },
    include: {
      // Question ids are cuids, which sort in creation order.
      questions: {
        select: {
          id: true,
          question: true,
          answer: true,
          options: true,
          userAnswer: true,
          isCorrect: true,
          percentageCorrect: true,
        },
        orderBy: { id: "asc" },
      },
    },
  });

  if (
    !game ||
    game.userId !== session.user.id ||
    game.gameType !== gameType ||
    game.questions.length === 0
  ) {
    redirect("/quiz");
  }

  const allAnswered = game.questions.every((q) => q.userAnswer != null);
  if (game.timeEnded != null || allAnswered) {
    if (game.timeEnded == null) {
      await prisma.game.update({
        where: { id: game.id },
        data: { timeEnded: new Date() },
      });
    }
    redirect(`/statistics/${game.id}`);
  }

  return game;
}
