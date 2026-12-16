import React from "react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Button } from "../ui/button";
import CustomWordCloud from "@/components/CustomWordCloud";
import prisma from "@/lib/db";

/** The most played topics across all users, with case folded together. */
async function getHotTopics() {
  const groups = await prisma.game.groupBy({
    by: ["topic"],
    _count: { topic: true },
    orderBy: { _count: { topic: "desc" } },
    take: 100,
  });

  const merged = new Map<string, { text: string; value: number }>();
  for (const group of groups) {
    const text = group.topic.trim();
    const key = text.toLowerCase();
    const existing = merged.get(key);
    if (existing) {
      existing.value += group._count.topic;
    } else {
      merged.set(key, { text, value: group._count.topic });
    }
  }

  return [...merged.values()].sort((a, b) => b.value - a.value).slice(0, 30);
}

const HotTopicsCard = async () => {
  const topics = await getHotTopics();

  return (
    <Card className="col-span-4">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">Hot Topics</CardTitle>
        <CardDescription>
          Click on a topic to start a quiz on it.
        </CardDescription>
      </CardHeader>
      <CardContent className="pl-2">
        {topics.length > 0 ? (
          <CustomWordCloud topics={topics} />
        ) : (
          <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
            <p className="text-sm text-muted-foreground">
              No quizzes have been played yet. Topics will show up here once
              people start playing.
            </p>
            <Button asChild>
              <Link href="/quiz">Create the first quiz</Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default HotTopicsCard;
