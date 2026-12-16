"use client";
import React from "react";
import { AnswerPart } from "@/lib/blanks";

type Props = {
  parts: AnswerPart[];
  values: string[];
  onChange: (values: string[]) => void;
  disabled?: boolean;
};

const BlankAnswerInput = ({ parts, values, onChange, disabled }: Props) => {
  const firstInputRef = React.useRef<HTMLInputElement>(null);

  // Focus the first blank whenever a new question appears.
  React.useEffect(() => {
    firstInputRef.current?.focus();
  }, [parts]);

  let blankIndex = 0;

  return (
    <div className="flex justify-start w-full mt-4">
      <p className="text-xl font-semibold leading-loose">
        {parts.map((part, index) => {
          if (part.type === "text") {
            return <React.Fragment key={index}>{part.value}</React.Fragment>;
          }
          const i = blankIndex++;
          // Size the input to the hidden word, within sensible bounds.
          const width = Math.min(Math.max(part.answer.length, 6), 30);
          return (
            <input
              key={index}
              ref={i === 0 ? firstInputRef : undefined}
              aria-label={`Blank ${i + 1}`}
              autoComplete="off"
              spellCheck={false}
              disabled={disabled}
              value={values[i] ?? ""}
              onChange={(e) => {
                const next = [...values];
                next[i] = e.target.value;
                onChange(next);
              }}
              style={{ width: `${width + 2}ch` }}
              className="mx-1 text-center bg-transparent border-b-2 border-black dark:border-white focus:border-b-4 focus:outline-none disabled:opacity-60"
              type="text"
            />
          );
        })}
      </p>
    </div>
  );
};

export default BlankAnswerInput;
