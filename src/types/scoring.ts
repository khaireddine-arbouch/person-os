export interface ArchetypeResult {
  primary: string;
  secondary: string;
  scores: Record<string, number>;
  description: string;
}

export interface RiskMapResult {
  riskCapacity: number;
  riskAppetite: number;
  mismatchAlert: boolean;
  mismatchDescription?: string;
  dimensions: {
    financialStressTolerance: number;
    lossAversion: number;
    timeHorizon: number;
    uncertaintyComfort: number;
  };
}

export interface CareerAlignmentResult {
  paths: {
    name: string;
    score: number;
    percentile: number;
    recommendation: "RECOMMENDED" | "POSSIBLE" | "MISALIGNED";
    explanation: string;
  }[];
  topThree: string[];
  rejectedTwo: { name: string; reason: string }[];
}

export interface FounderReadinessResult {
  overallScore: number;
  viabilityProbability: number;
  indices: {
    founderReadiness: number;
    operatorDiscipline: number;
    strategicPatience: number;
    egoInterference: number;
    decisionVelocity: number;
  };
  structuralWeaknesses: string[];
}

export interface BlindSpotResult {
  heatmap: {
    dimension: string;
    severity: number; // 0-100
    description: string;
  }[];
  frictionZones: string[];
  biases: {
    overconfidence: number;
    prestigeAddiction: number;
    comfortSeeking: number;
    uncertaintyAvoidance: number;
    inflatedSelfPerception: number;
    analysisParalysis: number;
  };
}

export interface SkillStrategyResult {
  archetype: string;
  description: string;
  compoundingTrajectory: string;
  primaryVariables: string[];
}

export interface ValidityReport {
  isValid: boolean;
  attentionChecksPassed: number;
  attentionChecksTotal: number;
  consistencyScore: number;
  contradictionsFound: string[];
  timingAnomalies: string[];
  straightLiningDetected: boolean;
  overallIntegrity: "HIGH" | "MODERATE" | "LOW";
}

export interface FullAssessmentResult {
  executiveSummary: string;
  archetype: ArchetypeResult;
  riskMap: RiskMapResult;
  careerAlignment: CareerAlignmentResult;
  founderReadiness: FounderReadinessResult;
  blindSpotHeatmap: BlindSpotResult;
  skillStrategy: SkillStrategyResult;
  validityReport: ValidityReport;
  recommendations: {
    next12Months: string[];
    warnings: string[];
  };
}
