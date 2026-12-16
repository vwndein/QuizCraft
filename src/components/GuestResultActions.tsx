"use client";

import React from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "./ui/button";
import SignInButton from "./SignInButton";

type Props = {
  onPlayAgain: () => void;
};

/** End-of-quiz actions for guests, whose results are not saved. */
const GuestResultActions = ({ onPlayAgain }: Props) => {
  return (
    <div className="space-y-3 text-center">
      <p className="text-sm text-muted-foreground">
        You played as a guest, so this result is not saved. Sign up to keep
        your history and statistics.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <SignInButton text="Sign up with Google" callbackUrl="/dashboard" />
        <Button variant="outline" onClick={onPlayAgain}>
          <RotateCcw className="w-4 h-4" />
          Play Again
        </Button>
      </div>
    </div>
  );
};

export default GuestResultActions;
