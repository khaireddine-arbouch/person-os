"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { GripVertical, ArrowUp, ArrowDown } from "lucide-react";
import type { QuestionOption } from "@/types/assessment";

interface RankingQuestionProps {
  options: QuestionOption[];
  value: string;
  onChange: (value: string) => void;
}

export function RankingQuestion({
  options,
  value,
  onChange,
}: RankingQuestionProps) {
  const [items, setItems] = useState<QuestionOption[]>([]);

  useEffect(() => {
    if (value) {
      try {
        const order = JSON.parse(value) as string[];
        const sorted = order
          .map((v) => options.find((o) => o.value === v))
          .filter(Boolean) as QuestionOption[];
        if (sorted.length === options.length) {
          setItems(sorted);
          return;
        }
      } catch {}
    }
    setItems([...options]);
    onChange(JSON.stringify(options.map((o) => o.value)));
  }, [options.length]); // eslint-disable-line react-hooks/exhaustive-deps

  function moveItem(index: number, direction: -1 | 1) {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= items.length) return;

    const newItems = [...items];
    const temp = newItems[index];
    newItems[index] = newItems[newIndex];
    newItems[newIndex] = temp;

    setItems(newItems);
    onChange(JSON.stringify(newItems.map((o) => o.value)));
  }

  return (
    <div className="space-y-2">
      <p className="text-xs text-neutral-400 mb-2">
        Drag or use arrows to rank from most to least important
      </p>
      {items.map((option, index) => (
        <div
          key={option.id}
          className="flex items-center gap-3 rounded-lg border border-neutral-200 bg-white px-4 py-3 transition-all hover:shadow-sm"
        >
          <GripVertical className="h-4 w-4 text-neutral-300 shrink-0" />
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-neutral-100 text-xs font-semibold text-neutral-600">
            {index + 1}
          </span>
          <span className="flex-1 text-sm text-neutral-700">{option.text}</span>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => moveItem(index, -1)}
              disabled={index === 0}
              className="rounded p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 disabled:opacity-30"
              aria-label="Move up"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => moveItem(index, 1)}
              disabled={index === items.length - 1}
              className="rounded p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 disabled:opacity-30"
              aria-label="Move down"
            >
              <ArrowDown className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
