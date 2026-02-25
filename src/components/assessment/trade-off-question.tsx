"use client";

import { cn } from "@/lib/utils";
import type { QuestionOption } from "@/types/assessment";

interface TradeOffQuestionProps {
  options: QuestionOption[];
  value: string;
  onChange: (value: string) => void;
}

export function TradeOffQuestion({
  options,
  value,
  onChange,
}: TradeOffQuestionProps) {
  const optionA = options[0];
  const optionB = options[1];

  if (!optionA || !optionB) return null;

  return (
    <div className="grid grid-cols-2 gap-4">
      {[optionA, optionB].map((option, idx) => (
        <button
          key={option.id}
          type="button"
          onClick={() => onChange(option.value)}
          className={cn(
            "relative flex flex-col items-center gap-3 rounded-xl border-2 p-6 text-center transition-all",
            value === option.value
              ? "border-brand-600 bg-brand-50 shadow-sm"
              : "border-neutral-200 bg-white hover:border-neutral-400 hover:shadow-sm"
          )}
        >
          <span
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-full text-lg font-semibold",
              value === option.value
                ? "bg-brand-600 text-white"
                : "bg-neutral-100 text-neutral-500"
            )}
          >
            {idx === 0 ? "A" : "B"}
          </span>
          <span
            className={cn(
              "text-sm font-medium",
              value === option.value ? "text-brand-600" : "text-neutral-700"
            )}
          >
            {option.text}
          </span>
        </button>
      ))}
    </div>
  );
}
