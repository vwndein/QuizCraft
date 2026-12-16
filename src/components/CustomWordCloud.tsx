"use client";
import { useTheme } from "next-themes";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import React from "react";

// d3-cloud lays words out at random and needs the DOM, so render it in the
// browser only; rendering it on the server too would not match.
const D3WordCloud = dynamic(() => import("react-d3-cloud"), {
  ssr: false,
  loading: () => <div className="h-[550px]" />,
});

type Props = {
  topics: { text: string; value: number }[];
};

const fontSizeMapper = (word: { value: number }) =>
  Math.log2(word.value + 1) * 5 + 16;

const CustomWordCloud = ({ topics }: Props) => {
  const { resolvedTheme } = useTheme();
  const router = useRouter();

  return (
    <D3WordCloud
      height={550}
      data={topics}
      font="Times"
      fontSize={fontSizeMapper}
      rotate={0}
      padding={10}
      fill={resolvedTheme === "dark" ? "white" : "black"}
      onWordClick={(_event, word) => {
        router.push(`/quiz?topic=${encodeURIComponent(word.text)}`);
      }}
    />
  );
};

export default CustomWordCloud;
