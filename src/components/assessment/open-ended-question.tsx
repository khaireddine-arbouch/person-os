"use client";

import { Textarea } from "@/components/ui/textarea";

interface OpenEndedQuestionProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function OpenEndedQuestion({
  value,
  onChange,
  placeholder,
}: OpenEndedQuestionProps) {
  return (
    <div className="space-y-2">
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || "Write your response..."}
        className="min-h-[120px] resize-y border-neutral-200 text-sm text-neutral-700 placeholder:text-neutral-400 focus:border-brand-600 focus:ring-brand-600"
        maxLength={2000}
      />
      <p className="text-xs text-neutral-400 text-right">
        {value.length} / 2000 characters
      </p>
    </div>
  );
}
