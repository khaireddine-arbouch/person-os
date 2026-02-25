"use client";

import { cn } from "@/lib/utils";
import type { QuestionOption } from "@/types/assessment";

interface MCMultiQuestionProps {
  options: QuestionOption[];
  value: string;
  onChange: (value: string) => void;
}

export function MCMultiQuestion({
  options,
  value,
  onChange,
}: MCMultiQuestionProps) {
  const selected = value ? value.split(",").filter(Boolean) : [];

  function toggleOption(optionValue: string) {
    const newSelected = selected.includes(optionValue)
      ? selected.filter((v) => v !== optionValue)
      : [...selected, optionValue];
    onChange(newSelected.join(","));
  }

  return (
    <div className="space-y-2">
      <p className="text-xs text-neutral-400 mb-2">Select all that apply</p>
      {options.map((option) => {
        const isSelected = selected.includes(option.value);
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => toggleOption(option.value)}
            className={cn(
              "flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left transition-all",
              isSelected
                ? "border-brand-600 bg-brand-50"
                : "border-neutral-200 bg-white hover:border-neutral-400 hover:bg-neutral-50"
            )}
          >
            <span
              className={cn(
                "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition-colors",
                isSelected
                  ? "border-brand-600 bg-brand-600"
                  : "border-neutral-300"
              )}
            >
              {isSelected && (
                <svg
                  className="h-3 w-3 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={3}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              )}
            </span>
            <span
              className={cn(
                "text-sm",
                isSelected ? "text-brand-600 font-medium" : "text-neutral-700"
              )}
            >
              {option.text}
            </span>
          </button>
        );
      })}
    </div>
  );
}
