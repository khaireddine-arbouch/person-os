"use client";

import type { Question } from "@/types/assessment";
import { LikertQuestion } from "./likert-question";
import { MCSingleQuestion } from "./mc-single-question";
import { MCMultiQuestion } from "./mc-multi-question";
import { TradeOffQuestion } from "./trade-off-question";
import { RankingQuestion } from "./ranking-question";
import { OpenEndedQuestion } from "./open-ended-question";

interface QuestionRendererProps {
  question: Question;
  value: string;
  onChange: (value: string) => void;
}

export function QuestionRenderer({
  question,
  value,
  onChange,
}: QuestionRendererProps) {
  switch (question.type) {
    case "LIKERT":
      return (
        <LikertQuestion
          questionId={question.id}
          value={value}
          onChange={onChange}
        />
      );
    case "MC_SINGLE":
      return (
        <MCSingleQuestion
          options={question.options}
          value={value}
          onChange={onChange}
        />
      );
    case "MC_MULTI":
      return (
        <MCMultiQuestion
          options={question.options}
          value={value}
          onChange={onChange}
        />
      );
    case "TRADE_OFF":
      return (
        <TradeOffQuestion
          options={question.options}
          value={value}
          onChange={onChange}
        />
      );
    case "RANKING":
      return (
        <RankingQuestion
          options={question.options}
          value={value}
          onChange={onChange}
        />
      );
    case "OPEN_ENDED":
      return (
        <OpenEndedQuestion
          value={value}
          onChange={onChange}
          placeholder={question.description || undefined}
        />
      );
    default:
      return <p className="text-sm text-neutral-500">Unknown question type.</p>;
  }
}
