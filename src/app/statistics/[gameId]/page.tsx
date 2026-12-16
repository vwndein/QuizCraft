import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { format } from "date-fns";
import { ArrowLeft, Clock, Hourglass, Play, Target, Trophy } from "lucide-react";
import prisma from "@/lib/db";
import { getAuthSession } from "@/lib/nextauth";
import { formatGameType, getGameStats, getPlayUrl } from "@/lib/game-stats";
import { formatTimeDelta } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import QuestionsList from "@/components/statistics/QuestionsList";

export const metadata = {
  title: "Statistics - QuizCraft",
};

const StatisticsPage = async ({
  params,
}: {
  params: Promise<{ gameId: string }>;
}) => {
  const { gameId } = await params;

  const session = await getAuthSession();
  if (!session?.user?.id) {
    redirect("/");
  }

  const game = await prisma.game.findUnique({
    where: { id: gameId },
    include: { questions: { orderBy: { id: "asc" } } },
  });

  if (!game || game.userId !== session.user.id) {
    redirect("/history");
  }

  const stats = getGameStats(game);
  const isMcq = game.gameType === "mcq";

  return (
    <main className="max-w-5xl p-8 mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Summary</h1>
          <p className="mt-1 text-muted-foreground">
            {game.topic} · {formatGameType(game.gameType)} ·{" "}
            {format(game.timeStarted, "MMM d, yyyy")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/history">
              <ArrowLeft className="w-4 h-4" />
              History
            </Link>
          </Button>
          {!stats.isComplete && (
            <Button asChild variant="secondary">
              <Link href={getPlayUrl(game)}>
                <Play className="w-4 h-4" />
                Continue Quiz
              </Link>
            </Button>
          )}
          <Button asChild>
            <Link href="/quiz">New Quiz</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 mt-6 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xl font-bold">
              {isMcq ? "Accuracy" : "Average Score"}
            </CardTitle>
            <Target className="w-6 h-6 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {stats.accuracy != null ? `${stats.accuracy}%` : "—"}
            </div>
            <ResultMessage accuracy={stats.accuracy} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xl font-bold">
              {isMcq ? "Score" : "Answered"}
            </CardTitle>
            <Trophy className="w-6 h-6 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isMcq ? (
              <>
                <div className="text-3xl font-bold">
                  {stats.correctCount}/{stats.totalQuestions}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {stats.correctCount} correct · {stats.wrongCount} wrong
                </p>
              </>
            ) : (
              <>
                <div className="text-3xl font-bold">
                  {stats.answeredCount}/{stats.totalQuestions}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  An answer counts as correct from 80% similarity
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xl font-bold">Time Taken</CardTitle>
            {stats.durationSeconds != null ? (
              <Clock className="w-6 h-6 text-muted-foreground" />
            ) : (
              <Hourglass className="w-6 h-6 text-muted-foreground" />
            )}
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {stats.durationSeconds != null
                ? formatTimeDelta(stats.durationSeconds)
                : "In progress"}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Started {format(game.timeStarted, "h:mm a")}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-xl font-bold">Questions</CardTitle>
          <CardDescription>
            Your answers next to the correct ones.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <QuestionsList questions={game.questions} />
        </CardContent>
      </Card>
    </main>
  );
};

function ResultMessage({ accuracy }: { accuracy: number | null }) {
  if (accuracy == null) {
    return (
      <p className="mt-1 text-sm text-muted-foreground">
        No questions answered yet
      </p>
    );
  }
  const message =
    accuracy >= 90
      ? "Outstanding! 🏆"
      : accuracy >= 75
        ? "Great job! 🥈"
        : accuracy >= 50
          ? "Nice work! 🥉"
          : "Keep practising! 💪";
  return <p className="mt-1 text-sm text-muted-foreground">{message}</p>;
}

export default StatisticsPage;
