import React from "react";
import { cn } from "@/lib/utils";

type Props = {
  className?: string;
  /** Show the "QuizCraft" wordmark next to the icon. */
  withText?: boolean;
};

/** The QuizCraft mark: a "Q" whose tail is a green check mark. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden
      className={cn("w-9 h-9 text-slate-900 dark:text-white", className)}
    >
      <rect x="7" y="7" width="54" height="54" rx="14" fill="currentColor" />
      <rect
        x="3"
        y="3"
        width="54"
        height="54"
        rx="14"
        className="fill-background"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        d="M36 41.1 A14 14 0 1 1 42.8 26.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M30 35.5 L36.5 42 L51 25.5"
        fill="none"
        stroke="#22c55e"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const Logo = ({ className, withText = true }: Props) => {
  return (
    <span className={cn("flex items-center gap-2", className)}>
      <LogoMark />
      {withText ? (
        <span className="text-xl font-extrabold tracking-tight">
          Quiz<span className="text-green-600 dark:text-green-500">Craft</span>
        </span>
      ) : (
        <span className="sr-only">QuizCraft</span>
      )}
    </span>
  );
};

export default Logo;
