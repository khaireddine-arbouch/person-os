"use client";

import { cn } from "@/lib/utils";

const LIKERT_OPTIONS = [
  { value: "1", label: "Strongly Disagree" },
  { value: "2", label: "Disagree" },
  { value: "3", label: "Neutral" },
  { value: "4", label: "Agree" },
  { value: "5", label: "Strongly Agree" },
];

interface LikertQuestionProps {
  questionId: string;
  value: string;
  onChange: (value: string) => void;
}

export function LikertQuestion({
  questionId,
  value,
  onChange,
}: LikertQuestionProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        {LIKERT_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={cn(
              "flex flex-col items-center gap-2 rounded-lg border px-4 py-3 transition-all min-w-[100px]",
              value === option.value
                ? "border-brand-600 bg-brand-50 text-brand-600"
                : "border-neutral-200 bg-white text-neutral-500 hover:border-neutral-400 hover:bg-neutral-50"
            )}
            aria-label={option.label}
          >
            <span
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-medium transition-colors",
                value === option.value
                  ? "border-brand-600 bg-brand-600 text-white"
                  : "border-neutral-300 text-neutral-500"
              )}
            >
              {option.value}
            </span>
            <span className="text-xs font-medium">{option.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
