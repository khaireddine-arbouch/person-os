export type QuestionType =
  | "LIKERT"
  | "MC_SINGLE"
  | "MC_MULTI"
  | "TRADE_OFF"
  | "RANKING"
  | "OPEN_ENDED";

export interface QuestionOption {
  id: string;
  text: string;
  value: string;
  order: number;
  weight: number;
}

export interface Question {
  id: string;
  type: QuestionType;
  text: string;
  description: string | null;
  order: number;
  isRequired: boolean;
  isAttentionCheck: boolean;
  options: QuestionOption[];
  scoringConfig: ScoringConfig | null;
}

export interface Tier {
  id: string;
  number: number;
  title: string;
  description: string | null;
  questions: Question[];
}

export interface AssessmentData {
  id: string;
  version: string;
  title: string;
  description: string | null;
  estimatedMinutes: number;
  tiers: Tier[];
}

export interface ResponseValue {
  questionId: string;
  value: string;
  responseTimeMs?: number;
}

export interface ScoringConfig {
  dimension?: string;
  dimensions?: string[];
  weights?: Record<string, number>;
  invertScore?: boolean;
  maxScore?: number;
}

export interface SessionProgress {
  currentTier: number;
  currentQuestion: number;
  totalQuestions: number;
  answeredQuestions: number;
  percentComplete: number;
}
