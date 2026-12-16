import React from "react";
import { getAuthSession } from "@/lib/nextauth";
import { redirect } from "next/navigation";
import QuizMeCard from "@/components/dashboard/QuizMeCard";
import HistoryCard from "@/components/dashboard/HistoryCard";
import HotTopicsCard from "@/components/dashboard/HotTopicsCard";
import RecentActivities from "@/components/dashboard/RecentActivities";
import prisma from "@/lib/db";
import { getGameStats } from "@/lib/game-stats";

export const metadata = {
  title: "Dashboard - QuizCraft",
  description: "Your personal dashboard for managing quizzes.",
};

const DashboardPage = async () => {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return redirect("/");
  }

  const games = await prisma.game.findMany({
    where: { userId: session.user.id },
    orderBy: { timeStarted: "desc" },
    take: 5,
    include: {
      questions: {
        select: {
          isCorrect: true,
          percentageCorrect: true,
          userAnswer: true,
          questionType: true,
        },
      },
    },
  });

  const totalCount = await prisma.game.count({
    where: { userId: session.user.id },
  });


  const displayName = session.user.name?.trim();

  const recentGames = games.map((game) => ({
    ...game,
    stats: getGameStats(game),
  }));

  return (
    <main className="p-8 mx-auto max-w-7xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          {totalCount > 0 ? "Welcome back" : "Welcome"}
          {displayName ? `, ${displayName}` : ""}! 👋
        </h1>
        <p className="mt-1 text-muted-foreground">
          {totalCount > 0
            ? "Ready for another quiz? Pick up where you left off or try something new."
            : "Let's create your first quiz. Pick any topic to get started."}
        </p>
      </div>
      <div className="grid gap-4 mt-4 md:grid-cols-2">
        <QuizMeCard />
        <HistoryCard />
      </div>
      <div className="grid gap-4 mt-4 md:grid-cols-2 lg:grid-cols-7">
        <HotTopicsCard />
        <RecentActivities games={recentGames} totalCount={totalCount} />
      </div>
    </main>
  );
};
export default DashboardPage;
