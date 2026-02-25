"use client";

import { cn } from "@/lib/utils";
import type { QuestionOption } from "@/types/assessment";

interface MCSingleQuestionProps {
  options: QuestionOption[];
  value: string;
  onChange: (value: string) => void;
}

export function MCSingleQuestion({
  options,
  value,
  onChange,
}: MCSingleQuestionProps) {
  return (
    <div className="space-y-2">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          onClick={() => onChange(option.value)}
          className={cn(
            "flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left transition-all",
            value === option.value
              ? "border-brand-600 bg-brand-50"
              : "border-neutral-200 bg-white hover:border-neutral-400 hover:bg-neutral-50"
          )}
        >
          <span
            className={cn(
              "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
              value === option.value
                ? "border-brand-600 bg-brand-600"
                : "border-neutral-300"
            )}
          >
            {value === option.value && (
              <span className="h-2 w-2 rounded-full bg-white" />
            )}
          </span>
          <span
            className={cn(
              "text-sm",
              value === option.value
                ? "text-brand-600 font-medium"
                : "text-neutral-700"
            )}
          >
            {option.text}
          </span>
        </button>
      ))}
    </div>
  );
}
